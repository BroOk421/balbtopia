# (Dec 2 2026) the owner's red-car.aseprite (70 x 50, 3 frames of 100 ms: the character sitting in a red convertible,
# only the head and the front hand on the wheel showing; frame 1 = standing still, 1-3 = driving). Like aseride_cut.py
# (the sitting body is drawn by the game; only the car comes from his file) but every frame:
#   ride_red_car_front.png = 'car' + 'tires' + 'light' where they still show in his picture (his 'sleeve right' is over
#                            the car: left out there, so the rider's own front sleeve shows), frames side by side
#   ride_red_car_back.png  = (nothing of the car is under the body: an empty sheet the same size)
#   ride_red_car_icon.png  = his whole frame 1, cropped, mirrored (faces right like the other icons)
# Prints bx / by (the 32 x 35 sit body's top-left in his file) and low / high for aserides.js ASE_RIDES.
import os, sys, json
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..', '..')
sys.path.insert(0, os.path.join(ROOT, 'art-source', 'items'))
import ase_read as A
OUT = os.path.join(ROOT, 'www', 'assets', 'rides')
RIDE = ['car', 'tires', 'light']
# (Dec 2 2026 aa) his updated red car and a black one, the same layers
CARS = {'red-car': 'ride_red_car', 'black-car': 'ride_black_car'}
s = A.read(os.path.join(ROOT, 'art-source', 'character', 'sit_look.aseprite'))
sitm = A.flat(s, 0)[..., 3] > 0
sitm = sitm[:35, :32]
for FILE, ID in CARS.items():
  r = A.read(os.path.join(HERE, FILE + '.aseprite'))
  W, H, N = r['W'], r['H'], len(r['frames'])
  names = [l['name'] for l in r['layers'] if l['vis']]
  body = [nm for nm in names if nm not in RIDE]
  front = np.zeros((H, W * N, 4), np.uint8)
  meta = None
  for f in range(N):
      cel = {nm: A.flat(r, f, only=[nm]) for nm in names}
      bm = np.zeros((H, W), bool)
      for nm in body:
          bm |= cel[nm][..., 3] > 0
      if meta is None:
          best = max(((np.sum(bm[y:y + 35, x:x + 32] & sitm) - np.sum(bm[y:y + 35, x:x + 32] ^ sitm), x, y)
                      for y in range(H - 34) for x in range(W - 31)))
          _, bx, by = best
      top = np.full((H, W), -1)
      for i, nm in enumerate(names):
          if nm == 'sleeve right':
              continue  # (underHand, Dec 2 2026 x2: the car goes under the rider's front hand: keep it whole there)
          top[cel[nm][..., 3] > 0] = i
      # (Dec 2 2026 y2, owner: "sira yung nasa harap ng kotse nawala yung sa ilaw") the ride layers BLENDED in his order
      # (the see-through headlight glow over the lamp), not each pixel replaced by the top layer's
      fr = A.flat(r, f, only=RIDE)
      front[:, f * W:(f + 1) * W] = fr
      if meta is None:
          allm = (fr[..., 3] > 0) | bm
          ys = np.where(allm.any(axis=1))[0]
          meta = {'w': W, 'h': H, 'bx': int(bx), 'by': int(by), 'low': int(ys.max()), 'high': int(ys.min()), 'frames': N}
          ic = A.flat(r, 0)
          yy, xx = np.where(ic[..., 3] > 0)
          Image.fromarray(ic[yy.min():yy.max() + 1, xx.min():xx.max() + 1][:, ::-1]).save(os.path.join(OUT, ID + '_icon.png'))
  Image.fromarray(front).save(os.path.join(OUT, ID + '_front.png'))
  Image.fromarray(np.zeros((H, W * N, 4), np.uint8)).save(os.path.join(OUT, ID + '_back.png'))
  print(ID, json.dumps(meta), 'fit', best[0], 'of', int(sitm.sum()))
