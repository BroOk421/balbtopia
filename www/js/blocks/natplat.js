// Grass Platform + Cave Platform (owner, Dec 26 2026, his picture of a snowy Dirt top: "gawa ka nga ng platform na ganto,
// yung grass lang kunin mo ganyan, tapos naaapakan same sa wooden platform na function; pwede ka rin gumawa na parang
// dirt na bato kakulay nung cave bg pa-platform din"; names / recipes by Claude).
// - Grass Platform (block 550, id `grass_platform`, a PLATFORM like the Wooden Platform: stand on it from above, jump up
//   through it, walk through it): only the grassy top of a Dirt block (grassTop(), so it turns snowy white while it
//   snows, render/seasonnature.js), at the top of the tile. Recipe: Grass + Wooden Platform.
// - Cave Platform (block 551, id `cave_platform`, a platform too): a rough strip of old rock in the Cave Background's
//   browns, the same height as the grass, with an uneven underside and a few cracks. Recipe: Cave Background + Wooden
//   Platform.
// Both Common. NEXT FREE BLOCK: 552. Loaded after streetplat.js.
// ===== natplat =====
const GRASSPLAT_T = 550,
  CAVEPLAT_T = 551;
for (const t of [GRASSPLAT_T, CAVEPLAT_T]) if (BLOCK[t]) console.error('natplat.js: block number used twice: ' + t);
BLOCK[GRASSPLAT_T] = { id: 'grass_platform', name: 'Grass Platform', hits: 2, art: 'deco', solid: false, plat: true, fx: ['#3f9a30', '#7ccf5a', '#163f12'] };
BLOCK[CAVEPLAT_T] = { id: 'cave_platform', name: 'Cave Platform', hits: 2, art: 'deco', solid: false, plat: true, fx: ['#4a3426', '#694b37', '#170f0a'] };
ITEMS.grass_platform = {
  name: 'Grass Platform',
  kind: 'block',
  block: GRASSPLAT_T,
  rarity: 'Common',
  desc: 'A thin layer of grass to stand on. Stand on it from above, jump up through it from below. Snowy while it snows. Grass Platform = Grass + Wooden Platform.',
};
ITEMS.cave_platform = {
  name: 'Cave Platform',
  kind: 'block',
  block: CAVEPLAT_T,
  rarity: 'Common',
  desc: 'A rough ledge of old cave rock. Stand on it from above, jump up through it from below. Cave Platform = Cave Background + Wooden Platform.',
};
ITEMS.grass_platform_seed = { name: 'Grass Platform Seed', kind: 'seed', from: 'grass_platform', desc: 'Plant it on top of a block to grow a Grass Platform Tree.', rarity: 'Common' };
ITEMS.cave_platform_seed = { name: 'Cave Platform Seed', kind: 'seed', from: 'cave_platform', desc: 'Plant it on top of a block to grow a Cave Platform Tree.', rarity: 'Common' };
SEED_COLOR.grass_platform = ['#3f9a30', '#163f12', '#7ccf5a'];
SEED_COLOR.cave_platform = ['#4a3426', '#170f0a', '#8b6b52'];
TREE_TIME.grass_platform = TREE_TIME.cave_platform = 150;
SEED_CHANCE.grass_platform = SEED_CHANCE.cave_platform = 0.3;
for (const [a, b, r] of [['grass', 'wooden_platform', 'grass_platform'], ['cave', 'wooden_platform', 'cave_platform']]) {
  const key = [a, b].sort().join('+');
  if (SPLICE[key] && SPLICE[key] !== r) console.error('natplat.js: recipe already used: ' + key);
  SPLICE[key] = r;
}
// the cave rock ledge (32 x 32, the rock in the top ~10 rows, see-through under it)
const CAVEPLAT_COL = ['#170f0a', '#2f2018', '#4a3426', '#694b37', '#8b6b52'];
let CAVEPLAT_PIC = null;
function cavePlatPic() {
  return (CAVEPLAT_PIC ||= hdCanvas((x, { P, R }) => {
    for (let i = 0; i < 32; i++) {
      const n = hdNoise(i, 7, 21),
        h = 8 + Math.round(Math.sin(i * 0.55) * 1 + n * 2); // uneven underside
      for (let j = 1; j < h; j++) {
        const v = hdNoise(i, j, 22);
        let col = j < 3 ? CAVEPLAT_COL[4] : j < h * 0.55 ? CAVEPLAT_COL[3] : CAVEPLAT_COL[2];
        if (v < 0.1) col = CAVEPLAT_COL[1]; // dark specks
        else if (v > 0.93 && j > 2) col = CAVEPLAT_COL[4]; // light grains
        P(i, j, col);
      }
      P(i, h, CAVEPLAT_COL[1]); // shaded underside
      P(i, h + 1, 'rgba(23,15,10,.5)'); // soft shadow
    }
    R(0, 0, 32, 1, CAVEPLAT_COL[0]); // outline on top
    // a few cracks
    for (const [cx, cy, len] of [[7, 3, 3], [19, 4, 2], [27, 2, 3]]) for (let k = 0; k < len; k++) P(cx + (k % 2), cy + k, CAVEPLAT_COL[1]);
  }));
}
NEWART.grass_platform = grassTop();
NEWART.cave_platform = cavePlatPic();
SHOP_ICON.grass_platform = () => grassTop();
SHOP_ICON.cave_platform = () => cavePlatPic();
drawNewBlock = ((prev) =>
  function (b, x, y, px, py, T) {
    if (!b || (b.id !== 'grass_platform' && b.id !== 'cave_platform')) return prev(b, x, y, px, py, T);
    const sm = g.imageSmoothingEnabled;
    g.imageSmoothingEnabled = false;
    g.drawImage(b.id === 'grass_platform' ? grassTop() : cavePlatPic(), px, py, T, T); // (grassTop: snowy while it snows)
    g.imageSmoothingEnabled = sm;
  })(drawNewBlock);

