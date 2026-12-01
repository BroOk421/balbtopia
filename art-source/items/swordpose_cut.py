# (owner, Dec 1 2026) the Silver Blade / Prism Blade poses: silver_blade_sword_idle / silver_blade_sword_break /
# prism_blade_sword_break .aseprite (50 x 35; the body is the game's own standing body, 9 columns right of where
# default_look has it, arms down). Only the sword's own layers are used, the game draws the body:
#  - <x>_sheath.png: the 'back' layer (the scabbard on the back; idle: with the sword in it) - drawn BEHIND the body
#  - <x>_break.png: the sword in the hand while breaking ('sword', + 'effects' / 'another aura' for the prism, with
#    their layer opacity), every frame side by side - drawn under the front sleeve (his layer order)
# Writes www/assets/items/sb_sheath_idle.png, sb_sheath_empty.png, sb_break.png, pb_sheath_empty.png, pb_break.png.
# Usage: python3 art-source/items/swordpose_cut.py <root>
import sys, os
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ase_read import read, flat  # (generic .aseprite reader: frames x layers, linked cels, opacities)

ROOT = sys.argv[1]
SRC = ROOT + '/art-source/items/held/'
OUT = ROOT + '/www/assets/items/'


def sheet(f, layers, name):
    A = read(SRC + f + '.aseprite')
    for l in A['layers']:
        l['vis'] = True  # (idle's 'sword' layer is hidden in his file; only the layers asked for are used anyway)
    frames = [flat(A, i, only=layers) for i in range(len(A['frames']))]
    Image.fromarray(np.concatenate(frames, axis=1)).save(OUT + name)
    print(name, len(frames), 'frames', A['W'], 'x', A['H'])


sheet('silver_blade_sword_idle', ['back'], 'sb_sheath_idle.png')
sheet('silver_blade_sword_break', ['back'], 'sb_sheath_empty.png')
sheet('silver_blade_sword_break', ['sword'], 'sb_break.png')
sheet('prism_blade_sword_break', ['back'], 'pb_sheath_empty.png')
sheet('prism_blade_sword_break', ['effects', 'sword', 'another aura'], 'pb_break.png')
