// Deleted items (owner, Nov 22 2026: "remove the wearables made in code, keep only the rings; the raptor too; the
// code-made weapon tools; delete them everywhere in the database; the pacifier, the diapers and the Faceless Head").
// Kept: the owner's pixel clothes (pixelwear.js), the rings, the pets but the Raptor, the rides, the non-weapon tools,
// and the weapons from his own pictures (Nocturn Scythe, Tsunami Blaster, Knife, Blue Umbrella) plus the Water Gun and
// the Laser Gun (Splash Wars / the Moon's asteroids need them).
// (Nov 22 2026 build l: the 7 capes came back too.)
// (Nov 22 2026 build j: the scythes, Iron / Golden / Flame / Garden / Dark / Furious / Autumn, came back: out of this list.)
// Their code is gone; this list makes sure nothing of them is left:
// - any ITEMS / TOOLS / SHOP / SPLICE entry still made by an old line (and their seeds) is taken out;
// - every world loses them on load: drops, Display Boxes, Mannequins, trees, Vending Machines' stock (applyWorld);
// - bags and what you wear lose them by themselves (ui.js cleanInv: no ITEMS entry).
// The server copy: supabase/admin/2026-11-22_delete_items.sql (bags, saves, worlds, shop_prices, item rarity).
// Loaded right before main.js (after every file that makes items).
// ===== gone =====
const GONE_ITEMS = new Set([
  // wear: face / mouth / mask
  'cyclopean_visor', 'laser_eyes', 'red_fire_eyes', 'blue_fire_eyes', 'boss_shades', 'vampire_eyes', 'blue_pacifier', 'vampire_face', 'faceless_head',
  // wear: back (packs; the wings came back Nov 23 2026 build zh, the capes in build l)
  'backpack', 'jetpack', 'autumn_cape', // (Autumn Cape: Nov 21 2026)
  // wear: auras (back Nov 23 2026: wear/auras.js, without the lightning)
  // wear: watches / wristbands / bracelet (the rings stay)
  'gold_watch', 'silver_watch', 'diamond_watch', 'black_watch', 'red_wristband', 'blue_wristband', 'black_wristband', 'white_wristband', 'rainbow_wristband', 'gold_bracelet',
  // wear: diapers
  'diamond_diaper', 'golden_diaper',
  // pets
  'pet_raptor',
  // (owner, Nov 23 2026: "remove the cloud rides") the Cloud Ride (the Cloud Ring came back Dec 8 2026 on the Hover
  // Skateboard: wrist.js / cloudring.js)
  'ride_cloud',
  // (owner, Dec 1 2026: "yung red parachute alisin mo na sa game") its line in aserides.js is gone too
  'ride_parachute',
  // (owner, Dec 1 2026: "alisin mo na yung kabayo na ride") the Brown Horse
  'ride_horse',
  // (owner, Dec 3 2026: "tira mo na lang yung unicorn at husky") the Fox, Panda and T-Rex rides
  'ride_fox', 'ride_panda', 'ride_trex',
  // (owner, Dec 1 2026: "alisin mo na yung lapis at flashlight, sword at shovel gagawa ako na lang ako ng bago")
  // (Dec 21 2026: the Sword is back as the Knight Sword, items/pxswords.js)
  'pencil', 'flashlight', 'shovel',
  // code-drawn weapons (the Water Gun and Laser Gun stay: Splash Wars / asteroids)
  'katana', 'fire_sword', 'ice_sword', 'golden_sword', 'plasma_sword', 'battle_axe', 'war_hammer', 'spear', 'bolo', 'arnis_stick', 'leaf_blower', 'paper_umbrella', 'smores_staff', 'heart_bow', 'fire_wand', 'ice_wand', 'chainsaw', 'dragon_hand', 'thunder_hammer',
  // (owner, Dec 20 2026: "delete mo na sa game yung snow owl, fox, parrot, bunny, ice dragon, green dragon")
  'pet_snow_owl', 'pet_fox', 'pet_parrot', 'pet_bunny', 'pet_ice_dragon', 'pet_green_dragon',
  'pet_arctic_fox', // (Dec 21 2026, owner)
  // (owner, Dec 22 2026: "alisin mo na sa game yung pangit na drawing na unicorn plush ... pati yung bench ... baby
  // bottle, crystal cluster, lucky cat") blocks: their tiles leave every world too (GONE_BLOCKS below); the recipes that
  // used the Baby Bottle got other seeds (data/farming.json, config.js)
  'unicorn_plush', 'park_bench', 'baby_bottle', 'crystal_cluster', 'lucky_cat',
  // (owner, Dec 27 2026: "alisin mo na nga ito na block kasi may kapangalan na siya, redundant") the OLD Cloud Block
  // (cloudstone_block, block 70); the fluffy Cloud Block (cloud_block) stays and took over its recipes (config.js)
  'cloudstone_block',
  // (same day, owner: "delete mo na ito") the Red Balloon BLOCK (das_red_balloon, block 107); the Red Balloon you hold
  // (red_balloon, a tool) stays. Its recipes moved: Balloon Bunch, Bounce Block, Big Arrow Up
  'das_red_balloon',
  // (Dec 28 2026, owner: "alisin mo na yung wet sponge") placed ones turn back into Sponges (sponge.js)
  'wet_sponge',
  // (Dec 29 2026, owner: "delete mo na yung dating gold wing at fallen wing") their new drawing is the Radiant Wings /
  // Fallen Radiant Wings now (wear/goldwingfx.js)
  'gold_wing', 'fallen_wing',
]);
for (const id of [...GONE_ITEMS]) GONE_ITEMS.add(id + '_seed');
const isGone = (id) => GONE_ITEMS.has(id);
// (Dec 22 2026) the block numbers of gone blocks (a world's tiles of them are cleared on load)
const GONE_BLOCKS = new Set();
for (const t in BLOCK) if (BLOCK[t] && isGone(BLOCK[t].id)) GONE_BLOCKS.add(+t), (BLOCK[t].retired = true);
for (const id of GONE_ITEMS) {
  delete ITEMS[id];
  if (typeof TOOLS !== 'undefined') delete TOOLS[id];
  if (typeof WEAR_BY_ID !== 'undefined') delete WEAR_BY_ID[id];
}
if (typeof WEAR !== 'undefined') for (let k = WEAR.length - 1; k >= 0; k--) if (isGone(WEAR[k].id)) WEAR.splice(k, 1);
for (let k = SHOP.length - 1; k >= 0; k--) if (isGone(SHOP[k].id)) SHOP.splice(k, 1);
if (typeof RIDES !== 'undefined') for (let k = RIDES.length - 1; k >= 0; k--) if (isGone(RIDES[k].id)) delete RIDE_BY_ID[RIDES[k].id], RIDES.splice(k, 1);
for (const key in SPLICE) if (isGone(SPLICE[key]) || key.split('+').some(isGone)) delete SPLICE[key];
applyWorld = ((prev) =>
  function (...a) {
    const r = prev(...a);
    try {
      if (Array.isArray(drops)) for (let k = drops.length - 1; k >= 0; k--) if (drops[k] && isGone(drops[k].id)) drops.splice(k, 1);
      if (typeof displays !== 'undefined') for (const [i, id] of [...displays]) if (isGone(id)) displays.delete(i);
      // a Vending Machine selling one is emptied (the World Locks it earned stay in it)
      if (typeof vends !== 'undefined') for (const v of vends.values()) if (v && isGone(v.id)) Object.assign(v, { id: null, n: 0 });
      if (typeof trees !== 'undefined') for (const [i, t] of [...trees]) if (t && isGone(t.seed)) trees.delete(i);
      if (typeof manns !== 'undefined') for (const m of manns.values()) if (m) for (const sl in m) if (isGone(m[sl])) delete m[sl];
      // (Dec 22 2026) placed tiles of a gone block are cleared
      if (GONE_BLOCKS.size) for (let i = 0; i < fg.length; i++) if (GONE_BLOCKS.has(fg[i])) fg[i] = 0;
    } catch (e) {}
    return r;
  })(applyWorld);
