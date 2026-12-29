// THE SANTA EVENT (owner, Dec 28 2026: santa/santa-gift.ase + santa/santa_medyas.ase, "kapag december or winter season
// si santa is lumilipad sa iba't ibang map nagbibigay ng mga regalo ... ihuhulog niya papunta dun sa mismong tile, wag
// lang sa may mga collisions, dapat dun lang sa taas ... lagay mo rin sa GM sa special event, lagyan mo ng tab ... may
// santa na lumilipad naka-ride na pang santa at santa set pati yung sack"; his answers: a Santa NPC exchanger, GM + by
// itself every December, prices by Claude).
// (owner, later the same day: "yung santa gift pagkabagsak sa tile biglang mawawala, lalabas yung confetti, tapos
// magiging floating item na yung santa gift ... mapunta sa inventory ... kung iba-iba mapunta sa ibang slot, kapag same
// mag-quantity ... pwede ilagay sa tiles, tapos kapag break lalabas randomly yung item ... parang sa autumn chest")
// - A Santa event is a special event (ui/specialevent.js: gm_events, claim, 'ev<event>_<n>' drops, the time limit, the
//   result banner) whose only item is SE.gift (the marker). Started by the GM (the SANTA tab beside ANNOUNCEMENT /
//   SPECIAL EVENT) or, in December, by the server itself (schema.sql santa_auto: games in a world with players ask every
//   so often; at most one every 15 min in all, a world at most every 2 h).
// - The world's claimer puts the gifts on free tiles with a floor right under them; each drop is one of the six
//   presents (SE_KINDS, at random).
// - Everyone in the world sees Santa Claus (Santa Set, the Gift Aura, the sack in his hand) fly over on Santa's Sleigh
//   a few tiles above the ground, back and forth (SE.passMax passes at most, timed from the event's start, so every game
//   shows him in the same place); each gift drops out of the sack as he passes over its tile and falls onto it.
// - Landing, it bursts in his confetti (santa.js santaPop) and lies there as a floating present: pick it up (the server
//   gives it: schema.sql santa_take). Presents are items: each kind its own bag slot, the same kind stacks.
// - A present is a block (571-576): place it, break it: like the Autumn Chest ONE random Santa prize (SE_ODDS; the
//   server rolls it and takes one placed present of that kind out of the pool: schema.sql santa_unwrap).
// - Santa stands in the world SANTA by its main door: click him for the SOCK EXCHANGE (schema.sql santa_exchange: Santa Socks for a Santa piece).
// Loaded after ui/specialevent.js, wear/santa.js, items/santacar.js (santa.js loads it when index.html doesn't).
// ===== santaevent =====
const SE = {
  gift: 'santa_gift',
  sock: 'santa_sock',
  speed: 110, // world px / s Santa flies (owner, Dec 28 2026: "medyo bagalan mo lang yung andar ni santa": was 170)
  margin: 260, // world px he starts / ends past the world's edges
  lead: 4000, // ms from the event's start to his first pass
  passMax: 3,
  alt: 3, // tiles over the ground he flies (at least)
  fallG: 200, // world px / s² a gift falls with (slow enough to watch it come down: was 560)
  autoMs: 60000, // how often a game in a world asks the server for a December visit (with SE.autoP)
  autoP: 0.3,
  graceMs: 60000, // an event still counts as this world's this long after its end
  skyAt: 0.3, // Santa flies this far down the screen (the sky band you see), see seSkyY
};
// what's in a present (the same odds as schema.sql santa_unwrap)
// (owner, Dec 29 2026: "gawin mo common nakukuha 1-3 na Christmas Tree, 2-3 na Christmas Light, tapos 1 sock lang ...
// wag mo gawing common yung mga wearable at tools ... sobra sa 250 na gift siguro nasa 10 lang chance sa pinaka-rare,
// yung ride, sack, gift aura") the commons: trees / lights / one sock (90 %); the wearables ~10 %; the sleigh, the sack
// and the Gift Aura together 0.4 % (about one in 250 presents)
const SE_ODDS = [
  ['ride_santa_car', 0.1],
  ['gift_aura', 0.15],
  ['santa_sack', 0.15],
  ['reindeer_antlers', 0.5],
  ['santa_hair', 0.7],
  ['santa_beard', 0.9],
  ['santa_hat', 1.2],
  ['santa_glasses', 1.2],
  ['santa_coat', 1.5],
  ['santa_pants', 1.8],
  ['santa_boots', 1.8],
  // (owner, Dec 30 2026: "yung sa fireworks add mo na common na nakukuha sa gift") the fireworks among the commons:
  // 1 to 3 of one colour, 20 % in all (the trees, lights and socks a little less)
  ['christmas_tree', 25], // (1 to 3)
  ['christmas_lights', 25], // (2 to 3)
  ['firework_red', 20 / 3], // (1 to 3)
  ['firework_green', 20 / 3],
  ['firework_blue', 20 / 3],
  ['santa_sock', 20], // (1)
];
const SE_QTY = { christmas_tree: [1, 3], christmas_lights: [2, 3], firework_red: [1, 3], firework_green: [1, 3], firework_blue: [1, 3], santa_sock: [1, 1] };
// the Sock Exchange's prices (owner: sleigh 5k, aura 4k, sack 3k, antlers 2k, hair 1k, beard 800, hat 500, "etc": the rest
// by Claude; the same as schema.sql santa_exchange)
const SE_PRICES = [
  ['santa_boots', 200],
  ['santa_pants', 200],
  ['santa_coat', 300],
  ['santa_glasses', 400],
  ['santa_hat', 500],
  ['santa_beard', 800],
  ['santa_hair', 1000],
  ['reindeer_antlers', 2000],
  ['santa_sack', 3000],
  ['gift_aura', 4000],
  ['ride_santa_car', 5000],
];
// ---------- the items and their pictures ----------
const SE_GIFTS = new Image();
SE_GIFTS.src = 'assets/items/santa_gifts.png'; // (art-source/items/santa_event_cut.py: 6 presents, 16 x 16 cells)
const SE_STOCK = new Image();
SE_STOCK.src = 'assets/items/santa_stocking.png'; // (the Santa Sock's picture)
const SE_ICONS = new Map();
const SE_GW = 16,
  SE_GN = 6;
