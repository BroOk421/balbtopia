// The rings of Dec 8 2026 (Tiny / Water / Coin / Twin Ring) and their effects: see morerings.js for what each does.
// Loaded after skinwait.js, before main.js (wristIcon is in wrist.js).
// ===== ringfx =====
// a dark green paper bill, tilted (the owner's picture, darker green), 32 x 32 pixel art: dark outline, light rim,
// darker body, a lighter oval in the middle with a dark mark
// (owner: "dapat nag aanimate din, nag straight din yung curve ng pera") CASH_FRAMES pictures: the paper's wave goes
// from curved one way, through straight, to curved the other way and back (flapping), CASH_MS each
const CASH_FRAMES = 8,
  CASH_MS = 90,
  CASH_PIC = [];
function cashPic(f = 0) {
  f = ((f % CASH_FRAMES) + CASH_FRAMES) % CASH_FRAMES;
  if (CASH_PIC[f]) return CASH_PIC[f];
  const amp = 1.1 * Math.cos((f / CASH_FRAMES) * Math.PI * 2); // 1.1 = curved, 0 = straight, -1.1 = the other way
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const x = c.getContext('2d'),
    img = x.createImageData(32, 32),
    px = img.data,
    a = -0.62, // tilt (rad): bottom left to top right
    co = Math.cos(a),
    si = Math.sin(a),
    hw = 12.5, // half length / half width of the bill
    hh = 7,
    col = { o: [10, 30, 8], rim: [74, 143, 44], body: [47, 107, 31], dark: [31, 74, 20], oval: [74, 143, 44], mark: [31, 74, 20] },
    inside = (u, v) => Math.abs(u) <= hw && Math.abs(v) <= hh - Math.max(0, Math.abs(u) - (hw - 2)) * 0.6; // ends a bit cut
  for (let j = 0; j < 32; j++)
    for (let i = 0; i < 32; i++) {
      const dx = i + 0.5 - 16,
        dy = j + 0.5 - 16,
        u = dx * co + dy * si,
        v = -dx * si + dy * co + Math.sin(u * 0.35) * amp; // the paper's wave (flapping)
      let k = null;
      if (inside(u, v)) {
        const e = Math.min(hw - Math.abs(u), hh - Math.abs(v));
        if (e < 1.7) k = 'rim';
        else if ((u * u) / 26 + (v * v) / 11 < 1) k = (u * u) / 6 + (v * v) / 3 < 1 ? 'mark' : 'oval';
        else k = v > 2.5 ? 'dark' : 'body';
      } else if (inside(u * 0.9, v * 0.86)) k = 'o';
      if (!k) {
        // the outline: any pixel touching the bill
        for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const ddx = dx + ox,
            ddy = dy + oy;
          if (inside(ddx * co + ddy * si, -ddx * si + ddy * co + Math.sin((ddx * co + ddy * si) * 0.35) * amp)) k = 'o';
        }
      }
      if (!k) continue;
      const q = (j * 32 + i) * 4,
        [r, g2, b] = col[k];
      px[q] = r;
      px[q + 1] = g2;
      px[q + 2] = b;
      px[q + 3] = 255;
    }
  x.putImageData(img, 0, 0);
  return (CASH_PIC[f] = c);
}
const MORE_RINGS = [
  { id: 'tiny_ring', name: 'Tiny Ring', gold: 75000, rarity: 'Epic', metal: ['#fff0f8', '#f0a8d0', '#a0507a'], gem: ['#ffffff', '#ffd0ec', '#d070a8'], desc: 'A very small pink ring. Wear it and you shrink to half a block tall.' },
  { id: 'water_ring', name: 'Water Ring', gold: 100000, rarity: 'Legendary', ride: 'ride_water_orb', metal: ['#e0f6ff', '#7ac8ff', '#2a6ad8'], gem: ['#ffffff', '#a8e0ff', '#2a82dc'], desc: 'A ring with a drop of water in it. Wear it and you float inside a ball of water: faster, and one more jump in the air.' },
  { id: 'coin_ring', name: 'Coin Ring', gold: 90000, rarity: 'Legendary', metal: ['#fff0a0', '#f0c030', '#b07818'], gem: ['#fff8d0', '#ffd23f', '#c08a10'], desc: 'A gold ring with a coin for a stone. Wear it and gold coins fly round you every way, fading in and out.' },
  // (owner, Dec 8 2026: "gawa ka balb coin na effect same sa coin na umiikot sa character", then "wag mo na gawing ring,
  // imbis na balb coin kulay green na paper money na lang ... gawin mo na icon yung paper ganyan itsura pero i dark mo
  // pa yung green") Green Cash: worn in the Ring slot, but its icon is the dark green bill (not a ring); the Coin
  // Ring's 8 flying things are bills (`cashPic`) instead. Sold for Balb Coins.
  { id: 'green_cash', name: 'Green Cash', bc: 150, rarity: 'Legendary', cash: true, metal: ['#e9fff4', '#4a8f2c', '#1f4a14'], gem: ['#ffffff', '#4a8f2c', '#1f4a14'], desc: 'A wad of dark green paper money. Wear it (Aura slot) and bills fly round you every way, fading in and out.' },
  { id: 'twin_ring', name: 'Twin Ring', gold: 120000, rarity: 'Legendary', metal: ['#ffffff', '#c8ccd8', '#5a6070'], gem: ['#e0fff4', '#60e0b0', '#1a8a60'], desc: 'A silver ring with a green stone. Wear it and your twin follows you around like a pet, looking like you and doing everything you do.' },
];
for (const w of MORE_RINGS) {
  Object.assign(w, { slot: 'ring', shop: true, iconImg: 'icon_' + w.id });
  WEAR.push(w);
  WEAR_BY_ID[w.id] = w;
  ITEMS[w.id] = { name: w.name, kind: 'clothing', slot: 'ring', desc: w.desc + ' Wear it from your bag.', rarity: w.rarity };
  SHOP.push(w.bc ? { id: w.id, bc: w.bc, cat: 'wear' } : { id: w.id, gold: w.gold, cat: 'wear' });
  IMG['icon_' + w.id] = w.cash ? cashPic() : wristIcon(w);
}
const rfxRing = (c) => (c && c.equipped && c.equipped.ring) || null;
// (owner, Dec 10 2026: "yung sa green cash gawin mo ngang sa aura siya pabilang") Green Cash is worn in the AURA slot
// now (still with its bill icon); its bills are drawn by the wrapper after the ring one (below). A save that still has
// it in the Ring slot: moved to the Aura slot (if that is free; else just taken off, it stays in the bag)
{
  const gc = WEAR_BY_ID.green_cash;
  gc.slot = 'aura';
  ITEMS.green_cash.slot = 'aura';
  ITEMS.green_cash.desc = gc.desc + ' Wear it from your bag.';
  setInterval(() => {
    if (typeof equipped === 'undefined' || !equipped || equipped.ring !== 'green_cash') return;
    equipped.ring = null;
    if (!equipped.aura) equipped.aura = 'green_cash';
    if (typeof saveSoon === 'function') saveSoon();
  }, 2000);
}
const cashOn = (c) => !!(c && c.equipped && c.equipped.aura === 'green_cash' && c.equipped.ring !== 'coin_ring');

