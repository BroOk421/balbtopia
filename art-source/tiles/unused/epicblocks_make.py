# The strong blocks (owner, Dec 13 2026: "yung mga pang malakasan na blocks go"): 12 Epic / Legendary blocks with seeds,
# ANIMATED (4 frames). Same look rules as moreblocks_make.py: 32 x 32, flat pixel art, the rim a little darker than
# the block, no black outline. Writes www/assets/tiles/epic_blocks.png: one column per block (epicblocks.js EB_LIST
# order), one row per frame (4 rows). Run: python3 art-source/tiles/epicblocks_make.py <root>
import sys, math, random
import numpy as np
from PIL import Image

ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
N, F = 32, 4
Y, X = np.mgrid[0:N, 0:N].astype(float)


def hx(s):
    s = s.lstrip('#')
    return np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)], float)


def lerp(a, b, t):
    t = np.asarray(t)[..., None] if np.ndim(t) else t
    return a + (b - a) * t


def ramp(stops, t):
    """colour ramp: stops = [(pos, '#hex'), ...], t array 0..1"""
    t = np.clip(t, 0, 1)
    out = np.zeros(t.shape + (3,))
    for (p0, c0), (p1, c1) in zip(stops, stops[1:]):
        m = (t >= p0) & (t <= p1)
        u = ((t - p0) / max(1e-6, p1 - p0))[m]
        out[m] = hx(c0) + (hx(c1) - hx(c0)) * u[:, None]
    return out


def quant(img, levels=6):
    """posterize a little so it reads as pixel art, not a smooth gradient"""
    return np.round(img / (256 / levels)) * (256 / levels) * 0.5 + img * 0.5


def rim(img, k=0.8):
    o = img.copy()
    o[0, :] *= k; o[-1, :] *= k; o[:, 0] *= k; o[:, -1] *= k
    return o


def spark(img, x, y, size, col='#ffffff', a=1.0):
    c = hx(col)
    pts = [(0, 0)] + [(d, 0) for d in range(1, size + 1)] + [(-d, 0) for d in range(1, size + 1)] + \
          [(0, d) for d in range(1, size + 1)] + [(0, -d) for d in range(1, size + 1)]
    for dx, dy in pts:
        xx, yy = x + dx, y + dy
        if 1 <= xx < N - 1 and 1 <= yy < N - 1:
            w = a * (1 if (dx, dy) == (0, 0) else 0.75 if max(abs(dx), abs(dy)) == 1 else 0.45)
            img[yy, xx] = img[yy, xx] * (1 - w) + c * w


def shine(img, f, width=4, k=0.35, slope=1.0):
    """a light band sweeping across diagonally, one place per frame"""
    pos = -10 + f * 16
    d = (X + Y * slope) - (pos + 16)
    m = np.abs(d) < width
    img[m] = img[m] + (255 - img[m]) * k


BLOCKS = []


def add(iid, frames, fx):
    BLOCKS.append((iid, frames, fx))


# 1 Diamond Block = Crystal Block + Golden Block: cut diamond facets, white-blue, sparkles move round
def diamond(f):
    cx = cy = 15.5
    ang = np.arctan2(Y - cy, X - cx)
    fac = (np.floor((ang + math.pi) / (math.pi / 4)) % 2)
    r = np.maximum(np.abs(X - cx), np.abs(Y - cy)) / 16
    t = 0.35 + 0.35 * fac + 0.25 * (1 - r)
    img = ramp([(0, '#9eb0c8'), (0.5, '#dde6f2'), (1, '#ffffff')], t)
    for k, (x, y) in enumerate([(5, 14), (26, 18), (17, 5), (14, 27)]):  # fire: little rainbow glints
        img[y, x] = hx(['#ff8a8a', '#8affb0', '#8ab4ff', '#ffe08a'][(k + f) % 4])
    img[(np.abs(X - cx) < 1) | (np.abs(Y - cy) < 1)] *= 0.93
    shine(img, f, 3, 0.4)
    for i, (x, y) in enumerate([(7, 8), (24, 11), (11, 23), (22, 25)]):
        if (i + f) % 2 == 0:
            spark(img, x, y, 2)
    return rim(img, 0.82)
add('diamond_block', [diamond(f) for f in range(F)], ['#a8e4ff', '#f4fcff', '#5ab4e8'])


