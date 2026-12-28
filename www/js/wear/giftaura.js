// SANTA'S GIFT AURA (owner, Dec 28 2026: santa-gift.ase, "gawa ka ng aura, lagay mo sa wings, yung gift at confetti
// nakapaikot sa character, meron din sa likod niya ... parang nag fofloating, tapos nagkakaroon ng neon na border each
// pero di sabay-sabay na nag fafade at lumilitaw yung neon, ayon sa kulay nung gift"; name / price by Claude).
// A Back-slot item (with the wings). His 6 gifts are spread behind the character like wings, left and right, big and
// small, floating; each gets a neon border in its own box colour that glows up and fades out on its own clock. His
// confetti bits float between them, each turning and twinkling on its own.
// Pictures: assets/wear/gift_aura/sheet.png (art-source/items/gift_aura_cut.py: row 0 the 6 gifts in 18 x 18 cells,
// row 1 the 15 confetti bits in 4 x 4 cells). Loaded after santa.js.
// ===== gift aura =====
const GIFT_AURA = 'gift_aura';
const GA_IMG = new Image();
GA_IMG.src = 'assets/wear/gift_aura/sheet.png';
const GA = {
  gw: 18, gh: 18, cb: 4, nBits: 15,
  neon: ['#6abe30', '#ff3b3b', '#ffb600', '#ff3b3b', '#60ad2b', '#ffb600'], // each gift's box colour (green, red, yellow, red, green, yellow)
  bob: 1.6, // sprite px up / down
  neonMs: [2600, 3400], // a gift's neon glow cycle (each its own length and start)
  bits: 12, // confetti bits' looks (GA_BIT)
};
// (owner, Dec 28 2026: "lagay mo sa aura slot, wag sa wing") the Aura slot (was Back)
addWear({ id: GIFT_AURA, name: "Santa's Gift Aura", slot: 'aura', rarity: 'Legendary', shop: true, desc: 'Presents and confetti float round you, in front and behind, each present glowing with a neon border of its own colour.' });
{
  // (in the WEAR tab right after the wings, not at the very end of the list)
  const e = { id: GIFT_AURA, gold: 50000, cat: 'wear' };
  let at = -1;
  SHOP.forEach((s, i) => {
    if (s.cat === 'wear' && WEAR_BY_ID[s.id] && WEAR_BY_ID[s.id].wings) at = i;
  });
  if (at >= 0) SHOP.splice(at + 1, 0, e);
  else SHOP.push(e);
}
// each gift's neon timing and each bit's look, fixed so every viewer sees the same
const GA_GIFT = GA.neon.map((_, i) => ({ ms: GA.neonMs[0] + ((i * 397) % (GA.neonMs[1] - GA.neonMs[0])), ph: (i * 0.37) % 1, bobPh: i * 1.3 }));
const GA_BIT = Array.from({ length: GA.bits }, (_, i) => ({ b: (i * 7) % GA.nBits, ph: i / GA.bits + ((i * 0.13) % 0.05), spin: (i % 2 ? 1 : -1) * (2 + (i % 3)), tw: i * 0.9, r: 1 + ((i * 5) % 3) * 0.18 }));
// a gift's neon border: its picture's outline one pixel out, in its colour (made once)
const GA_NEON = [];
function gaNeon(i) {
  if (GA_NEON[i]) return GA_NEON[i];
  if (!GA_IMG.complete || !GA_IMG.naturalWidth) return null;
  const W = GA.gw + 2,
    H = GA.gh + 2,
    src = document.createElement('canvas');
  src.width = W;
  src.height = H;
  const sx = src.getContext('2d');
  sx.drawImage(GA_IMG, i * GA.gw, 0, GA.gw, GA.gh, 1, 1, GA.gw, GA.gh);
  const a = sx.getImageData(0, 0, W, H).data,
    c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d'),
    d = x.createImageData(W, H),
    on = (px, py) => px >= 0 && py >= 0 && px < W && py < H && a[(py * W + px) * 4 + 3] > 0;
  const hex = GA.neon[i],
    r = parseInt(hex.slice(1, 3), 16),
    gg = parseInt(hex.slice(3, 5), 16),
    b = parseInt(hex.slice(5, 7), 16);
  for (let py = 0; py < H; py++)
    for (let px = 0; px < W; px++) {
      if (on(px, py)) continue;
      if (on(px - 1, py) || on(px + 1, py) || on(px, py - 1) || on(px, py + 1)) {
        const k = (py * W + px) * 4;
        d.data[k] = r;
        d.data[k + 1] = gg;
        d.data[k + 2] = b;
        d.data[k + 3] = 255;
      }
    }
  x.putImageData(d, 0, 0);
  return (GA_NEON[i] = c);
}
const gaWears = (c) => !!(c && c.equipped && (c.equipped.aura === GIFT_AURA || c.equipped.back === GIFT_AURA));
// one already worn in the Back slot (before it moved) goes to the Aura slot
setInterval(() => {
  if (typeof equipped !== 'undefined' && equipped && equipped.back === GIFT_AURA) {
    equipped.back = null;
    if (!equipped.aura) equipped.aura = GIFT_AURA;
    if (typeof savePlayer === 'function') savePlayer();
  }
}, 2000);
// (owner, same night: "hindi siya umiikot, naka-vend pa-left at yung iba sa right, tapos lahat nasa likod lang pero
// iba-ibang position, may malaki at maliit") no ring: the gifts are spread out like wings, some to the left and some to
// the right, ALL behind the body, at their own places and sizes, each floating up and down on its own; the confetti
// floats about between them.
// (owner, later: "mag-overlap ka na rin ng ibang gift sa harap ng character") a few go in FRONT of him too (the last
// field: 1 = in front, drawn over the body by drawAuraFront)
// [gift, x, y, size, front]: x sprite px from the body's middle (+ = his back side), y sprite px from the frame's top
const GA_SPOTS = [
  // (owner: "medyo lakihan mo pa") about 1.35 x the first sizes, spread a little wider to match
  [0, 17, 8, 1.0, 0],
  [1, 26, 19, 0.75, 0],
  [2, 9, 29, 0.58, 1],
  [3, -17, 10, 0.92, 0],
  [4, -27, 20, 0.68, 0],
  [5, -10, 30, 0.55, 1],
];
// confetti: [x, y, front]
const GA_CONF = [[20, 4, 0], [28, 12, 0], [9, 17, 1], [26, 28, 0], [18, 33, 0], [-20, 5, 0], [-29, 13, 0], [-9, 20, 1], [-27, 28, 0], [-18, 34, 1], [31, 21, 0], [-32, 21, 0]];
function gaDraw(c, top, sc, dy, front = false) {
  if (!GA_IMG.complete || !GA_IMG.naturalWidth) return;
  const k = sc * Z,
    p = BLOCKY.px * k, // screen px per sprite px
    y0 = top + (dy || 0) * k,
    t = now;
  const sm = g.imageSmoothingEnabled,
    a0 = g.globalAlpha;
  g.imageSmoothingEnabled = false;
  // (owner: "alisin mo na yung confetti sa gift aura") no confetti (GA_CONF is not drawn)
  for (const [i, gx, gy, sz, fr] of GA_SPOTS) {
    if (!!fr !== front) continue;
    const o = GA_GIFT[i],
      w = GA.gw * sz * p,
      h = GA.gh * sz * p,
      x = gx * p,
      y = y0 + (gy + Math.sin(t / 700 + o.bobPh) * GA.bob) * p,
      rot = Math.sin(t / 1100 + o.bobPh) * 0.12; // (a slight sway while floating)
    // the neon: up and down on its own clock (dark part of the cycle: none)
    const u = ((t / o.ms + o.ph) % 1 + 1) % 1,
      glow = Math.max(0, Math.sin(u * 2 * Math.PI)) ** 1.5;
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    const ne = glow > 0.02 ? gaNeon(i) : null;
    if (ne) {
      g.save();
      g.globalAlpha = a0 * glow;
      g.shadowColor = GA.neon[i];
      g.shadowBlur = 10 * k * glow;
      const nw = (GA.gw + 2) * sz * p,
        nh = (GA.gh + 2) * sz * p;
      g.drawImage(ne, -nw / 2, -nh / 2, nw, nh);
      g.restore();
    }
    g.globalAlpha = a0;
    g.drawImage(GA_IMG, i * GA.gw, 0, GA.gw, GA.gh, -w / 2, -h / 2, w, h);
    g.restore();
  }
  g.globalAlpha = a0;
  g.imageSmoothingEnabled = sm;
}
drawBehind = ((prev) =>
  function (c, top, sc, dy) {
    if (gaWears(c)) gaDraw(c, top, sc, dy, false);
    return prev(c, top, sc, dy);
  })(drawBehind);
