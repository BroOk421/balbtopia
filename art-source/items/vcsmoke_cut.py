# Void Cleaver smoke bits (owner, Dec 8 2026: void-cleaver-smoke-effect.aseprite, saved here as
# held/void-cleaver-smoke.aseprite: one 50 x 50 frame, layer 'shadow' at opacity 150, four little purple puffs): each
# puff (8-connected pixels) cut out into its own CELL_W x CELL_H cell, centred, the layer's opacity kept, side by side
# -> www/assets/items/void_cleaver_smoke.png for items/vcbreak.js.
#   Run:  python3 art-source/items/vcsmoke_cut.py <project root>
import sys
import numpy as np
from PIL import Image
from scipy import ndimage
ROOT = sys.argv[1]
sys.argv = [sys.argv[0], ROOT]
src = open(ROOT + '/art-source/items/pxsword_cut.py').read()
exec(src[:src.index('ITEMS = [')])
frames, L = read(ROOT + '/art-source/items/held/void-cleaver-smoke.aseprite')
name, vis, op = L[0]
a = np.asarray(frames[0][name]).astype(np.float64)
a[..., 3] *= op / 255
a = a.round().astype(np.uint8)
lab, n = ndimage.label(a[..., 3] > 0, structure=np.ones((3, 3)))
boxes = sorted([(b, k + 1) for k, b in enumerate(ndimage.find_objects(lab))], key=lambda e: (e[0][1].start, e[0][0].start))
CELL_W = max(b[1].stop - b[1].start for b, _ in boxes) + 1
CELL_H = max(b[0].stop - b[0].start for b, _ in boxes) + 1
sheet = np.zeros((CELL_H, CELL_W * n, 4), np.uint8)
for k, (b, lb) in enumerate(boxes):
    piece = a[b].copy()
    piece[lab[b] != lb] = 0  # (only this puff's pixels)
    h, w = piece.shape[:2]
    y0, x0 = (CELL_H - h) // 2, k * CELL_W + (CELL_W - w) // 2
    sheet[y0:y0 + h, x0:x0 + w] = piece
Image.fromarray(sheet).save(ROOT + '/www/assets/items/void_cleaver_smoke.png')
print('void_cleaver_smoke.png', n, 'cells of', CELL_W, 'x', CELL_H)
