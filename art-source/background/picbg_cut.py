# Picture backdrops (owner, Dec 30 2026: four 6400 x 3456 paintings, "eto try mo itong apat, tapos yung sa city palit mo
# sa city, ikaw na bahala mag-naming"; then "gawin mo na lang kung paano ginawa sa Desert Machine"). Like the desert's
# pictures they are backdrop layers now: the shape of the game's backdrop (1620 x 971: his 6400 x 3456 cut to that
# shape from the middle, a little off each side), as <name>_hd.webp (3240 x 1942, 2x: Medium / High graphics) and
# <name>.webp (1620 x 971, Low / Lowest) in www/assets/background/. world/citymachine.js draws them as the backdrop.
# Usage: python3 -I art-source/background/picbg_cut.py <project root>
import sys
from PIL import Image

ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
for name in ('city', 'starry_sea', 'sunset_lake', 'alpine_dawn', 'sakura_valley', 'chocolate_land', 'beach'):
    im = Image.open(ROOT + '/art-source/background/pics/%s.png' % name).convert('RGB')
    w = round(im.height * 1620 / 971)
    x0 = (im.width - w) // 2
    im = im.crop((x0, 0, x0 + w, im.height))
    im.resize((3240, 1942), Image.LANCZOS).save(ROOT + '/www/assets/background/bg_%s_hd.webp' % name, quality=88, method=6)
    im.resize((1620, 971), Image.LANCZOS).save(ROOT + '/www/assets/background/bg_%s.webp' % name, quality=88, method=6)
    print(name, im.size)
