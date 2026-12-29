// Radiant Wings + Fallen Radiant Wings (Dec 29 2026; before: Gold Wing + Fallen Wing, owner, Dec 3 2026: gold_wing.aseprite + feather.aseprite; "wag mo add sa shop"). Back slot, NOT in the Shop.
// - Standing or walking the wing is not there at all. When you leave the ground (a jump, or a fall off a ledge) it plays
//   its 6 frames (GWX.ms each, held on the 6th while you are in the air); the frame is picked by the jump, not the clock.
//   A jump again in the air (the wings give one, `airJump`) plays them and throws the feathers once more.
//   When you land it fades out (GWX.fade ms). On a Mannequin / in a preview (no `ground` flag) the spread frame shows.
// - On the 4th frame the wing throws feathers: GWX.n[0]..n[1] on EACH side, from a random spot over the wing, flying
//   straight out and away in the world (they do not follow the wing or you), each turning a random way, then fading.
// - Wing pictures: assets/items/radiant_wing_<0-5>.png, the feather radiant_wing_feather.png (art-source/wear/gold_wing2_cut.py).
// - Placement: his body is 20 px wide at x 30, y 30 of his 80 x 80 picture, our body 118 body px: 1 px = 5.9 body px.
//   The wing box is x 14..70, y 17..53 of his picture -> strip x -94.4, y -76.7, w 330.4, h 212.4 body px.
// Loaded after wingsopen.js (it wraps drawWearStrip and drawBehind's character the same way) and cwfeathers.js.
// ===== goldwingfx =====
const GWX = {
  ms: 55, // per wing frame
  fade: 300, // ms to fade away after landing
  fireFrame: 3, // the 4th frame throws the feathers
  n: [3, 5], // feathers a side
  size: [0.28, 0.5], // feather width, in character heights
  dist: [0.9, 1.9], // how far out they go, in character heights
  life: [750, 1250],
  spin: 4, // rad/s at most
  max: 80,
};
// the two wings: pictures, feather, name (owner, Dec 3 2026: "gawa ka naman ng dark niya yung pang fallen angel")
// glow: (owner, Dec 29 2026: "i-glow mo kapag nag-jump, yung may golden shadow") while they are out in a jump a soft
// glow round them: gold for the Gold Wing, a dark violet one for the Fallen Wing
const GWX_PIC_V = 8; // (raise when the pictures change)
const GWX_SETS = {
  // (owner, Dec 29 2026: "gawan mo na lang ng bagong slot yan pero delete mo na yung dating gold wing at fallen wing")
  // new items for the new drawing; the old gold_wing / fallen_wing are gone (core/gone.js)
  // (build c called them seraph_wings: that is the Shop's white Seraph Wings; renamed. New picture names too: the old
  // ones stayed in the browsers' caches, so the old drawing kept showing)
  radiant_wings: { shade: ['#fff1c4', '#ffe7a3', '#ffffff'], smoke: ['rgba(255,196,60,', 'rgba(255,150,30,', 'rgba(255,236,150,'], flame: 'rgba(255,190,40,0.9)', glow: 'rgba(255,236,170,0.95)', ray: [255, 214, 90], halo: ['#fff4b8', '#ffc52e'], name: 'Radiant Wings', pic: 'radiant_wing_', feather: 'radiant_wing_feather', icon: 'radiant_wing_icon', desc: 'Shining golden wings, always spread, wrapped in swirling golden smoke. Each jump beats them open again and throws golden feathers. One more jump in the air.' },
  fallen_radiant_wings: { shade: ['#43174f', '#38226d', '#c5a8ed'], darkSmoke: true, smoke: ['rgba(14,4,26,', 'rgba(48,14,78,', 'rgba(30,24,40,'], flame: 'rgba(20,4,36,1)', glow: 'rgba(150,60,220,0.9)', ray: [140, 70, 210], halo: ['#cdb4ff', '#5b2a96'], name: 'Fallen Radiant Wings', pic: 'fallen_radiant_wing_', feather: 'fallen_radiant_wing_feather', icon: 'fallen_radiant_wing_icon', desc: 'The dark wings of a fallen angel, always spread, wrapped in swirling purple smoke. Each jump beats them open again and sheds black feathers. One more jump in the air.' },
  // (owner, Dec 29 2026: "gawa ka pa ng isang wing na color black, pure black, tapos aura din na shadow") the Void Wings:
  // the same drawing in pure black (gold_wing2_cut.py black()), black glow, black smoke with a little grey in it
  void_wings: { shade: ['#101012', '#000000', '#45454c'], darkSmoke: true, smoke: ['rgba(0,0,0,', 'rgba(12,12,14,', 'rgba(40,40,44,'], flame: 'rgba(0,0,0,1)', glow: 'rgba(0,0,0,0.9)', ray: [40, 40, 44], halo: ['#555', '#000'], name: 'Void Wings', pic: 'void_wing_', feather: 'void_wing_feather', icon: 'void_wing_icon', desc: 'Pure black wings, always spread, wrapped in swirling black shadow. Each jump beats them open again and sheds black feathers. One more jump in the air.' },
};
for (const [id, d] of Object.entries(GWX_SETS)) {
  // (?v=: a new version of the pictures is fetched again, not taken from the browser's cache)
  for (let i = 0; i < 6; i++) A[d.pic + i] = 'assets/items/' + d.pic + i + '.png?v=' + GWX_PIC_V;
  A[d.icon] = 'assets/items/' + d.icon + '.png?v=' + GWX_PIC_V;
  A[d.feather] = 'assets/items/' + d.feather + '.png?v=' + GWX_PIC_V;
  const w = {
    id,
    name: d.name,
    slot: 'back',
    rarity: 'Legendary',
    shop: false,
    airJump: true, // one more jump in the air, like the other wings (physics.js)
    iconImg: d.icon,
    // (owner, Dec 29 2026: his new drawing, gold_wing2_cut.py: 70 x 43 px a frame, the wing roots at row 29, 1 px =
    // 4.7 body px so the pair is about as wide as before; the roots at the shoulders)
    // (Dec 29: bigger, 1 px = 6 body px, raised to the shoulders; then the small pair under it: 70 x 58 px a frame,
    // gold_wing2_cut.py prints these numbers)
    strip: { img: d.pic + '3', frames: 1, ms: 1000, x: -151, y: -88, w: 420, h: 258 }, // (small pair: gwxSmall)
    desc: d.desc,
  };
  WEAR.push(w);
  WEAR_BY_ID[id] = w;
  ITEMS[id] = { name: w.name, kind: 'clothing', slot: 'back', desc: w.desc + ' Wear it from your bag.', rarity: 'Legendary' };
}
// a frame's glow picture (made once): the wing's shape in the glow colour, blurred, GWX_GLOW_PAD px of room round it
const GWX_GLOW_PAD = 6;
function gwxGlow(id, img) {
  const key = img + '_glow';
  if (IMG[key]) return key;
  const im = IMG[img],
    P = GWX_GLOW_PAD,
    c = document.createElement('canvas');
  c.width = im.width + P * 2;
  c.height = im.height + P * 2;
  const x = c.getContext('2d'),
    t = document.createElement('canvas');
  t.width = c.width;
  t.height = c.height;
  const tx = t.getContext('2d');
  tx.drawImage(im, P, P);
  tx.globalCompositeOperation = 'source-in';
  tx.fillStyle = GWX_SETS[id].glow;
  tx.fillRect(0, 0, t.width, t.height);
  x.filter = 'blur(2.5px)';
  x.drawImage(t, 0, 0);
  x.drawImage(t, 0, 0); // (twice: stronger)
  x.filter = 'none';
  IMG[key] = c;
  return key;
}
// (owner, Dec 29 2026: "dagdagan mo ng halo sa taas"; the sunray came and went: "alisin mo na yung sunray sa taas")
// while the wings are out: little sparkles drifting down round the character and a halo floating over the head (the
// Fallen Wing's dark violet, tilted). Body px, x 0 = the body's middle (drawWearStrip's frame); they grow in with the
// wing frames.
const GWX_SPARKS = 14,
  GWX_HALO = { y: -20, rx: 40, ry: 10, w: 8 };
