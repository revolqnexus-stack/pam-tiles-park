"""
Transparent cut outs of selected Jaquar fixtures for the bathroom planner.

Reads the white background product images made by build-sanitaryware.py,
flood fills the white that touches the border and turns it transparent, then
trims to the object. Output: public/sanitaryware/planner/<id>.webp (alpha).

Run after build-sanitaryware.py: python3 scripts/build-fixture-cutouts.py
"""
import glob
import json
import os

from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public/sanitaryware/planner")
DATA = os.path.join(ROOT, "src/data/sanitaryware.json")

# Fixtures offered in the planner, by product id
IDS = {
    "wc": ["p124", "p098", "p113", "p104"],
    "basin": ["p100", "p120", "p117"],
    "mixer": ["p152", "p164", "p151"],
}

KEY = (255, 0, 255)


def cutout(path, thresh, erode):
    im = Image.open(path).convert("RGB")
    w, h = im.size
    work = im.copy()
    seeds = [(x, y) for x in range(0, w, 12) for y in (0, h - 1)] + [(x, y) for y in range(0, h, 12) for x in (0, w - 1)]
    for s in seeds:
        r, g, b = work.getpixel(s)
        if min(r, g, b) > 238:
            ImageDraw.floodfill(work, s, KEY, thresh=thresh)
    # Background = exactly the key colour
    diff = ImageChops.difference(work, Image.new("RGB", (w, h), KEY)).convert("L")
    alpha = diff.point(lambda v: 255 if v > 8 else 0)
    alpha = alpha.filter(ImageFilter.MinFilter(erode)).filter(ImageFilter.GaussianBlur(1))
    out = im.convert("RGBA")
    out.putalpha(alpha)
    bbox = alpha.point(lambda v: 255 if v > 24 else 0).getbbox()
    return out.crop(bbox) if bbox else out


def main():
    os.makedirs(OUT, exist_ok=True)
    data = {p["id"]: p for p in json.load(open(DATA))["products"]}
    manifest = {}
    for kind, ids in IDS.items():
        for pid in ids:
            src = os.path.join(ROOT, "public" + data[pid]["images"][0]["src"])
            # Chrome needs a looser match to lose its fringe; white ceramic a tight one
            img = cutout(src, 24, 5) if kind == "mixer" else cutout(src, 12, 3)
            img.thumbnail((720, 720), Image.LANCZOS)
            name = f"{pid}.webp"
            img.save(os.path.join(OUT, name), "WEBP", quality=86, method=6)
            manifest.setdefault(kind, []).append({"id": pid, "src": f"/sanitaryware/planner/{name}", "w": img.size[0], "h": img.size[1]})
            print(kind, pid, img.size)
    json.dump(manifest, open(os.path.join(ROOT, "src/data/planner-fixtures.json"), "w"), indent=1)


if __name__ == "__main__":
    main()
