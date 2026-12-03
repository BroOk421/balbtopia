# (owner, Dec 1 2026) skateboard-idle / skateboard-run / fire-skateboard / flying-skateboard .aseprite: the character
# STANDING with a skateboard. The body in these files is the game's own standing body (default_look's silhouette),
# moved up in the file (it stands on the board), so the game draws the rider itself (his own skin, clothes, hair,
# held tool) and only the board layers come from here (items/skaterides.js):
#  - <id>_board.png: the board layers ('skating', + 'glow' for the fire board) every frame side by side, at the file's
#    own place (32 x 35 per frame: its bottom row = the ground)
#  - ride_skateboard_held.png: skateboard-idle's 'skateboard' layer (the board carried at the hip, under the front
#    sleeve), moved so the body is where default_look has it (the character stands on the ground)
#  - <id>_icon.png: his whole picture, cut to what is drawn, mirrored (the game shows his pictures facing right)
# Prints `lift` (rows the body is moved up in the file) for skaterides.js.
# Usage: python3 art-source/rides/skate_cut.py <root>
import sys, os, struct, zlib, json
import numpy as np
from PIL import Image

ROOT = sys.argv[1]
SRC = ROOT + '/art-source/rides/'
OUT = ROOT + '/www/assets/rides/'
# file -> (id, board layers)
FILES = {
    'skateboard-run': ('ride_skateboard', ['skating']),
    'fire-skateboard': ('ride_fire_skateboard', ['glow', 'skating']),  # (+ FIRE: stronger glow, glow-coloured stroke)
    'flying-skateboard': ('ride_flying_skateboard', ['skating']),
}
# (owner, Dec 1 2026: "yung blaze skateboard ang hina ng glow tapos dapat lagyan mo ng stroke medyo kulay din ng glow")
# per file: the 'glow' layer's strength x boost (capped), and a 1 px stroke round the board ('skating') in the glow's
# own colour (its strongest pixels' average, a little lighter), under the board and over the glow
FIRE = {'fire-skateboard': {'boost': 2.4, 'cap': 0.9, 'stroke': 0.9, 'lighten': 0.25}}
HELD_FILE, HELD_LAYER, HELD_FRAME = 'skateboard-idle', 'skateboard', 1  # (frame 1: the one with its wheels showing)


def read(path):
    """every frame: {layer name: H x W x 4 float 0-1 (cel + layer opacity)}, layers [(name, visible)], durations"""
    d = open(path, 'rb').read()
    _, magic, nf, W, H, depth = struct.unpack_from('<IHHHHH', d, 0)
    assert magic == 0xA5E0 and depth == 32, path
    pos, L, frames, durs = 128, [], [], []
    for _ in range(nf):
        fsize, _, old, dur = struct.unpack_from('<IHHH', d, pos)
        n = struct.unpack_from('<I', d, pos + 12)[0] or old
        p, cels = pos + 16, {}
        for _ in range(n):
            cs, ct = struct.unpack_from('<IH', d, p)
            b = d[p + 6:p + cs]
            if ct == 0x2004:
                fl = struct.unpack_from('<H', b, 0)[0]
                nl = struct.unpack_from('<H', b, 16)[0]
                L.append((b[18:18 + nl].decode(), bool(fl & 1), b[12]))
            elif ct == 0x2005:
                li, x, y, cop, c = struct.unpack_from('<HhhBH', b, 0)
                if c in (0, 2):
                    w, h = struct.unpack_from('<HH', b, 16)
                    raw = b[20:] if c == 0 else zlib.decompress(b[20:])
                    img = np.frombuffer(raw, np.uint8)[:w * h * 4].reshape(h, w, 4).astype(np.float32) / 255
                    a = np.zeros((H, W, 4), np.float32)
                    x0, y0, x1, y1 = max(0, x), max(0, y), min(W, x + w), min(H, y + h)
                    a[y0:y1, x0:x1] = img[y0 - y:y1 - y, x0 - x:x1 - x]
                    a[..., 3] *= cop / 255 * L[li][2] / 255
                    cels[L[li][0]] = a
                elif c == 1:
                    cels[L[li][0]] = frames[struct.unpack_from('<H', b, 16)[0]].get(L[li][0])
            p += cs
        frames.append({k: v for k, v in cels.items() if v is not None})
        durs.append(dur)
        pos += fsize
    return W, H, L, frames, durs