// ---------- Coin Ring ----------
const COINRING = {
  n: 8, // coins at once (owner, Dec 8 2026: "bawasan mo lang"; was 16)
  r: [18, 27], // world px: each coin's circle round his middle
  squash: [0.25, 0.6], // how flat the circle is seen from the side (1 = a full circle)
  speed: [2, 3.6], // rad / s round, either way
  life: [1.1, 1.8], // seconds a coin lives
  fadeIn: 0.25,
  fadeOut: 0.35,
  size: [8, 11], // world px across
};
const COINRING_FX = new Map();
function coinRingCoins(c, rise) {
  const key = c.id || 'n:' + (c.name || ''),
    S = COINRING_FX.get(key) || COINRING_FX.set(key, { t: now, ps: [] }).get(key),
    dt = Math.max(0, Math.min(0.05, (now - S.t) / 1000)),
    rnd = Math.random,
    R = (a) => a[0] + rnd() * (a[1] - a[0]),
    Q = COINRING,
    cx = c.x + c.w / 2,
    cy = c.y + c.h + FOOT_SINK - rise - CHAR_H * 0.5,
    out = [];
  S.t = now;
  const rk = c.equipped.ring + '|' + c.equipped.aura;
  if (S.ring !== rk) {
    S.ring = rk; // (switched between the Coin Ring and Green Cash: new coins)
    S.ps = [];
  }
  // a new coin: its own circle, tilted any way (the circle's plane turned `tilt` round the view)
  const fresh = () => ({ age: 0, life: R(Q.life), th: rnd() * Math.PI * 2, tilt: rnd() * Math.PI, sq: R(Q.squash), r: R(Q.r), w: (rnd() < 0.5 ? -1 : 1) * R(Q.speed), size: R(Q.size), ph: rnd() * 6.28, kind: cashOn(c) ? 'cash' : rnd() < 0.7 ? 'gold_s' : 'gold_b' });
  while (S.ps.length < Q.n) {
    const p = fresh();
    p.age = (S.ps.length / Q.n) * p.life; // out of step
    S.ps.push(p);
  }
  S.ps.forEach((p, k) => {
    p.age += dt;
    p.th += p.w * dt;
    if (p.age >= p.life) S.ps[k] = p = fresh();
    const u = p.age / p.life,
      a = u < Q.fadeIn ? u / Q.fadeIn : u > 1 - Q.fadeOut ? (1 - u) / Q.fadeOut : 1,
      // on its circle: across = cos, depth = sin; the flat circle then turned by tilt
      ax = Math.cos(p.th) * p.r,
      ay = Math.sin(p.th) * p.r * p.sq,
      z = Math.sin(p.th),
      ct = Math.cos(p.tilt),
      st = Math.sin(p.tilt);
    out.push({ x: cx + ax * ct - ay * st, y: cy + ax * st + ay * ct, z, a, s: p.size * (0.85 + 0.15 * z), ph: p.ph, kind: p.kind });
  });
  return out;
}
function drawCoinRing(list, ox, oy, back, alpha) {
  if (typeof coinCanvas !== 'function') return;
  g.save();
  g.imageSmoothingEnabled = false;
  for (const p of list) {
    if (back !== p.z < 0 || p.a <= 0.02) continue;
    const cash = p.kind === 'cash',
      im = cash ? cashPic(Math.floor((now + p.ph * 300) / CASH_MS)) : coinCanvas(p.kind),
      S = (cash ? p.s * 1.5 : (p.s * 32) / 26) * Z, // (a bill is about 2/3 of its 32 px picture; a coin about 26 px)
      sx = Math.max(0.15, Math.abs(Math.cos(now / 220 + p.ph)));
    g.globalAlpha = alpha * p.a * (back ? 0.85 : 1);
    g.save();
    g.translate(Math.round(ox + p.x * Z), Math.round(oy + p.y * Z));
    g.scale(sx, 1);
    g.drawImage(im, -S / 2, -S / 2, S, S);
    g.restore();
  }
  g.restore();
}

