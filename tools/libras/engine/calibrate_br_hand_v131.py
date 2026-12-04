import bpy, math, json, os, hashlib, traceback
import numpy as np
from mathutils.bvhtree import BVHTree
from pathlib import Path
from mathutils import Vector, Quaternion, Matrix
case="Li"
spec=json.loads(Path("tools/libras/sign-terms/br/group01/ufsm_motion_v12.json").read_text())
config=spec["items"][case]
variant=os.environ.get("NEUTRAL_VARIANT","medium")
neutral_cfg=spec["neutral"]["variants"][variant]
pose_name=os.environ["HAND_POSE"]
active_side="L" if pose_name=="point" else "R"
out=Path("snow-br-v131")/pose_name
out.mkdir(parents=True,exist_ok=True)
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

# Brazilian reference pilot; not linguistically validated.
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
FRONTAL_ROLL_DEG=180.0
def target_wrist_quat(angle,yaw):
    a=math.radians(angle)
    y=rigvec((side_sign["L"]*math.cos(a),0,math.sin(a))).normalized()
    # BR V1.1: reverse the frontal palm normal by 180 degrees around
    # the longitudinal hand axis; preserve direction, reach and handedness.
    normal=Quaternion(y,math.radians(yaw+FRONTAL_ROLL_DEG))@rigvec((0,-1,0)).normalized()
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
def solve_arm(s,target,orientation,neutral_weight=0.):
    # Analytic two-link elbow target; then orient actual FK controls.
    a,b=lengths[s];root=world(pb("UpperArm."+s).head)
    v=target-root;d=v.length
    if d<1e-6:raise RuntimeError("Degenerate target")
    n=v.normalized();distance=max(abs(a-b)+1e-5,min(a+b-1e-5,d))
    p=Vector((side_sign[s]*(.55+.65*neutral_weight),.15,-1.))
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
    actual=world(pb("Wrist."+s).head)
    shoulder=world(pb("UpperArm."+s).head)
    elbow_actual=world(pb("Forearm."+s).head)
    return {"requested":list(target),"actual":list(actual),"error_shoulder_widths":(actual-target).length/sw,
            "elbow_internal_deg":math.degrees((shoulder-elbow_actual).angle(actual-elbow_actual)),
            "elbow_outside_wrist_SW":side_sign[s]*(elbow_actual.x-actual.x)/sw,
            "elbow_outside_shoulder_SW":side_sign[s]*(elbow_actual.x-shoulder.x)/sw,
            "forearm_inward_SW":side_sign[s]*(elbow_actual.x-actual.x)/sw}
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

# Independent handshapes: never impose the LSE base hand.
def mix(a,b,u):
    return [mix(x,y,u) if isinstance(x,list) else x*(1-u)+y*u for x,y in zip(a,b)]
def fingers_br(side,flexes,spreads,thumb_mode,thumb_next=None,thumb_u=0.):
    w=pb("Wrist."+side)
    palm=(w.matrix.to_quaternion()@local[side].col[2]).normalized()
    forward=(w.matrix.to_quaternion()@local[side].col[1]).normalized()
    radial=pb("Finger_Index1."+side).head-pb("Finger_Pinky1."+side).head
    radial=(radial-forward*radial.dot(forward)-palm*radial.dot(palm)).normalized()
    for d,spread in zip(DIGITS[1:],spreads):
        orient(pb("FK-Finger_%s1.%s"%(d,side)),Quaternion(palm,math.radians(spread*side_sign[side])))
    for d,angles in zip(DIGITS[1:],flexes[1:]):
        for j,angle in enumerate(angles,1):
            bone=pb("FK-Finger_%s%d.%s"%(d,j,side))
            axis=(bone.matrix.to_quaternion()@axes[(side,d,j)]).normalized()
            orient(bone,Quaternion(axis,math.radians(angle)))
    thumb=pb("FK-Finger_Thumb1."+side)
    def thumb_direction(mode):
        if mode=="wide":return (radial*.95+forward*.12).normalized()
        if mode=="open":return (radial*.75+forward*.48+palm*.12).normalized()
        if mode=="side":return (forward*.92+radial*.18).normalized()
        target=pb("DEF-Finger_Index3."+side).tail if mode=="pinch" else (pb("DEF-Finger_Index2."+side).head+pb("DEF-Finger_Middle2."+side).head)*.5
        return (target-thumb.head).normalized()
    first=thumb_direction(thumb_mode)
    second=thumb_direction(thumb_next or thumb_mode)
    wanted=first.lerp(second,thumb_u)
    if wanted.length<1e-6:raise RuntimeError("Degenerate thumb interpolation")
    wanted.normalize()
    aim(thumb,wanted)
    for j in (2,3):
        bone=pb("FK-Finger_Thumb%d.%s"%(j,side))
        axis=(bone.matrix.to_quaternion()@axes[(side,"Thumb",j)]).normalized()
        orient(bone,Quaternion(axis,math.radians(flexes[0][j-1])))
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
keyframes=config["keys"]
fps=spec["fps"];count=math.ceil(keyframes[-1][0]*fps)+1
def neutral_pose(side):
    # 115 degrees = internal elbow angle (180 extended). A reachable wrist
    # target follows the law of cosines; never force a wrist rotation to meet it.
    a,b=lengths[side]
    theta=math.radians(spec["neutral"]["internal_elbow_angle_deg"])
    distance=math.sqrt(a*a+b*b-2*a*b*math.cos(theta))
    sign=side_sign[side]
    x=mid.x+sign*neutral_cfg["half_wrist_gap_SW"]*sw
    y=mid.y+(spec["neutral"]["depth_SW"]+(-1 if side=="R" else 1)*neutral_cfg["depth_stagger_SW"])*sw
    root=world(pb("UpperArm."+side).head)
    vertical_sq=distance**2-(x-root.x)**2-(y-root.y)**2
    if vertical_sq<=0:raise RuntimeError("Requested neutral posture is unreachable")
    target=Vector((x,y,root.z-math.sqrt(vertical_sq)))
    axis=rigvec((-sign,0,-.16)).normalized()
    normal=rigvec((0,1 if side=="R" else -1,.12)).normalized()
    return target,basis(axis,normal).to_quaternion()
