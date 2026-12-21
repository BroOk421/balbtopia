// MINING HAT (owner, Dec 21 2026: mining_hat.aseprite, "yung mining hat gawin mo kapag may suot na ganyan parang naka
// torch siya, isang bilog din kila yung mismong dark cave bg"). The hat itself is a pixel wearable (pixelwear.js,
// art-source/wear/pixelwear_cut.py -> assets/wear/mining_hat/). While it is worn its lamp lights the dark round the
// player like a burning Hand Torch (items/handtorch.js thLightOf): the light circle at night (TH.nightR) and in a Dark
// Cave Background (TH.caveR). Others' hats light too (their `equipped`). Loaded after handtorch.js.
const MH_ID = 'mining_hat';
const mhWorn = (c) => {
  const eq = c === P && typeof equipped !== 'undefined' ? equipped : c && c.equipped;
  return !!eq && eq.hat === MH_ID;
};
thLightOf = ((prev) =>
  function (c) {
    const r = prev(c);
    if (r || !c || c.dead || !mhWorn(c)) return r;
    return { night: TH.nightR, cave: TH.caveR };
  })(thLightOf);
