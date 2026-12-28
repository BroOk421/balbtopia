// SANTA'S GIFT SACK (owner, Dec 27 2026: santa_set.aseprite, "may effect jan yung santa socks ... kapag break nun
// lalabas yung each 1 pero random parang pahagis papuntang binibreak, tapos pag punta dun lalabas yung 3 gift maliit na
// papalaki palayo naman sa tile na binibreak tapos nag rorotate tapos may confetti ... isa-isahin mo ... random").
// - The sack is a held tool (pxswords.js santa_sack, on the shoulder behind the head, swung like the Timber Club).
// - Every hit on a block with it (yours: hitBlockAt; other players': Net.onPunchFx): ONE of his three gifts,
//   picked at random, is thrown from the sack to the tile on an arc, spinning. Where it lands it pops into THREE small
//   gifts (each one picked at random again, so they differ), growing as they fly away from the tile, each turning its
//   own way, with a burst of his confetti bits, each bit picked at random, flying, turning and falling on its own.
//   Pictures: assets/items/santa_fx.png (art-source/items/santa_fx_cut.py: row 0 the 3 gifts 16 x 17, row 1 the 15
//   confetti bits 5 x 5). Drawn over the world in drawFlyers (world px, like scythes.js).
// Loaded after pxswords.js (the sack) and costumesets.js / sets.js (the set).
// ===== santa =====
// (owner, Dec 27 2026: santa_set.aseprite) the Santa Set: hat, hair, beard, coat, pants, boots + the Gift Sack (Back;
// a held tool, pxswords.js: the set's `extra`; its gifts at every hit: santa.js). Price by Claude: SANTA_SET_GOLD
// (owner, Dec 27 2026 later: "delete mo muna sa game pero yung sa effects stay mo na") the Santa Set and its worn
// pieces are out of the game for now (pixelwear.js); the Gift Sack and its gifts stay. Not sold: a GM can give it.
// (owner, Dec 28 2026: one .ase per piece) the pieces are back, so is the Santa Set (all of them + the sack)
const SANTA_SET_GOLD = 30000;
{
  const st = { id: 'set_santa', name: 'Santa Set', skin: 'peach', eq: { hat: 'santa_hat', hair: 'santa_hair', face: 'santa_glasses', stache: 'santa_beard', shirt: 'santa_coat', pants: 'santa_pants', feet: 'santa_boots' }, extra: ['santa_sack'] };
  OUTFIT_SETS.push(st);
  SET_BY_ID[st.id] = st;
  ITEMS[st.id] = { name: st.name, kind: 'set', desc: 'You get: ' + setPieces(st.id).map((p) => ITEMS[p].name).join(', ') + '. They go in your bag. Swing the sack at a block: it throws presents!', rarity: 'Legendary', retired: true };
  SHOP_ICON[st.id] = () => setIcon(st.id);
  SHOP.push({ id: st.id, gold: SANTA_SET_GOLD, cat: 'sets' });
}
const SANTA_SACK = 'santa_sack';
const SANTA_FX = new Image();
SANTA_FX.src = 'assets/items/santa_fx.png';
const SANTA_GW = 16,
  SANTA_GH = 17,
  SANTA_CB = 5,
  SANTA_BITS = 15;
const SANTA_THROW_MS = [240, 360], // the thrown gift's flight (longer for a farther tile)
  SANTA_POP_MS = 820, // the three gifts flying off
  SANTA_CONF_N = [9, 14], // confetti bits per pop
  SANTA_MAX = 60; // things in the air at most (oldest dropped)
const santaFx = []; // { k: 'throw' | 'gift' | 'bit', ... }
// (Dec 27 2026 m, owner: "gawin mo dun yan sa tools tapos pinapalo din yan") the sack is a held tool (pxswords.js):
// in the hand, or worn in the hand slot while the hand is empty (as the swords)
const santaWears = (c) => {
  if (!c) return false;
  const h = c === P ? hand : c.hand;
  const eq = c === P ? equipped : c.equipped;
  return h === SANTA_SACK || ((!h || h === 'fist' || h === 'wrench') && !!eq && eq.hand === SANTA_SACK);
};
const santaRnd = (a, b) => a + Math.random() * (b - a);

