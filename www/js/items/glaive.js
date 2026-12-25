// WARRIOR GLAIVE (owner, Dec 2 2026: "ikawnamagpangalan.aseprite" = "you name it"; Claude named it Warrior Glaive, it goes
// with the warrior set): a Rare hand wearable / tool, the Balb Pass level 25 reward. His 40 x 40 file: the body sits
// +8 columns / +3 rows from his usual 32 x 35 files, the glaive held at the hip, blade forward. Drawn over the front
// hand, turning round the front shoulder with the arm (blockySleeve hook, like the Red Fist); punches like the fist.
// Picture: art-source/items/warrior_glaive_cut.py -> assets/items/warrior_glaive_hold.png. Loaded after redfist.js.
// ===== glaive =====
const GLV_ID = 'warrior_glaive';
A.warrior_glaive_hold = 'assets/items/warrior_glaive_hold.png';
{
  const desc = 'A long warrior glaive with a bright white blade. Part of the warrior set.';
  TOOLS[GLV_ID] = { name: 'Warrior Glaive', bonus: 0, rarity: 'Rare', head: ['#e8ecf2', '#a8b0bc', '#6a3a1e'], desc };
  ITEMS[GLV_ID] = { name: 'Warrior Glaive', kind: 'tool', tool: TOOLS[GLV_ID], desc: desc + ' Hold it in your hand.', rarity: 'Rare' };
  SHOP_ICON[GLV_ID] = () => glvIcon();
}
// his file drawn so his body lands on the game's body: (his col, row) = (usual col + 8, usual row + 3)
function glvPic(top, k) {
  const im = IMG.warrior_glaive_hold;
  if (!im || !im.width) return;
  g.save();
  g.imageSmoothingEnabled = false;
  g.scale(-1, 1);
  g.drawImage(im, 0, 0, 40, 40, -144 * k, top - 14 * k, 240 * k, 240 * k);
  g.restore();
}
let GLV_ICON = null;
function glvIcon() {
  if (GLV_ICON) return GLV_ICON;
  GLV_ICON = document.createElement('canvas');
  GLV_ICON.width = GLV_ICON.height = 64;
  (function paint() {
    const im = IMG.warrior_glaive_hold;
    if (!im || !im.width) return setTimeout(paint, 300);
    const x = GLV_ICON.getContext('2d');
    x.imageSmoothingEnabled = false;
    // the glaive alone (rows 29-37 of his file), laid corner to corner, blade up-right
    x.translate(32, 32);
    x.rotate(-Math.PI / 4);
    x.scale(-1.55, 1.55);
    x.drawImage(im, 0, 29, 40, 9, -20, -4.5, 40, 9);
    if (typeof ICON !== 'undefined') delete ICON[GLV_ID];
  })();
  return GLV_ICON;
}
const GLV_TOOL_PIC = document.createElement('canvas');
GLV_TOOL_PIC.width = GLV_TOOL_PIC.height = 32;
let glvToolDone = false;
toolSprite = ((prev) =>
  function (id, ...a) {
    if (id !== GLV_ID) return prev(id, ...a);
    if (!glvToolDone && IMG.warrior_glaive_hold && IMG.warrior_glaive_hold.width) {
      GLV_TOOL_PIC.getContext('2d').drawImage(glvIcon(), 0, 0, 32, 32);
      glvToolDone = true;
    }
    return GLV_TOOL_PIC;
  })(toolSprite);
// (owner, Dec 26 2026: "yung sa warrior glaive naliit kapag nag hahawak ng ibang block ... dapat same lang sa ibang tool
// na di naliit") worn in the Hand slot it stays the big glaive while you hold a block, a seed or the wrench too (like a
// pickaxe stays in the hand); only another tool in the hand takes its place
const glvHeld = (c) =>
  !!c && !c.dead && (c.hand === GLV_ID || (!!c.equipped && c.equipped.hand === GLV_ID && (!c.hand || c.hand === 'fist' || c.hand === 'wrench' || !heldTool(c.hand))));
drawCharacter = ((prev) =>
  function (c, ox, oy) {
    if (!glvHeld(c)) return prev(c, ox, oy);
    const hand = c.hand,
      eq = c.equipped,
      oS = blockySleeve;
    c.hand = 'fist';
    c._asFist = GLV_ID; // (Dec 9 2026) drawn as a fist but a weapon in hand: no Laser Visor beam / pose (visorfx.js, pxpowers.js)
    if (eq && eq.hand === GLV_ID) c.equipped = { ...eq, hand: null };
    blockySleeve = function (skin, name, sh, ang, top, sc, dy, pc, ...rest) {
      const same = pc === c || (!!pc && pc.id === c.id && pc.name === c.name);
      if (name !== 'sleeve_front' || !same) return oS.call(this, skin, name, sh, ang, top, sc, dy, pc, ...rest);
      const k = sc * Z,
        sx = (sh[0] - FR.w / 2) * k,
        sy = top + (sh[1] + (dy || 0)) * k;
      g.save();
      g.translate(sx, sy);
      g.rotate(ang);
      g.translate(-sx, -sy);
      glvPic(top, k);
      g.restore();
      return oS.call(this, skin, name, sh, ang, top, sc, dy, pc, ...rest);
    };
    try {
      return prev(c, ox, oy);
    } finally {
      blockySleeve = oS;
      c.hand = hand;
      c.equipped = eq;
      delete c._asFist;
    }
  })(drawCharacter);
