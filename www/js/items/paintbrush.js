// The Paint Brush (owner, Dec 13 2026, brush.aseprite: "add mo nga na tools brush, kapag equip may option din sa info,
// may colors dun na ganto, draggable yung circle para nag-iiba kulay nung paint, tapos kapag click sa tile nagiging
// ganun yung kulay niya, tapos may animation yan kapag naglalakad"). Name, price by Claude (Rare, Shop 15,000).
// - Held up behind the head like the Shadow Longsword (pxswords.js PXS.paint_brush: 3 frames played while walking,
//   its paint drawn in your colour: brsPaintPic / brsColorOf).
// - (owner, Dec 13 2026 later: "gawa ka na lang ng paint container na may color, yun na lang gawin paint pang brush,
//   parang yung sa rod ... mamimili ng bait, pero sa brush pipili ng paint") the free colour picker is gone: PAINT
//   CANS (BRS_PAINTS, 10 colours, Shop packs of 10) are the colours. Tap the brush in the bag (or the worn hand cell)
//   -> PAINT BRUSH pop-up: pick a paint like a bait (with how many you have), or "Remove paint" (free: takes paint
//   off). Each tile painted uses ONE can of it. The pick is kept in the player save (brsPaint).
// - Holding it, a click on a block you may build on (in reach) paints it: the block keeps its look but takes the
//   colour (its shading in grey times the colour: white parts become exactly your colour, shade lines darker shades). Painting does not
//   break anything; doors, locks and blocks that can't be broken can't be painted.
// - Paint belongs to the world: `tilePaint` (tile -> [block number, 0xRRGGBB]), saved with it (`pt`), sent live to the
//   players there (Net 'paint' on the build channel), and it goes when the block on that tile is gone or changed.
// Loaded after pxswords.js / actions.js and before main.js.
// ===== paintbrush =====
const BRS_ID = 'paint_brush',
  BRS_DEFAULT = 0x474747;
const brsHex = (c) => '#' + (c >>> 0).toString(16).padStart(6, '0').slice(-6);
// [id, name, colour]
const BRS_PAINTS = [
  ['red_paint', 'Red Paint', 0xe8303e],
  ['orange_paint', 'Orange Paint', 0xf08a24],
  ['yellow_paint', 'Yellow Paint', 0xf6d23a],
  ['green_paint', 'Green Paint', 0x4cc04a],
  ['blue_paint', 'Blue Paint', 0x2f6ae0],
  ['purple_paint', 'Purple Paint', 0x8a4ad0],
  ['pink_paint', 'Pink Paint', 0xf07ab8],
  ['white_paint', 'White Paint', 0xf4f4f4],
  ['black_paint', 'Black Paint', 0x2a2a30],
  ['brown_paint', 'Brown Paint', 0x8a5a32],
  // (owner, Dec 13 2026: "dagdag ka pa ng ibang kulay ng paint") 10 more
  ['aqua_paint', 'Aqua Paint', 0x2ad0d0],
  ['sky_blue_paint', 'Sky Blue Paint', 0x7ac8f6],
  ['lime_paint', 'Lime Paint', 0xa8e63a],
  ['dark_green_paint', 'Dark Green Paint', 0x1f6a32],
  ['maroon_paint', 'Maroon Paint', 0x7a1a2a],
  ['navy_paint', 'Navy Paint', 0x1c2a6a],
  ['gray_paint', 'Gray Paint', 0x8a8e98],
  ['gold_paint', 'Gold Paint', 0xe8b830],
  ['beige_paint', 'Beige Paint', 0xe8d4aa],
  ['magenta_paint', 'Magenta Paint', 0xd82ab0],
];
const BRS_PAINT = Object.fromEntries(BRS_PAINTS.map(([id, name, c]) => [id, { name, c }])),
  BRS_PACK = 10,
  BRS_PACK_GOLD = 300,
  BRS_BARE = 0x474747; // no paint picked: his grey
let brsPaint = null, // the paint can picked (an id of BRS_PAINTS) or null
  brsErase = false;
