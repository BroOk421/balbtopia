// Banned page (owner, Dec 25 2026: "gawan mo nga ng mas ok na alert dapat sa screen wag sa console tapos dapat
// makapag log in pa yung character pero sa ibang page na siya kapag banned tapos dapat may duration").
// A banned account (GM /gban, schema.sql bans + gm_ban_for) still logs in, but instead of the game it gets this
// full-screen page: who, why, how long (permanent or a countdown to the end date), and a Log Out button.
// Shown by auth.js signInOnline (at login) and net.js banCheck (banned while playing). When a timed ban runs
// out, the page offers Play again (a reload: the server no longer counts the ban).
(() => {
  const css = document.createElement('style');
  css.textContent = `
#banPage{position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;padding:16px;
  background:radial-gradient(ellipse at center,#2a0a10 0%,#0b0306 75%);font-family:var(--pixel,monospace);color:#f3e6e8}
#banPage .bp{width:min(420px,100%);background:#14070b;border:3px solid #7a1622;border-radius:10px;
  box-shadow:0 0 0 3px #000,0 0 40px #ff2a3a44;overflow:hidden;text-align:center}
#banPage .bph{background:#7a1622;padding:14px 10px 12px;font-size:22px;letter-spacing:2px;color:#fff;text-shadow:2px 2px 0 #000}
#banPage .bpi{font-size:44px;line-height:1;margin:18px 0 4px;color:#ff4a5a;text-shadow:0 0 14px #ff2a3a88}
#banPage .bpn{font-size:18px;color:#fff;margin:4px 12px 14px;word-break:break-all}
#banPage dl{margin:0 18px 16px;text-align:left;font-size:14px}
#banPage dt{color:#c98a92;font-size:11px;letter-spacing:1px;margin-top:10px}
#banPage dd{margin:2px 0 0;color:#fff;word-break:break-word}
#banPage dd.bpt{color:#ffcf4a;font-size:16px}
#banPage .bpnote{font-size:11px;color:#a8868b;margin:0 18px 16px;line-height:1.5}
#banPage .bpb{display:flex;gap:8px;padding:0 18px 18px}
#banPage button{flex:1;font:inherit;font-size:15px;padding:11px 8px;border-radius:6px;border:2px solid #000;cursor:pointer;
  background:#3a1a20;color:#fff}
#banPage button.go{background:#2f8a3a}
#banPage button[hidden]{display:none}
.gbopts{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:4px 0 10px}
.gbopt{display:flex;align-items:center;gap:6px;padding:8px;border-radius:6px;background:rgba(0,0,0,.25);cursor:pointer}
.gbopt input{accent-color:#e0414f}
.gbopt:has(input:checked){background:#7a1622;color:#fff}`;
  document.head.appendChild(css);
})();

let banTick = 0;
// "3 years 41 days", "5 h 12 min" ...: the time left until the moment `until` (ms); whole years by the calendar
function banLeft(until) {
  const now = new Date();
  let y = new Date(until).getFullYear() - now.getFullYear();
  const back = (n) => {
    const d = new Date(until);
    d.setFullYear(d.getFullYear() - n);
    return d.getTime();
  };
  while (y > 0 && back(y) < now.getTime()) y--;
  let s = Math.max(0, Math.floor(((y ? back(y) : until) - now.getTime()) / 1000));
  const d = Math.floor(s / 86400);
  s -= d * 86400;
  const h = Math.floor(s / 3600),
    m = Math.floor((s % 3600) / 60),
    sec = s % 60;
  if (y) return y + (y > 1 ? ' years' : ' year') + (d ? ' ' + d + (d === 1 ? ' day' : ' days') : '');
  if (d) return d + (d === 1 ? ' day ' : ' days ') + h + ' h';
  if (h) return h + ' h ' + m + ' min';
  return m + ' min ' + sec + ' s';
}
function showBanPage(ban) {
  ban = ban || {};
  let el = document.getElementById('banPage');
  if (!el) {
    el = document.createElement('div');
    el.id = 'banPage';
    document.body.appendChild(el);
  }
  const until = ban.until ? Date.parse(ban.until) : 0,
    day = (t) => new Date(t).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }),
    e = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]),
    name = (typeof Net !== 'undefined' && Net.me && Net.me.name) || (typeof playerName !== 'undefined' ? playerName : '') || '';
  el.innerHTML = `<div class="bp" role="alertdialog" aria-labelledby="bpH">
    <div class="bph" id="bpH">ACCOUNT BANNED</div>
    <div class="bpi">&#9940;</div>
    <div class="bpn">${e(name)}</div>
    <dl>
      <dt>REASON</dt><dd>${e(ban.reason || 'Breaking the game rules')}</dd>
      <dt>DURATION</dt><dd class="bpt" id="bpLeft">${until ? '' : 'Permanent'}</dd>
      ${until ? `<dt>ENDS ON</dt><dd>${e(day(until))}</dd>` : ''}
      ${ban.at ? `<dt>BANNED ON</dt><dd>${e(day(Date.parse(ban.at)))}</dd>` : ''}
    </dl>
    <p class="bpnote">${until ? 'You can play again when the ban ends.' : 'This ban does not end.'} If you think this is a mistake, contact a GM.</p>
    <div class="bpb"><button type="button" id="bpOut">Log Out</button><button type="button" class="go" id="bpGo" hidden>Play again</button></div>
  </div>`;
  // the game underneath gets no keys or clicks
  try {
    for (const k in keys) keys[k] = false;
  } catch (x) {}
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  clearInterval(banTick);
  const tick = () => {
    if (!until) return;
    const left = until - Date.now(),
      box = document.getElementById('bpLeft');
    if (box) box.textContent = left > 0 ? banLeft(until) + ' left' : 'Ended';
    if (left <= 0) {
      clearInterval(banTick);
      document.getElementById('bpGo').hidden = false;
    }
  };
  tick();
  if (until) banTick = setInterval(tick, 1000);
  document.getElementById('bpOut').onclick = async () => {
    try {
      if (typeof Net !== 'undefined') await Net.signOut();
    } catch (x) {}
    location.reload();
  };
  document.getElementById('bpGo').onclick = () => location.reload();
}
// keys typed while the page is up stay out of the game
addEventListener(
  'keydown',
  (ev) => {
    if (document.getElementById('banPage')) ev.stopImmediatePropagation();
  },
  true,
);
