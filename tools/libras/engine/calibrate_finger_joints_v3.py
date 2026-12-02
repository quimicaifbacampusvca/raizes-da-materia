"""Snow A prototype. Run in Blender 4.5; never overwrite source model."""
import bpy, math, json, os, re, traceback, hashlib
import numpy as np
from mathutils.bvhtree import BVHTree
from pathlib import Path
from mathutils import Vector, Quaternion, Matrix
side=os.environ["HAND_SIDE"]; digit=os.environ["HAND_DIGIT"]
out=Path("snow-joints-v3")/(side+"-"+digit); out.mkdir(parents=True,exist_ok=True)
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
# Distinguish control, mechanism and skin-deforming bone. For the base,
# compare against wrist rather than an arbitrary parent that may also rotate.
def angle_between(q0,q1):
    x=math.degrees(q0.rotation_difference(q1).angle)
    return min(x,360-x)
def joint_state():
    result={}
    for d in DIGITS:
        for i in range(1,4):
            for prefix in ("FK-","","DEF-"):
                b=bones.get(name(d,i,prefix))
                if not b:continue
                q=b.matrix.to_quaternion()
                ref=bones.get(name(d,i-1,prefix)) if i>1 else wrist(side)
                if ref is None:ref=wrist(side)
                result[b.name]={"logical_q":ref.matrix.to_quaternion().inverted()@q,
                    "parent_q":b.parent.matrix.to_quaternion().inverted()@q if b.parent else q,
                    "wrist_q":wrist(side).matrix.to_quaternion().inverted()@q,
                    "tip":world(b.tail).copy(),"length":(world(b.tail)-world(b.head)).length,
                    "parent":b.parent.name if b.parent else None,"reference":ref.name}
    return result
rest_state=joint_state()
def delta_state():
    result={}
    for n,s in joint_state().items():
        r=rest_state[n]
        result[n]={"logical_rotation_deg":round(angle_between(r["logical_q"],s["logical_q"]),3),
            "parent_rotation_deg":round(angle_between(r["parent_q"],s["parent_q"]),3),
            "wrist_relative_rotation_deg":round(angle_between(r["wrist_q"],s["wrist_q"]),3),
            "tip_displacement_world":round((s["tip"]-r["tip"]).length,6),
            "length_change_percent":round(100*(s["length"]/max(r["length"],1e-8)-1),3),
            "parent":s["parent"],"reference":s["reference"]}
    return result
# Label evaluated neutral surface by distance to hand skeletal segments.
# Unlike the first probe, this does not reuse original vertex indices.
# Labels remain fixed through animation only if evaluated topology is stable.
body=bpy.data.objects.get("GEO-snow-body")
assert body is not None,"Known body mesh unavailable"
def evaluated_surface():
    update()
    ev=body.evaluated_get(bpy.context.evaluated_depsgraph_get())
    me=ev.to_mesh()
    try:
        coords=np.empty(len(me.vertices)*3,dtype=np.float32)
        me.vertices.foreach_get("co",coords);coords=coords.reshape((-1,3))
        m=np.array(ev.matrix_world,dtype=np.float32);coords=coords@m[:3,:3].T+m[:3,3]
        # Triangulation can change diagonals under deformation. Check polygon/loop connectivity instead.
        loops=np.empty(len(me.loops),dtype=np.int32)
        me.loops.foreach_get("vertex_index",loops)
        starts=np.empty(len(me.polygons),dtype=np.int32)
        totals=np.empty(len(me.polygons),dtype=np.int32)
        me.polygons.foreach_get("loop_start",starts)
        me.polygons.foreach_get("loop_total",totals)
        digest=hashlib.sha256(loops.tobytes()+starts.tobytes()+totals.tobytes()).hexdigest()
        me.calc_loop_triangles()
        tris=np.array([tuple(t.vertices) for t in me.loop_triangles],dtype=np.int32)
        return coords,tris,digest
    finally:ev.to_mesh_clear()
segments=[]
w0=world(wrist(side).head)
for d in DIGITS:
    b=pb(name(d,1,"DEF-"))
    if d!="Thumb":segments.append(("palm",w0,world(b.head)))
    for i in range(1,4):
        b=pb(name(d,i,"DEF-"))
        segments.append((d+str(i),world(b.head),world(b.tail)))
