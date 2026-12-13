// 20 more blocks with seeds (owner, Dec 13 2026: "add ka nga ng iba pang blocks with seeds, yung blocks i-base mo sa
// itsura at sa pag combine, 32x32 lang, wag mo lagyan ng stroke, i-dark mo lang ng konti sa kulay ng blocks, mga 20
// blocks"). Names, looks and recipes by Claude: each one looks like what its two seeds make. Pictures: one 32 px tile
// each in assets/tiles/more_blocks.png (in MB_LIST order), drawn by art-source/tiles/moreblocks_make.py (flat, the
// rim a little darker than the block, no black outline). All solid. (owner: "wala dapat magkaparehas kung may
// existing na": none looks like a block already in the game; a first set's Lava Bricks, Frosted Glass, Bamboo Planks,
// Clay Block and Moss Block were swapped out as too close to Evil Bricks, Frost Block, Bamboo Block, Terracotta, Grass)
// Blocks 522-541. Loaded after streetplat.js (drawNewBlock / NEWART / SHOP_ICON). NEXT FREE BLOCK: 542.
// ===== moreblocks =====
// [id, name, rarity, seed A, seed B, fx colours, description]
const MB_LIST = [
  ['jade_bricks', 'Jade Bricks', 'Uncommon', 'jade_block', 'bricks', ['#3aa874', '#b8f0d0', '#267a52'], 'Smooth green jade bricks with a soft shine.'],
  ['coral_bricks', 'Coral Bricks', 'Uncommon', 'coral_block', 'bricks', ['#f07a6a', '#ffd2c4', '#c0544a'], 'Coral pink bricks, full of tiny sea pores.'],
  ['rose_gold_block', 'Rose Gold Block', 'Rare', 'golden_block', 'rose_quartz_block', ['#e8a890', '#ffe4d6', '#b8705c'], 'A shiny block of pink rose gold.'],
  ['grape_block', 'Grape Block', 'Uncommon', 'purple_block', 'blueberry', ['#8a4ab0', '#c89ae6', '#5a2a72'], 'A big bunch of round purple grapes.'],
  ['magma_crystal', 'Magma Crystal', 'Rare', 'magma_block', 'crystal_block', ['#3a2422', '#ffb040', '#d4501a'], 'Glowing orange crystals growing out of dark magma rock.'],
  ['kiwi_block', 'Kiwi Block', 'Common', 'green_block', 'brown_block', ['#7cbc3a', '#f0f4c8', '#5a8a2a'], 'A fresh kiwi slice, with its little black seeds.'],
  ['pumpkin_block', 'Pumpkin Block', 'Uncommon', 'orange_block', 'hay_bale', ['#ee8a24', '#f8a640', '#c86a14'], 'A plain ribbed pumpkin, no face carved yet.'],
  ['sakura_tiles', 'Sakura Tiles', 'Uncommon', 'sakura_leaves', 'ceramic_tile', ['#f6eef0', '#f4a6c0', '#d8c4ca'], 'White tiles, each painted with a pink cherry blossom.'],
  ['denim_block', 'Denim Block', 'Common', 'blue_block', 'wool_block', ['#3a5a8e', '#46689c', '#e8a040'], 'Blue jeans cloth with orange stitching and a rivet.'],
  ['copper_tiles', 'Copper Tiles', 'Rare', 'copper_block', 'ceramic_tile', ['#d07a44', '#ffd0a0', '#5ab8a0'], 'Polished copper tiles, turning green at the corners.'],
  ['honey_bricks', 'Honey Bricks', 'Uncommon', 'honeycomb_block', 'bricks', ['#e8a828', '#ffd060', '#b8781a'], 'Golden bricks with honey dripping from the joints.'],
  ['obsidian_bricks', 'Obsidian Bricks', 'Rare', 'obsidian_block', 'stone_wall', ['#24182e', '#6a4e8e', '#140c1a'], 'Glassy black bricks with a purple shine.'],
  ['amethyst_tiles', 'Amethyst Tiles', 'Rare', 'amethyst_block', 'ceramic_tile', ['#9a5ad0', '#e6ccff', '#5a2e86'], 'Purple gem tiles, each cut with a bright facet.'],
  ['mint_choco_block', 'Mint Choco Block', 'Uncommon', 'chocolate_block', 'leaf_block', ['#a8e6c8', '#b8f0d4', '#5a3420'], 'Cool mint ice cream full of chocolate chips.'],
  ['strawberry_block', 'Strawberry Block', 'Uncommon', 'candy_block', 'cherry', ['#e83a4a', '#ffe07a', '#c02a38'], 'A juicy red strawberry block, dotted with seeds.'],
  ['marshmallow_block', 'Marshmallow Block', 'Uncommon', 'cloud_block', 'candy_block', ['#fff4f8', '#ffffff', '#e0bccc'], 'Soft, puffy marshmallow squares.'],
  ['lemon_block', 'Lemon Block', 'Common', 'yellow_block', 'orange', ['#f6dc3a', '#fff6c0', '#c8a818'], 'A bright yellow block with lemon slices.'],
  ['blue_bricks', 'Blue Bricks', 'Common', 'blue_block', 'bricks', ['#3a6ad0', '#6a92e8', '#2a4a98'], 'Bricks painted a deep blue.'],
  ['desert_tiles', 'Desert Tiles', 'Common', 'sandstone', 'ceramic_tile', ['#ecd29a', '#c86a3a', '#c4a468'], 'Sandy tiles with a clay diamond in the middle.'],
  ['purple_bricks', 'Purple Bricks', 'Common', 'purple_block', 'bricks', ['#8a4ac0', '#aa74da', '#5e3086'], 'Bricks painted a rich purple.'],
];
const MB_FIRST = 522,
  MB_TIME = { Common: 150, Uncommon: 300, Rare: 360 },
  MB_HITS = { Common: 3, Uncommon: 4, Rare: 5 },
  MB_PIC = {},
  MB_IDX = {};
