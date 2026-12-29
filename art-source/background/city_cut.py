# City Machine skyline (owner, Dec 30 2026: his city picture, "kaya bang i-background? i-crop mo lang yung mga building
# tapos paramihin mo"). The sky is everything reached from the top edge through gentle colour steps (a flood fill,
# neighbours within TOL per channel: the gradient sky is smooth, every building has a drawn edge); the stars left as
# little islands are dropped (only big pieces kept). The buildings, cut to their box with a clear sky, are written to
# www/assets/background/city.webp; world/citymachine.js repeats them across the backdrop (and a hazy, smaller row
# behind), so there are many more buildings than in the picture.
# Usage: python3 -I art-source/background/city_cut.py <project root>
import sys
from collections import deque
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
TOL = 7
src = Image.open(ROOT + '/art-source/background/city/city_src.png').convert('RGB')
a = np.asarray(src).astype(int)
H, W, _ = a.shape
sky = np.zeros((H, W), bool)
q = deque()
for x in range(W):
    sky[0, x] = True
    q.append((0, x))
while q:
    y, x = q.popleft()
    c = a[y, x]
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        ny, nx = y + dy, x + dx
        if 0 <= ny < H and 0 <= nx < W and not sky[ny, nx] and np.abs(a[ny, nx] - c).max() <= TOL:
            sky[ny, nx] = True
            q.append((ny, nx))
fg = ~sky
lab, n = ndimage.label(fg)
sizes = ndimage.sum(fg, lab, range(1, n + 1))
keep = np.isin(lab, [k + 1 for k, s in enumerate(sizes) if s >= 400])
# a 1 px soft edge against the sky (half-transparent rim), so the outline isn't jagged when scaled
rim = keep & ~ndimage.binary_erosion(keep)
alpha = np.where(keep, 255, 0).astype(np.uint8)
alpha[rim] = 200
ys = np.where(keep.any(1))[0]
rgba = np.dstack([a.astype(np.uint8), alpha])[ys[0]:, :]
Image.fromarray(rgba, 'RGBA').save(ROOT + '/www/assets/background/city.webp', quality=88, method=6)
print('city', rgba.shape[1], rgba.shape[0])
