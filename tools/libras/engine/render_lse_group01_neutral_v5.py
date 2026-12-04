import bpy, math, json, os, hashlib, traceback
import numpy as np
from mathutils.bvhtree import BVHTree
from pathlib import Path
from mathutils import Vector, Quaternion, Matrix
case=os.environ["ELEMENT"]
spec=json.loads(Path("tools/libras/sign-terms/lse/group01/keyframes.json").read_text())
config=spec["items"][case]
revision=json.loads(Path("tools/libras/sign-terms/lse/group01/sweep_v3.json").read_text())
policy=json.loads(Path("tools/libras/sign-terms/lse/group01/biomechanics_v4.json").read_text())
profile=revision["profiles"][case]
out=Path("snow-lse-group01-v5")/case
out.mkdir(parents=True,exist_ok=True)
corrected=False
offsets=policy["offsets"][case]
def off(name):return offsets[name] if corrected else 0.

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
def target_wrist_quat(angle,yaw):
    a=math.radians(angle)
    y=rigvec((side_sign["L"]*math.cos(a),0,math.sin(a))).normalized()
    normal=Quaternion(y,math.radians(yaw))@rigvec((0,-1,0)).normalized()
    return basis(y,normal).to_quaternion()
def wrist_orientation(s,orientation):
    b=pb("FK-Wrist."+s);loc,_,sc=b.matrix.decompose()
    rot=(orientation.to_matrix()@local[s].inverted()).to_quaternion()
    b.matrix=Matrix.LocRotScale(loc,rot,sc)
    update()
shoulders={s:world(pb("UpperArm."+s).head).copy() for s in ("L","R")}
mid=(shoulders["R"]+shoulders["L"])/2
sw=(shoulders["R"]-shoulders["L"]).length
if sw<.01:raise RuntimeError("Invalid shoulder width")
side_sign={s:1 if shoulders[s].x>mid.x else -1 for s in ("L","R")}
lengths={s:((world(pb("UpperArm."+s).tail)-shoulders[s]).length,(world(pb("Forearm."+s).tail)-world(pb("Forearm."+s).head)).length) for s in ("L","R")}
def solve_arm(s,target,orientation):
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
    # Roll forearm toward target palm, distributing part of the twist away from the wrist.
    fore_bone=pb("FK-Forearm."+s)
    axis=direction(fore_bone)
    desired=orientation@Vector((0,0,1))
    current=fore_bone.matrix.to_quaternion()@forearm_local_normal[s]
    p=current-axis*current.dot(axis);q=desired-axis*desired.dot(axis)
    if p.length>1e-6 and q.length>1e-6:
        p.normalize();q.normalize()
        roll=math.atan2(axis.dot(p.cross(q)),p.dot(q))
        orient(fore_bone,Quaternion(axis,max(-.9,min(.9,roll*.55))))
    wrist_orientation(s,orientation)
    return {"requested":list(target),"actual":list(world(pb("Wrist."+s).head)),"error_shoulder_widths":(world(pb("Wrist."+s).head)-target).length/sw}
