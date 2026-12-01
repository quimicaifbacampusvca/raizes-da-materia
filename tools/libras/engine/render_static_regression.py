"""Snow A prototype. Run in Blender 4.5; never overwrite source model."""
import bpy, math, json, os, hashlib, traceback
import numpy as np
from mathutils.bvhtree import BVHTree
from pathlib import Path
from mathutils import Vector, Quaternion, Matrix
letter=os.environ["LETTER"]
root=Path("tools/libras/alphabet/revision-2")
config=json.loads((root/(letter+".json")).read_text())
out=Path("snow-regression")/letter; out.mkdir(parents=True,exist_ok=True)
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
lateral=(pb(name("Index",1)).head-pb(name("Pinky",1)).head)
lateral=(lateral-up*lateral.dot(up)-palm*lateral.dot(palm)).normalized()
# Measure desired thumb directions against actual deform bones, not only FK controls.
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
def handshape(fraction=1.0,thumb_fraction=None):
    if thumb_fraction is None:thumb_fraction=fraction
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
        orient(b,Quaternion().slerp(q,thumb_fraction))
        if thumb_fraction>=.999:
            # Feedback on actual deform axis, capped to avoid runaway correction.
            for attempt in range(3):
                actual=direction(pb(name("Thumb",i,"DEF-")))
                err=actual.rotation_difference(target)
                if err.angle<math.radians(3):break
                orient(b,Quaternion().slerp(err,min(0.65,math.radians(20)/max(err.angle,1e-6))))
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

# Search a connected path from neutral; do not jump past the first detected
# new nonadjacent patch overlap. This is a conservative experimental limiter,
# not a physical contact solver or a guarantee against penetration.
def safe(result):return result["sample"].get("available",False) and not result["new_overlap_counts"]
def thumb_metrics():
    result=[]
    for i,(u,l,p) in enumerate(config["thumb_directions"],1):
        target=(up*u+lateral*l+palm*p).normalized()
        actual=direction(pb(name("Thumb",i,"DEF-")))
        result.append({"joint":i,"angle_error_deg":round(math.degrees(actual.angle(target)),3)})
    return result
def search_axis(axis,fixed=0):
    accepted=0.;records=[]
    for i in range(17):
        x=i/16
        ff,tf=(x,fixed) if axis=="flex" else (fixed,x)
        handshape(ff,tf)
        c=inspect_collision()
        records.append({"fraction":x,**c})
        if not safe(c):break
        accepted=x
    return accepted,records
requested_pose={}
handshape(1,1)
requested_pose={"collision":inspect_collision(),"thumb_metrics":thumb_metrics()}
flex_fraction,flex_sweep=search_axis("flex",0)
thumb_fraction,thumb_sweep=search_axis("thumb",flex_fraction)
# B has no flexion target; a zero flex fraction does not imply reduced closure.
handshape(flex_fraction,thumb_fraction)
hold=snapshot()
hold_review={"collision":inspect_collision(),"thumb_metrics":thumb_metrics()}
# When coverage is lost, stop accepting further positions; keep a diagnostic
# preview, marked blocked. Never silently approve an unavailable probe.
blocked=not base_collision.get("available") or flex_fraction<1 or thumb_fraction<1
# For each sampled frame directly evaluate quaternion slerp and quintic easing.
# Pose matrices are in local joint coordinates, not world Euler angles.
def ease(t):
    t=max(0.,min(1.,t))
    return t*t*t*(10+t*(-15+6*t))
def blend(a,b,t):
    for n in names:
        la,qa,sa=a[n].decompose();lb,qb,sb=b[n].decompose()
        pb(n).matrix_basis=Matrix.LocRotScale(la.lerp(lb,t),qa.slerp(qb,t),sa.lerp(sb,t))
    update()
ready=open_hand
fps=30; count=75
def phase(t):
    if t<.20:return "rest",rest,rest,0.
    if t<.75:return "raise",rest,ready,ease((t-.20)/.55)
    if t<1.05:return "configure",ready,hold,ease((t-.75)/.30)
    if t<1.55:return "hold",hold,hold,0.
    if t<1.85:return "release",hold,ready,ease((t-1.55)/.30)
    if t<2.35:return "lower",ready,rest,ease((t-1.85)/.50)
    return "rest",rest,rest,0.
scene.render.fps=fps;scene.frame_start=1;scene.frame_end=count
face=bpy.data.objects["GEO-snow-head"].data.shape_keys
face_tracks={}
for k,target in (("Bothbrows_Up",0.0),("Bothbrows_Down",0.035)):
    morph=face.key_blocks.get(k)
    if morph is None:continue
    try:face.driver_remove(morph.path_from_id("value"))
    except (TypeError,RuntimeError):pass
    morph.value=target;face_tracks[k]=target
lids=[b for s in ("R","L") if (b:=bones.get("MSTR-Eyelid_Upper."+s)) is not None]
lid_base={b.name:b.matrix_basis.copy() for b in lids}
def face_at(t):
    # Smooth, symmetric experimental blink plus mild neutral lid relaxation.
    # No claim of full eyelid closure; render close-ups for review.
    pulse=math.exp(-((t-.16)/.065)**2)+math.exp(-((t-2.31)/.065)**2)
    for b in lids:
        b.matrix_basis=lid_base[b.name];update()
        m=b.matrix.copy();m.translation+=rigvec((0,0,-(.0025+.005*min(1,pulse))))
        b.matrix=m;update()
