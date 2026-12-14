# (Dec 14 2026) the owner's blue-paint.ase (art-source/items/): the Paint Brush's paint cans. Its 'paint' layer (two
# blues: light 91,110,225 / shade 62,77,173) is recoloured to each colour of paintbrush.js BRS_PAINTS (light = the
# colour, shade = the colour x 0.7), the 'container' kept. Writes www/assets/items/paint_cans.png: 32 px cans in a row,
# BRS_PAINTS order. Also writes the Glue (www/assets/items/glue.png) from the owner's glue.aseprite.
# Run: python3 art-source/items/paint_cans_cut.py <project root>
import sys, os, re
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ase_read as R

ROOT = sys.argv[1] if len(sys.argv) > 1 else '../..'
A = R.read(os.path.join(ROOT, 'art-source/items/blue-paint.ase'))
for l in A['layers']:
    l['vis'] = True
can = R.flat(A, 0, only={'container'})
paint = R.flat(A, 0, only={'paint'})
src = open(os.path.join(ROOT, 'www/js/items/paintbrush.js')).read()
cols = [int(c, 16) for c in re.findall(r"\['[a-z_]+_paint', '[^']+', 0x([0-9a-f]{6})\]", src)]
print(len(cols), 'paints')
LIGHT = (91, 110, 225)
strip = np.zeros((32, 32 * len(cols), 4), np.uint8)
for k, c in enumerate(cols):
    rgb = np.array([(c >> 16) & 255, (c >> 8) & 255, c & 255], float)
    out = can.copy()
    # the paint layer, and the round blue badge drawn on the can (container pixels that are clearly blue)
    full = np.where(paint[..., 3:4] > 0, paint, can)
    cb = full[..., :3].astype(int)
    m = (full[..., 3] > 0) & ((paint[..., 3] > 0) | ((cb[..., 2] - cb[..., 0] > 50) & (cb[..., 2] > 120)))
    lum = cb.mean(axis=2) / np.mean(LIGHT)  # the blue's own light / shade, kept
    col = rgb[None, None, :] * np.clip(lum, 0.45, 1.15)[..., None]
    out[m, :3] = np.clip(col[m], 0, 255).astype(np.uint8)
    out[m, 3] = 255
    strip[:, k * 32:(k + 1) * 32] = out
Image.fromarray(strip).save(os.path.join(ROOT, 'www/assets/items/paint_cans.png'))

# the Glue: a white squeeze bottle with an orange nozzle cap and a blue label
# the Glue: the owner's glue.aseprite (art-source/items/, Dec 14 2026) flattened
GA = R.read(os.path.join(ROOT, 'art-source/items/glue.aseprite'))
for l in GA['layers']:
    l['vis'] = True
Image.fromarray(R.flat(GA, 0)).save(os.path.join(ROOT, 'www/assets/items/glue.png'))
