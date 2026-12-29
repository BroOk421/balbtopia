// SANTA'S SLEIGH's reindeer (owner, Dec 28 2026: santa-car.aseprite + a running reindeer gif, "may 3 na raindeer sa unahan
// naka-line, lagyan mo ng line papuntang raindeer hawak ng character sa left side hand, nag-aanimate pero lumilipad
// sila pati yung santa car, parang sa mga rides na lumilipad"). The sleigh itself is an aserides.js ride
// (ride_santa_car: flies like the broom). Here: three reindeer in a row ahead of it (his gif, 9 frames, 200 ms each,
// assets/rides/ride_santa_car_reindeer.png: 39 x 58 cells), running all the time (they fly), each bobbing on its own a
// little, at the sleigh's height; and the reins: a line from the rider's left hand (his 'sleeve left', the far hand)
// through each reindeer's collar. Drawn round aserides.js's drawCharacter: reindeer first (behind), reins after.
// Loaded right after aserides.js.
// ===== santa car =====
const SLEIGH = 'ride_santa_car';
const SLEIGH_DEER = new Image();
SLEIGH_DEER.src = 'assets/rides/ride_santa_car_reindeer.png';
const SD = {
  cw: 39, ch: 58, frames: 9, ms: 110, // a gif cell, its frames, ms a frame (his 200, a bit quicker: they run)
  scale: 0.55, // one gif pixel = 0.55 of his file's pixels
  x0: -17, gap: 24, // the first reindeer's middle (his file's columns, the sleigh's front is at ~4) and the step between (owner: "medyo ilayo mo pa yung mga raindeer": -5 -> -17)
  collar: [25, 31], // the collar in a gif cell
  hand: [23, 28], // the rider's left hand in his file
};
// his file's pixel (px, py) on the screen, for rider c drawn by drawAseRider (the same numbers it uses)
function sleighGeo(c, ox, oy, r) {
  const k = (CHAR_H / FR.h) * Z,
    face = c.face || 1,
    t = now + (c.blink || 0),
    hover = (r.hover + (r.bob ? Math.sin(t / 480) * r.bob : 0)) * Z,
    cx = Math.round(ox + (c.x + c.w / 2) * Z),
    groundY = oy + (c.y + c.h + FOOT_SINK) * Z,
    seatY = groundY - hover - (4 + 6 * (r.low + 1 - r.by)) * k + SIT_SEAT_ROW * k,
    top = Math.round(seatY - SIT_SEAT_ROW * k),
    L0 = -FR.w / 2 - SIT_PAD + 3 + 31 * 6,
    X0 = (-L0 - 6 - 6 * r.bx) * k;
  return {
    k,
    face,
    at: (px, py) => [cx - face * (X0 + px * 6 * k), top + (4 - 6 * r.by) * k + py * 6 * k],
  };
}
// (owner, same day: "parang nag-wawave: una munang tatalon yung unang raindeer, sunod yung 2nd at 3rd bago yung santa
// car") in the air each reindeer is drawn where the sleigh WILL be a moment later (the lead one the most ahead: SD_LEAD
// s), from the sleigh's up/down speed (worked out from where it was drawn, so other players' sleighs too): jumping, the
// lead reindeer rises first, then the 2nd, the 3rd, then the sleigh; landing, they come down in the same order. Never
// lower than the ground the sleigh last stood on.
// (owner, later: "pangit yung pag-wave, dapat una muna yung isa bago yung 2nd at 3rd, wag masyadong mabilis") one at a
// time and slower: after the take-off the LEAD reindeer starts going ahead of the sleigh's arc first, the 2nd SD_STAGGER
// s later, the nearest after that; each works its way up to SD_LEAD s ahead (never jumping there at once), and each one
// eases to where it should be (no jerks). The arc ahead is worked out exactly (rising: RISE_GRAVITY, falling: GRAVITY).
const SD_LEAD = [0.12, 0.24, 0.36], // s ahead at most: nearest, middle, lead reindeer
  SD_STAGGER = 0.16, // s between one reindeer starting and the next
  SD_EASE = 10; // how fast each reindeer follows its place (per s)
