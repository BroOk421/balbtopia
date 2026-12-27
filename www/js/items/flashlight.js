// FLASHLIGHT (owner, Dec 1 2026: flashlight.aseprite; "yung first frame idle lang na di pa pinafunction kapag click ng
// madiin tyaka mag iilaw pero gawa ka using code ng ilaw niya ... parang spotlight ganon pero may limit 5 tiles lang
// tapos sumusunod yung ilaw sa mouse kapag nakadiin kapag binitiwan yung diin babalik sa idle").
// A hand tool (Shop, TOOLS). Held: his frame 0 (the flashlight at the hip, lens forward) over the front hand, swinging
// with the arm. Press and HOLD on the world: his frame 1 (lit lens + glow), the player turns to the pointer and the arm
// with the flashlight turns round the shoulder so it points at it (like aiming the bow-style guns), and a spotlight
// made in code shines from the lens to the pointer: a soft cone and a spot, at most FL.reach tiles, stopping at the
// first solid block. Let go: back to idle. It never breaks or places anything (act does nothing with it).
// Others see it: net.js sends `lt` = where it points (world px from the player's middle).
// Picture: art-source/items/flashlight_cut.py -> assets/items/flashlight_hold.png (2 frames of his 32 x 35 file).
// Loaded after skaterides.js (skatePic) and swordpose.js.
// ===== flashlight =====
const FL_ID = 'hand_flashlight'; // (the old grown 'flashlight' was taken out of the game: gone.js / schema.sql)
const FL = {
  reach: 5, // tiles the light goes
  spread: 0.26, // half the cone's angle (rad)
  lens: [18, 175], // the lens in frame px: forward of the body's middle, down from the frame's top (his col 13, row 28.5)
  col: '255,238,170', // the light's colour
  gold: 3000,
};
A.flashlight_hold = 'assets/items/flashlight_hold.png';
{
  const desc = 'A flashlight. Press and hold to switch it on: it lights the way up to 5 blocks, following where you point.';
  TOOLS[FL_ID] = { name: 'Flashlight', bonus: 0, rarity: 'Common', head: ['#2a2830', '#ffe9a0', '#121116'], desc };
  ITEMS[FL_ID] = { name: 'Flashlight', kind: 'tool', tool: TOOLS[FL_ID], desc: desc + ' Hold it in your hand.', rarity: 'Common' };
  SHOP_ICON[FL_ID] = () => flIcon();
  SHOP.push({ id: FL_ID, gold: FL.gold, cat: 'tools' });
}
// the flashlight alone (frame 0, cropped), for the bag / Shop icon and any held-tool picture
let FL_PIC = null;
function flPic() {
  if (FL_PIC) return FL_PIC;
  const im = IMG.flashlight_hold;
  if (!im || !im.width) return null;
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 35;
  const x = c.getContext('2d');
  x.drawImage(im, 0, 0, 32, 35, 0, 0, 32, 35);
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
  return (FL_PIC = o);
}
let FL_ICON = null;
function flIcon() {
  if (FL_ICON) return FL_ICON;
  FL_ICON = document.createElement('canvas');
  FL_ICON.width = FL_ICON.height = 64;
  (function paint() {
    const im = flPic();
    if (!im) return setTimeout(paint, 300);
    const x = FL_ICON.getContext('2d'),
      s = Math.max(1, Math.floor(56 / Math.max(im.width, im.height)));
    x.imageSmoothingEnabled = false;
    x.translate(32, 32);
    x.rotate(-Math.PI / 4); // (lens up-right, like the other tools' icons)
    x.scale(-1, 1);
    x.drawImage(im, (-im.width * s) / 2, (-im.height * s) / 2, im.width * s, im.height * s);
    if (typeof ICON !== 'undefined') delete ICON[FL_ID];
  })();
  return FL_ICON;
}
// wherever the game still draws it as a held tool picture (a Mannequin's hand): the icon
const FL_TOOL_PIC = document.createElement('canvas');
FL_TOOL_PIC.width = FL_TOOL_PIC.height = 32;
let flToolDone = false;
toolSprite = ((prev) =>
  function (id, ...a) {
    if (id !== FL_ID) return prev(id, ...a);
    if (!flToolDone && flPic()) {
      const x = FL_TOOL_PIC.getContext('2d');
      x.imageSmoothingEnabled = false;
      x.drawImage(flIcon(), 0, 0, 32, 32);
      flToolDone = true;
    }
    return FL_TOOL_PIC;
  })(toolSprite);

