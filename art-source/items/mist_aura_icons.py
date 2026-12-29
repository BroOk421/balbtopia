# Mist Aura icons (smokeaura.js): a 32 x 32 swirl of soft mist in each aura's 3 colours, from warped value noise
# cut to a flame-ish blob. Writes www/assets/items/<id>_icon.png. Run from the repo root.
import math, random
from PIL import Image
SETS = {
    'gold_mist_aura': ['#fff1c4', '#ffd98a', '#ffffff'],
    'violet_mist_aura': ['#6a2a7f', '#38226d', '#c5a8ed'],  # (a bit lighter than the aura so it shows in the slot)
    'crimson_mist_aura': ['#ff3b3b', '#a3101e', '#ffb0a0'],
    'frost_mist_aura': ['#6fd3ff', '#2a8ad6', '#e0f7ff'],
    'shadow_mist_aura': ['#18181b', '#000000', '#5a5a62'],  # (a touch of grey so it shows in the slot)
}
N = 32
random.seed(7)
P = 8
lat = [[random.random() for _ in range(P)] for _ in range(P)]
def sm(f): return f * f * f * (f * (f * 6 - 15) + 10)
def vn(x, y):
    xi, yi = math.floor(x), math.floor(y); fx, fy = sm(x - xi), sm(y - yi)
    g = lambda i, j: lat[j % P][i % P]
    a = g(xi, yi) + (g(xi + 1, yi) - g(xi, yi)) * fx
    b = g(xi, yi + 1) + (g(xi + 1, yi + 1) - g(xi, yi + 1)) * fx
    return a + (b - a) * fy
def fbm(x, y, ridge=False):
    v, a, f = 0, 0.5, 1
    for _ in range(4):
        n = vn(x * f, y * f)
        v += a * ((1 - abs(n * 2 - 1)) if ridge else n * 2 - 1); f *= 2; a *= 0.5
    return v
def hexc(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
for sid, cols in SETS.items():
    c0, c1, c2 = map(hexc, cols)
    im = Image.new('RGBA', (N, N))
    for j in range(N):
        for i in range(N):
            u, v = i / N * 4, j / N * 4
            qx, qy = fbm(u, v), fbm(u + 5.2, v + 1.3)
            n = fbm(u + qx * 1.5, v + qy * 1.5, True)
            dx, dy = (i - 15.5) / 13, (j - 18) / 15
            shape = max(0, 1 - math.hypot(dx, dy * (0.8 if j < 18 else 1.1)))
            a = max(0, min(1, (n - 0.35) / 0.35)) * min(1, shape * 2.2)
            t = j / N
            mix = lambda p, q, k: tuple(round(p[z] + (q[z] - p[z]) * k) for z in range(3))
            col = mix(c2, c0, min(1, t * 2)) if t < 0.5 else mix(c0, c1, (t - 0.5) * 2)
            im.putpixel((i, j), col + (round(a * 255),))
    im.save('www/assets/items/%s_icon.png' % sid)
    print(sid)
