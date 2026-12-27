// COSTUME SETS (owner, Dec 2 2026: dinosaur.aseprite + astronaut.aseprite, "add mo yung iba full set yan check mo yung
// layer pano inilagay apply mo sa game"; "yang astronaut ginagamit yan na set para sa moonevent meron na yan jan apply
// mo na lang din"). The pieces are pixelwear.js items cut by pixelwear_cut.py (one per layer of his file: the suit =
// his body layer + its sleeve layers, legs, feet / shoes, the head piece). Sold only as SETS (Shop SETS tab, SET_GOLD):
// - Astronaut Set (spacesuit.js, set_astronaut): Space Helmet, Space Suit, Space Pants, Space Boots + the Laser Gun
//   (asteroids.js `extra`). Wearing the WHOLE suit on a Moon gives the moon jump again (moon.js: low gravity, jumps in
//   the air without end): astroFull.
// - Dinosaur Set (set_dinosaur): Dino Hood, Dino Suit, Dino Legs, Dino Feet.
// - Teal / Red Aloha Set (Dec 3 2026): Aloha Shirt, Board Shorts, Beach Sandals, Beach Specs.
// Held weapons stay in front of the suits (blockybody draws the held tool after the sleeves).
// Loaded after pixelwear.js (the pieces) and spacesuit.js / sets.js.
// ===== costume sets =====
ASTRO_SET.eq = { hat: 'astronaut_helmet', shirt: 'astronaut_suit', pants: 'astronaut_pants', feet: 'astronaut_boots' };
ITEMS[ASTRO_SET.id].desc = 'You get: ' + setPieces(ASTRO_SET.id).map((p) => (ITEMS[p] ? ITEMS[p].name : p)).join(', ') + '. They go in your bag. Wear the whole suit on a Moon for the space jump.';
SHOP_ICON[ASTRO_SET.id] = () => setIcon(ASTRO_SET.id);
// the whole suit worn (the Laser Gun is not needed)
astroFull = function (eq) {
  return !!eq && Object.entries(ASTRO_SET.eq).every(([slot, id]) => eq[slot] === id);
};
{
  const st = { id: 'set_dinosaur', name: 'Dinosaur Set', skin: 'peach', eq: { hat: 'dino_hood', shirt: 'dino_suit', pants: 'dino_pants', feet: 'dino_feet' } };
  OUTFIT_SETS.push(st);
  SET_BY_ID[st.id] = st;
  ITEMS[st.id] = { name: st.name, kind: 'set', desc: 'You get: ' + setPieces(st.id).map((p) => ITEMS[p].name).join(', ') + '. They go in your bag.', rarity: 'Rare', retired: true };
  SHOP_ICON[st.id] = () => setIcon(st.id);
  SHOP.push({ id: st.id, gold: SET_GOLD, cat: 'sets' });
}
// (owner, Dec 3 2026: "yung mga aloha at board short at teal beach i set mo, meron aseprite yan") the two Hawaiian
// outfits (his Aloha .aseprite files, pixelwear.js: shirt, board shorts, beach sandals, beach specs; the pieces are
// noShop now) as SETS in the Shop SETS tab; they are not seedable (set pieces have no recipes)
for (const [id, name, c] of [['set_teal_aloha', 'Teal Aloha Set', 'teal'], ['set_red_aloha', 'Red Aloha Set', 'red']]) {
  const st = { id, name, skin: 'peach', eq: { shirt: c + '_aloha_shirt', pants: c + '_board_shorts', feet: c + '_beach_sandals', face: c + '_beach_specs' } };
  OUTFIT_SETS.push(st);
  SET_BY_ID[st.id] = st;
  ITEMS[st.id] = { name: st.name, kind: 'set', desc: 'You get: ' + setPieces(st.id).map((p) => ITEMS[p].name).join(', ') + '. They go in your bag.', rarity: 'Uncommon', retired: true };
  SHOP_ICON[st.id] = () => setIcon(st.id);
  SHOP.push({ id: st.id, gold: SET_GOLD, cat: 'sets' });
}
// (owner, Dec 10 2026: ninja_set.aseprite) the Ninja Set: mask, robe, pants, tabi + the scarf (Neck)
{
  const st = { id: 'set_ninja', name: 'Ninja Set', skin: 'peach', eq: { hat: 'ninja_mask', shirt: 'ninja_robe', pants: 'ninja_pants', feet: 'ninja_tabi', neck: 'ninja_scarf' } };
  OUTFIT_SETS.push(st);
  SET_BY_ID[st.id] = st;
  ITEMS[st.id] = { name: st.name, kind: 'set', desc: 'You get: ' + setPieces(st.id).map((p) => ITEMS[p].name).join(', ') + '. They go in your bag.', rarity: 'Rare', retired: true };
  SHOP_ICON[st.id] = () => setIcon(st.id);
  SHOP.push({ id: st.id, gold: SET_GOLD, cat: 'sets' });
}
// (Dec 27 2026) the Santa Set is in wear/santa.js (its sack is a pxswords.js tool, loaded later)
// ---------- the dinosaur's tail ----------
// His tail is on the suit's and the legs' layers, past the body's back edge. The clothes are painted into the body's
// 118 px frame, so that part (in the pictures' 40 px side room) would be cut off: it is drawn here BEHIND the body
// (drawBehind), from the Dino Suit's and Dino Legs' idle pictures, only their columns outside the frame.
let DINO_TAIL = null;
function dinoTail() {
  if (DINO_TAIL) return DINO_TAIL;
  const a = pxwImg('dino_suit', 'idle'),
    b = pxwImg('dino_pants', 'idle');
  if (!a || !b || !a.width || !b.width) return null;
  const c = document.createElement('canvas');
  c.width = a.width;
  c.height = a.height;
  const x = c.getContext('2d');
  x.drawImage(b, 0, 0);
  x.drawImage(a, 0, 0);
  x.clearRect(PXW_PAD, 0, FR.w, c.height); // (only what lies outside the frame)
  return (DINO_TAIL = c);
}
drawBehind = ((prev) =>
  function (c, top, sc, dy) {
    const eq = (c && c.equipped) || {};
    if (eq.shirt === 'dino_suit' || eq.pants === 'dino_pants') {
      const t = dinoTail();
      if (t) {
        const k = sc * Z,
          sm = g.imageSmoothingEnabled;
        g.imageSmoothingEnabled = false;
        g.drawImage(t, (-FR.w / 2 - PXW_PAD) * k, top + (dy || 0) * k, t.width * k, t.height * k);
        g.imageSmoothingEnabled = sm;
      }
    }
    return prev(c, top, sc, dy);
  })(drawBehind);
