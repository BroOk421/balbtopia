// Giant Ring (owner, Dec 4 2026: his giant.aseprite; "gawa ka ng ring, kapag sinuot niya lalaki siya ... yung nasa bandang
// ulo lang ang lilitaw ... kapag nag jump tataas kamay, kapag pababa baba din, kapag nag brebreak umiikot lang yung isang kamay").
// While the Giant Ring is worn the character is drawn as the owner's giant: a huge muscled body with no legs floating on a
// little whirl of air (6 frames, 100 ms), its arms drawn apart so they can turn round the shoulders.
// - The head is the NORMAL head (the body frame's rows above the neck, dressed with outfitBody), so blinking, the angry /
//   jump / emote faces, talking and everything worn on the head and face (hat, hair, eyes, mask, mouth, mustache,
//   earring) show as usual, lifted onto the giant's neck. Everything else worn (shirt, pants, shoes, necklace, aura...)
//   is not drawn while you are a giant; the Back item (wings, capes) IS drawn, scaled up to the giant (GIANT.wingScale).
// - Arms: hanging while standing, swinging while walking, raised going up, hanging again falling down; breaking turns
//   the front arm once round per punch (like the normal punch, blockySpin); placing points it forward.
// - Dead / sitting / sleeping / swimming / portraits: the normal character.
// Pictures: assets/character/<skin>/giant_body_0..5.png, giant_arm_back.png, giant_arm_front.png (70 x 50, already
// mirrored to face right; art-source/character/giant/giant_cut.py). Loaded before jump.js, so its drawCharacter wrapper (jumpFrame -> c._bj) runs first.
const GIANT = {
  id: 'giant_ring',
  px: 6, // frame px per art px (as the normal body)
  at: [-152, -75], // the 70 x 50 canvas's top left in the 118 x 215 body frame (frame px): its bottom row on the ground
  headDy: -79, // the normal head moved this far (frame px) to sit on the giant's neck
  neck: 142, // the normal frame's first neck row: only the rows above it are the head
  back: [46, 7.5], // shoulders (canvas px), printed by giant_cut.py
  front: [14.5, 9.5],
  frames: 6,
  ms: 100,
  // going up: [back, front] arms raised (radians; - = FORWARD, like GIANT.place). (owner, Dec 13 2026: "parehas sa
  // front lang, wag na sa back" ... "10 oclock lang" ... "dont put the hands at the back, only in front") both arms go
  // up in front of him, about 10 o'clock (4 hours from hanging down); the front arm was +2.5 (up behind him)
  up: [-1.8, -1.8], // ("baba mo pa konti": a little lower, about half past 9)
  swing: 0.5, // walking
  place: -1.3, // placing a block: the front arm forward
  ease: 32, // (the rise of a jump is short: the arms go up fast)
  headSlots: ['hat', 'hair', 'face', 'mask', 'mouth', 'nose', 'stache', 'ear'],
  // (owner, Dec 4 2026: "dapat lumilipad lipad ... nag floafloating siya parang rides") the giant bobs up and down all the time
  floatPx: 3.5, // game px up and down
  floatMs: 1600, // one bob
  // (owner: "yung pang jump napuputol") the arms stay raised from take-off until the top of the jump, at least upHold ms
  upHold: 260,
  // (owner: "pag break napuputol") breaking spins the front arm round and round while punches go on (spinMs a turn); when
  // they stop it finishes its turn instead of jumping back
  spinMs: 330,
  // (owner: "yung wings kaya mo lakihan at i lapat sa laki ng katawan niya ... i render mo rin yung wings") the Back item
  // (wings, capes) is drawn too, this much bigger, its point `wingFrom` (normal body frame px) put on `wingTo` (frame px
  // in the giant's space)
  wingScale: 1.9,
  wingFrom: [59, 150],
  wingTo: [52, 40],
  box: { side: 140, top: 120 },
  fist: [26, 40], // the front fist's middle (canvas px)
  fingers: 3, // canvas px round the grip where the fist is drawn again over the handle
  grip: [8, 24], // where a 32 px tool picture is held (its handle)
  toolSize: 24,
  toolTurn: 0.3, // the tool turned round its grip (clockwise): from 1:30 to about 2 o'clock (owner: "nakatutok sa 2 oclock")
  chacha: 0.7, // /dance: how far an arm goes up (radians) // canvas px a tool picture is drawn (32 px picture)
  sitRow: 39.5, // (giant-sit) the canvas row (bottom of the shorts) that rests on the seat // world px round the character the shadow pass (shadow.js) must hold for a giant
};
{
  const w = { id: GIANT.id, name: 'Giant Ring', slot: 'ring', rarity: 'Legendary', shop: false, iconImg: 'icon_' + GIANT.id, desc: 'A heavy gold ring with a big red stone. Wear it and you become a huge, muscled giant floating on a whirl of air. Only what you wear on your head and face still shows.' };
  WEAR.push(w);
  WEAR_BY_ID[w.id] = w;
  ITEMS[w.id] = { name: w.name, kind: 'clothing', slot: 'ring', desc: w.desc + ' Wear it from your bag.', rarity: w.rarity };
  // bag icon: a gold ring with a big red stone (32 x 32 pixel art)
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const x = c.getContext('2d'),
    R = (a, b, ww, hh, col) => {
      x.fillStyle = col;
      x.fillRect(a, b, ww, hh);
    };
  const ring = ['..........', '...######...', '..#aaaaaa#..', '.#ab####ba#.', '#ab#....#ba#', '#ab#....#ba#', '#ab#....#bc#', '#ab#....#bc#', '.#bc####cc#.', '..#cccccc#..', '...######...'];
  const col = { '#': '#3a2208', a: '#fff0a0', b: '#f0c030', c: '#b07818' };
  ring.forEach((row, j) => [...row].forEach((ch, i) => col[ch] && R(4 + i * 2, 9 + j * 2, 2, 2, col[ch])));
  R(10, 2, 12, 10, '#3a0808');
  R(11, 3, 10, 8, '#d02828');
  R(11, 3, 5, 4, '#ff7070');
  R(16, 7, 5, 4, '#8a1010');
  R(12, 4, 2, 2, '#ffffff');
  IMG['icon_' + GIANT.id] = c;
}
const giantOn = (c) => !!(c && c.equipped && c.equipped.ring === GIANT.id);
const GIANT_IMG = {};
function giantImg(skin, name) {
  const k = skin + '/' + name;
  let im = GIANT_IMG[k];
  if (!im) {
    im = GIANT_IMG[k] = new Image();
    im.src = 'assets/character/' + skin + '/' + name + '.png';
  }
  return im.complete && im.naturalWidth ? im : skin !== 'porcelain' ? giantImg('porcelain', name) : null;
}
const GIANT_ARM = new Map();
const GIANT_SPIN = new Map(); // player -> { t0, end } the front arm's spin while breaking
function giantSpin(c, key) {
  let st = GIANT_SPIN.get(key);
  if (c.punch) {
    if (!st || st.end) GIANT_SPIN.set(key, (st = { t0: st && st.end && now < st.end ? st.t0 : now, end: 0 }));
  } else if (st && !st.end) {
    // finish the turn it is on
    const u = (now - st.t0) / GIANT.spinMs;
    st.end = st.t0 + Math.ceil(u) * GIANT.spinMs;
  }
  if (!st) return null;
  if (st.end && now >= st.end) {
    GIANT_SPIN.delete(key);
    return null;
  }
  if (GIANT_SPIN.size > 200) GIANT_SPIN.clear();
  // (Dec 14 2026: "wag mo na paikutin") the over-the-head swing (blockybody.js blockySwing), not a full turn
  return blockyChop(((now - st.t0) / GIANT.spinMs) % 1);
}
const GIANT_Y = new Map(); // player -> { y, up } (jump.js calls most of the jump 'down': rising is told by y going up)
function giantRising(c, key) {
  let st = GIANT_Y.get(key);
  if (!st) GIANT_Y.set(key, (st = { y: c.y, up: false, drawn: 0, t0: 0 }));
  if (st.drawn !== now) {
    if (c.ground !== false) st.up = false;
    else if (c.y < st.y - 0.01) {
      if (!st.up) st.t0 = now;
      st.up = true;
    } else if (c.y > st.y + 0.01 && now - st.t0 > GIANT.upHold) st.up = false;
    st.y = c.y;
    st.drawn = now;
  }
  if (GIANT_Y.size > 200) GIANT_Y.clear();
  return st.up;
}
function giantArms(c, punching) {
  const key = c.id || c.name || 'me',
    rising = giantRising(c, key);
  let t;
  const sp = giantSpin(c, key);
  if (sp !== null) t = { back: 0, front: sp, direct: true };
  else if (punching) t = { back: 0, front: GIANT.place };
  else if (rising) t = { back: GIANT.up[0], front: GIANT.up[1] };
  // (owner, Dec 6 2026: "wag na umikot, taas lang ng konti tapos baba ulit parang nagchachacha") the arms take turns
  // going up a little and down, twice a dance circle
  else if (c._dance) {
    const ph = Math.sin(c._dance.u * 2 * Math.PI * 2);
    t = { back: -GIANT.chacha * Math.max(0, -ph), front: -GIANT.chacha * Math.max(0, ph), direct: true };
  }
  // (owner, Dec 6 2026: "kapag nag lalakad ... hindi nag swing, ok na yung naka baba lang") walking: arms down as standing
  else t = { back: 0, front: 0 };
  let st = GIANT_ARM.get(key);
  if (!st) GIANT_ARM.set(key, (st = { back: t.back, front: t.front, at: now }));
  if (st.drawn !== now) {
    const dt = Math.min(0.1, Math.max(0, (now - st.at) / 1000)),
      f = t.direct ? 1 : 1 - Math.exp(-dt * GIANT.ease);
    const near = (from, to) => from + ((((to - from) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI)) - Math.PI;
    for (const k of ['back', 'front']) st[k] = t.direct ? t[k] : near(t[k], st[k]) + (t[k] - near(t[k], st[k])) * f;
    st.at = st.drawn = now;
  }
  if (GIANT_ARM.size > 200) GIANT_ARM.clear();
  return st;
}
// the pixels a pixel hat / suit adds to a body frame (cached by frame + hat)
const GIANT_HAT = new Map();
function giantHatLayer(im, key, hat) {
  const k = key + '|' + hat;
  if (GIANT_HAT.has(k)) return GIANT_HAT.get(k);
  const a = outfitBody(im, key, { hat }),
    b = outfitBody(im, key, {});
  if (!a || !b || a === im) return null; // (still loading, or nothing painted: drawWorn has it)
  const W = FR.w,
    H = FR.h,
    c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d');
  x.drawImage(a, 0, 0, W, H, 0, 0, W, H);
  const da = x.getImageData(0, 0, W, H);
  x.clearRect(0, 0, W, H);
  x.drawImage(b, 0, 0, W, H, 0, 0, W, H);
  const db = x.getImageData(0, 0, W, H).data,
    d = da.data;
  for (let i = 0; i < d.length; i += 4)
    if (d[i] === db[i] && d[i + 1] === db[i + 1] && d[i + 2] === db[i + 2] && d[i + 3] === db[i + 3]) d[i + 3] = 0;
  x.putImageData(da, 0, 0);
  if (GIANT_HAT.size > 120) GIANT_HAT.clear();
  GIANT_HAT.set(k, c);
  return c;
}
// the tool shown in the hand: the one held, else the Hand slot's (like render.js)
function giantTool(c) {
  const eq = c.equipped || {},
      ok = (id) => !!id && typeof heldTool === 'function' && heldTool(id) && id !== 'wrench';
  return ok(c.hand) ? c.hand : ok(eq.hand) ? eq.hand : null;
}
function giantArm(skin, name, sh, ang, top, k, tool) {
  const im = giantImg(skin, name);
  if (!im) return;
  const p = GIANT.px * k,
    ox = (GIANT.at[0] - FR.w / 2) * k,
    oy = top + GIANT.at[1] * k;
  g.save();
  g.translate(ox + sh[0] * p, oy + sh[1] * p);
  g.rotate(ang);
  const t = tool && typeof toolSprite === 'function' ? toolSprite(tool) : null;
  g.drawImage(im, -sh[0] * p, -sh[1] * p, im.width * p, im.height * p);
  if (t && t.width) {
    // the tool over the arm (all of it shows, pointing about 2 o'clock), its grip (GIANT.grip of the 32 px picture) on
    // the fist, then the fist drawn again over the handle: held IN the hand
    const S = GIANT.toolSize * p,
      f = S / 32;
    g.save();
    g.translate((GIANT.fist[0] - sh[0]) * p, (GIANT.fist[1] - sh[1]) * p);
    g.rotate(GIANT.toolTurn);
    g.drawImage(t, -GIANT.grip[0] * f, -GIANT.grip[1] * f, S, S);
    g.restore();
    // only the fingers round the grip (a small circle), so the handle shows on both sides of the hand
    g.save();
    g.beginPath();
    g.arc((GIANT.fist[0] - sh[0]) * p, (GIANT.fist[1] - sh[1]) * p, GIANT.fingers * p, 0, Math.PI * 2);
    g.clip();
    g.drawImage(im, -sh[0] * p, -sh[1] * p, im.width * p, im.height * p);
    g.restore();
  }
  g.restore();
}
function drawGiant(c, ox, oy, seat) {
  const sc = CHAR_H / FR.h,
    k = sc * Z,
    cx = seat ? seat.cx : Math.round(ox + (c.x + c.w / 2) * Z),
    // floating: up and down like a ride (each player a little out of step)
    fl = -(0.5 + 0.5 * Math.sin((2 * Math.PI * now) / GIANT.floatMs + ((c.name || '').length % 7))) * GIANT.floatPx,
    top = seat ? seat.top : Math.round(oy + (c.y + c.h - CHAR_H + FOOT_SINK + fl) * Z),
    punching = !!(c.punch || c.place),
    angry = c.angry > 0,
    skin = c.skin || 'porcelain',
    eq = c.equipped || {},
    headEq = {};
  for (const s of GIANT.headSlots) if (eq[s]) headEq[s] = eq[s];
  // the head and face things read c.equipped: a view of this character with only the head's things worn
  const hc = Object.create(c);
  hc.equipped = headEq;
  const hdy = GIANT.headDy,
    arms = giantArms(c, punching),
    fr = c.emo === 'sleep' ? 'closed' : c.ground && !c.walking && !angry ? frameAt(now + (c.blink || 0)) : 'open',
    smooth = g.imageSmoothingEnabled;
  g.save();
  g.translate(cx, 0);
  g.scale(seat ? seat.face : c.face, 1);
  if (c.hurt > 0 && Math.floor(now / 80) % 2) g.globalAlpha = 0.55;
  if (c.spawnT > 0) g.globalAlpha *= 1 - c.spawnT / SPAWN_FADE;
  // the back of long hair (and other head things drawn behind the body)
  g.imageSmoothingEnabled = true;
  // (owner's video, Dec 6 2026: "nalitaw parin yung damit ... lalo kapag may mga lagpas sa leeg, dapat kung ano lang
  // yung nasa giant.aseprite") everything of the normal head (hair, hats, face things, a mouth drip, a beard) is cut at
  // the neck line: nothing of it shows on the giant's body
  const neckClip = () => {
    g.save();
    g.beginPath();
    g.rect(-1e5, -1e5, 2e5, 1e5 + top + (hdy + GIANT.neck) * k);
    g.clip();
  };
  // (owner: "i full mo parin ... yung hat sa mismong ulo") the Hat slot is drawn whole (a suit's body too, over the
  // giant); everything else of the head is cut at the neck
  const hatC = Object.create(c),
    restC = Object.create(c);
  hatC.equipped = headEq.hat ? { hat: headEq.hat } : {};
  restC.equipped = Object.assign({}, headEq, { hat: null });
  if (headEq.hat) drawBehind(hatC, top, sc, hdy);
  neckClip();
  drawBehind(restC, top, sc, hdy);
  g.restore();
  // the Back item (wings, cape...) made bigger to fit the giant's body
  if (eq.back) {
    const bc = Object.create(c);
    bc.equipped = { back: eq.back };
    const s2 = GIANT.wingScale;
    g.save();
    g.translate((GIANT.wingTo[0] - FR.w / 2) * k, top + GIANT.wingTo[1] * k);
    g.scale(s2, s2);
    g.translate(-(GIANT.wingFrom[0] - FR.w / 2) * k, -top - GIANT.wingFrom[1] * k);
    drawBehind(bc, top, sc, 0);
    g.restore();
  }
  g.imageSmoothingEnabled = false;
  giantArm(skin, 'giant_arm_back', GIANT.back, arms.back, top, k);
  const body = giantImg(skin, seat ? 'giant_sit' : 'giant_body_' + (Math.floor(now / GIANT.ms) % GIANT.frames));
  if (body) g.drawImage(body, (GIANT.at[0] - FR.w / 2) * k, top + GIANT.at[1] * k, body.width * GIANT.px * k, body.height * GIANT.px * k);
  // the normal head, dressed with what is worn on it, on the giant's neck
  neckClip();
  const im = IMG['skin_' + skin + '_' + fr];
  if (im) {
    const pic = outfitBody(im, 'skin_' + skin + '_' + fr, Object.assign({}, headEq, { hat: null })), // (the hat comes last: over the eyes)
      n = GIANT.neck;
    g.drawImage(pic, 0, 0, FR.w, n, (-FR.w * k) / 2, top + hdy * k, FR.w * k, n * k);
  }
  const full = (p) => p && g.drawImage(p, (-FR.w * k) / 2, top + hdy * k, FR.w * k, FR.h * k),
    emo = c.emo && typeof emoElapsedSafe === 'function' && emoElapsedSafe(c);
  g.imageSmoothingEnabled = true;
  if (typeof blankFaceOn === 'function' && blankFaceOn(hc)) full(blankFace(skin));
  else if (angry) full(angryFace(skin));
  else if (c.joke && typeof jokeFace === 'function') full(jokeFace(skin, c.joke)); // /troll (owner, Dec 6 2026: it did not show)
  else if (c._bj && c._bj !== 'land' && !emo && typeof blockyAirFace === 'function') {
    // (owner, Dec 6 2026: "kita parin yung damit kapag tumalon") pixelwear.js puts the worn shirt's collar back on
    // the jump face (PXW_CHAR_NOW): asked with a character wearing only the head things, so no shirt
    const was = typeof PXW_CHAR_NOW !== 'undefined' ? PXW_CHAR_NOW : undefined;
    if (was !== undefined) PXW_CHAR_NOW = hc;
    try {
      full(blockyAirFace(skin, c._bj));
    } finally {
      if (was !== undefined) PXW_CHAR_NOW = was;
    }
  }
  else if (typeof drawTalk === 'function') drawTalk(hc, top, sc, hdy, typeof MOUTH_Y !== 'undefined' ? MOUTH_Y : 0);
  if (typeof blankFaceOn === 'function' && blankFaceOn(hc)) {
  } else if (c.emo && typeof drawEmoFace === 'function') drawEmoFace(hc, top, sc, hdy);
  else if (c._dance && typeof blockyImg === 'function') full(blockyImg(skin, 'expr_nice') || blockyImg('porcelain', 'expr_nice')); // /dance smile
  g.restore();
  // (owner, Dec 6 2026: "laging overlap ang hat at hair sa eye na wearable") eyes / mask / mouth / beard first, then the
  // hair, then the hat on top
  const hatW = WEAR_BY_ID[headEq.hat],
    faceC = Object.create(c),
    hairC = Object.create(c);
  faceC.equipped = Object.assign({}, headEq, { hat: null, hair: null });
  hairC.equipped = headEq.hair && !(hatW && hatW.hideHair) ? { hair: headEq.hair } : {};
  neckClip();
  drawWorn(faceC, top, sc, hdy);
  if (hairC.equipped.hair) drawWorn(hairC, top, sc, hdy);
  g.restore();
  if (headEq.hat) {
    // a pixel hat / suit is painted into the body frame (outfitBody), not by drawWorn: its pixels (the frame with it
    // minus the frame without it) are drawn whole over the giant
    const hl = im && giantHatLayer(im, 'skin_' + skin + '_' + fr, headEq.hat);
    if (hl) g.drawImage(hl, (-FR.w * k) / 2, top + hdy * k, FR.w * k, FR.h * k);
    drawWorn(hatC, top, sc, hdy);
  }
  g.imageSmoothingEnabled = false;
  // (owner, Dec 6 2026: tried a held tool in the front fist, then "wag mo na lagyan ng weapon yung giant": no tool is
  // drawn; giantArm's `tool` argument is kept but not used)
  giantArm(skin, 'giant_arm_front', GIANT.front, arms.front, top, k);
  g.restore();
  g.imageSmoothingEnabled = false;
  const headTop = top + (nameRow(hc) + hdy) * k;
  const tagW = drawNameTag(c.name, cx, headTop - 4 * Z, c.flag);
  if (c.say) drawBubble(c.say.text, cx, headTop - 11 * Z, Math.min(1, c.say.t * 2));
  g.imageSmoothingEnabled = smooth;
  return { cx, headTop, tagW, bald: top + (4 + hdy) * sc * Z };
}
// (owner, Dec 6 2026: giant-sit.aseprite, "add mo ito kapag nakaupo siya sa chair") sitting on a chair / couch: the
// giant with shorts and legs (giant_sit.png), the bottom of the shorts on the seat, facing as the seat turns him
function giantSeat(c, ox, oy) {
  const r = c.rest;
  if (!r || r.k !== 'sit' || typeof SEATS === 'undefined' || SEATS[r.id] === undefined) return null;
  const k = (CHAR_H / FR.h) * Z,
    seatY = oy + r.ty * TS * Z + SEATS[r.id] * 2 * Z;
  return {
    cx: Math.round(ox + r.tx * TS * Z + (TS / 2) * Z),
    top: Math.round(seatY - (GIANT.at[1] + GIANT.sitRow * GIANT.px) * k),
    face: typeof seatFace === 'function' ? seatFace(r, c.face) : c.face,
  };
}
drawCharacter = ((prev) =>
  function (c, ox, oy, ...a) {
    if (!giantOn(c) || c.dead || c.portrait || (typeof swimPose === 'function' && swimPose(c))) return prev(c, ox, oy, ...a);
    if (c.rest) {
      const seat = giantSeat(c, ox, oy);
      return seat ? drawGiant(c, ox, oy, seat) : prev(c, ox, oy, ...a); // (a bed: the normal sleeper)
    }
    return drawGiant(c, ox, oy);
  })(drawCharacter);
// (no preload: the giant's pictures load the first time a giant is drawn, so they do not slow the game's start)

// (owner, Dec 6 2026: "kahit effects ng mga weapon alisin mo kapag naka gamit ng giant ring") while a giant is drawn its
// hand holds nothing for every drawCharacter wrapper (weapon glows, trails, slashes, gun arms...): skinwait.js, the
// outermost wrapper, runs the whole draw through this. The Hand slot is emptied only for that moment and put back.
function giantNoTool(c, draw) {
  if (!giantOn(c)) return draw();
  const eq = c.equipped,
    hand = c.hand,
    eqHand = eq ? eq.hand : undefined;
  c.hand = 'fist';
  if (eq) eq.hand = null;
  try {
    return draw();
  } finally {
    c.hand = hand;
    if (eq) eq.hand = eqHand;
  }
}
// ... and the effects thrown into the world (sparkles / flames round the held tool, the sparks on a hit): skinwait.js
// (loaded last, outside every tool's own wrapper) calls this once
// tools a giant still uses as themselves (not weapons): see giantLateHooks
const GIANT_KEEP_TOOLS = new Set(['fishing_rod', 'golden_rod', 'noah_rod', 'paint_brush', 'hand_flashlight', 'blue_umbrella', 'red_balloon', 'ride_skateboard', 'wrench']);
function giantLateHooks() {
  const meGiant = () => typeof equipped !== 'undefined' && !!equipped && equipped.ring === GIANT.id;
  // (owner, Dec 18 2026: "kapag naka giant ring wag mo na ilabas yung mga effects ng mga weapon gawin mo na lang na yung
  // suntok na mismo yung ginagawa niya as break") a giant breaks with its fist: while you act (break / punch), a
  // weapon in your hand or Hand slot is put away for that moment, so no weapon does its own thing (scythe beams and
  // 4-tile sweeps, flying slashes, arrows, lasers, water shots, sparkles...) and the sound is the punch. Tools that are
  // not weapons (GIANT_KEEP_TOOLS: rods, brush, flashlight...) still work. The weapon's breaking strength is kept
  // (hitsNeeded sees the real hand).
  let giantReal = null;
  const giantWeapon = (id) => !!id && id !== 'fist' && !!TOOLS[id] && !GIANT_KEEP_TOOLS.has(id),
    giantFist = (fn) => {
      if (!meGiant() || giantReal || typeof hand === 'undefined') return fn();
      const h = hand,
        eh = equipped.hand,
        held = h === 'fist' || !h ? eh : h;
      if (!giantWeapon(held)) return fn();
      giantReal = { h, eh };
      if (h !== 'fist' && TOOLS[h]) hand = 'fist';
      if (giantWeapon(eh)) equipped.hand = null;
      try {
        return fn();
      } finally {
        hand = giantReal.h;
        equipped.hand = giantReal.eh;
        giantReal = null;
      }
    };
  // (owner, Dec 18 2026: "kapag suot yung giant ring yung sa laser visor tumutunog parin") a giant's hit always
  // sounds like the punch: no Laser Visor / Laser Eyes zap, no scythe laser, blade slash or void whoosh, yours or
  // another giant's (net.js plays only those loud kinds for others, so a giant is not heard there at all)
  punchSfx = ((prev) =>
    function (h, eq, ...a) {
      if (eq && eq.ring === GIANT.id) return 'punch';
      return prev(h, eq, ...a);
    })(punchSfx);
  act = ((prev) =>
    function (...a) {
      return giantFist(() => prev.apply(this, a));
    })(act);
  hitsNeeded = ((prev) =>
    function (...a) {
      if (!giantReal) return prev.apply(this, a);
      const h = hand,
        eh = equipped.hand;
      hand = giantReal.h;
      equipped.hand = giantReal.eh;
      try {
        return prev.apply(this, a);
      } finally {
        hand = h;
        equipped.hand = eh;
      }
    })(hitsNeeded);
  // the hit sparks: fxWho = whose hit (null = you)
  toolSparkles = ((prev) =>
    function (...a) {
      const who = typeof fxWho !== 'undefined' ? fxWho : null;
      if (who ? giantOn(who) : meGiant()) return;
      return prev.apply(this, a);
    })(toolSparkles);
  // the sparkles / flames round a held tool, every 0.22 s: giants hold nothing for that moment
  stepToolFx = ((prev) =>
    function (...a) {
      const was = [],
        empty = (eq) => {
          if (eq && eq.hand) {
            was.push([eq, 'hand', eq.hand]);
            eq.hand = null;
          }
        };
      if (meGiant() && typeof hand !== 'undefined') {
        was.push(['me', null, hand]);
        hand = 'fist';
        empty(equipped);
      }
      if (typeof Net !== 'undefined' && Net.remotes)
        for (const r of Net.remotes.values())
          if (giantOn(r)) {
            was.push([r, 'hand', r.hand]);
            r.hand = 'fist';
            empty(r.equipped);
            if (r.eq !== r.equipped) empty(r.eq);
          }
      try {
        return prev.apply(this, a);
      } finally {
        for (const [o, k, v] of was.reverse()) o === 'me' ? (hand = v) : (o[k] = v);
      }
    })(stepToolFx);
  // your own swing's beams (Nocturn / Autumn Scythe: reaperscythe.js, autumnbeam.js)
  if (typeof noctShoot === 'function')
    noctShoot = ((prev) =>
      function (name, ...a) {
        if (meGiant() && typeof playerName !== 'undefined' && name === playerName) return;
        if (typeof Net !== 'undefined' && Net.remotes) for (const r of Net.remotes.values()) if (r.name === name && giantOn(r)) return;
        return prev.call(this, name, ...a);
      })(noctShoot);
  if (typeof autumnHops === 'function')
    autumnHops = ((prev) =>
      function (i, t, mine, ...a) {
        if (mine && meGiant()) return;
        return prev.call(this, i, t, mine, ...a);
      })(autumnHops);
}
