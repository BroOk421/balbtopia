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
        if (l && BLOCK[t] && BLOCK[t].id === 'torch') squares.push([x + 0.5, y + 0.5]);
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
      if (typeof thLit === 'function' && thLit(c)) squares.push([Math.floor(cx) + 0.5, Math.floor(cy) + 0.5]);
      else lights.push([cx, cy, l.cave]); // (the Mining Hat: as before)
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
  if (lights.length || beams.length || squares.length)
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const k = j * w + i;
        if (!dark[k]) continue;
        const cx = x0 + i + 0.5,
          cy = y0 + j + 0.5;
        let lit = 0;
        for (const [lx, ly] of squares) if (Math.abs(cx - lx) < 1.1 && Math.abs(cy - ly) < 1.1) lit = 1;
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
  g.drawImage(DCB_CV, ox + x0 * T, oy + y0 * T, w * T, h * T);
  g.restore();
}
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
