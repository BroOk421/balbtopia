# (owner, Dec 12 2026) street_steel_platform(.aseprite / _combine) + Box.aseprite -> www/assets/tiles/:
#   street_platform.png  4 pictures of 32 x 32 in a row: [lone, joined left, joined right, joined both]: his plank
#                        (rows 0-5); a joined side has the plank run on to the edge (its end columns filled from the
#                        plank's middle, 10 columns in: the dots repeat every 5)
#   street_platform_legs.png  the same 4, with his steel legs under the plank (from _combine: rows 0-7 as drawn,
#                        then his rung + gap rows 8-13 again every 6 rows to the tile's bottom, where the plank of the
#                        platform under it starts): used when another street platform is right under it
#   box.png              his crate, 32 x 32
# Run: python3 art-source/tiles/streetplat_cut.py <project root>
import sys, os
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'items'))
import ase_read as R
ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
D = os.path.join(ROOT, 'art-source/tiles/')
OUT = os.path.join(ROOT, 'www/assets/tiles/')
plat = R.flat(R.read(D + 'street_steel_platform.aseprite'), 0)[:32]
comb = R.flat(R.read(D + 'street_steel_platform_combine.aseprite'), 0)
legs = np.zeros((32, 32, 4), np.uint8)
legs[:8] = comb[:8]
for r in range(8, 32):
    legs[r] = comb[8 + (r - 8) % 6]


def joined(a, left, right):
    a = a.copy()
    for r in range(6):  # the plank's rows
        if left:
            a[r, 0:4] = a[r, 10:14]
        if right:
            a[r, 28:32] = a[r, 18:22]
    return a


for name, src in (('street_platform', plat), ('street_platform_legs', legs)):
    strip = np.zeros((32, 128, 4), np.uint8)
    for k, (l, rr) in enumerate(((0, 0), (1, 0), (0, 1), (1, 1))):
        strip[:, k * 32:(k + 1) * 32] = joined(src, l, rr)
    Image.fromarray(strip).save(OUT + name + '.png')
Image.fromarray(R.flat(R.read(D + 'box.aseprite'), 0)).save(OUT + 'box.png')
print('ok')
