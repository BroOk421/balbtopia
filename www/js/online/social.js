// Things you do with other players (online): trade, add friend, message, email and gift.
// Opened from the player menu (hold the wrench and click another player).
// Everything travels over the "lobby" channel in net.js; email is stored in the "mail" table.
// ===== social =====
const myFriends = []; // { id, name } — saved with the player
const msgLog = []; // recent private messages this session: { id, name, text, mine, at }
// private messages not looked at yet (owner, Oct 25 2026): `dmUnseen` = red number on the menu button until the menu
// opens; `dmUnread` = red number on the Email tab until that tab is opened
let dmUnseen = 0,
  dmUnread = 0;

// ---------- small dialog window ----------
// buttons: [{ label, cls, run(body) }]; run returns false to keep the window open
let dlgDone = null;
function dialog(title, html, buttons) {
  if (dlgDone) dlgDone(false);
  $('dlgTitle').textContent = title;
  const body = $('dlgBody'),
    row = $('dlgBtns');
  body.innerHTML = html;
  row.innerHTML = '';
  for (const b of buttons) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'btn' + (b.cls ? ' ' + b.cls : '');
    el.textContent = b.label;
    el.onclick = async () => {
      if ((await b.run(body)) !== false) closeDialog();
    };
    row.appendChild(el);
  }
  for (const k in keys) keys[k] = false;
  ptr.down = false;
  $('dlg').hidden = false;
  const f = body.querySelector('input,textarea');
  if (f) setTimeout(() => f.focus(), 30);
  return body;
}
function closeDialog() {
  // a box inside the pop-up that still has the keyboard would block the game's keys: give it back
  if (document.activeElement && $('dlg').contains(document.activeElement)) document.activeElement.blur();
  $('dlg').hidden = true;
  if (dlgDone) {
    const d = dlgDone;
    dlgDone = null;
    d(false);
  }
}
// a yes / no question; answers no by itself after `secs`
function ask(title, text, yes, no, secs = 20) {
  return new Promise((done) => {
    let t = 0;
    dialog(title, `<p class="dtext">${esc(text)}</p>`, [
      { label: no, cls: 'ghost', run: () => fin(false) },
      { label: yes, run: () => fin(true) },
    ]);
    dlgDone = done;
    function fin(v) {
      clearTimeout(t);
      dlgDone = null;
      done(v);
    }
    t = setTimeout(() => {
      if (dlgDone === done) closeDialog();
    }, secs * 1000);
  });
}
const needOnline = () => {
  if (Net.online && Net.me) return true;
  toast('This needs online play');
  return false;
};

// ---------- flying items (gifts and trades) ----------
// the item's icon and "3 Dirt" fly in an arc from the giver to whoever gets it, following them if they move
const flyers = []; // { id, qty, from: () => {x,y}, to: () => {x,y}, t0, dur } (+ optional pic, label, col, spark, size, land, noLabel, liftK, sparkS, sparkK)
const posOf = (who) => () =>
  who === 'me'
    ? { x: P.x + P.w / 2, y: P.y + P.h * 0.35 }
    : (() => {
        const r = Net.remotes.get(who);
        return r ? { x: r.x + r.w / 2, y: r.y + r.h * 0.35 } : null;
      })();
// from / to: 'me' or another player's id; items: [{ id, qty }]
// trade = the trade look (owner, Nov 24 2026): no item names; the items first CIRCLE round the giver's head, then
// get VACUUMED into whoever gets them (drawTradeFlyer)
const TRADE_FLY_MS = 300,
  TRADE_FLY_GAP = 45;
// the trade sound where the items landed (heard within 14 tiles)
function tradeLandSfx(b) {
  const q = b && b();
  if (q && Math.hypot(q.x - (P.x + P.w / 2), q.y - (P.y + P.h / 2)) < TS * 14) Sfx.play('trade');
}
// how long one side's items take to fly (the last one landing)
const tradeFlyMs = (n) => (n ? TRADE_FLY_MS + TRADE_FLY_GAP * (n - 1) : 0);
function flyItems(from, to, items, broadcast, trade) {
  const a = posOf(from),
    b = posOf(to);
  if (!a() || !b()) return; // they aren't in this world
  if (trade) {
    // (owner, Dec 18 2026: "yung animation after ng trade ... dapat a curve lang papuntang ibang player, may tunog") the
    // items just arc over to the other player one after the other (no circling round the head; drawTradeFlyer unused),
    // with his trade.mp3 (heard by the two traders and anyone watching close by)
    // (owner, later: "dapat 2 din ... after mapunta ng item sa player tutunog") the trade sound plays when the LAST item
    // of this side LANDS on the other player (so a trade is heard twice: one per side), for the traders and watchers
    items.forEach((x, k) =>
      flyers.push({ id: x.id, qty: x.qty, from: a, to: b, t0: now + k * TRADE_FLY_GAP, dur: TRADE_FLY_MS, noLabel: true, noSpark: true, size: 12, land: k === items.length - 1 ? () => tradeLandSfx(b) : null }),
    ); // (Dec 18 2026 later: faster, no squares)
  } else items.forEach((x, k) => flyers.push({ id: x.id, qty: x.qty, from: a, to: b, t0: now + k * 160, dur: 900 }));
  // let everyone else in the world see it too
  if (broadcast && Net.me) Net.sendFly(from === 'me' ? Net.me.id : from, to === 'me' ? Net.me.id : to, items, trade);
}
// the trade flight: rise (ms 0-rise), circle the giver's head (orbit turns), then a fast pull into the taker, shrinking
const TFLY = { ms: 2100, gap: 90, rise: 0.14, orbit: 0.62, r: 17, turns: 1.6, head: 21 };
// someone else's gift or trade (we're only watching)
Net.onFly = (p) => {
  const me = Net.me && Net.me.id;
  if (!p || p.from === me || p.to === me) return;
  flyItems(p.from, p.to, cleanOffer(p.items), false, !!p.tr);
};
function drawTradeFlyer(f, u, a, b, ox, oy) {
  const T2 = f.trade,
    head = { x: a.x, y: a.y - TFLY.head }, // the circle's middle: over the giver's head
    base = (T2.k / T2.n) * Math.PI * 2,
    // each item ends its circle a bit later (dur is longer per item), so they are pulled in one after the other
    endOrbit = (TFLY.ms * TFLY.orbit + T2.k * TFLY.gap) / f.dur,
    ang = base + ((now - f.t0) / 1000) * Math.PI * 2 * (TFLY.turns / ((TFLY.ms * TFLY.orbit) / 1000));
  let x, y, s, al = 1;
  const rise = TFLY.rise,
    onRing = (rr, dy) => ({ x: head.x + Math.cos(ang) * rr, y: head.y + Math.sin(ang) * rr * 0.45 + dy });
  if (u < rise) {
    // out of the giver, growing onto the ring
    const e = u / rise,
      q = onRing(TFLY.r * e, 0);
    x = a.x + (q.x - a.x) * e;
    y = a.y + (q.y - a.y) * e;
    s = 11 * (0.3 + 0.7 * e);
    al = e;
  } else if (u < endOrbit) {
    const q = onRing(TFLY.r, Math.sin(now / 160 + base) * 1.5);
    x = q.x;
    y = q.y;
    s = 11 + Math.sin(ang) * 1.5; // a little bigger in front
  } else {
    // vacuumed: pulled faster and faster into the taker, spiralling smaller
    const e = Math.min(1, (u - endOrbit) / (1 - endOrbit)),
      ee = e * e * e,
      q = onRing(TFLY.r * (1 - e), 0),
      sw = Math.sin(e * Math.PI) * 10 * (1 - e);
    x = q.x + (b.x - q.x) * ee + Math.cos(ang) * sw;
    y = q.y + (b.y - q.y) * ee + Math.sin(ang) * sw * 0.5;
    s = 11 * (1 - 0.85 * ee);
    al = e > 0.9 ? (1 - e) / 0.1 : 1;
    // a thin trail behind it while it is pulled
    if (e > 0.05 && e < 0.95 && Math.random() < 0.5)
      parts.push({ x, y, vx: (b.x - x) * 0.8, vy: (b.y - y) * 0.8, life: 0.18, c: Math.random() < 0.5 ? '#fff6c8' : '#bfe8ff', s: 1.5 });
  }
  g.save();
  g.globalAlpha = Math.max(0, Math.min(1, al));
  g.imageSmoothingEnabled = false;
  g.drawImage(iconCanvas(f.id), ox + (x - s / 2) * Z, oy + (y - s / 2) * Z, s * Z, s * Z);
  g.restore();
}
function drawFlyers(ox, oy) {
  for (let k = flyers.length - 1; k >= 0; k--) {
    const f = flyers[k],
      u = (now - f.t0) / f.dur;
    if (u < 0) continue;
    const a = f.from(),
      b = f.to();
    if (!a || !b || u >= 1) {
      if (b && u >= 1) {
        if (!f.noSpark) { // (noSpark: no little squares when it lands: the trade and Vending Machine flights)
          const sp = f.spark || (f.trade ? ['#fff6c8', '#bfe8ff'] : ['#fff6c8', '#ffd23f']),
            many = f.spark ? 16 : f.trade ? 5 : 8;
          for (let n = 0; n < many; n++)
            parts.push({ x: b.x, y: b.y, vx: (Math.random() - 0.5) * 140 * (f.sparkK || 1), vy: (-60 - Math.random() * 120) * (f.sparkK || 1), life: 0.4, c: sp[n % sp.length], s: f.sparkS || 2 });
        }
        if (f.land) f.land();
      }
      flyers.splice(k, 1);
      continue;
    }
    if (f.trade) {
      drawTradeFlyer(f, u, a, b, ox, oy);
      continue;
    }
    const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2, // ease in-out
      lift = Math.sin(Math.PI * u) * (28 + Math.hypot(b.x - a.x, b.y - a.y) * 0.25) * (f.liftK == null ? 1 : f.liftK), // (liftK: a lower hop)
      x = a.x + (b.x - a.x) * e,
      y = a.y + (b.y - a.y) * e - lift,
      s = (f.size || 13) * (1 + Math.sin(Math.PI * u) * 0.25);
    g.save();
    g.globalAlpha = u > 0.85 ? (1 - u) / 0.15 : 1;
    g.imageSmoothingEnabled = false;
    g.imageSmoothingEnabled = !!f.pic; // (the Balb Coin is drawn at 64 px: smooth when shrunk)
    g.drawImage(f.pic || iconCanvas(f.id), ox + (x - s / 2) * Z, oy + (y - s / 2) * Z, s * Z, s * Z);
    if (f.noLabel) {
      g.restore();
      continue;
    } // (f.noLabel: just the picture, Dec 2 2026 u)
    g.font = `${5 * Z}px "Press Start 2P", monospace`;
    g.textAlign = 'center';
    g.lineWidth = 2 * Z;
    g.strokeStyle = 'rgba(20,10,30,.9)';
    const label = f.label || f.qty + ' ' + itemName(f.id);
    g.strokeText(label, ox + x * Z, oy + (y - s / 2 - 3) * Z);
    g.fillStyle = f.col || '#ffd23f';
    g.fillText(label, ox + x * Z, oy + (y - s / 2 - 3) * Z);
    g.restore();
  }
}

