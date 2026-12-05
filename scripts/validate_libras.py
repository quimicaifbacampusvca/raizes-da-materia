#!/usr/bin/env python3
"""Verifica correspondências, presença e integridade dos 118 clipes, sem recodificar."""
import argparse, hashlib, json, pathlib
root=pathlib.Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser()
parser.add_argument('--dist',action='store_true')
args=parser.parse_args()
manifest=json.loads((root/'src/game/librasClips.json').read_text(encoding='utf-8'))
source=json.loads((root/'public/libras/indice_recortes.json').read_text(encoding='utf-8'))
hashes=json.loads((root/'docs/libras-video-blobs.json').read_text(encoding='utf-8'))
expected={f'S{i:03}.mp4' for i in range(1,119)}
assert len(manifest)==len(source)==len(hashes)==118
assert {m['z'] for m in manifest}=={s['Z'] for s in source}==set(range(1,119))
assert {m['file'] for m in manifest}==set(hashes)==expected
assert {s['Z']:pathlib.PurePosixPath(s['arquivo']).name for s in source}=={m['z']:m['file'] for m in manifest}
directory=root/('dist' if args.dist else 'public')/'libras'/'videos'
assert {p.name for p in directory.glob('*.mp4')}==expected, 'Conjunto de vídeos incompleto'
for name,sha in sorted(hashes.items()):
    data=(directory/name).read_bytes()
    assert len(data)>32 and data[4:8]==b'ftyp', name+' não é MP4'
    actual=hashlib.sha1(f'blob {len(data)}\0'.encode()+data).hexdigest()
    assert actual==sha, name+' difere do vídeo original'
print('118/118 pares, arquivos MP4 e hashes originais verificados em',directory)
