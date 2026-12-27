#!/usr/bin/env python3
"""
Pre-renders tile visualisations for the website.

  * Hero floor switcher: the homepage hero room with its oak floor retiled in
    a few catalogue surfaces  ->  public/renders/hero/<slug>-1600.webp (plus -960 and -480)
  * Product cards: every catalogue surface laid at its real size in one
    reference room (floor or wall, depending on its use)
                                ->  public/renders/rooms/<slug>.webp
  * src/data/renders.ts, the manifest the site reads.

How it works: each room has a hand traced mask and a simple camera model
(level camera: horizon line, vanishing point, focal length, camera height).
Every floor pixel is projected to metres on the ground plane, split into tiles
of the product's real size with grout joints, and textured from the product
photo. The original photo's light and shadows are kept by multiplying with its
blurred luminance. Rendering is supersampled 2x, then reduced.

Run after changing products or textures:
    python3 scripts/render-tiles.py
Requires Python 3 with numpy and Pillow, and network access to Unsplash the
first time (downloads are cached in .cache/renders).
"""
import math
import os
import re
import urllib.request

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(ROOT, ".cache", "renders")
OUT = os.path.join(ROOT, "public", "renders")
SS = 2  # supersampling factor

# ───────────────────────── Sources ─────────────────────────


def read(path):
    with open(os.path.join(ROOT, path), encoding="utf8") as f:
        return f.read()


def image_registry():
    src = read("src/data/images.ts")
    reg = {}
    for m in re.finditer(r"^  (\w+): \{\s*id: \"([^\"]+)\",\s*width: (\d+),\s*height: (\d+),(.*?)\n  \}", src, re.S | re.M):
        crop = re.search(r"crop: \[([^\]]+)\]", m.group(5))
        reg[m.group(1)] = {
            "id": m.group(2),
            "w": int(m.group(3)),
            "h": int(m.group(4)),
            "crop": [float(v) for v in crop.group(1).split(",")] if crop else None,
        }
    return reg


def products():
    src = read("src/data/demo-products.ts")
    out = []
    for block in re.findall(r"demo\(\{(.*?)\n  \}\)", src, re.S):
        get = lambda k: re.search(rf"\b{k}: \"([^\"]+)\"", block).group(1)
        size = re.search(r"size: \{ lengthMm: (\d+), widthMm: (\d+) \}", block)
        out.append(
            {
                "slug": get("slug"),
                "name": get("name"),
                "category": get("category"),
                "finish": get("finish"),
                "usage": get("usage"),
                "image": get("image"),
                "size": (int(size.group(1)) / 1000, int(size.group(2)) / 1000) if size else (0.6, 0.6),
            }
        )
    return out


def fetch(key, reg, width):
    os.makedirs(CACHE, exist_ok=True)
    path = os.path.join(CACHE, f"{key}-{width}.jpg")
    if not os.path.exists(path):
        e = reg[key]
        url = f"https://images.unsplash.com/photo-{e['id']}?w={width}&q=90&fm=jpg"
        if e["crop"]:
            x, y, w, h = e["crop"]
            rect = ",".join(str(round(v)) for v in (x * e["w"], y * e["h"], w * e["w"], h * e["h"]))
            url = f"https://images.unsplash.com/photo-{e['id']}?rect={rect}&w={width}&q=90&fm=jpg"
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 render-tiles"})
        with urllib.request.urlopen(req, timeout=90) as r, open(path, "wb") as f:
            f.write(r.read())
    return Image.open(path).convert("RGB")


# ───────────────────────── Rooms ─────────────────────────
# Coordinates are traced on a reference width (`ref`) and scaled to the render.

HERO = {
    "key": "heroLiving",
    "width": 2400,
    "ref": 1600,
    "kind": "floor",
    # cx: vanishing point x, yh: horizon y, f: focal length (px), h: camera height (m)
    "camera": {"cx": 770, "yh": 450, "f": 850, "h": 1.1},
    # A generous outline; the oak itself is found by colour inside it. The
    # right edge follows the door track so the timber deck is never retiled.
    "mask": [
        (15, 1067), (15, 990), (300, 752), (560, 605), (640, 640), (820, 640), (820, 700), (1153, 700),
        (1153, 735), (1158, 745), (1585, 1040), (1585, 1067),
    ],
    # Wooden stool (same colour as the oak) and the sofa, cut out explicitly
    "holes": [(926, 712, 1024, 898), (625, 640, 1153, 836)],
    # Oak is warm and saturated; rug, stone, sofa and black joinery are not
    "auto": {"warm": 16, "sat": 0.07},
    # In front of the rug there is nothing but floor: always retile it
    "solid": [(15, 1000), (225, 918), (1232, 918), (1585, 1045), (1585, 1067), (15, 1067)],
}

