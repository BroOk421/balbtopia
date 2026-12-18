// THE CROWD (owner, Dec 15 2026: "try mo nga lagyan ng 29, kasi 30 ba ang limit? ... character na naglalakad-lakad tapos
// nag-uusap, sa world na 13"; then "ok na, alisin mo na sa 13, lipat mo sa world na FISHING, tapos may nangingisda,
// naka-sit, naka-rides"). The world limit is WORLD_MAX (30, config.js), so in the world FISHING the game adds
// CROWD_N = WORLD_MAX - 1 = 29 AI characters: with you that is a full world.
// - FISHERS: up to CROWD_FISHERS of them are put at fishing spots (a place to stand with a water surface 1-3 tiles to
//   one side, at most 3 rows down: fish.js FISH_RANGE) holding a rod, and fish there all the time: cast (the slow
//   swing), wait (CROWD_WAIT), the "!" bite, reel in, now and then with a fish flying to them (and a happy line), cast
//   again. Every third one sits on the ground (rest.js sitting pose: SEATS.crowd_ground, bottom on the floor), every
//   third one fishes on a ride (a random Ride slot item), the rest stand. Drawn with fish.js's own remote fishing
//   (r.fish / r.fs). No water in the world: nobody fishes.
// - Only in your own game (each player who goes in sees their own 29; nothing is sent or saved; the server's player
//   count doesn't change). Put in Net.remotes, so they are drawn like other players (name, bubbles, clothes).
// - They walk about the world (a random spot left or right, 3-14 tiles away), jump over what is in the way and up
//   steps, stand still for a while, look round; every 6-22 s one says something (a speech bubble + your chat log).
//   Some dance now and then. (Later the same day) they wear shirts / pants / shoes etc., about half hold a tool,
//   each has a country flag, they sometimes jump up on a block and stay there talking, and someone near answers.
//   ("dapat pinipindot din nila yung pinto, pumapasok, tapos lilipat sa pinto, hindi sa main door") they also go to the
//   world's Doors (not the main door), press them and go through: to the door it leads to in this world, or, for a
//   door to another world, away for 8-25 s and then back out of that same door (crowdDoor*).
// - Leaving the world takes them away. (Was js/events/crowd13.js, world 13.)
// Loaded after spwai.js, fish.js and rest.js.
// ===== crowd 13 =====
const CROWD_WORLD = 'FISHING',
  CROWD_FISHERS = 10,
  CROWD_WAIT = [5, 14], // seconds a line waits for a bite
  CROWD_N = Math.max(0, (typeof WORLD_MAX !== 'undefined' ? WORLD_MAX : 30) - 1);
