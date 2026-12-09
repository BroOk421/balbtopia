// Void Cleaver break marks (owner, Nov 25 2026: void-cleaver-break-effect.aseprite -> assets/items/void_cleaver_break.png,
// art-source/items/vcbreak_cut.py, 5 frames of 32 x 32): a block hit with the Void Cleaver shows HIS claw marks instead
// of the crack. The 1st hit plays frames 1-3 (100 ms each, then stays on 3), the 2nd shows frame 4, the 3rd frame 5.
// A tougher block (more hits): 1-3 first, then frame 4 and frame 5 for twice as many hits ("double 4 and 5"):
// `vcbFrame` spreads the hits after the first over 4 then 5. Yours (hitBlockAt, `VCB_MINE`) and other players' (their
// cracks, remotefx.js rCrack .tool / .t1). Loaded after pxswords.js, before main.js.
// (owner, Nov 25 2026 j: "no smoke with the Void Cleaver; give the sword a neon stroke of its own colour, and the cut
// marks too: glowing, then fading")
// - No break smoke for a Void Cleaver hit or break (breakPuffs wrapper: your punch / another player's on that tile).
// - The sword in the hand: a neon outline round the SWORD only, not its sparks (held_void_cleaver_core.png; `neonSheet`: a bright 1 px rim + a softer one outside),
//   pulsing (VCB_NEON.pulseMs) — drawn under the sword, same transform (pxsDraw wrapper).
// - The claw marks: the same neon rim round them flares up on every hit and fades out (VCB_NEON.markMs).
// ===== vcbreak =====
const VCB_ID = 'void_cleaver',
  VCB_MS = 100;
