// The Paint Brush (owner, Dec 13 2026, brush.aseprite: "add mo nga na tools brush, kapag equip may option din sa info,
// may colors dun na ganto, draggable yung circle para nag-iiba kulay nung paint, tapos kapag click sa tile nagiging
// ganun yung kulay niya, tapos may animation yan kapag naglalakad"). Name, price by Claude (Rare, Shop 15,000).
// - Held up behind the head like the Shadow Longsword (pxswords.js PXS.paint_brush: 3 frames played while walking,
//   its paint drawn in your colour: brsPaintPic / brsColorOf).
// - (owner, Dec 13 2026 later: "gawa ka na lang ng paint container na may color, yun na lang gawin paint pang brush,
//   parang yung sa rod ... mamimili ng bait, pero sa brush pipili ng paint") the free colour picker is gone: PAINT
//   CANS (BRS_PAINTS, 10 colours, Shop packs of 10) are the colours. Tap the brush in the bag (or the worn hand cell)
//   -> PAINT BRUSH pop-up: pick a paint like a bait (with how many you have), or "Remove paint" (free: takes paint
//   off). Each tile painted uses ONE can of it. The pick is kept in the player save (brsPaint).
// - Holding it, a click on a block you may build on (in reach) paints it: the block keeps its look but takes the
//   colour (its shading in grey times the colour: white parts become exactly your colour, shade lines darker shades). Painting does not
//   break anything; doors, locks and blocks that can't be broken can't be painted.
// - Paint belongs to the world: `tilePaint` (tile -> [block number, 0xRRGGBB]), saved with it (`pt`), sent live to the
//   players there (Net 'paint' on the build channel), and it goes when the block on that tile is gone or changed.
// Loaded after pxswords.js / actions.js and before main.js.
// ===== paintbrush =====
const BRS_ID = 'paint_brush',
  BRS_DEFAULT = 0x474747;
const brsHex = (c) => '#' + (c >>> 0).toString(16).padStart(6, '0').slice(-6);
// [id, name, colour]
const BRS_PAINTS = [
  ['red_paint', 'Red Paint', 0xe8303e],
  ['orange_paint', 'Orange Paint', 0xf08a24],
  ['yellow_paint', 'Yellow Paint', 0xf6d23a],
  ['green_paint', 'Green Paint', 0x4cc04a],
  ['blue_paint', 'Blue Paint', 0x2f6ae0],
  ['purple_paint', 'Purple Paint', 0x8a4ad0],
  ['pink_paint', 'Pink Paint', 0xf07ab8],
  ['white_paint', 'White Paint', 0xf4f4f4],
  ['black_paint', 'Black Paint', 0x2a2a30],
  ['brown_paint', 'Brown Paint', 0x8a5a32],
  // (owner, Dec 13 2026: "dagdag ka pa ng ibang kulay ng paint") 10 more
  ['aqua_paint', 'Aqua Paint', 0x2ad0d0],
  ['sky_blue_paint', 'Sky Blue Paint', 0x7ac8f6],
  ['lime_paint', 'Lime Paint', 0xa8e63a],
  ['dark_green_paint', 'Dark Green Paint', 0x1f6a32],
  ['maroon_paint', 'Maroon Paint', 0x7a1a2a],
  ['navy_paint', 'Navy Paint', 0x1c2a6a],
  ['gray_paint', 'Gray Paint', 0x8a8e98],
  ['gold_paint', 'Gold Paint', 0xe8b830],
  ['beige_paint', 'Beige Paint', 0xe8d4aa],
  ['magenta_paint', 'Magenta Paint', 0xd82ab0],
];
const BRS_PAINT = Object.fromEntries(BRS_PAINTS.map(([id, name, c]) => [id, { name, c }])),
  BRS_PACK = 10,
  BRS_PACK_GOLD = 300,
  BRS_BARE = 0x474747; // no paint picked: his grey
let brsPaint = null, // the paint can picked (an id of BRS_PAINTS) or null
  brsErase = false;
