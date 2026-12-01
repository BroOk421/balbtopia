# (owner, Dec 1 2026: "yung sa mga crystal wings alisin mo na yung stroke", then: "wag mo na pala tanggalin yung stroke
# gawin mo na lang kakulay nung katabing kulay pero medyo i dark mo lang") the crystal wings' dark outline kept, but in
# the colour next to it, a little darker (x SHADE), like the blocks' soft strokes (softstroke.js):
# in the band DEPTH px in from the edge, every pixel clearly darker than the wing just inside it (luminance under
# DARK x the median of the pixels DEPTH+1..DEPTH+4 px in, within RAD px) takes the average colour of those inside
# pixels, so the edge is the wing's own colour (the silhouette, alpha, stays). All five colours, folded (clean) and
# spread pictures. The originals are kept in art-source/items/crystal_wings_stroke_backup/ (this reads from there,
# so it can run again). Run from the repo root: python3 art-source/items/crystal_wings_nostroke.py
import numpy as np
from PIL import Image

SRC = 'art-source/items/crystal_wings_stroke_backup/'
OUT = 'www/assets/items/'
DEPTH, RAD, DARK = 4, 4, 0.82
SHADE = 0.72  # the stroke = the colour next to it x this
NAMES = [f'wings_crystal{c}{k}.png' for c in ('', '_red', '_green', '_white', '_black') for k in ('_clean', '_open')]


def depth_map(op, n):
    d = np.zeros(op.shape, np.int32)
    cur = op.copy()
    for i in range(1, n + 6):
        nxt = cur.copy()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nxt &= np.roll(np.roll(cur, dy, 0), dx, 1)
        d[cur & ~nxt] = i
        cur = nxt
    d[cur] = n + 6
    return d


for nm in NAMES:
    a = np.array(Image.open(SRC + nm).convert('RGBA')).astype(np.float32)
    op = a[..., 3] > 40
    d = depth_map(op, DEPTH)
    L = 0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]
    out = a.copy()
    H, W = op.shape
    inner = (d > DEPTH) & (d <= DEPTH + 4)
    ys, xs = np.where(op & (d <= DEPTH))
    n = 0
    for y, x in zip(ys, xs):
        y0, y1, x0, x1 = max(0, y - RAD), min(H, y + RAD + 1), max(0, x - RAD), min(W, x + RAD + 1)
        m = inner[y0:y1, x0:x1]
        if not m.any():
            # (a thin tip: nothing that deep near it) the wing's lighter pixels a little further round instead
            R2 = RAD * 2
            y0, y1, x0, x1 = max(0, y - R2), min(H, y + R2 + 1), max(0, x - R2), min(W, x + R2 + 1)
            m = op[y0:y1, x0:x1] & (L[y0:y1, x0:x1] >= L[y, x] / DARK)
            if not m.any():
                continue
            if L[y, x] < DARK * np.median(L[y0:y1, x0:x1][op[y0:y1, x0:x1]]):
                out[y, x, :3] = a[y0:y1, x0:x1][m][:, :3].mean(0) * SHADE
                n += 1
            continue
        ref = np.median(L[y0:y1, x0:x1][m])
        if L[y, x] < DARK * ref:
            out[y, x, :3] = a[y0:y1, x0:x1][m][:, :3].mean(0) * SHADE
            n += 1
    Image.fromarray(out.clip(0, 255).astype(np.uint8)).save(OUT + nm)
    print(nm, n, 'outline px recoloured')
