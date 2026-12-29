// Pets (owner, Oct 21 2026). Loaded after pets_art.js, sponge.js and liven.js, before main.js.
// A new Wearing slot, Pet (after Aura). A worn pet follows you, always behind you: it goes where you were a moment
// ago (PET_DELAY), eases there, and turns round a moment after you do (with a quick flip). Walkers move their legs
// (frames made from the picture: the feet are found in the bottom rows and step in turn), hoppers hop, flyers flap
// and hover at head height, the shark and jellyfish swim in the air. Other players see your pet (it is in `eq`).
// Pets are sold in the Shop (PETS tab, gold; the server's shop_prices must have the same prices: schema.sql).
// ===== pets =====
const PETS = [
  { id: 'puppy', name: 'Puppy', move: 'walk', gold: 15000, rarity: 'Common', desc: 'A happy brown puppy.' },
  { id: 'kitten', name: 'Kitten', move: 'walk', gold: 15000, rarity: 'Common', desc: 'A little grey kitten.' },
  { id: 'chick', name: 'Chick', move: 'walk', gold: 15000, rarity: 'Common', desc: 'A round yellow chick.' },
  { id: 'piglet', name: 'Piglet', move: 'walk', gold: 15000, rarity: 'Common', desc: 'A pink piglet.' },
  { id: 'turtle', name: 'Turtle', move: 'walk', gold: 15000, rarity: 'Common', desc: 'A slow and steady turtle.' },
  { id: 'bee', name: 'Bee', move: 'fly', wing: 'color', gold: 15000, rarity: 'Common', desc: 'A buzzing bumblebee.' },
  { id: 'sprout_slime', name: 'Sprout Slime', move: 'hop', gold: 15000, rarity: 'Common', desc: 'A bouncy green slime with a sprout on top.' },
  { id: 'penguin', name: 'Penguin', move: 'waddle', gold: 30000, rarity: 'Rare', desc: 'A penguin that waddles after you.' },
  { id: 'panda', name: 'Panda', move: 'walk', gold: 30000, rarity: 'Rare', desc: 'A chubby panda.' },
  { id: 'husky', name: 'Husky', move: 'walk', gold: 30000, rarity: 'Rare', desc: 'A grey and white husky.' },
  // (Dec 21 2026, owner: "alisin mo na sa game or database yung arctic fox") the Arctic Fox is gone (core/gone.js)
  { id: 'bat', name: 'Bat', move: 'fly', wing: 'sides', gold: 30000, rarity: 'Rare', desc: 'A little purple bat.' },
  { id: 'jellyfish', name: 'Jellyfish', move: 'swim', gold: 30000, rarity: 'Rare', desc: 'A blue jellyfish that floats through the air.' },
  { id: 'shark', name: 'Shark', move: 'swim', gold: 30000, rarity: 'Rare', desc: 'A friendly shark that swims through the air.' },
  { id: 'farmer_cat', name: 'Farmer Cat', move: 'walk', gold: 30000, rarity: 'Rare', desc: 'A cat in a straw farmer hat.' },
  { id: 'lion', name: 'Lion', move: 'walk', gold: 30000, rarity: 'Rare', desc: 'A proud little lion.' },
  { id: 'unicorn', name: 'Unicorn', move: 'walk', gold: 60000, rarity: 'Legendary', desc: 'A unicorn with a rainbow mane.' },
  { id: 'phoenix', name: 'Phoenix', move: 'fly', wing: 'sides', gold: 60000, rarity: 'Legendary', desc: 'A blazing phoenix chick.' },
  // (owner, Dec 20 2026: Snow Owl, Fox, Parrot, Bunny, Ice Dragon and Green Dragon removed: core/gone.js, schema.sql)
  // (owner, Nov 1 2026: Cosmic Dragon and Fire Dragon removed from the game; their pictures are still in
  // www/assets/pets/, flame_ball.png too: the flying dragons' fireballs are made from it)
  // the big ones from the owner's "Legendary Pets" sheet (art-source/pets/legendary_sheet.png, cut and animated by
  // cut_legendary.py into www/assets/pets/<id>.png: frames 0-5 walk, 6-9 idle breathing). They walk on the ground
  // behind you. The two dragons breathe a fireball at the blocks and seeds you hit (one hit less to break them).
  // mouth: in the picture's pixels; ball: the fireball picture, its bright head and the way it points (degrees).
  { id: 'trex', name: 'T-Rex', move: 'big', img: 'pet_trex', gold: 80000, rarity: 'Legendary', desc: 'A big orange T-Rex that stomps along behind you.' },
  // (the Raptor was deleted, owner Nov 22 2026)
  // Tyapa (owner, Oct 28 2026): the owner's cyborg robot, 2 tiles tall. Its own strip (art-source/pets/
  // cyborg_cut.py): 20 frames of 60 x 61, idle / walk drawn facing right AND left (left frames are not mirrored at
  // draw time, see drawBig). Same price as the Legendary dragons (Cosmic / Fire Dragon).
  { id: 'cyborg', name: 'Tyapa', move: 'big', img: 'pet_cyborg', robot: true, gold: 100000, rarity: 'Legendary', desc: 'Tyapa, a heavy cyborg robot with a cannon on its shoulder, two tiles tall. It stomps along behind you.' },
  // Flying dragons (owner, Nov 1 2026): the owner's two sheets of flying dragons (3 wing beats each) and his Shadow
  // Dragon roar picture, cut by art-source/pets/sky_dragons_cut.py into www/assets/pets/<id>.png: 12 frames, 0-8 the
  // wing beat (each of his 3 frames 3 times), 9-11 breathing fire (the others: their mouth opening in 3 steps). They
  // FLY behind you (`sky`, drawSky) and, like the Fire Dragon, breathe a fireball at what you hit: one hit less. Each
  // has the Fire Dragon's fireball in its own colours (`flame_ball_<x>.png`, art-source/pets/dragon_balls.py). mouth / len: strip px (len = tail to snout). The Shadow Dragon's roar is the owner's picture at
  // its own (finer) pixels, a separate 3-frame strip (`roarImg`), drawn as long as the dragon and lined up on the eye
  // (`eye` in the strip, `roar.eye` / `roar.mouth` / `roar.len` in the roar). (They were rides for a while, build e-g;
  // the owner wanted them back as pets.)
  { id: 'shadow_dragon', name: 'Shadow Dragon', move: 'big', sky: true, img: 'pet_shadow_dragon', ball: 'pet_flame_ball_shadow', ballFile: 'flame_ball_shadow', head: [30.2, 30.7], dir: 41.3, eye: [87.3, 48.7], len: 93, roarImg: 'pet_shadow_dragon_roar', roar: { eye: [152, 77], mouth: [162, 85], len: 164 }, gold: 100000, rarity: 'Legendary', desc: 'A black dragon with purple wings and red eyes. It flies behind you, and every time you hit a block or a seed it roars and breathes a fireball at it: one hit less to break it.' },
  { id: 'bone_dragon', name: 'Bone Dragon', move: 'big', sky: true, img: 'pet_bone_dragon', ball: 'pet_flame_ball_bone', ballFile: 'flame_ball_bone', head: [30.2, 30.7], dir: 41.3, mouth: [102, 48], len: 100, gold: 100000, rarity: 'Legendary', desc: 'A dragon made of bones with torn dark wings. It flies behind you, and every time you hit a block or a seed it breathes a fireball at it: one hit less to break it.' },
  { id: 'glacier_dragon', name: 'Glacier Dragon', move: 'big', sky: true, img: 'pet_glacier_dragon', ball: 'pet_flame_ball_glacier', ballFile: 'flame_ball_glacier', head: [30.2, 30.7], dir: 41.3, mouth: [112, 46], len: 110, gold: 100000, rarity: 'Legendary', desc: 'A white dragon with ice-blue crystal wings and spikes. It flies behind you, and every time you hit a block or a seed it breathes a fireball at it: one hit less to break it.' },
  { id: 'pearl_dragon', name: 'Pearl Dragon', move: 'big', sky: true, img: 'pet_pearl_dragon', ball: 'pet_flame_ball_pearl', ballFile: 'flame_ball_pearl', head: [30.2, 30.7], dir: 41.3, mouth: [113, 42], len: 111, gold: 100000, rarity: 'Legendary', desc: 'A pearl white dragon with blue eyes. It flies behind you, and every time you hit a block or a seed it breathes a fireball at it: one hit less to break it.' },
  { id: 'jade_dragon', name: 'Jade Dragon', move: 'big', sky: true, img: 'pet_jade_dragon', ball: 'pet_flame_ball_jade', ballFile: 'flame_ball_jade', head: [30.2, 30.7], dir: 41.3, mouth: [116, 36], len: 114, gold: 100000, rarity: 'Legendary', desc: 'A green dragon with golden horns and a misty tail. It flies behind you, and every time you hit a block or a seed it breathes a fireball at it: one hit less to break it.' },
  // (owner, Dec 29 2026: rat_1 / rat_2.png, "add mo pet pero lumilipad-lipad sa paligid ng character parang dragon")
  // the Balloon Hamster: his picture (art-source/pets/hamster_cut.py: 2 frames of 97 x 120, eyes open / shut) drawn
  // smaller in code (HAM.h world px tall), floating round you on its balloons (drawHamster)
  { id: 'balloon_hamster', name: 'Balloon Hamster', move: 'balloon', img: 'pet_balloon_hamster', gold: 50000, rarity: 'Epic', desc: 'A chubby hamster hugging a sunflower seed, floating on a bunch of balloons. It drifts round and round you, blinking happily.' },
  // (owner, Dec 29 2026: astronaut_1/2.png, "gawin mo rin pet na lumilipad-lipad sa paligid, same sa isang hamster")
  // the Astronaut Hamster: floats round you like the Balloon Hamster (move 'balloon'), but its two frames are a
  // paddle (paddle: ms per frame, arms and legs swimming through the air) and it tips INTO the way it drifts (lean +1);
  // art-source/pets/astronaut_cut.py -> www/assets/pets/astronaut_hamster.png (2 frames, 115 x 120)
  { id: 'astronaut_hamster', name: 'Astronaut Hamster', move: 'balloon', img: 'pet_astronaut_hamster', paddle: 320, lean: 1, hh: 36, // (hh: world px tall; no balloons, so smaller than HAM.h)
    gold: 50000, rarity: 'Epic', desc: 'A chubby hamster in a little space helmet, swimming through the air round and round you as if it were in zero gravity.' },
];
for (const p of PETS) {
  if (p.img) A[p.img] = 'assets/pets/' + p.id + '.png';
  if (p.ball) A[p.ball] = 'assets/pets/' + p.ballFile + '.png';
  if (p.roarImg) A[p.roarImg] = 'assets/pets/' + p.id + '_roar.png';
}
const PET_BY_ID = {};
// the slot (after Aura, before Hand)
WEAR_SLOTS.push('pet');
EQ_SLOTS.splice(EQ_SLOTS.indexOf('hand'), 0, 'pet');
SLOT_NAME.pet = 'Pet';
if (!('pet' in equipped)) equipped.pet = null;
{
  const k = SHOP_TABS.findIndex((t) => t.id === 'topup'); // before TOP UP
  SHOP_TABS.splice(k < 0 ? SHOP_TABS.length : k, 0, { id: 'pets', label: 'PETS' });
}
for (const p of PETS) {
  const id = 'pet_' + p.id;
  PET_BY_ID[id] = p;
  ITEMS[id] = { name: p.name, kind: 'clothing', slot: 'pet', desc: p.desc + ' Wear it (Pet slot) and it follows you everywhere.', rarity: p.rarity };
  SHOP_ICON[id] = () => petIcon(id);
  SHOP.push({ id, gold: p.gold, cat: 'pets' });
}