def relative(x,y,z):return mid+Vector((x*sw,y*sw,z*sw))
forearm_local_normal={side:pb("FK-Forearm."+side).matrix.to_quaternion().inverted()@rigvec((0,0,-1)).normalized() for side in ("L","R")}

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
def fingers(side,weight,flexes,spreads):
    w=pb("Wrist."+side)
    palm=(w.matrix.to_quaternion()@local[side].col[2]).normalized()
    forward=(w.matrix.to_quaternion()@local[side].col[1]).normalized()
    radial=pb("Finger_Index1."+side).head-pb("Finger_Pinky1."+side).head
    radial=(radial-forward*radial.dot(forward)-palm*radial.dot(palm)).normalized()
    if corrected:
        # Apply modest anatomical priors in degrees; preserve extended selected fingers.
        lim=policy["limits"]
        flexes=[list(a) for a in flexes]
        for i in range(1,5):
            a=flexes[i]
            a[0]=max(0.,min(lim["mcp"],a[0]))
            a[1]=max(0.,min(lim["pip"],a[1]))
            a[2]=max(0.,min(lim["dip"],a[2],lim["dip_pip_ratio"]*a[1]+lim["dip_slack_deg"]))
        # Only couple two already-curled digits; do not destroy intentional independent extension.
        if flexes[2][0]>35 and flexes[3][0]>35:
            k=lim["ring_middle_coupling"]
            for j in range(3):flexes[3][j]=(1-k)*flexes[3][j]+k*flexes[2][j]
        # MCP lateral mobility is reduced when flexed. Add small outward separation
        # to the clustered base digits, with mirrored sign handled below.
        spreads=list(spreads)
        if side=="L":
            spreads=[v+weight*d for v,d in zip(spreads,(1.,1.,-2.,-4.))]
        for i in range(4):
            frac=flexes[i+1][0]/lim["mcp"]
            cap=lim["mcp_spread_open"]*(1-frac)+lim["mcp_spread_closed"]*frac
            spreads[i]=max(-cap,min(cap,spreads[i]))
    for d,spread in zip(DIGITS[1:],spreads):
        bone=pb("FK-Finger_%s1.%s"%(d,side))
        orient(bone,Quaternion(palm,math.radians(spread*side_sign[side])))
    for d,angles in zip(DIGITS[1:],flexes[1:]):
        for j,angle in enumerate(angles,1):
            bone=pb("FK-Finger_%s%d.%s"%(d,j,side))
            axis=(bone.matrix.to_quaternion()@axes[(side,d,j)]).normalized()
            orient(bone,Quaternion(axis,math.radians(angle)))
    thumb=pb("FK-Finger_Thumb1."+side)
    if side=="L":
        elevation=math.radians((policy["thumb"]["base_elevation_deg"] if corrected else 2)+off("base"))
        wanted=(radial*math.cos(elevation)+forward*math.sin(elevation)).normalized()
    else:
        v=off("thumb")
        mode=profile["thumbMode"]
        # Opposition from the thumb base toward the curled index/middle, adjusted in palm coordinates.
        target=(pb("DEF-Finger_Index2.R").head+pb("DEF-Finger_Middle2.R").head)*.5
        if mode=="pinch":target=pb("DEF-Finger_Index3.R").tail
        if mode=="open":
            wanted=(radial*.86+forward*.44+palm*(.12+v)).normalized()
        else:
            to_target=(target-thumb.head).normalized()
            wanted=(to_target+forward*v+palm*v*.65).normalized()
    aim(thumb,(direction(thumb)*(1-weight)+wanted*weight).normalized())
    # First thumb bone already aimed; avoid double flex of its base.
    for j in (2,3):
        bone=pb("FK-Finger_Thumb%d.%s"%(j,side))
        axis=(bone.matrix.to_quaternion()@axes[(side,"Thumb",j)]).normalized()
        angle=flexes[0][j-1] if side=="R" else flexes[0][j-1]
        orient(bone,Quaternion(axis,math.radians(angle)))
def blend_list(a,b,u):
    return [blend_list(x,y,u) if isinstance(x,list) else x*(1-u)+y*u for x,y in zip(a,b)]
