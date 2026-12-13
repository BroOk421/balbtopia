// /dance holding a tool or weapon (owner, Dec 9 2026: "yung sa pag sayaw niya yung tools or weapon na naka equip dapat
// hawak niya parin yung tools pero naka puppet lang ulit"): the arm that holds it keeps its normal hold pose (the
// held-up back arm with holdTurn for the cleavers / club, the front arm for the rest) and moves with the dancing body
// like a puppet's, the tool still in it; only the free arm goes round. (Dec 13 2026: no more; both go round, see below) Loaded after every other blockyTarget wrapper
// (pxswords, bow, emotes, pxpowers ...) so it is the outermost one.
// (a sword put away on the back, the Bound Blade: no hand holds anything)
const danceHoldsTool = (c, s) => !!(c && c._dance && !c._swim && s && s.tool && !c.punch && !c.place && !(typeof pxsStowed === 'function' && pxsStowed(c, s.tool)));
const danceHoldBack = (s, c) => typeof pxsUp === 'function' && pxsUp(c, s.tool);
// (owner, Dec 13 2026: "yung sa dance ganun parin, hindi naikot yung may hawak na weapon or tool na hand") the arm
// holding the tool now goes round too, like the free arm, the tool turning in its hand: the hold pose above is no
// longer kept (blockybody.js's dance spin is used as is); the back weapons are still drawn in the back hand below
// the held-up back weapons (pxswords.js draws them only when not dancing): drawn while dancing too, in the held arm
blockySleeves = ((prev) =>
  function (c, which, top, sc, dy, s) {
    const r = prev(c, which, top, sc, dy, s);
    if (which === 'back' && danceHoldsTool(c, s) && danceHoldBack(s, c)) {
      const a = blockyAngles(c, s, top, sc, dy);
      pxsDraw(s.tool, BLOCKY.back, a.back - PXS_UP, top, sc, dy, -BLOCKY_HAND[1]);
    }
    return r;
  })(blockySleeves);