// ---------- Dirt Gate (owner, Dec 26 2026: "gawa ka nga block na dirt, yung parang gate lang, pero same appearance parin ng
// dirt, may wrench at open to all; kung hindi, dirt lang siya, hindi makakadaan; pero kapag naka-open makakadaan") ----------
// Block 552, id `dirt_gate`: a GATE (gates.js) that looks exactly like Dirt (drawn as Dirt: the same sheet, joins, grassy
// top, snow) and never slides: shut (solid) for players without access; the owner / players with access walk through
// it; wrench it -> "Open to all" and everyone walks through. Uncommon. Recipe (by Claude): Dirt + Wooden Gate, 200 s.
// NEXT FREE BLOCK: 553.
const DIRTGATE_T = 552;
if (BLOCK[DIRTGATE_T]) console.error('natplat.js: block number used twice: ' + DIRTGATE_T);
BLOCK[DIRTGATE_T] = { id: 'dirt_gate', name: 'Dirt Gate', hits: (BLOCK[DIRT] && BLOCK[DIRT].hits) || 3, art: 'deco', gate: true, fx: (BLOCK[DIRT] && BLOCK[DIRT].fx) || ['#8a5a32', '#a8743e', '#5a3a1e'] };
ITEMS.dirt_gate = {
  name: 'Dirt Gate',
  kind: 'block',
  block: DIRTGATE_T,
  rarity: 'Uncommon',
  desc: 'Looks just like Dirt, but it is a secret gate: the owner and players with access walk right through it, everyone else is stopped. Wrench it to make it open to all. Dirt Gate = Dirt + Wooden Gate.',
};
ITEMS.dirt_gate_seed = { name: 'Dirt Gate Seed', kind: 'seed', from: 'dirt_gate', desc: 'Plant it on top of a block to grow a Dirt Gate Tree.', rarity: 'Uncommon' };
SEED_COLOR.dirt_gate = ['#8a5a32', '#5a3a1e', '#3f9a30'];
TREE_TIME.dirt_gate = 200;
SEED_CHANCE.dirt_gate = 0.3;
{
  const key = ['dirt', 'wooden_gate'].sort().join('+');
  if (SPLICE[key] && SPLICE[key] !== 'dirt_gate') console.error('natplat.js: recipe already used: ' + key);
  SPLICE[key] = 'dirt_gate';
}
iconCanvas = ((prev) => function (id, ...a) { return prev(id === 'dirt_gate' ? 'dirt' : id, ...a); })(iconCanvas); // (its icon: Dirt's)
// drawn as Dirt itself, in the world and as its icon
drawTileBlock = ((prev) =>
  function (b, t, i, ...a) {
    if (t === DIRTGATE_T && BLOCK[DIRT]) return prev(BLOCK[DIRT], DIRT, i, ...a);
    return prev(b, t, i, ...a);
  })(drawTileBlock);

