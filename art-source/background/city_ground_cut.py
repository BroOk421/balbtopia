# City Machine ground (owner, Dec 30 2026: his picture of four ground cross-sections: grass with a kerb, a road, a brick
# pavement, a broken pavement; "ilagay mo sa baba, medyo lakihan mo, tapos 4 na yan hanggang baba na"). His picture
# already has a clear background: each strip is the band of rows with something in it, cut to x 18..1260 (where all
# four start and end), and written as www/assets/background/city_ground_<0-3>.webp (top to bottom in his picture).
# world/citymachine.js stacks them under the buildings, one under the other, down to the bedrock.
# Usage: python3 -I art-source/background/city_ground_cut.py <project root>
import sys
import numpy as np
from PIL import Image

ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
im = Image.open(ROOT + '/art-source/background/city/ground_src.png').convert('RGBA')
a = np.asarray(im)
op = a[..., 3] > 128
rows = np.where(op.sum(1) > 50)[0]
bands, s, p = [], rows[0], rows[0]
for r in rows[1:]:
    if r > p + 3:
        bands.append((s, p))
        s = r
    p = r
bands.append((s, p))
assert len(bands) == 4, bands
for k, (y0, y1) in enumerate(bands):
    im.crop((18, y0, 1261, y1 + 1)).save(ROOT + '/www/assets/background/city_ground_%d.webp' % k, quality=90, method=6)
    print(k, 1243, y1 + 1 - y0)
