"""Descriptive, unaligned range comparison only; not matched Libras trajectories."""
import json,sys,statistics
from pathlib import Path
ref=json.loads(Path(sys.argv[1]).read_text())
def stats(values):
    return {"n":len(values),"min":min(values),"max":max(values),"median":statistics.median(values)} if values else None
out={"status":"descriptive_unaligned","source":ref["source"],"note":"Video and Snow gestures are not matched. Compare PIP/DIP unsigned bend ranges only, not accuracy or linguistic fidelity.","human":{},"snow":{}}
for d in ("Index","Middle","Ring","Pinky"):
    out["human"][d]={str(i):stats([f["unsigned_bends_deg"][d][i] for f in ref["frames"] if f["available"]]) for i in (1,2)}
for path in Path(sys.argv[2]).rglob("report.json"):
    data=json.loads(path.read_text())
    if "timeline" not in data:continue
    out["snow"][data["case"]+"-"+data["side"]]={d:{str(i+1):stats([f["unsigned_interphalangeal_bends_deg"][d][i] for f in data["timeline"]]) for i in (0,1)} for d in ("Index","Middle","Ring","Pinky")}
Path(sys.argv[3]).write_text(json.dumps(out,indent=2))
