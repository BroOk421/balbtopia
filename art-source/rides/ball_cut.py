# (Dec 2 2026) the owner's ball_rides.aseprite (50 x 50: the standing body on a beach ball). The game draws the rider
# (standing, like the skateboards) and the ball (items/ballride.js, turned as it rolls). -> www/assets/rides/
#   ride_beach_ball_board.png = the 'ball' layer cropped to the ball (19 x 19)
#   ride_beach_ball_icon.png  = his whole picture cropped, mirrored (faces right like the other icons)
# Prints the lift (rows from the body's soles down to the ball's bottom) and the ball's size.
import os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..', '..')
sys.path.insert(0, os.path.join(ROOT, 'art-source', 'items'))
import ase_read as A
OUT = os.path.join(ROOT, 'www', 'assets', 'rides')
r = A.read(os.path.join(HERE, 'ball_rides.aseprite'))
ball = A.flat(r, 0, only=['ball'])
ys, xs = np.nonzero(ball[..., 3] > 0)
# (owner: "i perfect circle mo nga yan na pixel") a perfect pixel circle of the same size: pixels outside it cleared, the
# empty ones inside filled with the nearest drawn colour (the stripes run on to the edge)
bb = ball[ys.min():ys.max() + 1, xs.min():xs.max() + 1].copy()
n = bb.shape[0]
c = (n - 1) / 2
yy, xx = np.mgrid[0:n, 0:n]
circ = (xx - c) ** 2 + (yy - c) ** 2 <= (n / 2) ** 2 - 0.5
have = bb[..., 3] > 0
py, px = np.nonzero(have)
out = np.zeros_like(bb)
for y, x in zip(*np.nonzero(circ)):
    if have[y, x]:
        out[y, x] = bb[y, x]
    else:
        i = np.argmin((py - y) ** 2 + (px - x) ** 2)
        out[y, x] = bb[py[i], px[i]]
# (owner: "medyo lakihan mo yung pixel niya para detailed at i resize mo kasing laki lang ng pinasa ko") the picture is
# made at DETAIL x his resolution (the same size in the game, finer pixels): his ball's stripes are wedges round its
# white middle, so each fine pixel takes the colour his ball has at the same ANGLE from the middle (read at 2/3 of the
# radius), the white middle a round dot of his size, all inside a perfect pixel circle
DETAIL = 2
N = n * DETAIL
C = (N - 1) / 2
fine = np.zeros((N, N, 4), np.uint8)
# the stripes meet at his white spot (not the ball's middle: it is seen a little from above)
wm = (out[..., :3].astype(int).sum(axis=2) > 700) & (out[..., 3] > 0)
wy_, wx_ = np.nonzero(wm)
hx, hy = wx_.mean(), wy_.mean()  # his pixels
mid = out[int(round(hy)), int(round(hx))].copy()
HX, HY = (hx + 0.5) * DETAIL - 0.5, (hy + 0.5) * DETAIL - 0.5
wr = np.sqrt(len(wy_) / np.pi) * DETAIL * 0.9  # the white spot's radius in fine pixels
for y in range(N):
    for x in range(N):
        if (x - C) ** 2 + (y - C) ** 2 > (N / 2) ** 2 - 0.5 * DETAIL:
            continue
        dx, dy = x - HX, y - HY
        if dx * dx + dy * dy <= wr * wr:
            fine[y, x] = mid
            continue
        # walk out from his white spot along this direction to the first coloured (not white) pixel of his ball
        a = np.arctan2(dy, dx)
        col = None
        for t in np.arange(1.5, n, 0.5):
            sx, sy = int(round(hx + np.cos(a) * t)), int(round(hy + np.sin(a) * t))
            if not (0 <= sx < n and 0 <= sy < n) or out[sy, sx, 3] == 0:
                break
            if not wm[sy, sx]:
                col = out[sy, sx]
                if t >= 3:
                    break
        fine[y, x] = col if col is not None else out[min(n - 1, int(y / DETAIL)), min(n - 1, int(x / DETAIL))]
Image.fromarray(fine).save(os.path.join(OUT, 'ride_beach_ball_board.png'))
body = A.flat(r, 0, only=['shape'])
by, bx = np.nonzero(body[..., 3] > 0)
whole = A.flat(r, 0)
wy, wx = np.nonzero(whole[..., 3] > 0)
Image.fromarray(whole[wy.min():wy.max() + 1, wx.min():wx.max() + 1][:, ::-1]).save(os.path.join(OUT, 'ride_beach_ball_icon.png'))
print('lift', int(ys.max() - by.max()), 'ball', int(xs.max() - xs.min() + 1), 'x', int(ys.max() - ys.min() + 1),
      'ball middle - body middle (cols)', (xs.min() + xs.max()) / 2 - (bx.min() + bx.max()) / 2)