// ---------- the gifts ----------
function santaPush(o) {
  santaFx.push(o);
  if (santaFx.length > SANTA_MAX) santaFx.splice(0, santaFx.length - SANTA_MAX);
}
// c throws a gift at world point (x1, y1) (owner, Dec 28 2026: "gumagana kahit saan niya i-pindot": wherever he clicks,
// a block, a background or the empty air)
function santaThrow(c, x1, y1) {
  if (!c || !Number.isFinite(x1) || !Number.isFinite(y1)) return;
  const x0 = c.x + (c.w || 11) / 2 - (c.face || 1) * 4,
    y0 = c.y + (c.h || 29) * 0.15, // (from the sack, up by the head)
    d = Math.hypot(x1 - x0, y1 - y0);
  santaPush({
    k: 'throw',
    g: Math.floor(Math.random() * 3),
    x0, y0, x1, y1,
    h: 14 + d * 0.18, // how high the arc goes
    ms: Math.min(SANTA_THROW_MS[1], SANTA_THROW_MS[0] + d * 1.2),
    spin: (Math.random() < 0.5 ? -1 : 1) * santaRnd(1.5, 2.5), // turns over the flight
    t0: now,
  });  // (owner, Dec 28 2026: his throw.mp3 as it leaves, after_throw.mp3 when it gets there: santaPop) only for throws
  // near you (yours, or a player in view)
  Sfx.play('gift_throw'); // (others' throws only reach here when near: Net.onPunchFx)
}
// the gift lands: three gifts fly off and the confetti bursts
function santaPop(x, y) {
  Sfx.play('gift_pop');
  const a0 = Math.random() * Math.PI * 2;
  for (let i = 0; i < 3; i++) {
    const a = a0 + (i * Math.PI * 2) / 3 + santaRnd(-0.5, 0.5),
      sp = santaRnd(38, 62);
    santaPush({
      k: 'gift',
      g: Math.floor(Math.random() * 3), // (each its own pick: they differ)
      x, y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - santaRnd(25, 45), // a little up first
      grav: 90,
      r0: Math.random() * Math.PI * 2,
      spin: (Math.random() < 0.5 ? -1 : 1) * santaRnd(2.5, 6),
      s0: santaRnd(0.2, 0.3),
      s1: santaRnd(0.7, 0.95),
      ms: SANTA_POP_MS * santaRnd(0.85, 1.15),
      t0: now,
    });
  }
  const n = Math.round(santaRnd(SANTA_CONF_N[0], SANTA_CONF_N[1]));
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2,
      sp = santaRnd(45, 120);
    santaPush({
      k: 'bit',
      b: Math.floor(Math.random() * SANTA_BITS), // (each bit its own pick)
      x: x + santaRnd(-4, 4),
      y: y + santaRnd(-4, 4),
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - santaRnd(30, 80),
      grav: 210,
      r0: Math.random() * Math.PI * 2,
      spin: (Math.random() < 0.5 ? -1 : 1) * santaRnd(4, 12),
      s: santaRnd(0.8, 1.25),
      ms: santaRnd(650, 1050),
      t0: now,
    });
  }
}
// one picture of santa_fx.png at world (x, y), turned and scaled, faded
function santaDraw(sx, sy, sw, sh, x, y, rot, sc, al, ox, oy) {
  g.save();
  g.globalAlpha = Math.max(0, Math.min(1, al));
  g.translate(ox + x * Z, oy + y * Z);
  g.rotate(rot);
  const w = sw * sc * Z,
    h = sh * sc * Z;
  g.drawImage(SANTA_FX, sx, sy, sw, sh, -w / 2, -h / 2, w, h);
  g.restore();
}
drawFlyers = ((prev) =>
  function (ox, oy, ...a) {
    const r = prev(ox, oy, ...a);
    if (!santaFx.length) return r;
    if (!SANTA_FX.complete || !SANTA_FX.naturalWidth) return r;
    const sm = g.imageSmoothingEnabled;
    g.imageSmoothingEnabled = false;
    for (let k = 0; k < santaFx.length; k++) {
      const o = santaFx[k],
        t = (now - o.t0) / 1000,
        u = (now - o.t0) / o.ms;
      if (u >= 1 || u < 0) {
        santaFx.splice(k--, 1);
        if (o.k === 'throw' && u >= 1) santaPop(o.x1, o.y1);
        continue;
      }
      if (o.k === 'throw') {
        const x = o.x0 + (o.x1 - o.x0) * u,
          y = o.y0 + (o.y1 - o.y0) * u - Math.sin(Math.PI * u) * o.h;
        santaDraw(o.g * SANTA_GW, 0, SANTA_GW, SANTA_GH, x, y, o.spin * Math.PI * u, 0.75, 1, ox, oy);
      } else if (o.k === 'gift') {
        const e = 1 - (1 - u) * (1 - u), // (grows fast, then slower)
          x = o.x + o.vx * t,
          y = o.y + o.vy * t + 0.5 * o.grav * t * t;
        santaDraw(o.g * SANTA_GW, 0, SANTA_GW, SANTA_GH, x, y, o.r0 + o.spin * t, o.s0 + (o.s1 - o.s0) * e, u < 0.6 ? 1 : (1 - u) / 0.4, ox, oy);
      } else {
        const x = o.x + o.vx * t * (1 - u * 0.35),
          y = o.y + o.vy * t + 0.5 * o.grav * t * t;
        santaDraw(o.b * SANTA_CB, SANTA_GH, SANTA_CB, SANTA_CB, x, y, o.r0 + o.spin * t, o.s, u < 0.65 ? 1 : (1 - u) / 0.35, ox, oy);
      }
    }
    g.imageSmoothingEnabled = sm;
    return r;
  })(drawFlyers);

