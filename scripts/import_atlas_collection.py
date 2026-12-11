"""Copy the 118 exact Cordel engravings and editorial records from a pinned checkout."""
import argparse
import hashlib
import json
import re
import shutil
import subprocess
from html.parser import HTMLParser
from pathlib import Path

REVISION = "c20d5690fd095c461a7d4787687d6989feeeab2f"

class ArtParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.arts = []
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "img" and "ep-art" in (attrs.get("class") or "").split():
            self.arts.append(attrs)
    handle_startendtag = handle_starttag

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", type=Path, required=True)
    parser.add_argument("--root", type=Path, default=Path("."))
    args = parser.parse_args()
    source, root = args.source.resolve(), args.root.resolve()
    commit = subprocess.check_output(["git", "-C", str(source), "rev-parse", "HEAD"], text=True).strip()
    if commit != REVISION:
        raise ValueError("Revisão de origem inesperada")
    audit = root / "atlas-editorial-import"
    subprocess.run(["python3", str(root / "scripts/import_atlas_context.py"), "--source", str(source),
        "--science", str(root / "src/game/atlasScience.json"), "--output", str(audit)], check=True)
    entries = json.loads((audit / "atlasContext.candidate.json").read_text(encoding="utf-8"))
    if [e["z"] for e in entries] != list(range(1,119)):
        raise ValueError("Coleção incompleta")
    originals = source / "assets/colecao"
    expected = {f"arte-{z:03}.webp" for z in range(1,119)}
    if {p.name for p in originals.glob("arte-*.webp")} != expected:
        raise ValueError("Conjunto de gravuras inesperado")
    destination = root / "public/atlas-cordel"
    destination.mkdir(parents=True, exist_ok=True)
    for entry in entries:
        z = entry["z"]
        name = f"arte-{z:03}.webp"
        html = (source / entry["source_path"]).read_text(encoding="utf-8")
        p = ArtParser()
        p.feed(html)
        if len(p.arts) != 1:
            raise ValueError(f"Arte principal não unívoca: {z}")
        art = p.arts[0]
        if art.get("src") != f"../../assets/colecao/{name}" or not (art.get("alt") or "").strip():
            raise ValueError(f"Associação da gravura não confere: {z}")
        raw = (originals / name).read_bytes()
        if len(raw) < 16 or raw[:4] != b"RIFF" or raw[8:12] != b"WEBP":
            raise ValueError(f"WebP inválido: {z}")
        shutil.copyfile(originals / name, destination / name)
        digest = hashlib.sha256(raw).hexdigest()
        if hashlib.sha256((destination / name).read_bytes()).hexdigest() != digest:
            raise ValueError(f"Cópia divergente: {z}")
        entry["art"] = {"path": f"atlas-cordel/{name}", "alt": art["alt"], "sha256": digest,
            "source_path": f"assets/colecao/{name}"}
    target = root / "src/game/atlasContext.json"
    target.write_text(json.dumps(entries, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")
    (audit / "atlasCollection.audit.json").write_text(json.dumps({"revision": REVISION,
        "count": len(entries), "bytes": sum((destination / name).stat().st_size for name in expected),
        "verified_original_sha256": True, "scientific_review": "pending"}, indent=2)+"\n")
    print("Importados e verificados 118 WebP originais e 118 registros editoriais.")

if __name__ == "__main__":
    main()
