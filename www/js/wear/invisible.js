// Invisible Body (owner, Dec 10 2026: invisible.aseprite, only his face layers - mouth, nose, eyes, eyebrows: "add mo rin
// yung invisible pero nakakapag break parin at hawak yung tools pero walang kamay at katawan paa, basta same parin sa
// hindi invisible ang pag hawak, or pati yung pag wearable ng gamit like damit, wings, rides etc"; name / price by
// Claude). A Ring (Ring slot; was the Mask slot for an hour): worn, the bare body (skin, hands, feet, the baked white sando / navy shorts / flip-flops)
// is not drawn, only the FACE (his face layers: assets/wear/invisible_body/face.png by art-source/wear/invisible_cut.py)
// and everything worn or held: clothes, hats, hair, wings / back items, rides, the held tool, effects. Breaking,
// placing, holding all work as usual (only the drawing changes).
// How (drawing only, per character):
// - outfitBody (the body frame with the clothes on it, every pose): the result keeps only the pixels the clothes
//   changed (different from the bare frame) and the frame's own pixels on the face (so blinking still shows); the
//   bare chest / legs patches (pixelwear.js pxwBareFor) are left out. Cached per picture.
// - the bare sleeves (blockybody.js blockySleeve): not drawn, a pixel shirt's sleeve still is.
// - the face pictures drawn over the head (angry, emote, jump, talking, swimming faces: blockyImg / angryFace /
//   jokeFace / blockyAirFace): only their face part and their non-skin pixels (the skin colours of that skin's bare
//   standing frame, outside the face, are taken out).
// Loaded after every outfitBody / blockyImg wrapper (index.html right before dancehold.js).
// (owner, same night: "sa invisible gawin mong ring sa inventory") a RING (Ring slot, a ring icon like the others)
const INVIS_ID = 'invisible_ring';
// every canvas's own drawImage (the hook below wraps it for all canvases: the character is drawn on the drop shadow's
// canvas, shadow.js, not on the screen's)
const INVIS_DRAW = CanvasRenderingContext2D.prototype.drawImage;
const invisOn = (c) => !!c && !!c.equipped && c.equipped.ring === INVIS_ID;
{
  const w = { id: INVIS_ID, name: 'Invisible Ring', gold: 80000, rarity: 'Epic', slot: 'ring', shop: true, iconImg: 'icon_' + INVIS_ID, metal: ['#ffffff', '#d8e4ec', '#8a9aa8'], gem: ['#ffffff', '#e8f6ff', '#9ec8e0'], desc: 'A clear glass ring. Wear it and your body disappears: no skin, hands or feet, only your face. Clothes, hats, wings, rides and the tool in your hand still show.' };
  WEAR.push(w);
  WEAR_BY_ID[w.id] = w;
  ITEMS[w.id] = { name: w.name, kind: 'clothing', slot: 'ring', desc: w.desc + ' Wear it from your bag.', rarity: w.rarity };
  SHOP.push({ id: w.id, gold: w.gold, cat: 'wear' });
  IMG['icon_' + w.id] = wristIcon(w);
}
const INVIS_FACE = new Image();
INVIS_FACE.src = 'assets/wear/invisible_body/face.png';
let INVIS_MASK = null; // Uint8Array FR.w x FR.h: 1 = the face
function invisMask() {
  if (INVIS_MASK) return INVIS_MASK;
  if (!INVIS_FACE.complete || !INVIS_FACE.naturalWidth) return null;
  const c = document.createElement('canvas');
  c.width = FR.w;
  c.height = FR.h;
  const x = c.getContext('2d');
  INVIS_DRAW.call(x, INVIS_FACE, -PXW_PAD, 0);
  const d = x.getImageData(0, 0, FR.w, FR.h).data,
    m = new Uint8Array(FR.w * FR.h);
  for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3] > 0 ? 1 : 0;
  return (INVIS_MASK = m);
}
// the face mask at a picture's pixel (sitting pictures are wider: their frame starts PXW_PAD in, like pixelwear.js)
const invisFaceAt = (m, W, px, py) => {
  const fx = W > FR.w + 20 ? px - PXW_PAD : px;
  return fx >= 0 && fx < FR.w && py >= 0 && py < FR.h && m[py * FR.w + fx] === 1;
};
const invisData = (im) => {
  const c = document.createElement('canvas');
  c.width = im.width;
  c.height = im.height;
  const x = c.getContext('2d', { willReadFrequently: true });
  INVIS_DRAW.call(x, im, 0, 0);
  return [c, x, x.getImageData(0, 0, c.width, c.height)];
};
// the body frame with clothes -> only the clothes + the face
const INVIS_BODY = new WeakMap();
function invisBody(res, im, skin) {
  const m = invisMask();
  if (!m || !res || !im || !res.width || !im.width || !invisPal(skin)) return null;
  const sp = INVIS_SKINPAL[skin];
  const memo = INVIS_BODY.get(res);
  if (memo && memo.im === im) return memo.c;
  try {
    const [c, x, d] = invisData(res),
      [, , b] = invisData(im),
      p = d.data,
      q = b.data,
      W = c.width,
      same = res === im;
    for (let i = 0; i < p.length; i += 4) {
      const px = (i / 4) % W,
        py = (i / 4 / W) | 0;
      if (invisFaceAt(m, W, px, py)) continue;
      const bi = py * b.width + px;
      const changed = !same && (px >= b.width || py >= b.height || Math.abs(p[i] - q[bi * 4]) + Math.abs(p[i + 1] - q[bi * 4 + 1]) + Math.abs(p[i + 2] - q[bi * 4 + 2]) > 12 || Math.abs(p[i + 3] - q[bi * 4 + 3]) > 40);
      if (!changed || sp.has((p[i] << 16) | (p[i + 1] << 8) | p[i + 2])) p[i + 3] = 0;
    }
    x.putImageData(d, 0, 0);
    INVIS_BODY.set(res, { im, c });
    return c;
  } catch (e) {
    return null;
  }
}
// skin only (the same test as pixelwear_cut.py skin_mask): what a piece may carry of the bare body (an open shirt's
// chest, a sleeve's hand): taken out too
const invisSkinish = (r, gg, b) => r > gg && gg > b && r - b > 45 && 0.3 * r + 0.59 * gg + 0.11 * b > 45;
// the bare body's colours per skin tone (its standing frame, outside the face): the face pictures lose these
const invisLum = (v) => 0.3 * (v >> 16) + 0.59 * ((v >> 8) & 255) + 0.11 * (v & 255);
const INVIS_PAL = {},
  INVIS_SKINPAL = {},
  INVIS_NOSE = {},
  INVIS_LIGHT = {},
  INVIS_FRAME = {}; // the bare standing frame's pixels