// ---------- Tiny Ring ----------
const TINY = { h: TS / 2 }; // world px tall he is drawn
// the name tag at its normal size, over where his (small) head is
function tinyTag(base, tag) {
  return function (name, x, y, ...rest) {
    const p = base.inverse().multiply(g.getTransform()).transformPoint(new DOMPoint(x, y));
    g.save();
    g.setTransform(base);
    try {
      return tag.call(this, name, p.x, p.y, ...rest);
    } finally {
      g.restore();
    }
  };
}

// ---------- Twin Ring ----------
// (owner, Dec 8 2026 c: "yung sa twin dapat sumusunod sa kanya parang pet yung moves niya, dagdag mo lang is yung
// ginagawa break, put o anoman") the twin FOLLOWS him like a pet: it goes after the spot `gap` world px behind his
// back as he was `delay` ms ago (so it trails him, jumps after him, catches up when he stops), walking while it
// moves and turning the way it goes; standing, it faces his way. What he DOES (breaking, placing, emotes, talking
// faces, the held tool) it does at the same moment, aimed where he aims.
const TWIN = {
  gap: 30, // world px behind his back it wants to be
  delay: 240, // ms it trails his path (height, jumps)
  speed: 260, // world px / s at most sideways (it runs to catch up)
  ease: 7, // how fast it closes the distance (1 / s)
  keep: 900, // ms of his path kept
};
const TWIN_FX = new Map();
// where the twin is now (moves it a step this frame)
function twinStep(c) {
  const key = c.id || 'n:' + (c.name || ''),
    face = c.face || 1,
    S = TWIN_FX.get(key) || TWIN_FX.set(key, { t: now, x: c.x - face * TWIN.gap, y: c.y, face, hist: [], walk: false }).get(key),
    dt = Math.max(0, Math.min(0.05, (now - S.t) / 1000));
  S.t = now;
  S.hist.push({ t: now, x: c.x, y: c.y, ground: c.ground, face });
  while (S.hist.length > 2 && now - S.hist[1].t > TWIN.keep) S.hist.shift();
  // his state `delay` ms ago
  let h = S.hist[0];
  for (const e of S.hist) if (now - e.t >= TWIN.delay) h = e;
  // a door / respawn (or the ring just put on far away): it comes with him
  if (Math.abs(c.x - S.x) > 220 || Math.abs(c.y - S.y) > 220) {
    S.x = c.x - face * TWIN.gap;
    S.y = c.y;
    S.hist = [{ t: now, x: c.x, y: c.y, ground: c.ground, face }];
    h = S.hist[0];
  }
  const tx = h.x - face * TWIN.gap,
    want = (tx - S.x) * Math.min(1, TWIN.ease * dt),
    step = Math.max(-TWIN.speed * dt, Math.min(TWIN.speed * dt, want)),
    v = dt > 0 ? step / dt : 0;
  S.x += step;
  S.y = h.y;
  S.walk = Math.abs(v) > 18;
  S.face = S.walk ? (v > 0 ? 1 : -1) : face;
  return { x: S.x, y: S.y, face: S.face, walking: S.walk && h.ground !== false, ground: h.ground };
}

