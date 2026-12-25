// Worlds: saving and loading (in this browser), entering worlds, ownership with a Gold Lock,
// and the world list that opens at the main door.
// ===== worlds =====
let worldName = START_WORLD,
  worldOwner = null, // player name of whoever placed the Gold Lock, or null
  playerName = 'Player',
  inWorld = false; // true once a world has been entered (so we never save an unplayed world)
// The world list is private: each account only sees the worlds it went into (or made by typing a name),
// newest first, plus LOBBY and RECIPES. [{ n: name, o: owner when last seen, t: when }]
let seenWorlds = [];
const SEEN_MAX = 40;
function rememberWorld(name) {
  if (name === LOBBY_WORLD || name === RECIPES_WORLD) return;
  seenWorlds = [{ n: name, o: worldOwner || null, t: Date.now() }, ...seenWorlds.filter((s) => s.n !== name)].slice(0, SEEN_MAX);
}

const SAVE_KEY = 'balbtopia.v1';
const NAME_RE = /^[A-Z0-9]{1,16}$/;

// ---------- storage (localStorage, wrapped so the game still runs without it) ----------
function store() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY)) || {};
    s.worlds = s.worlds || {};
    s.players = s.players || {};
    return s;
  } catch (e) {
    return { worlds: {}, players: {} };
  }
}
function putStore(s) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(s));
    return true;
  } catch (e) {
    return false;
  }
}
const toB64 = (u8) => {
  let s = '';
  for (let i = 0; i < u8.length; i += 4096) s += String.fromCharCode.apply(null, u8.subarray(i, i + 4096));
  return btoa(s);
};
const fromB64 = (b, into) => {
  const s = atob(b);
  for (let i = 0; i < into.length; i++) into[i] = s.charCodeAt(i);
};

