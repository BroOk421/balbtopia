# (Dec 13 2026) the owner's brush.aseprite (art-source/items/held/): the Paint Brush (items/paintbrush.js), held up
# behind the head in the BACK hand like the Shadow Longsword (his file has it lying at the head like bigsword-2).
# 3 frames (the bristles sway: shown while walking). Writes, in one box:
#   held_paint_brush.png        'brush' frames in a row (the handle, ferrule and bristle shading, no paint)
#   held_paint_brush_paint.png  'paint' frames in a row (the paint on the bristles: recoloured in the game)
# Prints the box's top-left from the back shoulder (pxswords.js PXS.at), like bandsword_cut.py.
# Run: python3 art-source/items/brush_cut.py <project root>
import sys, os
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ase_read as R

ROOT = sys.argv[1] if len(sys.argv) > 1 else '../..'
HERE = os.path.join(ROOT, 'art-source/items/held/')
OUT = os.path.join(ROOT, 'www/assets/items/')
A = R.read(HERE + 'brush.aseprite')
for l in A['layers']:
    l['vis'] = True
sh = R.flat(A, 0, only={'shape'})
sy, sx = np.where(sh[..., 3] > 0)
shx, shy = sx.min() + 3.83, sy.min() + 16.5
n = len(A['frames'])
br = [R.flat(A, k, only={'brush'}) for k in range(n)]
pa = [R.flat(A, k, only={'paint'}) for k in range(n)]
ys, xs = np.where(np.any([p[..., 3] > 0 for p in br + pa], axis=0))
x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
w, h = x1 - x0, y1 - y0
for pics, name in ((br, 'held_paint_brush'), (pa, 'held_paint_brush_paint')):
    strip = np.zeros((h, w * n, 4), np.uint8)
    for k, p in enumerate(pics):
        strip[:, k * w:(k + 1) * w] = p[y0:y1, x0:x1]
    strip[strip[..., 3] == 0] = 0
    Image.fromarray(strip).save(OUT + name + '.png')
print('paint_brush size', w, h, 'frames', n, 'at', round(x0 - shx, 2), round(y0 - shy, 2))
