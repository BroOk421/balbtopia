# (owner, Dec 10 2026: invisible.aseprite, its layers mouth / nose / eyes / eyebrows only: "add mo rin yung invisible pero
# nakakapag break parin at hawak yung tools pero walang kamay at katawan paa, same parin ... pag wearable ng gamit like
# damit, wings, rides") -> www/assets/wear/invisible_body/:
#   face.png  his face layers fitted on the body frame like every pixel piece (198 x 215: the 118 frame + 40 px each
#             side): wear/invisible.js keeps the frame's own pixels there (so blinking / the face still change), the
#             rest of the bare body goes
#   icon.png  his face at 1 px (not used since it became the Invisible Ring, which has a ring icon)
# Run: python3 art-source/wear/invisible_cut.py <project root>
import sys, os
import numpy as np
from PIL import Image
ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
src = open(os.path.join(ROOT, 'art-source/wear/pixelwear_cut.py')).read().split('ONLY = set(sys.argv[2:])')[0]
sys.argv = ['pixelwear_cut.py', ROOT]
exec(src)  # its readers, align() and fit() (the bare body 'look' and the frame layout)
frames, L = read_frames(SRC + 'blank/invisible.aseprite')
cels = dict(frames[0])
FL = [n for n in ('eyes', 'mouth', 'nose', 'eyebrows') if n in cels]
Fm = np.any([cels[n][..., 3] > 0 for n in FL], axis=0)
Dm = np.any([look[n][..., 3] > 0 for n in FL], axis=0)
H0, W0 = Dm.shape
_, oy, ox = max((np.sum(Fm[y:y + H0, x:x + W0] & Dm) - np.sum(Fm[y:y + H0, x:x + W0] ^ Dm), y, x)
                for y in range(Fm.shape[0] - H0 + 1) for x in range(Fm.shape[1] - W0 + 1))
face = flat({n: cels[n] for n in FL}, [(n, True) for n in FL])[oy:oy + H0, ox:ox + W0]
print('face at', ox, oy, 'differs from the default face by', int(np.sum(Fm[oy:oy + H0, ox:ox + W0] ^ Dm)), 'px')
d = OUT + 'invisible_body'
os.makedirs(d, exist_ok=True)
Image.fromarray(fit(face)).save(d + '/face.png')
ys, xs = np.where(face[..., 3] > 0)
Image.fromarray(face[ys.min():ys.max() + 1, xs.min():xs.max() + 1][:, ::-1]).save(d + '/icon.png')