// Block numbers above 254 (owner, Oct 26 2026: more blocks than one byte holds). fg is a Uint16Array in memory, but
// the saved `fg` stays ONE BYTE per tile (the server's lock checks read those bytes): 0-254 as they are, 255 means
// "look in `fgx`", which holds the number - 254 (so blocks 255-509). Saves made before this have no fgx.
// (Nov 13 2026) Blocks 510+ (Ceiling Spotlights, Christmas Lights) were saved as 509 (fgx tops out at 255) and came
// back as Octagon Wall Signs. Now fgx 255 + `fgy` (one more byte per tile, only saved when a world has such a block)
// = 509 + fgy: blocks up to 764. Old saves / no fgy = 509 as before. The server keeps fgy like any other field.
const FG_EXT = 255;
function fgBytes() {
  const lo = new Uint8Array(fg.length),
    hi = new Uint8Array(fg.length);
  let top = null;
  for (let i = 0; i < fg.length; i++) {
    const t = fg[i];
    if (t < FG_EXT) lo[i] = t;
    else {
      lo[i] = FG_EXT;
      hi[i] = Math.min(255, t - 254);
      // (also for 509 itself, as a 0: then a world with fgx 255 anywhere always carries a fresh fgy, never an old one)
      if (t >= 509) (top ||= new Uint8Array(fg.length))[i] = Math.min(255, t - 509);
    }
  }
  return [lo, hi, top];
}
function setFgBytes(loB64, hiB64, topB64) {
  const lo = new Uint8Array(fg.length),
    hi = new Uint8Array(fg.length),
    top = typeof topB64 === 'string' ? new Uint8Array(fg.length) : null;
  fromB64(loB64, lo);
  if (typeof hiB64 === 'string') fromB64(hiB64, hi);
  if (top) fromB64(topB64, top);
  for (let i = 0; i < fg.length; i++) {
    if (lo[i] !== FG_EXT) {
      fg[i] = lo[i];
      continue;
    }
    const t = hi[i] === 255 && top && top[i] ? 509 + top[i] : 254 + hi[i];
    fg[i] = hi[i] && BLOCK[t] ? t : 0;
  }
}
function worldData() {
  const [fgLo, fgHi, fgTop] = fgBytes(),
    dl = savedDrops(MAX_DROPS);
  return {
    fg: toB64(fgLo),
    fgx: toB64(fgHi),
    ...(fgTop ? { fgy: toB64(fgTop) } : {}), // (only when a block 509+ is in the world)
    bg: toB64(bg),
    vari: toB64(vari),
    door: [door.x, door.y],
    owner: worldOwner,
    lock: lockCfg,
    trees: [...trees].map(([i, t]) => [i, t.seed, t.planted, t.fruit, t.spliced ? 1 : 0, t.pa || 0]),
    jam: jamInfo(), // jammers placed here (Signal Jammer hides the world from the list)
    signs: [...signs].filter(([i]) => hasTextT(fg[i])), // [tile, text] of every sign with writing (and door destination)
    rv: worldRV, // RECIPES world only: the recipe list it was built from
    disp: [...displays].filter(([i]) => isDispT(fg[i])), // [tile, item] in every Display Box
    mann: [...manns].filter(([i]) => isMannT(fg[i])), // [tile, { slot: item }] worn by every Mannequin
    vends: [...vends].filter(([i]) => isVendT(fg[i])), // [tile, machine] of every Vending Machine
    songs: [...pianoSongs].filter(([i]) => isPianoT(fg[i])), // [tile, song] of every Piano with a song (music.js)
    osongs: ownerSongs, // the world's song list: its owner's saved songs, shown to others at its Pianos (music.js)
    // floating drops stay in the world: [uid, item, qty, x, y, dropped at (ms), dropped by]
    // (owner's bug, Oct 31 2026: coins and items left floating vanished) over MAX_DROPS the OLDEST ones used to be
    // cut off; now they are packed together instead (savedDrops), so nothing floating is lost
    drops: dl,
    // (owner, Nov 4 2026: floating coins / items in his world kept vanishing) the drops this game SAW go away (picked
    // up, joined into a bigger coin, packed, cleared): the server takes only these out of the saved list, so a game
    // that simply never got a drop (came in later, missed the message) can't wipe it any more (schema.sql
    // keep_unseen_drops). Not kept in the world itself.
    dt: dropsGone(dl),
    visited: Date.now(),
  };
}
// the floating drops as saved: [uid, item, qty, x, y, dropped at (ms), dropped by, coin kind?]. When there are more
// than `cap` (every coin is its own drop, so a busy world gets there), they are packed instead of cut off:
// 1. the coins in one tile become one gold pile (same value, no fixed coin kind), 2. the same item from the same
// player in one tile joins up to DROP_STACK.
// (owner, Nov 6 2026: "coins I harvested at 7 pm and left floating were gone 1-2 hours later") a big farm left
// floating has more than `cap` tiles with drops, and the OLDEST ones used to be cut off here (and reported as gone,
// so the server deleted them too). Now nothing is ever left out: if packing per tile isn't enough, it packs over
// bigger and bigger squares of tiles (2 x 2, 4 x 4, ... up to the whole world): coins into one bigger pile, items
// into stacks of DROP_STACK. Same total value / amount, just fewer, bigger drops.
const DROP_Q_MAX = 999999; // the server's limit for one drop's amount (schema.sql drop_ok)
function savedDrops(cap) {
  let list = drops.map((d) => [d.uid, d.id, d.qty, Math.round(d.x), Math.round(d.y), d.born, d.by || 0, ...(d.ck ? [d.ck] : [])]);
  if (list.length <= cap) return list;
  const tileKey = (e) => Math.floor(e[3] / TS) + ',' + Math.floor(e[4] / TS);
  const pack = (key, top) => {
    const out = [],
      open = new Map(); // key -> the entry still taking more
    for (const e of list) {
      const k = key(e);
      if (k === null) {
        out.push(e);
        continue;
      }
      const o = open.get(k);
      if (o && o[2] + e[2] <= top) {
        o[2] += e[2];
        o[5] = Math.max(o[5], e[5]); // the newest one's wait (locked worlds) carries over
        if (o[6] !== e[6]) o[6] = 0;
        o.length = 7; // a pile: no fixed coin picture
        continue;
      }
      const c = e.slice();
      open.set(k, c);
      out.push(c);
    }
    return out;
  };
  list = pack((e) => (e[1] === 'gold' ? 'g' + tileKey(e) : null), DROP_Q_MAX);
  if (list.length > cap) list = pack((e) => (e[1] === 'gold' ? null : e[1] + '|' + e[6] + '|' + tileKey(e)), DROP_STACK);
  for (let s = 2; list.length > cap && s <= 2 * Math.max(WW, WH); s *= 2) {
    const area = (e) => Math.floor(e[3] / (TS * s)) + ',' + Math.floor(e[4] / (TS * s));
    list = pack((e) => (e[1] === 'gold' ? 'g' + area(e) : null), DROP_Q_MAX);
    if (list.length > cap) list = pack((e) => (e[1] === 'gold' ? null : e[1] + '|' + area(e)), DROP_STACK);
  }
  return list; // never cut: every floating coin / item stays until somebody takes it
}
// skew: how far our clock is ahead of the clock that wrote w (for the age of drops)
function applyWorld(w, skew = 0) {
  setFgBytes(w.fg, w.fgx, w.fgy);
  fromB64(w.bg, bg);
  fromB64(w.vari, vari);
  migrateTiles(); // items that moved between block and background (blocks.js)
  door.x = w.door[0];
  door.y = w.door[1];
  worldOwner = w.owner || null;
  setLockCfg(w.lock);
  trees.clear();
  for (const [i, seed, planted, fruit, sp, pa] of w.trees || [])
    if (TREE_TIME[seed]) trees.set(i, { seed, planted, fruit, spliced: !!sp, pa: typeof pa === 'string' ? pa : null });
  signs.clear();
  for (const [i, text] of Array.isArray(w.signs) ? w.signs : []) if (Number.isInteger(i)) setSign(i, text);
  numberDoors(false); // doors already in the map without a door ID get one (signs.js)
  worldRV = w.rv || null;
  displays.clear();
  for (const [i, id] of Array.isArray(w.disp) ? w.disp : []) if (Number.isInteger(i)) setDisplay(i, id);
  manns.clear();
  for (const [i, m] of Array.isArray(w.mann) ? w.mann : []) if (Number.isInteger(i)) setMann(i, m);
  vends.clear();
  for (const [i, v] of Array.isArray(w.vends) ? w.vends : []) if (Number.isInteger(i)) setVend(i, v);
  pianoSongs.clear();
  for (const [i, s] of Array.isArray(w.songs) ? w.songs : []) if (Number.isInteger(i)) setPianoSong(i, s);
  setOwnerSongs(w.osongs);
  drops.length = 0;
  for (const [uid, id, qty, x, y, born, by, ck] of w.drops || [])
    if (typeof uid === 'string' && (id === 'gold' || ITEMS[id] || (typeof isKeyId === 'function' && isKeyId(id) && ensureKey(id))) && qty > 0)
      drops.push({ uid, id, qty, x, y, age: 1, minAge: 0, ph: Math.random() * 6.28, born: (+born || 0) + skew, by: by || null, ck: id === 'gold' && COIN_LOOK[ck] ? ck : undefined });
  // a new world: nothing seen go away yet
  dropSeen.clear();
  for (const d of drops) dropSeen.add(d.uid);
}
// every floating drop this game has had in the current world (added every frame in stepFx, physics.js), so a save
// can tell the server which ones went away here (worldData `dt`)
const dropSeen = new Set(),
  DROP_SEEN_MAX = 6000,
  DROP_GONE_MAX = 3000;
