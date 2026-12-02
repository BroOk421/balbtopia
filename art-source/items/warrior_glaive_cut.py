# (Dec 2 2026) the owner's "ikawnamagpangalan.aseprite" (40 x 40: his standing body moved +8 cols / +3 rows from the
# usual 32 x 35 file, holding a long glaive at the hip, blade forward) -> www/assets/items/warrior_glaive_hold.png:
# the 'spear' layer only, 40 x 40. items/glaive.js draws it over the front hand (named Warrior Glaive by Claude).
import os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ase_read as A
HERE = os.path.dirname(os.path.abspath(__file__))
r = A.read(os.path.join(HERE, 'warrior_glaive.aseprite'))
Image.fromarray(A.flat(r, 0, only=['spear'])).save(os.path.join(HERE, '..', '..', 'www', 'assets', 'items', 'warrior_glaive_hold.png'))
print('ok', r['W'], r['H'])
