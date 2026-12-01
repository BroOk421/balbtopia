// Crystal Wings jump feathers (owner, Dec 1 2026: "lagyan mo nga rin ng effects na kapag nag jump may lumalabas na
// feather sa ilalim yung ginawa mong leaf effects sa blade ganun na lang gawin mo sa mga crystals pero kakulay medyo
// naka opacity lang").
// Wearing any Crystal Wings (the five colours and the glowing ones, crystalwings.js CW_META), every jump (leaving the
// ground, and the wings' extra jump in the air) lets CWF.n feathers fall out from under the character: the Prism
// Blade's soft white leaf (assets/items/prism_leaf.png) tinted the wings' colour (CW_SPARK), see-through (CWF.alpha),
// each its own size, drifting out sideways and down, turning, fading. Yours and other players' (their ground / vy as
// net.js gives them). Drawn after the break smoke (drawSmoke wrapper). Loaded after crystalwings.js and silverfx.js.
// ===== cwfeathers =====
const CWF = {
  n: 6, // feathers a jump
  size: [8, 15], // world px tall
  spread: [10, 34], // world px sideways they drift
  fall: [14, 34], // world px down they fall
  life: [550, 900], // ms
  spin: 5, // rad/s at most
  alpha: 0.92, // how see-through (owner: "medyo naka opacity"; build o: "medyo liwangan mo pa ... di na kasi makita", was 0.6)
  max: 120,
};
const cwfLeaf = new Image();
cwfLeaf.src = 'assets/items/prism_leaf.png';
const CWF_TINT = {}; // colour -> the leaf tinted (keeps its soft edge and light shading)
function cwfTinted(col) {
  if (CWF_TINT[col]) return CWF_TINT[col];
  if (!cwfLeaf.complete || !cwfLeaf.naturalWidth) return null;
  const c = document.createElement('canvas');
  c.width = cwfLeaf.naturalWidth;
  c.height = cwfLeaf.naturalHeight;
  const x = c.getContext('2d');
  x.drawImage(cwfLeaf, 0, 0);
  x.globalCompositeOperation = 'multiply';
  x.fillStyle = col;
  x.fillRect(0, 0, c.width, c.height);
  // (build o) brighter: the colour screened over the multiplied leaf, so dark wing colours still show up
  x.globalCompositeOperation = 'screen';
  x.globalAlpha = 0.55;
  x.fillRect(0, 0, c.width, c.height);
  x.globalAlpha = 1;
  x.globalCompositeOperation = 'destination-in';
  x.drawImage(cwfLeaf, 0, 0);
  return (CWF_TINT[col] = c);
}
const cwfLeaves = []; // { x, y, sx, fy, s, t, life, r0, spin, col }
const cwfState = new Map(); // who -> { g (on the ground), vy, t }
const cwfR = (a, b) => a + Math.random() * (b - a);
function cwfColour(c) {
  const id = c && c.equipped && c.equipped.back,
    m = id && typeof CW_META !== 'undefined' && CW_META[id];
  return m ? (typeof CW_SPARK !== 'undefined' && CW_SPARK[m.c]) || '#8ad8ff' : null;
}
function cwfBurst(c, col) {
  const x = c.x + c.w / 2,
    y = c.y + c.h - 4;
  for (let k = 0; k < CWF.n; k++) {
    const side = k % 2 ? 1 : -1;
    cwfLeaves.push({ x: x + cwfR(-6, 6), y, sx: side * cwfR(...CWF.spread), fy: cwfR(...CWF.fall), s: cwfR(...CWF.size), t: now, life: cwfR(...CWF.life), r0: cwfR(0, Math.PI * 2), spin: cwfR(-CWF.spin, CWF.spin), col });
  }
  while (cwfLeaves.length > CWF.max) cwfLeaves.shift();
}
// a jump = leaving the ground going up, or (in the air) a new push up (the wings' extra jump)
drawCharacter = ((prev) =>
  function (c, ox, oy) {
    const col = c && !c.dead && !c.portrait ? cwfColour(c) : null,
      who = c && (c.id || c.name);
    if (col && who) {
      // (the speed up / down from the position between two frames: our own player is drawn from a new object every
      // frame, others' vy is a guess; the position is right for both)
      const on = c.ground !== false,
        st = cwfState.get(who),
        dt = st ? (now - st.t) / 1000 : 0,
        vy = st && dt > 0 ? (c.y - st.y) / dt : 0;
      if (st && dt > 0 && dt < 0.5) {
        const leftGround = st.g && !on && vy < -40,
          airJump = !on && !st.g && vy < -150 && st.vy > vy + 220 && now - (st.burst || 0) > 250; // (a fresh push up in the air)
        if (leftGround || airJump) {
          cwfBurst(c, col);
          cwfState.set(who, { g: on, vy, y: c.y, t: now, burst: now });
          return prev(c, ox, oy);
        }
      }
      cwfState.set(who, { g: on, vy, y: c.y, t: now, burst: st ? st.burst : 0 });
      if (cwfState.size > 200) cwfState.clear();
    }
    return prev(c, ox, oy);
  })(drawCharacter);
drawSmoke = ((prev) =>
  function (ox, oy) {
    prev(ox, oy);
    if (!cwfLeaves.length) return;
    g.save();
    g.imageSmoothingEnabled = true; // (soft, feathered)
    for (let k = cwfLeaves.length - 1; k >= 0; k--) {
      const l = cwfLeaves[k],
        u = (now - l.t) / l.life;
      if (u >= 1) {
        cwfLeaves.splice(k, 1);
        continue;
      }
      const im = cwfTinted(l.col);
      if (!im) continue;
      const e = 1 - (1 - u) * (1 - u), // out sideways fast, then slow
        h = l.s * Z,
        w = (h * im.width) / im.height;
      g.globalAlpha = CWF.alpha * (u < 0.6 ? 1 : 1 - (u - 0.6) / 0.4); // (build o: fades later, was from half-way)
      g.save();
      g.translate(ox + (l.x + l.sx * e) * Z, oy + (l.y + l.fy * u + Math.sin(u * 6 + l.r0) * 2) * Z);
      g.rotate(l.r0 + (l.spin * (now - l.t)) / 1000);
      g.drawImage(im, -w / 2, -h / 2, w, h);
      g.restore();
    }
    g.restore();
  })(drawSmoke);
