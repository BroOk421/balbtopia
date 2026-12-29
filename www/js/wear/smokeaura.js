// Mist Auras (owner, Dec 29 2026: "gawa ka naman aura niyan sa character, ganyan din, dagdag ka ng red tyaka light
// blue"): the Radiant Wings' swirling smoke (goldwingfx.js gwxShade: two scrolling layers of warped ridged noise
// multiplied, cut to a shape, coloured with a moving 3-colour gradient) all round the character, in the Aura slot.
// Four colours: gold and violet as on the two wings, plus red and light blue. Legendary, not in the Shop (like the
// Radiant Wings): given from the bag / GM.
// (owner, Dec 29 2026: "wag mo lagyan ng shape, kahit saan dapat napupunta, i-overlap mo sa character, minsan front
// minsan back") no outline any more: loose smoke wisps (smaWisp: a piece of the wings' noise picture, gwxNoise, cut
// round and soft, in the set's colours; 6 looks per set) let off all the time from round the body, each drifting its
// own way (out, up, swaying), turning, swelling and fading. About half pass IN FRONT of the character
// (drawAuraFront), the rest behind (drawBehind). They live in the character's own body px ("nakakabit": they move
// with him, nothing trails), and are mirrored with his facing like the rest of him.
// Icons: assets/items/<id>_icon.png (art-source/items/mist_aura_icons.py). Loaded after goldwingfx.js and giftaura.js.
const SMA = {
  every: 35, // ms between two wisps
  max: 55, // wisps per character at most
  life: [1200, 2100], // ms
  size: [50, 95], // body px across, when it starts (it swells x SMA.grow)
  grow: 1.8,
  drift: [40, 120], // body px it goes, out and up
  front: 0.35, // share of the wisps that pass in front
  alpha: 1,
  frontAlpha: 0.5, // (times alpha) the ones over him, lighter so the face shows
  looks: 6,
};
const SMA_SETS = {
  gold_mist_aura: { name: 'Golden Mist Aura', cols: ['#fff1c4', '#ffe7a3', '#ffffff'], desc: 'Swirling golden mist that rises all round you and trails behind as you move.' },
  violet_mist_aura: { name: 'Violet Mist Aura', cols: ['#43174f', '#38226d', '#c5a8ed'], desc: 'Swirling dark violet mist that rises all round you and trails behind as you move.' },
  crimson_mist_aura: { name: 'Crimson Mist Aura', cols: ['#ff3b3b', '#a3101e', '#ffb0a0'], desc: 'Swirling red mist that rises all round you and trails behind as you move.' },
  frost_mist_aura: { name: 'Frost Mist Aura', cols: ['#6fd3ff', '#2a8ad6', '#e0f7ff'], desc: 'Swirling light blue mist that rises all round you and trails behind as you move.' },
  // (owner, Dec 29 2026: "aura din na shadow", with the black Void Wings) pure black, a little grey in it
  shadow_mist_aura: { name: 'Shadow Mist Aura', cols: ['#101012', '#000000', '#45454c'], desc: 'Swirling pure black shadow that rises all round you, passing in front of you and behind.' },
};
for (const [id, d] of Object.entries(SMA_SETS)) {
  A[id + '_icon'] = 'assets/items/' + id + '_icon.png';
  const w = { id, name: d.name, slot: 'aura', rarity: 'Legendary', shop: false, iconImg: id + '_icon', desc: d.desc };
  WEAR.push(w);
  WEAR_BY_ID[id] = w;
  ITEMS[id] = { name: w.name, kind: 'clothing', slot: 'aura', desc: w.desc + ' Wear it from your bag.', rarity: 'Legendary' };
}
// a wisp's picture (made once per set and look): a round soft piece of the noise picture, coloured
const SMA_PX = 64;
function smaWisp(id, n) {
  const key = 'mist_wisp_' + id + '_' + n;
  if (IMG[key]) return IMG[key];
  if (typeof gwxNoise !== 'function') return null;
  const nz = gwxNoise(),
    S = SMA_PX,
    c = document.createElement('canvas');
  c.width = c.height = S;
  const x = c.getContext('2d'),
    off = (n * 37) % nz.width;
  // the noise at 2 sizes on top of each other, then cut round with a soft edge
  x.drawImage(nz, off, (n * 53) % nz.width, nz.width / 2, nz.width / 2, 0, 0, S, S);
  x.drawImage(nz, (off + 41) % nz.width, (n * 19) % nz.width, nz.width / 3, nz.width / 3, 0, 0, S, S); // (two layers added: thicker)
  x.globalCompositeOperation = 'destination-in';
  const gr = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  gr.addColorStop(0, 'rgba(0,0,0,1)');
  gr.addColorStop(0.55, 'rgba(0,0,0,0.8)');
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = gr;
  x.fillRect(0, 0, S, S);
  x.globalCompositeOperation = 'source-in';
  const cols = SMA_SETS[id].cols,
    cg = x.createLinearGradient(0, 0, S * 0.4, S);
  cg.addColorStop(0, cols[2]);
  cg.addColorStop(0.5, cols[0]);
  cg.addColorStop(1, cols[1]);
  x.fillStyle = cg;
  x.fillRect(0, 0, S, S);
  return (IMG[key] = c);
}
const smaR = (a, b) => a + Math.random() * (b - a);
// each character's wisps, in body px (x 0 = the body's middle, y 0 = the frame's top)
const smaState = new Map();
function smaTick(c, id) {
  const who = c.id || c.name || 'me';
  let st = smaState.get(who);
  if (!st || st.id !== id) smaState.set(who, (st = { id, t: now, list: [] }));
  if (now - st.t > 1000) st.t = now - SMA.every; // (back after a while away: no burst)
  while (now - st.t >= SMA.every) {
    st.t += SMA.every;
    const a = smaR(0, Math.PI * 2),
      d = smaR(...SMA.drift);
    st.list.push({
      x: smaR(-60, 60),
      y: smaR(30, FR.h - 10),
      dx: Math.cos(a) * d * 0.8,
      dy: -Math.abs(Math.sin(a)) * d - 20, // out and mostly up
      s: smaR(...SMA.size),
      r: smaR(0, Math.PI * 2),
      spin: smaR(-1.2, 1.2),
      ph: smaR(0, Math.PI * 2),
      look: Math.floor(Math.random() * SMA.looks),
      front: Math.random() < SMA.front,
      t0: st.t,
      life: smaR(...SMA.life),
    });
  }
  st.list = st.list.filter((p) => now - p.t0 < p.life);
  while (st.list.length > SMA.max) st.list.shift();
  if (smaState.size > 200) smaState.clear();
  return st;
}
// the wisps on one side (inside the character transform)
function drawMistAura(c, top, sc, dy, front) {
  const id = (c.equipped || {}).aura;
  if (!SMA_SETS[id]) return;
  const st = front ? smaState.get(c.id || c.name || 'me') : smaTick(c, id); // (ticked once, behind: drawn first)
  if (!st) return;
  const k = sc * Z,
    a0 = g.globalAlpha,
    sm = g.imageSmoothingEnabled;
  g.imageSmoothingEnabled = true;
  for (const p of st.list) {
    if (p.front !== front) continue;
    const im = smaWisp(id, p.look);
    if (!im) continue;
    const u = (now - p.t0) / p.life,
      e = 1 - (1 - u) * (1 - u),
      s = p.s * (1 + (SMA.grow - 1) * e) * k,
      px = (p.x + p.dx * e + Math.sin(now / 400 + p.ph) * 8) * k,
      py = top + (p.y + p.dy * e + dy) * k;
    g.globalAlpha = a0 * SMA.alpha * (front ? SMA.frontAlpha : 1) * (u < 0.2 ? u / 0.2 : 1 - (u - 0.2) / 0.8);
    g.save();
    g.translate(px, py);
    g.rotate(p.r + (p.spin * (now - p.t0)) / 1000);
    g.drawImage(im, -s / 2, -s / 2, s, s);
    g.restore();
  }
  g.globalAlpha = a0;
  g.imageSmoothingEnabled = sm;
}
drawBehind = ((prev) =>
  function (c, top, sc, dy) {
    drawMistAura(c, top, sc, dy, false);
    return prev(c, top, sc, dy);
  })(drawBehind);
drawAuraFront = ((prev) =>
  function (c, top, sc, dy) {
    const r = prev(c, top, sc, dy);
    drawMistAura(c, top, sc, dy, true);
    return r;
  })(drawAuraFront);
// how far it reaches out from the body's middle, world px (shadow.js / prismtrail.js widen their boxes by it)
auraHalfW = ((prev) =>
  function (id) {
    return SMA_SETS[id] ? ((60 + SMA.drift[1] * 0.8 + (SMA.size[1] * SMA.grow) / 2) * CHAR_H) / 215 : prev(id);
  })(auraHalfW);
