// The menu's new look (owner, Dec 13 2026, with a mock-up: "ganto yung mismong menu, pero ipasok mo na yung mismong
// isang container na menus sa loob ng malaking container kung san yung profile, tapos alisin mo lang yung leafs sa
// bottom left at right"): ONE big window; the tab buttons (Profile, Worlds, Friends, Email, Settings, Spawn, Leave) are
// a column INSIDE it on the right (they floated outside before), each with an icon, the open one lit with a yellow
// pointer; the title has the open tab's icon on a banner; the X a square button. The Profile tab: the character on a
// glowing stand, the stats in a box with icons, Skin / Subscriber skins labels with icons. (No leaves: the mock-up's
// corner leaves were left out as asked.) Only looks: menu.js / social.js / subscriber.js ... build the same content.
// Loaded right before main.js (after every renderMenu wrapper).
// ===== menudesign =====
const MD_ICON = (() => {
  const s = (body) => `<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" shape-rendering="crispEdges">${body}</svg>`,
    W = '#ffffff',
    L = '#cfe8ff';
  return {
    profile: s(`<rect x="6" y="2" width="4" height="1" fill="${W}"/><rect x="5" y="3" width="6" height="4" fill="${W}"/><rect x="6" y="7" width="4" height="1" fill="${W}"/><rect x="4" y="9" width="8" height="1" fill="${W}"/><rect x="3" y="10" width="10" height="4" fill="${W}"/>`),
    worlds: s(`<rect x="5" y="1" width="6" height="1" fill="#5ad0ff"/><rect x="3" y="2" width="10" height="2" fill="#5ad0ff"/><rect x="2" y="4" width="12" height="8" fill="#3aa0f0"/><rect x="3" y="12" width="10" height="2" fill="#3aa0f0"/><rect x="5" y="14" width="6" height="1" fill="#3aa0f0"/><rect x="4" y="4" width="3" height="3" fill="#5ae07a"/><rect x="6" y="6" width="2" height="3" fill="#5ae07a"/><rect x="9" y="8" width="3" height="4" fill="#5ae07a"/><rect x="10" y="3" width="2" height="2" fill="#5ae07a"/>`),
    friends: s(`<rect x="3" y="3" width="4" height="4" fill="${W}"/><rect x="1" y="9" width="8" height="5" fill="${W}"/><rect x="10" y="2" width="4" height="4" fill="${L}"/><rect x="9" y="7" width="7" height="6" fill="${L}"/><rect x="9" y="7" width="1" height="2" fill="none"/>`),
    email: s(`<rect x="1" y="3" width="14" height="10" fill="${W}"/><rect x="2" y="4" width="2" height="1" fill="#2a5ab0"/><rect x="4" y="5" width="2" height="1" fill="#2a5ab0"/><rect x="6" y="6" width="4" height="1" fill="#2a5ab0"/><rect x="10" y="5" width="2" height="1" fill="#2a5ab0"/><rect x="12" y="4" width="2" height="1" fill="#2a5ab0"/>`),
    settings: s(`<rect x="7" y="1" width="2" height="2" fill="${W}"/><rect x="7" y="13" width="2" height="2" fill="${W}"/><rect x="1" y="7" width="2" height="2" fill="${W}"/><rect x="13" y="7" width="2" height="2" fill="${W}"/><rect x="3" y="3" width="2" height="2" fill="${W}"/><rect x="11" y="3" width="2" height="2" fill="${W}"/><rect x="3" y="11" width="2" height="2" fill="${W}"/><rect x="11" y="11" width="2" height="2" fill="${W}"/><rect x="4" y="4" width="8" height="8" fill="${W}"/><rect x="6" y="6" width="4" height="4" fill="#2a5ab0"/>`),
    spawn: s(`<rect x="7" y="1" width="2" height="1" fill="${W}"/><rect x="5" y="2" width="6" height="1" fill="${W}"/><rect x="3" y="3" width="10" height="1" fill="${W}"/><rect x="1" y="4" width="14" height="2" fill="${W}"/><rect x="3" y="6" width="10" height="8" fill="${W}"/><rect x="6" y="9" width="4" height="5" fill="#2a5ab0"/>`),
    leave: s(`<rect x="2" y="1" width="8" height="14" fill="${W}"/><rect x="3" y="2" width="6" height="12" fill="#2a5ab0"/><rect x="7" y="7" width="7" height="2" fill="${W}"/><rect x="11" y="5" width="1" height="6" fill="${W}"/><rect x="12" y="6" width="1" height="4" fill="${W}"/>`),
    crown: s(`<rect x="1" y="4" width="2" height="2" fill="#ffd23f"/><rect x="7" y="2" width="2" height="2" fill="#ffd23f"/><rect x="13" y="4" width="2" height="2" fill="#ffd23f"/><rect x="2" y="6" width="12" height="6" fill="#ffd23f"/><rect x="4" y="6" width="2" height="2" fill="#ffd23f"/><rect x="2" y="12" width="12" height="2" fill="#e09a1c"/><rect x="7" y="8" width="2" height="2" fill="#e8303e"/><rect x="4" y="9" width="1" height="1" fill="#4f8cff"/><rect x="11" y="9" width="1" height="1" fill="#4f8cff"/>`),
    days: s(`<rect x="2" y="3" width="12" height="11" fill="#9db8de"/><rect x="2" y="3" width="12" height="3" fill="#cfe2ff"/><rect x="4" y="1" width="2" height="3" fill="#cfe2ff"/><rect x="10" y="1" width="2" height="3" fill="#cfe2ff"/><rect x="4" y="8" width="2" height="2" fill="#173a7a"/><rect x="7" y="8" width="2" height="2" fill="#173a7a"/><rect x="10" y="8" width="2" height="2" fill="#173a7a"/><rect x="4" y="11" width="2" height="2" fill="#173a7a"/>`),
    time: s(`<rect x="5" y="1" width="6" height="1" fill="#cfe2ff"/><rect x="3" y="2" width="10" height="2" fill="#cfe2ff"/><rect x="2" y="4" width="12" height="8" fill="#cfe2ff"/><rect x="3" y="12" width="10" height="2" fill="#cfe2ff"/><rect x="5" y="14" width="6" height="1" fill="#cfe2ff"/><rect x="7" y="4" width="2" height="5" fill="#173a7a"/><rect x="9" y="7" width="3" height="2" fill="#173a7a"/>`),
    gold: s(`<rect x="7" y="1" width="2" height="3" fill="#ffd23f"/><rect x="1" y="5" width="14" height="2" fill="#ffd23f"/><rect x="4" y="7" width="8" height="3" fill="#ffd23f"/><rect x="3" y="10" width="4" height="2" fill="#ffd23f"/><rect x="9" y="10" width="4" height="2" fill="#ffd23f"/><rect x="2" y="12" width="3" height="2" fill="#ffd23f"/><rect x="11" y="12" width="3" height="2" fill="#ffd23f"/><rect x="6" y="4" width="4" height="3" fill="#ffd23f"/>`),
    shirt: s(`<rect x="1" y="3" width="4" height="4" fill="#cfe2ff"/><rect x="11" y="3" width="4" height="4" fill="#cfe2ff"/><rect x="4" y="2" width="8" height="12" fill="#cfe2ff"/><rect x="6" y="2" width="4" height="2" fill="#4f8cff"/>`),
  };
})();
MD_ICON.star = MD_ICON.gold;
MD_ICON.worldsStat = MD_ICON.worlds;
const MD_TAB_ICON = (b) => MD_ICON[b.dataset.tab] || (b.id === 'spawnTab' ? MD_ICON.spawn : b.id === 'exitWorld' ? MD_ICON.leave : '');
// the tab buttons: an icon in front of each (once)
function mdTabs() {
  document.querySelectorAll('#menu .tabs button').forEach((b) => {
    if (b.querySelector('.mdi')) return;
    const ic = MD_TAB_ICON(b);
    if (!ic) return;
    const sp = document.createElement('span');
    sp.className = 'mdi';
    sp.innerHTML = ic;
    b.prepend(sp);
  });
}
const _mdRender = renderMenu;
renderMenu = function () {
  _mdRender();
  mdTabs();
  // Spawn / Leave have no data-tab: never "selected"
  const t = $('menuTitle');
  if (t) t.innerHTML = `<span class="mdi">${menuTab === 'profile' ? MD_ICON.crown : MD_ICON[menuTab] || ''}</span>${t.textContent}`;
  // (owner, Dec 21 2026: "sa tabi ng profile text, kahit palitan yung mismong tabs, nakalagay dun yung world name:
  // World: "name"") beside the title on every tab, while you are in a world
  if (t && typeof inWorld !== 'undefined' && inWorld && worldName) {
    const w = document.createElement('span');
    w.className = 'mdworld';
    w.textContent = 'World: "' + worldName + '"';
    t.appendChild(w);
  }
  if (menuTab !== 'profile') return;
  const body = $('menuBody');
  // the character on a glowing stand
  const av = body.querySelector('.prof .pav');
  if (av && !av.parentElement.classList.contains('mdstand')) {
    const w = document.createElement('div');
    w.className = 'mdstand';
    av.replaceWith(w);
    w.appendChild(av);
    w.insertAdjacentHTML('beforeend', '<i class="mdbase"></i><i class="mdring"></i><i class="mdsp s1"></i><i class="mdsp s2"></i><i class="mdsp s3"></i>');
  }
  // the stats: an icon before each name
  const icons = { 'Days played': 'days', 'Time played': 'time', Gold: 'gold', Worlds: 'worldsStat', 'Laser Gun': 'time' };
  body.querySelectorAll('.pinfo dt').forEach((dt) => {
    const k = icons[dt.textContent.trim()];
    if (k && !dt.querySelector('.mdi')) dt.insertAdjacentHTML('afterbegin', `<span class="mdi">${MD_ICON[k]}</span>`);
  });
  body.querySelectorAll('.mlabel').forEach((p) => {
    if (p.querySelector('.mdi')) return;
    const k = p.classList.contains('sublabel') ? 'star' : /^skin/i.test(p.textContent.trim()) ? 'shirt' : '';
    if (k) p.insertAdjacentHTML('afterbegin', `<span class="mdi">${MD_ICON[k]}</span>`);
  });
};
mdTabs();
{
  const st = document.createElement('style');
  const TABW = 168;
  st.textContent = [
    // one big window: the content on the left, the tabs a column inside on the right
    `#menu.win{left:50% !important;width:min(calc(100vw - 24px),${470 + TABW + 24}px) !important;padding-right:${TABW + 36}px !important;` +
      'background:linear-gradient(160deg,#1f4c9a 0%,#173a7a 45%,#10295c 100%) !important;border:3px solid #0a1638 !important;' +
      'box-shadow:0 0 0 2px #4aa8ff,0 0 18px rgba(74,168,255,.35),0 8px 0 rgba(0,0,0,.35) !important;border-radius:12px !important}',
    `#menu .tabs{position:absolute !important;left:auto !important;right:10px !important;top:58px !important;bottom:10px !important;width:${TABW}px;` +
      'transform:none !important;display:flex;flex-direction:column;justify-content:flex-start !important;gap:8px !important;padding:8px 5px !important;' +
      'background:rgba(6,18,50,.55) !important;border:2px solid #2c64c0 !important;border-radius:10px !important;box-shadow:inset 0 2px 0 rgba(0,0,0,.25) !important;overflow:visible}',
    '#menu .tabs button,#menu .tabs #exitWorld,#menu .tabs #spawnTab{position:relative;flex:1 1 0;min-height:30px;max-height:56px;display:flex;align-items:center;justify-content:flex-start;gap:10px;' +
      'padding:4px 12px !important;font:11px var(--pixel) !important;letter-spacing:.5px;color:#ffffff !important;text-align:left;border-radius:9px !important;' +
      'border:2px solid #0a1638 !important;background:linear-gradient(#3f80e8,#2558bc) !important;box-shadow:inset 0 2px 0 rgba(255,255,255,.28),inset 0 -3px 0 rgba(0,0,0,.25) !important;white-space:nowrap}',
    '.pinfo dd.proflaser{color:#ffb0b8}.pinfo dd.proflaser.ready{color:#3ee07a}',
    '#menuTitle .mdworld{margin-left:14px;font:11px var(--pixel);letter-spacing:.5px;color:#9fd4ff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}',
    '#menu .tabs button:hover,#menu .tabs #exitWorld:hover,#menu .tabs #spawnTab:hover{filter:brightness(1.12)}',
    "#menu .tabs button[aria-selected='true']{background:linear-gradient(#6ab8ff,#3a86e8) !important;border-color:#e6f6ff !important;" +
      'box-shadow:0 0 0 2px #8fe0ff,0 0 12px rgba(143,224,255,.7),inset 0 2px 0 rgba(255,255,255,.4) !important}',
    // the yellow pointer at the open tab
    "#menu .tabs button[aria-selected='true']::before{content:'';position:absolute;left:-17px;top:50%;transform:translateY(-50%);" +
      'border:8px solid transparent;border-right:9px solid #ffd23f;filter:drop-shadow(0 2px 0 rgba(0,0,0,.4))}',
    '#menu .mdi{display:inline-flex;flex:none;line-height:0}',
    // (owner, Dec 13 2026: "kapag nasa lobby alisin mo yung leave at spawn ... sa mismong world lang meron") not on the
    // landing page (lobbypage.js body.lobbypage)
    'body.lobbypage #menu .tabs #exitWorld,body.lobbypage #menu .tabs #spawnTab{display:none !important}',
    // (owner, Dec 20 2026: "kapag sa world page na mag search ka ... dapat yung mismong settings lang ... pero kapag nasa
    // loob na ng world balik sa normal") on the landing page the menu is the Settings page alone: no tab column
    // (openMenu opens 'settings' there, menu.js); in a world it is as before
    'body.lobbypage #menu .tabs{display:none !important}',
    `body.lobbypage #menu.win{width:min(calc(100vw - 24px),500px) !important;padding-right:14px !important}`,
    '#menu .tabs .mdi svg{width:20px;height:20px}',
    '#menu .tabs .badge{position:absolute;top:-5px;right:-5px}',
    // the title on a banner, the X a square button
    '#menu header h2{display:flex;align-items:center;gap:10px;align-self:flex-start;flex:none !important;margin:0;padding:7px 26px 7px 12px;font-size:15px !important;color:#ffffff;letter-spacing:1px;' +
      'background:linear-gradient(90deg,#0a1f4e 0%,#13336f 70%,rgba(19,51,111,0) 100%);border-radius:8px;text-shadow:0 2px 0 rgba(0,0,0,.5)}',
    '#menu header h2 .mdi svg{width:26px;height:26px}',
    // (owner, Dec 13 2026: "lagay mo jan yung x button sa top right") the X in the window's own top-right corner, above
    // the tab column (moved down for it); ("lagyan mo lang 5px left at right") the tab buttons 5 px from the column's sides
    '#menu header .x{position:absolute !important;top:10px;right:10px;z-index:2;width:38px;height:38px;padding:0;margin:0;font:14px var(--pixel);color:#fff;border-radius:8px;border:2px solid #0a1638;' +
      'background:linear-gradient(#4a8cf0,#2558bc);box-shadow:inset 0 2px 0 rgba(255,255,255,.3),inset 0 -3px 0 rgba(0,0,0,.25)}',
    // Profile: the character on a glowing stand
    // (owner, Dec 13 2026, a mock-up of the box: "ayusin mo parang gaya sa sinend ko") the character big, its feet ON a
    // glowing round stand (the canvas sits on the stand's top: object-position bottom), the box bright in the middle
    // with a cyan glowing edge
    '#menu .mdstand{position:relative;flex:none;width:150px;height:178px;border-radius:12px;border:2px solid #5ac8ff;' +
      'background:radial-gradient(ellipse 75% 65% at 50% 48%,#3d86ec 0%,#2258b8 45%,#143a82 75%,#0d2654 100%);' +
      'box-shadow:0 0 10px rgba(90,200,255,.55),inset 0 0 16px rgba(0,0,0,.35),inset 0 0 0 2px rgba(10,22,56,.6);overflow:hidden}',
    // (owner: "liitan mo lang yung character sa profile") the character smaller in its box, still on the stand
    '#menu .mdstand .pav{position:absolute;z-index:2;left:18%;bottom:24px;width:64% !important;height:66% !important;' +
      'object-fit:contain;object-position:50% 100%;padding:0 !important;background:none !important;border:0 !important;box-shadow:none !important;image-rendering:pixelated}',
    // the stand: a dark top with a cyan rim, and its side below it
    '#menu .mdstand .mdbase{position:absolute;z-index:0;left:13%;right:13%;bottom:9px;height:20px;border-radius:0 0 50% 50% / 0 0 100% 100%;' +
      'background:linear-gradient(#1c4fa8,#0f2f6e);box-shadow:0 4px 10px rgba(0,0,0,.35)}',
    '#menu .mdstand .mdring{position:absolute;z-index:1;left:13%;right:13%;bottom:18px;height:20px;border-radius:50%;border:2px solid #9ef0ff;' +
      'background:radial-gradient(ellipse at 50% 45%,#2e6fd6 0%,#1b4aa0 60%,#123a86 100%);box-shadow:0 0 12px rgba(120,220,255,.85),inset 0 -3px 6px rgba(158,240,255,.55)}',
    "#menu .mdstand .mdsp{position:absolute;width:6px;height:6px;background:#fff;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);animation:mdTw 1.6s ease-in-out infinite}",
    '#menu .mdstand .mdsp{z-index:3}#menu .mdstand .s1{left:10px;top:30%}#menu .mdstand .s2{right:12px;top:18%;animation-delay:-.6s}#menu .mdstand .s3{right:18px;bottom:30%;animation-delay:-1.1s;width:4px;height:4px}',
    '@keyframes mdTw{0%,100%{opacity:.25;transform:scale(.7)}50%{opacity:1;transform:scale(1.15)}}',
    // the stats in a box with icons
    '#menu .pinfo dl{padding:8px 12px;border-radius:10px;background:rgba(6,18,50,.55);border:2px solid #2c64c0}',
    '#menu .pinfo dt{display:flex;align-items:center;gap:8px}',
    '#menu .pinfo dt .mdi svg{width:14px;height:14px}',
    '#menu .pinfo .bar{border-radius:6px;overflow:hidden}',
    "#menu .pinfo .bar i{background:linear-gradient(#9ef0ff,#3ac0f0) !important}",
    '#menu .mlabel{display:flex;align-items:center;gap:8px}',
    '#menu .mlabel .mdi{background:none !important;padding:0 !important;border:0 !important;margin:0 !important}',
    '#menu .mlabel .mdi svg{width:14px;height:14px}',
    // phones on their side
    '@media (orientation: landscape) and (max-height: 520px){' +
      `#menu.win{width:min(calc(100vw - 16px),${430 + 130 + 18}px) !important;padding-right:${130 + 24}px !important}` +
      '#menu .tabs{width:130px;right:7px !important;top:40px !important;bottom:7px !important;gap:4px !important;padding:5px !important}' +
      '#menu .tabs button,#menu .tabs #exitWorld,#menu .tabs #spawnTab{font-size:8px !important;padding:2px 8px !important;gap:6px;min-height:22px}' +
      '#menu .tabs .mdi svg{width:14px;height:14px}' +
      "#menu .tabs button[aria-selected='true']::before{left:-13px;border-width:6px;border-right-width:7px}" +
      '#menu header h2{font-size:11px !important;padding:4px 18px 4px 8px}#menu header h2 .mdi svg{width:18px;height:18px}' +
      '#menu header .x{width:28px;height:28px;font-size:11px;top:7px;right:7px}' +
      // (owner, Dec 13 2026: "i-fit mo yung mga tabs ... sa mobile masyadong malaki ... ayoko na may scroll bar") the
      // Profile packed small enough to fit a phone on its side with no scrolling
      '#menu .mdstand{width:92px;height:110px;border-radius:9px}' +
      '#menu .mdstand .pav{bottom:15px;left:18%;width:64% !important;height:66% !important}' +
      '#menu .mdstand .mdring{bottom:10px;height:13px}#menu .mdstand .mdbase{bottom:4px;height:13px}' +
      '#menu .prof{gap:8px}#menu .pinfo h3{font-size:9px;margin:0 0 4px}' +
      '#menu .sqbtn{width:26px;height:26px}#menu .sqbtn svg{width:16px;height:16px}#menu .prow{gap:4px;margin:0 0 4px}' +
      '#menu .lv{font-size:9px}#menu .pinfo .bar{height:6px;margin:3px 0 5px}' +
      '#menu .pinfo dl{padding:4px 8px;gap:1px 10px;font-size:9px}#menu .pinfo dt .mdi svg{width:10px;height:10px}' +
      '#menu .mlabel{margin:6px 0 3px;font-size:7px}#menu .swatches{gap:5px}#menu .swatch{width:24px;height:24px;border-width:2px}' +
      '#menu .subgo{padding:4px 8px;font-size:7px}}',
    // narrow portrait screens
    '@media (max-width: 560px) and (orientation: portrait){' +
      '#menu.win{padding-right:118px !important}#menu .tabs{width:104px}' +
      '#menu .tabs button,#menu .tabs #exitWorld,#menu .tabs #spawnTab{font-size:8px !important;padding:2px 6px !important;gap:5px}#menu .tabs .mdi svg{width:13px;height:13px}}',
  ].join('\n');
  document.head.appendChild(st);
}
