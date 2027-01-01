// Character shadows (owner, Oct 27 2026): every character (you and the other players, with their pet, clothes,
// wings and held tool) has a soft copy of its own shape behind it, a little down and to the left (SHADOW_DX / DY
// world px), black at SHADOW_ALPHA (20%). Loaded right after jump.js so this is the outermost drawCharacter wrapper.
// How: the character is drawn on a small off-screen canvas (`g` points at it for that moment) holding only the box
// round the character (SHADOW_BOX world px; wider with a big pet), a black copy of it (source-in) goes on the
// screen first at SHADOW_ALPHA, offset, then the drawing itself (no canvas `filter`: it cost ~3 ms a character).
// The name tag and chat bubble are kept out of it (noted while drawing, drawn after on the screen) so they cast no
// shadow and stay over the pet.
// ===== shadow =====
// (owner, Jan 1 2027: "yung mga shadow ng blocks, trees, character ... medyo layo mo pa ng konti") 2 -> 3 world px
const SHADOW_DX = -3,
  SHADOW_DY = 3,
  SHADOW_ALPHA = 0.2,
  SHADOW_BOX = { l: 110, t: 40, b: 10 }; // world px round the character's box: big pets (l), hair / flames / wings (t)
// one small canvas the size of the box, reused (grown when needed)
const shadowCv = document.createElement('canvas'),
  shadowG = shadowCv.getContext('2d'),
  shadeCv = document.createElement('canvas'), // the same drawing turned black
  shadeG = shadeCv.getContext('2d');
const SHADOW_MAX_OTHERS = 8;
// the ids of the SHADOW_MAX_OTHERS other players nearest you (worked out once a frame)
let shadowNearAt = -1,
  shadowNearSet = new Set();
function shadowNear() {
  if (shadowNearAt === now) return shadowNearSet;
  shadowNearAt = now;
  const list = [];
  for (const r of Net.remotes.values()) if (r && Number.isFinite(r.x)) list.push([Math.abs(r.x - P.x) + Math.abs(r.y - P.y), r.id]);
  list.sort((a, b) => a[0] - b[0]);
  shadowNearSet = new Set(list.slice(0, SHADOW_MAX_OTHERS).map((e) => e[1]));
  return shadowNearSet;
}
let shadowBusy = false,
  shadowOff = null; // { x, y } while a character is drawn on the shadow canvas
