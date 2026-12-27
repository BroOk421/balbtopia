# (owner, Dec 27 2026: santa_set.aseprite) his hidden 'effects' layer: three gifts (green, red, yellow) and three
# confetti clusters (red, yellow, green). Cut into www/assets/items/santa_fx.png for js/wear/santa.js:
#   row 0: the 3 gifts, each in a 16 x 17 cell (green, red, yellow)
#   row 1: every confetti bit on its own (owner: "isa-isahin mo ... random"), each in a 5 x 5 cell, in reading order
# santa_fx.json says how many bits and each bit's colour group.
# Run:  python3 -I art-source/items/santa_fx_cut.py <project root>
import sys, json
import numpy as np
from PIL import Image
sys.path.insert(0, sys.argv[1] + '/art-source/items')
from ase_read import read
from scipy import ndimage

ROOT = sys.argv[1]
A = read(ROOT + '/art-source/wear/pixel/set/santa.aseprite')
names = [l['name'] for l in A['layers']]
fx = A['frames'][0][names.index('effects')]
al = fx[..., 3] > 0
GW, GH, CB = 16, 17, 5
# the gifts: the three biggest pieces (8-connected); the rest is confetti
lab, n = ndimage.label(al, structure=np.ones((3, 3)))
sizes = ndimage.sum(al, lab, range(1, n + 1))
order = np.argsort(-sizes)
gifts = sorted(order[:3] + 1, key=lambda k: (np.where(lab == k)[1].mean() > 31) * 0 + (np.where(lab == k)[0].mean() > 18) * 100 + np.where(lab == k)[1].mean())
# (order: green (top left), red (top right), yellow (bottom))
cells = []
for k in gifts:
    ys, xs = np.where(lab == k)
    c = np.zeros((GH, GW, 4), np.uint8)
    piece = fx[ys.min():ys.max() + 1, xs.min():xs.max() + 1].copy()
    piece[lab[ys.min():ys.max() + 1, xs.min():xs.max() + 1] != k] = 0
    h, w = piece.shape[:2]
    c[(GH - h) // 2:(GH - h) // 2 + h, (GW - w) // 2:(GW - w) // 2 + w] = piece
    cells.append(c)
bits = []
for k in order[3:] + 1:
    ys, xs = np.where(lab == k)
    piece = fx[ys.min():ys.max() + 1, xs.min():xs.max() + 1].copy()
    piece[lab[ys.min():ys.max() + 1, xs.min():xs.max() + 1] != k] = 0
    h, w = piece.shape[:2]
    if h > CB or w > CB:
        continue
    c = np.zeros((CB, CB, 4), np.uint8)
    c[(CB - h) // 2:(CB - h) // 2 + h, (CB - w) // 2:(CB - w) // 2 + w] = piece
    col = piece[piece[..., 3] > 0][:, :3].astype(int).mean(axis=0)
    grp = 'red' if col[0] > 150 and col[1] < 100 else 'green' if col[1] > col[0] else 'yellow'
    bits.append((ys.min(), xs.min(), c, grp))
bits.sort(key=lambda b: (b[0] // 10, b[1]))
W = max(3 * GW, len(bits) * CB)
out = np.zeros((GH + CB, W, 4), np.uint8)
for i, c in enumerate(cells):
    out[:GH, i * GW:(i + 1) * GW] = c
for i, (_, _, c, _) in enumerate(bits):
    out[GH:GH + CB, i * CB:(i + 1) * CB] = c
Image.fromarray(out).save(ROOT + '/www/assets/items/santa_fx.png')
json.dump({'gw': GW, 'gh': GH, 'cb': CB, 'bits': [b[3] for b in bits]}, open(ROOT + '/art-source/items/santa_fx.json', 'w'))
print(len(bits), 'confetti bits', [b[3] for b in bits])