// (owner, Dec 9 2026: "gawin mo ngayung effects niya yung sa void cleaver pero ayon mo sa kulay") every effect here
// (claw marks, neon rims, no smoke, flying slash, smoke bits) is for each sword in VCB_TOOLS, with its own pictures
// (assets/items/<pre>_break / _slash / _smoke.png) and rim colours: the Bound Blade's are the Void Cleaver's
// recoloured to its blade (art-source/items/bound_fx_recolor.py)
const VCB_TOOLS = {
  void_cleaver: { pre: 'void_cleaver', rim: '#c8b8ff', glow: '#7a4cff' },
  bound_blade: { pre: 'bound_blade', rim: '#e8f4f0', glow: '#608f8f' },
};
const isVcb = (id) => !!id && !!VCB_TOOLS[id];
const VCB_PICS = {};
function vcbPic(id, kind) {
  const k = id + ':' + kind;
  if (!VCB_PICS[k]) {
    VCB_PICS[k] = new Image();
    VCB_PICS[k].src = 'assets/items/' + VCB_TOOLS[id].pre + '_' + kind + '.png';
  }
  return VCB_PICS[k];
}
for (const id of Object.keys(VCB_TOOLS)) for (const kind of ['break', 'slash', 'smoke']) vcbPic(id, kind);
const VCB_IMG = vcbPic(VCB_ID, 'break');
// (owner, Nov 25 2026 k: "not the neon on this": the sparks) the sword alone, for its neon rim (pxsword_cut.py)
const VCB_CORE_IMG = new Image();
VCB_CORE_IMG.src = 'assets/items/held_void_cleaver_core.png';
const VCB_MINE = new Map(); // tile -> { t1: first hit's time, t: last hit's, n: hits by the Cleaver in a row }
let vcbHitting = false; // (while your hit with it runs: no smoke)
const vcbHeldId = () => (isVcb(hand) ? hand : (!hand || hand === 'fist' || hand === 'wrench') && isVcb(equipped.hand) ? equipped.hand : null);
const vcbHeld = () => !!vcbHeldId();
// another player's: the one in their hand
const vcbOf = (r) => (!r ? null : isVcb(r.hand) ? r.hand : (!r.hand || r.hand === 'fist') && r.equipped && isVcb(r.equipped.hand) ? r.equipped.hand : null);
// the frame (0..4) for hit n of a block that takes `need` (tLast: when this hit landed)
// (owner, Nov 25 2026 k: "the third cut must be SEEN before the click that breaks it") the hit before the breaking
// one always ends on frame 5; with only one hit between the first and the break (a 3-hit block), that hit plays 4
// then 5
function vcbFrame(n, need, t1, tLast) {
  if (n <= 1) return Math.min(2, Math.floor(Math.max(0, now - t1) / VCB_MS));
  const rest = Math.max(1, need - 2); // the hits after the first, before the one that breaks it
  if (rest === 1) return now - tLast < VCB_MS ? 3 : 4;
  const four = Math.ceil(rest / 2);
  return n - 1 <= four ? 3 : 4;
}
// (owner, Dec 8 2026: "kung san siya naka direct dun yung position ng slash at nung break na tile; kapag nasa taas,
// pababa yung slash, dapat ganun din yung mismong sa break tile") which way a hit on tile (x, y) goes from c's middle:
// `left` (mirrored) and `ang` (turned), the same for the flying slash and the claw marks on the tile
// (owner, Dec 8 2026 later: "kaya ba gawin mong 8 dimension na lang para mas maganda tignan") the way is snapped to the
// nearest of 8 (every 45 degrees): right, down-right, down, ... ; straight up / down keep the side he faces
function vcbAim(dx, dy, face) {
  const s = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4),
    cx = Math.round(Math.cos(s) * 1e6) / 1e6,
    sy = Math.round(Math.sin(s) * 1e6) / 1e6,
    left = cx === 0 ? face < 0 : cx < 0;
  return { left, ang: Math.atan2(sy, Math.abs(cx)) };
}
// (owner, Dec 8 2026 later: "yung sa break i random mo na lang yung pagka slash, yung gumuguhit na effects sa tile, sa
// ibat ibang dimension pero random") each hit's mark on the tile: one of the 8 ways at random, maybe mirrored
const vcbRandMark = () => ({ rnd: Math.floor(Math.random() * 8), flip: Math.random() < 0.5 });
const vcbAimOf = (c, x, y) => ({ face: c.face || 1, ax: (x + 0.5) * TS - (c.x + (c.w || 11) / 2), ay: (y + 0.5) * TS - (c.y + (c.h || 29) * 0.45) });
hitBlockAt = ((prev) =>
  function (x, y, i) {
    const before = dmg[i] || 0,
      was = vcbHitting;
    vcbHitting = was || vcbHeld();
    let r;
    try {
      r = prev(x, y, i);
    } finally {
      vcbHitting = was;
    }
    const n = dmg[i] || 0;
    if (n > before && vcbHeld()) {
      const m = VCB_MINE.get(i);
      const fresh = n === 1 || !m || m.n !== before,
        mark = { t: now, ...vcbAimOf(P, x, y), ...vcbRandMark() },
        tool = vcbHeldId();
      VCB_MINE.set(i, fresh ? { tool, t1: now, t: now, n, first: n, ...mark, marks: [mark] } : { tool, t1: m.t1, t: now, n, first: m.first, ...mark, marks: [...(m.marks || []), mark].slice(-VCB_MARKS_MAX) });
    } else VCB_MINE.delete(i);
    if (VCB_MINE.size > 64) for (const k of VCB_MINE.keys()) if (!dmg[k]) VCB_MINE.delete(k);
    return r;
  })(hitBlockAt);
// ---------- neon ----------
const VCB_NEON = { rim: '#c8b8ff', glow: '#7a4cff', pad: 2, pulseMs: 1100, markMs: 650 };
// (owner, Nov 25 2026 m: "back to the first one, only the effect-blade gets the stroke") the rim is round the effect-blade
// layer alone (held_void_cleaver_core.png); neonSheet's `glow` mode (soft halo) is kept but unused
const VCB_GLOW = { color: '#a58cff', pad: 3, alpha: [170, 95, 40] };
// a picture's frames with a neon rim round them: [canvas, frame w, frame h] (each frame `pad` px bigger each side)
function neonSheet(im, n, glow = null, rim = VCB_NEON.rim, rimGlow = VCB_NEON.glow) {
  const P = glow ? glow.pad : VCB_NEON.pad,
    w = im.naturalWidth / n,
    h = im.naturalHeight,
    W = w + 2 * P,
    H = h + 2 * P,
    src = document.createElement('canvas');
  src.width = im.naturalWidth;
  src.height = h;
  src.getContext('2d').drawImage(im, 0, 0);
  const sd = src.getContext('2d').getImageData(0, 0, src.width, h).data,
    out = document.createElement('canvas');
  out.width = W * n;
  out.height = H;
  const x = out.getContext('2d'),
    od = x.createImageData(out.width, H),
    on = (f, i, j) => i >= 0 && j >= 0 && i < w && j < h && sd[(j * src.width + f * w + i) * 4 + 3] > 0,
    put = (X, Y, hex, a) => {
      const k = (Y * out.width + X) * 4;
      if (od.data[k + 3] >= a) return;
      od.data[k] = parseInt(hex.slice(1, 3), 16);
      od.data[k + 1] = parseInt(hex.slice(3, 5), 16);
      od.data[k + 2] = parseInt(hex.slice(5, 7), 16);
      od.data[k + 3] = a;
    };
  for (let f = 0; f < n; f++)
    for (let j = -P; j < h + P; j++)
      for (let i = -P; i < w + P; i++) {
        if (on(f, i, j)) continue;
        let d = 9;
        for (let b = -P; b <= P; b++) for (let a = -P; a <= P; a++) if (on(f, i + a, j + b)) d = Math.min(d, Math.max(Math.abs(a), Math.abs(b)));
        if (glow) {
          if (d <= P) put(f * W + i + P, j + P, glow.color, glow.alpha[d - 1]);
        } else if (d === 1) put(f * W + i + P, j + P, rim, 255);
        else if (d === 2) put(f * W + i + P, j + P, rimGlow, 110);
      }
  x.putImageData(od, 0, 0);
  return [out, W, H];
}
const VCB_SWORD_NEON = {},
  VCB_MARK_NEON = {};
