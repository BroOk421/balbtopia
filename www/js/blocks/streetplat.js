// Street Platform + Wooden Box (owner, Dec 12 2026: street_steel_platform.aseprite, street_steel_platform_combine.aseprite,
// Box.aseprite: "add mo nga to sa game, yung sa street platform yan, tapos kapag may katabi mag combine din, tapos kapag
// meron sa baba lilitaw yung combine"; names / recipes by Claude).
// - Street Platform (block 519, id `street_platform`, a PLATFORM like the Wooden Platform: stand on it from above, jump
//   up through it, walk through it): his dark steel plank at the top of the tile. Side by side they JOIN (the plank runs
//   on to the joined edge, no rounded end there). With another Street Platform right UNDER it, his steel legs (the
//   _combine picture) show under its plank, down to the one below, so stacked platforms are one scaffold.
//   Pictures: assets/tiles/street_platform.png and street_platform_legs.png, 4 each in a row (lone, joined left, joined
//   right, joined both) by art-source/tiles/streetplat_cut.py. Recipe: Steel Beam + Sidewalk.
// - Wooden Box (block 520, id `wooden_box`, solid): his light wooden crate with a diagonal brace (assets/tiles/box.png).
//   Recipe: Wood Block + Cardboard Box.
// - Wooden Gate (block 521, id `wooden_gate`, solid like the Iron Bars, Common; owner, Dec 12 2026: door-gate.aseprite,
//   "add mo yung function niya parang iron bar ... wooden gate ba or ikaw bahala, common or uncommon"): his light wooden
//   door panel (assets/tiles/wooden_gate.png, art-source/tiles/door-gate.aseprite). Recipe: Door + Wooden Box.
// Loaded after hangspikes.js (drawNewBlock / NEWART / SHOP_ICON there). (Dec 21 2026: the gates at the end use 542-544.)
// ===== streetplat =====
const SPLAT_T = 519,
  WBOX_T = 520,
  WGATE_T = 521;
for (const t of [SPLAT_T, WBOX_T, WGATE_T]) if (BLOCK[t]) console.error('streetplat.js: block number used twice: ' + t);
BLOCK[SPLAT_T] = { id: 'street_platform', name: 'Street Platform', hits: 3, art: 'deco', solid: false, plat: true, fx: ['#373029', '#423d37', '#1e1a16'] };
BLOCK[WBOX_T] = { id: 'wooden_box', name: 'Wooden Box', hits: 3, art: 'deco', fx: ['#e0a86a', '#f0c890', '#a8743e'] };
// (owner, same day: "yung wooden gate walang function, dapat meron gaya ng iron bar: kapag nag wrench may lalabas, pag
// click may option na open to all") a GATE like the Iron Bars / Portcullis (gates.js): shut for players without access,
// it slides up by itself for the owner and players with access; wrench it for the "Open to all" box
BLOCK[WGATE_T] = { id: 'wooden_gate', name: 'Wooden Gate', hits: 4, art: 'deco', gate: true, fx: ['#e0a86a', '#f0c890', '#a8743e'] };
ITEMS.wooden_gate = {
  name: 'Wooden Gate',
  kind: 'block',
  block: WGATE_T,
  rarity: 'Common',
  desc: 'A wooden gate: the owner and players with access walk right through it, everyone else is stopped. Wrench it to make it open to all. Wooden Gate = Door + Wooden Box.',
};
ITEMS.wooden_gate_seed = { name: 'Wooden Gate Seed', kind: 'seed', from: 'wooden_gate', desc: 'Plant it on top of a block to grow a Wooden Gate Tree.', rarity: 'Common' };
SEED_COLOR.wooden_gate = ['#e0a86a', '#a8743e', '#f0c890'];
TREE_TIME.wooden_gate = 180;
SEED_CHANCE.wooden_gate = 0.3;
SPLICE[['door', 'wooden_box'].sort().join('+')] = 'wooden_gate';
A.wooden_gate_tile = 'assets/tiles/wooden_gate.png';
ITEMS.street_platform = {
  name: 'Street Platform',
  kind: 'block',
  block: SPLAT_T,
  rarity: 'Uncommon',
  desc: 'A dark steel platform. Stand on it from above, jump up through it from below. Side by side they join into one long platform; put one under another and steel legs hold them up. Street Platform = Steel Beam + Sidewalk.',
};
ITEMS.wooden_box = {
  name: 'Wooden Box',
  kind: 'block',
  block: WBOX_T,
  rarity: 'Common',
  desc: 'A light wooden box with a brace across it. Wooden Box = Wood Block + Cardboard Box.',
};
ITEMS.street_platform_seed = { name: 'Street Platform Seed', kind: 'seed', from: 'street_platform', desc: 'Plant it on top of a block to grow a Street Platform Tree.', rarity: 'Uncommon' };
ITEMS.wooden_box_seed = { name: 'Wooden Box Seed', kind: 'seed', from: 'wooden_box', desc: 'Plant it on top of a block to grow a Wooden Box Tree.', rarity: 'Common' };
SEED_COLOR.street_platform = ['#423d37', '#1e1a16', '#6a625a'];
SEED_COLOR.wooden_box = ['#e0a86a', '#a8743e', '#f0c890'];
TREE_TIME.street_platform = 240;
TREE_TIME.wooden_box = 150;
SEED_CHANCE.street_platform = SEED_CHANCE.wooden_box = 0.3;
SPLICE[['steel_beam', 'sidewalk'].sort().join('+')] = 'street_platform'; // (Wooden Platform + Steel Block is the Steel Beam)
SPLICE[['wood_block', 'cardboard_box'].sort().join('+')] = 'wooden_box';
A.street_platform_tile = 'assets/tiles/street_platform.png';
A.street_platform_legs = 'assets/tiles/street_platform_legs.png';
A.wooden_box_tile = 'assets/tiles/box.png';
// icons / Display Box / the bag: a lone platform and the box, painted once their pictures have loaded
const SPLAT_PIC = document.createElement('canvas'),
  WBOX_PIC = document.createElement('canvas'),
  WGATE_PIC = document.createElement('canvas');
