# NOTE: already run once (Dec 3 2026); running it again would add the same splices twice. Kept as the record of the recipes.
# Generates the PXW_SEED table (pixelwear.js) and the farming.json trees / splices for the Common / Uncommon pixel wear
# + Messy Mop, Messy Wolf Cut, Fluffy Afro. Run with: python3 -I gen_seeds.py <game root>
import json, sys, re, collections
from PIL import Image
root = sys.argv[1]
fj = root + '/www/data/farming.json'
d = json.load(open(fj))
trees = set(d['trees'])
used = {'+'.join(sorted(r['seeds'])) for r in d['splices']}

# id -> (ingredient a, ingredient b)
R = {
 # tees: wool + colour block
 'midnight_tee': ('wool_block', 'dark_blue_block'), 'brown_tee': ('wool_block', 'brown_block'),
 'gray_tee': ('wool_block', 'grey_block'), 'green_tee': ('wool_block', 'green_block'),
 'orange_tee': ('wool_block', 'orange_block'), 'pink_tee': ('wool_block', 'pastel_pink_bg'),
 'red_tee': ('wool_block', 'red_block'), 'smiley_tee': ('dark_blue_block', 'happy_joy_plaque'),
 'white_sando': ('wool_block', 'white_block'),
 # polos / open shirts: quilt + colour
 'black_button_polo': ('quilt_block', 'black_block'), 'white_button_polo': ('quilt_block', 'white_block'),
 'charcoal_open_shirt': ('quilt_block', 'dark_grey_block'), 'white_open_shirt': ('carpet_block', 'white_block'),
 'red_open_shirt': ('carpet_block', 'red_block'), 'gray_hoodie': ('wool_block', 'grey_wallpaper'),
 'caveman_fur': ('wool_block', 'dark_brown_block'),
 # shorts: carpet / cloth + colour
 'black_shorts': ('carpet_block', 'black_block'), 'blue_shorts': ('carpet_block', 'blue_block'),
 'lime_shorts': ('carpet_block', 'green_block'), 'orange_shorts': ('carpet_block', 'orange_block'),
 'red_shorts': ('carpet_block', 'red_block_'), 'white_shorts': ('carpet_block', 'white_wallpaper'),
 'navy_shorts': ('carpet_block', 'dark_blue_block'), 'warrior_loincloth': ('hay_bale', 'red_block'),
 # shoes
 'black_sneakers': ('spring', 'black_block'), 'charcoal_sneakers': ('spring', 'dark_grey_block'),
 'black_flip_flops': ('seashell', 'black_block'), 'gray_flip_flops': ('seashell', 'grey_block'),
 'green_flip_flops': ('seashell', 'green_block'), 'orange_flip_flops': ('seashell', 'orange_block'),
 'red_flip_flops': ('seashell', 'red_block'), 'warrior_sandals': ('banig_mat', 'brown_block'),
 # shades / face
 'black_shades': ('glass_pane', 'black_block'), 'green_shades': ('glass_pane', 'green_block'),
 'yellow_shades': ('glass_pane', 'dark_yellow_block'), 'onyx_shades': ('glass_pane', 'onyx_block'),
 'wrap_shades': ('glass_block', 'black_block'), 'blackout_shades': ('glass_block', 'dark_grey_block'),
 'crimson_shades': ('glass_block', 'dark_red_block'), 'bold_eyeliner': ('mannequin', 'black_block'),
 # hair
 'bob_cut': ('hay_bale', 'black_block'), 'good_boy_cut': ('hay_bale', 'dark_brown_block'),
 'golden_bob_cut': ('hay_bale', 'golden_block'), 'brown_neat_cut': ('hay_bale', 'brown_block'),
 'black_neat_cut': ('wooden_chair', 'black_block'), 'red_neat_cut': ('hay_bale', 'dark_red_block'),
 'hime_cut': ('cherry', 'black_block'), 'flipped_bob': ('cherry', 'dark_grey_block'),
 'professor_tufts': ('hay_bale', 'white_block'), 'rocker_mohawk': ('guitar', 'black_block'),
 'messy_mop': ('hay_bale', 'mud_glob'), 'messy_wolf_cut': ('hay_bale', 'dark_purple_block'),
 'fluffy_afro': ('cloud_block', 'black_block'),
 # neck / hats / staches
 'black_silk_scarf': ('wool_block', 'black_block'), 'crimson_silk_scarf': ('wool_block', 'dark_red_block'),
 'trucker_cap': ('dark_blue_block', 'white_block'),
 'rocket_jetpack': ('rocket_ship', 'fuel_can'), 'frog_hood': ('green_block', 'water_bucket'),
 'handlebar_mustache': ('hanging_vines', 'brown_block'), 'gentleman_mustache': ('hanging_vines', 'dark_brown_block'),
 'button_mustache': ('hanging_vines', 'dark_orange_block'),
}
R['red_shorts'] = ('carpet_block', 'red_wallpaper')
# validate
seen = {}
bad = False
for k, (a, b) in R.items():
    for x in (a, b):
        if x not in trees:
            print('NOT A SEED:', k, x); bad = True
    key = '+'.join(sorted((a, b)))
    if key in used: print('USED already:', k, key); bad = True
    if key in seen: print('DUP:', k, seen[key], key); bad = True
    seen[key] = k
