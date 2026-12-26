// DARK CAVE BACKGROUND (owner, Dec 18 2026: "kung meron ng dark cave bg, gawin mo na sobrang dark, tapos kapag nasa
// isang tile ng dark cave yung character, naka-fade na kita yung character; kapag nag-torch, makikita na parang cave bg
// na lang; kapag may hawak na flashlight liliwanag din; kapag walang ganon o torch, dark lang, naka-overlap sa
// character"). There was only the Dark Cave BLOCK, so this is a new background:
// - Background 115 (NEXT FREE BG: 116) `dark_cave_bg` "Dark Cave Background": its picture is the Cave Background's
//   (bgImage), but every tile of it is covered by DARKNESS drawn over everything in front of it too (blocks,
//   players, drops: drawSmoke, after the characters), so a character standing in it fades into the dark.
// - LIGHT takes the darkness away, softly: a light block near (daynight.js dnLightOf: Torch, Lantern, Campfire,
//   lava, neon ... within its radius + DCB_LIGHT_EXTRA tiles), a player holding a Flashlight (DCB_FL_R tiles round
//   them, and its beam when switched on: flashlight.js FL_LENS, the cone and its reach). Lit, it looks like the
//   ordinary Cave Background.
// - The darkness is worked out per tile (1 = black), put on a tiny canvas (1 px a tile) and stretched over the screen
//   smoothly, so its edges and the lights are soft. At most DCB_DARK black.
// - Recipe: Cave Background + Dark Cave (farming.json); Uncommon, 300 s.
// Loaded after backgrounds2.js, before flashlight.js (so its beam is drawn over the darkness).
// ===== dark cave background =====
const DCB_BG = 115,
  DCB_ID = 'dark_cave_bg',
  DCB_DARK = 0.94, // how black a tile with no light is
  DCB_LIGHT_EXTRA = 1.5, // tiles added to a light block's own radius
  DCB_FL_R = 3, // tiles round a player holding a Flashlight
  DCB_MARGIN = 7; // tiles round the screen looked at for lights
if (BGS[DCB_BG]) console.error('darkcavebg.js: background number used twice: ' + DCB_BG);
BGS[DCB_BG] = { id: DCB_ID, fx: ['#120c10', '#2a1d18', '#06040a'] };
ITEMS[DCB_ID] = {
  name: 'Dark Cave Background',
  kind: 'background',
  bg: DCB_BG,
  rarity: 'Common', // (Dec 18 2026: Common, it is under the dirt of new worlds now)
  desc: 'A cave wall in total darkness: anyone standing in front of it fades into the black. Torches and other lights, or a Flashlight, light it up. Dark Cave Background = Cave Background + Dark Cave.',
};
ITEMS[DCB_ID + '_seed'] = { name: 'Dark Cave Background Seed', kind: 'seed', from: DCB_ID, desc: 'Plant it on top of a block to grow a Dark Cave Background Tree.', rarity: 'Common' };
SEED_COLOR[DCB_ID] = ['#2a1d18', '#06040a', '#4a3a5c'];
TREE_TIME[DCB_ID] = 300;
SEED_CHANCE[DCB_ID] = 0.3;
// its picture in the world: the Cave Background's (the darkness is drawn over it)
bgImage = ((prev) =>
  function (v, ...a) {
    return prev(v === DCB_BG ? 1 : v, ...a);
  })(bgImage);
// its icon: the cave wall, nearly black, with a faint glow in one corner (so it isn't a plain black square)
SHOP_ICON[DCB_ID] = () => {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const x = c.getContext('2d');
  if (IMG.tile_cave && IMG.tile_cave.complete) x.drawImage(IMG.tile_cave, 0, 0, 32, 32);
  else (x.fillStyle = '#35231a'), x.fillRect(0, 0, 32, 32);
  x.fillStyle = 'rgba(0,0,0,0.78)';
  x.fillRect(0, 0, 32, 32);
  const gr = x.createRadialGradient(6, 26, 0, 6, 26, 18);
  gr.addColorStop(0, 'rgba(255,160,64,0.35)');
  gr.addColorStop(1, 'rgba(255,160,64,0)');
  x.fillStyle = gr;
  x.fillRect(0, 0, 32, 32);
  return c;
};

// ---------- the darkness ----------
const DCB_CV = document.createElement('canvas');
let dcbCount = -1, // how many tiles of it the world has (-1: count again)
  dcbCountAt = -1e9;