function gwxAura(id, top, sc, dy, alpha, frame) {
  const set = GWX_SETS[id],
    k = sc * Z,
    grow = Math.min(1, (frame + 1) / 4),
    [r, gg, b] = set.ray,
    yT = top + (-110 + dy) * k, // (the sparkles: from over the head ...)
    yB = top + (210 + dy) * k, // (... down to the feet)
    wT = 150 * k,
    wB = 210 * k;
  g.save();
  g.globalAlpha *= alpha * grow;
  // (owner, Dec 29 2026: "alisin mo na yung sunray sa taas") no beam any more: only the sparkles round the character
  // and the halo
  // sparkles drifting down round the character, each twinkling (fixed per index, moving with the clock)
  for (let i = 0; i < GWX_SPARKS; i++) {
    const sd = Math.sin(i * 91.7) * 0.5 + 0.5,
      sp = 0.25 + 0.2 * Math.sin(i * 13.1 + 2),
      u = (now / 1000 * sp + sd) % 1, // 0 at the top .. 1 at the bottom
      half = wT + (wB - wT) * u,
      x = (Math.sin(i * 37.3) * 0.8) * half,
      y = yT + (yB - yT) * (0.35 + 0.65 * u),
      tw = 0.5 + 0.5 * Math.sin(now / 140 + i * 2.3),
      sz = (2.5 + 3 * ((i * 7) % 3)) * k * (0.6 + 0.4 * tw);
    g.globalAlpha = alpha * grow * (u < 0.1 ? u / 0.1 : u > 0.9 ? (1 - u) / 0.1 : 1) * (0.4 + 0.6 * tw);
    g.fillStyle = i % 3 ? `rgb(${Math.min(255, r + 40)},${Math.min(255, gg + 40)},${Math.min(255, b + 60)})` : '#fffbe6';
    if (i % 2) {
      // a little 4-pointed star
      g.beginPath();
      g.moveTo(x, y - sz);
      g.lineTo(x + sz * 0.28, y - sz * 0.28);
      g.lineTo(x + sz, y);
      g.lineTo(x + sz * 0.28, y + sz * 0.28);
      g.lineTo(x, y + sz);
      g.lineTo(x - sz * 0.28, y + sz * 0.28);
      g.lineTo(x - sz, y);
      g.lineTo(x - sz * 0.28, y - sz * 0.28);
      g.closePath();
      g.fill();
    } else g.fillRect(x - sz * 0.3, y - sz * 0.3, sz * 0.6, sz * 0.6);
  }
  g.globalAlpha = alpha * grow;
  // (owner, Dec 29 2026: "alisin mo na yung halo") no halo any more
  g.restore();
}
const gwxState = new Map(); // who -> { air, t0, fired, land }
const gwxFeathers = []; // { x, y, dx, dy, w, t, life, r0, spin }
const gwxR = (a, b) => a + Math.random() * (b - a);
const gwxFSmokes = [];
function gwxFeatherSmokeDraw(ox, oy) {
  if (!gwxFSmokes.length) return;
  g.save();
  g.imageSmoothingEnabled = true;
  for (let k = gwxFSmokes.length - 1; k >= 0; k--) {
    const f = gwxFSmokes[k],
      u = (now - f.t) / f.life,
      im = IMG[f.img];
    if (u >= 1) {
      gwxFSmokes.splice(k, 1);
      continue;
    }
    if (!im || !im.width || !GWX_SETS[f.id]) continue;
    const e = 1 - (1 - u) * (1 - u),
      sk = IMG[gwxShade(f.id, f.img)],
      P = GWX_SHADE.pad,
      w = f.w * Z * (1 + 0.6 * e), // (swells as it goes)
      h = (w * im.height) / im.width,
      sw = (w * (im.width + 2 * P)) / im.width,
      sh = (h * (im.height + 2 * P)) / im.height;
    g.globalAlpha = 0.85 * (u < 0.15 ? u / 0.15 : 1 - (u - 0.15) / 0.85);
    g.save();
    g.translate(ox + (f.x + f.dx * e) * Z, oy + (f.y + f.dy * e) * Z);
    g.rotate(f.r0 + (f.spin * (now - f.t)) / 1000);
    g.drawImage(sk, -sw / 2, -sh / 2, sw, sh);
    g.restore();
  }
  g.restore();
}
function gwxBurst(c, sc, img, id) {
  const cx = c.x + c.w / 2,
    ch = c.h || FR.h * sc;
  for (const side of [-1, 1]) {
    const n = Math.floor(gwxR(GWX.n[0], GWX.n[1] + 1));
    for (let k = 0; k < n; k++) {
      const a = gwxR(-0.6, 0.6), // up or down a little from straight out
        d = gwxR(...GWX.dist) * ch;
      gwxFeathers.push({
        x: cx + side * gwxR(70, 165) * sc,
        y: c.y + gwxR(-80, 60) * sc,
        dx: side * Math.cos(a) * d,
        dy: Math.sin(a) * d * 0.7,
        w: gwxR(...GWX.size) * ch,
        img,
        id, // (its glow colour: GWX_SETS)
        t: now,
        life: gwxR(...GWX.life),
        r0: gwxR(0, Math.PI * 2),
        spin: gwxR(-GWX.spin, GWX.spin),
      });
      // (owner, Dec 29 2026: "yung shadow wag mo isama sa feather, ibang position niya") a smoke wisp of its own, from
      // another spot on the wing, going its own way (gwxFeatherSmokeDraw)
      const b = gwxR(-0.9, 0.9),
        e = gwxR(...GWX.dist) * ch * 0.7;
      gwxFSmokes.push({
        x: cx + side * gwxR(40, 150) * sc,
        y: c.y + gwxR(-90, 70) * sc,
        dx: side * Math.cos(b) * e,
        dy: Math.sin(b) * e * 0.6 - gwxR(10, 30),
        w: gwxR(...GWX.size) * ch * gwxR(1.2, 1.8),
        img,
        id,
        t: now,
        life: gwxR(...GWX.life) * 1.2,
        r0: gwxR(0, Math.PI * 2),
        spin: gwxR(-GWX.spin, GWX.spin) * 0.4,
      });
    }
  }
  while (gwxFeathers.length > GWX.max) gwxFeathers.shift();
  while (gwxFSmokes.length > GWX.max) gwxFSmokes.shift();
}
// (owner, Dec 29 2026: "lagay ka pa sa ilalim na maliit na pakpak, naka-bend ng konti left at right"; then "naging
// pixellated ... liitan mo lang yung size, wag sa pixel, gamit code") the small pair: the big wing's own picture drawn
// smaller (GWX_SMALL.s) in code, each wing turned out and down (GWX_SMALL.turn) round its root, GWX_SMALL.drop picture
// px under the big roots. The pictures' wing roots: GWX_ROOT (gold_wing2_cut.py: x = the middle + 1, row 29).
const GWX_SMALL = { s: 0.7, turn: 0.84, drop: 8, in: 1 }, // (owner liked build f's spacing: close under the big pair)
  GWX_ROOT = { row: 29, gap: 1 };