// the colour the brush has now (its picked paint's, or grey)
const brsCur = () => (brsPaint && BRS_PAINT[brsPaint] ? BRS_PAINT[brsPaint].c : BRS_BARE);
// the paint cans: items (kind 'paint'), sold in the Shop (TOOLS) in packs, a can picture in their colour
function brsCanPic(c) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 32;
  const x = cv.getContext('2d'),
    R = (a, b, w, h, col) => ((x.fillStyle = col), x.fillRect(a, b, w, h)),
    hx = brsHex(c),
    dk = brsHex(((((c >> 16) & 255) * 0.7) << 16) | ((((c >> 8) & 255) * 0.7) << 8) | ((c & 255) * 0.7));
  R(7, 9, 18, 19, '#2a2a34'); // outline
  R(8, 10, 16, 17, '#c8ccd6'); // tin
  R(8, 10, 3, 17, '#e8ecf2');
  R(21, 10, 3, 17, '#9aa0ae');
  R(8, 14, 16, 9, hx); // the label in its colour
  R(8, 21, 16, 2, dk);
  R(12, 16, 8, 3, '#ffffff'); // a white stripe on the label
  R(6, 7, 20, 4, '#2a2a34'); // the lid's rim
  R(7, 8, 18, 2, '#dfe3ea');
  R(9, 6, 14, 2, hx); // paint on the lid
  R(19, 10, 3, 5, hx); // a drip
  R(20, 15, 2, 1, hx);
  R(10, 3, 12, 1, '#2a2a34'); // the handle
  R(9, 4, 1, 3, '#2a2a34');
  R(22, 4, 1, 3, '#2a2a34');
  return cv;
}
for (const [id, name, c] of BRS_PAINTS) {
  ITEMS[id] = { name, kind: 'paint', desc: 'A can of ' + name.toLowerCase() + ' for the Paint Brush: pick it in the brush (tap the brush in your bag), then click blocks. One can paints one block.', rarity: 'Common' };
  const pic = brsCanPic(c);
  SHOP_ICON[id] = () => pic;
  if (!SHOP.some((s) => s.id === id)) SHOP.push({ id, qty: BRS_PACK, gold: BRS_PACK_GOLD, cat: 'tools' });
}
const tilePaint = new Map(); // tile index -> [block number when painted, 0xRRGGBB]
const BRS_REMOTE = new Map(); // another player's id -> the colour they last painted with (their brush shows it)
const brsOk = (c) => Number.isInteger(c) && c >= 0 && c <= 0xffffff;
const brsHeld = () => hand === BRS_ID;

// ---------- the brush picture's paint, in a colour ----------
const BRS_PAINT_IMG = new Image();
BRS_PAINT_IMG.src = 'assets/items/held_paint_brush_paint.png';
const BRS_PAINT_PICS = new Map();
function brsPaintPic(col) {
  if (!BRS_PAINT_IMG.complete || !BRS_PAINT_IMG.naturalWidth) return null;
  let c = BRS_PAINT_PICS.get(col);
  if (c) return c;
  const w = BRS_PAINT_IMG.naturalWidth,
    h = BRS_PAINT_IMG.naturalHeight;
  c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d');
  x.drawImage(BRS_PAINT_IMG, 0, 0);
  // his paint is one flat grey: the colour, a little darker on its bottom row of each lump for some shape
  const im = x.getImageData(0, 0, w, h),
    d = im.data,
    r = (col >> 16) & 255,
    gg = (col >> 8) & 255,
    b = col & 255;
  for (let y = 0; y < h; y++)
    for (let i = 0; i < w; i++) {
      const k = (y * w + i) * 4;
      if (!d[k + 3]) continue;
      const below = y + 1 < h ? d[k + w * 4 + 3] : 0,
        above = y > 0 ? d[k - w * 4 + 3] : 0,
        f = !below ? 0.78 : !above ? 1.12 : 1;
      d[k] = Math.min(255, r * f);
      d[k + 1] = Math.min(255, gg * f);
      d[k + 2] = Math.min(255, b * f);
    }
  x.putImageData(im, 0, 0);
  if (BRS_PAINT_PICS.size > 40) BRS_PAINT_PICS.clear();
  BRS_PAINT_PICS.set(col, c);
  return c;
}
// whose colour a drawn brush shows: yours, or the colour that player last painted with
function brsColorOf(c) {
  if (!c || (typeof pxIsMe === 'function' && pxIsMe(c))) return brsCur();
  return (c.id && BRS_REMOTE.get(c.id)) || BRS_DEFAULT;
}
// bag / hotbar / Shop icon: the brush with its paint in your colour, laid diagonally
if (typeof HDT_ART !== 'undefined')
  HDT_ART[BRS_ID] = () => {
    const c = document.createElement('canvas');
    c.width = c.height = 32;
    const im = PXS_IMG[BRS_ID];
    if (!im || !im.complete || !im.naturalWidth) return c;
    const x = c.getContext('2d'),
      w = im.naturalWidth / 3,
      h = im.naturalHeight,
      s = Math.min(1, 42 / w),
      pp = brsPaintPic(brsCur());
    x.imageSmoothingEnabled = false;
    x.translate(16, 16);
    x.rotate(-Math.PI / 4);
    x.drawImage(im, 0, 0, w, h, (-w * s) / 2, (-h * s) / 2, w * s, h * s);
    if (pp) x.drawImage(pp, 0, 0, w, h, (-w * s) / 2, (-h * s) / 2, w * s, h * s);
    return c;
  };