// ---------- the wrapper (outermost) ----------
drawCharacter = ((prev) =>
  function (c, ox, oy) {
    const ring = rfxRing(c);
    if (!ring || !c || c.portrait || !(c.w > 0)) return prev(c, ox, oy);
    // the twin: a copy beside him, drawn first (behind); no name tag, bubble, pet or ring of its own
    if (ring === 'twin_ring' && !c.dead) {
      const T = twinStep(c),
        // (owner, Dec 8 2026: "yung dance hindi ginagawa nung twin") your own dance lives on P (jump.js reads P for you
        // and the drawn object for anyone else): the twin gets it on itself
        mine = typeof isMeDrawn === 'function' && isMeDrawn(c),
        tw = Object.assign({}, c, { x: T.x, y: T.y, face: T.face, walking: T.walking, ground: T.ground, id: (c.id || c.name || '') + '#twin', name: '', equipped: { ...c.equipped, ring: null, pet: null } }, mine ? { dance: P.dance, danceT: P.danceT } : {}),
        tag = drawNameTag,
        bub = drawBubble;
      drawNameTag = () => 0;
      drawBubble = () => {};
      try {
        prev(tw, ox, oy);
      } catch (e) {
        console.warn('twin', e);
      } finally {
        drawNameTag = tag;
        drawBubble = bub;
      }
      return prev(c, ox, oy);
    }
    if (ring === 'coin_ring' && !c.dead) {
      let alpha = 1;
      if (c.spawnT > 0) alpha *= 1 - c.spawnT / SPAWN_FADE;
      const coins = coinRingCoins(c, typeof rideRiseOf === 'function' ? rideRiseOf(c) : 0);
      drawCoinRing(coins, ox, oy, true, alpha);
      const res = prev(c, ox, oy);
      drawCoinRing(coins, ox, oy, false, alpha);
      return res;
    }
    if (ring === 'tiny_ring') {
      const k = TINY.h / CHAR_H,
        fx = ox + (c.x + c.w / 2) * Z,
        fy = oy + (c.y + c.h + FOOT_SINK) * Z,
        base = g.getTransform(),
        tag = drawNameTag;
      g.save();
      g.translate(fx, fy);
      g.scale(k, k);
      g.translate(-fx, -fy);
      drawNameTag = tinyTag(base, tag);
      try {
        return prev(c, ox, oy);
      } finally {
        drawNameTag = tag;
        g.restore();
      }
    }
    return prev(c, ox, oy);
  })(drawCharacter);

