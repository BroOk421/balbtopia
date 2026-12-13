# 20 new blocks (owner, Dec 13 2026: "add ka ng iba pang blocks with seeds ... base mo sa itsura at sa pag combine,
# 32x32, wag mo lagyan ng stroke, i-dark mo lang ng konti sa kulay ng blocks"). Each 32 x 32, flat pixel art, the edge
# a little darker than the block (no black outline). Writes www/assets/tiles/more_blocks.png (20 in a row, the order
# of moreblocks.js MB_LIST) and prints each block's fx colours. Run: python3 art-source/tiles/moreblocks_make.py <root>
import sys, random
from PIL import Image

ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
N = 32


def hx(s):
    s = s.lstrip('#')
    return tuple(int(s[i:i + 2], 16) for i in (0, 2, 4)) + (255,)


def mul(c, k):
    return tuple(max(0, min(255, round(v * k))) for v in c[:3]) + (c[3],)


def mix(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(4))


class T:
    def __init__(s, base):
        s.im = Image.new('RGBA', (N, N), base)
        s.p = s.im.load()
        s.base = base

    def px(s, x, y, c):
        if 0 <= x < N and 0 <= y < N:
            s.p[x, y] = c

    def rect(s, x0, y0, x1, y1, c):  # inclusive
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                s.px(x, y, c)

    def edge(s, k=0.82, k2=None):
        """the darker rim (no stroke): 1 px of the block's own colour, darker; a softer 2nd ring if k2"""
        for i in range(N):
            for (x, y) in ((i, 0), (i, N - 1), (0, i), (N - 1, i)):
                s.p[x, y] = mul(s.p[x, y], k)
        if k2:
            for i in range(1, N - 1):
                for (x, y) in ((i, 1), (i, N - 2), (1, i), (N - 2, i)):
                    s.p[x, y] = mul(s.p[x, y], k2)


def rnd(seed):
    return random.Random(seed)