# 2 Dragon Scale Block = Ruby Block + Magma Block: overlapping red scales with a gold glint passing over them
def dragon(f):
    img = np.zeros((N, N, 3))
    for row in range(-1, 6):
        for col in range(-1, 5):
            cx = col * 8 + (4 if row % 2 else 0) + 3.5
            cy = row * 6 + 2
            d = np.hypot((X - cx) / 4.2, (Y - cy) / 5.0)
            m = (d < 1) & (Y >= cy - 1)
            t = 1 - d
            sc = ramp([(0, '#5a0c12'), (0.35, '#b01e26'), (0.8, '#e8463a'), (1, '#ff8a5a')], t)
            img[m] = sc[m]
    img[img.sum(axis=2) == 0] = hx('#4a0a10')
    band = (X + Y * 0.6 - (f * 12 - 4)) % 48
    m = (band < 5) & (img.sum(axis=2) > 200)
    k = np.clip(1 - np.abs(band - 2.5) / 2.5, 0, 1)[m][:, None]
    img[m] = img[m] * (1 - 0.65 * k) + hx('#ffd86a') * (0.65 * k)
    return rim(quant(img), 0.8)
add('dragon_scale_block', [dragon(f) for f in range(F)], ['#b01e26', '#ffcc5a', '#5a0c12'])


# 3 Phoenix Block = Rose Gold Block + Magma Crystal: rising flame feathers, flickering
def phoenix(f):
    t = 1 - Y / N
    wob = np.sin(X / 3.2 + f * 1.6) * 2 + np.sin(X / 1.7 - f) * 1
    fl = ((Y + wob + f * 3) % 11) / 11
    img = ramp([(0, '#ffe68a'), (0.3, '#ffa82a'), (0.65, '#ff5a1a'), (1, '#b81e2a')], np.clip(fl * 0.7 + t * 0.5, 0, 1))
    # feather shafts
    for x0 in (6, 15, 24):
        xs = x0 + np.round(np.sin(np.arange(N) / 4 + f) * 1).astype(int)
        for y in range(4, N - 2):
            img[y, xs[y]] = img[y, xs[y]] * 0.4 + hx('#fff6c8') * 0.6
    r = random.Random(f)
    for _ in range(3):
        spark(img, r.randint(3, 28), r.randint(3, 18), 1, '#fff6c8', 0.9)
    return rim(quant(img), 0.82)
add('phoenix_block', [phoenix(f) for f in range(F)], ['#ff5a1a', '#ffe68a', '#b81e2a'])


# 4 Aurora Block = Galaxy Block + Ice: a night sky with green-teal-violet curtains of light waving
def aurora(f):
    img = ramp([(0, '#0a1a3a'), (1, '#142a52')], Y / N)
    for k, (col, base, amp, ph) in enumerate([('#3affb0', 11, 3, 0), ('#5ac8ff', 16, 2.5, 1.7), ('#c07aff', 21, 2, 3.1)]):
        cy = base + amp * np.sin(X / 5 + f * math.pi / 2 + ph)
        d = Y - cy
        a = np.clip(1 - np.abs(d) / 3.2, 0, 1) * np.where(d < 0, 1, 0.55)
        img = img * (1 - a[..., None] * 0.85) + hx(col) * (a[..., None] * 0.85)
    r = random.Random(4)
    for i in range(10):
        x, y = r.randint(2, 29), r.randint(2, 29)
        if (i + f) % 3:
            img[y, x] = img[y, x] * 0.3 + 255 * 0.7
    return rim(quant(img, 8), 0.8)
add('aurora_block', [aurora(f) for f in range(F)], ['#3affb0', '#c07aff', '#0a1a3a'])


# 5 Void Block = Obsidian Bricks + Galaxy Block: black nothing torn open by a glowing white-cyan rift that pulses
# (not purple / no spiral: the Galaxy Block already is)
def void(f):
    img = np.full((N, N, 3), hx('#0c0c10'))
    n = np.sin(X / 2.3 + Y / 3.1) * np.sin(Y / 2.7 - X / 4.3)
    img[n > 0.45] = hx('#16161e')
    pts = [(4, 1), (9, 7), (7, 12), (14, 16), (12, 21), (19, 25), (17, 30)]
    lw = [1, 2, 1, 2][f]
    glow = np.zeros((N, N))
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        st = max(abs(x1 - x0), abs(y1 - y0))
        for k in range(st + 1):
            x = x0 + (x1 - x0) * k / st
            y = y0 + (y1 - y0) * k / st
            glow = np.maximum(glow, np.clip(1 - np.hypot(X - x, Y - y) / (3.5 + lw), 0, 1))
            if 0 <= round(y) < N:
                for dx in range(lw):
                    if 0 < round(x) + dx < N - 1:
                        img[round(y), round(x) + dx] = hx('#ffffff')
    core = img.sum(axis=2) >= 765
    g = glow[..., None] * 0.75
    img = np.where(core[..., None], img, img * (1 - g) + hx('#3ae6ff') * g)
    r = random.Random(f + 5)
    for _ in range(4):  # bits of the world floating into the rift
        x, y = r.randint(18, 29), r.randint(2, 14)
        img[y, x] = hx('#8af0ff')
    return rim(quant(img, 8), 0.85)
