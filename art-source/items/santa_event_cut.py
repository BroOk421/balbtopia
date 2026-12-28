# The Santa event's pictures (Dec 28 2026, owner's santa/santa-gift.ase and santa/santa_medyas.ase):
#  assets/items/santa_gifts.png    the 6 presents of santa-gift.ase side by side (each in a GW x GH cell, bottom-centred)
#  assets/items/santa_stocking.png the stocking (32 x 32), Santa's Stocking and the Santa Sock
# Run: python3 -I art-source/items/santa_event_cut.py (from the project folder)
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from ase_read import read, flat
import numpy as np
from PIL import Image
from collections import deque

OUT = os.path.join(HERE, '..', '..', 'www', 'assets', 'items')

def blobs(a):
    """connected groups of opaque pixels (8-way): [(x0, y0, x1, y1, n)]"""
    h, w = a.shape[:2]
    seen = np.zeros((h, w), bool)
    out = []
    for y in range(h):
        for x in range(w):
            if a[y, x, 3] == 0 or seen[y, x]:
                continue
            q = deque([(y, x)]); seen[y, x] = True
            xs, ys = [], []
            while q:
                cy, cx = q.popleft(); xs.append(cx); ys.append(cy)
                for dy in (-1, 0, 1):
                    for dx in (-1, 0, 1):
                        ny, nx = cy + dy, cx + dx
                        if 0 <= ny < h and 0 <= nx < w and not seen[ny, nx] and a[ny, nx, 3]:
                            seen[ny, nx] = True; q.append((ny, nx))
            out.append((min(xs), min(ys), max(xs), max(ys), len(xs)))
    return out

g = np.array(flat(read(os.path.join(HERE, 'santa', 'santa-gift.ase')), 0))
# the presents are the big groups (the confetti bits are small)
gifts = [b for b in blobs(g) if b[4] > 40]
gifts.sort(key=lambda b: (b[1] // 12, b[0]))
GW = max(b[2] - b[0] + 1 for b in gifts)
GH = max(b[3] - b[1] + 1 for b in gifts)
sheet = Image.new('RGBA', (GW * len(gifts), GH))
for k, (x0, y0, x1, y1, n) in enumerate(gifts):
    piece = Image.fromarray(g[y0:y1 + 1, x0:x1 + 1])
    sheet.paste(piece, (k * GW + (GW - piece.width) // 2, GH - piece.height))
sheet.save(os.path.join(OUT, 'santa_gifts.png'))
print('gifts', len(gifts), 'cell', GW, GH)
s = np.array(flat(read(os.path.join(HERE, 'santa', 'santa_medyas.ase')), 0))
Image.fromarray(s).save(os.path.join(OUT, 'santa_stocking.png'))
print('stocking', s.shape)