// ---------- bag helpers ----------
const have = (id) => (id === 'gold' ? P.gold : inv.filter((s) => s.id === id).reduce((n, s) => n + s.qty, 0));
const itemName = (id) => (id === 'gold' ? 'Gold' : ITEMS[id] ? ITEMS[id].name : id);
// World Keys (keys.js) only with the new server, which moves them
// (`bound` items, like the level 100 Golden Pickaxe, never change hands: levels.js)
const tradable = (id) => id === 'gold' || (isKeyId(id) ? Net.secure && ensureKey(id) : ITEMS[id] && id !== 'wrench' && !ITEMS[id].bound);
function takeN(id, n) {
  if (id === 'gold') {
    P.gold -= n;
    updateGold();
    return;
  }
  while (n > 0) {
    const s = inv.find((s) => s.id === id);
    if (!s) break;
    const k = Math.min(n, s.qty);
    takeItem(id, k);
    n -= k;
  }
}
function giveN(id, n) {
  if (id === 'gold') {
    P.gold += n;
    updateGold(true);
    return true;
  }
  return addItem(id, n);
}
// pick something from your bag: calls back with (id, qty)
// tap an item; if you have more than one, a quantity pop-up asks how many (Confirm / Cancel)
function pickItem(title, cb) {
  const ids = [...new Set(inv.map((s) => s.id))].filter(tradable);
  if (P.gold > 0) ids.unshift('gold');
  if (!ids.length) return toast('Your bag has nothing to give');
  const body = dialog(title, '<div class="ipick"></div>', [{ label: 'Cancel', cls: 'ghost', run: () => {} }]);
  itemPicker(body.querySelector('.ipick'), ids, {
    count: have,
    hint: 'Tap an item to choose it',
    onPick: (id) => {
      const n = have(id);
      if (n <= 1) {
        closeDialog();
        return cb(id, 1);
      }
      askQty(title, id, n, 'Confirm', (q) => cb(id, q));
    },
  });
}
// a search box over a grid of item pictures (with how many); typing filters by name. Used for trades, gifts and
// the Vending Machine. opts: count(id) -> number shown, onPick(id), selected (id shown picked), hint (text under)
function itemPicker(box, ids, opts = {}) {
  box.innerHTML = `<input class="isearch" type="search" placeholder="Search items" aria-label="Search items" autocomplete="off">
    <div class="pick"></div><p class="pname2"></p>`;
  const q = box.querySelector('.isearch'),
    grid = box.querySelector('.pick'),
    name = box.querySelector('.pname2');
  let sel = opts.selected || null;
  const say = (id) => (name.textContent = id ? itemName(id) + (opts.count ? ' · ' + opts.count(id).toLocaleString() : '') : opts.hint || '');
  for (const id of ids) {
    const c = document.createElement('button');
    c.type = 'button';
    c.className = 'pcell';
    c.dataset.id = id;
    c.dataset.n = itemName(id).toLowerCase();
    c.title = itemName(id);
    c.setAttribute('aria-pressed', String(id === sel));
    c.innerHTML = `<img src="${iconCanvas(id).toDataURL()}" alt="">${opts.count ? `<small>${opts.count(id).toLocaleString()}</small>` : ''}`;
    c.onmouseenter = () => say(id);
    c.onmouseleave = () => say(sel);
    c.onclick = () => {
      sel = id;
      grid.querySelectorAll('.pcell').forEach((e) => e.setAttribute('aria-pressed', String(e === c)));
      say(id);
      if (opts.onPick) opts.onPick(id);
    };
    grid.appendChild(c);
  }
  q.oninput = () => {
    const t = q.value.trim().toLowerCase();
    let shown = 0;
    grid.querySelectorAll('.pcell').forEach((c) => {
      const ok = !t || c.dataset.n.includes(t);
      c.hidden = !ok;
      shown += ok;
    });
    name.textContent = shown ? (sel ? itemName(sel) : opts.hint || '') : 'No item matches "' + q.value.trim() + '"';
  };
  say(sel);
  return box;
}
// how many? a pop-up with the item, a number box (−, +, MAX), Cancel and a confirm button
// calls back with a whole number from 1 to max
// note: what the number under the name means (default "You have")
// start: the number it starts at (default: all of them)
function askQty(title, id, max, okLabel, cb, note = 'You have', start = max) {
  const body = dialog(
    title,
    `<div class="vend"><div class="vrow"><div class="vpic"></div><div><b>${esc(itemName(id))}</b><br>${esc(note)} ${max.toLocaleString()}</div></div>
      <div class="lfield">How many<div class="vline qline">
        <button type="button" class="btn ghost" data-d="-1" aria-label="One less">−</button>
        <input id="qtyN" type="number" min="1" max="${max}" value="${start}" inputmode="numeric" aria-label="How many" />
        <button type="button" class="btn ghost" data-d="1" aria-label="One more">+</button>
        <button type="button" class="btn ghost" data-max>MAX</button>
      </div></div></div>`,
    [
      { label: 'Cancel', cls: 'ghost', run: () => {} },
      {
        label: okLabel,
        run: (b) => {
          const q = Math.floor(Number(b.querySelector('#qtyN').value));
          if (!(q >= 1)) return toast('Pick how many'), false;
          if (q > max) return toast('You only have ' + max.toLocaleString()), false;
          cb(q);
        },
      },
    ],
  );
  body.querySelector('.vpic').appendChild(shopPic(id));
  const input = body.querySelector('#qtyN'),
    clamp = (v) => Math.max(1, Math.min(max, Math.floor(Number(v) || 1)));
  body.querySelectorAll('[data-d]').forEach((btn) => (btn.onclick = () => (input.value = clamp(Number(input.value) + Number(btn.dataset.d)))));
  body.querySelector('[data-max]').onclick = () => (input.value = max);
  input.onblur = () => (input.value = clamp(input.value));
  // Enter confirms
  input.onkeydown = (e) => {
    e.stopPropagation();
    if (e.key === 'Enter') {
      e.preventDefault();
      $('dlgBtns').lastChild.click();
    }
  };
  setTimeout(() => input.select(), 40);
}

