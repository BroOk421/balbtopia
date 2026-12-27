// The owner's pixel swords (Nov 25 2026, new.zip: sword / sword-effect / bigsword .aseprite, 6 frames of 100 ms).
// Cut by art-source/items/pxsword_cut.py into assets/items/held_<id>.png (the frames in a row). Names, prices and
// rarity by Claude; sold in the Shop (TOOLS tab), schema.sql shop_prices + item_info rows.
// - Silver Blade (sword.aseprite) and Prism Blade (sword-effect.aseprite: its blade cycles yellow / pink / blue) are
//   held in the FRONT hand like the Knife (rodknife.js HELD): the picture's top-left `at` from the front shoulder in his
//   file's own direction (he faces left: mirrored), turning with the sleeve (walk swing, punches).
// - Void Cleaver (bigsword.aseprite): his BACK arm raised straight up holding it, the sword lying behind the head
//   with its blue glow and sparks, drawn BEHIND the body (blockySleeves 'back'), not turned with the arm. While it is
//   held the back arm stays up (blockyTarget); swimming / dancing: the arm moves, the sword isn't drawn then.
// - (owner, same night) Breaking with any of them: the sword itself does it, SPINNING round the hand (PXS_SPIN turns
//   a punch, on top of the arm's swing). The Cleaver stays in its own hand (the one on the side you face): that arm
//   goes round like the other weapons' arm, and the arm and the sword stay behind the body.
// - (owner) bigsword renamed: Void Cleaver (void_cleaver).
// - (owner, Nov 25 2026 e) his NEW bigsword.aseprite: 16 frames of 100 ms (`frames: 16`), the picture 2 px further from
//   the shoulder (`at`); its grip = -at.x.
// - (owner, Nov 25 2026 c) the Void Cleaver has no `sparkle` any more: no little "+" sparks rising off it while held
//   (wear.js toolSparkles) nor on its hits; its own blue glow / sparks in his picture stay.
// Loaded after rodknife.js.
// ===== pixel swords =====
const PXS = {
  silver_blade: { name: 'Silver Blade', rarity: 'Rare', gold: 8000, noSpin: true, chop: true, at: [-26.83, 4.5], head: ['#e8e8ec', '#ffffff', '#3a3a40'], desc: 'A long, straight silver blade on a black grip.' },
  prism_blade: { name: 'Prism Blade', rarity: 'Epic', gold: 25000, noSpin: true, chop: true, at: [-28.83, 3.5], head: ['#f0ec88', '#eca8d8', '#b0b8ec'], sparkle: ['#f6ee6a', '#ff9ad8', '#a8b4ff'], desc: 'A silver blade wrapped in light that shifts yellow, pink and blue.' },
  // (Nov 25 2026 c, owner's autumn-stick.aseprite) one frame, not sold: a rare Autumn Chest prize; breaking THROWS a
  // copy of it (items/autumnstick.js), so it doesn't spin in the hand (`noSpin`)
  autumn_stick: { name: 'Autumn Stick', rarity: 'Legendary', frames: 1, noShop: true, noSpin: true, at: [-18.83, 1.5], head: ['#8a5a2a', '#e87a1a', '#4a2a10'], desc: 'A forked autumn branch with red, orange and golden leaves. Breaking with it throws a spinning copy of it. A very rare prize from the Autumn Chest.' },
  // (owner, Nov 25 2026 q: "the bow, pamalo and boomerang seedable, not in the mall") those three grow from seeds
  // (PXS_SEED below + data/farming.json), not sold; the Obsidian Cleaver stays in the Shop.
  // (owner, Nov 25 2026 p: boomerang / bow / pamalo / bigsword-1.aseprite; names, prices by Claude) one frame each.
  // The Boomerang is THROWN spinning on every punch like the Autumn Stick (items/autumnstick.js); the Bow shoots its
  // arrow and reaches 5 tiles like the water guns (items/bow.js); the Pamalo and Obsidian Cleaver are held up behind
  // the head like the Void Cleaver.
  wooden_boomerang: { name: 'Wooden Boomerang', rarity: 'Epic', seed: true, noShop: true, frames: 1, noSpin: true, at: [-8.83, 0.5], head: ['#d8a868', '#f0d0a0', '#a0281e'], desc: 'A curved wooden boomerang with red tips. Breaking with it throws it spinning at the block.' },
  hunter_bow: { name: "Hunter's Bow", rarity: 'Epic', seed: true, noShop: true, frames: 1, noSpin: true, at: [-9.83, -0.5], head: ['#6a6a6a', '#c8c8c8', '#b0281e'], desc: 'A dark longbow. Every hit shoots an arrow, and it breaks blocks up to 5 tiles away.' },
  // (owner, Dec 8 2026: "gawin mo rin sa pamalo ... pero ibahin mo name nun wag pamalo") held turned like the Void
  // Cleaver (holdTurn); renamed Timber Club by Claude (the id stays `pamalo`: bags and saves keep it)
  // (owner, Dec 27 2026: "yung santa gift sack gawin mo dun yan sa tools tapos pinapalo din yan") his santa_set.aseprite
  // 'santa_socks' layer: held up on the shoulder behind the head like the Timber Club, swung at the block; every hit
  // throws a present at it (wear/santa.js). Not sold alone: part of the Santa Set (costumesets.js `extra`)
  santa_sack: { name: "Santa's Gift Sack", rarity: 'Legendary', noShop: true, back: true, holdTurn: Math.PI / 6, frames: 1, at: [-5.83, -18.5], head: ['#b02a2a', '#e04848', '#6a1010'], desc: 'A huge red sack of presents. Swing it at a block: a present flies at it and bursts into three more, with confetti!' },
  pamalo: { name: 'Timber Club', rarity: 'Rare', seed: true, noShop: true, back: true, holdTurn: Math.PI / 6, frames: 1, at: [-5.83, -14.5], head: ['#a8743c', '#d8a868', '#5a3a1a'], desc: 'A big round wooden club, rested on your shoulder behind your head.' },
  obsidian_cleaver: { name: 'Obsidian Cleaver', rarity: 'Epic', gold: 30000, back: true, holdTurn: Math.PI / 6, frames: 1, // (owner, Dec 8 2026: "i 10 oclock mo rin yung obsidian cleaver")
  at: [-5.83, -12.5], head: ['#2a3430', '#e8ece8', '#101410'], desc: 'A huge black stone cleaver with a bright edge, held up behind your head.' },
  // (owner, Dec 9 2026: bigsword-2.aseprite, "yung bigsword 2 wala sa inventory, yung mahaba"; name, price by Claude)
  // the long one, held up behind the head at 10 o'clock like the Obsidian Cleaver
  shadow_longsword: { name: 'Shadow Longsword', rarity: 'Epic', gold: 40000, back: true, holdTurn: Math.PI / 6, frames: 1, at: [-14.83, -12.5], head: ['#323c39', '#e2e2e2', '#608f8f'], desc: 'A very long dark greatsword with a bright edge and a teal grip, held up behind your head.' },
  // (owner, Dec 9 2026: bigsword-3.aseprite; name, price by Claude) slung on the back wrapped in bandages while idle,
  // drawn and held up like the Void Cleaver (10 o'clock) while breaking: items/boundblade.js (`stowed`, `stowArt`)
  bound_blade: { name: 'Bound Blade', rarity: 'Legendary', gold: 75000, back: true, holdTurn: Math.PI / 6, frames: 1, at: [-14.83, -12.5], head: ['#323c39', '#e2e2e2', '#608f8f'], desc: 'A dark greatsword wrapped in bandages on your back. Break with it and the bandages fall away: you draw it and swing it round, with dark slashes. Put away again after 3 seconds.' },
  // (owner, Dec 13 2026: brush.aseprite, "add mo na tools brush ... may animation kapag naglalakad") the Paint Brush:
  // held up behind the head like the Shadow Longsword; 3 frames shown only while walking (`walkAnim`); its paint
  // (held_paint_brush_paint.png, `paint`) is drawn in the player's colour (items/paintbrush.js: brsColorOf)
  paint_brush: { name: 'Paint Brush', rarity: 'Rare', gold: 15000, back: true, holdTurn: Math.PI / 6, frames: 3, walkAnim: true, paint: true, at: [-17.83, -16.5], head: ['#c8803a', '#e8e8e8', '#474747'], desc: 'A big paint brush. Pick a paint can (tap it in your bag), then click a block to paint it that colour. Paint cans are sold in the Shop.' },
  // (owner, Dec 21 2026: sword.aseprite, "ikaw na bahala sa name sa sword ... gamitin mo sword kasi may need ata na
  // recipe tapos walang sword") the gone Sword is back with his picture, renamed Knight Sword (id stays `sword`: the
  // Knife's recipe and the Death Spikes + Rock Background tree in data/farming.json use it). Grows from its seed (the
  // seed item / tree come from wear.js TOOLS like before); not sold. Chops like the Silver Blade.
  sword: { name: 'Knight Sword', rarity: 'Uncommon', frames: 1, noShop: true, noSpin: true, chop: true, at: [-24.83, 1.5], head: ['#e8e8ec', '#f0d020', '#7a4a2a'], desc: 'A white steel sword with a golden guard and pommel on a brown grip.' },
  void_cleaver: { name: 'Void Cleaver', rarity: 'Legendary', gold: 60000, back: true, holdTurn: Math.PI / 6, frames: 16, at: [-5.83, -14.5], head: ['#4a5ae0', '#b0b8ff', '#2a1a6a'], desc: 'A huge dark cleaver held up behind your head, wrapped in crackling blue void sparks.' },
};
// the seeded ones: their Balbtopia recipe (keep the same as data/farming.json)
const PXS_SEED = { wooden_boomerang: ['red_block', 'wood_block'], hunter_bow: ['death_spikes', 'wooden_platform'], pamalo: ['rock', 'wood_block'] };
const PXS_FRAMES = 6,
  PXS_MS = 100, // each frame (his file)
  PXS_UP = -Math.PI + 0.001; // the back arm straight up (Void Cleaver)