// (owner, Dec 29 2026: "tignan mo sa game pangit") at the game's normal zoom one art pixel is about 2.4 screen px,
// so drawing the pixel art straight with no smoothing doubled some pixels and not others: crunchy, shimmering
// feathers. Now each picture is first blown up GWX_UP times with hard pixels (gwxUp), and that is drawn smoothed:
// the pixels stay sharp-edged but come out even at any zoom.
const GWX_UP = 4;
function gwxUp(img) {
  const key = img + '_up',
    im = IMG[img];
  if (IMG[key]) return key;
  if (!im || !im.width) return img;
  const c = document.createElement('canvas');
  c.width = im.width * GWX_UP;
  c.height = im.height * GWX_UP;
  const x = c.getContext('2d');
  x.imageSmoothingEnabled = false;
  x.drawImage(im, 0, 0, c.width, c.height);
  IMG[key] = c;
  return key;
}
// (owner, Dec 29 2026: "ganun parin yung wing ko ... dapat gaya sa screenshot mo") at the player's zoom one art pixel
// came out ~1.7 screen px, and smoothing or not, the feathers went pale and mushy. The big wing is now drawn with
// whole screen pixels per art pixel (the nearest whole number, at least 1), hard-edged and on the pixel grid, like
// in the close-up screenshots; the wing grows or shrinks a little with the zoom to fit. Drawn in screen space from
// the character transform (keeps the facing flip).
function gwxCrisp(s, img, top, sc, dy) {
  const im = IMG[img];
  if (!im || !im.width) return;
  const k = sc * Z,
    m = g.getTransform(),
    lx = (-FR.w / 2 + s.x + s.w / 2) * k, // the strip's middle in the character transform
    ly = top + (s.y + dy + s.h / 2) * k,
    cx = m.a * lx + m.c * ly + m.e,
    cy = m.b * lx + m.d * ly + m.f,
    per = Math.hypot(m.a, m.b) * (s.w / im.width) * k, // screen px per art px as it would be
    n = Math.max(1, Math.round(per)),
    W = im.width * n,
    H = im.height * n,
    L = Math.round(cx - W / 2),
    T = Math.round(cy - H / 2),
    flip = m.a < 0;
  g.save();
  g.setTransform(flip ? -1 : 1, 0, 0, 1, flip ? L + W : L, T);
  g.imageSmoothingEnabled = false;
  g.drawImage(im, 0, 0, W, H);
  g.restore();
}
function gwxSmall(w, img, top, sc, dy, alpha, isGlow) {
  const im = IMG[img];
  if (!im || !im.width) return;
  const base = IMG[w.strip.img] || im,
    pad = isGlow ? GWX_GLOW_PAD : 0, // (the glow picture has this much room round the frame)
    fw = im.width - pad * 2, // the frame's own width in picture px
    u = (w.strip.w / fw) * sc * Z, // picture px -> screen px
    mid = Math.floor(fw / 2),
    rootX = (-FR.w / 2 + w.strip.x) * sc * Z + (mid + GWX_ROOT.gap) * u,
    rootY = top + (w.strip.y + dy) * sc * Z + (GWX_ROOT.row + GWX_SMALL.drop) * u,
    halfW = (im.width - (mid + pad)) * u, // the right wing's half of the picture (with the glow's room)
    H = im.height * u;
  g.save();
  g.globalAlpha = alpha;
  g.imageSmoothingEnabled = true;
  const src = isGlow ? im : IMG[gwxUp(img)],
    k = src === im ? 1 : GWX_UP;
  for (const side of [1, -1]) {
    g.save();
    g.translate(side * (rootX - GWX_SMALL.in * u), rootY);
    g.scale(side, 1);
    g.rotate(GWX_SMALL.turn);
    g.scale(GWX_SMALL.s, GWX_SMALL.s);
    // the right half of the picture, its root (the middle + gap, row) at 0, 0
    g.drawImage(src, (mid + pad) * k, 0, (im.width - (mid + pad)) * k, im.height * k, -GWX_ROOT.gap * u, -(GWX_ROOT.row + pad) * u, halfW, H);
    g.restore();
  }
  g.restore();
}
// (owner, Dec 29 2026: "lumalabas-labas yung shadow ... yung gold dapat gold din ... parang may lumalabas lang na dark
// na parang aura galing sa wing na parang apoy na nag-swi-swing, naka-animate") instead of the fog: a flame aura
// coming off the wings all the time: GWX_FLAME.n copies of the wing's blurred shape (gwxGlowCol, in the set's flame
// colour: gold for the Radiant Wings, dark for the Fallen ones) rising off them, swaying side to side, stretching and
// fading, one after another
const GWX_FLAME = { n: 7, ms: 1100, rise: 70, sway: 12, stretch: 0.45, alpha: 0.6 };
function gwxGlowCol(img, col, key) {
  if (IMG[key]) return key;
  const im = IMG[img],
    P = GWX_GLOW_PAD,
    c = document.createElement('canvas');
  c.width = im.width + P * 2;
  c.height = im.height + P * 2;
  const x = c.getContext('2d'),
    t = document.createElement('canvas');
  t.width = c.width;
  t.height = c.height;
  const tx = t.getContext('2d');
  tx.drawImage(im, P, P);
  tx.globalCompositeOperation = 'source-in';
  tx.fillStyle = col;
  tx.fillRect(0, 0, t.width, t.height);
  x.filter = 'blur(4px)';
  x.drawImage(t, 0, 0);
  x.filter = 'none';
  IMG[key] = c;
  return key;
}
function gwxFlames(w, img, top, sc, dy, alpha, draw, part) {
  const set = GWX_SETS[w.id],
    fk = gwxGlowCol(img, set.flame, img + '_flame'),
    u = w.strip.w / IMG[img].width,
    pd = GWX_GLOW_PAD * u,
    F = GWX_FLAME;
  g.imageSmoothingEnabled = true;
  for (let i = 0; i < F.n; i++) {
    const t = (now / F.ms + i / F.n) % 1, // 0 = just off the wing .. 1 = gone
      sway = Math.sin(now / 170 + i * 1.9) * F.sway * t,
      st = 1 + F.stretch * t,
      ww = (w.strip.w + 2 * pd) * (1 - 0.18 * t),
      hh = (w.strip.h + 2 * pd) * st;
    g.globalAlpha = alpha * F.alpha * (t < 0.15 ? t / 0.15 : 1 - (t - 0.15) / 0.85);
    draw({ id: w.id, strip: { ...w.strip, img: fk, x: w.strip.x - pd + sway + ((w.strip.w + 2 * pd) - ww) / 2, y: w.strip.y - pd - F.rise * t - (hh - (w.strip.h + 2 * pd)), w: ww, h: hh } }, top, sc, dy, 1, part);
  }
}
// (owner, Dec 29 2026: "yung aura na shadow hindi dapat hugis wing ... parang fog na san-san napupunta", like a
// smoke plume that trails a cursor) the aura: soft smoke puffs let off all the time from round the wings, in world
// space so they trail behind when the player moves; each one rises, wanders on two slow sine waves, swells and fades.
// Gold smoke for the Radiant Wings, dark smoke for the Fallen ones (GWX_SETS[].smoke: 3 colours mixed at random).
// Drawn in front of the character, in the drawSmoke wrapper, under the feathers.
const GWX_SMOKE = { every: 70, max: 90, life: [1100, 1800], r: [10, 17], grow: 2.3, rise: [8, 26], wander: [14, 30], alpha: 0.32 };
const gwxSmokes = [];
const gwxSmokeT = new Map();
function gwxSmokeEmit(c, sc, id) {
  const who = c.id || c.name || 'me',
    last = gwxSmokeT.get(who) || 0;
  if (now - last < GWX_SMOKE.every) return;
  gwxSmokeT.set(who, now);
  if (gwxSmokeT.size > 200) gwxSmokeT.clear();
  const cols = GWX_SETS[id].smoke,
    cx = c.x + c.w / 2;
  for (const side of [-1, 1]) {
    gwxSmokes.push({
      x: cx + side * gwxR(55, 160) * sc,
      y: c.y + gwxR(-50, 70) * sc,
      side,
      col: cols[Math.floor(Math.random() * cols.length)],
      dark: !!GWX_SETS[id].darkSmoke,
      t: now,
      life: gwxR(...GWX_SMOKE.life),
      r: gwxR(...GWX_SMOKE.r),
      rise: gwxR(...GWX_SMOKE.rise),
      wa: gwxR(...GWX_SMOKE.wander),
      ph: gwxR(0, Math.PI * 2),
      sp: gwxR(1.2, 2.4),
    });
  }
  while (gwxSmokes.length > GWX_SMOKE.max) gwxSmokes.shift();
}
function gwxSmokeDraw(ox, oy) {
  if (!gwxSmokes.length) return;
  g.save();
  for (let k = gwxSmokes.length - 1; k >= 0; k--) {
    const f = gwxSmokes[k],
      u = (now - f.t) / f.life;
    if (u >= 1) {
      gwxSmokes.splice(k, 1);
      continue;
    }
    const tt = (now - f.t) / 1000,
      e = 1 - (1 - u) * (1 - u),
      // drifts outward a little, up, and sways on two sines (the wandering "san-san napupunta")
      x = f.x + f.side * f.wa * 0.6 * e + Math.sin(tt * f.sp + f.ph) * f.wa * u + Math.sin(tt * 3.7 + f.ph * 2) * 3,
      y = f.y - f.rise * e + Math.cos(tt * f.sp * 0.8 + f.ph) * 4,
      r = f.r * (1 + (GWX_SMOKE.grow - 1) * e) * Z,
      al = GWX_SMOKE.alpha * (u < 0.2 ? u / 0.2 : 1 - (u - 0.2) / 0.8),
      px = ox + x * Z,
      py = oy + y * Z,
      gr = g.createRadialGradient(px, py, 0, px, py, r);
    gr.addColorStop(0, f.col + al + ')');
    gr.addColorStop(0.5, f.col + al * 0.55 + ')');
    gr.addColorStop(1, f.col + '0)');
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = gr;
    g.fillRect(px - r, py - r, 2 * r, 2 * r);
  }
  g.restore();
}
// (owner, Dec 29 2026, with a smoke shader to take the idea from: "i-shape wing mo na") the aura: wispy, swirling
// smoke in the wing's shape. A tileable noise picture is made once (gwxNoise: warped fractal value noise with ridged
// "wisps", as in the shader); each draw two copies of it, at two sizes, scroll up and sideways at different speeds
// and are multiplied (destination-in), so the wisps keep changing; that is cut to the wing's outline grown and
// blurred (gwxShadeMask) and coloured with the set's 3 smoke colours (GWX_SETS[].shade). Drawn over the big wing.
const GWX_SHADE = { pad: 12, res: 3, alpha: 1, front: 0.5, speed: 14, tile: 96, lag: 40 };
let gwxNoiseC = null,
  gwxShadeTmp = null;