// the six presents (santa_gifts.png cells 0-5): items and blocks 571-576 (NEXT FREE BLOCK: 577)
const SE_KINDS = [
  ['santa_gift_green', 'Green Present', 571, ['#6abe30', '#3f8a1c', '#e81010']],
  ['santa_gift_red', 'Red Present', 572, ['#ed080b', '#9e0607', '#ffffff']],
  ['santa_gift_gold', 'Gold Present', 573, ['#fdb90c', '#b07a04', '#e81010']],
  ['santa_gift_tall', 'Tall Red Present', 574, ['#ed080b', '#9e0607', '#ffffff']],
  ['santa_gift_small', 'Small Green Present', 575, ['#60ad2b', '#3f8a1c', '#e81010']],
  ['santa_gift_orange', 'Small Orange Present', 576, ['#ee9900', '#a86400', '#e81010']],
];
const SE_KIND = new Map(SE_KINDS.map((k, n) => [k[0], n]));
const seIsGift = (id) => id === SE.gift || SE_KIND.has(id);
ITEMS[SE.gift] = { name: "Santa's Gift", kind: 'material', rarity: 'Rare', retired: true, desc: 'Dropped by Santa Claus as he flies over.' };
ITEMS[SE.sock] = { name: 'Santa Sock', kind: 'material', rarity: 'Uncommon', desc: "Found in Santa's presents. Save them up: Santa (in the world SANTA) trades them for the Santa Set pieces, the Reindeer Antlers, the Gift Aura and Santa's Sleigh." };
for (const [id, name, t, fx] of SE_KINDS) {
  if (BLOCK[t]) console.error('santaevent.js: block number used twice: ' + t);
  BLOCK[t] = { id, name, hits: 2, art: 'deco', solid: false, chest: true, fx };
  ITEMS[id] = { name, kind: 'block', block: t, rarity: 'Epic', desc: 'A present from Santa Claus. Place it and break it: one random Santa prize comes out (Santa Socks, a Santa Set piece, the Reindeer Antlers, or very rarely the Gift Aura or Santa\'s Sleigh).' };
}
function seIconOf(img, sx, sy, sw, sh) {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  if (!img.complete || !img.naturalWidth) return c;
  const x = c.getContext('2d'),
    s = Math.min(32 / sw, 32 / sh);
  x.imageSmoothingEnabled = false;
  x.drawImage(img, sx, sy, sw, sh, (32 - sw * s) / 2, (32 - sh * s) / 2, sw * s, sh * s);
  return c;
}
for (const [id, f] of [
  [SE.gift, () => seIconOf(SE_GIFTS, 2 * SE_GW, 0, SE_GW, 16)],
  [SE.sock, () => seIconOf(SE_STOCK, 0, 0, 32, 32)],
  ...SE_KINDS.map(([kid], n) => [kid, () => seIconOf(SE_GIFTS, n * SE_GW, 0, SE_GW, 16)]),
])
  SHOP_ICON[id] = () => {
    if (SE_ICONS.has(id)) return SE_ICONS.get(id);
    const c = f();
    if ((id === SE.sock ? SE_STOCK : SE_GIFTS).complete) SE_ICONS.set(id, c); // (kept once the picture has loaded)
    return c;
  };
// a placed present: its picture standing on the tile's floor
drawNewBlock = ((prev) =>
  function (b, x, y, px, py, T) {
    const n = b ? SE_KIND.get(b.id) : undefined;
    if (n === undefined) return prev(b, x, y, px, py, T);
    if (!SE_GIFTS.complete || !SE_GIFTS.naturalWidth) return;
    const sm = g.imageSmoothingEnabled,
      w = T * 0.8;
    g.imageSmoothingEnabled = false;
    g.drawImage(SE_GIFTS, n * SE_GW, 0, SE_GW, 16, px + (T - w) / 2, py + T - w, w, w);
    g.imageSmoothingEnabled = sm;
  })(drawNewBlock);

// ---------- the events this game knows (gm_events rows with only gifts) ----------
const SE_EVS = new Map(); // id -> event { id, worlds, items, at, dur }
const seIsSanta = (e) => !!e && Array.isArray(e.items) && e.items.length > 0 && e.items.every((x) => x && x.id === SE.gift);
const seNote = (e) => seIsSanta(e) && SE_EVS.set(e.id, e);
if (typeof Net !== 'undefined' && Net.gmEventsSince)
  Net.gmEventsSince = ((prev) =>
    async function (...a) {
      const r = await prev.apply(this, a);
      if (Array.isArray(r)) r.forEach(seNote);
      return r;
    })(Net.gmEventsSince);
const seWorld = () => String((typeof worldName !== 'undefined' && worldName) || '').toUpperCase();
// this world's Santa events still going (or whose gifts may still be lying there)
const seHere = () => {
  const w = seWorld(),
    out = [];
  for (const e of SE_EVS.values()) if (e.worlds.map((x) => String(x).toUpperCase()).includes(w) && seNow() < e.at + e.dur + SE.graceMs) out.push(e);
  return out;
};

// ---------- where Santa flies ----------
// per column the first tile from the top that isn't walk-through (spPassable); he flies SE.alt tiles over the highest
// ground near him (2 columns each way), never above the world's top row
let seSky = null,
  seSkyT = -1e9,
  seSkyW = '';