function dropsGone(saved) {
  const keep = new Set(saved.map((e) => e[0])),
    here = new Set(drops.map((d) => d.uid));
  // forget the oldest gone ones when the list gets long (a world with a lot of coins coming and going)
  if (dropSeen.size > DROP_SEEN_MAX)
    for (const u of dropSeen) {
      if (dropSeen.size <= DROP_SEEN_MAX) break;
      if (!here.has(u)) dropSeen.delete(u);
    }
  const out = [];
  for (const u of dropSeen) if (!keep.has(u)) out.push(u);
  return out.slice(-DROP_GONE_MAX);
}
// (Dec 1 2026, owner: "nawala yung start ko na world parang naging lobby siya") a world whose saved copy failed to
// load (applyWorld threw part way) is NEVER saved: the tiles on screen may still be the world you came from (the
// lobby), and saving them would overwrite the real world with them. Cleared by the next world that loads fine.
let worldNoSave = null;
function saveWorld(force) {
  if (!inWorld) return;
  if (worldNoSave && worldName === worldNoSave) return console.warn('not saving ' + worldName + ': it failed to load');
  // every player's own LOBBY is saved with the PLAYER (lobby.js), never as a world; the GM's lobby is a real world
  if (worldName === LOBBY_WORLD) {
    myLobby = lobbyData();
    if (force) savePlayer();
    return;
  }
  const w = worldData();
  if (Net.online) return Net.saveWorld(worldName, w, force);
  const s = store();
  s.worlds[worldName] = w;
  putStore(s);
}
function loadWorld(name) {
  const w = store().worlds[name];
  if (!w) return false;
  applyWorld(w);
  return true;
}
function playerData() {
  return {
    name: playerName,
    skin,
    inv,
    gold: P.gold,
    bc: P.bc, // Balb Coins (online: the server's wallet decides)
    equipped,
    wornV: 2, // 2: worn items are out of the bag (older saves kept them in it too)
    hand, // the tool or block in your hand
    world: worldName,
    walkStyle,
    xp,
    level,
    playDays,
    settings,
    friends: myFriends,
    seen: seenWorlds, // the worlds this account has been to (the private world list)
    songs: mySongs, // songs made with a Piano (music.js)
  };
}
// what you wear, from a save: every slot is emptied first (so nothing carries over from another account),
// then each saved item goes back on if it still exists and fits that slot.
// Worn items are kept out of the bag. Older saves (no wornV) kept them in the bag as well:
// those are only worn if still in the bag, and one of each is taken out of it.
function setWorn(saved, outOfBag) {
  for (const k in equipped) equipped[k] = null;
  for (const [sl0, id] of Object.entries(saved || {})) {
    // an item saved in a slot it has since moved to another one (Faceless Head: hair -> mask) goes to its new slot
    const sl = slotOf(id);
    if (!id || !sl || !(sl in SLOT_NAME)) continue;
    if (equipped[sl]) {
      if (outOfBag && sl0 !== sl) addItem(id, 1); // that slot is taken: back into the bag, never lost
      continue;
    }
    if (outOfBag) {
      equipped[sl] = id;
      continue;
    }
    const k = inv.findIndex((s) => s.id === id);
    if (k < 0) continue;
    if (--inv[k].qty <= 0) inv.splice(k, 1);
    equipped[sl] = id;
  }
}
// (Oct 27 2026) mustaches / beards and the pacifier moved out of the face (now eyes) slot into their own
function fixSideSlots() {
  const id = equipped.face,
    w = id && WEAR_BY_ID[id];
  if (w && w.slot !== 'face' && SIDE_SLOTS.includes(w.slot) && !equipped[w.slot]) {
    equipped[w.slot] = id;
    equipped.face = null;
  }
}
function applyPlayer(p) {
  playerName = p.name || playerName;
  seenWorlds = (Array.isArray(p.seen) ? p.seen : [])
    .filter((s) => s && typeof s.n === 'string' && /^[A-Z0-9]{1,16}$/.test(s.n))
    .slice(0, SEEN_MAX);
  if (SKINS.includes(p.skin)) skin = p.skin;
  inv.length = 0;
  for (const it of Array.isArray(p.inv) ? p.inv : []) if (it && (ITEMS[it.id] || ensureKey(it.id)) && it.qty > 0) inv.push(it);
  if (!inv.some((s) => s.id === 'wrench')) inv.unshift({ id: 'wrench', qty: 1 });
  P.gold = p.gold || 0;
  P.bc = p.bc | 0;
  xp = p.xp || 0;
  level = p.level || 1;
  playDays = p.playDays || [];
  Object.assign(settings, p.settings || {});
  mySongs = (Array.isArray(p.songs) ? p.songs : []).map(cleanSong).filter(Boolean).slice(0, MY_SONGS_MAX);
  mySongsV++; // (music.js: the world's song list is sent again if this player owns the world)
  setWorn(p.equipped, p.wornV >= 2);
  // the held item comes back if it is still in the bag (wearables are worn, not held)
  hand =
    p.hand && p.hand !== 'fist' && ITEMS[p.hand] && ITEMS[p.hand].kind !== 'clothing' && (inv.some((s) => s.id === p.hand) || equipped.hand === p.hand)
      ? p.hand
      : bareHand();
  worldName = p.world || START_WORLD;
  // (saved walkStyle is ignored: everyone walks with strides now)
  myFriends.length = 0;
  for (const f of p.friends || []) if (f && f.id && f.name) myFriends.push({ id: f.id, name: String(f.name).slice(0, 16) });
}
// (owner, Dec 24 2026: "na reset yung character ... sa gm lang naman": his level and clothes came back as new after an
// update) `account` is set BEFORE the save is fetched from the server (auth.js signInOnline awaits it), so a save fired
// in that gap (leaving the tab / app: visibilitychange below, the camera zoom timer ...) wrote the empty defaults over
// the real save. Now nothing is saved until this account's save has been put on (auth.js sets playerLoaded).
let playerLoaded = false;
function savePlayer() {
  if (!account) return; // nobody logged in yet
  if (!playerLoaded) return; // (its save not loaded yet: never save the empty defaults over it)
  if (Net.online) return Net.savePlayer(playerData());
  const s = store();
  s.players[account] = playerData();
  putStore(s);
}
// local saves only; online saves are loaded in auth.js
function loadPlayer() {
  const p = account && store().players[account];
  if (!p) return false;
  applyPlayer(p);
  return true;
}
// the list at the main door: LOBBY and RECIPES, then only the worlds THIS account has been to (newest first).
// The owner shown is the newest we know (the server's list when online, else what we saw last time).
function listWorlds() {
  const known = Net.online ? new Map(Net.worldList.map((w) => [w.name, w])) : null,
    local = Net.online ? null : store().worlds,
    pinned = []; // (build za: RECIPES is gone: the Guide, ui/guide.js; Dec 13 2026: the LOBBY is no longer pinned either)
  const mine = seenWorlds.map((s) => {
    const k = known ? known.get(s.n) : local[s.n];
    return { name: s.n, owner: k && k.owner !== undefined ? k.owner : s.o, visited: s.t };
  });
  return pinned.concat(mine.sort((a, b) => b.visited - a.visited));
}
// the worlds this account has locked (Menu -> Worlds). Online it asks the server (cached in Net.ownWorlds).
function myLockedWorlds() {
  if (Net.online) return Net.ownWorlds || [];
  const w = store().worlds;
  return Object.keys(w)
    .filter((n) => w[n].owner && lc(w[n].owner) === lc(playerName))
    .map((n) => ({ name: n, owner: w[n].owner, visited: w[n].visited || 0 }))
    .sort((a, b) => b.visited - a.visited);
}