// ---------- Cave Pillar (owner, Dec 26 2026: "gawa ka nga ng black na yung sa cave spike yung kulay ... kapag nasa cave ka,
// parang poste siya"; then "iba-ibahin mo yung size, wag lang straight pababa"; "yung mapayat pa, dagdag ka ng payat,
// tapos dapat naka-overlap sa character kapag nasa tile na") ----------
// Block 553, id `cave_pillar`: a thin crooked rock column, the Cave Spikes' browns made almost black. Not solid; drawn
// again OVER the players (front, like the Picket Fence). Stacked pillars join into one: its width and its lean follow
// smooth noise of the WORLD row (so the shape runs on across tiles) and of its column (so no two look alike); it
// flares out only at the top of a stack (into the ceiling) and at the bottom (onto the floor). Uncommon.
// Recipe (by Claude): Cave Spikes + Rock, 300 s. NEXT FREE BLOCK: 554.
const CPIL_T = 553;
if (BLOCK[CPIL_T]) console.error('natplat.js: block number used twice: ' + CPIL_T);
BLOCK[CPIL_T] = { id: 'cave_pillar', name: 'Cave Pillar', hits: 3, art: 'deco', solid: false, front: true, fx: ['#514c32', '#625c3e', '#2c261e'] };
ITEMS.cave_pillar = {
  name: 'Cave Pillar',
  kind: 'block',
  block: CPIL_T,
  rarity: 'Uncommon',
  desc: 'A thin, crooked column of old dark cave rock. Stack them and they join into one tall pillar; you walk behind it. Cave Pillar = Cave Spikes + Rock.',
};
ITEMS.cave_pillar_seed = { name: 'Cave Pillar Seed', kind: 'seed', from: 'cave_pillar', desc: 'Plant it on top of a block to grow a Cave Pillar Tree.', rarity: 'Uncommon' };
SEED_COLOR.cave_pillar = ['#514c32', '#2c261e', '#77704c'];
TREE_TIME.cave_pillar = 300;
SEED_CHANCE.cave_pillar = 0.3;
{
  const key = ['cave_spikes', 'rock'].sort().join('+');
  if (SPLICE[key] && SPLICE[key] !== 'cave_pillar') console.error('natplat.js: recipe already used: ' + key);
  SPLICE[key] = 'cave_pillar';
}
// (same day, his picture of a dark olive rock ledge: "dapat ganyan din kulay nung cave pillar") its olive-grey rock
// (owner, Dec 26 2026 later, his platform.png: "kuha ka jan ng color pallet pang cave pillar") its palette, from his file
const CPIL_COL = { out: '#282419', dark: '#353220', mid: '#4d4831', base: '#514d32', light: '#58533a', hi: '#625c3e' };
const cpilSmooth = (v, seed) => {
  const i = Math.floor(v);
  let f = v - i;
  f = f * f * (3 - 2 * f);
  return hdNoise(i, seed, 9) * (1 - f) + hdNoise(i + 1, seed, 9) * f;
};
const CPIL_PICS = new Map(); // 'col:row:kind' -> 32 px picture
// kind: 'single' | 'top' | 'mid' | 'bot'; col / row = its tile (row: the world row, for the joined shape)
// top / bot: 'join' (another Cave Pillar there), 'curve' (a block there: it curves out onto it) or 'spike' (nothing,
// or only a platform: two points, a big one and a small one, like a spike)
// (owner, same day: "pag solo palang lagyan mo ng patusok sa taas parang spike, 2, isang malaki isang maliit; kapag meron
// lang na block sa taas niya dun lang siya mag-curve, gaya sa bottom; gagana lang yon sa mga block except sa platform")
// (owner, same day: "eto binago ko" cave_pillar.aseprite) HIS drawing: art-source/tiles/cave_pillar.aseprite cut to
// assets/tiles/cave_pillar.png (8 tiles in a row, in CPIL_ORDER); Claude's drawn version below only until it loads
// (kept inside this file too: assets/tiles/cave_pillar.png as a data URL)
A.cave_pillar_tile = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQAAAAAgCAYAAAD9qabkAAACo0lEQVR4Xu2dPU7EMBCFWbT8tDSIkjMg0XANGo5IwzVokDgDBUiIAqoVv9KiiWTJayX2jGPH9vh9Fc3GOw/Pm7GdTVZ7QMzN9dWWPvT98zV89u93u/f69jH8/fD4tBJfUEjq8c31fJhYQ5AWLkabMWL06j3+lKxTXgy0ye3d/WBaPiM4OjwOmoCb/FOJH5P0Oek5fhhAYi4vzre1TXAuoUTwmQAn+WvXpcf4ow2AqgW1hTQpjHBLUnp8zfgSgdMJuJW/9sR3aSF+M/+fX95n6RttAGCalrsAG18i2NjV307+1hJfYgRa4t9HIoMQbodHXcAYmpJ/zAgNmuKHAQAWkmVe65V/DK3xwwAAGzsJ3Cq45DFoKTTGH2UA9nHRZvPJOkdOSenxASiJPf/PTk+GPafY7xNlAMCPxhYY6GS2AawPVkMXQC40x4liKT1+b0jWwhqpLX6a/6YLiMm/2QYAdkH1By0BAwCgY8QGwPnhSE5Kjw9ASVLPf7EBTEHrECL1F+Rixo9ZBwHQOrHzP5kBAADaQ2wAU7ug5kaQ3LukofGxCaebqQ4ztgL2jtgAAAB6gAEAFfRwK7KP2PhhAKApci8xayd1/DAAADoGBiCk1DEnADkQPxEICVAW6L+LeSLzUqc/tek/N350AAJq++cDMBcYAGgOeyOMdr+Xqv61kDJ+kQHYFdB9UQRuxMgP9C+LRv3ZBiBpf3E/fnqgf1m06s8yADf4qddEmS6A0GgCqc9guUD/smjW33sKwHU9eiqJeTY8mYC5K8mYQG9rtFRA/7L0oP+oAfgC57wk0jYBuxuAEfCA/mFydmMt6J8q/h0DCDmeL/ntLoBwTUCLEZDwIZ1iCV0X+uelR/0HAwgFTnAq/5gJEO674uz9AXQF0L80Pc//fxynT9OKXqFeAAAAAElFTkSuQmCC';
const CPIL_SINK = 3; // px (of 32) a pillar standing on a block reaches into it
const CPIL_ORDER = ['spike:curve', 'spike:join', 'join:join', 'join:curve', 'curve:join', 'join:spike', 'curve:curve', 'spike:spike'];
const CPIL_HIS = new Map(); // 'top:bot' -> his 32 px tile
function cpilHis(key) {
  if (CPIL_HIS.has(key)) return CPIL_HIS.get(key);
  const im = IMG.cave_pillar_tile,
    k = CPIL_ORDER.indexOf(key);
  if (!(im && im.complete && im.width) || k < 0) return null;
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const x = c.getContext('2d');
  x.imageSmoothingEnabled = false;
  x.drawImage(im, k * 32, 0, 32, 32, 0, 0, 32, 32);
  CPIL_HIS.set(key, c);
  if (key === 'spike:curve' && typeof ICON !== 'undefined') delete ICON.cave_pillar;
  return c;
}
function cavePillarPic(col, row, top, bot) {
  const key = top + ':' + bot,
    his = cpilHis(key);
  if (his) return his;
  if (CPIL_PICS.has(key)) return CPIL_PICS.get(key);
  const pic = hdCanvas((x, { P }) => {
    // the rows' covered spans [a, b] (a spike end can have two)
    const span = (j) => {
      const out = [];
      const end = j < 16 ? top : bot,
        k = j < 16 ? j : 31 - j; // rows from that end
      if (end === 'spike' && k < 16) {
        // the big point (up to the very end) and the small one beside it (half as tall)
        // both grow out of the shaft: the big one a little left of its middle, the small one on its right
        const hb = 3.0 * (k / 15);
        if (hb >= 0.5) out.push([Math.round(15 - hb), Math.round(15 + hb)]);
        if (k >= 7) {
          const hs = 1.8 * ((k - 7) / 8);
          if (hs >= 0.5) out.push([Math.round(18 - hs), Math.round(18 + hs)]);
        }
        // overlapping spans merge into one (no outline between them)
        out.sort((p, q) => p[0] - q[0]);
        const m = [];
        for (const s of out) if (m.length && s[0] <= m[m.length - 1][1] + 1) m[m.length - 1][1] = Math.max(m[m.length - 1][1], s[1]);
        else m.push(s.slice());
        return m;
      }
      let w = 3.5;
      if (end === 'curve' && k < 10) w += Math.pow((10 - k) / 10, 2.2) * 12;
      w = Math.min(15.5, w);
      out.push([Math.max(0, Math.round(16 - w)), Math.min(31, Math.round(16 + w) - 1)]);
      return out;
    };
    for (let j = 0; j < 32; j++)
      for (const [a, b] of span(j))
        for (let i = a; i <= b; i++) {
          const t = (i - a) / Math.max(1, b - a);
          // plain bands, no specks ("wag mo lagyan ng dot dot"): lighter on the left, darker on the right edge
          let cc = t < 0.3 ? CPIL_COL.light : t > 0.78 ? CPIL_COL.dark : t > 0.6 ? CPIL_COL.mid : CPIL_COL.base;
          if (i === a || i === b) cc = CPIL_COL.out;
          P(i, j, cc);
        }
  });
  CPIL_PICS.set(key, pic);
  return pic;
}
NEWART.cave_pillar = cavePillarPic(0, 0, 'spike', 'curve');
setTimeout(function cpilIcon() {
  const c = cpilHis('spike:curve');
  if (!c) return setTimeout(cpilIcon, 300);
  NEWART.cave_pillar = c;
}, 0);
SHOP_ICON.cave_pillar = () => cavePillarPic(0, 0, 'spike', 'curve');
// what is past a pillar's end: another pillar, a block it curves onto (not a platform, not see-through deco), or nothing
function cpilEnd(x, y) {
  if (y < 0) return 'curve';
  if (y >= WH) return 'spike';
  const t = fg[at(x, y)];
  if (t === CPIL_T) return 'join';
  if (!t || !BLOCK[t] || BLOCK[t].plat || BLOCK[t].solid === false) return 'spike';
  return 'curve';
}
drawNewBlock = ((prev) =>
  function (b, x, y, px, py, T) {
    if (!b || b.id !== 'cave_pillar') return prev(b, x, y, px, py, T);
    const sm = g.imageSmoothingEnabled;
    g.imageSmoothingEnabled = false;
    const top = cpilEnd(x, y - 1),
      bot = cpilEnd(x, y + 1),
      pic = cavePillarPic(x, y, top, bot);
    if (bot === 'curve') {
      // (owner, Dec 26 2026: "sagad mo pala sa baba sa tile yung cave pillar, nakikita yung paa kasi") a player's feet sit a
      // little lower than the tile's bottom: standing on a block, the pillar goes CPIL_SINK lower, into the block's top,
      // so its foot covers them; its own top row is stretched over the little gap that leaves above it
      const d = Math.round((T * CPIL_SINK) / 32);
      g.drawImage(pic, 0, 0, pic.width, Math.max(1, pic.width / 32), px, py, T, d + 1);
      g.drawImage(pic, px, py + d, T, T);
    } else g.drawImage(pic, px, py, T, T);
    g.imageSmoothingEnabled = sm;
  })(drawNewBlock);