A.more_blocks_tiles = 'assets/tiles/more_blocks.png';
MB_LIST.forEach(([id, name, rar, sa, sb, fx, desc], i) => {
  const t = MB_FIRST + i;
  if (BLOCK[t]) console.error('moreblocks.js: block number used twice: ' + t);
  BLOCK[t] = { id, name, hits: MB_HITS[rar], art: 'deco', fx };
  const sn = (k) => (ITEMS[k] ? ITEMS[k].name : k);
  ITEMS[id] = { name, kind: 'block', block: t, rarity: rar, desc: desc + ' ' + name + ' = ' + sn(sa) + ' + ' + sn(sb) + '.' };
  ITEMS[id + '_seed'] = { name: name + ' Seed', kind: 'seed', from: id, desc: 'Plant it on top of a block to grow a ' + name + ' Tree.', rarity: rar };
  SEED_COLOR[id] = [fx[0], fx[2], fx[1]];
  TREE_TIME[id] = MB_TIME[rar];
  SEED_CHANCE[id] = 0.3;
  const key = [sa, sb].sort().join('+');
  if (SPLICE[key] && SPLICE[key] !== id) console.error('moreblocks.js: recipe already used: ' + key + ' = ' + SPLICE[key]);
  else SPLICE[key] = id;
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  MB_PIC[id] = c;
  MB_IDX[id] = i;
  NEWART[id] = c;
  for (let f = 0; f < 4; f++) NEWART[id + ':' + f] = c;
  SHOP_ICON[id] = () => c;
});
// the icons (bag / Display Box / Shop): each block's tile cut from the sheet once it has loaded
(function paintMore() {
  const im = IMG.more_blocks_tiles;
  if (!im || !im.complete || !im.width) return setTimeout(paintMore, 300);
  for (const id in MB_PIC) {
    const x = MB_PIC[id].getContext('2d');
    x.imageSmoothingEnabled = false;
    x.drawImage(im, MB_IDX[id] * 32, 0, 32, 32, 0, 0, 32, 32);
  }
  if (typeof ICON !== 'undefined') for (const id in MB_PIC) delete ICON[id];
})();
drawNewBlock = ((prev) =>
  function (b, x, y, px, py, T) {
    const i = MB_IDX[b.id];
    if (i === undefined) return prev(b, x, y, px, py, T);
    const im = IMG.more_blocks_tiles;
    if (!im || !im.width) return;
    const sm = g.imageSmoothingEnabled;
    g.imageSmoothingEnabled = false;
    g.drawImage(im, i * 32, 0, 32, 32, px, py, T, T);
    g.imageSmoothingEnabled = sm;
  })(drawNewBlock);
