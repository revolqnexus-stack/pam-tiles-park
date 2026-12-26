"""
Builds the Jaquar sanitaryware catalogue for the site.

Input:  public/saniwares/jaquar_hd_images/{products.json,images/}
Output: src/data/sanitaryware.json   cleaned product data (no prices)
        public/sanitaryware/*.webp   trimmed, resized product images
        .shots/fix/sanitaryware-flags.txt  entries that need a human look

Image trimming: catalogue crops often hold a room photo, a white cut out of
the product, feature icons and price text. Rows and columns are split on
white gaps and the largest block is kept, so text strips and icon columns
fall away. A second block is kept as an extra view when it is large enough.

Data rules (from the client brief): never output mrp_inr, strip every price
from the text, never invent specs.

Run: python3 scripts/build-sanitaryware.py
"""
import json
import os
import re

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "public/saniwares/jaquar_hd_images")
OUT_IMG = os.path.join(ROOT, "public/sanitaryware")
OUT_JSON = os.path.join(ROOT, "src/data/sanitaryware.json")
FLAGS = os.path.join(ROOT, ".shots/fix/sanitaryware-flags.txt")

CATEGORIES = [
    ("basins", "Basins"),
    ("wcs-bidets", "WCs & Bidets"),
    ("faucets", "Faucets"),
    ("showers", "Showers"),
    ("shower-enclosures", "Shower Enclosures"),
    ("bathtubs", "Bathtubs"),
    ("whirlpools", "Whirlpools"),
    ("spas", "Spas"),
    ("sauna-steam", "Sauna & Steam"),
]
CAT_ID = {name: cid for cid, name in CATEGORIES}

PRICE = re.compile(r"(?:Set \(MRP\)\s*)?Rs\.?\s?[\d,]+(?:\.\d+)?", re.I)
NOISE = [
    re.compile(r"jaquar\.com\s*\d*", re.I),
    re.compile(r"\b\d{2,3}\s+jaquar\.com", re.I),
    re.compile(r"Disclaimer:[^|]*?only", re.I),
    re.compile(r"\b[A-Z]{3,}(?: [A-Z]{3,})*(?: \| [A-Z ]{3,})+\s*$"),  # running page headers
]


