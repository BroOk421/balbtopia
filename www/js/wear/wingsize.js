// Smaller wings (owner, Dec 1 2026: "yung mga wings nga liitan mo na lang yung size wag lang lalagpas yung ilalim ng
// wings sa mismong paa ng character sumasayad kasi lahat e pwera lang sa maliliit na wing").
// Every pair of wings but the tiny ones is drawn smaller, scaled round their own TOP (the middle of the body, at the
// wings' highest drawn pixel: shrinking round the shoulders made them tiny, hidden behind the body), just enough that
// the lowest drawn pixel of the folded wings ends WING_FIT.bottom frame px down (above the feet, row 213), and at least
// WING_FIT.min smaller. The highest / lowest pixels are measured from the picture itself (its frames' alpha, once
// loaded), so empty rows in a strip don't count.
// The spread pictures in the air (wingsopen.js / crystalwings.js) and the glowing copies get the same scale, since they
// are drawn inside drawWearStrip too. Loaded after backfit.js (its wrapper is outside backfit's, so the root and the
// lowest pixel are where backfit puts them).
// ===== wingsize =====
const WING_FIT = {
  bottom: 200, // frame px: the folded wings' lowest pixel at most here (feet: BACKFIT.feet 213)
  min: 0.92, // never bigger than this (owner: "liitan mo")
  skip: /^(tiny_|ivory_wings)/, // the tiny wings stay as they are; the Ivory Wings (Dec 4 2026) were sized by the owner without this file
};
const WING_LOW = {}; // strip img -> [highest, lowest] drawn rows as shares of the picture's height (0-1)
function wingLow(s) {
  if (s.img in WING_LOW) return WING_LOW[s.img];
  const im = IMG[s.img];
  if (!im || !im.width) return null;
  try {
    const c = document.createElement('canvas');
    c.width = im.width;
    c.height = im.height;
    const x = c.getContext('2d');
    x.drawImage(im, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height).data;
    let hi = -1,
      lo = -1;
    for (let j = 0; j < c.height; j++)
      for (let i = 0; i < c.width; i++)
        if (d[(j * c.width + i) * 4 + 3] > 24) {
          if (hi < 0) hi = j;
          lo = j;
          break;
        }
    return (WING_LOW[s.img] = hi < 0 ? [0, 1] : [hi / c.height, (lo + 1) / c.height]);
  } catch (e) {
    return (WING_LOW[s.img] = [0, 1]);
  }
}
// these wings' place, frame px down the body frame as backfit.js draws them: [top, bottom] of the drawn pixels
function wingSpan(w) {
  const s = w.strip,
    m = wingLow(s);
  if (!m) return null;
  const lift = typeof bfLift === 'function' ? bfLift(w.id) : 0,
    drop = typeof BACKFIT !== 'undefined' ? BACKFIT.drop : 0,
    gy = s.growY || s.grow || 1;
  return [s.y + s.h * m[0] * gy + drop - lift, s.y + s.h * m[1] * gy + drop - lift];
}
// the scale for these wings (1 = as before)
function wingScale(w) {
  if (!w || !w.wings || !w.strip || WING_FIT.skip.test(w.id)) return 1;
  const sp = wingSpan(w);
  if (!sp) return WING_FIT.min;
  const [t, b] = sp;
  if (b <= t) return WING_FIT.min;
  return Math.max(0.6, Math.min(WING_FIT.min, (WING_FIT.bottom - t) / (b - t)));
}
drawWearStrip = ((prev) =>
  function (w, top, sc, dy, ...a) {
    const f = wingScale(w);
    if (f >= 0.999) return prev(w, top, sc, dy, ...a);
    const sp = wingSpan(w),
      ry = top + ((sp ? sp[0] : 0) + (dy || 0)) * sc * Z; // (round their top)
    g.save();
    try {
      g.translate(0, ry);
      g.scale(f, f);
      g.translate(0, -ry);
      return prev(w, top, sc, dy, ...a);
    } finally {
      g.restore();
    }
  })(drawWearStrip);
// wings drawn by code, not from a strip picture (the Golden Wings: art/wear_face_back.js): a fixed scale round a top
// line measured on the screen (frame px), so they end above the feet like the others
const WING_CODE_FIT = { golden_wings: { f: 0.84, top: 40 } };
drawWearArt = ((prev) =>
  function (id, top, sc, dy, ...a) {
    const fit = WING_CODE_FIT[id];
    if (!fit) return prev(id, top, sc, dy, ...a);
    const ry = top + (fit.top + (dy || 0)) * sc * Z;
    g.save();
    try {
      g.translate(0, ry);
      g.scale(fit.f, fit.f);
      g.translate(0, -ry);
      return prev(id, top, sc, dy, ...a);
    } finally {
      g.restore();
    }
  })(drawWearArt);
