# Gold Wing / Fallen Wing, the owner's second drawing (Dec 29 2026: gold_wing2_src.png, "ipalit mo sa gold wing, gawa
# ka ng sa fallen wing ... yung feather na nasa baba yan yung effects"). Usage: python3 gold_wing2_cut.py <project root>
# - The picture is pixel art blown up ~7.37x: three poses of the RIGHT wing (lowered, half up, up) and a feather.
# - Each wing is brought down to POSE_PX source px a pixel (2 of his pixels = 1 of ours, so the pair is about as big
#   as the first Gold Wing), the colour of a pixel = the average of its opaque source pixels, alpha cut at half.
# - A frame = the pose and its mirror (the left wing), the wing roots (the leftmost point of each right wing) put at
#   the same spot every frame, GAP px either side of the middle. 6 frames for the jump: lowered small, lowered, half,
#   up, up, up (goldwingfx.js plays 0-5 and holds 5).
# - www/assets/items/radiant_wing_<0-5>.png, radiant_wing_feather.png, radiant_wing_icon.png (the raised wing alone)
#   (new names Dec 29 2026: the old names stayed in the browsers' caches);
#   the Fallen Wing's: the same recoloured dark (as gold_wing_cut.py did).
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage

ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
SRC = ROOT + '/art-source/wear/gold_wing2_src.png'
OUT = ROOT + '/www/assets/items/'
PX = 7.37  # his pixel, in source px
POSE_PX = PX * 2  # our wing pixel
FEATHER_PX = PX  # the feather keeps his pixels
GAP = 1

a = np.asarray(Image.open(SRC).convert('RGBA')).astype(float)
lab, n = ndimage.label(a[..., 3] > 100)
objs = [(i + 1, o) for i, o in enumerate(ndimage.find_objects(lab)) if (lab[o] == i + 1).sum() > 5000]
# the wings by x (lowered, half, up), the feather = the one lowest down
objs.sort(key=lambda t: t[1][0].start)
feather = objs[-1]
wings = sorted(objs[:-1], key=lambda t: t[1][1].start)


def shrink(idx, sl, step):
    """the object brought down to `step` source px a pixel"""
    y0, y1, x0, x1 = sl[0].start, sl[0].stop, sl[1].start, sl[1].stop
    sub = a[y0:y1, x0:x1].copy()
    sub[lab[y0:y1, x0:x1] != idx] = 0
    w, h = int(np.ceil((x1 - x0) / step)), int(np.ceil((y1 - y0) / step))
    out = np.zeros((h, w, 4), np.uint8)
    for j in range(h):
        for i in range(w):
            c = sub[int(j * step):int((j + 1) * step), int(i * step):int((i + 1) * step)]
            al = c[..., 3] > 100
            if al.sum() * 2 < al.size:
                continue
            out[j, i, :3] = c[al][:, :3].mean(0)
            out[j, i, 3] = 255
    return Image.fromarray(out, 'RGBA')


poses = [shrink(i, sl, POSE_PX) for i, sl in wings]
for p in poses:
    print('pose', p.size)


def root(im):
    """the wing's root: the leftmost opaque column, its middle row"""
    al = np.asarray(im)[..., 3] > 0
    xs = np.where(al.any(0))[0]
    x = xs[0]
    ys = np.where(al[:, x:x + 2].any(1))[0]
    return x, int(ys.mean())


def frame(im, scale=1.0):
    if scale != 1.0:
        im = im.resize((max(1, round(im.width * scale)), max(1, round(im.height * scale))), Image.NEAREST)
    return im


seq = [(0, 0.8), (0, 1.0), (1, 1.0), (2, 1.0), (2, 1.0), (2, 1.0)]
pics = [frame(poses[k], s) for k, s in seq]
# (owner, Dec 29 2026: "lagay ka pa ng sa ilalim na maliit na pakpak, naka-bend lang ng konti left at right") a small
# pair under the big one: the same pose at half size (4 of his pixels a pixel), turned SMALL_TURN degrees so its tip
# leans out and down, its root SMALL_DROP px under the big wing's root and SMALL_IN px nearer the middle
SMALL_TURN, SMALL_DROP, SMALL_IN, SMALL_STEP = -48, 9, 0, 1.4  # (Dec 29: bigger and higher: was half size, 11 px down)
# (owner, later: "naging pixellated ... liitan mo lang yung size, wag sa pixel, gamit code") the small pair is drawn in
# code now (goldwingfx.js: the big wing scaled down): SMALL = False leaves it out of the pictures
SMALL = False
small_poses = [shrink(i, sl, POSE_PX * SMALL_STEP) for i, sl in wings]
smalls = [small_poses[k].rotate(SMALL_TURN, resample=Image.NEAREST, expand=True) for k, s in seq]
smalls = [sm.crop(sm.getbbox()) for sm in smalls]
# one box for every frame: the big root at (MID + GAP, above)
rs = [root(p) for p in pics]
srs = [root(p) for p in smalls]
right = max(p.width - r[0] for p, r in zip(pics, rs))
above = max(r[1] for r in rs)
below = max(p.height - r[1] for p, r in zip(pics, rs))
if SMALL:
    right = max(right, max(p.width - r[0] - SMALL_IN for p, r in zip(smalls, srs)))
    below = max(below, max(SMALL_DROP + p.height - r[1] for p, r in zip(smalls, srs)))