function invisPal(skin) {
  if (INVIS_PAL[skin]) return INVIS_PAL[skin];
  const m = invisMask(),
    fr = IMG['skin_' + skin + '_open'];
  if (!m || !fr || !fr.width) return null;
  const [, , d] = invisData(fr),
    p = d.data,
    set = new Set();
  INVIS_FRAME[skin] = d;
  for (let i = 0; i < p.length; i += 4) {
    if (p[i + 3] < 120) continue;
    const px = (i / 4) % d.width,
      py = (i / 4 / d.width) | 0;
    if (!invisFaceAt(m, d.width, px, py)) set.add((p[i] << 16) | (p[i + 1] << 8) | p[i + 2]);
  }
  INVIS_SKINPAL[skin] = new Set([...set].filter((v) => invisSkinish(v >> 16, (v >> 8) & 255, v & 255)));
  INVIS_NOSE[skin] = [...INVIS_SKINPAL[skin]].sort((a, b) => invisLum(a) - invisLum(b))[0];
  // the light skin: the skin colours clearly lighter than the nose (their darkest, a little less)
  const light = [...INVIS_SKINPAL[skin]].map(invisLum).filter((l) => l > invisLum(INVIS_NOSE[skin]) + 15);
  INVIS_LIGHT[skin] = (light.length ? Math.min(...light) : invisLum(INVIS_NOSE[skin]) + 15) - 8;
  return (INVIS_PAL[skin] = set);
}
// a face picture drawn over the head -> its face part and non-skin pixels only
const INVIS_OVER = new WeakSet(),
  INVIS_OVER_DONE = new WeakMap();