pxsDraw = ((prev) =>
  function (id, sh, ang, top, sc, dy, hy = BLOCKY_HAND[1], spin = 0, flip = false) {
    // the Void Cleaver: round its effect-blade only; the others: round the whole sword picture
    const im = id === VCB_ID ? VCB_CORE_IMG : isVcb(id) ? PXS_IMG[id] : null;
    if (im && im.complete && im.naturalWidth) {
      const d = PXS[id],
        n = d.frames || PXS_FRAMES;
      if (!VCB_SWORD_NEON[id]) VCB_SWORD_NEON[id] = neonSheet(im, n, null, VCB_TOOLS[id].rim, VCB_TOOLS[id].glow);
      const [nc, W, H] = VCB_SWORD_NEON[id],
        k = sc * Z,
        p = BLOCKY.px * k,
        f = Math.floor(now / PXS_MS) % n;
      g.save();
      g.translate((sh[0] - FR.w / 2) * k, top + (sh[1] + dy) * k);
      g.rotate(ang);
      g.translate(0, hy * p);
      if (spin) g.rotate(spin);
      g.scale(flip ? p : -p, p);
      g.translate(-d.grip[0] - VCB_NEON.pad, -d.grip[1] - VCB_NEON.pad);
      g.imageSmoothingEnabled = false;
      g.globalAlpha = 0.55 + 0.45 * Math.sin((now / VCB_NEON.pulseMs) * Math.PI * 2);
      g.drawImage(nc, f * W, 0, W, H, 0, 0, W, H);
      g.restore();
    }
    return prev(id, sh, ang, top, sc, dy, hy, spin, flip);
  })(pxsDraw);