const PXS_IMG = {};
for (const [id, d] of Object.entries(PXS)) {
  TOOLS[id] = { name: d.name, bonus: 0, rarity: d.rarity, blade: true, weapon: true, head: d.head, sparkle: d.sparkle, desc: d.desc };
  ITEMS[id] = { name: d.name, kind: 'tool', tool: TOOLS[id], desc: d.desc + (d.noShop ? ' Hold it in your hand.' : ' Hold it in your hand. Sold in the Shop (TOOLS).'), rarity: d.rarity };
  if (!d.noShop && !SHOP.some((s) => s.id === id)) SHOP.push({ id, gold: d.gold, cat: 'tools' });
  // grown from a seed (as weapons.js): the seed, its tree, the recipe
  const rec = PXS_SEED[id];
  if (rec) {
    ITEMS[id].desc = d.desc + ' Hold it in your hand. ' + d.name + ' = ' + rec.map((r) => (ITEMS[r] ? ITEMS[r].name : r)).join(' + ') + '.';
    ITEMS[id + '_seed'] = { name: d.name + ' Seed', kind: 'seed', from: id, desc: 'Plant it on top of a block to grow a ' + d.name + ' Tree.', rarity: d.rarity };
    SEED_COLOR[id] = [d.head[0], d.head[2], d.head[1]];
    TREE_TIME[id] = 360;
    SEED_CHANCE[id] = 0.3;
    const key = [...rec].sort().join('+');
    if (SPLICE[key] && SPLICE[key] !== id) console.error('pxswords.js: recipe already used: ' + key);
    SPLICE[key] = id;
  }
  const im = (PXS_IMG[id] = new Image());
  im.onload = () => {
    delete ARTS['hdtool:' + id]; // the icon / old-style tool picture made again with it
    if (typeof ICON !== 'undefined') delete ICON[id];
    if (typeof renderInv === 'function' && typeof inWorld !== 'undefined' && inWorld) renderInv();
  };
  im.src = 'assets/items/held_' + id + '.png';
  // bag / hotbar / Shop icon: the first frame laid diagonally, the tip at the top right
  HDT_ART[id] = () => {
    const c = document.createElement('canvas');
    c.width = c.height = 32;
    if (!im.complete || !im.naturalWidth) return c;
    const x = c.getContext('2d'),
      w = im.naturalWidth / (d.frames || PXS_FRAMES),
      h = im.naturalHeight,
      s = Math.min(1, 42 / w);
    x.imageSmoothingEnabled = false;
    x.translate(16, 16);
    x.rotate(d.back ? -Math.PI / 4 : (3 * Math.PI) / 4); // the front swords point left in his file, the greatsword right
    x.drawImage(im, 0, 0, w, h, (-w * s) / 2, (-h * s) / 2, w * s, h * s);
    return c;
  };
}
// (Dec 21 2026) the Knight Sword's seed (made by wear.js as 'Sword Seed') and its recipe line
if (ITEMS.sword_seed) Object.assign(ITEMS.sword_seed, { name: 'Knight Sword Seed', desc: 'Plant it on top of a block to grow a Knight Sword Tree.', rarity: 'Uncommon' });
ITEMS.sword.desc = PXS.sword.desc + ' Hold it in your hand. Knight Sword = Death Spikes + Rock Background.';
const isPxs = (id) => !!id && !!PXS[id];
// (Dec 9 2026) held UP in the back hand right now: a `back` sword, unless it is put away on the back (a sword with a
// `stowed(c)` test: the Bound Blade, items/boundblade.js); put away, the arms are free and `stowArt` draws it on the back
const pxsUp = (c, id) => isPxs(id) && !!PXS[id].back && !(PXS[id].stowed && PXS[id].stowed(c));
const pxsStowed = (c, id) => isPxs(id) && !!PXS[id].back && !!PXS[id].stowed && PXS[id].stowed(c);
// where the hand holds each picture (picture px): the front swords = the Knife's hand (BLOCKY_HAND under the front
// shoulder) in his file; the Void Cleaver = its teal hilt (his raised back hand)
for (const d of Object.values(PXS)) d.grip = d.back ? [-d.at[0], -5.5 - d.at[1]] : [-d.at[0], BLOCKY_HAND[1] - d.at[1]];
// (owner, Nov 25 2026: "when breaking, the weapon itself breaks it, spinning") turns of the sword round the hand per
// punch, on top of the arm's own turn (blockySpin)
const PXS_SPIN = 2;
// (owner, Dec 8 2026: "hindi accurate yung pag ikot ng prism blade at silver blade, dapat igaya mo sa iba na kapag palo
// iikot lang din, parang ang daming ikot") the Silver / Prism Blade are `noSpin` now: they go round once with the arm
// (owner, Dec 14 2026: "wag mo na paikutin") no sword turns round the hand any more: it swings with the arm (blockySwing)
const pxsSpin = (c) => 0;
// (owner, Dec 14 2026: "yung prism blade at silver blade parang naikot parin, dapat yung blade naka-vertical nakatutok
// sa 12 tapos pa-6 pabalik after break") the `chop` swords: each punch the arm rises IN FRONT to straight up with the
// blade along it pointing at 12, chops down in front to hanging (blade at 6), and stays there (holding = up, down,
// up, down: never round). PXS_CHOP: where the rise / the chop end (u of a punch).
const PXS_CHOP = { up: 0.38, down: 0.62 };
const pxsChopU = (c) => (c && c.punch && !c.place ? Math.max(0, Math.min(1, c.punch.t / PUNCH_TIME)) : -1);
function pxsChopArm(u) {
  const S = PXS_CHOP;
  if (u < S.up) {
    const k = u / S.up;
    return 2 * Math.PI - Math.PI * (k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k));
  }
  if (u < S.down) return Math.PI + Math.PI * ((u - S.up) / (S.down - S.up)) ** 2;
  return 2 * Math.PI;
}
// the blade along the arm while chopping (it is held pointing forward): turned PI/2 round the hand, eased in at the
// start of the punch and back out at its end, so it does not jump
function pxsChopTurn(c) {
  const u = pxsChopU(c);
  if (u < 0) return 0;
  return (Math.PI / 2) * Math.min(1, u / 0.12, (1 - u) / 0.2);
}
// draws frame `now` of a sword with its grip at the hand: shoulder `sh` (118 x 215 frame px), the arm turned `ang`,
// the hand `hy` sprite px along the arm (5.5 hanging, -5.5 raised: drawn unturned), the sword turned `spin` round the
// hand; flip: the blade the other way (the Cleaver in the front hand points its blade forward)
// c: the character (optional): a `walkAnim` sword plays its frames only while c walks; a `paint` one gets c's colour
function pxsDraw(id, sh, ang, top, sc, dy, hy = BLOCKY_HAND[1], spin = 0, flip = false, c = null, walk = false) {
  const d = PXS[id],
    im = PXS_IMG[id];
  if (!im || !im.complete || !im.naturalWidth) return;
  const k = sc * Z,
    p = BLOCKY.px * k,
    n = d.frames || PXS_FRAMES,
    w = im.naturalWidth / n,
    h = im.naturalHeight,
    // (walk: the body pass's own `walking`, blockySleeves' s.walking: the character object's flag isn't always set)
    // (Dec 13 2026, the owner still saw it still: also when you are actually moving sideways, whatever drew you, e.g.
    // on a ride, which draws the rider with walking off)
    moving = walk || (c && c.walking) || (typeof pxIsMe === 'function' && c && pxIsMe(c) && Math.abs(P.vx || 0) > 8),
    f = d.walkAnim && !(moving && !(c && c.punch)) ? 0 : Math.floor(now / PXS_MS) % n;
  g.save();
  g.translate((sh[0] - FR.w / 2) * k, top + (sh[1] + dy) * k);
  g.rotate(ang);
  g.translate(0, hy * p);
  if (spin) g.rotate(spin);
  g.scale(flip ? p : -p, p); // his file faces left: mirrored, 1 unit = 1 sprite px
  g.translate(-d.grip[0], -d.grip[1]);
  g.imageSmoothingEnabled = false;
  g.drawImage(im, f * w, 0, w, h, 0, 0, w, h);
  if (d.paint && typeof brsPaintPic === 'function') {
    const pp = brsPaintPic(brsColorOf(c));
    if (pp) g.drawImage(pp, f * w, 0, w, h, 0, 0, w, h);
  }
  g.restore();
}
// the front swords in the front hand (under the front sleeve), spinning while breaking
// The Void Cleaver (owner, Nov 25 2026: "facing right it is in the right hand and THAT hand spins; facing left, the
// left hand") stays in the hand that holds it up (the back sleeve: screen right when facing right): breaking, that arm
// (owner: "turn it round from 0 to 0 like the pickaxe, only in the other hand") once a punch that arm goes all the
// way round from hanging down (0) back to 0, exactly like the pickaxe's arm (blockySpin), the sword turning with it
// (no extra spin), and it all stays BEHIND the body (owner: "when swinging it stays at the back")
const pxsCleaverHit = (c, id) => c && pxsUp(c, id) && c.punch && !c.place && !c._swim && !c._dance;
blockyTool = ((prev) =>
  function (c, id, ang, top, sc, dy, s) {
    if (!isPxs(id)) return prev(c, id, ang, top, sc, dy, s);
    if (!PXS[id].back) pxsDraw(id, BLOCKY.front, ang, top, sc, dy, BLOCKY_HAND[1], PXS[id].chop ? pxsChopTurn(c) : PXS[id].noSpin ? 0 : pxsSpin(c));
  })(blockyTool);
