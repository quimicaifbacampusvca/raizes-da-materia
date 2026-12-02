"""Snow A prototype. Run in Blender 4.5; never overwrite source model."""
import bpy, math, json, os, re, traceback
from mathutils.bvhtree import BVHTree
from pathlib import Path
from mathutils import Vector, Quaternion, Matrix
side=os.environ["HAND_SIDE"]; digit=os.environ["HAND_DIGIT"]
out=Path("snow-joints")/(side+"-"+digit); out.mkdir(parents=True,exist_ok=True)
scene=bpy.context.scene
rig=bpy.data.objects["RIG-Snow"]
if rig.animation_data: rig.animation_data.action=None
# Preserve drivers: clear only action, not animation_data.
bones=rig.pose.bones
def update(): bpy.context.view_layer.update()
def pb(name): return bones[name]
def rigvec(v): return rig.matrix_world.to_3x3().inverted() @ Vector(v)
def world(v): return rig.matrix_world @ v
def direction(b): return (b.tail-b.head).normalized()
def orient(b, delta):
    m=b.matrix.copy()
    loc,rot,scale=m.decompose()
    b.matrix=Matrix.LocRotScale(loc,delta@rot,scale)
    update()
def aim(b,v):
    orient(b,direction(b).rotation_difference(v.normalized()))
# In the disposable scene only, select the FK copy-transform path explicitly.
# Do not change the original Snow file; fail rather than silently animate the metarig.
switches=[]
def fk(name):
    b=pb(name); fkname="FK-"+name
    matches=[c for c in b.constraints if c.type=="COPY_TRANSFORMS" and c.subtarget==fkname]
    if not matches: raise RuntimeError("No FK path for "+name)
    for c in b.constraints:
        if c.type!="COPY_TRANSFORMS": continue
        path=c.path_from_id("influence")
        try: rig.driver_remove(path)
        except (TypeError,RuntimeError): pass
        c.influence=1.0 if c==matches[0] else 0.0
        switches.append({"bone":name,"target":c.subtarget,"influence":c.influence})
    update()
    return pb(fkname)
for s in ("L","R"):
    for part in ("UpperArm","Forearm","Wrist"):
        fk(part+"."+s)
for s in ("L","R"):
    for d in ("Thumb","Index","Middle","Ring","Pinky"):
        for i in range(1,4): fk("Finger_%s%d.%s"%(d,i,s))
update()

DIGITS=("Thumb","Index","Middle","Ring","Pinky")
assert side in ("L","R") and digit in DIGITS
def name(d,i,prefix=""): return prefix+"Finger_%s%d.%s"%(d,i,side)
def wrist(s): return pb("Wrist."+s)
def basis(y,z):
    y=y.normalized();z=(z-y*z.dot(y)).normalized()
    return Matrix((y.cross(z).normalized(),y,z)).transposed()
# Calibrate palm plane from actual wrist/knuckle positions in neutral pose.
w=wrist(side); q=w.matrix.to_quaternion()
long=(pb(name("Middle",1)).head-w.head).normalized()
across=(pb(name("Index",1)).head-pb(name("Pinky",1)).head).normalized()
n=long.cross(across).normalized()
down=rigvec((0,0,-1)).normalized()
if n.dot(down)<0: n=-n
local_basis=basis(q.inverted()@long,q.inverted()@n)
for s in ("L","R"):
    sh=world(pb("UpperArm."+s).head); hip=world(pb("Hips").head)
    sign=1 if sh.x>hip.x else -1
    aim(pb("FK-UpperArm."+s),rigvec((sign*.22,-.10,-1)))
    aim(pb("FK-Forearm."+s),rigvec((sign*.08,-.15,-1)))
sh=world(pb("UpperArm."+side).head); hip=world(pb("Hips").head)
sign=1 if sh.x>hip.x else -1
aim(pb("FK-UpperArm."+side),rigvec((sign*.30,-.30,-1)))
aim(pb("FK-Forearm."+side),rigvec((-sign*.10,-.28,1)))
b=pb("FK-Wrist."+side); loc,_,sc=b.matrix.decompose()
target=basis(rigvec((0,0,1)),rigvec((0,-1,0)))
b.matrix=Matrix.LocRotScale(loc,(target@local_basis.inverted()).to_quaternion(),sc)
update()
controls=[name(d,i,"FK-") for d in DIGITS for i in range(1,4)]
baseline={n:pb(n).matrix_basis.copy() for n in controls}
def reset():
    for n,m in baseline.items(): pb(n).matrix_basis=m
    update()