const CROWD_NAMES = [
  'Juan', 'Maria', 'Pedro', 'Ana', 'Jose', 'Liza', 'Mark', 'Bea', 'Paolo', 'Kaye', 'Rico', 'Jen', 'Miko', 'Tin', 'Carlo',
  'Ella', 'Nico', 'Shai', 'Enzo', 'Jas', 'Bong', 'Lea', 'Gelo', 'Cha', 'Toni', 'Rhea', 'Migs', 'Pia', 'Jomar', 'Ivy',
];
const CROWD_LINES = [
  'hello po!', 'musta kayo?', 'ganda ng world', 'san may gold veins?', 'tara farm tayo', 'pabili po ng seeds',
  'lag ba sa inyo?', 'GG', 'hahaha', 'sino may extra lock?', 'ang cute ng pet mo', 'tara fishing', 'wow ang ganda nito',
  'anong recipe nito?', 'brb kain lang', 'nasan yung shop?', 'trade tayo?', 'lol', 'sige sige', 'uy kamusta',
  'ang daming tao dito', 'sali ako', 'wait lang', 'nice!', 'saan ka galing?', 'bili ako ng paint', 'sayaw tayo!',
  'galing mo', 'night na pala', 'tulog na ako mamaya',
];
const CROWD = { bots: [], on: false, sayT: 3 };
let crowdSeed = 987654;
const crowdRnd = () => (crowdSeed = (crowdSeed * 16807) % 2147483647) / 2147483647;
const crowdPick = (a) => a[Math.floor(crowdRnd() * a.length)];
const crowdWorld = () => typeof inWorld !== 'undefined' && inWorld && worldName === CROWD_WORLD;
// (owner, then: "lagyan mo rin ng damit at short or shoes yung iba, mga wearable at tools") random clothes: most get a
// shirt, pants and shoes, some a hair, hat, face, back or neck thing; CROWD_SLOTS = [slot, chance]
const CROWD_SLOTS = [
  ['shirt', 0.8],
  ['pants', 0.75],
  ['feet', 0.7],
  ['hair', 0.5],
  ['hat', 0.35],
  ['face', 0.3],
  ['back', 0.3],
  ['neck', 0.2],
  ['ring', 0.3], // (owner: "pasuotin mo rin yung iba ng ring")
];
const CROWD_POOL = {};
function crowdLook() {
  const eq = {};
  for (const [s, chance] of CROWD_SLOTS) {
    if (crowdRnd() > chance) continue;
    const ids = (CROWD_POOL[s] ||= Object.keys(ITEMS).filter((id) => ITEMS[id] && ITEMS[id].slot === s && !ITEMS[id].gm));
    if (ids.length) eq[s] = crowdPick(ids);
  }
  return eq;
}
// ... and about half hold a tool or weapon (not the rides / rods / guns, which need more than holding)
const crowdTool = () => {
  if (crowdRnd() < 0.5) return null;
  const ids = (CROWD_POOL._tools ||= Object.keys(TOOLS).filter((id) => ITEMS[id] && !/ride_|_rod$|gun|balloon|boomerang|bow|flashlight/.test(id)));
  return ids.length ? crowdPick(ids) : null;
};
// (and: "lagyan mo rin pala flag sila") a country flag on each name tag: mostly the Philippines
const crowdFlag = () => {
  const codes = typeof FLAGS !== 'undefined' ? FLAGS.map((f) => f[0]) : ['PH'];
  return crowdRnd() < 0.6 ? 'PH' : crowdPick(codes);
};
function crowdMake() {
  const SK = ['tan', 'peach', 'honey', 'brown', 'porcelain', 'deep'];
  CROWD.bots = CROWD_NAMES.slice(0, CROWD_N).map((name, k) => ({
    id: 'crowd_' + name,
    name,
    x: 0, y: 0, w: P.w, h: P.h, tx: 0, ty: 0, vx: 0, vy: 0,
    face: crowdRnd() < 0.5 ? 1 : -1, walking: false, ground: true, walkPh: 0, punch: null, hurt: 0, blink: crowdRnd() * 6000,
    skin: SK[k % SK.length], style: 'stride',
    equipped: crowdLook(),
    hand: crowdTool(), flag: crowdFlag(), rest: null, typing: false, joke: false, dance: false, emo: null, seen: now, dead: null,
    ai: { goal: null, door: -1, perch: false, perchY: 0, wait: 1 + crowdRnd() * 4, jumpT: 0, stuck: 0, danceT: 0 },
  }));
  // spread out round the main door
  CROWD.bots.forEach((b, k) => {
    const x = Math.max(1, Math.min(WW - 2, door.x + (k % 2 ? 1 : -1) * (1 + Math.floor(k / 2)))),
      y = crowdGround(x, door.y);
    b.x = b.tx = x * TS + TS / 2 - b.w / 2;
    b.y = b.ty = (y + 1) * TS - b.h;
  });
  crowdFishers();
  for (const b of CROWD.bots) Net.remotes.set(b.id, b);
  CROWD.on = true;
}
// ---------- the fishers ----------
// a sitting spot on the bare ground (rest.js reads SEATS[id] for the seat's height: 15 of 16 = the floor)
if (typeof SEATS !== 'undefined') SEATS.crowd_ground = 15;
const crowdWaterTop = (x, y) => inW(x, y) && typeof hasWater === 'function' && hasWater(at(x, y)) && !(inW(x, y - 1) && hasWater(at(x, y - 1)));
// places to fish from: [x, y (the row stood in), water x, water y, face]; one per column, spread out
function crowdFishSpots() {
  const out = [];
  if (typeof hasWater !== 'function') return out;
  for (let y = 2; y < WH - 2; y++)
    for (let x = 1; x < WW - 1; x++) {
      if (crowdSolid(x, y) || crowdSolid(x, y - 1) || hasWater(at(x, y)) || !crowdSolid(x, y + 1)) continue;
      let best = null;
      for (const f of [1, -1])
        for (let dx = 1; dx <= 3 && !best; dx++)
          for (let dy = 0; dy <= 3 && !best; dy++) if (crowdWaterTop(x + f * dx, y + dy)) best = [x, y, x + f * dx, y + dy, f];
      if (best && !out.some((o) => Math.abs(o[0] - x) < 2 && Math.abs(o[1] - y) < 2)) out.push(best);
    }
  return out;
}
function crowdFishers() {
  const rods = typeof ROD_INFO !== 'undefined' ? Object.keys(ROD_INFO).filter((id) => ITEMS[id]) : [],
    baits = typeof BAIT_INFO !== 'undefined' ? Object.keys(BAIT_INFO) : [],
    rides = Object.keys(ITEMS).filter((id) => ITEMS[id] && ITEMS[id].slot === 'ride' && !ITEMS[id].gm);
  if (!rods.length) return;
  const spots = crowdFishSpots();
  // shuffled, so they are spread over the world's water
  for (let i = spots.length - 1; i > 0; i--) {
    const j = Math.floor(crowdRnd() * (i + 1));
    [spots[i], spots[j]] = [spots[j], spots[i]];
  }
  spots.slice(0, Math.min(CROWD_FISHERS, CROWD.bots.length)).forEach((sp, k) => {
    const b = CROWD.bots[k],
      [x, y, wx, wy, f] = sp,
      how = k % 3; // 0 sits, 1 rides, 2 stands
    b.x = b.tx = x * TS + TS / 2 - b.w / 2;
    b.y = b.ty = (y + 1) * TS - b.h;
    b.face = f;
    b.hand = crowdPick(rods);
    b.equipped = { ...b.equipped };
    if (how === 1 && rides.length) b.equipped.ride = crowdPick(rides);
    else delete b.equipped.ride;
    if (how === 0) b.rest = { k: 'sit', tx: x, ty: y, id: 'crowd_ground' };
    b.ai.fish = {
      st: 'cast',
      at: now + 500 + crowdRnd() * 4000,
      x: wx * TS + TS / 2,
      y: wy * TS + 6, // the bait on the water's top
      bait: baits.length ? crowdPick(baits) : null,
    };
  });
}
// one fisher's next step (instead of walking)
function crowdFish(b) {
  const F = b.ai.fish,
    base = { x: F.x, y: F.y, bait: F.bait, msgAt: now };
  b.vx = 0;
  b.walking = false;
  b.face = F.x > b.x + b.w / 2 ? 1 : -1;
  if (F.st === 'wait' || F.st === 'bite') {
    b.fs = [Math.round(F.x), Math.round(F.y), F.bait || 0, F.st === 'bite' ? 1 : 0];
    if (b.fish) b.fish.msgAt = now;
  }
  if (now < F.at) return;
  if (F.st === 'cast') {
    // the slow swing down, the bait flying out onto the water
    b.punch = { t: 0, x: F.x, y: F.y, dur: typeof SWING_MS !== 'undefined' ? SWING_MS : 0.5, rev: false };
    b.fish = { ...base, st: 'out', t0: now + (typeof THROW_AT !== 'undefined' ? THROW_AT : 0.2) * 1000, water: true };
    F.st = 'wait';
    F.at = now + (CROWD_WAIT[0] + crowdRnd() * (CROWD_WAIT[1] - CROWD_WAIT[0])) * 1000;
  } else if (F.st === 'wait') {
    b.fish = { ...base, st: 'bite', t0: now };
    F.st = 'bite';
    F.at = now + 900 + crowdRnd() * 900;
  } else if (F.st === 'bite') {
    // reel in: most of the time with a fish
    const ids = typeof FISH_BY !== 'undefined' ? Object.keys(FISH_BY) : [],
      got = ids.length && crowdRnd() < 0.7;
    b.punch = { t: 0, x: F.x, y: F.y, dur: typeof SWING_MS !== 'undefined' ? SWING_MS : 0.5, rev: true };
    b.fish = { ...base, st: got ? 'catch' : 'back', t0: now, fromX: F.x, fromY: F.y, f: got ? { id: crowdPick(ids) } : null };
    b.fs = null;
    if (got && crowdRnd() < 0.35) crowdSay(b, crowdPick(['nakahuli ako!', 'yes! isda!', 'ang laki nito', 'huli!', 'wow rare ata']));
    F.st = 'cast';
    F.at = now + 1600 + crowdRnd() * 2500;
  }
}
function crowdClear() {
  for (const b of CROWD.bots) if (Net.remotes.get(b.id) === b) Net.remotes.delete(b.id);
  CROWD.bots = [];
  CROWD.on = false;
}
const crowdSolid = (x, y) => !inW(x, y) || solidAt(x, y);
// the row a character standing in column x (starting near row y) would stand on: falls down to the first floor
function crowdGround(x, y) {
  let yy = Math.max(0, Math.min(WH - 2, y));
  while (yy > 0 && crowdSolid(x, yy)) yy--;
  while (yy < WH - 2 && !crowdSolid(x, yy + 1) && !(typeof isPlat === 'function' && isPlat(x, yy + 1))) yy++;
  return yy;
}
function crowdHits(x, y, w, h) {
  for (let ty = Math.floor(y / TS); ty <= Math.floor((y + h - 0.01) / TS); ty++)
    for (let tx = Math.floor(x / TS); tx <= Math.floor((x + w - 0.01) / TS); tx++) if (crowdSolid(tx, ty)) return true;
  return false;
}
function crowdStep(b, dt) {
  const ai = b.ai;
  let dir = 0,
    jump = false;
  // dancing for a while: stand still
  if (ai.danceT > 0) {
    ai.danceT -= dt;
    if (ai.danceT <= 0) b.dance = false;
  } else if (ai.goal === null) {
    ai.wait -= dt;
    if (ai.wait <= 0) {
      if (crowdRnd() < 0.12) {
        b.dance = true;
        ai.danceT = 3 + crowdRnd() * 4;
        ai.wait = 1;
      } else {
        const cx = Math.floor((b.x + b.w / 2) / TS),
          d = (3 + Math.floor(crowdRnd() * 12)) * (crowdRnd() < 0.5 ? -1 : 1),
          dr = crowdRnd() < 0.15 ? crowdDoorNear(b) : -1,
          top = dr < 0 && crowdRnd() < 0.55 ? crowdPerch(b) : null;
        ai.door = dr;
        ai.goal = dr >= 0 ? dr % WW : top !== null ? top.x : Math.max(1, Math.min(WW - 2, cx + d));
        ai.perch = top !== null;
        ai.perchY = top !== null ? top.y : 0;
        ai.stuck = 0;
      }
    } else if (crowdRnd() < dt * 0.3) b.face = -b.face; // looking round
  } else {
    const gx = ai.goal * TS + TS / 2,
      dx = gx - (b.x + b.w / 2);
    if (Math.abs(dx) < 6 && ai.door >= 0 && crowdAtDoor(b, ai.door)) {
      // at the door: press it and go through (crowdDoorGo)
      ai.goal = null;
      crowdDoorGo(b, ai.door);
      ai.door = -1;
    } else if (Math.abs(dx) < 6) {
      ai.door = -1;
      ai.goal = null;
      // (owner: "minsan natatalon sa may block, tapos nag-stay, tapos nag-uusap") up on a block: stay a good while and talk
      if (ai.perch) {
        ai.wait = 8 + crowdRnd() * 14;
        if (crowdRnd() < 0.6) crowdSay(b);
      } else ai.wait = 1.5 + crowdRnd() * 6;
      ai.perch = false;
    } else {
      dir = Math.sign(dx);
      // (owner: "wala namang nagja-jump sa taas") going up on a block: jump when close to it, even onto a platform
      // that doesn't stop you walking
      const fyNow = Math.floor((b.y + b.h - 1) / TS);
      if (ai.perch && fyNow > ai.perchY && Math.abs(dx) < TS * 1.8) jump = true;
      // something in the way: jump; still stuck after a while: give up and stand
      if (crowdHits(b.x + dir * 4, b.y, b.w, b.h)) {
        jump = true;
        ai.stuck += dt;
        if (ai.stuck > 2.5) {
          ai.goal = null;
          ai.wait = 1 + crowdRnd() * 3;
          dir = 0;
        }
      }
      // a hole of more than 3 tiles ahead: turn back
      const ax = Math.floor((b.x + b.w / 2 + dir * TS) / TS),
        fy = Math.floor((b.y + b.h - 1) / TS);
      if (b.ground && !ai.perch && crowdGround(ax, fy) - fy > 3) {
        ai.goal = null;
        ai.wait = 0.5 + crowdRnd() * 2;
        dir = 0;
      }
    }
  }
  // physics like yours (walk 160 px/s, the same jump)
  const acc = b.ground ? 14 : 8;
  b.vx += (dir * 160 - b.vx) * Math.min(1, acc * dt);
  if (Math.abs(b.vx) < 2 && !dir) b.vx = 0;
  if (dir) b.face = dir;
  ai.jumpT -= dt;
  if (jump && b.ground && ai.jumpT <= 0) {
    b.vy = -JUMP_V;
    b.ground = false;
    ai.jumpT = 0.4;
  }
  b.vy = Math.min(MAX_FALL, b.vy + (b.vy < 0 ? RISE_GRAVITY : GRAVITY) * dt);
  const nx = b.x + b.vx * dt;
  if (!crowdHits(nx, b.y, b.w, b.h)) b.x = nx;
  else b.vx = 0;
  const prevBottom = b.y + b.h;
  let ny = b.y + b.vy * dt;
  b.ground = false;
  if (b.vy > 0) {
    const fy = Math.floor((ny + b.h) / TS),
      x0 = Math.floor(b.x / TS),
      x1 = Math.floor((b.x + b.w - 0.01) / TS);
    let land = false;
    for (let tx = x0; tx <= x1; tx++) if (crowdSolid(tx, fy) || (typeof isPlat === 'function' && isPlat(tx, fy) && prevBottom <= fy * TS + 0.5)) land = true;
    if (land) {
      ny = fy * TS - b.h;
      b.vy = 0;
      b.ground = true;
    }
  } else if (b.vy < 0 && crowdHits(b.x, ny, b.w, b.h)) {
    ny = Math.floor(ny / TS + 1) * TS;
    b.vy = 0;
  }
  if (!crowdHits(b.x, ny, b.w, b.h)) b.y = ny;
  else (b.vy = 0), (b.ground = true);
  b.tx = b.x;
  b.ty = b.y;
  b.walking = Math.abs(b.vx) > 20 && b.ground;
  b.seen = now;
}
// a block top near b to jump up on (1-3 tiles above where it stands, 1-9 tiles away): {x, y}, or null
function crowdPerch(b) {
  const cx = Math.floor((b.x + b.w / 2) / TS),
    fy = Math.floor((b.y + b.h - 1) / TS),
    side = crowdRnd() < 0.5 ? -1 : 1;
  for (const sd of [side, -side])
    for (let d = 1; d <= 9; d++) {
      const x = cx + sd * d;
      if (x < 1 || x > WW - 2) break;
      for (let up = 1; up <= 3; up++) {
        const y = fy - up;
        // a spot to stand on: free here and above, solid (or a platform) right below
        if (!crowdSolid(x, y) && !crowdSolid(x, y - 1) && (crowdSolid(x, y + 1) || (typeof isPlat === 'function' && isPlat(x, y + 1)))) return { x, y };
      }
    }
  return null;
}
// the replies when someone near is talking
const CROWD_REPLIES = ['oo nga', 'hahaha', 'tama', 'sige!', 'g ako', 'ayoko nga', 'talaga?', 'same', 'luh', 'game!', 'mamaya na', 'wow', 'grabe', 'sino?', 'lol same'];
function crowdSay(b, text = crowdPick(CROWD_LINES)) {
  b.say = { text, t: 5 };
  if (typeof chatLog !== 'undefined') {
    chatLog.push({ name: b.name, text, mine: false });
    if (chatLog.length > 60) chatLog.shift();
  }
  if (typeof chatAdd === 'function') chatAdd('local', { n: b.name, u: b.id, t: text });
  // someone standing near answers a little later: a conversation
  if (!b._reply) {
    const near = CROWD.bots.filter((o) => o !== b && !o.say && Math.hypot(o.x - b.x, o.y - b.y) < 6 * TS);
    if (near.length && crowdRnd() < 0.75) {
      const o = crowdPick(near);
      o._replyAt = now + 1500 + crowdRnd() * 2000;
      o._replyTo = b;
      o.face = b.x > o.x ? 1 : -1;
    }
  }
}
// one of them says something now and then, and the answers come
function crowdTalk(dt) {
  for (const o of CROWD.bots)
    if (o._replyAt && now >= o._replyAt) {
      o._replyAt = 0;
      o._reply = true;
      crowdSay(o, crowdPick(CROWD_REPLIES));
      o._reply = false;
      if (o._replyTo) o.face = o._replyTo.x > o.x ? 1 : -1;
    }
  CROWD.sayT -= dt;
  if (CROWD.sayT > 0 || !CROWD.bots.length) return;
  CROWD.sayT = 5 + crowdRnd() * 12;
  crowdSay(crowdPick(CROWD.bots));
}
step = ((prev) =>
  function (dt) {
    const r = prev(dt);
    if (crowdWorld()) {
      if (!CROWD.on) crowdMake();
      for (const b of CROWD.bots) {
        // gone through a door to another world: away for a while, then back out of the same door
        if (b.away) {
          if (now < b.away.until) continue;
          crowdDoorOut(b, b.away.at);
          b.away = null;
        }
        // pressing a door: goes through when the press is done
        if (b.ai.doorAt && now >= b.ai.doorAt.t) {
          const d = b.ai.doorAt;
          b.ai.doorAt = null;
          crowdDoorThrough(b, d.i);
        }
        if (Net.remotes.get(b.id) !== b) Net.remotes.set(b.id, b); // (online, the player list may drop them)
        if (b.ai.fish) {
          crowdFish(b);
          b.tx = b.x;
          b.ty = b.y;
          b.seen = now;
        } else crowdStep(b, dt);
      }
      crowdTalk(dt);
    } else if (CROWD.on) crowdClear();
    return r;
  })(step);