// the colour the brush has now (its picked paint's, or grey)
// (owner, Dec 14 2026: "kapag naka remove paint, normal na itsura na lang na naka-off yung paint") no paint picked, or
// Remove Paint on: null = the bare brush (no paint layer drawn)
const brsCur = () => (!brsErase && brsPaint && BRS_PAINT[brsPaint] ? BRS_PAINT[brsPaint].c : null);
// the paint cans: items (kind 'paint'), sold in the Shop (TOOLS) in packs; (Dec 14 2026) their pictures are the owner's
// blue-paint.ase recoloured (art-source/items/paint_cans_cut.py -> assets/items/paint_cans.png, BRS_PAINTS order)
const BRS_CANS = new Image();
BRS_CANS.src = 'assets/items/paint_cans.png';
const BRS_CAN_PIC = {};
function brsCanPic(id) {
  let c = BRS_CAN_PIC[id];
  if (!c) {
    c = BRS_CAN_PIC[id] = document.createElement('canvas');
    c.width = c.height = 32;
  }
  if (!c._done && BRS_CANS.complete && BRS_CANS.naturalWidth) {
    const x = c.getContext('2d'),
      k = BRS_PAINTS.findIndex((p) => p[0] === id);
    x.imageSmoothingEnabled = false;
    x.drawImage(BRS_CANS, k * 32, 0, 32, 32, 0, 0, 32, 32);
    c._done = true;
  }
  return c;
}
BRS_CANS.onload = () => {
  for (const [id] of BRS_PAINTS) {
    brsCanPic(id);
    if (typeof ICON !== 'undefined') delete ICON[id];
  }
  if (typeof renderBars === 'function' && typeof inWorld !== 'undefined' && inWorld) renderBars();
};
// (owner, Dec 14 2026: "yung mga paint color i-recipe mo din, gawa ka ng glue via pixel, yun yung ilagay mo na recipe,
// add ka lang ng isa para maging glue") made in a STOVE like the dyed hairs: GLUE = Water Bucket + Sugar Cane (2 glue a
// pair), each PAINT = Glue + its colour's block (BRS_PAINT_FROM; 5 cans a pair). Glue picture: assets/items/glue.png
// (the owner's glue.aseprite, via paint_cans_cut.py).
const BRS_GLUE = 'glue',
  BRS_GLUE_MAKES = 2,
  BRS_PAINT_MAKES = 5,
  BRS_GLUE_FROM = ['water_bucket', 'sugar_cane'];
const BRS_PAINT_FROM = {
  red_paint: 'red_block',
  orange_paint: 'orange_block',
  yellow_paint: 'yellow_block',
  green_paint: 'green_block',
  blue_paint: 'blue_block',
  purple_paint: 'purple_block',
  pink_paint: 'rose',
  white_paint: 'white_block',
  black_paint: 'black_block',
  brown_paint: 'brown_block',
  aqua_paint: 'aqua_block',
  sky_blue_paint: 'ice',
  lime_paint: 'leaf_block',
  dark_green_paint: 'dark_green_block',
  maroon_paint: 'dark_red_block',
  navy_paint: 'dark_blue_block',
  gray_paint: 'grey_block',
  gold_paint: 'golden_block',
  beige_paint: 'sand',
  magenta_paint: 'dark_purple_block',
};
const brsName = (id) => (ITEMS[id] ? ITEMS[id].name : id);
ITEMS[BRS_GLUE] = {
  name: 'Glue',
  kind: 'item',
  rarity: 'Common',
  desc: 'Sticky glue. Made in a Stove: ' + brsName(BRS_GLUE_FROM[0]) + ' + ' + brsName(BRS_GLUE_FROM[1]) + ' (2 Glue). Glue + a coloured block in a Stove makes 5 paint cans for the Paint Brush.',
};
const BRS_GLUE_IMG = new Image();
BRS_GLUE_IMG.src = 'assets/items/glue.png';
const BRS_GLUE_PIC = document.createElement('canvas');
BRS_GLUE_PIC.width = BRS_GLUE_PIC.height = 32;
BRS_GLUE_IMG.onload = () => {
  BRS_GLUE_PIC.getContext('2d').drawImage(BRS_GLUE_IMG, 0, 0);
  if (typeof ICON !== 'undefined') delete ICON[BRS_GLUE];
};
SHOP_ICON[BRS_GLUE] = () => BRS_GLUE_PIC;
for (const [id, name] of BRS_PAINTS) {
  ITEMS[id] = {
    name,
    kind: 'paint',
    desc: 'A can of ' + name.toLowerCase() + ' for the Paint Brush: pick it in the brush (tap the brush in your bag), then click blocks. One can paints one block. Grows on a tree: ' + name + ' = ' + brsName(BRS_PAINT_FROM[id]) + ' + Sugar Cane. Or a Stove: Glue + ' + brsName(BRS_PAINT_FROM[id]) + ' (5 cans).',
    rarity: 'Common',
  };
  SHOP_ICON[id] = () => brsCanPic(id);
  // (owner, Dec 18 2026: "yung paint colors each sa shop alisin mo na, dapat farmable na lang, yung na-recipe na
  // seedable") not sold one by one any more (the Paint Set still has them): every paint has a SEED, made by splicing
  // its colour block's seed (BRS_PAINT_FROM) with a Sugar Cane seed (data/farming.json); its tree grows cans of it
  const col = brsHex(BRS_PAINT[id].c);
  ITEMS[id + '_seed'] = { name: name + ' Seed', kind: 'seed', from: id, desc: 'Plant it on top of a block to grow a ' + name + ' Tree: it gives cans of ' + name.toLowerCase() + '.', rarity: 'Common' };
  SEED_COLOR[id] = [col, '#c8ccd6', '#ffffff'];
  TREE_TIME[id] = 600; // (BRS_TREE_S below)
  SEED_CHANCE[id] = 0.3;
}
for (let k = SHOP.length - 1; k >= 0; k--) if (BRS_PAINT[SHOP[k].id]) SHOP.splice(k, 1); // (in case another file listed one)
// a paint tree ripens in BRS_TREE_S whatever its recipe's rarity (by rarity, Sugar Cane's would make it 2+ hours)
const BRS_TREE_S = 600;
treeTime = ((prev) =>
  function (seed) {
    return BRS_PAINT[String(seed).replace(/_seed$/, '')] ? BRS_TREE_S : prev(seed);
  })(treeTime);
