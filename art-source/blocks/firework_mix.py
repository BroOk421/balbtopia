# The one Firework item (owner, Jan 1 2027: "imbis na tatlo, gawin mong isa na lang; random na lalabas yung green, blue
# at red"): the three coloured rockets are the same shape, so the new one takes its rows from each: red nose, green
# middle, blue bottom. Run from the repo root: python3 art-source/blocks/firework_mix.py
from PIL import Image
r, g, b = (Image.open('www/assets/items/firework_%s.png' % c).convert('RGBA') for c in ('red', 'green', 'blue'))
o = r.copy()
o.paste(g.crop((0, 22, 20, 38)), (0, 22))
o.paste(b.crop((0, 38, 20, 64)), (0, 38))
o.save('www/assets/items/firework.png')
