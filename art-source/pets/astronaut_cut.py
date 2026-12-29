# Astronaut Hamster pet (owner, Dec 29 2026: astronaut_1.png / astronaut_2.png, "gawin mo rin pet na lumilipad-lipad sa
# paligid, same sa isang hamster"). Two poses of the same paddle (arms / legs). His pictures are big drawings on a clear
# background: the biggest opaque piece is kept (no stray specks); both are cut to the same box (so they line up), shrunk smoothly to FRAME_H px tall and put side by side:
# www/assets/pets/astronaut_hamster.png, frame 0 = astronaut_1, frame 1 = astronaut_2.
# Usage: python3 -I art-source/pets/astronaut_cut.py <project root>
import sys, numpy as np
from PIL import Image
from scipy import ndimage

ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
H = ROOT + '/art-source/pets/astronaut/'
FRAME_H = 120
ims = [np.asarray(Image.open(H + f).convert('RGBA')).astype(np.uint8) for f in ('astronaut_1.png', 'astronaut_2.png')]
masks = []
for a in ims:
    fg = a[..., 3] > 128  # (his pictures come with a clear background)
    fg = ndimage.binary_opening(fg, iterations=2)  # (stray specks)
    lab2, n2 = ndimage.label(fg)  # only the biggest piece: the hamster (no faint marks on the white)
    if n2 > 1:
        sizes = ndimage.sum(fg, lab2, range(1, n2 + 1))
        fg = lab2 == (1 + int(np.argmax(sizes)))
    fg = ndimage.binary_fill_holes(fg)
    masks.append(fg)
ys = np.where(masks[0].any(1) | masks[1].any(1))[0]
xs = np.where(masks[0].any(0) | masks[1].any(0))[0]
x0, x1, y0, y1 = xs[0], xs[-1] + 1, ys[0], ys[-1] + 1
frames = []
for a, m in zip(ims, masks):
    b = a.copy()
    b[..., 3] = np.where(m, a[..., 3], 0)
    im = Image.fromarray(b[y0:y1, x0:x1], 'RGBA')
    w = round(im.width * FRAME_H / im.height)
    # (premultiplied shrink, so no white fringe from the cut-away background)
    pm = np.asarray(im).astype(float)
    pm[..., :3] *= pm[..., 3:] / 255
    sm = np.asarray(Image.fromarray(pm.astype(np.uint8), 'RGBA').resize((w, FRAME_H), Image.LANCZOS)).astype(float)
    al = sm[..., 3:]
    sm[..., :3] = np.where(al > 0, sm[..., :3] * 255 / np.maximum(al, 1), 0)
    frames.append(Image.fromarray(np.clip(sm, 0, 255).astype(np.uint8), 'RGBA'))
w = frames[0].width
strip = Image.new('RGBA', (w * 2, FRAME_H))
for k, f in enumerate(frames):
    strip.paste(f, (k * w, 0))
strip.save(ROOT + '/www/assets/pets/astronaut_hamster.png')
print('frame', w, FRAME_H)