// the Stove: cook glue / paint from what was inside when it is opened (dyes.js does the hairs the same way)
function brsCook(i, inside) {
  const have = (id) => inside.filter((d) => d.id === id && d.qty > 0 && drops.includes(d)),
    count = (id) => have(id).reduce((n, d) => n + d.qty, 0),
    takeOut = (id, n) => {
      for (const d of have(id)) {
        if (n <= 0) break;
        const k = Math.min(n, d.qty);
        n -= k;
        if (k < d.qty) {
          d.qty -= k;
          Net.sendDrop(d);
        } else {
          const j = drops.indexOf(d);
          if (j >= 0) drops.splice(j, 1);
          d.qty = 0;
          Net.takeDrop(d.uid);
        }
      }
    };
  const x = i % WW,
    y = (i / WW) | 0,
    made = [],
    make = (a, b, out, per) => {
      const n = Math.min(count(a), count(b));
      if (n <= 0) return;
      takeOut(a, n);
      takeOut(b, n);
      spawnDrop(out, x * TS + 16, y * TS + 16, n * per, 0.25, playerName);
      made.push(n * per + ' ' + ITEMS[out].name);
    };
  make(BRS_GLUE_FROM[0], BRS_GLUE_FROM[1], BRS_GLUE, BRS_GLUE_MAKES);
  for (const [id] of BRS_PAINTS) make(BRS_GLUE, BRS_PAINT_FROM[id], id, BRS_PAINT_MAKES);
  if (!made.length) return;
  smoke(x, y, 8, 1.1);
  Sfx.play('pickup');
  toast('Stove: ' + made.join(', ') + '!');
  saveWorld();
}
if (typeof toggleStore === 'function' && typeof STOVE_T !== 'undefined')
  toggleStore = ((prev) =>
    function (i) {
      const opening = fg[i] === STOVE_T && !!(vari[i] & STORE_SHUT),
        inside = opening ? drops.filter((d) => dropTile(d) === i && dropHidden(d)) : [];
      prev(i);
      if (opening && inside.length) brsCook(i, inside);
    })(toggleStore);
// (owner, Dec 14 2026: "gawa ka ng set niyan sa shop, 20x each colour, kasama brush") the PAINT SET: the brush + 20 of
// every paint (Shop SETS, BRS_SET_GOLD 22,000: price by Claude; concert.js itemSet; schema.sql row)
const BRS_SET_GOLD = 22000;
itemSet({ id: 'set_paint', name: 'Paint Set', gold: BRS_SET_GOLD, get: [[BRS_ID, 1], ...BRS_PAINTS.map(([id]) => [id, 20])] });

const tilePaint = new Map(); // tile index -> [block number when painted, 0xRRGGBB]
// (owner, Dec 14 2026: "yung brush hindi napapaint yung bg, dapat na-paint din") painted BACKGROUNDS: tile -> [wall
// number when painted, 0xRRGGBB]; saved as `pb`, sent live like the blocks' paint with t = -(wall number)
const bgPaint = new Map();
const BRS_REMOTE = new Map(); // another player's id -> the colour they last painted with (their brush shows it)
const brsOk = (c) => Number.isInteger(c) && c >= 0 && c <= 0xffffff;
const brsHeld = () => hand === BRS_ID;