// ---------- Cave Ledge (owner, Dec 26 2026, his picture of a dark olive rock ledge with lumps hanging under it: "add ka nga
// ng platform na ganto") ----------
// Block 554, id `cave_ledge`: a PLATFORM (stand on it from above, jump up through it): a rough strip of olive-grey rock
// at the top of the tile with rounded lumps hanging under it (2 a tile, their place and depth by its column). Side by
// side they join: only a ledge's free ends are rounded off. Uncommon. Recipe (by Claude): Cave Pillar + Wooden
// Platform, 200 s. NEXT FREE BLOCK: 555.
const CLEDGE_T = 554;
if (BLOCK[CLEDGE_T]) console.error('natplat.js: block number used twice: ' + CLEDGE_T);
BLOCK[CLEDGE_T] = { id: 'cave_ledge', name: 'Cave Ledge', hits: 2, art: 'deco', solid: false, plat: true, fx: ['#514c32', '#625c3e', '#2c261e'] };
ITEMS.cave_ledge = {
  name: 'Cave Ledge',
  kind: 'block',
  block: CLEDGE_T,
  rarity: 'Uncommon',
  desc: 'A rough ledge of dark cave rock with lumps hanging under it. Stand on it from above, jump up through it from below; side by side they join. Cave Ledge = Cave Pillar + Wooden Platform.',
};
ITEMS.cave_ledge_seed = { name: 'Cave Ledge Seed', kind: 'seed', from: 'cave_ledge', desc: 'Plant it on top of a block to grow a Cave Ledge Tree.', rarity: 'Uncommon' };
SEED_COLOR.cave_ledge = ['#514c32', '#2c261e', '#77704c'];
TREE_TIME.cave_ledge = 200;
SEED_CHANCE.cave_ledge = 0.3;
{
  const key = ['cave_pillar', 'wooden_platform'].sort().join('+');
  if (SPLICE[key] && SPLICE[key] !== 'cave_ledge') console.error('natplat.js: recipe already used: ' + key);
  SPLICE[key] = 'cave_ledge';
}
const CLEDGE_PICS = new Map(); // 'col:l:r' -> picture (l / r: joined on that side)
function caveLedgePic(col, l, r) {
  const key = col + ':' + (l ? 1 : 0) + (r ? 1 : 0);
  if (CLEDGE_PICS.has(key)) return CLEDGE_PICS.get(key);
  if (CLEDGE_PICS.size > 400) CLEDGE_PICS.clear();
  // the two lumps: centre, half width, depth below the strip
  const lumps = [0, 1].map((n) => [5 + n * 16 + Math.round(hdNoise(col, n, 31) * 6), 3 + Math.round(hdNoise(col, n, 32) * 2), 3 + Math.round(hdNoise(col, n, 33) * 4)]);
  const pic = hdCanvas((x, { P }) => {
    for (let i = 0; i < 32; i++) {
      // the bottom of the rock in this column: the strip (8-9 rows) and any lump under it
      let bot = 8 + (hdNoise(col * 32 + i, 1, 34) < 0.3 ? 1 : 0);
      for (const [c, w, d] of lumps) {
        const u = Math.abs(i + 0.5 - c) / w;
        if (u < 1) bot = Math.max(bot, Math.round(8 + d * Math.sqrt(1 - u * u)));
      }
      // free ends taper off
      let top = 0;
      const e = !l && i < 4 ? 4 - i : !r && i > 27 ? i - 27 : 0;
      if (e) (top = Math.round(e * 0.5)), (bot = Math.max(top + 2, bot - e * 2));
      for (let j = top; j <= bot; j++) {
        const edge = j === top || j === bot || (!l && i === 0) || (!r && i === 31),
          v = hdNoise(col * 32 + i, j, 35);
        let cc = j < top + 2 ? CPIL_COL.hi : j < 5 ? CPIL_COL.light : j > bot - 2 ? CPIL_COL.dark : CPIL_COL.mid;
        if (edge) cc = CPIL_COL.out;
        else if (v < 0.06) cc = CPIL_COL.dark;
        P(i, j, cc);
      }
    }
  });
  CLEDGE_PICS.set(key, pic);
  return pic;
}
// (owner, same day: "eto yung platform" platform.png) his own picture: assets/tiles/cave_ledge.png (32 x 32)
// (Dec 26 2026: "walang icon at hindi lumalabas" for the owner: the picture file may not reach his game) the picture is
// kept INSIDE this file (assets/tiles/cave_ledge.png, as a data URL), so it can't go missing
A.cave_ledge_tile = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAADCUlEQVRYhe3SS29cRRCG4beqz2VmPB47togdfCFEitkj8f+XLIgi2RJCIiDbEyd2LnjGl+Nz6dNVLAZbBIKEhNjNs+hVq+pTfy0AXz/d9TJXsuBYMgZljgZBVVCgaTpQITksDsFdcHfcQVgoBzmWwBFUYTabM1kdYS6EIDiGAW7QdT2vjs8l+3LnC9/Z3WR9MsKtIQ9QliWOE1QJojRNQ8JJ5iiKIIgG3A13QxAQYzAoAHAHc2N2GRivTDAzNATA0SzDDGJMOO66tb1B7BtirMlzRXWxMHYRtwQk8kJBEiEI1W2DSMCSkWUBHMAJWUA10MVI30e6tmW8OgKNaEggHVnuGA2DobIyLnh+sI+KKJ6cpmnJ84J7qgERxQEVxc0xc26rG8BxN2LscAwJEAI4iT52xBhBwMxxM0TB3ej7Dusj1qc/Qiv68sVPYklp2562TcBiaZaDBqGua9o2ggem07d0seP12RkAIhkgFEVGkWXUd3f89nHOx/eXeFJwRSQjhBwNGQCZZARVFOX9uw8P/4fvvj1wPIJHnj37Cs2ctmm4ubphNrumN3AJi/6BQVmSUmJnZ5uiUOq64vztBZYCw8GIvu/ZfrIFmZMsIuIEcUaDIamH09cXfP/iVLL7AD+8/Fn2n6z74601rq4rRI22qWnqFgiEEOhNFpXjOELIAtXdHVVltG2Du+IoXW+4wc1txXhtBREFEmHRE5ezKy7eXy9ehD+Zns8FFW9iQjDyoIDStnBbVdSdoaJMJgUIiBpWGWLQ1B3zeUPqYTiMlGUJNw2OsbY2JoSAAO8+XHMyPed4eiV/CwAwfTOTb0ZDFzXyvCRFo+uM07PLh7ryfMOdxHCYYWZgAXPl5GwuALvba56Fgj4mqqpiPF6hLAvapmM2q/jl+Ophlvw1wL3nB/tOSrz69c1n7+zvb/r6+pg8h74XDg9PPrm383jDVycjBkNQdTwlzAOHP3467x8D/Bt7e5v+6NEKR0fTz855urftm5ur5HlG3TYcHh3/p31LS0tLS0tLS0tL/4vfASM+o83w9sBoAAAAAElFTkSuQmCC';
// (owner, same day: "yung platform nag-iba yung drawing, yung drawing mo parin ata") the icon, the bag, drops and
// the place preview showed Claude's own drawing (NEWART) instead of his: now everything uses HIS picture, copied into
// CLEDGE_PIC once it has loaded (see-through until then)
const CLEDGE_PIC = document.createElement('canvas');
CLEDGE_PIC.width = CLEDGE_PIC.height = 32;
function paintLedge() {
  const im = IMG.cave_ledge_tile;
  if (!(im && im.complete && im.width)) return setTimeout(paintLedge, 300);
  const x = CLEDGE_PIC.getContext('2d');
  x.imageSmoothingEnabled = false;
  x.drawImage(im, 0, 0, 32, 32);
  CLEDGE_JOIN.clear();
  if (typeof ICON !== 'undefined') delete ICON.cave_ledge;
}
setTimeout(paintLedge, 0);
const cledgeImg = () => CLEDGE_PIC;
// (same day: "dapat kapag magkakalapit yung platform nag-co-combine") side by side they join: on a joined side his
// tapered end (8 columns) is replaced by 8 columns from his ledge's middle, so the rock runs on to the next tile
const CLEDGE_JOIN = new Map(); // 'l r' -> canvas
function cledgeJoined(l, r) {
  const im = cledgeImg();
  if (!(l || r)) return im;
  const k = (l ? 'l' : '') + (r ? 'r' : '');
  if (CLEDGE_JOIN.has(k)) return CLEDGE_JOIN.get(k);
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const x = c.getContext('2d');
  x.imageSmoothingEnabled = false;
  x.drawImage(im, 0, 0);
  if (l) x.clearRect(0, 0, 8, 32), x.drawImage(im, 16, 0, 8, 32, 0, 0, 8, 32);
  if (r) x.clearRect(24, 0, 8, 32), x.drawImage(im, 8, 0, 8, 32, 24, 0, 8, 32);
  CLEDGE_JOIN.set(k, c);
  return c;
}
NEWART.cave_ledge = CLEDGE_PIC;
SHOP_ICON.cave_ledge = () => CLEDGE_PIC;
drawNewBlock = ((prev) =>
  function (b, x, y, px, py, T) {
    if (!b || b.id !== 'cave_ledge') return prev(b, x, y, px, py, T);
    const l = x > 0 && fg[at(x - 1, y)] === CLEDGE_T,
      r = x < WW - 1 && fg[at(x + 1, y)] === CLEDGE_T,
      sm = g.imageSmoothingEnabled;
    g.imageSmoothingEnabled = false;
    g.drawImage(cledgeJoined(l, r), px, py, T, T);
    g.imageSmoothingEnabled = sm;
  })(drawNewBlock);

