# Void Cleaver flying slash (owner, Dec 8 2026: his new void-cleaver-break-effect.aseprite, saved here as
# held/void-cleaver-slash.aseprite: 2 frames of 50 x 50, layers 'Layer 1', 'shadow' (opacity 150), 'light'): each frame
# with its layers laid over each other (their opacity kept), side by side -> www/assets/items/void_cleaver_slash.png
# for items/vcbreak.js. It faces right (mirrored in the game when the player faces left).
#   Run:  python3 art-source/items/vcslash_cut.py <project root>
import sys
import numpy as np
from PIL import Image
ROOT = sys.argv[1]
sys.argv = [sys.argv[0], ROOT]
src = open(ROOT + '/art-source/items/pxsword_cut.py').read()
exec(src[:src.index('ITEMS = [')])
frames, L = read(ROOT + '/art-source/items/held/void-cleaver-slash.aseprite')
H, W = np.asarray(frames[0][L[0][0]]).shape[:2]
sheet = Image.new('RGBA', (W * len(frames), H), (0, 0, 0, 0))
for k, f in enumerate(frames):
    pic = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for n, vis, op in L:
        if vis and n in f:
            a = np.asarray(f[n]).astype(np.float64)
            a[..., 3] *= op / 255
            pic = Image.alpha_composite(pic, Image.fromarray(a.round().astype(np.uint8)))
    sheet.paste(pic, (k * W, 0))
sheet.save(ROOT + '/www/assets/items/void_cleaver_slash.png')
print('void_cleaver_slash.png', len(frames), 'frames of', W, 'x', H)
