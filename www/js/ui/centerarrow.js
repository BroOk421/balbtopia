// The "to the middle" arrow (owner, Dec 15 2026: "lagay ka nga isang button sa baba ng mic na may lilitaw na arrow sa
// screen papuntang bottom center ng map, naka-direct dun sa tile na yon").
// - A button under the Voice chat mic (#caBtn, the same look as #emoBtn / #vcBtn). Tap = on / off (kept in
//   localStorage 'caOn'; hidden on the landing page).
// - While on: an arrow by your character points at the BOTTOM-CENTRE tile of the world (x = WW / 2, the row just above
//   the bedrock floor: FLOOR_ROW - 1), with how many tiles away it is; when that tile is on screen, a bouncing arrow over
//   it points right at it and the tile gets a yellow frame. Next to it (2 tiles or less) only the frame and the
//   bouncing arrow show.
// - Drawn on the main canvas after everything (wraps render), in screen pixels.
// Loaded after voice.js (the mic button), before main.js.
// ===== centerarrow =====
const CA_RING = 58, // screen px from your character's middle to the arrow
  CA_NEAR = 2; // tiles: closer than this, no arrow by you
let caOn = false;
try {
  caOn = localStorage.getItem('caOn') === '1';
} catch (e) {}
const caTarget = () => ({ x: WW >> 1, y: FLOOR_ROW - 1 });
// the button's picture: a yellow arrow pointing down onto a little tile (13 x 13, 2 px)
const CA_PIC_ROWS = [
  '....kkkkk....',
  '....kyyyk....',
  '....kyyyk....',
  '....kyyyk....',
  '.kkkkyyykkkk.',
  '.kyyyyyyyyyk.',
  '..kyyyyyyyk..',
  '...kyyyyyk...',
  '....kyyyk....',
  '.....kyk.....',
  '..kkkkkkkkk..',
  '..kwwwwwwwk..',
  '..kkkkkkkkk..',
];
function caPic(on) {
  const s = 2,
    c = document.createElement('canvas');
  c.width = c.height = 13 * s;
  const x = c.getContext('2d');
  CA_PIC_ROWS.forEach((row, j) =>
    [...row].forEach((ch, i) => {
      if (ch === '.') return;
      x.fillStyle = ch === 'k' ? (on ? '#3a2a00' : '#0a1530') : ch === 'y' ? (on ? '#ffffff' : '#ffd23f') : on ? '#ffd23f' : '#9fc4ff';
      x.fillRect(i * s, j * s, s, s);
    }),
  );
  return c;
}
{
  const st = document.createElement('style');
  st.textContent =
    // under the mic (#vcBtn at 54 px): 54 + 38 + 8; the emote panel moves under this one
    '#caBtn{position:absolute;top:100%;right:0;margin-top:100px;width:38px;height:38px;padding:0;display:grid;place-content:center;cursor:pointer;' +
    'background:linear-gradient(var(--b-dim-top,#1d3a78),var(--b-dim-bot,#132a5a));border:2px solid var(--b-edge,#0a1530);border-radius:var(--hbRad,6px);' +
    'box-shadow:inset 0 -2px 0 rgba(0,0,0,.26);opacity:var(--hbOp,1);touch-action:manipulation}' +
    'body.hbcol #caBtn{background:var(--hbCol) !important}' +
    '#caBtn canvas{width:26px;height:26px;image-rendering:pixelated;display:block}' +
    '#caBtn.on{background:linear-gradient(#ffd23f,#d89a0a) !important;border-color:#fff3c0;opacity:1}' +
    '#emoPanel{margin-top:146px !important}' +
    'body.landing #caBtn{display:none !important}';
  document.head.appendChild(st);
}
const CA_BTN = document.createElement('button');
CA_BTN.id = 'caBtn';
CA_BTN.type = 'button';
CA_BTN.setAttribute('aria-label', 'Arrow to the bottom middle of the world');
function caMark() {
  CA_BTN.classList.toggle('on', caOn);
  CA_BTN.setAttribute('aria-pressed', String(caOn));
  CA_BTN.title = caOn ? 'Arrow to the bottom middle: ON (tap to hide)' : 'Show an arrow to the bottom middle of the world';
  CA_BTN.replaceChildren(caPic(caOn));
}
caMark();
(typeof VC_BTN !== 'undefined' ? VC_BTN : EMO_BTN).after(CA_BTN);
CA_BTN.onclick = (e) => {
  e.stopPropagation();
  CA_BTN.blur();
  caOn = !caOn;
  try {
    localStorage.setItem('caOn', caOn ? '1' : '0');
  } catch (e2) {}
  caMark();
};
// an arrow (pointing along +x before rotating) at screen point (x, y), angle a, size s
function caArrow(x, y, a, s, alpha) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.globalAlpha = alpha;
  g.beginPath();
  g.moveTo(s, 0);
  g.lineTo(-s * 0.2, -s * 0.75);
  g.lineTo(-s * 0.2, -s * 0.3);
  g.lineTo(-s, -s * 0.3);
  g.lineTo(-s, s * 0.3);
  g.lineTo(-s * 0.2, s * 0.3);
  g.lineTo(-s * 0.2, s * 0.75);
  g.closePath();
  g.lineJoin = 'round';
  g.lineWidth = Math.max(3, s * 0.28);
  g.strokeStyle = '#3a2a00';
  g.stroke();
  g.fillStyle = '#ffd23f';
  g.fill();
  g.restore();
}
render = ((prev) =>
  function (...a) {
    const r = prev(...a);
    if (!caOn || typeof inWorld === 'undefined' || !inWorld || document.body.classList.contains('landing') || typeof cam === 'undefined') return r;
    const t = caTarget(),
      wx = t.x * TS + TS / 2,
      wy = t.y * TS + TS / 2,
      sx = (wx - cam.x) * Z,
      sy = (wy - cam.y) * Z,
      px = (P.x + P.w / 2 - cam.x) * Z,
      py = (P.y + P.h / 2 - cam.y) * Z,
      T = TS * Z,
      far = Math.hypot(wx - (P.x + P.w / 2), wy - (P.y + P.h / 2)) / TS;
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    // the tile on screen: a yellow frame and a bouncing arrow pointing down at it
    if (sx > -T && sx < cv.width + T && sy > -T && sy < cv.height + T) {
      const pulse = 0.55 + 0.45 * Math.sin(now / 180);
      g.lineWidth = Math.max(2, T / 10);
      g.strokeStyle = 'rgba(255,210,63,' + pulse.toFixed(3) + ')';
      g.strokeRect(sx - T / 2 + 1, sy - T / 2 + 1, T - 2, T - 2);
      caArrow(sx, sy - T * 1.05 - Math.abs(Math.sin(now / 220)) * T * 0.35, Math.PI / 2, T * 0.38, 1);
    }
    // the arrow by you, pointing at it, with how far
    if (far > CA_NEAR) {
      const ang = Math.atan2(sy - py, sx - px),
        R = CA_RING * Math.max(0.8, Math.min(1.4, Z / 2)),
        ax = px + Math.cos(ang) * R,
        ay = py + Math.sin(ang) * R;
      caArrow(ax, ay, ang, 13 * Math.max(0.8, Math.min(1.4, Z / 2)), 0.95);
      const txt = Math.round(far) + (Math.round(far) === 1 ? ' tile' : ' tiles'),
        lx = px + Math.cos(ang) * (R + 26),
        ly = py + Math.sin(ang) * (R + 26);
      g.font = 'bold 12px system-ui, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.lineWidth = 3;
      g.strokeStyle = 'rgba(0,0,0,0.75)';
      g.strokeText(txt, lx, ly);
      g.fillStyle = '#ffe680';
      g.fillText(txt, lx, ly);
    }
    g.restore();
    return r;
  })(render);
