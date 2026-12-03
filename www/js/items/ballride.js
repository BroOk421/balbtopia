// BEACH BALL (owner, Dec 2 2026: ball_rides.aseprite, "sa rides yan tapos umiikot yung bola kapag nag lalakad kapag la
// left pa counter clockwise yung ikot kapag sa right naman clockwise"). A ride like the skateboards (skaterides.js
// drawSkateRider: the rider standing, lifted `lift` of his rows), the board picture being his ball
// (art-source/rides/ball_cut.py: ride_beach_ball_board.png 19 x 19, lift 18). The ball turns as it rolls: its angle
// follows how far the rider has gone (x / its radius), so going right it turns clockwise, going left counter-clockwise,
// standing still it doesn't. Shop rides. Loaded after skaterides.js.
// ===== ball ride =====
const BALL_RIDE = { id: 'ride_beach_ball', name: 'Beach Ball', speed: 1.3, hover: 0, bob: 0, lift: 18, frames: 1, ms: 100, gold: 40000, cat: 'rides', rarity: 'Epic', ball: 19, desc: 'A big striped beach ball. Balance on top and roll along.' };
{
  const r = BALL_RIDE;
  Object.assign(r, { kind: 'skate', cell: 1, res: 1, seat: 0, ol: null });
  RIDES.push(r);
  RIDE_BY_ID[r.id] = r;
  ITEMS[r.id] = { name: r.name, kind: 'clothing', slot: 'ride', desc: r.desc + ' Wear it (Ride slot) to ride it.', rarity: r.rarity };
  A[r.id + '_board'] = 'assets/rides/' + r.id + '_board.png';
  A[r.id + '_icon'] = 'assets/rides/' + r.id + '_icon.png';
  SHOP_ICON[r.id] = () => aseRideIcon(r);
  SHOP.push({ id: r.id, gold: r.gold, cat: r.cat });
}
// (owner: "i perfect circle mo nga yan na pixel") the ball stays a perfect pixel circle while it turns: BALL_TURNS
// pictures made once from his ball, each pixel inside the circle taking the colour of the pixel it turned from (no
// smoothing, nothing outside the circle), and the one nearest the angle is drawn
const BALL_TURNS = 24;
let BALL_FRAMES = null;
function ballFrames() {
  if (BALL_FRAMES) return BALL_FRAMES;
  const im = IMG[BALL_RIDE.id + '_board'];
  if (!im || !im.width) return null;
  const n = im.width,
    src = document.createElement('canvas');
  src.width = src.height = n;
  const sx = src.getContext('2d');
  sx.drawImage(im, 0, 0);
  const sd = sx.getImageData(0, 0, n, n).data,
    c = (n - 1) / 2,
    out = [];
  for (let f = 0; f < BALL_TURNS; f++) {
    const a = (f / BALL_TURNS) * Math.PI * 2,
      co = Math.cos(a),
      si = Math.sin(a),
      cv2 = document.createElement('canvas');
    cv2.width = cv2.height = n;
    const x = cv2.getContext('2d'),
      id = x.createImageData(n, n);
    for (let y = 0; y < n; y++)
      for (let xx = 0; xx < n; xx++) {
        const k = (y * n + xx) * 4;
        if (!sd[k + 3]) continue; // (outside the circle stays empty)
        // turned clockwise by a: this pixel comes from the one turned back by a
        const dx = xx - c,
          dy = y - c,
          ux = Math.round(c + dx * co + dy * si),
          uy = Math.round(c - dx * si + dy * co),
          j = ((Math.min(n - 1, Math.max(0, uy)) * n + Math.min(n - 1, Math.max(0, ux))) * 4);
        const jj = sd[j + 3] ? j : k;
        id.data[k] = sd[jj];
        id.data[k + 1] = sd[jj + 1];
        id.data[k + 2] = sd[jj + 2];
        id.data[k + 3] = 255;
      }
    x.putImageData(id, 0, 0);
    out.push(cv2);
  }
  return (BALL_FRAMES = out);
}
drawSkateRider = ((prev) =>
  function (c, ox, oy, r) {
    if (!r.ball) return prev(c, ox, oy, r);
    const sp = skatePic,
      face = c.face || 1,
      n = r.ball;
    // skatePic is called with g at the rider's middle, turned his way; `top` = the body frame's top on the ground
    skatePic = function (im, fx, top, k) {
      if (!im || !im.width) return;
      const R = (n / 2) * 6 * k, // the ball's radius on the screen
        cy = top + 4 * k + 35 * 6 * k - R, // its middle: the bottom on the ground (his row 34 = the ground)
        ang = (c.x || 0) / ((n / 2) * 6 * (CHAR_H / FR.h)); // rolled: world px gone / radius in world px
      const fr = ballFrames();
      // (g is mirrored when facing left: the picture turned by ang * face looks turned by ang on the screen)
      const t = (((ang * face) / (Math.PI * 2)) % 1 + 1) % 1,
        pic = fr ? fr[Math.round(t * BALL_TURNS) % BALL_TURNS] : im;
      g.save();
      g.imageSmoothingEnabled = false;
      g.drawImage(pic, -R, Math.round(cy - R), R * 2, R * 2);
      g.restore();
    };
    try {
      return prev(c, ox, oy, r);
    } finally {
      skatePic = sp;
    }
  })(drawSkateRider);
