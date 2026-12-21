# (owner, Dec 21 2026: orb.aseprite, kept as orb_aura.aseprite; 40 x 40, 5 frames of 100 ms) two dark orbs with a pink
# glow beside the head. His layers (two of each name): 'light' + 'ball_right' = the left orb (layers 0, 1) and the
# right orb (layers 9, 10). Cut to www/assets/items/orb_aura.png: row 0 the left orb, row 1 the right one, his 5 frames
# side by side, all in one cell size; plus orb_aura_icon.png (one orb, frame 0). Prints where each cell's middle
# is from the body's middle / bottom in his px (wear/orbaura.js ORBA.at).
import os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'items'))
import ase_read as A
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'www', 'assets', 'items')
r = A.read(os.path.join(HERE, 'orb_aura.aseprite'))
nf = len(r['frames'])
def lay(f, idx):
    out = np.zeros((r['H'], r['W'], 4), np.float32)
    for li in idx:
        c = r['frames'][f].get(li)
        if c is None: continue
        s = c.astype(np.float32) / 255; a = s[..., 3:4]
        out[..., :3] = s[..., :3] * a + out[..., :3] * (1 - a); out[..., 3:4] = a + out[..., 3:4] * (1 - a)
    a = out[..., 3:4]; out[..., :3] = np.where(a > 0, out[..., :3] / np.maximum(a, 1e-6), 0)
    return np.clip(out * 255 + 0.5, 0, 255).astype(np.uint8)
orbs = [[lay(f, (0, 1)) for f in range(nf)], [lay(f, (9, 10)) for f in range(nf)]]
boxes = []
for fr in orbs:
    ys, xs = np.nonzero(np.any([p[..., 3] > 0 for p in fr], axis=0))
    boxes.append((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
cw = max(b[2] - b[0] for b in boxes); ch = max(b[3] - b[1] for b in boxes)
sheet = np.zeros((ch * 2, cw * nf, 4), np.uint8)
shape = [l['name'] for l in r['layers']].index('shape')
sy, sx = np.nonzero(r['frames'][0][shape][..., 3] > 0)
bx, by = (sx.min() + sx.max() + 1) / 2, sy.max() + 1
for k, (fr, b) in enumerate(zip(orbs, boxes)):
    for f in range(nf):
        sheet[k * ch:k * ch + (b[3] - b[1]), f * cw:f * cw + (b[2] - b[0])] = fr[f][b[1]:b[3], b[0]:b[2]]
    print('orb', k, 'cell mid from body mid / bottom:', (b[0] + cw / 2) - bx, (b[1] + ch / 2) - by)
sheet[sheet[..., 3] == 0] = 0
Image.fromarray(sheet).save(os.path.join(OUT, 'orb_aura.png'))
print('cell', cw, ch, 'frames', nf, 'body h', by - sy.min())
# (owner, Dec 22 2026: "yung nasa inventory dapat isa lang na orb, tapos gitna ng slot") the icon: ONE orb (the left
# one, frame 0), cropped to itself so the bag centres it
one = orbs[0][0]
ys, xs = np.nonzero(one[..., 3] > 0)
Image.fromarray(one[ys.min():ys.max() + 1, xs.min():xs.max() + 1]).save(os.path.join(OUT, 'orb_aura_icon.png'))
