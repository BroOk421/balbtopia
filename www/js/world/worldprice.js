// RARE WORLD NAMES (owner, Dec 1 2026 m): making a NEW world with a rare name costs gold, bought once.
//   1 letter 200,000 · 2 letters 100,000 · 3 letters 80,000 · 4 letters 60,000 · 5 letters 50,000
//   the name of an item / block / seed (Dirt -> DIRT, Dirt Seed -> DIRTSEED, or its id), or BUY + that name
//   (BUYDIRT): 200,000, whatever its length
// Every other name is free, entering a world that already exists and has a lock is free (Dec 8 2026: an UNLOCKED one
// whose rare name nobody bought must be bought), the game's own worlds are free, GMs pay
// nothing. Online the server decides (schema.sql RARE WORLD NAMES: world_name_info / buy_world_name; save_world
// refuses to make a priced world for anyone who didn't buy it). Offline: this device's gold, and the names bought
// are kept on this device (WNP_LOCAL).
// Loaded after worlds.js (wraps enterWorld) and social.js (ask) and economy.js (Wallet).
// (Dec 13 2026: LOBBY is an ordinary, priced name now)
const WNP_FREE = new Set(['START', 'RECIPES', 'MOON', 'MOONEVENT', 'SPLASHWARS', 'SPLASHPRIZE']);
const WNP_LEN = [0, 200000, 100000, 80000, 60000, 50000]; // by length
const WNP_ITEM = 200000;
const WNP_LOCAL = 'balb_world_names';
let wnpNames = null;
const wnpNorm = (t) => String(t || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
// every item's name and id, the way a world name would spell it
function wnpItemNames() {
  if (wnpNames) return wnpNames;
  wnpNames = new Set();
  for (const k in ITEMS)
    for (const t of [k, ITEMS[k] && ITEMS[k].name]) {
      const v = wnpNorm(t);
      if (v && v.length <= 16) wnpNames.add(v);
    }
  return wnpNames;
}
// gold a new world called `name` costs (0 = free)
function worldNamePrice(name) {
  const n = wnpNorm(name);
  if (!n || n.length > 16 || n !== String(name).toUpperCase()) return 0;
  if (WNP_FREE.has(n) || /^MOON[1-9]$/.test(n) || /^SPW[A-Z0-9]{6}$/.test(n)) return 0;
  const items = wnpItemNames();
  if (items.has(n) || (n.length > 3 && n.startsWith('BUY') && items.has(n.slice(3)))) return WNP_ITEM;
  return WNP_LEN[n.length] || 0;
}
function wnpLocal() {
  try {
    return JSON.parse(localStorage.getItem(WNP_LOCAL) || '[]');
  } catch (e) {
    return [];
  }
}
// may we go on into `name`? asks to buy it when it's a new, rare, not-yet-bought name
async function wnpCheck(name, price) {
  let info;
  if (Wallet.on()) {
    try {
      info = await Wallet.rpc('world_name_info', { p_name: name });
    } catch (e) {
      // an older server without RARE WORLD NAMES: nothing to buy
      if (/world_name_info|function|schema cache/i.test((e && e.message) || '')) return true;
      toast((e && e.message) || 'Try again');
      return false;
    }
    price = info.price | 0;
  } else {
    if (Net.online) return true; // online but not signed in to the wallet: the server still decides on save
    const w = store().worlds[name];
    // (worldData: owner = the World Lock's owner)
    info = { exists: !!w, locked: !!(w && w.owner), bought: wnpLocal().includes(name), taken: false };
  }
  // (Dec 8 2026, owner: "kahit yung mga recent na na search at wala pang lock dapat may price") a world that exists is
  // free to enter only when it has a lock or someone bought its name; an unlocked one with an unbought rare name must
  // be bought (an older server without `locked`: as before, free)
  // (Dec 8 2026, owner: "basta nabili na ... kahit kailan hindi na siya magkakaroon ng value") paid for once, by
  // anyone: free for everyone from then on
  if (info.bought || info.taken || price <= 0) return true;
  if (info.exists && info.locked !== false) return true;
  const yes = await wnpAsk(name, price);
  if (!yes) return false;
  if (P.gold < price) {
    toast('Not enough gold: ' + name + ' costs ' + price.toLocaleString());
    return false;
  }
  if (Wallet.on()) {
    try {
      Wallet.show(await Wallet.rpc('buy_world_name', { p_name: name }));
    } catch (e) {
      Wallet.load();
      toast((e && e.message) || 'Try again');
      return false;
    }
  } else {
    P.gold -= price;
    const l = wnpLocal();
    l.push(name);
    try {
      localStorage.setItem(WNP_LOCAL, JSON.stringify(l));
    } catch (e) {}
    savePlayer();
    updateGold(true);
  }
  Native.haptic('medium');
  toast('You bought the world name ' + name + '!');
  return true;
}
// (Dec 2 2026 u, owner: "bago mag numbers lagyan mo ng gold coins icon") the game's gold coin before every price
let WNP_COIN_URL = '';
function wnpCoin() {
  if (!WNP_COIN_URL)
    try {
      const c = document.createElement('canvas');
      c.width = c.height = 32;
      drawCoin(c.getContext('2d'));
      WNP_COIN_URL = c.toDataURL();
    } catch (e) {
      return '';
    }
  return '<img class="wnpcoin" src="' + WNP_COIN_URL + '" alt="gold" draggable="false">';
}
// "<coin> 200,000"
const wnpGold = (n) => wnpCoin() + n.toLocaleString();
{
  const st = document.createElement('style');
  st.textContent =
    '.wnpcoin{width:1.15em;height:1.15em;vertical-align:-0.22em;margin-right:3px;image-rendering:pixelated}' ;
  document.head.appendChild(st);
}
// the buy question, with the coin (ask() takes plain text only)
function wnpAsk(name, price) {
  return new Promise((done) => {
    let t = 0;
    const fin = (v) => {
      clearTimeout(t);
      dlgDone = null;
      done(v);
    };
    dialog(
      'Rare world name',
      `<p class="dtext">${esc(name)} is a rare world name. Buy it for ${wnpGold(price)} gold and make it your world?</p>` +
        `<p class="dtext">You have ${wnpGold(Math.floor(P.gold))} gold.</p>`,
      [
        { label: 'Cancel', cls: 'ghost', run: () => fin(false) },
        { label: 'Buy ' + price.toLocaleString(), run: () => fin(true) },
      ],
    );
    dlgDone = done;
    // the coin on the Buy button too
    const buy = $('dlgBtns') && $('dlgBtns').lastElementChild;
    if (buy) buy.innerHTML = 'Buy ' + wnpGold(price);
    t = setTimeout(() => {
      closeDialog();
      fin(false);
    }, 30000);
  });
}
let wnpBusy = false;
enterWorld = ((prev) =>
  async function (name) {
    const price = name && name !== worldName && !isGM() ? worldNamePrice(name) : 0;
    if (!price) return prev(name);
    if (wnpBusy) return false;
    wnpBusy = true;
    let ok = false;
    try {
      ok = await wnpCheck(name, price);
    } finally {
      wnpBusy = false;
    }
    return ok ? prev(name) : false;
  })(enterWorld);