def orientation_metrics(side):
    w=pb("Wrist."+side)
    q=w.matrix.to_quaternion()
    # actual axes and flexion geometry of deform bones, not just command angles
    out={"palm_normal_world":list((rig.matrix_world.to_3x3()@(q@local[side].col[2])).normalized()),
         "finger_axis_world":list((rig.matrix_world.to_3x3()@(q@local[side].col[1])).normalized()),"joint_bend_deg":{}}
    for d in DIGITS:
        dirs=[direction(pb("DEF-Finger_%s%d.%s"%(d,j,side))) for j in (1,2,3)]
        out["joint_bend_deg"][d]=[math.degrees(dirs[i].angle(dirs[i+1])) for i in (0,1)]
    return out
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
def phase_weight(f):
    t=f/fps*spec["source_fps"]
    if t<=keyframes[0][0]:return keyframes[0][4]
    if t>=keyframes[-1][0]:return keyframes[-1][4]
    for a,b in zip(keyframes,keyframes[1:]):
        if a[0]<=t<=b[0]:
            u=smooth((t-a[0])/(b[0]-a[0]))
            return a[4]*(1-u)+b[4]*u
    raise RuntimeError("Missing phase")
def sample(f,depth_adjust=0.):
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
    ka=next(k for k in profile["keys"] if k["frame"]==a[0])
    kb=next(k for k in profile["keys"] if k["frame"]==b[0])
    r_angle=ka["axis"]*(1-u)+kb["axis"]*u
    offset=off("palm")
    rq=target_wrist_quat(ka["axis"],ka["roll"]+offset*a[4]).slerp(target_wrist_quat(kb["axis"],kb["roll"]+offset*b[4]),u)
    # Preserve left wrist changes seen in the reference, separate from thumb sweep.
    la=ka["baseAxis"]
    lb=kb["baseAxis"]
    lq=target_wrist_quat(la,ka["baseRoll"]*a[4]).slerp(target_wrist_quat(lb,kb["baseRoll"]*b[4]),u)
    rt.y=mid.y+sw*(ka["depth"]*(1-u)+kb["depth"]*u)
    rt.z+=sw*(ka["height"]*(1-u)+kb["height"]*u)
    level=off("trajectory")
    if level:
        if case in ("Li","Fr","Cs"):
            rt.z+=sw*level*weight;rt.y-=sw*level*.20*weight
        elif case=="Rb":
            rt.y-=sw*level*weight
        else:
            rt.y-=sw*level*weight;rt.z+=sw*level*.25*weight
    rt.y+=sw*depth_adjust
    rflex=blend_list(ka["flex"],kb["flex"],u);rsp=blend_list(ka["spread"],kb["spread"],u)
    level=off("flex")
    if level:
        for digit in range(1,5):
            for joint in range(3):
                # Preserve approximately extended fingers; perturb curved fingers more.
                amp=(.30 if rflex[digit][joint]<15 else 1.)*(1.,.8,.65)[joint]
                rflex[digit][joint]=max(0.,min((90,110,80)[joint],rflex[digit][joint]+level*weight*amp))
    level=off("spread")
    if level:
        rsp=[v+level*weight*k for v,k in zip(rsp,(1.,.33,-.33,-1.))]
    lflex=blend_list(revision["relax"],revision["baseFlex"],weight)
    lsp=[v*weight for v in revision["baseSpread"]]
    if corrected:
        # Shared relaxed preparation/recovery; full-weight poses unchanged.
        w=smooth(weight)
        rt=relative(side_sign["R"]*.24,-.34,-1.25).lerp(rt,w)
        lt=relative(side_sign["L"]*.24,-.34,-1.25).lerp(lt,w)
        rq=target_wrist_quat(-35,35).slerp(rq,w)
        lq=target_wrist_quat(-145,-35).slerp(lq,w)
        relaxed=[[8,8,5],[8,12,8],[12,16,10],[15,20,12],[18,23,15]]
        rflex=blend_list(relaxed,rflex,w);lflex=blend_list(relaxed,lflex,w)
        rsp=[v*w for v in rsp];lsp=[v*w for v in lsp]
    scene.frame_set(f+1);relax_eyelids()
    l=solve_arm("L",lt,lq);r=solve_arm("R",rt,rq)
    fingers("L",weight,lflex,lsp);fingers("R",weight,rflex,rsp)
    l.update(orientation_metrics("L"));r.update(orientation_metrics("R"))
    return "reference-v3-sweep",l,r,r_angle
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
# Diagnostic per-digit surface patches, segmented in neutral T pose.
digit_patches={}
for side in ("L","R"):
    nearest=np.full(len(xyz),np.inf)
    labels=np.full(len(xyz),-1,dtype=np.int16)
    w=world(pb("Wrist."+side).head)
    hl=(world(pb("DEF-Finger_Middle3."+side).tail)-w).length
    for di,digit in enumerate(DIGITS):
        for joint in (1,2,3):
            bone=pb("DEF-Finger_%s%d.%s"%(digit,joint,side))
            aa=np.array(world(bone.head));v=np.array(world(bone.tail))-aa
            t=np.clip(((xyz-aa)@v)/max(float(v@v),1e-12),0,1)
            ds=np.linalg.norm(xyz-aa-t[:,None]*v,axis=1)
            take=ds<nearest;nearest[take]=ds[take];labels[take]=di
    labels[nearest>hl*.14]=-1
    for di,digit in enumerate(DIGITS):
        ts=tri[(labels[tri]==di).all(axis=1)]
        ids=np.unique(ts)
        if len(ts):digit_patches[(side,digit)]=(ids,np.searchsorted(ids,ts).tolist())
