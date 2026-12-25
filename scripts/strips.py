"""Cuts a tall full page screenshot into side by side strips for quick review.
Usage: python3 scripts/strips.py <in.png> <out-prefix> [strip_height] [per_sheet]"""
import sys
from PIL import Image

src, prefix = sys.argv[1], sys.argv[2]
sh = int(sys.argv[3]) if len(sys.argv) > 3 else 2400
per = int(sys.argv[4]) if len(sys.argv) > 4 else 4
im = Image.open(src).convert("RGB")
w, h = im.size
strips = [im.crop((0, y, w, min(h, y + sh))) for y in range(0, h, sh)]
for k in range(0, len(strips), per):
    grp = strips[k : k + per]
    sheet = Image.new("RGB", (w * len(grp) + 20 * (len(grp) - 1), sh), "white")
    for i, g in enumerate(grp):
        sheet.paste(g, (i * (w + 20), 0))
    scale = min(1, 1500 / sheet.size[0], 1200 / sh)
    sheet.resize((int(sheet.size[0] * scale), int(sh * scale))).save(f"{prefix}-{k // per}.png")
print(h, len(strips))