// ---------- entering a world ----------
// While a world loads, the screen blurs behind a LOADING box (#wload) that blocks every tap and key,
// and asking for another world meanwhile is ignored, so entering can't be spammed.
// It shows for at least WLOAD_MIN ms so it doesn't just flash.
const WLOAD_MIN = 700;
let entering = false;
async function enterWorld(name) {
  if (entering) return false;
  entering = true;
  for (const k in keys) keys[k] = false;
  ptr.down = false;
  const box = $('wload'),
    t0 = Date.now();
  $('wloadN').textContent = name === LOBBY_WORLD ? 'HOME' : name;
  box.classList.remove('out');
  box.hidden = false;
  let ok = false;
  try {
    ok = await enterWorldNow(name);
  } finally {
    const left = WLOAD_MIN - (Date.now() - t0);
    if (left > 0) await new Promise((r) => setTimeout(r, left));
    for (const k in keys) keys[k] = false;
    // fade the blur away, then let input through again
    box.classList.add('out');
    await new Promise((r) => setTimeout(r, 250));
    box.hidden = true;
    box.classList.remove('out');
    entering = false;
  }
  return ok;
}
// online, the world is fetched first; returns false (and stays put) when that fails
async function enterWorldNow(name) {
  let w = null;
  // a player's own LOBBY is built from their save (lobby.js), never fetched; the GM's lobby is fetched like a world
  if (Net.online && name !== LOBBY_WORLD) {
    // banned from this world by its owner (wrench -> Ban from this world): stay put
    if (name !== LOBBY_WORLD) {
      const ban = await Net.worldBan(name);
      if (ban) {
        const m = ban.until ? Math.max(1, Math.round((Date.parse(ban.until) - Date.now()) / 60000)) : 0;
        toast('You are banned from ' + name + (m ? ' for ' + (m < 60 ? m + ' more min' : Math.round(m / 60) + ' more h') : ''));
        return false;
      }
    }
    Net.loading = true;
    try {
      w = await Net.loadWorld(name);
    } catch (e) {
      Net.loading = false;
      console.error(e);
      toast(Net.dbError(e));
      return false;
    }
    Net.loading = false;
    // a world takes at most WORLD_MAX players (owner, Oct 25 2026), counted from who is online where (the lobby's
    // presence, Net.people). Its owner and the GM always get in; your own LOBBY never counts.
    if (name !== LOBBY_WORLD && name !== worldName && !isGM() && !(w && w.owner && lc(w.owner) === lc(playerName))) {
      let n = 0;
      if (Net.worldCounts) n = Net.worldCounts.get(name) || 0; // (build m: counts, the server no longer says where everyone is)
      else for (const p of Net.people.values()) if (p.world === name) n++;
      if (n >= WORLD_MAX) {
        toast(name + ' is full (' + WORLD_MAX + ' players). Try again later.');
        return false;
      }
    }
  }
  if (inWorld) saveWorld();
  worldName = name;
  worldOwner = null;
  drops.length = 0; // the world's own drops come back with it (applyWorld)
  worldNoSave = null;
  if (name === LOBBY_WORLD) buildMyLobby(); // this player's own lobby (lobby.js; Dec 13 2026: the GM's too)
  else if (w) {
    try {
      applyWorld(w);
    } catch (e) {
      // (see worldNoSave) keep its real copy safe, say so, and show the error so it can be fixed
      worldNoSave = name;
      console.error('applyWorld ' + name, e);
      toast("Couldn't load " + name + ' properly (' + (e && e.message ? e.message : e) + '). It will not be saved.');
    }
  }
  else if (Net.online || !loadWorld(name)) {
    // (Dec 26 2026: the owner meant the world named CAVE, not every new world) only CAVE is made all dirt (world.js)
    GEN_LIFT_NEXT = name === CAVE_WORLD ? GROUND_LIFT : 0;
    genWorld(name);
    // (Dec 25 2026 later: these worlds are plain dirt, no caves / trees: world.js GEN_PLAIN) natureWorld no more
    if (natureOk(name) && !GEN_PLAIN) natureWorld(name); // (Nov 22 2026 build q: caves, water, trees, grass, flowers: world.js)
    trees.clear();
    signs.clear();
    vends.clear();
    pianoSongs.clear();
    setOwnerSongs(null);
    displays.clear();
    manns.clear();
    worldRV = null;
    worldOwner = null;
    setLockCfg(null);
  }
  // the RECIPES world is built by the game, and rebuilt when the recipe list changes
  // (build za: the RECIPES world is no longer built: the recipes are in the Guide, ui/guide.js)
  // MOONEVENT built by the game, and every Moon built again for each Moon Event (moonevent.js)
  if (typeof moonWorldsFix === 'function') moonWorldsFix(name);
  caveFill(); // (Dec 26 2026) the saved CAVE world: all dirt, once (world.js)
  // the GM's own lobby world: built once (lobby.js; never rebuilt while LOBBY_V stays the same)
  // (Dec 13 2026: no GM lobby world any more: buildGmLobby is unused)
  dmg.fill(0);
  bgDmg.fill(0);
  puffs.length = parts.length = floats.length = vacs.length = chatLog.length = 0;
  P.cp = null;
  P.x = door.x * TS + TS / 2 - P.w / 2;
  P.y = (door.y + 1) * TS - P.h;
  P.vx = P.vy = 0;
  P.punch = null;
  const vw = cv.width / Z,
    vh = cv.height / Z;
  cam.x = Math.max(0, Math.min(WW * TS - vw, P.x - vw / 2));
  cam.y = P.y - vh * 0.55;
  inWorld = true;
  resize(); // the LOBBY has its own fixed zoom; other worlds get the normal one back (lobby.js)
  if (inLobby()) lobbyCam();
  Net.joinWorld(name);
  Net.lobbyWorld(name);
  $('lockwin').hidden = true;
  if (worldOwner && lockCfg.desc) setTimeout(() => toast(worldOwner + "'s world: " + lockCfg.desc), 1700);
  rememberWorld(name);
  saveWorld(true);
  savePlayer();
  updateWorldLabel();
  return true;
}
function updateWorldLabel() {
  $('wnameT').textContent = worldName;
  if (!$('wlock').src) $('wlock').src = lockSprite().toDataURL();
  $('wlock').hidden = !worldOwner;
  $('wowner').textContent = worldOwner ? 'Owned by ' + worldOwner : '';
}
// keep progress: every few seconds, and when the page is hidden or closed
setInterval(() => {
  if (inWorld) {
    saveWorld();
    savePlayer();
  }
}, 4000);
// (owner, Nov 5 2026: floating coins / items left in a world vanished when he put a new build in and reloaded) a
// drop that appears or goes away is saved within DROP_SAVE_MS, not at the next 4 s tick, so reloading right after
// an ATM pay-out or a drop can't lose it; and the save runs as soon as the page starts going away (beforeunload),
// while the request can still get out
const DROP_SAVE_MS = 400;
let dropSig = '';
setInterval(() => {
  if (!inWorld) return;
  let sig = drops.length + ':';
  for (const d of drops) sig += d.uid + d.qty;
  if (sig === dropSig) return;
  dropSig = sig;
  saveWorld();
  if (typeof ownLobby === 'function' && ownLobby()) savePlayer();
}, DROP_SAVE_MS);
addEventListener('beforeunload', () => {
  if (inWorld) {
    saveWorld();
    savePlayer();
  }
});
addEventListener('pagehide', () => {
  if (inWorld) {
    saveWorld();
    savePlayer();
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && typeof account !== 'undefined' && account) { // (auth.js loads later: switching tabs while the page loads)
    if (inWorld) saveWorld();
    savePlayer();
  }
});