// ---------- Olive Cave Background (owner, Dec 26 2026: "gawa ka nga rin kulay na ganyan pang bg, pero yung pa-bg niya
// yung parang style ng dirt na may wave") ----------
// Background 116 (NEXT FREE BG: 117), id `olive_cave_bg`: the Dirt's wavy pattern (its full inside tile, tile_dirt_0)
// recoloured, shade for shade, into the Cave Pillar's olive (a step darker, so pillars and ledges stand out on it).
// Common. Recipe (by Claude): Cave Background + Cave Pillar, 150 s.
const OLIVEBG = 116,
  OLIVEBG_ID = 'olive_cave_bg';
if (BGS[OLIVEBG]) console.error('natplat.js: background number used twice: ' + OLIVEBG);
BGS[OLIVEBG] = { id: OLIVEBG_ID, fx: ['#3a3625', '#4d4831', '#24211a'] };
ITEMS[OLIVEBG_ID] = {
  name: 'Olive Cave Background',
  kind: 'background',
  bg: OLIVEBG,
  rarity: 'Common',
  desc: 'A dark olive cave wall with soft waves, like dirt. Goes with the Cave Pillar and the Cave Ledge. Olive Cave Background = Cave Background + Cave Pillar.',
};
ITEMS[OLIVEBG_ID + '_seed'] = { name: 'Olive Cave Background Seed', kind: 'seed', from: OLIVEBG_ID, desc: 'Plant it on top of a block to grow an Olive Cave Background Tree.', rarity: 'Common' };
SEED_COLOR[OLIVEBG_ID] = ['#4d4831', '#24211a', '#58533a'];
TREE_TIME[OLIVEBG_ID] = 150;
SEED_CHANCE[OLIVEBG_ID] = 0.3;
{
  const key = ['cave', 'cave_pillar'].sort().join('+');
  if (SPLICE[key] && SPLICE[key] !== OLIVEBG_ID) console.error('natplat.js: recipe already used: ' + key);
  SPLICE[key] = OLIVEBG_ID;
}
// (owner, same day: "medyo i-dark mo lang kulay pa") a step darker again
const OLIVEBG_RAMP = ['#100f0a', '#16140e', '#1c1a12', '#232017', '#29261b', '#302c20']; // dark -> light (darker than the pillar so it stands out)
const OLIVEBG_PIC = document.createElement('canvas');
OLIVEBG_PIC.width = OLIVEBG_PIC.height = 32;
{
  const x = OLIVEBG_PIC.getContext('2d');
  x.fillStyle = OLIVEBG_RAMP[2];
  x.fillRect(0, 0, 32, 32);
}
function paintOliveBg() {
  const im = IMG.tile_dirt_0;
  if (!(im && im.complete && im.width)) return setTimeout(paintOliveBg, 300);
  const x = OLIVEBG_PIC.getContext('2d');
  x.clearRect(0, 0, 32, 32);
  x.drawImage(im, 0, 0, 32, 32, 0, 0, 32, 32); // the dirt's inside tile (no edges)
  const d = x.getImageData(0, 0, 32, 32),
    p = d.data,
    hex = OLIVEBG_RAMP.map((h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16)));
  let lo = 255,
    hi = 0;
  for (let k = 0; k < p.length; k += 4) {
    const l = p[k] * 0.3 + p[k + 1] * 0.59 + p[k + 2] * 0.11;
    lo = Math.min(lo, l);
    hi = Math.max(hi, l);
  }
  for (let k = 0; k < p.length; k += 4) {
    const l = p[k] * 0.3 + p[k + 1] * 0.59 + p[k + 2] * 0.11,
      n = Math.min(hex.length - 1, Math.floor(((l - lo) / Math.max(1, hi - lo)) * hex.length));
    [p[k], p[k + 1], p[k + 2]] = hex[n];
    p[k + 3] = 255;
  }
  x.putImageData(d, 0, 0);
  if (typeof ICON !== 'undefined') delete ICON[OLIVEBG_ID];
}
setTimeout(paintOliveBg, 0);
bgImage = ((prev) =>
  function (v, ...a) {
    return v === OLIVEBG ? OLIVEBG_PIC : prev(v, ...a);
  })(bgImage);