function invisOver(im, skin) {
  const m = invisMask(),
    pal = invisPal(skin);
  if (!m || !pal) return im;
  const memo = INVIS_OVER_DONE.get(im);
  if (memo && memo[skin]) return memo[skin];
  try {
    const [c, x, d] = invisData(im),
      p = d.data,
      W = c.width,
      F = INVIS_FRAME[skin],
      FRp = F ? F.data : null,
      FRw = F ? F.width : 0,
      FRh = F ? F.height : 0;
    for (let i = 0; i < p.length; i += 4) {
      if (p[i + 3] === 0) continue;
      const px = (i / 4) % W,
        py = (i / 4 / W) | 0;
      const v = (p[i] << 16) | (p[i + 1] << 8) | p[i + 2],
        sk = invisSkinish(p[i], p[i + 1], p[i + 2]);
      // the face part keeps the nose (no lighter than the skin's darkest colour); everything else of the skin goes
      // (owner: "kapag nag jujump same mo dapat na invisible": the jump faces are drawn in their own skin shades, not
      // the standing frame's: any skin-like colour goes too)
      // (owner: "may mga bug sa expression") in the face only the LIGHT skin goes (the lips / the "o" mouth / the nose,
      // darker, stay); outside it any skin colour (not the body's other colours: a face picture has none of the white
      // top / navy shorts, but the mouth colour is also the body's)
      // light skin goes everywhere; outside the face also what is the same as the bare standing frame there (the head's
      // outline and skin) and the body's other colours (the ears' outline); a face picture's own darker lines (the
      // big /omg eyes, its "o" mouth) stay
      const fr = FRp && W === FRw && py < FRh ? ((py * FRw + px) * 4) : -1,
        same = fr >= 0 && FRp[fr + 3] > 120 && FRp[fr] === p[i] && FRp[fr + 1] === p[i + 1] && FRp[fr + 2] === p[i + 2];
      if (((sk || INVIS_SKINPAL[skin].has(v)) && invisLum(v) >= INVIS_LIGHT[skin]) || (!invisFaceAt(m, W, px, py) && (same || (pal.has(v) && !sk)))) p[i + 3] = 0;
    }
    x.putImageData(d, 0, 0);
    const o = memo || {};
    o[skin] = c;
    INVIS_OVER_DONE.set(im, o);
    return c;
  } catch (e) {
    return im;
  }
}
// a frame key's skin tone (skin_<skin>_..., walk_<skin>_..., punch_<skin>, noarm_<skin>)
const invisSkinOfKey = (key) => {
  const s = (key || '').split('_')[1];
  return SKINS.includes(s) ? s : INVIS_SKIN || 'porcelain';
};
// a piece's sleeve without the hand (its skin colours)
const INVIS_SLEEVE = new WeakMap();
function invisSleeve(im, skin) {
  if (!invisPal(skin)) return im;
  const memo = INVIS_SLEEVE.get(im);
  if (memo && memo[skin]) return memo[skin];
  try {
    const [c, x, d] = invisData(im),
      p = d.data,
      sp = INVIS_SKINPAL[skin];
    for (let i = 0; i < p.length; i += 4) if (p[i + 3] && sp.has((p[i] << 16) | (p[i + 1] << 8) | p[i + 2])) p[i + 3] = 0;
    x.putImageData(d, 0, 0);
    const o = memo || {};
    o[skin] = c;
    INVIS_SLEEVE.set(im, o);
    return c;
  } catch (e) {
    return im;
  }
}
const INVIS_BODIES = new WeakSet(); // the bodies made here (their drawing waits for a face picture: see below)
// ---- hooks ----
let INVIS_SKIN = null; // drawing an invisible character now: its skin tone
let INVIS_NOBARE = false;
pxwBareFor = ((prev) =>
  function (key, eq) {
    return INVIS_NOBARE || (eq && eq.ring === INVIS_ID) ? [] : prev(key, eq);
  })(pxwBareFor);
outfitBody = ((prev) =>
  function (im, key, eq, bands) {
    if (!eq || eq.ring !== INVIS_ID || (key && key.startsWith('mann_'))) return prev(im, key, eq, bands);
    INVIS_NOBARE = true;
    let res;
    try {
      res = prev(im, key, eq, bands);
    } finally {
      INVIS_NOBARE = false;
    }
    const out = invisBody(res, im, invisSkinOfKey(key));
    if (out) INVIS_BODIES.add(out);
    return out || res;
  })(outfitBody);
blockySleeve = ((prev) =>
  function (skin, name, sh, ang, top, sc, dy, c) {
    if (!invisOn(c)) return prev(skin, name, sh, ang, top, sc, dy, c);
    // only a worn pixel shirt's sleeve (same place and turn as the bare sleeve)
    const ov0 = typeof pxwSleeve === 'function' ? pxwSleeve(c, name) : null;
    if (!ov0) return;
    const ov = invisSleeve(ov0, SKINS.includes(c.skin) ? c.skin : 'porcelain');
    const k = sc * Z,
      p = BLOCKY.px * k;
    g.save();
    g.translate((sh[0] - FR.w / 2) * k, top + (sh[1] + dy) * k);
    g.rotate(ang);
    g.imageSmoothingEnabled = false;
    g.drawImage(ov, (-ov.width / 2) * p, -0.5 * p, ov.width * p, ov.height * p);
    g.restore();
  })(blockySleeve);
const INVIS_OVER_SKIP = /^(sleeve_|sit_)/;
blockyImg = ((prev) =>
  function (skin, name) {
    const r = prev(skin, name);
    if (r && !INVIS_OVER_SKIP.test(name)) INVIS_OVER.add(r);
    return r;
  })(blockyImg);
const invisReg = (prev) =>
  function (...a) {
    const r = prev.apply(this, a);
    if (r && typeof r === 'object') INVIS_OVER.add(r);
    return r;
  };
