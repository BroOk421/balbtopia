# (Dec 1 2026) the owner's flashlight.aseprite (32 x 35, his standing body + the flashlight at the hip, 2 frames:
# 0 idle, 1 lit) -> www/assets/items/flashlight_hold.png: the 'flashlight' + 'glow' layers only, frame 0 then frame 1
# side by side (64 x 35). The game draws the body; items/flashlight.js puts this over it like the Skateboard.
import os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ase_read as A
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'www', 'assets', 'items')
r = A.read(os.path.join(HERE, 'flashlight.aseprite'))
W, H = r['W'], r['H']
sheet = np.zeros((H, W * 2, 4), np.uint8)
for f in range(2):
    sheet[:, f * W:(f + 1) * W] = A.flat(r, f, only=['flashlight', 'glow'])
Image.fromarray(sheet).save(os.path.join(OUT, 'flashlight_hold.png'))
# the lens: the front-most (lowest column) pixel of the flashlight layer, middle row (printed for flashlight.js)
m = A.flat(r, 0, only=['flashlight'])[..., 3] > 0
ys, xs = np.nonzero(m)
x0 = xs.min()
print('lens col', x0, 'rows', ys[xs == x0].min(), ys[xs == x0].max(), 'body', xs.min(), xs.max(), ys.min(), ys.max())