// ---------- pictures and animation frames ----------
// the picture as pixels: [r, g, b, a] rows
function petPixels(p) {
  const a = PET_ART[p.id],
    ch = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+/';
  const rgb = a.p.map((h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16)));
  return a.r.map((row) => [...row].map((c) => (c === '.' ? null : rgb[ch.indexOf(c)])));
}
function pxCanvas(px, w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d'),
    im = x.createImageData(w, h);
  px.forEach((row, j) =>
    row.forEach((v, i) => {
      if (!v || i < 0 || i >= w || j < 0 || j >= h) return;
      const k = (j * w + i) * 4;
      im.data[k] = v[0];
      im.data[k + 1] = v[1];
      im.data[k + 2] = v[2];
      im.data[k + 3] = 255;
    }),
  );
  x.putImageData(im, 0, 0);
  return c;
}
// moves pixels: f(i, j) -> [dx, dy] (or null to leave them); returns new rows (2 px taller: room on top)
function warp(px, f) {
  const H = px.length,
    W = px[0].length,
    out = Array.from({ length: H + 2 }, () => Array(W).fill(null));
  // pixels that stay first, moved ones on top, so a moving leg or wing is never hidden
  const moved = [];
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      const v = px[j][i];
      if (!v) continue;
      const d = f(i, j);
      if (!d || (!d[0] && !d[1])) out[j + 2][i] = v;
      else moved.push([i + d[0], j + 2 + d[1], v]);
    }
  for (const [i, j, v] of moved) if (j >= 0 && j < H + 2 && i >= 0 && i < W) out[j][i] = v;
  return out;
}
// the feet: column runs in the bottom row (one wide run is split in two), alternately group 0 and 1
function feetOf(px) {
  const H = px.length,
    W = px[0].length,
    runs = [];
  let s = -1;
  for (let i = 0; i <= W; i++) {
    const on = i < W && !!px[H - 1][i];
    if (on && s < 0) s = i;
    if (!on && s >= 0) {
      runs.push([s, i - 1]);
      s = -1;
    }
  }
  if (runs.length === 1) {
    const [a, b] = runs[0],
      m = (a + b) >> 1;
    runs.splice(0, 1, [a, m], [m + 1, b]);
  }
  const group = new Array(W).fill(-1);
  runs.forEach(([a, b], k) => {
    for (let i = a; i <= b; i++) group[i] = k % 2;
  });
  return group;
}
const PET_FRAMES = {};
// 4 frames per pet, facing right; [k] = frame k
// the big pets' pictures: 10 frames (0-5 walking, 6-9 breathing while standing); one size for all of them, so
// the Cosmic Dragon (131 picture px long) is 3 tiles long and the others keep their size next to it
const BIG_FRAMES = 10,
  BIG_SCALE = 96 / 131, // world px per picture px
  BIG_FOOT = 2; // empty picture rows under the feet