// ---------- the brush picture's paint, in a colour ----------
const BRS_PAINT_IMG = new Image();
BRS_PAINT_IMG.src = 'assets/items/held_paint_brush_paint.png';
const BRS_PAINT_PICS = new Map();
function brsPaintPic(col) {
  if (col === null || col === undefined) return null; // bare brush
  if (!BRS_PAINT_IMG.complete || !BRS_PAINT_IMG.naturalWidth) return null;
  let c = BRS_PAINT_PICS.get(col);
  if (c) return c;
  const w = BRS_PAINT_IMG.naturalWidth,
    h = BRS_PAINT_IMG.naturalHeight;
  c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d');
  x.drawImage(BRS_PAINT_IMG, 0, 0);
  // his paint is one flat grey: the colour, a little darker on its bottom row of each lump for some shape
  const im = x.getImageData(0, 0, w, h),
    d = im.data,
    r = (col >> 16) & 255,
    gg = (col >> 8) & 255,
    b = col & 255;
  for (let y = 0; y < h; y++)
    for (let i = 0; i < w; i++) {
      const k = (y * w + i) * 4;
      if (!d[k + 3]) continue;
      const below = y + 1 < h ? d[k + w * 4 + 3] : 0,
        above = y > 0 ? d[k - w * 4 + 3] : 0,
        f = !below ? 0.78 : !above ? 1.12 : 1;
      d[k] = Math.min(255, r * f);
      d[k + 1] = Math.min(255, gg * f);
      d[k + 2] = Math.min(255, b * f);
    }
  x.putImageData(im, 0, 0);
  if (BRS_PAINT_PICS.size > 40) BRS_PAINT_PICS.clear();
  BRS_PAINT_PICS.set(col, c);
  return c;
}
// whose colour a drawn brush shows: yours, or the colour that player last painted with
function brsColorOf(c) {
  if (!c || (typeof pxIsMe === 'function' && pxIsMe(c))) return brsCur();
  return (c.id && BRS_REMOTE.get(c.id)) || null;
}
// bag / hotbar / Shop icon: the brush with its paint in your colour, laid diagonally
if (typeof HDT_ART !== 'undefined')
  HDT_ART[BRS_ID] = () => {
    const c = document.createElement('canvas');
    c.width = c.height = 32;
    const im = PXS_IMG[BRS_ID];
    if (!im || !im.complete || !im.naturalWidth) return c;
    const x = c.getContext('2d'),
      w = im.naturalWidth / 3,
      h = im.naturalHeight,
      s = Math.min(1, 42 / w),
      pp = brsPaintPic(brsCur());
    x.imageSmoothingEnabled = false;
    x.translate(16, 16);
    x.rotate(-Math.PI / 4);
    x.drawImage(im, 0, 0, w, h, (-w * s) / 2, (-h * s) / 2, w * s, h * s);
    if (pp) x.drawImage(pp, 0, 0, w, h, (-w * s) / 2, (-h * s) / 2, w * s, h * s);
    return c;
  };
BRS_PAINT_IMG.onload = () => brsIconRefresh();
function brsIconRefresh() {
  if (typeof ARTS !== 'undefined') delete ARTS['hdtool:' + BRS_ID];
  if (typeof ICON !== 'undefined') delete ICON[BRS_ID];
  if (typeof renderBars === 'function' && typeof inWorld !== 'undefined' && inWorld) renderBars();
}

// ---------- painted tiles: drawn on the block layer in their colour ----------
const BRS_TMP = [document.createElement('canvas')];
const brsPaintAt = (i) => {
  const p = tilePaint.get(i);
  return p && p[0] === fg[i] ? p[1] : null;
};
// (owner, Dec 14 2026: "sobrang lag na kapag naglagay ng paint sa block, sa mobile lalo kapag marami") a painted tile
// was re-coloured every frame by copying it back off the block layer and blending it there (slow on phones). Now its
// coloured picture is made ONCE into a small canvas and kept (BRS_TILE: key = block, the 8 neighbours' blocks (joins /
// corners), its vari, size and colour), then just drawn: a painted tile now costs one drawImage a frame, like any other.
// (Dec 18 2026: an animated block is coloured again every frame instead, so it keeps moving: brsAnimated)
const BRS_TILE = new Map(),
  BRS_TILE_MAX = 1500;
function brsTint(cv, n, col) {
  const [A] = BRS_TMP;
  if (A.width !== n) A.width = A.height = n;
  const a = A.getContext('2d'),
    x = cv.getContext('2d');
  a.clearRect(0, 0, n, n);
  a.drawImage(cv, 0, 0);
  // its shading in grey ('saturation' with a grey), times the colour ('multiply'): white parts become exactly the
  // colour, the shade lines / darker parts darker shades of it; cut back to the tile's own shape
  x.globalCompositeOperation = 'saturation';
  x.fillStyle = '#808080';
  x.fillRect(0, 0, n, n);
  x.globalCompositeOperation = 'multiply';
  x.fillStyle = brsHex(col);
  x.fillRect(0, 0, n, n);
  x.globalCompositeOperation = 'destination-in';
  x.drawImage(A, 0, 0);
  x.globalCompositeOperation = 'source-over';
}
// does block type t animate? Found once per type: drawn at three moments (the game clock `now` moved) and compared.
const BRS_ANIM = new Map(),
  BRS_FRAME = document.createElement('canvas');
