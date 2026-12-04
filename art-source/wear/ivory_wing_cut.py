# Ivory Wings (owner, Dec 4 2026: his sheet of 8 wings, top row = the right wing in 4 frames, bottom row = the left wing in 4
# frames, the bottom row running the other way round). Usage: python3 ivory_wing_cut.py <project root>
# -> www/assets/items/wings_ivory.png: a strip of 6 frames (1 2 3 4 3 2, so the flap goes open and back) of the PAIR, one
# picture a frame, at 1 px per body px (a frame is 460 x 340 body px, the body centre at 230).
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
ROOT = sys.argv[1]
SCALE = float(sys.argv[2]) if len(sys.argv) > 2 else 0.33  # body px per sheet px
sheet = Image.open(ROOT + '/art-source/wear/ivory_wings_sheet.png').convert('RGBA')
a = np.asarray(sheet)[..., 3] > 10
lab, n = ndi.label(ndi.binary_dilation(a, iterations=6))
objs = ndi.find_objects(lab)
assert n == 8, n
items = []
for i, o in enumerate(objs):
    m = (lab[o] == i + 1)
    crop = sheet.crop((o[1].start, o[0].start, o[1].stop, o[0].stop))
    arr = np.asarray(crop).copy()
    arr[..., 3] = np.where(m & (arr[..., 3] > 0), arr[..., 3], 0)  # (nothing of the neighbour wing)
    items.append((o[0].start, o[1].start, Image.fromarray(arr, 'RGBA')))
top = sorted([t for t in items if t[0] < 400], key=lambda t: t[1])      # right wing: frame 1 (folded) .. 4
bot = sorted([t for t in items if t[0] >= 400], key=lambda t: -t[1])    # left wing: frame 1 (folded) .. 4
assert len(top) == 4 and len(bot) == 4
FW, FH, CX, RY, GAP = 460, 340, 230, 210, 18  # frame size, body centre, root height (body px), root distance from the centre
Z = 1  # (Dec 4 2026: 1 px per body px; at 2 the five strips were 5.7 MB and slowed the APK start)
def put(frame, im, root_x, root_y, right):
    s = SCALE * Z
    im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
    # the root: the wing's low inner corner (bottom left of the right wing, bottom right of the left one)
    rx = 0 if right else im.width
    ry = im.height - round(55 * s)
    frame.alpha_composite(im, (round(root_x * Z - rx), round(root_y * Z - ry)))
order = [0, 1, 2, 3, 2, 1]
strip = Image.new('RGBA', (FW * Z * len(order), FH * Z))
for k, f in enumerate(order):
    fr = Image.new('RGBA', (FW * Z, FH * Z))
    put(fr, bot[f][2], CX - GAP, RY, False)
    put(fr, top[f][2], CX + GAP, RY, True)
    strip.paste(fr, (k * FW * Z, 0))
strip.save(ROOT + '/www/assets/items/wings_ivory.png')
print('strip', strip.size, 'bbox', strip.getbbox())

# the cream feather (owner, Dec 4 2026: "lagyan mo ng feather na nakakulay niyang wing"): the gold feather recoloured to the wing's cream
fe = np.asarray(Image.open(ROOT + '/www/assets/items/gold_wing_feather.png').convert('RGBA')).astype(float)
L = (0.3 * fe[..., 0] + 0.59 * fe[..., 1] + 0.11 * fe[..., 2]) / 255
vis = fe[..., 3] > 0
t = np.clip((L - L[vis].min()) / (L[vis].max() - L[vis].min() + 1e-6), 0, 1)
stops = [(0, (150, 118, 78)), (0.45, (226, 200, 148)), (0.8, (250, 240, 198)), (1, (255, 253, 232))]
out = np.zeros_like(fe)
for i in range(3):
    out[..., i] = np.interp(t, [s[0] for s in stops], [s[1][i] for s in stops])
out[..., 3] = fe[..., 3]
Image.fromarray(out.astype(np.uint8), 'RGBA').save(ROOT + '/www/assets/items/ivory_wing_feather.png')

# ---- colour twins (owner, Dec 4 2026: "gawa ka ng dark, green, red at pink"): the strip and the feather recoloured by luminance
# (the outline stays the darkest tone of each colour)
TWINS = {
    'dark': [(0, (6, 5, 10)), (0.45, (26, 20, 40)), (0.8, (66, 52, 92)), (1, (112, 96, 148))],
    'green': [(0, (16, 46, 24)), (0.45, (52, 124, 66)), (0.8, (128, 200, 108)), (1, (222, 250, 190))],
    'red': [(0, (56, 8, 14)), (0.45, (158, 22, 34)), (0.8, (228, 68, 68)), (1, (255, 202, 190))],
    'pink': [(0, (104, 34, 70)), (0.45, (220, 96, 146)), (0.8, (250, 170, 200)), (1, (255, 232, 240))],
}
GAMMA = {'dark': 1.0, 'green': 1.0, 'red': 1.0, 'pink': 1.0}  # (the cream is nearly all light: a gamma darkens the middle)
def recolour(im, stops, gam=1.0):
    a = np.asarray(im.convert('RGBA')).astype(float)
    L = (0.3 * a[..., 0] + 0.59 * a[..., 1] + 0.11 * a[..., 2]) / 255
    t = np.clip((L - 0.74) / 0.24, 0, 1) ** gam  # (the cream is nearly all between 0.85 and 0.97: stretch that)
    out = np.zeros_like(a)
    for i in range(3):
        out[..., i] = np.interp(t, [s[0] for s in stops], [s[1][i] for s in stops])
    out[..., 3] = a[..., 3]
    return Image.fromarray(out.astype(np.uint8), 'RGBA')
OI = ROOT + '/www/assets/items/'
for nm, st in TWINS.items():
    recolour(Image.open(OI + 'wings_ivory.png'), st, GAMMA[nm]).save(OI + 'wings_ivory_%s.png' % nm)
    recolour(Image.open(OI + 'ivory_wing_feather.png'), st, GAMMA[nm]).save(OI + 'ivory_wing_feather_%s.png' % nm)