// (the sack's neck end used to be drawn again over the body; owner, Dec 28 2026: "wag mo na i-overlap, kung san
// nakalagay yung sacks na layer dun mo rin": the sack stays all behind the body, like his bottom 'santa_socks' layer)

// ---------- the Santa pieces in his layer order ----------
// (owner, Dec 28 2026: santa_set.aseprite, "eto yung pagkaka overlap ng mga layer") his order, bottom to top: sleeve
// right, mouth, BEARD, nose, EYES, GLASSES, eyebrows, HAIR, HAT. The game's own order (render.js drawWorn) is mask,
// eyes, beard, hair, hat, then the front sleeve over all of them. So with the Santa Beard / Glasses on: the beard
// goes first (under the eyes and the glasses), the glasses right after the eyes; and when the front arm hangs (not
// swinging a tool) the beard, hair and hat are laid again over the front sleeve, so the beard covers the sleeve's
// top as in his file.
const santaEq = (c) => (c && c.equipped) || {};
// blockySleeve as it is once every file has loaded: a different one during a draw = something held in the front hand
let SANTA_SLV0 = null;
addEventListener('load', () => (SANTA_SLV0 = typeof blockySleeve === 'function' ? blockySleeve : null));
drawWorn = ((prev) =>
  function (c, top, sc, dy = 0, ...rest) {
    const eq = santaEq(c);
    const beard = eq.stache === 'santa_beard',
      glasses = eq.mask === 'santa_glasses';
    if (!beard && !glasses) return prev(c, top, sc, dy, ...rest);
    if (beard) drawWearArt('santa_beard', top, sc, dy);
    const love = c.emo === 'love' && typeof emoElapsedSafe === 'function' && emoElapsedSafe(c) && typeof LOVE_HIDES !== 'undefined' && LOVE_HIDES.has(eq.face);
    if (!glasses && eq.mask && WEAR_BY_ID[eq.mask]) drawWearArt(eq.mask, top, sc, dy);
    if (eq.face && WEAR_BY_ID[eq.face] && !love) drawWearArt(eq.face, top, sc, dy);
    if (glasses) drawWearArt('santa_glasses', top, sc, dy);
    // the rest (side slots, hair, hat) as the game does, without what was drawn here
    const c2 = Object.create(c);
    c2.equipped = { ...eq, face: null, mask: null, stache: beard ? null : eq.stache };
    return prev(c2, top, sc, dy, ...rest);
  })(drawWorn);