def bricks(base, mortar, hi=None, seed=1, vary=0.06, h=8, w=16, deco=None):
    t = T(mortar)
    r = rnd(seed)
    for row in range(N // h):
        off = (w // 2) * (row % 2)
        for bx in range(-1, N // w + 1):
            x0, y0 = bx * w + off, row * h
            c = mul(base, 1 + r.uniform(-vary, vary))
            t.rect(x0 + 1, y0 + 1, x0 + w - 1, y0 + h - 1, c)
            if hi:  # top-left light row, bottom dark row of each brick
                t.rect(x0 + 1, y0 + 1, x0 + w - 2, y0 + 1, mix(c, hi, 0.45))
                t.rect(x0 + 2, y0 + h - 1, x0 + w - 1, y0 + h - 1, mul(c, 0.86))
            if deco:
                deco(t, x0, y0, w, h, c, r)
    return t


def tiles(base, grout, seed=1, motif=None, n=2):
    t = T(grout)
    s = N // n
    r = rnd(seed)
    for j in range(n):
        for i in range(n):
            x0, y0 = i * s, j * s
            c = mul(base, 1 + r.uniform(-0.04, 0.04))
            t.rect(x0 + 1, y0 + 1, x0 + s - 2, y0 + s - 2, c)
            t.rect(x0 + 1, y0 + 1, x0 + s - 3, y0 + 1, mul(c, 1.08))
            t.rect(x0 + 1, y0 + 1, x0 + 1, y0 + s - 3, mul(c, 1.08))
            t.rect(x0 + 2, y0 + s - 2, x0 + s - 2, y0 + s - 2, mul(c, 0.9))
            t.rect(x0 + s - 2, y0 + 2, x0 + s - 2, y0 + s - 2, mul(c, 0.9))
            if motif:
                motif(t, x0, y0, s, c, r)
    return t


def speckle(t, cols, n, seed, x0=1, y0=1, x1=N - 2, y1=N - 2):
    r = rnd(seed)
    for _ in range(n):
        t.px(r.randint(x0, x1), r.randint(y0, y1), r.choice(cols))


B = []  # (id, image, fx)

# 1 Jade Bricks = Jade Block + Bricks: green jade bricks with a soft shine
def jade_shine(t, x0, y0, w, h, c, r):
    t.px(x0 + 3, y0 + 3, hx('#b8f0d0')), t.px(x0 + 4, y0 + 3, hx('#b8f0d0'))
    for _ in range(2):
        t.px(x0 + r.randint(5, w - 3), y0 + r.randint(3, h - 2), mul(c, 0.86))
t = bricks(hx('#3aa874'), hx('#cfeedd'), hi=hx('#6ccc98'), seed=3, deco=jade_shine)
t.edge(0.84)
B.append(('jade_bricks', t, ['#3aa874', '#b8f0d0', '#267a52']))

# 2 Coral Bricks = Coral Block + Bricks: coral pink bricks with little pores
def pores(t, x0, y0, w, h, c, r):
    for _ in range(3):
        t.px(x0 + r.randint(2, w - 2), y0 + r.randint(2, h - 2), mul(c, 0.78))
t = bricks(hx('#f07a6a'), hx('#ffd2c4'), hi=hx('#ffb0a0'), seed=5, deco=pores)
t.edge(0.84)
B.append(('coral_bricks', t, ['#f07a6a', '#ffd2c4', '#c0544a']))

# 3 Rose Gold Block = Golden Block + Rose Quartz Block: a shiny pink-gold bevelled block
t = T(hx('#e8a890'))
for y in range(N):
    for x in range(N):
        d = (x + y) / (2 * N)
        t.p[x, y] = mix(hx('#f8cdb8'), hx('#c97f6a'), d)
t.rect(3, 3, 28, 28, hx('#eab29c'))
for i in range(4, 28):
    t.px(i, 3, hx('#ffe4d6')), t.px(3, i, hx('#ffe4d6'))
    t.px(i, 28, hx('#b8705c')), t.px(28, i, hx('#b8705c'))
for i in range(6):
    t.px(7 + i, 12 - i, hx('#fff2ea')), t.px(8 + i, 12 - i, hx('#fff2ea'))
t.px(22, 21, hx('#fff2ea')), t.px(23, 20, hx('#fff2ea'))
t.edge(0.84)
B.append(('rose_gold_block', t, ['#e8a890', '#ffe4d6', '#b8705c']))

# 4 Grape Block = Purple Block + Blueberry: a bunch of round purple grapes
t = T(hx('#5a2a72'))
for j in range(4):
    for i in range(4):
        cx, cy = 4 + i * 8 + (4 if j % 2 else 0) - 2, 4 + j * 8
        for y in range(-3, 4):
            for x in range(-3, 4):
                d = x * x + y * y
                if d <= 10:
                    t.px(cx + x, cy + y, hx('#8a4ab0') if d <= 5 else hx('#6e3690'))
        t.px(cx - 1, cy - 2, hx('#c89ae6')), t.px(cx - 2, cy - 1, hx('#c89ae6'))
t.edge(0.84)
B.append(('grape_block', t, ['#8a4ab0', '#c89ae6', '#5a2a72']))

# 5 Magma Crystal = Magma Block + Crystal Block: dark magma rock with orange crystal shards
t = T(hx('#3a2422'))
speckle(t, [hx('#4e2e2a'), hx('#2c1a18'), hx('#6a2a1a')], 90, 11)
def shard(t, x, y, h, c1, c2, c3):
    for j in range(h):
        w = max(0, (h - j) // 3)
        for i in range(-w, w + 1):
            t.px(x + i, y - j, c1 if i < 0 else c2)
    t.px(x, y - h, c3)
shard(t, 9, 28, 14, hx('#ff8a2a'), hx('#d4501a'), hx('#ffe08a'))
shard(t, 19, 28, 19, hx('#ffb040'), hx('#e0661a'), hx('#fff0b0'))
shard(t, 26, 28, 10, hx('#ff8a2a'), hx('#d4501a'), hx('#ffe08a'))
for x in range(4, 30):
    if x % 3:
        t.px(x, 29, hx('#ff6a1a'))
t.edge(0.8)
B.append(('magma_crystal', t, ['#3a2422', '#ffb040', '#d4501a']))

# 6 Kiwi Block = Green Block + Apple: a kiwi slice, green with a pale middle and black seeds
t = T(hx('#7cbc3a'))
import math
for y in range(N):
    for x in range(N):
        d = math.hypot(x - 15.5, y - 15.5)
        if d < 5:
            t.p[x, y] = hx('#f0f4c8')
        elif d < 13 and (x * 7 + y * 3) % 5 == 0:
            t.p[x, y] = hx('#8ccc4a')
for k in range(12):
    a = k * math.pi / 6
    x, y = round(15.5 + 7 * math.cos(a)), round(15.5 + 7 * math.sin(a))
    t.px(x, y, hx('#2a2018')), t.px(x, y + 1, hx('#3a3020'))
t.edge(0.8)
B.append(('kiwi_block', t, ['#7cbc3a', '#f0f4c8', '#6a5a2a']))

# 7 Pumpkin Block = Orange Block + Leaf Block: a plain pumpkin skin with ribs
t = T(hx('#ee8a24'))
for x in range(N):
    k = x % 8
    c = hx('#c86a14') if k == 0 else hx('#f8a640') if k in (2, 3) else hx('#ee8a24')
    for y in range(N):
        t.px(x, y, c)
t.rect(13, 0, 18, 2, hx('#5a8a2a'))  # the stem's foot at the top
t.rect(14, 0, 15, 1, hx('#7aaa3a'))
t.edge(0.84)
B.append(('pumpkin_block', t, ['#ee8a24', '#f8a640', '#c86a14']))

# 8 Sakura Tiles = Sakura Leaves + Ceramic Tile: white tiles, a pink blossom on each
def blossom(t, x0, y0, s, c, r):
    cx, cy = x0 + s // 2 - 1, y0 + s // 2 - 1
    pk, pk2 = hx('#f4a6c0'), hx('#e07a9e')
    for (dx, dy) in ((0, -3), (3, -1), (2, 3), (-2, 3), (-3, -1)):
        t.rect(cx + dx - 1, cy + dy - 1, cx + dx + 1, cy + dy + 1, pk)
        t.px(cx + dx, cy + dy + 1, pk2)
    t.rect(cx - 1, cy - 1, cx + 1, cy + 1, hx('#ffe08a'))
    t.px(cx, cy, hx('#e0a040'))
t = tiles(hx('#f6eef0'), hx('#d8c4ca'), seed=17, motif=blossom)
t.edge(0.86)
B.append(('sakura_tiles', t, ['#f6eef0', '#f4a6c0', '#d8c4ca']))

# 9 Denim Block = Blue Block + Wool Block: blue jeans cloth with orange stitching
t = T(hx('#3a5a8e'))
for y in range(N):
    for x in range(N):
        if (x + y) % 3 == 0:
            t.p[x, y] = hx('#46689c')
        elif (x - y) % 7 == 0:
            t.p[x, y] = hx('#324e7c')
for x in range(3, 29):
    if x % 3 != 2:
        t.px(x, 4, hx('#e8a040')), t.px(x, 27, hx('#e8a040'))
for y in range(6, 26):
    if y % 3 != 2:
        t.px(15, y, hx('#e8a040'))
t.rect(20, 10, 22, 12, hx('#c8ccd4')), t.px(21, 11, hx('#8a909c'))  # a rivet
t.edge(0.84)
B.append(('denim_block', t, ['#3a5a8e', '#46689c', '#e8a040']))

# 10 Copper Tiles = Copper Block + Ceramic Tile: polished copper tiles going green at the corners
def patina(t, x0, y0, s, c, r):
    for _ in range(6):
        x, y = x0 + r.choice((2, 3, s - 4, s - 3)), y0 + r.choice((2, 3, s - 4, s - 3))
        t.px(x, y, hx('#5ab8a0'))
    t.px(x0 + 4, y0 + 4, hx('#ffd0a0')), t.px(x0 + 5, y0 + 4, hx('#ffd0a0'))
t = tiles(hx('#d07a44'), hx('#8a4a26'), seed=29, motif=patina)
t.edge(0.84)
B.append(('copper_tiles', t, ['#d07a44', '#ffd0a0', '#5ab8a0']))

# 11 Honey Bricks = Honeycomb Block + Bricks: amber bricks, honey dripping from the joints
t = bricks(hx('#e8a828'), hx('#b8781a'), hi=hx('#ffd060'), seed=31)
for x in (5, 14, 22, 27):
    for y in range(8, 8 + (x % 4) + 2):
        t.px(x, y, hx('#ffc840'))
    for y in range(24, 24 + (x % 3) + 2):
        t.px(x - 3, y, hx('#ffc840'))
t.edge(0.84)
B.append(('honey_bricks', t, ['#e8a828', '#ffd060', '#b8781a']))

# 12 Obsidian Bricks = Obsidian Block + Stone Wall: glassy black-purple bricks with a sheen
def sheen(t, x0, y0, w, h, c, r):
    for i in range(3):
        t.px(x0 + 3 + i, y0 + 2, hx('#6a4e8e'))
t = bricks(hx('#24182e'), hx('#140c1a'), hi=hx('#3a2a4a'), seed=37, deco=sheen)
t.edge(0.86)
B.append(('obsidian_bricks', t, ['#24182e', '#6a4e8e', '#140c1a']))

# 13 Amethyst Tiles = Amethyst Block + Ceramic Tile: purple gem tiles, each cut with a light facet
def facet(t, x0, y0, s, c, r):
    for i in range(s - 6):
        t.px(x0 + 3 + i, y0 + 3 + i, mul(c, 1.18))
    for i in range(4):
        t.px(x0 + 3 + i, y0 + 3, hx('#e6ccff'))
        t.px(x0 + 3, y0 + 3 + i, hx('#e6ccff'))
t = tiles(hx('#9a5ad0'), hx('#5a2e86'), seed=41, motif=facet)
t.edge(0.84)
B.append(('amethyst_tiles', t, ['#9a5ad0', '#e6ccff', '#5a2e86']))

# 14 Mint Choco Block = Chocolate Block + Leaf Block: mint ice cream with chocolate chips
t = T(hx('#a8e6c8'))
speckle(t, [hx('#b8f0d4'), hx('#98d8b8')], 70, 43)
r = rnd(45)
for _ in range(11):
    x, y = r.randint(3, 27), r.randint(3, 27)
    t.rect(x, y, x + 1, y + 1, hx('#5a3420'))
    t.px(x, y, hx('#7a4a30'))
t.edge(0.84)
B.append(('mint_choco_block', t, ['#a8e6c8', '#b8f0d4', '#5a3420']))

# 15 Strawberry Block = Candy Block + Cherry: red berry flesh with yellow seeds and a light top
t = T(hx('#e83a4a'))
for y in range(N):
    for x in range(N):
        if (x + (y // 4) * 2) % 6 == 0 and y % 4 == 1:
            t.px(x, y, hx('#ffe07a'))
            t.px(x, y + 1, hx('#c02a38'))
t.rect(1, 1, 30, 3, hx('#ff6a76'))
t.edge(0.82)
B.append(('strawberry_block', t, ['#e83a4a', '#ffe07a', '#c02a38']))

# 16 Marshmallow Block = Cloud Block + Candy Block: soft puffy pastel pillows
t = T(hx('#f2d8e4'))
for j in range(2):
    for i in range(2):
        x0, y0 = i * 16, j * 16
        c = hx('#fff4f8') if (i + j) % 2 == 0 else hx('#fde6f0')
        t.rect(x0 + 1, y0 + 1, x0 + 14, y0 + 14, c)
        for (x, y) in ((x0 + 1, y0 + 1), (x0 + 14, y0 + 1), (x0 + 1, y0 + 14), (x0 + 14, y0 + 14)):
            t.px(x, y, hx('#f2d8e4'))
        t.rect(x0 + 3, y0 + 2, x0 + 7, y0 + 2, hx('#ffffff'))
        t.rect(x0 + 2, y0 + 13, x0 + 13, y0 + 13, mul(c, 0.94))
t.edge(0.88)
B.append(('marshmallow_block', t, ['#fff4f8', '#ffffff', '#e0bccc']))

# 17 Lemon Block = Yellow Block + Orange: lemon slices on yellow
t = T(hx('#f6dc3a'))
def slice_(t, cx, cy, rr):
    for y in range(-rr, rr + 1):
        for x in range(-rr, rr + 1):
            d = (x * x + y * y) ** 0.5
            if d <= rr:
                c = hx('#e8c020') if d > rr - 1 else hx('#fff6c0') if d > rr - 2 else hx('#ffec70')
                if d <= rr - 2 and (x == 0 or y == 0 or abs(x) == abs(y)):
                    c = hx('#fff6c0')
                t.px(cx + x, cy + y, c)
slice_(t, 9, 9, 6)
slice_(t, 23, 22, 6)
t.px(24, 6, hx('#fff6a0')), t.px(6, 24, hx('#fff6a0'))
t.edge(0.84)
B.append(('lemon_block', t, ['#f6dc3a', '#fff6c0', '#c8a818']))

# 18 Blue Bricks = Blue Block + Bricks
t = bricks(hx('#3a6ad0'), hx('#c8d4ec'), hi=hx('#6a92e8'), seed=47)
t.edge(0.84)
B.append(('blue_bricks', t, ['#3a6ad0', '#6a92e8', '#2a4a98']))

# 19 Desert Tiles = Sandstone + Ceramic Tile: sandy tiles with a terracotta diamond
def diamond(t, x0, y0, s, c, r):
    cx, cy = x0 + s // 2 - 1, y0 + s // 2 - 1
    for y in range(-4, 5):
        for x in range(-4, 5):
            if abs(x) + abs(y) <= 4:
                t.px(cx + x, cy + y, hx('#c86a3a') if abs(x) + abs(y) >= 3 else hx('#e8b070'))
t = tiles(hx('#ecd29a'), hx('#c4a468'), seed=53, motif=diamond)
t.edge(0.86)
B.append(('desert_tiles', t, ['#ecd29a', '#c86a3a', '#c4a468']))

# 20 Purple Bricks = Purple Block + Bricks
t = bricks(hx('#8a4ac0'), hx('#dccaec'), hi=hx('#aa74da'), seed=59)
t.edge(0.84)
B.append(('purple_bricks', t, ['#8a4ac0', '#aa74da', '#5e3086']))

sheet = Image.new('RGBA', (N * len(B), N), (0, 0, 0, 0))
for i, (iid, t, fx) in enumerate(B):
    sheet.paste(t.im, (i * N, 0))
    print(i, iid, fx)
sheet.save(ROOT + '/www/assets/tiles/more_blocks.png')
big = sheet.resize((sheet.width * 4, sheet.height * 4), Image.NEAREST)
prev = Image.new('RGBA', (N * 4 * 10 + 9 * 8, N * 4 * 2 + 8), (40, 44, 60, 255))
for i in range(len(B)):
    prev.alpha_composite(big.crop((i * 128, 0, i * 128 + 128, 128)), ((i % 10) * 136, (i // 10) * 136))
prev.save('/tmp/more_blocks_preview.png')
