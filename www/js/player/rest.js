// Sitting and sleeping: stand still on a chair (or toilet) and you sit down on it (the owner's sitting pose); stand
// still on a bed and you lie down in it, eyes shut, with Zzz floating up. Walking, jumping or punching gets you up.
// Other players see it too (the `rs` field of the position message).
// ===== rest =====
// seat / mattress height: the cell (of 16, 2 world px each) of the furniture's top surface
const SEATS = { wooden_chair: 10, toilet: 8 }; // (Dec 9 2026: wooden_chair 9 -> 10, the owner's new chair picture's seat is 2 px lower)
const BEDS = {
  bed: { top: 9, blanket: ['#3a6ad0', '#8aa8ff', '#24469a'] },
  hospital_bed: { top: 8, blanket: ['#9fc0e8', '#c8dcf5', '#6a8ab8'] },
};
// bathtubs (bath.js): stand still in one and you get in, only your head over the water, eyes shut
const BATHS = { bathtub: 1 };
// lying in a bed: the blanket covers the body from this row of the frame down (the blocky chin, sprite row 23)
const BLANKET_ROW = 140;
// sleeping in a Bed / /sleep standing (owner, Nov 20 2026, his bedsleep.png: "like this"): his bed behind
// (bed_back.png: pillow / headboard) and in front (bed_front.png: blanket and bed), the character's own head between
// them where his picture has it (BED_HEAD_DX / DY sprite px from the standing head), cut off at his blanket row.
// The frame stands with its feet on feetY. Returns the top of the bald head.
const BED_HEAD_DX = 2, // sprite px (his picture faces left; mirrored in the game)
  BED_HEAD_DY = -5,
  BED_CUT_ROW = 4 + 18 * 6; // frame row: his blanket's top row (18)
// the pictures per bed: the Bed = his picture, the Hospital Bed = it recoloured (look_cut.py)
const BED_PICS = { bed: ['bed_back', 'bed_front'], hospital_bed: ['bed_back_hospital', 'bed_front_hospital'] };
function bedSleep(c, cx, feetY, sc, id = 'bed') {
  const [bk, fk] = BED_PICS[id] || BED_PICS.bed,
    k = sc * Z,
    top = feetY - FR.h * k,
    back = IMG[bk],
    front = IMG[fk],
    im = IMG['skin_' + c.skin + '_closed'] || IMG['skin_' + c.skin + '_open'],
    hx = -BED_HEAD_DX * 6 * k,
    htop = top + BED_HEAD_DY * 6 * k * (1 - Math.sin(now / 650) * 0.01);
  const px = cx - (FR.w / 2 + 40) * k,
    W = (FR.w + 80) * k,
    H = FR.h * k;
  g.imageSmoothingEnabled = false;
  if (back && back.width) g.drawImage(back, px, top, W, H);
  g.save();
  g.beginPath();
  g.rect(cx - 200 * Z, top - 200 * Z, 400 * Z, 200 * Z + BED_CUT_ROW * k);
  g.clip();
  g.translate(Math.round(cx + hx), 0);
  drawBehind(c, htop, sc, 0);
  if (im) g.drawImage(outfitBody(im, 'skin_' + c.skin + '_closed', c.equipped || {}), (-FR.w * k) / 2, htop, FR.w * k, FR.h * k);
  const sf = typeof blockyImg === 'function' ? blockyImg(c.skin, 'expr_sleep') || blockyImg('porcelain', 'expr_sleep') : null;
  if (sf) g.drawImage(sf, (-FR.w * k) / 2, htop, FR.w * k, FR.h * k);
  drawWorn(c, htop, sc, 0);
  g.restore();
  g.imageSmoothingEnabled = false;
  if (front && front.width) g.drawImage(front, px, top, W, H);
  return htop + 4 * 6 * k + 3 * 6 * k; // the bald head's top (sprite row 7, moved)
}
// in a bed / asleep standing (owner, Nov 20 2026: his picture; "the head a bit smaller, the blanket over the head too"):
// the bed, then only the HEAD (cut off at the chin) BED_HEAD smaller, its chin BED_SINK under the blanket's top line,
// then the bed's blanket (the bed picture from that line down) again OVER it. His sleep face; head things come along.
const BED_HEAD = 0.8,
  BED_SINK = 1.5; // world px (owner's picture: the mouth just over the blanket, the chin under it)