const SD_TRACK = new Map(); // rider key -> { x, y, t, vy, groundY, air, moved, movedT }
function sleighTrack(c) {
  const key = c.name || c.id || 'me',
    st = SD_TRACK.get(key) || { x: c.x, y: c.y, t: now, vy: 0, groundY: c.y, movedT: -1e9 };
  SD_TRACK.set(key, st);
  const dt = Math.max(1, now - st.t) / 1000;
  if (dt < 0.5) {
    const v = (c.y - st.y) / dt;
    st.vy += (v - st.vy) * Math.min(1, dt * 18); // (smoothed: draws between two physics steps see no move)
  } else st.vy = 0;
  if (Math.abs(c.x - st.x) > 0.05 || Math.abs(c.y - st.y) > 0.05) st.movedT = now;
  st.moved = now - st.movedT < 150;
  st.x = c.x;
  st.y = c.y;
  st.t = now;
  const ground = c === P ? !!P.ground : Math.abs(st.vy) < 25;
  if (ground) st.groundY = c.y;
  if (!ground && !st.air) st.airT = now; // (take-off)
  st.air = !ground;
  if (c === P && typeof P.vy === 'number') st.vyTrue = P.vy;
  else st.vyTrue = st.vy;
  st.dt = dt;
  return st;
}
// world px (down +) the sleigh will have moved tau s from now on its arc (never under the ground it last stood on)
function sleighAhead(st, tau) {
  const vy = st.vyTrue,
    RG = typeof RISE_GRAVITY === 'number' ? RISE_GRAVITY : GRAVITY;
  let dy;
  if (vy < 0) {
    const ta = -vy / RG;
    dy = tau <= ta ? vy * tau + 0.5 * RG * tau * tau : -(vy * vy) / (2 * RG) + 0.5 * GRAVITY * (tau - ta) * (tau - ta);
  } else dy = vy * tau + 0.5 * GRAVITY * tau * tau;
  return Math.min(dy, Math.max(0, st.groundY - st.y));
}
function sleighLead(st, n) {
  st.off = st.off || [0, 0, 0];
  let want = 0;
  if (st.air) {
    const ts = (now - (st.airT || now)) / 1000,
      start = (2 - n) * SD_STAGGER, // (the lead one, n = 2, first)
      tau = Math.max(0, Math.min(SD_LEAD[n], (ts - start) * 0.9));
    want = tau > 0 ? sleighAhead(st, tau) : 0;
  }
  st.off[n] += (want - st.off[n]) * Math.min(1, (st.dt || 0.016) * SD_EASE);
  return st.off[n];
}
// (owner, Dec 28 2026: "kusa silang tataas kapag may collision na madadaanan, parang naka-magnet pero nakaangat parin
// ... di didikit sa block") a reindeer whose hooves would go into a block rises over it, always SD_LIFT_GAP px above
// its top (never standing on it), and comes back down after it; each eases on its own (SD_LIFT_EASE), so running into
// a step the lead one goes up first. Up to SD_LIFT_MAX tiles; world px (x, y: the hooves; half: half their width).
const SD_LIFT_GAP = 3,
  SD_LIFT_MAX = 1, // (owner, Dec 29 2026: "kapag 2 higher yung block hindi makakataas, pwera na lang kung tumalon": was 5)
  SD_LIFT_EASE = 9;