function gwxNoise() {
  if (gwxNoiseC) return gwxNoiseC;
  const N = GWX_SHADE.tile,
    P = 8, // lattice period (tileable)
    rnd = [];
  for (let k = 0; k < P * P * 4; k++) rnd.push(Math.random());
  const lat = (x, y, o) => rnd[(((y % P) + P) % P) * P + (((x % P) + P) % P) + o * P * P],
    sm = (f) => f * f * f * (f * (f * 6 - 15) + 10),
    vn = (x, y, o) => {
      const xi = Math.floor(x),
        yi = Math.floor(y),
        fx = sm(x - xi),
        fy = sm(y - yi),
        a = lat(xi, yi, o) + (lat(xi + 1, yi, o) - lat(xi, yi, o)) * fx,
        b = lat(xi, yi + 1, o) + (lat(xi + 1, yi + 1, o) - lat(xi, yi + 1, o)) * fx;
      return a + (b - a) * fy;
    },
    fbm = (x, y, o, ridge) => {
      let v = 0,
        a = 0.5,
        f = 1;
      for (let i = 0; i < 4; i++) {
        const n = vn(x * f, y * f, o);
        v += a * (ridge ? (1 - Math.abs(n * 2 - 1)) * 0.65 + n * 0.35 : n * 2 - 1);
        f *= 2;
        a *= 0.5;
      }
      return v;
    };
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const x = c.getContext('2d'),
    d = x.createImageData(N, N);
  const vals = new Float32Array(N * N);
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const u = (i / N) * P,
        v = (j / N) * P,
        qx = fbm(u, v, 1, false),
        qy = fbm(u + 5.2, v + 1.3, 2, false);
      vals[j * N + i] = fbm(u + qx * 1.5, v + qy * 1.5, 3, true);
    }
  // spread to 0..1 between two percentiles (so about a third is clear air between the wisps)
  const srt = Float32Array.from(vals).sort(),
    lo = srt[Math.floor(srt.length * 0.3)],
    hi = srt[Math.floor(srt.length * 0.97)];
  for (let k = 0; k < N * N; k++) {
    const a = Math.max(0, Math.min(1, (vals[k] - lo) / (hi - lo)));
    d.data[k * 4] = d.data[k * 4 + 1] = d.data[k * 4 + 2] = 255;
    d.data[k * 4 + 3] = Math.round(Math.sqrt(a) * 255);
  }
  x.putImageData(d, 0, 0);
  return (gwxNoiseC = c);
}
function gwxShadeMask(img) {
  const key = img + '_shmask';
  if (IMG[key]) return IMG[key];
  const im = IMG[img],
    R = GWX_SHADE.res,
    P = GWX_SHADE.pad,
    c = document.createElement('canvas');
  c.width = (im.width + P * 2) * R;
  c.height = (im.height + P * 2) * R;
  const x = c.getContext('2d');
  x.imageSmoothingEnabled = true;
  x.filter = 'blur(' + 4 * R + 'px)';
  // grown: the outline drawn a few times round, then blurred
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    x.drawImage(im, (P + Math.cos(a) * 5) * R, (P + Math.sin(a) * 5) * R, im.width * R, im.height * R);
  }
  x.filter = 'none';
  return (IMG[key] = c);
}
// (cols: other colours, for the Mist Auras, smokeaura.js; then the picture is kept per id. big: bigger wisps)
function gwxShade(id, img, cols, big = 1) {
  const key = img + '_shade' + (cols ? '_' + id : ''),
    mask = gwxShadeMask(img);
  let c = IMG[key];
  if (!c) {
    c = document.createElement('canvas');
    c.width = mask.width;
    c.height = mask.height;
    IMG[key] = c;
  }
  if (c._t === now) return key;
  c._t = now;
  const x = c.getContext('2d'),
    nz = gwxNoise(),
    N = nz.width,
    t = now / 1000,
    sp = GWX_SHADE.speed * GWX_SHADE.res,
    W = c.width,
    H = c.height,
    layer = (cx, s, ox, oy) => {
      const S = N * s,
        sx = ((ox % S) + S) % S,
        sy = ((oy % S) + S) % S;
      for (let yy = -sy; yy < H; yy += S) for (let xx = -sx; xx < W; xx += S) cx.drawImage(nz, xx, yy, S, S);
    };
  // (the second layer on its own canvas first: drawn tile by tile straight in with destination-in, each tile would
  // wipe out everything outside it)
  if (!gwxShadeTmp) gwxShadeTmp = document.createElement('canvas');
  const tc = gwxShadeTmp;
  if (tc.width !== W || tc.height !== H) Object.assign(tc, { width: W, height: H });
  const tx = tc.getContext('2d');
  tx.clearRect(0, 0, W, H);
  tx.imageSmoothingEnabled = true;
  layer(tx, 1.4 * big, -t * sp * 0.6, t * sp * 1.6 + 37); // faster, drifting the other way: the two keep re-forming the wisps
  x.globalCompositeOperation = 'source-over';
  x.clearRect(0, 0, W, H);
  x.imageSmoothingEnabled = true;
  layer(x, 2.2 * big, Math.sin(t * 0.7) * 20, t * sp); // rising
  x.globalCompositeOperation = 'destination-in';
  x.drawImage(tc, 0, 0);
  x.drawImage(mask, 0, 0); // the wing's shape
  x.globalCompositeOperation = 'source-in';
  cols = cols || GWX_SETS[id].shade;
  const gr = x.createLinearGradient(0, 0, W * 0.3, H);
  gr.addColorStop(0, cols[2]);
  gr.addColorStop(0.45 + 0.15 * Math.sin(t * 1.3), cols[0]);
  gr.addColorStop(1, cols[1]);
  x.fillStyle = gr;
  x.fillRect(0, 0, W, H);
  x.globalCompositeOperation = 'source-over';
  return key;
}
// (owner, Dec 29 2026: "mas ok ba na sumusunod or naka-connect pa rin") both: the smoke stays on the wings but drags a
// little behind when the player moves (it eases after the player, like the cursor smoke; GWX_SHADE.lag body px at
// most), so it looks blown back instead of glued on
const gwxLag = new Map();
function gwxShadeDraw(w, img, top, sc, dy, alpha, draw, part) {
  const sk = gwxShade(w.id, img),
    u = w.strip.w / IMG[img].width,
    pd = GWX_SHADE.pad * u,
    c = gwxChar;
  let lx = 0,
    ly = 0;
  if (c && typeof c.x === 'number') {
    const who = c.id || c.name || 'me';
    let L = gwxLag.get(who);
    if (!L || now - L.t > 500) gwxLag.set(who, (L = { x: c.x, y: c.y, t: now }));
    if (L.t !== now) {
      const f = 1 - Math.exp(-(now - L.t) / 160); // (eases after the player: about 0.16 s behind)
      L.x += (c.x - L.x) * f;
      L.y += (c.y - L.y) * f;
      L.t = now;
    }
    if (gwxLag.size > 200) gwxLag.clear();
    const M = GWX_SHADE.lag,
      flip = g.getTransform().a < 0 ? -1 : 1;
    lx = Math.max(-M, Math.min(M, (L.x - c.x) / sc)) * flip; // world px -> body px, and the facing flip
    ly = Math.max(-M, Math.min(M, (L.y - c.y) / sc));
  }
  g.globalAlpha = alpha;
  g.imageSmoothingEnabled = true;
  draw({ id: w.id, strip: { ...w.strip, img: sk, x: w.strip.x - pd + lx, y: w.strip.y - pd + ly, w: w.strip.w + 2 * pd, h: w.strip.h + 2 * pd } }, top, sc, dy, 1, part);
}
let gwxChar = null; // the character drawBehind is drawing now
drawBehind = ((prev) =>
  function (c, ...a) {
    const keep = gwxChar;
    gwxChar = c;
    try {
      return prev(c, ...a);
    } finally {
      gwxChar = keep;
    }
  })(drawBehind);