function seSkyline() {
  if (seSky && now - seSkyT < 5000 && seSkyW === seWorld()) return seSky;
  seSkyT = now;
  seSkyW = seWorld();
  const top = new Array(WW).fill(WH);
  for (let x = 0; x < WW; x++)
    for (let y = 0; y < WH; y++)
      if (!spPassable(x, y)) {
        top[x] = y;
        break;
      }
  const alt = new Array(WW);
  for (let x = 0; x < WW; x++) {
    let m = WH;
    for (let k = -2; k <= 2; k++) m = Math.min(m, top[Math.max(0, Math.min(WW - 1, x + k))]);
    alt[x] = Math.max(1.6, m - SE.alt) * TS;
  }
  return (seSky = { top, alt });
}
// world px: the bottom of the sleigh over world x
// (owner, Dec 28 2026: "hindi nakita yung lumilipad na santa tyaka yung pagbagsak nung gifts") he flies across the
// sky band of YOUR screen (SE.skyAt of the way down: seCam, kept by drawFlyers), not over the highest block of the world
// (a roof or a tall build put him out of sight); his x and the moment each gift drops are the same in every game
const seCam = { top: 0, h: 0, left: 0, w: 0, ok: false };
// (owner, Dec 28 2026: "kapag tumatalon yung character ko, tumataas din si santa; dapat naka-stay lang sa isang row")
// the row is fixed per event (e.seY); it is only picked again while he can't be seen (off to the side) and that row is
// out of your view (you went far up or down), so he never bobs with the camera
function seAltAt(x, e, santa) {
  if (seCam.ok && e) {
    const want = Math.max(TS * 1.6, seCam.top + seCam.h * SE.skyAt),
      vx = P.x + P.w / 2,
      seen = Math.abs(x - vx) < (cv.width / Z) * 0.6 + SE.margin,
      outY = e.seY == null || e.seY < seCam.top || e.seY > seCam.top + seCam.h * 0.6;
    if (e.seY == null || (santa && !seen && outY)) e.seY = Math.round(want / TS) * TS; // (on a tile row)
    return e.seY;
  }
  if (seCam.ok) return Math.max(TS * 1.6, seCam.top + seCam.h * SE.skyAt);
  const s = seSkyline(),
    fx = Math.max(0, Math.min(WW - 1.001, x / TS - 0.5)),
    i = Math.floor(fx),
    u = fx - i;
  return s.alt[i] * (1 - u) + s.alt[Math.min(WW - 1, i + 1)] * u;
}
// the server's clock (santa_now; the phone's may be off): every game shows Santa at the same moment
let seSkew = 0;
const seNow = () => Date.now() + seSkew;
async function seClock() {
  if (typeof Net === 'undefined' || !Net.rpc || !Net.online || !Net.me) return;
  const t0 = Date.now(),
    { data, error } = await Net.rpc('santa_now', {}),
    t1 = Date.now();
  if (!error && Number.isFinite(+data) && +data > 1e12 && t1 - t0 < 3000) seSkew = +data - (t0 + t1) / 2;
}
setTimeout(seClock, 6000);
setInterval(seClock, 600000);
// the event's flight: start, one pass's length, how many passes
function sePlan(e) {
  const span = WW * TS + SE.margin * 2,
    pd = (span / SE.speed) * 1000,
    s = e.at + SE.lead,
    k = Math.max(1, Math.min(SE.passMax, Math.floor((e.dur - SE.lead - 3000) / pd)));
  return { s, pd, k, span };
}
// where he is at time t (ms): { x, y (the sleigh's bottom), dir } or null
function sePos(e, t) {
  const p = sePlan(e),
    q = (t - p.s) / p.pd,
    k = Math.floor(q);
  if (q < 0 || k >= p.k) return null;
  const u = q - k,
    dir = k % 2 ? -1 : 1,
    x = dir > 0 ? -SE.margin + u * p.span : WW * TS + SE.margin - u * p.span;
  return { x, y: seAltAt(x, e, true), dir };
}
// when gift n (at world x) leaves the sack: on pass n % passes, as he goes over it
function seDropT(e, n, x) {
  const p = sePlan(e),
    k = n % p.k,
    dir = k % 2 ? -1 : 1,
    u = dir > 0 ? (x + SE.margin) / p.span : (WW * TS + SE.margin - x) / p.span;
  return p.s + (k + u) * p.pd;
}
const seGiftN = (uid) => {
  const m = /^ev\d{1,12}_(\d{1,4})$/.exec(uid || '');
  return m ? +m[1] : 0;
};

// ---------- the claimer puts the gifts on the floors ----------
spPlace = ((prev) =>
  function (e) {
    if (!seIsSanta(e)) return prev(e);
    seNote(e);
    // (owner, Dec 28 2026: "wag lang sa may mga collisions, dapat dun lang sa taas") on top of something: any free tile
    // (walk-through) with a floor right under it, like the special event's items
    const spots = [];
    for (let y = 1; y < WH - 1; y++)
      for (let x = 1; x < WW - 1; x++) {
        if (!spPassable(x, y)) continue;
        const fl = fg[at(x, y + 1)];
        if (fl === LAVA || !(solidAt(x, y + 1) || (typeof isPlat === 'function' && isPlat(x, y + 1)))) continue;
        if (typeof door !== 'undefined' && door && door.x === x && door.y === y) continue;
        spots.push(at(x, y));
      }
    if (!spots.length) return prev(e); // (no open sky anywhere: the special event's way)
    for (let n = spots.length - 1; n > 0; n--) {
      const j = Math.floor(Math.random() * (n + 1));
      [spots[n], spots[j]] = [spots[j], spots[n]];
    }
    const total = Math.min(SP.maxItems, e.items.reduce((a, x) => a + (x.q | 0), 0)),
      out = [];
    for (let n = 0; n < total; n++) {
      const i = spots[n % spots.length],
        d = { uid: 'ev' + e.id + '_' + n, id: SE_KINDS[Math.floor(Math.random() * SE_KINDS.length)][0], qty: 1, x: (i % WW) * TS + 16, y: Math.floor(i / WW) * TS + 22, age: 0, minAge: 0.25, ph: Math.random() * 6.28, born: Date.now(), by: null };
      drops.push(d);
      out.push(d);
    }
    if (typeof saveWorld === 'function') saveWorld();
    spLocal.set(e.id, { total, left: total });
    if (spOnline() && Net.gmEventResult) Net.gmEventResult(e.id, seWorld(), total, null);
    const step = () => {
      const part = out.splice(0, SP.sendPer);
      for (const d of part) if (drops.includes(d)) Net.sendDrop(d);
      if (out.length) setTimeout(step, SP.sendMs);
    };
    if (typeof Net !== 'undefined' && Net.sendDrop) step();
    toast('Santa Claus is coming! Watch the sky: ' + total + ' gifts will fall in this world');
  })(spPlace);