palm=(wrist(side).matrix.to_quaternion() @ local_basis.col[2]).normalized()
axes={}
for d in DIGITS:
    for i in range(1,4):
        b=pb(name(d,i,"FK-"))
        a=direction(b).cross(palm)
        if a.length<1e-6: raise RuntimeError("Undefined flexion axis "+b.name)
        # Store the axis in each control's own neutral frame.
        axes[(d,i)]=b.matrix.to_quaternion().inverted()@a.normalized()
def rotate(d,i,angle,mode="flex"):
    b=pb(name(d,i,"FK-"))
    axis=(b.matrix.to_quaternion()@axes[(d,i)]).normalized() if mode=="flex" else palm
    orient(b,Quaternion(axis,math.radians(angle)))
def joint_state():
    result={}
    for d in DIGITS:
        for i in range(1,4):
            b=pb(name(d,i,"DEF-"))
            parent=b.parent
            q=b.matrix.to_quaternion()
            if parent:q=parent.matrix.to_quaternion().inverted()@q
            result[name(d,i)]={"q":q.copy(),"length":(world(b.tail)-world(b.head)).length}
    return result
rest_state=joint_state()
def delta_state():
    result={}
    for n,s in joint_state().items():
        r=rest_state[n]
        angle=math.degrees(r["q"].rotation_difference(s["q"]).angle)
        if angle>180:angle=360-angle
        result[n]={"relative_rotation_deg":round(angle,3),"length_change_percent":round(100*(s["length"]/max(r["length"],1e-8)-1),3)}
    return result
# Mesh surface probe: identify skin patches by dominant deform vertex groups.
# Only triangles entirely within a patch are tested. Seams and adjacent
# anatomical joints are excluded; this is a partial detector, not proof of no collision.
def classify(n):
    if not n.endswith("."+side):return None
    if n=="DEF-Wrist."+side or ("Carpal" in n and n.startswith("DEF-")):return "palm"
    m=re.fullmatch(r"DEF-Finger_(Thumb|Index|Middle|Ring|Pinky)([123])\."+side,n)
    return m.group(1)+m.group(2) if m else None
def patches(obj):
    labels=[]
    for v in obj.data.vertices:
        weights=[(g.weight,classify(obj.vertex_groups[g.group].name)) for g in v.groups if g.group<len(obj.vertex_groups)]
        weights.sort(key=lambda x:x[0],reverse=True)
        labels.append(weights[0][1] if weights and weights[0][0]>=.45 else None)
    obj.data.calc_loop_triangles()
    out={}
    for tri in obj.data.loop_triangles:
        vs=tuple(tri.vertices); l=labels[vs[0]]
        if l and all(labels[v]==l for v in vs):out.setdefault(l,[]).append(vs)
    return out
sources=[]
for o in scene.objects:
    if o.type!="MESH" or not o.visible_get() or o.hide_render:continue
    if not any(m.type=="ARMATURE" and m.object==rig for m in o.modifiers):continue
    p=patches(o)
    if len(p)>1:sources.append((o,p))
def collision_probe():
    update();dg=bpy.context.evaluated_depsgraph_get()
    trees={}; unavailable=[]
    for o,ps in sources:
        ev=o.evaluated_get(dg); me=ev.to_mesh()
        try:
            if len(me.vertices)!=len(o.data.vertices):
                unavailable.append(o.name+": evaluated topology differs");continue
            for label,tris in ps.items():
                ids=sorted({v for tri in tris for v in tri})
                remap={v:i for i,v in enumerate(ids)}
                coords=[ev.matrix_world@me.vertices[v].co for v in ids]
                trees[(o.name,label)]=BVHTree.FromPolygons(coords,[tuple(remap[v] for v in t) for t in tris],all_triangles=True,epsilon=0)
        finally:ev.to_mesh_clear()
    hits={}
    keys=list(trees)
    for i,a in enumerate(keys):
        for b in keys[i+1:]:
            x,y=a[1],b[1]
            if x==y:continue
            if not (x.startswith(digit) or y.startswith(digit)):continue
            if x=="palm" or y=="palm":
                other=y if x=="palm" else x
                if other.endswith("1"):continue
            else:
                if x[:-1]==y[:-1] and abs(int(x[-1])-int(y[-1]))<=1:continue
                if x.endswith("1") and y.endswith("1"):continue
            pairs=trees[a].overlap(trees[b])
            if pairs:hits["/".join(a)+" vs "+"/".join(b)]=len(pairs)
    return {"available":bool(trees),"patches":len(trees),"intersecting_triangle_pairs":hits,"unavailable_meshes":unavailable}