function brsAnimated(t, n, raw) {
  if (BRS_ANIM.has(t)) return BRS_ANIM.get(t);
  let anim = false;
  const keep = now,
    pics = [];
  try {
    for (const dt of [0, 173, 419, 911]) {
      now = keep + dt;
      const c = document.createElement('canvas');
      c.width = c.height = n;
      raw(c);
      pics.push(c.getContext('2d').getImageData(0, 0, n, n).data);
    }
    const a = pics[0];
    for (let k = 1; k < pics.length && !anim; k++) {
      const d = pics[k];
      for (let j = 0; j < a.length; j += 4)
        if (a[j] !== d[j] || a[j + 1] !== d[j + 1] || a[j + 2] !== d[j + 2] || a[j + 3] !== d[j + 3]) {
          anim = true;
          break;
        }
    }
  } catch (e) {
    anim = false;
  } finally {
    now = keep;
  }
  BRS_ANIM.set(t, anim);
  return anim;
}
drawTileBlock = ((prev) =>
  function (b, t, i, x, y, ox, oy, T) {
    if (!tilePaint.size || typeof BLOCK_LAYERS === 'undefined' || g !== BLOCK_LAYERS.g) return prev(b, t, i, x, y, ox, oy, T);
    const col = brsPaintAt(i);
    if (col === null) return prev(b, t, i, x, y, ox, oy, T);
    const n = Math.ceil(T) + 1;
    // (owner, Dec 18 2026: "kapag nag paint sa mismong vend hindi lumilitaw yung icon ng binibenta") a Vending Machine /
    // Display Box: only the machine is coloured (and kept); what is inside is drawn over it, uncoloured, every frame
    const art = BLOCK[t] && BLOCK[t].art,
      holder = art === 'vend' && typeof vends !== 'undefined' ? vends : art === 'disp' && typeof displays !== 'undefined' ? displays : null,
      inside = holder ? holder.get(i) : undefined;
    // draws the block alone on canvas c (as the block layer, so corners / strokes come out the same)
    const raw = (c) => {
      const cx = c.getContext('2d'),
        G = g,
        LG = BLOCK_LAYERS.g;
      cx.clearRect(0, 0, c.width, c.height);
      cx.imageSmoothingEnabled = G.imageSmoothingEnabled;
      g = cx;
      BLOCK_LAYERS.g = cx;
      if (holder && inside !== undefined) holder.delete(i); // (the empty machine)
      try {
        prev(b, t, i, x, y, -x * T, -y * T, T);
      } finally {
        g = G;
        BLOCK_LAYERS.g = LG;
        if (holder && inside !== undefined) holder.set(i, inside);
      }
    };
    let c;
    if (brsAnimated(t, n, raw)) {
      // (owner, Dec 18 2026: "kapag may animation na block hindi na gumagana yung animation") an animated block is
      // drawn and coloured again every frame (on one reused canvas), so it keeps moving
      c = BRS_FRAME;
      if (c.width !== n) c.width = c.height = n;
      raw(c);
      brsTint(c, n, col);
    } else {
      let key = t + ':' + vari[i] + ':' + n + ':' + col; // (no time in it: a still block's coloured picture is kept)
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) if (dx || dy) key += ',' + (inW(x + dx, y + dy) ? fg[at(x + dx, y + dy)] : -1);
      c = BRS_TILE.get(key);
      if (!c) {
        c = document.createElement('canvas');
        c.width = c.height = n;
        raw(c);
        brsTint(c, n, col);
        if (BRS_TILE.size >= BRS_TILE_MAX) BRS_TILE.clear();
        BRS_TILE.set(key, c);
      }
    }
    const px = Math.floor(ox + x * T),
      py = Math.floor(oy + y * T);
    g.drawImage(c, px, py);
    if (inside) {
      if (art === 'vend' && inside.id && inside.n > 0) drawVendItem(inside, px, py, T);
      else if (art === 'disp' && typeof inside === 'string') drawFitted(px, py, T, inside); // (Dec 25 2026: the whole tile, as display.js)
    }
  })(drawTileBlock);

// a painted background: its picture coloured once and kept (BRS_BG: key = wall, size, colour), then drawn as usual
const BRS_BG = new Map();
const brsBgPaintAt = (i) => {
  const p = bgPaint.get(i);
  return p && p[0] === bg[i] ? p[1] : null;
};
bgImage = ((prev) =>
  function (v, i, ...a) {
    const pic = prev(v, i, ...a);
    if (!bgPaint.size || i === undefined || !pic) return pic;
    const col = brsBgPaintAt(i);
    if (col === null) return pic;
    const w = pic.width || pic.naturalWidth || 32,
      key = v + ':' + w + ':' + col;
    let c = BRS_BG.get(key);
    if (!c) {
      c = document.createElement('canvas');
      c.width = c.height = w;
      c.getContext('2d').drawImage(pic, 0, 0, w, w);
      brsTint(c, w, col);
      if (BRS_BG.size >= BRS_TILE_MAX) BRS_BG.clear();
      BRS_BG.set(key, c);
    }
    return c;
  })(bgImage);

// ---------- saved with the world ----------
worldData = ((prev) =>
  function () {
    const w = prev();
    const pt = [];
    for (const [i, [t, c]] of tilePaint) if (fg[i] === t) pt.push([i, t, c]);
    if (pt.length) w.pt = pt;
    const pb = [];
    for (const [i, [t, c]] of bgPaint) if (bg[i] === t) pb.push([i, t, c]);
    if (pb.length) w.pb = pb;
    return w;
  })(worldData);
