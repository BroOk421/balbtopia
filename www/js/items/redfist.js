// RED FIST (owner, Dec 1 2026: red_fist.aseprite, "add mo ito sa tools"). A hand tool (Shop, TOOLS): the front hand
// becomes a glowing red fist, his 3 frames (100 ms each) playing all the time. It punches / breaks like the bare fist
// (the arm goes round the same way); the fist turns round the front shoulder with the arm (blockySleeve hook, like the
// Flashlight). Picture: art-source/items/red_fist_cut.py -> assets/items/red_fist_hold.png ('Layer' glow + 'glowing
// fist', 3 frames of his 32 x 35 file). Loaded after flashlight.js (skatePic from skaterides.js).
// ===== redfist =====
const RF_ID = 'red_fist';
const RF = { frames: 3, ms: 100, gold: 5000 };
A.red_fist_hold = 'assets/items/red_fist_hold.png';
{
  const desc = 'A fist wrapped in a red glow. Punch with it like your bare hand, only it looks a lot cooler.';
  TOOLS[RF_ID] = { name: 'Red Fist', bonus: 0, rarity: 'Rare', head: ['#ff3a2a', '#ff8a6a', '#8a1a12'], desc };
  ITEMS[RF_ID] = { name: 'Red Fist', kind: 'tool', tool: TOOLS[RF_ID], desc: desc + ' Hold it in your hand.', rarity: 'Rare' };
  SHOP_ICON[RF_ID] = () => rfIcon();
  SHOP.push({ id: RF_ID, gold: RF.gold, cat: 'tools' });
}
// the bag / Shop icon: frame 0 cropped and blown up, 64 px
let RF_ICON = null;
function rfIcon() {
  if (RF_ICON) return RF_ICON;
  RF_ICON = document.createElement('canvas');
  RF_ICON.width = RF_ICON.height = 64;
  (function paint() {
    const im = IMG.red_fist_hold;
    if (!im || !im.width) return setTimeout(paint, 300);
    const c = document.createElement('canvas');
    c.width = 32;
    c.height = 35;
    const x0 = c.getContext('2d');
    x0.drawImage(im, 0, 0, 32, 35, 0, 0, 32, 35);
    const d = x0.getImageData(0, 0, 32, 35).data;
    let a = 99, b = 99, e = -1, f = -1;
    for (let j = 0; j < 35; j++)
      for (let i = 0; i < 32; i++) if (d[(j * 32 + i) * 4 + 3] > 20) (a = Math.min(a, i)), (b = Math.min(b, j)), (e = Math.max(e, i)), (f = Math.max(f, j));
    if (e < 0) return;
    const w = e - a + 1,
      h = f - b + 1,
      s = Math.max(1, Math.floor(60 / Math.max(w, h))),
      x = RF_ICON.getContext('2d');
    x.imageSmoothingEnabled = false;
    x.translate(32, 32);
    x.scale(-1, 1);
    x.drawImage(c, a, b, w, h, (-w * s) / 2, (-h * s) / 2, w * s, h * s);
    if (typeof ICON !== 'undefined') delete ICON[RF_ID];
  })();
  return RF_ICON;
}
// a Mannequin's hand etc.: the icon
const RF_TOOL_PIC = document.createElement('canvas');
RF_TOOL_PIC.width = RF_TOOL_PIC.height = 32;
let rfToolDone = false;
toolSprite = ((prev) =>
  function (id, ...a) {
    if (id !== RF_ID) return prev(id, ...a);
    if (!rfToolDone && IMG.red_fist_hold && IMG.red_fist_hold.width) {
      RF_TOOL_PIC.getContext('2d').drawImage(rfIcon(), 0, 0, 32, 32);
      rfToolDone = true;
    }
    return RF_TOOL_PIC;
  })(toolSprite);
const rfHeld = (c) => !!c && !c.dead && (c.hand === RF_ID || ((!c.hand || c.hand === 'fist') && !!c.equipped && c.equipped.hand === RF_ID));
drawCharacter = ((prev) =>
  function (c, ox, oy) {
    if (!rfHeld(c)) return prev(c, ox, oy);
    const hand = c.hand,
      eq = c.equipped,
      oS = blockySleeve,
      fx = Math.floor(now / RF.ms) % RF.frames;
    // drawn as a bare fist (no tool picture), the red fist put over the front hand
    c.hand = 'fist';
    c._asFist = RF_ID; // (Dec 9 2026) drawn as a fist but a weapon in hand: no Laser Visor beam / pose (visorfx.js, pxpowers.js)
    if (eq && eq.hand === RF_ID) c.equipped = { ...eq, hand: null };
    blockySleeve = function (skin, name, sh, ang, top, sc, dy, pc, ...rest) {
      const same = pc === c || (!!pc && pc.id === c.id && pc.name === c.name);
      if (name !== 'sleeve_front' || !same) return oS.call(this, skin, name, sh, ang, top, sc, dy, pc, ...rest);
      const r = oS.call(this, skin, name, sh, ang, top, sc, dy, pc, ...rest), // the sleeve first: the fist goes over the hand
        k = sc * Z,
        sx = (sh[0] - FR.w / 2) * k,
        sy = top + (sh[1] + (dy || 0)) * k;
      g.save();
      g.translate(sx, sy);
      g.rotate(ang);
      g.translate(-sx, -sy);
      skatePic(IMG.red_fist_hold, fx, top, k);
      g.restore();
      return r;
    };
    try {
      return prev(c, ox, oy);
    } finally {
      blockySleeve = oS;
      c.hand = hand;
      c.equipped = eq;
      delete c._asFist;
    }
  })(drawCharacter);