coords,triangles,topology=evaluated_surface()
hand_length=max((world(pb(name(d,3,"DEF-")).tail)-w0).length for d in DIGITS)
best=np.full(len(coords),np.inf); labels=np.full(len(coords),-1,dtype=np.int16)
label_names=list(dict.fromkeys(k for k,_,_ in segments))
for label,a,b in segments:
    a=np.array(a);v=np.array(b)-a
    t=np.clip(((coords-a)@v)/max(float(v@v),1e-12),0,1)
    dist=np.linalg.norm(coords-a-t[:,None]*v,axis=1)
    take=dist<best
    best[take]=dist[take];labels[take]=label_names.index(label)
labels[best>hand_length*.30]=-1
patches={}
for i,k in enumerate(label_names):
    rows=triangles[(labels[triangles]==i).all(axis=1)]
    if len(rows):
        ids=np.unique(rows)
        # Compress indices so BVH creation does not duplicate entire body.
        remapped=np.searchsorted(ids,rows)
        patches[k]=(ids,remapped.tolist())
def collision_probe():
    xyz,tri,digest=evaluated_surface()
    if digest!=topology or len(xyz)!=len(coords):
        return {"available":False,"reason":"evaluated topology changed","intersecting_triangle_pairs":{}}
    trees={}
    for label,(ids,ts) in patches.items():
        trees[label]=BVHTree.FromPolygons(xyz[ids].tolist(),ts,all_triangles=True,epsilon=0)
    hits={}
    keys=list(trees)
    for i,x in enumerate(keys):
        for y in keys[i+1:]:
            if not (x.startswith(digit) or y.startswith(digit)):continue
            if "palm" in (x,y):
                other=y if x=="palm" else x
                if other.endswith("1"):continue
            else:
                if x[:-1]==y[:-1] and abs(int(x[-1])-int(y[-1]))<=1:continue
                if x.endswith("1") and y.endswith("1"):continue
            pairs=trees[x].overlap(trees[y])
            if pairs:hits[x+" vs "+y]=len(pairs)
    needed=["palm"]+[digit+str(i) for i in (1,2,3)]
    missing=[k for k in needed if k not in trees]
    return {"available":not missing,"missing_regions":missing,"patches":len(trees),
        "intersecting_triangle_pairs":hits,"method":"evaluated-neutral-nearest-bone-segment"}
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
report={"status":"experimental_calibration","side":side,"digit":digit,"fps":12,
"note":"Provisional geometry segmentation and nonadjacent surface overlap only. Misses seams, containment and adjacent-joint overlaps. No automatic collision correction or linguistic validation.",
"baseline_collision":base_collision,"mesh_patch_counts":{k:len(v[1]) for k,v in patches.items()},"neutral_evaluated_vertices":len(coords),"topology_sha256":topology,"tests":[]}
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
        for frame in range(13):
            reset()
            # 13 independently rendered diagnostic samples; smooth open-close-open, no duplicated frame rate conversion.
            t=(1-math.cos(2*math.pi*frame/12))/2
            for i,angle,mode in commands:rotate(digit,i,angle*t,mode)
            c=collision_probe()
            new={k:v-base_collision["intersecting_triangle_pairs"].get(k,0) for k,v in c["intersecting_triangle_pairs"].items() if v>base_collision["intersecting_triangle_pairs"].get(k,0)} if c["available"] and base_collision["available"] else {}
            if c["available"] and base_collision["available"] and new and rec["first_new_overlap_frame"] is None:rec["first_new_overlap_frame"]=frame
            rec["frames"].append({"frame":frame,"command_fraction":t,"joint_metrics":delta_state(),"collision":c,"new_overlap_counts":new})
            save()
            render(folder/("frame-%03d.png"%frame))
            if frame==6:
                render(folder/"peak-oblique.png",45);render(folder/"peak-side.png",90)
        rec["status"]="rendered"
    except Exception as e:
        rec["status"]="error";rec["error"]=str(e);traceback.print_exc()
    save()
reset()
print(json.dumps({"side":side,"digit":digit,"tests":len(report["tests"]),"rendered":sum(r.get("status")=="rendered" for r in report["tests"]),"collision_probe_available":base_collision["available"]}))
if any(r.get("status")!="rendered" for r in report["tests"]):raise RuntimeError("One or more joint tests failed")
if not base_collision["available"] or any(not f["collision"]["available"] for t in report["tests"] for f in t["frames"]):raise RuntimeError("Collision probe coverage unavailable; do not interpret as clear")
