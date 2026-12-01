"""Snow A prototype. Run in Blender 4.5; never overwrite source model."""
import bpy, math, json
from pathlib import Path
from mathutils import Vector, Quaternion, Matrix
out=Path("snow-A"); out.mkdir(exist_ok=True)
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
# Curl four fingers towards the palm. Angles are a first prototype,
# not an approved pose; a human must review thumb opposition and collisions.
palm=rigvec((0,-1,0)).normalized()
digit_report={}
# A2: per-digit flexion; trial values subject to visual review.
finger_angles={"Index":(82,92,58),"Middle":(78,88,56),"Ring":(74,84,54),"Pinky":(68,80,50)}
for digit,angles in finger_angles.items():
    b0=pb("FK-Finger_"+digit+"1.R")
    tip=pb("Finger_"+digit+"3.R")
    before=world(tip.tail).copy()
    axis=direction(b0).cross(palm).normalized()
    if axis.length<0.1: raise RuntimeError("Invalid curl axis "+digit)
    for i,angle in enumerate(angles,1):
        orient(pb("FK-Finger_%s%d.R"%(digit,i)),Quaternion(axis,math.radians(angle)))
    after=world(tip.tail)
    digit_report[digit]={"tip_displacement":(after-before).length,"trial_angles_deg":list(angles)}
    if (after-before).length<0.006: raise RuntimeError("Finger failed to move: "+digit)
# Bring fingers together toward the middle finger in the actual hand plane.
for digit in ("Index","Ring","Pinky"):
    b=pb("FK-Finger_"+digit+"1.R")
    center_digit=pb("Finger_Middle1.R").head
    lateral=(center_digit-b.head)
    lateral-=palm*lateral.dot(palm)
    lateral-=rigvec((0,0,1))*lateral.dot(rigvec((0,0,1)).normalized())
    if lateral.length>1e-6:
        aim(b,direction(b)+lateral.normalized()*0.05)
# Thumb: align alongside index, not over the folded fingertips.
# Use actual index-side vector rather than shoulder-side sign.
index_base=pb("Finger_Index1.R").head
middle_base=pb("Finger_Middle1.R").head
lateral=(index_base-middle_base).normalized()
up=rigvec((0,0,1)).normalized()
thumb=pb("FK-Finger_Thumb1.R")
aim(thumb,up*0.65+lateral*0.28+palm*0.10)
aim(pb("FK-Finger_Thumb2.R"),up*0.85-lateral*0.10+palm*0.05)
aim(pb("FK-Finger_Thumb3.R"),up*0.80-lateral*0.08-palm*0.08)
update()
hold=snapshot()
# Manual body pose track, kept separate from facial track.
scene.render.fps=15
scene.frame_start=1;scene.frame_end=33
for frame,s in ((1,rest),(5,rest),(11,hold),(25,hold),(31,rest),(33,rest)):
    scene.frame_set(frame);restore(s)
    for n in names:
        b=pb(n)
        b.keyframe_insert("location",frame=frame,group="Manual")
        b.keyframe_insert("rotation_quaternion",frame=frame,group="Manual")
        b.keyframe_insert("scale",frame=frame,group="Manual")
# Tested facial shape: subtle symmetrical brow activity. Neutral mouth;
# do not add a linguistic expression to a manual letter.
face=bpy.data.objects["GEO-snow-head"].data.shape_keys
brow=face.key_blocks.get("Bothbrows_Up")
if brow is None: raise RuntimeError("Verified brow key unavailable")
try: face.driver_remove(brow.path_from_id("value"))
except (TypeError,RuntimeError): pass
for f,v in ((1,0.0),(7,0.0),(12,0.02),(22,0.01),(29,0.0),(33,0.0)):
    brow.value=v; brow.keyframe_insert("value",frame=f,group="Face")
# Camera: hips to top of head/hair, extra horizontal space for signing.
scene.frame_set(10);update()
head=bpy.data.objects["GEO-snow-head"]
head_pts=[head.matrix_world@Vector(p) for p in head.bound_box]
hair_pts=[o.matrix_world@Vector(p) for o in scene.objects if o.type=="MESH" and o.name.startswith("GEO-snow-hair") for p in o.bound_box]
top=max(p.z for p in head_pts+hair_pts)
waist=world(pb("Hips").head).z
height=max(top-waist,0.1)*1.15
center=Vector((hips.x,hips.y,(top+waist)/2))
cam=bpy.data.objects.new("LibrasPreviewCamera",bpy.data.cameras.new("LibrasPreviewCamera"))
scene.collection.objects.link(cam);cam.location=center+Vector((0,-3*height,0))
cam.rotation_euler=(center-cam.location).to_track_quat("-Z","Y").to_euler()
cam.data.type="ORTHO";cam.data.ortho_scale=height*16/9;scene.camera=cam
# Use actual materials and neutral, soft lighting, rather than the diagnostic Workbench.
for o in scene.objects:
    if o.type=="LIGHT": o.hide_render=True
def light(name, offset, power, size):
    data=bpy.data.lights.new(name,"AREA");data.energy=power;data.shape="DISK";data.size=size
    o=bpy.data.objects.new(name,data);scene.collection.objects.link(o)
    o.location=center+Vector(offset)*height
    o.rotation_euler=(center-o.location).to_track_quat("-Z","Y").to_euler()
light("LibrasKey",( -1.2,-2,1.6),450,1.5*height)
light("LibrasFill",(1.4,-1.5,0.8),250,1.8*height)
light("LibrasRim",(0,1,1.8),180,1.3*height)
scene.world=bpy.data.worlds.new("LibrasNeutral")
scene.world.use_nodes=True
scene.world.node_tree.nodes["Background"].inputs[0].default_value=(0.19,0.22,0.26,1)
scene.world.node_tree.nodes["Background"].inputs[1].default_value=0.6
# Save diagnostic metadata before rendering so failures are inspectable.
report={"status":"A2_prototype_unvalidated","rig":rig.name,"switches":switches,"digit_tests":digit_report,
"wrist_displacement":(hold_wrist-rest_wrist).length,"face":{"shape":"Bothbrows_Up","peak":0.02,"blink":"not yet calibrated"},
"camera":"waist-up frontal","preview_fps":15,"resolution":[960,540],"duration_seconds":2.2,
"credits":"Snow Rig (CC) Blender Foundation | studio.blender.org"}
(out/"A-metadata.json").write_text(json.dumps(report,indent=2))
scene.render.engine="BLENDER_EEVEE_NEXT"
scene.render.resolution_x=960;scene.render.resolution_y=540;scene.render.resolution_percentage=100
scene.render.image_settings.file_format="PNG"
scene.render.film_transparent=False
scene.frame_set(16);scene.render.filepath=str(out/"A.png")
bpy.ops.render.render(write_still=True)
scene.render.filepath=str(out/"frame-")
bpy.ops.render.render(animation=True)