// Tyapa the cyborg: its own strip and size (2 tiles = 64 world px for its 60 picture px from head to feet; owner
// found 3 tiles too big). plant = picture rows from the bottom of the strip up to the bottom of its HIGHER sole (its
// feet end at rows 58 and 56 of 61): that sole touches the ground and the other one sinks into the grass a little, so
// both feet stand on the floor (owner: no gap under the feet). sink = px under the ground's top, like your feet.
const CYBORG = { frames: 20, idle: [0, 4], walk: [4, 6], left: 10, scale: 64 / 60, plant: 4, sink: 1 };
// the flying dragons: every one as long as SKY.len world px from tail to snout
const SKY = { frames: 12, beat: 9, roar: 9, len: 100, flapMs: 80, roarMs: 420, fireAt: 150, hover: 8, headY: 38 };
// the Balloon Hamster: HAM.h world px tall (balloons included); its float round you: an oval HAM.rx x HAM.ry round
// your middle, one turn in HAM.lap ms, at HAM.up px over your feet; blinks for HAM.blink ms every few seconds
const HAM = { frames: 2, h: 48, rx: 36, ry: 7, lap: 5200, up: 8, bob: 3, blink: 160 }; // (Dec 29: 32 -> 40 -> 48, owner)
const petScale = (p) => (p.move === 'balloon' ? (p.hh || HAM.h) / 120 : p.sky ? SKY.len / p.len : p.robot ? CYBORG.scale : BIG_SCALE);
function stripFrames(im, n) {
  const w = Math.floor(im.width / n);
  return Array.from({ length: n }, (_, k) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = im.height;
    c.getContext('2d').drawImage(im, k * w, 0, w, im.height, 0, 0, w, im.height);
    return c;
  });
}
// The big pets' feet were cut flat at the bottom of the owner's sheet (owner: "putol yung paa"). Each foot (a run of
// columns whose lowest pixel is in the bottom rows, in the leg part of the picture) gets a sole: one row under it
// in a darker shade of the foot (not under the heel pixel, so it looks round). No claws (owner, Oct 28 2026: the
// light claws on the dragons and dinosaurs are gone). Runs once per frame picture.
function bigClaws(cnv) {
  const w = cnv.width,
    h = cnv.height,
    x = cnv.getContext('2d'),
    im = x.getImageData(0, 0, w, h),
    d = im.data,
    A = (i, j) => d[(j * w + i) * 4 + 3],
    yb = new Array(w).fill(-1),
    put = [];
  for (let i = Math.floor(w * 0.28); i < Math.floor(w * 0.82); i++)
    for (let j = h - 1; j >= 0; j--)
      if (A(i, j) > 100) {
        yb[i] = j;
        break;
      }
  const low = (i) => yb[i] >= h - 9 && yb[i] < h - 1;
  for (let i = 0; i < w; i++) {
    if (!low(i)) continue;
    const s = i;
    while (i + 1 < w && low(i + 1) && Math.abs(yb[i + 1] - yb[s]) <= 1) i++;
    const e = i,
      n = e - s + 1;
    if (n < 3 || n > 16) continue;
    for (let c = s + 1; c <= e; c++) {
      const k = (yb[c] * w + c) * 4;
      put.push([c, yb[c] + 1, [d[k] * 0.45, d[k + 1] * 0.4, d[k + 2] * 0.45], false]);
    }
  }
  for (const [i, j, c, over] of put) {
    if (i < 0 || i >= w || j < 0 || j >= h || (!over && A(i, j) > 100)) continue;
    const k = (j * w + i) * 4;
    d[k] = c[0];
    d[k + 1] = c[1];
    d[k + 2] = c[2];
    d[k + 3] = 255;
  }
  x.putImageData(im, 0, 0);
  return cnv;
}
// T-Rex (owner: the automatic claws looked bad on it): their feet are placed by hand per frame, as
// [first x, toe x, bottom row] in the frame picture (walking 0-5, then the 4 breathing frames). Each foot gets a
// sole row in its own shade (not under the heel) and the toe pushed 1 px forward (no claws: owner, Oct 28 2026).
const DINO_FEET = {
  trex: [
    [[37, 41, 64], [48, 56, 64]],
    [[36, 40, 62], [49, 57, 64]],
    [[34, 38, 62], [51, 59, 64]],
    [[33, 37, 64], [52, 60, 64]],
    [[34, 38, 64], [51, 59, 62]],
    [[36, 40, 64], [49, 57, 62]],
    ...Array(4).fill([[35, 39, 64], [50, 58, 64]]),
  ],
};
function dinoFeet(cnv, spec) {
  const w = cnv.width,
    h = cnv.height,
    x = cnv.getContext('2d'),
    im = x.getImageData(0, 0, w, h),
    d = im.data,
    ix = (i, j) => (j * w + i) * 4,
    put = (i, j, c, force = true) => {
      if (i < 0 || i >= w || j < 0 || j >= h || (!force && d[ix(i, j) + 3] > 100)) return;
      const k = ix(i, j);
      d[k] = c[0];
      d[k + 1] = c[1];
      d[k + 2] = c[2];
      d[k + 3] = 255;
    };
  for (const [s, e, y] of spec || []) {
    // the foot's colours: middle and darkest of its bottom 4 rows
    const cols = [];
    for (let i = s; i <= e; i++)
      for (let j = y - 3; j <= y; j++) if (d[ix(i, j) + 3] > 100) cols.push([d[ix(i, j)], d[ix(i, j) + 1], d[ix(i, j) + 2]]);
    if (!cols.length) continue;
    cols.sort((a, b) => a[0] + a[1] + a[2] - (b[0] + b[1] + b[2]));
    const dark = cols[0],
      mid = cols[cols.length >> 1],
      shade = mid.map((v, n) => v + (dark[n] - v) * 0.55);
    for (let i = s + 1; i <= e; i++) put(i, y + 1, shade);
    put(e + 1, y - 1, mid, false);
    put(e + 1, y, mid);
  }
  x.putImageData(im, 0, 0);
  return cnv;
}
function petFrames(id) {
  if (PET_FRAMES[id]) return PET_FRAMES[id];
  if (PET_BY_ID[id].img) {
    // a drawn animation (the big pets): its frames from the picture; nothing until the picture has loaded
    const im = IMG[PET_BY_ID[id].img];
    if (!im || !im.complete || !im.naturalWidth) return null;
    if (PET_BY_ID[id].move === 'balloon') return (PET_FRAMES[id] = stripFrames(im, HAM.frames));
    if (PET_BY_ID[id].robot) return (PET_FRAMES[id] = stripFrames(im, CYBORG.frames)); // its feet are drawn already
    if (PET_BY_ID[id].sky) return (PET_FRAMES[id] = stripFrames(im, SKY.frames)); // flying: no feet to fix
    const feet = DINO_FEET[PET_BY_ID[id].id];
    return (PET_FRAMES[id] = stripFrames(im, BIG_FRAMES).map((c, k) => (feet ? dinoFeet(c, feet[k]) : bigClaws(c))));
  }
  const p = PET_BY_ID[id],
    px = petPixels(p),
    H = px.length,
    W = px[0].length,
    cx = W / 2,
    cy = H / 2,
    frames = [];
  for (let k = 0; k < 4; k++) {
    let f = () => null;
    if (p.move === 'walk') {
      // the leg rows: the lower ~quarter; feet of group A lift in frame 1, group B in frame 3
      const L = Math.max(2, Math.min(4, Math.round(H * 0.22))),
        grp = feetOf(px),
        lift = k === 1 ? 0 : k === 3 ? 1 : -1;
      f = (i, j) => {
        if (j < H - L || grp[i] < 0 || lift < 0) return null;
        return grp[i] === lift ? [0, -1] : null;
      };
    } else if (p.move === 'fly') {
      const d = [-1, 0, 1, 0][k]; // wings up, middle, down, middle
      if (p.wing === 'sides')
        f = (i, j) => {
          const u = Math.abs(i + 0.5 - cx) / (W / 2);
          return u > 0.3 && j < cy + H * 0.15 ? [0, Math.round(d * Math.min(2, (u - 0.3) / 0.25))] : null;
        };
      // (wing 'back', the parrot and the owl: the whole bird tilts and bobs instead, in drawPet)
      else if (p.wing === 'color')
        f = (i, j) => {
          const v = px[j][i];
          return v && i < cx && j < cy && v[2] > 170 && v[0] > 150 && v[1] > 170 ? [0, d] : null; // the pale wings
        };
    } else if (p.move === 'swim') {
      if (p.id === 'jellyfish') f = (i, j) => (j > H * 0.6 ? [((j + k) >> 1) % 2 ? 1 : 0, 0] : null); // tentacles sway
      else f = (i, j) => (i < W * 0.3 ? [0, [0, 1, 0, -1][k] * (i < W * 0.15 ? 1 : 0)] : null); // the tail beats
    }
    const rows = warp(px, f);
    frames.push(pxCanvas(rows, W, H + 2));
  }
  return (PET_FRAMES[id] = frames);
}
const PET_ICONS = {};
function petIcon(id) {
  if (PET_ICONS[id]) return PET_ICONS[id];
  const big = !!PET_BY_ID[id].img,
    fr = big && petFrames(id),
    px = big ? null : petPixels(PET_BY_ID[id]),
    pic = big ? fr && fr[0] : pxCanvas(px, px[0].length, px.length),
    c = document.createElement('canvas');
  c.width = c.height = 32;
  if (!pic) return c; // (picture not loaded yet: not kept)
  const x = c.getContext('2d'),
    s = Math.min(30 / pic.width, 30 / pic.height);
  x.imageSmoothingEnabled = big; // the big pets are big pictures: shrunk smoothly
  x.drawImage(pic, Math.round((32 - pic.width * s) / 2), Math.round((32 - pic.height * s) / 2), pic.width * s, pic.height * s);
  return (PET_ICONS[id] = c);
}

