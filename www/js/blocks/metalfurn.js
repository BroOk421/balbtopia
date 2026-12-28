// Steel / gold / blue furniture (owner, Dec 28 2026: "gawa ka nga na kulay bakal na stair, tapos pati table, tapos gawa
// ka rin pala ng blue na couch, eto kulay #08679f, tapos bakal na chair, tyaka gold na chair"). Each is the existing
// piece's own picture recoloured (shade for shade: its darkest pixel takes the new colour's darkest, its lightest the
// lightest) and works exactly like it:
//   566 Steel Stairs  = the Zigzag Stairs (faces the way you face, its steps hold you like a platform: STAIR_TYPES)
//   567 Steel Table   = the Wooden Table (tables side by side join into one, stand on its top)
//   568 Blue Couch    = the Couch in #08679f (faces you, couches side by side join, sit on it; only its red cloth turns blue)
//   569 Steel Chair, 570 Gold Chair = the Wooden Chair (faces you, sit on it)
// Blocks 566-570 are permanent; NEXT FREE BLOCK: 571. Recipes (by Claude): the piece + Steel Block / Golden Block /
// Blue Block, 240 s; Uncommon. Loaded after zigzagstairs.js.
// ===== metal furniture =====
const MFURN = [
  // [block, id, name, base piece, recipe partner, colour ramp (dark -> light), seed colours, description]
  [566, 'steel_stairs', 'Steel Stairs', 'zigzag_stairs', 'steel_block', ['#2e333a', '#4f565f', '#7a838d', '#a9b2bc', '#dde3e9'], 'Steel stairs in four steps. It faces the way you face when you place it; stand on its steps like a platform.'],
  [567, 'steel_table', 'Steel Table', 'wooden_table', 'steel_block', ['#2e333a', '#4f565f', '#7a838d', '#a9b2bc', '#dde3e9'], 'A steel table. Tables side by side join into one long table; stand on top of it like a platform.'],
  [568, 'blue_couch', 'Blue Couch', 'couch', 'blue_block', ['#021f31', '#04466b', '#08679f', '#2f8ccb', '#7cc2ee'], 'A soft blue couch. It faces the way you face when you place it; couches side by side join into one long couch. Stand still on it to sit.'],
  [569, 'steel_chair', 'Steel Chair', 'wooden_chair', 'steel_block', ['#2e333a', '#4f565f', '#7a838d', '#a9b2bc', '#dde3e9'], 'A steel chair. It faces the way you face when you place it. Stand still on it to sit.'],
  [570, 'gold_chair', 'Gold Chair', 'wooden_chair', 'golden_block', ['#4e3206', '#8c5f0e', '#cc9a1e', '#f2c944', '#fff1a6'], 'A shiny gold chair. It faces the way you face when you place it. Stand still on it to sit.'],
];
const MFURN_BY = {}; // id -> its row
for (const [t, id, name, base, part, ramp, desc] of MFURN) {
  if (BLOCK[t]) console.error('metalfurn.js: block number used twice: ' + t);
  const bb = BLOCK[ITEMS[base].block];
  BLOCK[t] = { id, name, hits: bb.hits || 2, art: 'deco', solid: false, fx: [ramp[2], ramp[3], ramp[0]] };
  if (bb.plat) BLOCK[t].plat = true;
  ITEMS[id] = { name, kind: 'block', block: t, desc: desc + ' ' + name + ' = ' + ITEMS[base].name + ' + ' + ITEMS[part].name + '.', rarity: 'Uncommon' };
  ITEMS[id + '_seed'] = { name: name + ' Seed', kind: 'seed', from: id, desc: 'Plant it on top of a block to grow a ' + name + ' Tree.', rarity: 'Uncommon' };
  SEED_COLOR[id] = [ramp[2], ramp[0], ramp[4]];
  TREE_TIME[id] = 240;
  SEED_CHANCE[id] = 0.3;
  const key = [base, part].sort().join('+');
  if (SPLICE[key] && SPLICE[key] !== id) console.error('metalfurn.js: recipe already used: ' + key + ' (' + SPLICE[key] + ')');
  SPLICE[key] = id;
  if (base !== 'wooden_table') FACING.add(t);
  if (base === 'zigzag_stairs') STAIR_TYPES.add(t);
  if (SEATS[base] !== undefined) SEATS[id] = SEATS[base];
  if (typeof FIT_KEEP !== 'undefined') FIT_KEEP.add(id);
  MFURN_BY[id] = { t, base, ramp };
}