add('void_block', [void(f) for f in range(F)], ['#0c0c10', '#3ae6ff', '#ffffff'])


# 6 Crown Jewel Block = Gold Bricks + Ruby Block: gold plate set with a ruby, emeralds and sapphires that twinkle
def jewel(f):
    t = 0.55 + 0.25 * np.sin((X + Y) / 6)
    img = ramp([(0, '#a8741a'), (0.6, '#e8b830'), (1, '#fff0a0')], t)
    for i in range(3, 29, 4):
        img[i, 2:30] *= 0.95
    def gem(cx, cy, rr, c1, c2, on):
        d = np.abs(X - cx) + np.abs(Y - cy)
        m = d <= rr
        g = ramp([(0, c2), (1, c1)], 1 - d / max(1, rr))
        img[m] = g[m]
        img[int(cy) - 1, int(cx) - 1] = hx('#ffffff')
        if on:
            spark(img, int(cx) - 1, int(cy) - 1, 2)
    gem(15.5, 15.5, 6, '#ff5a6a', '#8a0a1a', f == 0)
    gem(5.5, 5.5, 3, '#5aeaa0', '#0a6a3a', f == 1)
    gem(26, 5.5, 3, '#6aaaff', '#1a2a8a', f == 2)
    gem(5.5, 26, 3, '#6aaaff', '#1a2a8a', f == 3)
    gem(26, 26, 3, '#5aeaa0', '#0a6a3a', f == 1)
    return rim(img, 0.8)
add('crown_jewel_block', [jewel(f) for f in range(F)], ['#e8b830', '#ff5a6a', '#a8741a'])


# 7 Molten Gold Block = Golden Block + Magma Block: liquid gold slowly flowing, bright ripples
def molten(f):
    w = np.sin(X / 4 + Y / 6 + f * math.pi / 2) + np.sin(Y / 3 - X / 7 - f * math.pi / 2) * 0.7
    t = (w + 1.7) / 3.4
    img = ramp([(0, '#b06a10'), (0.45, '#f0a818'), (0.8, '#ffd84a'), (1, '#fff6c0')], t)
    return rim(quant(img, 7), 0.82)
add('molten_gold_block', [molten(f) for f in range(F)], ['#f0a818', '#fff6c0', '#b06a10'])


# 8 Thunder Block = Cloud Block + Circuit Block: a dark storm cloud, a lightning bolt flashing through it
def thunder(f):
    n = np.sin(X / 3 + 1) + np.sin(Y / 2.5) + np.sin((X + Y) / 4 + f * 0.3)
    img = ramp([(0, '#1e2232'), (0.5, '#343a52'), (1, '#4e5674')], (n + 3) / 6)
    bolt = [(18, 2), (14, 9), (19, 10), (12, 19), (17, 20), (10, 30)]
    lit = f in (1, 3)
    col = hx('#fff8a0') if lit else hx('#8a90b8')
    for (x0, y0), (x1, y1) in zip(bolt, bolt[1:]):
        steps = max(abs(x1 - x0), abs(y1 - y0))
        for s in range(steps + 1):
            x = round(x0 + (x1 - x0) * s / steps)
            y = round(y0 + (y1 - y0) * s / steps)
            for dx in (0, 1):
                if 0 < x + dx < N - 1 and 0 < y < N - 1:
                    img[y, x + dx] = col
    if lit:
        img = img * 0.8 + hx('#b8c4ff') * 0.2
    return rim(quant(img, 7), 0.82)
add('thunder_block', [thunder(f) for f in range(F)], ['#343a52', '#fff8a0', '#1e2232'])


# 9 Celestial Marble = Marble Block + Gold Bricks: white marble with gold veins that glitter
def marble(f):
    v = np.sin(X / 5 + np.sin(Y / 4) * 2) + 0.5 * np.sin(Y / 3 + X / 9)
    img = ramp([(0, '#e6e2ee'), (1, '#fbfaff')], (v + 1.5) / 3)
    vein = np.zeros((N, N), bool)
    def line(pts):
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            st = max(abs(x1 - x0), abs(y1 - y0))
            for k in range(st + 1):
                vein[round(y0 + (y1 - y0) * k / st), round(x0 + (x1 - x0) * k / st)] = True
    line([(1, 6), (6, 9), (10, 8), (15, 13), (19, 14), (24, 20), (30, 22)])  # the main vein
    line([(15, 13), (13, 19), (14, 24), (10, 30)])  # a branch down
    line([(19, 14), (23, 9), (27, 7), (30, 3)])  # a branch up
    line([(24, 20), (25, 26), (29, 30)])
    img[vein] = hx('#e8b830')
    ys, xs = np.where(vein)
    r = random.Random(f + 9)
    for _ in range(3):
        i = r.randrange(len(xs))
        spark(img, xs[i], ys[i], 1, '#fff6c0')
    return rim(img, 0.86)