BRS_PAINT_IMG.onload = () => brsIconRefresh();
function brsIconRefresh() {
  if (typeof ARTS !== 'undefined') delete ARTS['hdtool:' + BRS_ID];
  if (typeof ICON !== 'undefined') delete ICON[BRS_ID];
  if (typeof renderBars === 'function' && typeof inWorld !== 'undefined' && inWorld) renderBars();
}

// ---------- painted tiles: drawn on the block layer in their colour ----------
const BRS_TMP = [document.createElement('canvas'), document.createElement('canvas')];
const brsPaintAt = (i) => {
  const p = tilePaint.get(i);
  return p && p[0] === fg[i] ? p[1] : null;
};
drawTileBlock = ((prev) =>
  function (b, t, i, x, y, ox, oy, T) {
    const r = prev(b, t, i, x, y, ox, oy, T);
    if (!tilePaint.size || typeof BLOCK_LAYERS === 'undefined' || g !== BLOCK_LAYERS.g) return r;
    const col = brsPaintAt(i);
    if (col === null) return r;
    // the tile's pixels -> A; A in the colour -> B, cut to A's shape; B back
    const px = Math.floor(ox + x * T),
      py = Math.floor(oy + y * T),
      n = Math.ceil(T) + 1,
      [A, B] = BRS_TMP;
    for (const c of BRS_TMP) if (c.width !== n) c.width = c.height = n;
    const a = A.getContext('2d'),
      bb = B.getContext('2d');
    a.clearRect(0, 0, n, n);
    a.drawImage(g.canvas, px, py, n, n, 0, 0, n, n);
    bb.globalCompositeOperation = 'source-over';
    bb.clearRect(0, 0, n, n);
    bb.drawImage(A, 0, 0);
    // its shading in grey ('saturation' with a grey), times the colour ('multiply'): white parts become exactly the
    // colour, the shade lines / darker parts darker shades of it
    bb.globalCompositeOperation = 'saturation';
    bb.fillStyle = '#808080';
    bb.fillRect(0, 0, n, n);
    bb.globalCompositeOperation = 'multiply';
    bb.fillStyle = brsHex(col);
    bb.fillRect(0, 0, n, n);
    bb.globalCompositeOperation = 'destination-in';
    bb.drawImage(A, 0, 0);
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(px, py, n, n);
    g.drawImage(B, px, py);
    g.restore();
    return r;
  })(drawTileBlock);

// ---------- saved with the world ----------
worldData = ((prev) =>
  function () {
    const w = prev();
    const pt = [];
    for (const [i, [t, c]] of tilePaint) if (fg[i] === t) pt.push([i, t, c]);
    if (pt.length) w.pt = pt;
    return w;
  })(worldData);
applyWorld = ((prev) =>
  function (w, ...a) {
    tilePaint.clear();
    const r = prev(w, ...a);
    if (w && Array.isArray(w.pt))
      for (const e of w.pt) if (Array.isArray(e) && Number.isInteger(e[0]) && e[0] >= 0 && e[0] < fg.length && Number.isInteger(e[1]) && brsOk(e[2])) tilePaint.set(e[0], [e[1], e[2]]);
    return r;
  })(applyWorld);
