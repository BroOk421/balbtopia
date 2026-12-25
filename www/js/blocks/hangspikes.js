// HANGING GRASS + ICE SPIKES + FLOWER GRASS (owner, Dec 3 2026: "gawa ka pa ng damo or vine na nakasabit sa taas pababa, nagcocombine
// din na block; tyaka ice spike din pero patusok lang pababa, isame mo sa function ng spike, isang tile na may malaki,
// maliit at katamtaman, mga 4 na spike").
// - Hanging Grass (block 516, id `hanging_grass`, walk-through): chunky pixel vines (his reference picture, Dec 3 2026)
//   hanging from the top of the tile. It JOINS: a Hanging Grass above it makes the strands carry on from the top
//   edge, one below it makes them run to the bottom edge (so a stack is one long curtain, the lowest tile ends in
//   strands of different lengths with little pink flowers). Three patterns by the tile's x, so a row isn't the same
//   strand again and again. Cached per join / pattern.
// - Ice Spikes (block 517, id `ice_spikes`): FOUR icicles hanging down from the top edge (no white band, owner) (big, small, medium,
//   medium-small); always points down, whatever is around it. It works like the Death Spikes: touching its tile kills
//   at once (`kill: true`, physics.js).
// - Flower Grass (block 518, id `flower_grass`, walk-through, Common, Grass + Daisy, 150 s; owner: "gawa ka lang isang
//   grass na may flower tapos nag aanimate", his picture of grass strips with flowers): one tile of blade grass on the
//   ground with four flowers (blue, pink, yellow, red) and a small white one on tall stems, all swaying in the wind
//   (the tops move most), and a little butterfly flitting over it; 6 frames of 150 ms, each tile starting at its own
//   moment so a row doesn't sway in step. NEXT FREE BLOCK: 519.
// Recipes (by Claude): Hanging Grass = Grass + Hanging Vines (240 s), Ice Spikes = Ice + Death Spikes (300 s), both
// Uncommon, in farming.json too. Loaded after ladder.js (drawNewBlock / NEWART / SHOP_ICON / hdCanvas are there);
// blockfit.js FIT_KEEP lists both (they hang from the top: no "stand on the ground" shift).
// ===== hangspikes =====
const HGRASS_T = 516,
  ICESP_T = 517,
  FLOWG_T = 518;
for (const t of [HGRASS_T, ICESP_T, FLOWG_T]) if (BLOCK[t]) console.error('hangspikes.js: block number used twice: ' + t);
BLOCK[HGRASS_T] = { id: 'hanging_grass', name: 'Hanging Grass', hits: 2, art: 'deco', solid: false, fx: ['#3e8a2a', '#a6ef86', '#1a4a14'] };
BLOCK[ICESP_T] = { id: 'ice_spikes', name: 'Ice Spikes', hits: 3, art: 'deco', solid: false, kill: true, fx: ['#7cc4ef', '#d6f4ff', '#2f6fa8'] };
ITEMS.hanging_grass = {
  name: 'Hanging Grass',
  kind: 'block',
  block: HGRASS_T,
  rarity: 'Common', // (Dec 18 2026: Common, it grows in new worlds now)
  desc: 'Chunky leafy vines with little flowers, hanging down. Put them side by side and one on top of another and they join into one curtain. Hanging Grass = Grass + Hanging Vines.',
};
ITEMS.ice_spikes = {
  name: 'Ice Spikes',
  kind: 'block',
  block: ICESP_T,
  rarity: 'Uncommon',
  desc: 'Four sharp icicles hanging down: one big, one small, two in between. Touch them and you die, like Death Spikes. Ice Spikes = Ice + Death Spikes.',
};
BLOCK[FLOWG_T] = { id: 'flower_grass', name: 'Flower Grass', hits: 1, art: 'deco', solid: false, fx: ['#4f9f2c', '#8cc63c', '#e8586c'] };
ITEMS.flower_grass = {
  name: 'Flower Grass',
  kind: 'block',
  block: FLOWG_T,
  rarity: 'Common',
  desc: 'A tuft of grass with little flowers that sway in the wind, and a butterfly. Flower Grass = Grass + Daisy.',
};
ITEMS.flower_grass_seed = { name: 'Flower Grass Seed', kind: 'seed', from: 'flower_grass', desc: 'Plant it on top of a block to grow a Flower Grass Tree.', rarity: 'Common' };
SEED_COLOR.flower_grass = ['#4f9f2c', '#2f7d22', '#e8586c'];
TREE_TIME.flower_grass = 150;
SEED_CHANCE.flower_grass = 0.3;
SPLICE[['grass', 'daisy'].sort().join('+')] = 'flower_grass';
ITEMS.hanging_grass_seed = { name: 'Hanging Grass Seed', kind: 'seed', from: 'hanging_grass', desc: 'Plant it on top of a block to grow a Hanging Grass Tree.', rarity: 'Common' };
ITEMS.ice_spikes_seed = { name: 'Ice Spikes Seed', kind: 'seed', from: 'ice_spikes', desc: 'Plant it on top of a block to grow an Ice Spikes Tree.', rarity: 'Uncommon' };
SEED_COLOR.hanging_grass = ['#3e8a2a', '#1a4a14', '#a6ef86'];
SEED_COLOR.ice_spikes = ['#7cc4ef', '#2f6fa8', '#d6f4ff'];
TREE_TIME.hanging_grass = 240;
TREE_TIME.ice_spikes = 300;
SEED_CHANCE.hanging_grass = 0.3;
SEED_CHANCE.ice_spikes = 0.3;
SPLICE[['grass', 'hanging_vines'].sort().join('+')] = 'hanging_grass';
SPLICE[['ice', 'death_spikes'].sort().join('+')] = 'ice_spikes';

