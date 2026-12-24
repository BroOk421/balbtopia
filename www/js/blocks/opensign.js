// OPEN / CLOSED SIGN (owner, Dec 24 2026: "gawa ka ng open at close na sign, pero sa pader naka lagay, yung sa gitna ng
// tile, tapos medyo i bakal mo yung kulay; pag open blue yung color ng letter, pag red close"). Block 548 `open_sign`:
// a steel plate screwed to the wall in the middle of the tile with a dark panel: "OPEN" in blue, or after a click
// "CLOSED" in red (ANIM_TOGGLE: bit ANIM_OFF of the tile = closed, saved and synced like the Iron Lantern; the first
// click switches, a quick second one starts breaking it). Walk-through decoration, Common.
// Recipe: Sign + Steel Beam. Loaded after ironlantern.js. NEXT FREE BLOCK: 549.
// ===== open sign =====
const OPEN_SIGN_T = 548,
  OSIGN = { o: '#22262e', m: '#7d8592', h: '#b8c0cc', s: '#565d69', bolt: '#dfe4ea', panel: '#0e1f4a', rim: '#f4f6fa', open: ['#3aa8ff', '#a8dcff'], shut: ['#ff3a3a', '#ffb0a8'] };
if (BLOCK[OPEN_SIGN_T]) console.error('opensign.js: block number used twice: ' + OPEN_SIGN_T);
BLOCK[OPEN_SIGN_T] = { id: 'open_sign', name: 'Open Sign', hits: 2, art: 'deco', solid: false, fx: ['#7d8592', '#3aa8ff', '#ff3a3a'] };
ITEMS.open_sign = {
  name: 'Open Sign',
  kind: 'block',
  block: OPEN_SIGN_T,
  desc: 'A steel sign for the wall: OPEN in blue. Click it and it says CLOSED in red, click again for OPEN. Open Sign = Sign + Steel Beam.',
  rarity: 'Common',
};
ITEMS.open_sign_seed = { name: 'Open Sign Seed', kind: 'seed', from: 'open_sign', desc: 'Plant it on top of a block to grow an Open Sign Tree.', rarity: 'Common' };
SEED_COLOR.open_sign = ['#7d8592', '#3aa8ff', '#ff3a3a'];
TREE_TIME.open_sign = 180;
SEED_CHANCE.open_sign = 0.3;
{
  const key = ['sign', 'steel_beam'].sort().join('+');
  if (SPLICE[key] && SPLICE[key] !== 'open_sign') console.error('opensign.js: recipe already used: ' + key);
  SPLICE[key] = 'open_sign';
}
ANIM_TOGGLE.add('open_sign');
if (typeof FIT_KEEP !== 'undefined') FIT_KEEP.add('open_sign'); // (blockfit.js: it stays in the middle of the tile)
// 3 x 5 letters
const OSIGN_FONT = {
  O: ['111', '101', '101', '101', '111'],
  P: ['111', '101', '111', '100', '100'],
  E: ['111', '100', '110', '100', '111'],
  N: ['1001', '1101', '1011', '1001', '1001'], // (4 wide: a 3-wide N read as an M)
  C: ['111', '100', '100', '100', '111'],
  L: ['100', '100', '100', '100', '111'],
  S: ['111', '100', '111', '001', '111'],
  D: ['110', '101', '101', '101', '110'],
};
const OSIGN_PIC = {};
function openSignPic(open) {
  const k = open ? 1 : 0;
  if (OSIGN_PIC[k]) return OSIGN_PIC[k];
  return (OSIGN_PIC[k] = hdCanvas((x, { P, R }) => {
    const C = OSIGN;
    // the steel plate (x 1-30, y 9-22): dark edge, lit top / left, shaded bottom / right
    R(1, 9, 30, 14, C.o);
    R(2, 10, 28, 12, C.m);
    R(2, 10, 28, 1, C.h);
    R(2, 10, 1, 12, C.h);
    R(2, 21, 28, 1, C.s);
    R(29, 10, 1, 12, C.s);
    // the panel for the letters (x 3-28, y 11-20). (owner, Dec 24 2026 later: "gawin mo na lang na bg dun sa mga sign
    // na dark blue, tapos yung border white") dark blue with a white border
    R(3, 11, 26, 10, C.rim);
    R(4, 12, 24, 8, C.panel);
    // bolts in the corners
    for (const [i, j] of [[2, 10], [29, 10], [2, 21], [29, 21]]) P(i, j, C.bolt);
    const word = open ? 'OPEN' : 'CLOSED',
      [col, hi] = open ? C.open : C.shut,
      w = [...word].reduce((a, ch) => a + OSIGN_FONT[ch][0].length + 1, -1);
    let cx = Math.floor(16 - w / 2);
    for (const ch of word) {
      OSIGN_FONT[ch].forEach((row, j) => [...row].forEach((b, i) => b === '1' && P(cx + i, 13 + j, j === 0 ? hi : col)));
      cx += OSIGN_FONT[ch][0].length + 1;
    }
  }));
}
SHOP_ICON.open_sign = () => openSignPic(true);
drawNewBlock = ((prev) =>
  function (b, x, y, px, py, T) {
    if (!b || b.id !== 'open_sign') return prev(b, x, y, px, py, T);
    g.drawImage(openSignPic(!(vari[at(x, y)] & ANIM_OFF)), px, py, T, T);
  })(drawNewBlock);
