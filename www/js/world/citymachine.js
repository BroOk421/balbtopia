// City Machine (owner, Dec 30 2026: his city skyline picture, "kaya bang i-background? i-crop mo lang yung mga building
// tapos paramihin mo"). Block 580 (permanent; NEXT FREE BLOCK: 581), a Weather Machine like the others (one runs at a
// time, a punch switches it on / off: weather.js). It makes the world's backdrop a city at night: the night's darkness
// and lights (currentWeather() says 'night', CITY_W tells the rest) with its own sky (drawCity) and his buildings. The buildings (art-source/background/city_cut.py:
// the picture with its sky cut off -> assets/background/city.webp) are repeated side by side all along the world,
// every other copy mirrored, so the skyline goes on and on; a second, smaller and hazier row of them stands behind,
// moving slower (depth). At night the lit windows glow through the darkness (daynight.js copies the backdrop's bright
// pixels into the light map). Shop WORLD tab, 10,000 gold like the other machines.
// Loaded after world/weather.js and world/daynight.js.
const WEATHER_CITY = 580;
const CITY = {
  px: 0.7, // world px per picture px ("liitan mo pa": a shop door a little shorter than a character's 41 px): cityWall
  farPx: 0.8, // the hazy wall behind: x that (smaller: farther away)
  farUp: 5, // tiles it stands higher
  fFar: 0.7, // how fast the hazy wall slides with the camera (the front one moves with the world)
  moon: 0.24, // the moon's height, x the backdrop's height
};
BLOCK[WEATHER_CITY] = { id: 'city_weather_machine', name: 'City Machine', hits: 8, art: 'deco', solid: false, fx: ['#3a4a7a', '#ffd870', '#c8d4ec'] };
ITEMS.city_weather_machine = {
  name: 'City Machine',
  kind: 'block',
  block: WEATHER_CITY,
  desc: 'Place it in a world for a city at night: the hills give way to rows and rows of buildings with lit windows under the night sky and its moon. Punch it once to switch it off, again to switch it on.',
  rarity: 'Epic',
};
SHOP.push({ id: 'city_weather_machine', gold: 10000, cat: 'world' });
DECO.city_weather_machine = () => {};
HD_DECO.city_weather_machine = (x, a) => {
  const { P, R } = a;
  HD_DECO.night_weather_machine(x, a); // the Night Machine's globe...
  // ...with a little skyline in it: dark towers with lit windows
  for (const [bx, bw, bh] of [[6, 3, 7], [9, 4, 11], [13, 3, 6], [16, 4, 13], [20, 3, 8], [23, 3, 10]]) {
    const top = 25 - bh;
    for (let i = bx; i < bx + bw; i++)
      for (let j = top; j < 25; j++) if (Math.hypot(i + 0.5 - 16, j + 0.5 - 14) <= 11.5) P(i, j, '#141a30');
    for (let j = top + 1; j < 24; j += 2)
      for (let i = bx + 1; i < bx + bw - 1 + (bw === 3 ? 1 : 0); i += 2) if (Math.hypot(i + 0.5 - 16, j + 0.5 - 14) <= 11.5) P(i, j, (i + j) % 3 ? '#ffd870' : '#6a7aa8');
  }
  R(15, 0, 2, 1, '#ffd870');
};
const CITY_PIC = new Image();
CITY_PIC.src = 'assets/background/city.webp';
let CITY_FLIP = null,
  CITY_HAZE = null,
  CITY_HAZE_FLIP = null;
