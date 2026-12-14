// Silver Blade breaking effects (owner, Dec 1 2026: his slash_light_right + air_shockwave sheets, "ilagay mo sa silver
// blade na effect kapag nag brebreak siya alisin mo na yung usok yung sa 2nd image isabay mo yan pero start sa 3 frame
// hanggang matapos wag mo na sama yung 2 frame tapos i bagay mo sa kulay nung silver blade yung effects").
// - Recoloured to the blade's silver by art-source/items/silverfx_cut.py: assets/items/silver_blade_slash.png (8 frames
//   of 128 px) and silver_blade_wave.png (8 frames of 64 px).
// - (Dec 1 2026 k: the Silver Blade has no shockwave ring any more, and the white leaves too; see below.)
// - Every punch with the Silver Blade (yours: startPunch; another player's: Net.onPunchFx with their hand) plays, on
//   the tile that was clicked, the slash (all 8 frames) and AT THE SAME TIME the shockwave from its 3rd frame to the
//   end (frames 3-8: the first two are left out). The slash faces the way the player faces (his sheet slashes right).
// - No break smoke at all with it (breakPuffs: your punches, and another player's hit / break on that tile).
// - (owner, Dec 1 2026 later: "yung sa prism_blade same mo na ng effects sa silver pero ibahin mo kulay gaya ng nag
//   iibang kulay sa prism blade tapos lagyan mo pa ng effects na kunin mo yung autumn leaf ... gawin mong kulay puti
//   ... mga 5 kada break ... iba iba ng size at area ng pag layo tapos nag fafade pawala wag mo lagyan ng stroke")
//   The Prism Blade gets the same slash + shockwave in ITS colours (prism_blade_slash / _wave.png: a row each for
//   yellow, pink, blue; the row = the blade's colour at that moment, swordpose.js frames: floor(now / 100) % 3), and
//   SVB_LEAF.n white leaves (prism_leaf.png: one of his autumn leaves, white, no outline, feathered) flying out from
//   the tile, each its own size, direction and distance, turning and fading out. No smoke with it either.
// Loaded after vcbreak.js.
// ===== silverfx =====
const SVB_ID = 'silver_blade',
  PRB_ID = 'prism_blade';
const SVB_IDS = new Set([SVB_ID, PRB_ID]);
const SVB_FX = {
  slashMs: 45, // a frame of the slash
  waveMs: 50, // a frame of the shockwave
  waveFrom: 2, // the shockwave starts on its 3rd frame (0-based 2)
  slashSize: 64, // world px the 128 px slash frame is drawn at
  waveSize: 44, // world px the 64 px shockwave frame is drawn at
  max: 24, // effects playing at once
};
const SVB_SLASH = new Image();
SVB_SLASH.src = 'assets/items/silver_blade_slash.png';
const SVB_WAVE = new Image();
SVB_WAVE.src = 'assets/items/silver_blade_wave.png';
const PRB_SLASH = new Image();
PRB_SLASH.src = 'assets/items/prism_blade_slash.png';
const PRB_WAVE = new Image();
PRB_WAVE.src = 'assets/items/prism_blade_wave.png';
const PRB_LEAF = new Image();
PRB_LEAF.src = 'assets/items/prism_leaf.png';
const SVB_LEAF = {
  n: 5, // leaves a hit
  size: [10, 18], // world px tall (random in between)
  dist: [18, 46], // world px they fly out (random)
  life: [420, 700], // ms (random)
  spin: 6, // rad/s at most, either way
  max: 60,
};
const svbFx = []; // { x, y (world px, the tile's middle), t (start), face, row (prism colour row; -1 = silver) }
const svbLeaves = []; // { x, y, dx, dy (unit), d (distance), s (size), t, life, r0, spin }
// the Silver / Prism Blade in your hand (or worn in the Hand slot with a bare hand), or null
const svbHeldId = () => (SVB_IDS.has(hand) ? hand : (!hand || hand === 'fist' || hand === 'wrench') && SVB_IDS.has(equipped.hand) ? equipped.hand : null);
const svbHeld = () => !!svbHeldId();
const svbRand = (a, b) => a + Math.random() * (b - a);
function svbAdd(wx, wy, face, id = SVB_ID, c = null) {
  const tx = Math.floor(wx / TS),
    ty = Math.floor(wy / TS),
    x = (tx + 0.5) * TS,
    y = (ty + 0.5) * TS,
    prism = id === PRB_ID;
  // (owner, Dec 14 2026: "yung slash na effect niya i-ayon mo sa 8 dimension na itsura, parang sa void cleaver") the
  // slash points from the player to the tile, snapped to the nearest of 8 ways (vcbreak.js vcbAim)
  const aim = c && typeof vcbAim === 'function' ? vcbAim(x - (c.x + (c.w || 11) / 2), y - (c.y + (c.h || 29) * 0.45), face) : { left: face < 0, ang: 0 };
  svbFx.push({ x, y, t: now, face: aim.left ? -1 : 1, ang: aim.ang, row: prism ? Math.floor(now / 100) % 3 : -1 });
  while (svbFx.length > SVB_FX.max) svbFx.shift();
  // (owner, Dec 1 2026 j: "yung sa silver blade yung effects na leaf gawin mo rin gaya sa prism") the white leaves for
  // both blades
  for (let k = 0; k < SVB_LEAF.n; k++) {
    const a = (k / SVB_LEAF.n) * Math.PI * 2 + svbRand(-0.5, 0.5);
    // (owner: "dapat parang random din rotate sa direksyon nila") each leaf points the way it flies, give or take a
    // random turn, then keeps turning its own random way
    svbLeaves.push({ x, y, dx: Math.cos(a), dy: Math.sin(a), d: svbRand(...SVB_LEAF.dist), s: svbRand(...SVB_LEAF.size), t: now, life: svbRand(...SVB_LEAF.life), r0: a + Math.PI / 2 + svbRand(-0.9, 0.9), spin: svbRand(-SVB_LEAF.spin, SVB_LEAF.spin) });
  }
  while (svbLeaves.length > SVB_LEAF.max) svbLeaves.shift();
}
startPunch = ((prev) =>
  function (wx, wy, ...a) {
    const r = prev(wx, wy, ...a);
    const id = svbHeldId();
    if (id) svbAdd(wx, wy, P.face, id, P);
    return r;
  })(startPunch);
