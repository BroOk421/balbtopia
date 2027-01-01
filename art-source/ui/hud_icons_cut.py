# HUD icons (Jan 1 2027), each the button itself (no box round it):
#  - from the owner's Aseprite files: the Balb Diary book (diary_book.ase), the Emotes face (emotes_face.aseprite),
#    cropped to the drawing;
#  - from his big pictures (hud_src/*.png, 1024 px "pixel art" on white): mic (voice), shop, message (chat), news, battlepass (Balb Pass), gift (Starter Week):
#    the white round them taken away (flood from the edges, so white inside the drawing stays), cropped, brought down
#    to a real pixel size (HUD_PX tall, box filter), alpha made hard and the colours cut to 32 so it stays crisp.
# -> www/assets/ui/hud_<name>.png. Run from the repo root: python3 art-source/ui/hud_icons_cut.py
import sys
sys.path.insert(0, 'art-source/items')
import ase_read as A
import numpy as np
from PIL import Image
from collections import deque
for src, out in (('art-source/ui/diary_book.ase', 'diary'), ('art-source/ui/emotes_face.aseprite', 'emotes')):
    a = A.read(src)
    im = Image.fromarray(A.flat(a, 0))
    im = im.crop(im.getbbox())
    im.save('www/assets/ui/hud_%s.png' % out)
    print(out, im.size)
HUD_PX = {'mic': 30, 'shop': 28, 'message': 26, 'news': 26, 'battlepass': 26, 'gift': 30}
for name, H in HUD_PX.items():
    src = np.asarray(Image.open('art-source/ui/hud_src/%s.png' % name).convert('RGBA')).astype(int)
    rgb, a0 = src[..., :3], src[..., 3]
    h, w, _ = rgb.shape
    # (his files are see-through already; a white backdrop, if any, is taken away too)
    white = (a0 < 128) | (rgb.min(axis=2) > 225)
    bgm = np.zeros((h, w), bool)
    q = deque([(0, x) for x in range(w)] + [(h - 1, x) for x in range(w)] + [(y, 0) for y in range(h)] + [(y, w - 1) for y in range(h)])
    while q:
        y, x = q.popleft()
        if y < 0 or x < 0 or y >= h or x >= w or bgm[y, x] or not white[y, x]:
            continue
        bgm[y, x] = True
        q.extend(((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)))
    rgba = np.dstack([rgb, np.where(bgm, 0, 255)]).astype(np.uint8)
    im = Image.fromarray(rgba, 'RGBA')
    im = im.crop(im.getbbox())
    W = round(im.width * H / im.height)
    sm = im.resize((W, H), Image.BOX)
    a = np.asarray(sm).copy()
    a[..., 3] = np.where(a[..., 3] >= 128, 255, 0)
    sm = Image.fromarray(a, 'RGBA')
    q8 = sm.convert('RGB').quantize(colors=32, method=Image.MEDIANCUT, dither=Image.NONE).convert('RGB')
    out = Image.merge('RGBA', (*q8.split(), sm.split()[3]))
    out.save('www/assets/ui/hud_%s.png' % name)
    print(name, out.size)