// ---------- world list at the main door ----------
// the player is standing in the door (overlapping it)
function onDoor() {
  return (
    P.x < door.x * TS + TS - 4 &&
    P.x + P.w > door.x * TS + 4 &&
    P.y + P.h > door.y * TS &&
    P.y < (door.y + 1) * TS
  );
}
function openWorlds() {
  for (const k in keys) keys[k] = false;
  ptr.down = false;
  $('worlds').hidden = false;
  $('wq').value = '';
  $('werr').textContent = '';
  renderWorldList();
  if (Net.online) Net.refreshWorlds().then((ch) => ch && !$('worlds').hidden && renderWorldList());
  setTimeout(() => $('wq').focus(), 0);
}
function closeWorlds() {
  $('worlds').hidden = true;
  cv.focus();
}
function renderWorldList() {
  const q = $('wq')
    .value.toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
  const list = listWorlds().filter((w) => w.name.includes(q));
  const ul = $('wlist');
  ul.innerHTML = '';
  if (q && !list.some((w) => w.name === q) && !(typeof worldHidden === 'function' && worldHidden(q))) { // (the MOON: rocket only)
    const li = document.createElement('li');
    li.innerHTML = `<button class="wrow new" id="wnew"><span class="wn">${q}</span><span class="wt">${typeof worldNamePrice === 'function' && worldNamePrice(q) && !isGM() ? (typeof wnpGold === 'function' ? wnpGold(worldNamePrice(q)) : worldNamePrice(q).toLocaleString()) + ' gold' : 'New world'}</span></button>`;
    li.firstChild.onclick = () => goWorld(q);
    ul.appendChild(li);
  }
  for (const w of list) {
    const li = document.createElement('li');
    const here = w.name === worldName;
    const tag = w.owner
      ? `<span class="wt lock"><img src="${lockSprite().toDataURL()}" alt="" />${w.owner}</span>`
      : '<span class="wt">Unlocked</span>';
    li.innerHTML = `<button class="wrow${here ? ' here' : ''}" id="w_${w.name}"><span class="wn">${w.name}</span>${here ? '<span class="wt here">You are here</span>' : tag}</button>`;
    li.firstChild.onclick = () => goWorld(w.name);
    ul.appendChild(li);
  }
  if (!ul.children.length) ul.innerHTML = '<li class="wempty">Type a name to make a new world.</li>';
}
function goWorld(raw) {
  const name = String(raw).toUpperCase().trim();
  if (!NAME_RE.test(name)) {
    $('werr').textContent = 'Use 1 to 16 letters or numbers, no spaces.';
    return;
  }
  const isNew = !listWorlds().some((w) => w.name === name);
  closeWorlds();
  if (name !== worldName) {
    enterWorld(name).then((ok) => ok && toast(isNew ? 'Created world ' + name : 'Entered ' + name));
  }
}
$('wq').addEventListener('input', () => {
  const v = $('wq')
    .value.toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 16);
  if ($('wq').value !== v) $('wq').value = v;
  $('werr').textContent = '';
  renderWorldList();
});
$('wform').addEventListener('submit', (e) => {
  e.preventDefault();
  goWorld($('wq').value);
});
$('wstay').onclick = closeWorlds;
$('wx').onclick = $('wstay').onclick;
