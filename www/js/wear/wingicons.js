// Wing bag icons (owner, Dec 3 2026: "gawin mo rin sa ibang mga wing yung left side kunin lahat din", after the Gold Wing got
// its own single-wing icon): every other wing's bag icon is now ONE wing, the left half of its picture, not the pair.
// - strip wings: the left half of the strip (the body centre is at 59 - strip.x body px), in the frame that shows the most
//   of it (some strips start folded); art wings (golden_wings): the left half of the drawing's own box.
// - then cut to what is drawn, fitted into the 32 x 32 icon. A wing whose picture is not loaded yet is NOT cached.
// Loaded after wear.js (wearIcon) and goldwingfx.js (its two wings keep their own iconImg).
// ===== wingicons =====
// (picture not loaded yet: an empty icon, not kept, so the next call tries again)
const wingIconWait = () => Object.assign(document.createElement('canvas'), { width: 32, height: 32 });
// (owner, Dec 3 2026: "alisin mo na yung stroke neto or gawin mong kakulay lang ng katabi ng stroke") these wings' dark outline is
// not in their bag icon: the dark pixels on the outer edge take the colour of the inner pixel next to them
// (id: the colour sum under which a pixel counts as outline)
const WING_NO_STROKE = { tiny_devil_wings: 30, vampire_wings: 80, tiny_vampire_wings: 80, autumn_wings: 90 };
const wingNoStroke = (t, box, lim) => wingStrokeOff(t, box.x, box.y, box.w, box.h, lim);
const wingStrokeOff = (t, bx, by, bw, bh, lim) => {
  const c = document.createElement('canvas');
  c.width = bw;
  c.height = bh;
  const cx = c.getContext('2d');
  cx.drawImage(t, bx, by, bw, bh, 0, 0, bw, bh);
  const im = cx.getImageData(0, 0, bw, bh),
    d = im.data,
    W = bw,
    H = bh,
    R = 9; // the outline is about one art pixel (6 px) thick
  const op = (x, y) => x >= 0 && y >= 0 && x < W && y < H && d[(y * W + x) * 4 + 3] > 40,
    line = (x, y) => d[(y * W + x) * 4] + d[(y * W + x) * 4 + 1] + d[(y * W + x) * 4 + 2] < lim; // (near black)
  const out = new Uint8ClampedArray(d);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (!op(x, y) || !line(x, y)) continue;
      let best = 1e9,
        bi = -1;
      for (let dy = -R; dy <= R; dy++)
        for (let dx = -R; dx <= R; dx++) {
          const xx = x + dx,
            yy = y + dy;
          if (!op(xx, yy) || line(xx, yy)) continue;
          const dd = dx * dx + dy * dy;
          if (dd < best) (best = dd), (bi = (yy * W + xx) * 4);
        }
      if (bi >= 0) (out[(y * W + x) * 4] = d[bi]), (out[(y * W + x) * 4 + 1] = d[bi + 1]), (out[(y * W + x) * 4 + 2] = d[bi + 2]);
    }
  im.data.set(out);
  cx.putImageData(im, 0, 0);
  return c;
};
wearIcon = ((prev) =>
  function (id) {
    const w = WEAR_BY_ID[id];
    if (!w || !w.wings || w.iconImg || WEAR_ICON[id]) return prev(id);
    if (w.glowSrc && typeof cwEnsure === 'function') cwEnsure(id); // (the glowing crystal wings' picture is baked on demand)
    let src, sx0, sw, frames = 1, fw = 0;
    if (w.strip) {
      src = IMG[w.strip.img];
      if (!src || !src.width) return wingIconWait();
      frames = w.strip.frames || 1;
      fw = src.width / frames;
      sx0 = 0;
      sw = Math.round((fw * (59 - w.strip.x)) / w.strip.w); // the left half: up to the body centre
    } else if (w.art) {
      src = wearArt(w.art);
      if (!src || !src.width) return wingIconWait();
      fw = src.width;
      sx0 = 0;
      sw = Math.round(fw / 2);
    } else return prev(id);
    sw = Math.max(1, Math.min(sw, fw));
    const h = src.height,
      t = document.createElement('canvas');
    t.width = fw * frames;
    t.height = h;
    const tx = t.getContext('2d');
    tx.drawImage(src, 0, 0);
    let best = -1,
      box = null;
    for (let f = 0; f < frames; f++) {
      const d = tx.getImageData(f * fw + sx0, 0, sw, h).data;
      let n = 0,
        x0 = sw,
        x1 = -1,
        y0 = h,
        y1 = -1;
      for (let y = 0; y < h; y++)
        for (let x = 0; x < sw; x++)
          if (d[(y * sw + x) * 4 + 3] > 40) {
            n++;
            if (x < x0) x0 = x;
            if (x > x1) x1 = x;
            if (y < y0) y0 = y;
            if (y > y1) y1 = y;
          }
      if (n > best && x1 >= 0) (best = n), (box = { f, x: f * fw + sx0 + x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 });
    }
    if (!box) return prev(id);
    const c = document.createElement('canvas');
    c.width = c.height = 32;
    const x = c.getContext('2d'),
      k = 30 / Math.max(box.w, box.h);
    x.imageSmoothingEnabled = true;
    x.imageSmoothingQuality = 'high';
    let from = t,
      fx = box.x,
      fy = box.y;
    if (WING_NO_STROKE[id]) (from = wingNoStroke(t, box, WING_NO_STROKE[id])), (fx = 0), (fy = 0);
    x.drawImage(from, fx, fy, box.w, box.h, 16 - (box.w * k) / 2, 16 - (box.h * k) / 2, box.w * k, box.h * k);
    return (WEAR_ICON[id] = c);
  })(wearIcon);
// the glowing crystal wings' bag icon came from SHOP_ICON (crystalwings.js cwIcon: the whole pair): point it at the
// single wing too (null while its picture is not baked yet, as cwIcon did)
for (const w of WEAR)
  if (w.glowSrc && typeof SHOP_ICON !== 'undefined')
    SHOP_ICON[w.id] = () => {
      const c = wearIcon(w.id);
      return WEAR_ICON[w.id] ? c : null;
    };

// the worn wings too (owner, Dec 3 2026: "sa pag suot din dapat walang stroke same mo sa inventory"): once a picture is loaded
// it is swapped for the same picture without its outline (checked twice a second, whatever order the scripts load in)
const wingClean = {};
setInterval(() => {
  for (const id in WING_NO_STROKE) {
    const w = WEAR_BY_ID[id];
    const name = w && w.strip && w.strip.img,
      im = name && IMG[name];
    if (!im || !im.width || wingClean[name]) continue;
    wingClean[name] = 1;
    IMG[name] = wingStrokeOff(im, 0, 0, im.width, im.height, WING_NO_STROKE[id]);
    delete WEAR_ICON[id]; // (a bag icon made from the old picture is made again)
  }
}, 500);
