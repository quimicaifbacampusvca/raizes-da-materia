#!/usr/bin/env python3
"""Verifica os 50 clipes publicados e preserva os outros 68 no arquivo de pesquisa."""
import argparse, hashlib, json, pathlib, re
root=pathlib.Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser()
parser.add_argument('--dist',action='store_true')
args=parser.parse_args()
def load(path): return json.loads((root/path).read_text(encoding='utf-8'))
manifest=load('src/game/librasClips.json')
source=load('public/libras/indice_recortes.json')
hashes=load('docs/libras-video-blobs.json')
board=(root/'src/game/board.ts').read_text(encoding='utf-8')
playable={int(n) for n in re.findall(r"\['[^']+','[^']+',(\d+),\d+\]",board)}
assert len(playable)==50
assert len(manifest)==len(source)==len(hashes)==50
assert {m['z'] for m in manifest}=={s['Z'] for s in source}==playable
expected={m['file'] for m in manifest}
assert expected==set(hashes) and len(expected)==50
assert {s['Z']:pathlib.PurePosixPath(s['arquivo']).name for s in source}=={m['z']:m['file'] for m in manifest}
def verify(directory, hashes):
    assert {p.name for p in directory.glob('*.mp4')}==set(hashes), 'Conjunto de vídeos incorreto: '+str(directory)
    for name,sha in sorted(hashes.items()):
        data=(directory/name).read_bytes()
        assert len(data)>32 and data[4:8]==b'ftyp', name+' não é MP4'
        actual=hashlib.sha1(f'blob {len(data)}\0'.encode()+data).hexdigest()
        assert actual==sha, name+' difere do vídeo original'
directory=root/('dist' if args.dist else 'public')/'libras'/'videos'
verify(directory,hashes)
original=load('archive/libras/manifest-118.json')
all_hashes=load('archive/libras/hashes-118.json')
assert len(original)==len(all_hashes)==118
assert {m['z'] for m in original}==set(range(1,119))
assert {m['file'] for m in original if m['z'] in playable}==expected
assert all(all_hashes[k]==v for k,v in hashes.items())
archived={k:v for k,v in all_hashes.items() if k not in expected}
assert len(archived)==68
if not args.dist: verify(root/'archive/libras/videos',archived)
print('50/50 clipes ativos verificados em',directory,'; 68 fora da distribuição pública.')
