"""grid.py <out.png> <cols> <w> img1 img2 ... : labelled contact grid (label = frame time at 30 fps)"""
import sys, re
from PIL import Image, ImageDraw
out, cols, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); fs = sys.argv[4:]
h = int(w * 16 / 9); rows = (len(fs) + cols - 1) // cols; S = Image.new("RGB", (cols * w, rows * h), "#111")
for i, f in enumerate(fs):
    im = Image.open(f).convert("RGB").resize((w, h)); d = ImageDraw.Draw(im); m = re.search(r"f(\d+)", f)
    if m: d.rectangle([0, 0, 92, 22], fill="#000"); d.text((4, 4), "%.1fs f%s" % (int(m.group(1)) / 30, m.group(1)), fill="#ff0")
    S.paste(im, ((i % cols) * w, (i // cols) * h))
S.save(out); print(out)