CORRIDOR_FLOOR = {
    "key": "commercialCorridor",
    "width": 2400,
    "ref": 2000,
    "kind": "floor",
    "camera": {"cx": 1041, "yh": 615, "f": 1400, "h": 1.1},
    "mask": [
        (0, 897), (780, 897), (820, 882), (850, 852), (1000, 665), (1100, 665),
        (1262, 850), (1298, 852), (1300, 890), (1590, 890), (1592, 877),
        (2000, 877), (2000, 1335), (0, 1335),
    ],
    "holes": [],
    # 4:5 card crop (x, y, w, h) on the reference width
    "crop": (700, 335, 800, 1000),
}

CORRIDOR_WALL = {
    "key": "commercialCorridor",
    "width": 2400,
    "ref": 2000,
    "kind": "wall",
    # Fronto parallel wall: pixels per metre on the reference width
    "ppm": 260,
    "mask": [(0, 228), (850, 242), (850, 668), (195, 668), (195, 662), (0, 662)],
    "holes": [(296, 632, 350, 668), (490, 636, 576, 668)],
    "crop": (0, 120, 800, 1000),
}

HERO_SURFACES = ["statuario-bianco", "pietra-grafite", "cemento-taupe"]
WALL_USES = ("Walls", "Feature walls")

# ───────────────────────── Rendering ─────────────────────────


def hash01(*ints):
    """Deterministic pseudo random value in [0, 1) per integer cell."""
    h = np.zeros_like(ints[0], dtype=np.uint32)
    for k, v in enumerate(ints):
        h ^= (v.astype(np.int64) * (73856093, 19349663, 83492791)[k % 3] & 0xFFFFFFFF).astype(np.uint32)
        h = (h ^ (h >> np.uint32(13))) * np.uint32(1274126177)
    return (h & np.uint32(0xFFFFFF)).astype(np.float32) / float(0x1000000)


def colour_mask(base, auto):
    """Pixels that look like the original warm timber floor, cleaned up."""
    a = np.asarray(base, dtype=np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx, mn = a.max(-1), a.min(-1)
    sat = (mx - mn) / np.maximum(mx, 1)
    lum = 0.299 * r + 0.587 * g + 0.114 * b
    m = ((r - b) > auto["warm"]) & (sat > auto["sat"]) & (r >= g)
    # Sunlit timber washes out towards white but stays slightly warm
    m |= (lum > 185) & ((r - b) > 5) & (r >= g)
    # Timber in deep shade loses saturation but stays warmer than the grey rug
    m |= (lum < 160) & ((r - b) > 9) & ((r - g) > 7)
    img = Image.fromarray((m * 255).astype(np.uint8))
    # Close small gaps (knots, grain), then drop specks
    img = img.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5))
    img = img.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))
    return img


def build_mask(room, scale, size, base=None):
    """Antialiased mask at render resolution, plus the supersampled binary version."""
    w, h = size
    big = Image.new("L", (w * SS, h * SS), 0)
    d = ImageDraw.Draw(big)
    d.polygon([(x * scale * SS, y * scale * SS) for x, y in room["mask"]], fill=255)
    for x0, y0, x1, y1 in room["holes"]:
        d.rectangle([x0 * scale * SS, y0 * scale * SS, x1 * scale * SS, y1 * scale * SS], fill=0)
    if room.get("auto") and base is not None:
        col = colour_mask(base, room["auto"]).resize((w * SS, h * SS), Image.BILINEAR)
        col = col.point(lambda v: 255 if v >= 128 else 0)
        if room.get("solid"):
            ImageDraw.Draw(col).polygon([(x * scale * SS, y * scale * SS) for x, y in room["solid"]], fill=255)
        big = Image.fromarray(np.minimum(np.asarray(big), np.asarray(col)))
    alpha = big.resize((w, h), Image.BOX).filter(ImageFilter.GaussianBlur(0.6))
    return np.asarray(alpha, dtype=np.float32) / 255.0, np.asarray(big) > 0


def layout_for(product, kind):
    """Tile dimensions (across, along) in metres, stagger and joint width."""
    L, W = product["size"]
    wood = product["category"] == "wood-look" or product["slug"] == "teak-deck"
    if kind == "wall":
        if wood:
            return {"a": L, "b": W, "stagger": "random", "joint": 0.0015}
        if product["slug"] == "mosaico-spina":
            return {"a": L, "b": W, "stagger": None, "joint": 0.0008}
        return {"a": L, "b": W, "stagger": "half" if L != W else None, "joint": 0.0015}
    if wood:
        # Planks run away from the camera, ends staggered at random
        return {"a": W, "b": L, "stagger": "random-col", "joint": 0.0015}
    return {"a": L, "b": W, "stagger": None, "joint": 0.002 if max(L, W) < 1.5 else 0.0015}


