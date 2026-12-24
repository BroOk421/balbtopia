// RIDES AND PETS ON A MANNEQUIN (owner, Dec 24 2026: "yung mga ride sa mannequin hindi parin nag show, nalagay naman pero
// di nag show sa mannequin na kagaya sa character na naka equip"). A Mannequin wearing a ride (Ride slot) stands / sits
// on it like a player does: the ride is drawn by the players' own ride code (drawCharacter with a rider-less stand-in,
// `noBody`: render.js skips the body), then the Mannequin over it, lifted by the ride's height (rideRiseOf); on rides
// with a seat (horse, car, truck, harvester) its legs below the seat are hidden. A pet (Pet slot) stays beside it
// (pets.js drawPet, its own follower per Mannequin). Loaded after skaterides.js and pets.js (every ride's drawing).
// ===== mannequin rides =====
drawMannequinAt = ((prev) =>
  function (cx, top, eq, tx = 0, ty = 0, face = 1) {
    const rideId = eq && eq.ride && RIDE_BY_ID[eq.ride] ? eq.ride : null,
      petId = eq && eq.pet && typeof PET_BY_ID !== 'undefined' && PET_BY_ID[eq.pet] ? eq.pet : null;
    if ((!rideId && !petId) || g.canvas !== cv) return prev(cx, top, eq, tx, ty, face);
    // a stand-in at the Mannequin's place, in world px, and the screen offset that puts it where the Mannequin is
    const w = P.w,
      h = P.h,
      st = { name: '', id: 'mann:' + at(tx, ty), noBody: true, equipped: { ride: rideId }, face, ground: true, walking: false, dead: false, x: tx * TS + (TS - w) / 2, y: ty * TS + TS - h, w, h, vx: 0, vy: 0 },
      ox = cx - (st.x + w / 2) * Z,
      oy = top + CHAR_H * Z - (st.y + h) * Z;
    if (petId) drawPet('mann:' + at(tx, ty), { ...st, noBody: false, name: 'mann', equipped: { pet: petId } }, ox, oy);
    if (!rideId) return prev(cx, top, eq, tx, ty, face);
    const rest = { ...eq, ride: null, pet: null },
      r = RIDE_BY_ID[rideId],
      keepNow = now;
    // (owner, Dec 24 2026 later: "dapat hindi na nag up and down yung ride") the ride drawn standing still: its clock is
    // stopped while it is drawn (no bobbing / hovering up and down)
    if (r.kind === 'ase') return mannAseRide(prev, r, st, ox, oy, cx, top, rest, face, tx, ty);
    let rise = 0;
    try {
      now = 0;
      drawCharacter(st, ox, oy);
      rise = rideRiseOf(st) || 0;
    } catch (e) {
      console.error('mannequin ride', e);
    } finally {
      now = keepNow;
    }
    const seat = r && r.seat > 0 && ['horse', 'car', 'truck', 'harvester'].includes(r.kind) ? r.seat : 0;
    g.save();
    if (seat) {
      // its legs below the seat are hidden (the ride's body covers them)
      const seatY = top + CHAR_H * Z - seat * Z;
      g.beginPath();
      g.rect(-1e5, -1e5, 2e5, 1e5 + seatY);
      g.clip();
    }
    try {
      return prev(cx, top - rise * Z, rest, tx, ty, face);
    } finally {
      g.restore();
    }
  })(drawMannequinAt);
// (owner, Dec 24 2026: "yung sa kotse dapat same kapag suot nung character") the owner's picture rides (aserides.js:
// Red / Black Car, wheelchair, husky, unicorn ...): seated like a player: the ride's back layer, the Mannequin with its
// hips on the seat line (MANN_HIP_ROW of the body picture), then the ride's front layer over its legs. Standing still:
// frame 0, no hover bob.
const MANN_HIP_ROW = 182; // body picture row that sits on the seat (the standing picture; the sitting one uses SIT_SEAT_ROW)
function mannAseRide(prev, r, st, ox, oy, cx, top, rest, face, tx, ty) {
  const k = (CHAR_H / FR.h) * Z,
    hover = (r.hover || 0) * Z,
    groundY = oy + (st.y + st.h + FOOT_SINK) * Z,
    seatY = groundY - hover - (4 + 6 * (r.low + 1 - r.by)) * k + SIT_SEAT_ROW * k,
    rideTopY = Math.round(seatY - SIT_SEAT_ROW * k);
  r._fx = 0;
  const layer = (which) => {
    g.save();
    g.imageSmoothingEnabled = false;
    g.translate(Math.round(cx), 0);
    g.scale(face, 1);
    aseRideLayer(r, which, rideTopY, k);
    g.restore();
  };
  layer('back');
  // (owner, Dec 24 2026: "check mo yung sa character pano nakalagay yung sa kotse, nasa labas yung kamay") like the
  // player (aserides.js underHand): the front layer goes on just before the front sleeve, so the front arm and hand
  // lie over the car. drawMannequinAt has g at its middle turned its way there, as aseRideLayer wants.
  const oS = mannSleeve;
  let done = false;
  mannSleeve = function (c, name, ...a) {
    if (name === 'sleeve_front' && !done) {
      done = true;
      g.save();
      g.imageSmoothingEnabled = false;
      aseRideLayer(r, 'front', rideTopY, k);
      g.restore();
    }
    return oS.call(this, c, name, ...a);
  };
  let res;
  try {
    res = prev(cx, Math.round(seatY - MANN_HIP_ROW * k), rest, tx, ty, face);
  } finally {
    mannSleeve = oS;
    if (!done) layer('front');
  }
  return res;
}