// ---------- breaking: the fist thrown at the tile (owner: "yung pang break niya kunin mo to tapos yan yung bumabato
// parang sa gloves yan lumalaki pag nag break papunta sa tile") ----------
// Every punch throws a copy of his fist (the 'glowing fist' layer, red_fist_throw.png) from the hand to the spot, tip
// first, growing RF_FLY.grow, fading at the end, like the Boxing Glove's (glovepunch.js). The fist stays on the hand.
// Others see it from their punch.
A.red_fist_throw = 'assets/items/red_fist_throw.png';
const RF_FLY = { ms: 380, grow: [1.3, 2.6], fadeFrom: 0.55, max: 20 };
const rfThrows = [];
function rfThrow(c, x1, y1) {
  if (rfThrows.length >= RF_FLY.max) rfThrows.shift();
  // (Dec 2 2026 u, owner: "random part papunta ... pero sa isang tile lang") a random spot inside the punched tile
  const tx = Math.floor(x1 / TS),
    ty = Math.floor(y1 / TS),
    j = () => (Math.random() - 0.5) * TS * 0.7;
  rfThrows.push({ x0: c.x + c.w / 2 + (c.face || 1) * 5, y0: c.y + c.h * 0.75, x1: (tx + 0.5) * TS + j(), y1: (ty + 0.5) * TS + j(), face: c.face || 1, t0: now });
}
const rfHolds = (h, eq) => h === RF_ID || ((!h || h === 'fist' || h === 'wrench') && !!eq && eq.hand === RF_ID);
startPunch = ((prev) =>
  function (wx, wy) {
    const r = prev(wx, wy);
    if (rfHolds(hand, equipped) && !P.dead) rfThrow(P, wx, wy);
    return r;
  })(startPunch);
const rfSeen = new WeakSet();
stepToolFx = ((prev) =>
  function (dt) {
    prev(dt);
    if (typeof Net === 'undefined' || !Net.remotes) return;
    for (const r of Net.remotes.values()) {
      const p = r.punch;
      if (!p || r.dead || rfSeen.has(p)) continue;
      rfSeen.add(p);
      if (rfHolds(r.hand, r.equipped || r.eq)) rfThrow(r, p.x, p.y);
    }
  })(stepToolFx);
drawWater = ((prev) =>
  function (ox, oy, T) {
    prev(ox, oy, T);
    const im = IMG.red_fist_throw;
    if (!rfThrows.length || !im || !im.width) return;
    const k = 6 * (CHAR_H / FR.h) * Z; // one of his pixels on the screen, as on the hand
    g.save();
    g.imageSmoothingEnabled = false;
    for (let n = rfThrows.length - 1; n >= 0; n--) {
      const t = rfThrows[n],
        u = (now - t.t0) / RF_FLY.ms;
      if (u >= 1 || u < 0) {
        rfThrows.splice(n, 1);
        continue;
      }
      const e = 1 - (1 - Math.min(1, u / RF_FLY.fadeFrom)) ** 2, // out fast, slowing at the tile
        x = t.x0 + (t.x1 - t.x0) * e,
        y = t.y0 + (t.y1 - t.y0) * e,
        sz = RF_FLY.grow[0] + (RF_FLY.grow[1] - RF_FLY.grow[0]) * Math.min(1, u / 0.75),
        ang = Math.atan2(t.y1 - t.y0, t.x1 - t.x0);
      const al = u < RF_FLY.fadeFrom ? 1 : 1 - (u - RF_FLY.fadeFrom) / (1 - RF_FLY.fadeFrom);
      g.setTransform(1, 0, 0, 1, Math.round(ox + x * Z), Math.round(oy + y * Z));
      // (Dec 2 2026 u, owner: "medyo glow") a soft red glow round it
      const gr = im.height * k * sz * 0.95,
        gg = g.createRadialGradient(0, 0, 0, 0, 0, gr);
      gg.addColorStop(0, 'rgba(255,60,40,0.55)');
      gg.addColorStop(0.5, 'rgba(255,40,30,0.22)');
      gg.addColorStop(1, 'rgba(255,30,20,0)');
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = al;
      g.fillStyle = gg;
      g.fillRect(-gr, -gr, gr * 2, gr * 2);
      g.globalCompositeOperation = 'source-over';
      // (Dec 2 2026 u, owner: "pabaliktad yung effects ... dapat kung pano yung pa turo nung red fist") turned like the fist
      // on the hand when it punches: the knuckles (his picture's bottom) lead, the flame trails; mirrored with the facing
      g.rotate(ang - Math.PI / 2);
      g.scale(-t.face * k * sz, k * sz);
      g.drawImage(im, -im.width / 2, -im.height / 2);
    }
    g.restore();
  })(drawWater);
