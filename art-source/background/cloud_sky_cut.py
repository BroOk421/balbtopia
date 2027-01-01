# Cloud Sky Machine (owner, Jan 1 2027: his three cloud pictures, "gawin bg, naka-animate random pa-left na gumagalaw,
# tapos gawa ka rin ng ganyan din pero naka-opacity sa likod, tapos yung bg blue sky"): each cloud cropped to its drawing
# and brought down to 900 px wide -> www/assets/background/cloud_sky_<n>.webp (see-through); plus one still picture of
# the sky with a few clouds (bg_cloud_sky(_hd).webp) for the machine's icon and while the clouds load.
# Run from the repo root: python3 art-source/background/cloud_sky_cut.py
from PIL import Image
OUT = 'www/assets/background/'
clouds = []
for n in (1, 2, 3):
    im = Image.open('art-source/background/clouds/cloud%d.png' % n).convert('RGBA')
    im = im.crop(im.getbbox())
    w = 900
    im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(OUT + 'cloud_sky_%d.webp' % n, quality=90, method=6)
    clouds.append(im)
    print(n, im.size)
# the still: the sky gradient (CLOUD_SKY in citymachine.js) with the clouds laid on it
W, H = 3240, 1942
sky = Image.new('RGBA', (W, H))
top, bot = (58, 140, 240), (58, 140, 240)
px = sky.load()
for y in range(H):
    t = y / (H - 1)
    c = tuple(round(top[k] + (bot[k] - top[k]) * t) for k in range(3)) + (255,)
    for x in range(W):
        px[x, y] = c
for (n, x, y, s, a) in ((2, 200, 380, 1.1, 0.35), (0, 1900, 250, 1.0, 0.35), (1, 1300, 700, 1.3, 1), (0, 80, 900, 1.2, 1), (2, 2300, 1000, 1.4, 1)):
    c = clouds[n].resize((round(clouds[n].width * s), round(clouds[n].height * s)), Image.LANCZOS)
    if a < 1:
        al = c.split()[3].point(lambda v: round(v * a))
        c.putalpha(al)
    sky.alpha_composite(c, (x, y))
sky = sky.convert('RGB')
sky.save(OUT + 'bg_cloud_sky_hd.webp', quality=88, method=6)
sky.resize((1620, 971), Image.LANCZOS).save(OUT + 'bg_cloud_sky.webp', quality=88, method=6)
