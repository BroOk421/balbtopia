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
// Hover / Blaze Skateboard (Shop RIDES, Ride slot): always on the board, floating over the ground like the carpet,
// one more jump in the air.
// The green Skateboard is a HAND TOOL (owner, Dec 1 2026: "yung skateboard na green ilagay mo sa tool pero yung
// animation nagagamit niya tapos yung speed ng pag lakad tapos yung skateboard gamit niya pang break paikot din ...
// nag ooverlap e kaya dapat sa tools siya"; its id stays `ride_skateboard` so the Shop row / bags still work): held,
// standing still you carry it at the hip, walking / in the air you ride it (x SKB.speed run speed), breaking /
// punching the front arm goes round and round with the board in its hand (`skateHeldDraw` spin). Being in the hand, it takes the weapon's place (no overlap).
// Loaded right after aserides.js (its drawCharacter wrapper is just outside aserides.js's).
// ===== skaterides =====
const SKATE_RIDES = [
  // lift / frames / ms: printed by skate_cut.py; hover: world px the board floats (+ bob up and down)
  { id: 'ride_flying_skateboard', name: 'Hover Skateboard', speed: 1.6, flap: true, hover: 6, bob: 2.2, lift: 6, frames: 1, ms: 100, gold: 60000, cat: 'rides', rarity: 'Epic', desc: 'A black skateboard that floats over the ground. Faster, and one more jump in the air.' },
  { id: 'ride_fire_skateboard', name: 'Blaze Skateboard', speed: 1.65, flap: true, hover: 6, bob: 2.2, lift: 6, frames: 12, ms: 100, gold: 100000, cat: 'rides', rarity: 'Legendary', desc: 'A black skateboard with orange wheels that floats on a glowing fire. The fastest board, and one more jump in the air.' },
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
    bob = r.bob ? Math.sin((now + (c.blink || 0)) / 260) * r.bob : 0; // (Dec 16 2026: bigger bob x2.2; quicker, was /480)
  return r.lift * 6 * sc + r.hover + bob;
}
// the normal (pre-rides) character carrying the Skateboard at the hip, the board under the front sleeve (his layer
// order). spin: an angle (rad) = the front arm and the board in its hand turned round the front shoulder together
// (breaking with the Skateboard tool: owner, Dec 1 2026 "yung idle niya ikot mo lang yung kamay kasama yung skateboard")
function skateHeldDraw(c, ox, oy, spin) {
  return skateWithHeld(c, spin, () => rideOldDraw(c, ox, oy));
}
// run draw() with the board in c's front hand; also used round a whole ride's draw (owner: "nawawala yung idle niya
// kapag nag suot na ng ibang ride"). Hooked on blockySleeve (the ONE sleeve) for 'sleeve_front': that is the very last
// step of the front arm, after everything other files put under the arm (the Salbabida's ring, owner: "naka overlap
// yung salbabida sa skateboard ... ibang tools like scythe naka overlap naman"), so the board is over the ring, the
// shorts and the shirt, and only the front sleeve itself goes over it, like a held scythe
function skateWithHeld(c, spin, draw) {
  const oS = blockySleeve;
  blockySleeve = function (skin, name, sh, ang, top, sc, dy, pc, ...rest) {
    // (the sitting draw, rest.js, hands the sleeves a COPY of the character: same id / name = the same one)
    const same = pc === c || (!!pc && pc.id === c.id && pc.name === c.name);
    if (name !== 'sleeve_front' || !same) return oS.call(this, skin, name, sh, ang, top, sc, dy, pc, ...rest);
    const k = sc * Z;
    if (spin === null) {
      skatePic(IMG.ride_skateboard_held, 0, top, k);
      return oS.call(this, skin, name, sh, ang, top, sc, dy, pc, ...rest);
    }
    // breaking: the board turned round the front shoulder by `spin`, and the arm with it
    const sx = (sh[0] - FR.w / 2) * k,
      sy = top + (sh[1] + (dy || 0)) * k;
    g.save();
    g.translate(sx, sy);
    g.rotate(spin);
    g.translate(-sx, -sy);
    skatePic(IMG.ride_skateboard_held, 0, top, k);
    g.restore();
    return oS.call(this, skin, name, sh, ang + spin, top, sc, dy, pc, ...rest);
  };
  try {
    return draw();
  } finally {
    blockySleeve = oS;
  }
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
  if (!skateOnBoard(c, r)) return skateHeldDraw(c, ox, oy, null);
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

// ---------- the green Skateboard: a hand tool (owner, Dec 1 2026) ----------
const SKB_ID = 'ride_skateboard';
const SKB = {
  speed: 1.3, // run speed x while holding it (like shoes / a ride; the faster one wins)
  spinMs: 220, // ms a turn of the arm (with the board) while placing (build r, owner: "same bilis ng iba": was 420; = PUNCH_TIME)
};
// as a ride-like set for drawSkateRider: carried when still, on the board (skateboard-run, lift 4) when moving
// (build r) breaking: one turn per punch like every other tool (blockybody.js blockySpin, c.punch.t / PUNCH_TIME)
// (Dec 14 2026) breaking: the over-the-head swing (blockySwing), no full turn
const skbSpin = (c) => (c.punch && typeof PUNCH_TIME !== 'undefined' ? blockyChop(c.punch.t / PUNCH_TIME) : ((now % SKB.spinMs) / SKB.spinMs) * Math.PI * 2);
const SKB_R = { id: SKB_ID, held: true, hover: 0, bob: 0, lift: 4, frames: 1, ms: 100 };
A[SKB_ID + '_board'] = 'assets/rides/' + SKB_ID + '_board.png';
A[SKB_ID + '_icon'] = 'assets/rides/' + SKB_ID + '_icon.png';
{
  const desc = 'A green skateboard with yellow wheels. Hold it: stand still and you carry it under your arm, walk and you ride it (faster), break blocks and it spins round in your hand.';
  TOOLS[SKB_ID] = { name: 'Skateboard', bonus: 0, rarity: 'Uncommon', head: ['#3e8a2a', '#7ccf5a', '#ffd23f'], desc };
  ITEMS[SKB_ID] = { name: 'Skateboard', kind: 'tool', tool: TOOLS[SKB_ID], desc: desc + ' Hold it in your hand.', rarity: 'Uncommon' };
  SHOP_ICON[SKB_ID] = () => skbIcon();
  SHOP.push({ id: SKB_ID, gold: 8000, cat: 'tools' });
}
// the board alone (skateboard-run's board, cut to what is drawn), for the spin; made once the picture is in
// (build r) any board's sheet (frame 0), for the Hover / Blaze rides' icons too
const SKB_BOARDS = {};
function skbBoard(id = SKB_ID) {
  if (SKB_BOARDS[id]) return SKB_BOARDS[id];
  const im = IMG[id + '_board'];
  if (!im || !im.width) return null;
  const c = document.createElement('canvas');
  c.width = SKATE_FILE_W;
  c.height = SKATE_FILE_H;
  const x = c.getContext('2d');
  x.drawImage(im, 0, 0, SKATE_FILE_W, SKATE_FILE_H, 0, 0, SKATE_FILE_W, SKATE_FILE_H);
  const d = x.getImageData(0, 0, c.width, c.height).data;
  let x0 = 99, y0 = 99, x1 = -1, y1 = -1;
  for (let j = 0; j < c.height; j++)
    for (let i = 0; i < c.width; i++)
      if (d[(j * c.width + i) * 4 + 3]) {
        x0 = Math.min(x0, i);
        y0 = Math.min(y0, j);
        x1 = Math.max(x1, i);
        y1 = Math.max(y1, j);
      }
  if (x1 < 0) return null;
  const o = document.createElement('canvas');
  o.width = x1 - x0 + 1;
  o.height = y1 - y0 + 1;
  o.getContext('2d').drawImage(c, x0, y0, o.width, o.height, 0, 0, o.width, o.height);
  return (SKB_BOARDS[id] = o);
}
// the bag / hotbar / Shop icon: the board alone, lying flat, 64 px (painted as soon as its picture is in)
// (build r, owner: "yung flying skateboard tyaka yung isa na skateboard sa rides gawin mo na icon same sa skateboard na
// walang character") the two ride boards use the same board-only icon
const SKB_ICONS = {};
function skbIcon(id = SKB_ID) {
  if (SKB_ICONS[id]) return SKB_ICONS[id];
  const ic = (SKB_ICONS[id] = document.createElement('canvas'));
  ic.width = ic.height = 64;
  (function paint() {
    const im = skbBoard(id);
    if (!im) return setTimeout(paint, 300);
    const x = ic.getContext('2d'),
      s = Math.max(1, Math.floor(60 / Math.max(im.width, im.height)));
    x.imageSmoothingEnabled = false;
    x.translate(32, 32);
    x.scale(-1, 1); // (facing right, like his other pictures in the game)
    x.drawImage(im, (-im.width * s) / 2, (-im.height * s) / 2, im.width * s, im.height * s);
    if (typeof ICON !== 'undefined') delete ICON[id]; // (the bag's copy made before it loaded: made again)
  })();
  return ic;
}
for (const r of SKATE_RIDES) SHOP_ICON[r.id] = () => skbIcon(r.id);
// in the hand (what other players see too: c.hand)
const skbHeld = (c) => !!c && !c.dead && (c.hand === SKB_ID || ((!c.hand || c.hand === 'fist') && !!c.equipped && c.equipped.hand === SKB_ID));
drawCharacter = ((prev) =>
  function (c, ox, oy) {
    if (!skbHeld(c) || (typeof giantOn === 'function' && giantOn(c))) return prev(c, ox, oy); // (the Giant Ring: the giant is drawn, giant.js)
    // drawn as a bare fist (the board is ours to draw: no tool picture in the hand, no overlap with a weapon)
    // (render.js falls back to the worn Hand slot's tool, so that is emptied for the draw too)
    const hand = c.hand,
      eq = c.equipped;
    c.hand = 'fist';
    if (eq && eq.hand === SKB_ID) c.equipped = { ...eq, hand: null };
    try {
      // on another ride: that ride as usual, with the board still carried in the front hand (spinning while breaking)
      if (rideOf(c)) {
        if (!c.punch) return skateWithHeld(c, null, () => prev(c, ox, oy));
        const pu = c.punch,
          pl = c.place;
        c.punch = c.place = null;
        try {
          return skateWithHeld(c, skbSpin(c), () => prev(c, ox, oy));
        } finally {
          c.punch = pu;
          c.place = pl;
        }
      }
      if (c.punch || c.place) {
        // breaking / placing: no swing and no punch pose: the carrying pose, the front arm going round and round
        // with the board in its hand (owner: "baliktad igaya mo sa iba": the same way round as the other tools' swing,
        // positive turns, mirrored by the facing)
        const pu = c.punch,
          pl = c.place,
          // (owner, Dec 6 2026: placing a block "dapat yung normal lang na idle niya") placing keeps the carrying pose;
          // only breaking turns the arm with the board
          sp = pu ? skbSpin(c) : null;
        c.punch = c.place = null;
        try {
          return skateHeldDraw(c, ox, oy, sp);
        } finally {
          c.punch = pu;
          c.place = pl;
        }
      }
      return drawSkateRider(c, ox, oy, SKB_R);
    } finally {
      c.hand = hand;
      c.equipped = eq;
    }
  })(drawCharacter);
// faster while holding it (your own player)
feetSpeed = ((prev) =>
  function () {
    const s = prev();
    return typeof shownHand === 'function' && shownHand() === SKB_ID && !rideIdOf(equipped) ? Math.max(s, SKB.speed) : s;
  })(feetSpeed);
// it used to be a ride (build 2026-12-01 a): one still worn in the Ride slot goes into the Hand slot (or the bag)
setInterval(() => {
  if (typeof equipped === 'undefined' || equipped.ride !== SKB_ID) return;
  equipped.ride = null;
  if (!equipped.hand) equipped.hand = SKB_ID;
  else if (typeof addItem === 'function') addItem(SKB_ID, 1);
  if (typeof savePlayer === 'function') savePlayer();
  if (typeof renderBars === 'function') renderBars();
}, 1000);
// (owner's error, build c: "drawImage ... not of type" from art/tools.js toolSprite, which gives null for a tool with
// no drawn picture) wherever the game still draws the Skateboard as a held tool picture (a Mannequin's hand, a pose
// this file doesn't take over), it gets the board itself, lying along the way held tools point (up-right, 45 deg)
const SKB_TOOL_PIC = document.createElement('canvas');
SKB_TOOL_PIC.width = SKB_TOOL_PIC.height = 32;
let skbToolDone = false;
toolSprite = ((prev) =>
  function (id, ...a) {
    if (id !== SKB_ID) return prev(id, ...a);
    if (!skbToolDone) {
      const im = skbBoard();
      if (im) {
        const x = SKB_TOOL_PIC.getContext('2d'),
          s = 40 / im.width; // (along the square's diagonal)
        x.imageSmoothingEnabled = false;
        x.translate(16, 16);
        x.rotate(-Math.PI / 4);
        x.scale(-1, 1);
        x.drawImage(im, (-im.width * s) / 2, (-im.height * s) / 2, im.width * s, im.height * s);
        skbToolDone = true;
      }
    }
    return SKB_TOOL_PIC;
  })(toolSprite);