// ---------- following ----------
// how wide a pet is in world px
function petWorldW(id) {
  const fr = petFrames(id);
  if (PET_BY_ID[id].img) return fr ? fr[0].width * petScale(PET_BY_ID[id]) : 90;
  return fr ? fr[0].width : 30;
}
const PET_DELAY = 150, // ms: where you were this long ago is where the pet goes
  PET_GAP = 3, // px between you and the pet
  PET_TURN_V = 25, // px/s: faster than this it faces the way it walks
  PET_TURN_GAP = 6; // px: standing, it turns to you only when you are further than this from its middle
const petState = new Map(); // 'me' or a player id -> { id, trail, x, y, face, turnT, ph, t }
function petFor(key, c, id) {
  let s = petState.get(key);
  const cx = c.x + c.w / 2,
    feet = c.y + c.h,
    pw = petWorldW(id);
  if (!s || s.id !== id || s.w !== worldName) {
    s = { id, w: worldName, trail: [], x: cx - c.face * (PET_BY_ID[id].img ? pw / 2 - 2 : c.w / 2 + pw / 2 + PET_GAP), y: feet, face: c.face, turnT: -1e9, ph: 0, t: now, mv: 0 };
    petState.set(key, s);
  }
  s.trail.push({ t: now, x: cx, y: feet, f: c.face || 1 });
  while (s.trail.length > 2 && s.trail[1].t < now - 1200) s.trail.shift();
  // where you were PET_DELAY ago
  let past = s.trail[0];
  for (const e of s.trail) if (e.t <= now - PET_DELAY) past = e;
  const back = PET_BY_ID[id].img ? pw / 2 - 2 : c.w / 2 + pw / 2 + PET_GAP, // the big ones overlap you a little
    tx = past.x - past.f * back,
    ty = past.y,
    dt = Math.min(0.1, Math.max(0.001, (now - s.t) / 1000));
  s.t = now;
  // far away (a door, a respawn): it pops over
  if (Math.hypot(tx - s.x, ty - s.y) > TS * 6) {
    s.x = tx;
    s.y = ty;
  }
  const ox = s.x;
  s.x += (tx - s.x) * Math.min(1, dt * 14);
  s.y += (ty - s.y) * Math.min(1, dt * 12);
  const v = Math.abs(s.x - ox) / dt;
  s.mv += ((v > 14 ? 1 : 0) - s.mv) * Math.min(1, dt * 10); // moving, smoothed
  s.ph += Math.abs(s.x - ox) / 3.2; // legs: one frame every ~3 px walked
  // Facing (owner, Oct 28 2026): a pet no longer turns when you turn. Walking, it faces the way it walks; standing,
  // it faces you. So when you walk back past it, it keeps facing you until you have passed it (and it has walked
  // round behind you), then it turns. The turn is instant (no squeeze-flip); turnT stays far in the past so the
  // flip code in drawPet / drawBig always shows the full picture.
  s.vx = (s.vx || 0) + ((s.x - ox) / dt - (s.vx || 0)) * Math.min(1, dt * 10); // its speed, signed and smoothed
  const want = Math.abs(s.vx) > PET_TURN_V ? Math.sign(s.vx) : Math.abs(cx - s.x) > PET_TURN_GAP ? Math.sign(cx - s.x) : s.face;
  if (want && want !== s.face) s.face = want;
  return s;
}
function drawPet(key, c, ox, oy) {
  const id = c.equipped && c.equipped.pet;
  if (!id || !PET_BY_ID[id] || !petFrames(id)) return;
  if (PET_BY_ID[id].move === 'big') return drawBig(key, c, ox, oy, id);
  if (PET_BY_ID[id].move === 'balloon') return drawHamster(key, c, ox, oy, id);
  const p = PET_BY_ID[id],
    s = petFor(key, c, id),
    frames = petFrames(id),
    w = frames[0].width,
    h = frames[0].height;
  let k = 0,
    lift = 0,
    sx = 1,
    sy = 1,
    rot = 0;
  const moving = s.mv > 0.5;
  if (p.move === 'walk') {
    k = moving ? Math.floor(s.ph) % 4 : 0;
    if (!moving) sy = 1 - 0.03 * (0.5 + 0.5 * Math.sin(now / 380 + s.x)); // breathing
  } else if (p.move === 'waddle') {
    rot = moving ? Math.sin(s.ph * 0.8) * 0.16 : 0;
    lift = moving ? Math.abs(Math.sin(s.ph * 0.8)) * 1.5 : 0;
  } else if (p.move === 'hop') {
    // hops while moving: up in an arc, squashed when it lands
    const u = (s.ph / 6) % 1,
      air = moving ? Math.sin(u * Math.PI) : 0;
    lift = air * 7;
    const land = moving ? Math.max(0, 1 - u * 6) + Math.max(0, (u - 0.85) * 6) : 0;
    sy = 1 - 0.18 * Math.min(1, land) + air * 0.08;
    sx = 1 + 0.12 * Math.min(1, land);
    if (!moving) sy = 1 - 0.05 * (0.5 + 0.5 * Math.sin(now / 300 + s.x));
  } else if (p.move === 'fly') {
    k = Math.floor(now / (p.wing === 'color' ? 60 : 110)) % 4;
    lift = 18 + Math.sin(now / 260 + s.x * 0.05) * 2.5;
    // birds seen from the side beat their wings: a quick tilt and stretch with each beat
    if (p.wing === 'back') {
      const beat = Math.sin(now / 90);
      rot = beat * 0.06 - (moving ? 0.12 : 0);
      sy = 1 + beat * 0.06;
      lift += beat * 1.2;
    }
  } else if (p.move === 'swim') {
    k = Math.floor(now / 160) % 4;
    lift = 12 + Math.sin(now / 420 + s.x * 0.05) * 2;
  }
  // the flip when it turns: squeezes to nothing and opens the other way
  const tu = Math.min(1, (now - s.turnT) / 180),
    flip = tu < 1 ? Math.max(0.08, Math.abs(Math.cos(tu * Math.PI))) : 1,
    face = tu < 0.5 ? -s.face : s.face;
  const X = ox + s.x * Z,
    Y = oy + (s.y - lift) * Z;
  g.save();
  g.imageSmoothingEnabled = false;
  if (c.dead) g.globalAlpha = 0.5;
  g.translate(Math.round(X), Math.round(Y));
  if (rot) g.rotate(rot);
  g.scale(face * flip * sx * Z, sy * Z);
  g.drawImage(frames[k], -w / 2, -h, w, h);
  g.restore();
}
// the pet is drawn IN FRONT of its character (owner, Oct 27 2026: it used to be drawn first, behind you). The
// drawCharacter wrapper that does it is at the end of jump.js, so it is the outermost one: the jumping pose
// (drawJumping) doesn't call the older drawCharacter, which made the pet vanish while you were in the air.
// which: 'big' = only a big pet (drawn before the character, behind it), 'small' = only a small one (after, in front)
function drawPetOf(c, ox, oy, which) {
  if (!c || !c.name || !c.equipped || !c.equipped.pet || c.portrait) return;
  const p = PET_BY_ID[c.equipped.pet];
  // the Balloon Hamster goes round you: behind you (with the big pets) on the far half of its lap, in front on the near
  if (p && p.move === 'balloon') {
    if (which && hamBehind(c) !== (which === 'big')) return;
  } else if (which && p && (p.move === 'big') !== (which === 'big')) return;
  const key = c.id ? c.id : c.name === playerName ? 'me' : null;
  if (key) drawPet(key, c, ox, oy);
}

