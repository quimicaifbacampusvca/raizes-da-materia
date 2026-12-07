#!/usr/bin/env python3
"""Valida os 50 clipes do jogo; auditoria do acervo histórico é opcional."""
import argparse, hashlib, json, pathlib, re
root=pathlib.Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser()
parser.add_argument('--dist',action='store_true')
parser.add_argument('--archive-root',type=pathlib.Path,help='Raiz de checkout da branch arquivo/pesquisa-libras-118')
args=parser.parse_args()
def load(path): return json.loads((root/path).read_text(encoding='utf-8'))
manifest=load('src/game/librasClips.json')
source=load('public/libras/indice_recortes.json')
hashes=load('documentation/libras-video-blobs.json')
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
if args.archive_root:
    archive_root=args.archive_root/'archive'/'libras'
    original=json.loads((archive_root/'manifest-118.json').read_text(encoding='utf-8'))
    all_hashes=json.loads((archive_root/'hashes-118.json').read_text(encoding='utf-8'))
    assert len(original)==len(all_hashes)==118
    assert {m['z'] for m in original}==set(range(1,119))
    assert {m['file'] for m in original if m['z'] in playable}==expected
    assert all(all_hashes[k]==v for k,v in hashes.items())
    archived={k:v for k,v in all_hashes.items() if k not in expected}
    assert len(archived)==68
    verify(archive_root/'videos',archived)
    print('68/68 clipes históricos verificados no checkout de pesquisa.')
print('50/50 clipes ativos verificados em',directory)