def prepare_texture(img, layout):
    """Rotate the texture to match the tile's orientation; build mip levels."""
    arr = img
    tex_wide = arr.width >= arr.height
    tile_wide = layout["a"] >= layout["b"]
    ratio = max(arr.width, arr.height) / min(arr.width, arr.height)
    if tex_wide != tile_wide and ratio > 1.15:
        arr = arr.rotate(90, expand=True)
    arr = arr.filter(ImageFilter.GaussianBlur(0.6))
    mips = [np.asarray(arr, dtype=np.float32)]
    while min(mips[-1].shape[:2]) > 32 and len(mips) < 7:
        im = Image.fromarray(mips[-1].astype(np.uint8))
        mips.append(np.asarray(im.reduce(2), dtype=np.float32))
    return mips


def plane_coords(room, scale, xs, ys):
    """Pixel centres (render units) to plane metres (u across, v along) and metres per pixel."""
    if room["kind"] == "wall":
        ppm = room["ppm"] * scale
        return xs / ppm, ys / ppm, np.full_like(xs, 1.0 / ppm)
    c = room["camera"]
    cx, yh, f, h = c["cx"] * scale, c["yh"] * scale, c["f"] * scale, c["h"]
    d = np.maximum(ys - yh, 0.5)
    u = (xs - cx) * h / d
    v = f * h / d
    mpp = np.maximum(h / d, f * h / d**2)
    return u, v, mpp


def render_surface(room, base, product, tex_img):
    w, h = base.size
    scale = w / room["ref"]
    alpha, big = build_mask(room, scale, (w, h), base)
    ys_idx, xs_idx = np.nonzero(big)
    y0, y1 = ys_idx.min(), ys_idx.max() + 1
    x0, x1 = xs_idx.min(), xs_idx.max() + 1
    gy, gx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
    xs = (gx + 0.5) / SS
    ys = (gy + 0.5) / SS
    u, v, mpp = plane_coords(room, scale, xs, ys)
    mpp = mpp / SS

    lay = layout_for(product, room["kind"])
    a, b = lay["a"], lay["b"]
    u = u + a / 2  # a joint line runs through the vanishing point, not a tile centre

    # Stagger
    if lay["stagger"] == "random-col":
        col = np.floor(u / a).astype(np.int64)
        v = v + hash01(col, col * 7 + 3) * b
    elif lay["stagger"] in ("random", "half"):
        row = np.floor(v / b).astype(np.int64)
        u = u + (hash01(row, row + 11) * a if lay["stagger"] == "random" else (row % 2) * a / 2)

    i = np.floor(u / a).astype(np.int64)
    j = np.floor(v / b).astype(np.int64)
    fx = u / a - i
    fy = v / b - j

    mips = prepare_texture(tex_img, lay)
    th, tw = mips[0].shape[:2]
    ra = a / b
    ww = min(tw, th * ra) * 0.82
    wh = ww / ra
    rx = hash01(i, j)
    ry = hash01(j + 5, i + 9)
    flip = hash01(i + 3, j + 17) > 0.5
    ox = rx * (tw - ww)
    oy = ry * (th - wh)
    fxx = np.where(flip, 1 - fx, fx)
    tx = ox + fxx * ww
    ty = oy + fy * wh

    # Mip level from texels per output sample
    texels_per_m = ww / a
    level = np.clip(np.floor(np.log2(np.maximum(texels_per_m * mpp, 1e-6))), 0, len(mips) - 1).astype(np.int64)
    col = np.zeros(u.shape + (3,), dtype=np.float32)
    for L in range(len(mips)):
        sel = level == L
        if not sel.any():
            continue
        m = mips[L]
        k = 2**L
        sx = np.clip((tx[sel] / k).astype(np.int64), 0, m.shape[1] - 1)
        sy = np.clip((ty[sel] / k).astype(np.int64), 0, m.shape[0] - 1)
        col[sel] = m[sy, sx]

    # Gentle tone variation between tiles, as in real batches
    col *= (1 + (hash01(i + 21, j + 4) - 0.5) * 0.05)[..., None]

    # Grout joints
    mean = mips[-1].reshape(-1, 3).mean(0)
    lum = float(mean @ np.array([0.299, 0.587, 0.114]))
    grout = np.clip(mean * (0.7 if lum > 110 else 1.45), 0, 255)
    half = lay["joint"] / 2
    joint = (fx * a < half) | ((1 - fx) * a < half) | (fy * b < half) | ((1 - fy) * b < half)
    col[joint] = grout

    # Reduce the supersampled tile layer to render resolution
    layer = np.zeros((h * SS, w * SS, 3), dtype=np.uint8)
    layer[y0:y1, x0:x1] = np.clip(col, 0, 255).astype(np.uint8)
    layer_img = Image.fromarray(layer).resize((w, h), Image.BOX)
    tiles = np.asarray(layer_img, dtype=np.float32)
    cover = np.asarray(Image.fromarray((big * 255).astype(np.uint8)).resize((w, h), Image.BOX), dtype=np.float32) / 255.0
    tiles = tiles / np.maximum(cover, 1e-3)[..., None]

    # Keep the photo's light: blurred luminance relative to the typical floor value
    base_arr = np.asarray(base, dtype=np.float32)
    lum_img = base.convert("L").filter(ImageFilter.GaussianBlur(max(2, w / 170)))
    shade = np.asarray(lum_img, dtype=np.float32)
    ref = np.median(shade[alpha > 0.99])
    shade = np.clip(shade / ref, 0.22, 1.75)
    if product["finish"] == "glossy":
        shade = np.where(shade > 1, 1 + (shade - 1) * 1.25, shade)
    lit = np.clip(tiles * shade[..., None], 0, 255)

    out = base_arr * (1 - alpha[..., None]) + lit * alpha[..., None]
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))