def probe():
    x,_,dg=mesh()
    if dg!=digest or len(x)!=len(xyz) or any(not ts for _,ts in patches.values()):return {"available":False}
    trees={side:BVHTree.FromPolygons(x[ids].tolist(),ts,all_triangles=True) for side,(ids,ts) in patches.items()}
    pairs=trees["L"].overlap(trees["R"])
    digit_trees={key:BVHTree.FromPolygons(x[ids].tolist(),ts,all_triangles=True) for key,(ids,ts) in digit_patches.items()}
    intra={}
    thumb_gaps={}
    for side in ("L","R"):
        for i,di in enumerate(DIGITS):
            for dj in DIGITS[i+1:]:
                t1=digit_trees.get((side,di));t2=digit_trees.get((side,dj))
                if t1 is not None and t2 is not None:
                    n=len(t1.overlap(t2))
                    if n:intra[side+"-"+di+"-"+dj]=n
        tip=world(pb("DEF-Finger_Thumb3."+side).tail)
        distances={}
        for digit in ("Index","Middle","Ring","Pinky"):
            tree=digit_trees.get((side,digit))
            if tree is not None:
                d=tree.find_nearest(tip)[3]
                if d is not None:distances[digit]=d/sw
        thumb_gaps[side]=distances
    ids=patches["R"][0];gaps=[trees["L"].find_nearest(Vector(x[j]))[3] for j in ids[::max(1,len(ids)//96)]]
    gaps=[g for g in gaps if g is not None]
    return {"available":True,"inter_hand_triangle_overlaps":len(pairs),"intra_hand_digit_patch_overlaps":intra,"thumb_tip_bone_to_digit_surface_unsigned_gap_SW":thumb_gaps,"sampled_unsigned_gap_shoulder_widths":min(gaps)/sw if gaps else None}
# Compare candidate poses, using the same evaluated mesh patches as V3.
# Intersection counts are a proxy; do not call them a signed penetration depth.
def overlap_score(m):
    if not m.get("available"):raise RuntimeError("Surface probe unavailable")
    intra=m.get("intra_hand_digit_patch_overlaps",{})
    return (m.get("inter_hand_triangle_overlaps",0),sum(intra.values()))
def thumb_score(m):
    intra=m.get("intra_hand_digit_patch_overlaps",{})
    return sum(v for k,v in intra.items() if k.startswith("R-Thumb-"))
def optimize_thumb(m):
    if not thumb_score(m):return m,0.
    thumb=pb("FK-Finger_Thumb1.R")
    original=thumb.matrix.copy()
    w=pb("Wrist.R")
    forward=(w.matrix.to_quaternion()@local["R"].col[1]).normalized()
    best=m;best_angle=0.
    for deg in policy["thumb"]["candidate_offsets_deg"]:
        if not deg:continue
        thumb.matrix=original.copy();update()
        orient(thumb,Quaternion(forward,math.radians(deg)))
        candidate=probe()
        # Never increase inter-hand overlap; prioritize lower thumb intersections,
        # then total intra-hand pairs and a small deviation from the intended pose.
        if overlap_score(candidate)[0]<=overlap_score(m)[0] and (thumb_score(candidate),overlap_score(candidate)[1],abs(deg))<(thumb_score(best),overlap_score(best)[1],abs(best_angle)):
            best=candidate;best_angle=deg
    thumb.matrix=original.copy();update()
    if best_angle:orient(thumb,Quaternion(forward,math.radians(best_angle)))
    return probe(),best_angle
def evaluate_corrected(f):
    phase,l,r,_=sample(f)
    m=probe();best_depth=0.
    if phase_weight(f)<=1e-6:
        return {"frame":f,"time_s":f/fps,"base":l,"active":r,"depth_adjust_SW":0.,"thumb_rotation_adjust_deg":0.,**m}
    if m.get("inter_hand_triangle_overlaps",0):
        best=m
        for delta in policy["clearance"]["candidate_depth_SW"]:
            _,cl,cr,_=sample(f,delta)
            trial=probe()
            if (overlap_score(trial),abs(delta))<(overlap_score(best),abs(best_depth)):
                best=trial;best_depth=delta
        phase,l,r,_=sample(f,best_depth);m=probe()
    m,thumb_deg=optimize_thumb(m)
    r.update(orientation_metrics("R"))
    return {"frame":f,"time_s":f/fps,"base":l,"active":r,"depth_adjust_SW":best_depth,"thumb_rotation_adjust_deg":thumb_deg,**m}

scene.render.fps=fps;scene.frame_start=1;scene.frame_end=count
scene.render.engine="BLENDER_EEVEE_NEXT"
scene.render.resolution_x=768;scene.render.resolution_y=576;scene.render.resolution_percentage=100
scene.render.image_settings.file_format="PNG"
scene.render.image_settings.color_mode="RGB";scene.render.image_settings.color_depth="8"
cam=bpy.data.objects.new("HydrogenMotionCamera",bpy.data.cameras.new("HydrogenMotionCamera"))
scene.collection.objects.link(cam);scene.camera=cam;cam.data.type="ORTHO"
head=bpy.data.objects["GEO-snow-head"]
# Same camera framing for all levels within an element/factor; use baseline plus margin.
active_frames=[round(row[0]*fps/spec["source_fps"]) for row in keyframes if row[4]>=.9 and row[1] is not None]
if not active_frames:raise ValueError("No active source frames")
# Three representative active poses plus keyframes/midpoints for sparse numeric checks.
preview_frames=sorted(set(active_frames[i] for i in (0,len(active_frames)//2,len(active_frames)-1)))
key_pose_frames=sorted(set([0,count-1]+[min(count-1,round(row[0]*fps/spec["source_fps"])) for row in keyframes]))
check_frames=sorted(set(key_pose_frames+[(a+b)//2 for a,b in zip(key_pose_frames,key_pose_frames[1:])]))
corrected=True
pts=[]
for f in check_frames:
    sample(f)
    pts.extend(head.matrix_world@Vector(p) for p in head.bound_box)
    pts.extend(world(pb("DEF-Finger_%s%d.%s"%(d,i,side)).tail) for side in ("L","R") for d in DIGITS for i in (1,2,3))
xmin,xmax=min(p.x for p in pts),max(p.x for p in pts);zmin,zmax=min(p.z for p in pts),max(p.z for p in pts)
center=Vector(((xmin+xmax)/2,mid.y,(zmin+zmax)/2))
cam.data.ortho_scale=max((xmax-xmin)*1.30,(zmax-zmin)*4/3*1.25)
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
report={"schema":"snow.lse.neutral.report.v5","status":"running","element":case,"identity":config["identity"],"language":"LSE","approved_for_libras":False,"fps":fps,"source_fps":spec["source_fps"],"planned_frames":count,"preview_frames":preview_frames,"source_keyframes":keyframes,"policy":policy,"skin_patch_triangles":{side:len(ts) for side,(_,ts) in patches.items()},"baseline_frames":[],"frames":[],"limitations":"Full temporal sampling of partial hand mesh patches only. Intersection counts are not penetration depths. Contact optimization is local and experimental, not a guarantee of continuity, face/torso clearance or anatomical and linguistic validity."}
def save():(out/"report.json").write_text(json.dumps(report,indent=2),encoding="utf-8")
save()
try:
    corrected=False
    for f in range(count):
        phase,l,r,_=sample(f)
        report["baseline_frames"].append({"frame":f,"base":l,"active":r,**probe()})
    corrected=True
    # Compute all corrected poses before rendering, retain correction parameters.
    for f in range(count):
        rec=evaluate_corrected(f)
        if not all(math.isfinite(v) for hand in ("base","active") for v in rec[hand]["actual"]):raise RuntimeError("Non-finite wrist")
        report["frames"].append(rec)
    # Smooth the local corrections in time; re-probe each resulting pose.
    # Temporal filter is intentionally small. Report any reintroduced overlaps.
    raw=report["frames"]
    def filtered(f,key):
        ids=[max(0,f-1),f,min(count-1,f+1)]
        return sum(raw[i][key]*w for i,w in zip(ids,(.25,.5,.25)))
    final=[]
    for f in range(count):
        dep=filtered(f,"depth_adjust_SW");ang=filtered(f,"thumb_rotation_adjust_deg")
        if phase_weight(f)<=1e-6:dep=ang=0.
        _,l,r,_=sample(f,dep)
        if ang:
            w=pb("Wrist.R")
            forward=(w.matrix.to_quaternion()@local["R"].col[1]).normalized()
            orient(pb("FK-Finger_Thumb1.R"),Quaternion(forward,math.radians(ang)))
        r.update(orientation_metrics("R"))
        m=probe()
        if not m.get("available"):raise RuntimeError("Missing final surface diagnostics")
        final.append({"frame":f,"time_s":f/fps,"base":l,"active":r,"depth_adjust_SW":dep,"thumb_rotation_adjust_deg":ang,**m})
        render(out/("frame-%03d.png"%f))
        if f in preview_frames:render(out/("oblique-%03d.png"%f),45)
    report["raw_candidate_frames"]=raw
    report["frames"]=final
    for name,rows in (("baseline",report["baseline_frames"]),("corrected",final)):
        report[name+"_summary"]={"sampled":len(rows),"inter_hand_frames":sum(bool(x.get("inter_hand_triangle_overlaps")) for x in rows),"intra_hand_frames":sum(bool(x.get("intra_hand_digit_patch_overlaps")) for x in rows),"intra_triangle_pairs":sum(sum(x.get("intra_hand_digit_patch_overlaps",{}).values()) for x in rows)}
    report["neutral_endpoint_check"]={}
    for hand in ("base","active"):
        a=final[0][hand];b=final[-1][hand]
        report["neutral_endpoint_check"][hand]={"wrist_delta_SW":(Vector(a["actual"])-Vector(b["actual"])).length/sw,"palm_delta_deg":math.degrees(Vector(a["palm_normal_world"]).angle(Vector(b["palm_normal_world"])))}
    report["neutral_endpoint_intersections"]=[final[0]["inter_hand_triangle_overlaps"],final[-1]["inter_hand_triangle_overlaps"]]
    report["rendered_frames"]=count
    report["status"]="completed"
except Exception:
    report["status"]="failed";report["traceback"]=traceback.format_exc();raise
finally:save()