// ---------- player menu buttons ----------
const other = () => pmOther;
$('pmTrade').onclick = () => {
  const o = other();
  closePlayerMenu();
  if (!o || !needOnline()) return;
  if (T) return toast('Finish your current trade first');
  pendingTrade = { to: o.id, at: Date.now() };
  Net.lsend('trade_req', o.id, {});
  toast('Trade request sent to ' + o.name);
};
$('pmFriend').onclick = () => {
  const o = other();
  closePlayerMenu();
  if (!o || !needOnline()) return;
  if (myFriends.some((f) => f.id === o.id)) return toast(o.name + ' is already your friend');
  Net.lsend('friend_req', o.id, {});
  toast('Friend request sent to ' + o.name);
};
$('pmMessage').onclick = () => {
  const o = other();
  closePlayerMenu();
  if (o && needOnline()) composeMessage(o.id, o.name);
};
// (Email and Gift were taken out of the player menu, owner Oct 20 2026: Email stays in Menu -> Email; gifts that
// still arrive from older versions of the game are still received)
$('pmAccess').onclick = () => {
  const o = other();
  closePlayerMenu();
  if (!o || !isOwner()) return;
  if (lockCfg.access.includes(lc(o.name))) {
    takeAccess(o.name);
    toast(o.name + " can't build here anymore");
  } else {
    giveAccess(o.name);
    toast(o.name + ' can now build in ' + worldName);
  }
  saveWorld();
};
// the owner pulls the player to where the owner stands (checked by the server like a kick: lock.js / net.js)
$('pmPull').onclick = () => {
  const o = other();
  closePlayerMenu();
  if (!o || !canBoss(o)) return;
  if (!Net.remotes.has(o.id)) return toast(o.name + ' already left');
  Net.sendKick(o.id, 'pull', Math.round(P.x), Math.round(P.y)).then((err) => toast(err || 'Pulled ' + o.name + ' here'));
};
// Spawn: back to the main door, like Spawn in the Gold Lock window (lock.js askKick; owner, Oct 22 2026: was Kick)
$('pmSpawn').onclick = () => {
  const o = other();
  closePlayerMenu();
  if (!o || !canBoss(o)) return;
  if (!Net.remotes.has(o.id)) return toast(o.name + ' already left');
  askKick(o.id, 'spawn');
};
// Ban from this world (owner, Oct 22 2026): kicked out now and kept out for the time picked (server: world_bans).
// Lifted in the Gold Lock window (Banned players).
// may I pull / spawn / kick / ban player o here? The owner: anyone but themself. A co-owner (access list, lock.js
// isAdmin): anyone who isn't the owner or another co-owner. (The server checks the same: kick_player / ban_from_world.)
const canBoss = (o) => !!(o && worldOwner && isAdmin() && lc(o.name) !== lc(playerName) && (isOwner() || !isAdminName(o.name)));
const BAN_TIMES = [
  [10, '10 minutes'],
  [60, '1 hour'],
  [1440, '1 day'],
  [10080, '1 week'],
  [0, 'Until I lift it'],
];
$('pmBan').onclick = () => {
  const o = other();
  closePlayerMenu();
  if (!o || !canBoss(o)) return;
  askBan(o);
};
// the BAN? pop-up for player o ({ id, name }); also used by /ban in the chat
function askBan(o) {
  dialog(
    'BAN?',
    `<p class="dmsg">Ban <b>${esc(o.name)}</b> from <b>${esc(worldName)}</b>? They are sent out at once and can't come back in until the ban ends.</p>
     <label class="lfield" for="banFor">How long
       <select id="banFor">${BAN_TIMES.map(([m, t]) => `<option value="${m}"${m === 60 ? ' selected' : ''}>${t}</option>`).join('')}</select>
     </label>
     <p class="mnote">You can lift it any time: wrench the World Lock.</p>`,
    [
      { label: 'Cancel', cls: 'ghost', run: () => {} },
      {
        label: 'Ban',
        cls: 'danger',
        run: async (b) => {
          if (!canBoss(o)) return;
          const m = +b.querySelector('#banFor').value,
            err = await Net.banFromWorld(o.id, m || null);
          if (err) return toast(err), false;
          toast(o.name + ' is banned from ' + worldName + (m ? ' for ' + BAN_TIMES.find((x) => x[0] === m)[1] : ''));
          if (!$('lockwin').hidden) renderLockWin();
        },
      },
    ],
  );
}
// show the owner-only buttons with the right label whenever the menu opens
const _openPM = openPlayerMenu;
openPlayerMenu = function (o) {
  _openPM(o);
  // Pull: owner of a locked world, the player is in this world, and a server that checks it
  // (co-owners too: players on the access list, lock.js isAdmin; never on the owner or another co-owner: canBoss)
  $('pmPull').hidden = !(o && canBoss(o) && Net.secure && Net.remotes.has(o.id));
  // Spawn and Ban: owner / co-owner of a locked world (Ban needs the server's world_bans: Net.secure)
  $('pmSpawn').hidden = !(o && canBoss(o) && Net.remotes.has(o.id));
  $('pmBan').hidden = !(o && canBoss(o) && Net.secure && worldName !== LOBBY_WORLD);
  const b = $('pmAccess');
  b.hidden = !(o && isOwner());
  if (o) b.textContent = lockCfg.access.includes(lc(o.name)) ? 'Remove building access' : 'Allow building here';
  $('pmFriend').textContent = o && myFriends.some((f) => f.id === o.id) ? 'Friends ✓' : 'Add Friend';
};

