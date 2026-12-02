"""Snow A prototype. Run in Blender 4.5; never overwrite source model."""
import bpy, math, json, os, sys, traceback
import numpy as np
from pathlib import Path
from mathutils import Vector, Quaternion, Matrix
group=os.environ["SNOW_TEST_GROUP"]
out=Path("snow-calibration")/group; out.mkdir(parents=True,exist_ok=True)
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
for digit in ("Thumb","Index","Middle","Ring","Pinky"):
    for i in range(1,4):
        fk("Finger_%s%d.R"%(digit,i))
update()
names=["FK-"+p+"."+s for s in ("L","R") for p in ("UpperArm","Forearm","Wrist")]+["FK-Finger_%s%d.R"%(d,i) for d in ("Thumb","Index","Middle","Ring","Pinky") for i in range(1,4)]
for name in names:
    b=pb(name); b.rotation_mode="QUATERNION"
# Determine wrist-local longitudinal and palm axes from the neutral T pose.
w=pb("Wrist.R")
r0=w.matrix.to_quaternion()
long=(pb("Finger_Middle1.R").head-w.head).normalized()
down=rigvec((0,0,-1)).normalized()
normal=(down-long*down.dot(long)).normalized()
local_long=r0.inverted()@long; local_normal=r0.inverted()@normal
def basis(y,z):
    y=y.normalized(); z=(z-y*z.dot(y)).normalized(); x=y.cross(z).normalized()
    return Matrix((x,y,z)).transposed()
local_basis=basis(local_long,local_normal)
def wrist_up():
    b=pb("FK-Wrist.R")
    target=basis(rigvec((0,0,1)),rigvec((0,-1,0)))
    rot=(target@local_basis.inverted()).to_quaternion()
    m=b.matrix.copy(); loc,_,scale=m.decompose()
    b.matrix=Matrix.LocRotScale(loc,rot,scale); update()
def snapshot():
    return {n:pb(n).matrix_basis.copy() for n in names}
def restore(s):
    for n,m in s.items(): pb(n).matrix_basis=m
    update()
initial=snapshot()
# Neutral stance: arms at sides, elbow lightly bent.
for s,side in (("R",-1),("L",1)):
    # Determine side sign from model rather than hardcoding mirrored coordinates.
    shoulder=world(pb("UpperArm."+s).head)
    hips=world(pb("Hips").head)
    side=1 if shoulder.x>hips.x else -1
    aim(pb("FK-UpperArm."+s),rigvec((side*0.20,0,-1)))
    aim(pb("FK-Forearm."+s),rigvec((side*0.08,-0.15,-1)))
rest=snapshot()
rest_wrist=world(pb("Wrist.R").head).copy()
# Raise hand on dominant side, just outside torso, with forearm near vertical.
shoulder=world(pb("UpperArm.R").head); hips=world(pb("Hips").head)
side=1 if shoulder.x>hips.x else -1
aim(pb("FK-UpperArm.R"),rigvec((side*0.30,-0.30,-1)))
aim(pb("FK-Forearm.R"),rigvec((-side*0.10,-0.28,1)))
wrist_up()
update()
hold_wrist=world(pb("Wrist.R").head).copy()
if (hold_wrist-rest_wrist).length<0.035: raise RuntimeError("Wrist failed to move")

# Calibration probes, not linguistic poses. Each matrix job opens an independent
# copy of the official blend; no changes are saved to the model.
groups=("fingers","thumb","wrists","arms","head-trunk","eyes","face")
assert group in groups
for s in ("L","R"):
    for digit in ("Thumb","Index","Middle","Ring","Pinky"):
        if s=="L":
            for i in range(1,4): fk("Finger_%s%d.%s"%(digit,i,s))
# Keep the known raised hand for detailed hand tests.
raised=snapshot()
if group not in ("fingers","thumb","wrists"): restore(rest)
# Enable explicit FK paths only for controls confirmed by actual constraints.
if group in ("arms","head-trunk"):
    for n in ("Shoulder.L","Shoulder.R","Neck","Head","Chest"):
        if bones.get(n) and bones.get("FK-"+n):
            if any(c.type=="COPY_TRANSFORMS" and c.subtarget=="FK-"+n for c in pb(n).constraints): fk(n)
