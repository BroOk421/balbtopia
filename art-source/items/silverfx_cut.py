# (owner, Dec 1 2026) the Silver Blade's breaking effects: his slash sheet (slash_light_right, 128 x 128 frames, 4 cols x
# 2 rows = 8 frames) and shockwave sheet (air_shockwave, 64 x 64 frames, 4 x 2 = 8 frames), recoloured to the Silver
# Blade's own colours ("i bagay mo sa kulay nung silver blade"): every pixel keeps its alpha and its brightness, mapped
# on a dark-steel -> silver -> white ramp (pxswords.js PXS.silver_blade head: #3a3a40 / #e8e8ec / #ffffff).
# Writes www/assets/items/silver_blade_slash.png (8 frames in a row) and silver_blade_wave.png (8 frames in a row).
# Usage: python3 art-source/items/silverfx_cut.py <root>
import sys
import numpy as np
from PIL import Image

ROOT = sys.argv[1]
SRC = ROOT + '/art-source/items/held/'
OUT = ROOT + '/www/assets/items/'
RAMP = [(0.0, (0x2a, 0x2a, 0x32)), (0.35, (0x5a, 0x5c, 0x68)), (0.62, (0xa8, 0xac, 0xb8)), (0.82, (0xe8, 0xe8, 0xec)), (1.0, (0xff, 0xff, 0xff))]


def ramp(L, RAMP=RAMP):
    out = np.zeros(L.shape + (3,), np.float32)
    for (a, ca), (b, cb) in zip(RAMP, RAMP[1:]):
        m = (L >= a) & (L <= b)
        t = ((L - a) / (b - a))[m][:, None]
        out[m] = np.array(ca) * (1 - t) + np.array(cb) * t
    return out


def cut(src, size, name, ramps=None):
    im = np.array(Image.open(SRC + src).convert('RGBA')).astype(np.float32)
    rows, cols = im.shape[0] // size, im.shape[1] // size
    frames = [im[r * size:(r + 1) * size, c * size:(c + 1) * size] for r in range(rows) for c in range(cols)]
    sheet = np.concatenate(frames, axis=1)
    rgb, a = sheet[..., :3] / 255, sheet[..., 3]
    L = 0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2]
    vis = a > 0
    lo, hi = np.quantile(L[vis], 0.02), np.quantile(L[vis], 0.98)  # stretch his range over the whole ramp
    L = np.clip((L - lo) / max(1e-6, hi - lo), 0, 1)
    rows = []
    for R in (ramps or [RAMP]):
        out = np.dstack([ramp(L, R), a]).clip(0, 255).astype(np.uint8)
        out[~vis] = 0
        rows.append(out)
    Image.fromarray(np.concatenate(rows, axis=0)).save(OUT + name)
    print(name, len(frames), 'frames of', size)


cut('slash_light_right_128x128_sheet_4cols.png', 128, 'silver_blade_slash.png')
cut('air_shockwave_64_64x64_sheet_4cols.png', 64, 'silver_blade_wave.png')


# (owner, Dec 1 2026 later: "yung sa prism_blade same mo na ng effects sa silver pero ibahin mo kulay gaya ng nag iibang
# kulay sa prism blade") the Prism Blade's copies: one row per blade colour (yellow, pink, blue: its break frames'
# blade colours, pxswords.js PXS.prism_blade head), each a dark -> colour -> white ramp
def tint_ramp(hexc):
    c = np.array([int(hexc[i:i + 2], 16) for i in (1, 3, 5)], np.float32)
    dark = c * 0.35
    return [(0.0, tuple(dark * 0.6)), (0.35, tuple(dark)), (0.62, tuple(c * 0.8)), (0.82, tuple(c)), (1.0, (255, 255, 255))]


PRISM = ['#f0ec88', '#eca8d8', '#b0b8ec']
cut('slash_light_right_128x128_sheet_4cols.png', 128, 'prism_blade_slash.png', [tint_ramp(h) for h in PRISM])
cut('air_shockwave_64_64x64_sheet_4cols.png', 64, 'prism_blade_wave.png', [tint_ramp(h) for h in PRISM])

# (same message: "lagyan mo pa ng effects na kunin mo yung autumn leaf na effects kuha ka ng isa dun tapos gawin mong
# kulay puti ... wag mo lagyan ng stroke medyo i smoke mo lang yung kulay or feather") one of his autumn leaves
# (www/assets/autumn/fall_leaves.png, the oval one: box [132, 0, 63, 74]) made white: its dark outline dropped (no
# stroke), its shading kept as a soft light grey, brought down to his art pixels and its edge feathered (blurred
# alpha) -> prism_leaf.png
from PIL import ImageFilter
lf = Image.open(ROOT + '/www/assets/autumn/fall_leaves.png').convert('RGBA').crop((132, 0, 132 + 63, 74))
a = np.array(lf).astype(np.float32)
L = (0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]) / 255
keep = (a[..., 3] > 0) & (L > 0.32)  # (the outline is the darkest red: dropped)
v = np.clip((L - 0.32) / 0.5, 0, 1)
rgb = 236 + 19 * v  # (Dec 1 2026 i: brighter, owner "tingkadan mo pa") near white -> white
out = np.zeros_like(a)
out[..., 0] = out[..., 1] = out[..., 2] = rgb
out[..., 3] = keep * 255
im = Image.fromarray(out.astype(np.uint8)).resize((63 // 3, 74 // 3), Image.LANCZOS)  # (a little finer than his pixels)
big = Image.new('RGBA', (im.width + 8, im.height + 8))
big.paste(im, (4, 4))
r, g, b, al = big.split()
al = al.filter(ImageFilter.GaussianBlur(0.8))  # feathered edge (a little less soft: brighter)
big = Image.merge('RGBA', (r.filter(ImageFilter.MaxFilter(3)), g.filter(ImageFilter.MaxFilter(3)), b.filter(ImageFilter.MaxFilter(3)), al))
big.save(OUT + 'prism_leaf.png')
print('prism_leaf.png', big.size)