def blend(layers, H, W):
    out = np.zeros((H, W, 4), np.float32)
    for s in layers:
        a = s[..., 3:4]
        out[..., :3] = s[..., :3] * a + out[..., :3] * out[..., 3:4] * (1 - a)
        out[..., 3:4] = a + out[..., 3:4] * (1 - a)
        nz = out[..., 3:4] > 0
        out[..., :3] = np.where(nz, out[..., :3] / np.maximum(out[..., 3:4], 1e-6), 0)
    return (np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8)


def body_lift(cels, skip, names):
    """rows the standing body is moved up in his file, against default_look's body"""
    bm = np.zeros(next(iter(cels.values())).shape[:2], bool)
    for nm in names:
        if nm not in skip and nm in cels:
            bm |= cels[nm][..., 3] > 0
    best = max(((np.sum(np.roll(dm, dy, 0) & bm) - np.sum(np.roll(dm, dy, 0) ^ bm), dy) for dy in range(-10, 3)))
    return -best[1]


def icon(img, name):
    yy, xx = np.where(img[..., 3] > 0)
    Image.fromarray(img[yy.min():yy.max() + 1, xx.min():xx.max() + 1][:, ::-1]).save(OUT + name + '_icon.png')


_, _, dL, dF, _ = read(ROOT + '/art-source/character/default_look_dressed.aseprite')
dm = np.zeros(dF[0]['shape'].shape[:2], bool)
for nm, v, _ in dL:
    if v and nm in dF[0]:
        dm |= dF[0][nm][..., 3] > 0
os.makedirs(OUT, exist_ok=True)
meta = {}
for f, (iid, board) in FILES.items():
    W, H, L, frames, durs = read(SRC + f + '.aseprite')
    names = [nm for nm, v, _ in L if v]
    lift = body_lift(frames[0], board, names)
    fire = FIRE.get(f)
    if fire:
        gl = np.concatenate([fr['glow'] for fr in frames if 'glow' in fr])
        strong = gl[..., 3] >= np.quantile(gl[..., 3][gl[..., 3] > 0], 0.8)
        gcol = gl[..., :3][strong].mean(0)
        gcol = gcol + (1 - gcol) * fire['lighten']
        print(f, 'glow colour', (gcol * 255).astype(int))

        # (owner: "yung pagkaroon ng stroke dapat isabay sa pagka glow fade to glow") the stroke's strength in each
        # frame follows that frame's glow (its total, against the brightest frame's)
        gsum = [float(fr['glow'][..., 3].sum()) if 'glow' in fr else 0.0 for fr in frames]
        gmax = max(gsum) or 1.0

    def frame_layers(fr, fi=0):
        out = []
        for nm in names:
            if nm not in board or nm not in fr:
                continue
            c = fr[nm].copy()
            if fire and nm == 'glow':
                c[..., 3] = np.minimum(fire['cap'], c[..., 3] * fire['boost'])
            if fire and nm == 'skating':
                m = c[..., 3] > 0
                ring = np.zeros_like(m)
                ring[1:] |= m[:-1]
                ring[:-1] |= m[1:]
                ring[:, 1:] |= m[:, :-1]
                ring[:, :-1] |= m[:, 1:]
                ring &= ~m
                st = np.zeros_like(c)
                st[..., :3] = gcol
                st[..., 3] = ring * fire['stroke'] * (gsum[fi] / gmax)
                out.append(st)
            out.append(c)
        return out
    sheet = np.concatenate([blend(frame_layers(fr, fi), H, W) for fi, fr in enumerate(frames)], axis=1)
    Image.fromarray(sheet).save(OUT + iid + '_board.png')
    icon(blend([frames[0][nm] for nm in names if nm in frames[0]], H, W), iid)
    meta[iid] = {'lift': int(lift), 'frames': len(frames), 'ms': int(durs[0])}
    print(f, meta[iid])
W, H, L, frames, _ = read(SRC + HELD_FILE + '.aseprite')
names = [nm for nm, v, _ in L if v]
lift = body_lift(frames[0], [HELD_LAYER, 'skating'], names)
# (owner, Dec 3 2026: "gawin mo sa skateboard na tools yung idle gawing icon sa inventory") the Skateboard's bag icon is the
# whole idle picture (the board carried at the hip, the frame with its wheels showing) instead of the standing-on-it one
icon(blend([frames[HELD_FRAME][nm] for nm in names if nm in frames[HELD_FRAME]], H, W), 'ride_skateboard')
held = blend([frames[HELD_FRAME][HELD_LAYER]], H, W)
held = np.roll(held, lift, 0)  # (the body back down where default_look has it)
Image.fromarray(held).save(OUT + 'ride_skateboard_held.png')
print('held: body moved up', lift, 'rows in his file')
print(json.dumps(meta))
