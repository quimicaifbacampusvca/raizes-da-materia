"""Extract real video landmarks with explicit timestamp and missing-frame handling."""
import argparse,json,hashlib,math
from pathlib import Path
import cv2
import mediapipe as mp
from landmark_reference import extract
p=argparse.ArgumentParser();p.add_argument("video");p.add_argument("model");p.add_argument("out");p.add_argument("--source",required=True);a=p.parse_args()
out=Path(a.out);out.mkdir(parents=True,exist_ok=True)
cap=cv2.VideoCapture(a.video)
fps=cap.get(cv2.CAP_PROP_FPS)
if not cap.isOpened() or not math.isfinite(fps) or fps<=0:raise RuntimeError("Invalid video")
opts=mp.tasks.vision.HandLandmarkerOptions(base_options=mp.tasks.BaseOptions(model_asset_path=a.model),running_mode=mp.tasks.vision.RunningMode.VIDEO,num_hands=1)
frames=[];idx=0;last=-1
with mp.tasks.vision.HandLandmarker.create_from_options(opts) as tracker:
    while idx<900:
        ok,img=cap.read()
        if not ok:break
        ts=max(last+1,round(idx*1000/fps));last=ts
        rgb=cv2.cvtColor(img,cv2.COLOR_BGR2RGB)
        r=tracker.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB,data=rgb),ts)
        landmarks=[[float(v.x),float(v.y),float(v.z)] for v in r.hand_world_landmarks[0]] if r.hand_world_landmarks else None
        frames.append({"time_s":ts/1000,"landmarks":landmarks,"handedness":r.handedness[0][0].category_name if r.handedness else None})
        idx+=1
cap.release()
raw={"coordinate_space":"world_3d","source":a.source,"source_sha256":hashlib.sha256(Path(a.video).read_bytes()).hexdigest(),"fps":fps,"frames":frames}
(out/"landmarks.json").write_text(json.dumps(raw,indent=2))
ref=extract(raw);ref["source"]=a.source;ref["fps"]=fps;ref["valid_frames"]=sum(f["available"] for f in ref["frames"])
(out/"reference.json").write_text(json.dumps(ref,indent=2))
if not ref["valid_frames"]:raise RuntimeError("No detected hand frames; no fabricated data")
