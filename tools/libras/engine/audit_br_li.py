"""Audit Snow BR Li reports. Does not render, modify a rig, or approve Libras.
Usage: python3 tools/libras/engine/audit_br_li.py report.json [report2.json ...]
Exit 1 if any candidate lacks required evidence or fails provisional engineering gates.
"""
import argparse
import collections
import json
import math
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent / "sign-terms/br/group01/li_regression_baseline.json"
def angle(a,b):
    na=math.sqrt(sum(x*x for x in a)); nb=math.sqrt(sum(x*x for x in b))
    return math.degrees(math.acos(max(-1.,min(1.,sum(x*y for x,y in zip(a,b))/(na*nb)))))

def audit(r, baseline):
    rows=r["frames"]; n=len(rows)
    if r.get("element")!="Li" or r.get("status")!="completed" or n!=r.get("rendered_frames") or n!=r.get("planned_frames") or not n:
        raise ValueError("Incomplete or non-Li report")
    if any(x.get("frame")!=i or not x.get("available") or "inter_hand_triangle_overlaps" not in x or "intra_hand_digit_patch_overlaps" not in x for i,x in enumerate(rows)):
        raise ValueError("Missing surface diagnostic or non-contiguous frames")
    def inter(x): return x["inter_hand_triangle_overlaps"]>0
    def intra(x): return any(x["intra_hand_digit_patch_overlaps"].values())
    groups=collections.defaultdict(list)
    for x in rows: groups[x["phase"]].append(x)
    pair_counts=collections.Counter(k for x in rows for k,v in x["intra_hand_digit_patch_overlaps"].items() if v>0)
    counts={"inter_hand_frames":sum(map(inter,rows)),"intra_hand_frames":sum(map(intra,rows))}
    limits=baseline["limits"]; issues=[]
    for metric,val in counts.items():
        if val>limits[metric+"_max"]: issues.append(metric+" above diagnostic target")
    neutral=[x for x in rows if all(x[s].get("neutral_weight",0)>=.999 for s in ("left","right"))]
    if not neutral: issues.append("Neutral pose not explicitly measured")
    else:
        if not all(x in neutral for x in (rows[0],rows[-1])): issues.append("Neutral endpoints missing")
        if sum(map(inter,neutral))>limits["neutral_inter_hand_frames_max"]: issues.append("Neutral inter-hand intersections")
        for s in ("left","right"):
            if any("elbow_internal_deg" not in x[s] or abs(x[s]["elbow_internal_deg"]-limits["neutral_elbow_internal_deg"])>limits["neutral_elbow_tolerance_deg"] for x in neutral): issues.append(s+" neutral elbow angle missing/outside 110–120 deg")
            if any(x[s].get("forearm_inward_SW",0)<=0 for x in neutral): issues.append(s+" neutral forearm not inward")
    endpoints={}
    for side in ("left","right"):
        a,b=rows[0][side],rows[-1][side]
        # The target error is not source accuracy. World-space delta is reported
        # but not normalized unless actual shoulder width was recorded.
        dist=math.dist(a["actual"],b["actual"]); delta=angle(a["palm_normal_world"],b["palm_normal_world"])
        sw=r.get("shoulder_width_m")
        endpoints[side]={"wrist_delta_world":dist,"wrist_delta_SW":dist/sw if sw and sw>0 else None,"palm_delta_deg":delta}
        if sw and sw>0:
            if dist/sw>limits["endpoint_wrist_delta_SW_max"]: issues.append(side+" endpoint wrist mismatch")
        elif dist>1e-6: issues.append(side+" endpoint displacement cannot be normalized")
        if delta>limits["endpoint_palm_delta_deg_max"]: issues.append(side+" endpoint palm mismatch")
    return {"schema":"snow.br.li.audit.v1","source_report_schema":r.get("schema"),"variant":r.get("neutral_variant"),"frames":n,**counts,
            "rates_percent":{k:round(v/n*100,2) for k,v in counts.items()},
            "baseline_rates_percent":{k:round(baseline[k]/baseline["frames"]*100,2) for k in counts},
            "phase_summary":{k:{"frames":len(v),"inter":sum(map(inter,v)),"intra":sum(map(intra,v))} for k,v in groups.items()},
            "pair_frames":dict(pair_counts),"neutral_frames":len(neutral),"endpoints":endpoints,
            "engineering_gate":"pass" if not issues else "review_required","issues":issues,
            "approved_for_libras":False,"limitations":"No source-motion accuracy, finger interlacing, signed penetration, full body collision or linguistic validation established."}

if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("reports",nargs="+");args=p.parse_args()
    baseline=json.loads(BASE.read_text(encoding="utf-8"))
    failed=False
    for path in args.reports:
        try:
            result=audit(json.loads(Path(path).read_text(encoding="utf-8")),baseline)
            failed |= result["engineering_gate"]!="pass"
        except (ValueError,KeyError,TypeError,ZeroDivisionError) as exc:
            result={"engineering_gate":"invalid_report","error":str(exc),"approved_for_libras":False};failed=True
        print(json.dumps({"report":path,**result},ensure_ascii=False,indent=2))
    raise SystemExit(int(failed))
