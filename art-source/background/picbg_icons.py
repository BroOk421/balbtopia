# Picture Machine icons (owner, Dec 30 2026: "yung bg mismo ilagay sa icon, papaliitin lang"): each machine's own
# picture shrunk into the globe (a circle 25 px across, over its dark rim, centre 16,14 of the 32 x 32 icon), cut to 20 colours, and
# written into www/js/world/citymachine.js between the PIC_ICON_PX markers.
# Run from the repo root: python3 art-source/background/picbg_icons.py
from PIL import Image, ImageEnhance
import json, re, sys
Image.MAX_IMAGE_PIXELS = None
NAMES = ['starry_sea', 'sunset_lake', 'alpine_dawn', 'sakura_valley', 'chocolate_land', 'cloud_sky']
CX, CY, R = 16, 14, 12.5     # (12.5: the picture covers the globe's dark rim too; owner: no black border)
X0, Y0, N = 3, 1, 26          # the box the circle sits in
out = {}
for name in NAMES:
    im = Image.open('www/assets/background/bg_%s_hd.webp' % name).convert('RGB')
    w, h = im.size
    # a square from the middle: full height minus a little sky, centred left/right
    s = int(h * 0.92)
    box = ((w - s) // 2, h - s - int(h * 0.04), (w + s) // 2, h - int(h * 0.04))
    sm = im.crop(box).resize((N, N), Image.LANCZOS)
    sm = ImageEnhance.Color(sm).enhance(1.25)
    sm = ImageEnhance.Contrast(sm).enhance(1.1)
    if name == 'starry_sea': sm = ImageEnhance.Brightness(sm).enhance(1.45)  # (too dark to read at 32 px)
    q = sm.quantize(colors=20, method=Image.MEDIANCUT, dither=Image.NONE)
    pal = q.getpalette()[:60]
    cols = ['#%02x%02x%02x' % tuple(pal[i * 3:i * 3 + 3]) for i in range(20)]
    rows = []
    for j in range(N):
        r = ''
        for i in range(N):
            inside = ((X0 + i + 0.5 - CX) ** 2 + (Y0 + j + 0.5 - CY) ** 2) ** 0.5 <= R and Y0 + j < 25  # (the stand starts at row 25)
            r += 'abcdefghijklmnopqrst'[q.getpixel((i, j))] if inside else '.'
        rows.append(r)
    out[name + '_machine'] = {'c': cols, 'p': rows}
    big = q.convert('RGB').resize((N * 8, N * 8), Image.NEAREST); big.save('/tmp/ic/%s.png' % name)
p = 'www/js/world/citymachine.js'
s = open(p).read()
body = '// PIC_ICON_PX start (made by art-source/background/picbg_icons.py)\nconst PIC_ICON_PX = ' + json.dumps(out, separators=(',', ':')) + ';\n// PIC_ICON_PX end'
s = re.sub(r'// PIC_ICON_PX start.*?// PIC_ICON_PX end', lambda m: body, s, flags=re.S)
open(p, 'w').write(s)
print('ok', len(body))