genWorld = ((prev) =>
  function (...a) {
    tilePaint.clear();
    return prev(...a);
  })(genWorld);

// ---------- the player's colour (player save) ----------
playerData = ((prev) =>
  function () {
    const p = prev();
    p.brsPaint = brsPaint;
    return p;
  })(playerData);
applyPlayer = ((prev) =>
  function (p) {
    const r = prev(p);
    brsPaint = p && BRS_PAINT[p.brsPaint] ? p.brsPaint : null;
    brsErase = false;
    return r;
  })(applyPlayer);

// ---------- painting: a click on a block while holding the brush ----------
const brsCanPaint = (i) => {
  const t = fg[i],
    b = t && BLOCK[t];
  if (!b || b.hits === Infinity || b.lock || b.alock || isLockT(t) || (typeof isALockT === 'function' && isALockT(t)) || isDoorT(t)) return false;
  return true;
};
function brsApply(i, col) {
  if (col === null) tilePaint.delete(i);
  else tilePaint.set(i, [fg[i], col]);
}
act = ((prev) =>
  function () {
    if (!brsHeld() || P.dead || doorTrip) return prev();
    const { x, y } = tileUnder();
    if (!inW(x, y) || !inReach(x, y)) return;
    const i = at(x, y);
    if (!fg[i]) return; // (nothing to paint: a click on air does nothing)
    if (!brsCanPaint(i)) return toast("That can't be painted");
    if (!canEdit(true, i)) return toast("You can't paint here");
    if (!brsErase && !brsPaint) return toast('Pick a paint: tap the brush in your bag');
    if (!brsErase && !countItem(brsPaint)) return toast('Out of ' + BRS_PAINT[brsPaint].name + ': get more in the Shop');
    const col = brsErase ? null : BRS_PAINT[brsPaint].c,
      had = brsPaintAt(i);
    // (owner: "nawawala kapag nag-spam ako, dapat kapag click-click continues lang, titigil kapag hindi na nag-click")
    // every click keeps the wipe going, even on a tile that already has this colour (then nothing is used / sent)
    brsWipeAt = { x: x * TS + 16, y: y * TS + 16, t0: now };
    if (had === col) {
      const cx = P.x + P.w / 2;
      if (Math.abs(x * TS + 16 - cx) > 2) P.face = x * TS + 16 > cx ? 1 : -1;
      return;
    }
    if (!brsErase) {
      takeItem(brsPaint); // one can per block
      renderBars();
    }
    brsApply(i, col);
    startPlace(x * TS + 16, y * TS + 16);
    brsSwish();
    breakPuffs(x, y); // (owner: "lagyan mo ng smoke na effect din") the break smoke on the painted tile
    if (typeof Net !== 'undefined' && Net.sendPaint) Net.sendPaint(i, fg[i], col);
    brsSaveSoon();
  })(act);
