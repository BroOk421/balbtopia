// Skateboards from the owner's .aseprite files (Dec 1 2026: skateboard-idle / skateboard-run / fire-skateboard /
// flying-skateboard; "yung skateboard na idle kapag naka wearable dapat yun gamit pero kapag nag lakad yung animation
// naman is yung run ... add mo yan sa tools tapos yung iba sa rides").
// Ride slot items. His files show the character STANDING (the game's own standing body, moved up in the file onto
// the board), so the rider is the game's own standing draw (his skin, clothes, hair, held tool, emotes) and only the
// board layers come from his files (art-source/rides/skate_cut.py):
//   <id>_board.png  = the board ('skating', + 'glow' for the fire board) every frame side by side, 32 x 35 each, at
//                     the file's place (its bottom row = the ground); the rider is lifted `lift` of his rows
//   ride_skateboard_held.png = the Skateboard carried at the hip (skateboard-idle's 'skateboard' layer), drawn under
//                     the front sleeve (his layer order) while you stand still on the ground
// Skateboard (Shop TOOLS): standing still you carry it, walking / in the air you ride it. Fire / Flying Skateboard
// (Shop RIDES): always on the board, floating over the ground like the carpet, one more jump in the air.
// Loaded right after aserides.js (its drawCharacter wrapper is just outside aserides.js's).
// ===== skaterides =====
const SKATE_RIDES = [
  // lift / frames / ms: printed by skate_cut.py; hover: world px the board floats (+ bob up and down)
  { id: 'ride_skateboard', name: 'Skateboard', held: true, speed: 1.3, hover: 0, bob: 0, lift: 4, frames: 1, ms: 100, gold: 8000, cat: 'tools', rarity: 'Uncommon', desc: 'A green skateboard with yellow wheels. Stand still and you carry it under your arm; walk and you ride it.' },
  { id: 'ride_flying_skateboard', name: 'Hover Skateboard', speed: 1.45, flap: true, hover: 6, bob: 1, lift: 6, frames: 1, ms: 100, gold: 60000, cat: 'rides', rarity: 'Epic', desc: 'A black skateboard that floats over the ground. Faster, and one more jump in the air.' },
  { id: 'ride_fire_skateboard', name: 'Blaze Skateboard', speed: 1.5, flap: true, hover: 6, bob: 1, lift: 6, frames: 12, ms: 100, gold: 100000, cat: 'rides', rarity: 'Legendary', desc: 'A black skateboard with orange wheels that floats on a glowing fire. The fastest board, and one more jump in the air.' },
];
const SKATE_FILE_W = 32, // his file's size (one frame of a board sheet)
  SKATE_FILE_H = 35;
