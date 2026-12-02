"""Snow A prototype. Run in Blender 4.5; never overwrite source model."""
import bpy, math, json, os, hashlib, traceback
import numpy as np
from mathutils.bvhtree import BVHTree
from pathlib import Path
from mathutils import Vector, Quaternion, Matrix
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from biomechanics import window,CLOSE,OPEN,smooth
edge=os.environ["HAND_EDGE"]
first,last=edge.split("-")
root=Path("tools/libras/alphabet/revision-2")
configs={l:json.loads((root/(l+".json")).read_text()) for l in (first,last)}
config=configs[first]
out=Path("snow-transitions")/edge; out.mkdir(parents=True,exist_ok=True)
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

# Construct endpoint candidates with the existing limiter; preserve their
# status, do not mistake reduced flexion for a linguistically correct pose.
endpoints={}; endpoint_reports={}
for letter in (first,last):
    config=configs[letter]
    ff,fs=search_axis("flex",0)
    tf,ts=search_axis("thumb",ff)
    handshape(ff,tf)
    endpoints[letter]=snapshot()
    endpoint_reports[letter]={"version":config["version"],"accepted_flex_fraction":ff,"accepted_thumb_fraction":tf,
        "limited":ff<1 or tf<1,"collision":inspect_collision(),"thumb_metrics":thumb_metrics()}
a=endpoints[first];b=endpoints[last]
fps=30; transition_frames=31
def blend_bone(n,x,y,u):
    la,qa,sa=x.decompose();lb,qb,sb=y.decompose()
    pb(n).matrix_basis=Matrix.LocRotScale(la.lerp(lb,u),qa.slerp(qb,u),sa.lerp(sb,u))
def actual_angle(letter,d,i):
    return configs[letter]["flex_deg"][d][i-1]*endpoint_reports[letter]["accepted_flex_fraction"]
def trajectory(start,end,u,mode):
    source=endpoints[start];dest=endpoints[end]
    for n in names:
        x,y=source[n],dest[n]
        if "FK-Finger_" not in n:
            blend_bone(n,x,y,smooth(u));continue
        digit=n.split("FK-Finger_")[1][:-3]
        joint=int(n[-3])
        if digit=="Thumb":
            # Alternative: release thumb toward its neutral configuration
            # before re-opposing. Other fingers remain active.
            if mode=="thumb-release":
                if u<.42:blend_bone(n,x,open_hand[n],smooth(u/.42))
                elif u<.58:blend_bone(n,open_hand[n],open_hand[n],0)
                else:blend_bone(n,open_hand[n],y,smooth((u-.58)/.42))
            else:blend_bone(n,x,y,smooth(u))
        else:
            closing=actual_angle(end,digit,joint)>=actual_angle(start,digit,joint)
            w=(CLOSE if closing else OPEN)[joint-1]
            blend_bone(n,x,y,window(u,*w))
    update()
def check_route(mode):
    samples=[]
    for start,end in ((first,last),(last,first)):
        for f in range(transition_frames):
            trajectory(start,end,f/(transition_frames-1),mode)
            c=inspect_collision()
            samples.append({"start":start,"end":end,"frame":f,"fraction":f/(transition_frames-1),**c})
    return {"mode":mode,"available":sum(bool(s["sample"].get("available")) for s in samples),
        "overlap_frames":sum(bool(s["new_overlap_counts"]) for s in samples),
        "sample_count":len(samples),"samples":samples}
routes=[check_route(m) for m in ("direct","thumb-release")]
clear=[r for r in routes if r["available"]==r["sample_count"] and r["overlap_frames"]==0]
chosen=clear[0] if clear else min(routes,key=lambda r:(r["sample_count"]-r["available"],r["overlap_frames"]))
mode=chosen["mode"]
# Diagnostic video even on blocked edge; never mark unsafe route as accepted.
report={"edge":edge,"status":"experimental_diagnostic","fps":fps,"endpoint_reports":endpoint_reports,
    "baseline_collision":base_collision,"patch_counts":coverage,"routes":routes,"selected_route":mode,
    "route_passed_partial_probe":bool(clear),"linguistic_approval":False,"frames":[],
    "note":"Sampled nonadjacent patch overlaps only; not full collision safety. Endpoints may be limited. No human Libras validation."}
def save():(out/"report.json").write_text(json.dumps(report,indent=2),encoding="utf-8")
save()
restore(a)
scene.render.fps=fps;scene.render.engine="BLENDER_WORKBENCH"
scene.render.resolution_x=640;scene.render.resolution_y=480;scene.render.resolution_percentage=100
scene.render.image_settings.file_format="PNG"
scene.display.shading.light="STUDIO";scene.display.shading.color_type="MATERIAL";scene.display.shading.show_cavity=True
cam=bpy.data.objects.new("TransitionCamera",bpy.data.cameras.new("TransitionCamera"))
scene.collection.objects.link(cam);scene.camera=cam;cam.data.type="ORTHO"
points=[]
for x in (open_hand,a,b):
    restore(x)
    points.extend([world(wrist(side).head)]+[world(pb(name(d,i,"DEF-")).tail) for d in DIGITS for i in (1,2,3)])
center=sum(points,Vector((0,0,0)))/len(points);cam.data.ortho_scale=max(.32,3*max((q-center).length for q in points))
def render(path,angle=25):
    rad=math.radians(angle);cam.location=center+Vector((math.sin(rad),-math.cos(rad),0))*.9
    cam.rotation_euler=(center-cam.location).to_track_quat("-Z","Y").to_euler()
    scene.render.filepath=str(path);bpy.ops.render.render(write_still=True)
sequence=[(first,last,0.)]*10+[(first,last,f/30) for f in range(1,31)]+[(first,last,1.)]*10+[(last,first,f/30) for f in range(1,31)]+[(last,first,1.)]*10
restore(open_hand)
scale=(world(pb(name("Middle",3,"DEF-")).tail)-world(wrist(side).head)).length
prev={};prev_v={}
for f,(start,end,u) in enumerate(sequence):
    scene.frame_set(f+1)
    trajectory(start,end,u,mode)
    metrics={}
    for d in DIGITS:
        q=world(pb(name(d,3,"DEF-")).tail)
        v=(q-prev[d])*fps if d in prev else None
        acc=(v-prev_v[d])*fps if v is not None and d in prev_v else None
        metrics[d]={"tip_world":list(q),"speed_hand_lengths_s":v.length/scale if v is not None else None,
            "accel_hand_lengths_s2":acc.length/scale if acc is not None else None}
        prev[d]=q.copy()
        if v is not None:prev_v[d]=v.copy()
    report["frames"].append({"frame":f,"time_s":f/fps,"from":start,"to":end,"fraction":u,"fingertips":metrics,**inspect_collision()})
    save();render(out/("frame-%03d.png"%f))
    if f in (0,24,49,64,89):render(out/("side-%03d.png"%f),90)
report["rendered_frames"]=len(report["frames"])
report["collision_available_frames"]=sum(bool(f["sample"].get("available")) for f in report["frames"])
report["new_overlap_frames"]=sum(bool(f["new_overlap_counts"]) for f in report["frames"])
report["review_required"]=True;save()
