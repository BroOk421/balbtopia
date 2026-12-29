// THE SERVER BAG (owner, Nov 12 2026, build m: "nobody plays yet, so fix it: it really must be on the server").
// Online (Wallet.on(), not a GM) the server's `bag` table is the truth of what you own: the bag + hotbar + what you
// wear (not gold / Balb Coins: the wallet; not World Keys: world_keys). This game's bag is a copy of it.
// - LOGIN: `Bag.start()` (signInOnline wrapper) asks bag_get (the first time the server copies your save) and makes
//   the bag match. Until then nothing is sent.
// - PLAY: every BAG_EVERY ms the difference between what this game has (`bagLocal`: bag stacks + worn + `stash`) and
//   what the server last said (`base`) goes to bag_sync. Losses are always taken; gains up to the server's hourly
//   amount per rarity (the rest waits there: `held`, and comes later); Shop-only items only back out of what players
//   lost. The answer is the new truth: the bag is made to match it, keeping what changed here meanwhile
//   (target = server + (now - what was sent)).
// - THINGS THE SERVER MOVES (trades, gifts, Mailbox letters, the Shop, level rewards, lock compressing): those games
//   no longer change the bag themselves when `Bag.on()`; they call `Bag.pull()` and the item shows up (or goes) when
//   the server's answer comes (social.js applyTrade / sendGift / gifts, mailbox.js, shop.js buy / compressLock /
//   breakLock, levels.js).
// - Room: what the server gives that doesn't fit waits in `stash` (counted as yours, moved into the bag when there is
//   room; a toast says so). What the server says you DON'T have is taken out of the bag (then what you wear).
// - Offline / old server (no bag_get) / a GM: off, the bag works as before.
// Loaded before main.js.
// ===== server bag =====
const BAG_EVERY = 1500;
const Bag = (() => {
  let on = false,
    base = new Map(), // the server's last answer
    busy = false,
    again = false,
    lastT = 0,
    stashNote = 0,
    heldN = -1, // (-1: not known yet this session)
    heldNote = -1e9,
    refusedNote = -1e9,
    gm = false, // (Nov 24 2026) a GM: no server bag, but what the GM loses is told to the server (gmLost)
    gmBase = new Map(),
    gmBusy = false;
  const stash = new Map(); // given by the server, no room in the bag yet
  const skip = (id) => !id || id === 'gold' || id === 'fist' || id === 'wrench' || (typeof isKeyId === 'function' && isKeyId(id)) || !ITEMS[id];
  // what this game has: bag stacks + worn + stash
  function local() {
    const m = new Map(),
      add = (id, n) => !skip(id) && n > 0 && m.set(id, (m.get(id) || 0) + n);
    for (const s of inv) if (s && !(gm && s.gm)) add(s.id, s.qty | 0); // (a GM's catalogue stacks aren't real: ui/gmbag.js)
    for (const k in equipped) if (equipped[k]) add(equipped[k], 1);
    for (const [id, n] of stash) add(id, n);
    return m;
  }
  const roomOf = (id, n) => {
    if (typeof roomFor === 'function') {
      let k = n;
      while (k > 0 && !roomFor(id, k)) k = Math.floor(k / 2);
      return k;
    }
    return n;
  };
  function addLocal(id, n) {
    const k = roomOf(id, n);
    if (k > 0) {
      // (addItem without its "Bag is full" toast: room was checked)
      addItem(id, k);
    }
    if (n - k > 0) {
      stash.set(id, (stash.get(id) || 0) + n - k);
      if (now - stashNote > 8000) {
        stashNote = now;
        toast('Bag is full: some items wait for room (they are safe)');
      }
    }
  }
  function removeLocal(id, n) {
    // the stash first, then the bag, then what you wear
    const st = Math.min(n, stash.get(id) || 0);
    if (st) {
      n -= st;
      if (stash.get(id) - st > 0) stash.set(id, stash.get(id) - st);
      else stash.delete(id);
    }
    while (n > 0) {
      const s = inv.find((o) => o.id === id);
      if (!s) break;
      const k = Math.min(n, s.qty);
      takeItem(id, k);
      n -= k;
    }
    for (const sl in equipped)
      if (n > 0 && equipped[sl] === id) {
        equipped[sl] = null;
        if (hand === id) hand = 'fist';
        n--;
      }
  }
  // make the bag = server + what changed here since `snap`
  const retried = new Set(),
    RETRY_MS = 2500;
  function apply(d, snap) {
    if (!d || typeof d.items !== 'object') return;
    const S = new Map(Object.entries(d.items).map(([k, v]) => [k, +v || 0])),
      L = local(),
      ids = new Set([...S.keys(), ...L.keys(), ...snap.keys()]);
    let changed = false;
    // (Nov 28 2026, owner: a GM's drop picked up at once was refused) a Shop-only item the server refused is kept
    // ONE more time and asked again RETRY_MS later (the GM's game may not have told the server about it yet); a
    // second refusal takes it away as before
    const refused = d.refused || {},
      gone = []; // refused a second time: taken away (the toast below names them)
    let retry = false;
    for (const id of ids) {
      if (skip(id)) continue;
      if (refused[id] && !retried.has(id)) {
        retried.add(id);
        retry = true;
        continue;
      }
      if (refused[id]) gone.push(id);
      retried.delete(id);
      const target = Math.max(0, (S.get(id) || 0) + ((L.get(id) || 0) - (snap.get(id) || 0))),
        cur = L.get(id) || 0;
      if (target > cur) addLocal(id, target - cur), (changed = true);
      else if (target < cur) removeLocal(id, cur - target), (changed = true);
    }
    base = S;
    const h = Object.values(d.held || {}).reduce((a, b) => a + (+b || 0), 0);
    // (Dec 29 2026) only when more starts waiting during play: what was already waiting when you came in isn't news
    // (the first answer of the session just notes it)
    if (heldN >= 0 && h > heldN && now - heldNote > 30000) {
      heldNote = now;
      // (Dec 29 2026) which ones: the three biggest by name, so it's clear what is waiting
      const top = Object.entries(d.held || {})
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([id, q]) => (+q).toLocaleString() + ' ' + ((ITEMS[id] && ITEMS[id].name) || id))
        .join(', ');
      toast(h + ' item' + (h > 1 ? 's' : '') + ' will come a little later (hourly limit): they are safe on the server' + (top ? ' (' + top + ')' : ''));
    }
    heldN = h;
    Bag.held = d.held || {};
    if (retry) setTimeout(() => on && sync(true), RETRY_MS);
    if (gone.length) {
      console.warn('bag: the server refused', d.refused);
      // (Nov 24 2026) say so instead of the item silently going away
      if (now - refusedNote > 8000) {
        refusedNote = now;
        const ids = gone,
          nm = (id) => (ITEMS[id] ? ITEMS[id].name : id);
        toast(nm(ids[0]) + (ids.length > 1 ? ' and ' + (ids.length - 1) + ' more' : '') + " couldn't go into your bag: the server has no record of it (Shop item)");
      }
    }
    if (changed) {
      renderBars();
      if (typeof savePlayer === 'function') savePlayer();
    }
  }
  // the stash into the bag when there is room
  function unstash() {
    for (const [id, n] of [...stash]) {
      const k = roomOf(id, n);
      if (k <= 0) continue;
      if (n - k > 0) stash.set(id, n - k);
      else stash.delete(id);
      addItem(id, k);
    }
  }
  async function sync(force) {
    if (!on) return;
    if (busy) return void (again = again || force);
    busy = true;
    try {
      unstash();
      const snap = local(),
        delta = {};
      let n = 0;
      for (const id of new Set([...snap.keys(), ...base.keys()])) {
        const dlt = (snap.get(id) || 0) - (base.get(id) || 0);
        if (dlt && n < 200) (delta[id] = dlt), n++;
      }
      if (!n && !force) return;
      const d = await Wallet.rpc('bag_sync', { p_delta: delta });
      apply(d, snap);
      lastT = now;
    } catch (e) {
      console.warn('bag sync', e);
    } finally {
      busy = false;
      if (again) {
        again = false;
        setTimeout(() => sync(true), 0);
      }
    }
  }
  // A GM (Nov 24 2026, owner: a player with access took a GM's items out of a Display Box / Mannequin and they never
  // reached his bag): the GM's bag isn't kept on the server, so whatever the GM LOSES here (put in a Display Box /
  // Mannequin / Vending Machine, placed, dropped...) is sent to bag_gm_lost every BAG_EVERY; its Shop-only items go
  // into the server's pool, so the player who takes them gets them. Gains are not sent (GMs have no limits).
  async function gmLost() {
    if (!gm || gmBusy) return;
    const snap = local(),
      delta = {};
    let n = 0;
    for (const [id, q] of gmBase) {
      const lost = q - (snap.get(id) || 0);
      if (lost > 0 && n < 200) (delta[id] = lost), n++;
    }
    if (!n) return void (gmBase = snap);
    gmBusy = true;
    try {
      await Wallet.rpc('bag_gm_lost', { p_delta: delta });
      gmBase = snap;
    } catch (e) {
      // an older server without bag_gm_lost: stop trying
      console.warn('bag: gm lost', e && e.message);
      if (/function|does not exist|schema cache/i.test((e && e.message) || '')) gm = false;
    } finally {
      gmBusy = false;
    }
  }
  async function start() {
    on = false;
    gm = false;
    base = new Map();
    stash.clear();
    if (Wallet.on() && isGM()) {
      gm = true;
      gmBase = local();
      return;
    }
    if (!Wallet.on() || isGM()) return;
    try {
      const snap = local(),
        d = await Wallet.rpc('bag_get');
      // (the first answer: the server's bag IS the bag; what changed while asking is kept)
      apply(d, snap);
      on = true;
    } catch (e) {
      // an older server without the bag: as before
      console.warn('bag: off', e && e.message);
    }
  }
  // lock compressing on the server (100 of one -> 1 of the next, or back)
  async function lockConvert(id, up) {
    if (!on) return false;
    await idle();
    busy = true;
    try {
      const snap = local(),
        d = await Wallet.rpc('bag_lock_convert', { p_item: id, p_up: !!up });
      apply(d, snap);
      return true;
    } catch (e) {
      toast(e.message || 'Try again');
      return false;
    } finally {
      busy = false;
    }
  }
  const idle = async () => {
    for (let k = 0; busy && k < 100; k++) await new Promise((r) => setTimeout(r, 50));
  };
  setInterval(() => on && now - lastT >= BAG_EVERY - 50 && sync(false), 500);
  setInterval(() => gm && gmLost(), BAG_EVERY);
  // (Nov 28 2026, owner: "nawawala talaga kapag floating drop ng gm tapos kinuha ng player") a GM's drop never leaves
  // the GM's bag (ui.js askDrop: a GM's items never run out, it calls spawnItemDrop straight), so gmLost's
  // before / after count never saw it and the server's pool never got it: the player who picked it up had it refused
  // and it vanished. Now every drop of a GM is told to the server AT ONCE with its exact amount (queued while one is
  // on its way, retried on a failure), so it can be picked up.
  const gmQ = {};
  let gmQBusy = false;
  async function gmDropSend() {
    if (gmQBusy || !Object.keys(gmQ).length) return;
    gmQBusy = true;
    const delta = { ...gmQ };
    for (const k in delta) delete gmQ[k];
    try {
      await Wallet.rpc('bag_gm_lost', { p_delta: delta });
    } catch (e) {
      console.warn('bag: gm drop', e && e.message);
      if (!/function|does not exist|schema cache|GM only/i.test((e && e.message) || ''))
        for (const k in delta) gmQ[k] = (gmQ[k] || 0) + delta[k]; // (back in the queue: next try)
    } finally {
      gmQBusy = false;
      if (Object.keys(gmQ).length) setTimeout(gmDropSend, 1000);
    }
  }
  addEventListener('DOMContentLoaded', () => {
    spawnItemDrop = ((prev) =>
      function (id, q, ...a) {
        const r = prev(id, q, ...a);
        if (gm && ITEMS[id] && !ITEMS[id].key && q > 0) {
          // what really left the bag (dropItem / dropFromSlot) is seen by gmLost's count: only the rest is sent here
          gmBase.set(id, Math.min(gmBase.get(id) || 0, have(id)));
          gmQ[id] = (gmQ[id] || 0) + Math.floor(q);
          gmDropSend();
        }
        return r;
      })(spawnItemDrop);
  });
  addEventListener('pagehide', () => (on ? sync(false) : gm && gmLost()));
  return {
    on: () => on,
    start,
    sync,
    pull: () => sync(true), // the server moved something: ask for the bag now
    lockConvert,
    gmRebase: () => gm && (gmBase = local()), // (ui/gmbag.js: an old GM save's stacks just became the catalogue)
    stash,
    held: {},
    local,
  };
})();
// login: the server's bag
signInOnline = ((prev) =>
  async function (...a) {
    const err = await prev(...a);
    if (!err) await Bag.start();
    return err;
  })(signInOnline);
