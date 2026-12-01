"""Snow A prototype. Run in Blender 4.5; never overwrite source model."""
import bpy, math, json, os, hashlib, traceback
import numpy as np
from mathutils.bvhtree import BVHTree
from pathlib import Path
from mathutils import Vector, Quaternion, Matrix
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from biomechanics import window,CLOSE,OPEN,smooth
from adaptive_motion import duration_for
from bpy_extras.object_utils import world_to_camera_view
letter=os.environ["LETTER"]
SIGN_SIDE=os.environ.get("HAND_SIDE","R")
root=Path("tools/libras/alphabet/revision-3")
config=json.loads((root/(letter+".json")).read_text())
out=Path("snow-correction-2")/(letter if letter!="SPREAD" else letter+"-"+SIGN_SIDE); out.mkdir(parents=True,exist_ok=True)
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
        fk("Finger_%s%d.%s"%(digit,i,SIGN_SIDE))
update()
names=["FK-"+p+"."+s for s in ("L","R") for p in ("UpperArm","Forearm","Wrist")]+["FK-Finger_%s%d.%s"%(d,i,SIGN_SIDE) for d in ("Thumb","Index","Middle","Ring","Pinky") for i in range(1,4)]
for name in names:
    b=pb(name); b.rotation_mode="QUATERNION"
# Determine wrist-local longitudinal and palm axes from the neutral T pose.
w=pb("Wrist."+SIGN_SIDE)
r0=w.matrix.to_quaternion()
long=(pb("Finger_Middle1."+SIGN_SIDE).head-w.head).normalized()
down=rigvec((0,0,-1)).normalized()
normal=(down-long*down.dot(long)).normalized()
local_long=r0.inverted()@long; local_normal=r0.inverted()@normal
def basis(y,z):
    y=y.normalized(); z=(z-y*z.dot(y)).normalized(); x=y.cross(z).normalized()
    return Matrix((x,y,z)).transposed()
local_basis=basis(local_long,local_normal)
def wrist_up():
    b=pb("FK-Wrist."+SIGN_SIDE)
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
rest_wrist=world(pb("Wrist."+SIGN_SIDE).head).copy()
# Raise hand on dominant side, just outside torso, with forearm near vertical.
shoulder=world(pb("UpperArm."+SIGN_SIDE).head); hips=world(pb("Hips").head)
side=1 if shoulder.x>hips.x else -1
aim(pb("FK-UpperArm."+SIGN_SIDE),rigvec((side*0.30,-0.30,-1)))
aim(pb("FK-Forearm."+SIGN_SIDE),rigvec((-side*0.10,-0.28,1)))
wrist_up()
update()
hold_wrist=world(pb("Wrist."+SIGN_SIDE).head).copy()
if (hold_wrist-rest_wrist).length<0.035: raise RuntimeError("Wrist failed to move")