// (owner, Dec 13 2026: "ibahin mo yung sfx, dapat pang brush") a soft bristle swish made on the spot (no sound file):
// a short burst of noise through a band-pass filter that sweeps down, quick in and out, a little different each time
let brsNoise = null;
function brsSwish() {
  if (typeof settings !== 'undefined' && settings.sound === false) return;
  const ac = typeof Sfx !== 'undefined' && Sfx.ctx && Sfx.ctx();
  if (!ac || ac.state !== 'running') return;
  if (!brsNoise || brsNoise.sampleRate !== ac.sampleRate) {
    const n = Math.floor(ac.sampleRate * 0.4);
    brsNoise = ac.createBuffer(1, n, ac.sampleRate);
    const d = brsNoise.getChannelData(0);
    let last = 0;
    for (let k = 0; k < n; k++) d[k] = last = last * 0.55 + (Math.random() * 2 - 1) * 0.45; // softened noise
  }
  const t = ac.currentTime,
    len = 0.16 + Math.random() * 0.06,
    src = ac.createBufferSource(),
    bp = ac.createBiquadFilter(),
    gn = ac.createGain();
  src.buffer = brsNoise;
  bp.type = 'bandpass';
  bp.Q.value = 1.4;
  const f0 = 2600 + Math.random() * 900;
  bp.frequency.setValueAtTime(f0, t);
  bp.frequency.exponentialRampToValueAtTime(f0 * 0.38, t + len);
  gn.gain.setValueAtTime(0.0001, t);
  gn.gain.exponentialRampToValueAtTime(0.5, t + 0.03);
  gn.gain.exponentialRampToValueAtTime(0.0001, t + len);
  src.connect(bp).connect(gn).connect(ac.destination);
  src.start(t, Math.random() * 0.15);
  src.stop(t + len + 0.02);
}
// a little later, so a row of clicks is one save
let brsSaveT = 0;
function brsSaveSoon() {
  clearTimeout(brsSaveT);
  brsSaveT = setTimeout(() => typeof saveWorld === 'function' && saveWorld(), 1500);
}
// someone else painted (the build channel)
Net.onPaint = (p) => {
  if (!p || !Number.isInteger(p.i) || p.i < 0 || p.i >= fg.length) return;
  if (p.c === null || p.c === undefined) tilePaint.delete(p.i);
  else if (brsOk(p.c) && Number.isInteger(p.t) && fg[p.i] === p.t) tilePaint.set(p.i, [p.t, p.c]);
  if (p.id && brsOk(p.c)) BRS_REMOTE.set(p.id, p.c);
  breakPuffs(p.i % WW, Math.floor(p.i / WW)); // their smoke too
};

// ---------- the PAINT BRUSH pop-up: pick a paint (like the rod's bait) ----------
const BRS_CSS = document.createElement('style');
BRS_CSS.textContent =
  // (owner, Dec 13 2026: "naka-fit na ba sa android, liitan mo, yung list ng paint lagyan mo ng scroll, 3 column lang")
  // 3 across, about 3 rows showing, the rest scrolls; smaller on short (phone) screens
  '.brspop .paints{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin:6px 0;max-height:min(210px,38vh);overflow-y:auto;padding-right:3px}' +
  '.brspop .paint{display:flex;flex-direction:column;align-items:center;gap:1px;padding:3px 2px;border-radius:8px;border:2px solid rgba(255,255,255,.15);background:rgba(0,0,0,.25);color:inherit;font:inherit;font-size:11px;cursor:pointer}' +
  '.brspop .paint.on{border-color:#ffd23f;background:rgba(255,210,63,.18)}' +
  '.brspop .paint.none{opacity:.4}' +
  '.brspop .paint canvas{width:28px;height:28px;image-rendering:pixelated}' +
  '.brspop .paint.erase b{font-size:22px;line-height:32px}' +
  '@media (max-height:520px){.brspop .vend{display:none}.brspop .paints{max-height:min(150px,42vh);margin:2px 0}.brspop .paint{flex-direction:row;justify-content:flex-start;gap:5px;padding:3px 6px;font-size:10px}.brspop .paint canvas{width:22px;height:22px}.brspop .paint small{margin-left:auto}}';
document.head.appendChild(BRS_CSS);
function openBrushPop() {
  const body = dialog(
    'PAINT BRUSH',
    `<div class="brspop"><div class="vend"><div class="vrow"><div class="vpic"></div><div><b>${esc(ITEMS[BRS_ID].name)}</b><br>Pick a paint: one can is used for every block you paint.</div></div></div><div class="paints"></div></div>`,
    [{ label: 'Close', cls: 'ghost', run: () => {} }].concat(equipped.hand === BRS_ID ? [{ label: 'Unequip', run: () => unequip('hand') }] : hand === BRS_ID ? [{ label: 'Put away', run: () => ((hand = bareHand()), renderBars(), savePlayer()) }] : []),
  );
  body.querySelector('.vpic').appendChild(shopPic(BRS_ID));
  const row = body.querySelector('.paints');
  const draw = () => {
    row.innerHTML = '';
    for (const [id, name] of BRS_PAINTS) {
      const n = countItem(id),
        b = document.createElement('button');
      b.type = 'button';
      b.className = 'paint' + (!brsErase && brsPaint === id ? ' on' : '') + (n ? '' : ' none');
      b.appendChild(brsCanPic(BRS_PAINT[id].c));
      b.insertAdjacentHTML('beforeend', `<span>${esc(name.replace(' Paint', ''))}</span><small>x${n}</small>`);
      b.onclick = () => {
        if (!n) return toast('You have no ' + name + ': buy some in the Shop (TOOLS)');
        brsPaint = id;
        brsErase = false;
        brsIconRefresh();
        savePlayer();
        draw();
      };
      row.appendChild(b);
    }
    const e = document.createElement('button');
    e.type = 'button';
    e.className = 'paint erase' + (brsErase ? ' on' : '');
    e.innerHTML = '<b>&#10006;</b><span>Remove</span><small>free</small>';
    e.onclick = () => {
      brsErase = !brsErase;
      draw();
    };
    row.appendChild(e);
  };
  draw();
}
askUnequip = ((prev) =>
  function (sl) {
    if (sl === 'hand' && equipped.hand === BRS_ID) return openBrushPop();
    return prev(sl);
  })(askUnequip);
