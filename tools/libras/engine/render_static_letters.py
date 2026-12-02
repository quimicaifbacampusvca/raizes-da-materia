"""Snow A prototype. Run in Blender 4.5; never overwrite source model."""
import bpy, math, json, os, hashlib, traceback
import numpy as np
from mathutils.bvhtree import BVHTree
from pathlib import Path
from mathutils import Vector, Quaternion, Matrix
letter=os.environ["LETTER"]
root=Path("tools/libras/alphabet/poses")
config=json.loads((root/(letter+".json")).read_text())
out=Path("snow-letters")/letter; out.mkdir(parents=True,exist_ok=True)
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
# Evaluated-mesh overlap probe copied from the targeted calibration V2.
# Keep candidate diagnostics even if topology/segmentation is unavailable.

def build_collision():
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
            me.calc_loop_triangles()
            tris=np.array([tuple(t.vertices) for t in me.loop_triangles],dtype=np.int32)
            return coords,tris,hashlib.sha256(tris.tobytes()).hexdigest()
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
                
                if "palm" in (x,y):
                    other=y if x=="palm" else x
                    if other.endswith("1"):continue
                else:
                    if x[:-1]==y[:-1] and abs(int(x[-1])-int(y[-1]))<=1:continue
                    if x.endswith("1") and y.endswith("1"):continue
                pairs=trees[x].overlap(trees[y])
                if pairs:hits[x+" vs "+y]=len(pairs)
        needed=["palm"]+[d+str(i) for d in DIGITS for i in (1,2,3)]
        missing=[k for k in needed if k not in trees]
        return {"available":not missing,"missing_regions":missing,"patches":len(trees),
            "intersecting_triangle_pairs":hits,"method":"evaluated-neutral-nearest-bone-segment"}
    base_collision=collision_probe()
    
    return collision_probe,base_collision,{k:len(v[1]) for k,v in patches.items()}
try:
    probe,base_collision,coverage=build_collision()
except Exception as exc:
    traceback.print_exc()
    probe=lambda:{"available":False,"reason":"geometry initialization unavailable","intersecting_triangle_pairs":{}}
    base_collision=probe();coverage={}
def inspect_collision():
    try:
        c=probe()
    except Exception as exc:
        c={"available":False,"reason":str(exc),"intersecting_triangle_pairs":{}}
    new={}
    if c.get("available") and base_collision.get("available"):
        new={k:v-base_collision["intersecting_triangle_pairs"].get(k,0) for k,v in c["intersecting_triangle_pairs"].items() if v>base_collision["intersecting_triangle_pairs"].get(k,0)}
    return {"sample":c,"new_overlap_counts":new}
# Sample the candidate sweep, retaining the requested target even if overlap
# is reported; preview artifacts are NOT production-approved outputs.
sweep=[]
for i in range(9):
    f=i/8
    handshape(f)
    sweep.append({"fraction":f,**inspect_collision()})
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

scene.render.engine="BLENDER_EEVEE_NEXT"
scene.render.resolution_x=768;scene.render.resolution_y=432;scene.render.resolution_percentage=100
scene.render.image_settings.file_format="PNG";scene.render.film_transparent=False
# Select low sample count when this Blender build exposes the setting.
sample_setting=None
eevee=getattr(scene,"eevee",None)
if eevee:
    for prop in ("taa_render_samples","taa_samples"):
        if hasattr(eevee,prop):
            setattr(eevee,prop,8);sample_setting=prop;break
# If no compatible sample property, render with Workbench to guarantee an inexpensive preview.
if sample_setting is None:
    scene.render.engine="BLENDER_WORKBENCH"
    scene.display.shading.light="STUDIO"
    scene.display.shading.color_type="MATERIAL"
    scene.display.shading.show_shadows=True
report={"letter":letter,"status":"experimental_unvalidated","pose":config,"rig":rig.name,
        "camera":"waist-up","fps":12,"frames":24,"duration_seconds":2.0,
        "render_engine":scene.render.engine,"sample_setting":sample_setting,
        "face_morphs":face_tracks,"eyelid_experimental_controls":lid_tracks,
        "collision_method":"partial evaluated mesh patch overlap, not full containment or contact solver",
        "collision_coverage":coverage,"baseline_collision":base_collision,"candidate_sweep":sweep,
        "timeline":[],"credits":"Snow Rig (CC) Blender Foundation | studio.blender.org"}
def save(): (out/"metadata.json").write_text(json.dumps(report,indent=2),encoding="utf-8")
save()
scene.frame_set(13);update()
scene.render.filepath=str(out/(letter+".png"));bpy.ops.render.render(write_still=True)
# Closeups of the actual held configuration from frontal, oblique, side.
original_matrix=cam.matrix_world.copy();original_scale=cam.data.ortho_scale
hc=world(pb("Wrist.R").head)+Vector((0,0,.07))
cam.data.ortho_scale=.32
for label,angle in (("hand-front",0),("hand-oblique",45),("hand-side",90)):
    rad=math.radians(angle)
    cam.location=hc+Vector((math.sin(rad),-math.cos(rad),0))*.9
    cam.rotation_euler=(hc-cam.location).to_track_quat("-Z","Y").to_euler()
    scene.render.filepath=str(out/(label+".png"));bpy.ops.render.render(write_still=True)
cam.matrix_world=original_matrix;cam.data.ortho_scale=original_scale
for f in range(1,25):
    scene.frame_set(f);update()
    report["timeline"].append({"frame":f,**inspect_collision()})
    save()
    scene.render.filepath=str(out/("frame-%03d.png"%(f-1)))
    bpy.ops.render.render(write_still=True)
report["rendered_frames"]=24
report["collision_review_required"]=True
save()