if (typeof angryFace === 'function') angryFace = invisReg(angryFace);
if (typeof jokeFace === 'function') jokeFace = invisReg(jokeFace);
if (typeof blockyAirFace === 'function') blockyAirFace = invisReg(blockyAirFace);
// (owner: "may mga bug sa expression, naiwan yung mouth o ibang mouth, default mouth kapag nag wow, dance at nice") a
// face picture (an emote's, the /dance smile, angry, the jump face) normally covers the body's own face with skin;
// with the skin taken out, the body's own mouth / eyes showed through it. So the invisible body is not drawn at once:
// it waits, and a face picture drawn right after it (same place, same size) is put INTO it first: the body's pixels
// under the face picture are cleared, then the face picture's own (skin-less) pixels go on. Anything else drawn, or
// the character's end, draws the waiting body.
let INVIS_PEND = null; // { ctx, im (canvas), a (the drawImage args), tf, alpha, smooth, op }
const draw0 = INVIS_DRAW;
function invisFlush() {
  const p = INVIS_PEND;
  if (!p) return;
  INVIS_PEND = null;
  const x = p.ctx;
  x.save();
  x.setTransform(p.tf);
  x.globalAlpha = p.alpha;
  x.imageSmoothingEnabled = p.smooth;
  x.globalCompositeOperation = p.op;
  draw0.call(x, p.im, ...p.a);
  x.restore();
}
function invisMerge(ctx, ov, a) {
  const p = INVIS_PEND;
  if (p.ctx !== ctx) return false;
  // only the plain draws: the body and the face picture both at (x, y, w, h), the same size and turn
  if (p.a.length !== 4 || a.length !== 4 || Math.abs(p.a[2] - a[2]) > 0.5 || Math.abs(p.a[3] - a[3]) > 0.5) return false;
  const t = ctx.getTransform();
  if (t.a !== p.tf.a || t.b !== p.tf.b || t.c !== p.tf.c || t.d !== p.tf.d || t.e !== p.tf.e || t.f !== p.tf.f) return false;
  const W = p.im.width,
    H = p.im.height,
    oy = Math.round(((a[1] - p.a[1]) * H) / p.a[3]),
    ox = Math.round(((a[0] - p.a[0]) * W) / p.a[2]);
  if (!p.own) {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    draw0.call(c.getContext('2d'), p.im, 0, 0);
    p.im = c;
    p.own = true;
  }
  // (the face picture's size in the body picture's pixels)
  const x = p.im.getContext('2d'),
    sw = (a[2] * W) / p.a[2],
    sh = (a[3] * H) / p.a[3];
  x.imageSmoothingEnabled = false;
  x.globalCompositeOperation = 'destination-out';
  draw0.call(x, ov, ox, oy, sw, sh);
  x.globalCompositeOperation = 'source-over';
  draw0.call(x, invisOver(ov, INVIS_SKIN), ox, oy, sw, sh);
  return true;
}
CanvasRenderingContext2D.prototype.drawImage = function (im, ...a) {
  if (INVIS_SKIN && im) {
    if (INVIS_BODIES.has(im)) {
      invisFlush();
      INVIS_PEND = { ctx: this, im, a, tf: this.getTransform(), alpha: this.globalAlpha, smooth: this.imageSmoothingEnabled, op: this.globalCompositeOperation };
      return;
    }
    if (INVIS_OVER.has(im)) {
      if (INVIS_PEND && invisMerge(this, im, a)) return;
      invisFlush();
      return draw0.call(this, invisOver(im, INVIS_SKIN), ...a);
    }
    invisFlush();
  }
  return draw0.call(this, im, ...a);
};
// (/omg, /thumbsup: emotes.js emoArmPose, and both hands on a gun / the Guitar: megagun.js twoHandArm) the body drawn
// is cut from the invisible one: it waits for the face picture too (the /omg face over the body's own mouth)
for (const fn of ['emoArmPose', 'twoHandArm'])
  if (typeof globalThis[fn] === 'function' || typeof window[fn] === 'function') {
    const prev = window[fn];
    window[fn] = function (...a) {
      const r = prev.apply(this, a);
      if (r && r.body && INVIS_SKIN) INVIS_BODIES.add(r.body);
      return r;
    };
  }
// the raised thumb of /nice etc. (emotes.js, drawn with skin fills): not on an invisible body
if (typeof emoThumb === 'function')
  emoThumb = ((prev) =>
    function (...a) {
      if (INVIS_SKIN) return;
      return prev(...a);
    })(emoThumb);
drawCharacter = ((prev) =>
  function (c, ...a) {
    if (!invisOn(c)) return prev(c, ...a);
    const was = INVIS_SKIN;
    INVIS_SKIN = SKINS.includes(c.skin) ? c.skin : 'porcelain';
    try {
      return prev(c, ...a);
    } finally {
      invisFlush();
      INVIS_SKIN = was;
    }
  })(drawCharacter);