// ---------- messages ----------
function composeMessage(id, name) {
  dialog(
    'Message to ' + name,
    `<label class="lfield" for="dmText">Message<textarea id="dmText" maxlength="120" rows="3" placeholder="Say hi!"></textarea></label>`,
    [
      { label: 'Cancel', cls: 'ghost', run: () => {} },
      {
        label: 'Send',
        run: (b) => {
          const text = b.querySelector('#dmText').value.trim().slice(0, 120);
          if (!text) return false;
          if (!Net.people.has(id)) return toast(name + ' is offline. Try Email.'), false;
          Net.lsend('dm', id, { text });
          msgLog.unshift({ id, name, text, mine: true, at: Date.now() });
          P.say = { text, t: 4 };
          if (typeof chatAdd === 'function') chatAdd('friend', { n: playerName, to: name, t: text, mine: true, pm: true });
          else toast('Sent to ' + name);
        },
      },
    ],
  );
}
// a private message came in
Net.onLobby('dm', (p) => gotDM(p));
function gotDM(p) {
  const text = String(p.text || '').slice(0, 120),
    name = String(p.fn || 'Player').slice(0, 16);
  // FRIEND chat (chat.js, owner Nov 10 2026): a 'dm' marked fc goes to every online friend; only the chat's green line
  if (p.fc) {
    if (!myFriends.some((f) => f.id === p.from)) return; // (only from someone on our friends list)
    const r = Net.remotes.get(p.from);
    if (r) r.say = { text, t: 5 };
    if (typeof chatAdd === 'function') chatAdd('friend', { n: name, u: p.from, t: text });
    if (typeof toot === 'function') toot();
    return;
  }
  msgLog.unshift({ id: p.from, name, text, mine: false, at: Date.now() });
  msgLog.length = Math.min(msgLog.length, 40);
  const r = Net.remotes.get(p.from);
  if (r) r.say = { text, t: 5 };
  // a private message shows in the chat panel too (FRIEND colour, "(private)"), not as a pop-up
  if (typeof chatAdd === 'function') chatAdd('friend', { n: name, u: p.from, t: text, pm: true });
  else toast(name + ': ' + text);
  Native.haptic('light');
  if (typeof toot === 'function') toot();
  if (!mailShown()) {
    dmUnread++;
    if ($('menu').hidden) dmUnseen++;
  }
  updateBadge();
  refreshMenu('email');
}

// ---------- email ----------
function composeMail(id, name, subject) {
  dialog(
    'Email to ' + name,
    `<label class="lfield" for="emSub">Subject<input id="emSub" maxlength="40" value="${esc(subject || '')}" /></label>
     <label class="lfield" for="emBody">Message<textarea id="emBody" maxlength="500" rows="4"></textarea></label>
     <p class="mnote">They'll get it in Menu → Email, even if they're offline.</p>`,
    [
      { label: 'Cancel', cls: 'ghost', run: () => {} },
      {
        label: 'Send',
        run: async (b) => {
          const sub = b.querySelector('#emSub').value.trim().slice(0, 40) || '(no subject)',
            body = b.querySelector('#emBody').value.trim().slice(0, 500);
          if (!body) return toast('Write something first'), false;
          const err = await Net.sendMail(id, name, sub, body);
          if (err) return toast(err), false;
          toast('Email sent to ' + name);
        },
      },
    ],
  );
}
// the red numbers: menu button = unread emails + private messages since the menu was last opened; Email tab =
// unread emails + private messages not looked at in the Email tab
function updateBadge() {
  const mail = Net.online ? Net.unread() : 0,
    set = (el, n) => {
      el.hidden = !n;
      el.textContent = n > 9 ? '9+' : n;
    };
  set($('badge'), mail + dmUnseen);
  set($('emailBadge'), mail + dmUnread);
}
Net.onLobby('mail_ping', (p) => {
  Net.loadMail().then(() => {
    updateBadge();
    refreshMenu('email');
  });
  toast('New mail from ' + String(p.fn || 'someone').slice(0, 16));
});
setInterval(() => {
  if (Net.online && Net.me) Net.loadMail().then(updateBadge);
}, 60000);

// ---------- friends ----------
Net.onLobby('friend_req', async (p) => {
  const name = String(p.fn || 'Player').slice(0, 16);
  if (myFriends.some((f) => f.id === p.from)) return Net.lsend('friend_ok', p.from, {});
  if (await ask('Friend request', name + ' wants to be your friend.', 'Accept', 'Decline')) {
    addFriend(p.from, name);
    Net.lsend('friend_ok', p.from, {});
  } else Net.lsend('friend_no', p.from, {});
});
Net.onLobby('friend_ok', (p) => {
  const name = String(p.fn || 'Player').slice(0, 16);
  if (!myFriends.some((f) => f.id === p.from)) {
    addFriend(p.from, name);
    toast(name + ' is now your friend!');
  }
});
Net.onLobby('friend_no', (p) => toast(String(p.fn || 'They').slice(0, 16) + ' declined your friend request'));
function addFriend(id, name) {
  if (!myFriends.some((f) => f.id === id)) myFriends.push({ id, name });
  savePlayer();
  refreshMenu('friends');
}
Net.onLobby('people', () => refreshMenu('friends'));

// ---------- gifts ----------
// the items leave your bag at once and come back if the gift doesn't arrive
const pendingGifts = new Map();
// (Oct 27 2026, security) online, Shop-only items go through the server (gift_send / gift_take / gift_back,
// schema.sql): the sender must really own them, and the receiver gets only what the server hands over
const giftHeld = (id) => Wallet.on() && (SHOP.some((s) => s.id === id) || ((typeof Bag !== 'undefined' && Bag.on()) && !isKeyId(id)));
// is there room in the bag for n of id? (like addItem, without adding or a toast)
const giftRoom = (id, n) =>
  isGM() || n <= inv.filter((s) => s.id === id).reduce((r, s) => r + Math.max(0, MAXSTACK - s.qty), 0) + Math.max(0, bagSize() - bagCount()) * MAXSTACK;