applyWorld = ((prev) =>
  function (w, ...a) {
    tilePaint.clear();
    bgPaint.clear();
    const r = prev(w, ...a);
    if (w && Array.isArray(w.pb))
      for (const e of w.pb) if (Array.isArray(e) && Number.isInteger(e[0]) && e[0] >= 0 && e[0] < bg.length && Number.isInteger(e[1]) && brsOk(e[2])) bgPaint.set(e[0], [e[1], e[2]]);
    if (w && Array.isArray(w.pt))
      for (const e of w.pt) if (Array.isArray(e) && Number.isInteger(e[0]) && e[0] >= 0 && e[0] < fg.length && Number.isInteger(e[1]) && brsOk(e[2])) tilePaint.set(e[0], [e[1], e[2]]);
    return r;
  })(applyWorld);
genWorld = ((prev) =>
  function (...a) {
    tilePaint.clear();
    bgPaint.clear();
    return prev(...a);
  })(genWorld);

// ---------- the player's colour (player save) ----------
playerData = ((prev) =>
  function () {
    const p = prev();
    p.brsPaint = brsPaint;
    return p;
  })(playerData);
applyPlayer = ((prev) =>
  function (p) {
    const r = prev(p);
    brsPaint = p && BRS_PAINT[p.brsPaint] ? p.brsPaint : null;
    brsErase = false;
    return r;
  })(applyPlayer);

// ---------- painting: a click on a block while holding the brush ----------
const brsCanPaint = (i) => {
  const t = fg[i],
    b = t && BLOCK[t];
  if (!b || b.hits === Infinity || b.lock || b.alock || isLockT(t) || (typeof isALockT === 'function' && isALockT(t)) || isDoorT(t)) return false;
  return true;
};
function brsApply(i, col) {
  if (col === null) tilePaint.delete(i);
  else tilePaint.set(i, [fg[i], col]);
}
act = ((prev) =>
  function () {
    if (!brsHeld() || P.dead || doorTrip) return prev();
    const { x, y } = tileUnder();
    if (!inW(x, y)) return prev();
    const i = at(x, y);
    // (owner, Dec 14 2026: "kahit naka-wear yung brush, kapag click sa pinto na nandun nakatayo is na-click niya; yung
    // bg na-click din parang blocks, gaya sa rods") like the rods: a door, a tree, another player, a background with no
    // block on it or a block that can't be painted is clicked as usual (go in the door, punch the bg / the block, ...)
    // (later the same day: "hindi napapaint yung bg, dapat na-paint din") a background with no block on it is painted
    const onBg = !fg[i] && !!bg[i] && !trees.has(i);
    if ((!onBg && (!fg[i] || !brsCanPaint(i))) || trees.has(i) || isDoorTile(x, y) || (typeof Net !== 'undefined' && Net.bodyAt && Net.bodyAt(ptr.x, ptr.y))) return prev();
    if (!inReach(x, y)) return;
    if (!canEdit(true, i)) return toast("You can't paint here");
    if (!brsErase && !brsPaint) return toast('Pick a paint: tap the brush in your bag');
    if (!brsErase && !countItem(brsPaint)) return toast('Out of ' + BRS_PAINT[brsPaint].name + ': get more in the Shop');
    const col = brsErase ? null : BRS_PAINT[brsPaint].c,
      had = onBg ? brsBgPaintAt(i) : brsPaintAt(i);
    // (owner: "nawawala kapag nag-spam ako, dapat kapag click-click continues lang, titigil kapag hindi na nag-click")
    // every click keeps the wipe going, even on a tile that already has this colour (then nothing is used / sent)
    brsWipeAt = { x: x * TS + 16, y: y * TS + 16, t0: now };
    if (had === col) {
      const cx = P.x + P.w / 2;
      if (Math.abs(x * TS + 16 - cx) > 2) P.face = x * TS + 16 > cx ? 1 : -1;
      return;
    }
    if (!brsErase) {
      takeItem(brsPaint); // one can per block
      renderBars();
    }
    if (onBg) {
      if (col === null) bgPaint.delete(i);
      else bgPaint.set(i, [bg[i], col]);
    } else brsApply(i, col);
    startPlace(x * TS + 16, y * TS + 16);
    brsSwish();
    breakPuffs(x, y); // (owner: "lagyan mo ng smoke na effect din") the break smoke on the painted tile
    if (typeof Net !== 'undefined' && Net.sendPaint) Net.sendPaint(i, onBg ? -bg[i] : fg[i], col);
    brsSaveSoon();
  })(act);
