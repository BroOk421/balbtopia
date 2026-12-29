# Fireworks (owner, Dec 29 2026: fireworks.png, "add mo sa game, iba-iba kulay, may red, green at blue, clickable:
# kapag click mag-fireworks pataas sabay sabog pa-pixel"). His picture is one rocket lying at 45 degrees (nose up and
# right) on a clear background. It is stood upright (turned 45 degrees left), cut to its box and shrunk smoothly to
# H px tall; the green and blue ones are the red one with its red turned green / blue (the gold stripes, stars, fuse
# and spark stay). Writes www/assets/items/firework_<red|green|blue>.png (one upright rocket each).
# Usage: python3 -I art-source/blocks/fireworks_cut.py <project root>
import sys, colorsys, numpy as np
from PIL import Image

ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
H = 64
im = Image.open(ROOT + '/art-source/blocks/fireworks/fireworks.png').convert('RGBA')
im = im.rotate(45, resample=Image.BICUBIC, expand=True)
a = np.asarray(im)
ys, xs = np.where(a[..., 3] > 40)
im = im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
w = max(1, round(im.width * H / im.height))
# premultiplied shrink (no dark fringe from the clear background)
pm = np.asarray(im).astype(float)
pm[..., :3] *= pm[..., 3:] / 255
sm = np.asarray(Image.fromarray(pm.astype(np.uint8), 'RGBA').resize((w, H), Image.LANCZOS)).astype(float)
al = sm[..., 3:]
sm[..., :3] = np.where(al > 0, sm[..., :3] * 255 / np.maximum(al, 1), 0)
red = np.clip(sm, 0, 255).astype(np.uint8)


def recolour(arr, hue):
    out = arr.copy()
    f = arr[..., :3].astype(float) / 255
    for j in range(arr.shape[0]):
        for i in range(arr.shape[1]):
            if arr[j, i, 3] == 0:
                continue
            h, s, v = colorsys.rgb_to_hsv(*f[j, i])
            if s > 0.35 and (h < 0.045 or h > 0.93):  # the red parts
                r, g, b = colorsys.hsv_to_rgb(hue, s, v)
                out[j, i, :3] = [round(r * 255), round(g * 255), round(b * 255)]
    return out


for name, arr in (('red', red), ('green', recolour(red, 0.33)), ('blue', recolour(red, 0.6))):
    Image.fromarray(arr, 'RGBA').save(ROOT + '/www/assets/items/firework_%s.png' % name)
print('rocket', w, H)