update()
# Record complete pose so every probe starts from the same state.
baseline={b.name:b.matrix_basis.copy() for b in bones}
head=bpy.data.objects["GEO-snow-head"]
face=head.data.shape_keys
face_keys={k.name:k.value for k in face.key_blocks}
meshes=[o for o in scene.objects if o.type=="MESH" and o.visible_get() and not o.hide_render]
def capture():
    update()
    dg=bpy.context.evaluated_depsgraph_get()
    data={}
    for o in meshes:
        ev=o.evaluated_get(dg); me=ev.to_mesh()
        try:
            arr=np.empty(len(me.vertices)*3,dtype=np.float32)
            me.vertices.foreach_get("co",arr)
            xyz=arr.reshape((-1,3))
            m=np.array(ev.matrix_world,dtype=np.float32)
            data[o.name]=xyz@m[:3,:3].T+m[:3,3]
        finally: ev.to_mesh_clear()
    return data
def reset():
    for n,m in baseline.items(): pb(n).matrix_basis=m
    for k,v in face_keys.items():
        if k!="Basis": face.key_blocks[k].value=v
    update()
def localrot(name,axis,deg,t):
    b=pb(name)
    loc,q,sc=b.matrix_basis.decompose()
    b.matrix_basis=Matrix.LocRotScale(loc,q@Quaternion(Vector(axis),math.radians(deg*t)),sc)
    update()
def rot_world(name,axis,deg,t):
    orient(pb(name),Quaternion(rigvec(axis).normalized(),math.radians(deg*t)))
def face_value(name,value,t):
    k=face.key_blocks[name]
    try: face.driver_remove(k.path_from_id("value"))
    except (TypeError,RuntimeError): pass
    k.value=face_keys[name]+(value-face_keys[name])*t
    update()
def trans(name,axis,distance,t):
    b=pb(name); m=b.matrix.copy();m.translation+=rigvec(axis)*distance*t;b.matrix=m;update()
tests=[]
def add(label,controls,fn):
    tests.append((label,controls,fn))
def addrot(label,n,axis,deg):
    if bones.get(n): add(label,[n],lambda t,n=n,axis=axis,deg=deg:localrot(n,axis,deg,t))
if group=="fingers":
    for digit in ("Index","Middle","Ring","Pinky"):
        n0="FK-Finger_"+digit+"1.R"
        axis=direction(pb(n0)).cross(rigvec((0,-1,0))).normalized()
        for i in range(1,4):
            n="FK-Finger_%s%d.R"%(digit,i)
            add(digit.lower()+"-"+str(i),[n],lambda t,n=n,a=axis.copy():orient(pb(n),Quaternion(a,math.radians(45*t))))
    def close(t):
        for digit in ("Index","Middle","Ring","Pinky"):
            axis=direction(pb("FK-Finger_"+digit+"1.R")).cross(rigvec((0,-1,0))).normalized()
            for i,angle in enumerate((65,78,48),1):
                orient(pb("FK-Finger_%s%d.R"%(digit,i)),Quaternion(axis,math.radians(angle*t)))
    add("close-four-fingers",["FK-Finger_%s%d.R"%(d,i) for d in ("Index","Middle","Ring","Pinky") for i in range(1,4)],close)
elif group=="thumb":
    for i in range(1,4):
        n="FK-Finger_Thumb%d.R"%i
        for axis,label in (((1,0,0),"x"),((0,0,1),"z")):
            addrot("thumb-%d-%s"%(i,label),n,axis,30)
    def opposition(t):
        n="FK-Finger_Thumb1.R"; b=pb(n)
        target=pb("Finger_Index1.R").head
        q=direction(b).rotation_difference((target-b.head).normalized())
        orient(b,Quaternion().slerp(q,t))
    add("thumb-toward-index",["FK-Finger_Thumb1.R"],opposition)
