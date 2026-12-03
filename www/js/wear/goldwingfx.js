// Gold Wing + Fallen Wing, its dark twin (owner, Dec 3 2026: gold_wing.aseprite + feather.aseprite; "wag mo add sa shop"). Back slot, NOT in the Shop.
// - Standing or walking the wing is not there at all. When you leave the ground (a jump, or a fall off a ledge) it plays
//   its 6 frames (GWX.ms each, held on the 6th while you are in the air); the frame is picked by the jump, not the clock.
//   A jump again in the air (the wings give one, `airJump`) plays them and throws the feathers once more.
//   When you land it fades out (GWX.fade ms). On a Mannequin / in a preview (no `ground` flag) the spread frame shows.
// - On the 4th frame the wing throws feathers: GWX.n[0]..n[1] on EACH side, from a random spot over the wing, flying
//   straight out and away in the world (they do not follow the wing or you), each turning a random way, then fading.
// - Wing pictures: assets/items/wings_gold_ase_<0-5>.png, the feather gold_wing_feather.png (art-source/wear/gold_wing_cut.py).
// - Placement: his body is 20 px wide at x 30, y 30 of his 80 x 80 picture, our body 118 body px: 1 px = 5.9 body px.
//   The wing box is x 14..70, y 17..53 of his picture -> strip x -94.4, y -76.7, w 330.4, h 212.4 body px.
// Loaded after wingsopen.js (it wraps drawWearStrip and drawBehind's character the same way) and cwfeathers.js.
// ===== goldwingfx =====
const GWX = {
  ms: 55, // per wing frame
  fade: 300, // ms to fade away after landing
  fireFrame: 3, // the 4th frame throws the feathers
  n: [3, 5], // feathers a side
  size: [0.28, 0.5], // feather width, in character heights
  dist: [0.9, 1.9], // how far out they go, in character heights
  life: [750, 1250],
  spin: 4, // rad/s at most
  max: 80,
};
// the two wings: pictures, feather, name (owner, Dec 3 2026: "gawa ka naman ng dark niya yung pang fallen angel")
const GWX_SETS = {
  gold_wing: { name: 'Gold Wing', pic: 'wings_gold_ase_', feather: 'gold_wing_feather', icon: 'gold_wing_icon', desc: 'A pair of golden wings that stay hidden until you jump: they open as you leave the ground, shed a few golden feathers and fade away when you land. One more jump in the air.' },
  fallen_wing: { name: 'Fallen Wing', pic: 'wings_fallen_ase_', feather: 'fallen_wing_feather', icon: 'fallen_wing_icon', desc: 'The dark wings of a fallen angel. Hidden until you jump: they open as you leave the ground, shed a few black feathers and fade away when you land. One more jump in the air.' },
};
for (const [id, d] of Object.entries(GWX_SETS)) {
  for (let i = 0; i < 6; i++) A[d.pic + i] = 'assets/items/' + d.pic + i + '.png';
  A[d.icon] = 'assets/items/' + d.icon + '.png';
  A[d.feather] = 'assets/items/' + d.feather + '.png';
  const w = {
    id,
    name: d.name,
    slot: 'back',
    rarity: 'Legendary',
    shop: false,
    airJump: true, // one more jump in the air, like the other wings (physics.js)
    iconImg: d.icon,
    strip: { img: d.pic + '3', frames: 1, ms: 1000, x: -94.4, y: -76.7, w: 330.4, h: 212.4 },
    desc: d.desc,
  };
  WEAR.push(w);
  WEAR_BY_ID[id] = w;
  ITEMS[id] = { name: w.name, kind: 'clothing', slot: 'back', desc: w.desc + ' Wear it from your bag.', rarity: 'Legendary' };
}
const gwxState = new Map(); // who -> { air, t0, fired, land }
const gwxFeathers = []; // { x, y, dx, dy, w, t, life, r0, spin }
const gwxR = (a, b) => a + Math.random() * (b - a);
function gwxBurst(c, sc, img) {
  const cx = c.x + c.w / 2,
    ch = c.h || FR.h * sc;
  for (const side of [-1, 1]) {
    const n = Math.floor(gwxR(GWX.n[0], GWX.n[1] + 1));
    for (let k = 0; k < n; k++) {
      const a = gwxR(-0.6, 0.6), // up or down a little from straight out
        d = gwxR(...GWX.dist) * ch;
      gwxFeathers.push({
        x: cx + side * gwxR(70, 165) * sc,
        y: c.y + gwxR(-80, 60) * sc,
        dx: side * Math.cos(a) * d,
        dy: Math.sin(a) * d * 0.7,
        w: gwxR(...GWX.size) * ch,
        img,
        t: now,
        life: gwxR(...GWX.life),
        r0: gwxR(0, Math.PI * 2),
        spin: gwxR(-GWX.spin, GWX.spin),
      });
    }
  }
  while (gwxFeathers.length > GWX.max) gwxFeathers.shift();
}
let gwxChar = null; // the character drawBehind is drawing now
drawBehind = ((prev) =>
  function (c, ...a) {
    const keep = gwxChar;
    gwxChar = c;
    try {
      return prev(c, ...a);
    } finally {
      gwxChar = keep;
    }
  })(drawBehind);