RIDE_PAINT.skate = () => ({ back: new Map(), front: new Map(), bob: 0 }); // (nothing paints these: pictures)
for (const r of SKATE_RIDES) {
  Object.assign(r, { kind: 'skate', cell: 1, res: 1, seat: 0, ol: null });
  RIDES.push(r);
  RIDE_BY_ID[r.id] = r;
  ITEMS[r.id] = { name: r.name, kind: 'clothing', slot: 'ride', desc: r.desc + ' Wear it (Ride slot) to ride it.', rarity: r.rarity };
  A[r.id + '_board'] = 'assets/rides/' + r.id + '_board.png';
  A[r.id + '_icon'] = 'assets/rides/' + r.id + '_icon.png';
  SHOP_ICON[r.id] = () => aseRideIcon(r);
  SHOP.push({ id: r.id, gold: r.gold, cat: r.cat });
}
A.ride_skateboard_held = 'assets/rides/ride_skateboard_held.png';
// one of his 32 x 35 pictures over the standing body; g is at the body's middle (x) turned the way he faces, `top` =
// the body frame's top. The frame is his picture 6x bigger, centred (column 16 = the frame's middle), bottom row on
// row 214, and mirrored (his files face the other way)
function skatePic(im, fx, top, k) {
  if (!im || !im.width) return;
  g.save();
  g.imageSmoothingEnabled = false;
  g.scale(-1, 1);
  g.drawImage(im, fx * SKATE_FILE_W, 0, SKATE_FILE_W, SKATE_FILE_H, -16 * 6 * k, top + 4 * k, SKATE_FILE_W * 6 * k, SKATE_FILE_H * 6 * k);
  g.restore();
}
// is he on the board now (the Skateboard: only walking or in the air; standing still he carries it)
const skateOnBoard = (c, r) => !r.held || c.ground === false || !!c.walking;
// world px the soles are over the ground on the board
function skateRise(c, r) {
  const sc = CHAR_H / FR.h,
    bob = r.bob ? Math.sin((now + (c.blink || 0)) / 480) * r.bob : 0;
  return r.lift * 6 * sc + r.hover + bob;
}
function drawSkateRider(c, ox, oy, r) {
  const sc = CHAR_H / FR.h,
    k = sc * Z,
    face = c.face || 1,
    cx = Math.round(ox + (c.x + c.w / 2) * Z),
    groundY = oy + (c.y + c.h + FOOT_SINK) * Z;
  let alpha = 1;
  if (c.hurt > 0 && Math.floor(now / 80) % 2) alpha = 0.55;
  if (c.spawnT > 0) alpha *= 1 - c.spawnT / SPAWN_FADE;
  // ---- standing still with the Skateboard: the normal character, the board carried under the front sleeve ----
  if (!skateOnBoard(c, r)) {
    const oS = blockySleeves;
    blockySleeves = function (pc, side, top, ...rest) {
      if (side === 'front' && pc === c) skatePic(IMG.ride_skateboard_held, 0, top, k);
      return oS.call(this, pc, side, top, ...rest);
    };
    try {
      return rideOldDraw(c, ox, oy);
    } finally {
      blockySleeves = oS;
    }
  }
  // ---- on the board ----
  const rise = skateRise(c, r),
    float = rise - r.lift * 6 * sc, // world px the board itself is over its place in his file
    eq = c.equipped;
  if (typeof drawPetOf === 'function') drawPetOf(c, ox, oy, 'big');
  if (r.hover > 0) {
    // a soft shadow on the ground under a floating board
    g.save();
    g.globalAlpha = 0.2 * alpha;
    g.fillStyle = '#000';
    g.beginPath();
    g.ellipse(cx, Math.round(groundY), 13 * Z, 1.5 * Z, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  // the rider standing on it (no walking legs: the board rolls; c.ground stays, so he still jumps with the board)
  const walking = c.walking;
  c.equipped = { ...eq, pet: null };
  c.rideBase = eq;
  c.walking = false;
  let res;
  try {
    res = rideStanding(c, ox, oy - Math.round(rise * Z));
  } finally {
    c.equipped = eq;
    c.walking = walking;
    delete c.rideBase;
  }
  // the board over his soles (his layer order: after the body, before the front sleeve; the arms with a weapon are
  // drawn after it by rideArmsNow, as on the other standing rides)
  const top0 = Math.round(oy + (c.y + c.h - CHAR_H + FOOT_SINK) * Z) - Math.round(float * Z),
    fx = r.frames > 1 ? Math.floor((now + (c.blink || 0)) / r.ms) % r.frames : 0;
  g.save();
  g.globalAlpha *= alpha;
  g.translate(cx, 0);
  g.scale(face, 1);
  skatePic(IMG[r.id + '_board'], fx, top0, k);
  g.restore();
  rideArmsNow(oy);
  if (typeof drawPetOf === 'function') drawPetOf(c, ox, oy, 'small');
  return res;
}
const skateOldDraw = drawCharacter;
drawCharacter = function (c, ox, oy) {
  const r = rideOf(c);
  return r && r.kind === 'skate' ? drawSkateRider(c, ox, oy, r) : skateOldDraw(c, ox, oy);
};
// world px the rider's soles are over the ground (prismtrail.js)
rideRiseOf = ((prev) =>
  function (c) {
    const r = rideOf(c);
    return r && r.kind === 'skate' ? (skateOnBoard(c, r) ? r.lift * 6 * (CHAR_H / FR.h) + r.hover : 0) : prev(c);
  })(rideRiseOf);