askPutAway = ((prev) =>
  function (id) {
    if (id === BRS_ID) return openBrushPop();
    return prev(id);
  })(askPutAway);
// (owner, Dec 13 2026: "kapag pindot sa tile, dapat yung brush pinapahid niya sa tile na napindot") painting: the arm
// holding the brush turns so the bristles point at the clicked tile and WIPES on it (a quick back-and-forth) while
// the place pose lasts; the other arm hangs. The bristles point at (back arm angle + BRS_K) on the screen (facing
// right, y down; measured from screenshots), so the arm is turned to (direction to the tile - BRS_K).
// (owner: "may times ang bilis mawala yung pag-brush sa tile") your own wipe runs on its own timer (brsWipeAt,
// BRS_WIPE_MS), not the place pose's (that one stops as soon as you move a little); other players: their place pose
let brsWipeAt = null;
const BRS_WIPE_MS = 520,
  BRS_K = 0.15,
  BRS_WIPE = 0.22, // rad each way
  BRS_WIPE_HZ = 9;
blockyTarget = ((prev) =>
  function (c, s, top, sc, dy) {
    const t = prev(c, s, top, sc, dy);
    if (!s || s.tool !== BRS_ID || !c || c._swim || c._dance || typeof pxsUp !== 'function' || !pxsUp(c, BRS_ID)) return t;
    const mine = typeof pxIsMe === 'function' && pxIsMe(c),
      w = mine && brsWipeAt && now - brsWipeAt.t0 < BRS_WIPE_MS ? brsWipeAt : null;
    if (!w && (mine || !c.place)) return t;
    const pu = w ? { x: w.x, y: w.y, t: (now - w.t0) / 1000 } : c.place,
      k = sc * Z,
      shX = s.cx + c.face * (BLOCKY.back[0] - FR.w / 2) * k,
      shY = top + (BLOCKY.back[1] + dy) * k,
      dx = (s.ox + pu.x * Z - shX) * c.face,
      dyy = s.oy + pu.y * Z - shY,
      aim = Math.atan2(dyy, dx),
      wipe = BRS_WIPE * Math.sin((pu.t || 0) * BRS_WIPE_HZ * Math.PI * 2);
    return { back: aim - BRS_K + wipe, front: 0, direct: true };
  })(blockyTarget);
// (owner, Dec 13 2026: "yung muka niya dapat nagiging yung pag nag jump siya, ganun itsura dapat kapag nag brush")
// while the brush wipes, the jump face (blockyAirFace, going up) instead of the normal one
const brsWiping = (c) => {
  if (!c || c.hand !== BRS_ID) return false;
  if (typeof pxIsMe === 'function' && pxIsMe(c)) return !!(brsWipeAt && now - brsWipeAt.t0 < BRS_WIPE_MS);
  return !!c.place;
};
drawTalk = ((prev) =>
  function (c, top, sc, hdy, ...a) {
    if (brsWiping(c) && typeof blockyAirFace === 'function') {
      const f = blockyAirFace(c.skin, 'up');
      if (f) return void g.drawImage(f, (-FR.w * sc * Z) / 2, top + hdy * sc * Z, FR.w * sc * Z, FR.h * sc * Z);
    }
    return prev(c, top, sc, hdy, ...a);
  })(drawTalk);
