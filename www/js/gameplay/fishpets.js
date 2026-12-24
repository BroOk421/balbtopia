// TURTLE AND SHARK FROM FISHING (owner, Dec 22 2026: "yung turtle, shark nakukuha rin yan sa mismong fishing, pinaka rare
// lang, nakukuha siya sa worm, snail, lobster at gold lobster, pero maliit lang chance lalo sa worm, dagdag lang 1+ pa
// snail, lobster to gold lobster"). ("lobster" / "gold lobster" = the Shrimp / Golden Shrimp baits.)
// Any cast can bring up the Turtle pet or the Shark pet instead of a fish / junk: the rarest catch, a little more often
// with each better bait (FPET_CHANCE). They are still in the Shop too (schema.sql: no longer Shop-only, so the server's
// bag_earn gives them; Turtle Common, Shark Rare caps).
// Loaded after goldsea.js (the outer rollFish wrapper).
// ===== fishpets =====
const FPET_CHANCE = { worm: 0.0025, snail: 0.005, shrimp: 0.0075, golden_shrimp: 0.01 }, // per cast
  FPET_PICK = [['pet_turtle', 0.7], ['pet_shark', 0.3]]; // which one (the Shark rarer)
rollFish = ((prev) =>
  function (rod, bait) {
    const ch = FPET_CHANCE[bait] || FPET_CHANCE.worm;
    if (Math.random() < ch) {
      let u = Math.random();
      for (const [id, w] of FPET_PICK) if ((u -= w) < 0 && ITEMS[id]) return { id };
    }
    return prev(rod, bait);
  })(rollFish);