def pose_at(side,h):
    if h[5].startswith("clasp"):return neutral_pose(side)
    return relative(h[0]*side_sign["L"],h[1],h[2]),target_wrist_quat(h[3],h[4])
def pchip(xs,ys,t):
    # Shape-preserving C1 piecewise cubic; unlike easing each segment,
    # consecutive moving anchors do not automatically stop at every sample.
    if t<=xs[0]:return ys[0]
    if t>=xs[-1]:return ys[-1]
    ds=[(b-a)/(v-u) for a,b,u,v in zip(ys,ys[1:],xs,xs[1:])]
    slopes=[0.]
    for i in range(1,len(xs)-1):
        if ds[i-1]*ds[i]<=0:slopes.append(0.);continue
        h0=xs[i]-xs[i-1];h1=xs[i+1]-xs[i]
        w1=2*h1+h0;w2=h1+2*h0
        slopes.append((w1+w2)/(w1/ds[i-1]+w2/ds[i]))
    slopes.append(0.)
    i=next(i for i in range(len(xs)-1) if xs[i]<=t<=xs[i+1])
    h=xs[i+1]-xs[i];u=(t-xs[i])/h
    return (2*u**3-3*u*u+1)*ys[i]+(u**3-2*u*u+u)*h*slopes[i]+(-2*u**3+3*u*u)*ys[i+1]+(u**3-u*u)*h*slopes[i+1]
times=[k[0] for k in keyframes]
# Shoulder lengths and neutral pose refer to the unanimated source rig.
def sample(f):
    restore(initial);scene.frame_set(f+1);relax_eyelids()
    t=min(f/fps,times[-1])
    a,b=next(((a,b) for a,b in zip(keyframes,keyframes[1:]) if a[0]<=t<=b[0]),(keyframes[-2],keyframes[-1]))
    linear=(t-a[0])/(b[0]-a[0]);u=smooth(linear)
    result={}
    # Both hands must derive targets before either arm changes the hierarchy.
    requests={}
    for side,index in (("R",1),("L",2)):
        h,k=a[index],b[index]
        poses=[pose_at(side,row[index]) for row in keyframes]
        target=Vector(tuple(pchip(times,[p[0][dim] for p in poses],t) for dim in range(3)))
        qa,qb=pose_at(side,h)[1],pose_at(side,k)[1]
        q=qa.slerp(qb,u)
        nw=(1-u)*float(h[5].startswith("clasp"))+u*float(k[5].startswith("clasp"))
        requests[side]=(h,k,target,q,nw)
    for side,(h,k,target,q,nw) in requests.items():
        result[side]=solve_arm(side,target,q,nw)
        p1,p2=spec["shapes"][h[5]],spec["shapes"][k[5]]
        fingers_br(side,mix(p1["flex"],p2["flex"],u),mix(p1["spread"],p2["spread"],u),p1["thumb"],p2["thumb"],u)
        result[side].update(orientation_metrics(side))
        result[side]["neutral_weight"]=nw
        target_normal=(rig.matrix_world.to_3x3()@(q@Vector((0,0,1)))).normalized()
        result[side]["target_palm_normal_world"]=list(target_normal)
        result[side]["palm_target_error_deg"]=math.degrees(Vector(result[side]["palm_normal_world"]).angle(target_normal))
    return a[3] if u<.5 else b[3],result["L"],result["R"]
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