drawWearStrip = ((prev) =>
  function (w, top, sc, dy, sx, part) {
    if (!w || !GWX_SETS[w.id]) return prev(w, top, sc, dy, sx, part);
    const c = gwxChar;
    let frame = 3,
      alpha = 1;
    if (c && typeof c.ground === 'boolean') {
      const who = c.id || c.name || 'me';
      let st = gwxState.get(who);
      if (!st) gwxState.set(who, (st = { air: false, t0: 0, fired: false, land: 0 }));
      // (a fresh push up in the air = the air jump: the speed up / down from the position between two draws, as cwfeathers.js)
      const dt = st.ty ? (now - st.ty) / 1000 : 0,
        vy = dt > 0 && dt < 0.5 ? (c.y - st.y) / dt : 0,
        airJump = st.air && c.ground === false && vy < -150 && st.vy > vy + 220 && now - st.t0 > 250;
      if (dt > 0 || !st.ty) Object.assign(st, { y: c.y, ty: now, vy: dt > 0 ? vy : st.vy || 0 });
      if (airJump) Object.assign(st, { t0: now, fired: false }); // the wing opens again and throws more feathers
      if (c.ground === false && !st.air) Object.assign(st, { air: true, t0: now, fired: false, land: 0 });
      else if (c.ground !== false && st.air) Object.assign(st, { air: false, land: now });
      if (st.air) {
        frame = Math.min(5, Math.floor((now - st.t0) / GWX.ms));
        if (frame >= GWX.fireFrame && !st.fired) {
          st.fired = true;
          gwxBurst(c, sc, GWX_SETS[w.id].feather);
        }
      } else if (st.land && now - st.land < GWX.fade) {
        frame = 5;
        alpha = 1 - (now - st.land) / GWX.fade;
      } else return; // on the ground: no wing
      if (gwxState.size > 200) gwxState.clear();
    }
    const img = GWX_SETS[w.id].pic + frame;
    if (!IMG[img] || !IMG[img].width) return;
    const keepA = g.globalAlpha,
      keepS = g.imageSmoothingEnabled;
    g.globalAlpha = keepA * alpha;
    g.imageSmoothingEnabled = false; // (owner: "naging blurry": pixel art, so no smoothing when it is scaled up)
    try {
      return prev({ id: w.id, strip: { ...w.strip, img } }, top, sc, dy, 1, part);
    } finally {
      g.globalAlpha = keepA;
      g.imageSmoothingEnabled = keepS;
    }
  })(drawWearStrip);
drawSmoke = ((prev) =>
  function (ox, oy) {
    prev(ox, oy);
    if (!gwxFeathers.length) return;
    g.save();
    g.imageSmoothingEnabled = false;
    for (let k = gwxFeathers.length - 1; k >= 0; k--) {
      const f = gwxFeathers[k],
        u = (now - f.t) / f.life,
        im = IMG[f.img];
      if (u >= 1) {
        gwxFeathers.splice(k, 1);
        continue;
      }
      if (!im || !im.width) continue;
      const e = 1 - (1 - u) * (1 - u), // out fast, then slow
        w = f.w * Z,
        h = (w * im.height) / im.width;
      g.globalAlpha = u < 0.55 ? 1 : 1 - (u - 0.55) / 0.45;
      g.save();
      g.translate(ox + (f.x + f.dx * e) * Z, oy + (f.y + f.dy * e) * Z);
      g.rotate(f.r0 + (f.spin * (now - f.t)) / 1000);
      g.drawImage(im, -w / 2, -h / 2, w, h);
      g.restore();
    }
    g.restore();
  })(drawSmoke);