def sample(f):
    scene.frame_set(f+1)
    t=f/fps;label,a,b,u=phase(t);blend(a,b,u);face_at(t)
    return label,u
sample(39)
head=bpy.data.objects["GEO-snow-head"]
head_pts=[head.matrix_world@Vector(p) for p in head.bound_box]
hair_pts=[o.matrix_world@Vector(p) for o in scene.objects if o.type=="MESH" and o.name.startswith("GEO-snow-hair") for p in o.bound_box]
top=max(p.z for p in head_pts+hair_pts);waist=world(pb("Hips").head).z
height=max(top-waist,.1)*1.08
center=Vector((hips.x,hips.y,(top+waist)/2))
cam=bpy.data.objects.new("RegressionCamera",bpy.data.cameras.new("RegressionCamera"))
scene.collection.objects.link(cam);scene.camera=cam
cam.location=center+Vector((0,-3*height,0));cam.rotation_euler=(center-cam.location).to_track_quat("-Z","Y").to_euler()
cam.data.type="ORTHO";cam.data.ortho_scale=height*16/9
for o in scene.objects:
    if o.type=="LIGHT":o.hide_render=True
def light(name,offset,power,size):
    data=bpy.data.lights.new(name,"AREA");data.energy=power;data.shape="DISK";data.size=size;data.color=(1,1,1)
    o=bpy.data.objects.new(name,data);scene.collection.objects.link(o)
    o.location=center+Vector(offset)*height
    o.rotation_euler=(center-o.location).to_track_quat("-Z","Y").to_euler()
light("RegressionKey",(-1.2,-2,1.6),320,1.5*height)
light("RegressionFill",(1.4,-1.5,.8),250,1.8*height)
light("RegressionRim",(0,1,1.8),90,1.3*height)
scene.world=bpy.data.worlds.new("RegressionNeutral")
scene.world.use_nodes=True
scene.world.node_tree.nodes["Background"].inputs[0].default_value=(.22,.22,.22,1)
scene.world.node_tree.nodes["Background"].inputs[1].default_value=.45
scene.render.engine="BLENDER_EEVEE_NEXT"
scene.eevee.taa_render_samples=8
scene.display_settings.display_device="sRGB"
scene.view_settings.view_transform="AgX";scene.view_settings.look="None"
scene.view_settings.exposure=0.;scene.view_settings.gamma=1.
if hasattr(scene.view_settings,"use_white_balance"):scene.view_settings.use_white_balance=False
scene.render.resolution_x=768;scene.render.resolution_y=432;scene.render.resolution_percentage=100
scene.render.image_settings.file_format="PNG";scene.render.image_settings.color_mode="RGB";scene.render.image_settings.color_depth="8"
scene.render.film_transparent=False
report={"letter":letter,"version":config["version"],"status":"experimental_unvalidated","pose":config,
"fps":fps,"frames":count,"duration_seconds":count/fps,"render_engine":scene.render.engine,
"light_profile":"neutral-agx","collision_method":"fixed neutral triangle indices with evaluated polygon connectivity hash; incomplete nonadjacent patch detector",
"collision_coverage":coverage,"baseline_collision":base_collision,"requested_pose":requested_pose,
"flex_sweep":flex_sweep,"thumb_sweep":thumb_sweep,"accepted_flex_fraction":flex_fraction,"accepted_thumb_fraction":thumb_fraction,
"hold_review":hold_review,"target_limited_or_blocked":blocked,"face_tracks":face_tracks,"eyelid_controls":[b.name for b in lids],
"timeline":[],"credits":"Snow Rig (CC) Blender Foundation | studio.blender.org"}
def save():(out/"metadata.json").write_text(json.dumps(report,indent=2),encoding="utf-8")
def render(p):scene.render.filepath=str(p);bpy.ops.render.render(write_still=True)
save();render(out/(letter+".png"))
original_matrix=cam.matrix_world.copy();original_scale=cam.data.ortho_scale
points=[world(wrist(side).head)]+[world(pb(name(d,i,"DEF-")).tail) for d in DIGITS for i in (1,2,3)]
hc=sum(points,Vector((0,0,0)))/len(points)
cam.data.ortho_scale=max(.27,2.7*max((p-hc).length for p in points))
for label,angle in (("hand-front",0),("hand-oblique",45),("hand-side",90)):
    rad=math.radians(angle);cam.location=hc+Vector((math.sin(rad),-math.cos(rad),0))*.9
    cam.rotation_euler=(hc-cam.location).to_track_quat("-Z","Y").to_euler();render(out/(label+".png"))
cam.matrix_world=original_matrix;cam.data.ortho_scale=original_scale
prev=None;prev_v=None
for f in range(count):
    label,u=sample(f)
    tip=world(pb(name("Index",3,"DEF-")).tail)
    v=(tip-prev)*fps if prev is not None else None
    acc=(v-prev_v)*fps if v is not None and prev_v is not None else None
    rec={"frame":f,"time_s":f/fps,"phase":label,"easing":u,"index_tip_world":list(tip),
         "tip_speed_world_per_s":v.length if v is not None else None,
         "tip_acceleration_world_per_s2":acc.length if acc is not None else None,**inspect_collision()}
    report["timeline"].append(rec);save()
    render(out/("frame-%03d.png"%f))
    prev=tip.copy();prev_v=v
report["rendered_frames"]=count
report["collision_available_frames"]=sum(x["sample"].get("available",False) for x in report["timeline"])
report["new_overlap_frames"]=sum(bool(x["new_overlap_counts"]) for x in report["timeline"])
report["review_required"]=True;save()
