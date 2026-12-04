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
  up: [-2.5, 2.5], // going up: [back, front] arms raised (radians; - = counter-clockwise facing right)
  swing: 0.5, // walking
  place: -1.3, // placing a block: the front arm forward
  ease: 32, // (the rise of a jump is short: the arms go up fast)
  headSlots: ['hat', 'hair', 'face', 'mask', 'mouth', 'stache', 'ear'],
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
  box: { side: 140, top: 120 }, // world px round the character the shadow pass (shadow.js) must hold for a giant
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
  return 2 * Math.PI * (((now - st.t0) / GIANT.spinMs) % 1);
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
  else if (c.walking && c.ground !== false) {
    const a = GIANT.swing * Math.sin((2 * Math.PI * (c.walkPh || 0) * 1.35) / 12);
    t = { back: -a, front: a, direct: true };
  } else t = { back: 0, front: 0 };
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
function giantArm(skin, name, sh, ang, top, k) {
  const im = giantImg(skin, name);
  if (!im) return;
  const p = GIANT.px * k,
    ox = (GIANT.at[0] - FR.w / 2) * k,
    oy = top + GIANT.at[1] * k;
  g.save();
  g.translate(ox + sh[0] * p, oy + sh[1] * p);
  g.rotate(ang);
  g.drawImage(im, -sh[0] * p, -sh[1] * p, im.width * p, im.height * p);
  g.restore();
}
function drawGiant(c, ox, oy) {
  const sc = CHAR_H / FR.h,
    k = sc * Z,
    cx = Math.round(ox + (c.x + c.w / 2) * Z),
    // floating: up and down like a ride (each player a little out of step)
    fl = -(0.5 + 0.5 * Math.sin((2 * Math.PI * now) / GIANT.floatMs + ((c.name || '').length % 7))) * GIANT.floatPx,
    top = Math.round(oy + (c.y + c.h - CHAR_H + FOOT_SINK + fl) * Z),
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
  g.scale(c.face, 1);
  if (c.hurt > 0 && Math.floor(now / 80) % 2) g.globalAlpha = 0.55;
  if (c.spawnT > 0) g.globalAlpha *= 1 - c.spawnT / SPAWN_FADE;
  // the back of long hair (and other head things drawn behind the body)
  g.imageSmoothingEnabled = true;
  drawBehind(hc, top, sc, hdy);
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
  const body = giantImg(skin, 'giant_body_' + (Math.floor(now / GIANT.ms) % GIANT.frames));
  if (body) g.drawImage(body, (GIANT.at[0] - FR.w / 2) * k, top + GIANT.at[1] * k, body.width * GIANT.px * k, body.height * GIANT.px * k);
  // the normal head, dressed with what is worn on it, on the giant's neck
  const im = IMG['skin_' + skin + '_' + fr];
  if (im) {
    const pic = outfitBody(im, 'skin_' + skin + '_' + fr, headEq),
      n = GIANT.neck;
    g.drawImage(pic, 0, 0, FR.w, n, (-FR.w * k) / 2, top + hdy * k, FR.w * k, n * k);
  }
  const full = (p) => p && g.drawImage(p, (-FR.w * k) / 2, top + hdy * k, FR.w * k, FR.h * k),
    emo = c.emo && typeof emoElapsedSafe === 'function' && emoElapsedSafe(c);
  g.imageSmoothingEnabled = true;
  if (typeof blankFaceOn === 'function' && blankFaceOn(hc)) full(blankFace(skin));
  else if (angry) full(angryFace(skin));
  else if (c._bj && c._bj !== 'land' && !emo && typeof blockyAirFace === 'function' && blockyAirFace(skin, c._bj)) full(blockyAirFace(skin, c._bj));
  else if (typeof drawTalk === 'function') drawTalk(hc, top, sc, hdy, typeof MOUTH_Y !== 'undefined' ? MOUTH_Y : 0);
  if (emo && typeof drawEmoFace === 'function' && !(typeof blankFaceOn === 'function' && blankFaceOn(hc))) drawEmoFace(hc, top, sc, hdy);
  drawWorn(hc, top, sc, hdy);
  g.imageSmoothingEnabled = false;
  giantArm(skin, 'giant_arm_front', GIANT.front, arms.front, top, k);
  g.restore();
  g.imageSmoothingEnabled = false;
  const headTop = top + (nameRow(hc) + hdy) * k;
  const tagW = drawNameTag(c.name, cx, headTop - 4 * Z, c.flag);
  if (c.say) drawBubble(c.say.text, cx, headTop - 11 * Z, Math.min(1, c.say.t * 2));
  g.imageSmoothingEnabled = smooth;
  return { cx, headTop, tagW, bald: top + (4 + hdy) * sc * Z };
}
drawCharacter = ((prev) =>
  function (c, ox, oy, ...a) {
    if (!giantOn(c) || c.dead || c.rest || c.portrait || c.rideBase || (typeof swimPose === 'function' && swimPose(c))) return prev(c, ox, oy, ...a);
    return drawGiant(c, ox, oy);
  })(drawCharacter);
// (no preload: the giant's pictures load the first time a giant is drawn, so they do not slow the game's start)
