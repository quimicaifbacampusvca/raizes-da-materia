"""Extract editorial candidates from an immutable, local Cordel checkout. No network, no publishing."""
import argparse
import hashlib
import json
import re
from html import unescape
from pathlib import Path

def clean(value):
    return unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]*>", "", value))).strip()

def section(html, ident):
    match = re.search(r'<section\b[^>]*\bid="' + re.escape(ident) + r'"[^>]*>(.*?)</section\s*>', html, re.S)
    if not match:
        raise ValueError(f"Seção ausente: {ident}")
    return match.group(1)

def paragraph(html, ident):
    match = re.search(r'<p\b[^>]*class="ep-context"[^>]*>(.*?)</p\s*>', section(html, ident), re.S)
    if not match or not clean(match.group(1)):
        raise ValueError(f"Texto ausente: {ident}")
    return clean(match.group(1))

def refs(html):
    match = re.search(r"<ol\b[^>]*>(.*?)</ol\s*>", section(html, "referencias"), re.S)
    if not match:
        raise ValueError("Lista de referências ausente")
    result = []
    for item in re.findall(r"<li\b[^>]*>(.*?)</li\s*>", match.group(1), re.S):
        link = re.search(r'<a\b[^>]*href="(https://[^"]+)"', item)
        result.append({"text": clean(item), "url": unescape(link.group(1)) if link else None})
    if len(result) < 2 or any(not item["text"] for item in result):
        raise ValueError("Referências insuficientes")
    return result

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", type=Path, required=True)
    parser.add_argument("--science", type=Path, default=Path("src/game/atlasScience.json"))
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    source_file = args.source / "assets/elementos-fichas.json"
    source = json.loads(source_file.read_text(encoding="utf-8"))
    local = json.loads(args.science.read_text(encoding="utf-8"))
    if [e["z"] for e in source] != list(range(1,119)) or [e["z"] for e in local] != list(range(1,119)):
        raise ValueError("As bases precisam ter exatamente 118 elementos em ordem")
    entries, differences, errors = [], [], []
    for item, current in zip(source, local):
        z, slug = item["z"], item["slug"]
        if not re.fullmatch(r"[a-z0-9-]+", slug):
            raise ValueError(f"Slug inválido: {slug}")
        for key, value in current.items():
            if key not in item or item[key] != value:
                differences.append({"z": z, "field": key, "atlas": value, "source": item.get(key)})
        try:
            html_path = args.source / "elementos" / slug / "index.html"
            html_bytes = html_path.read_bytes()
            html = html_bytes.decode("utf-8")
            entries.append({"z": z, "slug": slug,
                "context": paragraph(html, "cotidiano"), "origin": paragraph(html, "obtencao"),
                "references": refs(html),
                "source_path": f"elementos/{slug}/index.html",
                "source_sha256": hashlib.sha256(html_bytes).hexdigest()})
        except (OSError, ValueError) as exc:
            errors.append({"z": z, "slug": slug, "error": str(exc)})
    args.output.mkdir(parents=True, exist_ok=True)
    def write(name, data):
        (args.output / name).write_text(json.dumps(data, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")
    write("atlasContext.candidate.json", entries)
    write("atlasEditorial.audit.json", {"source": "quimicaifbacampusvca/tabela-periodica",
        "source_revision": "c20d5690fd095c461a7d4787687d6989feeeab2f",
        "source_json_sha256": hashlib.sha256(source_file.read_bytes()).hexdigest(),
        "coverage": len(entries), "differences": differences, "errors": errors,
        "scientific_review": "pending", "history_review": "pending"})
    print(f"Contextos: {len(entries)}/118; divergências: {len(differences)}; erros: {len(errors)}")
    if errors or len(entries)!=118 or differences:
        raise SystemExit(1)

if __name__ == "__main__":
    main()