// which way an Ice / Cave Spikes tile turns (its picture hangs DOWN from the top): 0 = a block above (or nothing round
// it), PI = a block under it (points up), -PI/2 = a block on the left (points right), PI/2 = one on the right (left)
function hsSolid(x, y) {
  if (y < 0) return true;
  if (x < 0 || x >= WW || y >= WH) return false;
  const t = fg[at(x, y)];
  return t !== EMPTY && !!BLOCK[t] && BLOCK[t].solid !== false;
}
function spikeTurn(x, y) {
  if (hsSolid(x, y - 1)) return 0;
  if (hsSolid(x, y + 1)) return Math.PI;
  if (hsSolid(x - 1, y)) return -Math.PI / 2;
  if (hsSolid(x + 1, y)) return Math.PI / 2;
  return 0;
}
// ---------- Hanging Grass ----------
// (owner, Dec 3 2026, with a picture: "pangit nung vine" -> chunky pixel vines like his reference) big-pixel clumps of
// dark / mid / light green leaves hanging from the top in uneven strands, some with a yellow bud in the middle and a
// little pink flower on the end of the shorter strands. Made on a 16 x 16 grid of 2 px cells (`HG_CELL`), from a seeded
// random so every picture is always the same. k: 1 same above, 2 right, 4 below, 8 left; v: pattern 0..2 (by tile x)
const HG_PAL = ['', '#1d5a1a', '#2f7d22', '#4f9f2c', '#8cc63c', '#bde04e', '#e9e23a', '#e8586c', '#c23a50'];
const HG_ANCH = [[1, 4, 8, 11, 14], [2, 5, 7, 10, 13], [0, 3, 6, 10, 12]]; // strand columns (cells) by pattern
const HG_PICS = {};
function hgRnd(seed) {
  let a = seed * 2654435761 + 12345;
  return () => ((a = (a * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
}
function hangGrassPic(k, v) {
  const key = k + ',' + v;
  if (HG_PICS[key]) return HG_PICS[key];
  const U = k & 1,
    D = k & 4,
    rnd = hgRnd(v * 31 + (U ? 7 : 3) + (D ? 11 : 5)),
    grid = Array.from({ length: 16 }, () => new Array(16).fill(0)),
    put = (cx, cy, c) => {
      if (cx >= 0 && cx < 16 && cy >= 0 && cy < 16) grid[cy][cx] = c;
    },
    cross = (cx, cy, mid) => {
      for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]]) put(cx + dx, cy + dy, dx || dy ? 1 + ((rnd() * 2) | 0) : mid);
    };
  // the top: uneven clumps along the edge (only on the top one of a stack)
  if (!U) for (let c = 0; c < 16; c++) for (let r = 0; r < 2; r++) if (rnd() < (r ? 0.45 : 0.85)) put(c, r, 1 + ((rnd() * 3) | 0));
  HG_ANCH[v].forEach((c0) => {
    const len = D ? 16 : 6 + ((rnd() * 9) | 0);
    let c = c0;
    for (let r = U ? 0 : 1; r < len; r++) {
      if (r > 1 && rnd() < 0.22) c += rnd() < 0.5 ? -1 : 1; // the strand wanders a little
      c = Math.max(0, Math.min(15, c));
      put(c, r, 1 + ((rnd() * 2) | 0));
      if (rnd() < 0.5) put(c + (rnd() < 0.5 ? -1 : 1), r, 1 + ((rnd() * 3) | 0));
      if (r % 4 === 2) cross(c, r, rnd() < 0.5 ? 6 : 3); // a leaf clump, some with a yellow bud
    }
    // a pink flower on the end of a short strand
    if (!D && len < 13) {
      put(c, len, 2);
      cross(c, len + 1, 8);
      put(c, len + 1, 7);
    }
  });
  return (HG_PICS[key] = hdCanvas((x, { P, R }) => {
    for (let r = 0; r < 16; r++)
      for (let c = 0; c < 16; c++) {
        const t = grid[r][c];
        if (!t) continue;
        R(c * 2, r * 2, 2, 2, HG_PAL[t]);
        // leaf texture: one lighter and one darker pixel in the cell (not on the buds / flowers)
        if (t <= 3) {
          const h = (c * 7 + r * 13 + v) % 4;
          P(c * 2 + (h & 1), r * 2 + (h >> 1), HG_PAL[t + 1]);
          if ((c + r) % 3 === 0) P(c * 2 + 1 - (h & 1), r * 2 + 1 - (h >> 1), HG_PAL[Math.max(1, t - 1)]);
        }
      }
  }));
}
function hangGrassAt(x, y) {
  const t = fg[at(x, y)],
    same = (xx, yy) => inW(xx, yy) && fg[at(xx, yy)] === t;
  return hangGrassPic((same(x, y - 1) ? 1 : 0) | (same(x + 1, y) ? 2 : 0) | (same(x, y + 1) ? 4 : 0) | (same(x - 1, y) ? 8 : 0), ((x % 3) + 3) % 3);
}

