// HARVESTER FUEL (owner, Nov 11 2026: "the harvesting truck takes fuel too, the same as the Generator").
// - The Harvester ride (rides.js, `harvest: true`) only harvests ripe trees while it has fuel (`harvFuel`, ms left).
//   Fuel burns only while you DRIVE it (riding and moving); standing still on it burns nothing.
// - (Dec 21 2026) the fuel burns all the time you ride it (not only moving); empty = it stops (can't drive). Only Fuel
//   Cans fill it (10 Fuel Jars = 1 Fuel Can in a Stove). 30% of the trees it picks give 1-2 extra blocks.
// - Fill it like the Generator: ride the Harvester, hold a Fuel Can (or a Fuel Jar) and click anywhere (not on a
//   Generator / Factory Core, which take the can themselves). Fuel Can = HARV_CAN_MS (3 min, like one can in a
//   Generator), Fuel Jar (blocks64i.js, Stove: 15 Crude Oil + 1 Jar) = HARV_JAR_MS (15 min). It holds at most
//   HARV_FUEL_MAX (15 min); one more doesn't go in when it wouldn't fit.
// - (Dec 21 2026: no gauge any more; one Fuel Can at a time, only when empty) Empty: no harvesting, a
//   toast says so (at most every HARV_WARN_MS while you drive past ripe trees).
// - Saved with the player (`hf`, ms left). Loaded after rides.js / machines.js / blocks64i.js, before hudcard.js.
// ===== harvester fuel =====
const HARV_CAN_MS = 3 * 60 * 1000,
  HARV_JAR_MS = 15 * 60 * 1000,
  HARV_FUEL_MAX = 15 * 60 * 1000,
  HARV_WARN_MS = 6000;
let harvFuel = 0,
  harvWarnT = -1e9;
const harvRide = () => {
  const r = RIDE_BY_ID[rideIdOf(equipped)];
  return !!(r && r.harvest && rideLocal());
};
const harvFmt = (ms) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
};
if (ITEMS.ride_harvester) ITEMS.ride_harvester.desc += ' It runs on fuel like the Generator: ride it, hold a Fuel Can and click (3 minutes each, up to 15). Once filled it keeps running while you ride it until the fuel is gone; empty, it stops. Sometimes a harvested tree gives 1-2 extra blocks.';
if (ITEMS.fuel_jar) ITEMS.fuel_jar.desc += ' 10 Fuel Jars cooked in a Stove = 1 Fuel Can.';
if (ITEMS.fuel_can) ITEMS.fuel_can.desc += ' It also fuels the Harvester (3 minutes). Or cook 10 Fuel Jars in a Stove.';

// only harvest with fuel; burn fuel while driving
rideHarvest = ((prev) =>
  function () {
    if (!harvRide()) return prev();
    if (harvFuel > 0) return prev();
    // out of fuel: tell them when there is a ripe tree under the reel
    if (now - harvWarnT < HARV_WARN_MS || typeof trees === 'undefined') return;
    const tx = Math.floor((P.x + P.w / 2 + (P.face > 0 ? 10 : -10)) / TS),
      ty = Math.floor((P.y + P.h - 1) / TS);
    for (const x of [tx - 1, tx, tx + 1]) {
      const t = inW(x, ty) && trees.get(at(x, ty));
      if (t && treeProgress(t) >= 1) {
        harvWarnT = now;
        return toast('The Harvester has no fuel. Hold a Fuel Can and click to fill it');
      }
    }
  })(rideHarvest);
// (owner, Dec 21 2026: "sa harvester na may limit lang para gumana, kapag naubos fuel hihinto, gaya ng generator time:
// basta nalagyan tuloy tuloy hanggang maubos, walang pause, reset, basta lagyan lang ng fuel") the fuel now burns all
// the time you ride it (moving or not, like a Generator's clock), and with none left it STOPS: it can't drive
// (feetSpeed 0; you can still jump off / get off), and harvests nothing
step = ((prev) =>
  function (dt) {
    const r = prev(dt);
    if (harvFuel > 0 && harvRide()) {
      harvFuel = Math.max(0, harvFuel - dt * 1000);
      if (!harvFuel) toast('The Harvester ran out of fuel and stopped. Hold a Fuel Can and click to fill it');
    }
    return r;
  })(step);
feetSpeed = ((prev) =>
  function (...a) {
    return harvRide() && harvFuel <= 0 ? 0 : prev(...a);
  })(feetSpeed);
// (owner, same day: "yung harvester may times na double drop ng floating blocks ng trees, minsan 1-2 yung dagdag")
// a tree the Harvester picks gives 1-2 more of its block HARV_BONUS of the time
const HARV_BONUS = 0.3;
let harvPicking = false;
rideHarvest = ((prev) =>
  function () {
    harvPicking = true;
    try {
      return prev();
    } finally {
      harvPicking = false;
    }
  })(rideHarvest);
punchTree = ((prev) =>
  function (x, y, ...a) {
    const i = inW(x, y) ? at(x, y) : -1,
      t = harvPicking && i >= 0 ? trees.get(i) : null,
      ripe = t && treeProgress(t) >= 1,
      id = t && t.seed;
    const r = prev(x, y, ...a);
    if (ripe && id && ITEMS[id] && !trees.has(i) && Math.random() < HARV_BONUS) {
      const n = 1 + (Math.random() < 0.5 ? 1 : 0);
      for (let k = 0; k < n; k++) spawnDrop(id, x * TS + 8 + Math.random() * 16, y * TS + 10 + Math.random() * 10);
    }
    return r;
  })(punchTree);