// (owner, Dec 13 2026: "ibahin mo yung sfx, dapat pang brush") a soft bristle swish made on the spot (no sound file):
// a short burst of noise through a band-pass filter that sweeps down, quick in and out, a little different each time
let brsNoise = null;
function brsSwish() {
  if (typeof settings !== 'undefined' && settings.sound === false) return;
  const ac = typeof Sfx !== 'undefined' && Sfx.ctx && Sfx.ctx();
  if (!ac || ac.state !== 'running') return;
  if (!brsNoise || brsNoise.sampleRate !== ac.sampleRate) {
    const n = Math.floor(ac.sampleRate * 0.4);
    brsNoise = ac.createBuffer(1, n, ac.sampleRate);
    const d = brsNoise.getChannelData(0);
    let last = 0;
    for (let k = 0; k < n; k++) d[k] = last = last * 0.55 + (Math.random() * 2 - 1) * 0.45; // softened noise
  }
  const t = ac.currentTime,
    len = 0.16 + Math.random() * 0.06,
    src = ac.createBufferSource(),
    bp = ac.createBiquadFilter(),
    gn = ac.createGain();
  src.buffer = brsNoise;
  bp.type = 'bandpass';
  bp.Q.value = 1.4;
  const f0 = 2600 + Math.random() * 900;
  bp.frequency.setValueAtTime(f0, t);
  bp.frequency.exponentialRampToValueAtTime(f0 * 0.38, t + len);
  gn.gain.setValueAtTime(0.0001, t);
  gn.gain.exponentialRampToValueAtTime(0.5, t + 0.03);
  gn.gain.exponentialRampToValueAtTime(0.0001, t + len);
  src.connect(bp).connect(gn).connect(ac.destination);
  src.start(t, Math.random() * 0.15);
  src.stop(t + len + 0.02);
}
// a little later, so a row of clicks is one save
let brsSaveT = 0;
function brsSaveSoon() {
  clearTimeout(brsSaveT);
  brsSaveT = setTimeout(() => typeof saveWorld === 'function' && saveWorld(), 1500);
}
// someone else painted (the build channel)
Net.onPaint = (p) => {
  if (!p || !Number.isInteger(p.i) || p.i < 0 || p.i >= fg.length) return;
  if (Number.isInteger(p.t) && p.t < 0) {
    // a background (t = -(wall number))
    if (p.c === null || p.c === undefined) bgPaint.delete(p.i);
    else if (brsOk(p.c) && bg[p.i] === -p.t) bgPaint.set(p.i, [-p.t, p.c]);
  } else if (p.c === null || p.c === undefined) tilePaint.delete(p.i);
  else if (brsOk(p.c) && Number.isInteger(p.t) && fg[p.i] === p.t) tilePaint.set(p.i, [p.t, p.c]);
  if (p.id && brsOk(p.c)) BRS_REMOTE.set(p.id, p.c);
  else if (p.id && (p.c === null || p.c === undefined)) BRS_REMOTE.delete(p.id); // they are removing paint: bare
  breakPuffs(p.i % WW, Math.floor(p.i / WW)); // their smoke too
};

// ---------- the PAINT BRUSH pop-up: pick a paint (like the rod's bait) ----------
const BRS_CSS = document.createElement('style');
BRS_CSS.textContent =
  // (owner, Dec 13 2026: "naka-fit na ba sa android, liitan mo, yung list ng paint lagyan mo ng scroll, 3 column lang")
  // 3 across, about 3 rows showing, the rest scrolls; smaller on short (phone) screens
  '.brspop .paints{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin:6px 0;max-height:min(210px,38vh);overflow-y:auto;padding-right:3px}' +
  '.brspop .paint{display:flex;flex-direction:column;align-items:center;gap:1px;padding:3px 2px;border-radius:8px;border:2px solid rgba(255,255,255,.15);background:rgba(0,0,0,.25);color:inherit;font:inherit;font-size:11px;cursor:pointer}' +
  '.brspop .paint.on{border-color:#ffd23f;background:rgba(255,210,63,.18)}' +
  '.brspop .paint.none{opacity:.4}' +
  '.brspop .paint canvas{width:28px;height:28px;image-rendering:pixelated}' +
  '.brspop .paint.erase b{font-size:22px;line-height:32px}' +
  '@media (max-height:520px){.brspop .vend{display:none}.brspop .paints{max-height:min(150px,42vh);margin:2px 0}.brspop .paint{flex-direction:row;justify-content:flex-start;gap:5px;padding:3px 6px;font-size:10px}.brspop .paint canvas{width:22px;height:22px}.brspop .paint small{margin-left:auto}}';
