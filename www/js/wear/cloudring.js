// Cloud Ring smoke (owner, Dec 8 2026: "maglagay ka ng cloud ring tapos yung smoke ng break ang ilagay mo na umiikot
// fade sa mismong paa dapat natatakpan yung paa tapos yung ride niya is yung hover skateboard tapos may cloud na smoke
// na nasa paa niya"). Wearing the Cloud Ring (wrist.js, `cloudFeet`) with nothing in the Ride slot you ride the Hover
// Skateboard, and puffs of the break smoke (IMG.break_puff, actions.js) go round and round the feet: each one
// circles the soles on a flat ellipse, turns round its own middle, fades in and out and comes back at a new place on
// the circle, so the feet stay covered. The far half of the circle is drawn behind the rider, the near half over his
// feet and the board. Moving, a puff is still left behind every `gap` world px (the old Cloud Ring trail, rides.js
// CLOUD_SMOKE), fading where it was left.
// Loaded right after skaterides.js (it wraps drawSkateRider).
// ===== cloudring =====
const CLOUDRING = {
  n: 7, // puffs going round at once
  rx: 9, // world px: the circle's half width round the feet
  ry: 2.2, // world px: its half height (a flat ring seen from the side)
  dy: -1, // world px from the soles to the circle's middle (- = up)
  spin: 2.6, // rad / s round the feet
  life: [1, 1.5], // seconds each puff lives
  fadeIn: 0.25,
  fadeOut: 0.35,
  size: [0.75, 1.05], // x his size (BREAK_PUFF_PX)
  rot: [1, 2.4], // rad / s each puff turns round its own middle
};
const CLOUDRING_FX = new Map();
// does c get the smoke: the Cloud Ring on, and its ride (nothing in the Ride slot)
function cloudRingOn(c) {
  const eq = c && c.equipped,
    w = eq && WEAR_BY_ID[eq.ring];
  return !!(w && w.cloudFeet && !eq.ride);
}
function cloudRingPuffs(c, fy) {
  const key = c.id || 'n:' + (c.name || ''),
    S = CLOUDRING_FX.get(key) || CLOUDRING_FX.set(key, { t: now, ps: [], a: 0 }).get(key),
    dt = Math.max(0, Math.min(0.05, (now - S.t) / 1000)),
    cx = c.x + c.w / 2,
    rnd = Math.random,
    R = (a) => a[0] + rnd() * (a[1] - a[0]),
    Q = CLOUDRING,
    out = [];
  S.t = now;
  S.a += Q.spin * dt;
  const fresh = (k) => ({ age: 0, life: R(Q.life), th: (k / Q.n) * Math.PI * 2 + (rnd() - 0.5) * 0.6, k: R(Q.size), r0: rnd() * Math.PI * 2, rot: (rnd() < 0.5 ? -1 : 1) * R(Q.rot), f: rnd() < 0.5 });
  while (S.ps.length < Q.n) {
    const p = fresh(S.ps.length);
    p.age = (S.ps.length / Q.n) * p.life; // out of step
    S.ps.push(p);
  }
  S.ps.forEach((p, k) => {
    p.age += dt;
    if (p.age >= p.life) S.ps[k] = p = fresh(k);
    const u = p.age / p.life,
      a = u < Q.fadeIn ? u / Q.fadeIn : u > 1 - Q.fadeOut ? (1 - u) / Q.fadeOut : 1,
      th = p.th + S.a,
      z = Math.sin(th); // > 0 = the near side (in front of his feet)
    out.push({ img: true, x: cx + Math.cos(th) * Q.rx, y: fy + Q.dy + z * Q.ry, k: p.k * (0.85 + 0.15 * Math.min(1, u / Q.fadeIn)), a, r: p.r0 + p.rot * p.age, f: p.f, back: z < -0.15 });
  });
  return out;
}
drawSkateRider = ((prev) =>
  function (c, ox, oy, r) {
    if (!cloudRingOn(c) || !skateOnBoard(c, r)) return prev(c, ox, oy, r);
    let alpha = 1;
    if (c.hurt > 0 && Math.floor(now / 80) % 2) alpha = 0.55;
    if (c.spawnT > 0) alpha *= 1 - c.spawnT / SPAWN_FADE;
    const fy = c.y + c.h + FOOT_SINK - skateRise(c, r), // his soles
      // the old Cloud Ring's trail (rides.js cloudPuffs): only its left-behind puffs, not its 5 feet puffs
      trail = typeof cloudPuffs === 'function' ? cloudPuffs(c, c.face || 1, fy).filter((p) => p.back) : [],
      ring = cloudRingPuffs(c, fy);
    drawCloudPuffs(ox, oy, trail, alpha, true);
    drawCloudPuffs(ox, oy, ring, alpha, true); // the far side of the circle
    const res = prev(c, ox, oy, r);
    drawCloudPuffs(ox, oy, ring, alpha, false); // the near side, over his feet and the board
    return res;
  })(drawSkateRider);

// (owner, Dec 18 2026: "kapag naka wear yung cloud ring ayaw mag dance") /dance on a ride (the Cloud Ring's Hover
// Skateboard and every other ride): the ride stays still under you, so it is the seated dance: the arms go round and
// the /nice smile shows (blockybody.js / render.js read c._dance), no turning or breathing. jump.js's dance skips a
// rider (c.rideBase), and the skate rides do not draw through it at all.
drawCharacter = ((prev) =>
  function (c, ox, oy, ...a) {
    if (!c || c.portrait || c._dance || typeof rideOf !== 'function' || !rideOf(c) || typeof danceShift !== 'function') return prev(c, ox, oy, ...a);
    const me = isMeDrawn(c),
      st = me ? P : c;
    if (!me && c.dance && !c.danceT) c.danceT = now;
    if (!st.dance || c.walking || c.punch || c.place || c.dead || c.rest) return prev(c, ox, oy, ...a);
    const d = danceShift(st);
    c._dance = { u: d.u, dir: d.dir };
    try {
      return prev(c, ox, oy, ...a);
    } finally {
      c._dance = false;
    }
  })(drawCharacter);
