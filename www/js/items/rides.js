// Rides (owner, Oct 31 2026: "gawa ka ng pang rides like truck, chicken, horse na sinasakyan"; then: small and cute,
// a fire truck, no chicken, finer pixels; then his picture: about as wide as the character and low, the rider showing
// from the waist up: `cell` makes each ride about 22-24 world px long). A new Wearing slot,
// Ride (after Pet). Wear one and you sit on it: the rider is drawn higher (`lift`, world px), the ride under him, its
// body in FRONT of the rider's legs (so he sits in the saddle / the truck's seat). Pixel art painted in code on a grid
// of `cell` world px (0.744 = the body's own pixel: chunky, like the owner's mount pictures), with an outline. Animated: walking (the pony trots,
// the fire truck's wheels spin and its siren flashes), standing (breathing, tail swish, head bob, engine
// shake), in the air (legs tucked, wings flapping). Each ride also helps: `speed` (run speed x, like shoes; the
// higher of the two counts) and `flap` (one more jump in the air, like wings). Not drawn while sitting, swimming,
// dead or on a portrait (you get off). Other players see it (it is in `eq`). Shop tab RIDES; prices in shop_prices.
// Loaded after scythes.js, so its drawCharacter wrapper is the outermost one.
// ===== rides =====
const RIDE_RES = 1, // grid fineness per drawing unit (was 2; at the small size below one unit is already finer than
  // the body's pixels, so the detail stays without blurring); each ride's `cell` = world px per drawing unit
  RIDE_W = 96, // ride picture size in pixels, the ground at row RIDE_AY, the ride's middle at column RIDE_AX
  RIDE_H = 74,
  RIDE_AX = 48,
  RIDE_AY = 72;
const RIDES = [
  // cell: world px per picture pixel (0.744 = the body's own pixel, chunky like the owner's pictures); res: picture
  // pixels per drawing unit (the car and truck were drawn in finer units); lift: rider raised (world px, may be less
  // than 0); seat: the rider is cut off below this height over the ground (world px), so he sits IN the ride
  { id: 'ride_horse', name: 'Brown Horse', kind: 'horse', cell: 0.5, res: 1, lift: 4.6, seat: 14, speed: 1.35, gold: 60000, rarity: 'Epic', ol: '#100c18', desc: 'A brown horse with a leather saddle and a flowing mane. Runs fast.' },
  { id: 'ride_car', name: 'Red Car', kind: 'car', cell: 0.744, res: 0.484, lift: 0, seat: 9.6, speed: 1.4, gold: 70000, rarity: 'Epic', ol: '#100c18', desc: 'A little red car with a white stripe.' },
  { id: 'ride_harvester', name: 'Harvester', kind: 'harvester', cell: 0.744, res: 0.484, lift: 0, seat: 9.6, speed: 0.7, fixed: true, harvest: true, gold: 75000, rarity: 'Legendary', ol: '#100c18', desc: 'A green farm harvester. Drive it past ripe trees and it harvests them for you.' },
  { id: 'ride_truck', name: 'Fire Truck', kind: 'truck', cell: 0.744, res: 0.484, lift: 0, seat: 9.6, speed: 1.5, gold: 80000, rarity: 'Legendary', ol: '#100c18', desc: 'A fire truck with a big front cab, a long ladder and a flashing siren. The fastest ride.' },
  // (owner, Nov 4 2026: his picture of a green leaf) you STAND on it, the leaf over your feet, leaves blowing out behind
  { id: 'ride_leaf', name: 'Leaf Glider', kind: 'leaf', cell: 0.58, res: 1, lift: 0, seat: 0, speed: 1.6, gold: 90000, rarity: 'Legendary', ol: null, desc: 'A big red and orange leaf that floats over the ground. Stand on it and glide, a trail of colourful leaves blowing out behind you.' },
  // (owner, Nov 9 2026: "add 2 more autumn colours of the leaf ride, green and yellow") the same leaf in another
  // palette (`pal`, letters a-f like LEAF_PAL); everything else (trail, size, speed) as the red one
  { id: 'ride_leaf_green', name: 'Green Leaf Glider', kind: 'leaf', pal: 'green', cell: 0.58, res: 1, lift: 0, seat: 0, speed: 1.6, gold: 90000, rarity: 'Legendary', ol: null, desc: 'A big green leaf that floats over the ground. Stand on it and glide, a trail of colourful leaves blowing out behind you.' },
  { id: 'ride_leaf_yellow', name: 'Yellow Leaf Glider', kind: 'leaf', pal: 'yellow', cell: 0.58, res: 1, lift: 0, seat: 0, speed: 1.6, gold: 90000, rarity: 'Legendary', ol: null, desc: 'A big golden yellow leaf that floats over the ground. Stand on it and glide, a trail of colourful leaves blowing out behind you.' },
  // (owner, Nov 4 2026: "gawa ka ng rides na cloud") you STAND on four little clouds going round under your feet
  // (owner, Nov 8 2026: his picture of a carpet, 4 frames; "ikaw na magpangalan") you STAND on it, it waves under you
  { id: 'ride_carpet', name: "Sultan's Flying Carpet", kind: 'carpet', cell: 1, res: 1, lift: 0, seat: 0, speed: 1.6, flap: true, gold: 95000, rarity: 'Legendary', ol: null, desc: 'A red woven carpet with tasselled ends that ripples in the wind. Stand on it and fly: faster, and one more jump in the air.' },
  { id: 'ride_cloud', name: 'Cloud Ride', kind: 'cloud', noShop: true, cell: 0.62, res: 1, lift: 0, seat: 0, speed: 1.65, flap: true, gold: 100000, rarity: 'Legendary', ol: '#7d89c4', desc: 'Little puffs of smoke that appear and fade round your feet. Float on them, faster, with one more jump in the air.' },
];
const RIDE_BY_ID = {};
// the rider's legs (and hips) across, in world px from his middle, facing right: body px 18-90 of the 118 wide sprite
// (the arms hang outside this, at 4-20 and 96-106)
const RIDE_LEGS = [-6.2, 4.6];
// is the rider holding a tool or weapon (in the back hand, the one on the screen's left when facing right)?
function rideArmed(c) {
  const h = c && c.hand;
  return !!(h && h !== 'fist' && h !== 'wrench' && ITEMS[h] && ITEMS[h].kind === 'tool');
}
// the slot (after Pet, before Hand)
WEAR_SLOTS.push('ride');
EQ_SLOTS.splice(EQ_SLOTS.indexOf('hand'), 0, 'ride');
SLOT_NAME.ride = 'Ride';
// the ride you are on: the Ride slot, or (owner, Nov 5 2026) the one a worn ring gives (wrist.js ringRide: the Cloud
// Ring puts you on the Cloud Ride)
const rideIdOf = (eq) => (eq && (eq.ride || (typeof ringRide === 'function' ? ringRide(eq) : null))) || null;
if (!('ride' in equipped)) equipped.ride = null;
{
  const k = SHOP_TABS.findIndex((t) => t.id === 'topup'); // before TOP UP
  SHOP_TABS.splice(k < 0 ? SHOP_TABS.length : k, 0, { id: 'rides', label: 'RIDES' });
}
for (const r of RIDES) {
  RIDE_BY_ID[r.id] = r;
  ITEMS[r.id] = { name: r.name, kind: 'clothing', slot: 'ride', desc: r.desc + ' Wear it (Ride slot) to ride it.', rarity: r.rarity };
  SHOP_ICON[r.id] = () => rideIcon(r.id);
  if (!r.noShop) SHOP.push({ id: r.id, gold: r.gold, cat: 'rides' }); // (Cloud Ride: not sold, it comes with the Cloud Ring)
}

// ---------- a small pixel painter (ride pixels, x right, y up from the ground = negative) ----------
function ridePainter(res) {
  const R = res || RIDE_RES,
    m = new Map(),
    put = (i, j, col) => m.set(i + ',' + j, col),
    tone = (ramp, t) => (t < -0.33 ? ramp[0] : t > 0.38 ? ramp[2] : ramp[1]);
  // (all coordinates are drawing units; they are painted R times finer)
  const P = {
    m,
    // a detail dot: one drawing unit (R x R fine pixels)
    px(i, j, col) {
      const x0 = Math.floor(i * R),
        y0 = Math.floor(j * R);
      for (let b = 0; b < R; b++) for (let a = 0; a < R; a++) put(x0 + a, y0 + b, col);
    },
    rect(x0, y0, x1, y1, ramp) {
      const J0 = Math.floor(y0 * R),
        J1 = Math.ceil(y1 * R) - 1;
      for (let j = J0; j <= J1; j++)
        for (let i = Math.floor(x0 * R); i < Math.ceil(x1 * R); i++) put(i, j, j < J0 + R ? ramp[0] : j > J1 - R ? ramp[2] : ramp[1]);
    },
    ell(cx, cy, rx, ry, ramp) {
      cx *= R;
      cy *= R;
      rx *= R;
      ry *= R;
      for (let j = Math.floor(cy - ry); j <= Math.ceil(cy + ry); j++)
        for (let i = Math.floor(cx - rx); i <= Math.ceil(cx + rx); i++) {
          const dx = (i + 0.5 - cx) / rx,
            dy = (j + 0.5 - cy) / ry;
          if (dx * dx + dy * dy <= 1) put(i, j, tone(ramp, dy * 0.8 + dx * 0.25));
        }
    },
    poly(pts, ramp) {
      pts = pts.map(([a, b]) => [a * R, b * R]);
      const ys = pts.map((p) => p[1]),
        xs = pts.map((p) => p[0]),
        y0 = Math.min(...ys),
        y1 = Math.max(...ys);
      for (let j = Math.floor(y0); j <= Math.ceil(y1); j++)
        for (let i = Math.floor(Math.min(...xs)); i <= Math.ceil(Math.max(...xs)); i++) {
          const x = i + 0.5,
            y = j + 0.5;
          let inside = false;
          for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
            const [xa, ya] = pts[a],
              [xb, yb] = pts[b];
            if (ya > y !== yb > y && x < ((xb - xa) * (y - ya)) / (yb - ya) + xa) inside = !inside;
          }
          if (inside) put(i, j, tone(ramp, ((y - y0) / Math.max(1, y1 - y0)) * 2 - 1));
        }
    },
    // a thick line (legs, frames): lit on one side, shaded on the other
    line(x0, y0, x1, y1, w, ramp) {
      [x0, y0, x1, y1, w] = [x0 * R, y0 * R, x1 * R, y1 * R, w * R];
      const L = Math.hypot(x1 - x0, y1 - y0) || 1;
      for (let j = Math.floor(Math.min(y0, y1) - w); j <= Math.ceil(Math.max(y0, y1) + w); j++)
        for (let i = Math.floor(Math.min(x0, x1) - w); i <= Math.ceil(Math.max(x0, x1) + w); i++) {
          const x = i + 0.5,
            y = j + 0.5,
            u = Math.max(0, Math.min(1, ((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / (L * L))),
            d = Math.hypot(x - (x0 + (x1 - x0) * u), y - (y0 + (y1 - y0) * u));
          if (d <= w / 2) put(i, j, d < w / 4 ? ramp[1] : x < x0 + (x1 - x0) * u ? ramp[0] : ramp[2]);
        }
    },
    // a pixel map (rows of letters, '.' = nothing) with its top-left at (ox, oy), coloured by pal (one pixel each)
    map(rows, ox, oy, pal) {
      rows.forEach((row, j) => [...row].forEach((ch, i) => pal[ch] && put(Math.floor(ox) + i, Math.floor(oy) + j, pal[ch])));
    },
    // remove everything at or below the ground
    clearGround() {
      for (const k of [...m.keys()]) if (+k.split(',')[1] >= 0) m.delete(k);
    },
  };
  return P;
}
// a finished layer: the fine pixels + a one fine pixel outline, on a canvas of RIDE_W x RIDE_H drawing units
function rideCanvas(m, ol) {
  const out = new Map(m);
  if (ol)
  for (const k of m.keys()) {
    const [i, j] = k.split(',').map(Number);
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = i + a + ',' + (j + b);
      if (!out.has(n)) out.set(n, ol);
    }
  }
  const c = document.createElement('canvas');
  c.width = RIDE_W * RIDE_RES;
  c.height = RIDE_H * RIDE_RES;
  const x = c.getContext('2d');
  for (const [k, col] of out) {
    const [i, j] = k.split(',').map(Number);
    x.fillStyle = col;
    x.fillRect(i + RIDE_AX * RIDE_RES, j + RIDE_AY * RIDE_RES, 1, 1);
  }
  return c;
}