# Shared handshape engine. Every target is provisional, not a certified sign.
DIGITS=("Thumb","Index","Middle","Ring","Pinky")
side=SIGN_SIDE
def name(d,i,prefix=""): return prefix+"Finger_%s%d.%s"%(d,i,SIGN_SIDE)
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
    
    def surface_gap(source,target):
        xyz,_,digest=evaluated_surface()
        if digest!=topology or len(xyz)!=len(coords) or source not in patches or target not in patches:return None
        sids,_=patches[source];tids,ts=patches[target]
        tree=BVHTree.FromPolygons(xyz[tids].tolist(),ts,all_triangles=True)
        # Subsample deterministically; nearest surface triangle, not bone tips.
        samples=sids[::max(1,len(sids)//48)]
        gaps=[tree.find_nearest(Vector(xyz[j]))[3] for j in samples]
        gaps=[v for v in gaps if v is not None]
        return min(gaps)/hand_length if gaps else None
    return collision_probe,base_collision,{k:len(v[1]) for k,v in patches.items()},surface_gap
try:
    probe,base_collision,coverage,surface_gap=build_collision()
except Exception as exc:
    traceback.print_exc()
    probe=lambda:{"available":False,"reason":"geometry initialization unavailable","intersecting_triangle_pairs":{}}
    base_collision=probe();coverage={};surface_gap=lambda a,b:None
def inspect_collision():
    try:
        c=probe()
    except Exception as exc:
        c={"available":False,"reason":str(exc),"intersecting_triangle_pairs":{}}
    new={}
    if c.get("available") and base_collision.get("available"):
        new={k:v-base_collision["intersecting_triangle_pairs"].get(k,0) for k,v in c["intersecting_triangle_pairs"].items() if v>base_collision["intersecting_triangle_pairs"].get(k,0)}
    return {"sample":c,"new_overlap_counts":new}


from adaptive_motion import affected_joints
# Abduction axes are derived per finger from the palm plane. Sign is chosen
# by the actual transverse displacement, independent of mirrored rig side.
SPREAD_SIGN={"Index":1,"Middle":0,"Ring":-1,"Pinky":-1}
def spread(d,deg):
    if not deg or d=="Thumb":return
    b=pb(name(d,1,"FK-"))
    sign=1 if palm.cross(direction(b)).dot(lateral)>0 else -1
    orient(b,Quaternion(palm,math.radians(deg*sign)))
def snapshot_angles():
    return {d:[list(pb(name(d,i,"FK-")).matrix_basis.to_quaternion()) for i in (1,2,3)] for d in DIGITS}
def apply_state(state):
    restore(open_hand)
    for d in ("Index","Middle","Ring","Pinky"):
        spread(d,state["spread"][d])
        for i,v in enumerate(state["flex"][d],1):
            if v:flex(d,i,v)
    for i,(u,l,p) in enumerate(config["thumb_directions"],1):
        b=pb(name("Thumb",i,"FK-"))
        target=(up*u+lateral*l+palm*p).normalized()
        q=direction(b).rotation_difference(target)
        orient(b,Quaternion().slerp(q,state["thumb"][i-1]))
    update()
def evaluate(state,contact=False):
    apply_state(state)
    c=inspect_collision()
    gap=surface_gap("Thumb3",config["contact_region"]) if contact and config.get("contact_region") else None
    return c,gap
def valid(c):return bool(c["sample"].get("available") and base_collision.get("available") and not c["new_overlap_counts"])
import copy
target={"flex":config["flex_deg"],"spread":config["spread_deg"],"thumb":config.get("thumb_fraction",[1,1,1])}
state={"flex":{d:[0.,0.,0.] for d in target["flex"]},"spread":{d:0. for d in target["spread"]},"thumb":[0.,0.,0.]}
history=[]
def attempt(key,d,i,val,tag):
    global state
    candidate=copy.deepcopy(state)
    if key=="spread":candidate[key][d]=val
    elif key=="thumb":candidate[key][i]=val
    else:candidate[key][d][i]=val
    c,_=evaluate(candidate)
    ok=valid(c)
    if ok:state=candidate
    history.append({"stage":tag,"parameter":[key,d,i],"value":val,"accepted":ok,"collision":c})
    return ok
# Coordinate continuation: only the parameter being attempted is reverted.
# Small steps allow different digits/falanges to reach independent amplitudes.
# Revisit blocked controls after nearby controls have changed.
for n in range(1,9):
    f=n/8
    for d in target["spread"]:attempt("spread",d,0,target["spread"][d]*f,"abduction")
    for i in (1,0,2):
        for d in ("Index","Pinky","Middle","Ring"):
            val=target["flex"][d][i]*f
            if val>state["flex"][d][i]+1e-6:attempt("flex",d,i,val,"coordinated-flexion")
    for i in range(3):
        attempt("thumb","Thumb",i,target["thumb"][i]*f,"opposition")
# Local coordinate descent: make space for blocked middle/ring distal bends.
# Candidate changes are restricted to implicated chains and bounded.
for _ in range(2):
    for d in target["flex"]:
        for i in (2,1,0):
            missing=target["flex"][d][i]-state["flex"][d][i]
            if missing<=1:continue
            trial=copy.deepcopy(state);trial["flex"][d][i]=min(target["flex"][d][i],state["flex"][d][i]+min(8,missing))
            c,_=evaluate(trial)
            if valid(c):state=trial;continue
            for other,j in affected_joints(c["new_overlap_counts"]):
                if other==d or other=="Thumb":continue
                for delta in (-3,3):
                    local=copy.deepcopy(trial)
                    local["spread"][other]+=delta
                    if abs(local["spread"][other])>15:continue
                    lc,_=evaluate(local)
                    if valid(lc):
                        state=local
                        history.append({"stage":"local-space","digit":d,"joint":i+1,"adjusted_digit":other,"spread_delta_deg":delta,"accepted":True})
                        break
                else:continue
                break
# Surface-based thumb optimization within bounded angular target interpolation.
# Avoid increasing overlap; distance is unsigned, not signed penetration.
c,gap=evaluate(state,True)
initial_gap=gap
if config.get("contact_region") and gap is not None:
    for _ in range(3):
        for i in (1,0,2):
            for delta in (.08,-.08):
                candidate=copy.deepcopy(state)
                candidate["thumb"][i]=max(0.,min(1.,candidate["thumb"][i]+delta))
                cc,gg=evaluate(candidate,True)
                if valid(cc) and gg is not None and gg+1e-5<gap:
                    state=candidate;gap=gg
evaluate(state,True)
hold=snapshot();hold_check=inspect_collision()
final_gap=surface_gap("Thumb3",config["contact_region"]) if config.get("contact_region") else None
# Measure adaptive timing on actual local quaternion excursion.
def max_rotation(a,b):
    return max(math.degrees(min(q.angle,2*math.pi-q.angle)) for q in (a[n].to_quaternion().rotation_difference(b[n].to_quaternion()) for n in names))
fps=30
raise_time=duration_for(max_rotation(rest,open_hand),.55)
shape_time=duration_for(max_rotation(open_hand,hold),.50)/.82 # shortest joint window
wrist_time=duration_for(40,.55)
# Wrist rotation is a separate DOF: keep all finger matrix_basis transforms.
def blend(a,b,u,opening=False):
    for n in names:
        v=smooth(u)
        if "FK-Finger_" in n and "Thumb" not in n:
            i=int(n[-3]);v=window(u,*(OPEN if opening else CLOSE)[i-1])
        la,qa,sa=a[n].decompose();lb,qb,sb=b[n].decompose()
        pb(n).matrix_basis=Matrix.LocRotScale(la.lerp(lb,v),qa.slerp(qb,v),sa.lerp(sb,v))
    update()
def wrist_turn(deg):
    b=pb("FK-Wrist."+SIGN_SIDE)
    orient(b,Quaternion(up,math.radians(deg)))
# Distinct phases, no abrupt reset. Separate wrist diagnostic within same clip.
phases=[("rest",.18),("raise",raise_time),("configure",shape_time),("hold",.45),("wrist",2*wrist_time),("release",shape_time),("lower",raise_time),("rest_end",.18)]
count=math.ceil(sum(d for _,d in phases)*fps)+1
scene.render.fps=fps;scene.frame_start=1;scene.frame_end=count
face=bpy.data.objects["GEO-snow-head"].data.shape_keys
head=bpy.data.objects["GEO-snow-head"]
lids=[(b,part) for s in ("R","L") for part in ("Upper","Lower") if (b:=bones.get("MSTR-Eyelid_"+part+"."+s)) is not None]
lid_base={b.name:b.matrix_basis.copy() for b,_ in lids}
face_tracks={}
# Use only explicitly known existing facial controls. Keep list of missing controls.
for k,target_value in (("Bothbrows_Up",0.),("Bothbrows_Down",.025)):
    morph=face.key_blocks.get(k) if face else None
    if morph is None:continue
    try:face.driver_remove(morph.path_from_id("value"))
    except (TypeError,RuntimeError):pass
    face_tracks[k]=target_value
head_control=next((bones.get(n) for n in ("FK-Head","MSTR-Head","Head") if bones.get(n) is not None),None)
head_base=head_control.matrix_basis.copy() if head_control else None
def face_at(t):
    total=sum(d for _,d in phases)
    pulse=max(math.exp(-((t-.12)/.065)**2),math.exp(-((t-(total-.16))/.075)**2))
    for b,part in lids:
        b.matrix_basis=lid_base[b.name];update()
        m=b.matrix.copy();m.translation+=rigvec((0,0,(-1 if part=="Upper" else 1)*(.0015+.004*min(1,pulse))))
        b.matrix=m;update()
    for k,v in face_tracks.items():face.key_blocks[k].value=v*(1-.3*pulse)
    if head_control:
        head_control.matrix_basis=head_base;update()
        orient(head_control,Quaternion(rigvec((1,0,0)),math.radians(1.2*math.sin(2*math.pi*t/max(total,.1)))))
    update()
def sample(f):
    scene.frame_set(f+1);t=f/fps;r=t
    for label,d in phases:
        if r<=d:break
        r-=d
    u=max(0.,min(1.,r/d))
    if label in ("rest","rest_end"):restore(rest)
    elif label=="raise":blend(rest,open_hand,u)
    elif label=="configure":blend(open_hand,hold,u)
    elif label=="release":blend(hold,open_hand,u,True)
    elif label=="lower":blend(open_hand,rest,u,True)
    else:
        restore(hold)
        if label=="wrist":wrist_turn(20*smooth(u*2) if u<=.5 else 20*(1-smooth((u-.5)*2)))
    face_at(t)
    return label,u
# Fixed camera determined from all trajectory samples, including both hands.
# Portrait-ish 4:3 composition gives more usable hand/face pixels.
width,height=768,576
scene.render.resolution_x=width;scene.render.resolution_y=height;scene.render.resolution_percentage=100
all_points=[]
for f in range(0,count,max(1,count//20)):
    sample(f)
    all_points.extend(head.matrix_world@Vector(p) for p in head.bound_box)
    for o in scene.objects:
        if o.type=="MESH" and o.name.startswith("GEO-snow-hair"):all_points.extend(o.matrix_world@Vector(p) for p in o.bound_box)
    for s in ("L","R"):
        all_points.extend(world(pb("Finger_%s%d.%s"%(d,i,s)).tail) for d in DIGITS for i in (1,2,3))
    all_points.append(world(pb("Hips").head))
xmin,xmax=min(p.x for p in all_points),max(p.x for p in all_points)
zmin,zmax=min(p.z for p in all_points),max(p.z for p in all_points)
center=Vector(((xmin+xmax)/2,hips.y,(zmin+zmax)/2))
scale=max((xmax-xmin)*1.18,(zmax-zmin)*width/height*1.18,.2)
cam=bpy.data.objects.new("CorrectionCamera",bpy.data.cameras.new("CorrectionCamera"))
scene.collection.objects.link(cam);scene.camera=cam;cam.data.type="ORTHO";cam.data.ortho_scale=scale
cam.location=center+Vector((0,-3*scale,0));cam.rotation_euler=(center-cam.location).to_track_quat("-Z","Y").to_euler()
for o in scene.objects:
    if o.type=="LIGHT":o.hide_render=True
def light(n,offset,power,size):
    data=bpy.data.lights.new(n,"AREA");data.energy=power;data.shape="DISK";data.size=size;data.color=(1,1,1)
    o=bpy.data.objects.new(n,data);scene.collection.objects.link(o)
    o.location=center+Vector(offset)*scale;o.rotation_euler=(center-o.location).to_track_quat("-Z","Y").to_euler()
light("Key",(-1.2,-2,1.6),320,scale);light("Fill",(1.4,-1.5,.8),250,scale);light("Rim",(0,1,1.8),90,scale)
scene.world=bpy.data.worlds.new("NeutralAgX");scene.world.use_nodes=True
scene.world.node_tree.nodes["Background"].inputs[0].default_value=(.22,.22,.22,1)
scene.world.node_tree.nodes["Background"].inputs[1].default_value=.45
scene.render.engine="BLENDER_WORKBENCH" if letter=="SPREAD" else "BLENDER_EEVEE_NEXT"
if hasattr(scene.eevee,"taa_render_samples"):scene.eevee.taa_render_samples=8
scene.display_settings.display_device="sRGB";scene.view_settings.view_transform="AgX";scene.view_settings.look="None"
scene.view_settings.exposure=0.;scene.view_settings.gamma=1.
scene.render.image_settings.file_format="PNG";scene.render.image_settings.color_mode="RGB";scene.render.image_settings.color_depth="8"
report={"case":letter,"side":SIGN_SIDE,"version":config["version"],"status":"experimental_unvalidated","fps":fps,"frame_count":count,
"target":target,"accepted":state,"partial_probe_baseline":base_collision,"patch_counts":coverage,"local_search":history,
"hold_collision":hold_check,"skin_gap_initial_hand_lengths":initial_gap,"skin_gap_final_hand_lengths":final_gap,
"contact_region":config.get("contact_region"),"phases":phases,"face_controls":[b.name for b,_ in lids],"head_control":head_control.name if head_control else None,
"face_shape_keys":face_tracks,"render_engine":scene.render.engine,"camera_aspect":[width,height],"timeline":[],
"limitations":"Partial overlap counts; unsigned sampled skin distance; no guarantee of collision-free motion or correct Libras. Skin contact not certified. Timings provisional."}
def save():(out/"report.json").write_text(json.dumps(report,indent=2),encoding="utf-8")
def render(path):scene.render.filepath=str(path);bpy.ops.render.render(write_still=True)
restore(hold)
save();render(out/"hold.png")
cm=cam.matrix_world.copy();cs=cam.data.ortho_scale
pts=[world(wrist(side).head)]+[world(pb(name(d,i,"DEF-")).tail) for d in DIGITS for i in (1,2,3)]
hc=sum(pts,Vector((0,0,0)))/len(pts);cam.data.ortho_scale=max(.25,3*max((p-hc).length for p in pts))
for angle in (0,45,90):
    rad=math.radians(angle);cam.location=hc+Vector((math.sin(rad),-math.cos(rad),0))*.9;cam.rotation_euler=(hc-cam.location).to_track_quat("-Z","Y").to_euler();render(out/("hand-%d.png"%angle))
cam.matrix_world=cm;cam.data.ortho_scale=cs
prev={};prev_v={}
for f in range(count):
    label,u=sample(f);motion={};bends={};inside=True
    for d in DIGITS:
        pts=[world(pb(name(d,1,"DEF-")).head)]+[world(pb(name(d,i,"DEF-")).tail) for i in (1,2,3)]
        q=pts[-1];v=(q-prev[d])*fps if d in prev else None
        accel=(v-prev_v[d])*fps if v is not None and d in prev_v else None
        motion[d]={"tip_world":list(q),"speed":v.length if v is not None else None,"acceleration":accel.length if accel is not None else None}
        prev[d]=q.copy()
        if v is not None:prev_v[d]=v.copy()
        bends[d]=[math.degrees((pts[i]-pts[i-1]).angle(pts[i+1]-pts[i])) for i in (1,2)]
        for p in pts:
            ndc=world_to_camera_view(scene,cam,p)
            inside=inside and .01<=ndc.x<=.99 and .01<=ndc.y<=.99 and ndc.z>0
    # Compare finger local rotations during wrist motion against hold.
    err=max_rotation({n:hold[n] for n in names},{n:pb(n).matrix_basis.copy() if "FK-Finger_" in n else hold[n] for n in names}) if label=="wrist" else None
    report["timeline"].append({"frame":f,"time_s":f/fps,"phase":label,"phase_progress":u,"fingertips":motion,
        "unsigned_interphalangeal_bends_deg":bends,"hand_in_frame":inside,"finger_local_drift_deg":err,**inspect_collision()})
    save();render(out/("frame-%03d.png"%f))
report["rendered_frames"]=count;report["collision_available_frames"]=sum(bool(x["sample"].get("available")) for x in report["timeline"])
report["new_overlap_frames"]=sum(bool(x["new_overlap_counts"]) for x in report["timeline"])
report["clipped_hand_frames"]=sum(not x["hand_in_frame"] for x in report["timeline"])
report["review_required"]=True;save()
