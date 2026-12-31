// Fireworks (owner, Dec 29 2026: his fireworks.png, "add mo sa game, iba-iba kulay, may red, green at blue,
// clickable: kapag click mag-fireworks pataas sabay sabog pa-pixel"; then "dapat kapag naka-hand yung fireworks,
// pag-click sa tile lilipad na yung fireworks", with a firework simulator to take the look from).
// Red, Green and Blue Firework: items you HOLD (not placed). With one in your hand, a click on a tile launches it
// from that tile (one used up). The rocket climbs with a glittering trail, slowing, then bursts into one of several
// (Dec 30: the look below is now the owner's simulator's: see "the show")
// shells (picked at random each time, like a real show): Chrysanthemum (a full ball of stars with glitter trails),
// Ring (a flat ring), Palm (a few thick comets that droop), Willow (long gold trails that hang and fall), Crackle
// (a ball whose stars pop into white crackles) and Strobe (twinkling stars). Stars are square pixels ("pa-pixel")
// with fading pixel trails, drawn glowing (additive), and the burst lights the sky for a moment.
// Everybody in the world sees it: a `mev` message { fw: colour, x, y, s: shell, r: seed } (net.js; the Moon event's
// netMev passes anything with `fw` to fwIn first), so all screens play the same shell.
// Blocks 577-579 (permanent; NEXT FREE BLOCK: 580) stay so that a rocket already placed by build 2026-12-30 e still
// shows and still launches when punched. Sold in the Shop's WORLD tab (FW_GOLD each).
// Art: art-source/blocks/fireworks_cut.py -> www/assets/items/firework_<colour>.png (one upright rocket, 20 x 64).
// Loaded after events/santaevent.js and events/moonevent.js.
const FW_GOLD = 250;
const FW_KINDS = [
  // [id, name, block, colour, its sparks: main, light, white-ish]
  ['firework_red', 'Red Firework', 577, 'red', ['#ff3030', '#ff9a8a', '#fff2e8']],
  ['firework_green', 'Green Firework', 578, 'green', ['#3cff4a', '#a8ffb0', '#f0fff0']],
  ['firework_blue', 'Blue Firework', 579, 'blue', ['#3a8cff', '#9ccaff', '#eef6ff']],
];
const FW_PIC = {};
const FW_BY_T = new Map(),
  FW_BY_ID = new Map(),
  FW_BY_COL = new Map();
for (const k of FW_KINDS) {
  const [id, name, t, col, fx] = k;
  if (BLOCK[t]) console.error('fireworks.js: block number used twice: ' + t);
  BLOCK[t] = { id, name, hits: 1, art: 'deco', solid: false, fx };
  ITEMS[id] = { name, kind: 'consumable', rarity: 'Common', desc: 'A firework rocket. Hold it and click a tile: it shoots up from there and bursts into ' + col + ' stars (a different shell each time). One is used up per launch.' };
  const im = new Image();
  im.src = 'assets/items/' + id + '.png';
  FW_PIC[id] = im;
  FW_BY_T.set(t, k);
  FW_BY_ID.set(id, k);
  FW_BY_COL.set(col, k);
  SHOP_ICON[id] = fwIcon(im);
}
// (owner, Jan 1 2027: "imbis na tatlo, gawin mong isa na lang, tapos kada pindot sa tile random na lalabas yung green,
// blue at red") ONE Firework item, the one sold and given; each launch picks red, green or blue at random. The three
// coloured ones above are no longer sold or given, but the ones players already have still work (their own colour).
// Art: art-source/blocks/firework_mix.py -> www/assets/items/firework.png (red nose, green middle, blue bottom).
const FW_ONE = 'firework';
{
  const im = new Image();
  im.src = 'assets/items/' + FW_ONE + '.png';
  FW_PIC[FW_ONE] = im;
  ITEMS[FW_ONE] = { name: 'Firework', kind: 'consumable', rarity: 'Common', desc: 'A firework rocket. Hold it and click a tile: it shoots up from there and bursts into red, green or blue stars (a surprise each time, and a different shell too). One is used up per launch.' };
  SHOP.push({ id: FW_ONE, gold: FW_GOLD, cat: 'world' });
  SHOP_ICON[FW_ONE] = fwIcon(im);
}
function fwIcon(im) {
  let icon = null;
  return () => {
    if (icon) return icon;
    const c = document.createElement('canvas');
    c.width = c.height = 32;
    if (im.complete && im.naturalWidth) {
      const x = c.getContext('2d'),
        h = 30,
        w = (im.naturalWidth * h) / im.naturalHeight;
      x.imageSmoothingEnabled = true;
      x.drawImage(im, 16 - w / 2, 1, w, h);
      icon = c; // (kept once the picture has loaded)
    }
    return c;
  };
}
// a placed rocket: standing on its tile's floor
drawNewBlock = ((prev) =>
  function (b, x, y, px, py, T) {
    const k = b && FW_BY_ID.get(b.id);
    if (!k) return prev(b, x, y, px, py, T);
    const im = FW_PIC[k[0]];
    if (!im.complete || !im.naturalWidth) return;
    const h = T * 0.96,
      w = (im.naturalWidth * h) / im.naturalHeight,
      sm = g.imageSmoothingEnabled;
    g.imageSmoothingEnabled = true;
    g.drawImage(im, px + (T - w) / 2, py + T - h, w, h);
    g.imageSmoothingEnabled = sm;
  })(drawNewBlock);