SHOP_ICON[OLIVEBG_ID] = () => OLIVEBG_PIC;
NEWART[OLIVEBG_ID] = OLIVEBG_PIC;

// ---------- Olive Cave Block (owner, Dec 26 2026: "gawa ka rin block niyan pala, i-same mo sa cave ledge") ----------
// Block 555 (NEXT FREE BLOCK: 556), id `olive_cave_block`: a SOLID block like Dirt: the Dirt's whole sheet (tile_dirt_0,
// its 16 edge shapes, so it joins its neighbours and shows edges where it's open) recoloured by brightness into the
// Cave Ledge's olive (OLIVEBLK_RAMP). No grassy top. Common. Recipe (by Claude): Dirt + Olive Cave Background, 150 s.
const OLIVEBLK_T = 555,
  OLIVEBLK_ID = 'olive_cave_block';
if (BLOCK[OLIVEBLK_T]) console.error('natplat.js: block number used twice: ' + OLIVEBLK_T);
BLOCK[OLIVEBLK_T] = { id: OLIVEBLK_ID, name: 'Olive Cave Block', hits: (BLOCK[DIRT] && BLOCK[DIRT].hits) || 3, art: 'deco', fx: ['#514d32', '#625c3e', '#282419'] };
ITEMS[OLIVEBLK_ID] = {
  name: 'Olive Cave Block',
  kind: 'block',
  block: OLIVEBLK_T,
  rarity: 'Common',
  desc: 'Solid olive cave rock with soft waves, like dirt. The colour of the Cave Ledge and the Cave Pillar. Olive Cave Block = Dirt + Olive Cave Background.',
};
ITEMS[OLIVEBLK_ID + '_seed'] = { name: 'Olive Cave Block Seed', kind: 'seed', from: OLIVEBLK_ID, desc: 'Plant it on top of a block to grow an Olive Cave Block Tree.', rarity: 'Common' };
SEED_COLOR[OLIVEBLK_ID] = ['#514d32', '#282419', '#625c3e'];
TREE_TIME[OLIVEBLK_ID] = 150;
SEED_CHANCE[OLIVEBLK_ID] = 0.3;
{
  const key = ['dirt', OLIVEBG_ID].sort().join('+');
  if (SPLICE[key] && SPLICE[key] !== OLIVEBLK_ID) console.error('natplat.js: recipe already used: ' + key);
  SPLICE[key] = OLIVEBLK_ID;
}
const OLIVEBLK_RAMP = ['#1e1b13', '#282419', '#353220', '#4d4831', '#514d32', '#58533a', '#625c3e']; // dark -> light
const OLIVEBLK_SHEET = document.createElement('canvas'); // 16 shapes in a row, like the dirt sheet
OLIVEBLK_SHEET.width = 512;
OLIVEBLK_SHEET.height = 32;
const OLIVEBLK_ICON = document.createElement('canvas');
OLIVEBLK_ICON.width = OLIVEBLK_ICON.height = 32;
function paintOliveBlk() {
  const im = IMG.tile_dirt_0;
  if (!(im && im.complete && im.width)) return setTimeout(paintOliveBlk, 300);
  const x = OLIVEBLK_SHEET.getContext('2d');
  x.clearRect(0, 0, 512, 32);
  x.drawImage(im, 0, 0, Math.min(512, im.width), 32, 0, 0, Math.min(512, im.width), 32);
  const d = x.getImageData(0, 0, 512, 32),
    p = d.data,
    hex = OLIVEBLK_RAMP.map((h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16)));
  let lo = 255,
    hi = 0;
  for (let k = 0; k < p.length; k += 4) {
    if (p[k + 3] < 8) continue;
    const l = p[k] * 0.3 + p[k + 1] * 0.59 + p[k + 2] * 0.11;
    lo = Math.min(lo, l);
    hi = Math.max(hi, l);
  }
  for (let k = 0; k < p.length; k += 4) {
    if (p[k + 3] < 8) continue;
    const l = p[k] * 0.3 + p[k + 1] * 0.59 + p[k + 2] * 0.11,
      n = Math.min(hex.length - 1, Math.floor(((l - lo) / Math.max(1, hi - lo)) * hex.length));
    [p[k], p[k + 1], p[k + 2]] = hex[n];
  }
  x.putImageData(d, 0, 0);
  // its icon: the shape with edges all round (mask 15)
  const ix = OLIVEBLK_ICON.getContext('2d');
  ix.clearRect(0, 0, 32, 32);
  ix.drawImage(OLIVEBLK_SHEET, 15 * 32, 0, 32, 32, 0, 0, 32, 32);
  if (typeof ICON !== 'undefined') delete ICON[OLIVEBLK_ID];
}
setTimeout(paintOliveBlk, 0);
SHOP_ICON[OLIVEBLK_ID] = () => OLIVEBLK_ICON;
NEWART[OLIVEBLK_ID] = OLIVEBLK_ICON;
drawTileBlock = ((prev) =>
  function (b, t, i, x, y, ox, oy, T) {
    if (t !== OLIVEBLK_T) return prev(b, t, i, x, y, ox, oy, T);
    g.drawImage(OLIVEBLK_SHEET, maskOf(x, y) * 32, 0, 32, 32, ox + x * T, oy + y * T, T, T);
  })(drawTileBlock);