async function sendGift(o, id, qty) {
  if (!Net.people.has(o.id)) return toast(o.name + ' is offline');
  // (Nov 28 2026) a GM gives only what was bought (ui/gmbag.js): the GM-tagged catalogue stays
  const rh = typeof gmRealHave === 'function' ? gmRealHave : have;
  if (isGM() && rh(id) < qty) return toast(typeof GM_NO_GIVE === 'string' ? GM_NO_GIVE : 'You only have ' + rh(id));
  if (rh(id) < qty) return toast('You only have ' + rh(id));
  let eid = null;
  if (giftHeld(id))
    try {
      eid = await Wallet.rpc('gift_send', { p_to: o.id, p_item: id, p_qty: qty });
    } catch (e) {
      return toast("Can't send that: " + e.message);
    }
  if (rh(id) < qty) {
    if (eid) Wallet.rpc('gift_back', { p_id: eid }).catch(() => {});
    return toast('You only have ' + rh(id));
  }
  const gid = Math.random().toString(36).slice(2, 10);
  if (eid && (typeof Bag !== 'undefined' && Bag.on())) Bag.pull(); // (the server took them out of your bag)
  else (typeof gmTakeReal === 'function' ? gmTakeReal(takeN) : takeN)(id, qty);
  pendingGifts.set(gid, {
    id,
    qty,
    eid,
    to: o.id,
    name: o.name,
    t: setTimeout(() => giftBack(gid, "The gift didn't arrive, it's back in your bag"), 10000),
  });
  Net.lsend('gift', o.id, { gid, item: id, qty, eid: eid || undefined });
  toast('Sending ' + qty + ' ' + itemName(id) + ' to ' + o.name + '…');
}
async function giftBack(gid, msg) {
  const g = pendingGifts.get(gid);
  if (!g) return;
  clearTimeout(g.t);
  pendingGifts.delete(gid);
  if (g.eid) {
    // held by the server: only comes back if it wasn't taken
    let r = 'gone';
    try {
      r = await Wallet.rpc('gift_back', { p_id: g.eid });
    } catch (e) {
      r = 'error';
    }
    if (r !== 'back') {
      savePlayer();
      return toast(r === 'gone' ? g.name + ' got your gift' : "Couldn't check the gift. Ask a GM if it's missing");
    }
  }
  if (g.eid && (typeof Bag !== 'undefined' && Bag.on())) Bag.pull(); // (back in your bag on the server)
  else giveN(g.id, g.qty);
  savePlayer();
  toast(msg);
}
Net.onLobby('gift', async (p) => {
  let id = String(p.item),
    qty = Math.floor(Number(p.qty));
  const name = String(p.fn || 'Someone').slice(0, 16);
  if (!tradable(id) || !(qty >= 1 && qty <= 100000)) return Net.lsend('gift_no', p.from, { gid: p.gid });
  if (Wallet.on() && (SHOP.some((s) => s.id === id) || p.eid)) {
    if (p.eid) {
      // a Shop-only item: what the server hands over, nothing else (room checked first: once taken it is ours)
      if (!giftRoom(id, qty)) return Net.lsend('gift_no', p.from, { gid: p.gid, full: 1 });
      let r = null;
      try {
        r = await Wallet.rpc('gift_take', { p_id: Number(p.eid) });
      } catch (e) {}
      if (!r) return Net.lsend('gift_no', p.from, { gid: p.gid });
      id = r.item;
      qty = r.qty;
      if ((typeof Bag !== 'undefined' && Bag.on())) Bag.pull(); // (in your bag on the server already)
      else if (!giveN(id, qty)) {
        // (only if the server's amount was more than the message said) pass the server's count back
        Wallet.rpc('give_item', { p_to: p.from, p_item: id, p_qty: qty }).catch(() => {});
        return toast("A gift didn't fit in your bag and went back");
      }
    } else {
      // a Shop item without the server: only if the server doesn't count that item
      let n = 0;
      try {
        n = await Wallet.rpc('my_owned', { p_item: id });
      } catch (e) {}
      if (n >= 0) return Net.lsend('gift_no', p.from, { gid: p.gid });
      if (!giveN(id, qty)) return Net.lsend('gift_no', p.from, { gid: p.gid, full: 1 });
    }
  } else if (!giveN(id, qty)) return Net.lsend('gift_no', p.from, { gid: p.gid, full: 1 });
  savePlayer();
  Net.lsend('gift_ok', p.from, { gid: p.gid });
  flyItems(p.from, 'me', [{ id, qty }], false);
  toast(name + ' sent you ' + qty + ' ' + itemName(id) + '!');
  Native.haptic('medium');
});
Net.onLobby('gift_ok', (p) => {
  const g = pendingGifts.get(p.gid);
  if (!g) return;
  clearTimeout(g.t);
  pendingGifts.delete(p.gid);
  if (isKeyId(g.id)) giveKeyTo(keyWorld(g.id), g.to); // the key moves on the server too
  savePlayer();
  flyItems('me', g.to, [{ id: g.id, qty: g.qty }], true);
  toast(g.name + ' got your gift');
});
Net.onLobby('gift_no', (p) => giftBack(p.gid, p.full ? "Their bag is full. The gift is back in your bag" : "Gift refused, it's back in your bag"));

// ---------- trading ----------
// T: the open trade. Each side shows both offers; when both accept the same two offers,
// each side gives its own items and takes the other's.
let T = null,
  pendingTrade = null;
const TRADE_MAX = 4; // (owner, Nov 24 2026: 4 items a side, was 6)
Net.onLobby('trade_req', async (p) => {
  const name = String(p.fn || 'Player').slice(0, 16);
  if (T) return Net.lsend('trade_no', p.from, { busy: 1 });
  if (await ask('Trade', name + ' wants to trade with you.', 'Trade', 'No thanks')) {
    if (T) return Net.lsend('trade_no', p.from, { busy: 1 });
    Net.lsend('trade_yes', p.from, {});
    openTrade(p.from, name, false); // (we accepted their request)
  } else Net.lsend('trade_no', p.from, {});
});
Net.onLobby('trade_yes', (p) => {
  if (!pendingTrade || pendingTrade.to !== p.from || T) return;
  pendingTrade = null;
  openTrade(p.from, String(p.fn || 'Player').slice(0, 16), true); // (we asked for this trade)
});
Net.onLobby('trade_no', (p) => {
  pendingTrade = null;
  toast(String(p.fn || 'They').slice(0, 16) + (p.busy ? ' is busy trading' : ' said no to the trade'));
});
const cleanOffer = (items) =>
  (Array.isArray(items) ? items : [])
    .slice(0, TRADE_MAX)
    .map((x) => ({ id: String(x.id), qty: Math.floor(Number(x.qty)) }))
    .filter((x) => tradable(x.id) && x.qty >= 1);
