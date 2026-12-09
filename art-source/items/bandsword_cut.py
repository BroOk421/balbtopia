# (Dec 9 2026) the owner's bigsword-2.aseprite / bigsword-3.aseprite (art-source/items/held/), names by Claude:
#   bigsword-2 -> shadow_longsword (owner, Dec 9 2026 later: "yung bigsword 2 wala sa inventory, yung mahaba"): 'sword'
#                 only, held up behind the head in the BACK hand like the Obsidian Cleaver: held_shadow_longsword.png
#   bigsword-3 -> bound_blade (items/boundblade.js):
#                 'sword' (hidden in his file) -> held_bound_blade.png, the drawn sword held up like the Cleavers
#                 'back' -> held_bound_blade_back.png, the sword slung on his back (idle), behind the body
#                 'bandage' frames 1-12 -> held_bound_blade_band.png (12 in a row): 1-7 wrapping it, 8-12 coming off,
#                 the same box as _back.png
# Prints each picture's top-left from the back shoulder (pxswords.js PXS.at / BOUND.at), in his file's direction (he
# faces left), like pxsword_cut.py: the shoulder = the bare body's left column + 3.83, its top row + 16.5.
# Run: python3 art-source/items/bandsword_cut.py <project root>
import sys, os
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ase_read as R

ROOT = sys.argv[1] if len(sys.argv) > 1 else '../..'
HERE = os.path.join(ROOT, 'art-source/items/held/')
OUT = os.path.join(ROOT, 'www/assets/items/')


def layer(A, fi, name):
    return R.flat(A, fi, only={name}) if any(l['name'] == name for l in A['layers']) else None


def shoulder(A):
    for l in A['layers']:
        l['vis'] = True  # his hidden layers are cut too
    sh = layer(A, 0, 'shape')
    sy, sx = np.where(sh[..., 3] > 0)
    return sx.min() + 3.83, sy.min() + 16.5


def cut(pics, name):
    ys, xs = np.where(np.any([p[..., 3] > 0 for p in pics], axis=0))
    x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    w, h = x1 - x0, y1 - y0
    strip = np.zeros((h, w * len(pics), 4), np.uint8)
    for k, p in enumerate(pics):
        strip[:, k * w:(k + 1) * w] = p[y0:y1, x0:x1]
    strip[strip[..., 3] == 0] = 0
    if name:
        Image.fromarray(strip).save(OUT + name + '.png')
    return x0, y0, w, h, strip


A2 = R.read(HERE + 'bigsword-2.aseprite')
shx, shy = shoulder(A2)
x0, y0, w, h, _ = cut([layer(A2, 0, 'sword')], 'held_shadow_longsword')
print('shadow_longsword size', w, h, 'at', round(x0 - shx, 2), round(y0 - shy, 2))

A3 = R.read(HERE + 'bigsword-3.aseprite')
shx, shy = shoulder(A3)
x0, y0, w, h, _ = cut([layer(A3, 0, 'sword')], 'held_bound_blade')
print('bound_blade (drawn) size', w, h, 'at', round(x0 - shx, 2), round(y0 - shy, 2))
back = layer(A3, 0, 'back')
bands = [layer(A3, k, 'bandage') for k in range(len(A3['frames']))]
# one box for the sword on the back and every bandage frame
x0, y0, w, h, _ = cut([back] + bands, None)
for pics, name in (([back], 'held_bound_blade_back'), (bands, 'held_bound_blade_band')):
    strip = np.zeros((h, w * len(pics), 4), np.uint8)
    for k, p in enumerate(pics):
        strip[:, k * w:(k + 1) * w] = p[y0:y0 + h, x0:x0 + w]
    strip[strip[..., 3] == 0] = 0
    Image.fromarray(strip).save(OUT + name + '.png')
print('bound_blade back / band size', w, h, 'frames', len(bands), 'at', round(x0 - shx, 2), round(y0 - shy, 2))
