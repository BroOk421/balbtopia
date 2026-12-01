# (Dec 1 2026) the owner's red_fist.aseprite (32 x 35, his standing body + a glowing red fist on the front hand,
# 3 frames of 100 ms) -> www/assets/items/red_fist_hold.png: the 'Layer' (soft glow) + 'glowing fist' layers only,
# the 3 frames side by side (96 x 35). items/redfist.js draws it over the front hand.
import os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ase_read as A
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'www', 'assets', 'items')
r = A.read(os.path.join(HERE, 'red_fist.aseprite'))
W, H, N = r['W'], r['H'], len(r['frames'])
sheet = np.zeros((H, W * N, 4), np.uint8)
for f in range(N):
    sheet[:, f * W:(f + 1) * W] = A.flat(r, f, only=['Layer', 'glowing fist'])
Image.fromarray(sheet).save(os.path.join(OUT, 'red_fist_hold.png'))
print('frames', N, 'durations', r['durs'])
# the thrown fist (owner: "yung pang break niya kunin mo to ... bumabato parang sa gloves"): the 'glowing fist' layer
# alone, frame 0, cropped -> red_fist_throw.png (items/redfist.js throws it at the tile, growing)
f = A.flat(r, 0, only=['glowing fist'])
ys, xs = np.nonzero(f[..., 3] > 0)
Image.fromarray(f[ys.min():ys.max() + 1, xs.min():xs.max() + 1]).save(os.path.join(OUT, 'red_fist_throw.png'))
print('throw', xs.max() - xs.min() + 1, 'x', ys.max() - ys.min() + 1)