Net.onLobby('trade_offer', (p) => {
  if (!T || T.with !== p.from || T.settling) return;
  T.theirs = cleanOffer(p.items);
  T.myOk = T.theirOk = false;
  renderTrade();
});
Net.onLobby('trade_accept', (p) => {
  if (!T || T.with !== p.from) return;
  T.theirOk = !!p.ok;
  T.theirSig = p.sig;
  tryFinishTrade();
  renderTrade();
});
Net.onLobby('trade_cancel', (p) => {
  if (T && T.with === p.from && !T.settling) endTrade(T.name + ' cancelled the trade');
});
function openTrade(id, name, asked = false) {
  T = { with: id, name, asked, mine: [], theirs: [], myOk: false, theirOk: false, theirSig: '' };
  closePlayerMenu();
  $('trade').hidden = false;
  renderTrade();
}
function endTrade(msg) {
  T = null;
  $('trade').hidden = true;
  if (msg) toast(msg);
}
const sigOf = (a, b) => JSON.stringify([a, b]);
function renderTrade() {
  if (!T) return;
  $('tradeWith').textContent = '';
  $('tMyName').textContent = playerName;
  $('tTheirName').textContent = T.name;
  // (owner, Nov 24 2026) 4 slots in a row, only the picture and how many (no names); an empty slot of yours adds
  const slots = (list, mine) => {
    let h = '';
    for (let k = 0; k < TRADE_MAX; k++) {
      const x = list[k];
      if (x)
        h += `<button type="button" class="tcell" ${mine ? `data-k="${k}"` : 'disabled'} title="${esc(itemName(x.id))}${mine ? ' (tap to remove)' : ''}" aria-label="${esc(x.qty + ' ' + itemName(x.id))}"><img src="${iconCanvas(x.id).toDataURL()}" alt=""><b>${x.qty > 999 ? fmtTradeQty(x.qty) : x.qty}</b></button>`;
      else h += `<button type="button" class="tcell tempty" ${mine ? 'data-add="1" title="Add item"' : 'disabled'}>${mine ? '+' : ''}</button>`;
    }
    return h;
  };
  $('tMine').innerHTML = slots(T.mine, true);
  $('tTheirs').innerHTML = slots(T.theirs, false);
  $('tMine')
    .querySelectorAll('[data-k]')
    .forEach(
      (b) =>
        (b.onclick = () => {
          if (T.settling) return;
          T.mine.splice(Number(b.dataset.k), 1);
          offerChanged();
        }),
    );
  $('tMine')
    .querySelectorAll('[data-add]')
    .forEach((b) => (b.onclick = () => $('tAdd').onclick()));
  $('tAdd').disabled = T.mine.length >= TRADE_MAX || !!T.settling;
  $('tAdd').hidden = true; // (owner, Dec 18 2026: no "+ Add item" button: tap an empty slot)
  $('tMyOk').hidden = !T.myOk;
  $('tTheirOk').hidden = !T.theirOk;
  $('tAccept').textContent = T.settling ? 'Finishing…' : T.myOk ? 'Waiting…' : 'Accept';
  $('tNote').textContent = T.myOk && !T.theirOk ? 'Waiting for ' + T.name + ' to accept.' : 'Tap a slot to add an item, then both press Accept. Changing an offer un-accepts both.';
}
const fmtTradeQty = (n) => (n >= 1e6 ? +(n / 1e6).toFixed(1) + 'M' : +(n / 1e3).toFixed(1) + 'K');
function offerChanged() {
  T.myOk = T.theirOk = false;
  Net.lsend('trade_offer', T.with, { items: T.mine });
  renderTrade();
}
$('tAdd').onclick = () => {
  if (!T || T.settling) return;
  if (T.mine.length >= TRADE_MAX) return toast('Up to ' + TRADE_MAX + ' items in a trade');
  pickItem('Add to trade', (id, qty) => {
    const x = T.mine.find((m) => m.id === id),
      total = (x ? x.qty : 0) + qty;
    const rh = typeof gmRealHave === 'function' ? gmRealHave : have; // (a GM: bought items only, ui/gmbag.js)
    if (isGM() && total > rh(id)) return toast(typeof GM_NO_GIVE === 'string' ? GM_NO_GIVE : 'You only have ' + rh(id));
    if (total > rh(id)) return toast('You only have ' + rh(id));
    if (x) x.qty = total;
    else T.mine.push({ id, qty });
    offerChanged();
  });
};
$('tAccept').onclick = () => {
  if (!T || T.settling) return;
  T.myOk = !T.myOk;
  Net.lsend('trade_accept', T.with, { ok: T.myOk, sig: sigOf(T.mine, T.theirs) });
  tryFinishTrade();
  renderTrade();
};
$('tCancel').onclick = () => {
  if (T && T.settling) return toast('The server is finishing the trade…');
  if (T) Net.lsend('trade_cancel', T.with, {});
  endTrade('Trade cancelled');
};
// (Oct 27 2026, security) online, the server settles the trade's gold and Shop-only items for BOTH sides in one
// go (trade_settle, schema.sql); only when it says 'done' do the bags change. Before, each game moved its own side
// and a changed game could take the other's items without paying.
const TRADE_WAIT_MS = 20000;
async function tryFinishTrade() {
  if (!T || T.settling || !T.myOk || !T.theirOk || T.theirSig !== sigOf(T.theirs, T.mine)) return;
  for (const x of T.mine)
    if ((typeof gmRealHave === 'function' ? gmRealHave : have)(x.id) < x.qty) {
      Net.lsend('trade_cancel', T.with, {});
      return endTrade("You don't have the items anymore. Trade cancelled");
    }
  const t = T;
  if (!Wallet.on()) return applyTrade(t, null); // offline / old server: as before
  t.settling = true;
  renderTrade();
  let r;
  try {
    await Wallet.flush();
    const start = Date.now();
    for (;;) {
      r = await Wallet.rpc('trade_settle', { p_with: t.with, p_give: t.mine, p_get: t.theirs });
      if (r.r !== 'waiting' || Date.now() - start > TRADE_WAIT_MS) break;
      await new Promise((ok) => setTimeout(ok, 800));
    }
    // still waiting: stop; the other side may have settled it in the meantime
    if (r.r === 'waiting') r = await Wallet.rpc('trade_unsettle', { p_with: t.with });
  } catch (e) {
    r = { r: 'failed', why: e.message };
  }
  if (r.r === 'done') return applyTrade(t, r);
  t.settling = false;
  if (T === t) endTrade(r.r === 'gone' ? T.name + " didn't finish the trade. Nothing moved" : "The trade didn't go through: " + (r.why || 'error') + '. Nothing moved');
}
// the bags change (the server already moved gold and Shop-only items when w is given)
function applyTrade(t, w) {
  // (build m) with the server bag the server already moved every item: only World Keys move here, then the bag is
  // asked for again (bag.js)
  const srv = !!w && (typeof Bag !== 'undefined' && Bag.on()),
    here = (x) => !(w && x.id === 'gold') && !(srv && !isKeyId(x.id));
  const take = typeof gmTakeReal === 'function' ? gmTakeReal(takeN) : takeN; // (a GM: from bought stacks, ui/gmbag.js)
  // what you give leaves your bag now (it flies off you)
  for (const x of t.mine) if (here(x)) take(x.id, x.qty);
  for (const x of t.mine) if (isKeyId(x.id)) giveKeyTo(keyWorld(x.id), t.with); // World Keys move on the server too
  savePlayer();
  // (owner, Dec 18 2026: "hindi sabay ... una muna yung nag request ng trade bago yung nag accept"; later: "tyaka lang
  // ma-bigay kapag napunta na yung animation dun sa trader") the items of the player who ASKED for the trade fly first,
  // then the other player's; what YOU get only goes into your bag (and gold into your wallet) when its flight has
  // landed on you. Each side tells the world about its own items when they start. Timers, not the flights, decide
  // when (a flight is only moved while it is drawn).
  const mineFirst = !!t.asked,
    first = mineFirst ? t.mine : t.theirs,
    d1 = tradeFlyMs(first.length),
    gap = first.length ? d1 + 120 : 0,
    flyMine = () => flyItems('me', t.with, t.mine, true, true),
    flyTheirs = () => flyItems(t.with, 'me', t.theirs, false, true),
    gotAt = mineFirst ? gap + tradeFlyMs(t.theirs.length) : d1;
  if (mineFirst) flyMine(), setTimeout(flyTheirs, gap);
  else flyTheirs(), setTimeout(flyMine, gap);
  setTimeout(() => {
    for (const x of t.theirs) if (here(x)) giveN(x.id, x.qty);
    if (srv) Bag.pull();
    if (w) Wallet.show(w);
    savePlayer();
    Native.haptic('medium');
  }, gotAt + 30);
  if (T === t) endTrade('Trade done with ' + t.name + '!');
  else toast('Trade done with ' + t.name + '!');
}