blockySleeves = ((prev) =>
  function (c, which, top, sc, dy, s) {
    const r = prev(c, which, top, sc, dy, s);
    // (owner, Dec 28 2026: "yung weapon or tool dapat naka-overlap sa lahat wag lang yung kapag nasa left side") not
    // with a tool held in front: that tool stays over the beard. A tool up behind the head (the sack) still goes under it
    if (which !== 'front' || !c || c.punch || (s && s.tool && !toolHeldBack(s.tool))) return r;
    // (owner, Dec 28 2026: the lit Hand Torch showed through the beard) items that hold their own thing in the front hand
    // (Hand Torch, Flashlight, glaive, ...) set the hand to 'fist' and swap blockySleeve for the draw: that counts as a
    // tool in front too
    if (SANTA_SLV0 && blockySleeve !== SANTA_SLV0) return r;
    const eq = santaEq(c);
    if (eq.stache !== 'santa_beard') return r;
    const hdy = c._santaHdy !== undefined ? c._santaHdy : dy;
    // (only with no hat or the Santa Hat: another hat may be lifted onto the hair by hatfit.js)
    if (eq.hat && eq.hat !== 'santa_hat') return r;
    drawWearArt('santa_beard', top, sc, hdy);
    if (eq.hair && WEAR_BY_ID[eq.hair] && WEAR_BY_ID[eq.hair].art) drawWearArt(eq.hair, top, sc, hdy);
    if (eq.hat) drawWearArt(eq.hat, top, sc, hdy);
    return r;
  })(blockySleeves);
// (drawWorn gets the head's dy (hdy: the head bobs while walking); the sleeve pass the body's: keep the head's)
drawWorn = ((prev) =>
  function (c, top, sc, dy = 0, ...rest) {
    if (c) c._santaHdy = dy;
    return prev(c, top, sc, dy, ...rest);
  })(drawWorn);

// ---------- the sack at rest: on the back, as in his file ----------
// (owner, Dec 28 2026: "nagkulang ito") held up on the shoulder (the swing pose) the sack's hanging neck came out
// short. Not swinging, the sack is now "stowed" (pxswords.js, like the Bound Blade): the arms hang and the sack is
// drawn behind the body exactly as in his santa-sacks.ase (assets/wear/santa_sack/idle.png, cut by pixelwear_cut.py:
// 13 of his pixels past the back, 15 rows over the normal top). A punch takes it up to swing; it goes back
// SANTA_REST_MS after the last one.
const SANTA_REST_MS = 600,
  SANTA_BACK_SIDE = 78, // picture px past the frame's side room (pixelwear_meta.json santa_sack side)
  SANTA_BACK_TOP = 90; // picture px over the normal top
const SANTA_BACK = new Image();
SANTA_BACK.src = 'assets/wear/santa_sack/idle.png';
if (typeof PXS !== 'undefined' && PXS[SANTA_SACK]) {
  PXS[SANTA_SACK].stowed = (c) => {
    if (!c) return true;
    if (c.punch && !c.place) c._santaHit = now;
    return !(now - (c._santaHit || -1e9) < SANTA_REST_MS);
  };
  PXS[SANTA_SACK].stowArt = function (c, top, sc, dy) {
    if (!SANTA_BACK.complete || !SANTA_BACK.naturalWidth) return;
    const k = sc * Z,
      sm = g.imageSmoothingEnabled;
    g.imageSmoothingEnabled = false;
    g.drawImage(SANTA_BACK, (-FR.w / 2 - PXW_PAD - SANTA_BACK_SIDE) * k, top + ((dy || 0) - SANTA_BACK_TOP) * k, SANTA_BACK.width * k, SANTA_BACK.height * k);
    g.imageSmoothingEnabled = sm;
  };
}

// (owner, Dec 28 2026: "gawin mo na lang yung kamay niya nasa 12 o'clock gaya ng nasa aseprite") holding the sack (at
// rest on the back too) the back arm is straight up at 12 o'clock, holding its neck as in his file; between swings it
// stays at 12 too (no holdTurn)
if (typeof PXS !== 'undefined' && PXS[SANTA_SACK]) PXS[SANTA_SACK].holdTurn = 0;
blockyTarget = ((prev) =>
  function (c, s, top, sc, dy) {
    const t = prev(c, s, top, sc, dy);
    if (!s || s.tool !== SANTA_SACK || !c || c._swim || c._dance || typeof pxsStowed !== 'function' || !pxsStowed(c, s.tool)) return t;
    return { ...t, back: PXS_UP };
  })(blockyTarget);

