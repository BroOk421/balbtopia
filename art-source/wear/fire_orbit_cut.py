# Fire Orbit art (owner, Dec 9 2026: effects.zip, folders 2 / 4 / 5 / 6 = pink / green / blue / red fire, 30 frames of
# 16 x 16 each, moving right). Run: python3 fire_orbit_cut.py <unzipped effects folder> <www/assets/items>
import sys, os
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
COL = {'2': 'pink', '4': 'green', '5': 'blue', '6': 'red'}
for d, name in COL.items():
    strip = Image.new('RGBA', (16 * 30, 16))
    for k in range(30):
        strip.alpha_composite(Image.open(os.path.join(src, d, '%d.png' % (k + 1))).convert('RGBA'), (16 * k, 0))
    strip.save(os.path.join(out, 'fire_orbit_%s.png' % name))
# icons: the two fires of each item, one up-left, one down-right, on 32 x 32
for item, (a, b) in {'blaze_orbit': ('5', '6'), 'spirit_orbit': ('2', '4')}.items():
    ic = Image.new('RGBA', (32, 32))
    ic.alpha_composite(Image.open(os.path.join(src, a, '1.png')).convert('RGBA'), (2, 3))
    ic.alpha_composite(Image.open(os.path.join(src, b, '16.png')).convert('RGBA').transpose(Image.FLIP_LEFT_RIGHT), (14, 13))
    ic.save(os.path.join(out, '%s_icon.png' % item))
