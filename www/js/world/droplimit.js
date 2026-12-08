// Floating item limit warning (owner, Dec 8 2026: "dapat may warning sa system kung malapit na ma reach yung limit").
// While you are in a world, the number of floating drops is checked every DLIM.every ms: at DLIM.warn of MAX_DROPS
// (90%) a SYSTEM line in the chat (a toast when the chat can't be seen) says how many there are; at the limit itself a
// second one says that from now on the drops get packed into piles when the world saves (worlds.js savedDrops: nothing
// is lost). Each one shows once; it can show again after the count has gone back under DLIM.rearm (85%) or in
// another world.
// ===== droplimit =====
const DLIM = { every: 1500, warn: 0.9, rearm: 0.85 };
let dlimWorld = null,
  dlimLevel = 0; // 0 nothing shown, 1 the 90% warning shown, 2 the limit one shown
function dlimSay(msg) {
  if (!(typeof chatSys === 'function' && chatSys(msg))) toast(msg);
}
setInterval(() => {
  if (!inWorld || typeof drops === 'undefined' || typeof MAX_DROPS !== 'number') return;
  if (dlimWorld !== worldName) {
    dlimWorld = worldName;
    dlimLevel = 0;
  }
  const n = drops.length,
    fmt = (v) => v.toLocaleString('en-US');
  if (n < MAX_DROPS * DLIM.rearm) dlimLevel = 0;
  else if (n >= MAX_DROPS && dlimLevel < 2) {
    dlimLevel = 2;
    dlimSay('⚠ Floating item limit reached (' + fmt(n) + ' / ' + fmt(MAX_DROPS) + '). Items left floating will be packed together into piles. Pick some up!');
  } else if (n >= MAX_DROPS * DLIM.warn && dlimLevel < 1) {
    dlimLevel = 1;
    dlimSay('⚠ This world is almost full of floating items (' + fmt(n) + ' / ' + fmt(MAX_DROPS) + '). Pick some up soon.');
  }
}, DLIM.every);