// ---------- the show ----------
// (owner, Dec 30 2026, with a firework simulator's code: "gawin mo na lang ganto yung itsura, pati dapat may parang
// nag-light sa paligid kapag pumuputok") the look of that simulator: round glowing stars (not squares), each with a
// short fading streak behind it (the simulator's fading canvas, done here with each star's last positions so the
// camera can move), its five shells (Peony, Chrysanthemum, Willow, Ring, Crackle) with its numbers turned into world
// px per second (its px per frame at 60 fps, on a screen about twice the world), a fifth of the stars twinkling, and
// the sky lit in the shell's colour at the burst. At night the burst also LIGHTS the world round it (FX_LIGHTS: a big
// soft light fading out, which daynight.js cuts out of the darkness), so blocks and players near it light up.
const FW = {
  rise: [5.5 * 32, 7 * 32], // world px it climbs
  flight: 1000, // ms up
  count: 65, // stars in a shell (the simulator's "Normal" quality)
  speed: [45, 150], // world px / s (its 1.5-5 px a frame)
  gravity: 99, // world px / s² (its 0.055 a frame²; Willow 0.035)
  friction: 0.975, // speed kept per 1/60 s (Willow 0.985)
  decay: [0.008, 0.018], // alpha lost per 1/60 s
  size: [1, 2.5], // star radius, world px
  streak: 6, // positions kept for the streak
  sky: 0.2, // the sky's light at the burst (its "Normal")
  skyMs: 380,
  light: 7, // tiles: the light round the burst at night
  lightMs: 900,
};
const FW_SHELLS = ['peony', 'chrysanthemum', 'willow', 'ring', 'crackle'];
const FW_GOLD_COLS = ['#ffd040', '#ffe890', '#ffb030'];
const fwRockets = []; // { k, x, y0, rise, t0, shell, seed }
const fwStars = []; // { x, y, vx, vy, col, type, a, decay, size, tw, hist }
const fwSparks = []; // the rockets' glittering trails
const fwFlashes = []; // { x, y, col, t0 }
const FX_LIGHTS = []; // [screen x, screen y, radius px, strength, time] (daynight.js adds these to the night's lights)
// a small seeded random, so every screen draws the same shell
function fwRand(seed) {
  let x = seed >>> 0 || 1;
  return () => ((x = (x * 16807) % 2147483647) / 2147483647);
}
function fwStart(k, tx, ty, shell, seed) {
  shell = FW_SHELLS.includes(shell) ? shell : FW_SHELLS[Math.floor(Math.random() * FW_SHELLS.length)];
  seed = seed || 1 + Math.floor(Math.random() * 2e9);
  const R = fwRand(seed);
  fwRockets.push({ k, x: tx * TS + TS / 2, y0: ty * TS + TS, rise: FW.rise[0] + R() * (FW.rise[1] - FW.rise[0]), t0: now, shell, seed });
  if (fwRockets.length > 30) fwRockets.shift();
  Sfx.play('gift_throw');
  return { shell, seed };
}
function fwStar(x, y, vx, vy, col, type, R) {
  fwStars.push({ x, y, vx, vy, col, type, a: 1, decay: FW.decay[0] + R() * (FW.decay[1] - FW.decay[0]), size: FW.size[0] + R() * (FW.size[1] - FW.size[0]), tw: R() > 0.8, hist: [] });
}
function fwBurst(r) {
  const k = r.k,
    col = k[4][0],
    R = fwRand(r.seed * 7 + 3),
    x = r.x,
    y = r.y0 - r.rise,
    type = r.shell,
    total = Math.floor(type === 'ring' ? FW.count * 0.8 : FW.count);
  for (let i = 0; i < total; i++) {
    let ang = R() * Math.PI * 2,
      sp = FW.speed[0] + R() * (FW.speed[1] - FW.speed[0]);
    if (type === 'ring') {
      ang = (i / total) * Math.PI * 2;
      sp = 120;
    }
    if (type === 'chrysanthemum') sp *= 0.7 + R() * 0.7;
    if (type === 'willow') sp *= 0.8;
    const c = type === 'crackle' && R() > 0.5 ? '#ffffff' : type === 'willow' && R() > 0.6 ? FW_GOLD_COLS[i % 3] : col;
    fwStar(x, y, Math.cos(ang) * sp, Math.sin(ang) * sp, c, type, R);
  }
  fwFlashes.push({ x, y, col, t0: now });
  while (fwStars.length > 900) fwStars.shift();
  Sfx.play('gift_pop');
  shake = Math.max(shake, 1.5);
}
const fwSpark = (o) => fwSparks.length < 1200 && fwSparks.push({ t0: now, ...o });
let fwT = 0;
function fwTick() {
  const dt = Math.min(0.05, Math.max(0, (now - fwT) / 1000)),
    f60 = dt * 60;
  fwT = now;
  for (let n = fwRockets.length - 1; n >= 0; n--) {
    const r = fwRockets[n],
      u = (now - r.t0) / FW.flight;
    if (u >= 1) {
      fwRockets.splice(n, 1);
      fwBurst(r);
      continue;
    }
    // its trail: glittering sparks falling away behind it
    const e = 1 - (1 - u) * (1 - u),
      y = r.y0 - e * r.rise;
    for (let m = 0; m < 3; m++)
      fwSpark({ x: r.x + (Math.random() - 0.5) * 3, y: y + 3, vx: (Math.random() - 0.5) * 24, vy: 15 + Math.random() * 35, col: FW_GOLD_COLS[m], s: 1 + Math.random() * 0.6, life: 260 + Math.random() * 260 });
  }
  for (let n = fwStars.length - 1; n >= 0; n--) {
    const p = fwStars[n];
    p.hist.push(p.x, p.y);
    if (p.hist.length > FW.streak * 2) p.hist.splice(0, 2);
    const willow = p.type === 'willow',
      fr = Math.pow(willow ? 0.985 : FW.friction, f60);
    p.vx *= fr;
    p.vy = p.vy * fr + FW.gravity * (willow ? 0.035 / 0.055 : 1) * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.a -= p.decay * f60;
    // a Crackle star throws little white crackles as it goes (its 3% a frame)
    if (p.type === 'crackle' && Math.random() < 1 - Math.pow(0.97, f60))
      fwStars.push({ x: p.x, y: p.y, vx: (Math.random() * 4 - 2) * 30, vy: (Math.random() * 4 - 2) * 30, col: '#ffffff', type: 'peony', a: 1, decay: 0.03, size: 0.8, tw: false, hist: [] });
    if (p.a <= 0) fwStars.splice(n, 1);
  }
  for (let n = fwSparks.length - 1; n >= 0; n--) {
    const p = fwSparks[n];
    if (now - p.t0 >= p.life) {
      fwSparks.splice(n, 1);
      continue;
    }
    p.vx *= 1 - 2 * dt;
    p.vy = p.vy * (1 - 2 * dt) + 40 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
}
const fwDot = (x, y, r) => {
  g.beginPath();
  g.arc(x, y, Math.max(0.6, r), 0, Math.PI * 2);
  g.fill();
};
function fwDraw(ox, oy) {
  if (!fwRockets.length && !fwStars.length && !fwSparks.length && !fwFlashes.length) return;
  fwTick();
  g.save();
  // the sky lit in the shell's colour at the burst, and (for daynight.js) the light round it
  g.globalCompositeOperation = 'lighter';
  for (let n = fwFlashes.length - 1; n >= 0; n--) {
    const f = fwFlashes[n],
      age = now - f.t0;
    if (age > Math.max(FW.skyMs, FW.lightMs)) {
      fwFlashes.splice(n, 1);
      continue;
    }
    const sx = ox + f.x * Z,
      sy = oy + f.y * Z;
    if (age < FW.skyMs) {
      g.globalAlpha = FW.sky * (1 - age / FW.skyMs);
      g.fillStyle = f.col;
      g.fillRect(0, 0, g.canvas.width, g.canvas.height);
    }
    const lu = age / FW.lightMs;
    if (lu < 1) FX_LIGHTS.push([sx, sy, FW.light * TS * Z * (0.8 + 0.2 * lu), 1 - lu, now]);
  }
  while (FX_LIGHTS.length > 40) FX_LIGHTS.shift();
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = 1;
  for (const r of fwRockets) {
    const im = FW_PIC[r.k[0]];
    if (!im.complete || !im.naturalWidth) continue;
    const u = (now - r.t0) / FW.flight,
      e = 1 - (1 - u) * (1 - u),
      y = r.y0 - e * r.rise,
      h = TS * 0.96 * Z,
      w = (im.naturalWidth * h) / im.naturalHeight;
    g.save();
    g.translate(ox + r.x * Z, oy + y * Z);
    g.rotate(Math.sin(now / 60 + r.t0) * 0.05); // (a little wobble on the way up)
    g.imageSmoothingEnabled = true;
    g.drawImage(im, -w / 2, -h, w, h);
    g.restore();
  }
  g.globalCompositeOperation = 'lighter'; // (glowing: overlapping stars add up, like light)
  for (const p of fwSparks) {
    g.globalAlpha = Math.max(0, 1 - (now - p.t0) / p.life) * 0.85;
    g.fillStyle = p.col;
    fwDot(ox + p.x * Z, oy + p.y * Z, p.s * Z * 0.8);
  }
  for (const p of fwStars) {
    const a = Math.max(0, Math.min(1, p.a)),
      r = (p.tw && Math.random() > 0.5 ? p.size * 0.4 : p.size) * Z * 0.8;
    g.fillStyle = p.col;
    // the streak: its last places, fainter and thinner the older
    const hn = p.hist.length / 2;
    for (let m = 0; m < hn; m++) {
      const f = (m + 1) / (hn + 1);
      g.globalAlpha = a * f * f * 0.6;
      fwDot(ox + p.hist[m * 2] * Z, oy + p.hist[m * 2 + 1] * Z, r * (0.5 + 0.5 * f));
    }
    g.globalAlpha = a;
    fwDot(ox + p.x * Z, oy + p.y * Z, r);
  }
  g.restore();
}
drawSmoke = ((prev) =>
  function (ox, oy) {
    prev(ox, oy);
    fwDraw(ox, oy);
  })(drawSmoke);

// ---------- launching ----------
function fwSend(k, x, y, st) {
  if (typeof Net !== 'undefined' && Net.sendMev) Net.sendMev({ fw: k[3], x, y, s: st.shell, r: st.seed });
}
// (owner: "kapag naka-hand yung fireworks, pag-click sa tile lilipad na") a firework in your hand + a click on a tile:
// it goes up from that tile; one used up
let fwLastT = 0;
act = ((prev) =>
  function () {
    let k = FW_BY_ID.get(hand);
    if (hand === FW_ONE) k = FW_KINDS[Math.floor(Math.random() * FW_KINDS.length)]; // (a surprise colour each launch)
    if (!k || P.dead) return prev();
    const t = tileUnder();
    if (!inW(t.x, t.y)) return;
    if (now - fwLastT < 350) return; // (one click, not a held-down stream)
    fwLastT = now;
    if (!takeItem(hand)) return;
    const st = fwStart(k, t.x, t.y);
    fwSend(k, t.x, t.y, st);
    renderBars();
    savePlayer();
    Native.haptic('light');
  })(act);
// a rocket placed in an older build: punched by a builder it still launches (the tile empties)
hitBlockAt = ((prev) =>
  function (x, y, i) {
    const k = FW_BY_T.get(fg[i]);
    if (!k) return prev(x, y, i);
    fg[i] = 0;
    dmg[i] = 0;
    fwSend(k, x, y, fwStart(k, x, y));
    saveWorld();
  })(hitBlockAt);
// another player's launch
function fwIn(p) {
  const k = FW_BY_COL.get(p.fw);
  if (!k || !Number.isInteger(p.x) || !Number.isInteger(p.y) || !inW(p.x, p.y)) return;
  fwStart(k, p.x, p.y, p.s, Number.isInteger(p.r) ? p.r : 0);
}
netMev = ((prev) =>
  function (p) {
    if (p && p.fw) return fwIn(p);
    return prev(p);
  })(netMev);