if bad: sys.exit(1)

# the item list (id, rarity) from pixelwear.js
src = open(root + '/www/js/wear/pixelwear.js').read()
lst = dict((m.group(1), m.group(2)) for m in re.finditer(r"^\s*\['([a-z0-9_]+)', '[^']*', '[a-z]+', '(Common|Uncommon|Rare|Epic)'", src, re.M))
want = {i for i, r in lst.items() if r in ('Common', 'Uncommon')} | {'messy_mop', 'messy_wolf_cut', 'fluffy_afro', 'rocket_jetpack', 'frog_hood'}
want -= {'laser_visor', 'black_beanie'} | set(['teal_aloha_shirt', 'teal_board_shorts', 'teal_beach_sandals', 'teal_beach_specs', 'red_aloha_shirt', 'red_board_shorts', 'red_beach_sandals', 'red_beach_specs'])
print('missing recipes:', sorted(want - set(R)))
print('extra recipes (not items):', sorted(set(R) - set(lst)))

def cols(i):
    import os
    base = root + '/www/assets/wear/' + i
    f = base + '/idle.png'
    if os.path.exists(base + '/idle_porcelain.png'): f = base + '/idle_porcelain.png'
    im = Image.open(f).convert('RGBA')
    c = collections.Counter()
    for r, g, b, a in im.get_flattened_data() if hasattr(im,'get_flattened_data') else im.getdata():
        if a > 200:
            c[(r // 8 * 8, g // 8 * 8, b // 8 * 8)] += 1
    top = [k for k, _ in c.most_common(12)]
    top.sort(key=lambda k: k[0] * .3 + k[1] * .59 + k[2] * .11)
    if not top: return ['#808080', '#505050', '#c0c0c0']
    # main (most common), dark and light
    main = c.most_common(1)[0][0]
    dark, light = top[0], top[-1]
    lum = lambda t: t[0] * .3 + t[1] * .59 + t[2] * .11
    if lum(main) - lum(dark) < 25: dark = tuple(int(v * .6) for v in main)
    if lum(light) - lum(main) < 25: light = tuple(int(v + (255 - v) * .45) for v in main)
    h = lambda t: '#%02x%02x%02x' % tuple(min(255, v + 4) for v in t)
    return [h(main), h(dark), h(light)]
TIME = {'Common': 150, 'Uncommon': 240, 'Rare': 360, 'Epic': 480}
out = []
for i in sorted(R, key=lambda k: list(lst).index(k)):
    if i not in lst: continue
    a, b = R[i]
    out.append("  %s: { rec: ['%s', '%s'], col: %s, t: %d }," % (i, a, b, json.dumps(cols(i)).replace('"', "'"), TIME[lst[i]]))
open('/home/claude/work/tools/pxw_seed_block.txt', 'w').write('\n'.join(out))
# farming.json
names = {}
for m in re.finditer(r"^\s*\['([a-z0-9_]+)', '([^']*)'", src, re.M): names[m.group(1)] = m.group(2)
for i in R:
    if i not in lst: continue
    d['trees'][i] = {'growSeconds': TIME[lst[i]]}
    a, b = R[i]
    d['splices'].append({'seeds': [a, b], 'result': i, 'source': 'balbtopia',
      'note': '%s = %s + %s (Dec 3 2026, owner: Common / Uncommon wear + Messy Mop / Messy Wolf Cut / Afro seedable, pixelwear.js PXW_SEED)' % (names[i], a, b)})
json.dump(d, open(fj, 'w'), indent=2, ensure_ascii=False)
open(fj, 'a').write('\n')
print('added', len([i for i in R if i in lst]))