// ---------- a gift: falling, then a floating present ----------
const seEvOf = (d) => {
  const id = spEvId(d && d.uid);
  return id === null ? null : SE_EVS.get(id) || null;
};
// a present Santa dropped (an event drop of one of the presents)
const seFromSanta = (d) => !!d && seIsGift(d.id) && spEvId(d.uid) !== null;
// 'wait' (still in the sack), 'fall' (u 0..1, y), 'down'
// (owner, Dec 28 2026: "may times na nakikita pero yung iba lilitaw na lang bigla sa tile") another game's gift can come
// in (netDrop) before this game has read its event: it used to count as landed and showed at once. Now it waits
// (hidden) while the event is read (seLearn); only a gift of an event that can't be found any more just lies there.
const seLearning = new Map(), // event id -> when asked
  seFirstAsk = new Map(); // event id -> when first missed
function seLearn(id) {
  if (seLearning.has(id) && seNow() - seLearning.get(id) < 8000) return;
  seLearning.set(id, seNow());
  if (typeof Net === 'undefined' || !spOnline()) return;
  Net.gmEventsSince(Date.now() - SP.dayMs, seWorld()); // (the wrapper above notes it)
}
function seGiftState(d) {
  const e = seEvOf(d);
  if (!e) {
    const id = spEvId(d && d.uid);
    // (an ordinary special event that gave presents: read, not Santa's; or none found after 20 s: it just lies there)
    if (id === null || spEnds.has(id)) return { k: 'down' };
    seLearn(id);
    if (!seFirstAsk.has(id)) seFirstAsk.set(id, seNow());
    return seNow() - seFirstAsk.get(id) > 20000 ? { k: 'down' } : { k: 'wait' };
  }
  const t1 = seDropT(e, seGiftN(d.uid), d.x),
    t = seNow();
  if (t < t1) return { k: 'wait' };
  // (owner, Dec 28 2026, his video: "dun lang dapat lalabas sa nilalabasan ng gift pababa") every gift comes out of
  // the sack itself, as Santa passes over it, and falls from there straight down to its tile (over whatever is in the
  // way: no more starting under a roof / platform, and no more falling only when it first comes into view)
  const y1 = d.y,
    y0 = Math.min(y1 - 14, seAltAt(d.x, e) - 10),
    fall = Math.sqrt((2 * Math.max(1, y1 - y0)) / SE.fallG) * 1000,
    t0 = t1;
  if (t >= t0 + fall) return { k: 'down', t: t - t0 - fall };
  const s = (t - t0) / 1000;
  return { k: 'fall', y: Math.min(y1, y0 + 0.5 * SE.fallG * s * s), u: (t - t0) / fall };
}
// on your screen (world px, with a little room)
// still in the sack or falling: not drawn as a drop, not picked up (drawn below while falling)
dropHidden = ((prev) =>
  function (d) {
    if (seFromSanta(d) && seGiftState(d).k !== 'down') return true;
    return prev(d);
  })(dropHidden);
