#!/usr/bin/env python3
"""Import the exact review ZIP; never download or recut the source video."""
import json, pathlib, sys, zipfile, hashlib, shutil
root=pathlib.Path(__file__).resolve().parents[1]
manifest=json.loads((root/'src/game/librasClips.json').read_text(encoding='utf-8'))
if len(sys.argv)!=2:
    raise SystemExit('Uso: python scripts/import_libras.py Recortes_Libras_118_revisao.zip')
out=root/'public/libras/videos'
out.mkdir(parents=True,exist_ok=True)
with zipfile.ZipFile(sys.argv[1]) as archive:
    files={}
    for entry in archive.infolist():
        name=pathlib.PurePosixPath(entry.filename).name
        if name in {c['file'] for c in manifest} and not entry.is_dir():
            if name in files: raise ValueError('Duplicado: '+name)
            files[name]=entry
    expected={c['file'] for c in manifest}
    if set(files)!=expected: raise ValueError('Arquivos faltantes: '+str(expected-set(files)))
    for name,entry in files.items():
        data=archive.read(entry)
        if len(data)<32 or data[4:8]!=b'ftyp': raise ValueError('MP4 inválido: '+name)
    for name,entry in files.items():
        data=archive.read(entry)
        (out/name).write_bytes(data)
    for entry in archive.infolist():
        if pathlib.PurePosixPath(entry.filename).name=='indice_recortes.json':
            source=json.loads(archive.read(entry))
            selected={c['z'] for c in manifest}
            (root/'public/libras/indice_recortes.json').write_text(json.dumps([s for s in source if s['Z'] in selected],ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
            break
print(f'Importados {len(files)} MP4 em {out}')
print('Confira a autorização de reutilização antes de publicar. Git: add public/libras')