base_collision=collision_probe()
# Camera follows the wrist, not the finger tips; same framing across all poses.
scene.render.engine="BLENDER_WORKBENCH"
scene.render.resolution_x=640;scene.render.resolution_y=480;scene.render.resolution_percentage=100
scene.render.image_settings.file_format="PNG"
scene.display.shading.light="STUDIO";scene.display.shading.color_type="MATERIAL"
scene.display.shading.show_cavity=True;scene.display.shading.show_shadows=True
cam=bpy.data.objects.new("JointCalibrationCamera",bpy.data.cameras.new("JointCalibrationCamera"))
scene.collection.objects.link(cam);scene.camera=cam;cam.data.type="ORTHO"
center=world(wrist(side).head)+Vector((0,0,.085))
cam.data.ortho_scale=.38
def render(p,angle=0):
    rad=math.radians(angle)
    cam.location=center+Vector((math.sin(rad),-math.cos(rad),0))*.9
    cam.rotation_euler=(center-cam.location).to_track_quat("-Z","Y").to_euler()
    scene.render.filepath=str(p);bpy.ops.render.render(write_still=True)
report={"status":"experimental_calibration","side":side,"digit":digit,"fps":24,
"note":"Angles are test targets, not anatomical limits; BVH patch overlap is a partial intersection probe. No automatic collision correction or linguistic validation.",
"baseline_collision":base_collision,"mesh_patch_counts":{o.name:{k:len(v) for k,v in ps.items()} for o,ps in sources},"tests":[]}
def save(): (out/"report.json").write_text(json.dumps(report,indent=2),encoding="utf-8")
save();render(out/"neutral.png")
# Separate thumb CMC/MCP/IP-style control chain from MCP/PIP/DIP of other fingers.
limits=(35,50,65) if digit=="Thumb" else (80,100,65)
tests=[("joint-"+str(i),[(i,limits[i-1],"flex")]) for i in (1,2,3)]
tests.append(("coordinated",[(i,limits[i-1]*.8,"flex") for i in (1,2,3)]))
tests.append(("abduction",[(1,20,"spread")]))
for label,commands in tests:
    folder=out/label;folder.mkdir(exist_ok=True)
    rec={"name":label,"target_commands":commands,"frames":[],"first_new_overlap_frame":None}
    report["tests"].append(rec);save()
    try:
        for frame in range(37):
            reset()
            # 37 independently rendered frames; smooth open-close-open, no duplicated frame rate conversion.
            t=(1-math.cos(2*math.pi*frame/36))/2
            for i,angle,mode in commands:rotate(digit,i,angle*t,mode)
            c=collision_probe()
            new={k:v-base_collision["intersecting_triangle_pairs"].get(k,0) for k,v in c["intersecting_triangle_pairs"].items() if v>base_collision["intersecting_triangle_pairs"].get(k,0)}
            if new and rec["first_new_overlap_frame"] is None:rec["first_new_overlap_frame"]=frame
            rec["frames"].append({"frame":frame,"command_fraction":t,"joint_metrics":delta_state(),"collision":c,"new_overlap_counts":new})
            save()
            render(folder/("frame-%03d.png"%frame))
            if frame==18:
                render(folder/"peak-oblique.png",45);render(folder/"peak-side.png",90)
        rec["status"]="rendered"
    except Exception as e:
        rec["status"]="error";rec["error"]=str(e);traceback.print_exc()
    save()
reset()
print(json.dumps({"side":side,"digit":digit,"tests":len(report["tests"]),"rendered":sum(r.get("status")=="rendered" for r in report["tests"]),"collision_probe_available":base_collision["available"]}))
if any(r.get("status")!="rendered" for r in report["tests"]):raise RuntimeError("One or more joint tests failed")
