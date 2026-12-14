# (Dec 15 2026) the owner's Daisy and Rose (art-source/tiles/daisy.aseprite, rose.aseprite: 32 x 32, 3 frames each)
# -> www/js/blocks/flowers2.js's FL2_ART (a palette + one text row per pixel row, per frame), so the game paints them
# with no picture files to load. Run: python3 art-source/tiles/flowers_cut.py <project root>; then paste the printed
# block over FL2_ART in flowers2.js (or let the script write it: it replaces the lines between the markers).
import sys, os, re
ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
sys.path.insert(0, os.path.join(ROOT, 'art-source/items'))
import ase_read as R
CH = '123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
out = {}
for name in ('daisy', 'rose'):
    A = R.read(os.path.join(ROOT, 'art-source/tiles/%s.aseprite' % name))
    for l in A['layers']:
        l['vis'] = True
    frames = [R.flat(A, k) for k in range(len(A['frames']))]
    pal = []
    rows_all = []
    for f in frames:
        rows = []
        for y in range(32):
            s = ''
            for x in range(32):
                r, g, b, a = (int(v) for v in f[y][x])
                if a < 128:
                    s += '.'
                    continue
                c = '#%02x%02x%02x' % (r, g, b)
                if c not in pal:
                    pal.append(c)
                s += CH[pal.index(c)]
            rows.append(s)
        rows_all.append(rows)
    out[name] = (pal, rows_all)
js = ['const FL2_ART = {']
for name, (pal, rows_all) in out.items():
    js.append('  %s: {' % name)
    js.append('    pal: [' + ', '.join("'%s'" % c for c in pal) + '],')
    js.append('    frames: [')
    for rows in rows_all:
        js.append('      [')
        for r_ in rows:
            js.append("        '%s'," % r_)
        js.append('      ],')
    js.append('    ],')
    js.append('  },')
js.append('};')
block = '\n'.join(js)
p = os.path.join(ROOT, 'www/js/blocks/flowers2.js')
if os.path.exists(p):
    s = open(p).read()
    s = re.sub(r'// ---- FL2_ART start ----\n.*?// ---- FL2_ART end ----', '// ---- FL2_ART start ----\n' + block.replace('\\', '\\\\') + '\n// ---- FL2_ART end ----', s, flags=re.S)
    open(p, 'w').write(s)
    print('written into', p)
else:
    print(block)
