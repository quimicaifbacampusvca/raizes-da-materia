import bpy, math, json, os, hashlib, traceback
import numpy as np
from mathutils.bvhtree import BVHTree
from pathlib import Path
from mathutils import Vector, Quaternion, Matrix
case=os.environ["ELEMENT"]
spec=json.loads(Path("tools/libras/sign-terms/lse/group01/keyframes.json").read_text())
config=spec["items"][case]
out=Path("snow-lse-group01-v1")/case;out.mkdir(parents=True,exist_ok=True)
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
for side in ("L","R"):
    for part in ("UpperArm","Forearm","Wrist"):
        fk(part+"."+side)
for side in ("L","R"):
    for digit in ("Thumb","Index","Middle","Ring","Pinky"):
        for i in range(1,4):fk("Finger_%s%d.%s"%(digit,i,side))
update()
names=["FK-"+p+"."+s for s in ("L","R") for p in ("UpperArm","Forearm","Wrist")]+["FK-Finger_%s%d.%s"%(d,i,s) for s in ("L","R") for d in ("Thumb","Index","Middle","Ring","Pinky") for i in range(1,4)]
for name in names:
    b=pb(name); b.rotation_mode="QUATERNION"

# LSE reference experiment; never label as validated Libras.
DIGITS=("Thumb","Index","Middle","Ring","Pinky")
def basis(y,z):
    y=y.normalized();z=(z-y*z.dot(y)).normalized()
    return Matrix((y.cross(z).normalized(),y,z)).transposed()
def snap():return {n:pb(n).matrix_basis.copy() for n in names}
def restore(p):
    for n,m in p.items():pb(n).matrix_basis=m
    update()
initial=snap()
# Visual revision: preserve existing rig materials, use known eyelid controls.
lid_controls=[]
for side in ("L","R"):
    for part in ("Upper","Lower"):
        n="MSTR-Eyelid_"+part+"."+side
        if n not in bones:raise RuntimeError("Missing eyelid control: "+n)
        bone=pb(n)
        lid_controls.append((bone,part,bone.matrix_basis.copy()))
def relax_eyelids():
    # Mild asymmetric closure, in world-Z metres, from the original neutral pose.
    # These are experimental control offsets, not measured aperture percentages.
    for bone,part,original in lid_controls:
        bone.matrix_basis=original.copy()
    update()
    neutral={bone.name:world(bone.head).copy() for bone,_,_ in lid_controls}
    for bone,part,_ in lid_controls:
        delta=-.0035 if part=="Upper" else .0010
        m=bone.matrix.copy();m.translation+=rigvec((0,0,delta))
        bone.matrix=m;update()
    return {bone.name:(world(bone.head)-neutral[bone.name]).z for bone,_,_ in lid_controls}
local={}
for s in ("L","R"):
    w=pb("Wrist."+s);q=w.matrix.to_quaternion()
    lon=(pb("Finger_Middle1."+s).head-w.head).normalized()
    normal=rigvec((0,0,-1)).normalized()
    local[s]=basis(q.inverted()@lon,q.inverted()@normal)
def wrist_orientation(s,turn=90.):
    b=pb("FK-Wrist."+s);loc,_,sc=b.matrix.decompose()
    a=math.radians(turn)
    up=rigvec((side_sign["L"]*math.cos(a),0,math.sin(a))).normalized()
    normal=rigvec((0,-1,0)).normalized()
    b.matrix=Matrix.LocRotScale(loc,(basis(up,normal)@local[s].inverted()).to_quaternion(),sc)
    update()
shoulders={s:world(pb("UpperArm."+s).head).copy() for s in ("L","R")}
mid=(shoulders["R"]+shoulders["L"])/2
sw=(shoulders["R"]-shoulders["L"]).length
if sw<.01:raise RuntimeError("Invalid shoulder width")
side_sign={s:1 if shoulders[s].x>mid.x else -1 for s in ("L","R")}
lengths={s:((world(pb("UpperArm."+s).tail)-shoulders[s]).length,(world(pb("Forearm."+s).tail)-world(pb("Forearm."+s).head)).length) for s in ("L","R")}
def solve_arm(s,target,turn=90.):
    # Analytic two-link elbow target; then orient actual FK controls.
    a,b=lengths[s];root=world(pb("UpperArm."+s).head)
    v=target-root;d=v.length
    if d<1e-6:raise RuntimeError("Degenerate target")
    n=v.normalized();distance=max(abs(a-b)+1e-5,min(a+b-1e-5,d))
    p=Vector((side_sign[s]*.55,.15,-1.))
    p=(p-n*p.dot(n)).normalized()
    x=(a*a-b*b+distance*distance)/(2*distance)
    elbow=root+n*x+p*math.sqrt(max(0.,a*a-x*x))
    aim(pb("FK-UpperArm."+s),rigvec(elbow-root))
    fore=world(pb("Forearm."+s).head)
    aim(pb("FK-Forearm."+s),rigvec(root+n*distance-fore))
    wrist_orientation(s,turn)
    return {"requested":list(target),"actual":list(world(pb("Wrist."+s).head)),"error_shoulder_widths":(world(pb("Wrist."+s).head)-target).length/sw}
