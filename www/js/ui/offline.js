// No connection page (owner, Dec 20 2026: "gawan mo nga ng page na kapag walang net o connection dun mapunta yung mga
// player").
// - A full-screen page over everything (below only the update box): the logo (owner, later: no character),
//   "NO CONNECTION", what to do, a TRY AGAIN button and "Waiting for connection...".
// - It shows when the device says it is offline (navigator.onLine false at start, or the 'offline' event) and when a
//   check of the server finds no way through. It goes away by itself once a check gets through again (the 'online'
//   event, every OFF_RETRY_MS while it shows, or TRY AGAIN); nothing else changes: the game is still behind it.
// - A check = one tiny request to the game's server (Supabase, any answer counts) or, without one, the site itself.
// ===== offline page =====
const OFF_RETRY_MS = 5000,
  OFF_CHECK_MS = 6000; // how long one check may take
let offOn = false,
  offTimer = 0;
const OFF = document.createElement('div');
OFF.id = 'offline';
OFF.hidden = true;
OFF.setAttribute('role', 'alertdialog');
OFF.setAttribute('aria-label', 'No connection');
OFF.innerHTML =
  '<div class="offcard">' +
  '<img class="offlogo" src="assets/icon/logo.webp" alt="BALBTOPIA" draggable="false">' +
    '<h2>NO CONNECTION</h2>' +
  '<p>Balbtopia needs the internet. Check your Wi-Fi or mobile data.<br>The game comes back by itself once you are online.</p>' +
  '<button type="button" class="btn" id="offRetry">Try again</button>' +
  '<small id="offState">Waiting for connection<span class="offdots"></span></small>' +
  '</div>';
document.body.appendChild(OFF);
{
  const st = document.createElement('style');
  st.textContent =
    '#offline{position:fixed;inset:0;z-index:100005;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;' +
    'background:radial-gradient(ellipse at 50% 35%,#2d63c4 0%,#173f8c 45%,#0b2257 100%);color:#fff;text-align:center}' +
    '#offline[hidden]{display:none}' +
    '#offline .offcard{display:flex;flex-direction:column;align-items:center;gap:10px;max-width:420px}' +
    '#offline .offlogo{width:min(260px,60vw);image-rendering:auto;filter:drop-shadow(0 4px 0 rgba(0,0,0,.35))}' +
    '#offline h2{margin:4px 0 0;font:16px var(--pixel,monospace);letter-spacing:2px;color:#ffd23f;text-shadow:0 2px 0 rgba(0,0,0,.5)}' +
    '#offline p{margin:0;font:500 14px Rubik,system-ui,sans-serif;line-height:1.45;color:#d6e4ff}' +
    '#offline .btn{margin-top:6px;min-width:160px}' +
    '#offline small{font:500 12px Rubik,system-ui,sans-serif;color:#9fb4dd}' +
    '#offline .offdots::after{content:"";animation:offDots 1.2s steps(4) infinite}' +
    '@keyframes offDots{0%{content:""}25%{content:"."}50%{content:".."}75%{content:"..."}}' +
    '@media (max-height:420px){#offline .offlogo{width:min(180px,40vw)}#offline .offcard{gap:6px}}';
  document.head.appendChild(st);
}
// can we reach the game's server? (any answer, even an error status, means the connection works)
async function offReach() {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;
  const url = typeof SUPABASE_URL === 'string' && SUPABASE_URL ? SUPABASE_URL.replace(/\/+$/, '') + '/auth/v1/health' : location.href.split('#')[0];
  const ctl = typeof AbortController === 'function' ? new AbortController() : null,
    t = setTimeout(() => ctl && ctl.abort(), OFF_CHECK_MS);
  try {
    await fetch(url, { method: 'GET', cache: 'no-store', mode: 'no-cors', signal: ctl ? ctl.signal : undefined });
    return true;
  } catch (e) {
    return false;
  } finally {
    clearTimeout(t);
  }
}
function offShow() {
  if (offOn) return;
  offOn = true;
  OFF.hidden = false;
  clearInterval(offTimer);
  offTimer = setInterval(offCheck, OFF_RETRY_MS);
}
function offHide() {
  if (!offOn) return;
  offOn = false;
  OFF.hidden = true;
  clearInterval(offTimer);
  if (typeof toast === 'function') toast('Back online!');
}
let offBusy = false;
async function offCheck() {
  if (offBusy) return;
  offBusy = true;
  const st = document.getElementById('offState');
  if (st && offOn) st.innerHTML = 'Checking<span class="offdots"></span>';
  const ok = await offReach();
  offBusy = false;
  if (ok) offHide();
  else {
    offShow();
    if (st) st.innerHTML = 'Waiting for connection<span class="offdots"></span>';
  }
}
document.getElementById('offRetry').onclick = () => offCheck();
addEventListener('offline', () => offShow());
addEventListener('online', () => offCheck());
// at start: the device already says offline
if (typeof navigator !== 'undefined' && navigator.onLine === false) offShow();
// (one real check shortly after start too: a Wi-Fi with no internet still says onLine)
setTimeout(offCheck, 2500);
