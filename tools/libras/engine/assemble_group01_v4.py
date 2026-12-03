import json, subprocess
from pathlib import Path
root=Path("v4-downloads")
out=Path("snow-v4-sequence");out.mkdir(exist_ok=True)
elems=[("H","Hidrogenio",1),("Li","Litio",3),("Na","Sodio",11),("K","Potassio",19),("Rb","Rubidio",37),("Cs","Cesio",55),("Fr","Francio",87)]
files=[];timeline=[];frames=0
for i,(symbol,name,z) in enumerate(elems):
    p=root/("snow-v4-"+symbol)
    r=json.loads((p/"report.json").read_text())
    assert r["status"]=="completed" and r["rendered_frames"]==r["planned_frames"]
    src=p/"motion.mp4";assert src.is_file()
    dest=out/("%02d.mp4"%i)
    vf="scale=768:576,setsar=1,pad=1152:648:16:36:color=0x20252d,drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:text='%02d | %s - %s':x=802:y=180:fontsize=23:fontcolor=white,drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:text='Snow V4 - LSE experimental':x=802:y=235:fontsize=20:fontcolor=white,drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:text='Nao validado em Libras':x=802:y=275:fontsize=20:fontcolor=white,format=yuv420p"%(z,symbol,name)
    subprocess.run(["ffmpeg","-y","-loglevel","error","-i",str(src),"-vf",vf,"-an","-r","30","-c:v","libx264","-crf","18","-preset","fast","-color_primaries","bt709","-color_trc","bt709","-colorspace","bt709",str(dest)],check=True)
    timeline.append({"element":symbol,"start_s":frames/30,"frames":r["rendered_frames"],"baseline":r["baseline_summary"],"corrected":r["corrected_summary"]})
    frames+=r["rendered_frames"];files.append(dest.resolve())
lst=out/"concat.txt";lst.write_text("".join("file '%s'\n"%p for p in files))
video=out/"Snow-familia-1A-V4.mp4"
subprocess.run(["ffmpeg","-y","-loglevel","error","-f","concat","-safe","0","-i",str(lst),"-c","copy","-movflags","+faststart",str(video)],check=True)
info=json.loads(subprocess.check_output(["ffprobe","-v","error","-count_frames","-show_streams","-of","json",str(video)]))
assert int(info["streams"][0]["nb_read_frames"])==frames
(out/"timeline.json").write_text(json.dumps({"fps":30,"total_frames":frames,"elements":timeline,"status":"experimental_LSE_not_validated_Libras"},indent=2))
for p in files:p.unlink()
lst.unlink()