// (owner, Dec 8 2026 later: "kapag nag change ng position naiiba rin yung naunang break position, dapat mag overlap lang;
// wag mo na isama yung 2 na maliit, puro gitna na lang 1-3, tapos nag ooverlap sa naunang break") every hit leaves ITS
// OWN mark, turned the way THAT hit went (vcbAim), playing his frames 1-3 (the middle claw: frames 4-5 with the two
// small claws are not used) and then staying; the next hit's mark is laid over the ones before, so moving round a
// block no longer turns the old marks. Each mark's neon rim flares on its own hit and fades. (marks: VCB_MINE
// entries for yours, remotefx.js rCrack entries for others'; at most VCB_MARKS_MAX a tile, the newest kept)
const VCB_MARKS_MAX = 8;
drawCrack = ((prev) =>
  function (px, py, T, r, i, n, need, rc) {
    if (i === undefined) return prev(px, py, T, r, i, n, need, rc);
    let marks = null,
      tool = null;
    if (rc) {
      if (isVcb(rc.tool)) (tool = rc.tool), (marks = rc.marks || [{ t: rc.t, ax: rc.ax, ay: rc.ay, face: rc.face }]);
    } else {
      const m = VCB_MINE.get(i);
      if (m && m.n === n && m.first === 1) (tool = m.tool || VCB_ID), (marks = m.marks || [{ t: m.t, ax: m.ax, ay: m.ay, face: m.face }]);
    }
    const MI = tool && vcbPic(tool, 'break');
    if (!marks || !MI.complete || !MI.naturalWidth) return prev(px, py, T, r, i, n, need, rc);
    const w = MI.naturalHeight,
      sm = g.imageSmoothingEnabled;
    g.imageSmoothingEnabled = false;
    for (const mk of marks) {
      const f = Math.min(2, Math.floor(Math.max(0, now - mk.t) / VCB_MS)), // his frames 1-3, then stays on 3
        face = mk.face || 1,
        A = Number.isFinite(mk.rnd)
          ? vcbAim(Math.cos((mk.rnd * Math.PI) / 4), Math.sin((mk.rnd * Math.PI) / 4), mk.flip ? -1 : 1)
          : vcbAim(Number.isFinite(mk.ax) ? mk.ax : face, Number.isFinite(mk.ay) ? mk.ay : 0, face);
      g.save();
      g.translate(px + T / 2, py + T / 2);
      if (A.left) g.scale(-1, 1);
      g.rotate(A.ang);
      g.translate(-(px + T / 2), -(py + T / 2));
      // the neon rim: bright on its hit, fading out
      const glow = 1 - (now - mk.t) / VCB_NEON.markMs;
      if (glow > 0) {
        if (!VCB_MARK_NEON[tool]) VCB_MARK_NEON[tool] = neonSheet(MI, Math.round(MI.naturalWidth / w), null, VCB_TOOLS[tool].rim, VCB_TOOLS[tool].glow);
        const [nc, W, H] = VCB_MARK_NEON[tool],
          u = T / w,
          a = g.globalAlpha;
        g.globalAlpha = a * glow * glow;
        g.drawImage(nc, f * W, 0, W, H, px - VCB_NEON.pad * u, py - VCB_NEON.pad * u, W * u, H * u);
        g.globalAlpha = a;
      }
      g.drawImage(MI, f * w, 0, w, w, px, py, T, T);
      g.restore();
    }
    g.imageSmoothingEnabled = sm;
  })(drawCrack);
// ---------- no break smoke for the Void Cleaver ----------
// (owner, Nov 25 2026 m/o: "the smoke only at the very end, when the block breaks") during a Cleaver punch the puffs
// come only when what was hit is gone: a block whose damage reached its hits, a background already cleared, a tree
// already taken. (Build m used the break SOUND for this, but a background hit plays it too.)
let vcbTreeAt = -1; // the tile of the tree being punched (punchTree wrapper)
if (typeof punchTree === 'function')
  punchTree = ((prev) =>
    function (x, y, ...a) {
      const was = vcbTreeAt;
      vcbTreeAt = at(x, y);
      try {
        return prev(x, y, ...a);
      } finally {
        vcbTreeAt = was;
      }
    })(punchTree);
function vcbBroken(x, y) {
  if (!inW(x, y)) return true;
  const i = at(x, y);
  if (i === vcbTreeAt) return !trees.has(i);
  if (fg[i]) return BLOCK[fg[i]] ? (dmg[i] || 0) >= hitsNeeded(BLOCK[fg[i]]) : true;
  if (bg[i]) return false;
  return true;
}
function vcbSmokeless(x, y) {
  if (vcbHitting) return !vcbBroken(x, y);
  if (typeof rCrack !== 'undefined' && inW(x, y)) {
    const c = rCrack.get(at(x, y));
    if (c && isVcb(c.tool) && now - c.t < 800) return c.n < c.need;
  }
  return false;
}
// (owner, Nov 25 2026 o: "the smoke only at the very end, when the block breaks") the WHOLE punch is smokeless with
// the Cleaver, not only a block's hit: backgrounds, trees, machines too (act). Another player's punch likewise
// (Net.onPunchFx); their breaks come later from net.js and puff.
act = ((prev) =>
  function (...a) {
    const was = vcbHitting;
    vcbHitting = was || vcbHeld();
    try {
      return prev.apply(this, a);
    } finally {
      vcbHitting = was;
    }
  })(act);
if (typeof Net !== 'undefined' && Net.onPunchFx)
  Net.onPunchFx = ((prev) => (r, p) => {
    const was = vcbHitting;
    vcbHitting = was || !!vcbOf(r);
    try {
      return prev(r, p);
    } finally {
      vcbHitting = was;
    }
  })(Net.onPunchFx);