if (typeof Net !== 'undefined' && Net.onPunchFx)
  Net.onPunchFx = ((prev) => (r, p) => {
    const out = prev(r, p);
    const id = r && (SVB_IDS.has(r.hand) ? r.hand : (!r.hand || r.hand === 'fist') && r.equipped && SVB_IDS.has(r.equipped.hand) ? r.equipped.hand : null);
    if (id && p && p.k !== 'place' && Number.isFinite(p.x) && Number.isFinite(p.y)) svbAdd(p.x, p.y, r.face || (p.x >= r.x ? 1 : -1), id, r);
    return out;
  })(Net.onPunchFx);
// ---------- drawn after the break smoke (render.js drawSmoke) ----------
drawSmoke = ((prev) =>
  function (ox, oy) {
    prev(ox, oy);
    if (!svbFx.length && !svbLeaves.length) return;
    const ok = (im) => (im.complete && im.naturalWidth ? im : null);
    g.save();
    g.imageSmoothingEnabled = false;
    g.globalAlpha = 1; // (drawSmoke leaves the last puff's fading alpha set)
    for (let k = svbFx.length - 1; k >= 0; k--) {
      const e = svbFx[k],
        prism = e.row >= 0,
        sl = ok(prism ? PRB_SLASH : SVB_SLASH),
        wv = ok(prism ? PRB_WAVE : SVB_WAVE),
        sh = sl ? (prism ? sl.naturalHeight / 3 : sl.naturalHeight) : 1, // (a frame's size: the prism sheets have 3 rows)
        wh = wv ? (prism ? wv.naturalHeight / 3 : wv.naturalHeight) : 1,
        nS = sl ? Math.round(sl.naturalWidth / sh) : 0,
        nW = wv ? Math.round(wv.naturalWidth / wh) : 0,
        row = prism ? e.row : 0,
        el = now - e.t,
        fs = Math.floor(el / SVB_FX.slashMs),
        fw = SVB_FX.waveFrom + Math.floor(el / SVB_FX.waveMs),
        sx = Math.round(ox + e.x * Z),
        sy = Math.round(oy + e.y * Z);
      if (fs >= nS && (fw >= nW || !prism)) {
        svbFx.splice(k, 1);
        continue;
      }
      // the shockwave under the slash
      // (owner, same message: "yung slash alisin mo na yung bilog pero wag sa prism") the shockwave ring: the Prism Blade's only
      if (prism && wv && fw < nW) {
        const h = wh,
          s = SVB_FX.waveSize * Z;
        g.drawImage(wv, fw * h, row * h, h, h, sx - s / 2, sy - s / 2, s, s);
      }
      if (sl && fs < nS) {
        const h = sh,
          s = SVB_FX.slashSize * Z;
        g.save();
        g.translate(sx, sy);
        g.scale(e.face, 1);
        g.rotate(e.ang || 0);
        g.drawImage(sl, fs * h, row * h, h, h, -s / 2, -s / 2, s, s);
        g.restore();
      }
    }
    // the Prism Blade's white leaves: out from the tile (ease-out), turning, fading
    const lf = ok(PRB_LEAF);
    g.imageSmoothingEnabled = true; // (soft, feathered: not pixel-crisp)
    for (let k = svbLeaves.length - 1; k >= 0; k--) {
      const l = svbLeaves[k],
        u = (now - l.t) / l.life;
      if (u >= 1) {
        svbLeaves.splice(k, 1);
        continue;
      }
      if (!lf) continue;
      const e = 1 - (1 - u) * (1 - u),
        h = l.s * Z,
        w = (h * lf.naturalWidth) / lf.naturalHeight;
      // (owner: "medyo tingkadan mo pa") full white while it flies, fading only in its last part, with a soft bright
      // halo added round it (a bigger copy, 'lighter')
      const fade = u < 0.45 ? 1 : 1 - (u - 0.45) / 0.55;
      g.save();
      g.translate(ox + (l.x + l.dx * l.d * e) * Z, oy + (l.y + l.dy * l.d * e - 6 * e) * Z);
      g.rotate(l.r0 + (l.spin * (now - l.t)) / 1000);
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = 0.35 * fade;
      g.drawImage(lf, -w * 0.8, -h * 0.8, w * 1.6, h * 1.6);
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = fade;
      g.drawImage(lf, -w / 2, -h / 2, w, h);
      g.drawImage(lf, -w / 2, -h / 2, w, h); // (twice: its soft edge less see-through)
      g.restore();
    }
    g.restore();
  })(drawSmoke);
