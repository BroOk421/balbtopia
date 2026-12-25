// Gold Lock: who owns the world, its description, and who may build in it.
// The owner sets it with the wrench (click the lock). Everyone else can only look.
// Rules: anyone with access (or everyone, when open) can place and break blocks;
// the lock itself can only be broken by the owner.
// ===== lock =====
let lockCfg = { desc: '', open: false, use: false, access: [] }; // access: lower-case usernames

const lc = (s) => String(s || '').toLowerCase();
function setLockCfg(c) {
  c = c || {};
  lockCfg = {
    desc: String(c.desc || '').slice(0, 120),
    open: !!c.open,
    use: !!c.use, // "Everyone can access" (owner, Dec 3 2026): anyone may use on / off blocks and take items, not build or break
    access: [...new Set((Array.isArray(c.access) ? c.access : []).map(lc).filter((n) => /^[a-z0-9_]{1,16}$/.test(n)))].slice(0, 30),
  };
}
const isOwner = () => !!worldOwner && lc(worldOwner) === lc(playerName);
// CO-OWNERS (owner, Nov 8 2026): a player on a locked world's access list (Gold / Diamond / any World Lock) gets the
// owner's powers in that world while they are on it: drops at once, kick / spawn / pull / ban / unban, Vending Machines,
// Warp Pods, Door Mover, deleting board posts... Taking them off the list makes them a normal visitor again.
// Still ONLY the real owner: the lock window's settings (description, access list, open), breaking the World Lock,
// the World Key, Clear World, moving / renaming the world, Red / Blue Lock areas, the owner's song list and mailbox.
// "Everyone can build" (open) does NOT make everyone a co-owner: only names on the list.
const isAdminName = (name) =>
  !!worldOwner && !!name && !(typeof ownLobby === 'function' && ownLobby()) && (lc(worldOwner) === lc(name) || lockCfg.access.includes(lc(name)));
const isAdmin = () => isOwner() || isAdminName(playerName);
const isCoOwner = () => !isOwner() && isAdminName(playerName);
const worldAccess = (name) => !worldOwner || lc(worldOwner) === lc(name) || lockCfg.open || lockCfg.access.includes(lc(name));
// i (optional): the tile. A tile inside a Red / Blue Lock's area (alocks.js) follows THAT lock's rules instead of
// the world's: its owner, the players it lists (even without access to the world), open, empty air, the world's owner.
const hasAccess = (name, i) =>
  ownLobby()
    ? lc(name) === lc(playerName) && (i === undefined || i === null || lobbyTile(i)) // your own lobby: only its room (lobby.js)
    : alockAt(i)
      ? alockAllows(i, name)
      : worldAccess(name);
// REAL access (owner, Oct 25 2026; Disco Ball / Boombox): granted by a lock only: the Gold Lock's owner / list /
// open world, or the Red / Blue Lock's own rules on its area. A spot no lock covers gives nobody access (GMs always).
const realAccess = (name, i) =>
  (ownLobby() ? hasAccess(name, i) : alockAt(i) ? alockAllows(i, name) : !!worldOwner && worldAccess(name)) || (lc(name) === lc(playerName) && isGM());
// may this player change things here? (shows why not when they can't) i: the tile, when there is one
function canEdit(quiet, i) {
  if (hasAccess(playerName, i)) return true;
  if (!quiet && ownLobby()) {
    toast('You can only build inside your lobby');
    shake = Math.max(shake, 2);
    return false;
  }
  if (!quiet) {
    const a = alockAt(i);
    if (a) alockFlash(a.at);
    toast(a ? 'This area is locked by ' + a.o + ' (' + ITEMS[a.k].name + ')' : 'This world is locked by ' + worldOwner);
    shake = Math.max(shake, 2);
  }
  return false;
}

