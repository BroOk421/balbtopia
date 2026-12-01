// RARE WORLD NAMES (owner, Dec 1 2026 m): making a NEW world with a rare name costs gold, bought once.
//   1 letter 200,000 · 2 letters 100,000 · 3 letters 80,000 · 4 letters 60,000 · 5 letters 50,000
//   the name of an item / block / seed (Dirt -> DIRT, Dirt Seed -> DIRTSEED, or its id), or BUY + that name
//   (BUYDIRT): 200,000, whatever its length
// Every other name is free, entering a world that already exists is free, the game's own worlds are free, GMs pay
// nothing. Online the server decides (schema.sql RARE WORLD NAMES: world_name_info / buy_world_name; save_world
// refuses to make a priced world for anyone who didn't buy it). Offline: this device's gold, and the names bought
// are kept on this device (WNP_LOCAL).
// Loaded after worlds.js (wraps enterWorld) and social.js (ask) and economy.js (Wallet).
const WNP_FREE = new Set(['LOBBY', 'START', 'RECIPES', 'MOON', 'MOONEVENT', 'SPLASHWARS', 'SPLASHPRIZE']);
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
    info = { exists: !!store().worlds[name], bought: wnpLocal().includes(name), taken: false };
  }
  if (info.exists || info.bought || price <= 0) return true;
  if (info.taken) {
    toast('Someone already bought the world name ' + name);
    return false;
  }
  const yes = await ask(
    'Rare world name',
    name + ' is a rare world name. Buy it for ' + price.toLocaleString() + ' gold and make it your world? You have ' + Math.floor(P.gold).toLocaleString() + ' gold.',
    'Buy ' + price.toLocaleString(),
    'Cancel',
    30,
  );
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
