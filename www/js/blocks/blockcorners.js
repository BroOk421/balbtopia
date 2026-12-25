// Rounded block corners (owner, Dec 8 2026, his picture of a lone snowy grass block: "yung mga block lagyan mo ng
// corner tapos medyo mas malaki ang corner sa ilalim"; after the list (block_corner_list.png, group A): "go pero dapat
// curve parin kapag may katabi na yung mga block"). Every tile of these blocks has its four corners cut round, small
// at the top (CORNER.top art px of 32) and bigger at the bottom (CORNER.bot), even next to other blocks.
// (owner, Dec 8 2026 later: "kapag may kadikit siya mag combine yung block walang separation gaya ng dati ... naka
// curve kapag solo, pero kapag may katabi na block na same mag combine pero naka curve parin yung magkabilang sulok")
// a corner is only cut when BOTH tiles beside it (up or down, and left or right) are not the same block: a row / wall
// of one block is one piece with rounded outer corners; different blocks next to each other keep their own corners.
// How: the blocks are drawn on the block layer (render.js blockLayers, which also makes their shadow); right after one
// of these is drawn there, one picture with only the corner pixels (a pixel staircase, cached per tile size) is
// stamped on its tile with 'destination-out', so the corners are see-through (the background / sky and the shadow
// follow). Not done for the place preview (drawn straight on the screen). Machines / special blocks, letters and
// numbers keep square corners (groups B and C of the list).
// Loaded after blockfit.js (it wraps drawTileBlock, which render.js calls by name).
// ===== blockcorners =====
const CORNER = {
  top: 3, // art px (a tile is 32)
  bot: 6,
  ids: new Set('dirt dark_cave lava_rock wood_block bricks brown_block black_block green_block red_block grey_block mud_glob evil_bricks stone_wall aqua_block white_block yellow_block red_bricks grimstone barn_block orange_block blue_block purple_block dark_grey_block dark_green_block dark_brown_block dark_red_block sidewalk tiger_block dark_yellow_block dark_aqua_block dark_blue_block dark_orange_block dark_purple_block polka_dot_block rainbow_block dreamstone_block cloudstone_block ceramic_tile ice_crust_block steel_block golden_block marble_block honeycomb_block jade_block viney_block sandstone snowy_rocks sand sponge wet_sponge bush_block romantic_bush_block crystal_block ruby_block emerald_block amethyst_block checker_marble cobblestone mossy_cobblestone candy_block chocolate_block toy_block sapphire_block topaz_block obsidian_block gold_bricks ice_bricks hay_bale magma_block pastel_tiles rose_quartz_block onyx_block terracotta_block sandstone_bricks cherry_planks bamboo_block cheese_block cookie_block jelly_block starry_block circuit_block snow_block leaf_block slate_tiles stained_glass mosaic_tiles granite_block carpet_block wool_block coral_block mushroom_block watermelon_block ice_cream_block glow_block diamond_plate rusty_metal white_bricks gingerbread_block capiz_window nipa_thatch banig_mat pearl_block hex_tiles mossy_bricks quilt_block steel_grate gold_coins_block galaxy_block copper_block basalt_block dark_oak_planks pool_tiles donut_block frost_block vine_wall sakura_leaves autumn_leaves diner_tiles caramel_block aquarium_glass ruin_bricks royal_velvet camo_block autumn_leaf_block maple_plank_block moon_sand green_crystal_block red_crystal_block blue_crystal_block white_crystal_block black_crystal_block colour_roll_block rainbow_shift_block slide_ice gold_vein'.split(' ')),
};
const CORNER_ON = new Set(); // block numbers (filled the first time)
const CORNER_STAMP = new Map(); // tile size px -> canvas with the corner pixels
const CORNER_FRAME = []; // this frame's stamps [canvas, x, y] (render.js clears it; cornerShadowCut uses it)
// the block shadow (render.js, drawn shifted by dx, dy) is cleared inside every cut corner, so they show the background
function cornerShadowCut(sg, dx, dy) {
  if (!CORNER_FRAME.length) return;
  sg.save();
  sg.setTransform(1, 0, 0, 1, 0, 0);
  sg.globalCompositeOperation = 'destination-out';
  for (const [s, x, y] of CORNER_FRAME) sg.drawImage(s, x - dx, y - dy);
  sg.restore();
}
// is (art px i, j) of a 32 x 32 tile outside the rounded square? m: which corners are cut (1 top left, 2 top right,
// 4 bottom right, 8 bottom left)
function cornerCut(i, j, m) {
  for (const [r, top] of [[CORNER.top, true], [CORNER.bot, false]]) {
    const y = top ? j : 31 - j;
    if (y >= r) continue;
    for (const [x, bit] of [[i, top ? 1 : 8], [31 - i, top ? 2 : 4]]) {
      if (x >= r || !(m & bit)) continue;
      // the pixel's middle outside the quarter circle of radius r round (r, r)
      if (Math.hypot(r - (x + 0.5), r - (y + 0.5)) > r) return true;
    }
  }
  return false;
}
function cornerStamp(T, m) {
  const k = Math.round(T * 100) / 100 + ':' + m;
  let c = CORNER_STAMP.get(k);
  if (c) return c;
  const n = Math.ceil(T);
  c = document.createElement('canvas');
  c.width = c.height = n;
  const x = c.getContext('2d'),
    p = T / 32;
  x.fillStyle = '#000';
  for (let j = 0; j < 32; j++)
    for (let i = 0; i < 32; i++)
      if (cornerCut(i, j, m)) {
        const x0 = Math.floor(i * p),
          y0 = Math.floor(j * p);
        x.fillRect(x0, y0, Math.floor((i + 1) * p) - x0, Math.floor((j + 1) * p) - y0);
      }
  if (CORNER_STAMP.size > 200) CORNER_STAMP.clear();
  CORNER_STAMP.set(k, c);
  return c;
}
function cornerRound(t) {
  if (!CORNER_ON.size) for (const [n, b] of Object.entries(BLOCK)) if (b && CORNER.ids.has(b.id)) CORNER_ON.add(+n);
  return CORNER_ON.has(t);
}
drawTileBlock = ((prev) =>
  function (b, t, i, x, y, ox, oy, T) {
    const r = prev(b, t, i, x, y, ox, oy, T);
    if (typeof BLOCK_LAYERS !== 'undefined' && g === BLOCK_LAYERS.g && cornerRound(t)) {
      const same = (xx, yy) => xx >= 0 && yy >= 0 && xx < WW && yy < WH && fg[at(xx, yy)] === t,
        u = same(x, y - 1),
        d = same(x, y + 1),
        l = same(x - 1, y),
        rt = same(x + 1, y),
        m = (!u && !l ? 1 : 0) | (!u && !rt ? 2 : 0) | (!d && !rt ? 4 : 0) | (!d && !l ? 8 : 0);
      if (!m) return r;
      const s = cornerStamp(T, m);
      g.save();
      g.globalCompositeOperation = 'destination-out';
      g.globalAlpha = 1;
      g.drawImage(s, Math.floor(ox + x * T), Math.floor(oy + y * T));
      g.restore();
      CORNER_FRAME.push([s, Math.floor(ox + x * T), Math.floor(oy + y * T)]);
    }
    return r;
  })(drawTileBlock);
