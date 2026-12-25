// Grass Platform + Cave Platform (owner, Dec 26 2026, his picture of a snowy Dirt top: "gawa ka nga ng platform na ganto,
// yung grass lang kunin mo ganyan, tapos naaapakan same sa wooden platform na function; pwede ka rin gumawa na parang
// dirt na bato kakulay nung cave bg pa-platform din"; names / recipes by Claude).
// - Grass Platform (block 550, id `grass_platform`, a PLATFORM like the Wooden Platform: stand on it from above, jump up
//   through it, walk through it): only the grassy top of a Dirt block (grassTop(), so it turns snowy white while it
//   snows, render/seasonnature.js), at the top of the tile. Recipe: Grass + Wooden Platform.
// - Cave Platform (block 551, id `cave_platform`, a platform too): a rough strip of old rock in the Cave Background's
//   browns, the same height as the grass, with an uneven underside and a few cracks. Recipe: Cave Background + Wooden
//   Platform.
// Both Common. NEXT FREE BLOCK: 552. Loaded after streetplat.js.
// ===== natplat =====
const GRASSPLAT_T = 550,
  CAVEPLAT_T = 551;
for (const t of [GRASSPLAT_T, CAVEPLAT_T]) if (BLOCK[t]) console.error('natplat.js: block number used twice: ' + t);
BLOCK[GRASSPLAT_T] = { id: 'grass_platform', name: 'Grass Platform', hits: 2, art: 'deco', solid: false, plat: true, fx: ['#3f9a30', '#7ccf5a', '#163f12'] };
BLOCK[CAVEPLAT_T] = { id: 'cave_platform', name: 'Cave Platform', hits: 2, art: 'deco', solid: false, plat: true, fx: ['#4a3426', '#694b37', '#170f0a'] };
ITEMS.grass_platform = {
  name: 'Grass Platform',
  kind: 'block',
  block: GRASSPLAT_T,
  rarity: 'Common',
  desc: 'A thin layer of grass to stand on. Stand on it from above, jump up through it from below. Snowy while it snows. Grass Platform = Grass + Wooden Platform.',
};
ITEMS.cave_platform = {
  name: 'Cave Platform',
  kind: 'block',
  block: CAVEPLAT_T,
  rarity: 'Common',
  desc: 'A rough ledge of old cave rock. Stand on it from above, jump up through it from below. Cave Platform = Cave Background + Wooden Platform.',
};
ITEMS.grass_platform_seed = { name: 'Grass Platform Seed', kind: 'seed', from: 'grass_platform', desc: 'Plant it on top of a block to grow a Grass Platform Tree.', rarity: 'Common' };
ITEMS.cave_platform_seed = { name: 'Cave Platform Seed', kind: 'seed', from: 'cave_platform', desc: 'Plant it on top of a block to grow a Cave Platform Tree.', rarity: 'Common' };
SEED_COLOR.grass_platform = ['#3f9a30', '#163f12', '#7ccf5a'];
SEED_COLOR.cave_platform = ['#4a3426', '#170f0a', '#8b6b52'];
TREE_TIME.grass_platform = TREE_TIME.cave_platform = 150;
SEED_CHANCE.grass_platform = SEED_CHANCE.cave_platform = 0.3;
for (const [a, b, r] of [['grass', 'wooden_platform', 'grass_platform'], ['cave', 'wooden_platform', 'cave_platform']]) {
  const key = [a, b].sort().join('+');
  if (SPLICE[key] && SPLICE[key] !== r) console.error('natplat.js: recipe already used: ' + key);
  SPLICE[key] = r;
}
// the cave rock ledge (32 x 32, the rock in the top ~10 rows, see-through under it)
const CAVEPLAT_COL = ['#170f0a', '#2f2018', '#4a3426', '#694b37', '#8b6b52'];
let CAVEPLAT_PIC = null;
function cavePlatPic() {
  return (CAVEPLAT_PIC ||= hdCanvas((x, { P, R }) => {
    for (let i = 0; i < 32; i++) {
      const n = hdNoise(i, 7, 21),
        h = 8 + Math.round(Math.sin(i * 0.55) * 1 + n * 2); // uneven underside
      for (let j = 1; j < h; j++) {
        const v = hdNoise(i, j, 22);
        let col = j < 3 ? CAVEPLAT_COL[4] : j < h * 0.55 ? CAVEPLAT_COL[3] : CAVEPLAT_COL[2];
        if (v < 0.1) col = CAVEPLAT_COL[1]; // dark specks
        else if (v > 0.93 && j > 2) col = CAVEPLAT_COL[4]; // light grains
        P(i, j, col);
      }
      P(i, h, CAVEPLAT_COL[1]); // shaded underside
      P(i, h + 1, 'rgba(23,15,10,.5)'); // soft shadow
    }
    R(0, 0, 32, 1, CAVEPLAT_COL[0]); // outline on top
    // a few cracks
    for (const [cx, cy, len] of [[7, 3, 3], [19, 4, 2], [27, 2, 3]]) for (let k = 0; k < len; k++) P(cx + (k % 2), cy + k, CAVEPLAT_COL[1]);
  }));
}
NEWART.grass_platform = grassTop();
NEWART.cave_platform = cavePlatPic();
SHOP_ICON.grass_platform = () => grassTop();
SHOP_ICON.cave_platform = () => cavePlatPic();
drawNewBlock = ((prev) =>
  function (b, x, y, px, py, T) {
    if (!b || (b.id !== 'grass_platform' && b.id !== 'cave_platform')) return prev(b, x, y, px, py, T);
    const sm = g.imageSmoothingEnabled;
    g.imageSmoothingEnabled = false;
    g.drawImage(b.id === 'grass_platform' ? grassTop() : cavePlatPic(), px, py, T, T); // (grassTop: snowy while it snows)
    g.imageSmoothingEnabled = sm;
  })(drawNewBlock);