function bedHead(c, body, cx, sc, k, bedId, bedX, bedY, blanketY) {
  const chinY = blanketY + BED_SINK * Z,
    top = chinY - BLANKET_ROW * k * (1 + Math.sin(now / 650) * 0.012),
    bed = decoCanvas(bedId, 0);
  g.imageSmoothingEnabled = false;
  g.drawImage(bed, bedX, bedY, TS * Z, TS * Z);
  g.save();
  g.beginPath();
  g.rect(cx - 200 * Z, chinY - 200 * Z, 400 * Z, 200 * Z);
  g.clip();
  g.translate(Math.round(cx), chinY);
  g.scale(BED_HEAD, BED_HEAD);
  g.translate(0, -chinY);
  drawBehind(c, top, sc, 0);
  g.drawImage(body, (-FR.w * k) / 2, top, FR.w * k, FR.h * k);
  const sf = typeof blockyImg === 'function' ? blockyImg(c.skin, 'expr_sleep') || blockyImg('porcelain', 'expr_sleep') : null;
  if (sf) g.drawImage(sf, (-FR.w * k) / 2, top, FR.w * k, FR.h * k);
  drawWorn(c, top, sc, 0);
  g.restore();
  // the blanket over the head's lower part: the bed picture from the blanket's line down
  const sy = ((blanketY - bedY) / (TS * Z)) * bed.height;
  g.imageSmoothingEnabled = false;
  g.drawImage(bed, 0, sy, bed.width, bed.height - sy, bedX, blanketY, TS * Z, bedY + TS * Z - blanketY);
  return chinY - (BLANKET_ROW - 4) * k * BED_HEAD; // the top of the (smaller) bald head
}
const REST_DELAY = 3; // seconds of standing still on the chair / bed before you sit or lie down (owner: was 5, too slow)
// the sitting picture: 40 px of room on each side of our 118 px frame; the row it sits on; clothes rows on it
const SIT_MOUTH_Y = 96; // the mouth line on the old sitting face (not used: the standing head is used now)
// Sitting keeps the normal standing face (owner, Oct 22 2026): the sitting picture's head (rows above SIT_HEAD_CUT,
// fitted onto the standing head) is replaced by the standing frame's head, with its blinking; so talking uses MOUTH_Y.
// Nov 20 2026: the owner's blocky sit_look (look_cut.py): the blocky head ends above sprite row 23 = frame row 142
const SIT_HEAD_CUT = 142;
const SIT_HEADS = {};
function sitWithHead(skinName, fr) {
  const k = skinName + ':' + fr;
  if (SIT_HEADS[k]) return SIT_HEADS[k];
  const base = sitBody(skinName),
    head = IMG['skin_' + skinName + '_' + fr] || IMG['skin_' + skinName + '_open'];
  if (!base || !head || !head.width) return base;
  const c = document.createElement('canvas');
  c.width = base.width;
  c.height = base.height;
  const x = c.getContext('2d');
  x.drawImage(base, 0, 0);
  x.clearRect(0, 0, c.width, SIT_HEAD_CUT);
  x.drawImage(head, 0, 0, FR.w, SIT_HEAD_CUT, SIT_PAD, 0, FR.w, SIT_HEAD_CUT);
  return (SIT_HEADS[k] = c);
}
const SIT_PAD = 40,
  SIT_SEAT_ROW = 193, // sit_look.png: the bottom row of the brown shorts (thighs) rests on the seat
  SIT_BANDS = { shirt: [142, 171], pants: [172, 197], feet: 196, pose: 'sit' };
