"""Download pinned CC0 source models, validate GLB, recolor for the bronze edition.
No external scripts are executed. Original meshes, skinning and animation clips are retained.
"""
import hashlib, json, pathlib, struct, urllib.request

ROOT=pathlib.Path(__file__).resolve().parents[1]
DEST=ROOT/'public'/'guardioes-3d'
SOURCE=ROOT/'guardian-source'
DEST.mkdir(parents=True,exist_ok=True)
SOURCE.mkdir(exist_ok=True)
BASE='https://raw.githubusercontent.com/trebeljahr/quaternius-showcase/0128ca510d653bb04d6d1e4885bd8890b5050b4f/public/glb/'
MINT='https://cdn.mint.gg/owned-artifacts/'
MODELS=[
 ('dainn',BASE+'animals_pack/Stag.glb','18927223c253a8ac497a442c1a419d3c287fb84c','https://poly.pizza/m/tQdzbZ1Cmw','Quaternius'),
 ('vedrfolnir',MINT+'52c9d69fba4e02134f173d9f94a50799ad6ab8fce58706ce15a7aa0c6a07abb1',None,'https://mint.gg/free-3d-models/peregrine-falcon','Mint'),
 ('ratatoskr',MINT+'25ba4718c31c058c070b65720440500f57afc8b3a24d0d8671d2f72c884ab15d',None,'https://mint.gg/free-3d-models/gray-squirrel','Mint'),
 ('nidhoggr',BASE+'easy_enemies_pack/Snake.glb','fdb107f06725f487fed66c7386b31c56c236e8ad','https://poly.pizza/m/x9x0viZs8V','Quaternius')]
def read_glb(data):
    assert len(data)>=20 and data[:4]==b'glTF', 'Not GLB'
    _,version,total=struct.unpack_from('<4sII',data)
    assert version==2 and total==len(data),'Invalid GLB header'
    chunks=[]; off=12
    while off<len(data):
        size,typ=struct.unpack_from('<I4s',data,off);off+=8
        assert size%4==0 and off+size<=len(data),'Invalid chunk'
        chunks.append((typ,data[off:off+size]));off+=size
    assert chunks[0][0]==b'JSON'
    doc=json.loads(chunks[0][1])
    assert doc.get('meshes') and doc.get('nodes'),'Missing geometry'
    assert all(not b.get('uri') for b in doc.get('buffers',[])),'External buffer'
    assert all(not i.get('uri') for i in doc.get('images',[])),'External texture'
    return doc,chunks
def write_glb(doc,chunks):
    j=json.dumps(doc,separators=(',',':'),ensure_ascii=False).encode()
    j+=b' '*((-len(j))%4)
    pieces=[(b'JSON',j),*chunks[1:]]
    body=b''.join(struct.pack('<I4s',len(c),t)+c for t,c in pieces)
    return struct.pack('<4sII',b'glTF',2,12+len(body))+body
manifest=[]
for name,url,blob,source,author in MODELS:
    req=urllib.request.Request(url,headers={'User-Agent':'Raizes-da-Materia asset preparation/1.0'})
    with urllib.request.urlopen(req,timeout=90) as res:
        data=res.read(20_000_001)
    assert len(data)<=20_000_000,'Model exceeds limit'
    if blob:
        actual=hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest()
        assert actual==blob,'Pinned Git blob mismatch'
    doc,chunks=read_glb(data)
    (SOURCE/(name+'.glb')).write_bytes(data)
    # Preserve geometry, skinning, clips and normal maps. Unify base color and metal roughness.
    materials=doc.setdefault('materials',[{}])
    for i,mat in enumerate(materials):
        pbr=mat.setdefault('pbrMetallicRoughness',{})
        pbr.pop('baseColorTexture',None);pbr.pop('metallicRoughnessTexture',None)
        pbr['baseColorFactor']=[0.55,0.33,0.14,1.0] if i%2==0 else [0.68,0.46,0.22,1.0]
        pbr['metallicFactor']=0.42;pbr['roughnessFactor']=0.52
        mat.pop('emissiveTexture',None);mat.pop('emissiveFactor',None)
        mat.get('extensions',{}).pop('KHR_materials_unlit',None)
    for mesh in doc['meshes']:
        for prim in mesh.get('primitives',[]):prim.setdefault('material',0)
    final=write_glb(doc,chunks)
    read_glb(final)
    (DEST/(name+'.glb')).write_bytes(final)
    clips=[a.get('name','sem nome') for a in doc.get('animations',[])]
    info=dict(id=name,author=author,license='CC0-1.0',source=source,download=url,source_sha256=hashlib.sha256(data).hexdigest(),adapted_sha256=hashlib.sha256(final).hexdigest(),bytes=len(final),meshes=len(doc['meshes']),skins=len(doc.get('skins',[])),clips=clips)
    manifest.append(info)
    print(json.dumps(info,ensure_ascii=False))
(DEST/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