// ---------- Prism Crystal Background (owner, Dec 27 2026: "gawa ka ng prism crystal na bg na nag-iiba kulay, pero gawin mo
// lang itsura ng block is parang color blocks") ----------
// Background 117 (NEXT FREE BG: 118), id `prism_crystal_bg`: the coloured blocks' own drawing (art/colors.js
// (first: hdColorBlock; now the colour Plain Backgrounds' flat square, hdSquareWall) in a colour that keeps turning round the rainbow (PRISMBG_SPIN ms a full
// turn; 36 steps, each drawn once). Every tile shows the same colour at the same moment. Rare. Recipe (by Claude):
// Ice + Rainbow Block, 300 s (Glass Pane + Rainbow Block is the Rainbow Shift Block's).
const PRISMBG = 117,
  PRISMBG_ID = 'prism_crystal_bg',
  PRISMBG_SPIN = 9000,
  PRISMBG_STEPS = 36;
if (BGS[PRISMBG]) console.error('natplat.js: background number used twice: ' + PRISMBG);
BGS[PRISMBG] = { id: PRISMBG_ID, fx: ['#ff6ad5', '#6ae0ff', '#ffe46a'] };
ITEMS[PRISMBG_ID] = {
  name: 'Prism Crystal Background',
  kind: 'background',
  bg: PRISMBG,
  rarity: 'Rare',
  desc: 'A plain colour wall like the colour backgrounds, slowly turning through every colour of the rainbow. Prism Crystal Background = Ice + Rainbow Block.',
};
ITEMS[PRISMBG_ID + '_seed'] = { name: 'Prism Crystal Background Seed', kind: 'seed', from: PRISMBG_ID, desc: 'Plant it on top of a block to grow a Prism Crystal Background Tree.', rarity: 'Rare' };
SEED_COLOR[PRISMBG_ID] = ['#ff6ad5', '#6ae0ff', '#ffe46a'];
TREE_TIME[PRISMBG_ID] = 300;
SEED_CHANCE[PRISMBG_ID] = 0.3;
{
  const key = ['ice', 'rainbow_block'].sort().join('+');
  if (SPLICE[key] && SPLICE[key] !== PRISMBG_ID) console.error('natplat.js: recipe already used: ' + key);
  SPLICE[key] = PRISMBG_ID;
}
const prismHex = (h, s, l) => {
  const f = (n) => {
    const k = (n + h / 30) % 12,
      a = s * Math.min(l, 1 - l);
    return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))))
      .toString(16)
      .padStart(2, '0');
  };
  return '#' + f(0) + f(8) + f(4);
};
const PRISMBG_PICS = [];
function prismBgPic(k) {
  if (PRISMBG_PICS[k]) return PRISMBG_PICS[k];
  const h = (k * 360) / PRISMBG_STEPS;
  // (owner: "hindi, i mean yung bg na color block, yun gawin mong itsura") the colour Plain Backgrounds' look: one flat
  // colour with the thin square line (art/colors.js hdSquareWall), not the block's bevel
  return (PRISMBG_PICS[k] = hdCanvas((x, { P }) => hdSquareWall(P, prismHex(h, 0.72, 0.55))));
}
const prismBgNow = () => prismBgPic(Math.floor(((performance.now() % PRISMBG_SPIN) / PRISMBG_SPIN) * PRISMBG_STEPS) % PRISMBG_STEPS);
bgImage = ((prev) =>
  function (v, ...a) {
    return v === PRISMBG ? prismBgNow() : prev(v, ...a);
  })(bgImage);