// the sitting picture in a skin tone: skin pixels scaled from the picture's (porcelain) skin to that tone
const SITS = {};
function sitBody(skinName) {
  if (SITS[skinName]) return SITS[skinName];
  // the owner's blocky sitting look (Nov 20 2026), already in every skin tone (art-source/character/look_cut.py)
  // (Nov 20 2026 later, owner: "sitting, the rod should still slant") without the front sleeve: drawResting draws that
  // sleeve with blockybody.js, turned like when standing, holding the tool
  const own = typeof blockyImg === 'function' ? blockyImg(skinName, 'sit_noarm') : null;
  if (own) return (SITS[skinName] = own);
  if (typeof blockyImg === 'function') return null; // still loading: nothing for a frame rather than the old picture
  const im = IMG.sit_body;
  if (!im || !im.width) return null;
  const c = document.createElement('canvas');
  c.width = im.width;
  c.height = im.height;
  const x = c.getContext('2d');
  x.drawImage(im, 0, 0);
  // the sitting picture's own skin is a warmer orange than the standing frames (owner: the colour changed when
  // sitting down), so every skin tone, porcelain too, is matched to the standing face's most common colour
  const stand = IMG['skin_' + skinName + '_open'];
  if (stand && stand.width)
    try {
      const d = x.getImageData(0, 0, c.width, c.height),
        p = d.data,
        isSkin = (r, gg, bb) => r > 120 && r - bb > 30 && r - bb < 150 && gg < r && bb > 50,
        a = commonColor(p, (r, gg, bb) => isSkin(r, gg, bb)),
        b = faceColor(stand),
        kk = [0, 1, 2].map((i) => b[i] / a[i]);
      for (let i = 0; i < p.length; i += 4) {
        const r = p[i],
          gg = p[i + 1],
          bb = p[i + 2];
        if (!p[i + 3] || !(r > 120 && r - bb > 30 && r - bb < 150 && gg < r && bb > 50)) continue; // skin and its shades
        p[i] = Math.min(255, r * kk[0]);
        p[i + 1] = Math.min(255, gg * kk[1]);
        p[i + 2] = Math.min(255, bb * kk[2]);
      }
      x.putImageData(d, 0, 0);
    } catch (e) {}
  return (SITS[skinName] = c);
}
// the most common colour among the pixels that pass ok (rgba data)
function commonColor(p, ok) {
  const n = new Map();
  let best = [253, 207, 172],
    most = 0;
  for (let i = 0; i < p.length; i += 4) {
    if (p[i + 3] < 200 || !ok(p[i], p[i + 1], p[i + 2])) continue;
    const k = (p[i] << 16) | (p[i + 1] << 8) | p[i + 2],
      v = (n.get(k) || 0) + 1;
    n.set(k, v);
    if (v > most) (most = v), (best = [p[i], p[i + 1], p[i + 2]]);
  }
  return best;
}
// the skin colour of a standing frame: the most common colour on the face (not the outline, eyes or eye whites)
function faceColor(im) {
  const c = document.createElement('canvas');
  c.width = im.width;
  c.height = im.height;
  const x = c.getContext('2d');
  x.drawImage(im, 0, 0);
  const p = x.getImageData(Math.round(im.width * 0.25), Math.round(im.height * 0.14), Math.round(im.width * 0.5), Math.round(im.height * 0.3)).data;
  return commonColor(p, (r, gg, bb) => r + gg + bb > 150 && !(r > 235 && gg > 235 && bb > 235));
}
let stillT = 0,
  stillAt = -1;
