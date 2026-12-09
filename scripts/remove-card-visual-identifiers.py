"""Remove printed technical IDs only; preserve all decoded pixels outside the mask."""
import argparse
import io
import json
import re
import subprocess
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
CAT = Path("src/game/elementCatalog.json")
OUT = ROOT / "card-id-review"
OUT.mkdir(exist_ok=True)

def require(condition, message):
    if not condition:
        raise RuntimeError(message)

def bounds(w, h):
    # Ratios measured on the original B01/B08/B33 artwork (560 x 960).
    # Restrict to the flat navy panel, never its gold border.
    return (round(w * .808), round(h * .902), round(w * .914), round(h * .941))

def bright(img):
    return sum(max(p[:3]) > 110 for p in img.getdata())

def verify(before, after, rect, path):
    require(before.size == after.size and before.mode == after.mode, f"{path}: dimensions/mode")
    diff = ImageChops.difference(before.convert("RGB"), after.convert("RGB"))
    if before.mode == "RGBA":
        require(before.getchannel("A").tobytes() == after.getchannel("A").tobytes(), f"{path}: alpha")
    diff.paste((0, 0, 0), rect)
    require(diff.getbbox() is None, f"{path}: pixel changed outside allowed region")
    require(bright(after.crop(rect)) == 0, f"{path}: bright residue in footer")

def original(path, base):
    if base:
        data = subprocess.check_output(["git", "show", f"{base}:{path.as_posix()}"], cwd=ROOT)
        return Image.open(io.BytesIO(data)).copy()
    return Image.open(ROOT / path).copy()

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--base", help="Compare with PR base and leave a reproducible audit")
    args = parser.parse_args()
    catalog_path = ROOT / CAT
    raw = catalog_path.read_text(encoding="utf-8")
    cards = json.loads(raw)
    report, crops, pending = [], [], []
    for deck in ("elementosA", "elementosB"):
        require(sum(c["deck"] == deck for c in cards) == 50, f"Unexpected count for {deck}")
    require(len({c["art"] for c in cards}) == len(cards) == 100, "Unexpected catalog duplicates")
    for c in cards:
        deck = c["deck"]
        path = Path("public") / c["art"]
        require(path.parent == Path("public/cartas/elementos"), str(path))
        before = original(path, args.base)
        current = Image.open(ROOT / path).copy()
        w, h = before.size
        require(before.mode in ("RGB", "RGBA") and .55 < w/h < .62, f"{path}: unexpected art")
        rect = bounds(w, h)
        n = bright(before.crop(rect))
        if deck == "elementosA":
            require(n == 0, f"{path}: unexpected A footer; review manually")
            require(current.mode == before.mode and current.size == before.size and current.tobytes() == before.tobytes(), f"{path}: A changed")
            report.append({"file":str(path),"status":"unchanged A","size":[w,h]})
            continue
        require(re.fullmatch(r"B\d{2}\.webp", path.name) is not None, str(path))
        x0,y0,x1,y1 = rect
        # Copy equal-size sample from empty portion of the very same footer.
        sx = round(w * .69)
        sample = before.crop((sx,y0,sx+x1-x0,y1))
        require(bright(sample) == 0, f"{path}: nonempty background sample")
        extrema = sample.convert("RGB").getextrema()
        require(all(hi-lo <= 18 for lo,hi in extrema), f"{path}: nonuniform background sample")
        if n:
            require(15 <= n <= (x1-x0)*(y1-y0)*.45, f"{path}: unexpected ID geometry")
            after = before.copy()
            after.paste(sample, rect)
            # Verify against a full round trip through lossless WebP.
            buffer = io.BytesIO()
            after.save(buffer, format="WEBP", lossless=True, exact=True, method=6)
            encoded = buffer.getvalue()
            decoded = Image.open(io.BytesIO(encoded)).copy()
            require(decoded.tobytes() == after.tobytes(), f"{path}: lossless encoding failed")
            verify(before, decoded, rect, path)
            pending.append((path,encoded))
        else:
            decoded = current
            verify(before, decoded, rect, path)
        report.append({"file":str(path),"status":"removed" if n else "already clean","size":[w,h],"mask":rect,"bright_before":n,"outside_pixels_changed":0})
        # Capture actual before/after footers at a common display size.
        foot = (round(w*.07), round(h*.87), round(w*.93), round(h*.965))
        crops.append((path.stem,before.crop(foot),decoded.crop(foot)))
    # Do not write any images before the entire catalog has passed checks.
    for path,data in pending:
        (ROOT/path).write_bytes(data)
    for c in cards:
        if c["deck"] == "elementosB":
            require(c["name"] in ("Investigação em Libras", "Investigação em Libras "+Path(c["art"]).stem), f"Unexpected name {c['id']}")
    # Preserve formatting and every internal field of the existing JSON.
    cleaned = re.sub(r'("name"\s*:\s*"Investigação em Libras) B\d{2}(")', r'\1\2', raw)
    expected = [dict(c, name="Investigação em Libras") if c["deck"]=="elementosB" else c for c in cards]
    require(json.loads(cleaned)==expected, "Catalog change outside public B names")
    if cleaned != raw:
        catalog_path.write_text(cleaned, encoding="utf-8")
    if args.base:
        base_cards = json.loads(subprocess.check_output(["git","show",f"{args.base}:{CAT.as_posix()}"],cwd=ROOT))
        require(expected == [dict(c,name="Investigação em Libras") if c["deck"]=="elementosB" else c for c in base_cards], "Internal catalog association changed")
    (OUT/"report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")
    for start in range(0,len(crops),10):
        sheet = Image.new("RGB",(1000, 120*min(10,len(crops)-start)+32),"#f4f4f4")
        d=ImageDraw.Draw(sheet)
        d.text((10,8),"ANTES",fill="black")
        d.text((510,8),"DEPOIS",fill="black")
        for i,(name,before,after) in enumerate(crops[start:start+10]):
            y=32+i*120
            d.text((10,y),name,fill="black")
            sheet.paste(before.resize((480,90),Image.Resampling.LANCZOS),(10,y+18))
            sheet.paste(after.resize((480,90),Image.Resampling.LANCZOS),(510,y+18))
        sheet.save(OUT/f"rodapes-{start+1:02}-{start+10:02}.png")
    print(f"100 cards checked; {len(pending)} B images regenerated; 0 pixels changed outside each mask.")

if __name__ == "__main__":
    main()