# ───────────────────────── Main ─────────────────────────


def main():
    reg = image_registry()
    prods = {p["slug"]: p for p in products()}
    os.makedirs(os.path.join(OUT, "hero"), exist_ok=True)
    os.makedirs(os.path.join(OUT, "rooms"), exist_ok=True)

    textures = {}

    def tex(p):
        if p["image"] not in textures:
            textures[p["image"]] = fetch(p["image"], reg, 1600)
        return textures[p["image"]]

    hero_out = []
    hero_base = fetch(HERO["key"], reg, HERO["width"])
    for slug in HERO_SURFACES:
        p = prods[slug]
        img = render_surface(HERO, hero_base, p, tex(p))
        rel = f"/renders/hero/{slug}.webp"
        img.save(os.path.join(ROOT, "public", rel.lstrip("/")), "WEBP", quality=80, method=6)
        hero_out.append(slug)
        print("hero", slug)

    room_out = {}
    corridor = fetch(CORRIDOR_FLOOR["key"], reg, CORRIDOR_FLOOR["width"])
    for p in prods.values():
        room = CORRIDOR_WALL if p["usage"].startswith(WALL_USES) else CORRIDOR_FLOOR
        img = render_surface(room, corridor, p, tex(p))
        s = room["width"] / room["ref"]
        x, y, cw, ch = (round(v * s) for v in room["crop"])
        img = img.crop((x, y, x + cw, y + ch)).resize((960, 1200), Image.LANCZOS)
        rel = f"/renders/rooms/{p['slug']}.webp"
        img.save(os.path.join(ROOT, "public", rel.lstrip("/")), "WEBP", quality=80, method=6)
        room_out[p["slug"]] = room["kind"]
        print("room", p["slug"], room["kind"])

    lines = [
        "/**",
        " * Generated by scripts/render-tiles.py. Do not edit by hand.",
        " * Pre-rendered visualisations: catalogue surfaces laid at their real size",
        " * in illustrative Unsplash rooms. Products without an entry fall back to",
        " * their room photograph.",
        " */",
        "",
        "export type TileRender = { src: string; surface: \"floor\" | \"wall\" };",
        "",
        "export const roomRenders: Record<string, TileRender> = {",
    ]
    for slug, kind in room_out.items():
        lines.append(f'  "{slug}": {{ src: "/renders/rooms/{slug}.webp", surface: "{kind}" }},')
    lines += ["};", "", "/** Floors for the homepage hero switcher, in display order. */", "export const heroFloors: { slug: string; name: string; image: string; src: string }[] = ["]
    for slug in hero_out:
        p = prods[slug]
        lines.append(f'  {{ slug: "{slug}", name: "{p["name"]}", image: "{p["image"]}", src: "/renders/hero/{slug}.webp" }},')
    lines += ["];", ""]
    with open(os.path.join(ROOT, "src", "data", "renders.ts"), "w", encoding="utf8") as f:
        f.write("\n".join(lines))
    print("wrote src/data/renders.ts")


if __name__ == "__main__":
    main()