elif group=="wrists":
    for ax,name in (((1,0,0),"x"),((0,1,0),"y"),((0,0,1),"z")):
        for sign,tag in ((1,"positive"),(-1,"negative")):
            addrot("wrist-"+name+"-"+tag,"FK-Wrist.R",ax,sign*30)
    addrot("forearm-twist","FK-Forearm.R",(0,1,0),45)
elif group=="arms":
    for s in ("R","L"):
        for part,axis,deg in (("Shoulder",(0,0,1),15),("UpperArm",(1,0,0),35),("UpperArm",(0,0,1),35),("Forearm",(1,0,0),55)):
            addrot(part.lower()+"-"+s+"-"+str(axis.index(1)),"FK-"+part+"."+s,axis,deg)
    def bilateral(t):
        for s in ("R","L"):
            sh=world(pb("UpperArm."+s).head); side=1 if sh.x>hips.x else -1
            for n,v in (("FK-UpperArm."+s,(side*0.2,-0.35,-1)),("FK-Forearm."+s,(-side*0.25,-0.5,1))):
                b=pb(n);q=direction(b).rotation_difference(rigvec(v).normalized())
                orient(b,Quaternion().slerp(q,t))
    add("bilateral-lift",["FK-"+part+"."+s for s in ("R","L") for part in ("UpperArm","Forearm")],bilateral)
elif group=="head-trunk":
    for part in ("Head","Neck","Chest","Spine"):
        for axis,tag in (((1,0,0),"pitch"),((0,1,0),"roll"),((0,0,1),"yaw")):
            addrot(part.lower()+"-"+tag,"FK-"+part,axis,12)
elif group=="eyes":
    for ax,tag in (((1,0,0),"horizontal"),((0,0,1),"vertical")):
        for sign,d in ((1,"positive"),(-1,"negative")):
            if bones.get("TGT-Eyes"):
                add("gaze-"+tag+"-"+d,["TGT-Eyes"],lambda t,a=ax,s=sign:trans("TGT-Eyes",a,s*0.035,t))
    for level in ("Upper","Lower"):
        for axis,tag in (((1,0,0),"x"),((0,0,1),"z")):
            for sign,d in ((1,"positive"),(-1,"negative")):
                ns=["MSTR-Eyelid_"+level+"."+s for s in ("R","L")]
                if all(bones.get(n) for n in ns):
                    def eyelids(t,ns=ns,axis=axis,sign=sign):
                        for n in ns: localrot(n,axis,sign*15,t)
                    add("eyelid-"+level.lower()+"-"+tag+"-"+d,ns,eyelids)
    ns=["MSTR-Eyelid_Upper."+s for s in ("R","L")]
    if all(bones.get(n) for n in ns):
        def lid_translation(t):
            for n in ns: trans(n,(0,0,-1),0.008,t)
        add("upper-lid-down-probe",ns,lid_translation)
elif group=="face":
    for label,keys,val in (
        ("brow-up",["Bothbrows_Up"],0.5),("brow-down",["Bothbrows_Down"],0.5),
        ("brow-in",["RIG-snow-EyebrowsIn.L","RIG-snow-EyebrowsIn.R"],0.5),
        ("jaw-open",["RIG-snow-JawOpen"],0.5),
        ("lip-narrow",["RIG-snow-LipsNarrow.L","RIG-snow-LipsNarrow.R"],0.5),
        ("lip-wide",["RIG-snow-LipsWide.L","RIG-snow-LipsWide.R"],0.5),
        ("smile",["Smile.L","Smile.R"],0.5),
        ("cheek-puff",["RIG-snow-CheekPuff.L","RIG-snow-CheekPuff.R"],0.5),
        ("lip-roll-in",["RIG-snow-Lip_Upper_RollIn","RIG-snow-Lip_Lower_RollIn"],0.5)):
        if all(face.key_blocks.get(k) for k in keys):
            def morph(t,ks=keys,v=val):
                for k in ks: face_value(k,v,t)
            add(label,keys,morph)