// ---------- Ice Spikes ----------
const ICE_COL = { out: '#2f6fa8', mid: '#7cc4ef', light: '#b4e4fb', dark: '#5aa0d8' }; // (no white anywhere, owner)
// [centre x, length, base width]: a big one, a small one, a medium one and a medium-small one
const ICE_SPIKES = [[6, 27, 9], [14, 11, 5], [21, 19, 7], [28, 14, 5]];
let ICE_SPIKE_PIC = null;
// (Dec 26 2026) the Cave Spikes: the same four points in old dark cave browns (spikePic(CAVE_SP_COL))
const CAVE_SP_COL = { out: '#24160d', mid: '#6a4d36', light: '#8f7258', dark: '#4a3424' };
const SPIKE_PICS = new Map();
function spikePic(col) {
  if (SPIKE_PICS.has(col)) return SPIKE_PICS.get(col);
  const ICE_COL = col; // (the painter below reads ICE_COL)
  const pic = hdCanvas((x, { P }) => {
    for (const [cx, len, bw] of ICE_SPIKES)
      for (let k = 0; k < len; k++) {
        const half = Math.max(0.5, (bw / 2) * (1 - k / len)),
          a = Math.floor(cx - half),
          b = Math.ceil(cx + half) - 1;
        for (let i = a; i <= b; i++) {
          const edge = i === a || i === b || k === len - 1;
          P(i, k, edge ? ICE_COL.out : i < cx - half / 3 ? ICE_COL.light : i > cx + half / 3 ? ICE_COL.dark : ICE_COL.mid);
        }
      }
  });
  SPIKE_PICS.set(col, pic);
  return pic;
}
function iceSpikePic() {
  if (ICE_SPIKE_PIC) return ICE_SPIKE_PIC;
  return (ICE_SPIKE_PIC = hdCanvas((x, { P, R }) => {
    for (const [cx, len, bw] of ICE_SPIKES)
      for (let k = 0; k < len; k++) {
        const half = Math.max(0.5, (bw / 2) * (1 - k / len)),
          a = Math.floor(cx - half),
          b = Math.ceil(cx + half) - 1;
        for (let i = a; i <= b; i++) {
          const edge = i === a || i === b || k === len - 1;
          P(i, k, edge ? ICE_COL.out : i < cx - half / 3 ? ICE_COL.light : i > cx + half / 3 ? ICE_COL.dark : ICE_COL.mid);
        }
      }
  }));
}
// ---------- Flower Grass ----------
const FG_N = 6,
  FG_MS = 150;
