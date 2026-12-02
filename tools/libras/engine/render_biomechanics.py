"""Snow A prototype. Run in Blender 4.5; never overwrite source model."""
import bpy, math, json, os, hashlib, traceback
import numpy as np
from mathutils.bvhtree import BVHTree
from pathlib import Path
from mathutils import Vector, Quaternion, Matrix
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from biomechanics import DIGIT_RATIOS, target_angles, motion_angles, smooth
case=os.environ["BIO_CASE"]
out=Path("snow-biomechanics")/case; out.mkdir(parents=True,exist_ok=True)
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


# Diagnostic tests remain separate from alphabet rendering. We deliberately
# sample requested trajectories to locate potential intersections; no approval.
target=target_angles(case)
fps=30
scene.render.fps=fps
targets=["Index","Middle","Ring","Pinky"] if case=="opposition" else [None]
frames_per=60 if case=="opposition" else 75
def set_fingers(phase,u):
    restore(open_hand)
    for d,angles in target.items():
        for i,a in enumerate(motion_angles(angles,phase,u),1):
            if a:flex(d,i,a)
def tip(d):return world(pb(name(d,3,"DEF-")).tail)
def thumb_distance(d):return (tip("Thumb")-tip(d)).length
def solve_thumb(d):
    # Experimental bounded CCD toward another fingertip's skeletal endpoint.
    # Endpoint proximity is not skin contact; never claim contact or safe pose.
    before=thumb_distance(d)
    for _ in range(8):
        for i in (3,2,1):
            b=pb(name("Thumb",i,"FK-"));prev=b.matrix_basis.copy()
            joint=world(pb(name("Thumb",i,"DEF-")).head)
            v=tip("Thumb")-joint;goal=tip(d)-joint
            if min(v.length,goal.length)<1e-7:continue
            q=rigvec(v).rotation_difference(rigvec(goal));old_dist=thumb_distance(d)
            if q.angle<1e-5:continue
            orient(b,Quaternion().slerp(q,min(1.,math.radians(10)/q.angle)))
            if thumb_distance(d)>old_dist:
                b.matrix_basis=prev;update()
    return before,thumb_distance(d)
thumb_goals={}
for d in targets:
    if d is None:continue
    set_fingers("hold",1)
    before,after=solve_thumb(d)
    thumb_goals[d]={"pose":{name("Thumb",i,"FK-"):pb(name("Thumb",i,"FK-")).matrix_basis.copy() for i in (1,2,3)},"before":before,"after":after}
restore(open_hand)
def apply_thumb(d,f):
    if d is None:return
    for n,m in thumb_goals[d]["pose"].items():
        a=open_hand[n];la,qa,sa=a.decompose();lb,qb,sb=m.decompose()
        pb(n).matrix_basis=Matrix.LocRotScale(la.lerp(lb,f),qa.slerp(qb,f),sa.lerp(sb,f))
    update()
def phase_for(t,duration):
    if t<.15:return "rest",0.
    if t<.8:return "close",(t-.15)/.65
    if t<duration-.85:return "hold",1.
    if t<duration-.15:return "open",(t-(duration-.85))/.70
    return "rest",0.
def ref_rotation(d,i):
    b=pb(name(d,i,"DEF-"));ref=wrist(side) if i==1 else pb(name(d,i-1,"DEF-"))
    return ref.matrix.to_quaternion().inverted()@b.matrix.to_quaternion()
neutral={(d,i):ref_rotation(d,i) for d in DIGITS for i in (1,2,3)}
hand_scale=(tip("Middle")-world(wrist(side).head)).length
scene.render.engine="BLENDER_WORKBENCH"
scene.render.resolution_x=640;scene.render.resolution_y=480;scene.render.resolution_percentage=100
scene.render.image_settings.file_format="PNG"
scene.display.shading.light="STUDIO";scene.display.shading.color_type="MATERIAL";scene.display.shading.show_cavity=True
cam=bpy.data.objects.new("BiomechanicsCamera",bpy.data.cameras.new("BiomechanicsCamera"))
scene.collection.objects.link(cam);scene.camera=cam;cam.data.type="ORTHO"
p=[world(wrist(side).head)]+[tip(d) for d in DIGITS]
center=sum(p,Vector((0,0,0)))/len(p);cam.data.ortho_scale=max(.3,3*max((q-center).length for q in p))
def render(path,angle=25):
    rad=math.radians(angle);cam.location=center+Vector((math.sin(rad),-math.cos(rad),0))*.9
    cam.rotation_euler=(center-cam.location).to_track_quat("-Z","Y").to_euler()
    scene.render.filepath=str(path);bpy.ops.render.render(write_still=True)
report={"case":case,"status":"experimental_diagnostic_only","fps":fps,"target_angles_deg":target,"baseline_collision":base_collision,
"patch_counts":coverage,"thumb_endpoint_trials":{d:{"initial_world":v["before"],"solved_world":v["after"]} for d,v in thumb_goals.items()},
"references":["https://pubmed.ncbi.nlm.nih.gov/37366839/","https://pubmed.ncbi.nlm.nih.gov/21452110/"],
"note":"Provisional joint timings and angles; surface overlap probe incomplete; thumb endpoint proximity is not skin contact; no human motion captured.",
"frames":[]}
def save():(out/"report.json").write_text(json.dumps(report,indent=2),encoding="utf-8")
save()
for block,d in enumerate(targets):
    prev={};prev_v={}
    for f in range(frames_per):
        frame=block*frames_per+f;scene.frame_set(frame+1)
        t=f/fps;phase,u=phase_for(t,frames_per/fps)
        set_fingers(phase,u)
        tf=smooth(u) if phase=="close" else 1-smooth(u) if phase=="open" else 1. if phase=="hold" else 0.
        apply_thumb(d,tf)
        angles={};motions={}
        for digit in DIGITS:
            angles[digit]=[]
            for i in (1,2,3):
                ang=math.degrees(neutral[(digit,i)].rotation_difference(ref_rotation(digit,i)).angle)
                angles[digit].append(round(min(ang,360-ang),4))
            pos=tip(digit);v=(pos-prev[digit])*fps if digit in prev else None
            acc=(v-prev_v[digit])*fps if v is not None and digit in prev_v else None
            motions[digit]={"position_world":list(pos),"speed_hand_lengths_per_s":v.length/hand_scale if v is not None else None,
                "accel_hand_lengths_per_s2":acc.length/hand_scale if acc is not None else None}
            prev[digit]=pos.copy()
            if v is not None:prev_v[digit]=v.copy()
        c=inspect_collision()
        report["frames"].append({"frame":frame,"time_s":frame/fps,"phase":phase,"phase_progress":u,"target_digit":d,
            "commanded_flexion_deg":{k:motion_angles(v,phase,u) for k,v in target.items()},
            "relative_deform_rotation_deg":angles,"fingertips":motions,"thumb_target_distance_hand_lengths":thumb_distance(d)/hand_scale if d else None,**c})
        save();render(out/("frame-%03d.png"%frame))
        if f==round(.95*fps):
            render(out/("peak-%s-front.png"%(d or case)),0)
            render(out/("peak-%s-side.png"%(d or case)),90)
report["rendered_frames"]=len(report["frames"])
report["collision_available_frames"]=sum(bool(f["sample"].get("available")) for f in report["frames"])
report["new_overlap_frames"]=sum(bool(f["new_overlap_counts"]) for f in report["frames"])
report["review_required"]=True
save()