// called every step (physics.js): sit or lie down when standing still on a seat or bed
function updateRest(dt) {
  const dir = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
  // punching or placing from a chair / couch keeps you sitting (owner, Oct 23 2026); in a bed it still wakes you
  const seated = P.rest && P.rest.k === 'sit';
  const still = P.ground && !dir && !P.dead && (seated || (!P.punch && !P.place)) && Math.abs(P.vx) < 4 && P.kbT <= 0;
  if (!still) return (stillT = 0), (P.rest = null);
  const tx = Math.floor((P.x + P.w / 2) / TS),
    ty = Math.floor((P.y + P.h - 1) / TS);
  const b = inW(tx, ty) && BLOCK[fg[at(tx, ty)]],
    kind = b && (SEATS[b.id] !== undefined ? 'sit' : BEDS[b.id] ? 'sleep' : BATHS[b.id] && bathOn(at(tx, ty)) ? 'bath' : null);
  if (!kind) return (stillT = 0), (P.rest = null);
  // the REST_DELAY count only runs while you stand still on this very chair / bed
  if (stillAt !== at(tx, ty)) (stillAt = at(tx, ty)), (stillT = 0);
  stillT += dt;
  if (stillT >= REST_DELAY && !(P.rest && P.rest.tx === tx && P.rest.ty === ty)) {
    // someone else is already lying in this bed (or sitting on this chair): you stay standing
    if (restTaken(tx, ty)) {
      if (takenToastAt !== at(tx, ty)) {
        takenToastAt = at(tx, ty);
        toast(kind === 'sleep' ? 'Someone is already sleeping here' : kind === 'bath' ? 'Someone is already in this bath' : 'Someone is already sitting here');
      }
      return (P.rest = null);
    }
    takenToastAt = -1;
    P.rest = { k: kind, tx, ty, id: b.id };
    // on a chair / couch you turn the way it faces (right-facing couch: right, left-facing: left), and you keep
    // facing that way when you get up
    // (flipped, owner Oct 22 2026: a couch / chair turned left seats you facing right, and the other way round)
    // (owner, Nov 24 2026: flipped back: a chair / couch turned left seats you facing LEFT)
    if (typeof faceLeftAt === 'function' && FACING.has(fg[at(tx, ty)])) P.face = faceLeftAt(at(tx, ty)) ? -1 : 1;
  }
}
let takenToastAt = -1;
// is another player resting on this tile?
function restTaken(tx, ty) {
  if (typeof Net === 'undefined' || !Net.remotes) return false;
  for (const r of Net.remotes.values()) if (r.rest && r.rest.tx === tx && r.rest.ty === ty) return true;
  return false;
}
// the rest of a remote player, from its message (checked against our own copy of the world)
function restFromNet(rs) {
  if (!Array.isArray(rs)) return null;
  const [k, tx, ty] = rs,
    b = inW(tx, ty) && BLOCK[fg[at(tx, ty)]];
  if (!b) return null;
  if (k === 'sit' && SEATS[b.id] !== undefined) return { k, tx, ty, id: b.id };
  if (k === 'sleep' && BEDS[b.id]) return { k, tx, ty, id: b.id };
  if (k === 'bath' && BATHS[b.id] && bathOn(at(tx, ty))) return { k, tx, ty, id: b.id }; // (off: bath.js)
  return null;
}

// the way a sitter faces: a chair / couch turned left seats you facing right and the other way round; other seats
// (Toilet) keep the player's own way
function seatFace(r, own) {
  const i = at(r.tx, r.ty);
  return typeof faceLeftAt === 'function' && FACING.has(fg[i]) ? (faceLeftAt(i) ? -1 : 1) : own; // (Nov 24 2026: flipped)
}
const sittingNow = () => !!(P.rest && P.rest.k === 'sit');

// ---------- the weapon / tool in the hand while sitting (owner, Nov 1 2026) ----------
// Sitting used to hide the held tool. Now it sits in the hand that rests on the knees (the arm on the back side of
// the sitting picture: screen left when facing right, mirrored when facing left), held like when standing (same
// picture, size and turn, via drawArmWithTool, so scythes / bows / guns keep their own looks), drawn WHOLE in front of
// the body and legs (owner: it may cover the feet). The hand is then drawn again over the handle so it holds it.
const SIT_HAND = [102, 184], // sit_look.png px: where the hand grips (the bottom of the front sleeve's hand)
  SIT_HAND_BOX = [87, 172, 123, 190]; // x0, y0, x1, y1 (sit_look.png px): where the hand is looked for