// [stem x, height, head colour, centre]: flowers on tall stems
const FG_FLOWERS = [[5, 20, '#5aa8f0', '#e9f6ff'], [11, 25, '#f07aa8', '#fff0a0'], [17, 16, '#f2d838', '#d8801a'], [23, 22, '#e8505e', '#ffd0a0'], [28, 12, '#f4f4f4', '#f2d838']];
const FG_BLADES = [[1, 7], [2, 10], [3, 6], [7, 9], [8, 6], [9, 11], [13, 8], [14, 12], [15, 6], [19, 10], [20, 7], [21, 12], [25, 8], [26, 11], [27, 6], [30, 9], [31, 7], [4, 5], [10, 5], [16, 4], [22, 5], [29, 4]];
const FG_FRAMES = [];
function flowerGrassFrame(f) {
  if (FG_FRAMES[f]) return FG_FRAMES[f];
  const ph = (f / FG_N) * Math.PI * 2,
    sway = (h, base) => Math.round(Math.sin(ph + base * 0.35) * 2.2 * (h / 24)); // the tops move most
  return (FG_FRAMES[f] = hdCanvas((x, { P, R }) => {
    // grass blades (two greens, a light tip)
    FG_BLADES.forEach(([bx, h], n) => {
      for (let j = 0; j < h; j++) {
        const xx = bx + sway(j + 4, bx);
        P(xx, 31 - j, n % 3 === 0 ? '#2f7d22' : '#3f9226');
        if (j === h - 1) P(xx, 31 - j, '#8cc63c');
        else if (j > h - 4) P(xx, 31 - j, '#4f9f2c');
      }
    });
    // flowers: a leaf-green stem, the head on top
    FG_FLOWERS.forEach(([fx, h, col, mid], n) => {
      for (let j = 0; j < h; j++) {
        const xx = fx + sway(j, fx);
        P(xx, 31 - j, '#2f7d22');
        if (j % 6 === 3) P(xx + (n % 2 ? 1 : -1), 31 - j, '#4f9f2c'); // a little leaf
      }
      const hx = fx + sway(h, fx),
        hy = 31 - h;
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]) P(hx + dx, hy + dy, col);
      P(hx, hy, mid);
      P(hx, hy - 2, col); // one more petal on top, so the head reads as a flower
    });
    // a butterfly flitting over it: wings flap every frame
    const bx = 15 + Math.round(9 * Math.sin(ph)),
      by = 4 + Math.round(2 * Math.cos(ph * 2));
    if (f % 2) {
      P(bx - 1, by, '#7fd0ff');
      P(bx + 1, by, '#7fd0ff');
      P(bx - 2, by - 1, '#b8e8ff');
      P(bx + 2, by - 1, '#b8e8ff');
    } else {
      P(bx - 1, by - 1, '#7fd0ff');
      P(bx + 1, by - 1, '#7fd0ff');
      P(bx - 1, by + 1, '#b8e8ff');
      P(bx + 1, by + 1, '#b8e8ff');
    }
    P(bx, by, '#35507a');
  }));
}
NEW_ANIM.flower_grass = [FG_MS, FG_N];
for (let f = 0; f < FG_N; f++) NEWART['flower_grass:' + f] = flowerGrassFrame(f);
NEWART.flower_grass = flowerGrassFrame(0);
SHOP_ICON.flower_grass = () => flowerGrassFrame(0);
for (let f = 0; f < 4; f++) {
  NEWART['ice_spikes:' + f] = iceSpikePic();
  NEWART['hanging_grass:' + f] = hangGrassPic(0, 0);
}
NEWART.ice_spikes = iceSpikePic();
NEWART.hanging_grass = hangGrassPic(0, 0);
SHOP_ICON.ice_spikes = () => iceSpikePic();
SHOP_ICON.hanging_grass = () => hangGrassPic(0, 0);
drawNewBlock = ((prev) =>
  function (b, x, y, px, py, T) {
    if (b.id === 'hanging_grass' || b.id === 'ice_spikes' || b.id === 'cave_spikes') {
      const sm = g.imageSmoothingEnabled,
        pic = b.id === 'ice_spikes' ? iceSpikePic() : b.id === 'cave_spikes' ? spikePic(CAVE_SP_COL) : hangGrassAt(x, y);
      if (typeof SS_STILL !== 'undefined' && b.id !== 'cave_spikes') SS_STILL.add(pic); // (a still picture: render/seasonnature.js can give it the season's colours)
      g.imageSmoothingEnabled = false;
      // (owner, Dec 26 2026: "yung sa icespike gawin mo nga parang sa spike, na kapag may block pwede ma-position na left
      // right up and down") the points face AWAY from the block they're on: a block above (or none at all) -> down, as
      // before; a block under it -> up; one on the left -> right; one on the right -> left
      const turn = b.id === 'hanging_grass' ? 0 : spikeTurn(x, y);
      if (turn) {
        g.save();
        g.translate(px + T / 2, py + T / 2);
        g.rotate(turn);
        g.drawImage(pic, -T / 2, -T / 2, T, T);
        g.restore();
      } else g.drawImage(pic, px, py, T, T);
      g.imageSmoothingEnabled = sm;
      return;
    }
    if (b.id === 'flower_grass') {
      const sm = g.imageSmoothingEnabled;
      g.imageSmoothingEnabled = false;
      const pic = flowerGrassFrame((Math.floor(now / FG_MS) + x * 2 + y) % FG_N); // (each tile at its own moment)
      if (typeof SS_STILL !== 'undefined') SS_STILL.add(pic); // (each frame is a still picture: the season's colours, seasonnature.js)
      g.drawImage(pic, px, py, T, T);
      g.imageSmoothingEnabled = sm;
      return;
    }
    return prev(b, x, y, px, py, T);
  })(drawNewBlock);