// ---------- menu tabs (Friends and Email) ----------
// (owner, Dec 20 2026: "yung email sa menu dun mo na lang ilagay sa friends ... gawin mo mail na lang") Mail is a
// button inside Friends now (FRIENDS / BLOCKED / MUTED / MAIL, ui/blockmute.js bmSub 'mail'); 'email' = that page
const mailShown = () => !$('menu').hidden && menuTab === 'friends' && typeof bmSub !== 'undefined' && bmSub === 'mail';
function refreshMenu(tab) {
  if (tab === 'email' ? mailShown() : !$('menu').hidden && menuTab === tab) renderMenu();
}
function friendsTab(el) {
  if (!Net.online) {
    el.innerHTML = `<p class="mlabel">Friends <span>0</span></p><div class="empty"><b>Friends need online play</b>Set up Supabase (see README) to meet other players.</div>`;
    return;
  }
  el.innerHTML = `<p class="mlabel">Friends <span>${myFriends.length}</span></p><ul class="mlist" id="mfriends"></ul>
    <p class="mnote">Hold the wrench and click a player, then pick Add Friend.</p>`;
  const ul = el.querySelector('#mfriends');
  if (!myFriends.length) ul.innerHTML = '<li class="empty"><b>No friends yet</b>Add players you meet in worlds.</li>';
  for (const f of myFriends) {
    const on = Net.people.get(f.id),
      li = document.createElement('li');
    li.className = 'frow';
    li.innerHTML = `<span class="fdot ${on ? 'on' : ''}"></span><span class="fn">${esc(f.name)}</span>
      <span class="fw">${on ? (on.world ? 'in ' + esc(on.world) : 'online') : 'offline'}</span>
      <span class="fbtns">${on ? '<button data-a="msg">Message</button>' : ''}${on && on.world && on.world !== worldName ? '<button data-a="go">Go</button>' : ''}<button data-a="mail">Mail</button><button data-a="rm" aria-label="Remove friend">✕</button></span>`;
    li.querySelector('[data-a="mail"]').onclick = () => composeMail(f.id, f.name);
    const m = li.querySelector('[data-a="msg"]');
    if (m) m.onclick = () => composeMessage(f.id, f.name);
    const g = li.querySelector('[data-a="go"]');
    if (g)
      g.onclick = () => {
        closeMenu();
        enterWorld(on.world).then((ok) => ok && toast('Entered ' + on.world));
      };
    li.querySelector('[data-a="rm"]').onclick = async () => {
      if (!(await ask('Remove friend', 'Remove ' + f.name + ' from your friends?', 'Remove', 'Keep'))) return;
      myFriends.splice(myFriends.indexOf(f), 1);
      if (Wallet.on()) Wallet.rpc('friend_remove', { p_id: f.id }).catch(() => {}); // (build m: who sees where you are)
      savePlayer();
      renderMenu();
    };
    ul.appendChild(li);
  }
}
let openMail = null;
function mailTab(el) {
  if (!Net.online) {
    el.innerHTML = `<p class="mlabel">Inbox <span>0</span></p><div class="empty"><b>Mail needs online play</b>Set up Supabase (see README) to send and get mail.</div>`;
    return;
  }
  el.innerHTML = `<p class="mlabel">Inbox <span>${Net.mail.length}</span></p><ul class="mlist" id="mmail"></ul>
    <p class="mlabel">Messages <span>${msgLog.length}</span></p><ul class="mlist mmsgs" id="mmsg"></ul>`;
  // looking at the Email tab = the messages are seen
  if (dmUnread || dmUnseen) {
    dmUnread = dmUnseen = 0;
    updateBadge();
  }
  const ul = el.querySelector('#mmail');
  if (!Net.mail.length) ul.innerHTML = '<li class="empty"><b>No mail</b>Emails from other players show up here.</li>';
  for (const m of Net.mail) {
    const li = document.createElement('li'),
      d = new Date(m.created_at);
    li.className = 'mrow' + (m.read ? '' : ' unread') + (openMail === m.id ? ' open' : '');
    li.innerHTML = `<button class="mhead"><b>${esc(m.from_name)}</b><span>${esc(m.subject)}</span><small>${d.toLocaleDateString()} ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small></button>
      ${openMail === m.id ? `<div class="mbody"><p>${esc(m.body)}</p><span class="nrow"><button data-a="re">Reply</button><button data-a="del">Delete</button></span></div>` : ''}`;
    li.querySelector('.mhead').onclick = () => {
      openMail = openMail === m.id ? null : m.id;
      if (!m.read) {
        m.read = true;
        Net.markRead(m.id);
        updateBadge();
      }
      renderMenu();
    };
    const re = li.querySelector('[data-a="re"]');
    if (re) re.onclick = () => composeMail(m.from_id, m.from_name, 'Re: ' + m.subject.replace(/^Re: /, ''));
    const del = li.querySelector('[data-a="del"]');
    if (del)
      del.onclick = () => {
        Net.deleteMail(m.id);
        Net.mail.splice(Net.mail.indexOf(m), 1);
        openMail = null;
        renderMenu();
      };
    ul.appendChild(li);
  }
  const ml = el.querySelector('#mmsg');
  if (!msgLog.length) ml.innerHTML = '<li class="empty"><b>No messages</b>Private messages from this session show up here.</li>';
  for (const m of msgLog) {
    const li = document.createElement('li');
    li.className = 'msgrow';
    li.innerHTML = `<b>${m.mine ? 'To ' : ''}${esc(m.name)}</b><span>${esc(m.text)}</span>${m.mine ? '' : '<button>Reply</button>'}`;
    const b = li.querySelector('button');
    if (b) b.onclick = () => composeMessage(m.id, m.name);
    ml.appendChild(li);
  }
  if (Net.me && !mailTab.busy) {
    mailTab.busy = true;
    Net.loadMail().then((ok) => {
      mailTab.busy = false;
      updateBadge();
      if (ok && mailShown() && el.querySelectorAll('.mrow').length !== Net.mail.length) renderMenu();
    });
  }
}

// ---------- local chat (this world) ----------
// (owner, Nov 10 2026) no pop-up any more: local chat is the LOCAL mode of the chat panel at the top left (chat.js in
// globalchat.js). It still shows as a speech bubble over your head. Enter (keyboard) opens the panel in LOCAL mode.
const chatLog = []; // { name, text, mine } for this world, newest last
function openChat() {
  if (!inWorld) return;
  for (const k in keys) keys[k] = false;
  ptr.down = false;
  if (typeof chatOpen === 'function') chatOpen(true, 'local');
}
// spam limit: up to CHAT_BURST messages close together, then a cooldown
let chatTimes = [],
  chatWaitUntil = 0;
