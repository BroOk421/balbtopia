// LASER VISOR OVER ANY HAND ITEM (owner, Dec 2 2026: "may bug din kapag gumamit ng laser gun at gamit nag laser yung laser
// eye ang tagal mawala kapag binitawan yung pag break gawin mo na lang Kahit anong gamit na item yung sa mismong function
// ng laser eye na yung lilitaw hindi na sa weapon kapag meron lang naman naka wear na laser visor").
// With the Laser Visor on (wear.js laserFace), whatever is in your hand, a click is the visor's: a plain break / punch
// (the base act: the fist), its red beam (pxpowers.js drawLaser) and the laser sound; the held item's own action and
// effects (the guns' shots, the Laser Gun's beam, the blades' slashes, the thrown fists...) do not happen. Every tool
// wrapper of act / startPunch decides by the global `hand`, so for the length of the call `hand` is 'fist' (and the worn
// Hand slot empty). The guns' held aim (asteroids.js keeps P.punch alive GUN_AIM_HOLD s after a shot: the beam stayed
// on long after letting go) is dropped at once. Others' hits: Net.onPunchFx gets them as bare-handed.
// Loaded LAST (just before main.js), so it is outside every other wrapper.
// ===== visorfx =====
function visorBare(fn) {
  const h = hand,
    eq = equipped,
    eh = eq.hand;
  hand = 'fist';
  eq.hand = null;
  try {
    return fn();
  } finally {
    hand = h;
    eq.hand = eh;
  }
}
act = ((prev) =>
  function (...a) {
    if (!laserFace(equipped) || hand === 'wrench' || !TOOLS[hand]) return prev(...a);
    return visorBare(() => prev(...a));
  })(act);
startPunch = ((prev) =>
  function (...a) {
    if (!laserFace(equipped) || hand === 'wrench' || !TOOLS[hand]) return prev(...a);
    return visorBare(() => prev(...a));
  })(startPunch);
// (Dec 2 2026 x2, owner: "laser visor ang gagana lang yung mga effects ng mga weapon or tools hindi gagana") the
// tools' per-frame effects (sparkles round a swung tool...) see a bare hand too while the visor is on
if (typeof stepToolFx === 'function')
  stepToolFx = ((prev) =>
    function (...a) {
      if (!laserFace(equipped) || !TOOLS[hand]) return prev(...a);
      return visorBare(() => prev(...a));
    })(stepToolFx);
step = ((prev) =>
  function (dt) {
    const r = prev(dt);
    if (laserFace(equipped) && P.punch && P.punch.aim) {
      P.punch = null;
      P.gunAimT = 0;
    }
    return r;
  })(step);
if (typeof Net !== 'undefined' && Net.onPunchFx)
  Net.onPunchFx = ((prev) => (r, p) => {
    if (!r || !laserFace(r.equipped)) return prev(r, p);
    const bare = Object.create(r);
    bare.hand = 'fist';
    bare.equipped = { ...(r.equipped || {}), hand: null };
    return prev(bare, p);
  })(Net.onPunchFx);
// the beam only for a real hit (never a held aim)
drawLaser = ((prev) =>
  function (c, ...a) {
    if (c && c.punch && c.punch.aim) return;
    return prev(c, ...a);
  })(drawLaser);