add('celestial_marble', [marble(f) for f in range(F)], ['#f4f2fa', '#e8b830', '#c8c4d4'])


# 10 Prism Block = Crystal Cluster + Rainbow Block: clear crystal splitting light into a moving rainbow
def prism(f):
    img = ramp([(0, '#dfeefc'), (1, '#f8fcff')], (X + Y) / 62)
    band = ((X - Y + f * 8) % 32) / 32
    hue = ramp([(0, '#ff5a5a'), (0.17, '#ffb040'), (0.33, '#fff06a'), (0.5, '#6aea7a'), (0.67, '#5ab4ff'), (0.83, '#a06aff'), (1, '#ff5a5a')], band)
    m = (np.abs(X + Y - 31) < 9)
    img[m] = img[m] * 0.45 + hue[m] * 0.55
    for i in range(4, 28):
        img[i, i] = img[i, i] * 0.6 + 255 * 0.4
    spark(img, 8 + f * 5, 24 - f * 5, 1)
    return rim(quant(img, 8), 0.84)
add('prism_block', [prism(f) for f in range(F)], ['#dfeefc', '#ff5a5a', '#5ab4ff'])


# 11 Moonstone Block = Pearl Block + Moon Rock: milky pale stone with a soft blue glow drifting inside
def moon(f):
    cx = 10 + f * 4
    cy = 12 + math.sin(f * math.pi / 2) * 4
    g = np.clip(1 - np.hypot(X - cx, Y - cy) / 14, 0, 1)
    img = ramp([(0, '#d4d8e6'), (0.6, '#e6eaf6'), (1, '#b8e0ff')], 0.4 + g * 0.6)
    img = img * (1 - g[..., None] * 0.25) + hx('#8ac8ff') * (g[..., None] * 0.25)
    cloud = np.sin(X / 3.5 + np.sin(Y / 4)) * np.sin(Y / 3 + 1.3)
    img[cloud > 0.55] = img[cloud > 0.55] * 0.94
    # the moonstone's sheen: a thin pink-violet shimmer drifting the other way
    sh = np.abs((X - Y * 0.8) - (24 - f * 6)) < 2
    img[sh] = img[sh] * 0.6 + hx('#f0d0ff') * 0.4
    spark(img, int(cx), int(cy), 1, '#ffffff', 0.8)
    return rim(quant(img, 8), 0.86)
add('moonstone_block', [moon(f) for f in range(F)], ['#e6eaf6', '#b8e0ff', '#a8acc0'])


# 12 Sunstone Block = Topaz Block + Glow Block: a glowing orange gem block with a pulsing sun in it
def sun(f):
    r = np.hypot(X - 15.5, Y - 15.5)
    a = np.arctan2(Y - 15.5, X - 15.5)
    puls = [0, 1, 2, 1][f]
    rays = (np.cos(a * 8 + f * 0.4) > 0.6) & (r > 6) & (r < 11 + puls)
    img = ramp([(0, '#fff6b0'), (0.3, '#ffcc3a'), (0.7, '#f08a1a'), (1, '#c0561a')], r / (20 + puls))
    img[rays] = img[rays] * 0.4 + hx('#fff0a0') * 0.6
    img[r < 4 + puls * 0.5] = hx('#fffbe0')
    return rim(quant(img, 8), 0.82)
add('sunstone_block', [sun(f) for f in range(F)], ['#ffcc3a', '#fffbe0', '#c0561a'])

sheet = np.zeros((N * F, N * len(BLOCKS), 4), np.uint8)
for i, (iid, frames, fx) in enumerate(BLOCKS):
    for f, im in enumerate(frames):
        sheet[f * N:(f + 1) * N, i * N:(i + 1) * N, :3] = np.clip(np.round(im), 0, 255)
        sheet[f * N:(f + 1) * N, i * N:(i + 1) * N, 3] = 255
    print(i, iid, fx)
Image.fromarray(sheet).save(ROOT + '/www/assets/tiles/epic_blocks.png')
big = Image.fromarray(sheet).resize((sheet.shape[1] * 3, sheet.shape[0] * 3), Image.NEAREST)
big.save('/tmp/epic_preview.png')