function chatWait() {
  return Math.max(0, Math.ceil((chatWaitUntil - Date.now()) / 1000));
}
// returns (a promise of) false when nothing went out: the pop-up then stays open with the text still in it
let chatBusy = false;
async function sendChat(raw) {
  const text = String(raw || '').trim().slice(0, CHAT_MAX);
  if (!text || chatBusy) return false;
  if (text[0] === '/') return chatCommand(text); // /pull, /kick, /ban, /troll: never sent as chat
  // (owner, Nov 13 2026) nobody chats in the LOBBY, only /commands (globalchat.js gSend says so first; server send_chat)
  if (typeof inWorld !== 'undefined' && inWorld && worldName === LOBBY_WORLD) return toast('No chatting in the LOBBY: only /commands (/help)'), false;
  if (chatWait()) return toast('Too fast! Wait ' + chatWait() + 's before chatting again'), false;
  const t = Date.now();
  chatTimes = chatTimes.filter((s) => t - s < CHAT_WINDOW * 1000);
  chatTimes.push(t);
  if (chatTimes.length >= CHAT_BURST) {
    chatTimes = [];
    chatWaitUntil = t + CHAT_COOLDOWN * 1000;
  }
  // online: only shown as said once it really went out (not while reconnecting, not when the server says no)
  if (Net.online) {
    chatBusy = true;
    let err;
    try {
      err = await Net.sendChat(text);
    } catch (e) {
      err = 'Your message was not sent. Try again.';
    }
    chatBusy = false;
    if (err) return toast(err), false;
  }
  P.say = { text, t: 4 };
  chatLog.push({ name: playerName, text, mine: true });
  if (chatLog.length > 60) chatLog.shift();
  if (typeof chatAdd === 'function') chatAdd('local', { n: playerName, u: Net.me && Net.me.id, t: text, mine: true });
  return true;
}
// ---------- chat commands (owner, Oct 23 2026) ----------
// Typed in the chat, start with "/", never shown as chat: /pull NAME, /kick NAME, /ban NAME (the owner of a locked
// world, same rules as the wrench player menu: Pull, Kick out, Ban from this world). NAME is a player in this world;
// the start of a name is enough when only one player matches. /help lists them.
// Returns false (chat stays open with the text), 'keep' (another pop-up opened) or true (done, chat closes).
const CHAT_CMDS = {
  pull: 'pull a player to you',
  kick: 'kick a player out of this world',
  ban: 'ban a player from this world',
};
function chatPlayer(q) {
  q = lc(String(q || '').replace(/^@/, '').trim());
  if (!q) return null;
  const all = [...Net.remotes.values()].filter((r) => r && r.name);
  return all.find((r) => lc(r.name) === q) || (all.filter((r) => lc(r.name).startsWith(q)).length === 1 ? all.find((r) => lc(r.name).startsWith(q)) : null);
}
function chatCommand(text) {
  const [cmd0, ...rest] = text.slice(1).trim().split(/\s+/),
    cmd = lc(cmd0 || ''),
    arg = rest.join(' ');
  // /troll: a face for a few seconds (/facejoke removed: owner, Nov 28 2026) (render.js jokeFace); anyone, anywhere, not in the chat list
  // /dance: dance on the spot (jump.js) until you move
  if (cmd === 'dance') {
    P.dance = !P.dance;
    if (P.dance) P.danceT = now;
    return true;
  }
  // (Dec 18 2026) /center or /arrow: an arrow to the bottom middle tile of the world, gone once you stand on it (ui/centerarrow.js)
  if ((cmd === 'center' || cmd === 'arrow') && typeof caCommand === 'function') return caCommand();
  // /thumbsup, /love, /omg, /sleep (emotes.js); others see them too
  if (typeof emoteCommand === 'function' && emoteCommand(cmd)) return true;
  if (cmd === 'troll') {
    P.jokeKind = 'troll';
    P.jokeUntil = now + JOKE_MS;
    return true;
  }
  // GM only (owner, Oct 27 2026): /gban NAME [reason] bans the account everywhere (it is thrown out within ~20 s),
  // /gunban NAME lifts it. For everyone else these are unknown commands and never shown in the list.
  if ((cmd === 'gban' || cmd === 'gunban') && isGM()) return gmBanCommand(cmd, rest);
  if (cmd === 'cheats' && isGM()) return openCheats(), 'keep';
  // (Nov 23 2026, bootflow.js) /maint on [minutes] [message], /maint off
  if (cmd === 'maint' && isGM() && typeof maintCommand === 'function') return maintCommand(rest);
  if (!CHAT_CMDS[cmd]) {
    toast(
      (cmd && cmd !== 'help' ? 'Unknown command /' + cmd + '. ' : '') +
        'Commands: ' + Object.keys(CHAT_CMDS).map((c) => '/' + c + ' NAME').join(', ') + ', /troll, /dance, /center, /nice, /love, /omg, /cry, /angry, /sleep' +
        (isGM() ? '. GM: /gban NAME reason, /gunban NAME, /cheats, /maint on [minutes] [message], /maint off' : ''),
    );
    return false;
  }
  if (!arg) return toast('Type /' + cmd + ' and the player\'s name (' + CHAT_CMDS[cmd] + ')'), false;
  if (!Net.online) return toast('/' + cmd + ' works when playing online'), false;
  if (!worldOwner || !isAdmin()) return toast('Only the owner of this locked world (or players with access) can use /' + cmd), false;
  const o = chatPlayer(arg);
  if (!o) return toast('No player called "' + arg + '" in this world'), false;
  if (!canBoss(o)) return toast("You can't /" + cmd + ' ' + o.name + ': they have access here too'), false;
  if (cmd === 'pull') {
    if (!Net.secure) return toast('Pull needs the new server setup (supabase/schema.sql)'), false;
    Net.sendKick(o.id, 'pull', Math.round(P.x), Math.round(P.y)).then((err) => toast(err || 'Pulled ' + o.name + ' here'));
    return true;
  }
  if (cmd === 'kick') {
    Net.sendKick(o.id, 'out').then((err) => toast(err || 'Kicked ' + o.name));
    return true;
  }
  // ban: the same pop-up as the wrench menu, to pick how long
  if (!Net.secure || worldName === LOBBY_WORLD) return toast(worldName === LOBBY_WORLD ? "Nobody can be banned from the LOBBY" : 'Bans need the new server setup (supabase/schema.sql)'), false;
  askBan(o);
  return 'keep';
}
const GBAN_TIMES = [
  [0, 'Permanent'],
  [12, '12 years'],
  [5, '5 years'],
  [1, '1 year'],
];
function gmBanCommand(cmd, rest) {
  const name = String(rest[0] || '').replace(/^@/, '').trim(),
    reason = rest.slice(1).join(' ').trim().slice(0, 200) || 'Cheating';
  if (!name) return toast(cmd === 'gban' ? 'Type /gban NAME reason' : 'Type /gunban NAME'), false;
  if (!Net.online || !Net.secure) return toast('/' + cmd + ' works when playing online'), false;
  if (cmd === 'gunban') {
    Net.gmBan(name, false, '').then((err) => toast(err || name + ' can play again'));
    return true;
  }
  // (owner, Dec 25 2026) pick how long: permanent, 12 / 5 / 1 years (/gunban lifts any of them, end and all)
  const ch = GBAN_TIMES.map(([y, t], i) =>
    `<label class="gbopt"><input type="radio" name="gbFor" value="${y}"${i === 0 ? ' checked' : ''}><span>${t}</span></label>`).join('');
  dialog(
    'BAN ' + name.toUpperCase() + '?',
    `<p class="dmsg">Ban <b>${esc(name)}</b> from the whole game? They can still log in, but only see the banned page.</p>
     <p class="mlabel">How long</p><div class="gbopts">${ch}</div>
     <label class="lfield" for="gbWhy">Reason <input id="gbWhy" maxlength="200" value="${esc(reason)}"></label>`,
    [
      { label: 'Cancel', cls: 'ghost', run: () => {} },
      {
        label: 'Ban',
        cls: 'danger',
        run: async (b) => {
          const y = +(b.querySelector('input[name=gbFor]:checked') || {}).value || 0,
            why = (b.querySelector('#gbWhy').value || '').trim().slice(0, 200) || 'Cheating',
            err = await Net.gmBanFor(name, why, y);
          if (err) return toast(err), false;
          toast(name + ' is banned ' + (y ? 'for ' + GBAN_TIMES.find((x) => x[0] === y)[1].toLowerCase() : 'permanently'));
        },
      },
    ],
  );
  return 'keep';
}
// other players get the same limit here too, so a changed game can't flood everyone's screen
const chatHeard = new Map(); // player id -> times of their recent messages
Net.onChat = (p) => {
  const text = String(p.text || '').slice(0, CHAT_MAX),
    name = String(p.n || 'Player').slice(0, 16);
  if (!text) return;
  const t = Date.now(),
    // a normal game never sends more than CHAT_BURST within one cooldown (a bit less, for network jitter)
    heard = (chatHeard.get(p.id) || []).filter((s) => t - s < CHAT_COOLDOWN * 800);
  if (heard.length >= CHAT_BURST) return;
  heard.push(t);
  chatHeard.set(p.id, heard);
  const r = Net.remotes.get(p.id);
  if (r) r.say = { text, t: 5 };
  chatLog.push({ name, text, mine: false });
  if (chatLog.length > 60) chatLog.shift();
  if (typeof chatAdd === 'function') chatAdd('local', { n: name, u: p.id, t: text });
};
