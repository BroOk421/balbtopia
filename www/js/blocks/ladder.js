// Ladder + Streetlamp joining (owner, Dec 1 2026: ladder.aseprite "add mo yan sa game"; "yung streetlamp naman kapag
// nagkaroon ng tile na streetlamp is mag dudugtong lang din parang gaya sa iba na nag dudugtong").
// - Ladder: block 515 (permanent; NEXT FREE BLOCK: 516), id `ladder`. His 32 x 32 picture (art-source/tiles/
//   ladder.aseprite -> www/assets/tiles/ladder.png): two rails at the sides and rungs, so stacked ladders run on as
//   one long ladder. Walk-through, a platform on top (like the Hanging Vines), and CLIMBED like the vines
//   (cyberblocks.js inVine: hold Jump / W / Up to go up, S / Down to go down). Recipe (by Claude): Staircase + Wood
//   Block.
// - Streetlamp (block 97): streetlamps stacked on top of each other JOIN into one tall lamp post: only the top one
//   has the lamp head (and the light at night, daynight.js), the ones under it are the pole, and only the bottom one
//   has the foot. One alone looks as before.
// Loaded after treetrunk.js (drawNewBlock / NEWART / SHOP_ICON / vineAt are there).
// ===== ladder =====
const LADDER_T = 515;
if (BLOCK[LADDER_T]) console.error('ladder.js: block number used twice: ' + LADDER_T);
BLOCK[LADDER_T] = { id: 'ladder', name: 'Ladder', hits: 3, art: 'deco', solid: false, plat: true, fx: ['#d89a3a', '#f0c060', '#7a5420'] };
ITEMS.ladder = {
  name: 'Ladder',
  kind: 'block',
  block: LADDER_T,
  rarity: 'Common',
  desc: 'A wooden ladder. Stack them for a tall one. Hold Jump (or W / Up) inside it to climb up, S / Down to climb down; you can stand on its top. Ladder = Staircase + Wood Block.',
};
ITEMS.ladder_seed = { name: 'Ladder Seed', kind: 'seed', from: 'ladder', desc: 'Plant it on top of a block to grow a Ladder Tree.', rarity: 'Common' };
SEED_COLOR.ladder = ['#d89a3a', '#7a5420', '#f0c060'];
TREE_TIME.ladder = 180;
SEED_CHANCE.ladder = 0.3;
SPLICE[['staircase', 'wood_block'].sort().join('+')] = 'ladder';
A.ladder_tile = 'assets/tiles/ladder.png';
// the picture as a canvas (icons, Display Box): painted as soon as his picture has loaded
const LADDER_PIC = document.createElement('canvas');
LADDER_PIC.width = LADDER_PIC.height = 32;
(function paintLadder() {
  const im = IMG.ladder_tile;
  if (!im || !im.complete || !im.width) return setTimeout(paintLadder, 300);
  const x = LADDER_PIC.getContext('2d');
  x.imageSmoothingEnabled = false;
  x.drawImage(im, 0, 0);
})();
for (let f = 0; f < 4; f++) NEWART['ladder:' + f] = LADDER_PIC;
NEWART.ladder = LADDER_PIC;
SHOP_ICON.ladder = () => LADDER_PIC;
// climbing: cyberblocks.js vineAt takes the ladder too (the vines' climbing)

// ---------- Streetlamp: stacked ones join into one lamp post ----------
const LAMP_T = ITEMS.streetlamp ? ITEMS.streetlamp.block : 97;
const isLampAt = (x, y) => inW(x, y) && fg[at(x, y)] === LAMP_T;
const LAMP_PICS = {};
// head: the lamp head on top (else the pole runs from the top edge); foot: the foot at the bottom (else the pole runs
// on to the bottom edge); f: the glow's 2 frames (as HD_DECO.streetlamp)
function lampPic(head, foot, f) {
  const k = +head + ',' + +foot + ',' + f;
  if (LAMP_PICS[k]) return LAMP_PICS[k];
  return (LAMP_PICS[k] = hdCanvas((x, { P, R, E }) => {
    if (head) {
      E(16, 8, 15, 12, f ? 'rgba(255,230,120,.16)' : 'rgba(255,230,120,.09)');
      E(16, 8, 10, 8, f ? 'rgba(255,230,120,.2)' : 'rgba(255,230,120,.12)');
    }
    // the pole: from under the head (or the top edge) to the foot (or the bottom edge)
    const y0 = head ? 15 : 0,
      y1 = foot ? 30 : 32;
    R(14, y0, 4, y1 - y0, '#1e2028');
    R(15, y0, 2, y1 - y0, '#4a4f5c');
    R(15, y0, 1, y1 - y0, '#7a808e');
    if (head) R(13, 20, 6, 2, '#1e2028'); // the collar under the head
    if (foot) {
      R(10, 29, 12, 3, '#1e2028');
      R(11, 29, 10, 1, '#5a606e');
    } else if (!head) R(13, 22, 6, 2, '#1e2028'); // a ring on a plain pole piece, so a tall post isn't bare
    if (head) {
      R(12, 0, 8, 1, '#1e2028');
      R(10, 1, 12, 3, '#1e2028');
      R(11, 2, 10, 1, '#4a4f5c');
      R(11, 4, 10, 8, '#1e2028');
      R(12, 4, 8, 7, f ? '#ffe680' : '#ffd23f');
      R(12, 4, 8, 2, f ? '#fffbe0' : '#fff4b8');
      R(15, 4, 2, 7, '#1e2028');
      R(11, 11, 10, 2, '#1e2028');
      R(12, 13, 8, 2, '#1e2028');
      P(12, 6, '#ffffff');
    }
  }));
}
drawNewBlock = ((prev) =>
  function (b, x, y, px, py, T) {
    if (b.id === 'ladder') {
      const im = IMG.ladder_tile;
      if (im && im.width) {
        const sm = g.imageSmoothingEnabled;
        g.imageSmoothingEnabled = false;
        g.drawImage(im, px, py, T, T);
        g.imageSmoothingEnabled = sm;
      }
      return;
    }
    if (b.id === 'streetlamp') {
      const up = isLampAt(x, y - 1),
        down = isLampAt(x, y + 1);
      if (up || down) {
        // (switched off with a click: its first frame, as before)
        const f = vari[at(x, y)] & ANIM_OFF && ANIM_TOGGLE.has(b.id) ? 0 : decoFrame(b.id);
        return g.drawImage(lampPic(!up, !down, f), px, py, T, T);
      }
    }
    return prev(b, x, y, px, py, T);
  })(drawNewBlock);
