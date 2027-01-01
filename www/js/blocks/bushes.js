// Hedges (owner, Oct 21 2026). Loaded after sets.js, before main.js.
// Hedge (block 158, item id bush_block) and Rose Hedge (159, romantic_bush_block): solid blocks you stand on, like
// dirt (hits 3). A square of speckled leaves (the owner's reference picture), a dark outline on every open side
// and softly rounded corners where two open sides meet. Hedges join their neighbours on all four sides
// (Hedge and Rose Hedge join each other too), so a wall of them looks like one hedge. The Rose Hedge has red roses.
// Hedge = Bush + Dirt, Rose Hedge = Romantic Bushes + Dirt (farming.json + SPLICE). Block numbers 158 / 159 and the
// item ids are permanent. (Bush and Romantic Bushes themselves keep their old round look.)
// ===== bushes =====
const BUSH_BLOCK_T = 158,
  ROSE_BLOCK_T = 159;
const HEDGES = new Set([BUSH_BLOCK_T, ROSE_BLOCK_T]);
BLOCK[BUSH_BLOCK_T] = { id: 'bush_block', name: 'Hedge', hits: 3, art: 'tex', fx: ['#2f8a2a', '#6ccf4a', '#1a4a16'] };
BLOCK[ROSE_BLOCK_T] = { id: 'romantic_bush_block', name: 'Rose Hedge', hits: 3, art: 'tex', fx: ['#2f8a2a', '#d01a3a', '#ff8ab0'] };
ITEMS.bush_block = { name: 'Hedge', kind: 'block', block: BUSH_BLOCK_T, desc: 'A leafy hedge to build with. Hedges next to each other grow into one. Hedge = Bush + Dirt.', rarity: 'Common' };
ITEMS.romantic_bush_block = { name: 'Rose Hedge', kind: 'block', block: ROSE_BLOCK_T, desc: 'A trimmed hedge full of red roses. Rose Hedge = Romantic Bushes + Dirt.', rarity: 'Uncommon' };
for (const [id, col, grow] of [['bush_block', ['#2f8a2a', '#1a4a16', '#6ccf4a'], 120], ['romantic_bush_block', ['#2f8a2a', '#d01a3a', '#ff8ab0'], 150]]) {
  ITEMS[id + '_seed'] = { name: ITEMS[id].name + ' Seed', kind: 'seed', from: id, desc: 'Plant it on top of a block to grow a ' + ITEMS[id].name + ' Tree.', rarity: ITEMS[id].rarity };
  SEED_COLOR[id] = col;
  TREE_TIME[id] = grow;
  SEED_CHANCE[id] = 0.3;
  SHOP_ICON[id] = () => hedgeCanvas(id, 0);
}