SPLAT_PIC.width = SPLAT_PIC.height = WBOX_PIC.width = WBOX_PIC.height = WGATE_PIC.width = WGATE_PIC.height = 32;
(function paintStreet() {
  const a = IMG.street_platform_tile,
    b = IMG.wooden_box_tile,
    gt = IMG.wooden_gate_tile;
  if (![a, b, gt].every((im) => im && im.complete && im.width)) return setTimeout(paintStreet, 300);
  for (const [c, im] of [
    [SPLAT_PIC, a],
    [WBOX_PIC, b],
    [WGATE_PIC, gt],
  ]) {
    const x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    x.drawImage(im, 0, 0, 32, 32, 0, 0, 32, 32);
  }
})();
for (let f = 0; f < 4; f++) (NEWART['street_platform:' + f] = SPLAT_PIC), (NEWART['wooden_box:' + f] = WBOX_PIC), (NEWART['wooden_gate:' + f] = WGATE_PIC);
NEWART.wooden_gate = WGATE_PIC;
SHOP_ICON.wooden_gate = () => WGATE_PIC;
NEWART.street_platform = SPLAT_PIC;
NEWART.wooden_box = WBOX_PIC;
SHOP_ICON.street_platform = () => SPLAT_PIC;
SHOP_ICON.wooden_box = () => WBOX_PIC;
const isSplatAt = (x, y) => inW(x, y) && fg[at(x, y)] === SPLAT_T;
drawNewBlock = ((prev) =>
  function (b, x, y, px, py, T) {
    if (b.id === 'street_platform') {
      const im = isSplatAt(x, y + 1) ? IMG.street_platform_legs : IMG.street_platform_tile;
      if (!im || !im.width) return;
      const k = (isSplatAt(x - 1, y) ? 1 : 0) + (isSplatAt(x + 1, y) ? 2 : 0); // 0 lone, 1 left, 2 right, 3 both
      const sm = g.imageSmoothingEnabled;
      g.imageSmoothingEnabled = false;
      g.drawImage(im, k * 32, 0, 32, 32, px, py, T, T);
      g.imageSmoothingEnabled = sm;
      return;
    }
    if (b.id === 'wooden_gate') {
      // (owner, Dec 18 2026: "hindi na umaagat kapag nakadaan, gawin mo normal lang ... yung mismong wooden gate lang")
      // always the plain gate picture in its own tile: it no longer slides up (and makes no portcullis sound) when
      // someone with access walks through; shut for everyone else as before (gates.js gatePass)
      const im = IMG.wooden_gate_tile;
      if (!im || !im.width) return;
      const sm = g.imageSmoothingEnabled;
      g.imageSmoothingEnabled = false;
      g.drawImage(im, px, py, T, T);
      g.imageSmoothingEnabled = sm;
      return;
    }
    if (b.id === 'wooden_box') {
      const im = IMG.wooden_box_tile;
      if (!im || !im.width) return;
      const sm = g.imageSmoothingEnabled;
      g.imageSmoothingEnabled = false;
      g.drawImage(im, px, py, T, T);
      g.imageSmoothingEnabled = sm;
      return;
    }
    return prev(b, x, y, px, py, T);
  })(drawNewBlock);

// (owner, Dec 21 2026: "yung wooden gate lagyan mo ng sfx, pang door"; later the same day his open-door.mp3 instead:
// its first 1.2 s, the door opening) assets/sfx/gate.mp3 plays when
// a player walks INTO a Wooden Gate's tile (you: full; another player within WGATE_HEAR tiles: quieter). Once per
// gate entered, and not more than once every WGATE_SFX_MS for the same player.
const WGATE_HEAR = 12,
  WGATE_SFX_MS = 700,
  wgateIn = new Map(); // player key -> { i: the gate tile they are in (-1 none), t: when it last played }
