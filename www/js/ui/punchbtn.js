// Punch button (owner, Dec 12 2026: "add ka ng punch icon sa tabi ng jump sa mobile, tapos ang function nun pag punch 1
// tile lang abot kung san naka harap: kung left 1 tile lang sa left, at sa right naman 1 tile din").
// On a touch screen a round button with the fist (the same fist icon as the hotbar's punch slot, your skin) sits left
// of the Jump button. Pressing it PUNCHES the tile right next to you on the side you face (your middle's row: the tile
// at the height of your body), held = punches again at the punch rate, like holding a finger on that tile. It always
// punches with the empty hand (your worn weapon / tool, else the fist), even with a block, a seed or the Wrench picked:
// for that one punch the hand is the bare hand, then back to what was picked (the hotbar doesn't change).
// Loaded after ui.js (fistSprite / bareHand / act).
// ===== punch button =====
const PB_BTN = document.createElement('button');
PB_BTN.id = 'pp';
PB_BTN.setAttribute('aria-label', 'Punch the tile in front of you');
{
  const padR = document.querySelector('.pad.r'),
    jump = $('pj');
  if (padR) padR.insertBefore(PB_BTN, jump || null);
  const st = document.createElement('style');
  st.textContent = '#pp{display:flex;align-items:center;justify-content:center;padding:0}#pp canvas{width:34px;height:34px;image-rendering:pixelated;pointer-events:none}.pad.r{align-items:flex-end}';
  document.head.appendChild(st);
}
// the fist icon (redrawn when the skin changes)
let pbSkin = null;
function pbIcon() {
  if (typeof fistSprite !== 'function' || pbSkin === skin) return;
  const f = fistSprite(skin);
  if (!f || !f.width) return;
  pbSkin = skin;
  const c = document.createElement('canvas'),
    x = c.getContext('2d');
  c.width = c.height = 64;
  x.imageSmoothingEnabled = false;
  const k = f.k ? 3 : 4;
  x.drawImage(f, Math.floor((64 - f.width * k) / 2), Math.floor((64 - f.height * k) / 2), f.width * k, f.height * k);
  PB_BTN.innerHTML = '';
  PB_BTN.appendChild(c);
}
setInterval(pbIcon, 1000);
// the tile it hits: beside you on the side you face, at your middle's height
function pbTarget() {
  const tx = Math.floor((P.x + P.w / 2) / TS) + ((P.face || 1) > 0 ? 1 : -1),
    ty = Math.floor((P.y + P.h / 2) / TS);
  return { x: (tx + 0.5) * TS, y: (ty + 0.5) * TS };
}
let pbHeld = false,
  pbWait = 0,
  pbLast = 0;
function pbPunch() {
  if (!inWorld || !$('start').hidden || !$('inv').hidden) return;
  const t = pbTarget();
  ptr.x = t.x;
  ptr.y = t.y;
  ptr.inside = true;
  const keep = hand,
    fist = bareHand();
  hand = fist; // (a punch, whatever is picked)
  try {
    if (punchHand()) lastHitT = now;
    act();
  } finally {
    if (hand === fist) hand = keep; // (act may have changed it itself: then leave it)
  }
  pbWait = (typeof heldTool === 'function' && heldTool(fist) && heldTool(fist).rate) || 0.24;
}
function pbLoop(ts) {
  if (!pbHeld) return;
  const dt = Math.min(0.1, (ts - (pbLast || ts)) / 1000);
  pbLast = ts;
  pbWait -= dt;
  if (pbWait <= 0) pbPunch();
  requestAnimationFrame(pbLoop);
}
PB_BTN.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  PB_BTN.classList.add('on');
  pbHeld = true;
  pbLast = 0;
  // too soon after the last punch: wait for the rest of the gap
  const wait = hitGap() - (now - lastHitT) / 1000;
  pbWait = wait > 0 ? wait : 0;
  requestAnimationFrame(pbLoop);
});
for (const t of ['pointerup', 'pointerleave', 'pointercancel'])
  PB_BTN.addEventListener(t, () => {
    pbHeld = false;
    PB_BTN.classList.remove('on');
  });