drawWearStrip = ((prev) =>
  function (w, top, sc, dy, sx, part) {
    if (!w || !GWX_SETS[w.id]) return prev(w, top, sc, dy, sx, part);
    const c = gwxChar;
    let frame = 3,
      alpha = 1,
      glow = false;
    if (c && typeof c.ground === 'boolean') {
      const who = c.id || c.name || 'me';
      let st = gwxState.get(who);
      if (!st) gwxState.set(who, (st = { air: false, t0: 0, fired: false, land: 0 }));
      // (a fresh push up in the air = the air jump: the speed up / down from the position between two draws, as cwfeathers.js)
      const dt = st.ty ? (now - st.ty) / 1000 : 0,
        vy = dt > 0 && dt < 0.5 ? (c.y - st.y) / dt : 0,
        airJump = st.air && c.ground === false && vy < -150 && st.vy > vy + 220 && now - st.t0 > 250;
      if (dt > 0 || !st.ty) Object.assign(st, { y: c.y, ty: now, vy: dt > 0 ? vy : st.vy || 0 });
      if (airJump) Object.assign(st, { t0: now, fired: false }); // the wing opens again and throws more feathers
      if (c.ground === false && !st.air) Object.assign(st, { air: true, t0: now, fired: false, land: 0 });
      else if (c.ground !== false && st.air) Object.assign(st, { air: false, land: now });
      glow = true;
      // (owner, Dec 29 2026: "i-idle mo na lang na kita yung wing") on the ground the wings are out too (spread, the
      // last frame); a jump plays the opening again and throws the feathers
      if (st.air) {
        frame = Math.min(5, Math.floor((now - st.t0) / GWX.ms));
        if (frame >= GWX.fireFrame && !st.fired) {
          st.fired = true;
          gwxBurst(c, sc, GWX_SETS[w.id].feather, w.id);
        }
      } else frame = 5;
      if (gwxState.size > 200) gwxState.clear();
    }
    const img = GWX_SETS[w.id].pic + frame;
    if (!IMG[img] || !IMG[img].width) return;
    const keepA = g.globalAlpha,
      keepS = g.imageSmoothingEnabled;
    g.globalAlpha = keepA * alpha;
    g.imageSmoothingEnabled = false; // (owner: "naging blurry": pixel art, so no smoothing when it is scaled up)
    try {
      if (glow && part !== 'front') {
        gwxAura(w.id, top, sc, dy, alpha, frame);
      }
      // the smoke, mostly behind the wings (a thin layer of it goes over them too, below), so the feathers stay clean
      if (glow && part !== 'front') {
        gwxShadeDraw(w, img, top, sc, dy, keepA * alpha * GWX_SHADE.alpha, prev, part);
        g.globalAlpha = keepA * alpha;
        g.imageSmoothingEnabled = false;
      }
      // (owner, Dec 29 2026: "nawala yung nasa baba na wing") the small pair back, behind the big one
      if (part !== 'front') {
        if (glow) gwxSmall(w, gwxGlow(w.id, img), top, sc, dy, keepA * alpha * (0.4 + 0.15 * Math.sin(now / 120)), true);
        gwxSmall(w, img, top, sc, dy, keepA * alpha, false);
        g.globalAlpha = keepA * alpha;
        g.imageSmoothingEnabled = false;
      }
      // the glow: a blurred coloured copy of the frame (gwxGlow, GWX_GLOW_PAD px bigger all round) under it, pulsing
      if (glow) {
        const gk = gwxGlow(w.id, img),
          u = w.strip.w / IMG[img].width,
          pd = GWX_GLOW_PAD * u;
        g.globalAlpha = keepA * alpha * (0.4 + 0.15 * Math.sin(now / 120));
        g.imageSmoothingEnabled = true;
        prev({ id: w.id, strip: { ...w.strip, img: gk, x: w.strip.x - pd, y: w.strip.y - pd, w: w.strip.w + 2 * pd, h: w.strip.h + 2 * pd } }, top, sc, dy, 1, part);
        g.globalAlpha = keepA * alpha;
        g.imageSmoothingEnabled = false;
      }
      // (owner, Dec 29 2026: "kapag nag-zoom in lumiliit yung wing, dapat stay lang yung size") gwxCrisp rounded the
      // wing to whole screen px per art px, so its size jumped with the zoom; back to the exact size, from the
      // blown-up picture (gwxUp) drawn smoothed. (The "pangit" look that gwxCrisp was for came from old pictures.)
      g.imageSmoothingEnabled = true;
      const r = prev({ id: w.id, strip: { ...w.strip, img: gwxUp(img) } }, top, sc, dy, 1, part);
      // (owner, Dec 29 2026: "alisin mo na yung nasa ilalim na additional wing ... yung aura i-front mo") the small pair
      // went (then came back: "nawala yung nasa baba na wing"); the aura is gwxShade, wispy smoke in the wing's shape
      // drawn over the big wing (gwxSmokeEmit / gwxFlames are no longer called)
      if (glow && part !== 'front' && GWX_SHADE.front) gwxShadeDraw(w, img, top, sc, dy, keepA * alpha * GWX_SHADE.front, prev, part);
      return r;
    } finally {
      g.globalAlpha = keepA;
      g.imageSmoothingEnabled = keepS;
    }
  })(drawWearStrip);