function seDrawGift(d, ox, oy, st) {
  if (!SE_GIFTS.complete || !SE_GIFTS.naturalWidth) return;
  const gi = SE_KIND.has(d.id) ? SE_KIND.get(d.id) : seGiftN(d.uid) % SE_GN,
    s = (TS * 0.75) / SE_GW,
    w = SE_GW * s * Z,
    y = st.y + 10,
    rot = Math.sin(st.u * Math.PI * 3 + gi) * 0.5;
  g.save();
  g.translate(ox + d.x * Z, oy + y * Z);
  g.rotate(rot);
  g.drawImage(SE_GIFTS, gi * SE_GW, 0, SE_GW, 16, -w / 2, -w, w, w);
  g.restore();
  // (a little sparkle trail behind it, so it's easy to follow down: the sleigh's own glints, pickglint.js)
  if (typeof pgGlints !== 'undefined' && typeof PG_COL !== 'undefined' && Math.random() < 0.35) {
    if (!PG_COL.sleigh) PG_COL.sleigh = ['255,210,63', '255,244,184']; // (santacar.js sets it only once a sleigh sparkles)
    pgGlints.push({ x: d.x + (Math.random() - 0.5) * 10, y: y - 14 - Math.random() * 6, t: performance.now(), life: 450 + Math.random() * 300, rise: 2 + Math.random() * 4, s: 5 + Math.random() * 4, id: 'sleigh', spin: (Math.random() < 0.5 ? -1 : 1) * (1 + Math.random()) });
  }
}
// it reaches the ground: gone in a burst of confetti, and there it floats as a present to pick up
let seLanded = new Set();
setInterval(() => {
  if (typeof inWorld === 'undefined' || !inWorld || !SE_EVS.size) return;
  const vw = cv.width / Z;
  for (const d of drops) {
    if (!seFromSanta(d) || seLanded.has(d.uid)) continue;
    const st = seGiftState(d);
    if (st.k !== 'down') continue;
    seLanded.add(d.uid);
    // (only ones that landed just now and are in view: an old one lying there when you come in just floats)
    if (st.t != null && st.t < 1500 && Math.abs(d.x - (P.x + P.w / 2)) < vw * 0.7 && typeof santaPop === 'function') santaPop(d.x, d.y + 4);
  }
  if (seLanded.size > 800) seLanded = new Set([...seLanded].slice(-400));
}, 60);
// ---------- Santa himself ----------
const SANTA_NPC = {
  id: 'npc_santa',
  name: 'Santa Claus',
  skin: 'peach',
  style: 'stride',
  walking: false,
  walkPh: 0,
  ground: false,
  punch: null,
  angry: 0,
  hurt: 0,
  hand: 'santa_sack',
  blink: 4242,
  face: 1,
  flag: null,
  npcFly: true, // (santacar.js: his reindeer don't stop at the world's edge)
  equipped: { hat: 'santa_hat', hair: 'santa_hair', face: 'santa_glasses', stache: 'santa_beard', shirt: 'santa_coat', pants: 'santa_pants', feet: 'santa_boots', aura: 'gift_aura', ride: 'ride_santa_car' },
};
// Santa (in the sky, the gifts falling and lying) over the world, with the other things in the air
drawFlyers = ((prev) =>
  function (ox, oy, ...a) {
    const r = prev(ox, oy, ...a);
    if (typeof inWorld === 'undefined' || !inWorld) return r;
    seCam.top = -oy / Z;
    seCam.h = cv.height / Z;
    seCam.left = -ox / Z;
    seCam.w = cv.width / Z;
    seCam.ok = true;
    const evs = seHere();
    if (!evs.length) return r;
    const sm = g.imageSmoothingEnabled;
    g.imageSmoothingEnabled = false;
    for (const d of drops) {
      if (!seFromSanta(d)) continue;
      const st = seGiftState(d);
      if (st.k === 'fall') seDrawGift(d, ox, oy, st);
    }
    for (const e of evs) {
      const p = sePos(e, seNow());
      if (!p) continue;
      const c = SANTA_NPC;
      c.w = P.w;
      c.h = P.h;
      c.x = p.x - c.w / 2;
      c.y = p.y - c.h;
      c.face = p.dir;
      const sx = ox + p.x * Z;
      if (sx < -400 * Z || sx > cv.width + 400 * Z) continue;
      try {
        drawCharacter(c, ox, oy);
      } catch (err) {}
    }
    g.imageSmoothingEnabled = sm;
    return r;
  })(drawFlyers);
// (owner, Dec 28 2026: his riding.mp3 / laugh.mp3, "patugtugin mo kapag dumadaan siya or na-set si santa") the sleigh
// bells play (a loop) while he flies over your world, louder the nearer he is to you; his laugh when the event starts in
// your world, and each pass as he comes into view
const seLaughed = new Set();
setInterval(() => {
  let vol = 0;
  if (typeof inWorld !== 'undefined' && inWorld && SE_EVS.size && !document.hidden) {
    const vx = P.x + P.w / 2,
      vw = cv.width / Z;
    for (const e of seHere()) {
      const p = sePos(e, seNow());
      if (!p) continue;
      const pl = sePlan(e),
        pass = Math.floor((seNow() - pl.s) / pl.pd),
        dx = Math.abs(p.x - vx);
      vol = Math.max(vol, Math.max(0.12, Math.min(1, 1.15 - dx / (vw * 1.3))));
      if (pass === 0 && seNow() - pl.s < 4000 && !seLaughed.has(e.id + ':start')) {
        seLaughed.add(e.id + ':start');
        Sfx.play('santa_laugh');
      }
      const k = e.id + ':' + pass;
      if (dx < vw / 2 + 40 && !seLaughed.has(k)) {
        seLaughed.add(k);
        if (!(pass === 0 && seNow() - pl.s < 6000)) Sfx.play('santa_laugh'); // (not right after the start's laugh)
      }
    }
  }
  if (Sfx.loop) Sfx.loop('santa_ride', vol > 0, vol);
}, 100);
// the sound as a gift leaves the sack (only ones you can see)
let seThrownSeen = new Set();
setInterval(() => {
  if (typeof inWorld === 'undefined' || !inWorld || !SE_EVS.size) return;
  const vw = cv.width / Z;
  for (const d of drops) {
    if (!seFromSanta(d) || seThrownSeen.has(d.uid)) continue;
    const st = seGiftState(d);
    if (st.k === 'wait') continue;
    seThrownSeen.add(d.uid);
    if (st.k === 'fall' && Math.abs(d.x - (P.x + P.w / 2)) < vw * 0.6) Sfx.play('gift_throw', 0.6);
  }
  if (seThrownSeen.size > 600) seThrownSeen = new Set([...seThrownSeen].slice(-300));
}, 120);

// ---------- picking a present up: the server gives it (like an event item, schema.sql santa_take) ----------
spPick = ((prev) =>
  function (d) {
    if (d && d.seGhost) {
      Bag.pull(); // (already in the bag on the server: show it)
      return true;
    }
    if (!seFromSanta(d) || d.id === SE.gift) return prev(d);
    const id = spEvId(d.uid);
    if (typeof Bag === 'undefined' || !Bag.on() || !spOnline() || !Net.rpc) return false; // (offline / GM: addItem as usual)
    Net.rpc('santa_take', { p_id: id, p_uid: d.uid, p_world: seWorld(), p_item: d.id }).then(({ data, error }) => {
      if (error) {
        console.warn('[Balbtopia] santa_take: ' + (error.message || error));
        if (window.BALB_ERRORS && window.BALB_ERRORS.length < 50) window.BALB_ERRORS.push('santa_take: ' + (error.message || error));
        return toast('Present: the server could not give it (' + String(error.message || error).slice(0, 60) + ')');
      }
      if (data) Bag.pull();
      else toast('Someone else got that present first');
    });
    return true;
  })(spPick);