function sleighLiftWant(x, y, half) {
  if (typeof solidAt !== 'function' || typeof TS === 'undefined') return 0;
  let top = Infinity;
  for (const px of [x - half + 0.5, x, x + half - 0.5]) {
    const tx = Math.floor(px / TS);
    if (tx < 0 || tx >= WW) continue; // (past the world's edge: no rising, sleighStop keeps them inside)
    let ty = Math.floor((y + SD_LIFT_GAP) / TS);
    if (!solidAt(tx, ty) || ty >= WH) continue;
    // a step taller than SD_LIFT_MAX tiles: not climbed (sleighStop keeps them on this side of it)
    let k = 1;
    while (ty - 1 >= 0 && solidAt(tx, ty - 1)) ty--, k++;
    if (k > SD_LIFT_MAX) continue;
    top = Math.min(top, ty * TS);
  }
  return top === Infinity ? 0 : Math.max(0, y + SD_LIFT_GAP - top);
}
// (owner, Dec 28 2026: "kapag dumasagad sa dulo tumataas sila ... dapat gaya lang sa character kahit magkumpulan na sila
// sa isang tile, magpatong silang tatlo") at the world's edge, or at a wall too tall to rise over (more than
// SD_LIFT_MAX tiles), a reindeer stops like a player would: no further than the last free spot before it, so the three
// bunch up there, drawn over each other. World px: the x it would be at, back to the sleigh's side of the wall.
function sleighStop(c, x, y, half) {
  if (typeof solidAt !== 'function' || c.npcFly) return x; // (Santa flying over in the Santa event: santaevent.js)
  const sx = c.x + c.w / 2,
    dir = x >= sx ? 1 : -1,
    ty = Math.floor((y + SD_LIFT_GAP) / TS);
  for (let tx = Math.floor(sx / TS) + dir; dir > 0 ? tx * TS < x + half : (tx + 1) * TS > x - half; tx += dir) {
    const out = tx < 0 || tx >= WW,
      wall = !out && solidAt(tx, ty) && solidAt(tx, ty - SD_LIFT_MAX);
    if (out || wall) {
      const lim = dir > 0 ? tx * TS - half : (tx + 1) * TS + half;
      return dir > 0 ? Math.max(sx, Math.min(x, lim)) : Math.min(sx, Math.max(x, lim));
    }
  }
  return x;
}
function sleighLift(st, n, x, y, half) {
  st.lift = st.lift || [0, 0, 0];
  const want = sleighLiftWant(x, y, half);
  st.lift[n] += (want - st.lift[n]) * Math.min(1, (st.dt || 0.016) * SD_LIFT_EASE);
  if (Math.abs(st.lift[n] - want) < 0.05) st.lift[n] = want;
  return st.lift[n];
}
// (owner, same day: "kapag umaandar na lagyan mo ng sparkle ng pickaxe na naiiwan") moving, gold twinkles (pickglint.js's
// twinkle, in gold) are left behind at the reindeer's hooves and the sleigh's runners and drift up as they fade
const SD_SPARK_MS = 28; // (owner, Dec 28 2026: "dagdagan mo pa ng sparkle": 70 -> 28, two at a time) // a twinkle every this many ms while moving
const SD_SPARK = new Map(); // rider key -> next time
function sleighSpark(c, pts) {
  if (typeof pgGlints === 'undefined' || typeof PG_COL === 'undefined') return;
  if (!PG_COL.sleigh) PG_COL.sleigh = ['255,210,63', '255,244,184'];
  const key = c.name || c.id || 'me',
    nx = SD_SPARK.get(key) || 0;
  if (now < nx) return;
  SD_SPARK.set(key, now + SD_SPARK_MS);
  for (let j = 0; j < 2; j++) {
    const [x, y] = pts[Math.floor(Math.random() * pts.length)];
    pgGlints.push({ x: x + (Math.random() - 0.5) * 6, y: y + (Math.random() - 0.5) * 4, t: performance.now(), life: 600 + Math.random() * 400, rise: 4 + Math.random() * 8, s: 6 + Math.random() * 5, id: 'sleigh', spin: (Math.random() < 0.5 ? -1 : 1) * (1 + Math.random()) });
  }
  if (pgGlints.length > 260) pgGlints.splice(0, pgGlints.length - 260);
}
// (owner, later: "lagyan mo rin ng ilaw yung tatlong raindeer, same sa player") each reindeer lights the night like a
// player: their screen spots this frame, read by daynight.js drawDayNightLight
const SLEIGH_LIGHTS = []; // [screen x, screen y, frame time]
function sleighDeer(c, ox, oy, r) {
  if (SLEIGH_LIGHTS.length && SLEIGH_LIGHTS[0][2] !== now) SLEIGH_LIGHTS.length = 0;
  if (!SLEIGH_DEER.complete || !SLEIGH_DEER.naturalWidth) return null;
  const st = sleighTrack(c),
    feet = [],
    // (owner, same day: "ganto sana yung idle kapag hindi gumalaw yung santa car, lahat ng raindeer, para cute") the
    // sleigh standing still (not moving, not in the air): every reindeer stands in his gif's first frame
    idle = !st.moved && !st.air;
  const G = sleighGeo(c, ox, oy, r),
    u = SD.scale * 6 * G.k, // screen px per gif pixel
    w = SD.cw * u,
    h = SD.ch * u,
    fr = Math.floor(now / SD.ms),
    collars = [];
  let alpha = 1;
  if (c.spawnT > 0) alpha *= 1 - c.spawnT / SPAWN_FADE;
  g.save();
  g.imageSmoothingEnabled = false;
  g.globalAlpha *= alpha;
  for (let n = 2; n >= 0; n--) {
    // (the farthest first) feet on the sleigh's runners' line (his file's row r.low), each its own bob and step
    const mid = SD.x0 - n * SD.gap,
      bob = Math.sin(now / 300 + n * 1.7) * 1.4 * G.k * 6 * 0.35,
      [fx0, fy0] = G.at(mid, r.low + 1),
      fyL = fy0 + sleighLead(st, n) * Z,
      fx = ox + sleighStop(c, (fx0 - ox) / Z, (fyL - oy) / Z, (w * 0.32) / Z) * Z,
      fy = fyL - sleighLift(st, n, (fx - ox) / Z, (fyL - oy) / Z, (w * 0.32) / Z) * Z,
      x = fx - w / 2,
      y = fy - h + bob,
      f = idle ? 0 : (fr + n * 3) % SD.frames;
    g.save();
    g.translate(Math.round(fx), 0);
    g.scale(G.face, 1);
    g.drawImage(SLEIGH_DEER, f * SD.cw, 0, SD.cw, SD.ch, Math.round(-w / 2), Math.round(y), w, h);
    g.restore();
    collars[n] = [fx + G.face * (SD.collar[0] - SD.cw / 2) * u, y + SD.collar[1] * u];
    SLEIGH_LIGHTS.push([fx, y + h * 0.5, now]);
    feet.push([(fx - ox) / Z, (fy + bob - oy) / Z]);
  }
  g.restore();
  if (st.moved) {
    // the sleigh's runners too (his file: the runner's back curl and its middle)
    for (const px of [44, 30]) {
      const [rx, ry] = G.at(px, r.low);
      feet.push([(rx - ox) / Z, (ry - oy) / Z]);
    }
    sleighSpark(c, feet);
  }
  return { G, collars, alpha };
}
function sleighReins(c, ox, oy, r, d) {
  if (!d) return;
  const [hx, hy] = d.G.at(SD.hand[0], SD.hand[1]),
    pts = [[hx, hy], ...d.collars],
    lw = Math.max(1, d.G.k * 6 * 0.5);
  g.save();
  g.globalAlpha *= d.alpha;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (const [col, wd] of [['#3a2414', lw * 1.6], ['#d4a020', lw * 0.6]]) {
    g.strokeStyle = col;
    g.lineWidth = wd;
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
  }
  g.restore();
}
drawCharacter = ((prev) =>
  function (c, ox, oy) {
    const r = typeof rideOf === 'function' ? rideOf(c) : null;
    if (!r || r.id !== SLEIGH || c.dead || c._swim) return prev(c, ox, oy);
    const d = sleighDeer(c, ox, oy, r);
    const res = prev(c, ox, oy);
    sleighReins(c, ox, oy, r, d);
    return res;
  })(drawCharacter);