# Camera profiles, using known dimensions from the source model.
scene.render.engine="BLENDER_WORKBENCH"
scene.render.resolution_x=640;scene.render.resolution_y=480;scene.render.resolution_percentage=100
scene.render.image_settings.file_format="PNG"
scene.display.shading.light="STUDIO"
scene.display.shading.color_type="MATERIAL"
scene.display.shading.show_shadows=True
scene.display.shading.show_cavity=True
scene.display.shading.background_type="WORLD"
cam=bpy.data.objects.new("CalibrationCamera",bpy.data.cameras.new("CalibrationCamera"))
scene.collection.objects.link(cam);scene.camera=cam;cam.data.type="ORTHO"
pts=[head.matrix_world@Vector(p) for p in head.bound_box]
top=max(p.z for p in pts)
lo=min(p.z for p in pts)
if group in ("fingers","thumb"):
    center=world(pb("Wrist.R").head)+Vector((0,0,0.08))
    span=0.34
elif group=="wrists":
    center=world(pb("Wrist.R").head)+Vector((0,0,-0.05))
    span=0.65
elif group in ("eyes","face"):
    center=sum(pts,Vector())/len(pts); span=max(top-lo,0.1)*1.5
else:
    waist=world(pb("Hips").head).z
    center=Vector((hips.x,hips.y,(top+waist)/2));span=max(top-waist,0.1)*1.6
def camera(angle):
    rad=math.radians(angle)
    cam.location=center+Vector((math.sin(rad),-math.cos(rad),0))*max(span*3,0.3)
    cam.rotation_euler=(center-cam.location).to_track_quat("-Z","Y").to_euler()
    cam.data.ortho_scale=span
def render(path,angle=0):
    camera(angle)
    scene.render.filepath=str(path)
    bpy.ops.render.render(write_still=True)
baseline_mesh=capture()
report={"group":group,"status":"calibration_only","rig":rig.name,"tests":[],"credits":"Snow Rig (CC) Blender Foundation | studio.blender.org"}
def save():
    (out/"report.json").write_text(json.dumps(report,indent=2),encoding="utf-8")
def metrics(after):
    vals=[]
    for n,b in baseline_mesh.items():
        c=after.get(n)
        if c is None or c.shape!=b.shape or not len(b): continue
        d=np.linalg.norm(c-b,axis=1)
        vals.append({"mesh":n,"max":float(d.max()),"rms":float(np.sqrt(np.mean(d*d))),"vertices_moved":int((d>1e-5).sum())})
    return sorted(vals,key=lambda x:x["max"],reverse=True)
save()
render(out/"00-neutral.png")
for label,controls,fn in tests:
    reset()
    rec={"id":label,"controls":controls}
    try:
        fn(1.0)
        changes=metrics(capture())
        rec["mesh_deltas"]=changes
        rec["deformation_observed"]=any(x["vertices_moved"]>0 for x in changes)
        render(out/(label+"-front.png"))
        if group in ("fingers","thumb","wrists","eyes","face"):
            render(out/(label+"-oblique.png"),45)
        rec["status"]="rendered"
    except Exception as e:
        rec["status"]="error"; rec["error"]=str(e);traceback.print_exc()
    report["tests"].append(rec);save()
# True interpolated samples (not a slideshow of unrelated endpoints).
# Choose the last successful probe with measured deformation.
chosen=next(((l,c,f) for l,c,f in reversed(tests) if any(r["id"]==l and r.get("deformation_observed") and r["status"]=="rendered" for r in report["tests"])),None)
if chosen:
    report["motion_clip_probe"]=chosen[0];save()
    for i in range(17):
        reset()
        t=(1-math.cos(2*math.pi*i/16))/2
        chosen[2](t)
        render(out/("motion-%03d.png"%i))
report["probe_count"]=len(report["tests"])
report["deforming_count"]=sum(r.get("deformation_observed",False) for r in report["tests"])
save()
print(json.dumps({"group":group,"probes":report["probe_count"],"deforming":report["deforming_count"],"motion_clip":report.get("motion_clip_probe")}))
if not chosen: raise RuntimeError("No visually rendered deforming probe in "+group)
