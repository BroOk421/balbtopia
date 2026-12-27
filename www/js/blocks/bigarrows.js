// BIG ARROWS LEFT / UP / DOWN (owner, Dec 24 2026: "yung block to gawin mong red, tapos gawa ka pa ng block na yan na pa
// left yung arrow, tapos up and down" -> his pick: the Big Arrow). The Big Arrow (block 103, art/deco_d.js) is red now;
// these three are the same picture turned: 545 Big Arrow Left, 546 Big Arrow Up, 547 Big Arrow Down. Deco, Common, can
// hold text like the Big Arrow (sign). Recipes in data/farming.json (+ here); schema.sql item_info rows. Loaded after
// traps.js. NEXT FREE BLOCK: 548.
// ===== big arrows =====
const BIG_ARROWS = [
  { t: 545, id: 'big_arrow_left', name: 'Big Arrow Left', turn: Math.PI, flip: true, rec: ['big_old_sideways_arrow', 'red_block'], way: 'left' },
  { t: 546, id: 'big_arrow_up', name: 'Big Arrow Up', turn: -Math.PI / 2, rec: ['big_old_sideways_arrow', 'cloud_block'], way: 'up' }, // (Dec 27 2026: was + Red Balloon block, gone)
  { t: 547, id: 'big_arrow_down', name: 'Big Arrow Down', turn: Math.PI / 2, rec: ['big_old_sideways_arrow', 'rock'], way: 'down' },
];
for (const d of BIG_ARROWS) {
  const fx = ['#e0302a', '#ff8a7a', '#a81c16'];
  if (BLOCK[d.t]) console.error('bigarrows.js: block number used twice: ' + d.t);
  BLOCK[d.t] = { id: d.id, name: d.name, hits: 2, art: 'deco', solid: false, fx, sign: true };
  const desc = 'A big red arrow pointing ' + d.way + '. ' + d.name + ' = ' + d.rec.map((r) => (ITEMS[r] ? ITEMS[r].name : r)).join(' + ') + '.';
  ITEMS[d.id] = { name: d.name, kind: 'block', block: d.t, rarity: 'Common', desc };
  ITEMS[d.id + '_seed'] = { name: d.name + ' Seed', kind: 'seed', from: d.id, desc: 'Plant it on top of a block to grow a ' + d.name + ' Tree.', rarity: 'Common' };
  SEED_COLOR[d.id] = fx;
  TREE_TIME[d.id] = 240;
  SEED_CHANCE[d.id] = 0.3;
  const key = [...d.rec].sort().join('+');
  if (SPLICE[key] && SPLICE[key] !== d.id) console.error('bigarrows.js: recipe already used: ' + key);
  SPLICE[key] = d.id;
  if (typeof FIT_KEEP !== 'undefined') FIT_KEEP.add(d.id);
  // the Big Arrow's picture turned round the tile's middle (left: mirrored, so its light edge stays on top)
  HD_DECO[d.id] = (x) => {
    const src = decoCanvas('big_old_sideways_arrow');
    x.save();
    x.translate(16, 16);
    if (d.flip) x.scale(-1, 1);
    else x.rotate(d.turn);
    x.drawImage(src, -16, -16, 32, 32);
    x.restore();
  };
}