// ---------- the recolour ----------
const hexRgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
// pick(r, g, b): which pixels change (the rest stay as they are)
function mfRecolor(src, ramp, pick) {
  if (!src || !src.width) return null;
  const W = src.width,
    H = src.height,
    c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d');
  x.drawImage(src, 0, 0);
  const d = x.getImageData(0, 0, W, H),
    p = d.data,
    R = ramp.map(hexRgb),
    lum = (i) => 0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2];
  let lo = 1e9,
    hi = -1e9;
  for (let i = 0; i < p.length; i += 4) if (p[i + 3] && (!pick || pick(p[i], p[i + 1], p[i + 2]))) {
    const l = lum(i);
    lo = Math.min(lo, l);
    hi = Math.max(hi, l);
  }
  const span = Math.max(1, hi - lo);
  for (let i = 0; i < p.length; i += 4) {
    if (!p[i + 3] || (pick && !pick(p[i], p[i + 1], p[i + 2]))) continue;
    const u = ((lum(i) - lo) / span) * (R.length - 1),
      k = Math.min(R.length - 2, Math.floor(u)),
      f = u - k;
    for (let j = 0; j < 3; j++) p[i + j] = Math.round(R[k][j] + (R[k + 1][j] - R[k][j]) * f);
  }
  x.putImageData(d, 0, 0);
  return c;
}
// the couch: only its red cloth turns blue (its wooden feet / outline of another colour stay)
const mfReddish = (r, g, b) => r > g + 25 && r > b + 25;
const MF_PIC = {};
function mfPic(id, key, src) {
  const k = id + ':' + key;
  if (MF_PIC[k]) return MF_PIC[k];
  if (!src || !src.width) return null;
  const m = MFURN_BY[id];
  return (MF_PIC[k] = mfRecolor(src, m.ramp, m.base === 'couch' ? mfReddish : null));
}
// the picture of `id` for tile i at (x, y) (or the icon when i < 0)
function mfTilePic(id, i, x, y) {
  const m = MFURN_BY[id];
  const left = i >= 0 && faceLeftAt(i),
    same = (xx) => i >= 0 && inW(xx, y) && fg[at(xx, y)] === m.t && (m.base === 'wooden_table' || faceLeftAt(at(xx, y)) === left),
    j = (same(x - 1) ? 1 : 0) | (same(x + 1) ? 2 : 0);
  if (m.base === 'zigzag_stairs') return mfPic(id, left ? 'L' : 'R', stairPic(left));
  if (m.base === 'wooden_table') return mfPic(id, 't' + j, tablePic(j));
  if (m.base === 'couch') return mfPic(id, 'c' + j + (left ? 'L' : 'R'), couchPic(j, i < 0 ? true : left));
  return mfPic(id, left ? 'L' : 'R', chairPic(left));
}
drawNewBlock = ((prev) =>
  function (b, x, y, px, py, T) {
    if (!b || !MFURN_BY[b.id]) return prev(b, x, y, px, py, T);
    const pic = mfTilePic(b.id, at(x, y), x, y);
    if (pic) g.drawImage(pic, px, py, T, T);
  })(drawNewBlock);
for (const [, id] of MFURN) SHOP_ICON[id] = () => mfTilePic(id, -1, 0, 0) || document.createElement('canvas');
