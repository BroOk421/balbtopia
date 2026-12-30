# City Machine buildings, take 2 (owner, Dec 30 2026: his night city picture without lightning, "i-crop mo na lang ...
# yung ginawa mo sa mga building ng city, tapos dugtungan mo, pero paliitin mo para magmukhang HD, tapos mag-silhouette
# sa likod ng mga building"). The sky (clouds, rain, stars) is everything above the buildings: a flood fill from the top
# through gentle colour steps (TOL), plus every pixel above SKY_ALL rows; the biggest piece left is the city (no cloud
# islands). Written as www/assets/background/city2.webp (clear sky); world/citymachine.js repeats it side by side,
# smaller than the picture (sharp), with a dark silhouette copy behind.
# Usage: python3 -I art-source/background/city2_cut.py <project root>
import sys
from collections import deque
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
TOL = int(sys.argv[2]) if len(sys.argv) > 2 else 6
SKY_ALL = 250  # rows above the highest spire: all sky
a = np.asarray(Image.open(ROOT + '/art-source/background/city/city2_src.png').convert('RGB')).astype(int)
H, W, _ = a.shape
sky = np.zeros((H, W), bool)
sky[:SKY_ALL] = True
q = deque((SKY_ALL - 1, x) for x in range(W))
while q:
    y, x = q.popleft()
    c = a[y, x]
    for dy, dx in ((1, 0), (0, 1), (0, -1)):
        ny, nx = y + dy, x + dx
        if 0 <= ny < H and 0 <= nx < W and not sky[ny, nx] and np.abs(a[ny, nx] - c).max() <= TOL:
            sky[ny, nx] = True
            q.append((ny, nx))
fg = ~sky
lab, n = ndimage.label(fg)
sizes = ndimage.sum(fg, lab, range(1, n + 1))
keep = lab == (1 + int(np.argmax(sizes)))
keep = ndimage.binary_fill_holes(keep)
rim = keep & ~ndimage.binary_erosion(keep)
alpha = np.where(keep, 255, 0).astype(np.uint8)
alpha[rim] = 200
ys = np.where(keep.any(1))[0]
rgba = np.dstack([a.astype(np.uint8), alpha])[ys[0]:]
Image.fromarray(rgba, 'RGBA').save(ROOT + '/www/assets/background/city2.webp', quality=92, method=6)
prev = Image.new('RGBA', (W, rgba.shape[0]), (255, 0, 255, 255))
prev.alpha_composite(Image.fromarray(rgba, 'RGBA'))
prev.convert('RGB').save('/tmp/sg/city2cut.png')
print('city2', W, rgba.shape[0], 'top row', ys[0])
