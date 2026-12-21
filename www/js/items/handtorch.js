// HAND TORCH (owner, Dec 21 2026: torch_hand.aseprite; "lagay mo sa tool, may 2 frame jan, may apoy at wala; kapag
// click or diin, parang gaya sa flashlight iilaw, pero sa torch paligid yung magkakaroon ng liwanag, yung normal na
// circle ng isang character kapag madilim ganon").
// A hand tool (Shop, TOOLS), made like the Flashlight (flashlight.js): held, his frame 0 (the unlit torch at the hip)
// over the front hand, swinging with the arm. Press and HOLD on the world: his frame 1 (burning), and while it burns
// the light round the player is bigger: at night (daynight.js: the character's light circle becomes TH.nightR tiles,
// full strength) and in a Dark Cave Background (darkcavebg.js: TH.caveR tiles), plus a warm glow at the flame. Let go:
// back to unlit. It never breaks or places anything (doors still work, like the Flashlight).
// Others see it: the Flashlight's net field `lt` ([0, 0] while the torch burns: flashlight.js flNet wrapper below).
// Picture: art-source/items/handtorch_cut.py -> assets/items/torch_hold.png (2 frames of his 32 x 35 file).
// Loaded after flashlight.js.
// ===== hand torch =====
const TH_ID = 'hand_torch';
const TH = {
  flame: [75, 169], // the flame's middle in frame px: forward of the body's middle, down from the frame's top (his col 3.5, row 27.5)
  nightR: 3.4, // tiles: the light round you at night while it burns (a character's own is DN_LIGHT_R)
  caveR: 4, // tiles of light round you in a Dark Cave Background while it burns
  col: '255,170,70',
  litTurn: (3 * Math.PI) / 2, // the arm's turn while it burns (270 degrees)
  gold: 2500,
};
A.torch_hold = 'assets/items/torch_hold.png';
{
  const desc = 'A torch to carry. Press and hold to light it: the fire lights up the dark all round you (at night and in a Dark Cave).';
  TOOLS[TH_ID] = { name: 'Hand Torch', bonus: 0, rarity: 'Common', head: ['#6b4424', '#ffb030', '#3a2410'], desc };
  ITEMS[TH_ID] = { name: 'Hand Torch', kind: 'tool', tool: TOOLS[TH_ID], desc: desc + ' Hold it in your hand. Sold in the Shop (TOOLS).', rarity: 'Common' };
  SHOP_ICON[TH_ID] = () => thIcon();
  SHOP.push({ id: TH_ID, gold: TH.gold, cat: 'tools' });
}
// the torch alone (frame 1, burning, cropped) for the bag / Shop icon and any held-tool picture
let TH_PIC = null;
function thPic() {
  if (TH_PIC) return TH_PIC;
  const im = IMG.torch_hold;
  if (!im || !im.width) return null;
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 35;
  const x = c.getContext('2d');
  x.drawImage(im, 32, 0, 32, 35, 0, 0, 32, 35);
  const d = x.getImageData(0, 0, 32, 35).data;
  let x0 = 99, y0 = 99, x1 = -1, y1 = -1;
  for (let j = 0; j < 35; j++)
    for (let i = 0; i < 32; i++)
      if (d[(j * 32 + i) * 4 + 3] > 40) (x0 = Math.min(x0, i)), (y0 = Math.min(y0, j)), (x1 = Math.max(x1, i)), (y1 = Math.max(y1, j));
  if (x1 < 0) return null;
  const o = document.createElement('canvas');
  o.width = x1 - x0 + 1;
  o.height = y1 - y0 + 1;
  o.getContext('2d').drawImage(c, x0, y0, o.width, o.height, 0, 0, o.width, o.height);
  return (TH_PIC = o);
}
let TH_ICON = null;
function thIcon() {
  if (TH_ICON) return TH_ICON;
  TH_ICON = document.createElement('canvas');
  TH_ICON.width = TH_ICON.height = 64;
  (function paint() {
    const im = thPic();
    if (!im) return setTimeout(paint, 300);
    const x = TH_ICON.getContext('2d'),
      s = Math.max(1, Math.floor(56 / Math.max(im.width, im.height)));
    x.imageSmoothingEnabled = false;
    x.translate(32, 32);
    x.rotate(Math.PI / 4); // (the fire up-right, like the other tools' icons)
    x.drawImage(im, (-im.width * s) / 2, (-im.height * s) / 2, im.width * s, im.height * s);
    if (typeof ICON !== 'undefined') delete ICON[TH_ID];
  })();
  return TH_ICON;
}
const TH_TOOL_PIC = document.createElement('canvas');
TH_TOOL_PIC.width = TH_TOOL_PIC.height = 32;
let thToolDone = false;
toolSprite = ((prev) =>
  function (id, ...a) {
    if (id !== TH_ID) return prev(id, ...a);
    if (!thToolDone && thPic()) {
      const x = TH_TOOL_PIC.getContext('2d');
      x.imageSmoothingEnabled = false;
      x.drawImage(thIcon(), 0, 0, 32, 32);
      thToolDone = true;
    }
    return TH_TOOL_PIC;
  })(toolSprite);