SHOP_ICON[PRISMBG_ID] = () => prismBgPic(30);
NEWART[PRISMBG_ID] = prismBgPic(30);

// ---------- Neon Platforms (owner, Dec 27 2026, his picture of a long purple neon bar: "gawa ka nga ng gantong platform
// din, i-pair mo sa mga block na ganyan, mga neon light") ----------
// Blocks 556-564 (NEXT FREE BLOCK: 565), `neon_<colour>_platform`: a PLATFORM for each Neon block colour (cyberblocks.js
// NEON_COLORS: Gray, Green, Red, Orange, Blue, Purple, Yellow, White, Unlit): a thin dark bar at the top of the tile
// with the Neon block's two tubes round it (its outer tube, then its inner one), so side by side they join into one long
// neon bar and only its two ends round off. They glow at night like the Neon blocks (daynight.js). Rare.
// Recipe (by Claude): that Neon block + Wooden Platform, 300 s.
const NEONPLAT = []; // [block, id, name, neon colour row]
NEON_COLORS.forEach((c, k) => NEONPLAT.push([556 + k, c[1] + '_platform', c[2] + ' Platform', c]));
const NEONPLAT_H = 14; // rows of the bar
for (const [t, id, name, c] of NEONPLAT) {
  if (BLOCK[t]) console.error('natplat.js: block number used twice: ' + t);
  BLOCK[t] = { id, name, hits: 3, art: 'deco', solid: false, plat: true, fx: [c[3][0], c[3][1], c[5]] };
  ITEMS[id] = {
    name,
    kind: 'block',
    block: t,
    rarity: 'Rare',
    desc: 'A thin neon bar to stand on, the same tubes as the ' + c[2] + ' block. Side by side they join into one long bar. ' + name + ' = ' + c[2] + ' + Wooden Platform.',
  };
  ITEMS[id + '_seed'] = { name: name + ' Seed', kind: 'seed', from: id, desc: 'Plant it on top of a block to grow a ' + name + ' Tree.', rarity: 'Rare' };
  SEED_COLOR[id] = [c[3][0], c[5], c[4][0]];
  TREE_TIME[id] = 300;
  SEED_CHANCE[id] = 0.3;
  const key = [c[1], 'wooden_platform'].sort().join('+');
  if (SPLICE[key] && SPLICE[key] !== id) console.error('natplat.js: recipe already used: ' + key);
  SPLICE[key] = id;
}
const NEONPLAT_PICS = new Map(); // 'id:l:r' -> picture
function neonPlatPic(id, l, r) {
  const key = id + ':' + (l ? 1 : 0) + (r ? 1 : 0);
  if (NEONPLAT_PICS.has(key)) return NEONPLAT_PICS.get(key);
  const c = NEONPLAT.find((n) => n[1] === id)[3],
    [oc, ocore, oglow] = c[3],
    [ic, icore, iglow] = c[4],
    panel = c[5],
    rim = c[6],
    H = NEONPLAT_H;
  const pic = hdCanvas((x, { P }) => {
    for (let j = 0; j < H; j++)
      for (let i = 0; i < 32; i++) {
        // rounded free ends: the corner pixels left out
        const dl = l ? 99 : i,
          dr = r ? 99 : 31 - i,
          dx = Math.min(dl, dr),
          dy = Math.min(j, H - 1 - j);
        if (dx === 0 && dy === 0) continue;
        const e = Math.min(dx, dy);
        let col;
        if (e === 0) col = rim;
        else if (e === 1) col = hdMix(oglow, panel, 0.35); // the outer tube's glow
        else if (e === 2) col = dy === 2 && j < H / 2 ? ocore : oc; // the outer tube (its top line brightest)
        else if (e === 3) col = hdMix(oglow, panel, 0.5);
        else if (e === 4) col = hdMix(iglow, panel, 0.45); // the inner tube's glow
        else if (e === 5) col = dy === 5 && j < H / 2 ? icore : ic; // the inner tube
        else col = panel;
        P(i, j, col);
      }
  });
  // (a plain copy: the soft-edge pass (softstroke) treats an hdCanvas picture's sides as edges, which showed as a light
  // seam where two of them join)
  const flat = document.createElement('canvas');
  flat.width = pic.width;
  flat.height = pic.height;
  flat.getContext('2d').drawImage(pic, 0, 0);
  NEONPLAT_PICS.set(key, flat);
  return flat;
}
for (const [, id] of NEONPLAT) {
  NEWART[id] = neonPlatPic(id, false, false);
  SHOP_ICON[id] = () => neonPlatPic(id, false, false);
}
const NEONPLAT_T = new Set(NEONPLAT.map((n) => n[0]));
drawNewBlock = ((prev) =>
  function (b, x, y, px, py, T) {
    if (!b || !NEONPLAT_T.has(fg[at(x, y)]) || !/_platform$/.test(b.id) || !b.id.startsWith('neon_')) return prev(b, x, y, px, py, T);
    const t = fg[at(x, y)],
      l = x > 0 && fg[at(x - 1, y)] === t,
      r = x < WW - 1 && fg[at(x + 1, y)] === t,
      sm = g.imageSmoothingEnabled;
    g.imageSmoothingEnabled = false;
    g.drawImage(neonPlatPic(b.id, l, r), px, py, T, T);
    g.imageSmoothingEnabled = sm;
  })(drawNewBlock);