breakPuffs = ((prev) =>
  function (x, y, ...a) {
    if (Number.isInteger(x) && Number.isInteger(y) && vcbSmokeless(x, y)) return;
    return prev(x, y, ...a);
  })(breakPuffs);

// ---------- the flying slash ----------
// (owner, Dec 8 2026: his new void-cleaver-break-effect.aseprite -> art-source/items/held/void-cleaver-slash.aseprite,
// vcslash_cut.py -> assets/items/void_cleaver_slash.png, 2 frames of 50 x 50: "lagay mo kapag nag break lumilipad
// papuntang tile or block na binabasag niya") every punch with the Void Cleaver (yours: startPunch; another player's:
// Net.onPunchFx) throws his crescent from the hand to the tile that was hit: its 2 frames in turn (VCS.frameMs), turned
// the way it flies, mirrored when it flies left (his picture flies right); at the tile it fades out (VCS.fadeMs).
// (owner, Dec 8 2026 later: "yung sa dark scythe kapag nag break may slash na lumalabas, yung sa void cleaver gawin mong
// ganun yung position ng effects niya") it leaves from where a scythe's slash does (scythes.js scySlash: in front of
// the body, a third of the way down) and, like it, starts small (`from` x size) and grows to full size on the way
// (owner, Dec 8 2026 later: "i rotate mo yung slash ayon sa position, sa up dapat pa up yung pa curve, top right dapat
// top right din, pa left dapat pa left") `artAng`: the way the round side of his crescent already points in his
// picture (about 31 deg up from right: measured from its tips and middle), taken off the turn so the round side
// points exactly the way the slash flies (one of the 8)
const VCS = { speed: 300, minMs: 140, maxMs: 320, frameMs: 70, fadeMs: 140, size: 44, from: 0.3, max: 16, artAng: -0.54 };
const vcsFly = []; // { x0, y0, x1, y1 (world px), t, dur (ms), tool }
function vcsAdd(c, wx, wy, tool = VCB_ID) {
  if (!c) return;
  const x0 = c.x + (c.w || 11) / 2 + (c.face || 1) * 8,
    y0 = c.y + (c.h || 29) * 0.35,
    x1 = (Math.floor(wx / TS) + 0.5) * TS,
    y1 = (Math.floor(wy / TS) + 0.5) * TS,
    d = Math.hypot(x1 - x0, y1 - y0);
  vcsFly.push({ x0, y0, x1, y1, t: now, dur: Math.max(VCS.minMs, Math.min(VCS.maxMs, (d / VCS.speed) * 1000)), face: c.face || 1, tool });
  while (vcsFly.length > VCS.max) vcsFly.shift();
}
startPunch = ((prev) =>
  function (wx, wy, ...a) {
    const r = prev(wx, wy, ...a);
    if (vcbHeld() && Number.isFinite(wx) && Number.isFinite(wy)) vcsAdd(P, wx, wy, vcbHeldId());
    return r;
  })(startPunch);
if (typeof Net !== 'undefined' && Net.onPunchFx)
  Net.onPunchFx = ((prev) => (r, p) => {
    const out = prev(r, p);
    const held = vcbOf(r);
    if (held && p && p.k !== 'place' && Number.isFinite(p.x) && Number.isFinite(p.y)) vcsAdd(r, p.x, p.y, held);
    return out;
  })(Net.onPunchFx);
drawSmoke = ((prev) =>
  function (ox, oy) {
    prev(ox, oy);
    if (!vcsFly.length) return;
    const s = VCS.size * Z;
    g.save();
    g.imageSmoothingEnabled = false;
    for (let k = vcsFly.length - 1; k >= 0; k--) {
      const e = vcsFly[k],
        el = now - e.t,
        SI = vcbPic(e.tool || VCB_ID, 'slash');
      if (el >= e.dur + VCS.fadeMs) {
        vcsFly.splice(k, 1);
        continue;
      }
      if (!SI.complete || !SI.naturalWidth) continue;
      const h = SI.naturalHeight,
        n = Math.max(1, Math.round(SI.naturalWidth / h));
      const u = Math.min(1, el / e.dur),
        q = 1 - (1 - u) * (1 - u), // eased out
        x = e.x0 + (e.x1 - e.x0) * q,
        y = e.y0 + (e.y1 - e.y0) * q,
        A = vcbAim(e.x1 - e.x0, e.y1 - e.y0, e.face),
        f = Math.floor(el / VCS.frameMs) % n;
      g.globalAlpha = el > e.dur ? 1 - (el - e.dur) / VCS.fadeMs : 1;
      g.save();
      g.translate(Math.round(ox + x * Z), Math.round(oy + y * Z));
      if (A.left) g.scale(-1, 1);
      g.rotate(A.ang - VCS.artAng);
      const gs = s * (VCS.from + (1 - VCS.from) * (1 - (1 - u) * (1 - u))); // small -> full size
      g.drawImage(SI, f * h, 0, h, h, -gs / 2, -gs / 2, gs, gs);
      g.restore();
    }
    g.restore();
  })(drawSmoke);

