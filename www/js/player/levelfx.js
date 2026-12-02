// LEVEL UP EFFECTS (owner, Dec 2 2026: "kapag nag lelevel lagyan mo nga ng pixelated na star sa likod na random san
// papunta pero galing sa character ... yung sa screen ng landing page ... mag black n white muna ganon kapag nag level
// tapos may lalabas na stars galing sa character").
// - The screen blinks like the landing page before the log in form (bootflow.js BF_FLASH: quick, quick, slow) in white.
// - Then pixel stars burst out of your character in random directions, BEHIND it (drawn before the character), drifting
//   out, twinkling and fading.
// Loaded after menu.js (addXP) and render.js (drawCharacter).
// ===== levelfx =====
const LVFX = {
  stars: 22,
  speed: [35, 105], // world px a second
  life: [0.9, 1.5], // s
  cols: ['#fff6c8', '#ffd23f', '#ffffff', '#ffe27a'],
  delay: 260, // ms after the first blink
};
const lvStars = []; // { x, y, vx, vy, t0, life, c, s (pixel size 1..2), tw }
// a pixel star: a plus with a dot heart, `s` world px a pixel
const LV_STAR = [
  [0, -2],
  [0, -1],
  [-2, 0],
  [-1, 0],
  [0, 0],
  [1, 0],
  [2, 0],
  [0, 1],
  [0, 2],
];
function lvBlink() {
  const el = document.createElement('div');
  el.style.cssText = 'position:fixed;inset:0;background:#fff;pointer-events:none;z-index:60;opacity:0';
  document.body.appendChild(el);
  const t0 = performance.now(),
    F = typeof BF_FLASH !== 'undefined' ? BF_FLASH : [[0, 170, 0.8], [230, 170, 0.7], [470, 1100, 0.65]],
    end = Math.max(...F.map(([a, ms]) => a + ms));
  const step = () => {
    const e = performance.now() - t0;
    let a = 0;
    for (const [b0, ms, k] of F) {
      const u = (e - b0) / ms;
      if (u >= 0 && u < 1) a = Math.max(a, k * (1 - u) * (1 - u));
    }
    el.style.opacity = a * 0.85;
    if (e < end) requestAnimationFrame(step);
    else el.remove();
  };
  requestAnimationFrame(step);
}
function lvBurst() {
  if (P.dead) return;
  const cx = P.x + P.w / 2,
    cy = P.y + P.h / 2,
    t0 = now + LVFX.delay;
  for (let n = 0; n < LVFX.stars; n++) {
    const a = Math.random() * Math.PI * 2,
      v = LVFX.speed[0] + Math.random() * (LVFX.speed[1] - LVFX.speed[0]);
    lvStars.push({
      x: cx,
      y: cy,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      t0: t0 + Math.random() * 180,
      life: (LVFX.life[0] + Math.random() * (LVFX.life[1] - LVFX.life[0])) * 1000,
      c: LVFX.cols[n % LVFX.cols.length],
      s: Math.random() < 0.35 ? 2 : 1.4,
      tw: Math.random() * 6,
    });
  }
}
function levelFx() {
  lvBlink();
  lvBurst();
}
addXP = ((prev) =>
  function (n) {
    const lv0 = level;
    const r = prev(n);
    if (level > lv0) levelFx();
    return r;
  })(addXP);
// behind your character: drawn just before it
function lvDrawStars(ox, oy) {
  for (let i = lvStars.length - 1; i >= 0; i--) {
    const st = lvStars[i],
      age = now - st.t0;
    if (age < 0) continue;
    if (age >= st.life) {
      lvStars.splice(i, 1);
      continue;
    }
    const u = age / st.life,
      t = age / 1000,
      slow = 1 - u * 0.45, // easing out
      x = st.x + st.vx * t * slow,
      y = st.y + st.vy * t * slow,
      tw = 0.65 + 0.35 * Math.sin(st.tw + age / 70),
      px = Math.max(1, Math.round(st.s * Z * (1 - u * 0.3)));
    g.globalAlpha = (u < 0.75 ? 1 : 1 - (u - 0.75) / 0.25) * tw;
    g.fillStyle = st.c;
    const bx = Math.round(ox + x * Z),
      by = Math.round(oy + y * Z);
    for (const [dx, dy] of LV_STAR) {
      // the arms' tips a little dimmer: a softer star
      if (Math.abs(dx) === 2 || Math.abs(dy) === 2) g.globalAlpha *= 0.75;
      g.fillRect(bx + dx * px - px / 2, by + dy * px - px / 2, px, px);
      if (Math.abs(dx) === 2 || Math.abs(dy) === 2) g.globalAlpha /= 0.75;
    }
  }
  g.globalAlpha = 1;
}
drawCharacter = ((prev) =>
  function (c, ox, oy) {
    if (lvStars.length && (c === P || (c.name === playerName && !(c.id && Net.remotes && Net.remotes.has(c.id)) && !c.mann)) && g.canvas === cv) {
      g.save();
      lvDrawStars(ox, oy);
      g.restore();
    }
    return prev(c, ox, oy);
  })(drawCharacter);