def relative(x,y,z):return mid+Vector((x*sw,y*sw,z*sw))

# Flex axes defined in the neutral T pose, stored in each local bone frame.
axes={}
for side in ("L","R"):
    palm=rigvec((0,0,-1)).normalized()
    for d in DIGITS:
        for j in (1,2,3):
            bone=pb("FK-Finger_%s%d.%s"%(d,j,side))
            axis=direction(bone).cross(palm)
            if axis.length<1e-6:raise RuntimeError("Undefined finger flexion axis "+bone.name)
            axes[(side,d,j)]=bone.matrix.to_quaternion().inverted()@axis.normalized()
def fingers(side,weight):
    # Nominal L base and approximate active hand shapes, not anatomical measurement.
    active=spec["active_flex_fraction"][case]
    frac=([0.03,.83,.83,.83] if side=="L" else active)
    palm=(pb("Wrist."+side).matrix.to_quaternion()@local[side].col[2]).normalized()
    for d,v in zip(DIGITS[1:],frac):
        for j,limit in enumerate((55,75,45),1):
            bone=pb("FK-Finger_%s%d.%s"%(d,j,side))
            axis=(bone.matrix.to_quaternion()@axes[(side,d,j)]).normalized()
            orient(bone,Quaternion(axis,math.radians(v*limit*weight)))
    # Thumb base: rotate toward radial direction in the palm plane for the marker.
    if side=="L":
        w=pb("Wrist."+side)
        forward=(w.matrix.to_quaternion()@local[side].col[1]).normalized()
        radial=pb("Finger_Index1."+side).head-pb("Finger_Pinky1."+side).head
        radial=(radial-forward*radial.dot(forward)-palm*radial.dot(palm)).normalized()
        bone=pb("FK-Finger_Thumb1."+side)
        target=(direction(bone)*(1-weight)+(radial*.88+forward*.30).normalized()*weight).normalized()
        aim(bone,target)
def smooth(t):
    t=max(0.,min(1.,t));return t*t*t*(10+t*(-15+6*t))
keyframes=tuple(tuple(row) for row in config["rows"])
if not keyframes or any(len(row)!=5 for row in keyframes):raise ValueError("Invalid source keyframe record")
if any(a[0]>=b[0] for a,b in zip(keyframes,keyframes[1:])):raise ValueError("Source keyframes not strictly ordered")
fps=30;count=math.ceil(config["frames"]*fps/spec["source_fps"])
rest={side:relative(.65*side_sign[side],-.23,-1.17) for side in ("L","R")}
def point(side,xy):
    if xy is None:return rest[side]
    x,y=xy
    # Depth is a heuristic; use less forward reach for face/torso-related signs.
    depth=-.65 if side=="L" else (-.40 if case in ("Li","Rb","Fr") else -.61)
    return relative(side_sign["L"]*(x-235)/230,depth,(180-y)/230)
def sample(f):
    restore(initial)
    t=f/fps*spec["source_fps"]
    i=next((j for j in range(len(keyframes)-1) if keyframes[j][0]<=t<=keyframes[j+1][0]),None)
    if i is None:
        a=b=keyframes[0] if t<keyframes[0][0] else keyframes[-1];u=0.
    else:
        a,b=keyframes[i],keyframes[i+1];u=smooth((t-a[0])/(b[0]-a[0]))
    weight=a[4]*(1-u)+b[4]*u
    lt=point("L",a[2]).lerp(point("L",b[2]),u)
    rt=point("R",a[1]).lerp(point("R",b[1]),u)
    r_angle=a[3]*(1-u)+b[3]*u
    l_angle=-90+180*weight
    scene.frame_set(f+1);relax_eyelids()
    l=solve_arm("L",lt,l_angle);r=solve_arm("R",rt,r_angle)
    fingers("L",weight);fingers("R",weight)
    return "reference",l,r,r_angle