// the name tag's width without drawing it (same sums as render.js drawNameTag)
function tagWidthOnly(name, flag) {
  g.save();
  g.font = `${3 * Z}px "Press Start 2P", monospace`;
  const w = g.measureText(name).width;
  g.restore();
  if (!(flag && typeof flagCanvas === 'function')) return w;
  const fh = Math.round(3.4 * Z);
  return w + Math.round((fh * FLAG_W) / FLAG_H) + Math.round(1.6 * Z);
}
// The worn pet trails behind (pets.js petFor: where you were PET_DELAY ago, eased): right after a jump it is still
// down on the ground, ~50 px under your feet, and on the way down it is still up in the air. The box must hold it
// too, or it is cut off (owner, Oct 28 2026: the pet vanished while jumping). Last frame's spot + a margin for the
// little it moves this frame.
function petBox(c) {
  const id = c.equipped && c.equipped.pet;
  if (!id || !PET_BY_ID[id] || typeof petState === 'undefined') return null;
  const s = petState.get(c.id ? c.id : c.name === playerName ? 'me' : null);
  if (!s || s.id !== id) return null;
  const half = petWorldW(id) / 2 + 24,
    up = PET_BY_ID[id].sky ? 130 : PET_BY_ID[id].img ? (PET_BY_ID[id].robot ? 80 : 90) : 60; // its height (Tyapa 64 px), plus a flyer's hover over the ground (flying dragons: up to ~85 px tall, over your head)
  return { l: s.x - half, r: s.x + half, t: s.y - up, b: s.y + 14 };
}
drawCharacter = ((prev) =>
  function (c, ox, oy) {
    if (!c || c.portrait || c.dead || shadowBusy || !(c.w > 0)) return prev(c, ox, oy);
    // (Dec 21 2026) a character red from a lava burn (c.burn > 0) is always drawn off screen here (to tint the
    // finished picture), with no shadow when the shadow would be off
    const burn = c.burn > 0 ? c.burn : 0;
    let noShade = false;
    if (typeof GFX !== 'undefined' && !GFX.charShadow) {
      if (!burn) return prev(c, ox, oy); // (gfx.js Character Shadow off) // (the ghost floats out of the box)
      noShade = true;
    }
    // (Dec 15 2026: lighter with many players) in a crowded world only you and the SHADOW_MAX_OTHERS other players
    // nearest you get a shadow (each one is several extra passes over its box); the rest are drawn plainly
    if (c.id && typeof Net !== 'undefined' && Net.remotes.size > SHADOW_MAX_OTHERS && !shadowNear().has(c.id)) {
      if (!burn) return prev(c, ox, oy);
      noShade = true;
    }
    const main = g,
      W = cv.width,
      H = cv.height;
    // the box on the screen (device px), clipped to the canvas
    const big = c.equipped && PET_BY_ID[c.equipped.pet] && PET_BY_ID[c.equipped.pet].img,
      side = big ? SHADOW_BOX.l : 46,
      pb = petBox(c),
      // (owner's bug, Oct 31 2026) a punch reaches further than the box: the fist's end was cut off (most of all
      // punching UP, past the 40 px over the head). The box now also holds the punch / place spot and the fist
      // round it, and a wide aura (wear.js AURA_W)
      pu = c.punch || c.place,
      fistR = 26,
      auraX = c.equipped && c.equipped.aura && typeof auraHalfW === 'function' ? auraHalfW(c.equipped.aura) : 0,
      // (owner, Nov 19 2026 build t: the bigger scythe was cut off below the feet) a tool held in the blocky hand turns
      // round the shoulder (walking, breaking: a full circle), so the box holds a circle of its reach round the shoulder
      tr = typeof shadowToolReach === 'function' ? shadowToolReach(c) : 0,
      sx = c.x + c.w / 2,
      sy = c.y + c.h - CHAR_H * 0.38,
      // (owner's video, Dec 4 2026) the Giant Ring's giant (giant.js), its big wings and raised / spinning arms went past
      // the box and were cut off flat: a giant's box is much bigger
      gi = typeof giantOn === 'function' && giantOn(c) ? GIANT.box : null,
      bl = Math.min(c.x - side, gi ? sx - gi.side : Infinity, pb ? pb.l : Infinity, pu ? pu.x - fistR : Infinity, c.x + c.w / 2 - auraX, tr ? sx - tr : Infinity),
      br = Math.max(c.x + c.w + side, gi ? sx + gi.side : -Infinity, pb ? pb.r : -Infinity, pu ? pu.x + fistR : -Infinity, c.x + c.w / 2 + auraX, tr ? sx + tr : -Infinity),
      bt = Math.min(c.y - SHADOW_BOX.t, gi ? c.y - gi.top : Infinity, pb ? pb.t : Infinity, pu ? pu.y - fistR : Infinity, tr ? sy - tr : Infinity),
      bb = Math.max(c.y + c.h + SHADOW_BOX.b, pb ? pb.b : -Infinity, pu ? pu.y + fistR : -Infinity, tr ? sy + tr : -Infinity),
      m = main.getTransform(),
      p0 = m.transformPoint(new DOMPoint(ox + bl * Z, oy + bt * Z)),
      p1 = m.transformPoint(new DOMPoint(ox + br * Z, oy + bb * Z)),
      x0 = Math.max(0, Math.floor(Math.min(p0.x, p1.x))),
      y0 = Math.max(0, Math.floor(Math.min(p0.y, p1.y))),
      x1 = Math.min(W, Math.ceil(Math.max(p0.x, p1.x))),
      y1 = Math.min(H, Math.ceil(Math.max(p0.y, p1.y))),
      bw = x1 - x0,
      bh = y1 - y0;
    if (bw <= 0 || bh <= 0) return prev(c, ox, oy); // off screen
    if (shadowCv.width < bw || shadowCv.height < bh) {
      shadowCv.width = shadeCv.width = Math.max(shadowCv.width, bw);
      shadowCv.height = shadeCv.height = Math.max(shadowCv.height, bh);
    }
    shadowG.setTransform(1, 0, 0, 1, 0, 0);
    shadowG.clearRect(0, 0, bw, bh);
    shadowG.setTransform(m.a, m.b, m.c, m.d, m.e - x0, m.f - y0);
    shadowG.globalAlpha = main.globalAlpha;
    shadowG.imageSmoothingEnabled = main.imageSmoothingEnabled;
    shadowG.globalCompositeOperation = 'source-over';
    shadowG.filter = 'none';
    // the name tag and bubble: noted now, drawn on the screen afterwards
    const tag = drawNameTag,
      bub = drawBubble,
      later = [],
      note = (fn, a) => {
        const t = g.getTransform();
        if (g === shadowG) {
          t.e += x0; // back to screen px
          t.f += y0;
        }
        later.push({ fn, a, m: t, al: g.globalAlpha });
      };
    drawNameTag = function (...a) {
      note(tag, a);
      return tagWidthOnly(a[0], a[3]);
    };
    drawBubble = (...a) => note(bub, a);
    let r;
    // (owner, Oct 31 2026: fading in at the door showed the BALD head through the hair) the fade-in and the hurt
    // blink are done here, on the finished picture: the character is drawn whole at full strength off screen and
    // then put on the screen see-through, so nothing under the hair / clothes shows through them
    const fade =
        (c.hurt > 0 && Math.floor(now / 80) % 2 ? 0.55 : 1) * (c.spawnT > 0 ? Math.max(0, 1 - c.spawnT / SPAWN_FADE) : 1),
      keep = [c.spawnT, c.hurt];
    c.spawnT = 0;
    c.hurt = 0;
    shadowG.globalAlpha = 1;
    shadowBusy = true;
    g = shadowG;
    shadowOff = { x: x0, y: y0 }; // (build p: what to add to a point drawn here to get the screen's: asteroids.js gunNoteTip)
    try {
      r = prev(c, ox, oy);
    } finally {
      g = main;
      shadowOff = null;
      shadowBusy = false;
      drawNameTag = tag;
      drawBubble = bub;
      c.spawnT = keep[0];
      c.hurt = keep[1];
    }
    // its shape in black (a canvas drop-shadow filter would do it in one go, but costs ~3 ms a character)
    shadeG.globalCompositeOperation = 'copy';
    shadeG.drawImage(shadowCv, 0, 0, bw, bh, 0, 0, bw, bh);
    shadeG.globalCompositeOperation = 'source-in';
    shadeG.fillStyle = '#000';
    shadeG.fillRect(0, 0, bw, bh);
    // on the screen: the shadow a little down-left, then the drawing over it
    const dx = Math.round(SHADOW_DX * Z * m.a),
      dy = Math.round(SHADOW_DY * Z * m.d);
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-over';
    const base = main.globalAlpha;
    if (!noShade) {
      g.globalAlpha = base * SHADOW_ALPHA * fade;
      g.drawImage(shadeCv, 0, 0, bw, bh, x0 + dx, y0 + dy, bw, bh);
    }
    g.globalAlpha = base * fade;
    g.drawImage(shadowCv, 0, 0, bw, bh, x0, y0, bw, bh);
    if (burn) {
      // (owner, Dec 21 2026: "nag rered siya para mukang napapaso") his shape in red over him, fading with c.burn
      shadeG.globalCompositeOperation = 'copy';
      shadeG.drawImage(shadowCv, 0, 0, bw, bh, 0, 0, bw, bh);
      shadeG.globalCompositeOperation = 'source-in';
      shadeG.fillStyle = 'rgb(255,40,20)';
      shadeG.fillRect(0, 0, bw, bh);
      g.globalAlpha = base * fade * 0.45 * burn;
      g.drawImage(shadeCv, 0, 0, bw, bh, x0, y0, bw, bh);
    }
    g.restore();
    for (const l of later) {
      g.save();
      g.setTransform(l.m);
      g.globalAlpha = l.al;
      l.fn(...l.a);
      g.restore();
    }
    return r;
  })(drawCharacter);