// ---------- breaking a placed present: one random Santa prize (like the Autumn Chest) ----------
function seRoll() {
  let r = Math.random() * 100;
  for (const [id, w] of SE_ODDS)
    if ((r -= w) < 0) {
      const [lo, hi] = SE_QTY[id] || [1, 1];
      return { got: id, q: lo + Math.floor(Math.random() * (hi - lo + 1)) };
    }
  return { got: SE.sock, q: 1 };
}
const SE_RARE = new Set(['ride_santa_car', 'gift_aura', 'santa_sack', 'reindeer_antlers']);
function seShowPrize(got, q, x, y, fly) {
  const it = ITEMS[got];
  if (!it) return;
  toast('Present: ' + (q > 1 ? q + ' x ' : '') + it.name + '!');
  if (typeof santaPop === 'function') santaPop(x * TS + 16, y * TS + 20);
  if (fly && (typeof flyToBag !== 'function' || !flyToBag(got, x * TS + 16, y * TS + 16))) Sfx.play('pickup');
  if (SE_RARE.has(got)) {
    if (typeof rarePrizeFx === 'function') rarePrizeFx(x, y, got);
    if (typeof announce === 'function') announce('special', '[' + (Net.me && Net.me.name ? Net.me.name : 'Someone') + '] got [' + it.name + "] from Santa's present!");
  }
}
// online: the server rolls it, takes one placed present of that kind out of the pool (what players placed) and puts
// the prize in the bag; the placing may not have reached the server yet, so it asks again a few times
async function seUnwrap(kind, x, y) {
  for (let k = 0; k < 5; k++) {
    const { data, error } = await Net.rpc('santa_unwrap', { p_item: kind, p_last: k === 4 });
    if (error) {
      console.warn('[Balbtopia] santa_unwrap: ' + (error.message || error));
      if (window.BALB_ERRORS && window.BALB_ERRORS.length < 50) window.BALB_ERRORS.push('santa_unwrap: ' + (error.message || error));
      return toast('Present: the server could not open it (' + String(error.message || error).slice(0, 60) + ')');
    }
    if (data && data.got) {
      // (owner, Dec 29 2026: "dapat mag-floating item yung mga item na drop sa gift") the prize floats out like the
      // Autumn Chest's: the server already put it in your bag; this drop is only its picture here (SE ghost: not sent,
      // not saved, picking it up just shows the bag); the bag is read when you pick it up (or in a minute anyway)
      const q = data.q | 0 || 1,
        d = { uid: 'sg' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36), id: data.got, qty: q, x: x * TS + 16, y: y * TS + 16, age: 0, minAge: 0.6, ph: Math.random() * 6.28, born: Date.now(), by: playerName, seGhost: true };
      drops.push(d);
      setTimeout(() => {
        const i = drops.indexOf(d);
        if (i >= 0) drops.splice(i, 1);
        Bag.pull();
      }, 60000);
      return seShowPrize(data.got, q, x, y, false);
    }
    await new Promise((r) => setTimeout(r, 1400));
  }
  toast('Present: the server says no present of that kind was placed');
}
let seBroke = null; // the block just broken (actions.js tells questTick right before openChest)
questTick = ((prev) =>
  function (k, id, ...a) {
    if (k === 'break') seBroke = id;
    return prev(k, id, ...a);
  })(questTick);
openChest = ((prev) =>
  function (i, x, y) {
    const kind = seBroke;
    seBroke = null;
    if (!SE_KIND.has(kind)) return prev(i, x, y);
    const online = typeof Bag !== 'undefined' && Bag.on() && spOnline() && Net.rpc;
    if (online) seUnwrap(kind, x, y);
    else {
      // offline / a GM: rolled here, it floats out like the Autumn Chest's prize
      const r = seRoll();
      spawnDrop(r.got, x * TS + 16, y * TS + 16, r.q);
      seShowPrize(r.got, r.q, x, y, false);
    }
    saveWorld();
  })(openChest);

// ---------- December: Santa comes by himself ----------
const seDecember = (d = new Date()) => d.getMonth() === 11;
const SE_NO_AUTO = /~|^(RECIPES|SPLASHWARS|MOONEVENT|MOON)$/;
setInterval(() => {
  if (!seDecember() || !spOnline() || !Net.rpc || typeof inWorld === 'undefined' || !inWorld || document.hidden) return;
  const w = seWorld();
  if (!/^[A-Z0-9]{1,16}$/.test(w) || SE_NO_AUTO.test(w) || Math.random() > SE.autoP) return;
  Net.rpc('santa_auto', { p_world: w }).then(({ data }) => {
    if (data) setTimeout(() => (spPollBanner(), spDone.clear(), spPollWorld()), 800);
  });
}, SE.autoMs);