blockySleeves = ((prev) =>
  function (c, which, top, sc, dy, s) {
    const r = prev(c, which, top, sc, dy, s);
    // held up: after the back sleeve (his file has the sword over the raised arm), before the body; it turns with the
    // arm while that goes up again
    if (which === 'back' && s && pxsStowed(c, s.tool) && PXS[s.tool].stowArt) PXS[s.tool].stowArt(c, top, sc, dy);
    else if (which === 'back' && s && pxsUp(c, s.tool) && !c._swim && !c._dance) {
      const a = blockyAngles(c, s, top, sc, dy);
      pxsDraw(s.tool, BLOCKY.back, a.back - PXS_UP, top, sc, dy, -BLOCKY_HAND[1], 0, false, c, !!s.walking);
    }
    return r;
  })(blockySleeves);
// (owner, Dec 8 2026: "yung sa pag hawak niya, yung sword naka 9 oclock, yung dulo ng blade gawin mo lang 11 oclock kasama
// yung kamay, parang naka puppet lang yung pag rotate mo sword at kamay") held (not breaking), the raised arm and the
// sword in it are turned together by `holdTurn` (rad) round the shoulder, like a puppet's arm
const pxsHoldTurn = (id) => (PXS[id] && PXS[id].holdTurn) || 0;
// holding the Cleaver: the back arm straight up; breaking: that arm goes once round per punch from straight up, the
// front arm hangs (not while swimming or dancing)
blockyTarget = ((prev) =>
  function (c, s, top, sc, dy) {
    const t = prev(c, s, top, sc, dy);
    if (s && isPxs(s.tool) && PXS[s.tool].chop && pxsChopU(c) >= 0 && !c._swim && !c._dance) return { back: t.back, front: pxsChopArm(pxsChopU(c)), direct: true };
    if (!s || !pxsUp(c, s.tool) || c._swim || c._dance) return t;
    if (pxsCleaverHit(c, s.tool)) return { back: blockyChop(c.punch.t / PUNCH_TIME) + pxsHoldTurn(s.tool), front: 0, direct: true };
    return { ...t, back: PXS_UP + pxsHoldTurn(s.tool) };
  })(blockyTarget);
// shadow.js's box: the hand + the farthest corner of the picture from its grip, in world px
shadowToolReach = ((prev) =>
  function (c) {
    const id = c && c.hand;
    if (!isPxs(id)) return prev(c);
    const d = PXS[id],
      im = PXS_IMG[id],
      w = im && im.naturalWidth ? im.naturalWidth / (d.frames || PXS_FRAMES) : 35,
      h = im && im.naturalHeight ? im.naturalHeight : 14,
      far = Math.max(...[[0, 0], [w, 0], [0, h], [w, h]].map(([x, y]) => Math.hypot(x - d.grip[0], y - d.grip[1])));
    return (Math.abs(BLOCKY_HAND[1]) + far) * BLOCKY.px * (CHAR_H / FR.h) + 4;
  })(shadowToolReach);
