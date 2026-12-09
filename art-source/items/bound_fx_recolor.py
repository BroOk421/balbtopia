# (Dec 9 2026, owner: "gawin mo ngayung effects niya yung sa void cleaver pero ayon mo sa kulay") the Void Cleaver's
# effect pictures (break marks, flying slash, smoke puffs) recoloured for the Bound Blade (bigsword-3): every pixel's
# brightness, from the darkest to the brightest in its picture, laid on the Bound Blade's own colours (its blade
# #323c39, its teal grip #608f8f, its edge #e2e2e2); alpha kept.
# Run: python3 art-source/items/bound_fx_recolor.py <project root>
import sys, os
import numpy as np
from PIL import Image
ROOT = sys.argv[1] if len(sys.argv) > 1 else '../..'
D = os.path.join(ROOT, 'www/assets/items/')
RAMP = [(0.0, (0x32, 0x3c, 0x39)), (0.5, (0x60, 0x8f, 0x8f)), (1.0, (0xe2, 0xe2, 0xe2))]
for src in ('void_cleaver_break', 'void_cleaver_slash', 'void_cleaver_smoke'):
    a = np.array(Image.open(D + src + '.png').convert('RGBA')).astype(float)
    on = a[..., 3] > 0
    lum = a[..., 0] * 0.299 + a[..., 1] * 0.587 + a[..., 2] * 0.114
    lo, hi = lum[on].min(), lum[on].max()
    # one colour only (the smoke puffs): the teal
    u = np.clip((lum - lo) / (hi - lo), 0, 1) if hi - lo >= 1 else np.full(lum.shape, 0.5)
    out = a.copy()
    for ch in range(3):
        out[..., ch] = np.interp(u, [r[0] for r in RAMP], [r[1][ch] for r in RAMP])
    out[~on] = 0
    Image.fromarray(np.round(out).astype(np.uint8)).save(D + src.replace('void_cleaver', 'bound_blade') + '.png')
    print(src, '->', src.replace('void_cleaver', 'bound_blade'))
