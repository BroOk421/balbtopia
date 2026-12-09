// Bound Blade (owner, Dec 9 2026: bigsword-3.aseprite, its three layers 'back', 'bandage', 'sword'; name by Claude):
// "yung idle niya mag animate from 1-7 pero mag stuck sa 7, tapos kapag mag break mag 8-12, tapos mag position na hawak
// ang sword, tapos iikot ikot na parang void cleaver" / "kapag idle naka show lang back at bandage ... after 12 mag show
// na yung sword then break break na; after 3 sec na di nag break babalik, mag hide yung sword at mag show yung back at
// bandage animate from 1-7 and stuck sa 7".
// - Put away (idle): the sword slung on his back ('back') with the bandage over it, behind the body; the bandage plays
//   his frames 1-7 (wrapping it) when it is put away and stays on 7. Arms free (it is not held up).
// - A break: the bandage plays 8-12 (coming off) on the back; after frame 12 the back picture is gone and the sword
//   ('sword', held_bound_blade.png) is held up in the back hand at 10 o'clock like the Void Cleaver (pxswords.js `back`,
//   `holdTurn`), and breaking swings that arm round like the Cleaver, with the Cleaver's effects in its colours
//   (vcbreak.js VCB_TOOLS.bound_blade).
// - 3 s (BOUND.holdMs) after the last break it is put away again: back + bandage 1-7.
// Pictures: art-source/items/bandsword_cut.py -> held_bound_blade.png, held_bound_blade_back.png (the sword on the back)
// and held_bound_blade_band.png (12 bandage frames in a row, the same box). Loaded after pxswords.js and vcbreak.js.
// Each character (yours, others', your twin, a mannequin) keeps its own state, keyed by its name / id / spot.
const BOUND_ID = 'bound_blade';
const BOUND = {
  at: [-15.83, -22.5], // the back / bandage pictures' top-left from the back shoulder, his file's px (he faces left)
  frameMs: 100, // each bandage frame (his file)
  wrapFrames: 7, // his frames 1-7: wrapping
  offFrames: 5, // his frames 8-12: coming off
  holdMs: 3000, // drawn this long after the last break
  forgetMs: 1500, // not drawn this long: its state is new again (put away from frame 1)
};
const BOUND_BACK = new Image(),
  BOUND_BAND = new Image();
BOUND_BACK.src = 'assets/items/held_bound_blade_back.png';
BOUND_BAND.src = 'assets/items/held_bound_blade_band.png';
const boundSt = new Map(); // key -> { hit (last break), out (its bandage started coming off), p, pt, seen }
// (you: P itself and the copies the renderer draws of you, your twin too -> 'me'; others: their id; a mannequin: its spot)
const boundKey = (c) => (c === P || (typeof pxIsMe === 'function' && pxIsMe(c)) ? 'me' : c.id || c.name || 'at:' + Math.round(c.x) + ',' + Math.round(c.y));
// { phase: 'wrap' | 'off' | 'out', band: bandage frame 0..11 }
function boundPhase(c) {
  const key = boundKey(c);
  let st = boundSt.get(key);
  if (!st || now - st.seen > BOUND.forgetMs) {
    // new: being put away, from frame 1
    st = { hit: now - BOUND.holdMs, out: -1e9, p: null, pt: 0, seen: now };
    boundSt.set(key, st);
  }
  st.seen = now;
  // a new swing (not placing): a punch we haven't counted (a new object, or its time went back)
  const pu = c.punch && !c.place ? c.punch : null;
  if (pu && (pu !== st.p || (pu.t || 0) < st.pt)) {
    if (now - st.hit >= BOUND.holdMs) st.out = now; // it was put away (or being put away): the bandage comes off first
    st.hit = now;
  }
  st.p = pu;
  st.pt = pu ? pu.t || 0 : 0;
  if (now - st.hit < BOUND.holdMs) {
    const off = Math.floor((now - st.out) / BOUND.frameMs);
    return off < BOUND.offFrames ? { phase: 'off', band: BOUND.wrapFrames + Math.max(0, off) } : { phase: 'out', band: -1 };
  }
  const w = Math.floor((now - st.hit - BOUND.holdMs) / BOUND.frameMs);
  return { phase: 'wrap', band: Math.min(BOUND.wrapFrames - 1, Math.max(0, w)) };
}
PXS[BOUND_ID].stowed = (c) => !!c && boundPhase(c).phase !== 'out';
// the sword on the back + the bandage frame, behind the body (called from the back sleeve: pxswords.js, rest.js, and
// display.js's mannequin)
PXS[BOUND_ID].stowArt = function (c, top, sc, dy) {
  if (!BOUND_BACK.complete || !BOUND_BACK.naturalWidth) return;
  const { band } = boundPhase(c),
    k = sc * Z,
    p = BLOCKY.px * k,
    w = BOUND_BACK.naturalWidth,
    h = BOUND_BACK.naturalHeight;
  g.save();
  g.translate((BLOCKY.back[0] - FR.w / 2) * k, top + (BLOCKY.back[1] + dy) * k);
  g.scale(-p, p); // his file faces left: mirrored, 1 unit = 1 sprite px
  g.translate(BOUND.at[0], BOUND.at[1]);
  g.imageSmoothingEnabled = false;
  g.drawImage(BOUND_BACK, 0, 0);
  if (band >= 0 && BOUND_BAND.complete && BOUND_BAND.naturalWidth) g.drawImage(BOUND_BAND, band * w, 0, w, h, 0, 0, w, h);
  g.restore();
};
// keep the map small: forget characters not drawn for a while
setInterval(() => {
  for (const [k, st] of boundSt) if (now - st.seen > 10000) boundSt.delete(k);
}, 15000);
// (owner, Dec 9 2026 later: "hindi muna mag break kapag click, tyaka mag break kapag tapos ng 8-12 na animation, tyaka
// lang lalabas yung effects at sword") put away, your click does NOT hit: it only starts the bandage coming off (8-12);
// clicks while it comes off do nothing; once it is drawn the clicks break as usual (with the effects). Only act()'s
// punches are held back (its startPunch: blocks, backgrounds, trees, players); doors, mannequins etc. before it still work.
// The 3 s count starts once it is drawn. (Others see it come off on your first real hit after it: no message for it.)
const BOUND_STOP = { boundStop: true };
let boundGate = false;
const boundMine = () => (typeof vcbHeldId === 'function' ? vcbHeldId() : hand) === BOUND_ID;
startPunch = ((prev) =>
  function (wx, wy, ...a) {
    if (boundGate && boundMine()) {
      const ph = boundPhase(P);
      if (ph.phase !== 'out') {
        if (ph.phase === 'wrap') {
          const st = boundSt.get(boundKey(P));
          st.out = now;
          st.hit = now + BOUND.offFrames * BOUND.frameMs; // drawn from then: the 3 s count from there
          const cx = P.x + P.w / 2;
          if (Number.isFinite(wx) && Math.abs(wx - cx) > 2 && !(typeof sittingNow === 'function' && sittingNow())) P.face = wx > cx ? 1 : -1;
        }
        throw BOUND_STOP;
      }
    }
    return prev(wx, wy, ...a);
  })(startPunch);
act = ((prev) =>
  function (...a) {
    const was = boundGate;
    boundGate = true;
    try {
      return prev.apply(this, a);
    } catch (e) {
      if (e !== BOUND_STOP) throw e;
    } finally {
      boundGate = was;
    }
  })(act);