// ---------- the Balloon Hamster ----------
// It floats round you on an oval (HAM), easing after you when you move (it lags a little, like a balloon on a string),
// bobbing up and down; it faces the way it is drifting; the balloons lean a little the other way; it blinks now and
// then (frame 1). Each player's hamster has its own place on the lap (from the name).
const hamPhase = (c) => {
  let h = 0;
  for (const ch of String(c.name || '')) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return ((now / HAM.lap) * Math.PI * 2 + (h % 628) / 100) % (Math.PI * 2);
};
const hamBehind = (c) => Math.sin(hamPhase(c)) < 0;
function drawHamster(key, c, ox, oy, id) {
  const frames = petFrames(id);
  if (!frames) return;
  let s = petState.get(key);
  const cx = c.x + c.w / 2,
    feet = c.y + c.h;
  if (!s || s.id !== id || s.w !== worldName) {
    s = { id, w: worldName, x: cx, y: feet, t: now, face: 1, blinkAt: now + 2000 };
    petState.set(key, s);
  }
  const dt = Math.min(0.1, Math.max(0.001, (now - s.t) / 1000));
  s.t = now;
  const a = hamPhase(c),
    tx = cx + Math.cos(a) * HAM.rx,
    ty = feet - HAM.up + Math.sin(a) * HAM.ry; // (a little higher on the far side)
  if (Math.hypot(tx - s.x, ty - s.y) > TS * 6) {
    s.x = tx;
    s.y = ty;
  }
  const px = s.x;
  s.x += (tx - s.x) * Math.min(1, dt * 4);
  s.y += (ty - s.y) * Math.min(1, dt * 4);
  const vx = (s.x - px) / dt;
  if (Math.abs(vx) > 6) s.face = Math.sign(vx);
  if (now > s.blinkAt + HAM.blink) s.blinkAt = now + 2200 + Math.random() * 2600;
  const P = PET_BY_ID[id],
    k = P.paddle ? Math.floor((now + (a / (Math.PI * 2)) * 1000) / P.paddle) % 2 : now >= s.blinkAt && now < s.blinkAt + HAM.blink ? 1 : 0, // (the Astronaut paddles; the Balloon blinks)
    S = petScale(P),
    w = frames[0].width * S,
    h = frames[0].height * S,
    y = s.y + Math.sin(now / 520 + a) * HAM.bob,
    lean = Math.max(-0.18, Math.min(0.18, ((P.lean || -1) * vx) / 400)); // (drifting: the balloons trail a little; the Astronaut tips into it)
  g.save();
  if (c.dead) g.globalAlpha = 0.5;
  g.imageSmoothingEnabled = true; // (his picture shrunk: smooth, not pixel-dropped)
  g.translate(Math.round(ox + s.x * Z), Math.round(oy + y * Z));
  g.rotate(lean);
  g.scale(s.face, 1);
  g.drawImage(frames[k], (-w / 2) * Z, -h * Z, w * Z, h * Z);
  g.restore();
}

