// Ivory Wings behaviour (owner, Dec 4 2026: "hindi nag aanimate automatic, kapag tumalon lang mag from 1 to 4 pero mag stay sa 4 frame
// pag baba ng ground tyaka babalik sa 1, tapos lagyan mo ng feather na nakakulay niyang wing").
// - On the ground the wings stay folded (frame 1). Leaving the ground (jump or fall) opens them 1 -> 4 (IVX.ms a frame) and they stay
//   on frame 4 while you are in the air; landing closes them 4 -> 1 the same way. On a Mannequin / in a preview (no `ground` flag) frame 4.
// - Reaching frame 4 (and a jump again in the air) throws cream feathers like the Gold Wing (gwxBurst, goldwingfx.js).
// - The 4 frames are cut out of the strip wings_ivory (frames 1 2 3 4 3 2) into IMG.wings_ivory_f0..3 once it is loaded.
// Loaded after goldwingfx.js.
// ===== ivorywingfx =====
const IVX = { ms: 65, fireFrame: 3 };
A.ivory_wing_feather = 'assets/items/ivory_wing_feather.png';
// the cream wings and their colour twins (owner, Dec 4 2026: "gawa ka ng dark, green, red at pink"): id -> picture strip, feather
const IVX_SETS = { ivory_wings: { pic: 'wings_ivory', feather: 'ivory_wing_feather' } };
for (const [k, nm] of [['dark', 'Dark'], ['green', 'Green'], ['red', 'Red'], ['pink', 'Pink']]) {
  const id = 'ivory_wings_' + k,
    base = WEAR_BY_ID.ivory_wings;
  A['ivory_wing_feather_' + k] = 'assets/items/ivory_wing_feather_' + k + '.png';
  IVX_SETS[id] = { pic: 'wings_ivory_' + k, feather: 'ivory_wing_feather_' + k };
  const w = { ...base, id, name: nm + ' Ivory Wings', strip: { ...base.strip, img: 'wings_ivory_' + k }, desc: base.desc.replace('cream', k) };
  WEAR.push(w);
  WEAR_BY_ID[id] = w;
  ITEMS[id] = { name: w.name, kind: 'clothing', slot: 'back', desc: w.desc + ' Wear it from your bag.', rarity: w.rarity };
}
// (Dec 4 2026: the APK took long to show the login page) the strips are NOT in the boot list (A): each is loaded the
// first time something needs it (worn, on a Mannequin, a bag icon)
function ivxNeed(pic) {
  let im = IMG[pic];
  if (!im) im = IMG[pic] = new Image();
  if (!im.src) {
    // once it is here, the bag icons made while it was missing (empty) are made again
    im.onload = () => {
      for (const [id, set] of Object.entries(IVX_SETS))
        if (set.pic === pic) {
          if (typeof ICON !== 'undefined') delete ICON[id];
          if (typeof WEAR_ICON !== 'undefined') delete WEAR_ICON[id];
          for (const cv of document.querySelectorAll('#grid canvas[data-icon="' + id + '"]')) delete cv.dataset.done; // (not reused by the bag)
        }
      if (typeof renderInv === 'function' && typeof $ === 'function' && $('inv') && !$('inv').hidden) renderInv();
    };
    im.src = 'assets/items/' + pic + '.png';
  }
  return im;
}
// and all of them quietly a while after the game has started (for bag icons, other players' wings)
window.addEventListener('load', () => setTimeout(() => Object.values(IVX_SETS).forEach((s) => ivxNeed(s.pic)), 8000));
for (const set of Object.values(IVX_SETS)) IMG[set.pic] = IMG[set.pic] || new Image();
wearIcon = ((prev) =>
  function (id, ...a) {
    if (IVX_SETS[id]) ivxNeed(IVX_SETS[id].pic);
    return prev(id, ...a);
  })(wearIcon);
const ivxState = new Map(); // who -> { air, t0, fired, land, fl, y, ty, vy }
const ivxDone = {};
setInterval(() => {
  for (const set of Object.values(IVX_SETS)) {
    const s = IMG[set.pic];
    if (ivxDone[set.pic] || !s || !s.width) continue;
    ivxDone[set.pic] = 1;
    const fw = s.width / 6;
    for (let f = 0; f < 4; f++) {
      const c = document.createElement('canvas');
      c.width = fw;
      c.height = s.height;
      c.getContext('2d').drawImage(s, f * fw, 0, fw, s.height, 0, 0, fw, s.height);
      IMG[set.pic + '_f' + f] = c;
    }
  }
}, 300);
drawWearStrip = ((prev) =>
  function (w, top, sc, dy, sx, part) {
    if (!w || !IVX_SETS[w.id]) return prev(w, top, sc, dy, sx, part);
    ivxNeed(IVX_SETS[w.id].pic);
    const c = gwxChar;
    let frame = IVX.fireFrame;
    if (c && typeof c.ground === 'boolean') {
      const who = c.id || c.name || 'me';
      let st = ivxState.get(who);
      if (!st) ivxState.set(who, (st = { air: false, t0: 0, fired: false, land: 0, fl: 0 }));
      const dt = st.ty ? (now - st.ty) / 1000 : 0,
        vy = dt > 0 && dt < 0.5 ? (c.y - st.y) / dt : 0,
        airJump = st.air && c.ground === false && vy < -150 && st.vy > vy + 220 && now - st.t0 > 250;
      if (dt > 0 || !st.ty) Object.assign(st, { y: c.y, ty: now, vy: dt > 0 ? vy : st.vy || 0 });
      if (airJump) st.fired = false; // another jump in the air: more feathers
      if (c.ground === false && !st.air) Object.assign(st, { air: true, t0: now, fired: false, land: 0 });
      else if (c.ground !== false && st.air) Object.assign(st, { air: false, land: now, fl: Math.min(3, Math.floor((now - st.t0) / IVX.ms)) });
      if (st.air) {
        frame = Math.min(3, Math.floor((now - st.t0) / IVX.ms));
        if (frame >= IVX.fireFrame && !st.fired) {
          st.fired = true;
          gwxBurst(c, sc, IVX_SETS[w.id].feather);
        }
      } else frame = st.land ? Math.max(0, st.fl - Math.floor((now - st.land) / IVX.ms)) : 0;
      if (ivxState.size > 200) ivxState.clear();
    }
    const img = IVX_SETS[w.id].pic + '_f' + frame;
    if (!IMG[img] || !IMG[img].width) return;
    return prev({ id: w.id, strip: { ...w.strip, img, frames: 1 } }, top, sc, dy, 1, part);
  })(drawWearStrip);