# Capture a stable evaluated-surface segmentation in separated neutral pose.
# Fixed indices and connectivity hash; excludes adjacent body and finger self-contact.
def mesh():
    body=bpy.data.objects["GEO-snow-body"];ev=body.evaluated_get(bpy.context.evaluated_depsgraph_get());me=ev.to_mesh()
    try:
        xyz=np.empty(len(me.vertices)*3,dtype=np.float32);me.vertices.foreach_get("co",xyz);xyz=xyz.reshape((-1,3))
        m=np.array(ev.matrix_world,dtype=np.float32);xyz=xyz@m[:3,:3].T+m[:3,3]
        loops=np.empty(len(me.loops),dtype=np.int32);me.loops.foreach_get("vertex_index",loops)
        sizes=np.empty(len(me.polygons),dtype=np.int32);me.polygons.foreach_get("loop_total",sizes)
        digest=hashlib.sha256(loops.tobytes()+sizes.tobytes()).hexdigest()
        me.calc_loop_triangles();tri=np.array([tuple(t.vertices) for t in me.loop_triangles],dtype=np.int32)
        return xyz,tri,digest
    finally:ev.to_mesh_clear()
restore(initial)
xyz,tri,digest=mesh()
patches={}
for s in ("L","R"):
    best=np.full(len(xyz),np.inf)
    w=world(pb("Wrist."+s).head);hl=(world(pb("DEF-Finger_Middle3."+s).tail)-w).length
    segments=[]
    for d in DIGITS:
        b=pb("DEF-Finger_"+d+"1."+s);segments.append((w,world(b.head)))
        for i in (1,2,3):
            b=pb("DEF-Finger_%s%d.%s"%(d,i,s));segments.append((world(b.head),world(b.tail)))
    for a,b in segments:
        aa=np.array(a);v=np.array(b)-aa;t=np.clip(((xyz-aa)@v)/max(float(v@v),1e-12),0,1)
        best=np.minimum(best,np.linalg.norm(xyz-aa-t[:,None]*v,axis=1))
    patch_triangles=tri[(best[tri]<hl*.23).all(axis=1)]
    ids=np.unique(patch_triangles);patches[s]=(ids,np.searchsorted(ids,patch_triangles).tolist())