// ---------- the twin's hits have their effects too ----------
// (owner, Dec 8 2026: "yung pag break din goods naman pero walang effects") every hit of a Twin Ring wearer (yours:
// startPunch; another player's: Net.onPunchFx) is played once more FROM THE TWIN through the effects other players'
// hits get (remotefx.js Net.onPunchFx and the tools' wrappers on it: tool sparks, the Laser Gun's beam, the Void
// Cleaver's slash and smoke, the Silver / Prism Blade's light...), aimed at the same spot. `twin: true` = no crack /
// break smoke of its own on the tile (the real hit already did that) and never sent anywhere.
function twinFxOf(c) {
  const S = TWIN_FX.get(c.id || 'n:' + (c.name || ''));
  if (!S) return null;
  return { x: S.x, y: S.y, w: c.w || 11, h: c.h || 29, tx: S.x, ty: S.y, face: S.face, hand: c.hand, equipped: { ...(c.equipped || {}), ring: null }, name: '', id: (c.id || c.name || '') + '#twin', dead: false };
}
if (typeof Net !== 'undefined' && Net.onPunchFx)
  Net.onPunchFx = ((prev) => (r, p) => {
    const out = prev(r, p);
    if (p && !p.twin && p.k !== 'place' && r && r.equipped && r.equipped.ring === 'twin_ring') {
      const tw = twinFxOf(r);
      if (tw) prev(tw, { ...p, twin: true, n: undefined, nd: undefined });
    }
    return out;
  })(Net.onPunchFx);
startPunch = ((prev) =>
  function (wx, wy, ...a) {
    const r = prev(wx, wy, ...a);
    if (equipped.ring === 'twin_ring' && Number.isFinite(wx) && Number.isFinite(wy) && Net.onPunchFx) {
      const tw = twinFxOf({ name: playerName, // (no id: the key twinStep used for your drawn self)
         w: P.w, h: P.h, hand: typeof shownHand === 'function' ? shownHand() : hand, equipped });
      if (tw) Net.onPunchFx(tw, { x: wx, y: wy, twin: true });
    }
    return r;
  })(startPunch);
// ---------- Green Cash (Aura slot, Dec 10 2026) ----------
// its bills round the character like the Coin Ring's coins (behind him on the far side, in front on the near side);
// with the Coin Ring on too, that ring's coins are shown instead
drawCharacter = ((prev) =>
  function (c, ox, oy) {
    if (!cashOn(c) || c.portrait || c.dead || !(c.w > 0)) return prev(c, ox, oy);
    let alpha = 1;
    if (c.spawnT > 0) alpha *= 1 - c.spawnT / SPAWN_FADE;
    const coins = coinRingCoins(c, typeof rideRiseOf === 'function' ? rideRiseOf(c) : 0);
    drawCoinRing(coins, ox, oy, true, alpha);
    const res = prev(c, ox, oy);
    drawCoinRing(coins, ox, oy, false, alpha);
    return res;
  })(drawCharacter);