# Isolate the hand configuration, not the timing or posture of a whole sign.
# All variants keep the same wrist target and same selected extended digits.
import itertools
selected={"point":("Index",),"L":("Index","Thumb"),"I":("Pinky",)}[pose_name]
shape=spec["shapes"][pose_name]
# Preserve the source-facing pose while exploring local finger biomechanics.
side=active_side  # Restore intended side after top-level rig and patch loops.
index=2 if side=="L" else 1
anchor=next((row[index] for row in keyframes if row[index][5]==pose_name),None)
if anchor is None:
    (out/"report.json").write_text(json.dumps({"status":"failed","pose":pose_name,"side":side,"reason":"Missing source-side anchor","approved_for_libras":False},indent=2),encoding="utf-8")
    raise RuntimeError("No source anchor for %s on %s"%(pose_name,side))
target,q=pose_at(side,anchor)
other="R" if side=="L" else "L"
other_target=relative(side_sign[other]*.8,-.22,-1.10)
other_q=target_wrist_quat(-35 if other=="R" else -145,35 if other=="R" else -35)

def apply_candidate(c):
    restore(initial);scene.frame_set(1);relax_eyelids()
    solve_arm(other,other_target,other_q)
    solve_arm(side,target,q)
    flex=[list(a) for a in shape["flex"]]
    for i,d in enumerate(DIGITS[1:],1):
        if d not in selected:
            # Gentle stagger breaks identical curl without forcing fingertips together.
            scale=c["curl_scale"]*(1+c["stagger"]*(i-2.5))
            flex[i]=[max(0.,min(limit,x*scale)) for x,limit in zip(flex[i],(90,110,80))]
    spread=[a+b*c["spread"] for a,b in zip(shape["spread"],(1.5,.5,-.5,-1.5))]
    if "Thumb" not in selected: flex[0]=[a*c["thumb_scale"] for a in flex[0]]
    fingers_br(side,flex,spread,c["thumb_mode"])
    return flex,spread

def measure(c):
    flex,spread=apply_candidate(c)
    m=probe()
    if not m.get("available") or len(digit_patches)!=10:raise RuntimeError("Incomplete digit surface diagnostics")
    w=pb("Wrist."+side)
    forward=(w.matrix.to_quaternion()@local[side].col[1]).normalized()
    palm=(w.matrix.to_quaternion()@local[side].col[2]).normalized()
    finger_metrics={}
    for d in DIGITS:
        chain=[pb("DEF-Finger_%s%d.%s"%(d,j,side)) for j in (1,2,3)]
        dirs=[direction(b) for b in chain]
        base=chain[0].head;tip=chain[-1].tail
        length=sum((b.tail-b.head).length for b in chain)
        span=(tip-base).length/max(length,1e-9)
        finger_metrics[d]={"extension_ratio":span,"axis_to_forward_deg":math.degrees(dirs[0].angle(forward)),
            "toward_palm_fraction":(tip-base).dot(palm)/max(length,1e-9),
            "joint_bend_deg":[math.degrees(dirs[i].angle(dirs[i+1])) for i in (0,1)]}
    pairs={k:v for k,v in m["intra_hand_digit_patch_overlaps"].items() if k.startswith(side+"-")}
    # Keep extended digits distinct. These are provisional screening thresholds,
    # not measurements from the UFSM clip or proof of linguistic fidelity.
    ext_fail=sum(finger_metrics[d]["extension_ratio"]<.90 for d in selected)
    curled_fail=sum(finger_metrics[d]["extension_ratio"]>.90 or finger_metrics[d]["toward_palm_fraction"]<-.05 for d in DIGITS[1:] if d not in selected)
    thumb_axis=finger_metrics["Thumb"]["axis_to_forward_deg"]
    thumb_fail=int(pose_name=="L" and not (35<=thumb_axis<=125))
    score=[ext_fail+curled_fail+thumb_fail, len(pairs),sum(pairs.values()),m["inter_hand_triangle_overlaps"],abs(1-c["curl_scale"])+abs(c["spread"])/20+abs(1-c["thumb_scale"])+abs(c["stagger"])]
    return {"parameters":c,"requested_flex_deg":flex,"requested_spread_deg":spread,"finger_metrics":finger_metrics,
            "active_hand_pairs":pairs,"screening_failures":ext_fail+curled_fail+thumb_fail,"score":score,**m}