// ---------- the rides ----------
// state: 'idle' | 'walk' | 'air'; f: frame 0-3. Returns { back, front } pixel maps and the bob (ride pixels).
// the horse, third version (owner: "too plain, make it look professional"): still the chunky body-sized pixels, but
// shaded like a painting: every part is lit from the top front with 5 tones (highlight, light, mid, shade, deep), a
// rim of light along the back and neck, a darker far side, a flowing two-tone mane and tail, defined chest, haunch,
// knees and fetlocks, a muzzle, an eye with a glint, a bridle with reins, and a saddle on a blue cloth with gold trim.
const HC = {
  coat: ['#f4c48e', '#dc9e62', '#bc7a42', '#93582c', '#6a3a1a'],
  far: ['#c0864e', '#a46a38', '#86522a', '#683e1e', '#4a2a12'],
  mane: ['#8a5a3a', '#6a3e24', '#4e2a16', '#36190c', '#220e06'],
  muzzle: ['#f4dcc4', '#e4c0a0', '#c89a7a', '#a87a5a', '#80583e'],
  hoof: ['#7a7a84', '#5a5a64', '#42424a', '#2c2c32', '#1a1a1e'],
  cloth: ['#7a96e8', '#4a6ad0', '#3048a8', '#203080', '#141e58'],
  saddle: ['#ff8a6a', '#e8503a', '#c0322a', '#8a1c16', '#5a0e0a'],
  gold: ['#fff4b0', '#ffd84a', '#e8aa20', '#b07a10', '#7a5008'],
  leather: ['#8a5a3a', '#6a3e24', '#4a2a16', '#341c0e', '#220e06'],
};
// 5-tone painter helpers on top of ridePainter: light comes from the top front (up and to the right)
function shadeTone(ramp, nx, ny) {
  const l = -ny * 0.85 + nx * 0.35; // -1 .. 1
  return ramp[l > 0.62 ? 0 : l > 0.2 ? 1 : l > -0.25 ? 2 : l > -0.62 ? 3 : 4];
}
function ell5(P, cx, cy, rx, ry, ramp) {
  for (let j = Math.floor(cy - ry); j <= Math.ceil(cy + ry); j++)
    for (let i = Math.floor(cx - rx); i <= Math.ceil(cx + rx); i++) {
      const dx = (i + 0.5 - cx) / rx,
        dy = (j + 0.5 - cy) / ry;
      if (dx * dx + dy * dy <= 1) P.m.set(i + ',' + j, shadeTone(ramp, dx, dy));
    }
}
function poly5(P, pts, ramp, nx = 0, ny = 0) {
  // shaded by height inside the shape plus a fixed tilt (nx, ny)
  const ys = pts.map((p) => p[1]),
    xs = pts.map((p) => p[0]),
    y0 = Math.min(...ys),
    y1 = Math.max(...ys);
  for (let j = Math.floor(y0); j <= Math.ceil(y1); j++)
    for (let i = Math.floor(Math.min(...xs)); i <= Math.ceil(Math.max(...xs)); i++) {
      const x = i + 0.5,
        y = j + 0.5;
      let inside = false;
      for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
        const [xa, ya] = pts[a],
          [xb, yb] = pts[b];
        if (ya > y !== yb > y && x < ((xb - xa) * (y - ya)) / (yb - ya) + xa) inside = !inside;
      }
      if (inside) P.m.set(i + ',' + j, shadeTone(ramp, nx, ((y - y0) / Math.max(1, y1 - y0)) * 2 - 1 + ny));
    }
}
// a leg: thigh / forearm, then cannon, fetlock and hoof, each a few px; a = swing (radians), bend at the knee
function leg5(P, hx, hy, a, bend, ramp, len = 13) {
  const k1 = len * 0.48,
    k2 = len * 0.52,
    kx = hx + Math.sin(a) * k1,
    ky = hy + Math.cos(a) * k1,
    fx = kx + Math.sin(a + bend) * k2,
    fy = Math.min(-2, ky + Math.cos(a + bend) * k2);
  // upper leg: thick, lit on its front edge
  for (let s = 0; s <= 1; s += 0.08) {
    const x = hx + (kx - hx) * s,
      y = hy + (ky - hy) * s,
      w = 3.4 - s * 1.2;
    for (let d = -w / 2; d <= w / 2; d += 0.5) P.m.set(Math.floor(x + d) + ',' + Math.floor(y), ramp[d > w / 4 ? 1 : d < -w / 4 ? 3 : 2]);
  }
  // lower leg: thin cannon, a knob at the fetlock
  for (let s = 0; s <= 1; s += 0.08) {
    const x = kx + (fx - kx) * s,
      y = ky + (fy - ky) * s;
    P.m.set(Math.floor(x) + ',' + Math.floor(y), ramp[2]);
    P.m.set(Math.floor(x + 1) + ',' + Math.floor(y), ramp[1]);
  }
  P.m.set(Math.floor(kx) + ',' + Math.floor(ky), ramp[3]); // knee
  P.m.set(Math.floor(fx - 1) + ',' + Math.floor(fy), ramp[3]); // fetlock
  // hoof
  for (let i = -1; i <= 2; i++) for (let j = 0; j <= 1; j++) P.m.set(Math.floor(fx + i) + ',' + Math.floor(fy + 1 + j), HC.hoof[j ? 3 : i > 0 ? 1 : 2]);
}
function paintHorse(state, f) {
  const B = ridePainter(1),
    F = ridePainter(1),
    bob = state === 'walk' ? [0, -1, 0, -1][f] : state === 'air' ? -1 : 0,
    nod = state === 'walk' ? [0, 1, 0, -1][f] * 0.6 : state === 'idle' ? [0, 0, 0.6, 0][f] : 0,
    y = (v) => v + bob;
  // legs: trot angles per frame (near front, far front, near back, far back); tucked in the air
  const T = [[0.42, -0.28, -0.36, 0.3], [0.12, 0.08, -0.08, 0.06], [-0.3, 0.42, 0.3, -0.36], [0.06, 0.12, 0.06, -0.08]],
    A = state === 'walk' ? T[f] : state === 'air' ? [0.8, 0.6, -0.7, -0.5] : [0.04, -0.03, -0.03, 0.04],
    bend = (a, front) => (state === 'air' ? (front ? 1.3 : -1.1) : Math.max(0, front ? a : -a) * 1.2 * (front ? 1 : -1));
  // ---- back layer: far legs, tail ----
  leg5(B, 12, y(-14), A[1], bend(A[1], true), HC.far);
  leg5(B, -9, y(-14), A[3], bend(A[3], false), HC.far);
  const sw = state === 'idle' ? [0, 1, 1.5, 1][f] : state === 'walk' ? 2 + (f % 2) : 3;
  poly5(B, [[-14, y(-22)], [-17, y(-21)], [-21 - sw, y(-14)], [-22 - sw * 1.2, y(-6)], [-19 - sw, y(-4)], [-17 - sw * 0.5, y(-10)], [-14, y(-17)]], HC.mane, -0.3, 0);
  // ---- front layer ----
  leg5(F, 14, y(-14), A[0], bend(A[0], true), HC.coat);
  leg5(F, -7, y(-14), A[2], bend(A[2], false), HC.coat);
  // body: barrel, chest and haunch, a light rim along the back, darker belly
  ell5(F, 1, y(-19), 14, 7, HC.coat);
  ell5(F, -9, y(-20), 7.5, 7.5, HC.coat); // haunch
  ell5(F, 11, y(-19), 6.5, 6.5, HC.coat); // chest
  for (let i = -12; i <= 9; i++) F.m.set(i + ',' + Math.floor(y(-26) + (Math.abs(i + 2) > 9 ? 1 : 0)), HC.coat[0]); // back highlight
  // neck: arched, rising forward
  poly5(F, [[9, y(-24)], [16, y(-23)], [21, y(-32 + nod)], [22, y(-38 + nod)], [17, y(-41 + nod)], [12, y(-33)]], HC.coat, 0.3, -0.2);
  // head: skull, cheek, long face down to the muzzle
  ell5(F, 20.5, y(-38 + nod), 4.5, 3.6, HC.coat); // skull / cheek
  poly5(F, [[19, y(-41 + nod)], [24, y(-40 + nod)], [29, y(-35 + nod)], [28, y(-32 + nod)], [22, y(-33 + nod)]], HC.coat, 0.4, -0.1);
  ell5(F, 27.5, y(-33.5 + nod), 2.8, 2.2, HC.muzzle); // muzzle
  F.m.set('29,' + Math.floor(y(-34 + nod)), '#3a2214'); // nostril
  F.m.set('26,' + Math.floor(y(-32 + nod)), '#5a3220'); // mouth
  // ears
  poly5(F, [[19, y(-41 + nod)], [19.5, y(-45 + nod)], [21.5, y(-41 + nod)]], HC.coat, 0.2, -0.3);
  poly5(F, [[17.5, y(-41 + nod)], [17.5, y(-44 + nod)], [19, y(-41 + nod)]], HC.far, 0, 0);
  // eye with a glint
  F.m.set('22,' + Math.floor(y(-38 + nod)), '#140a06');
  F.m.set('23,' + Math.floor(y(-38 + nod)), '#140a06');
  F.m.set('22,' + Math.floor(y(-39 + nod)), '#ffffff');
  // mane: one flowing band along the crest of the neck (dark under, lighter strands on top), and a forelock
  for (let k = 0; k <= 20; k++) {
    const t = k / 20,
      mx = 9.5 + t * 10.5,
      my = y(-27 - t * 14 + nod * t);
    for (let d = 0; d < 3; d++) {
      const col = d === 0 ? HC.mane[1] : d === 1 ? HC.mane[2] : HC.mane[3];
      F.m.set(Math.floor(mx - d * 0.8 - 0.6) + ',' + Math.floor(my + d * 0.6), col);
    }
    if (k % 4 === 1) F.m.set(Math.floor(mx - 0.4) + ',' + Math.floor(my - 1), HC.mane[0]); // a light strand tip
  }
  poly5(F, [[19, y(-42 + nod)], [21, y(-41 + nod)], [21.5, y(-38.5 + nod)], [20, y(-39 + nod)]], HC.mane, 0.2, -0.2); // forelock
  // bridle and reins
  for (const [a, b] of [[21, -39], [23, -37], [25, -35], [26, -34]]) F.m.set(a + ',' + Math.floor(y(b + nod)), HC.leather[2]);
  for (const [a, b] of [[24, -36], [24, -35]]) F.m.set(a + ',' + Math.floor(y(b + nod)), HC.gold[1]);
  // the rein: an unbroken line from the bit back towards the rider's hands
  for (let k = 0; k <= 36; k++) {
    const t = k / 36;
    F.m.set(Math.floor(25 - t * 17) + ',' + Math.floor(y(-34.5 + nod * (1 - t) + t * 6)), HC.leather[3]);
  }
  // saddle: dark leather with a gold rim, a girth strap round the belly, a stirrup
  poly5(F, [[-7, y(-29)], [-5, y(-27.5)], [5, y(-27.5)], [8, y(-30)], [8.5, y(-25.5)], [-7.5, y(-25)]], HC.leather, 0, -0.3);
  for (let i = -6; i <= 7; i++) F.m.set(i + ',' + Math.floor(y(-25)), HC.gold[i % 2 ? 1 : 2]);
  for (let k = 0; k < 11; k++) F.m.set('1,' + Math.floor(y(-24 + k)), HC.leather[2]); // girth
  for (const [a2, b2] of [[-1, -19], [0, -19], [-1, -18], [0, -18], [-1, -17]]) F.m.set(a2 + ',' + Math.floor(y(b2)), HC.gold[1]); // stirrup
  return { back: B.m, front: F.m, bob };
}
// the Red Car: the first truck design (owner: "yung car kanina goods na yon"), same drawing and size
const CAR = { red: ['#ff6a52', '#d8282a', '#8a1014'], dark: ['#5a0c10', '#3a080a', '#24050a'], grey: ['#e0e4ea', '#9aa0ad', '#5a606e'], tire: ['#3a3a44', '#22222a', '#121216'], glass: ['#c8ecff', '#8ac8f0', '#4a8ac0'], seat: ['#4a3a30', '#2e241e', '#1a1410'] };
function paintCar(state, f) {
  const B = ridePainter(0.484),
    F = ridePainter(0.484),
    shake = state === 'idle' ? [0, -0.5, 0, 0][f] : state === 'walk' ? [0, -0.5, 0, -0.5][f] : 0,
    drop = state === 'air' ? 1.5 : 0,
    y = (v) => v + shake;
  B.rect(-12, y(-31), -8, y(-20), CAR.seat);
  B.rect(-13, y(-32), -7, y(-30), CAR.seat);
  F.rect(-30, y(-20), 31, y(-8), CAR.red);
  F.rect(-12, y(-27), 10, y(-20), CAR.red); // the door by the seat, up to the rider's hip (small size)
  F.rect(-12, y(-28), 10, y(-27), CAR.grey);
  F.rect(10, y(-24), 29, y(-20), CAR.red);
  F.rect(-30, y(-24), -12, y(-20), CAR.red);
  F.rect(-30, y(-25), -12, y(-24), CAR.grey);
  F.rect(-30, y(-15), 31, y(-14), ['#ffffff', '#ffffff', '#e0e0e8']);
  F.rect(4, y(-17), 7, y(-16), CAR.dark);
  F.poly([[9, y(-24)], [12, y(-24)], [10, y(-37)], [7, y(-37)]], CAR.glass);
  F.line(9, y(-24), 7, y(-37), 1.4, CAR.grey);
  F.line(12, y(-24), 10, y(-37), 1.4, CAR.grey);
  F.line(7, y(-37), 10, y(-37), 1.4, CAR.grey);
  F.rect(27, y(-20), 30, y(-17), ['#fff6c0', '#ffd23f', '#d8a010']);
  F.rect(-31, y(-20), -29, y(-17), ['#ff8a8a', '#e01e1e', '#8a0a0a']);
  F.rect(30, y(-12), 33, y(-8), CAR.grey);
  F.rect(-33, y(-12), -30, y(-8), CAR.grey);
  for (const wx of [-18, 18]) {
    F.ell(wx, -6 + drop, 8, 8, CAR.dark);
    F.ell(wx, -6 + drop, 6.5, 6.5, CAR.tire);
    F.ell(wx, -6 + drop, 3.4, 3.4, CAR.grey);
    const a = (state === 'walk' ? f : 0) * (Math.PI / 6);
    for (let k = 0; k < 3; k++) {
      const t = a + (k * Math.PI * 2) / 3;
      F.px(wx + Math.cos(t) * 2.4, -6 + drop + Math.sin(t) * 2.4, CAR.grey[2]);
    }
    F.px(wx, -6 + drop, '#ffffff');
  }
  F.clearGround();
  if (state === 'walk') {
    const r = 1.5 + (f % 2);
    F.ell(-36 - f * 2, -9 - f, r, r, ['#e8e8ee', '#c8c8d2', '#9a9aa8']);
  }
  return { back: B.m, front: F.m, bob: shake };
}
const TRUCK = {
  red: ['#ff6a52', '#dc2a2a', '#8e1014'],
  dark: ['#5a0c10', '#3a080a', '#24050a'],
  grey: ['#f0f2f6', '#a8aebb', '#5e6472'],
  tire: ['#3e3e48', '#24242c', '#121216'],
  glass: ['#d8f2ff', '#9ad0f4', '#5492c6'],
  seat: ['#4a3a30', '#2e241e', '#1a1410'],
  gold: ['#fff0a0', '#f0c040', '#b07a10'],
};
// the Fire Truck (owner: "malaki yung harapan"): a BIG tall cab at the front with a side window, a light bar on its
// roof flashing red / blue, a grille and headlights; the rider sits in the open seat behind it; a long ladder runs
// over everything from the back to the cab roof; a hose reel and equipment box at the back.
function paintTruck(state, f) {
  const B = ridePainter(0.484),
    F = ridePainter(0.484),
    shake = state === 'idle' ? [0, -0.5, 0, 0][f] : state === 'walk' ? [0, -0.5, 0, -0.5][f] : 0,
    drop = state === 'air' ? 1 : 0,
    y = (v) => v + shake,
    blink = f % 2;
  // back layer: seat back, the long ladder (rear post -> cab roof), the equipment box
  B.rect(-12, y(-29), -8, y(-20), TRUCK.seat);
  B.rect(-29, y(-27), -12, y(-21), TRUCK.red);
  B.rect(-27, y(-44), -25, y(-27), TRUCK.grey); // rear post
  for (const ly of [-46, -43]) B.rect(-30, y(ly), 26, y(ly + 1.2), TRUCK.grey); // ladder rails
  for (let lx = -29; lx <= 25; lx += 3) B.rect(lx, y(-46), lx + 1, y(-42), TRUCK.grey); // rungs
  // body behind the cab: lower part, stripe, trim
  F.rect(-29, y(-21), 14, y(-6), TRUCK.red);
  F.rect(-12, y(-27), 14, y(-21), TRUCK.red); // the side panel by the seat (up to the rider's hip)
  F.rect(-12, y(-28), 14, y(-27), TRUCK.grey);
  F.rect(-29, y(-14), 32, y(-12.6), ['#ffffff', '#ffffff', '#e0e0e8']);
  F.rect(-29, y(-9), 32, y(-7.8), ['#ffd23f', '#f0b020', '#b07a10']);
  // the BIG cab: a tall box, rounded at the top front
  F.poly([[13, y(-6)], [13, y(-38)], [26, y(-38)], [30, y(-34)], [32, y(-28)], [32, y(-6)]], TRUCK.red);
  F.rect(13, y(-14), 32, y(-12.6), ['#ffffff', '#ffffff', '#e0e0e8']); // stripe over the cab too
  F.rect(13, y(-9), 32, y(-7.8), ['#ffd23f', '#f0b020', '#b07a10']);
  // side window with a frame, and the front windscreen edge
  F.poly([[16, y(-35)], [25, y(-35)], [28, y(-32)], [29, y(-26)], [16, y(-26)]], TRUCK.glass);
  F.line(16, y(-35), 25, y(-35), 1, TRUCK.grey);
  F.line(16, y(-26), 29, y(-26), 1, TRUCK.grey);
  F.line(16, y(-35), 16, y(-26), 1, TRUCK.grey);
  F.line(20, y(-34), 22, y(-28), 0.8, ['#ffffff', '#ffffff', '#ffffff']); // a shine on the glass
  F.rect(15, y(-23), 18, y(-22), TRUCK.dark); // door handle
  F.line(13.5, y(-25), 13.5, y(-8), 0.6, TRUCK.dark); // door line
  F.ell(22, y(-18.5), 2.6, 2.6, TRUCK.gold); // badge
  F.px(22, y(-19), '#dc2a2a');
  F.rect(29, y(-31), 31, y(-27), TRUCK.grey); // mirror
  // light bar on the cab roof
  F.rect(15, y(-40), 27, y(-38), TRUCK.grey);
  F.rect(15.5, y(-42), 20.6, y(-40), blink ? ['#ff8a8a', '#ff2a2a', '#a00a0a'] : ['#7a2a2a', '#5a1414', '#3a0a0a']);
  F.rect(21.4, y(-42), 26.5, y(-40), blink ? ['#2a3a7a', '#141e5a', '#0a103a'] : ['#8ac0ff', '#2a7aff', '#0a3aa0']);
  // front: grille, headlights, bumpers; back light; hose reel
  F.rect(30, y(-22), 33, y(-11), TRUCK.grey);
  for (let gy = -21; gy <= -12; gy += 2) F.rect(31, y(gy), 33, y(gy + 0.8), ['#5e6472', '#5e6472', '#5e6472']);
  F.rect(30, y(-25), 33, y(-22.5), ['#fff6c0', '#ffd23f', '#d8a010']);
  F.rect(31, y(-9), 35, y(-6), TRUCK.grey);
  F.rect(-32, y(-9), -29, y(-6), TRUCK.grey);
  F.rect(-30, y(-20), -28.5, y(-17), ['#ff8a8a', '#e01e1e', '#8a0a0a']);
  F.ell(-20, y(-16.5), 3.6, 3.6, TRUCK.grey);
  F.ell(-20, y(-16.5), 2, 2, ['#e8c040', '#c89a20', '#8a6008']);
  F.rect(-11, y(-6), 11, y(-2.5), TRUCK.dark); // chassis under the seat (hides the rider's feet)
  // wheels: a big one under the cab, one at the back
  for (const [wx, wr] of [[-17, 5.5], [22, 6.2]]) {
    F.ell(wx, -wr + drop, wr + 1.5, wr + 1.5, TRUCK.dark);
    F.ell(wx, -wr + drop, wr, wr, TRUCK.tire);
    F.ell(wx, -wr + drop, wr * 0.5, wr * 0.5, TRUCK.grey);
    const a = (state === 'walk' ? f : 0) * (Math.PI / 6);
    for (let k = 0; k < 3; k++) {
      const t = a + (k * Math.PI * 2) / 3;
      F.px(wx + Math.cos(t) * wr * 0.36, -wr + drop + Math.sin(t) * wr * 0.36, TRUCK.grey[2]);
    }
  }
  F.clearGround();
  return { back: B.m, front: F.m, bob: shake };
}
// the Harvester (owner: "pang harvest na truck, kulay green"): a green farm machine with a spinning reel at the front
// (the part that cuts the trees), a big tractor wheel at the back, a small one in front, an exhaust stack, a roll bar
// behind the seat, yellow trim. Driving past a ripe tree harvests it (rideHarvest below).
const HARV = {
  green: ['#8ae05a', '#46a83a', '#226a1e'],
  dark: ['#1e4a16', '#14320e', '#0a1e08'],
  yel: ['#fff080', '#f4c02a', '#b07a10'],
  grey: ['#f0f2f6', '#a8aebb', '#5e6472'],
  tire: ['#3e3e48', '#24242c', '#121216'],
  seat: ['#4a3a30', '#2e241e', '#1a1410'],
};
function paintHarvester(state, f) {
  const B = ridePainter(0.484),
    F = ridePainter(0.484),
    shake = state === 'idle' ? [0, -0.5, 0, 0][f] : state === 'walk' ? [0, -0.6, 0, -0.6][f] : 0,
    drop = state === 'air' ? 1 : 0,
    y = (v) => v + shake,
    spin = (state === 'walk' ? f : state === 'idle' ? f * 0.25 : 0) * (Math.PI / 4);
  // back layer: seat back and the roll bar
  B.rect(-12, y(-30), -8, y(-20), HARV.seat);
  B.line(-14, y(-20), -14, y(-40), 2, HARV.yel);
  B.line(-14, y(-40), -4, y(-40), 2, HARV.yel);
  B.line(-4, y(-40), -4, y(-30), 2, HARV.yel);
  // body
  F.rect(-28, y(-21), 12, y(-7), HARV.green);
  F.rect(-12, y(-27), 12, y(-21), HARV.green); // the side panel by the seat
  F.rect(-12, y(-28), 12, y(-27), HARV.yel);
  F.rect(-28, y(-25), -14, y(-21), HARV.green); // grain bin at the back
  F.rect(-28, y(-26), -14, y(-25), HARV.yel);
  F.rect(10, y(-23), 24, y(-8), HARV.green); // engine hood
  for (let gx = 12; gx <= 22; gx += 3) F.rect(gx, y(-20), gx + 1.4, y(-11), HARV.dark); // vents
  F.rect(-28, y(-12), 24, y(-10.6), HARV.yel); // yellow stripe
  F.rect(-28, y(-8.5), 24, y(-7), HARV.dark);
  // exhaust stack with a cap, smoke when driving
  F.rect(16, y(-34), 18.6, y(-23), HARV.grey);
  F.rect(15.4, y(-35.5), 19.2, y(-34), HARV.dark);
  if (state === 'walk') {
    const r = 1.6 + (f % 2) * 0.8;
    F.ell(16 - f * 1.5, y(-38 - f * 1.8), r, r, ['#f0f0f4', '#c8c8d2', '#9a9aa8']);
  }
  // the reel at the front: a yellow frame and a spinning wheel of bats, teeth along the bottom
  F.rect(24, y(-22), 27, y(-5), HARV.yel);
  F.ell(34, y(-13), 9.5, 9.5, HARV.dark);
  F.ell(34, y(-13), 8, 8, HARV.yel);
  F.ell(34, y(-13), 5.6, 5.6, HARV.green);
  for (let k = 0; k < 4; k++) {
    const t = spin + (k * Math.PI) / 2;
    F.line(34, y(-13), 34 + Math.cos(t) * 8.6, y(-13 + Math.sin(t) * 8.6), 2.2, HARV.grey);
  }
  F.ell(34, y(-13), 1.8, 1.8, HARV.grey);
  for (let tx = 25; tx <= 43; tx += 3.5) F.poly([[tx, y(-3.5)], [tx + 1.75, y(-0.5)], [tx + 3.5, y(-3.5)]], HARV.grey);
  F.rect(25, y(-4.5), 44, y(-3.5), HARV.grey);
  // wheels: a big tractor wheel at the back (lugs on the tyre), a small one in front
  for (const [wx, wr] of [[-17, 8.5], [14, 5.2]]) {
    F.ell(wx, -wr + drop, wr + 1.4, wr + 1.4, HARV.dark);
    F.ell(wx, -wr + drop, wr, wr, HARV.tire);
    F.ell(wx, -wr + drop, wr * 0.55, wr * 0.55, HARV.yel);
    F.ell(wx, -wr + drop, wr * 0.22, wr * 0.22, HARV.grey);
    const n = wr > 6 ? 8 : 5,
      a = (state === 'walk' ? f : 0) * (Math.PI / n);
    for (let k = 0; k < n; k++) {
      const t = a + (k * Math.PI * 2) / n;
      F.px(wx + Math.cos(t) * (wr - 0.6), -wr + drop + Math.sin(t) * (wr - 0.6), HARV.dark[0]);
    }
  }
  F.rect(-11, y(-6), 8, y(-2.5), HARV.dark); // under the seat
  F.clearGround();
  return { back: B.m, front: F.m, bob: shake };
}
// the Leaf Glider (owner's picture, Nov 4 2026: art-source/rides/leaf_glider_source.png; only the green leaf kept, the
// petals / wisps under it removed, cut to 56 x 21 pixels with its own outline: leaf_glider_cut.png). A crescent: the
// tips curl up, the rider's feet stand in the dip of its top edge (row LEAF_FEET), the leaf drawn over them.
const LEAF_MAP = [
    '.a....................................................a.',
    'ac...................................................aca',
    'adaa.................................................ada',
    'adea................................................acda',
    'adeecaa..........................................aaaeeda',
    'aaeeeeeaa.................................aaaaa..aeeeeaa',
    '.abeeffbba.....aaaaaaa....aaaaabaa.......acedcaaaeeedba.',
    '.abeefeddaa...aacddcaa....abdcddaa.......acddceeeedddb..',
    '..abeefffcbaaacddeedbaaaaadeeedccdaa..aaaadceeffeeddca..',
    '...adefffeddcdddeffdddccdceeeeeeeedcaaccddeffffeccdba...',
    '...baddfffeddffffffffddcdcdddeeeeedcaadcdefffffeddcab...',
    '....bbeeeeeeeefffffffddeeddddeeedcdeeeffeeeefffedbaa....',
    '.....aeeeeeeeeeeeeffffffeddcfffedddeeeffeeeeeeddcaa.....',
    '......addeeeeeeeeeefffffeeeffffffeeeeeeeeeeeeedda.......',
    '......ababdcddeeeeeeefefffffffeeeeeeeedddddddccaa.......',
    '......baaacccccddeeeefeeffffffeeeeeeeeddddddbaa.........',
    '.........aaaccdddeeeeeeeeeeeeeeeffeddddddcbabaa.........',
    '............aaaddeeeeeeeeeeeeeeeffecddccbbaa............',
    '............aabdcdccccccccccccdddddcdcdaaa..............',
    '..............aaaaaccccccccccccccdccaaaa................',
    '...................aaaaaaaaaaaaaaaaaa...................',
  ],
  // (owner, Nov 4 2026, build i: red with orange, was green #282b00 #3c4001 #787e01 #7b8301 #a3ba08 #cbe21c)
  LEAF_PAL = { a: '#3a0808', b: '#5e0e0c', c: '#a01c16', d: '#b8261a', e: '#e23a22', f: '#ff8a24' },
  // the other leaf colours (owner, Nov 9 2026): green = the leaf's own first colours, yellow = golden autumn
  LEAF_PALS = {
    green: { a: '#282b00', b: '#3c4001', c: '#787e01', d: '#7b8301', e: '#a3ba08', f: '#cbe21c' },
    yellow: { a: '#3a2800', b: '#6a4a02', c: '#b07e06', d: '#c8920a', e: '#f2c21c', f: '#ffe866' },
  },
  LEAFR = {
    feet: 11.5, // the rider's soles are this many leaf pixels under the top of the picture (half the shoe is covered)
    hover: 7, // world px between the ground and the leaf's bottom (owner, Nov 22 2026 h: "a bit higher", was 3; the Cloud Ride follows it)
    bob: 2.2, // world px up and down while floating (owner, Dec 16 2026: "sa rides pati cloud ring, medyo mabilis at taas-baba ng konti yung paglipad, wag masyadong mabilis, sakto lang"), was 0.7
    bobMs: 260,
    // the trail (owner, Nov 4 2026, later): HIS petals from the picture (PETAL_MAPS), red, orange or the glider's
    // green, coming out of the FEET now and then, 1, 2 or 3 at a time; they swing, blow backwards, fade with distance
    gap: [[0.2, 0.5], [0.12, 0.38]], // seconds between bursts standing / moving
    max: 40, // at most per player
    far: 90, // world px from the rider where a trail leaf has faded out completely
    carry: 0.9, // share of the rider's own speed a petal starts with, so it follows him a while before falling behind
    drag: 0.6, // how fast the air takes that speed away (per second)
    fadeFrom: 0.62, // (owner: the effect was hard to see) fully solid until this share of `far`, then it fades
    long: 1.25, // (owner) the glider drawn this much longer than tall (its height, so the feet, unchanged)
    life: [2.8, 3.8], // seconds (long enough to get far away; they fade by distance, not by time)
    idleLife: [0.9, 1.6], // seconds: standing still, the petals round the glider fade out in this time
    speed: [14, 30], // world px a second backwards
    front: 0.45, // share of petals drawn over the glider
    px: 0.58, // world px per petal pixel (the glider's own pixel size, so they are as big as in his picture)
    // petal tones 0 (outline) .. 3 (lightest)
    cols: [
      ['#6a0a0c', '#a8141a', '#e0302a', '#ff6a4a'], // red
      ['#7a2a04', '#c8480a', '#f47a14', '#ffb030'], // orange
      ['#282b00', '#787e01', '#a3ba08', '#cbe21c'], // green (the glider's first colour)
    ],
  };