const thHeld = (c) => !!c && !c.dead && (c.hand === TH_ID || ((!c.hand || c.hand === 'fist') && !!c.equipped && c.equipped.hand === TH_ID));
// (owner, Dec 22 2026: "yung hand torch kapag may hawak sa hand na ibang block or bg, nag iiba yung position at lumiliit
// yung torch, dapat same sa iba na na fix natin kanina") the torch in the Hand slot while you hold a block / bg / any
// item that isn't a tool: the torch stays drawn as when held (same place, same size, unlit) and the item stays in the
// hand for placing (before: the small generic hand-tool picture)
const thWithItem = (c) => !!c && !c.dead && !!c.equipped && c.equipped.hand === TH_ID && !!c.hand && c.hand !== 'fist' && c.hand !== TH_ID && c.hand !== 'wrench' && !!ITEMS[c.hand] && !(typeof heldTool === 'function' && heldTool(c.hand));
function thMineOn() {
  return (
    typeof shownHand === 'function' && shownHand() === TH_ID && !!ptr.down && !P.dead && !P.rest &&
    $('inv').hidden && $('start').hidden && (!$('dlg') || $('dlg').hidden)
  );
}
// is c's torch burning? (you: held down now; others: their `lt`)
function thLit(c) {
  if (!c || c.dead) return false;
  if (c === P || (typeof flIsMe === 'function' && flIsMe(c))) return thMineOn(); // (P itself has no .hand: thMineOn looks at yours)
  return thHeld(c) && Array.isArray(c.lt);
}
// (Dec 21 2026) the big light round c, or null: { night, cave } tiles. A burning torch; wear/mininghat.js adds the
// Mining Hat. Read by daynight.js and darkcavebg.js.
let thLightOf = (c) => (thLit(c) ? { night: TH.nightR, cave: TH.caveR } : null);
// clicks with it: doors only, never a break or a block (like the Flashlight)
act = ((prev) =>
  function () {
    if (hand !== TH_ID) return prev();
    if (P.dead || doorTrip) return;
    const { x, y } = tileUnder();
    if (!inW(x, y) || !inReach(x, y)) return;
    if (typeof qdoorTap === 'function' && qdoorTap(x, y)) return;
    if (useDoor(x, y)) return;
    if (isDoorTile(x, y)) {
      if (onDoor()) worldName === LOBBY_WORLD ? openWorlds() : exitToLobby();
      else toast('Stand in the door, then click it');
    }
  })(act);
// others see it burn: the Flashlight's `lt` field ([0, 0] = burning)
if (typeof flNet === 'function')
  flNet = ((prev) =>
    function () {
      if (thMineOn()) return [0, 0];
      return prev();
    })(flNet);

// held: his picture over the front hand (frame 1 while it burns), turning with the arm; the flame's place is noted
const TH_FLAMES = new Map(); // who -> { x, y (world px), t }
drawCharacter = ((prev) =>
  function (c, ox, oy) {
    const withItem = thWithItem(c);
    if (!thHeld(c) && !withItem) return prev(c, ox, oy);
    const hand = c.hand,
      eq = c.equipped,
      onWorld = g.canvas === cv || (typeof FADE_LAYER !== 'undefined' && !!FADE_LAYER.cv && g.canvas === FADE_LAYER.cv),
      lit = !withItem && thLit(c),
      face = c.face || 1,
      oS = blockySleeve;
    if (!withItem) c.hand = 'fist';
    if (eq && eq.hand === TH_ID) c.equipped = { ...eq, hand: null };
    blockySleeve = function (skin, name, sh, ang, top, sc, dy, pc, ...rest) {
      const same = pc === c || (!!pc && pc.id === c.id && pc.name === c.name);
      if (name !== 'sleeve_front' || !same) return oS.call(this, skin, name, sh, ang, top, sc, dy, pc, ...rest);
      const k = sc * Z,
        sx = (sh[0] - FR.w / 2) * k,
        sy = top + (sh[1] + (dy || 0)) * k;
      // (owner, Dec 21 2026: "kapag na diin na yung trigger para umilaw yung torch, yung hand niya mag 270 degree, para
      // nakatayo yung torch") burning: the arm turns TH.litTurn (270 degrees = a quarter back) round the shoulder, so the
      // arm is out in front and the torch stands up with the fire on top
      const a = lit ? ang + TH.litTurn : ang;
      g.save();
      g.translate(sx, sy);
      g.rotate(a);
      g.translate(-sx, -sy);
      skatePic(IMG.torch_hold, lit ? 1 : 0, top, k);
      g.restore();
      if (lit && onWorld) {
        // the flame in world px (turned with the arm round the shoulder)
        const cx = Math.round(ox + (c.x + c.w / 2) * Z),
          lx = TH.flame[0] * k - sx,
          ly = top + TH.flame[1] * k - sy,
          rx = sx + lx * Math.cos(a) - ly * Math.sin(a),
          ry = sy + lx * Math.sin(a) + ly * Math.cos(a);
        TH_FLAMES.set(c.id || c.name || 'me', { x: (cx + face * rx - ox) / Z, y: (ry - oy) / Z, t: now });
      }
      return oS.call(this, skin, name, sh, a, top, sc, dy, pc, ...rest);
    };
    try {
      return prev(c, ox, oy);
    } finally {
      blockySleeve = oS;
      c.hand = hand;
      c.equipped = eq;
    }
  })(drawCharacter);
// a soft warm glow at each burning flame (over everything, like the Flashlight's beam)
drawSmoke = ((prev) =>
  function (ox, oy) {
    const r = prev(ox, oy);
    if (!TH_FLAMES.size) return r;
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (const [who, f] of TH_FLAMES) {
      if (f.t !== now) {
        TH_FLAMES.delete(who);
        continue;
      }
      const X = ox + f.x * Z,
        Y = oy + f.y * Z,
        R = (14 + Math.sin(now / 90) * 1.2) * Z,
        gr = g.createRadialGradient(X, Y, 0, X, Y, R);
      gr.addColorStop(0, `rgba(${TH.col},0.38)`);
      gr.addColorStop(1, `rgba(${TH.col},0)`);
      g.fillStyle = gr;
      g.fillRect(X - R, Y - R, R * 2, R * 2);
    }
    g.restore();
    return r;
  })(drawSmoke);
