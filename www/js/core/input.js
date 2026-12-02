// Keyboard, mouse/touch and on-screen buttons.
// ===== input =====
const keys = {};
let ptr = { x: 0, y: 0, down: false, inside: false },
  actT = 0,
  actTile = null, // the tile the last click / repeat acted on (main.js: dragging to place)
  // (owner, Nov 22 2026 build p: "clicking fast spams the breaking: prevent it") when the last punch was (game ms):
  // a click never punches sooner than `hitGap()` after it (the same as holding the button), so tapping fast breaks no
  // faster than holding; a too-early click becomes the next punch when the gap is over, if the button is still down.
  // Placing blocks / seeds and the wrench are not held back.
  lastHitT = -1e9;
const hitGap = () => (typeof heldTool === 'function' && heldTool(hand) && heldTool(hand).rate) || 0.24;
const punchHand = () => !placingHand() && hand !== 'wrench';
// holding something that is placed (block, background, seed)
function placingHand() {
  const it = ITEMS[hand];
  return !!it && (it.kind === 'block' || it.kind === 'background' || it.kind === 'seed');
}
// act on every tile on the line from tile a to tile b (not a itself), in order
function dragPlace(a, b) {
  const sx = ptr.x,
    sy = ptr.y,
    n = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y));
  for (let k = 1; k <= n; k++) {
    const x = Math.round(a.x + ((b.x - a.x) * k) / n),
      y = Math.round(a.y + ((b.y - a.y) * k) / n);
    ptr.x = x * TS + TS / 2;
    ptr.y = y * TS + TS / 2;
    act();
    if (!ptr.down || !placingHand()) break; // a dialog opened or the stack ran out
  }
  ptr.x = sx;
  ptr.y = sy;
  actTile = b;
}
const $ = (id) => document.getElementById(id);
const cv = $('c');
// `let`: shadow.js points it at an off-screen canvas for a moment while a character is drawn
let g = cv.getContext('2d');
addEventListener('keydown', (e) => {
  if (!$('start').hidden) return;
  if (!$('wload').hidden) return e.preventDefault(); // a world is loading
  // typing in a text box (world name, player name) is not game input
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
  if (e.code === 'Escape') {
    if (!$('dlg').hidden) return closeDialog();
    if (!$('lockwin').hidden) return closeLockWin();
  }
  if (!$('worlds').hidden) {
    if (e.code === 'Escape') $('wstay').click();
    return;
  }
  // Enter (keyboard, desktop): opens the world chat with the cursor in the box (owner, Oct 26 2026); Enter in the
  // box sends (social.js openChat). Only when no other window or pop-up is open.
  if (e.key === 'Enter' || e.code === 'NumpadEnter') {
    e.preventDefault();
    if (e.repeat || !inWorld || doorTrip) return;
    if (['dlg', 'menu', 'shop', 'inv', 'pmenu', 'lockwin', 'trade', 'info', 'pop'].some((id) => $(id) && !$(id).hidden)) return;
    if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); // a focused button would click too
    openChat();
    return;
  }
  keys[e.code] = true;
  if (['Space', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'ArrowDown'].includes(e.code) && $('inv').hidden)
    e.preventDefault();
  // one press = one jump (owner, Oct 25 2026): the key repeating while held must not jump again on landing or use
  // the wings' air jump; a new press in the air still does
  if (['Space', 'KeyW', 'ArrowUp'].includes(e.code) && !e.repeat) P.buf = 0.12;
  if (e.code === 'KeyB') {
    e.preventDefault();
    toggleInv();
  }
  if (e.code === 'Escape') {
    if (!$('menu').hidden) closeMenu();
    else if (!$('pmenu').hidden) closePlayerMenu();
    else if (!$('info').hidden) $('info').hidden = true;
    else if (!$('pop').hidden) closePop();
    else if (!$('inv').hidden) toggleInv();
    else if ($('shop') && !$('shop').hidden) closeShop();
    // (owner, Nov 9 2026) nothing open: Esc opens the menu
    else if (inWorld && !doorTrip && !['dlg', 'shop', 'trade', 'lockwin', 'worlds'].some((id) => $(id) && !$(id).hidden)) openMenu();
  }
  if (/^Digit[0-9]$/.test(e.code)) {
    const k = (+e.code.slice(5) + 9) % 10; // keys 1..9 then 0 = slot 10
    selectSlot(k); // (an empty slot too: the bare fist)
  }
});
addEventListener('keyup', (e) => {
  keys[e.code] = false;
  if (['Space', 'KeyW', 'ArrowUp'].includes(e.code) && P.vy < 0 && !P.swimOut) P.vy *= 0.55; // (not the jump out of the water: physics.js)
});
addEventListener('blur', () => {
  for (const k in keys) keys[k] = false;
  ptr.down = false;
});
function toWorld(e) {
  const r = cv.getBoundingClientRect();
  const dpr = cv.width / r.width;
  return { x: ((e.clientX - r.left) * dpr) / Z + cam.x, y: ((e.clientY - r.top) * dpr) / Z + cam.y };
}
cv.addEventListener('pointerdown', (e) => {
  if (!$('inv').hidden) {
    toggleInv();
    return;
  }
  const w = toWorld(e);
  ptr = { ...w, down: true, inside: true };
  if ($('start').hidden) {
    const punch = punchHand(),
      wait = punch ? hitGap() - (now - lastHitT) / 1000 : 0;
    actTile = tileUnder();
    if (wait > 0) actT = wait; // too soon after the last punch (main.js punches when it is over, if still held)
    else {
      act();
      actT = 0.26;
      if (punch) lastHitT = now;
    }
  }
  cv.setPointerCapture(e.pointerId);
});
cv.addEventListener('pointermove', (e) => {
  const w = toWorld(e);
  ptr.x = w.x;
  ptr.y = w.y;
  ptr.inside = true;
});
cv.addEventListener('pointerup', () => (ptr.down = false));
cv.addEventListener('pointercancel', () => (ptr.down = false));
cv.addEventListener('pointerleave', () => {
  if (!ptr.down) ptr.inside = false;
});
cv.addEventListener('contextmenu', (e) => e.preventDefault());
function hold(id, code, jump) {
  const b = $(id);
  const on = (e) => {
    e.preventDefault();
    keys[code] = true;
    if (jump) P.buf = 0.12;
    b.classList.add('on');
  };
  const off = () => {
    keys[code] = false;
    b.classList.remove('on');
    if (jump && P.vy < 0) P.vy *= 0.55;
  };
  b.addEventListener('pointerdown', on);
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((t) => b.addEventListener(t, off));
}
hold('pl', 'ArrowLeft');
hold('pr', 'ArrowRight');
hold('pj', 'Space', true);
addEventListener(
  'touchstart',
  () => {
    document.body.classList.add('touch');
    if (typeof resize === 'function') resize(); // closer camera on phones ((Dec 2 2026 u) a touch while the page still loads came before render.js: "resize is not defined")
  },
  { once: true, passive: true },
);
