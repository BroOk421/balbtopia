// LOCK BUBBLE (owner, Dec 22 2026: "kapag click sa lock ng may ari ng world, may lalabas na chat head sa taas: this world
// locked by "owner name", naka bold; alisin mo na yung sa system na only "owner" can break etc; lilitaw tapos pa fade
// mawala after 3 sec"). Hitting a lock you may not break (the Gold Lock: anyone but the owner; a Red / Blue Lock: anyone
// but who placed it, alocks.js) shows a bold chat bubble over that lock instead of the old toast: LKB.show s fully,
// then it fades out over LKB.fade s (3 s in all). A new hit starts it again. Loaded after alocks.js.
const LKB = { show: 2.4, fade: 0.6, inT: 0.12 };
const LKB_COL = { bg: 'rgba(0,0,0,0.92)', edge: '#ff5fb4', text: '#ff7cc4' }; // (Dec 22 2026: pink on black)
let lkbNow = null; // { i, text, t0 }
function lockBubble(i, text) {
  lkbNow = { i, text, t0: now };
}
drawSmoke = ((prev) =>
  function (ox, oy) {
    const r = prev(ox, oy);
    const b = lkbNow;
    if (!b) return r;
    const t = (now - b.t0) / 1000;
    if (t >= LKB.show + LKB.fade || !inWorld) {
      lkbNow = null;
      return r;
    }
    const a = Math.min(1, t / LKB.inT) * (t > LKB.show ? 1 - (t - LKB.show) / LKB.fade : 1),
      x = b.i % WW,
      y = (b.i / WW) | 0,
      U = Math.max(Z, 2.4 * gfxDpr()),
      cx = ox + (x * TS + TS / 2) * Z,
      tipY = oy + y * TS * Z - 2 * U;
    g.save();
    g.globalAlpha = a;
    g.font = '700 ' + BUBBLE_FONT(4.4 * U).replace(/^\d+ /, '');
    // (Dec 22 2026) more lines: a Red / Blue Lock's "Last online" under the first
    const lines = String(b.text).split('\n'),
      lh = 5.6 * U,
      w = Math.max(...lines.map((l) => g.measureText(l).width)) + 7 * U,
      h = lines.length * lh + 3.4 * U,
      bx = Math.max(4, Math.min(cv.width - w - 4, cx - w / 2)),
      by = tipY - h;
    // (owner, Dec 22 2026: "gawin pink, tapos bg black, tapos yung font color is pink at naka bold") a black box with a
    // pink edge and bold pink letters (LKB_COL)
    g.beginPath();
    g.roundRect(bx, by, w, h, 1.6 * U);
    g.fillStyle = LKB_COL.bg;
    g.fill();
    g.lineWidth = Math.max(1, 0.6 * U);
    g.strokeStyle = LKB_COL.edge;
    g.stroke();
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = LKB_COL.text;
    lines.forEach((l, k) => g.fillText(l, bx + w / 2, by + 1.7 * U + lh * (k + 0.5) + U * 0.3));
    g.restore();
    return r;
  })(drawSmoke);
