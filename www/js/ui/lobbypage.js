// The LANDING PAGE instead of the lobby (owner, Dec 13 2026: "baguhin mo na nga yung lobby, gawin mo na lang na parang
// loading page sa landing page, nakapaloob is search bar para sa world, tapos listing ng worlds na may mga player,
// world mo, tapos searches at recent world"). Whenever you are in the LOBBY (after logging in, GO HOME, leaving a world...) a
// full-screen page in the loading screen's style covers the game: the logo, a SEARCH bar (type a world name: what
// matches shows below, Enter / GO = go there or make it), then the lists:
//   - SEARCH RESULTS (while typing): "go to NAME" first (new world / its price), then known and saved worlds that
//     start with / contain it (the server's worlds table: Net.searchWorlds).
//   - ACTIVE WORLDS: worlds with players now (server world_counts), most players first, with the count.
//   - (Dec 13 2026: MY WORLDS and SEARCHES taken off; ACTIVE is now RECOMMENDED: LP_PICK at random, new each visit)
//   - RECENT: the worlds you went into (worldgrid.js wgRecent).
// The hub ("home") is still there underneath (every system that sends you "home" still works); the page only hides
// it. (Dec 13 2026 o: the hub is a private room with an internal name, lobby.js; "LOBBY" is an ordinary world now.)
// Only the Menu button shows above it (the other buttons only in a world), pop-ups open above it, the world LOADING
// box shows above it while a world loads. (The GM's "Open LOBBY world" link: removed, Dec 13 2026 o.) Loaded right before main.js (after worldgrid.js / news.js). (Not landing.js: that one
// hides the buttons while the log in pop-up shows, body.landing; this page uses body.lobbypage.)
// ===== lobbypage =====
const LP_ACTIVE_MAX = 40,
  LP_PICK = 4, // (Dec 13 2026) worlds shown in each list: one row
  lpShuffle = (a) => {
    const b = a.slice();
    for (let i = b.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [b[i], b[j]] = [b[j], b[i]];
    }
    return b;
  },
  LP_SEARCH_MAX = 6,
  LP_REFRESH_MS = 10000;
let lpPickRec = null, // this showing's RECOMMENDED pick (new every time the page comes up)
  lpOn = false,
  lpQ = '',
  lpFound = [], // the server's answer for lpQ
  lpFoundQ = '',
  lpTimer = 0,
  lpLast = 0;
{
  const el = document.createElement('div');
  el.id = 'lobbyPage';
  el.hidden = true;
  el.innerHTML =
    '<div class="bglow" aria-hidden="true">' +
    '<i></i>'.repeat(9) +
    '</div><div class="lpin">' +
    '<h1><img src="assets/icon/logo.webp" alt="BALBTOPIA" draggable="false" /></h1>' +
    '<form id="lpForm" autocomplete="off"><input id="lpQ" maxlength="16" placeholder="Search or make a world" spellcheck="false" autocapitalize="characters" />' +
    '<button type="submit" class="btn" id="lpGo">GO</button></form>' +
    '<p id="lpErr"></p><div id="lpLists"></div>' +
    '</div>';
  $('wrap').appendChild(el);
}
const lpHidden = (n) => typeof worldHidden === 'function' && worldHidden(n);
const lpCount = (n) => (typeof Net !== 'undefined' && Net.worldCounts && Net.worldCounts.get(n)) || 0;
const lpMine = () =>
  (typeof myLockedWorlds === 'function' ? myLockedWorlds() : []).map((w) => String(w.name).toUpperCase()).filter((n) => n !== LOBBY_WORLD && !lpHidden(n));