// ---------- holding it, switching it on ----------
const flHeld = (c) => !!c && !c.dead && (c.hand === FL_ID || ((!c.hand || c.hand === 'fist') && !!c.equipped && c.equipped.hand === FL_ID));
const flIsMe = (c) => c === P || (!!c.name && c.name === playerName && !(c.id && Net.remotes && Net.remotes.has(c.id)) && !c.mann);
// your own: on while the pointer is held down on the world with it in your hand
function flMineOn() {
  return (
    typeof shownHand === 'function' && shownHand() === FL_ID && !!ptr.down && !P.dead && !P.rest &&
    $('inv').hidden && $('start').hidden && (typeof $('dlg') === 'undefined' || !$('dlg') || $('dlg').hidden)
  );
}
// where c points it (world px), or null when it is off
function flTarget(c) {
  if (flIsMe(c)) return flMineOn() ? { x: ptr.x, y: ptr.y } : null;
  return Array.isArray(c.lt) ? { x: c.x + c.w / 2 + c.lt[0], y: c.y + c.h / 2 + c.lt[1] } : null;
}
// it never breaks or places: a press only switches it on
// (owner, Dec 18 2026: "kapag gamit yung flashlight hindi ma click yung main door kapag nandun yung character") doors
// still work with it in your hand: the main door you stand in (out to the lobby / the world list), a door with a
// destination, a Question Door's list
act = ((prev) =>
  function () {
    if (hand !== FL_ID) return prev();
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
// on: turn to face where it points
step = ((prev) =>
  function (dt) {
    const out = prev(dt);
    if (flMineOn()) P.face = ptr.x < P.x + P.w / 2 ? -1 : 1;
    return out;
  })(step);

// ---------- drawing it in the hand ----------
const FL_LENS = new Map(); // who -> { x, y (canvas px of the lens), tx, ty (target world px), t (now) }
const flWho = (c) => (flIsMe(c) ? 'me' : c.id || c.name);
drawCharacter = ((prev) =>
  function (c, ox, oy) {
    if (!flHeld(c)) return prev(c, ox, oy);
    const hand = c.hand,
      eq = c.equipped,
      // (only in the world: the top-left portrait draws you too, on its own little canvas)
      onWorld = g.canvas === cv || (typeof FADE_LAYER !== 'undefined' && !!FADE_LAYER.cv && g.canvas === FADE_LAYER.cv),
      tgt = onWorld ? flTarget(c) : null,
      face = c.face || 1,
      oS = blockySleeve;
    c.hand = 'fist';
    if (eq && eq.hand === FL_ID) c.equipped = { ...eq, hand: null };
    blockySleeve = function (skin, name, sh, ang, top, sc, dy, pc, ...rest) {
      const same = pc === c || (!!pc && pc.id === c.id && pc.name === c.name);
      if (name !== 'sleeve_front' || !same) return oS.call(this, skin, name, sh, ang, top, sc, dy, pc, ...rest);
      const k = sc * Z,
        sx = (sh[0] - FR.w / 2) * k,
        sy = top + (sh[1] + (dy || 0)) * k;
      let a = ang;
      // (the sleeves may be drawn on a side canvas, so no getTransform here: the character's own space is the world's
      // moved to its middle `cx` and turned by its facing)
      const cx = Math.round(ox + (c.x + c.w / 2) * Z);
      if (tgt) {
        const dx = (ox + tgt.x * Z - (cx + face * sx)) * face,
          dyy = oy + tgt.y * Z - sy;
        a = Math.max(-Math.PI / 2 - 0.15, Math.min(Math.PI / 2 + 0.15, Math.atan2(dyy, Math.max(0.001, dx))));
      }
      g.save();
      g.translate(sx, sy);
      g.rotate(a);
      g.translate(-sx, -sy);
      skatePic(IMG.flashlight_hold, tgt ? 1 : 0, top, k);
      g.restore();
      if (tgt) {
        // the lens turned round the shoulder with the arm, back to world px
        const lx = FL.lens[0] * k - sx,
          ly = top + FL.lens[1] * k - sy,
          rx = sx + lx * Math.cos(a) - ly * Math.sin(a),
          ry = sy + lx * Math.sin(a) + ly * Math.cos(a);
        FL_LENS.set(flWho(c), { x: (cx + face * rx - ox) / Z, y: (ry - oy) / Z, tx: tgt.x, ty: tgt.y, t: now });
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
drawSmoke = ((prev) =>
  function (ox, oy) {
    const r = prev(ox, oy);
    flDrawLights(ox, oy);
    return r;
  })(drawSmoke);

// ---------- the light ----------
function flDrawLights(ox, oy) {
  if (!FL_LENS.size) return;
  const s = Z; // screen px per world px
  g.save();
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'lighter';
  for (const [who, l] of FL_LENS) {
    if (l.t !== now) {
      FL_LENS.delete(who);
      continue;
    }
    // the lens in world px, then along to the target: at most FL.reach tiles, stopped by the first solid block
    const lx = l.x,
      ly = l.y;
    let dx = l.tx - lx,
      dy = l.ty - ly;
    const d0 = Math.hypot(dx, dy) || 1;
    dx /= d0;
    dy /= d0;
    const max = FL.reach * TS;
    let len = 0;
    for (; len < max; len += 3) {
      const wx = lx + dx * len,
        wy = ly + dy * len;
      if (len > 6 && solidAt(Math.floor(wx / TS), Math.floor(wy / TS))) break;
    }
    len = Math.min(len, max);
    const Lx = ox + lx * Z,
      Ly = oy + ly * Z,
      Ex = Lx + dx * len * s,
      Ey = Ly + dy * len * s,
      L = len * s,
      half = Math.tan(FL.spread) * L,
      nx = -dy,
      ny = dx,
      w0 = 1.5 * s;
    // (owner, Dec 27 2026: "same mo sa flashlight ... gawin mong gaya sa circle light, pero dapat yung path") soft round
    // light along its path (daynight.js), and the same at night for the darkness; the lens still glows
    if (typeof dnBeamGlow === 'function') {
      dnBeamGlow(Lx, Ly, dx, dy, w0, half, L, FL.col, 0.24);
      dnBeamNote('fl' + who, Lx, Ly, dx, dy, w0, half, L, ox, oy);
      const lr0 = 7 * s,
        lg0 = g.createRadialGradient(Lx, Ly, 0, Lx, Ly, lr0);
      lg0.addColorStop(0, `rgba(${FL.col},0.4)`);
      lg0.addColorStop(1, `rgba(${FL.col},0)`);
      g.fillStyle = lg0;
      g.fillRect(Lx - lr0, Ly - lr0, lr0 * 2, lr0 * 2);
      continue;
    }
    // the cone: bright at the lens, fading towards the end
    const gr = g.createLinearGradient(Lx, Ly, Ex, Ey);
    gr.addColorStop(0, `rgba(${FL.col},0.32)`);
    gr.addColorStop(0.55, `rgba(${FL.col},0.15)`);
    gr.addColorStop(1, `rgba(${FL.col},0)`); // (build t, owner: "sa dulo ng ilaw ... naka fade na")
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(Lx + nx * w0, Ly + ny * w0);
    g.lineTo(Ex + nx * half, Ey + ny * half);
    g.quadraticCurveTo(Ex + dx * half * 0.5, Ey + dy * half * 0.5, Ex - nx * half, Ey - ny * half);
    g.lineTo(Lx - nx * w0, Ly - ny * w0);
    g.closePath();
    g.fill();
    // a brighter core down the middle
    const gc = g.createLinearGradient(Lx, Ly, Ex, Ey),
      hc = half * 0.45;
    gc.addColorStop(0, `rgba(${FL.col},0.22)`);
    gc.addColorStop(1, `rgba(${FL.col},0)`);
    g.fillStyle = gc;
    g.beginPath();
    g.moveTo(Lx + nx * w0 * 0.6, Ly + ny * w0 * 0.6);
    g.lineTo(Ex + nx * hc, Ey + ny * hc);
    g.lineTo(Ex - nx * hc, Ey - ny * hc);
    g.lineTo(Lx - nx * w0 * 0.6, Ly - ny * w0 * 0.6);
    g.closePath();
    g.fill();
    // (build t: no bright spot at the end any more: the light just fades out there)
    // the lens itself glows
    const lr = 7 * s,
      lg = g.createRadialGradient(Lx, Ly, 0, Lx, Ly, lr);
    lg.addColorStop(0, `rgba(${FL.col},0.4)`);
    lg.addColorStop(1, `rgba(${FL.col},0)`);
    g.fillStyle = lg;
    g.fillRect(Lx - lr, Ly - lr, lr * 2, lr * 2);
  }
  g.restore();
  if (typeof dnBeamFlush === 'function') dnBeamFlush(); // (the beams, combined: daynight.js)
}
// for net.js: where your light points (world px from your middle), or undefined when it is off
function flNet() {
  if (!flMineOn()) return undefined;
  return [Math.round(ptr.x - (P.x + P.w / 2)), Math.round(ptr.y - (P.y + P.h / 2))];
}