// ---------- the smoke bits ----------
// (owner, Dec 8 2026: void-cleaver-smoke-effect.aseprite -> art-source/items/held/void-cleaver-smoke.aseprite,
// vcsmoke_cut.py -> assets/items/void_cleaver_smoke.png, his 4 little purple puffs in cells of 12 x 8: "add mo yung 4
// na yan random na position kada break ... lalabas yung apat galing sa tile papalayo in different direction, gawin mong
// 6, duplicate mo yung 2") every Void Cleaver hit (with the flying slash: vcsAdd) sends VCM.n puffs out of the hit
// tile: his 4 + 2 of them again (picked at random), each from a random spot near the tile's middle, flying out its own
// way (spread round the circle, a little random), slowing down, maybe mirrored, fading out.
const VCM = { n: 6, from: 6, dist: [12, 26], life: [380, 620], scale: 1.25, max: 72 };
const vcmBits = []; // { x, y, dx, dy, d, t, life, c (cell), flip, tool }
function vcmAdd(x, y, tool = VCB_ID) {
  const cells = [0, 1, 2, 3],
    extra = [0, 1, 2, 3].sort(() => Math.random() - 0.5).slice(0, VCM.n - 4),
    list = [...cells, ...extra],
    a0 = Math.random() * Math.PI * 2;
  list.forEach((c, k) => {
    const a = a0 + (k / list.length) * Math.PI * 2 + (Math.random() - 0.5) * 0.7;
    vcmBits.push({ x: x + (Math.random() - 0.5) * VCM.from * 2, y: y + (Math.random() - 0.5) * VCM.from * 2, dx: Math.cos(a), dy: Math.sin(a), d: VCM.dist[0] + Math.random() * (VCM.dist[1] - VCM.dist[0]), t: now, life: VCM.life[0] + Math.random() * (VCM.life[1] - VCM.life[0]), c, flip: Math.random() < 0.5, tool });
  });
  while (vcmBits.length > VCM.max) vcmBits.shift();
}
vcsAdd = ((prev) =>
  function (c, wx, wy, tool = VCB_ID) {
    prev(c, wx, wy, tool);
    vcmAdd((Math.floor(wx / TS) + 0.5) * TS, (Math.floor(wy / TS) + 0.5) * TS, tool);
  })(vcsAdd);
drawSmoke = ((prev) =>
  function (ox, oy) {
    prev(ox, oy);
    if (!vcmBits.length) return;
    g.save();
    g.imageSmoothingEnabled = false;
    for (let k = vcmBits.length - 1; k >= 0; k--) {
      const b = vcmBits[k],
        u = (now - b.t) / b.life;
      if (u >= 1) {
        vcmBits.splice(k, 1);
        continue;
      }
      const MI = vcbPic(b.tool || VCB_ID, 'smoke');
      if (!MI.complete || !MI.naturalWidth) continue;
      const cw = MI.naturalWidth / 4,
        ch = MI.naturalHeight,
        w = cw * VCM.scale * Z,
        h = ch * VCM.scale * Z,
        q = 1 - (1 - u) * (1 - u), // eased out: fast at first, slowing down
        x = b.x + b.dx * b.d * q,
        y = b.y + b.dy * b.d * q;
      g.globalAlpha = u < 0.6 ? 1 : 1 - (u - 0.6) / 0.4;
      g.save();
      g.translate(Math.round(ox + x * Z), Math.round(oy + y * Z));
      if (b.flip) g.scale(-1, 1);
      g.drawImage(MI, b.c * cw, 0, cw, ch, -w / 2, -h / 2, w, h);
      g.restore();
    }
    g.restore();
  })(drawSmoke);
