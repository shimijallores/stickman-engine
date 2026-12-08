"""grid_dir.py <dir> <out.png> [cols=6] [w=240]: tile every f*.png in a directory (sorted) with frame/time labels."""
import sys, glob, os
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 6; w = int(sys.argv[4]) if len(sys.argv) > 4 else 240
fs = sorted(glob.glob(os.path.join(d, 'f*.png'))); h = int(w * 1280 / 720); rows = (len(fs) + cols - 1) // cols
G = Image.new('RGB', (cols * w, rows * h), 'black'); dr = ImageDraw.Draw(G)
for i, f in enumerate(fs):
    im = Image.open(f).convert('RGB').resize((w, h)); x, y = (i % cols) * w, (i // cols) * h; G.paste(im, (x, y)); n = int(os.path.basename(f)[1:5]); dr.rectangle([x, y, x + 92, y + 20], fill='black'); dr.text((x + 4, y + 4), '%d %.1fs' % (n, n / 30), fill='yellow')
G.save(out); print(out, len(fs))
