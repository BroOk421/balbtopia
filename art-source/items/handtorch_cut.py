# (Dec 21 2026) the owner's torch_hand.aseprite (32 x 35, his standing body + the torch at the hip, 2 frames: 0 no
# fire, 1 burning) -> www/assets/items/torch_hold.png: the 'torch' layer only, frame 0 then frame 1 side by side
# (64 x 35), like flashlight_cut.py. items/handtorch.js puts it over the body.
import os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ase_read as A
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'www', 'assets', 'items')
r = A.read(os.path.join(HERE, 'torch_hand.aseprite'))
W, H = r['W'], r['H']
sheet = np.zeros((H, W * 2, 4), np.uint8)
for f in range(2):
    sheet[:, f * W:(f + 1) * W] = A.flat(r, f, only=['torch'])
Image.fromarray(sheet).save(os.path.join(OUT, 'torch_hold.png'))
# the flame: the pixels frame 1 has that frame 0 doesn't (printed for handtorch.js)
d = (sheet[:, W:, 3] > 0) & ~(sheet[:, :W, 3] > 0)
ys, xs = np.nonzero(d)
print('flame cols', xs.min(), xs.max(), 'rows', ys.min(), ys.max(), 'mid', (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2)
