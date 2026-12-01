"""Import external 21-landmark hand tracks as unsigned reference bends.
No inference of signed rotation/twist, contact, or linguistic meaning.
Input JSON: {"coordinate_space":"world_3d","frames":[{"time_s":0.0,
"landmarks":[[x,y,z], ...21 points...]}]}.
Missing/invalid frames remain explicit, never silently filled.
"""
import math,json,argparse
CHAINS={"Thumb":(1,2,3,4),"Index":(0,5,6,7,8),"Middle":(0,9,10,11,12),"Ring":(0,13,14,15,16),"Pinky":(0,17,18,19,20)}
def sub(a,b):return tuple(x-y for x,y in zip(a,b))
def bend(a,b,c):
    u,v=sub(b,a),sub(c,b)
    nu=math.sqrt(sum(x*x for x in u));nv=math.sqrt(sum(x*x for x in v))
    if min(nu,nv)<1e-9:return None
    return math.degrees(math.acos(max(-1,min(1,sum(x*y for x,y in zip(u,v))/(nu*nv)))))
def extract(data):
    if data.get("coordinate_space")!="world_3d":raise ValueError("3D world landmarks required")
    output=[];last=-math.inf
    for frame in data["frames"]:
        t=float(frame["time_s"])
        if not math.isfinite(t) or t<=last:raise ValueError("timestamps must increase")
        last=t;p=frame.get("landmarks")
        valid=isinstance(p,list) and len(p)==21 and all(isinstance(v,list) and len(v)==3 and all(isinstance(x,(int,float)) and math.isfinite(x) for x in v) for v in p)
        bends={d:[bend(p[a],p[b],p[c]) for a,b,c in zip(ids,ids[1:],ids[2:])] for d,ids in CHAINS.items()} if valid else None
        output.append({"time_s":t,"available":valid and all(x is not None for row in bends.values() for x in row),"unsigned_bends_deg":bends})
    return {"status":"reference_only","note":"MCP uses wrist proxy; thumb base rotation and axial twist not observable from these bend angles.","frames":output}
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("input");p.add_argument("output");a=p.parse_args()
    with open(a.input,encoding="utf-8") as f:data=json.load(f)
    with open(a.output,"w",encoding="utf-8") as f:json.dump(extract(data),f,indent=2)