// ---------- no smoke with it ----------
let svbHitting = false; // (while your punch with it runs)
act = ((prev) =>
  function (...a) {
    const was = svbHitting;
    svbHitting = was || svbHeld();
    try {
      return prev.apply(this, a);
    } finally {
      svbHitting = was;
    }
  })(act);
if (typeof Net !== 'undefined' && Net.onPunchFx)
  Net.onPunchFx = ((prev) => (r, p) => {
    const was = svbHitting;
    svbHitting = was || !!(r && (SVB_IDS.has(r.hand) || ((!r.hand || r.hand === 'fist') && r.equipped && SVB_IDS.has(r.equipped.hand))));
    try {
      return prev(r, p);
    } finally {
      svbHitting = was;
    }
  })(Net.onPunchFx);
// (owner, Dec 14 2026: "lagyan mo ng smoke din pag nag-break") the break smoke is back with these blades (the no-smoke
// wrapper of Dec 1 2026 is gone; svbHitting is still set, unused)


// ---------- the swing (owner, Dec 14 2026) ----------
// "yung prism blade at silver blade parang naikot parin, dapat yung blade naka-vertical nakatutok sa 12 tapos pa-6
// pabalik after break": a punch with them starts with the blade straight UP (12 o'clock), chops it round in front down
// to straight DOWN (6 o'clock), then brings it back up. Their blade runs on along the arm (front arm angle 0 = blade
// down), so blade up = arm PI, round the front (3PI/2) to blade down = 2PI. SVB_SWING.hit: the chop's end (u).
const SVB_SWING = { hit: 0.45 };
function svbSwingArm(u) {
  u = Math.max(0, Math.min(1, u));
  const k = u < SVB_SWING.hit ? 1 - (1 - u / SVB_SWING.hit) ** 2 : 1 - ((u - SVB_SWING.hit) / (1 - SVB_SWING.hit)) ** 2;
  return Math.PI + Math.PI * k;
}
blockyTarget = ((prev) =>
  function (c, s, top, sc, dy) {
    const t = prev(c, s, top, sc, dy);
    if (!s || !c.punch || c.place || c._swim || c._dance || !SVB_IDS.has(s.tool)) return t;
    return { ...t, front: svbSwingArm(c.punch.t / PUNCH_TIME), direct: true, fast: false };
  })(blockyTarget);