// ---------- the big pets (Cosmic Dragon, Fire Dragon, T-Rex, Raptor) ----------
// They walk on the ground behind you: the 6 walking frames follow the distance they cover (feet step in turn, body
// bobs, tail sways), standing still they breathe (frames 6-9). When their owner hits a block, a background or a
// seed (yours, or another player's punch arriving), a dragon turns to it and shoots its fireball from its mouth;
// where it lands it goes up in smoke. Dragons: one hit less on blocks and seeds (petHitBonus).
const BALL_MS = 260; // the fireball's flight
const breaths = []; // { x0, y0, x1, y1, t0, ball, head, dir, tx, ty }
function petHitBonus() {
  const p = PET_BY_ID[equipped.pet];
  return p && p.ball ? 1 : 0;
}
hitsNeeded = ((prev) =>
  function (b) {
    const n = prev(b);
    return n === Infinity ? n : Math.max(1, n - petHitBonus());
  })(hitsNeeded);
function drawBig(key, c, ox, oy, id) {
  if (PET_BY_ID[id].sky) return drawSky(key, c, ox, oy, id);
  const p = PET_BY_ID[id],
    s = petFor(key, c, id),
    frames = petFrames(id),
    S = petScale(p),
    w = frames[0].width * S,
    h = frames[0].height * S;
  // a dragon: a new punch at something solid -> shoot at it
  // (build p, owner) not with a Water Gun / Tsunami Blaster in hand, nor for a gun's held aim (asteroids.js)
  if (p.ball && c.punch && c.punch !== s.lastPunch && !c.punch.aim && !(typeof isWaterGun === 'function' && isWaterGun(c.hand))) {
    s.lastPunch = c.punch;
    const tx = Math.floor(c.punch.x / TS),
      ty = Math.floor(c.punch.y / TS);
    if (inW(tx, ty) && (fg[at(tx, ty)] || bg[at(tx, ty)] || trees.has(at(tx, ty)))) s.attack = { t0: now, x: tx * TS + TS / 2, y: ty * TS + TS / 2, tx, ty };
  }
  const atk = s.attack && now - s.attack.t0 < 380 ? s.attack : null;
  const moving = s.mv > 0.5,
    // the walking frames run backwards on the sheet (the foot on the ground slid forward = walking backwards), so
    // they are played 5 -> 0 (owner, Oct 27 2026)
    k = p.robot
      ? moving
        ? CYBORG.walk[0] + (Math.floor(s.ph / 2.2) % CYBORG.walk[1]) // its walk plays forwards, a frame every ~7 px
        : CYBORG.idle[0] + (Math.floor(now / 200) % CYBORG.idle[1])
      : moving
        ? 5 - (Math.floor(s.ph / 1.6) % 6)
        : 6 + (Math.floor(now / 300) % 4);
  // facing: towards the target while shooting, else the way you face (delayed, petFor), with a quick flip
  const face = atk ? (atk.x >= s.x ? 1 : -1) : s.face,
    tu = Math.min(1, (now - s.turnT) / 200),
    flip = atk ? 1 : tu < 1 ? Math.max(0.08, Math.abs(Math.cos(tu * Math.PI))) : 1,
    shown = atk || tu >= 0.5 ? face : -face;
  const bx = s.x,
    by = p.robot ? s.y + CYBORG.plant * S + CYBORG.sink : s.y + (BIG_FOOT - 1) * S + 1; // Tyapa: see CYBORG (plant, sink). Others: the picture's bottom: the soles (bigClaws, one row under the old feet) sink 1 px into the ground like your feet
  if (atk && !atk.fired && now - atk.t0 > 60) {
    atk.fired = true;
    const mx = bx + shown * (p.mouth[0] * S - w / 2),
      my = by - h + p.mouth[1] * S;
    breaths.push({ x0: mx, y0: my, x1: atk.x, y1: atk.y, t0: now, ball: p.ball, head: p.head, dir: p.dir, tx: atk.tx, ty: atk.ty });
  }
  g.save();
  g.imageSmoothingEnabled = false;
  if (c.dead) g.globalAlpha = 0.5;
  g.translate(Math.round(ox + bx * Z), Math.round(oy + by * Z));
  // Tyapa has its own left-facing frames: facing left it takes those (not mirrored); the turn still squeezes it
  const left = p.robot && shown < 0;
  g.scale(left ? flip : shown * flip, 1);
  g.drawImage(frames[left ? k + CYBORG.left : k], Math.round((-w / 2) * Z), Math.round(-h * Z), Math.round(w * Z), Math.round(h * Z));
  g.restore();
}
// the flying dragons (owner, Nov 1 2026): they fly behind you at head height, flapping all the time (frames 0-8,
// each of the owner's 3 wing beats shown 3 frames running); when you hit a block, a background or a seed they turn
// to it and roar (frames 9-11, or the Shadow Dragon's own roar picture) and breathe the Fire Dragon's fireball
// Idle wander (owner, Nov 2 2026): when you stand still for SKY_WANDER.idleMs, a flying dragon slowly flies past you
// to your other side, turns and comes back, like a slow loop round you (a little higher going right, lower going
// left), and now and then stops to hover for a moment facing you. Slow start and stop on every pass (smoothstep).
// Moving again: it glides back behind you. Drawing only (each screen picks its own random passes); `rel` is the
// dragon's x from your middle, `wy` its extra height.
const SKY_WANDER = { idleMs: 1200, speed: 22, reach: [26, 38], pauseChance: 0.4, pause: [900, 2600], loopY: 10, back: 4 }; // close round you (owner: not too far)
const skyRnd = (a, b) => a + Math.random() * (b - a);
function skyWander(s, c, atk) {
  const cx = c.x + c.w / 2,
    feet = c.y + c.h,
    W = SKY_WANDER,
    dt = Math.min(0.1, Math.max(0.001, (now - (s.wt || now)) / 1000));
  s.wt = now;
  if (s.rel == null || Math.abs(s.x - cx) > TS * 6) s.rel = s.x - cx; // first frame, or it popped over (door, respawn)
  s.wy = s.wy || 0;
  if (s.lcx == null || Math.abs(cx - s.lcx) > 0.5 || Math.abs(feet - s.lfeet) > 0.5 || c.dead) s.moveT = now;
  s.lcx = cx;
  s.lfeet = feet;
  if (now - s.moveT < W.idleMs) {
    // walking: back behind you, smoothly
    s.leg = s.hold = null;
    s.rel += (s.x - cx - s.rel) * Math.min(1, dt * W.back);
    s.wy += (0 - s.wy) * Math.min(1, dt * W.back);
    return { x: cx + s.rel, y: s.wy, face: null };
  }
  if (atk) {
    // roaring at a block: it stays where it is (the leg waits)
    if (s.leg) s.leg.t0 += dt * 1000;
    if (s.hold) s.hold.until += dt * 1000;
    return { x: cx + s.rel, y: s.wy, face: null };
  }
  if (s.hold && now >= s.hold.until) s.hold = null;
  if (!s.leg && !s.hold) {
    // a new pass: from where it is to the other side of you
    const side = Math.abs(s.rel) < 8 ? (Math.random() < 0.5 ? 1 : -1) : -Math.sign(s.rel),
      x1 = side * skyRnd(W.reach[0], W.reach[1]);
    s.leg = { x0: s.rel, x1, y0: s.wy, t0: now, ms: (Math.abs(x1 - s.rel) / W.speed) * 1000 };
  }
  if (s.leg) {
    const L = s.leg,
      u = Math.min(1, (now - L.t0) / L.ms),
      e = u * u * (3 - 2 * u), // slow start, slow stop
      dir = Math.sign(L.x1 - L.x0) || 1;
    s.rel = L.x0 + (L.x1 - L.x0) * e;
    // half a loop: up going right, down going left, so the passes draw an oval round you
    s.wy = L.y0 * (1 - e) + dir * W.loopY * Math.sin(u * Math.PI);
    if (u >= 1) {
      s.leg = null;
      if (Math.random() < W.pauseChance) s.hold = { until: now + skyRnd(W.pause[0], W.pause[1]) };
    }
    return { x: cx + s.rel, y: s.wy, face: dir };
  }
  // hovering in place for a moment, facing you
  s.wy += (0 - s.wy) * Math.min(1, dt * 1.5);
  return { x: cx + s.rel, y: s.wy, face: Math.sign(-s.rel) || s.face };
}
function drawSky(key, c, ox, oy, id) {
  const p = PET_BY_ID[id],
    s = petFor(key, c, id),
    frames = petFrames(id),
    S = petScale(p),
    w = frames[0].width * S,
    h = frames[0].height * S;
  if (c.punch && c.punch !== s.lastPunch && !c.punch.aim && !(typeof isWaterGun === 'function' && isWaterGun(c.hand))) { // (build p: not with a water gun)
    s.lastPunch = c.punch;
    const tx = Math.floor(c.punch.x / TS),
      ty = Math.floor(c.punch.y / TS);
    if (inW(tx, ty) && (fg[at(tx, ty)] || bg[at(tx, ty)] || trees.has(at(tx, ty)))) s.attack = { t0: now, x: tx * TS + TS / 2, y: ty * TS + TS / 2, tx, ty };
  }
  const atk = s.attack && now - s.attack.t0 < SKY.roarMs ? s.attack : null,
    k = atk ? SKY.roar + Math.min(2, Math.floor(((now - atk.t0) / SKY.roarMs) * 3)) : Math.floor((now + (s.ph0 || (s.ph0 = Math.random() * 1000))) / SKY.flapMs) % SKY.beat,
    wd = skyWander(s, c, atk),
    bx = wd.x,
    face = atk ? (atk.x >= bx ? 1 : -1) : wd.face || s.face,
    // (owner: raise it so its head shows) the picture's bottom hovers over your feet line, high enough that its head
    // (mouth, or eye) is at least SKY.headY over your feet: above your own head, which hid it
    headUp = ((p.mouth ? frames[0].height - p.mouth[1] : frames[0].height - p.eye[1]) * S),
    by = s.y - wd.y - Math.max(SKY.hover, SKY.headY - headUp) + Math.sin(now / 420 + s.ph0) * 2.2;
  // its own roar picture (Shadow Dragon): at its own scale, its eye where the wing-beat frames' eye is
  const rim = atk && p.roarImg && IMG[p.roarImg],
    roar = rim && rim.complete && rim.naturalWidth ? rim : null,
    R = p.roar,
    Sr = roar ? SKY.len / R.len : 0,
    rw = roar ? roar.width / 3 : 0,
    ex = p.eye ? p.eye[0] * S - w / 2 : 0, // the eye, from the picture's bottom middle (facing right)
    ey = p.eye ? p.eye[1] * S - h : 0;
  if (atk && !atk.fired && now - atk.t0 > SKY.fireAt) {
    atk.fired = true;
    const mx = roar ? ex + (R.mouth[0] - R.eye[0]) * Sr : p.mouth ? p.mouth[0] * S - w / 2 : ex,
      my = roar ? ey + (R.mouth[1] - R.eye[1]) * Sr : p.mouth ? p.mouth[1] * S - h : ey;
    breaths.push({ x0: bx + face * mx, y0: by + my, x1: atk.x, y1: atk.y, t0: now, ball: p.ball, head: p.head, dir: p.dir, tx: atk.tx, ty: atk.ty });
  }
  g.save();
  g.imageSmoothingEnabled = false;
  if (c.dead) g.globalAlpha = 0.5;
  g.translate(Math.round(ox + bx * Z), Math.round(oy + by * Z));
  g.scale(face, 1);
  if (roar) {
    const f = k - SKY.roar;
    g.drawImage(roar, f * rw, 0, rw, roar.height, Math.round((ex - R.eye[0] * Sr) * Z), Math.round((ey - R.eye[1] * Sr) * Z), Math.round(rw * Sr * Z), Math.round(roar.height * Sr * Z));
  } else g.drawImage(frames[atk && p.roarImg ? 0 : k], Math.round((-w / 2) * Z), Math.round(-h * Z), Math.round(w * Z), Math.round(h * Z));
  g.restore();
}
// the fireballs, drawn over the world and the players (from the drawWater wrapper); smoke where they land
function drawBreaths(ox, oy) {
  for (let n = breaths.length - 1; n >= 0; n--) {
    const b = breaths[n],
      u = (now - b.t0) / BALL_MS;
    if (u >= 1) {
      // it lands: the break smoke (owner, Dec 13 2026: "yung sa pag equip ng mga dragon, kapag nag break ibang smoke parin
      // ang lumalabas": was the old round puffs, now actions.js breakPuffs like every break)
      breakPuffs(b.tx, b.ty);
      breaths.splice(n, 1);
      continue;
    }
    const im = IMG[b.ball];
    if (!im || !im.naturalWidth) continue;
    const e = u * (2 - u), // fast, slowing a little
      x = b.x0 + (b.x1 - b.x0) * e,
      y = b.y0 + (b.y1 - b.y0) * e,
      ang = Math.atan2(b.y1 - b.y0, b.x1 - b.x0) - (b.dir * Math.PI) / 180, // the ball's head leads
      S = 30 / im.width; // world px per picture pixel: about a tile across
    g.save();
    g.imageSmoothingEnabled = false;
    g.translate(ox + x * Z, oy + y * Z);
    g.rotate(ang);
    const dx = -b.head[0] * S * Z,
      dy = -b.head[1] * S * Z;
    g.drawImage(im, dx, dy, im.width * S * Z, im.height * S * Z);
    // and its glow once more on top, so it shows on a bright sky too
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.35;
    g.drawImage(im, dx, dy, im.width * S * Z, im.height * S * Z);
    g.restore();
  }
}
drawWater = ((prev) =>
  function (ox, oy, T) {
    prev(ox, oy, T);
    drawBreaths(ox, oy);
  })(drawWater);