// ---------- Cave Spikes (owner, Dec 26 2026: "gawa ka pa nung ganun din spike pero pang cave, dark brown yung kulay or
// parang luma na kulay pang cave, same lang din ng sa spike") block 549: the Ice Spikes' four points in old cave
// browns; kills on touch and turns away from the block it's on, the same. Recipe (by Claude): Cave Background + Ice
// Spikes, 300 s, Uncommon (farming.json too). blockfit.js FIT_KEEP lists it. NEXT FREE BLOCK: 550.
const CAVESP_T = 549;
if (BLOCK[CAVESP_T]) console.error('hangspikes.js: block number used twice: ' + CAVESP_T);
BLOCK[CAVESP_T] = { id: 'cave_spikes', name: 'Cave Spikes', hits: 3, art: 'deco', solid: false, kill: true, fx: ['#6a4d36', '#8f7258', '#24160d'] };
ITEMS.cave_spikes = {
  name: 'Cave Spikes',
  kind: 'block',
  block: CAVESP_T,
  rarity: 'Uncommon',
  desc: 'Four old rocky spikes from a cave: one big, one small, two in between. They point away from the block they are on. Touch them and you die. Cave Spikes = Cave Background + Ice Spikes.',
};
ITEMS.cave_spikes_seed = { name: 'Cave Spikes Seed', kind: 'seed', from: 'cave_spikes', desc: 'Plant it on top of a block to grow a Cave Spikes Tree.', rarity: 'Uncommon' };
SEED_COLOR.cave_spikes = ['#6a4d36', '#24160d', '#8f7258'];
TREE_TIME.cave_spikes = 300;
SEED_CHANCE.cave_spikes = 0.3;
{
  const key = ['cave', 'ice_spikes'].sort().join('+');
  if (SPLICE[key] && SPLICE[key] !== 'cave_spikes') console.error('hangspikes.js: recipe already used: ' + key);
  SPLICE[key] = 'cave_spikes';
}
for (let f = 0; f < 4; f++) NEWART['cave_spikes:' + f] = spikePic(CAVE_SP_COL);
NEWART.cave_spikes = spikePic(CAVE_SP_COL);
SHOP_ICON.cave_spikes = () => spikePic(CAVE_SP_COL);
