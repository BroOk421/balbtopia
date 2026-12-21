// TWIN SHADOW ORBS (owner, Dec 21 2026: orb.aseprite, "gawin mo na nag aanimate tapos naka floating na gumagalaw siya,
// dalawang orb yan, dapat hindi nag sasabay yung pag angat baba nila, kahit di lang angat dapat may up right, up left,
// down left at down right ganun, sa aura yan"). An AURA wearable (name by Claude; Legendary, Shop 200 Balb Coins like
// the other auras; Back slot since the owner's later message). Two dark orbs with a pulsing pink glow (his 5 frames, 100 ms each) float beside the head where his
// file has them, each going round its own little loop (right-up, up-left, left-down, down-right...), the two at
// different speeds and the other way round, so they never move together.
// (owner, Dec 21 2026 later: "medyo ilayo mo lang sa character yung dalawang orb, natatakpan kasi; gawin mo na lang na
// gaya sa wing, double jump kapag suot, tapos alisin mo sa aura, lipat mo sa wing") further out from the body (ORBA.at),
// worn in the BACK (wings) slot now, and like wings it gives one more jump in the air (`airJump`, physics.js). A save
// that still has it in the Aura slot is moved to the Back slot.
// Art: art-source/wear/orb_aura_cut.py -> assets/items/orb_aura.png (row 0 the left orb, row 1 the right one; 5 cells
// of 13 x 13) and orb_aura_icon.png. Loaded after fireorbit.js (outer drawCharacter wrapper).
const ORBA_ID = 'twin_shadow_orbs';
const ORBA = {
  cell: 13,
  frames: 5,
  frameMs: 100,
  bodyH: 28, // his body's height in his px: world px per his px = CHAR_H / bodyH
  at: [[-17, -15.5], [17, -15.5]], // each orb's middle from the body's middle / feet, his px (his file: -11.5 / 10.5; moved out)
  loop: [2.2, 1.8], // his px: how far each orb goes out round its loop (across, up / down)
  speed: [2.1, -1.55], // rad / s round the loop (the second the other way, slower)
  phase: [0, 2.4],
};
A.orb_aura = 'assets/items/orb_aura.png';
A.orb_aura_icon = 'assets/items/orb_aura_icon.png';
{
  const w = { id: ORBA_ID, name: 'Twin Shadow Orbs', slot: 'back', airJump: true, rarity: 'Legendary', shop: true, iconImg: 'orb_aura_icon', desc: 'Two dark orbs with a pink glow that float beside your head, each drifting round on its own. Like wings, they let you jump once more in the air.' };
  addWear(w);
  SHOP.push({ id: ORBA_ID, bc: 200, cat: 'wear' });
}
function orbaDraw(c, ox, oy, alpha) {
  const im = IMG.orb_aura;
  if (!im || !im.width) return;
  const k = CHAR_H / ORBA.bodyH,
    rise = typeof rideRiseOf === 'function' ? rideRiseOf(c) : 0,
    cx = c.x + c.w / 2,
    fy = c.y + c.h + FOOT_SINK - rise,
    face = c.face || 1,
    t = now / 1000,
    seed = (c.id ? String(c.id).length : 0) % 5,
    S = ORBA.cell * k * Z,
    f = Math.floor(now / ORBA.frameMs) % ORBA.frames;
  g.save();
  g.imageSmoothingEnabled = false;
  g.globalAlpha *= alpha;
  for (let n = 0; n < 2; n++) {
    const th = t * ORBA.speed[n] + ORBA.phase[n] + seed,
      dx = Math.cos(th) * ORBA.loop[0],
      dy = Math.sin(th) * ORBA.loop[1],
      // (his file faces left: mirrored when facing right, so the rows swap sides)
      x = cx + (ORBA.at[n][0] + dx) * k * -face,
      y = fy + (ORBA.at[n][1] + dy) * k,
      gx = Math.round(ox + x * Z - S / 2),
      gy = Math.round(oy + y * Z - S / 2);
    g.drawImage(im, f * ORBA.cell, n * ORBA.cell, ORBA.cell, ORBA.cell, gx, gy, Math.round(S), Math.round(S));
  }
  g.restore();
}
drawCharacter = ((prev) =>
  function (c, ox, oy) {
    const res = prev(c, ox, oy);
    if (!c || c.portrait || c.dead || !(c.w > 0) || (c.equipped || {}).back !== ORBA_ID) return res;
    let alpha = 1;
    if (c.spawnT > 0 && typeof SPAWN_FADE !== 'undefined') alpha *= 1 - c.spawnT / SPAWN_FADE;
    orbaDraw(c, ox, oy, alpha);
    return res;
  })(drawCharacter);
// a save that still wears it in the Aura slot: moved to the Back slot (if free; else just taken off, it stays in the bag)
setInterval(() => {
  if (typeof equipped === 'undefined' || !equipped || equipped.aura !== ORBA_ID) return;
  equipped.aura = null;
  if (!equipped.back) equipped.back = ORBA_ID;
}, 2000);