// the owner's petals, cut from his picture (art-source/rides/leaf_glider_source.png, the red / orange ones round the
// leaf; the wisps and specks left out) at the picture's own pixel size, each pixel a tone 0-3
const LEAF_BITS = {},
  LEAF_TRAILS = new Map();
const PETAL_MAPS = [
  ['00.............', '0100...........', '.022100........', '..03221........', '..0222210......', '..01222220.....', '...022222200...', '...022222220...', '....02222222000', '....001221000..', '......00000....', '......0000.....'],
  ['00000..........', '0111100........', '.0222111.......', '.022222210.....', '..022222210....', '..0122222211...', '...01222222100.', '....01122211100', '.....000000....', '......00001....'],
  ['.........11...', '........021111', '.......1223321', '......12233321', '....123233331.', '..12333233320.', '.11333212111..', '.1333310110...', '12221110......', '111...........'],
  ['.......11....', '..13211211...', '1123331221...', '13333333221..', '.13333333321.', '..1233332221.', '....111111111', '....111111...'],
  ['.......101', '......110.', '.....1210.', '...01221..', '...12220..', '..022220..', '.1222210..', '0122210...', '..0000....', '..000.....'],
  ['000......', '0210.....', '022211...', '.1222211.', '.12222210', '..111110.', '...0000..'],
  ['...111.', '..13331', '.133331', '.13331.', '.3331..', '1111...'],
  ['2222...', '23332..', '23333..', '.233322', '..22222'],
  ['...111', '..1231', '.1331.', '1121..', '0111..'],
  ['....1', '...11', '.0221', '12210', '000..'],
  ['...11.', '112311', '.1321.', '..11..'],
  ['010.', '121.', '.120', '..00'],
];
// one petal in a colour (cached)
function leafBit(n, col) {
  const k = n + ':' + col;
  if (LEAF_BITS[k]) return LEAF_BITS[k];
  const C = LEAFR.cols[col],
    rows = PETAL_MAPS[n],
    cv = document.createElement('canvas');
  cv.width = Math.max(...rows.map((r) => r.length));
  cv.height = rows.length;
  const x = cv.getContext('2d');
  rows.forEach((row, j) =>
    [...row].forEach((ch, i) => {
      if (ch === '.') return;
      x.fillStyle = C[+ch];
      x.fillRect(i, j, 1, 1);
    }),
  );
  return (LEAF_BITS[k] = cv);
}
// (owner, Nov 19 2026) no outline on the Leaf Glider: the outline-colour pixels (`ol`) on the edge of a map (touching
// see-through, 8 neighbours) are taken off the leaf and its petals
function mapNoOutline(rows, ol) {
  const at = (i, j) => (j >= 0 && j < rows.length && i >= 0 && i < rows[j].length ? rows[j][i] : '.');
  return rows.map((row, j) =>
    [...row]
      .map((ch, i) => {
        if (ch !== ol) return ch;
        for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if ((a || b) && at(i + a, j + b) === '.') return '.';
        return ch;
      })
      .join(''),
  );
}
const LEAF_MAP_CLEAN = mapNoOutline(LEAF_MAP, 'a');
for (let n = 0; n < PETAL_MAPS.length; n++) PETAL_MAPS[n] = mapNoOutline(PETAL_MAPS[n], '0');
function paintLeaf(state, f, r) {
  const F = ridePainter(1);
  F.map(LEAF_MAP_CLEAN, -LEAF_MAP[0].length / 2, -LEAF_MAP.length, (r && LEAF_PALS[r.pal]) || LEAF_PAL);
  return { back: new Map(), front: F.m, bob: 0 };
}
// the trail of one character (in world px, so the leaves stay where they came out while he
// glides away); stepped while drawing, so every player's trail moves on every screen
function leafTrail(c, r, face, fy) {
  // (the local player is drawn from a new object every frame, so the trail is kept by player id / name)
  const key = c.id || 'n:' + (c.name || ''),
    T = LEAF_TRAILS.get(key) || LEAF_TRAILS.set(key, { list: [], t: now, next: 0, px: null, vx: 0 }).get(key),
    dt = Math.max(0, Math.min(0.05, (now - T.t) / 1000)),
    moving = !!c.walking || c.ground === false,
    cx = c.x + c.w / 2,
    rnd = Math.random;
  T.t = now;
  // the rider's speed (from how far he moved; other players have no speed of their own here), smoothed; a jump of
  // more than 40 px (door, respawn) isn't speed
  if (T.px !== null && dt > 0 && Math.abs(cx - T.px) < 40) T.vx += ((cx - T.px) / dt - T.vx) * Math.min(1, dt * 10);
  else T.vx = 0;
  T.px = cx;
  // a burst of 1, 2 or 3 petals, then a random wait. Gliding: out of the feet, blowing out BEHIND only (owner: never
  // to the front). Standing still (owner): around the glider, floating up a little and fading away
  T.next -= dt;
  if (T.next <= 0) {
    const G = LEAFR.gap[moving ? 1 : 0],
      n = 1 + Math.floor(rnd() * 3),
      half = (LEAF_MAP[0].length / 2) * r.cell * LEAFR.long; // half the glider's length
    T.next = G[0] + rnd() * (G[1] - G[0]);
    for (let q = 0; q < n; q++) {
      if (T.list.length >= LEAFR.max) T.list.shift();
      const sp = LEAFR.speed[0] + rnd() * (LEAFR.speed[1] - LEAFR.speed[0]),
        side = Math.floor(rnd() * 3) - 1, // idle (owner): left end, middle or right end of the glider, at random
        p = {
          age: -q * 0.06, // a burst comes out one right after the other
          size: Math.floor(rnd() * PETAL_MAPS.length), // which petal (they are all different shapes and sizes)
          col: Math.floor(rnd() * LEAFR.cols.length),
          lf: Math.floor(rnd() * 15), // (owner, Nov 5 2026) which of HIS autumn leaves (autumn.js FALL_LEAF_BOX), random
          fl: rnd() < 0.5 ? -1 : 1, // mirrored or not
          fr: rnd() < LEAFR.front, // drawn OVER the glider (owner: some must overlap the ride itself), else behind it
          sw: 3 + rnd() * 4, // swing speed (radians a second)
          ph: rnd() * Math.PI * 2,
          spin: (rnd() - 0.5) * 1.2,
        };
      if (moving)
        Object.assign(p, {
          x: cx - face * (3 + rnd() * 3), // just behind the feet
          y: fy - rnd() * 2,
          own: -face * sp * (0.8 + q * 0.15), // its own speed backwards (the rider's speed is added while stepping)
          vx: 0,
          vy: -3 - rnd() * 9,
          life: LEAFR.life[0] + rnd() * (LEAFR.life[1] - LEAFR.life[0]),
          amp: 1 + rnd() * 2, // swing size (world px), small so a petal never swings out in front
        });
      else
        Object.assign(p, {
          idle: true,
          x: cx + side * half * 0.72 + (rnd() - 0.5) * half * 0.5, // round that part of the glider
          y: fy - 1 + rnd() * 5, // round its top and sides
          own: 0,
          vx: side ? side * (2 + rnd() * 7) : (rnd() - 0.5) * 8, // drifting a little outwards (the middle: either way)
          vy: -4 - rnd() * 8, // and up
          life: LEAFR.idleLife[0] + rnd() * (LEAFR.idleLife[1] - LEAFR.idleLife[0]),
          amp: 1 + rnd() * 2.5,
        });
      T.list.push(p);
    }
  }
  for (const p of T.list) {
    p.age += dt;
    if (p.age < 0) continue; // not out yet
    if (p.idle) {
      p.vx *= 1 - dt * 1.2;
      p.vy *= 1 - dt * 1.2;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      continue;
    }
    // the rider's CURRENT speed, less and less of it as the petal gets older, plus its own speed backwards: it can
    // never get ahead of him, and when he stops it simply drifts back (no more petals flying on past him)
    p.own *= 1 - dt * 0.35;
    p.vy += dt * 7; // slowly sinking
    p.x += (T.vx * LEAFR.carry * Math.exp(-LEAFR.drag * p.age) + p.own) * dt;
    p.y += p.vy * dt;
  }
  T.list = T.list.filter((p) => p.age < p.life);
  return T.list;
}
function drawLeafTrail(c, ox, oy, list, alpha, front) {
  const cx = c.x + c.w / 2,
    cy = c.y + c.h;
  g.save();
  g.imageSmoothingEnabled = false;
  const base = g.getTransform();
  for (const p of list) {
    if (p.age < 0 || !!p.fr !== front) continue;
    const s = Math.sin(p.age * p.sw + p.ph),
      x = p.x + s * p.amp, // the swing, side to side
      y = p.y + Math.cos(p.age * p.sw * 2 + p.ph) * p.amp * 0.35,
      d = Math.hypot(x - cx, (y - cy) * 1.2),
      a = p.idle
        ? Math.min(1, p.age / 0.12) * Math.min(1, ((p.life - p.age) / p.life) * 1.6) // idle: fades out as it floats away
        : Math.min(1, p.age / 0.05) * Math.max(0, Math.min(1, (LEAFR.far - d) / (LEAFR.far * (1 - LEAFR.fadeFrom)))) * Math.min(1, (p.life - p.age) / 0.3);
    if (a <= 0.02) continue;
    const im = leafBit(p.size, p.col),
      k = LEAFR.px * Z;
    g.globalAlpha = alpha * a;
    g.setTransform(base);
    g.translate(Math.round(ox + x * Z), Math.round(oy + y * Z));
    g.rotate(s * 0.7 + p.spin * p.age);
    const flip = p.fl * (Math.cos(p.age * p.sw * 0.7 + p.ph) < -0.6 ? -1 : 1); // flips over now and then, like a falling leaf
    // (owner, Nov 5 2026: "the leaf ride's leaves like the ones I sent, random, but as big as they were") one of his
    // autumn leaves (autumn.js), scaled so its longest side is the petal's longest side: same sizes as before
    const fb = typeof FALL_LEAF_BOX !== 'undefined' && FALL_LEAF_BOX[p.lf % FALL_LEAF_BOX.length],
      fim = fb && IMG.autumn_fall_leaves;
    if (fim && fim.width) {
      const q = (Math.max(im.width, im.height) * k) / Math.max(fb[2], fb[3]);
      g.scale(flip, 1);
      g.imageSmoothingEnabled = true;
      g.drawImage(fim, fb[0], fb[1], fb[2], fb[3], (-fb[2] / 2) * q, (-fb[3] / 2) * q, fb[2] * q, fb[3] * q);
      g.imageSmoothingEnabled = false;
    } else {
      g.scale(k * flip, k);
      g.drawImage(im, -im.width / 2, -im.height / 2);
    }
  }
  g.restore();
}
// (owner, Nov 23 2026: "leaves going round and round horizontally, like an infinite loop, the long autumn leaf, three
// colours") leaves flying an ∞ loop lying flat round the glider: x = A sin t, depth = B sin 2t, so they cross in the
// middle and pass in FRONT of the rider on one half and BEHIND him on the other. The leaf is his long oval autumn leaf
// (fall_leaves.png box 2) recoloured red / orange / yellow by brightness; each points along the way it flies.
const LEAF_ORBIT = {
  box: [132, 0, 63, 74], // the long leaf in assets/autumn/fall_leaves.png
  n: 6, // leaves on the loop (the three colours twice)
  ms: 3200, // one trip round the ∞
  A: 27, // world px from the middle to each end of the loop
  B: 12, // world px of depth (shown squashed: up = behind, down = in front)
  up: 7, // world px above the soles where the loop lies
  len: 9, // world px, the leaf's long side
  // dark -> light, by the original leaf's brightness
  ramps: [
    ['#4a0406', '#8e0e12', '#d8261e', '#ff5a3a', '#ff9a7a'], // red
    null, // orange: his own colours
    ['#5a3a00', '#a87404', '#f0b412', '#ffe048', '#fff6a8'], // yellow
  ],
  pics: null,
};
function leafOrbitPics() {
  const L = LEAF_ORBIT,
    im = IMG.autumn_fall_leaves;
  if (L.pics) return L.pics;
  if (!im || !im.width) return null;
  const [bx, by, bw, bh] = L.box;
  L.pics = L.ramps.map((ramp) => {
    const cv = document.createElement('canvas');
    cv.width = bw;
    cv.height = bh;
    const x = cv.getContext('2d');
    x.drawImage(im, bx, by, bw, bh, 0, 0, bw, bh);
    if (!ramp) return cv;
    const d = x.getImageData(0, 0, bw, bh),
      p = d.data,
      R = ramp.map((h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
    for (let i = 0; i < p.length; i += 4) {
      if (!p[i + 3]) continue;
      const v = Math.min(0.999, (0.5 * p[i] + 0.4 * p[i + 1] + 0.1 * p[i + 2]) / 255) * (R.length - 1),
        k = Math.floor(v),
        f = v - k;
      for (let ch = 0; ch < 3; ch++) p[i + ch] = Math.round(R[k][ch] + (R[k + 1][ch] - R[k][ch]) * f);
    }
    x.putImageData(d, 0, 0);
    return cv;
  });
  return L.pics;
}
// (owner, Nov 23 2026 later: "they come along when going left / right; they should only face where he is going, going
// left just left, and be left behind") standing still: the ∞ loop. Gliding: the loop lets go: its leaves (and a new
// one every `gap` s) all point the way he glides, drift a little that way much slower than him, so they fall behind
// and fade (world px: they stay where they were let go). Stopping: the loop fades back in.
const LEAF_ORBITS = new Map();
Object.assign(LEAF_ORBIT, { gap: 0.16, life: 1.1, fwd: 0.25 /* share of his speed a loose leaf keeps */, fade: 5 /* loop in / out a second */ });
function leafOrbitStep(c, fy, face) {
  const L = LEAF_ORBIT,
    key = c.id || 'n:' + (c.name || ''),
    O = LEAF_ORBITS.get(key) || LEAF_ORBITS.set(key, { t: now, m: 0, loose: [], next: 0, k: 0, was: false }).get(key),
    dt = Math.max(0, Math.min(0.05, (now - O.t) / 1000)),
    T = LEAF_TRAILS.get(key),
    vx = T ? T.vx : 0,
    moving = Math.abs(vx) > 25,
    cx = c.x + c.w / 2,
    cy = fy - L.up;
  O.t = now;
  if (moving && !O.was) {
    // let go of the loop where it is now
    for (const p of leafOrbitSpots(c, cx, cy)) O.loose.push({ x: p.x, y: p.y, col: p.col, dir: face, vx: vx * L.fwd, vy: (Math.random() - 0.5) * 6, age: 0, sz: p.sz, fr: p.depth >= 0 });
  }
  O.was = moving;
  O.m += ((moving ? 1 : 0) - O.m) * Math.min(1, dt * L.fade);
  if (moving) {
    O.next -= dt;
    if (O.next <= 0) {
      O.next = L.gap;
      O.loose.push({ x: cx + (Math.random() - 0.5) * L.A * 1.2, y: cy + (Math.random() - 0.5) * L.B, col: O.k++ % 3, dir: face, vx: vx * L.fwd, vy: (Math.random() - 0.5) * 6, age: 0, sz: 0.85 + Math.random() * 0.25, fr: Math.random() < 0.5 });
    }
  }
  for (const p of O.loose) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 1 - dt * 1.5;
  }
  O.loose = O.loose.filter((p) => p.age < L.life).slice(-30);
  return O;
}
// where the loop's leaves are now (world px)
function leafOrbitSpots(c, cx, cy) {
  const L = LEAF_ORBIT,
    T0 = ((now + (c.blink || 0) * 7) / L.ms) * Math.PI * 2,
    out = [];
  for (let i = 0; i < L.n; i++) {
    const t = T0 + (i / L.n) * Math.PI * 2,
      depth = Math.sin(2 * t);
    out.push({ x: cx + L.A * Math.sin(t), y: cy + L.B * 0.5 * depth, depth, col: i % 3, sz: 0.85 + 0.15 * depth, ang: Math.atan2(L.B * Math.cos(2 * t), L.A * Math.cos(t)) });
  }
  return out;
}
// front = true: the leaves on the near half (drawn over the rider), false: the far half
function drawLeafOrbit(c, ox, oy, fy, alpha, front, face) {
  const L = LEAF_ORBIT,
    pics = leafOrbitPics();
  if (!pics) return;
  const O = front ? LEAF_ORBITS.get(c.id || 'n:' + (c.name || '')) : leafOrbitStep(c, fy, face);
  if (!O) return;
  const cx = c.x + c.w / 2,
    cy = fy - L.up,
    [, , bw, bh] = L.box,
    k = (L.len / Math.hypot(bw, bh)) * 1.15 * Z; // the leaf lies diagonally in its box: its long side ~ the diagonal
  const leaf = (x, y, ang, sz, col, a) => {
    g.save();
    g.globalAlpha *= a;
    g.translate(Math.round(ox + x * Z), Math.round(oy + y * Z));
    g.rotate(ang + Math.PI / 4); // his leaf points to the top right in the picture
    g.scale(k * sz, k * sz);
    g.drawImage(pics[col], -bw / 2, -bh / 2);
    g.restore();
  };
  g.save();
  g.imageSmoothingEnabled = false;
  g.globalAlpha *= alpha;
  const la = 1 - O.m;
  if (la > 0.02) for (const p of leafOrbitSpots(c, cx, cy)) if (p.depth >= 0 === front) leaf(p.x, p.y, p.ang, p.sz, p.col, la);
  // the loose ones: pointing the way he glides (a little tilt from their drift), fading at the end
  for (const p of O.loose) {
    if (p.fr !== front) continue;
    const a = Math.min(1, p.age / 0.08) * Math.min(1, (L.life - p.age) / (L.life * 0.6));
    leaf(p.x, p.y, (p.dir < 0 ? Math.PI : 0) + Math.sin(p.age * 6 + p.x) * 0.25, p.sz, p.col, a);
  }
  g.restore();
}
// riding the Leaf Glider: the trail behind, the rider STANDING (no walk / jump poses, nothing cut off), the leaf over
// his feet
function drawLeafRider(c, ox, oy, r) {
  const pic = ridePic(r, 'idle', 0),
    face = c.face || 1,
    bob = Math.sin((now + (c.blink || 0)) / LEAFR.bobMs) * LEAFR.bob,
    rise = LEAFR.hover + (LEAF_MAP.length - LEAFR.feet) * r.cell + bob, // world px the soles go up
    fy = c.y + c.h + FOOT_SINK - rise, // the rider's soles: the petals come out here
    eq = c.equipped;
  let alpha = 1;
  if (c.hurt > 0 && Math.floor(now / 80) % 2) alpha = 0.55;
  if (c.spawnT > 0) alpha *= 1 - c.spawnT / SPAWN_FADE;
  if (typeof drawPetOf === 'function') drawPetOf(c, ox, oy, 'big');
  // shadow on the ground
  const X = Math.round(ox + (c.x + c.w / 2) * Z),
    Yg = Math.round(oy + (c.y + c.h + FOOT_SINK) * Z);
  g.save();
  g.globalAlpha = 0.2 * alpha;
  g.fillStyle = '#000';
  g.beginPath();
  g.ellipse(X, Yg, 24 * r.cell * LEAFR.long * Z, 1.6 * Z, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
  const trail = leafTrail(c, r, face, fy);
  drawLeafTrail(c, ox, oy, trail, alpha, false); // the petals behind the glider
  drawLeafOrbit(c, ox, oy, fy, alpha, false, face); // the far half of the ∞ loop (and steps it)
  // the rider, standing still on the leaf
  const walking = c.walking,
    ground = c.ground;
  c.equipped = { ...eq, pet: null };
  c.rideBase = eq;
  c.realGround = ground; // (the real one, for the Autumn Wings' jump beat: autumn.js)
  c.walking = false;
  // (owner, Nov 5 2026: "on a ride the character must jump too, the ride stays") c.ground is left as it is, so in
  // the air the rider uses the jumping pictures (jump.js) while the leaf / clouds stay under him
  let res;
  try {
    res = rideStanding(c, ox, oy - rise * Z);
  } finally {
    c.equipped = eq;
    c.walking = walking;
    c.ground = ground;
    delete c.realGround;
    delete c.rideBase;
  }
  // the leaf, over his feet
  g.save();
  g.imageSmoothingEnabled = false;
  g.globalAlpha *= alpha;
  g.translate(X, Math.round(oy + (c.y + c.h + FOOT_SINK - LEAFR.hover - bob) * Z));
  g.scale(face * r.cell * LEAFR.long * Z, r.cell * Z);
  g.drawImage(pic.front, -RIDE_AX, -RIDE_AY);
  g.restore();
  drawLeafTrail(c, ox, oy, trail, alpha, true); // and the ones over it
  drawLeafOrbit(c, ox, oy, fy, alpha, true, face); // the near half, over rider and leaf
  rideArmsNow(oy); // the arm with the weapon, over the leaf
  if (typeof drawPetOf === 'function') drawPetOf(c, ox, oy, 'small');
  return res;
}
// ---------- the Cloud Ride (owner, Nov 4 2026) ----------
// (owner, after a few looks) no big cloud: puffs over the rider's feet (four in the middle, two big ones left and right,
// two a little smaller under them, and smaller ones further out so the ride is long), each staying in place and turning on the spot. A small puff behind them turns too and, moving,
// leaves copies of itself one after another (a trail) that fade as the rider gets away. Standing still, little
// clouds pop up round the ride and fade.
// (owner, his recording: the puffs must look like the game's own breaking smoke, but WHITE) each puff is the smoke's
// pixel cloud (render.js `puffSprite`: lobes lit from the top left, dither, dark rim) in a white shade added to SMOKE
// (`CLOUD_SHADE`); copies and pop-ups fade by opacity only (the smoke's dither holes looked ugly turned).
const CLOUD_RAMP = ['#ffffff', '#f3f6ff', '#dde4fa', '#b8c2ea', '#8f9ad0'],
  CLOUD_SHADE = SMOKE.push(['#b4bdd8', '#dfe4f2', '#fbfcff']) - 1, // white smoke (dark, mid, light)
  CLOUDR = {
    // (owner: "not going round like that, each one just turns on the spot") the puffs stay in place and each one
    // turns round its own middle: [x (world px from the rider's middle, + = the way he faces), y (from the puffs'
    // middle, + = down), size (world px, even), seconds a turn (- = the other way)]; two big ones left / right of the
    // feet, two a little smaller under them, all drawn over the feet
    // [..., opacity: 1 = solid, else it breathes between this and solid]
    // (owner: "a bit small, add clouds left and right so it is longer") the outer ones first (drawn under the inner)
    puffs: [
      [-13, 0.5, 11, -2.7, 0.75],
      [13, 0.5, 11, 2.3, 1],
      // (owner: "add 2 at the middle bottom, just offset") under the middle, one a little left and lower than the other
      [-4.5, 3.5, 9, 2.5, 1],
      [2.5, 4.5, 8, -2.3, 0.8],
      [-6.5, -1, 14, 2.6, 1],
      [6.5, -1, 12, -2.9, 0.62],
      [-3, 3, 11, -2.2, 0.7],
      [3.5, 3, 10, 2.4, 1],
    ],
    up: -3, // world px the puffs' middle is under the soles (less than 0: over them, so they hide the feet)
    // (owner: "as high as the Leaf Glider") the soles as high as on the leaf (LEAFR.hover + the leaf under the feet,
    // ~8.5 px); every puff keeps its bottom `gap` px over the ground (its y is held at hover - gap - size / 2 at most)
    hover: LEAFR.hover + (LEAF_MAP.length - LEAFR.feet) * RIDE_BY_ID.ride_leaf.cell,
    gap: 3,
    bob: 2.2, // world px up and down while floating (Dec 16 2026, was 1)
    bobMs: 260,
    // a small puff behind the feet, also turning on the spot; moving, it leaves copies one after another (a trail)
    tiny: 9, // its size (world px)
    tinyX: 18, // world px behind the rider's middle
    tinyY: 1, // world px under the puffs' middle
    tinyTurn: 1.2, // seconds a turn
    every: 0.045, // moving: a copy of it is left behind this often (seconds)
    far: 70, // world px from the rider where a left copy has faded out completely
    life: 1.4, // seconds a left copy lasts at most
    drift: 6, // world px a second a left copy drifts further back
    max: 40,
    // (owner: "idle, add clouds that appear and fade") standing still, little clouds pop up round the ride
    pop: [0.18, 0.4], // seconds between them
    popLife: [0.8, 1.2],
    popSize: [6, 10],
    popW: 22, // world px either side of the rider's middle
    // (owner: "they fade ONE at a time and grow again somewhere else; the others don't fade until that one is back",
    // later: "idle too") one puff fades out, then grows in at a new spot near its home, then the next one
    // (the front end's small hopping puff was tried and REMOVED on the owner's word: no puff at the front end)
    // (the back end's small puff, looping away and back in, was tried and REMOVED too: no small end puffs)
    swapOut: 0.3, // seconds fading out
    swapIn: 0.28, // seconds growing in at the new spot
    // (owner: "random spots, not fixed, but still under there") a new spot is anywhere in this box under the rider
    // (world px from his middle / the puffs' middle), the best of a few random tries: far from the other puffs, and
    // only where the feet (`feetPts`) stay covered by some puff
    swapX: 14,
    swapY: -2, // (the lowest a spot goes: see `gap`)
    feetPts: [[-3, -1], [3, -1], [0, 1]],
  },
  CLOUD_FX = new Map();
// the shop / bag icon: the four puffs (left and right big, two smaller at the bottom)
function paintCloud() {
  const F = ridePainter(1);
  ell5(F, -15, -11, 5.2, 4.2, CLOUD_RAMP);
  ell5(F, 15, -11, 5.2, 4.2, CLOUD_RAMP);
  ell5(F, -8, -13, 6.5, 5, CLOUD_RAMP);
  ell5(F, 8, -13, 6.5, 5, CLOUD_RAMP);
  ell5(F, -4, -7, 5.2, 4, CLOUD_RAMP);
  ell5(F, 4, -6, 5.2, 4, CLOUD_RAMP);
  return { back: new Map(), front: F.m, bob: 0 };
}
// (owner, Nov 22 2026: "do the Cloud Ring with this smoke too: they appear and fade at the feet, about 4, each in a
// different spot, at the feet only") the Cloud Ride is now `CLOUD_SMOKE.n` puffs of his break smoke picture (actions.js
// BREAK_PUFF_PX / IMG.break_puff) over the rider's feet: each fades in, stays, fades out while slowly turning like the
// break smoke, then comes back at a new random spot in the box at the feet; they are out of step so about 4 always
// show. (The old turning white clouds, the trail and the idle pop-ups are no longer drawn; CLOUDR keeps the hover.)
const CLOUD_SMOKE = {
  n: 5, // puffs at once (one of them is usually fading, so about 4 show)
  life: [0.9, 1.4], // seconds each puff lives
  fadeIn: 0.25, // of its life
  fadeOut: 0.35,
  x: 10, // world px either side of the rider's middle
  y: [-3, 2], // world px from the soles (+ = down)
  size: [0.7, 1.1], // x his size
  rot: [0.8, 2], // rad / s turning
  // (owner, Nov 22 2026: "the ones that appear must be LEFT BEHIND when he moves, like the Phantom Ring, but further
  // apart") moving (ground or air), every `gap` world px a puff is left on that spot at his feet: it never moves, keeps
  // turning slowly, and fades out over `trailLife` seconds. (The Phantom Ring leaves a copy every 15 px.)
  gap: 26,
  trailLife: [1, 1.4],
  trailSize: [0.6, 0.95], // x his size
  trailX: 4, // world px of randomness round the feet
  trailMax: 8,
};
function cloudPuffs(c, face, fy) {
  const key = c.id || 'n:' + (c.name || ''),
    S = CLOUD_FX.get(key) || CLOUD_FX.set(key, { t: now, ps: [], trail: [], lx: null, ly: null }).get(key),
    dt = Math.max(0, Math.min(0.05, (now - S.t) / 1000)),
    cx = c.x + c.w / 2,
    rnd = Math.random,
    R = (a) => a[0] + rnd() * (a[1] - a[0]),
    Q = CLOUD_SMOKE,
    out = [];
  S.t = now;
  const fresh = (age = 0) => ({ age, life: R(Q.life), x: (rnd() * 2 - 1) * Q.x, y: R(Q.y), k: R(Q.size), r0: rnd() * Math.PI * 2, rot: (rnd() < 0.5 ? -1 : 1) * R(Q.rot), f: rnd() < 0.5 });
  while (S.ps.length < Q.n) {
    const p = fresh();
    p.age = (S.ps.length / Q.n) * p.life; // out of step
    S.ps.push(p);
  }
  // the trail: puffs left where he was, fixed in the world (drawn behind him)
  const lx = cx,
    ly = fy,
    moved = S.lx === null ? 0 : Math.hypot(lx - S.lx, ly - S.ly);
  if (S.lx === null || moved > 200) {
    // first frame, or a door / respawn: start from here
    S.lx = lx;
    S.ly = ly;
  } else if (moved >= Q.gap) {
    S.lx = lx;
    S.ly = ly;
    S.trail.push({ t: now, life: R(Q.trailLife), x: lx + (rnd() * 2 - 1) * Q.trailX, y: ly + R(Q.y), k: R(Q.trailSize), r0: rnd() * Math.PI * 2, rot: (rnd() < 0.5 ? -1 : 1) * R(Q.rot), f: rnd() < 0.5 });
    while (S.trail.length > Q.trailMax) S.trail.shift();
  }
  S.trail = S.trail.filter((p) => now - p.t < p.life * 1000);
  for (const p of S.trail) {
    const age = (now - p.t) / 1000,
      u = age / p.life;
    out.push({ img: true, x: p.x, y: p.y, k: p.k * (1 + 0.15 * u), a: 0.9 * (1 - u) * (1 - u * 0.3), r: p.r0 + p.rot * age, f: p.f, back: true });
  }
  S.ps.forEach((p, k) => {
    p.age += dt;
    if (p.age >= p.life) S.ps[k] = p = fresh(); // back at a new spot
    const u = p.age / p.life,
      a = u < Q.fadeIn ? u / Q.fadeIn : u > 1 - Q.fadeOut ? (1 - u) / Q.fadeOut : 1;
    out.push({ img: true, x: cx + face * p.x, y: fy + p.y, k: p.k * (0.85 + 0.15 * Math.min(1, u / Q.fadeIn)), a, r: p.r0 + p.rot * p.age, f: p.f, back: false });
  });
  return out;
}
// (owner: "some clouds looked ugly: make them ONE cloud, only in different sizes, some see-through") every puff is the
// same cloud: puffSprite's look 0 (a big body + three bumps, render.js) painted here in the white shade, its bumps
// turned round the middle by one of CLOUD_STEPS angles while the light stays at the top left, so a turning puff is
// clean pixel art at every angle (turning the finished picture gave ragged spikes); cached per size and angle
const CLOUD_STEPS = 24,
  CLOUD_TURNED = new Map(),
  CLOUD_LOBES = (() => {
    let seed = 13; // = puffSprite's look 0
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647),
      L = [[0.5, 0.56, 0.36]];
    for (let k = 0; k < 3; k++) {
      const a = -Math.PI / 2 + (k - 1) * 1.05 + (rnd() - 0.5) * 0.5;
      L.push([0.5 + Math.cos(a) * 0.2, 0.52 + Math.sin(a) * 0.2, 0.2 + rnd() * 0.08]);
    }
    return L;
  })();
function cloudTurned(D, r) {
  const st = ((Math.round((r / (Math.PI * 2)) * CLOUD_STEPS) % CLOUD_STEPS) + CLOUD_STEPS) % CLOUD_STEPS,
    key = D + ':' + st;
  let c = CLOUD_TURNED.get(key);
  if (c) return c;
  const a = (st / CLOUD_STEPS) * Math.PI * 2,
    co = Math.cos(a),
    si = Math.sin(a),
    lobes = CLOUD_LOBES.map(([x, y, r2]) => [0.5 + (x - 0.5) * co - (y - 0.5) * si, 0.5 + (x - 0.5) * si + (y - 0.5) * co, r2]),
    [dark, mid, light] = SMOKE[CLOUD_SHADE].map(hexRGB),
    tones = [dark.map((v) => Math.round(v * 0.72)), dark, mid, light, light.map((v) => Math.min(255, v + 22))];
  c = document.createElement('canvas');
  c.width = c.height = D;
  const x = c.getContext('2d'),
    img = x.createImageData(D, D),
    px = img.data,
    sample = (sx, sy) => {
      let best = null;
      for (const [lx, ly, lr] of lobes) {
        const dx = sx / D - lx,
          dy = sy / D - ly,
          d = Math.hypot(dx, dy) / lr;
        if (d <= 1 && (!best || d - 1 < best.k)) best = { k: d - 1, nx: dx / lr, ny: dy / lr, d };
      }
      return best;
    };
  for (let j = 0; j < D; j++)
    for (let i = 0; i < D; i++) {
      const s = sample(i + 0.5, j + 0.5);
      if (!s) continue;
      const b = BAYER4[(j & 3) * 4 + (i & 3)] / 16,
        lit = -(s.nx * 0.62 + s.ny * 0.78) * 0.8 + (1 - s.d) * 0.55;
      let t = lit * 2.2 + 1.6 + (b - 0.5) * 0.6;
      if (!sample(i + 0.5, j + 1.5) || (!sample(i + 1.5, j + 0.5) && s.ny > -0.2)) t = 0; // dark rim bottom / right
      const tone = tones[Math.max(0, Math.min(4, Math.round(t)))],
        k = (j * D + i) * 4;
      px[k] = tone[0];
      px[k + 1] = tone[1];
      px[k + 2] = tone[2];
      px[k + 3] = 255;
    }
  x.putImageData(img, 0, 0);
  if (CLOUD_TURNED.size > 1500) CLOUD_TURNED.clear();
  CLOUD_TURNED.set(key, c);
  return c;
}
function drawCloudPuffs(ox, oy, list, alpha, back) {
  g.save();
  g.imageSmoothingEnabled = false;
  for (const p of list) {
    if (p.back !== back || p.a <= 0.02) continue;
    if (p.img) {
      // the owner's smoke picture (cloudPuffs), turned round its middle
      const im = IMG.break_puff;
      if (!im || !im.width) continue;
      const q = p.k * BREAK_PUFF_PX * Z;
      g.globalAlpha = alpha * p.a;
      g.save();
      g.translate(Math.round(ox + p.x * Z), Math.round(oy + p.y * Z));
      g.rotate(p.r);
      if (p.f) g.scale(-1, 1);
      g.drawImage(im, (-im.width * q) / 2, (-im.height * q) / 2, im.width * q, im.height * q);
      g.restore();
      continue;
    }
    // size in world px in steps of 2, so the pixels stay crisp (like drawSmoke); turned round its own middle
    const D = Math.max(4, Math.round((p.n * p.k) / 2) * 2),
      im = cloudTurned(D, p.r || 0),
      w = im.width * Z;
    g.globalAlpha = alpha * p.a;
    g.drawImage(im, Math.round(ox + p.x * Z - w / 2), Math.round(oy + p.y * Z - w / 2), w, w);
  }
  g.restore();
}
// riding the Cloud Ride: the far puffs and the trail behind, the rider STANDING over the ring, the near puffs over
// his feet
function drawCloudRider(c, ox, oy, r) {
  const face = c.face || 1,
    bob = Math.sin((now + (c.blink || 0)) / CLOUDR.bobMs) * CLOUDR.bob,
    rise = CLOUDR.hover + bob,
    fy = c.y + c.h + FOOT_SINK - rise, // the rider's soles
    eq = c.equipped;
  let alpha = 1;
  if (c.hurt > 0 && Math.floor(now / 80) % 2) alpha = 0.55;
  if (c.spawnT > 0) alpha *= 1 - c.spawnT / SPAWN_FADE;
  if (typeof drawPetOf === 'function') drawPetOf(c, ox, oy, 'big');
  const X = Math.round(ox + (c.x + c.w / 2) * Z),
    Yg = Math.round(oy + (c.y + c.h + FOOT_SINK) * Z);
  g.save();
  g.globalAlpha = 0.14 * alpha;
  g.fillStyle = '#1a2050';
  g.beginPath();
  g.ellipse(X, Yg, 22 * Z, 1.5 * Z, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
  const puffs = cloudPuffs(c, face, fy);
  drawCloudPuffs(ox, oy, puffs, alpha, true);
  const walking = c.walking,
    ground = c.ground;
  c.equipped = { ...eq, pet: null };
  c.rideBase = eq;
  c.realGround = ground; // (the real one, for the Autumn Wings' jump beat: autumn.js)
  c.walking = false;
  // (owner, Nov 5 2026: "on a ride the character must jump too, the ride stays") c.ground is left as it is, so in
  // the air the rider uses the jumping pictures (jump.js) while the leaf / clouds stay under him
  let res;
  try {
    res = rideStanding(c, ox, oy - rise * Z);
  } finally {
    c.equipped = eq;
    c.walking = walking;
    c.ground = ground;
    delete c.realGround;
    delete c.rideBase;
  }
  drawCloudPuffs(ox, oy, puffs, alpha, false);
  rideArmsNow(oy); // the arm with the weapon, over the clouds
  if (typeof drawPetOf === 'function') drawPetOf(c, ox, oy, 'small');
  return res;
}
// ---------- Sultan's Flying Carpet (owner, Nov 8 2026) ----------
// The owner's 4 frames (art-source/rides/flying_carpet_source.png, cut by flying_carpet_cut.py to the art's own pixels:
// assets/rides/flying_carpet.png, 4 frames of CARPET.fw x CARPET.fh side by side, the woven body's middle on row 14).
// You STAND on it like the Leaf Glider: the rider whole, the carpet over the soles, rippling through the frames.
A.ride_carpet = 'assets/rides/flying_carpet.png';
const CARPET = {
  fw: 132, // one frame (picture px)
  fh: 27,
  frames: 4,
  px: 0.34, // world px per picture px (~45 world px long)
  feet: 14, // picture row the soles stand on: the body's middle (rows 8-20). (owner: "the feet in the middle of the
  // carpet, the character OVER the carpet") the carpet is drawn first, the rider over it
  bottom: 20, // picture row of the body's underside
  hover: 8, // world px between the ground and the body's underside (owner, Nov 22 2026 h: "a bit higher", was 4)
  bob: 2.2, // world px up and down while floating (Dec 16 2026, was 1.1)
  bobMs: 260,
  ms: [130, 85], // ms a frame standing / moving (it ripples faster when you go)
};
function carpetIcon() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const draw = () => {
    const im = IMG.ride_carpet;
    if (!im || !im.width) return setTimeout(draw, 300);
    const x = c.getContext('2d'),
      s = 62 / CARPET.fw;
    x.imageSmoothingEnabled = false;
    x.drawImage(im, 0, 0, CARPET.fw, CARPET.fh, 1, Math.round((64 - CARPET.fh * s) / 2), 62, Math.round(CARPET.fh * s));
  };
  draw();
  return c;
}
SHOP_ICON.ride_carpet = carpetIcon;
function drawCarpetRider(c, ox, oy, r) {
  const face = c.face || 1,
    moving = !!c.walking || c.ground === false,
    t = now + (c.blink || 0),
    f = Math.floor(t / CARPET.ms[moving ? 1 : 0]) % CARPET.frames,
    bob = Math.sin(t / CARPET.bobMs) * CARPET.bob,
    under = CARPET.hover + bob, // world px from the ground to the carpet's underside
    rise = under + (CARPET.bottom - CARPET.feet) * CARPET.px, // world px the soles go up
    eq = c.equipped;
  let alpha = 1;
  if (c.hurt > 0 && Math.floor(now / 80) % 2) alpha = 0.55;
  if (c.spawnT > 0) alpha *= 1 - c.spawnT / SPAWN_FADE;
  if (typeof drawPetOf === 'function') drawPetOf(c, ox, oy, 'big');
  const X = Math.round(ox + (c.x + c.w / 2) * Z),
    Yg = Math.round(oy + (c.y + c.h + FOOT_SINK) * Z);
  // shadow on the ground
  g.save();
  g.globalAlpha = 0.2 * alpha;
  g.fillStyle = '#000';
  g.beginPath();
  g.ellipse(X, Yg, (CARPET.fw / 2) * CARPET.px * 0.8 * Z, 1.6 * Z, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
  // the carpet, under the rider
  const im = IMG.ride_carpet;
  if (im && im.width) {
    g.save();
    g.imageSmoothingEnabled = false;
    g.globalAlpha *= alpha;
    g.translate(X, Math.round(Yg - under * Z));
    g.scale(face * CARPET.px * Z, CARPET.px * Z);
    g.drawImage(im, f * CARPET.fw, 0, CARPET.fw, CARPET.fh, -CARPET.fw / 2, -CARPET.bottom, CARPET.fw, CARPET.fh);
    g.restore();
  }
  // the rider, standing on it, over it (jumping pictures in the air, like the Leaf Glider)
  const walking = c.walking,
    ground = c.ground;
  c.equipped = { ...eq, pet: null };
  c.rideBase = eq;
  c.realGround = ground;
  c.walking = false;
  // (owner, Nov 8 2026: "jumping on the carpet he should just stay idle, not the jumping look") on the carpet the rider
  // keeps the standing picture in the air too
  c.ground = true;
  let res;
  try {
    res = rideStanding(c, ox, oy - rise * Z);
  } finally {
    c.equipped = eq;
    c.walking = walking;
    c.ground = ground;
    delete c.realGround;
    delete c.rideBase;
  }
  rideArmsNow(oy); // the arm with the weapon
  if (typeof drawPetOf === 'function') drawPetOf(c, ox, oy, 'small');
  return res;
}
// (Dec 16 2026) the floating rides (Leaf Gliders, Carpet, Cloud Ride, Hover / Blaze Skateboards) are 0.15 faster than
// before (owner: "medyo mabilis, sakto lang") and bob 2.2 world px up and down (was ~1)
const RIDE_PAINT = { horse: paintHorse, car: paintCar, truck: paintTruck, harvester: paintHarvester, leaf: paintLeaf, cloud: paintCloud, carpet: () => ({ back: new Map(), front: new Map(), bob: 0 }) };
const RIDE_PICS = {};
function ridePic(r, state, f) {
  const k = r.id + ':' + state + ':' + f;
  if (RIDE_PICS[k]) return RIDE_PICS[k];
  const p = RIDE_PAINT[r.kind](state, f, r);
  return (RIDE_PICS[k] = { back: rideCanvas(p.back, r.ol), front: rideCanvas(p.front, r.ol), bob: p.bob });
}
function rideIcon(id) {
  const r = RIDE_BY_ID[id],
    p = ridePic(r, 'idle', 0),
    c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  x.imageSmoothingEnabled = false;
  // the drawn part only (both layers), fitted and centred, whole pixels
  let x0 = 1e9,
    y0 = 1e9,
    x1 = -1,
    y1 = -1;
  for (const L of [p.back, p.front]) {
    const d = L.getContext('2d').getImageData(0, 0, L.width, L.height).data;
    for (let i = 3; i < d.length; i += 4)
      if (d[i]) {
        const px = ((i - 3) / 4) % L.width,
          py = ((i - 3) / 4 / L.width) | 0;
        x0 = Math.min(x0, px);
        y0 = Math.min(y0, py);
        x1 = Math.max(x1, px);
        y1 = Math.max(y1, py);
      }
  }
  if (x1 < 0) return c;
  const w = x1 - x0 + 1,
    h = y1 - y0 + 1,
    s = Math.max(1, Math.floor(62 / Math.max(w, h)));
  for (const L of [p.back, p.front]) x.drawImage(L, x0, y0, w, h, Math.floor((64 - w * s) / 2), Math.floor((64 - h * s) / 2), w * s, h * s);
  return c;
}

// ---------- riding ----------
function rideOf(c) {
  const id = c && rideIdOf(c.equipped),
    r = id && RIDE_BY_ID[id];
  if (!r || c.portrait || c.dead || c.rest) return null;
  // (owner, Dec 6 2026) wearing the Giant Ring the giant is drawn, whatever ride is worn (giant.js)
  if (typeof giantOn === 'function' && giantOn(c)) return null;
  if (typeof swimPose === 'function' && inWater(c)) return null;
  return r;
}
function rideState(c, r) {
  const air = c.ground === false,
    walk = !air && !!c.walking;
  const st = air ? 'air' : walk ? 'walk' : 'idle',
    ms = st === 'walk' ? (r.kind === 'horse' ? 110 : 75) : st === 'air' ? 110 : r.kind === 'truck' ? 260 : 320;
  return { st, f: Math.floor((now + (c.blink || 0)) / ms) % (st === 'air' ? 2 : 4) };
}
function drawRideLayer(c, ox, oy, r, pic, layer) {
  const X = Math.round(ox + (c.x + c.w / 2) * Z),
    Y = Math.round(oy + (c.y + c.h + FOOT_SINK) * Z),
    R = RIDE_RES,
    k = (r.cell / R) * Z;
  g.save();
  g.imageSmoothingEnabled = false;
  if (c.hurt > 0 && Math.floor(now / 80) % 2) g.globalAlpha = 0.55;
  if (c.spawnT > 0) g.globalAlpha *= 1 - c.spawnT / SPAWN_FADE;
  g.translate(X, Y);
  g.scale((c.face || 1) * k, k);
  if (layer === 'back') {
    // a soft shadow on the ground
    g.fillStyle = 'rgba(0,0,0,.22)';
    g.beginPath();
    g.ellipse(0, 0, 16, 2, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.drawImage(layer === 'back' ? pic.back : pic.front, -RIDE_AX * R, -RIDE_AY * R);
  g.restore();
}
// the rider is drawn `lift` higher; the pet stays on the ground (drawn here, around the rider, instead of inside)
const RIDE_BACK_EDGE = -4.1; // world px: the back leg's outer edge (body x 31), right next to the back hand (x 14-30)
const RIDE_HAND_BELOW = 6; // world px under the seat that the back hand may still show
const RIDE_HAND_ROW = 176; // body picture row just under the hanging hands
const rideOldDraw = drawCharacter;
drawCharacter = function (c, ox, oy) {
  const r = rideOf(c);
  if (!r) return rideOldDraw(c, ox, oy);
  if (r.kind === 'leaf') return drawLeafRider(c, ox, oy, r);
  if (r.kind === 'cloud') return drawCloudRider(c, ox, oy, r);
  if (r.kind === 'carpet') return drawCarpetRider(c, ox, oy, r);
  const { st, f } = rideState(c, r),
    pic = ridePic(r, st, f),
    eq = c.equipped,
    lift = (r.lift - pic.bob * r.cell) * Z;
  if (typeof drawPetOf === 'function') drawPetOf(c, ox, oy, 'big');
  drawRideLayer(c, ox, oy, r, pic, 'back');
  let res;
  c.equipped = { ...eq, pet: null };
  c.rideBase = eq; // the real one, so the local player is still known as himself (handfx.js isMeDrawn: /dance, guitar)
  // pass 1 (owner: wings and aura were cut off by the seat): the rider is drawn into a throw-away canvas, except the
  // things behind him (aura, wings, cape: drawBehind) and the aura's lightning (drawAuraFront), which go on the real
  // canvas, uncut; pass 2: the rider again, cut at the seat, without them
  ridePass1(c, ox, oy - lift);
  // (owner: the hand and the held weapon must be IN FRONT of the ride) the ride's front layer goes on now, and the
  // rider over it; only his legs are hidden: everything inside the legs' box below the seat is cut away (even-odd
  // clip), so his arms, hands and whatever he holds stay in front of the ride
  drawRideLayer(c, ox, oy, r, pic, 'front');
  g.save();
  const groundY = oy + (c.y + c.h + FOOT_SINK) * Z,
    seatY = Math.round(groundY + (-r.seat + pic.bob * r.cell) * Z),
    cx = ox + (c.x + c.w / 2) * Z,
    fc = c.face || 1,
    // (owner: the arm and the weapon must lie OVER the ride, whole) the body is cut everywhere below the seat (the
    // free hand goes behind the ride); the arm that holds a tool / weapon is drawn by drawArmWithTool, which in this
    // pass is only noted and drawn afterwards, whole, over the ride
    // (owner, Nov 5 2026: "on every ride the weapon AND the arms must overlap the ride, like the cloud / leaf ride")
    // only the LEGS' box (RIDE_LEGS, world px from the middle) is cut below the seat, so both arms and hands stay
    // in front of the ride
    // (owner, later: "only the back hand: facing right the LEFT hand overlaps, not the right; facing left the other way")
    // so the cut runs from the legs' back edge to the front side: the front hand stays behind the ride
    edge = cx + fc * RIDE_BACK_EDGE * Z,
    lx0 = fc > 0 ? edge : -1e5,
    lx1 = fc > 0 ? 1e5 : edge;
  g.beginPath();
  g.rect(-1e5, -1e5, 2e5, 2e5);
  // the legs' box from the seat down to just under the hands, then the full width below that (the feet, wider than
  // the legs, never show under the ride)
  const handY = Math.round(groundY - lift - CHAR_H * Z + (RIDE_HAND_ROW / FR.h) * CHAR_H * Z);
  // (the horse's seat is low on the rider: his hand hangs below it; the hand row is then measured from the seat)
  const cutY = Math.max(handY, seatY + Math.round(RIDE_HAND_BELOW * Z));
  g.rect(Math.floor(lx0), seatY, Math.ceil(lx1 - lx0), cutY - seatY);
  g.rect(-1e5, cutY, 2e5, 1e5);
  g.clip('evenodd');
  RIDE_PASS = 2;
  // the drop shadow is skipped in this pass too, so the noted arm / weapon has the screen's coordinates
  const busy2 = typeof shadowBusy !== 'undefined' ? shadowBusy : null;
  if (busy2 !== null) shadowBusy = true;
  try {
    res = rideOldDraw(c, ox, oy - lift);
  } finally {
    if (busy2 !== null) shadowBusy = busy2;
    RIDE_PASS = 0;
    g.restore();
    c.equipped = eq;
    delete c.rideBase;
  }
  // the arm holding the tool / weapon, whole, over the ride
  runRideArms();
  // (owner: the scythe's slash vanished while riding) scythes.js notes its slash while shadowBusy is set and only draws
  // it when an un-busy drawCharacter returns; while riding every inner draw is busy, so draw the noted slashes here
  if (typeof scyFxLater !== 'undefined')
    while (scyFxLater.length) {
      const [fx, cc, x, , id] = scyFxLater.shift();
      fx(cc, x, oy, id); // (the screen's oy, not the lifted rider's: the slash reaches the clicked spot)
    }
  // the lightning in front of the body, uncut
  for (const fn of rideFront.splice(0)) fn();
  if (typeof drawPetOf === 'function') drawPetOf(c, ox, oy, 'small');
  return res;
};
// world px the rider's soles are over the ground on his ride (prismtrail.js draws his copies at that height)
function rideRiseOf(c) {
  const r = rideOf(c);
  if (!r) return 0;
  if (r.kind === 'carpet') return CARPET.hover + (CARPET.bottom - CARPET.feet) * CARPET.px;
  if (r.kind === 'leaf') return LEAFR.hover + (LEAF_MAP.length - LEAFR.feet) * r.cell;
  if (r.kind === 'cloud') return CLOUDR.hover;
  return r.lift || 0;
}
// is the local player riding now (not sitting, swimming or dead)
function rideLocal() {
  return !!(RIDE_BY_ID[rideIdOf(equipped)] && !P.dead && !P.rest && !(typeof inWater === 'function' && inWater(P)));
}
// ---------- standing riders (Leaf Glider, Cloud Ride) ----------
// (owner, Nov 4 2026: "the weapon must overlap the ride, the leaf ride too") the rider is drawn whole, then the ride
// over his feet; the arm with its tool / weapon, the bare-fist punch and the laser are NOTED while he is drawn
// (RIDE_LATER, like pass 2 of the seated rides) and drawn after the ride by rideArmsNow. The drop shadow is skipped
// for the rider (shadowBusy, as on every other ride) so the noted transforms are the screen's.
let RIDE_LATER = false;
function rideStanding(c, ox, oy) {
  const busy = typeof shadowBusy !== 'undefined' ? shadowBusy : null;
  if (busy !== null) shadowBusy = true;
  RIDE_LATER = true;
  try {
    return rideOldDraw(c, ox, oy);
  } finally {
    RIDE_LATER = false;
    if (busy !== null) shadowBusy = busy;
  }
}
// the noted arms, drawn now; while they run RIDE_ARMING is set, so a scythe slash made inside one is noted
// (blockybody.js) and drawn after them with the screen's own coordinates
let RIDE_ARMING = false;
function runRideArms() {
  RIDE_ARMING = true;
  try {
    for (const fn of rideArms.splice(0)) fn();
  } finally {
    RIDE_ARMING = false;
  }
}
// oy0: the screen's oy before the rider was lifted, so the slash still flies to the very spot that was clicked
function rideArmsNow(oy0) {
  runRideArms();
  // scythes.js notes its slash while shadowBusy is set: draw it now
  if (typeof scyFxLater !== 'undefined')
    while (scyFxLater.length) {
      const [fx, cc, x, y, id] = scyFxLater.shift();
      fx(cc, x, oy0 === undefined ? y : oy0, id);
    }
}
// ---------- the two passes ----------
let RIDE_PASS = 0,
  RIDE_REAL = null;
const rideFront = [];
let rideScratch = null;
function ridePass1(c, ox, oy) {
  const real = g;
  rideScratch ||= document.createElement('canvas').getContext('2d');
  rideScratch.canvas.width = rideScratch.canvas.height = 2;
  rideScratch.setTransform(real.getTransform());
  rideScratch.globalAlpha = real.globalAlpha;
  RIDE_REAL = real;
  RIDE_PASS = 1;
  g = rideScratch;
  // (owner: on screen the wings / aura landed up and to the left) the drop shadow (shadow.js) draws the character on
  // its own small canvas with moved coordinates; in this pass it is skipped, so the transform here is the screen's
  const busy = typeof shadowBusy !== 'undefined' ? shadowBusy : null;
  if (busy !== null) shadowBusy = true;
  try {
    rideOldDraw(c, ox, oy);
  } finally {
    if (busy !== null) shadowBusy = busy;
    g = real;
    RIDE_PASS = 0;
    RIDE_REAL = null;
  }
}
// run a drawing on the real canvas with the scratch canvas's current transform and see-through
function rideOnReal(fn) {
  const real = RIDE_REAL,
    scratch = g;
  real.save();
  real.setTransform(scratch.getTransform());
  real.globalAlpha = scratch.globalAlpha;
  real.imageSmoothingEnabled = scratch.imageSmoothingEnabled;
  g = real;
  try {
    fn();
  } finally {
    g = scratch;
    real.restore();
  }
}
const rideOldBehind = drawBehind;
drawBehind = function (...a) {
  if (RIDE_PASS === 1) return rideOnReal(() => rideOldBehind(...a));
  if (RIDE_PASS === 2) return;
  return rideOldBehind(...a);
};
// the arm with its tool / weapon (held or swinging): noted in pass 2, drawn after it uncut (see drawCharacter above)
const rideArms = [];
const rideOldArmTool = drawArmWithTool;
drawArmWithTool = function (...a) {
  if (RIDE_PASS === 1) return; // (pass 1 draws only what is behind the body)
  if (RIDE_PASS === 2 || RIDE_LATER) {
    const m = g.getTransform(),
      al = g.globalAlpha,
      sm = g.imageSmoothingEnabled;
    rideArms.push(() => {
      g.save();
      g.setTransform(m);
      g.globalAlpha = al;
      g.imageSmoothingEnabled = sm;
      try {
        rideOldArmTool(...a);
      } finally {
        g.restore();
      }
    });
    return;
  }
  return rideOldArmTool(...a);
};
// (owner, Nov 3 2026: punching on a ride cut the punching hand off at the seat) the bare-fist punch / placing arm
// (drawPunch) and the Laser Eyes beam (drawLaser) are noted in pass 2 like the tool arm and drawn after it, whole,
// over the ride, so a punch looks the same as when standing
function rideLater(old) {
  return function (...a) {
    if (RIDE_PASS === 1) return;
    if (RIDE_PASS === 2 || RIDE_LATER) {
      const m = g.getTransform(),
        al = g.globalAlpha,
        sm = g.imageSmoothingEnabled;
      rideArms.push(() => {
        g.save();
        g.setTransform(m);
        g.globalAlpha = al;
        g.imageSmoothingEnabled = sm;
        try {
          old(...a);
        } finally {
          g.restore();
        }
      });
      return;
    }
    return old(...a);
  };
}
drawPunch = rideLater(drawPunch);
drawLaser = rideLater(drawLaser);
// (Nov 20 2026, owner: "on a ride the sleeve / hand holding the weapon must overlap the ride") the blocky body's FRONT
// sleeve and the tool in its hand (blockybody.js) are noted in pass 2 like the old tool arm and drawn after it, whole,
// over the ride; the back sleeve stays as it was
blockySleeves = ((old, later) =>
  function (c, which, ...r) {
    return which === 'front' ? later(c, which, ...r) : old(c, which, ...r);
  })(blockySleeves, rideLater(blockySleeves));
const rideOldAuraFront = drawAuraFront;
drawAuraFront = function (...a) {
  if (RIDE_PASS === 1) {
    // kept for after pass 2 (it must be in front of the body)
    const m = g.getTransform(),
      al = g.globalAlpha;
    rideFront.push(() => {
      g.save();
      g.setTransform(m);
      g.globalAlpha = al;
      try {
        rideOldAuraFront(...a);
      } finally {
        g.restore();
      }
    });
    return;
  }
  if (RIDE_PASS === 2) return;
  return rideOldAuraFront(...a);
};
// Harvester: every frame you ride it, ripe trees in the tiles you are in (and the one the reel reaches in front)
// are harvested like a punch would (punchTree), only where you may build (canEdit, quiet)
function rideHarvest() {
  const r = RIDE_BY_ID[rideIdOf(equipped)];
  if (!r || !r.harvest || !rideLocal() || typeof trees === 'undefined') return;
  const front = P.face > 0 ? 10 : -10,
    x0 = Math.floor(Math.min(P.x, P.x + front) / TS),
    x1 = Math.floor(Math.max(P.x + P.w, P.x + P.w + front) / TS),
    y0 = Math.floor(P.y / TS),
    y1 = Math.floor((P.y + P.h - 1) / TS);
  for (let ty = y0; ty <= y1; ty++)
    for (let tx = x0; tx <= x1; tx++) {
      if (!inW(tx, ty)) continue;
      const i = at(tx, ty),
        t = trees.get(i);
      if (t && treeProgress(t) >= 1 && canEdit(true, i)) punchTree(tx, ty);
    }
}
const rideOldStepFx = stepFx;
stepFx = function (dt) {
  const out = rideOldStepFx(dt);
  try {
    rideHarvest();
  } catch (e) {
    console.warn('harvester', e);
  }
  return out;
};
// faster on a ride (the higher of the ride and the shoes)
const rideOldFeet = feetSpeed;
feetSpeed = function () {
  const r = RIDE_BY_ID[rideIdOf(equipped)],
    s = rideOldFeet();
  // (`fixed`: the ride's own speed whatever the shoes; the Harvester drives slowly, owner Oct 31 2026)
  return r && rideLocal() ? (r.fixed ? r.speed : Math.max(s, r.speed)) : s;
};
// one more jump in the air on a ride (physics.js asks): (owner, Dec 28 2026: "gawin mo sa mga rides 2 jumps din, same
// sa wings") EVERY ride now, not only the ones that flap
function rideAirJumps() {
  const r = RIDE_BY_ID[rideIdOf(equipped)];
  return r && rideLocal() ? WING_JUMPS : 0;
}