function lpActive() {
  if (typeof Net === 'undefined' || !Net.worldCounts) return [];
  return [...Net.worldCounts]
    .map(([w, n]) => [String(w).toUpperCase(), n])
    .filter(([w, n]) => n > 0 && w && w !== LOBBY_WORLD && !lpHidden(w))
    .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))
    .slice(0, LP_ACTIVE_MAX)
    .map(([w]) => w);
}
// your searches (newest first)
function lpSearches() {
  try {
    const a = JSON.parse(localStorage.getItem('lpSearches') || '[]');
    return Array.isArray(a) ? a.filter((n) => typeof n === 'string' && /^[A-Z0-9]{1,16}$/.test(n) && !lpHidden(n)) : [];
  } catch (e) {
    return [];
  }
}
function lpRemember(n) {
  try {
    localStorage.setItem('lpSearches', JSON.stringify([n, ...lpSearches().filter((x) => x !== n)].slice(0, LP_SEARCH_MAX)));
  } catch (e) {}
}
function lpCard(n, extra = '') {
  const k = lpCount(n),
    mine = lpMine().includes(n);
  return (
    `<button type="button" class="lpw${mine ? ' mine' : ''}${extra}" data-w="${n}"><span class="wn">${n}</span>` +
    (k ? `<span class="wlive" title="${k} here">${k}</span>` : '') +
    '</button>'
  );
}
function lpSection(title, names, empty) {
  return `<section><p class="lph">${title}</p>${names.length ? `<div class="lpgrid">${names.map((n) => lpCard(n)).join('')}</div>` : `<p class="lpempty">${empty}</p>`}</section>`;
}
function lpRender() {
  const box = $('lpLists');
  if (!box) return;
  const q = lpQ;
  let html = '';
  if (q) {
    // SEARCH RESULTS: go there first, then every world we know of that has q in its name
    const known = new Set([...lpActive(), ...lpMine(), ...(typeof wgRecent !== 'undefined' ? wgRecent : []), ...(typeof listWorlds === 'function' ? listWorlds().map((w) => w.name) : []), ...(lpFoundQ === q ? lpFound.map((w) => w.name) : [])]);
    const hits = [...known].filter((n) => n && n !== LOBBY_WORLD && n !== q && n.includes(q) && !lpHidden(n)).sort((a, b) => (b.startsWith(q) - a.startsWith(q)) || lpCount(b) - lpCount(a) || (a < b ? -1 : 1));
    const exists = known.has(q),
      price = !exists && typeof worldNamePrice === 'function' && !isGM() ? worldNamePrice(q) : 0,
      label = exists ? 'Go to world' : price ? (typeof wnpGold === 'function' ? wnpGold(price) : price.toLocaleString()) + ' gold' : 'New world';
    const go = q === LOBBY_WORLD || lpHidden(q) ? '' : `<button type="button" class="lpw lpgo" data-w="${q}"><span class="wn">${q}</span><span class="lpt">${label}</span>${lpCount(q) ? `<span class="wlive">${lpCount(q)}</span>` : ''}</button>`;
    html += `<section><p class="lph">SEARCH RESULTS</p>${go}${hits.length ? `<div class="lpgrid">${hits.slice(0, LP_PICK * 2).map((n) => lpCard(n)).join('')}</div>` : lpFoundQ === q ? '' : '<p class="lpempty">Searching...</p>'}</section>`;
  } else {
    // (owner, Dec 13 2026: "yung own world wag mo na lagay ... naka list na lang don is yung recommended at recent
    // visit, limit lang ... kada pasok sa world at pag labas nag-rarandom ... fit sa mobile, ayoko may scroll bar")
    // RECOMMENDED: LP_PICK worlds with players now, picked at random each time the page comes up (lpPickRec); RECENT
    // VISITS: your last LP_PICK worlds. (MY WORLDS / SEARCHES are no longer shown.)
    const live = lpActive();
    if (!lpPickRec || !lpPickRec.length || lpPickRec.some((n) => !live.includes(n))) lpPickRec = lpShuffle(live).slice(0, LP_PICK);
    html += lpSection('RECOMMENDED WORLDS', lpPickRec, 'No one is playing in a world right now. Make one!');
    const rec = (typeof wgRecent !== 'undefined' ? wgRecent : []).filter((n) => !lpHidden(n)).slice(0, LP_PICK);
    html += lpSection('RECENT VISITS', rec, 'The worlds you go to show up here.');
  }
  box.innerHTML = html;
  // (a world picked from the search results counts as a search too)
  box.querySelectorAll('[data-w]').forEach((b) => (b.onclick = () => lpGo(b.dataset.w, !!q)));
}
function lpGo(raw, typed) {
  const n = String(raw || '').toUpperCase().trim();
  $('lpErr').textContent = '';
  if (!/^[A-Z0-9]{1,16}$/.test(n)) return ($('lpErr').textContent = 'Use 1 to 16 letters or numbers, no spaces.');
  if (n === LOBBY_WORLD) return;
  if (typeof entering !== 'undefined' && entering) return;
  if (typed) lpRemember(n);
  goWorld(n);
}
// keep the lists fresh while the page is up: players per world, your locked worlds
async function lpRefresh() {
  lpLast = Date.now();
  try {
    if (typeof Net !== 'undefined' && Net.online) {
      const c = Net.worldCountsNow ? await Net.worldCountsNow() : null;
      if (c) Net.worldCounts = new Map(c.map((r) => [r.world.toUpperCase(), r.n]));
      if (Net.refreshOwnWorlds) await Net.refreshOwnWorlds();
    }
  } catch (e) {
    console.error('lobby page', e);
  }
  if (lpOn) lpRender();
}
function lpSearch() {
  const q = lpQ;
  clearTimeout(lpTimer);
  if (!q || typeof Net === 'undefined' || !Net.searchWorlds) return;
  lpTimer = setTimeout(async () => {
    const r = await Net.searchWorlds(q);
    if (q !== lpQ) return;
    lpFound = r;
    lpFoundQ = q;
    lpRender();
  }, 250);
}
$('lpQ').addEventListener('input', () => {
  const inp = $('lpQ'),
    v = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16);
  if (inp.value !== v) inp.value = v;
  lpQ = v;
  $('lpErr').textContent = '';
  if (typeof Net === 'undefined' || !Net.online) lpFoundQ = v; // offline: only what we know
  lpRender();
  lpSearch();
});
// the game's keys must not move the (hidden) player while typing here
$('lpQ').addEventListener('keydown', (e) => e.stopPropagation());
$('lpForm').addEventListener('submit', (e) => {
  e.preventDefault();
  lpGo($('lpQ').value, true);
});
function lpShow(on) {
  if (on === lpOn) return;
  lpOn = on;
  $('lobbyPage').hidden = !on;
  document.body.classList.toggle('lobbypage', on);
  if (on) {
    lpPickRec = null; // a new random RECOMMENDED pick each time you land here
    $('lpQ').value = lpQ = '';
    $('lpErr').textContent = '';
    lpRender();
    lpRefresh();
  } else if (document.activeElement === $('lpQ')) $('lpQ').blur();
}
// on whenever you are in the LOBBY (not while a world is loading over it, not before logging in)
setInterval(() => {
  const lobby = typeof inLobby === 'function' && inLobby() && !document.body.classList.contains('booting');
  lpShow(lobby);
  if (lpOn && Date.now() - lpLast > LP_REFRESH_MS) lpRefresh();
}, 250);
{
  const st = document.createElement('style');
  st.textContent = [
    // the loading screen's look (style.css #boot), under the pop-ups (z 3+) and the top-right buttons
    '#lobbyPage{position:absolute;inset:0;z-index:2;overflow-y:auto;overflow-x:hidden;display:flex;justify-content:center;' +
      'background:radial-gradient(ellipse 70% 60% at 50% 42%,#2f6fc4 0%,#1d4a92 38%,#11285c 72%,#0a1638 100%)}',
    '#lobbyPage[hidden]{display:none}',
    'body.lobbypage .topr{z-index:3}',
    // (owner, Dec 13 2026: "dapat menu lang makikita ... yung mga buttons dun lang makikita sa game pagkapasok ng
    // worlds") on this page only the Menu button: the left HUD (profile, guide, quests, gifts ...) and every other
    // top-right button are hidden (still there in a world)
    'body.lobbypage #hudLeft,body.lobbypage .pcard,body.lobbypage #gHandle{display:none !important}',
    'body.lobbypage .topr *{visibility:hidden !important;pointer-events:none !important}',
    'body.lobbypage .topr #burger,body.lobbypage .topr #burger *{visibility:visible !important;pointer-events:auto !important}',
    'body.lobbypage #hotbar,body.lobbypage #bag,body.lobbypage .pad,body.lobbypage .gchat,body.lobbypage .wname,body.lobbypage .coords{display:none !important}',
    '#lobbyPage .bglow{position:fixed;inset:0;pointer-events:none}',
    '#lobbyPage .bglow i{position:absolute;border-radius:50%;filter:blur(6px);opacity:.22;background:radial-gradient(circle,rgba(170,220,255,.9),rgba(120,180,255,0) 70%);animation:bGlow 14s ease-in-out infinite alternate}',
    '#lobbyPage .bglow i:nth-child(1){width:180px;height:180px;left:6%;top:12%;animation-duration:16s}',
    '#lobbyPage .bglow i:nth-child(2){width:90px;height:90px;left:22%;top:62%;animation-duration:11s;animation-delay:-3s}',
    '#lobbyPage .bglow i:nth-child(3){width:240px;height:240px;left:70%;top:6%;opacity:.16;animation-duration:19s}',
    '#lobbyPage .bglow i:nth-child(4){width:70px;height:70px;left:84%;top:55%;animation-duration:9s;animation-delay:-5s}',
    '#lobbyPage .bglow i:nth-child(5){width:130px;height:130px;left:44%;top:70%;opacity:.14;animation-duration:15s;animation-delay:-8s}',
    '#lobbyPage .bglow i:nth-child(6){width:50px;height:50px;left:36%;top:18%;animation-duration:8s;animation-delay:-2s;background:radial-gradient(circle,rgba(255,220,140,.9),rgba(255,200,120,0) 70%)}',
    '#lobbyPage .bglow i:nth-child(7){width:60px;height:60px;left:60%;top:40%;animation-duration:10s;animation-delay:-6s;background:radial-gradient(circle,rgba(200,160,255,.9),rgba(180,140,255,0) 70%)}',
    '#lobbyPage .bglow i:nth-child(8){width:110px;height:110px;left:90%;top:22%;opacity:.12;animation-duration:17s}',
    '#lobbyPage .bglow i:nth-child(9){width:40px;height:40px;left:12%;top:40%;animation-duration:7s;animation-delay:-4s}',
    '#lobbyPage .lpin{position:relative;z-index:1;width:min(560px,92vw);padding:calc(54px + env(safe-area-inset-top,0px)) 0 40px;text-align:center}',
    '#lobbyPage h1{margin:0 0 14px;line-height:0}',
    '#lobbyPage h1 img{width:min(300px,62vw);max-height:18vh;object-fit:contain;filter:drop-shadow(0 6px 12px rgba(0,0,0,.45));animation:bBob 3.2s ease-in-out infinite;user-select:none;pointer-events:none}',
    '#lpForm{display:flex;gap:8px;margin:0 auto 6px;width:min(420px,100%)}',
    '#lpQ{flex:1;min-width:0;font:12px var(--pixel);letter-spacing:1px;text-transform:uppercase;padding:11px 12px;border-radius:8px;' +
      'border:2px solid #0a1638;background:rgba(6,16,44,.72);color:#eaf4ff;outline:none;box-shadow:inset 0 2px 0 rgba(0,0,0,.35)}',
    '#lpQ:focus{border-color:#8fe0ff}',
    '#lpQ::placeholder{color:#7f9cc8;text-transform:none;letter-spacing:0}',
    '#lpGo{padding:0 18px}',
    '#lpErr{min-height:1em;margin:2px 0 6px;font:8px var(--pixel);color:#ffb0a0}',
    '#lpLists section{margin:0 0 14px;text-align:left}',
    '#lobbyPage .lph{margin:0 0 6px;font:9px var(--pixel);letter-spacing:1px;color:#cfe6ff;text-shadow:0 2px 0 rgba(0,0,0,.45)}',
    '#lobbyPage .lpempty{margin:0;font:8px var(--pixel);line-height:1.6;color:#9db8de}',
    '#lobbyPage .lpgrid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}',
    // (Dec 13 2026: no scroll bar, fits a phone) never scrolls; phones on their side / small screens: smaller everything
    '#lobbyPage{overflow:hidden !important}',
    '@media (max-height: 520px){#lobbyPage .lpin{padding-top:calc(10px + env(safe-area-inset-top,0px));padding-bottom:6px}' +
      '#lobbyPage h1{margin-bottom:6px}#lobbyPage h1 img{width:min(190px,40vw);max-height:16vh}' +
      '#lpQ{padding:7px 10px;font-size:10px}#lpGo{padding:0 12px}#lpErr{margin:0 0 2px}' +
      '#lpLists section{margin:0 0 6px}#lobbyPage .lph{font-size:8px;margin-bottom:4px}' +
      '#lobbyPage .lpw{min-height:28px;padding:5px 6px}#lobbyPage .lpw .wn{font-size:8px}#lobbyPage .lpw.lpgo{min-height:30px;margin-bottom:5px}}',
    '@media (max-width: 480px){#lobbyPage .lpgrid{grid-template-columns:repeat(2,minmax(0,1fr))}#lobbyPage .lpw .wn{font-size:8px}}',
    // a world: a raised brick like the world list's
    '#lobbyPage .lpw{position:relative;display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:38px;padding:9px 8px;cursor:pointer;' +
      'border-radius:4px;border:2px solid #0a1638;color:#eaf4ff;background:linear-gradient(#3d6ab0,#2c5290);box-shadow:inset 2px 2px 0 rgba(255,255,255,.2),inset -2px -2px 0 rgba(0,0,0,.35)}',
    '#lobbyPage .lpw:hover{border-color:#8fe0ff;filter:brightness(1.1)}',
    '#lobbyPage .lpw .wn{font:9px var(--pixel);letter-spacing:.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%}',
    '#lobbyPage .lpw.mine{background:linear-gradient(#f2d36a,#d8b040);color:#3a2a06;box-shadow:inset 2px 2px 0 rgba(255,255,255,.4),inset -2px -2px 0 rgba(90,60,0,.35)}',
    '#lobbyPage .lpw.lpgo{margin:0 0 8px;min-height:44px;border-style:dashed;border-color:#8fe0ff;background:linear-gradient(#2f8a5a,#226a44)}',
    '#lobbyPage .lpw .lpt{font:8px var(--pixel);opacity:.85}',
    '#lobbyPage .lpw .wlive{position:absolute;top:3px;right:5px;font:8px var(--pixel);line-height:1;color:#c8ffd0;padding-left:9px;' +
      'background:radial-gradient(circle at 3px 50%,#3ee07a 2.5px,transparent 3px)}',
    '#lobbyPage .lpw.mine .wlive{color:#1e5a2a}',
  ].join('\n');
  document.head.appendChild(st);
}
