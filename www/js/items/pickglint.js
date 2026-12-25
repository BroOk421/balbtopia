// Pickaxe glints (owner, Dec 25 2026, his picture of a purple 4-point twinkle: "eto yung parang kumikinang, lagay mo
// yan sa effects ng gold pickaxe, black pickaxe at diamond pickaxe pero i-depend mo sa kulay ng pickaxe ... galing sa
// pickaxe pataas, to fade, random area ng pickaxe, tapos random yung pag litaw pero 4 magkakaibang time ng pag appear").
// - While a Golden / Diamond / Black Diamond Pickaxe is held (yours or another player's), four twinkles take turns:
//   each of the 4 has its own timer (a random wait each time), pops up on a random pixel of the pickaxe picture as it
//   is drawn that moment, then drifts up turning round ("umiikot pataas"), grows and shrinks, and fades out.
// - The twinkle: a soft round glow, a thin 4-point star (long up/down, a bit shorter left/right) and a white middle,
//   in the pickaxe's own colours (PG_COL).
// - Where: blockyAxe (blockybody.js) is wrapped; its picture's place on the screen at that moment (the canvas
//   transform; shadow.js's off-screen canvas offset added) gives the world spot. Drawn over the world with the other
//   flyers (social.js drawFlyers wrapper).
// Loaded after render/blockybody.js and items/scythes.js.
// ===== pickaxe glints =====
const PG_COL = {
  golden_pickaxe: ['255,210,63', '255,244,184'],
  diamond_pickaxe: ['90,220,255', '208,250,255'],
  black_diamond_pickaxe: ['190,90,255', '232,200,255'],
};
const PG = {
  slots: 4, // twinkles per pickaxe, each on its own timer
  wait: [450, 1700], // ms between one slot's twinkles (random)
  life: [650, 1000], // ms a twinkle lasts (random)
  rise: [6, 12], // world px it drifts up (random)
  size: [7, 12], // world px across at its biggest (random)
  spin: [1.2, 2], // (same night: "dapat umiikot pataas") turns it makes while rising (random, either way)
  max: 80,
};
const pgRand = (a, b) => a + Math.random() * (b - a);
const pgGlints = []; // { x, y (world px), t, life, rise, s, id }
const pgHolders = new Map(); // character key -> { at: [next time per slot], seen }
let pgC = null; // the character being drawn (blockyTool wrapper)

// the twinkle picture per pickaxe (64 px, drawn scaled)
const PG_PIC = {};
function pgPic(id) {
  if (PG_PIC[id]) return PG_PIC[id];
  const [c1, c2] = PG_COL[id],
    c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d'),
    glow = x.createRadialGradient(32, 32, 0, 32, 32, 30);
  glow.addColorStop(0, `rgba(${c1},.75)`);
  glow.addColorStop(0.35, `rgba(${c1},.32)`);
  glow.addColorStop(1, `rgba(${c1},0)`);
  x.fillStyle = glow;
  x.fillRect(0, 0, 64, 64);
  // the 4 points: thin diamonds, longer up / down
  const ray = (len, wid, col) => {
    x.fillStyle = col;
    x.beginPath();
    x.moveTo(32, 32 - len);
    x.lineTo(32 + wid, 32);
    x.lineTo(32, 32 + len);
    x.lineTo(32 - wid, 32);
    x.closePath();
    x.fill();
    x.beginPath();
    x.moveTo(32 - len * 0.78, 32);
    x.lineTo(32, 32 - wid);
    x.lineTo(32 + len * 0.78, 32);
    x.lineTo(32, 32 + wid);
    x.closePath();
    x.fill();
  };
  ray(30, 5, `rgba(${c1},.9)`);
  ray(24, 3, `rgba(${c2},1)`);
  ray(14, 1.6, '#ffffff');
  const core = x.createRadialGradient(32, 32, 0, 32, 32, 7);
  core.addColorStop(0, 'rgba(255,255,255,1)');
  core.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = core;
  x.fillRect(20, 20, 24, 24);
  return (PG_PIC[id] = c);
}
// the pickaxe picture's opaque pixels (where a twinkle may start), per picture
const PG_SPOTS = new WeakMap();
function pgSpots(im) {
  let s = PG_SPOTS.get(im);
  if (s) return s;
  s = [];
  try {
    const c = document.createElement('canvas');
    c.width = im.width;
    c.height = im.height;
    const x = c.getContext('2d');
    x.drawImage(im, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height).data;
    for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) if (d[(j * c.width + i) * 4 + 3] > 60) s.push([i + 0.5, j + 0.5]);
  } catch (e) {}
  PG_SPOTS.set(im, s);
  return s;
}
const pgKey = (c) => (c && c.id ? c.id : 'me');