baseline={"id":"baseline","curl_scale":1.,"spread":0.,"stagger":0.,"thumb_scale":1.,"thumb_mode":shape["thumb"]}
candidates=[baseline]
# 3 curl levels × 3 spread levels × 2 stagger patterns × 2 thumb modes.
# For L keep the open thumb; vary only the remaining digits.
modes=["wide"] if pose_name=="L" else ["oppose","side"]
for i,(curl,spread,stagger,mode) in enumerate(itertools.product((.60,.80,1.),(-4.,0.,4.),(0.,.10),modes)):
    candidates.append({"id":"c%03d"%i,"curl_scale":curl,"spread":spread,"stagger":stagger,"thumb_mode":mode,"thumb_scale":.75 if mode=="side" else 1.})
report={"schema":"snow.br.hand.calibration.v1.3.1","status":"running","pose":pose_name,"side":side,
        "source":spec["source"],"approved_for_libras":False,"results":[],"limitations":"Static isolated poses; source-derived handshape identity but angles are experimental. Partial BVH patches miss containment and seams. No automatic anatomical or linguistic approval. No changes to neutral posture, motion timing or the original blend."}
def save():(out/"report.json").write_text(json.dumps(report,indent=2),encoding="utf-8")
save()
try:
    for c in candidates:
        report["results"].append(measure(c));save()
    ranked=sorted(report["results"][1:],key=lambda r:r["score"])
    report["ranked_candidate_ids"]=[r["parameters"]["id"] for r in ranked]
    # Render baseline + top three candidates from 3 viewpoints.
    scene.render.engine="BLENDER_EEVEE_NEXT"
    scene.render.resolution_x=640;scene.render.resolution_y=640;scene.render.resolution_percentage=100
    scene.render.image_settings.file_format="PNG"
    scene.render.image_settings.color_mode="RGB"
    cam=bpy.data.objects.new("BR13HandCamera",bpy.data.cameras.new("BR13HandCamera"))
    scene.collection.objects.link(cam);scene.camera=cam;cam.data.type="ORTHO"
    for o in list(scene.objects):
        if o.type=="LIGHT":o.hide_render=True
    scene.world=bpy.data.worlds.new("BR13World");scene.world.use_nodes=True
    scene.world.node_tree.nodes["Background"].inputs[0].default_value=(.22,.22,.22,1)
    scene.world.node_tree.nodes["Background"].inputs[1].default_value=.55
    scene.view_settings.view_transform="AgX"
    # Constant camera and crop across all candidates of this hand.
    chosen=[report["results"][0]]+ranked[:3]
    points=[]
    for r in chosen:
        apply_candidate(r["parameters"])
        points.extend(world(pb("DEF-Finger_%s%d.%s"%(d,j,side)).tail) for d in DIGITS for j in (1,2,3))
        points.append(world(pb("Wrist."+side).head))
    lo=Vector(tuple(min(p[i] for p in points) for i in range(3)))
    hi=Vector(tuple(max(p[i] for p in points) for i in range(3)))
    center=(lo+hi)/2;scale=max((hi-lo).length*1.6,.1);cam.data.ortho_scale=scale
    for n,offset,power in (("key",(-1,-2,2),110),("fill",(1,-1,.8),65),("rim",(0,1,1),30)):
        light=bpy.data.lights.new("BR13-"+n,"AREA");light.energy=power;light.shape="DISK";light.size=scale*2
        obj=bpy.data.objects.new("BR13-"+n,light);scene.collection.objects.link(obj)
        obj.location=center+Vector(offset)*scale*2
        obj.rotation_euler=(center-obj.location).to_track_quat("-Z","Y").to_euler()
    for r in chosen:
        apply_candidate(r["parameters"])
        for tag,deg in (("front",0),("oblique",45),("side",90)):
            ang=math.radians(deg)
            cam.location=center+Vector((math.sin(ang),-math.cos(ang),.05))*scale*5
            cam.rotation_euler=(center-cam.location).to_track_quat("-Z","Y").to_euler()
            scene.render.filepath=str(out/(r["parameters"]["id"]+"-"+tag+".png"))
            bpy.ops.render.render(write_still=True)
    report["rendered_candidates"]=[r["parameters"]["id"] for r in chosen]
    report["status"]="completed"
except Exception:
    report["status"]="failed";report["traceback"]=traceback.format_exc();raise
finally:save()