def slugify(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def tidy(s):
    s = PRICE.sub("", s)
    for n in NOISE:
        s = n.sub("", s)
    s = s.replace("•", ",").replace("▪", "")
    s = re.sub(r"\s+,", ",", s)
    s = re.sub(r",\s*,+", ",", s)
    s = re.sub(r"\s{2,}", " ", s)
    return s.strip(" ,|")


# ---------- image trimming ----------

def bands(profile, min_gap, thresh):
    """Split a 1D non white profile into [start, end) runs separated by gaps."""
    out, start, gap = [], None, 0
    for i, v in enumerate(profile):
        if v > thresh:
            if start is None:
                start = i
            gap = 0
        elif start is not None:
            gap += 1
            if gap >= min_gap:
                out.append((start, i - gap + 1))
                start, gap = None, 0
    if start is not None:
        out.append((start, len(profile) - gap))
    return out


def blocks(im):
    gray = np.asarray(im.convert("L"))
    ink = gray < 236
    soft = gray < 250  # catches pale skies and white tubs inside photos
    h, w = ink.shape
    rows = ink.mean(axis=1)
    found = []
    for (y0, y1) in bands(rows, max(4, h // 60), 0.004):
        cols = ink[y0:y1].mean(axis=0)
        for (x0, x1) in bands(cols, max(4, w // 40), 0.004):
            # Tighten vertically inside this column run
            sub = ink[y0:y1, x0:x1].mean(axis=1)
            ys = np.nonzero(sub > 0.004)[0]
            if len(ys) == 0:
                continue
            ty0, ty1 = y0 + ys[0], y0 + ys[-1] + 1
            area = (x1 - x0) * (ty1 - ty0)
            fill = ink[ty0:ty1, x0:x1].mean()
            # A photo framed by a white margin or caption: snap to the dense core
            blk = soft[ty0:ty1, x0:x1]
            ry = np.nonzero(blk.mean(axis=1) > 0.85)[0]
            rx = np.nonzero(blk.mean(axis=0) > 0.85)[0]
            if fill <= 0.9 and len(ry) and len(rx):
                cy0, cy1, cx0, cx1 = ry[0], ry[-1] + 1, rx[0], rx[-1] + 1
                core = blk[cy0:cy1, cx0:cx1]
                if (cy1 - cy0) * (cx1 - cx0) > 0.6 * blk.size and core.mean() > 0.85:
                    x0, x1, ty0, ty1 = x0 + cx0, x0 + cx1, ty0 + cy0, ty0 + cy1
                    fill = float(core.mean())
            found.append({"box": (int(x0), int(ty0), int(x1), int(ty1)), "area": int(area), "fill": float(fill)})
    found.sort(key=lambda b: b["area"], reverse=True)
    return found, (w, h)


# Catalogue badges that sit inside the product block: (id, x0, y0, x1, y1)
# as fractions of the kept block, painted white.
PAINT_OUT = {
    "p163": (0.0, 0.0, 0.2, 0.24),  # "Explore the video" button
    "p113": (0.85, 0.7, 1.0, 1.0),  # feature icon
}


def save(im, box, name, photo, pid=None):
    crop = im.crop(box).copy()
    if pid in PAINT_OUT and not name.endswith("-2.webp"):
        fx0, fy0, fx1, fy1 = PAINT_OUT[pid]
        cw, ch = crop.size
        crop.paste((255, 255, 255), (int(fx0 * cw), int(fy0 * ch), int(fx1 * cw), int(fy1 * ch)))
    if not photo:
        # Cut outs get an even white margin so they sit centred in the card
        cw, ch = crop.size
        pad = int(max(cw, ch) * 0.08)
        canvas = Image.new("RGB", (cw + pad * 2, ch + pad * 2), "white")
        canvas.paste(crop, (pad, pad))
        crop = canvas
    crop.thumbnail((960, 960), Image.LANCZOS)
    crop.save(os.path.join(OUT_IMG, name), "WEBP", quality=80, method=6)
    return crop.size


# ---------- structured fields ----------

SIZE_RE = re.compile(r"(\d{2,4}\s?[xX×]\s?\d{2,4}(?:\s?[xX×]\s?\d{2,4}(?:/\d{2,4})?)?)\s?mm")


def parse_simple(p):
    desc = tidy(p["details"])
    specs = []
    if p.get("size"):
        specs.append({"label": "Size", "value": re.sub(r"\s?[xX]\s?", " × ", p["size"].replace("mm", " mm").replace("  ", " ")).strip()})
    trap = re.search(r"([PS]) Trap\s?-\s?(\d+)\s?mm", p["details"])
    if trap:
        specs.append({"label": "Trap", "value": f"{trap.group(1)} trap, {trap.group(2)} mm"})
    dims = re.search(r"(\d{3})\s?[xX]\s?(\d{3})\s?mm", p["name"] + " " + p["details"])
    if not p.get("size") and p["category"] == "Showers" and dims:
        specs.append({"label": "Size", "value": f"{dims.group(1)} × {dims.group(2)} mm"})
    elif not p.get("size") and p["category"] == "Showers":
        d = re.search(r"(\d{2,3})\s?mm", p["name"])
        if d:
            specs.append({"label": "Diameter", "value": f"{d.group(1)} mm"})
    # Remove the repeated "Size: ..." tail from the description, it is a spec now
    desc = re.sub(r",?\s*Size:\s*[\d xX×/]+\s?mm", "", desc)
    desc = re.sub(r",?\s*[PS] Trap\s?-\s?\d+\s?mm", "", desc)
    desc = re.sub(r",?\s*Shape:\s*(\w+)", r", \1 shape", desc)
    desc = desc.strip(" ,")
    name = re.sub(r",?\s*Shape:\s*(\w+),?", r" ()", p["name"]).strip(" ,")
    name = re.sub(r"\s+,", ",", name)
    return name, desc, specs


def parse_variant(p):
    """Spas, saunas, tubs, whirlpools and enclosures: multi column PDF text.
    Only fields that can be read reliably are kept; everything else is left
    for the showroom to answer."""
    raw = p["details"]
    name = p["name"].strip()
    cat = p["category"]
    specs, desc, flags = [], "", []
    if cat in ("Spas", "Sauna & Steam"):
        m = re.match(rf"{re.escape(name.split()[0])}[\w\- ]*?\s(\d{{3,4}} x \d{{3,4}}(?: x \d{{3,4}})?)(?: mm)?(?: \(([^)]+)\))?", raw)
        if m:
            specs.append({"label": "Size", "value": m.group(1).replace(" x ", " × ") + " mm"})
            if m.group(2):
                specs.append({"label": "Seats", "value": m.group(2).replace(" Seater", " seater")})
        jets = re.search(r"Total(?: Jets)? (\d+)", raw)
        if jets:
            specs.append({"label": "Jets", "value": jets.group(1)})
        m = re.search(re.escape(p["code"]) + r"\s(.+?)(?:\sJETS|$)", raw)
        if cat == "Spas" and m:
            desc = tidy(m.group(1))
        if cat == "Sauna & Steam":
            flags.append("feature list is jumbled in the PDF text, specs limited to size")
    elif cat == "Whirlpools":
        systems = re.findall(r"(JWP-[A-Z0-9-]+) \(((?:Combi|Water) System)\)", raw)
        for code, kind in systems:
            specs.append({"label": kind, "value": code})
        desc = "Whirlpool bath. Front and side panels are sold separately."
        if "panel" not in raw.lower():
            desc = "Whirlpool bath."
    elif cat == "Bathtubs":
        if "freestanding" in name.lower():
            m = re.search(r"(Free Standing Bathtub with [A-Za-z ,&\-]+?)(?=\s(?:[A-Z][a-z]+ \d|\*|jaquar|\d)|$)", raw)
            desc = tidy(m.group(1)) if m else "Free standing bathtub."
        else:
            desc = "Built in bathtub. A drain pipe or Europa kit is needed to install it."
        flags.append("sizes in the PDF text belong to neighbouring tubs, none shown")
    elif cat == "Shower Enclosures":
        glass = re.search(r"Glass: (\d+mm)", raw)
        finish = re.search(r"Finish: ([A-Za-z ]+?)(?= JSE| H:| Size|$)", raw)
        if glass:
            specs.append({"label": "Glass", "value": glass.group(1).replace("mm", " mm")})
        if finish:
            specs.append({"label": "Finish", "value": finish.group(1).strip()})
        sizes = re.findall(r"(JSE-[A-Z0-9-]+)[^J]*?H: (\d+) W: (\d+ x \d+)", raw)
        # Codes and sizes sit in different PDF columns, so the pairing is not
        # reliable. Show the set of sizes; the codes live in alsoAvailable.
        found_sizes = []
        for hgt, wd in re.findall(r"H: (\d+) W: (\d+ x \d+)", raw):
            v = f"{wd.replace(' x ', ' × ')} mm, {hgt} mm high"
            if v not in found_sizes:
                found_sizes.append(v)
        for v in found_sizes:
            specs.append({"label": "Size", "value": v})
        if "half round" in raw:
            desc = "Corner entry, half round shower enclosure with a curved sliding door."
        elif "“L” shaped" in raw or "L” shaped" in raw:
            desc = "L shaped shower enclosure with a sliding door and entry from the front."
        elif "sliding to both" in raw:
            desc = "Corner entry shower enclosure with doors sliding to both sides."
        elif "entry from the" in raw:
            desc = "Corner shower enclosure with a sliding door and entry from the front."
    elif cat == "Showers":
        m = re.search(r"\|\s*(.+)$", raw)
        body = tidy(m.group(1)) if m else tidy(raw)
        size = SIZE_RE.search(body)
        if size:
            specs.append({"label": "Size", "value": size.group(1).replace("X", "×").replace("x", " × ") + " mm"})
        desc = body
    if not specs:
        flags.append("no reliable specs could be read")
    return name, desc, specs, flags


def main():
    os.makedirs(OUT_IMG, exist_ok=True)
    data = json.load(open(os.path.join(SRC, "products.json")))
    out, flag_lines = [], []
    for p in data:
        flags = []
        if not p.get("code"):
            flags.append("empty code")
        if "variants" in p:
            name, desc, specs, f = parse_variant(p)
            flags += f
        else:
            name, desc, specs = parse_simple(p)
        if PRICE.search(desc):
            flags.append("price left in description")
        # Images
        im = Image.open(os.path.join(SRC, p["image"])).convert("RGB")
        found, (w, h) = blocks(im)
        base = f"{p['id']}-{slugify(name)[:48]}"
        usable = [b for b in found if b["area"] > 0.03 * w * h and b["box"][2] - b["box"][0] > 120 and b["box"][3] - b["box"][1] > 120]
        usable = usable or found[:1]
        # Small fittings read best as a clean cut out on white, the room
        # photo becomes the second view. Big pieces lead with the room photo.
        prefer_cutout = p["category"] in ("Basins", "WCs & Bidets", "Faucets", "Showers")
        cutouts = [b for b in usable if b["fill"] <= 0.9]
        main_b = cutouts[0] if prefer_cutout and cutouts else usable[0]
        files = []
        for n, b in enumerate([main_b] + [b for b in usable if b is not main_b][:1]):
            ph = b["fill"] > 0.9
            name_ = base + ("" if n == 0 else "-2") + ".webp"
            sz = save(im, b["box"], name_, ph, p["id"])
            files.append({"src": f"/sanitaryware/{name_}", "w": sz[0], "h": sz[1], "kind": "photo" if ph else "cutout"})
        if main_b["area"] < 0.1 * w * h:
            flags.append("main image block is small, check the crop")
        series = (p.get("series") or "").replace("’S", "’s").strip()
        if series in ("Showers",):
            series = ""
        out.append({
            "id": p["id"],
            "slug": base,
            "category": CAT_ID[p["category"]],
            "series": series or None,
            "name": name,
            "code": p["code"],
            "alsoAvailable": p.get("variants") or [],
            "description": desc,
            "specs": specs,
            "images": files,
        })
        if flags:
            flag_lines.append(f"{p['id']} {p['code']} {name}: {'; '.join(flags)}")
    json.dump({"brand": "Jaquar", "source": "Jaquar Customer Guide Vol. 22, 05-2026", "categories": [{"id": c, "name": n} for c, n in CATEGORIES], "products": out}, open(OUT_JSON, "w"), indent=1, ensure_ascii=False)
    os.makedirs(os.path.dirname(FLAGS), exist_ok=True)
    open(FLAGS, "w").write("\n".join(flag_lines) + "\n")
    print(len(out), "products,", len(flag_lines), "flagged")


if __name__ == "__main__":
    main()
