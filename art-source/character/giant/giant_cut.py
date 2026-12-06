# Giant Ring look (owner, Dec 4 2026: giant.aseprite, 70 x 50, 6 frames of 100 ms). Usage: python3 giant_cut.py <project root>
# Writes, for every skin, www/assets/character/<skin>/:
#   giant_body_0..5.png  katawan + shadow + air (the head and face layers are left out: the game draws the normal head,
#                        with its blinking, faces and everything worn on it, in the head's place; giant.js)
#   giant_arm_back.png   'left_sleeve'  (behind the body)        whole 70 x 50 canvas, so it turns round GIANT.back
#   giant_arm_front.png  'right_sleeve' (in front of everything) whole canvas, turns round GIANT.front
# All mirrored (the art faces left, the game's frames face right). Skin pixels are recoloured per skin with the same
# factors the game's skins use (skin colour / the owner's base skin 255,180,159).
# It prints the shoulder points (canvas px) for giant.js GIANT.back / GIANT.front.
import sys, os, struct
import numpy as np
from PIL import Image
ROOT = sys.argv[1]
sys.path.insert(0, ROOT + '/art-source/wear')
import ase_parse as P
SRC = ROOT + '/art-source/character/giant/giant.aseprite'
CH = ROOT + '/www/assets/character/'
w, h, dep, nfr, layers, cels, pal = P.parse(SRC)
names = [l[0] for l in layers]
per = [{} for _ in range(nfr)]
for f, li, x, y, cw, ch, raw in cels:
    im = Image.new('RGBA', (w, h))
    im.alpha_composite(Image.frombytes('RGBA', (cw, ch), raw), (x, y))
    per[f][names[li]] = im
BODY = ['katawan', 'shadow', 'air']
def comp(f, lays):
    im = Image.new('RGBA', (w, h))
    for n in names:  # the file's order
        if n in lays and n in per[f]:
            im.alpha_composite(per[f][n])
    return np.asarray(im)[:, ::-1].copy()
def skin_mask(p):
    r, g, b = p[..., 0].astype(int), p[..., 1].astype(int), p[..., 2].astype(int)
    l = 0.3 * r + 0.59 * g + 0.11 * b
    return (p[..., 3] > 0) & (r > g) & (g > b) & (r - b > 45) & (l > 45)
BASE = np.array([255, 180, 159], float)
def main_skin(s):
    a = np.asarray(Image.open(CH + s + '/idle_open.png').convert('RGBA'))[46:140]
    cols = a[a[..., 3] > 0][:, :3]
    k, n = np.unique(cols[:, 0].astype(int) * 65536 + cols[:, 1].astype(int) * 256 + cols[:, 2], return_counts=True)
    k = k[n.argmax()]
    return np.array([k // 65536, (k // 256) % 256, k % 256], float)
SKINS = sorted(d for d in os.listdir(CH) if os.path.exists(CH + d + '/idle_open.png'))
def save(a, s, name):
    o = a.copy()
    m = skin_mask(o)
    o[..., :3][m] = np.clip(o[..., :3][m] * (main_skin(s) / BASE), 0, 255)
    o[o[..., 3] == 0] = 0
    Image.fromarray(o).save(CH + s + '/' + name + '.png')
for s in SKINS:
    for f in range(nfr):
        save(comp(f, BODY), s, 'giant_body_%d' % f)
    save(comp(0, ['left_sleeve']), s, 'giant_arm_back')
    save(comp(0, ['right_sleeve']), s, 'giant_arm_front')
# (Dec 6 2026) giant-sit.aseprite: the same body with 'short' (shorts and legs) instead of the floating air ->
# giant_sit.png per skin (same canvas, same arms)
ws, hs, _, _, ls, cs, _ = P.parse(ROOT + '/art-source/character/giant/giant-sit.aseprite')
sit = Image.new('RGBA', (ws, hs))
for nm in [l[0] for l in ls]:
    for f, li, x, y, cw, ch, raw in cs:
        if f == 0 and ls[li][0] == nm and nm in ('katawan', 'short'):
            sit.alpha_composite(Image.frombytes('RGBA', (cw, ch), raw), (x, y))
sit = np.asarray(sit)[:, ::-1].copy()
for s in SKINS:
    save(sit, s, 'giant_sit')
ys = np.nonzero(sit[..., 3] > 0)[0]
print('giant_sit bottom row', ys.max())
for nm in ('left_sleeve', 'right_sleeve'):
    a = comp(0, [nm])
    ys, xs = np.nonzero(a[..., 3] > 0)
    top = ys.min()
    row = xs[ys <= top + 2]
    print(nm, 'shoulder (canvas px):', (row.min() + row.max() + 1) / 2, top + 1.5)
print('skins', SKINS)
