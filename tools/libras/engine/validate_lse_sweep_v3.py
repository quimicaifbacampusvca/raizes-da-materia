import json,sys,pathlib
p=pathlib.Path(sys.argv[1])
r=json.loads((p/"report.json").read_text())
assert r["status"]=="completed"
v=r["variants"]
assert len(v)==7 and sum(x["control"] for x in v)==1
assert [x["level"] for x in v]==r["factor_spec"]["values"]
for x in v:
    assert x["status"]=="completed"
    assert x["available_frames"]==len(r["sampled_frames"])==len(x["frames"])
    assert len(x["renders"])==len(r["preview_frames"])+1
    for f in x["renders"]:
        assert (p/f).is_file() and (p/f).stat().st_size>0
print("Validated",r["element"],r["factor"],len(v),"levels",len(r["sampled_frames"]),"sampled poses per level")