// ---------- the doors ----------
// the world's Doors (signs.js DOOR_IDS: Door, Dungeon Door, House Entrance ...; not the main door, not Question Doors)
function crowdDoors() {
  const out = [];
  if (typeof isDoorT !== 'function') return out;
  for (let i = 0; i < fg.length; i++) {
    if (!isDoorT(fg[i])) continue;
    const x = i % WW,
      y = (i / WW) | 0;
    if (isDoorTile(x, y) || (typeof isQDoorT === 'function' && isQDoorT(fg[i]))) continue;
    out.push(i);
  }
  return out;
}
let crowdDoorList = null,
  crowdDoorListAt = -1e9;
// a door within 25 tiles of b (the list is looked up again every 5 s), or -1
function crowdDoorNear(b) {
  if (now - crowdDoorListAt > 5000) {
    crowdDoorList = crowdDoors();
    crowdDoorListAt = now;
  }
  const cx = (b.x + b.w / 2) / TS,
    near = crowdDoorList.filter((i) => Math.abs((i % WW) + 0.5 - cx) <= 25 && Math.abs(((i / WW) | 0) - b.y / TS) <= 8);
  return near.length ? crowdPick(near) : -1;
}
// standing in the door's tile
const crowdAtDoor = (b, i) => Math.floor((b.x + b.w / 2) / TS) === i % WW && Math.floor((b.y + b.h - 1) / TS) === ((i / WW) | 0);
const crowdHear = (b) => Math.hypot(b.x - P.x, b.y - P.y) < TS * 12;
// press the door (the punch at it), go through 0.35 s later
function crowdDoorGo(b, i) {
  if (!isDoorT(fg[i])) return;
  const x = (i % WW) * TS + TS / 2,
    y = ((i / WW) | 0) * TS + TS / 2;
  b.punch = { t: 0, x, y };
  b.ai.doorAt = { i, t: now + 350 };
  b.ai.wait = 1 + crowdRnd() * 3;
}
function crowdDoorThrough(b, i) {
  if (!isDoorT(fg[i])) return;
  const d = doorInfo(i);
  if (crowdHear(b)) Sfx.play('door', 0.5);
  if (d.to && d.to !== worldName) {
    // another world: gone for a while (hidden from the screen), then back out of this door
    b.away = { until: now + 8000 + crowdRnd() * 17000, at: i };
    Net.remotes.delete(b.id);
    return;
  }
  // this world: out of the door it leads to (its number), or the main door
  const j = d.at ? doorById(d.at) : -1;
  crowdDoorOut(b, j >= 0 ? j : null);
}
// come out of door tile i (null = the main door): fading in, like everyone
function crowdDoorOut(b, i) {
  const x = i === null ? door.x : i % WW,
    y = i === null ? door.y : (i / WW) | 0;
  b.x = b.tx = x * TS + TS / 2 - b.w / 2;
  b.y = b.ty = (y + 1) * TS - b.h;
  b.vx = b.vy = 0;
  b.spawnT = SPAWN_FADE;
  b.punch = null;
  if (crowdHear(b)) Sfx.play('door', 0.4);
  Net.remotes.set(b.id, b);
}