// (owner, same day: "sa recipes sa stove na 10 fuel jar para sa 1 fuel can, yun yung ginagamit sa factory diba tapos
// dun din sa harvester") Stove: 10 Fuel Jars inside = 1 Fuel Can (the Factory Core's and the Harvester's fuel)
const STOVE_JARS_PER_CAN = 10;
stoveCook = ((prev) =>
  function (i, inside) {
    const have = inside.reduce((n, d) => n + (d.id === 'fuel_jar' && drops.includes(d) ? d.qty : 0), 0),
      n = Math.floor(have / STOVE_JARS_PER_CAN);
    if (n > 0) {
      let k = n * STOVE_JARS_PER_CAN;
      for (const d of inside) {
        if (k <= 0) break;
        if (d.id !== 'fuel_jar' || !drops.includes(d)) continue;
        const m = Math.min(k, d.qty);
        d.qty -= m;
        k -= m;
        if (d.qty <= 0) {
          drops.splice(drops.indexOf(d), 1);
          Net.takeDrop(d.uid);
        } else Net.sendDrop(d);
      }
      const tx = i % WW,
        ty = Math.floor(i / WW);
      spawnDrop('fuel_can', tx * TS + 16, ty * TS + 12, n);
      burst(tx, ty, ['#e8303e', '#ffd23f', '#141018'], 14);
      Sfx.play('pickup');
      Native.haptic('medium');
      setTimeout(() => toast('The Stove made ' + n + ' Fuel Can' + (n > 1 ? 's' : '') + '!'), 60);
      saveWorld();
    }
    return prev(i, inside);
  })(stoveCook);
if (ITEMS.stove) ITEMS.stove.desc += ' Also: 10 Fuel Jars inside = 1 Fuel Can.';

// fill it: riding it, a Fuel Can / Fuel Jar in hand, a click (not on a Generator / Core: those take the can)
act = ((prev) =>
  function () {
    // (Dec 21 2026: only the Fuel Can fills it now; Fuel Jars become cans in a Stove, 10 for 1)
    if (!P.dead && !doorTrip && inWorld && hand === 'fuel_jar' && harvRide()) return toast('The Harvester takes Fuel Cans: cook 10 Fuel Jars in a Stove for one');
    if (!P.dead && !doorTrip && inWorld && hand === 'fuel_can' && harvRide()) {
      const { x, y } = tileUnder(),
        t = inW(x, y) ? fg[at(x, y)] : 0;
      if (t !== GEN_T && t !== CORE_T) {
        const add = HARV_CAN_MS,
          name = ITEMS[hand].name;
        // (owner, Dec 21 2026: "isang click lang, ubusin muna yon bago mag click ulit") one can at a time: the next one
        // only goes in once this one is used up
        if (harvFuel > 0) return toast('The Harvester still has fuel (' + harvFmt(harvFuel) + ' left). Use it up first');
        if (!takeItem(hand, 1)) return toast('You have no ' + name);
        harvFuel = Math.min(HARV_FUEL_MAX, harvFuel + add);
        smoke(Math.floor((P.x + P.w / 2) / TS), Math.floor((P.y + P.h / 2) / TS), 5, 0.7);
        Sfx.play('pickup');
        Native.haptic('medium');
        toast('Harvester: ' + harvFmt(harvFuel) + ' of fuel');
        startPlace(ptr.x, ptr.y);
        savePlayer();
        return;
      }
    }
    return prev();
  })(act);

// (owner, Dec 21 2026: "yung fuel can hindi dapat na lalapag sa tile, kapag nasa hand tapos click sa tile para ma-use
// kapag naka ride sa need ng fuel") a Fuel Can in your hand is never PLACED: a click uses it (riding the Harvester:
// above; on a Factory Core or a Generator: machines.js) or does nothing but say where it goes. (Breaking a can someone
// placed before still works.) Wrapped outside the Harvester fill above, so that still comes first.
act = ((prev) =>
  function () {
    if (hand !== 'fuel_can' || P.dead || doorTrip || !inWorld || harvRide()) return prev();
    const { x, y } = tileUnder(),
      t = inW(x, y) ? fg[at(x, y)] : 0;
    if (t) return prev(); // a Core / Generator takes it (machines.js); any other block there: a punch, as before
    toast('Use the Fuel Can on a Factory Core or a Generator, or while riding the Harvester');
  })(act);

// ---------- saved with the player ----------
playerData = ((prev) =>
  function () {
    const p = prev();
    p.hf = Math.round(harvFuel);
    return p;
  })(playerData);
applyPlayer = ((prev) =>
  function (p) {
    const r = prev(p);
    const v = p && Number(p.hf);
    harvFuel = Number.isFinite(v) ? Math.max(0, Math.min(HARV_FUEL_MAX, v)) : 0;
    return r;
  })(applyPlayer);

// ---------- (Dec 21 2026, owner: "alisin mo na yung naka attached na image") no fuel gauge on the screen any more:
// filling it says how much it has (toast), and running out says so ----------
