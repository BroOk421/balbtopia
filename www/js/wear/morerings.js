// Four more rings (owner, Dec 8 2026: "gawa ka rin ng ring na kasing laki lang ng half tile yung character ... yung
// water sa bucket water na circle tapos nakapalibot sa character tapos nalipad rin gaya sa ride ... yung sa coin na
// umiikot sa character marami na nag fafade din parang cloud pero nakapalibot sa buong character iba ibang direksyon
// ... twin ring na magkakaroon siya ng kamuka sa tabi niya, kung ano ginagawa niya gagayahin siya at itsura niya").
// - Tiny Ring: the character is DRAWN half a tile tall (TINY.h world px), shrunk round the middle of his feet; his
//   name tag stays its normal size over his (small) head. Only the picture: his box (walking, jumping, hitting)
//   is the normal one.
// - Water Ring: a ball of water like the Water Bucket's (see-through blue, light crest pixels, drifting streaks, little
//   bubbles going up) round the whole character, and he floats in it like a ride: the ring puts you on the hidden
//   ride `ride_water_orb` (kind 'waterorb': faster, one more jump in the air, hovering and bobbing), unless something
//   is in the Ride slot. The back half of the ball is drawn behind him, a thin see-through front over him.
// - Coin Ring: gold coins (render.js coinCanvas, spinning like dropped coins) fly round the whole character, each on
//   its own tilted circle and in its own direction, fading in and out like the Cloud Ring's smoke, then coming back
//   on a new circle. The ones behind him are drawn behind.
// - Twin Ring: a copy of him (same look, same pose, same everything he does) stands right beside him, on the side
//   behind his back. No name tag, no pet, no ring effects of its own.
// Two files: morerings.js (this one, right after cloudring.js: the Water Ball ride, inside skinwait.js like the other
// rides) and ringfx.js (after skinwait.js: the rings themselves, the coins, the Tiny Ring and the twin, as the
// OUTERMOST drawCharacter wrapper so the Tiny Ring shrinks everything and the twin is drawn whole).
// ===== morerings (Water Ball ride) =====
// ---------- Water Ring: the ride ----------
const WATERORB = {
  // (owner, Dec 8 2026: "taasan mo pa yung pag lipad kasing taas sa mga rides") the ball's bottom is about 4.5 world px
  // under the soles, so hover 17 puts the ball itself ~12 px over the ground, like the boards / carpet (was 7)
  hover: 17, // world px the soles float over the ground
  bob: 1.6, // world px up and down
  bobMs: 520,
  r: 25, // world px: the ball's radius
  wob: [1, 0.7], // world px: its edge wobbling (3 and 5 bumps round)
  cy: 0.5, // the ball's middle: this much of his height over his soles
  tagUp: 7, // world px the name tag is lifted, over the ball
};
{
  const r = { id: 'ride_water_orb', name: 'Water Ball', kind: 'waterorb', noShop: true, cell: 1, res: 1, lift: 0, seat: 0, speed: 1.45, flap: true, gold: 100000, rarity: 'Legendary', ol: null, desc: 'A ball of water you float in. It comes with the Water Ring.' };
  RIDE_PAINT.waterorb = () => ({ back: new Map(), front: new Map(), bob: 0 });
  RIDES.push(r);
  RIDE_BY_ID[r.id] = r;
}
const waterOrbRise = (c) => WATERORB.hover + Math.sin((now + (c.blink || 0)) / WATERORB.bobMs) * WATERORB.bob;
// the ball, one layer (back: the water behind him; front: a thin see-through skin, rim and shine), painted pixel by
// pixel at world size on a small canvas and drawn Z times bigger (crisp like the water tiles)
const WORB_CV = { back: document.createElement('canvas'), front: document.createElement('canvas') };
function waterOrbPic(layer, t) {
  const Q = WATERORB,
    R = Q.r + 2,
    D = R * 2 + 1,
    cvs = WORB_CV[layer];
  if (cvs.width !== D) cvs.width = cvs.height = D;
  const x = cvs.getContext('2d'),
    img = x.createImageData(D, D),
    px = img.data,
    front = layer === 'front',
    set = (i, j, r, g2, b, a) => {
      const k = (j * D + i) * 4;
      px[k] = r;
      px[k + 1] = g2;
      px[k + 2] = b;
      px[k + 3] = a;
    };
  for (let j = 0; j < D; j++)
    for (let i = 0; i < D; i++) {
      const dx = i - R,
        dy = j - R,
        d = Math.hypot(dx, dy),
        th = Math.atan2(dy, dx),
        edge = Q.r + Math.sin(th * 3 + t * 2.2) * Q.wob[0] + Math.sin(th * 5 - t * 3.1) * Q.wob[1];
      if (d > edge) continue;
      const rim = edge - d,
        lit = -(dx * 0.6 + dy * 0.8) / Q.r; // light from the top left
      if (rim < 1.2) {
        // the edge: a light crest round the top left, darker blue round the bottom right
        if (lit > -0.1) set(i, j, 200, 240, 255, front ? 220 : 160);
        else set(i, j, 90, 170, 240, front ? 170 : 150);
      } else if (rim < 2.4) {
        set(i, j, 120, 196, 250, front ? 70 : 120);
      } else if (!front) {
        set(i, j, 40, 130, 220, 97); // = the water tile's rgba(40,130,220,.38)
      } else {
        // the front: only a light tint, so he shows through clearly
        set(i, j, 140, 210, 255, 26);
      }
    }
  if (front) {
    // the shine (top left) and drifting light streaks across the ball
    const sh = [[-0.5, -0.55], [-0.42, -0.62], [-0.58, -0.45], [-0.35, -0.68]];
    for (const [a, b] of sh) set(Math.round(R + a * Q.r), Math.round(R + b * Q.r), 255, 255, 255, 230);
    set(Math.round(R - 0.3 * Q.r), Math.round(R - 0.45 * Q.r), 255, 255, 255, 170);
    for (let s = 0; s < 2; s++) {
      const u = (t / 1.6 + s * 0.5) % 1,
        sy = Math.round(R + (s ? 0.35 : -0.1) * Q.r),
        sx0 = Math.round(R - Q.r + u * Q.r * 2),
        len = Math.round(Q.r * 0.35);
      for (let i = sx0; i < sx0 + len; i++) if (i >= 0 && i < D && Math.hypot(i - R, sy - R) < Q.r - 2) set(i, sy, 210, 244, 255, 80);
    }
    // little bubbles going up inside
    for (let b = 0; b < 5; b++) {
      const u = (t / (1.8 + b * 0.37) + b * 0.21) % 1,
        bx = Math.round(R + Math.sin(b * 2.3 + t * 1.5) * Q.r * 0.55),
        by = Math.round(R + Q.r * 0.8 - u * Q.r * 1.6);
      if (Math.hypot(bx - R, by - R) < Q.r - 2) {
        set(bx, by, 230, 250, 255, Math.round(200 * Math.sin(u * Math.PI)));
        if (b % 2) set(bx + 1, by, 200, 236, 255, Math.round(120 * Math.sin(u * Math.PI)));
      }
    }
  }
  x.putImageData(img, 0, 0);
  return cvs;
}
function drawWaterOrb(layer, c, ox, oy, rise, alpha) {
  const im = waterOrbPic(layer, (now + (c.blink || 0)) / 1000),
    cx = c.x + c.w / 2,
    cy = c.y + c.h + FOOT_SINK - rise - CHAR_H * WATERORB.cy,
    s = im.width * Z;
  g.save();
  g.imageSmoothingEnabled = false;
  g.globalAlpha *= alpha;
  g.drawImage(im, Math.round(ox + cx * Z - s / 2), Math.round(oy + cy * Z - s / 2), s, s);
  g.restore();
}
function drawWaterRider(c, ox, oy) {
  let alpha = 1;
  if (c.hurt > 0 && Math.floor(now / 80) % 2) alpha = 0.55;
  if (c.spawnT > 0) alpha *= 1 - c.spawnT / SPAWN_FADE;
  const rise = waterOrbRise(c),
    eq = c.equipped;
  if (typeof drawPetOf === 'function') drawPetOf(c, ox, oy, 'big');
  // a soft shadow on the ground under the ball
  g.save();
  g.globalAlpha = 0.18 * alpha;
  g.fillStyle = '#0a2a5a';
  g.beginPath();
  g.ellipse(Math.round(ox + (c.x + c.w / 2) * Z), Math.round(oy + (c.y + c.h + FOOT_SINK) * Z), 16 * Z, 1.6 * Z, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
  drawWaterOrb('back', c, ox, oy, rise, alpha);
  // the rider standing in it, not walking (he floats); c.ground stays, so he still jumps
  const walking = c.walking;
  c.equipped = { ...eq, pet: null };
  c.rideBase = eq;
  c.walking = false;
  // the name tag a little higher, over the top of the ball (it is taller than his head)
  const tag = drawNameTag;
  drawNameTag = function (name, x, y, ...rest) {
    return tag.call(this, name, x, y - WATERORB.tagUp * Z, ...rest);
  };
  let res;
  try {
    res = rideStanding(c, ox, oy - Math.round(rise * Z));
  } finally {
    c.equipped = eq;
    c.walking = walking;
    delete c.rideBase;
    drawNameTag = tag;
  }
  rideArmsNow(oy);
  drawWaterOrb('front', c, ox, oy, rise, alpha);
  if (typeof drawPetOf === 'function') drawPetOf(c, ox, oy, 'small');
  return res;
}
drawCharacter = ((prev) =>
  function (c, ox, oy) {
    const r = rideOf(c);
    return r && r.kind === 'waterorb' ? drawWaterRider(c, ox, oy) : prev(c, ox, oy);
  })(drawCharacter);
rideRiseOf = ((prev) =>
  function (c) {
    const r = rideOf(c);
    return r && r.kind === 'waterorb' ? waterOrbRise(c) : prev(c);
  })(rideRiseOf);

// (owner, Dec 8 2026: "kung pano siya lumangoy sa tubig dapat ganun din siya yung animation niya") in the Water Ball
// he swims like in water: blockyjump.js's swimPose sets c._swim only in real water; here it is set for the rider too
// (upright, both arms circling half a turn apart, no jump pose: jumpFrame drops c._bj while c._swim)
swimPose = ((prev) =>
  function (c) {
    const r = prev(c);
    if (c && !c._swim && c.x !== undefined && !c.dead && !c.rest && !c.portrait && !c.punch && !c.place) {
      const rd = rideOf(c);
      if (rd && rd.kind === 'waterorb') c._swim = true;
    }
    return r;
  })(swimPose);