// ---------- the GM's SANTA tab ----------
async function openSantaEdit() {
  newsCloseAll();
  const el = newsEl(
    'seEdit',
    'newsedit annedit spedit',
    `<div class="an-tabs"><button type="button" class="an-tab" id="seToAnn">ANNOUNCEMENT</button><button type="button" class="an-tab" id="seToSp">SPECIAL EVENT</button><button type="button" class="an-tab on">SANTA</button></div>
     <p class="mnote">Santa Claus flies over the worlds you tick on his sleigh and drops gifts onto the open ground. Each gift lands as a floating present players pick up; placed and broken, a present gives Santa Socks or (rarely) a Santa piece. In December he also comes by himself.</p>
     <label>Worlds (players in each now)</label>
     <ul class="nl-ul sp-worlds"><li class="nl-empty">Loading...</li></ul>
     <div class="sp-add"><input id="seW" maxlength="16" placeholder="Another world: name" /><button class="btn ghost" id="seWA" type="button">Add</button><button class="btn ghost" id="seWR" type="button">Refresh</button></div>
     <label>Gifts per world (1-${SP.maxItems})</label>
     <div class="sp-dur"><input id="seN" type="number" min="1" max="${SP.maxItems}" step="1" value="20" style="width:80px" /></div>
     <label>How long (the gifts go after it)</label>
     <div class="sp-dur"><button type="button" class="btn ghost" data-s="120">2 min</button><button type="button" class="btn ghost on" data-s="300">5 min</button><button type="button" class="btn ghost" data-s="600">10 min</button><input id="seD" type="number" min="1" max="60" step="1" value="5" /><span>min</span></div>
     <label>Message (optional)<input id="seT" maxlength="200" placeholder="Santa Claus is flying over [WORLD]! Punch his gifts when they land!" /></label>
     <p class="ne-err" id="seE"></p>
     <div class="np-btns"><button class="btn ghost" id="seC" type="button">Cancel</button><button class="btn" id="seS" type="button">SEND SANTA</button></div>`,
  );
  el.hidden = false;
  const $s = (q) => el.querySelector(q),
    picked = new Set();
  async function worlds() {
    const ul = $s('.sp-worlds');
    let list = spOnline() && Net.worldCountsNow ? (await Net.worldCountsNow()) || [] : [];
    if (!spOnline() && typeof worldName === 'string') list = [{ world: worldName, n: 1 }];
    for (const w of picked) if (!list.some((r) => r.world === w)) list.push({ world: w, n: 0 });
    list.sort((a, b) => b.n - a.n || a.world.localeCompare(b.world));
    ul.innerHTML = list.length ? '' : '<li class="nl-empty">Nobody is in a world right now. Type a world name below.</li>';
    for (const r of list) {
      const li = document.createElement('li');
      li.innerHTML = `<label class="sp-w"><input type="checkbox" ${picked.has(r.world) ? 'checked' : ''} /><span class="sp-wn">${newsEsc(r.world)}</span><span class="sp-wc${r.n ? ' on' : ''}">${r.n} ${r.n === 1 ? 'player' : 'players'}</span></label>`;
      li.querySelector('input').onchange = (ev) => (ev.target.checked ? picked.add(r.world) : picked.delete(r.world));
      ul.appendChild(li);
    }
  }
  $s('#seWA').onclick = () => {
    const w = $s('#seW').value.trim().toUpperCase();
    if (!/^[A-Z0-9]{1,16}$/.test(w)) return ($s('#seE').textContent = 'A world name is letters and numbers only');
    picked.add(w);
    $s('#seW').value = '';
    worlds();
  };
  $s('#seWR').onclick = worlds;
  const durBtns = el.querySelectorAll('.sp-dur [data-s]');
  const durMark = () => durBtns.forEach((b) => b.classList.toggle('on', +b.dataset.s === (+$s('#seD').value || 0) * 60));
  durBtns.forEach((b) => (b.onclick = () => (($s('#seD').value = b.dataset.s / 60), durMark())));
  $s('#seD').oninput = durMark;
  $s('#seToAnn').onclick = openAnnEdit;
  $s('#seToSp').onclick = openSpecialEdit;
  $s('#seC').onclick = () => (el.hidden = true);
  $s('#seS').onclick = async () => {
    const ws = [...picked],
      n = Math.round(+$s('#seN').value || 0),
      secs = Math.round((+$s('#seD').value || 0) * 60);
    if (!ws.length) return ($s('#seE').textContent = 'Tick at least one world');
    if (!(n >= 1 && n <= SP.maxItems)) return ($s('#seE').textContent = 'Gifts: 1 to ' + SP.maxItems);
    if (!(secs >= 60 && secs <= 3600)) return ($s('#seE').textContent = 'The time must be 1 to 60 minutes');
    const body = $s('#seT').value.trim() || 'Santa Claus is flying over [' + ws.join(', ') + ']! Punch his gifts when they land!',
      items = [{ id: SE.gift, q: n }];
    $s('#seS').disabled = true;
    let err = null;
    if (spOnline()) err = await Net.gmEventPost(ws, items, body, secs);
    else {
      const e = { id: Date.now() % 1e9, worlds: ws, items, at: Date.now(), dur: secs * 1000 };
      seNote(e);
      spNote(e);
      announce('special', body);
      if (ws.includes(seWorld())) spPlace(e);
    }
    $s('#seS').disabled = false;
    if (err) return ($s('#seE').textContent = err);
    toast('Santa is on his way to ' + ws.join(', ') + '!');
    el.hidden = true;
    if (spOnline()) setTimeout(() => (spPollBanner(), spDone.clear(), spPollWorld()), 1500);
  };
  worlds();
}
// the SANTA tab on the ANNOUNCEMENT and SPECIAL EVENT boxes
function seAddTab(boxId) {
  const el = document.getElementById(boxId),
    t = el && el.querySelector('.an-tabs');
  if (!t || t.querySelector('.se-tab')) return;
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'an-tab se-tab';
  b.textContent = 'SANTA';
  b.onclick = openSantaEdit;
  t.appendChild(b);
}
openSpecialEdit = ((prev) =>
  async function (...a) {
    const r = await prev.apply(this, a);
    seAddTab('spEdit');
    return r;
  })(openSpecialEdit);
openAnnEdit = ((prev) =>
  async function (...a) {
    const r = await prev.apply(this, a);
    seAddTab('annEdit');
    return r;
  })(openAnnEdit);

// ---------- the Sock Exchange: Santa in the world SANTA ----------
// (owner, Dec 28 2026: "yung santa sa bandang pinto alisin mo dun, lagay mo sa world na SANTA, nandun siya") only in
// the world SANTA, always (by its main door)
const SE_DESK_WORLD = 'SANTA';
const SANTA_DESK = { ...SANTA_NPC, id: 'npc_santa_desk', ground: true, npcFly: false, equipped: { ...SANTA_NPC.equipped, ride: null, aura: 'gift_aura' } };
// his tile: by SANTA's main door, on the floor a few tiles left of it (or right, ...): the first free tile with a floor
function seDeskTile() {
  if (typeof inWorld === 'undefined' || !inWorld || seWorld() !== SE_DESK_WORLD || typeof door === 'undefined') return null;
  for (const dx of [-3, 3, -2, 2, -4, 4]) {
    const x = door.x + dx,
      y = door.y;
    if (x < 1 || x >= WW - 1) continue;
    if (spPassable(x, y) && solidAt(x, y + 1)) return { x, y };
  }
  return null;
}
drawSetupBadges = ((prev) =>
  function (ox, oy, T) {
    prev(ox, oy, T);
    const tl = seDeskTile();
    if (!tl) return;
    const c = SANTA_DESK;
    c.w = P.w;
    c.h = P.h;
    c.x = tl.x * TS + TS / 2 - P.w / 2;
    c.y = (tl.y + 1) * TS - P.h;
    c.face = P.x + P.w / 2 < c.x + P.w / 2 ? -1 : 1;
    try {
      drawCharacter(c, ox, oy);
    } catch (e) {}
    // (owner, Dec 28 2026: "alisin mo na yung sock exchange na text") no sign over him any more
  })(drawSetupBadges);
