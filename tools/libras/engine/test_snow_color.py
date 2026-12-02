"""Snow A prototype. Run in Blender 4.5; never overwrite source model."""
import bpy, math, json, os, hashlib, traceback
import numpy as np
from mathutils.bvhtree import BVHTree
from pathlib import Path
from mathutils import Vector, Quaternion, Matrix
letter=os.environ["LETTER"]
root=Path("tools/libras/alphabet/poses")
config=json.loads((root/(letter+".json")).read_text())
profile=os.environ["COLOR_PROFILE"]
out=Path("snow-color")/profile; out.mkdir(parents=True,exist_ok=True)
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

# Shared handshape engine. Every target is provisional, not a certified sign.
DIGITS=("Thumb","Index","Middle","Ring","Pinky")
side="R"
def name(d,i,prefix=""): return prefix+"Finger_%s%d.R"%(d,i)
def wrist(s): return pb("Wrist."+s)
palm=(wrist(side).matrix.to_quaternion() @ local_basis.col[2]).normalized()
up=(wrist(side).matrix.to_quaternion() @ local_basis.col[1]).normalized()
lateral=(pb(name("Index",1)).head-pb(name("Pinky",1)).head).normalized()
open_hand=snapshot()
axes={}
for d in DIGITS:
    for i in range(1,4):
        b=pb(name(d,i,"FK-"))
        axis=direction(b).cross(palm)
        if axis.length<1e-6:raise RuntimeError("Undefined flexion axis "+b.name)
        axes[(d,i)]=b.matrix.to_quaternion().inverted()@axis.normalized()
def flex(d,i,angle):
    b=pb(name(d,i,"FK-"))
    axis=(b.matrix.to_quaternion()@axes[(d,i)]).normalized()
    orient(b,Quaternion(axis,math.radians(angle)))
def handshape(fraction=1.0):
    restore(open_hand)
    for d,angles in config["flex_deg"].items():
        for i,a in enumerate(angles,1):
            if a: flex(d,i,a*fraction)
    # Aim thumb along a palm-relative direction; interpolate from neutral.
    # Each segment can be independently positioned without world-axis assumptions.
    for i,(u,l,p) in enumerate(config["thumb_directions"],1):
        b=pb(name("Thumb",i,"FK-"))
        target=(up*u+lateral*l+palm*p).normalized()
        q=direction(b).rotation_difference(target)
        orient(b,Quaternion().slerp(q,fraction))
    update()

handshape()
hold=snapshot()
# 24 independently evaluated/rendered frames, 2 seconds at 12 FPS.
# Lower-cost diagnostic preview; final video will use 30 unique FPS.
scene.render.fps=12
scene.frame_start=1;scene.frame_end=24
for frame,s in ((1,rest),(3,rest),(8,hold),(18,hold),(23,rest),(24,rest)):
    scene.frame_set(frame);restore(s)
    for n in names:
        b=pb(n)
        b.keyframe_insert("location",frame=frame,group="Manual")
        b.keyframe_insert("rotation_quaternion",frame=frame,group="Manual")
        b.keyframe_insert("scale",frame=frame,group="Manual")
# Neutral face: preserve original rig drivers except explicitly tested morphs.
face=bpy.data.objects["GEO-snow-head"].data.shape_keys
face_tracks={}
for k,target in (("Bothbrows_Up",0.0),("Bothbrows_Down",0.035)):
    morph=face.key_blocks.get(k)
    if morph is None: continue
    try: face.driver_remove(morph.path_from_id("value"))
    except (TypeError,RuntimeError): pass
    for f,v in ((1,target),(8,target),(18,target),(24,target)):
        morph.value=v;morph.keyframe_insert("value",frame=f,group="Face")
    face_tracks[k]=target
# Eyelid translation is experimental, not a verified blink.
lids=[bones.get("MSTR-Eyelid_Upper."+s) for s in ("R","L")]
lid_tracks=[]
for b in lids:
    if b is None:continue
    original=b.matrix_basis.copy()
    for f,amount in ((1,.002),(3,.002),(5,.007),(7,.002),(18,.002),(24,.002)):
        scene.frame_set(f)
        b.matrix_basis=original
        update()
        m=b.matrix.copy()
        m.translation+=rigvec((0,0,-amount))
        b.matrix=m;update()
        b.keyframe_insert("location",frame=f,group="Face")
    lid_tracks.append(b.name)
scene.frame_set(8);update()
# Camera: hips to top of head/hair, extra horizontal space for signing.
scene.frame_set(8);update()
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


# Color laboratory: identical pose and camera for all three independent jobs.
# Candidate lighting never modifies original materials or textures.
scene.render.engine="BLENDER_EEVEE_NEXT"
scene.render.resolution_x=768;scene.render.resolution_y=432;scene.render.resolution_percentage=100
scene.render.image_settings.file_format="PNG"
scene.render.image_settings.color_mode="RGB"
scene.render.image_settings.color_depth="8"
scene.render.film_transparent=False
scene.display_settings.display_device="sRGB"
if profile!="original":
    scene.view_settings.view_transform="AgX" if profile=="neutral-agx" else "Standard"
    scene.view_settings.look="None"
    scene.view_settings.exposure=0.0
    scene.view_settings.gamma=1.0
    if hasattr(scene.view_settings,"use_white_balance"):
        scene.view_settings.use_white_balance=False
    for name,power in (("LibrasKey",320),("LibrasFill",250),("LibrasRim",90)):
        data=bpy.data.lights[name];data.energy=power;data.color=(1,1,1)
    scene.world.node_tree.nodes["Background"].inputs[0].default_value=(.22,.22,.22,1)
    scene.world.node_tree.nodes["Background"].inputs[1].default_value=.45
scene.eevee.taa_render_samples=16
# Audit texture assignments without attempting unsafe automatic changes.
images=[{"name":i.name,"path":i.filepath,"space":i.colorspace_settings.name,
         "packed":bool(i.packed_file),"has_data":i.has_data} for i in bpy.data.images if i.source in ("FILE","TILED")]
materials=[]
for m in bpy.data.materials:
    if m.use_nodes and m.node_tree:
        for n in m.node_tree.nodes:
            if n.type=="TEX_IMAGE" and n.image:
                materials.append({"material":m.name,"node":n.name,"image":n.image.name,"space":n.image.colorspace_settings.name})
report={"status":"color_calibration_candidate","profile":profile,"view_transform":scene.view_settings.view_transform,
        "look":scene.view_settings.look,"display":scene.display_settings.display_device,
        "exposure":scene.view_settings.exposure,"gamma":scene.view_settings.gamma,
        "engine":scene.render.engine,"samples":scene.eevee.taa_render_samples,
        "lights":[{"name":x.name,"energy":x.data.energy,"color":list(x.data.color)} for x in scene.objects if x.type=="LIGHT" and not x.hide_render],
        "world_color":list(scene.world.node_tree.nodes["Background"].inputs[0].default_value),
        "world_strength":scene.world.node_tree.nodes["Background"].inputs[1].default_value,
        "images":images,"texture_nodes":materials,"source_frames":list(range(1,25,2)),
        "preview_fps":6,"purpose":"color and light comparison only; not a motion quality test"}
(out/"color-report.json").write_text(json.dumps(report,indent=2),encoding="utf-8")
for i,f in enumerate(report["source_frames"]):
    scene.frame_set(f);update()
    scene.render.filepath=str(out/("frame-%03d.png"%i))
    bpy.ops.render.render(write_still=True)
