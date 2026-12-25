// GM badge in the flag slot (owner, Dec 25 2026: "lagyan mo nga ng GM yung lalagyan ng flag kapag gm na nag
// aanimation na 3d"). A GM's name tag (GM_USERS, config.js) has the letters G and M where the country flag goes,
// gold, each turning round on its own with its thickness showing. The name is drawn with no flag (so render.js's
// name tag cache is untouched), moved right by the slot, and the letters are drawn in the slot each frame.
// Loaded after render/seasonnature.js (every drawNameTag swap elsewhere saves and puts back the global at call time).
// ===== GM badge =====
// (owner, same night: "pangit, dapat magkahiwalay na letter, walang box") two loose gold letters, G and M, each
// turning on its own (a little apart, like a wave), with their thickness showing: no plate, no dark box
// (build f: "di lumilitaw yung badge") who is a GM comes from the SERVER (schema.sql gm_list, the gms table, the same
// list isGM() trusts online), not only from GM_USERS; your own tag also asks isGM()
let GMB_LIST = [],
  gmbAsked = 0;
function gmbFetch() {
  if (gmbAsked && Date.now() - gmbAsked < 300000) return; // every 5 min at most
  gmbAsked = Date.now();
  try {
    if (!(Net.online && Net.me && Net.rpc)) return void (gmbAsked = 0);
    Net.rpc('gm_list').then((r) => {
      if (r && !r.error && Array.isArray(r.data)) GMB_LIST = r.data.map((n) => String(n).toLowerCase());
    });
  } catch (e) {
    gmbAsked = 0;
  }
}
const gmbName = (n) => {
  if (!n) return false;
  const l = String(n).toLowerCase();
  gmbFetch();
  try {
    if (typeof playerName !== 'undefined' && l === String(playerName).toLowerCase() && typeof isGM === 'function' && isGM()) return true;
  } catch (e) {}
  return GMB_LIST.includes(l) || (typeof GM_USERS !== 'undefined' && GM_USERS.some((g) => g.toLowerCase() === l));
};
const GMB_GLYPH = {
  G: ['.###.', '#...#', '#....', '#.###', '#...#', '#...#', '.###.'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
};
const GMB_PICS = {};
// a letter on a 7 x 9 grid (1 px outline round it): face = gold with a light top and darker bottom; side = the depth
function gmbLetter(ch, side) {
  const k = ch + (side ? 's' : 'f');
  if (GMB_PICS[k]) return GMB_PICS[k];
  const rows = GMB_GLYPH[ch],
    c = document.createElement('canvas');
  c.width = 7;
  c.height = 9;
  const x = c.getContext('2d'),
    on = (i, j) => j >= 0 && j < 7 && i >= 0 && i < 5 && rows[j][i] === '#';
  for (let j = -1; j <= 7; j++)
    for (let i = -1; i <= 5; i++) {
      let col = null;
      if (on(i, j)) col = side ? (j < 3 ? '#b8740e' : '#8a5208') : j < 2 ? '#fff1a0' : j < 5 ? '#ffcf3a' : '#e09a1c';
      else if (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1)) col = side ? '#3a2204' : '#4a2c06';
      if (col) {
        x.fillStyle = col;
        x.fillRect(i + 1, j + 1, 1, 1);
      }
    }
  return (GMB_PICS[k] = c);
}
// the GM slot: wider than a flag (two letters), no dark box; the name is drawn with no flag, moved right by it
const gmbSlot = () => {
  const fh = Math.round(3.4 * Z);
  return { fh, fw: Math.round(fh * 2.2), gap: Math.round(1.6 * Z) };
};
// the two turning letters in the slot (fx, fy, fw, fh)
function gmbDraw(fx, fy, fw, fh) {
  const t = performance.now() / 1000,
    lh = Math.round(fh * 1.25), // a bit taller than the flag
    lw = Math.round((lh * 7) / 9),
    y0 = Math.round(fy + fh - lh + Math.max(1, Math.round(0.2 * Z))),
    step = fw / 2;
  g.save();
  g.imageSmoothingEnabled = false;
  ['G', 'M'].forEach((ch, n) => {
    const a = t * 2.4 - n * 0.7, // each its own turn, M a little behind G
      co = Math.cos(a),
      si = Math.sin(a),
      w = Math.max(1, Math.round(lw * Math.abs(co))),
      depth = Math.round(lw * 0.3 * Math.abs(si)), // how much of its thickness shows
      cx = fx + step * n + step / 2,
      bob = Math.round(Math.sin(t * 3 - n * 1.2) * 0.35 * Z),
      left = Math.round(cx - w / 2),
      dir = si >= 0 ? 1 : -1;
    // the thickness: copies of the dark side stepping out behind the face
    for (let d = depth; d >= 1; d--) g.drawImage(gmbLetter(ch, true), left - dir * d, y0 + bob, w, lh);
    g.drawImage(gmbLetter(ch, false), left, y0 + bob, w, lh);
    if (co < 0) {
      // its back: a little darker
      g.globalAlpha = 0.25;
      g.drawImage(gmbLetter(ch, true), left, y0 + bob, w, lh);
      g.globalAlpha = 1;
    }
  });
  g.restore();
}
drawNameTag = ((prev) =>
  function (name, x, y, flag, ...rest) {
    if (!gmbName(name)) return prev(name, x, y, flag, ...rest);
    const { fh, fw, gap } = gmbSlot(),
      w = prev(name, x + (fw + gap) / 2, y, null, ...rest);
    if (!w) return w;
    const total = w + fw + gap;
    gmbDraw(Math.round(x - total / 2), Math.round(y - 0.3 * Z - fh), fw, fh);
    return total;
  })(drawNameTag);
// (shadow.js) the tag's width must count the GM slot too
if (typeof tagWidthOnly === 'function')
  tagWidthOnly = ((prev) =>
    function (name, flag) {
      if (!gmbName(name)) return prev(name, flag);
      const { fw, gap } = gmbSlot();
      return prev(name, null) + fw + gap;
    })(tagWidthOnly);
