// Fire Orbits (owner, Dec 9 2026: effects.zip, "gawin mo nga na umiikot sa harap pa likod parang pera pero tag isa lang na
// fire, yung 5 - 6 magkasama at 3 - 4, tapos yung paikot niya is pa cylinder na naka bend ng konti, yung loob ng folder
// yung mismo yung animation papaikot, kapag suot yan parang wing nag double jump din").
// Two wearables (Legendary, not in the Shop, like the Gold Wing; names by Claude). (owner, Dec 10 2026: "pati yung fire na
// umiikot na dalawa dun mo sila pabilang sa aura") worn in the AURA slot now (were Back); still one more air jump:
// - Blaze Orbit: his folders 5 + 6 (blue + red fire); Spirit Orbit: folders 2 + 4 (pink + green; there is no folder 3).
// - ONE fire of each colour goes round him, half a turn apart, like the Green Cash bills: on a flat circle round his
//   middle seen from the side (a cylinder), tipped a little (FORB.tilt), passing BEHIND him on one side and in FRONT on
//   the other (bigger in front). Each plays its folder's 30 frames while it flies, turned the way it is going.
// - (owner, Dec 14 2026: "sa spirit orbit alisin mo yung double jump, 1 jump lang, kasi sa aura siya, pati yung blaze")
//   no more `airJump`: an aura gives no extra jump (was one more jump in the air, like the wings). Nothing on his back.
// Art: assets/items/fire_orbit_<pink|green|blue|red>.png (30 frames of 16 x 16 in a row, the fire flying right) and the
// icons <id>_icon.png, made by art-source/wear/fire_orbit_cut.py. Loaded after ringfx.js (outer drawCharacter wrapper).
const FORB = {
  r: 24, // world px: the circle round his middle
  squash: 0.28, // how flat the circle looks (1 = a full circle)
  tilt: -0.22, // rad the circle is tipped (the front side a little lower on his facing side)
  speed: 2.6, // rad / s round
  size: 19, // world px across a fire (owner, Dec 9 2026 g: "lakihan ng konti"; was 14)
  // (owner: "nag glow and off glow and off") a soft light round each fire that comes and goes
  glowR: 1.25, // glow radius, times the fire's size
  glowMs: 900, // one glow on + off
  glowMax: 0.75, // alpha at its brightest
  frameMs: 45, // per art frame
  frames: 30,
};
const FORB_SETS = {
  blaze_orbit: { name: 'Blaze Orbit', fires: ['blue', 'red'], desc: 'A blue fire and a red fire that circle round you, behind and in front.' },
  spirit_orbit: { name: 'Spirit Orbit', fires: ['pink', 'green'], desc: 'A pink fire and a green fire that circle round you, behind and in front.' },
};
const FORB_GLOW = { pink: '255,90,240', green: '140,255,60', blue: '60,170,255', red: '255,110,30' };
for (const col of ['pink', 'green', 'blue', 'red']) A['fire_orbit_' + col] = 'assets/items/fire_orbit_' + col + '.png';
for (const [id, d] of Object.entries(FORB_SETS)) {
  A[id + '_icon'] = 'assets/items/' + id + '_icon.png';
  const w = { id, name: d.name, slot: 'aura', rarity: 'Legendary', shop: false, iconImg: id + '_icon', desc: d.desc };
  WEAR.push(w);
  WEAR_BY_ID[id] = w;
  ITEMS[id] = { name: w.name, kind: 'clothing', slot: 'aura', desc: w.desc + ' Wear it from your bag.', rarity: 'Legendary' };
}
// the fires of one character this frame: { x, y, z, ang, s, img, f } (world px; z > 0 = in front)
function forbFires(c, rise) {
  const set = FORB_SETS[(c.equipped || {}).aura];
  if (!set) return [];
  const cx = c.x + c.w / 2,
    cy = c.y + c.h + FOOT_SINK - rise - CHAR_H * 0.5,
    face = c.face || 1,
    ct = Math.cos(FORB.tilt * face),
    st = Math.sin(FORB.tilt * face),
    base = (now / 1000) * FORB.speed + ((c.id ? String(c.id).length : 0) % 7);
  return set.fires.map((col, k) => {
    const th = base + k * Math.PI,
      // on the circle: across = cos, depth = sin (the near side is lower on the screen), then tipped
      ax = Math.cos(th) * FORB.r,
      ay = Math.sin(th) * FORB.r * FORB.squash,
      z = Math.sin(th),
      // the way it is going (d/dth)
      vx = -Math.sin(th) * FORB.r,
      vy = Math.cos(th) * FORB.r * FORB.squash;
    return {
      x: cx + ax * ct - ay * st,
      y: cy + ax * st + ay * ct,
      z,
      // (not turned all the way to where it goes: at the sides it would stand up) mirrored by the way it goes across,
      // tipped with the circle
      left: vx * ct - vy * st < 0,
      ang: FORB.tilt * face,
      s: FORB.size * (0.82 + 0.18 * z),
      img: 'fire_orbit_' + col,
      col,
      glow: Math.max(0, Math.sin(((now / FORB.glowMs) * 2 + k * 0.5) * Math.PI)), // on, then off a while
      f: (Math.floor(now / FORB.frameMs) + k * 11) % FORB.frames,
    };
  });
}
function forbDraw(list, ox, oy, back, alpha) {
  for (const p of list) {
    if (back !== p.z < 0) continue;
    const im = IMG[p.img];
    if (!im || !im.width) continue;
    const S = p.s * Z,
      left = p.left; // going left: the picture mirrored
    const gx = Math.round(ox + p.x * Z),
      gy = Math.round(oy + p.y * Z);
    if (p.glow > 0.01) {
      const R = S * FORB.glowR,
        gr = g.createRadialGradient(gx, gy, 0, gx, gy, R),
        rgb = FORB_GLOW[p.col];
      gr.addColorStop(0, 'rgba(' + rgb + ',' + FORB.glowMax * p.glow + ')');
      gr.addColorStop(0.45, 'rgba(' + rgb + ',' + FORB.glowMax * 0.35 * p.glow + ')');
      gr.addColorStop(1, 'rgba(' + rgb + ',0)');
      g.save();
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = alpha * (back ? 0.7 : 1);
      g.fillStyle = gr;
      g.fillRect(gx - R, gy - R, 2 * R, 2 * R);
      g.restore();
    }
    g.save();
    g.imageSmoothingEnabled = false;
    g.globalAlpha = alpha * (back ? 0.85 : 1);
    g.translate(gx, gy);
    g.rotate(p.ang);
    if (left) g.scale(-1, 1);
    g.drawImage(im, p.f * 16, 0, 16, 16, -S / 2, -S / 2, S, S);
    g.restore();
  }
}
drawCharacter = ((prev) =>
  function (c, ox, oy) {
    if (!c || c.portrait || c.dead || !(c.w > 0) || !FORB_SETS[(c.equipped || {}).aura]) return prev(c, ox, oy);
    let alpha = 1;
    if (c.spawnT > 0 && typeof SPAWN_FADE !== 'undefined') alpha *= 1 - c.spawnT / SPAWN_FADE;
    const fires = forbFires(c, typeof rideRiseOf === 'function' ? rideRiseOf(c) : 0);
    forbDraw(fires, ox, oy, true, alpha);
    const res = prev(c, ox, oy);
    forbDraw(fires, ox, oy, false, alpha);
    return res;
  })(drawCharacter);
// a save that still has one in the Back slot: moved to the Aura slot (if free; else just taken off, it stays in the bag)
setInterval(() => {
  if (typeof equipped === 'undefined' || !equipped || !FORB_SETS[equipped.back]) return;
  const id = equipped.back;
  equipped.back = null;
  if (!equipped.aura) equipped.aura = id;
}, 2000);