blockyTool = ((prev) =>
  function (c, ...a) {
    const was = pgC;
    pgC = c;
    try {
      return prev(c, ...a);
    } finally {
      pgC = was;
    }
  })(blockyTool);
blockyAxe = ((prev) =>
  function (id, ang, top, sc, dy) {
    const r = prev(id, ang, top, sc, dy);
    if (!PG_COL[id] || !pgC || pgC.portrait || pgC.dead) return r;
    const key = pgKey(pgC),
      now = performance.now();
    let h = pgHolders.get(key);
    if (!h || h.id !== id) {
      // a new holder: the 4 timers start apart
      h = { id, at: Array.from({ length: PG.slots }, (_, k) => now + pgRand(0, PG.wait[1]) + k * 120) };
      pgHolders.set(key, h);
    }
    h.seen = now;
    for (let k = 0; k < PG.slots; k++) {
      if (now < h.at[k]) continue;
      h.at[k] = now + pgRand(PG.wait[0], PG.wait[1]);
      if (pgGlints.length >= PG.max) continue;
      // where on the screen a random pixel of the picture is right now (the same transform blockyAxe drew it with)
      const im = blockyAxePic(id),
        spots = pgSpots(im);
      if (!spots.length) continue;
      const [i, j] = spots[Math.floor(Math.random() * spots.length)],
        kk = sc * Z,
        p = BLOCKY.px * kk;
      g.save();
      g.translate((BLOCKY.front[0] - FR.w / 2) * kk, top + (BLOCKY.front[1] + dy) * kk);
      g.rotate(ang);
      const m = g.getTransform();
      g.restore();
      const lx = (BLOCKY_AXE_AT[0] + i) * p,
        ly = (BLOCKY_AXE_AT[1] + j) * p;
      let sx = m.a * lx + m.c * ly + m.e,
        sy = m.b * lx + m.d * ly + m.f;
      const dpr = typeof shadowG !== 'undefined' && g === shadowG && typeof shadowOff !== 'undefined' && shadowOff;
      if (dpr) (sx += shadowOff.x), (sy += shadowOff.y);
      pgGlints.push({
        x: sx / Z + cam.x,
        y: sy / Z + cam.y,
        t: now,
        life: pgRand(PG.life[0], PG.life[1]),
        rise: pgRand(PG.rise[0], PG.rise[1]),
        s: pgRand(PG.size[0], PG.size[1]),
        spin: (Math.random() < 0.5 ? -1 : 1) * pgRand(PG.spin[0], PG.spin[1]),
        id,
      });
    }
    return r;
  })(blockyAxe);
// over the world, with the other flyers
drawFlyers = ((prev) =>
  function (ox, oy, ...rest) {
    const r = prev(ox, oy, ...rest);
    if (!pgGlints.length) return r;
    const now = performance.now();
    g.save();
    g.globalCompositeOperation = 'lighter';
    const base = g.getTransform();
    for (let n = pgGlints.length - 1; n >= 0; n--) {
      const q = pgGlints[n],
        u = (now - q.t) / q.life;
      if (u >= 1 || u < 0) {
        pgGlints.splice(n, 1);
        continue;
      }
      // pops up quickly, then shrinks a little as it rises and fades
      const grow = u < 0.25 ? u / 0.25 : 1 - (u - 0.25) * 0.55,
        s = q.s * Z * Math.max(0.1, grow),
        a = u < 0.2 ? u / 0.2 : 1 - (u - 0.2) / 0.8,
        x = ox + q.x * Z,
        y = oy + (q.y - q.rise * (1 - (1 - u) * (1 - u))) * Z;
      g.globalAlpha = Math.max(0, a);
      g.translate(x, y);
      g.rotate(q.spin * Math.PI * 2 * u); // it turns round as it rises
      g.drawImage(pgPic(q.id), -s / 2, -s / 2, s, s);
      g.setTransform(base);
    }
    g.restore();
    // holders not drawn for a while are forgotten
    if (pgHolders.size > 40) for (const [k, h] of pgHolders) if (now - h.seen > 5000) pgHolders.delete(k);
    return r;
  })(drawFlyers);
