# Gold Wing (owner, Dec 3 2026: gold_wing.aseprite + feather.aseprite). Usage: python3 gold_wing_cut.py <project root>
# - gold_wing.aseprite: 6 frames, layer 'wing' (behind the body) -> a strip of the 6 wing frames (all cut to the same box,
#   so each frame keeps its place) = one picture a frame www/assets/items/wings_gold_ase_<0-5>.png, and the spread frame (4th) as the bag icon.
# - feather.aseprite: one feather -> www/assets/items/gold_wing_feather.png (cropped), thrown out by the wing in code.
# The wing's place on the body: his body is 20 px wide at x 30 and the game body 118 body px, so 1 px = 5.9 body px
# and the body's top left is at (30, 30) of his 80 x 80 picture (wear entry in js/wear/goldwingfx.js).
import sys, numpy as np
from PIL import Image

sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
ROOT = sys.argv[1]
import ase_parse as p
def layer(fn, lname, f):
    w, h, dep, fr, layers, cels, pal = p.parse(fn)
    li = [i for i, l in enumerate(layers) if l[0] == lname][0]
    c = [c for c in cels if c[0] == f and c[1] == li][0]
    im = Image.new('RGBA', (w, h))
    im.alpha_composite(Image.frombytes('RGBA', (c[4], c[5]), c[6]), (c[2], c[3]))
    return im, fr
H = ROOT + '/art-source/wear/'
frames = [layer(H + 'gold_wing.aseprite', 'wing', f)[0] for f in range(6)]
boxes = [im.getbbox() for im in frames]
x0 = min(b[0] for b in boxes); y0 = min(b[1] for b in boxes); x1 = max(b[2] for b in boxes); y1 = max(b[3] for b in boxes)
print('box', x0, y0, x1 - x0, y1 - y0)
w, h = x1 - x0, y1 - y0
strip = Image.new('RGBA', (w * 6, h))
for i, im in enumerate(frames):
    strip.paste(im.crop((x0, y0, x1, y1)), (i * w, 0))
for i, im in enumerate(frames):  # one picture a frame: the game picks the frame by the jump, not by the clock
    im.crop((x0, y0, x1, y1)).save(ROOT + '/www/assets/items/wings_gold_ase_%d.png' % i)
# the bag icon: the owner's own single-wing picture (art-source/wear/gold_wing_icon.png, 60 x 60), Dec 3 2026
Image.open(H + 'gold_wing_icon.png').convert('RGBA').save(ROOT + '/www/assets/items/gold_wing_icon.png')
fe, _ = layer(H + 'gold_wing_feather.aseprite', 'Layer 1', 0)
fe = fe.crop(fe.getbbox()); fe.save(ROOT + '/www/assets/items/gold_wing_feather.png'); print('feather', fe.size)

# ---- Fallen Wing (owner, Dec 3 2026: "gawa ka naman ng dark niya yung pang fallen angel"): the same wing and feather
# recoloured dark by luminance: near-black in the shade, dark violet in the middle, a dim cold lilac shine.
import glob, os
def dark(im):
    a = np.asarray(im.convert('RGBA')).astype(float)
    L = (0.3 * a[..., 0] + 0.59 * a[..., 1] + 0.11 * a[..., 2]) / 255
    t = np.clip((L - 0.25) / 0.7, 0, 1)
    t = t ** 1.35
    stops = [(0.0, (6, 5, 10)), (0.45, (26, 20, 40)), (0.8, (66, 52, 92)), (1.0, (140, 124, 172))]
    out = np.zeros_like(a)
    for i in range(3):
        out[..., i] = np.interp(t, [s[0] for s in stops], [s[1][i] for s in stops])
    out[..., 3] = a[..., 3]
    return Image.fromarray(out.astype(np.uint8), 'RGBA')
O = ROOT + '/www/assets/items/'
for f in sorted(glob.glob(O + 'wings_gold_ase_*.png')):
    dark(Image.open(f)).save(f.replace('wings_gold_ase_', 'wings_fallen_ase_'))
dark(Image.open(O + 'gold_wing_icon.png')).save(O + 'fallen_wing_icon.png')  # the same single wing, dark
dark(Image.open(O + 'gold_wing_feather.png')).save(O + 'fallen_wing_feather.png')