let SIT_HAND_MASK = null; // sit.png pixel indices of the hand (skin + its outline)
function sitHandMask() {
  if (SIT_HAND_MASK) return SIT_HAND_MASK;
  const im = typeof blockyImg === 'function' ? blockyImg('porcelain', 'sit_look') : IMG.sit_body;
  if (!im || !im.width) return null;
  try {
    const c = document.createElement('canvas');
    c.width = im.width;
    c.height = im.height;
    const x = c.getContext('2d');
    x.drawImage(im, 0, 0);
    const W = c.width,
      p = x.getImageData(0, 0, W, c.height).data,
      [x0, y0, x1, y1] = SIT_HAND_BOX,
      skin = (k) => {
        const r = p[k * 4],
          gg = p[k * 4 + 1],
          bb = p[k * 4 + 2];
        return p[k * 4 + 3] > 100 && r > 120 && r - bb > 30 && r - bb < 150 && gg < r && bb > 50;
      },
      dark = (k) => p[k * 4 + 3] > 100 && p[k * 4] + p[k * 4 + 1] + p[k * 4 + 2] < 200,
      out = [];
    for (let y = y0; y < y1; y++)
      for (let xx = x0; xx < x1; xx++) {
        const k = y * W + xx;
        if (skin(k)) out.push(k);
        else if (dark(k)) {
          // the outline round the hand: a dark pixel touching a skin pixel of the hand
          let near = false;
          for (let dy = -1; dy <= 1 && !near; dy++)
            for (let dx = -1; dx <= 1 && !near; dx++) {
              const yy = y + dy,
                xq = xx + dx;
              if (yy >= y0 && yy < y1 && xq >= x0 && xq < x1 && skin(yy * W + xq)) near = true;
            }
          if (near) out.push(k);
        }
      }
    SIT_HAND_MASK = out;
  } catch (e) {
    SIT_HAND_MASK = []; // can't read pixels (page opened as a file): no hand over the handle
  }
  return SIT_HAND_MASK;
}
// the hand alone, cut out of the (recoloured / dressed) sitting body canvas
const SIT_HAND_PICS = new Map();
function sitHandPic(body, key) {
  if (SIT_HAND_PICS.has(key)) return SIT_HAND_PICS.get(key);
  const mask = sitHandMask();
  if (!mask) return null; // picture not loaded yet: try again next frame
  let res = null;
  if (mask.length)
    try {
      const W = body.width,
        H = body.height,
        src = body.getContext('2d').getImageData(0, 0, W, H).data,
        c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      const x = c.getContext('2d'),
        d = x.createImageData(W, H);
      for (const k of mask) for (let j = 0; j < 4; j++) d.data[k * 4 + j] = src[k * 4 + j];
      x.putImageData(d, 0, 0);
      res = c;
    } catch (e) {}
  if (SIT_HAND_PICS.size > 60) SIT_HAND_PICS.clear();
  SIT_HAND_PICS.set(key, res);
  return res;
}
// inside drawResting's transform (x 0 = the seat's middle, mirrored by the seat's way)
function drawSitTool(c, body, bodyKey, top, k) {
  const eq = c.equipped || {},
    id = heldTool(c.hand) && c.hand !== 'wrench' ? c.hand : heldTool(eq.hand) ? eq.hand : null;
  if (!id || (typeof hideHold !== 'undefined' && hideHold)) return;
  g.save();
  g.translate(0, top);
  g.scale(k, k);
  // body-sprite space: drawArmWithTool takes x from the standing frame's left edge; the sitting picture has SIT_PAD
  // more room on its left
  drawArmWithTool(id, null, [SIT_HAND[0] - SIT_PAD, SIT_HAND[1]], 0, TOOL_TURN, 0);
  g.restore();
  const hp = body && sitHandPic(body, bodyKey);
  g.imageSmoothingEnabled = true;
  if (hp) g.drawImage(hp, (-FR.w / 2 - SIT_PAD) * k, top, hp.width * k, hp.height * k);
}