function dcbAny() {
  if (now - dcbCountAt > 1500 || dcbCount < 0) {
    dcbCountAt = now;
    let n = 0;
    for (let i = 0; i < bg.length; i++) if (bg[i] === DCB_BG) n++;
    dcbCount = n;
  }
  return dcbCount > 0;
}
const dcbHeldFL = (c) => typeof flHeld === 'function' && flHeld(c);
function drawDarkCave(ox, oy) {
  if (!inWorld || !dcbAny()) return;
  const T = TS * Z,
    x0 = Math.max(0, Math.floor(-ox / T) - 1),
    y0 = Math.max(0, Math.floor(-oy / T) - 1),
    x1 = Math.min(WW - 1, Math.ceil((cv.width - ox) / T) + 1),
    y1 = Math.min(WH - 1, Math.ceil((cv.height - oy) / T) + 1),
    w = x1 - x0 + 1,
    h = y1 - y0 + 1;
  if (w <= 0 || h <= 0) return;
  // darkness per visible tile (only tiles of this background are dark)
  const dark = new Float32Array(w * h);
  let anyDark = false;
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++)
      if (bg[at(x, y)] === DCB_BG) {
        dark[(y - y0) * w + (x - x0)] = 1;
        anyDark = true;
      }
  if (!anyDark) return;
  // the lights: [x, y (tile units, centre), radius]
  const lights = [],
    // (owner, Dec 26 2026: "limitahan mo yung tile light na sakop niya ... 789, 456, 123, yung 5 center"; then: "balik
    // mo na lang sa dati yung range nung torch, pero yung sa hand torch dun mo na lang i-apply") a burning HAND TORCH
    // lights just the 3 x 3 tiles round its player (the player's tile in the middle), fully; the Torch block as before
    squares = [];
  if (typeof dnLightOf === 'function')
    for (let y = Math.max(0, y0 - DCB_MARGIN); y <= Math.min(WH - 1, y1 + DCB_MARGIN); y++)
      for (let x = Math.max(0, x0 - DCB_MARGIN); x <= Math.min(WW - 1, x1 + DCB_MARGIN); x++) {
        const t = fg[at(x, y)];
        if (!t) continue;
        const l = dnLightOf(t);
        // (owner, Dec 26 2026: "kapag nakapatay yung torch, parang naka-bukas parin ... dapat kapag naka-off lilitaw yung
        // dark cave bg") a switched-off block (ANIM_OFF, like daynight.js) lights nothing
        if (l && typeof ANIM_OFF !== 'undefined' && vari[at(x, y)] & ANIM_OFF && typeof canStopAnim === 'function' && canStopAnim(t)) continue;
        // (same night, again: "balik mo ulit sa ginawa mo na range, tapos apply mo na lang din sa hand torch") the Torch
        // block lights its 3 x 3 again too
        // (owner, Dec 26 2026 later: "balik mo yung sa dati bago yung pinabago ko yung light, pero yung range i-same mo")
        // the old soft light again (no round hole, no candle glow), reaching as far as the 5 x 5: DCB_TORCH_R
        if (l && BLOCK[t] && BLOCK[t].id === 'torch') lights.push([x + 0.5, y + 0.5, DCB_TORCH_R]);
        else if (l) lights.push([x + 0.5, y + 0.5, l[1] + DCB_LIGHT_EXTRA]);
      }
  const chars = [P, ...(Net.remotes ? Net.remotes.values() : [])];
  for (const c of chars) if (c && !c.dead && dcbHeldFL(c)) lights.push([(c.x + c.w / 2) / TS, (c.y + c.h / 2) / TS, DCB_FL_R]);
  // (Dec 21 2026) a burning Hand Torch lights TH.caveR tiles round its player (items/handtorch.js)
  // (and the Mining Hat: wear/mininghat.js) thLightOf
  if (typeof thLightOf === 'function')
    for (const c of chars) {
      const l = c && !c.dead ? thLightOf(c) : null;
      if (!l) continue;
      const cx = (c.x + c.w / 2) / TS,
        cy = (c.y + c.h / 2) / TS;
      // (owner, Dec 26 2026 later: "gawin mo rin sa mining hat yung light, tapos i-radius mo to circle yung 789, 456, 123")
      // the Hand Torch AND the Mining Hat: a round light over the 3 x 3 round the player (following him smoothly)
      lights.push([cx, cy, DCB_TORCH_R]); // (Dec 26 2026 later: the old soft light, the 5 x 5's reach)
    }
  // the flashlights' beams (where they were drawn this frame)
  const beams = [];
  if (typeof FL_LENS !== 'undefined')
    for (const l of FL_LENS.values()) {
      if (l.t !== now) continue;
      const dx = l.tx - l.x,
        dy = l.ty - l.y,
        d = Math.hypot(dx, dy) || 1;
      beams.push([l.x / TS, l.y / TS, dx / d, dy / d, (typeof FL !== 'undefined' ? FL.reach : 5) + 0.5, (typeof FL !== 'undefined' ? FL.spread : 0.26) + 0.12]);
    }
  if (lights.length || beams.length)
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const k = j * w + i;
        if (!dark[k]) continue;
        const cx = x0 + i + 0.5,
          cy = y0 + j + 0.5;
        let lit = 0;
        for (const [lx, ly, r] of lights) {
          const d = Math.hypot(cx - lx, cy - ly);
          if (d < r) lit = Math.max(lit, Math.min(1, (1 - d / r) * 1.6));
        }
        for (const [lx, ly, ux, uy, reach, spread] of beams) {
          const vx = cx - lx,
            vy = cy - ly,
            along = vx * ux + vy * uy;
          if (along <= 0 || along > reach) continue;
          const side = Math.abs(vx * uy - vy * ux);
          if (side > Math.tan(spread) * along + 0.6) continue;
          lit = Math.max(lit, Math.min(1, (1 - along / reach) * 1.4 + 0.25));
        }
        dark[k] = 1 - lit;
      }
  // onto the tiny canvas (1 px a tile), then stretched softly over the screen
  if (DCB_CV.width !== w || DCB_CV.height !== h) {
    DCB_CV.width = w;
    DCB_CV.height = h;
  }
  const x = DCB_CV.getContext('2d'),
    im = x.createImageData(w, h);
  for (let k = 0; k < w * h; k++) im.data[k * 4 + 3] = Math.round(dark[k] * DCB_DARK * 255);
  x.putImageData(im, 0, 0);
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.imageSmoothingEnabled = true;
  if (!squares.length) g.drawImage(DCB_CV, ox + x0 * T, oy + y0 * T, w * T, h * T);
  else {
    // the round lights (Torch block, Hand Torch, Mining Hat): the darkness drawn at screen size first, then a soft
    // round hole cut for each, DCB_RING tiles across its middle (covers the 3 x 3 round it), fading at its edge
    if (DCB_SCR.width !== cv.width || DCB_SCR.height !== cv.height) {
      DCB_SCR.width = cv.width;
      DCB_SCR.height = cv.height;
    }
    const s = DCB_SCR.getContext('2d');
    s.setTransform(1, 0, 0, 1, 0, 0);
    s.globalCompositeOperation = 'source-over';
    s.clearRect(0, 0, DCB_SCR.width, DCB_SCR.height);
    s.imageSmoothingEnabled = true;
    s.drawImage(DCB_CV, ox + x0 * T, oy + y0 * T, w * T, h * T);
    s.globalCompositeOperation = 'destination-out';
    for (const [lx, ly] of squares) {
      const X = ox + lx * T,
        Y = oy + ly * T,
        R = DCB_RING * T,
        gr = s.createRadialGradient(X, Y, 0, X, Y, R);
      gr.addColorStop(0, 'rgba(0,0,0,1)');
      gr.addColorStop(0.78, 'rgba(0,0,0,1)');
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      s.fillStyle = gr;
      s.beginPath();
      s.arc(X, Y, R, 0, Math.PI * 2);
      s.fill();
    }
    g.drawImage(DCB_SCR, 0, 0);
    // (owner, Dec 26 2026: "medyo parang kulay light yung light ng torch at hand torch at mining hat, yung parang ilaw ng
    // candle") a warm candle glow over each round light, flickering a little
    g.globalCompositeOperation = 'lighter';
    squares.forEach(([lx, ly], n) => {
      const fl = 0.92 + 0.08 * Math.sin(now * 0.011 + n * 1.7) * Math.sin(now * 0.0037 + n),
        X = ox + lx * T,
        Y = oy + ly * T,
        R = DCB_RING * T * fl,
        gr = g.createRadialGradient(X, Y, 0, X, Y, R);
      gr.addColorStop(0, `rgba(255,190,100,${0.3 * fl})`);
      gr.addColorStop(0.45, `rgba(255,150,60,${0.17 * fl})`);
      gr.addColorStop(1, 'rgba(255,120,40,0)');
      g.fillStyle = gr;
      g.beginPath();
      g.arc(X, Y, R, 0, Math.PI * 2);
      g.fill();
    });
    g.globalCompositeOperation = 'source-over';
  }
  g.restore();
}
const DCB_TORCH_R = 3.1, // the Torch / Hand Torch / Mining Hat light's reach in tiles (old soft light, ~the 5 x 5)
  DCB_SCR = document.createElement('canvas'),
  // (owner, Dec 26 2026: "parang sobrang liit, dagdagan mo nga 1 column at 1 row, pero dapat gitna parin yung ilaw")
  // one more tile all round: the 5 x 5, still centred on the light
  DCB_RING = 2.75; // tiles from the middle to the light's soft edge (fully lit to ~2.15: the 5 x 5)
drawSmoke = ((prev) =>
  function (ox, oy) {
    const r = prev(ox, oy);
    drawDarkCave(ox, oy);
    return r;
  })(drawSmoke);
// a world change: count again
applyWorld = ((prev) =>
  function (...a) {
    dcbCount = -1;
    return prev(...a);
  })(applyWorld);