function cityPics() {
  if (CITY_FLIP || !CITY_PIC.complete || !CITY_PIC.naturalWidth) return !!CITY_FLIP;
  const W = CITY_PIC.naturalWidth,
    H = CITY_PIC.naturalHeight,
    mk = (draw) => {
      const c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      draw(c.getContext('2d'));
      return c;
    },
    mirror = (src) =>
      mk((x) => {
        x.translate(W, 0);
        x.scale(-1, 1);
        x.drawImage(src, 0, 0);
      });
  CITY_FLIP = mirror(CITY_PIC);
  // the back row: darker, bluer, less coloured (far away in the night air); its lit windows stay a little bright
  CITY_HAZE = mk((x) => {
    x.filter = 'brightness(0.72) saturate(0.55)';
    x.drawImage(CITY_PIC, 0, 0);
    x.filter = 'none';
    x.globalCompositeOperation = 'source-atop';
    x.fillStyle = 'rgba(40,52,96,0.42)';
    x.fillRect(0, 0, W, H);
  });
  CITY_HAZE_FLIP = mirror(CITY_HAZE);
  return true;
}
// (owner, Dec 30 2026: "gawin mo dun sa city na naka-fix na yung dulo sa baba, tapos yung taas lagyan mo na lang ng mga
// bituin tyaka cloud, pa-gradient") the city has its OWN backdrop now (not the Night Machine's moon and sky): a sky
// gradient from deep night blue at the top to a dusky violet-rose just above the rooftops (like his picture), stars
// twinkling in the upper part, the clouds (clouds.js, darkened for the night) drifting in front of the stars, and the
// buildings with their feet FIXED on the world's ground line (they stand on the ground wherever the camera goes; no
// gap under them, no floating; sideways they slide with the camera).
const CITY_SKY = ['#0d1430', '#26346a', '#5a4f86', '#a8788e'];
const CITY_STARS = (() => {
  let s = 0x5eed;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647),
    out = [];
  for (let n = 0; n < 150; n++) out.push({ x: r(), y: Math.pow(r(), 1.6) * 0.62, z: r() < 0.15 ? 2 : 1, sp: 0.5 + r() * 1.5, ph: r() * 6 });
  return out;
})();
let CITY_CLOUDS = null;
function cityClouds() {
  if (CITY_CLOUDS) return CITY_CLOUDS;
  const im = IMG.bg_clouds;
  if (!im || !im.width) return null;
  const c = document.createElement('canvas');
  c.width = im.width;
  c.height = im.height;
  const x = c.getContext('2d');
  x.filter = 'brightness(0.5) saturate(0.6)';
  x.drawImage(im, 0, 0);
  x.filter = 'none';
  x.globalCompositeOperation = 'source-atop';
  x.fillStyle = 'rgba(70,62,120,0.45)'; // (a night violet)
  x.fillRect(0, 0, c.width, c.height);
  return (CITY_CLOUDS = c);
}
// (owner, Dec 30 2026: the buildings' feet on the top of the bedrock (a ground picture under them was tried and
// dropped, then very big buildings, then "ang laki pa rin": now at the world's own scale, cityWall); above them the
// stars, the moon (the Night Machine's, concert.js) and the clouds.
function drawCity() {
  const W = cv.width,
    H = cv.height,
    s = Math.min(H / 971, (W * 1.25) / 1620),
    h = 971 * s,
    surfY = -cam.y * Z + SURF * TS * Z;
  // the sky
  const gr = g.createLinearGradient(0, surfY - h * 1.1, 0, surfY);
  CITY_SKY.forEach((c, k) => gr.addColorStop(k / (CITY_SKY.length - 1), c));
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  // the stars (sliding a little with the camera)
  const sx0 = -cam.x * Z * 0.02,
    z0 = Math.max(1, Math.round(s * 2));
  for (const st of CITY_STARS) {
    const x = ((((st.x * W * 1.3 + sx0) % (W * 1.3)) + W * 1.3) % (W * 1.3)) - W * 0.15,
      y = st.y * H;
    g.fillStyle = `rgba(240,244,255,${0.35 + 0.65 * Math.abs(Math.sin((now / 900) * st.sp + st.ph))})`;
    g.fillRect(Math.round(x), Math.round(y), st.z * z0, st.z * z0);
  }
  // the moon, with a soft glow (high on the right)
  const moon = typeof nightImg === 'function' ? nightImg('moon') : null;
  if (moon) {
    const mh = h * CITY.moon,
      mw = (mh * moon.width) / moon.height,
      mx = W * 0.74,
      my = Math.max(H * 0.06, surfY - h * 0.95),
      cx = mx + mw / 2,
      cy = my + mh / 2,
      gl = g.createRadialGradient(cx, cy, mh * 0.4, cx, cy, mh * 1.3);
    gl.addColorStop(0, 'rgba(210,230,255,0.4)');
    gl.addColorStop(0.45, 'rgba(160,200,255,0.15)');
    gl.addColorStop(1, 'rgba(160,200,255,0)');
    g.fillStyle = gl;
    g.fillRect(cx - mh * 1.4, cy - mh * 1.4, mh * 2.8, mh * 2.8);
    g.imageSmoothingEnabled = true;
    g.drawImage(moon, mx, my, mw, mh);
  }
  // the clouds
  const cl = cityClouds();
  if (cl && typeof drawCloudField === 'function') drawCloudField(g, cl, 0.85);
  // the buildings
  if (!cityPics()) return;
  const sm = g.imageSmoothingEnabled;
  g.imageSmoothingEnabled = true;
  cityWall(CITY_HAZE, CITY_HAZE_FLIP, CITY.px * CITY.farPx, CITY.fFar, CITY.farUp * TS, 0.5);
  cityWall(CITY_PIC, CITY_FLIP, CITY.px, 1, 0, 0);
  g.imageSmoothingEnabled = sm;
}
// (owner, Dec 30 2026: "ang laki pa rin, liitan mo pa, yung hindi na magmumukhang blur; yung mga pinto dapat kasing laki
// nung character; dagdagan mo na lang ng building kung hindi umabot, 60 x 100 ata ang isang world") the buildings at
// the WORLD's own scale: CITY.px world px per picture px, so a shop door is about as tall as a character (41 px). The
// row stands on the top of the bedrock and is repeated to the right (and left) across the whole world; nothing is
// stacked on top of it (owner: "hindi sa taas, yung dagdag sa right kung kulang"). With the usual world (dirt from row
// 24 down to the bedrock at row 54) the row stays under the ground line: it shows in caves and dug-out places. The front wall is fixed to the world (it moves exactly with the blocks); the hazy wall behind it is a little
// smaller, slides slower and stands CITY.farUp tiles higher.
function cityWall(pic, flip, k, f, up, shift) {
  const floorRow = typeof FLOOR_ROW !== 'undefined' ? FLOOR_ROW : WH - 6,
    pw = pic.width * k, // world px
    ph = pic.height * k,
    W = cv.width;
  if (!(ph > 0 && pw > 0)) return; // (never loop on a bad size)
  for (let r = 0; r < 1; r++) { // (owner: "hindi sa taas, yung dagdag sa right": ONE row, repeated sideways only)
    const bot = floorRow * TS + 1 - up - r * ph; // world y of this row's feet
    const sy = (bot - cam.y) * Z;
    if (sy - ph * Z > cv.height) continue;
    if (sy < 0) break;
    const off = -cam.x * f * Z + (shift + r * 0.43) * pw * Z,
      w = pw * Z,
      start = Math.floor(-off / w) - 1;
    for (let i = start; i < start + Math.ceil(W / w) + 2; i++) {
      const x = off + i * w;
      if (x > W || x + w < 0) continue;
      g.drawImage(((i + r) % 2 + 2) % 2 ? flip : pic, Math.floor(x), Math.round(sy - ph * Z), Math.ceil(w) + 1, Math.ceil(ph * Z) + 1);
    }
  }
}
// the Night Machine's mountains (concert.js drawNightBg -> daynight.js drawAlpine 'night') are not drawn while the City
// Machine runs: "drawn" is answered so the night backdrop doesn't fall back to its old ridges either
drawAlpine = ((prev) =>
  function (x, look, ...a) {
    if (CITY_W && look === 'night') return true;
    return prev(x, look, ...a);
  })(drawAlpine);
// (and a recoloured hills layer, if ever asked for, comes back null: drawBg skips it)
weatherLayer = ((prev) =>
  function (w, k) {
    if (CITY_W && (k === 'bg_far' || k === 'bg_big' || k === 'bg_mid' || k === 'bg_front')) return null;
    return prev(w, k);
  })(weatherLayer);
// the city, right after the rest of the backdrop (before daynight.js takes the backdrop's bright pixels for the glow)
// (its own backdrop: the night one underneath is not drawn at all; the world after it pixel-sharp, as groundhold.js does)
drawBg = ((prev) =>
  function (...a) {
    if (!(inWorld && currentWeather() === 'night' && CITY_W)) return prev(...a);
    drawCity();
    g.imageSmoothingEnabled = false;
  })(drawBg);
