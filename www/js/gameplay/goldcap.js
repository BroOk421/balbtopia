// (owner, Dec 13 2026, with a screenshot of the Guide sorted by GOLD, Gold Vein at the end of the 3rd row: "yung drop
// gold pataas ng gold veins, bawasan mo, 17k up to 23k") the blocks that drop more gold than the Gold Vein went up to
// ~44k per 1,000 breaks; now no block drops more than GC_TOP (23k) per 1,000 breaks: what was above GC_FROM (17k) is
// squeezed into 17k-23k, keeping the order (the richest one now 23k), what was below 17k (Gold Vein ~14k ...) is
// unchanged. Done by scaling every coin drop of such a block (goldDropAmount and the small coins, smallCoinAmount)
// by its factor, rounded up or down at random so the average is exact. Loaded right before main.js (after every
// coinDropChance / goldDropAmount wrapper; the Guide's GOLD numbers show the new amounts).
// ===== goldcap =====
const GC_FROM = 17000,
  GC_TOP = 23000,
  GC_OLD_TOP = 45000, // the richest block's old amount was ~44.2k: 17k..45k -> 17k..23k
  gcMemo = new Map();
// coins per 1,000 breaks before the cap (the Guide's sum: coin chance x average drop + small coin chance x average)
function gcBase(id) {
  const it = ITEMS[id];
  if (!it || (it.kind !== 'block' && it.kind !== 'background')) return 0;
  const rnd = Math.random;
  let k = 0,
    v = 0;
  Math.random = () => (k++ * 0.6180339887) % 1;
  try {
    const pb = blockDropChance(id),
      ps = seedDropChance(id),
      pc = pb >= 1 ? 0 : Math.max(0, Math.min(coinDropChance(id), 1 - pb - ps)),
      pm = pb >= 1 ? 0 : Math.max(0, Math.min(smallCoinChance(id), 1 - pb - ps - pc)),
      N = 64;
    let a = 0,
      b = 0;
    for (let n = 0; n < N; n++) {
      if (pc > 0) a += gcGoldPrev(id) || 0;
      if (pm > 0) b += gcSmallPrev(id) || 0;
    }
    v = 1000 * (pc * (a / N) + pm * (b / N));
  } catch (e) {
    v = 0;
  } finally {
    Math.random = rnd;
  }
  return v;
}
// (owner, Dec 18 2026: "yung pinaka mataas na gold na makuha sa bg sa mga bg is kahit mga 13k") BACKGROUNDS: all their
// coins are scaled by one factor so the richest background gives GC_BG_TOP per 1,000 breaks (it was ~20.6k, the
// Factory Wall); the order between backgrounds stays the same
const GC_BG_TOP = 13000;
let gcBgK = null;
function gcBgFactor() {
  if (gcBgK !== null) return gcBgK;
  let top = 0;
  for (const id in ITEMS) if (ITEMS[id] && ITEMS[id].kind === 'background') top = Math.max(top, gcBase(id));
  return (gcBgK = top > GC_BG_TOP ? GC_BG_TOP / top : 1);
}
function gcFactor(id) {
  if (gcMemo.has(id)) return gcMemo.get(id);
  const v = gcBase(id);
  let f = 1;
  if (ITEMS[id] && ITEMS[id].kind === 'background') f = gcBgFactor();
  else if (v > GC_FROM) f = Math.min(GC_TOP, GC_FROM + ((v - GC_FROM) * (GC_TOP - GC_FROM)) / (GC_OLD_TOP - GC_FROM)) / v;
  gcMemo.set(id, f);
  return f;
}
const gcScale = (id, n) => {
  if (!n) return n;
  const f = gcFactor(id);
  if (f >= 1) return n;
  const x = n * f;
  return Math.max(1, Math.floor(x) + (Math.random() < x - Math.floor(x) ? 1 : 0));
};
const gcGoldPrev = goldDropAmount,
  gcSmallPrev = smallCoinAmount;
goldDropAmount = function (id) {
  return gcScale(id, gcGoldPrev(id));
};
smallCoinAmount = function (id) {
  return gcScale(id, gcSmallPrev(id));
};