document.head.appendChild(BRS_CSS);
function openBrushPop() {
  const body = dialog(
    'PAINT BRUSH',
    `<div class="brspop"><div class="vend"><div class="vrow"><div class="vpic"></div><div><b>${esc(ITEMS[BRS_ID].name)}</b><br>Pick a paint: one can is used for every block you paint.</div></div></div><div class="paints"></div></div>`,
    [{ label: 'Close', cls: 'ghost', run: () => {} }].concat(equipped.hand === BRS_ID ? [{ label: 'Unequip', run: () => unequip('hand') }] : hand === BRS_ID ? [{ label: 'Put away', run: () => ((hand = bareHand()), renderBars(), savePlayer()) }] : []),
  );
  body.querySelector('.vpic').appendChild(shopPic(BRS_ID));
  const row = body.querySelector('.paints');
  const draw = () => {
    row.innerHTML = '';
    for (const [id, name] of BRS_PAINTS) {
      const n = countItem(id),
        b = document.createElement('button');
      b.type = 'button';
      b.className = 'paint' + (!brsErase && brsPaint === id ? ' on' : '') + (n ? '' : ' none');
      b.appendChild(brsCanPic(id).cloneNode(false)), b.lastChild.getContext('2d').drawImage(brsCanPic(id), 0, 0);
      b.insertAdjacentHTML('beforeend', `<span>${esc(name.replace(' Paint', ''))}</span><small>x${n}</small>`);
      b.onclick = () => {
        if (!n) return toast('You have no ' + name + ': grow it from a ' + name + ' Seed (' + brsName(BRS_PAINT_FROM[id]) + ' + Sugar Cane)');
        brsPaint = id;
        brsErase = false;
        brsIconRefresh();
        savePlayer();
        // (owner, Dec 18 2026: "kapag nakapili na at nag click na ng isang paint dapat kusa ng mag close") picked: closes
        closeDialog();
      };
      row.appendChild(b);
    }
    const e = document.createElement('button');
    e.type = 'button';
    e.className = 'paint erase' + (brsErase ? ' on' : '');
    e.innerHTML = '<b>&#10006;</b><span>Remove</span><small>free</small>';
    e.onclick = () => {
      brsErase = !brsErase;
      brsIconRefresh();
      if (brsErase) return closeDialog(); // (Remove picked: closes too)
      draw();
    };
    row.appendChild(e);
  };
  draw();
}
askUnequip = ((prev) =>
  function (sl) {
    if (sl === 'hand' && equipped.hand === BRS_ID) return openBrushPop();
    return prev(sl);
  })(askUnequip);
askPutAway = ((prev) =>
  function (id) {
    if (id === BRS_ID) return openBrushPop();
    return prev(id);
  })(askPutAway);
// (owner, Dec 13 2026: "kapag pindot sa tile, dapat yung brush pinapahid niya sa tile na napindot") painting: the arm
// holding the brush turns so the bristles point at the clicked tile and WIPES on it (a quick back-and-forth) while
// the place pose lasts; the other arm hangs. The bristles point at (back arm angle + BRS_K) on the screen (facing
// right, y down; measured from screenshots), so the arm is turned to (direction to the tile - BRS_K).
// (owner: "may times ang bilis mawala yung pag-brush sa tile") your own wipe runs on its own timer (brsWipeAt,
// BRS_WIPE_MS), not the place pose's (that one stops as soon as you move a little); other players: their place pose
let brsWipeAt = null;
const BRS_WIPE_MS = 520,
  BRS_K = 0.15,
  BRS_WIPE = 0.22, // rad each way
  BRS_WIPE_HZ = 9;
blockyTarget = ((prev) =>
  function (c, s, top, sc, dy) {
    const t = prev(c, s, top, sc, dy);
    if (!s || s.tool !== BRS_ID || !c || c._swim || c._dance || typeof pxsUp !== 'function' || !pxsUp(c, BRS_ID)) return t;
    const mine = typeof pxIsMe === 'function' && pxIsMe(c),
      w = mine && brsWipeAt && now - brsWipeAt.t0 < BRS_WIPE_MS ? brsWipeAt : null;
    if (!w && (mine || !c.place)) return t;
    const pu = w ? { x: w.x, y: w.y, t: (now - w.t0) / 1000 } : c.place,
      k = sc * Z,
      shX = s.cx + c.face * (BLOCKY.back[0] - FR.w / 2) * k,
      shY = top + (BLOCKY.back[1] + dy) * k,
      dx = (s.ox + pu.x * Z - shX) * c.face,
      dyy = s.oy + pu.y * Z - shY,
      aim = Math.atan2(dyy, dx),
      wipe = BRS_WIPE * Math.sin((pu.t || 0) * BRS_WIPE_HZ * Math.PI * 2);
    return { back: aim - BRS_K + wipe, front: 0, direct: true };
  })(blockyTarget);
// (owner, Dec 13 2026: "yung muka niya dapat nagiging yung pag nag jump siya, ganun itsura dapat kapag nag brush")
// while the brush wipes, the jump face (blockyAirFace, going up) instead of the normal one
const brsWiping = (c) => {
  if (!c || c.hand !== BRS_ID) return false;
  if (typeof pxIsMe === 'function' && pxIsMe(c)) return !!(brsWipeAt && now - brsWipeAt.t0 < BRS_WIPE_MS);
  return !!c.place;
};
drawTalk = ((prev) =>
  function (c, top, sc, hdy, ...a) {
    if (brsWiping(c) && typeof blockyAirFace === 'function') {
      const f = blockyAirFace(c.skin, 'up');
      if (f) return void g.drawImage(f, (-FR.w * sc * Z) / 2, top + hdy * sc * Z, FR.w * sc * Z, FR.h * sc * Z);
    }
    return prev(c, top, sc, hdy, ...a);
  })(drawTalk);