W = 2 * (GAP + right)
H = above + below
MID = W // 2
print('frame box', W, H, 'root row', above)
print('JS strip (1 px = 6 body px, root at body y 86): x %.1f, y %.1f, w %.1f, h %.1f' % (59 - W / 2 * 6, 86 - above * 6, W * 6, H * 6))
for k, (p, r, sm, sr) in enumerate(zip(pics, rs, smalls, srs)):
    f = Image.new('RGBA', (W, H))
    for im, (rx, ry), ox, oy in ((sm, sr, -SMALL_IN, SMALL_DROP), (p, r, 0, 0))[0 if SMALL else 1:]:  # the small pair first (behind)
        f.alpha_composite(im, (MID + GAP + ox - rx, above + oy - ry))
        f.alpha_composite(im.transpose(Image.FLIP_LEFT_RIGHT), (MID - GAP - ox - (im.width - rx), above + oy - ry))
    f.save(OUT + 'radiant_wing_%d.png' % k)
icon = poses[2].crop(poses[2].getbbox())
icon.save(OUT + 'radiant_wing_icon.png')
fe = shrink(feather[0], feather[1], FEATHER_PX)
fe = fe.crop(fe.getbbox())
fe.save(OUT + 'radiant_wing_feather.png')
print('feather', fe.size, 'icon', icon.size)


# the Fallen Wing: the same, dark (gold_wing_cut.py's recolour)
def dark(im):
    a = np.asarray(im.convert('RGBA')).astype(float)
    L = (0.3 * a[..., 0] + 0.59 * a[..., 1] + 0.11 * a[..., 2]) / 255
    t = np.clip((L - 0.25) / 0.7, 0, 1) ** 1.35
    stops = [(0.0, (6, 5, 10)), (0.45, (26, 20, 40)), (0.8, (66, 52, 92)), (1.0, (140, 124, 172))]
    out = np.zeros_like(a)
    for i in range(3):
        out[..., i] = np.interp(t, [s[0] for s in stops], [s[1][i] for s in stops])
    out[..., 3] = a[..., 3]
    return Image.fromarray(out.astype(np.uint8), 'RGBA')


for k in range(6):
    dark(Image.open(OUT + 'radiant_wing_%d.png' % k)).save(OUT + 'fallen_radiant_wing_%d.png' % k)
dark(Image.open(OUT + 'radiant_wing_icon.png')).save(OUT + 'fallen_radiant_wing_icon.png')
dark(Image.open(OUT + 'radiant_wing_feather.png')).save(OUT + 'fallen_radiant_wing_feather.png')


# (owner, Dec 29 2026: "gawa ka pa ng isang wing na color black, pure black") the Void Wings: the same, pure black
# (one flat black: the shape only)
def black(im):
    a = np.asarray(im.convert('RGBA')).astype(float)
    L = (0.3 * a[..., 0] + 0.59 * a[..., 1] + 0.11 * a[..., 2]) / 255
    t = np.clip((L - 0.25) / 0.7, 0, 1) ** 1.35
    # (owner: "hindi na kita yung guhit sa loob ng wing, buong wing is black") one flat black, no lines inside
    stops = [(0.0, (6, 6, 7)), (1.0, (6, 6, 7))]
    out = np.zeros_like(a)
    for i in range(3):
        out[..., i] = np.interp(t, [s[0] for s in stops], [s[1][i] for s in stops])
    out[..., 3] = a[..., 3]
    return Image.fromarray(out.astype(np.uint8), 'RGBA')


for k in range(6):
    black(Image.open(OUT + 'radiant_wing_%d.png' % k)).save(OUT + 'void_wing_%d.png' % k)
black(Image.open(OUT + 'radiant_wing_icon.png')).save(OUT + 'void_wing_icon.png')
black(Image.open(OUT + 'radiant_wing_feather.png')).save(OUT + 'void_wing_feather.png')


# (owner, Dec 29 2026: "yung gold gawin mo na lang din na light, puro light lang din") the Radiant Wings flat too, like
# the Void Wings: one very light gold (#fff8d6), no lines inside. Done LAST: the Fallen / Void pictures above are made from the
# radiant pictures with their lines.
def light(im):
    a = np.asarray(im.convert('RGBA')).astype(float)
    out = np.zeros_like(a)
    out[..., 0], out[..., 1], out[..., 2] = 255, 248, 214
    out[..., 3] = a[..., 3]
    return Image.fromarray(out.astype(np.uint8), 'RGBA')


for k in range(6):
    light(Image.open(OUT + 'radiant_wing_%d.png' % k)).save(OUT + 'radiant_wing_%d.png' % k)
light(Image.open(OUT + 'radiant_wing_icon.png')).save(OUT + 'radiant_wing_icon.png')
light(Image.open(OUT + 'radiant_wing_feather.png')).save(OUT + 'radiant_wing_feather.png')
