// The "to the middle" arrow (owner, Dec 15 2026: "lagay ka nga isang button sa baba ng mic na may lilitaw na arrow sa
// screen papuntang bottom center ng map, naka-direct dun sa tile na yon").
// - (Dec 18 2026) the chat command /center or /arrow (the button under the mic is gone); off by itself on the tile.
// - While on: an arrow by your character points at the BOTTOM-CENTRE tile of the world (x = WW / 2, the row just above
//   the bedrock floor: FLOOR_ROW - 1), with how many tiles away it is; when that tile is on screen, a bouncing arrow over
//   it points right at it and the tile gets a yellow frame. Next to it (2 tiles or less) only the frame and the
//   bouncing arrow show.
// - Drawn on the main canvas after everything (wraps render), in screen pixels.
// Loaded after voice.js (the mic button), before main.js.
// ===== centerarrow =====
const CA_RING = 58, // screen px from your character's middle to the arrow
  CA_NEAR = 2; // tiles: closer than this, no arrow by you
// (owner, Dec 18 2026: "yung arrow sa gilid alisin mo na, gawin mo na lang siyang command, tapos kapag na punta na siya
// mismo sa tile na yun mawawala na") no button any more: the chat command /center (also /arrow) turns the arrow on
// (again = off); it goes away by itself once your character is ON that tile (or you leave the world)
let caOn = false,
  caWorld = '';
const caTarget = () => ({ x: WW >> 1, y: FLOOR_ROW - 1 });
function caCommand() {
  if (typeof inWorld === 'undefined' || !inWorld) return toast('Go into a world first'), false;
  caOn = !caOn;
  caWorld = worldName;
  toast(caOn ? 'Follow the arrow to the bottom middle of the world' : 'Arrow off');
  return true;
}
// is your character at the target tile: its feet in it, or standing right on top of it (a solid block there)?
function caReached(t) {
  const fx = Math.floor((P.x + P.w / 2) / TS),
    fy = Math.floor((P.y + P.h - 1) / TS);
  return fx === t.x && (fy === t.y || fy === t.y - 1);
}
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
    if (!caOn) return r;
    if (typeof inWorld === 'undefined' || !inWorld || worldName !== caWorld) return (caOn = false), r; // left the world
    if (document.body.classList.contains('landing') || typeof cam === 'undefined') return r;
    const t = caTarget();
    if (caReached(t)) {
      caOn = false;
      toast('You are there!');
      return r;
    }
    const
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