act = ((prev) =>
  function (...a) {
    const tl = seDeskTile();
    if (tl && typeof ptr !== 'undefined') {
      const x0 = tl.x * TS + TS / 2 - P.w / 2 - 3,
        y0 = (tl.y + 1) * TS - P.h - 4;
      if (ptr.x >= x0 && ptr.x <= x0 + P.w + 6 && ptr.y >= y0 && ptr.y <= y0 + P.h + 4) {
        const p = playerTile();
        if (Math.abs(p.x - tl.x) <= 6 && Math.abs(p.y - tl.y) <= 4) openSockExchange();
        else toast('Come closer to Santa');
        return;
      }
    }
    return prev.apply(this, a);
  })(act);
let seSel = null,
  seBusy = false;
const seSockImg = () => `<img class="spwtiximg" alt="" src="${iconCanvas(SE.sock).toDataURL()}">`;
function openSockExchange(note) {
  const have = typeof countItem === 'function' ? countItem(SE.sock) : 0;
  const rows = SE_PRICES.map(([id, p]) => {
    const it = ITEMS[id];
    if (!it) return '';
    return `<button type="button" class="spwitem${seSel === id ? ' on' : ''}${have >= p ? '' : ' poor'}" data-id="${id}">
        <img alt="" src="${iconCanvas(id).toDataURL()}"><span class="spwnm">${esc(it.name)}</span>
        <span class="spwpr">${seSockImg()}${p.toLocaleString()}</span></button>`;
  }).join('');
  const sel = seSel && SE_PRICES.find(([id]) => id === seSel),
    selIt = sel && ITEMS[sel[0]];
  const body = dialog(
    'SOCK EXCHANGE',
    `<div class="spwshop">
       <p class="dmsg">Ho ho ho! Found some of my <b>Santa Socks</b>? Trade them for something from my workshop. Pick one:</p>
       <div class="spwtix"><span>YOUR SANTA SOCKS<b>${have.toLocaleString()}</b></span></div>
       ${note ? `<p class="spwline">${note}</p>` : ''}
       <div class="spwgrid segrid">${rows}</div>
       <p class="mnote">${sel ? `<b>${esc(selIt.name)}</b>: ${esc(selIt.desc || '')}` : "Santa Socks come out of Santa's presents: catch the gifts he drops when he flies over a world, place them and break them."}</p>
     </div>`,
    [
      { label: 'Close', cls: 'ghost', run: () => {} },
      { label: sel ? 'TRADE ' + sel[1].toLocaleString() : 'TRADE', run: () => (sel ? void seSwap(sel[0], sel[1]) : (toast('Pick something first'), false)) },
    ],
  );
  body.querySelectorAll('.spwitem').forEach((b) => {
    b.onclick = () => {
      seSel = b.dataset.id;
      openSockExchange();
    };
  });
  return body;
}
async function seSwap(id, price) {
  if (seBusy) return;
  const have = typeof countItem === 'function' ? countItem(SE.sock) : 0;
  if (have < price) return void setTimeout(() => openSockExchange(`You need <b>${price - have}</b> more Santa Socks for that.`), 0);
  seBusy = true;
  try {
    let ok = false;
    if (typeof Bag !== 'undefined' && Bag.on() && Net.rpc) {
      const { data, error } = await Net.rpc('santa_exchange', { p_item: id });
      if (error) throw new Error(error.message || String(error));
      ok = !!(data && data.got);
      if (ok) Bag.pull();
    } else {
      // offline: here only
      takeItem(SE.sock, price);
      addItem(id, 1);
      ok = true;
    }
    if (ok) {
      Sfx.play('pickup');
      if (typeof Native !== 'undefined' && Native.haptic) Native.haptic('medium');
      setTimeout(() => openSockExchange(`<b style="color:#ffd23f">You got the ${esc(ITEMS[id].name)}!</b> It's in your bag.`), 300);
    }
  } catch (e) {
    const msg = (e && e.message) || 'Try again';
    setTimeout(() => openSockExchange(esc(msg)), 0);
  } finally {
    seBusy = false;
  }
}
// (owner, Dec 28 2026: "gawin mo tong 4 columns") the exchange's grid: 4 to a row, the box a bit wider for it
{
  const st = document.createElement('style');
  st.textContent = '.spwgrid.segrid{grid-template-columns:repeat(4,minmax(0,1fr))}.segrid .spwitem>img{width:34px;height:34px}.segrid .spwpr .spwtiximg{width:16px;height:16px}.segrid .spwnm{font-size:7px}#dlg:has(.segrid){width:min(96vw,520px);max-width:min(96vw,520px)}';
  document.head.appendChild(st);
}
// a prize's picture-only drop (seGhost) is never saved with the world
savedDrops = ((prev) =>
  function (...a) {
    const ghosts = drops.filter((d) => d.seGhost);
    if (!ghosts.length) return prev.apply(this, a);
    for (const d of ghosts) drops.splice(drops.indexOf(d), 1);
    try {
      return prev.apply(this, a);
    } finally {
      drops.push(...ghosts);
    }
  })(savedDrops);
