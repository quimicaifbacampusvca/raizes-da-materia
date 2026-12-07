"""Audit actual assets, not only manifest entries; preserve evidence for failures."""
import json, subprocess, struct, concurrent.futures
from pathlib import Path

root=Path("public/libras/videos")
manifest=json.loads(Path("src/game/librasClips.json").read_text())
out=Path("media-audit")
out.mkdir(exist_ok=True)
def atoms(path):
    result=[]
    with path.open("rb") as f:
        end=path.stat().st_size
        while f.tell()<end:
            offset=f.tell()
            header=f.read(8)
            if len(header)!=8: raise ValueError("truncated atom")
            size,kind=struct.unpack(">I4s",header)
            if size==1: size=struct.unpack(">Q",f.read(8))[0]
            if size==0: size=end-offset
            if size<f.tell()-offset or offset+size>end: raise ValueError("invalid atom")
            result.append({"type":kind.decode("ascii",errors="replace"),"offset":offset,"size":size})
            f.seek(offset+size)
    return result
def audit(entry):
    path=root/entry["file"]
    row={**entry,"errors":[]}
    try:
        row["bytes"]=path.stat().st_size
        row["atoms"]=atoms(path)
        order=[a["type"] for a in row["atoms"]]
        row["fast_start"]="moov" in order and "mdat" in order and order.index("moov")<order.index("mdat")
        probe=subprocess.run(["ffprobe","-v","error","-show_format","-show_streams","-of","json",str(path)],capture_output=True,text=True,timeout=30)
        if probe.returncode: raise RuntimeError(probe.stderr)
        data=json.loads(probe.stdout)
        row["streams"]=data.get("streams",[])
        row["duration"]=float(data.get("format",{}).get("duration",0))
        if not any(s.get("codec_type")=="video" and s.get("width",0)>0 and s.get("height",0)>0 for s in row["streams"]) or row["duration"]<=0:
            raise ValueError("missing video or invalid duration")
        decode=subprocess.run(["ffmpeg","-v","error","-xerror","-threads","1","-i",str(path),"-map","0:v:0","-f","null","-"],capture_output=True,text=True,timeout=60)
        row["decoded"]=decode.returncode==0
        if decode.returncode: row["errors"].append(decode.stderr)
    except Exception as exc: row["errors"].append(str(exc))
    return row
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
    rows=list(pool.map(audit,manifest))
expected={m["file"] for m in manifest}
actual={p.name for p in root.glob("*.mp4")}
summary={"count":len(rows),"expected_unique":len(expected),"missing":sorted(expected-actual),"unexpected":sorted(actual-expected),"fast_start":sum(bool(r.get("fast_start")) for r in rows),"decoded":sum(bool(r.get("decoded")) for r in rows),"rows":rows}
(out/"ffprobe-decode.json").write_text(json.dumps(summary,ensure_ascii=False,indent=2))
print(json.dumps({k:v for k,v in summary.items() if k!="rows"},ensure_ascii=False))
for r in rows:
    if r["errors"]: print(r["file"],r["errors"])
if len(rows)!=50 or len(expected)!=50 or summary["missing"] or summary["unexpected"] or any(r["errors"] for r in rows): raise SystemExit(1)