// (Dec 28 2026) the Santa Glasses went from the Mask slot back to Eyes (one piece with his eyes again): one worn in
// the Mask slot moves over
setInterval(() => {
  if (typeof equipped !== 'undefined' && equipped && equipped.mask === 'santa_glasses') {
    equipped.mask = null;
    if (!equipped.face) equipped.face = 'santa_glasses';
    if (typeof savePlayer === 'function') savePlayer();
  }
}, 2000);

// (his files: the Santa Hat sits on the Santa Hair exactly as drawn, not lifted onto it: hatfit.js)
if (typeof HAT_KEEP_ON !== 'undefined') HAT_KEEP_ON.add('santa_hat|santa_hair');

// ---------- when: every swing, wherever it lands ----------
// (owner, Dec 28 2026: "kapag suot yung gift aura, kahit walang sack, gumagana yung effect ng sacks") the gifts fly with
// the Gift Sack in hand OR with Santa's Gift Aura worn (giftaura.js gaWears)
// (you: your worn things are the global `equipped`, P has no .equipped of its own)
const santaGives = (c) => {
  if (santaWears(c)) return true;
  const eq = c === P ? equipped : c && c.equipped;
  return !!(eq && (eq.aura === 'gift_aura' || eq.back === 'gift_aura'));
};
// (owner, Dec 28 2026: "dapat yung effects nung sacks gumagana kahit saan niya i-pindot") every punch with the sack, on
// a block, a background or the empty air: yours (startPunch, at the point clicked), others' (their punch message)
startPunch = ((prev) =>
  function (wx, wy, ...a) {
    const r = prev(wx, wy, ...a);
    if (santaGives(P) && inWorld && !P.dead) santaThrow(P, wx, wy);
    return r;
  })(startPunch);
if (typeof Net !== 'undefined' && Net.onPunchFx)
  Net.onPunchFx = ((prev) => (r, p) => {
    prev(r, p);
    if (!r || r.dead || !inWorld || !p || !santaGives(r) || !Number.isFinite(p.x) || !Number.isFinite(p.y) || p.twin) return;
    if (typeof remoteNear === 'function' && typeof RFX_REACH !== 'undefined' && !remoteNear(r, p.x, p.y, RFX_REACH)) return;
    santaThrow(r, p.x, p.y);
  })(Net.onPunchFx);

// (owner, Dec 28 2026: "dagdagan mo pa ng isang tile yung pag-break ng sacks, parang visor") the Gift Sack reaches the
// Laser Visor's range: VISOR_REACH tiles round your tile (wear.js TOOL_REACH, held or in the Hand slot)
if (typeof TOOL_REACH !== 'undefined') TOOL_REACH[SANTA_SACK] = typeof VISOR_REACH === 'number' ? VISOR_REACH : 3;
// (Dec 28 2026: the owner's game had no Gift Aura: its <script> line in index.html was missing there) load
// wear/giftaura.js from here when index.html doesn't
// (Dec 28 2026) the same for events/santaevent.js (the Santa event), after giftaura.js
if (!document.querySelector('script[src*="santaevent.js"]'))
  addEventListener('DOMContentLoaded', () => {
    if (typeof SE !== 'undefined' || document.querySelector('script[src*="santaevent.js"]')) return;
    const sc = document.createElement('script');
    sc.src = 'js/events/santaevent.js?v=' + (typeof GAME_BUILD !== 'undefined' ? encodeURIComponent(GAME_BUILD) : '1');
    document.head.appendChild(sc);
  });
if (typeof GIFT_AURA === 'undefined' && !document.querySelector('script[src*="giftaura.js"]')) {
  const sc = document.createElement('script');
  sc.src = 'js/wear/giftaura.js?v=' + (typeof GAME_BUILD !== 'undefined' ? encodeURIComponent(GAME_BUILD) : '1');
  document.head.appendChild(sc);
}
