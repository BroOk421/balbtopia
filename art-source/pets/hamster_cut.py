# Balloon Hamster pet (owner, Dec 29 2026: rat_1.png eyes open, rat_2.png eyes shut; "add mo pala pet pero
# lumilipad-lipad sa paligid ng character parang dragon, nipisan mo yung size niya, yung mismong balloon at rat lang").
# His pictures are pixel art blown up ~7.1x on a big empty canvas: both are cut to the box round the balloons + hamster
# (the same box, so the two line up), brought back to his pixels (the colour of a pixel = the average of its opaque
# source pixels, alpha cut at half) and put side by side: www/assets/pets/balloon_hamster.png, frame 0 open, 1 blink.
# Usage: python3 -I art-source/pets/hamster_cut.py <project root>
import sys, numpy as np
from PIL import Image

ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
H = ROOT + '/art-source/pets/hamster/'
PX = 7.1
ims = [np.asarray(Image.open(H + f).convert('RGBA')).astype(float) for f in ('rat_1.png', 'rat_2.png')]
mask = [(a[..., 3] > 100) & ~((a[..., :3] > 240).all(2)) for a in ims]
ys = np.where(mask[0].any(1) | mask[1].any(1))[0]
xs = np.where(mask[0].any(0) | mask[1].any(0))[0]
x0, x1, y0, y1 = xs[0], xs[-1] + 1, ys[0], ys[-1] + 1
w, h = int(np.ceil((x1 - x0) / PX)), int(np.ceil((y1 - y0) / PX))
frames = []
for a, m in zip(ims, mask):
    out = np.zeros((h, w, 4), np.uint8)
    for j in range(h):
        for i in range(w):
            ya, yb = int(y0 + j * PX), int(y0 + (j + 1) * PX)
            xa, xb = int(x0 + i * PX), int(x0 + (i + 1) * PX)
            c = a[ya:yb, xa:xb]
            mm = m[ya:yb, xa:xb]
            if mm.sum() * 2 < mm.size:
                continue
            out[j, i, :3] = c[mm][:, :3].mean(0)
            out[j, i, 3] = 255
    frames.append(Image.fromarray(out, 'RGBA'))
strip = Image.new('RGBA', (w * 2, h))
for k, f in enumerate(frames):
    strip.paste(f, (k * w, 0))
strip.save(ROOT + '/www/assets/pets/balloon_hamster.png')
print('frame', w, h)
