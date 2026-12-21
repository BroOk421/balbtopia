// Silver Blade / Prism Blade poses (owner, Dec 1 2026: silver_blade_sword_idle / silver_blade_sword_break /
// prism_blade_sword_break .aseprite; "yung sa silver blade at prism blade kapag nag brebreak yung itsura na mangyayari
// yung silver_blade_sword_break ang lalabas same sa prism_blade_sword_break pero kapag idle same silver_blade_sword_idle
// lang").
// His files are the game's own standing body (arms down) with the sword's layers; the game draws the body and only the
// sword's layers come from them (art-source/items/swordpose_cut.py, 50 x 35 frames, the body 9 columns right of where
// default_look has it):
//  - not breaking (both blades): the sword sheathed in the scabbard on the BACK, behind the body (sb_sheath_idle.png),
//    no sword in the hand
//  - breaking / placing (c.punch / c.place): as before (pxswords.js: the arm and the sword in it going round), plus
//    the empty scabbard behind (sb_ / pb_sheath_empty.png). (Build h held his level sword instead, sb_ / pb_break.png:
//    off, SWP_LEVEL_BREAK.)
// The pixel sword in the hand from pxswords.js is not drawn for these two then (c.hand / the worn Hand slot emptied
// for the draw, like the Skateboard). Mannequins etc. that draw the held tool themselves still show pxswords' picture.
// Loaded after skaterides.js and silverfx.js.
// ===== swordpose =====
const SWP = {
  silver_blade: { idle: 'sb_sheath_idle', back: 'sb_sheath_empty', front: 'sb_break', frames: 1 },
  prism_blade: { idle: 'sb_sheath_idle', back: 'pb_sheath_empty', front: 'pb_break', frames: 6 },
};
const SWP_LEVEL_BREAK = false; // (build h drew his level sword while breaking; the owner wanted the old spin back)
const SWP_MS = 100, // a frame
  SWP_W = 50, // his file's size
  SWP_H = 35,
  SWP_OFF = 9; // columns the body is right of default_look's place in his files
for (const s of Object.values(SWP)) for (const k of ['idle', 'back', 'front']) A['swp_' + s[k]] = 'assets/items/' + s[k] + '.png';
// which of the two c holds (in the hand, or worn in the Hand slot with a bare hand), or null
// (owner, Dec 21 2026: "dapat yung mismong idle parin ... kapag may hand lang na block, seeds, kahit ano bukod sa tools,
// naka idle parin, yung hand lang gagalaw; kapag break gamit ang hand tyaka lang lalabas yung sword na dati") worn in the
// Hand slot while the hand holds an ITEM that is not a tool (a block, background, seed...) counts too: the blade stays
// sheathed on the back (its idle) and the hand holds / places the item; swpItem(c) tells that case
const swpItem = (c) => !!c && !!c.hand && c.hand !== 'fist' && c.hand !== 'wrench' && !!ITEMS[c.hand] && !heldTool(c.hand);
function swpOf(c) {
  if (!c || c.dead) return null;
  if (SWP[c.hand]) return c.hand;
  if ((!c.hand || c.hand === 'fist' || c.hand === 'wrench' || swpItem(c)) && c.equipped && SWP[c.equipped.hand]) return c.equipped.hand;
  return null;
}
// one of his 50 x 35 pictures (frame fx) over the body: g at the body's middle turned the way he faces, `top` the
// body frame's top, k screen px per frame px. Column x of his file = frame px 6 * (x - SWP_OFF) - 37 from the frame's
// left, mirrored (his files face the other way)
function swpPic(key, fx, top, k, dy) {
  const im = IMG['swp_' + key];
  if (!im || !im.width) return;
  g.save();
  g.imageSmoothingEnabled = false;
  g.scale(-1, 1);
  // (build p, owner: "wag mo i vibrate yung idle ng blade ... naka steady kahit nag lalakad") on whole screen pixels
  g.drawImage(im, fx * SWP_W, 0, SWP_W, SWP_H, Math.round((-37 - FR.w / 2 - 6 * SWP_OFF) * k), Math.round(top + (4 + (dy || 0)) * k), Math.round(SWP_W * 6 * k), Math.round(SWP_H * 6 * k));
  g.restore();
}
drawCharacter = ((prev) =>
  function (c, ox, oy) {
    const id = swpOf(c);
    if (!id) return prev(c, ox, oy);
    const s = SWP[id],
      item = swpItem(c),
      breaking = item ? false : !!(c.punch || c.place), // (an item in the hand: placing it never draws the sword)
      hand = c.hand,
      eq = c.equipped,
      pu = c.punch,
      pl = c.place,
      same = (pc) => pc === c || (!!pc && pc.id === c.id && pc.name === c.name),
      fx = s.frames > 1 ? Math.floor(now / SWP_MS) % s.frames : 0,
      oSs = blockySleeves,
      oS = blockySleeve;
    // (owner, after build h: "yung sa pag break dapat umiikot parin yung kamay yung gaya ng effects bago yung update")
    // breaking = the arm and the sword in it going round as before (pxswords.js), only the empty scabbard is added
    // behind; not breaking = no sword in the hand, it is in the scabbard
    if (!breaking) {
      if (!item) c.hand = 'fist'; // (an item stays in the hand)
      if (eq && eq.hand === id) c.equipped = { ...eq, hand: null };
    }
    // the scabbard: behind the body (blockySleeves' 'back' call comes before the body)
    blockySleeves = function (pc, which, top, sc, dy, ...rest) {
      if (which === 'back' && same(pc)) swpPic(breaking ? s.back : s.idle, breaking ? fx % (IMG['swp_' + s.back] ? Math.max(1, Math.round(IMG['swp_' + s.back].width / SWP_W)) : 1) : 0, top, sc * Z, 0); // (build p: no walking bounce, dy 0: steady on the back)
      return oSs.call(this, pc, which, top, sc, dy, ...rest);
    };
    // (his level break sword, sb_break / pb_break.png, is no longer drawn: SWP_LEVEL_BREAK turns it back on)
    if (breaking && SWP_LEVEL_BREAK) {
      c.hand = 'fist';
      if (eq && eq.hand === id) c.equipped = { ...eq, hand: null };
      c.punch = c.place = null;
      blockySleeve = function (skin, name, sh, ang, top, sc, dy, pc, ...rest) {
        if (name === 'sleeve_front' && same(pc)) swpPic(s.front, fx, top, sc * Z, dy);
        return oS.call(this, skin, name, sh, ang, top, sc, dy, pc, ...rest);
      };
    }
    try {
      return prev(c, ox, oy);
    } finally {
      blockySleeves = oSs;
      blockySleeve = oS;
      c.hand = hand;
      c.equipped = eq;
      c.punch = pu;
      c.place = pl;
    }
  })(drawCharacter);
// (build r, owner: "alisin mo na yung mga particles na effects dun sa prism blade na puro + ... alisin mo yung mga +")
// no "+" sparkles round the Prism Blade (wear.js toolSparkles: a tool with no `sparkle` gives none)
if (typeof TOOLS !== 'undefined' && TOOLS.prism_blade) delete TOOLS.prism_blade.sparkle;