drawAuraFront = ((prev) =>
  function (c, top, sc, dy) {
    const r = prev(c, top, sc, dy);
    if (gaWears(c)) gaDraw(c, top, sc, dy, true);
    return r;
  })(drawAuraFront);
// the bag / Shop icon: three of his gifts with confetti round them
{
  let icon = null;
  Object.defineProperty(WEAR_ICON, GIFT_AURA, {
    configurable: true,
    get() {
      if (icon) return icon;
      const c = document.createElement('canvas');
      c.width = c.height = 32;
      if (!GA_IMG.complete || !GA_IMG.naturalWidth) return c;
      const x = c.getContext('2d');
      x.imageSmoothingEnabled = false;
      const s = 0.8;
      for (const [i, px, py] of [[1, 1, 13], [2, 15, 13], [0, 8, 4]]) x.drawImage(GA_IMG, i * GA.gw, 0, GA.gw, GA.gh, px, py, GA.gw * s, GA.gh * s);
      for (const [b, px, py] of [[0, 1, 2], [5, 26, 4], [10, 27, 26], [3, 2, 27]]) x.drawImage(GA_IMG, b * GA.cb, GA.gh, GA.cb, GA.cb, px, py, GA.cb, GA.cb);
      return (icon = c);
    },
  });
  GA_IMG.addEventListener('load', () => {
    icon = null;
    if (typeof ICON !== 'undefined') delete ICON[GIFT_AURA];
  });
}
