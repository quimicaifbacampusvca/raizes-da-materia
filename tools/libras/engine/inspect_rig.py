import bpy, json, math, pathlib, re
from mathutils import Vector
out = pathlib.Path("galtis-test")
out.mkdir(exist_ok=True)
scene = bpy.context.scene
rigs = [o for o in scene.objects if o.type == 'ARMATURE']
meshes = [o for o in scene.objects if o.type == 'MESH']
report = {"blender": bpy.app.version_string, "rigs": [], "shape_keys": [], "tests": []}
for rig in rigs:
    report["rigs"].append({"name":rig.name,"bones":[{"name":b.name,"parent":b.parent.name if b.parent else None,"constraints":[c.type for c in b.constraints]} for b in rig.pose.bones]})
for obj in meshes:
    if obj.data.shape_keys:
        report["shape_keys"].append({"object":obj.name,"keys":[k.name for k in obj.data.shape_keys.key_blocks]})
(out/"rig-inventory.json").write_text(json.dumps(report, indent=2))
assert rigs, "No armature in model"
# Inspect evaluated mesh movement, not just changes to control values.
def samples():
    bpy.context.view_layer.update()
    dg=bpy.context.evaluated_depsgraph_get()
    result={}
    for o in meshes:
        if not o.visible_get(): continue
        ev=o.evaluated_get(dg)
        me=ev.to_mesh()
        try:
            result[o.name]=[tuple(ev.matrix_world @ v.co) for v in me.vertices]
        finally:
            ev.to_mesh_clear()
    return result
def delta(a,b):
    return max((math.dist(x,y) for n,vs in a.items() if n in b and len(vs)==len(b[n]) for x,y in zip(vs,b[n])),default=0)
for rig in rigs:
    if rig.animation_data: rig.animation_data_clear()
for o in meshes:
    if o.data.shape_keys and o.data.shape_keys.animation_data: o.data.shape_keys.animation_data_clear()
scene.frame_set(1)
baseline=samples()
for group,pattern in [("arm",r"upper.?arm|forearm|arm.?fk|hand.?ik|wrist"),("finger",r"thumb|index|middle|ring|pinky|little"),("head",r"head|neck")]:
    candidates=[(r,b) for r in rigs for b in r.pose.bones if re.search(pattern,b.name,re.I)]
    for r,b in candidates[:12]:
        saved=b.matrix_basis.copy()
        mode=b.rotation_mode
        try:
            b.rotation_mode='XYZ'
            b.rotation_euler.x+=math.radians(15)
            moved=delta(baseline,samples())
            report["tests"].append({"group":group,"control":r.name+"/"+b.name,"max_vertex_delta":moved,"deforms_mesh":moved>0.00001})
        finally:
            b.rotation_mode=mode
            b.matrix_basis=saved
            bpy.context.view_layer.update()
for o in meshes:
    sk=o.data.shape_keys
    if not sk: continue
    for k in list(sk.key_blocks)[1:]:
        if not re.search(r"brow|blink|eye|mouth|jaw|cheek|lip|AU",k.name,re.I): continue
        old=k.value
        try:
            k.value=0.75 if old<0.5 else 0.0
            moved=delta(baseline,samples())
            report["tests"].append({"group":"face","control":o.name+"/"+k.name,"max_vertex_delta":moved,"deforms_mesh":moved>0.00001})
        finally:
            k.value=old
            bpy.context.view_layer.update()
(out/"rig-inventory.json").write_text(json.dumps(report,indent=2))
# Render neutral and one strongest verified deformation per group for visual review.
scene.render.engine='BLENDER_WORKBENCH'
scene.render.resolution_x=960
scene.render.resolution_y=720
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.display.shading.light='STUDIO'
scene.display.shading.color_type='MATERIAL'
scene.display.shading.show_shadows=True
# Frame visible avatar meshes in a diagnostic front view; verify camera orientation visually.
pts=[Vector(v) for vs in baseline.values() for v in vs]
assert pts, "No visible evaluated meshes"
lo=Vector(tuple(min(p[i] for p in pts) for i in range(3)))
hi=Vector(tuple(max(p[i] for p in pts) for i in range(3)))
center=(lo+hi)/2
span=max(hi-lo)
cam=bpy.data.objects.new("DiagnosticCamera",bpy.data.cameras.new("DiagnosticCamera"))
scene.collection.objects.link(cam)
cam.location=center+Vector((0,-max(span*2,0.1),0))
cam.rotation_euler=(center-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='ORTHO'
cam.data.ortho_scale=span*1.25
scene.camera=cam
def render(name):
    scene.render.filepath=str(out/(name+".png"))
    bpy.ops.render.render(write_still=True)
render("00-neutral")
for group in ("arm","finger","head","face"):
    choices=[t for t in report["tests"] if t["group"]==group and t["deforms_mesh"]]
    if not choices: continue
    t=max(choices,key=lambda t:t["max_vertex_delta"])
    obj,name=t["control"].split("/",1)
    o=bpy.data.objects[obj]
    if group=="face":
        k=o.data.shape_keys.key_blocks[name]; old=k.value; k.value=0.75 if old<0.5 else 0.0
        try: render(group)
        finally: k.value=old
    else:
        b=o.pose.bones[name]; saved=b.matrix_basis.copy(); mode=b.rotation_mode
        b.rotation_mode='XYZ'; b.rotation_euler.x+=math.radians(15)
        try: render(group)
        finally: b.rotation_mode=mode; b.matrix_basis=saved
    bpy.context.view_layer.update()
print("Diagnostic only: not a validated Libras sign.")