// ---------- the lock window ----------
function openLockWin() {
  for (const k in keys) keys[k] = false;
  ptr.down = false;
  $('lockwin').hidden = false;
  renderLockWin();
}
function closeLockWin() {
  $('lockwin').hidden = true;
  cv.focus();
}
function renderLockWin() {
  const own = isOwner(),
    el = $('lockBody');
  $('lockIcon').src = lockSprite((BLOCK[fg.find(isLockT)] || {}).id, !Net.keyOut).toDataURL();
  $('lockBy').textContent = worldOwner ? worldName + ' by ' + worldOwner : worldName;
  if (!own) {
    const me = hasAccess(playerName);
    el.innerHTML = `
      <p class="ldesc">${lockCfg.desc ? esc(lockCfg.desc) : '<i>No description</i>'}</p>
      <p class="lstate ${me ? 'ok' : ''}">${lockCfg.open ? 'Everyone can build here' : me ? 'You can build here' : "You can't build here"}</p>
      ${lockCfg.use && !lockCfg.open ? '<p class="lstate ok">Everyone can use blocks and take items here</p>' : ''}
      ${!lockCfg.open && lockCfg.access.length ? `<p class="mlabel">Can build <span>${lockCfg.access.length}</span></p><ul class="lacc">${lockCfg.access.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}
      ${isCoOwner() ? `<p class="lstate ok">You have access: you can use the owner's tools here</p>${kickHtml()}<div id="lBans"></div>` : ''}`;
    $('lockSave').hidden = true;
    if (isCoOwner()) {
      loadBans();
      el.querySelectorAll('[data-kick]').forEach((b) => (b.onclick = () => askKick(b.dataset.kick, b.dataset.k)));
    }
    return;
  }
  $('lockSave').hidden = false;
  const here = [...Net.remotes.values()].map((r) => r.name).filter((n) => !lockCfg.access.includes(lc(n)));
  el.innerHTML = `
    <label class="lfield" for="lDesc">Description
      <textarea id="lDesc" maxlength="120" rows="2" placeholder="Tell visitors about your world">${esc(lockCfg.desc)}</textarea>
    </label>
    <label class="lcheck"><input type="checkbox" id="lOpen" ${lockCfg.open ? 'checked' : ''}/> Everyone can build (access to everyone)</label>
    <label class="lcheck sm ${lockCfg.open ? 'dim' : ''}"><input type="checkbox" id="lUse" ${lockCfg.use || lockCfg.open ? 'checked' : ''} ${lockCfg.open ? 'disabled' : ''}/> Everyone can access <small>(use blocks that switch on / off, take items; can't build or break)</small></label>
    <div id="lAccessBox" ${lockCfg.open ? 'class="dim"' : ''}>
      <p class="mlabel">Players who can build <span>${lockCfg.access.length}</span></p>
      <ul class="lacc">${lockCfg.access.map((n) => `<li>${esc(n)}<button data-rm="${esc(n)}" aria-label="Remove ${esc(n)}">✕</button></li>`).join('') || '<li class="none">Only you</li>'}</ul>
      <form class="nrow ladd" id="lAddF"><input id="lAdd" maxlength="16" placeholder="USERNAME" spellcheck="false" autocomplete="off" /><button type="submit">Add</button></form>
      ${here.length ? `<div class="lhere"><small>In this world:</small>${here.map((n) => `<button data-add="${esc(n)}">+ ${esc(n)}</button>`).join('')}</div>` : ''}
    </div>
    ${kickHtml()}
    <div id="lBans"></div>
    <p class="mnote">Only you can break this lock.</p>`;
  loadBans();
  const keep = () => {
    lockCfg.desc = $('lDesc').value.slice(0, 120);
    lockCfg.open = $('lOpen').checked;
    lockCfg.use = $('lUse').checked && !lockCfg.open;
  };
  $('lOpen').onchange = () => {
    keep();
    renderLockWin();
  };
  el.querySelectorAll('[data-rm]').forEach(
    (b) =>
      (b.onclick = () => {
        keep();
        lockCfg.access = lockCfg.access.filter((n) => n !== b.dataset.rm);
        renderLockWin();
      }),
  );
  el.querySelectorAll('[data-add]').forEach(
    (b) =>
      (b.onclick = () => {
        keep();
        giveAccess(b.dataset.add);
        renderLockWin();
      }),
  );
  el.querySelectorAll('[data-kick]').forEach(
    (b) =>
      (b.onclick = () => {
        keep();
        askKick(b.dataset.kick, b.dataset.k);
      }),
  );
  $('lAdd').oninput = () => ($('lAdd').value = $('lAdd').value.replace(/[^A-Za-z0-9_]/g, '').slice(0, 16));
  $('lAddF').onsubmit = (e) => {
    e.preventDefault();
    keep();
    const n = $('lAdd').value;
    if (!n) return;
    if (lc(n) === lc(playerName)) return toast("You're the owner already");
    giveAccess(n);
    renderLockWin();
  };
}
// ---------- kick: the owner sends players back to the door (Spawn) or out of the world (Kick) ----------
function kickHtml() {
  // a co-owner can't kick the owner or other co-owners (lock.js Net.onKick / server kick_player)
  const list = [...Net.remotes.values()].filter((r) => r.name && lc(r.name) !== lc(playerName) && (isOwner() || !isAdminName(r.name)));
  return `<p class="mlabel">Players in this world <span>${list.length}</span></p>
    ${
      list.length
        ? `<ul class="lkick">${list
            .map(
              (r) =>
                `<li><span>${esc(r.name)}</span><button type="button" data-kick="${esc(r.id)}" data-k="spawn">Spawn</button><button type="button" class="out" data-kick="${esc(r.id)}" data-k="out">Kick</button></li>`,
            )
            .join('')}</ul>
          <div class="lkall"><button type="button" data-kick="*" data-k="spawn">Spawn all</button><button type="button" class="out" data-kick="*" data-k="out">Kick all</button></div>`
        : `<p class="mnote">${Net.online ? 'Nobody else is here right now.' : 'Kicking players needs online play.'}</p>`
    }`;
}
// players banned from this world (wrench a player -> Ban from this world), each with Unban; filled in from the server
async function loadBans() {
  const list = await Net.worldBanList();
  const box = $('lBans');
  if (!box || !list || !isAdmin()) return;
  const left = (u) => {
    if (!u) return 'until you lift it';
    const m = Math.max(1, Math.round((Date.parse(u) - Date.now()) / 60000));
    return m < 60 ? m + ' min left' : m < 1440 ? Math.round(m / 60) + ' h left' : Math.round(m / 1440) + ' days left';
  };
  box.innerHTML = `<p class="mlabel">Banned players <span>${list.length}</span></p>${
    list.length
      ? `<ul class="lkick">${list.map((b) => `<li><span>${esc(b.name)} <small>${left(b.until)}</small></span><button type="button" data-unban="${esc(b.name)}">Unban</button></li>`).join('')}</ul>`
      : '<p class="mnote">Nobody is banned. Wrench a player to ban them.</p>'
  }`;
  box.querySelectorAll('[data-unban]').forEach(
    (b) =>
      (b.onclick = async () => {
        const n = b.dataset.unban,
          err = await Net.unbanFromWorld(n);
        toast(err || n + ' can come back to ' + worldName);
        loadBans();
      }),
  );
}
function askKick(to, k) {
  if (!isAdmin()) return;
  const all = to === '*',
    r = all ? null : Net.remotes.get(to);
  if (!all && !r) return toast('That player already left'), renderLockWin();
  const who = all ? 'everyone in ' + worldName : r.name,
    out = k === 'out';
  dialog(
    out ? 'KICK?' : 'SPAWN?',
    `<p class="dmsg">${out ? `Kick <b>${esc(who)}</b> out of <b>${esc(worldName)}</b>?` : `Send <b>${esc(who)}</b> back to the door?`}</p>`,
    [
      { label: 'Cancel', cls: 'ghost', run: () => {} },
      {
        label: out ? 'Kick' : 'Spawn',
        cls: out ? 'danger' : '',
        run: () => {
          if (!isAdmin()) return;
          Net.sendKick(to, out ? 'out' : 'spawn').then((err) => {
            // Spawn: the owner hears the spike sound too, like the player who is sent back (owner, Oct 26 2026)
            if (!err && !out) Sfx.play('ouch');
            toast(err || (out ? 'Kicked ' : 'Sent back to the door: ') + who);
          });
        },
      },
    ],
  );
}
// we got kicked: only counts when it comes from this world's owner (and never kicks the owner). verified: the
// server checked it (claim_kick in net.js), which also allows a GM's kick
Net.onKick = (p) => {
  if (!inWorld || !Net.me || (p.to !== '*' && p.to !== Net.me.id)) return;
  if (isOwner() || (!p.verified && !isAdminName(p.n))) return;
  // a co-owner can't be kicked / pulled by another co-owner: only by the real owner or a GM (the server checks it too)
  if (isCoOwner() && lc(p.n) !== lc(worldOwner) && !GM_USERS.some((g) => lc(g) === lc(p.n))) return;
  // pulled: to the owner's spot (only server-checked pulls exist)
  if (p.k === 'pull') {
    if (!p.verified || !Number.isFinite(p.x) || !Number.isFinite(p.y)) return;
    P.dead = null;
    P.rest = null;
    P.punch = P.place = null;
    P.x = Math.max(0, Math.min(WW * TS - P.w, p.x));
    P.y = Math.max(0, Math.min(WH * TS - P.h, p.y));
    P.vx = P.vy = 0;
    P.spawnT = SPAWN_FADE;
    // (owner, Dec 25 2026: "luma pa yung smoke kapag na pull ... alisin mo na yung smoke effect") no smoke puff
    toast(p.n + ' pulled you');
    return;
  }
  for (const id of ['lockwin', 'worlds', 'shop', 'pmenu']) if ($(id)) $(id).hidden = true;
  if (p.k === 'out' && worldName !== LOBBY_WORLD) {
    const from = worldName;
    enterWorld(LOBBY_WORLD).then((ok) => {
      if (ok) setTimeout(() => toast(p.n + ' kicked you out of ' + from), 300);
      else toDoor(p.n + ' sent you back to the door');
    });
    return;
  }
  // sent back to the door by the owner: the same spike sound as dying on Death Spikes / Menu -> SPAWN (owner, Oct 26 2026)
  if (p.k === 'spawn') Sfx.play('ouch');
  toDoor(p.n + (p.k === 'out' ? ' kicked you back to the door' : ' sent you back to the door'));
};
// back to the main door at once (not a Checkpoint), fading in
function toDoor(msg) {
  P.dead = null;
  P.cp = null;
  P.punch = P.place = null;
  P.x = door.x * TS + TS / 2 - P.w / 2;
  P.y = (door.y + 1) * TS - P.h;
  P.vx = P.vy = 0;
  P.spawnT = SPAWN_FADE;
  P.face = 1;
  // (owner, Nov 25 2026) no smoke at the main door: just there, fading in
  shake = Math.max(shake, 3);
  Native.haptic('medium');
  if (msg) toast(msg);
}
function giveAccess(name) {
  const n = lc(name);
  if (!lockCfg.access.includes(n)) lockCfg.access.push(n);
  setLockCfg(lockCfg);
}
function takeAccess(name) {
  lockCfg.access = lockCfg.access.filter((n) => n !== lc(name));
}
$('lockSave').onclick = () => {
  if (!isOwner()) return closeLockWin();
  lockCfg.desc = $('lDesc').value.slice(0, 120);
  lockCfg.open = $('lOpen').checked;
  setLockCfg(lockCfg);
  saveWorld();
  toast('Gold Lock saved');
  closeLockWin();
};
$('lockClose').onclick = closeLockWin;
function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}