def probe():
    x,_,dg=mesh()
    if dg!=digest or len(x)!=len(xyz) or any(not ts for _,ts in patches.values()):return {"available":False}
    trees={s:BVHTree.FromPolygons(x[ids].tolist(),ts,all_triangles=True) for s,(ids,ts) in patches.items()}
    pairs=trees["L"].overlap(trees["R"])
    ids=patches["R"][0];gaps=[trees["L"].find_nearest(Vector(x[j]))[3] for j in ids[::max(1,len(ids)//96)]]
    gaps=[g for g in gaps if g is not None]
    return {"available":True,"inter_hand_triangle_overlaps":len(pairs),"sampled_unsigned_gap_shoulder_widths":min(gaps)/sw if gaps else None}
scene.render.fps=fps;scene.frame_start=1;scene.frame_end=count
scene.render.engine="BLENDER_EEVEE_NEXT"
scene.render.resolution_x=768;scene.render.resolution_y=576;scene.render.resolution_percentage=100
scene.render.image_settings.file_format="PNG"
scene.render.image_settings.color_mode="RGB";scene.render.image_settings.color_depth="8"
cam=bpy.data.objects.new("HydrogenMotionCamera",bpy.data.cameras.new("HydrogenMotionCamera"))
scene.collection.objects.link(cam);scene.camera=cam;cam.data.type="ORTHO"
head=bpy.data.objects["GEO-snow-head"]
pts=[]
# Check every sampled pose before any costly render; preserve diagnostic on failure.
preflight={"element":case,"frames_checked":0,"planned_frames":count,"status":"running"}
try:
    for f in range(count):
        phase,l,r,turn=sample(f)
        if not all(math.isfinite(v) for hand in (l,r) for v in hand["actual"]):raise ValueError("Non-finite wrist position")
        preflight["frames_checked"]+=1
    preflight["status"]="passed"
except Exception:
    preflight["status"]="failed";preflight["traceback"]=traceback.format_exc();raise
finally:
    (out/"preflight.json").write_text(json.dumps(preflight,indent=2),encoding="utf-8")
for f in range(0,count,5):
    sample(f)
    pts.extend(head.matrix_world@Vector(p) for p in head.bound_box)
    pts.extend(world(pb("DEF-Finger_%s%d.%s"%(d,i,s)).tail) for s in ("L","R") for d in DIGITS for i in (1,2,3))
    pts.append(world(pb("Hips").head))
xmin,xmax=min(p.x for p in pts),max(p.x for p in pts);zmin,zmax=min(p.z for p in pts),max(p.z for p in pts)
center=Vector(((xmin+xmax)/2,mid.y,(zmin+zmax)/2))
cam.data.ortho_scale=max((xmax-xmin)*1.25,(zmax-zmin)*4/3*1.25)
# Large diffuse sources approximate window light; no glossy Workbench override.
# Preserve material nodes and textures on the original Snow rig.
for o in list(scene.objects):
    if o.type=="LIGHT":o.hide_render=True
scale=cam.data.ortho_scale
def area(n,offset,power,size,color):
    d=bpy.data.lights.new(n,"AREA");d.energy=power;d.shape="DISK";d.size=size*scale;d.color=color
    if hasattr(d,"specular_factor"):d.specular_factor=.50
    o=bpy.data.objects.new(n,d);scene.collection.objects.link(o)
    o.location=center+Vector(offset)*scale
    o.rotation_euler=(center-o.location).to_track_quat("-Z","Y").to_euler()
    return {"power_w":power,"size":d.size,"color":list(color),"offset":list(offset)}
lights={
    "key":area("Natural_Window",(-.95,-1.55,1.10),300,1.45,(1.0,.98,.95)),
    "fill":area("Soft_Reflector",(1.1,-1.3,.35),160,1.65,(.97,.98,1.0)),
    "rim":area("Soft_Separation",(.1,.9,1.0),45,1.3,(1.,1.,1.))}
scene.world=bpy.data.worlds.new("Natural_Neutral_World")
scene.world.use_nodes=True
bg=scene.world.node_tree.nodes["Background"]
bg.inputs[0].default_value=(.22,.22,.22,1)
bg.inputs[1].default_value=.55
scene.display_settings.display_device="sRGB"
scene.view_settings.view_transform="AgX"
scene.view_settings.look="None"
scene.view_settings.exposure=-.10
scene.view_settings.gamma=1.
if hasattr(scene.eevee,"taa_render_samples"):scene.eevee.taa_render_samples=16
sample(min(count-1,27))
lid_deltas=relax_eyelids()
def render(path,angle=0):
    r=math.radians(angle);cam.location=center+Vector((math.sin(r),-math.cos(r),0))*cam.data.ortho_scale*3
    cam.rotation_euler=(center-cam.location).to_track_quat("-Z","Y").to_euler()
    scene.render.filepath=str(path);bpy.ops.render.render(write_still=True)
report={"status":"lse_reference_experimental_not_libras","element":case,"identity":config["identity"],"source":spec["source"],"case":case,"fps":fps,"planned_frames":count,"handshape":"estimated flexions and L base; unvalidated","direction":"manually annotated source 2D wrist path; depth and rotations estimated","source_keyframes":keyframes,"source_fps":spec["source_fps"],"skin_patch_triangles":{s:len(ts) for s,(_,ts) in patches.items()},"frames":[],"visual_revision":"natural-v1","render_engine":scene.render.engine,"lights":lights,"view_transform":"AgX","exposure_ev":-.10,"eyelid_measured_world_z_offsets":lid_deltas,"eyelid_requested_upper":-.0035,"eyelid_requested_lower":.0010,"materials":"original node materials; no recoloring"}
def save():(out/"report.json").write_text(json.dumps(report,indent=2),encoding="utf-8")
prev=None
for f in range(count):
    phase,l,r,turn=sample(f);w=Vector(r["actual"]);vel=(w-prev).length*fps/sw if prev is not None else None;prev=w
    report["frames"].append({"frame":f,"time_s":f/fps,"phase":phase,"base":l,"active":r,"estimated_hand_axis_angle_deg":turn,"active_speed_shoulder_widths_s":vel,"active_behind_base_depth_shoulder_widths":(r["actual"][1]-l["actual"][1])/sw,**probe()})
    save();render(out/("frame-%03d.png"%f))
    if f in {round(r[0]*fps/spec["source_fps"]) for r in keyframes}:render(out/("oblique-%03d.png"%f),45)
report["rendered_frames"]=count;report["available_frames"]=sum(bool(f["available"]) for f in report["frames"]);report["overlap_frames"]=sum(bool(f.get("inter_hand_triangle_overlaps")) for f in report["frames"]);save()