function wgateTileOf(c) {
  const x = Math.floor((c.x + c.w / 2) / TS);
  for (const y of [Math.floor((c.y + c.h - 2) / TS), Math.floor((c.y + c.h / 2) / TS)])
    if (inW(x, y) && WGATE_TS.has(fg[at(x, y)])) return at(x, y);
  return -1;
}
function wgateCheck(key, c, vol) {
  const i = wgateTileOf(c),
    st = wgateIn.get(key) || { i: -1, t: 0 };
  if (i >= 0 && i !== st.i && now - st.t > WGATE_SFX_MS) {
    Sfx.play('gate', vol);
    st.t = now;
  }
  st.i = i;
  wgateIn.set(key, st);
}
step = ((prev) =>
  function (dt) {
    const r = prev(dt);
    if (typeof inWorld === 'undefined' || !inWorld) return r;
    if (!P.dead) wgateCheck('me', P, 1);
    if (typeof Net !== 'undefined' && Net.remotes)
      for (const [id, o] of Net.remotes) {
        if (!o || o.dead || o.x == null) continue;
        const d = Math.hypot(o.x - P.x, o.y - P.y) / TS;
        if (d > WGATE_HEAR) continue;
        wgateCheck(id, o, 0.55 * (1 - d / WGATE_HEAR) + 0.1);
      }
    return r;
  })(step);

// (owner, Dec 21 2026: gate1 / gate2 / gate3 .ase, "add mo ito same sa wooden gate lang") three more gates that work
// exactly like the Wooden Gate: solid for players without access, the owner and players with access walk through
// (gates.js gatePass), wrench = Open to all, the plain picture in its tile (never slides up), the gate sound when a
// player walks in (wgateTileOf: any of WGATE_TS). Pictures: assets/tiles/<id>.png (art-source/tiles/<id>.ase).
// Blocks 542-544 (NEXT FREE BLOCK: 545).
const MORE_GATES = [
  // [block, id, name, rarity, recipe (with the Wooden Gate), seed colours, tree s, fx]
  [542, 'golden_gate', 'Golden Gate', 'Uncommon', 'golden_block', ['#f0e020', '#4a4a3c', '#fff6a0'], 300, ['#f0e020', '#4a4a3c', '#fff6a0']],
  [543, 'shoji_gate', 'Shoji Gate', 'Common', 'white_block', ['#9a7e52', '#f4f0e6', '#5e4a2e'], 200, ['#f4f0e6', '#9a7e52', '#5e4a2e']],
  [544, 'red_gate', 'Red Gate', 'Common', 'red_block', ['#d83c1c', '#8e1e0c', '#f06a40'], 200, ['#d83c1c', '#8e1e0c', '#f06a40']],
];
const WGATE_TS = new Set([WGATE_T]);
for (const [t, id, name, rarity, with2, sc, tt, fx] of MORE_GATES) {
  if (BLOCK[t]) console.error('streetplat.js: block number used twice: ' + t);
  BLOCK[t] = { id, name, hits: 4, art: 'deco', gate: true, fx };
  ITEMS[id] = {
    name,
    kind: 'block',
    block: t,
    rarity,
    desc: 'A gate like the Wooden Gate: the owner and players with access walk right through it, everyone else is stopped. Wrench it to make it open to all. ' + name + ' = Wooden Gate + ' + (ITEMS[with2] ? ITEMS[with2].name : with2) + '.',
  };
  ITEMS[id + '_seed'] = { name: name + ' Seed', kind: 'seed', from: id, desc: 'Plant it on top of a block to grow a ' + name + ' Tree.', rarity };
  SEED_COLOR[id] = sc;
  TREE_TIME[id] = tt;
  SEED_CHANCE[id] = 0.3;
  SPLICE[['wooden_gate', with2].sort().join('+')] = id;
  A[id + '_tile'] = 'assets/tiles/' + id + '.png';
  const pic = document.createElement('canvas');
  pic.width = pic.height = 32;
  (function paint() {
    const im = IMG[id + '_tile'];
    if (!im || !im.complete || !im.width) return setTimeout(paint, 300);
    const x = pic.getContext('2d');
    x.imageSmoothingEnabled = false;
    x.drawImage(im, 0, 0, 32, 32, 0, 0, 32, 32);
  })();
  for (let f = 0; f < 4; f++) NEWART[id + ':' + f] = pic;
  NEWART[id] = pic;
  SHOP_ICON[id] = () => pic;
  WGATE_TS.add(t);
}
drawNewBlock = ((prev) =>
  function (b, x, y, px, py, T) {
    if (b && MORE_GATES.some((m) => m[1] === b.id)) {
      const im = IMG[b.id + '_tile'];
      if (!im || !im.width) return;
      const sm = g.imageSmoothingEnabled;
      g.imageSmoothingEnabled = false;
      g.drawImage(im, px, py, T, T);
      g.imageSmoothingEnabled = sm;
      return;
    }
    return prev(b, x, y, px, py, T);
  })(drawNewBlock);
