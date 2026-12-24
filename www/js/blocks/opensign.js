// OPEN / CLOSED SIGN (owner, Dec 24 2026: "gawa ka ng open at close na sign, pero sa pader naka lagay, yung sa gitna ng
// tile, tapos medyo i bakal mo yung kulay; pag open blue yung color ng letter, pag red close"). Block 548 `open_sign`:
// a steel plate screwed to the wall in the middle of the tile with a dark panel: "OPEN" in blue, or after a click
// "CLOSED" in red (ANIM_TOGGLE: bit ANIM_OFF of the tile = closed, saved and synced like the Iron Lantern; the first
// click switches, a quick second one starts breaking it). Walk-through decoration, Common.
// Recipe: Sign + Steel Beam. Loaded after ironlantern.js. NEXT FREE BLOCK: 549.
// ===== open sign =====
const OPEN_SIGN_T = 548,
  OSIGN = { o: '#22262e', m: '#7d8592', h: '#b8c0cc', s: '#565d69', bolt: '#dfe4ea', panel: '#0e1f4a', rim: '#f4f6fa', open: ['#3ab4ff', '#c8ecff'], shut: ['#ff3a4a', '#ffc4c8'], openBg: '#0b2442', shutBg: '#420b14' };
if (BLOCK[OPEN_SIGN_T]) console.error('opensign.js: block number used twice: ' + OPEN_SIGN_T);
BLOCK[OPEN_SIGN_T] = { id: 'open_sign', name: 'Open Sign', hits: 2, art: 'deco', solid: false, fx: ['#7d8592', '#3aa8ff', '#ff3a3a'] };
ITEMS.open_sign = {
  name: 'Open Sign',
  kind: 'block',
  block: OPEN_SIGN_T,
  desc: 'A neon sign for the wall: OPEN glowing blue. Click it and it says CLOSED in red, click again for OPEN. It lights up the dark. Open Sign = Sign + Steel Beam.',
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
// (blockfit.js FIT_KEEP lists 'open_sign' itself: this file loads before it, so it can't add it here)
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
// (owner, Dec 24 2026 later: "yung open and close na block gawin mo na lang neon light yung itsura, tapos lagyan mo ng
// ilaw din") a NEON sign: a glowing tube frame (rounded corners) round the glowing word, no plate; every tube pixel has
// a soft halo of its colour round it. It lights the dark too (daynight.js DN_LIGHTS open_sign).
function openSignPic(open) {
  const k = open ? 1 : 0;
  if (OSIGN_PIC[k]) return OSIGN_PIC[k];
  return (OSIGN_PIC[k] = hdCanvas((x, { P, R }) => {
    const [col, hi] = open ? OSIGN.open : OSIGN.shut,
      lit = new Map(); // 'i,j' -> colour
    // (owner, Dec 24 2026 later: "lagyan mo ng bg kung ano kulay, blue at red, medyo dark") a dark panel of its colour
    // inside the frame
    R(3, 10, 26, 12, open ? OSIGN.openBg : OSIGN.shutBg);
    const on = (i, j, c) => lit.set(i + ',' + j, c);
    // the frame tube: x 2-29, y 9-22, corners cut
    for (let i = 3; i <= 28; i++) on(i, 9, hi), on(i, 22, col);
    for (let j = 10; j <= 21; j++) on(2, j, col), on(29, j, col);
    const word = open ? 'OPEN' : 'CLOSED',
      w = [...word].reduce((a, ch) => a + OSIGN_FONT[ch][0].length + 1, -1);
    let cx = Math.floor(16 - w / 2);
    for (const ch of word) {
      OSIGN_FONT[ch].forEach((row, j) => [...row].forEach((b, i) => b === '1' && on(cx + i, 13 + j, j === 0 ? hi : col)));
      cx += OSIGN_FONT[ch][0].length + 1;
    }
    // the glow: two soft rings round the tubes
    const rgb = col.match(/[0-9a-f]{2}/gi).map((h) => parseInt(h, 16)).join(',');
    for (const [ring, a] of [[2, 0.14], [1, 0.38]])
      for (let j = 0; j < 32; j++)
        for (let i = 0; i < 32; i++) {
          if (lit.has(i + ',' + j)) continue;
          let near = false;
          for (let dj = -ring; dj <= ring && !near; dj++) for (let di = -ring; di <= ring && !near; di++) near = lit.has(i + di + ',' + (j + dj));
          if (near) P(i, j, `rgba(${rgb},${a})`);
        }
    for (const [key, c] of lit) {
      const [i, j] = key.split(',').map(Number);
      x.clearRect(i, j, 1, 1);
      P(i, j, c);
    }
  }));
}
SHOP_ICON.open_sign = () => openSignPic(true);
drawNewBlock = ((prev) =>
  function (b, x, y, px, py, T) {
    if (!b || b.id !== 'open_sign') return prev(b, x, y, px, py, T);
    g.drawImage(openSignPic(!(vari[at(x, y)] & ANIM_OFF)), px, py, T, T);
  })(drawNewBlock);