// ---------- drawing ----------
function drawResting(c, ox, oy) {
  const r = c.rest,
    sc = CHAR_H / FR.h,
    k = sc * Z,
    eq = c.equipped || {},
    tileX = ox + r.tx * TS * Z,
    tileY = oy + r.ty * TS * Z,
    breathe = Math.sin(now / 650);
  g.save();
  if (c.spawnT > 0) g.globalAlpha = 1 - c.spawnT / SPAWN_FADE;
  g.imageSmoothingEnabled = true;
  let tagX, tagY, sitSwing = null;
  if (r.k === 'sit') {
    // the owner's sitting pose (legs out in front), its head exactly where the standing head is, so hair and
    // hats fit; skin tone and clothes repainted like the standing body; bottom on the seat
    const angry = c.angry > 0,
      fr = angry ? 'open' : frameAt(now + (c.blink || 0)), // blinking like when standing (not while angry)
      sitPic = sitWithHead(c.skin, fr),
      body = sitPic ? outfitBody(sitPic, 'sit_' + c.skin + '_' + fr, eq, SIT_BANDS) : null, // (null for a frame while it loads)
      seatY = tileY + SEATS[r.id] * 2 * Z,
      cx = tileX + (TS / 2) * Z,
      // no breathing bob while sitting (owner, Oct 24 2026: rounded to whole pixels it made the sitter shake)
      top = Math.round(seatY - SIT_SEAT_ROW * k),
      // flipped (owner): a chair or couch turned to the left (furniture.js) seats you facing right, and the other way
      face = seatFace(r, c.face);
    // punching / placing while sitting (owner, Oct 23 2026): you stay seated, the arm reaches out from the
    // shoulder like when standing (a tool swings at the end of it), behind the body
    // (owner, Nov 1 2026) breaking with a weapon / tool while sitting swings THAT weapon like when standing (its own
    // swing, slash and effects, drawn after the body); the bare-fist punch is only for an empty hand
    const pc = Object.assign({}, c, { face }),
      // the held / Hand-slot tool; one the blocky front sleeve holds is drawn with that sleeve (below), turned like
      // when standing (the fishing rod slants up, punches swing it), not by the old sitting arm
      held = heldTool(c.hand) && c.hand !== 'wrench' ? c.hand : heldTool(eq.hand) ? eq.hand : null,
      bOwn = !!(held && typeof blockyOwnsTool === 'function' && blockyOwnsTool(held)),
      swinging = !!(heldTool(c.hand) && c.punch && c.hand !== 'wrench') && !bOwn;
    if ((c.punch || c.place) && !swinging) drawPunch(pc, Math.round(cx), top, sc, ox, oy);
    if (laserFace(eq) && c.punch) drawLaser(pc, Math.round(cx), top, sc, ox, oy);
    if (swinging) sitSwing = { pc, cx: Math.round(cx), top, sc };
    g.translate(Math.round(cx), 0);
    g.scale(face, 1);
    drawBehind(c, top, sc, 0);
    // (owner, Nov 24 2026: emotes and /dance work seated, "only the hands") the back sleeve too while /omg or /dance
    // moves it (it is hidden behind the body otherwise, not in sit_noarm.png)
    // (owner, Dec 8 2026: "kapag naka wear yung black car or red hindi lumalabas yung void cleaver at timber club") and
    // always with a weapon held up in the BACK hand (pxswords.js `back`: the cleavers, the Timber Club): it is drawn by
    // that sleeve, so seated (a chair, a car...) it was never drawn
    const backHeld = !!(held && typeof pxsUp === 'function' && (pxsUp(c, held) || pxsStowed(c, held))), // (Dec 9 2026: or slung on the back, the Bound Blade)
      armsUp = typeof blockySleeves === 'function' && (backHeld || (!(c.punch || c.place) && (c._dance || ((c.emo === 'omg' || c.emo === 'nice') && typeof emoElapsed === 'function' && emoElapsed(c) >= 0))));
    if (armsUp) blockySleeves(pc, 'back', top, sc, 0, { wf: 0, walking: false, punching: !!(backHeld && c.punch), bj: null, cx: Math.round(cx), ox, oy, tool: held });
    if (body) g.drawImage(body, (-FR.w / 2 - SIT_PAD) * k, top, body.width * k, body.height * k);
    // the head on the sitting picture is the standing head, so the angry face fits it the same way
    if (blankFaceOn(c)) g.drawImage(blankFace(c.skin), (-FR.w / 2) * k, top, FR.w * k, FR.h * k); // (Blank Face wins over every face: Nov 23 2026)
    else if (c.joke) g.drawImage(jokeFace(c.skin, c.joke), (-FR.w / 2) * k, top, FR.w * k, FR.h * k);
    else if (angry) g.drawImage(angryFace(c.skin), (-FR.w / 2) * k, top, FR.w * k, FR.h * k);
    else drawTalk(c, top, sc, 0, MOUTH_Y); // the standing head, so the standing mouth line
    // the emote faces (/nice, /love, /omg, /cry, /sleep) and the /dance smile, like standing (render.js)
    if (blankFaceOn(c)) {
    } else if (c.emo && typeof drawEmoFace === 'function') drawEmoFace(c, top, sc, 0);
    else if (c._dance && typeof blockyImg === 'function') {
      const nf = blockyImg(c.skin, 'expr_nice') || blockyImg('porcelain', 'expr_nice');
      if (nf) g.drawImage(nf, (-FR.w / 2) * k, top, FR.w * k, FR.h * k);
    }
    drawWorn(c, top, sc, 0);
    // the front sleeve (not in sit_noarm.png) with what its hand holds: the same sleeve, shoulder and angles as
    // standing; after the worn things, so a raised weapon is in front of a hood / hat / hair (like render.js)
    // (a tool held in front goes over the aura's front pieces too, like render.js; one up behind the head does not)
    const toolFront = !!(held && !(typeof toolHeldBack === 'function' && toolHeldBack(held)));
    if (toolFront) drawAuraFront(c, top, sc, 0);
    if (typeof blockySleeves === 'function')
      blockySleeves(pc, 'front', top, sc, 0, { wf: 0, walking: false, punching: !!(c.punch || c.place), bj: null, cx: Math.round(cx), ox, oy, tool: held });
    if (!toolFront) drawAuraFront(c, top, sc, 0);
    if (!swinging && !bOwn) drawSitTool(c, body, 'sit_' + c.skin + '_' + fr + '|' + [eq.shirt, eq.pants, eq.feet].join('|'), top, k); // the held weapon / tool
    tagX = cx;
    tagY = top + nameRow(c) * sc * Z; // same height as standing (nametop.js)
  } else {
    // (owner, Nov 20 2026, his picture of the old look: "use the bed like this", then "the head goes OVER the bed") in
    // bed: the bed first, then only the HEAD over it (the body cut off at the chin, which is on the blanket's line
    // `BEDS[id].top`), eyes shut (his sleep face), breathing
    const bd = BEDS[r.id],
      im = IMG['skin_' + c.skin + '_closed'] || IMG['skin_' + c.skin + '_open'],
      body = outfitBody(im, 'skin_' + c.skin + '_closed', eq),
      cx = tileX + (TS / 2) * Z,
      hx = cx;
    // the Bed / Hospital Bed: his picture (bedSleep; recoloured for the Hospital Bed); any other bed: its tile picture
    const matY =
      BED_PICS[r.id] && IMG[BED_PICS[r.id][1]] && IMG[BED_PICS[r.id][1]].width
        ? bedSleep(c, cx, tileY + (TS + (typeof FOOT_SINK !== 'undefined' ? FOOT_SINK : 0)) * Z, sc, r.id) - 4 * k
        : bedHead(c, body, cx, sc, k, r.id, tileX, tileY, tileY + bd.top * 2 * Z) - 4 * k;
    // Zzz floating up from the head, each letter on its own beat
    g.font = `${4 * Z}px "Press Start 2P", monospace`;
    g.textAlign = 'center';
    for (let i = 0; i < 3; i++) {
      const u = (now / 1600 + i / 3) % 1,
        zx = hx + (6 + u * 7 + Math.sin(u * 6 + i) * 1.5) * Z,
        zy = matY + 8 * k - (2 + u * 12) * Z;
      g.globalAlpha = Math.sin(u * Math.PI) * 0.95;
      g.font = `${(3 + u * 2.5) * Z}px "Press Start 2P", monospace`;
      g.fillStyle = '#ffffff'; // (owner, Nov 20 2026: no outline)
      g.fillText('z', zx, zy);
    }
    g.globalAlpha = 1;
    tagX = cx;
    tagY = matY - 12 * Z; // above the head and the Zzz
  }
  g.restore();
  // the weapon swing (sitting, set above): the arm turning round the shoulder with the weapon, in front of the body
  if (sitSwing) {
    g.save();
    if (c.spawnT > 0) g.globalAlpha = 1 - c.spawnT / SPAWN_FADE;
    g.imageSmoothingEnabled = true;
    drawToolSwing(sitSwing.pc, sitSwing.cx, sitSwing.top, sitSwing.sc, ox, oy);
    g.restore();
  }
  g.imageSmoothingEnabled = false;
  const tagW = drawNameTag(c.name, tagX, tagY - 4 * Z, c.flag);
  if (c.say) drawBubble(c.say.text, tagX, tagY - 11 * Z, Math.min(1, c.say.t * 2));
  return { cx: tagX, headTop: tagY, tagW };
}