drawSmoke = ((prev) =>
  function (ox, oy) {
    prev(ox, oy);
    gwxSmokeDraw(ox, oy);
    gwxFeatherSmokeDraw(ox, oy);
    if (!gwxFeathers.length) return;
    g.save();
    g.imageSmoothingEnabled = false;
    for (let k = gwxFeathers.length - 1; k >= 0; k--) {
      const f = gwxFeathers[k],
        u = (now - f.t) / f.life,
        im = IMG[f.img];
      if (u >= 1) {
        gwxFeathers.splice(k, 1);
        continue;
      }
      if (!im || !im.width) continue;
      const e = 1 - (1 - u) * (1 - u), // out fast, then slow
        w = f.w * Z,
        h = (w * im.height) / im.width;
      g.globalAlpha = u < 0.55 ? 1 : 1 - (u - 0.55) / 0.45;
      g.save();
      g.translate(ox + (f.x + f.dx * e) * Z, oy + (f.y + f.dy * e) * Z);
      g.rotate(f.r0 + (f.spin * (now - f.t)) / 1000);
      // (owner, Dec 29 2026: "yung feather plain lang") the feather alone, no glow, no smoke on it
      g.imageSmoothingEnabled = true;
      g.drawImage(IMG[gwxUp(f.img)] || im, -w / 2, -h / 2, w, h);
      g.restore();
    }
    g.restore();
  })(drawSmoke);