// ---------- the picture ----------
// The owner's reference: a square of finely speckled leaves, bright yellow-green towards the top right, deep
// green towards the bottom left, a dark outline on the open sides, softly rounded corners, and a few brown
// twigs showing under it when nothing is below. m: which sides join another hedge (1 up, 2 right, 4 down, 8 left);
// m & 16: the speckles mirrored (every other tile, so a long hedge doesn't repeat).
const ROSE_SPOTS = [[7, 9], [22, 7], [14, 17], [27, 19], [5, 25], [20, 27]];
// (owner, Jan 1 2027: "hindi masyadong matapang yung kulay, parang color palette lang") soft muted greens, a small
// palette, instead of the bright saturated ones
// (then "eto na lang", his screenshot of the first leaf version, with the round petals; then "sobrang tingkad, gusto
// ko sana na hindi masyado": between those bright greens and the muted ones)
const HEDGE_GREENS = ['#154a1c', '#1d6224', '#277a2c', '#329034', '#45a83e', '#64bd4e', '#8fd26a', '#bbe48c'];
function paintHedge(x, { P, E }, m, roses) {
  const U = !(m & 1),
    Rt = !(m & 2),
    D = !(m & 4),
    L = !(m & 8),
    flipN = m & 16 ? (i) => 31 - i : (i) => i,
    RAD = 3;
  const inside = (i, j) => {
    if (i < 0 || j < 0 || i > 31 || j > 31) return false;
    const c = (cx, cy) => (i + 0.5 - cx) ** 2 + (j + 0.5 - cy) ** 2 <= RAD * RAD;
    if (U && L && i < RAD && j < RAD) return c(RAD, RAD);
    if (U && Rt && i > 31 - RAD && j < RAD) return c(32 - RAD, RAD);
    if (D && L && i < RAD && j > 31 - RAD) return c(RAD, 32 - RAD);
    if (D && Rt && i > 31 - RAD && j > 31 - RAD) return c(32 - RAD, 32 - RAD);
    return true;
  };
  const open = (i, j) => {
    if (!inside(i, j)) return false;
    if ((i === 0 && L) || (i === 31 && Rt) || (j === 0 && U) || (j === 31 && D)) return true;
    return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => {
      const ii = i + a,
        jj = j + b;
      return ii >= 0 && jj >= 0 && ii <= 31 && jj <= 31 && !inside(ii, jj);
    });
  };
  // (owner, Jan 1 2027: "baguhin mo style ng pagka-drawing, parang gawa sa petal-petal pero walang butas") the
  // hedge is a pile of small pointed leaves now instead of speckles: a deep green bed first (so there is never a hole),
  // then HEDGE_LEAVES overlapping leaves (each with a dark rim, a lit upper half and a pale middle vein), laid top row
  // first so the lower ones overlap. Leaves wrap round the 32 px tile, so joined hedges carry on without a seam.
  // (then "wag pahaba, parang petal ng leaf ride"): the leaves are the Leaf Glider's round petals (HEDGE_PETALS, the
  // same shapes as items/rides.js PETAL_MAPS: tones 0 rim .. 3 light), turned / flipped, laid wrapping round the tile
  const K = hedgePetalK(0);
  for (let j = 0; j < 32; j++)
    for (let i = 0; i < 32; i++) {
      if (!inside(i, j)) continue;
      if (open(i, j)) {
        P(i, j, HEDGE_GREENS[1]); // (owner, Jan 1 2027: "wag mo lagyan ng border, gawin mo lang dark na kakulay ng hedge")
        continue;
      }
      // light from the top right on open sides (joined sides stay even, so a wall of hedges reads as one)
      const light =
        (U ? Math.max(0, (12 - j) / 12) * 2 : 0) + (Rt ? Math.max(0, (i - 19) / 12) * 1.5 : 0) - (D ? Math.max(0, (j - 19) / 12) * 2 : 0) - (L ? Math.max(0, (12 - i) / 12) * 1.5 : 0);
      let k = K[j * 32 + i] + Math.round(light) + (hdNoise(i, j, 23) < 0.08 ? 1 : 0);
      if ((L && i <= 1) || (D && j >= 30)) k -= 1;
      P(i, j, HEDGE_GREENS[Math.max(0, Math.min(HEDGE_GREENS.length - 1, k))]);
    }
  // twigs showing at the bottom when nothing is under it
  if (D)
    for (const [i, w] of [[6, 2], [13, 1], [19, 2], [26, 1]]) {
      if (!inside(i, 30)) continue;
      for (let k = 0; k < w; k++) {
        P(i + k, 30, '#5a2a10');
        P(i + k, 31, '#3a1a08');
      }
    }
  if (roses)
    for (const [cx0, cy] of ROSE_SPOTS) {
      const cx = m & 16 ? 31 - cx0 : cx0;
      if (!inside(cx, cy) || open(cx, cy)) continue;
      E(cx + 0.5, cy + 0.5, 2.6, 2.4, '#3a0410');
      E(cx + 0.5, cy + 0.5, 2.0, 1.8, '#a8102a');
      E(cx, cy, 1.1, 1.0, '#e8304a');
      P(cx - 1, cy - 1, '#ff9aa8');
      P(cx + 1, cy, '#6a0818');
    }
}
// the leaves (made once): a jittered grid, top rows first; [x, y, angle, half length, half width]
// the Leaf Glider's petals (items/rides.js PETAL_MAPS, the round ones), tones 0-3
const HEDGE_PETALS = [
  ['00000..........', '0111100........', '.0222111.......', '.022222210.....', '..022222210....', '..0122222211...', '...01222222100.', '....01122211100', '.....000000....'],
  ['.........00...', '........010000', '.......0123320', '......01233320', '....012333330.', '..01333233320.', '.00333212100..', '.0333310000...', '01221000......', '000...........'],
  ['.......00....', '..03200200...', '0023330220...', '03333333220..', '.03333333320.', '..0233332220.', '....000000000'],
  ['000......', '0210.....', '022211...', '.1222211.', '.12222210', '..111110.', '...0000..'],
  ['...000.', '..03330', '.033330', '.03330.', '.0330..', '0000...'],
];
// where they go (made once): a jittered 4 x 4 grid, top rows first; [x, y, petal, turn / flip bits]
let HEDGE_LEAF_LIST = null;
function hedgeLeaves() {
  if (HEDGE_LEAF_LIST) return HEDGE_LEAF_LIST;
  const out = [],
    N = 5,
    G = 32 / N;
  for (let gy = 0; gy < N; gy++)
    for (let gx = 0; gx < N; gx++) {
      const n1 = hdNoise(gx, gy, 31),
        n2 = hdNoise(gx, gy, 32),
        n3 = hdNoise(gx, gy, 33);
      out.push([gx * G + (gy % 2) * G * 0.5 + (n1 - 0.5) * 3, gy * G + (n2 - 0.5) * 3, Math.floor(n3 * HEDGE_PETALS.length) % HEDGE_PETALS.length, Math.floor(n1 * 8) % 8]);
    }
  out.sort((a, b) => a[1] - b[1]);
  return (HEDGE_LEAF_LIST = out);
}
// the petals laid on a 32 x 32 map of tones (1 rim, 3 / 4 body, 6 light; 1 where none: the deep bed); v turns every
// petal a different way (Foliage's 4 patterns). Shared with the Foliage (furniture.js paintFoliage). Cached.
const HEDGE_K = {};
function hedgePetalK(v) {
  if (HEDGE_K[v]) return HEDGE_K[v];
  const K = new Int8Array(32 * 32).fill(1),
    TONE = [1, 3, 4, 6];
  for (const [cx, cy, n, rot0] of hedgeLeaves()) {
    const rot = (rot0 + v * 3) % 8,
      rows = HEDGE_PETALS[(n + v) % HEDGE_PETALS.length],
      h0 = rows.length,
      w0 = Math.max(...rows.map((r) => r.length)),
      tr = rot & 4, // swap across the diagonal (a quarter turn with the flips)
      w = tr ? h0 : w0,
      hh = tr ? w0 : h0;
    for (let b = 0; b < hh; b++)
      for (let a = 0; a < w; a++) {
        let u = rot & 1 ? w - 1 - a : a,
          q = rot & 2 ? hh - 1 - b : b;
        if (tr) [u, q] = [q, u];
        const ch = (rows[q] || '')[u];
        if (!ch || ch === '.') continue;
        const i = (((Math.round(cx - w / 2) + a) % 32) + 32) % 32,
          j = (((Math.round(cy - hh / 2) + b) % 32) + 32) % 32;
        K[j * 32 + i] = TONE[+ch];
      }
  }
  return (HEDGE_K[v] = K);
}
const HEDGE_PICS = {};
function hedgeCanvas(id, m) {
  const k = id + ':' + m;
  return (HEDGE_PICS[k] ||= hdCanvas((x, h) => paintHedge(x, h, m, id === 'romantic_bush_block')));
}
// texCanvas (used for things like the Display Box picture) gets the lone hedge
HD_TEX.bush_block = (x, h) => paintHedge(x, h, 0, false);
HD_TEX.romantic_bush_block = (x, h) => paintHedge(x, h, 0, true);
// in the world: joined to the hedges around it
drawNewBlock = ((prev) =>
  function (b, x, y, px, py, T) {
    if (HEDGES.has(b.hedgeT)) {
      const same = (xx, yy) => inW(xx, yy) && HEDGES.has(fg[at(xx, yy)]);
      const m = (same(x, y - 1) ? 1 : 0) | (same(x + 1, y) ? 2 : 0) | (same(x, y + 1) ? 4 : 0) | (same(x - 1, y) ? 8 : 0) | ((x + y) % 2 ? 16 : 0);
      g.drawImage(hedgeCanvas(b.id, m), px, py, T, T);
      return;
    }
    return prev(b, x, y, px, py, T);
  })(drawNewBlock);
for (const t of HEDGES) BLOCK[t].hedgeT = t;
