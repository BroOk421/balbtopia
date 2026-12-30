// Weather: the Snow and Sun Machines (blocks from the Shop). While one stands anywhere in a world, that
// world is snowy (winter scene, falling snow) or sunny (blue sky, green hills, a shining sun) instead of the sunset;
// the screen flashes white when the weather changes (placing or breaking a machine, here or by anyone else).
// ===== weather =====
const WEATHER_SNOW = 120; // block number (permanent: saved worlds keep it)
// walk-through, like the Vending Machine
BLOCK[WEATHER_SNOW] = { id: 'snow_weather_machine', name: 'Snow Machine', hits: 8, art: 'deco', solid: false, fx: ['#5a7ac8', '#e8f4ff', '#ffd23f'] };
ITEMS.snow_weather_machine = {
  name: 'Snow Machine',
  kind: 'block',
  block: WEATHER_SNOW,
  desc: 'Place it in a world and snow starts to fall: the sky turns wintry and the hills go white. Punch it once to switch it off (the sunset comes back), again to switch it on.',
  rarity: 'Epic',
};
// a snow globe machine: a round glass dome with a snowy mountain and snowflakes inside,
// on a blue stand with a gold knob, and a little gold light on top
DECO.snow_weather_machine = ({ R, P, D }) => {
  // stand
  R(2, 12, 12, 4, K);
  R(3, 12, 10, 3, '#5a7ac8');
  R(3, 12, 10, 1, '#8aa8e8');
  R(3, 14, 10, 1, '#3a5498');
  // dome
  D(8, 7, 6.2, K);
  D(8, 7, 5.2, '#3a5cb0');
  // lighter sky low in the dome, a snowy mountain with a white cap, snow on the ground
  R(3, 8, 10, 3, '#5a7cd0');
  for (let j = 0; j < 6; j++) R(8 - j, 5 + j, 1 + j * 2, 1, j < 2 ? '#ffffff' : j < 4 ? '#b4c6e6' : '#7a92c4');
  R(3, 10, 10, 1, '#e8f0fc');
  // snowflakes
  for (const [i, j] of [
    [5, 5],
    [11, 4],
    [10, 8],
    [4, 9],
  ])
    P(i, j, '#ffffff');
  // glass shine
  P(5, 3, '#9fc4ff');
  P(4, 4, '#9fc4ff');
  // gold knob on the stand, gold light on top
  R(7, 11, 2, 3, K);
  R(7, 11, 2, 2, '#ffd23f');
  P(7, 11, '#fff4b8');
  R(7, 0, 2, 1, '#ffd23f');
  P(8, 0, '#fff4b8');
};

// ---------- the Sun Machine ----------
const WEATHER_SUNNY = 121; // block number (permanent)
BLOCK[WEATHER_SUNNY] = { id: 'sunny_weather_machine', name: 'Sun Machine', hits: 8, art: 'deco', solid: false, fx: ['#ffd23f', '#5ab4f0', '#ffffff'] };
ITEMS.sunny_weather_machine = {
  name: 'Sun Machine',
  kind: 'block',
  block: WEATHER_SUNNY,
  desc: 'Place it in a world for a bright sunny day: blue sky, white clouds, green hills and a shining sun. Punch it once to switch it off (the sunset comes back), again to switch it on.',
  rarity: 'Epic',
};
// the same globe machine, with a blue sky, a sun and a green hill inside
DECO.sunny_weather_machine = ({ R, P, D }) => {
  R(2, 12, 12, 4, K);
  R(3, 12, 10, 3, '#e0a020');
  R(3, 12, 10, 1, '#ffd23f');
  R(3, 14, 10, 1, '#a86c10');
  D(8, 7, 6.2, K);
  D(8, 7, 5.2, '#5ab4f0');
  R(3, 8, 10, 3, '#8ad0ff');
  // the sun with little rays
  D(10, 5, 1.8, '#ffd23f');
  P(10, 5, '#fff6c0');
  P(10, 2, '#ffd23f');
  P(13, 5, '#ffd23f');
  P(7, 5, '#ffd23f');
  // a cloud and a green hill
  R(4, 5, 3, 1, '#ffffff');
  R(5, 4, 1, 1, '#ffffff');
  D(6, 12, 3.5, '#4caf3a');
  D(11, 12, 3, '#3f9a30');
  R(3, 10, 10, 1, '#4caf3a');
  // glass shine, gold knob, gold light on top
  P(5, 3, '#c8ecff');
  P(4, 4, '#c8ecff');
  R(7, 11, 2, 3, K);
  R(7, 11, 2, 2, '#ffd23f');
  P(7, 11, '#fff4b8');
  R(7, 0, 2, 1, '#ffd23f');
  P(8, 0, '#fff4b8');
};

// ---------- the Rain Machine ----------
const WEATHER_RAIN = 146; // block number (permanent)
BLOCK[WEATHER_RAIN] = { id: 'rain_weather_machine', name: 'Rain Machine', hits: 8, art: 'deco', solid: false, fx: ['#5a6a8a', '#9ab8e0', '#e0f0ff'] };
ITEMS.rain_weather_machine = {
  name: 'Rain Machine',
  kind: 'block',
  block: WEATHER_RAIN,
  desc: 'Place it in a world for a rainy day: grey clouds, dark hills and rain pouring down. Punch it once to switch it off (the sunset comes back), again to switch it on.',
  rarity: 'Epic',
};
// (its picture is HD_DECO.rain_weather_machine below; DECO only has to exist for the icon code)
DECO.rain_weather_machine = () => {};
HD_DECO.rain_weather_machine = (x, { P, R, E }) => {
  // stand
  R(3, 25, 26, 7, '#14101c');
  R(4, 25, 24, 6, '#4a5a7a');
  R(4, 25, 24, 1, '#7a8aaa');
  R(4, 30, 24, 1, '#2a3450');
  R(14, 26, 4, 3, '#14101c');
  R(15, 26, 2, 2, '#ffd23f');
  P(15, 26, '#fff4b8');
  // glass dome with a stormy sky inside
  E(16, 14, 12.5, 12.5, '#14101c');
  E(16, 14, 11.5, 11.5, '#3a4660');
  for (let j = 3; j < 26; j++)
    for (let i = 4; i < 28; i++) {
      const d = Math.hypot(i + 0.5 - 16, j + 0.5 - 14);
      if (d > 11.3) continue;
      if (j > 19) P(i, j, j > 22 ? '#2a5a3a' : '#3a7a4a'); // wet grass
    }
  // dark cloud
  E(12, 9, 4.5, 3, '#6a7690');
  E(18, 8, 5, 3.6, '#7a86a0');
  E(21, 10, 3.6, 2.4, '#6a7690');
  E(15, 10.5, 6, 2, '#5a6680');
  for (let i = 11; i < 22; i++) P(i, 7 + ((i * 7) % 3 === 0 ? 0 : 1), '#9aa6c0');
  // rain streaks
  for (const [i, j] of [[10, 13], [13, 15], [16, 13], [19, 15], [22, 13], [11, 18], [17, 18], [20, 19], [14, 20]]) {
    P(i, j, '#a8d0ff');
    P(i - 1, j + 1, '#7ab0f0');
  }
  // puddle and glass shine, gold light on top
  E(17, 21.5, 4, 0.8, '#7ab0f0');
  P(8, 7, '#c8ecff');
  P(9, 6, '#c8ecff');
  P(10, 5, '#e0f6ff');
  R(14, 0, 4, 2, '#14101c');
  R(15, 0, 2, 1, '#ffd23f');
};

// ---------- the Desert Machine ----------
// the owner's desert (red rocks, an arch, lavender mountains far away) under the sunset's own sky, sun and clouds,
// with fine sand blowing across the screen (owner, Oct 26 2026)
const WEATHER_DESERT = 210; // block number (permanent)
BLOCK[WEATHER_DESERT] = { id: 'desert_weather_machine', name: 'Desert Machine', hits: 8, art: 'deco', solid: false, fx: ['#e0703a', '#ffc070', '#fff0c8'] };
ITEMS.desert_weather_machine = {
  name: 'Desert Machine',
  kind: 'block',
  block: WEATHER_DESERT,
  desc: 'Place it in a world for a desert at sunset: red rocks, a stone arch, far lavender mountains and sand blowing in the wind. Punch it once to switch it off (the hills come back), again to switch it on.',
  rarity: 'Epic',
};
DECO.desert_weather_machine = () => {};
// the same glass-dome machine: a sunset sky, the sun going down behind a red mesa, sand dunes
HD_DECO.desert_weather_machine = (x, { P, R, E }) => {
  // stand
  R(3, 25, 26, 7, '#14101c');
  R(4, 25, 24, 6, '#b8642c');
  R(4, 25, 24, 1, '#e8924a');
  R(4, 30, 24, 1, '#7a3c18');
  R(14, 26, 4, 3, '#14101c');
  R(15, 26, 2, 2, '#ffd23f');
  P(15, 26, '#fff4b8');
  // glass dome with the sunset inside, top to bottom
  E(16, 14, 12.5, 12.5, '#14101c');
  const SKY = ['#4a2c9a', '#6a2ea0', '#9a3496', '#d0466e', '#f0643e', '#f88a34', '#fbb02c'];
  for (let j = 2; j < 26; j++)
    for (let i = 4; i < 28; i++) {
      const d = Math.hypot(i + 0.5 - 16, j + 0.5 - 14);
      if (d > 11.5) continue;
      P(i, j, SKY[Math.min(SKY.length - 1, Math.max(0, Math.floor((j - 3) / 2.4)))]);
    }
  // the sun, half behind the rocks
  E(19.5, 15, 3.6, 3.6, '#ffd23f');
  E(19.5, 15, 2.4, 2.4, '#fff0a0');
  // a lavender ridge far away, then the red mesa with its flat top
  for (let i = 5; i < 27; i++) {
    const h = 17 + Math.round(Math.abs(Math.sin(i * 0.55)) * 2);
    R(i, h, 1, 20 - h, '#a88cc8');
  }
  R(8, 13, 7, 7, '#a8402a');
  R(9, 12, 5, 1, '#a8402a');
  R(9, 12, 5, 1, '#d8643a');
  R(8, 13, 2, 7, '#c85a34');
  R(14, 13, 1, 7, '#7a2c1e');
  R(15, 17, 2, 3, '#a8402a');
  // sand dunes
  for (let j = 19; j < 26; j++)
    for (let i = 4; i < 28; i++) {
      const d = Math.hypot(i + 0.5 - 16, j + 0.5 - 14);
      if (d > 11.3) continue;
      const crest = 20 + Math.round(Math.sin(i * 0.4) * 1.2);
      if (j >= crest) P(i, j, j === crest ? '#ffd890' : j < crest + 3 ? '#f4b25a' : '#e09048');
    }
  // glass shine, gold light on top
  P(8, 7, '#ffe0f0');
  P(9, 6, '#ffe0f0');
  P(10, 5, '#fff4fa');
  R(14, 0, 4, 2, '#14101c');
  R(15, 0, 2, 1, '#ffd23f');
};
// ---------- the Blackout Machine (owner, Nov 3 2026) ----------
// the whole backdrop is one plain very dark colour (`BLACKOUT_BG`, not pure black), no hills, sun or clouds
// (drawBg wrapper in concert.js). Shop WORLD 10,000 gold (shop_prices row, tracked).
const WEATHER_BLACKOUT = 387; // block number (permanent)
const BLACKOUT_BG = '#141419';
BLOCK[WEATHER_BLACKOUT] = { id: 'blackout_weather_machine', name: 'Blackout Machine', hits: 8, art: 'deco', solid: false, fx: ['#2a2a34', '#5a5a6a', '#14141a'] };
ITEMS.blackout_weather_machine = {
  name: 'Blackout Machine',
  kind: 'block',
  block: WEATHER_BLACKOUT,
  desc: 'Place it in a world and the sky goes dark: a plain black backdrop, nothing else. Great with Spotlights. Punch it once to switch it off, again to switch it on.',
  rarity: 'Epic',
};
DECO.blackout_weather_machine = () => {};
// the same glass-dome machine, dark inside with a tiny crescent moon and a few faint stars
HD_DECO.blackout_weather_machine = (x, { P, R, E }) => {
  R(3, 25, 26, 7, '#14101c');
  R(4, 25, 24, 6, '#3a3a46');
  R(4, 25, 24, 1, '#5a5a6a');
  R(4, 30, 24, 1, '#22222a');
  R(14, 26, 4, 3, '#14101c');
  R(15, 26, 2, 2, '#8a8aa0');
  E(16, 14, 12.5, 12.5, '#14101c');
  for (let j = 2; j < 26; j++)
    for (let i = 4; i < 28; i++) if (Math.hypot(i + 0.5 - 16, j + 0.5 - 14) <= 11.5) P(i, j, j < 9 ? '#1c1c24' : '#18181e');
  E(19, 10, 3, 3, '#d8d8e0');
  E(20.4, 9.2, 2.6, 2.6, '#18181e');
  for (const [sx, sy] of [[9, 9], [12, 16], [22, 18], [8, 19], [24, 13]]) P(sx, sy, '#6a6a7a');
  P(8, 7, '#5a5a6a');
  P(9, 6, '#6a6a7a');
  R(14, 0, 4, 2, '#14101c');
  R(15, 0, 2, 1, '#8a8aa0');
};
// ---------- the Disco Machine (owner, Nov 3 2026) ----------
// the backdrop is a wall of little mirror squares side by side in pink, purple, silver and grey that sparkle, like a
// disco ball's face but flat (drawn by concert.js `drawDiscoBg`). Shop WORLD 10,000 gold and in the Stage Set.
const WEATHER_DISCO = 392; // block number (permanent)
BLOCK[WEATHER_DISCO] = { id: 'disco_weather_machine', name: 'Disco Machine', hits: 8, art: 'deco', solid: false, fx: ['#e070c8', '#c8ccd6', '#8a4ad8'] };
ITEMS.disco_weather_machine = {
  name: 'Disco Machine',
  kind: 'block',
  block: WEATHER_DISCO,
  desc: 'Place it in a world and the sky becomes a sparkling disco wall: little mirror squares in pink, purple, silver and grey. Punch it once to switch it off, again to switch it on.',
  rarity: 'Epic',
};
DECO.disco_weather_machine = () => {};
HD_DECO.disco_weather_machine = (x, { P, R, E }) => {
  R(3, 25, 26, 7, '#14101c');
  R(4, 25, 24, 6, '#6a6a7a');
  R(4, 25, 24, 1, '#c8ccd6');
  R(4, 30, 24, 1, '#3a3a46');
  R(14, 26, 4, 3, '#14101c');
  R(15, 26, 2, 2, '#ff70d0');
  E(16, 14, 12.5, 12.5, '#14101c');
  const C = ['#ff70c8', '#b060e0', '#d8dce6', '#8a8a9a', '#f0a0e0', '#6a3aa8', '#ffffff'];
  for (let j = 2; j < 26; j++)
    for (let i = 4; i < 28; i++) {
      if (Math.hypot(i + 0.5 - 16, j + 0.5 - 14) > 11.5) continue;
      // 3 x 3 squares with a dark line between them
      if (i % 3 === 0 || j % 3 === 0) P(i, j, '#2a1a3a');
      else P(i, j, C[(Math.floor(i / 3) * 7 + Math.floor(j / 3) * 3) % C.length]);
    }
  P(8, 7, '#ffffff');
  P(9, 6, '#ffffff');
  P(21, 17, '#ffffff');
  R(14, 0, 4, 2, '#14101c');
  R(15, 0, 2, 1, '#ff70d0');
};
// ---------- the Halloween Machine (owner, Nov 3 2026) ----------
// a night sky going from green at the bottom to black at the top, stars, the owner's grim moon, castle, haunted houses,
// bare trees and mountains as black silhouettes (drawn by concert.js `drawHalloweenBg`). Shop WORLD 10,000 gold.
const WEATHER_HALLOWEEN = 393; // block number (permanent)
BLOCK[WEATHER_HALLOWEEN] = { id: 'halloween_weather_machine', name: 'Halloween Machine', hits: 8, art: 'deco', solid: false, fx: ['#2d6a33', '#ffb020', '#0a0a0a'] };
ITEMS.halloween_weather_machine = {
  name: 'Halloween Machine',
  kind: 'block',
  block: WEATHER_HALLOWEEN,
  desc: 'Place it in a world for a spooky night: a green-to-black sky with stars, a grinning moon, a dark castle, haunted houses and bare trees. Punch it once to switch it off, again to switch it on.',
  rarity: 'Epic',
};
DECO.halloween_weather_machine = () => {};
HD_DECO.halloween_weather_machine = (x, { P, R, E }) => {
  R(3, 25, 26, 7, '#14101c');
  R(4, 25, 24, 6, '#3a2a1a');
  R(4, 25, 24, 1, '#6a4a2a');
  R(4, 30, 24, 1, '#1a120a');
  R(14, 26, 4, 3, '#14101c');
  R(15, 26, 2, 2, '#ffb020');
  E(16, 14, 12.5, 12.5, '#14101c');
  const SKY = ['#040604', '#081208', '#0e2210', '#163a1a', '#215226', '#2d6a33'];
  for (let j = 2; j < 26; j++)
    for (let i = 4; i < 28; i++) if (Math.hypot(i + 0.5 - 16, j + 0.5 - 14) <= 11.5) P(i, j, SKY[Math.min(5, Math.max(0, Math.floor((j - 3) / 4)))]);
  for (const [sx, sy] of [[9, 7], [13, 5], [7, 12], [22, 9]]) P(sx, sy, '#ffffff');
  E(20, 9, 3, 3, '#5a5a5a');
  P(19, 9, '#1a1a1a');
  P(21, 9, '#1a1a1a');
  // a castle silhouette with a lit window
  R(8, 17, 12, 8, '#050505');
  R(9, 13, 3, 4, '#050505');
  R(16, 12, 3, 5, '#050505');
  P(10, 12, '#050505');
  P(17, 11, '#050505');
  P(13, 20, '#ffb020');
  P(17, 15, '#ffb020');
  R(20, 21, 7, 4, '#050505');
  R(21, 19, 3, 2, '#050505');
  P(23, 22, '#ffb020');
  R(14, 0, 4, 2, '#14101c');
  R(15, 0, 2, 1, '#ffb020');
};
// ---------- the Night Machine (owner, Nov 3 2026) ----------
// a calm BLUE night: a deep blue sky, twinkling stars at random heights, a plain moon with no face, blue mountain ridges
// and pine trees as dark silhouettes (drawn by concert.js `drawNightBg`). Shop WORLD 10,000 gold (shop_prices, tracked).
const WEATHER_NIGHT = 394; // block number (permanent)
BLOCK[WEATHER_NIGHT] = { id: 'night_weather_machine', name: 'Night Machine', hits: 8, art: 'deco', solid: false, fx: ['#1a3a7a', '#f4efd0', '#050c24'] };
ITEMS.night_weather_machine = {
  name: 'Night Machine',
  kind: 'block',
  block: WEATHER_NIGHT,
  desc: 'Place it in a world for a calm blue night: a deep blue sky with twinkling stars, a bright moon, blue mountains and pine trees. Punch it once to switch it off, again to switch it on.',
  rarity: 'Epic',
};
DECO.night_weather_machine = () => {};
HD_DECO.night_weather_machine = (x, { P, R, E }) => {
  R(3, 25, 26, 7, '#14101c');
  R(4, 25, 24, 6, '#2a3a5a');
  R(4, 25, 24, 1, '#5a7ab0');
  R(4, 30, 24, 1, '#18243c');
  R(14, 26, 4, 3, '#14101c');
  R(15, 26, 2, 2, '#9ad0ff');
  E(16, 14, 12.5, 12.5, '#14101c');
  const SKY = ['#050c24', '#081a46', '#0e2d6a', '#1a4488', '#2858a8', '#3a70c0'];
  for (let j = 2; j < 26; j++)
    for (let i = 4; i < 28; i++) if (Math.hypot(i + 0.5 - 16, j + 0.5 - 14) <= 11.5) P(i, j, SKY[Math.min(5, Math.max(0, Math.floor((j - 3) / 4)))]);
  for (const [sx, sy] of [[9, 6], [13, 4], [7, 11], [24, 12], [17, 7]]) P(sx, sy, '#ffffff');
  // a plain moon, no face
  E(20, 9, 3.4, 3.4, '#f4efd0');
  P(19, 8, '#fffbe6');
  P(21, 10, '#d6cd9c');
  // blue ridges and a few pines
  for (let i = 4; i < 28; i++) {
    if (Math.hypot(i + 0.5 - 16, 21 - 14) > 11.5) continue;
    const h = 3 + Math.round(2 * Math.sin(i * 0.55) + Math.sin(i * 1.3));
    for (let j = 22 - h; j < 26; j++) if (Math.hypot(i + 0.5 - 16, j + 0.5 - 14) <= 11.5) P(i, j, '#16346e');
  }
  for (const [tx, th] of [[8, 5], [12, 4], [21, 6], [24, 4]]) {
    for (let k = 0; k < th; k++) R(tx - Math.floor(k / 2), 24 - th + k, 1 + Math.floor(k / 2) * 2, 1, '#06122c');
    P(tx, 24, '#06122c');
  }
  R(14, 0, 4, 2, '#14101c');
  R(15, 0, 2, 1, '#9ad0ff');
};
// ---------- the Night Snow Machine (owner, Dec 27 2026: "gawa ka ng night snow machine") ----------
// the Night Machine's whole night (its blue sky, stars, moon, mountains, the darkness and the lights: currentWeather()
// says 'night' for it) plus the Snow Machine's snow: falling flakes in front of everything (render.js), the Dirt's
// grassy top and the bushes in snow white (seasonbush.js bushSeason). NIGHT_SNOW_W tells them. Shop WORLD 10,000 gold.
const WEATHER_NIGHT_SNOW = 565; // block number (permanent). NEXT FREE BLOCK: 566.
let NIGHT_SNOW_W = false; // (set by currentWeather: the Night Snow Machine is the one running)
let CITY_W = false; // (set by currentWeather: a Picture Machine is the one running: world/citymachine.js)
let PIC_W = null; // (which one: its PIC_BG entry)
BLOCK[WEATHER_NIGHT_SNOW] = { id: 'night_snow_weather_machine', name: 'Night Snow Machine', hits: 8, art: 'deco', solid: false, fx: ['#1a3a7a', '#ffffff', '#cfe4ff'] };
ITEMS.night_snow_weather_machine = {
  name: 'Night Snow Machine',
  kind: 'block',
  block: WEATHER_NIGHT_SNOW,
  desc: 'Place it in a world for a snowy night: the calm blue night sky with its stars and moon, and snow falling over everything, the grass turned white. Punch it once to switch it off, again to switch it on.',
  rarity: 'Epic',
};
DECO.night_snow_weather_machine = () => {};
HD_DECO.night_snow_weather_machine = (x, a) => {
  const { P, R } = a;
  HD_DECO.night_weather_machine(x, a); // the Night Machine's globe...
  // ...with snow-capped ridges and snowflakes
  for (let i = 4; i < 28; i++) {
    if (Math.hypot(i + 0.5 - 16, 21 - 14) > 11.5) continue;
    const h = 3 + Math.round(2 * Math.sin(i * 0.55) + Math.sin(i * 1.3));
    P(i, 22 - h, '#e8f2ff');
  }
  R(6, 24, 20, 2, '#e8f2ff');
  R(7, 23, 4, 1, '#e8f2ff');
  R(19, 23, 5, 1, '#e8f2ff');
  for (const [sx, sy] of [[8, 8], [11, 13], [15, 10], [22, 16], [18, 4], [25, 9], [6, 17], [13, 18]]) P(sx, sy, '#ffffff');
  for (const [sx, sy] of [[10, 9], [20, 13], [24, 20]]) {
    P(sx, sy, '#ffffff');
    P(sx - 1, sy, '#cfe4ff');
    P(sx + 1, sy, '#cfe4ff');
    P(sx, sy - 1, '#cfe4ff');
    P(sx, sy + 1, '#cfe4ff');
  }
  R(15, 0, 2, 1, '#ffffff');
};
// the desert's layers in place of the hills (null = that layer isn't drawn); the sky, sun and clouds stay the sunset's
const DESERT_LAY = { bg_far: 'desert_far', bg_big: 'desert_big', bg_mid: 'desert_front', bg_front: null };

// ---------- which weather is it here? ----------
// a Snow Machine anywhere in the world: snow; else a Sunny one: sunny; else the sunset
const FLASH_MS = 450; // the white flash when the weather changes
let weatherNow = null,
  weatherKey = '',
  weatherWorld = null,
  flashT = -1e9;
// A machine is switched off by a punch and on again by the next one (bit WEATHER_OFF of its tile's `vari`,
// which is saved with the world and sent to everyone like the tile itself).
const WEATHER_OFF = 4;
const isWeatherT = (t) => t === WEATHER_SNOW || t === WEATHER_SUNNY || t === WEATHER_RAIN || t === WEATHER_DESERT || t === WEATHER_BLACKOUT || t === WEATHER_DISCO || t === WEATHER_HALLOWEEN || t === WEATHER_NIGHT || t === WEATHER_NIGHT_SNOW || (typeof WEATHER_FALL !== 'undefined' && t === WEATHER_FALL) || (typeof PIC_BG_T !== 'undefined' && PIC_BG_T.has(t)); // (Fall Machine: autumn.js; Picture Machines: citymachine.js)
const machineOn = (t) => {
  for (let i = 0; i < fg.length; i++) if (fg[i] === t && !(vari[i] & WEATHER_OFF)) return true;
  return false;
};
// Only one machine runs at a time: switching one on switches every other machine in the world off, so with
// two machines each click moves the weather to the one clicked; with one machine it is simply on / off.
function weatherSolo(i) {
  for (let k = 0; k < fg.length; k++) if (k !== i && isWeatherT(fg[k])) vari[k] |= WEATHER_OFF;
}
function toggleWeather(i) {
  vari[i] ^= WEATHER_OFF;
  if (!(vari[i] & WEATHER_OFF)) weatherSolo(i);
  toast(BLOCK[fg[i]].name + (vari[i] & WEATHER_OFF ? ': off' : ': on'));
  saveWorld();
}
function currentWeather() {
  NIGHT_SNOW_W = false;
  CITY_W = false;
  PIC_W = null;
  // snow wins over rain, rain over sun, sun over desert (only one machine is on at a time anyway: weatherSolo)
  const w = !inWorld
    ? null
    : machineOn(WEATHER_SNOW)
      ? 'snow'
      : machineOn(WEATHER_RAIN)
        ? 'rain'
        : machineOn(WEATHER_SUNNY)
          ? 'sunny'
          : machineOn(WEATHER_DESERT)
            ? 'desert'
            : machineOn(WEATHER_BLACKOUT)
              ? 'blackout'
              : machineOn(WEATHER_DISCO)
                ? 'disco'
                : machineOn(WEATHER_HALLOWEEN)
                  ? 'halloween'
                  : machineOn(WEATHER_NIGHT)
                    ? 'night'
                    : machineOn(WEATHER_NIGHT_SNOW)
                    ? ((NIGHT_SNOW_W = true), 'night') // (the Night Snow Machine: the night, plus snow)
                    : typeof PIC_BG !== 'undefined' && (PIC_W = PIC_BG.find((p) => machineOn(p.t)) || null)
                    ? ((CITY_W = true), PIC_W.wx) // (a Picture Machine, citymachine.js: its painting as the backdrop, with its weather)
                    : typeof WEATHER_FALL !== 'undefined' && machineOn(WEATHER_FALL)
                      ? 'fall' // (autumn.js)
                      : // (owner, Dec 15 2026: "sa snow season parang hindi nag-snow, di gaya kapag na-click mo yung snow
                        // machine") in WINTER (seasonbush.js winterOn) a world with no machine on looks like the Snow
                        // Machine's: snowy sky and hills, falling snow
                        typeof winterOn === 'function' && winterOn()
                        ? 'snow'
                        : null;
  // (owner, Dec 30 2026: "hindi nag-flash kapag nag-change ng weather machine") the flash goes by which LOOK it is, not
  // just the weather word: the City / Starry Sea Machines and the Night / Night Snow Machines all say 'night', the
  // Sunset Lake / Alpine Dawn the Sun Machine's 'sunny'; switching between them changes the picture, so it flashes too
  const key = w + '|' + (PIC_W ? PIC_W.id : '') + (NIGHT_SNOW_W ? '|ns' : '');
  if (worldName !== weatherWorld) {
    // just came into this world: no flash, the loading screen covers it
    weatherWorld = worldName;
    weatherNow = w;
    weatherKey = key;
  } else if (key !== weatherKey) {
    weatherNow = w;
    weatherKey = key;
    flashT = now;
  }
  return weatherNow;
}

// ---------- the backdrop for a weather: the sunset pictures recoloured once, by brightness ----------
// dark -> light colour ramp per layer
const WEATHER_RAMP = {
  snow: {
    bg_clouds: ['#9aa8bc', '#dfe7f1', '#ffffff'],
    bg_far: ['#56688c', '#9cb0cc', '#e6eef8'],
    bg_big: ['#4a5c80', '#a8bcd6', '#f2f7fc'],
    bg_mid: ['#5a6c90', '#c4d4e8', '#ffffff'],
    bg_front: ['#6a7ca0', '#d8e4f2', '#ffffff'],
  },
  rain: {
    bg_clouds: ['#4a5468', '#7a8498', '#a4aec0'],
    bg_far: ['#2e3a52', '#4a5a76', '#76869e'],
    bg_big: ['#24344a', '#3a5068', '#62788e'],
    bg_mid: ['#1f3a2e', '#2f5a42', '#5a826a'],
    bg_front: ['#1a3226', '#2a4e38', '#4e7a5c'],
  },
  sunny: {
    bg_sun: ['#ffc83a', '#fff0a0', '#ffffff'],
    bg_clouds: ['#c8dcf0', '#f2f8ff', '#ffffff'],
    bg_far: ['#5a7ab8', '#8aa8dc', '#c4d8f4'],
    bg_big: ['#3a7a5a', '#5aa070', '#9ad08a'],
    bg_mid: ['#2f7a2a', '#4caf3a', '#8ad86a'],
    bg_front: ['#2a6e22', '#3f9a30', '#7ccf5a'],
  },
};
// the clouds' soft glow (half see-through, made for the sunset) is dropped: recoloured it showed as a pale halo
const CLOUD_SOLID = 200;
const WLAYER = {};
function weatherLayer(w, k) {
  const key = w + ':' + k;
  if (WLAYER[key] !== undefined) return WLAYER[key];
  const im = IMG[k],
    ramp = WEATHER_RAMP[w] && WEATHER_RAMP[w][k];
  if (!im || !ramp) return (WLAYER[key] = null);
  const c = document.createElement('canvas');
  c.width = im.width;
  c.height = im.height;
  const x = c.getContext('2d');
  x.drawImage(im, 0, 0);
  try {
    const d = x.getImageData(0, 0, c.width, c.height),
      p = d.data,
      st = ramp.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
    // brightness of the sunset pictures runs from dark purple to bright peach: stretch that to 0..1
    for (let i = 0; i < p.length; i += 4) {
      if (!p[i + 3]) continue;
      if (k === 'bg_sun') {
        // the sun keeps its own glow; only its colour changes (warm sunset orange -> bright midday yellow)
        const l = Math.min(1, (p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11) / 255);
        const [a, b, u] = l < 0.5 ? [st[0], st[1], l * 2] : [st[1], st[2], (l - 0.5) * 2];
        for (let ch = 0; ch < 3; ch++) p[i + ch] = a[ch] + (b[ch] - a[ch]) * u;
        continue;
      }
      if (k === 'bg_clouds' && p[i + 3] < CLOUD_SOLID) {
        p[i + 3] = 0;
        continue;
      }
      const l = Math.min(1, Math.max(0, ((p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11) / 255 - 0.12) / 0.7)),
        [a, b, u] = l < 0.5 ? [st[0], st[1], l * 2] : [st[1], st[2], (l - 0.5) * 2];
      for (let ch = 0; ch < 3; ch++) p[i + ch] = a[ch] + (b[ch] - a[ch]) * u;
    }
    if (k === 'bg_clouds') dropSmallPieces(p, c.width, c.height, 700);
    x.putImageData(d, 0, 0);
    if (k === 'bg_sun') return (WLAYER[key] = softEdges(c));
  } catch (e) {
    // can't read pixels (page opened as a file): a wash over the picture instead
    x.globalCompositeOperation = 'source-atop';
    x.fillStyle = w === 'snow' ? 'rgba(214,226,242,.75)' : w === 'rain' ? 'rgba(40,52,72,.6)' : 'rgba(120,200,110,.55)';
    x.fillRect(0, 0, c.width, c.height);
  }
  return (WLAYER[key] = c);
}
// clears pieces (joined see-through-free pixels) smaller than `min` pixels: the bits of wispy cloud left after the
// glow is dropped
function dropSmallPieces(p, W, H, min) {
  const seen = new Uint8Array(W * H),
    stack = new Int32Array(W * H),
    piece = [];
  for (let s = 0; s < W * H; s++) {
    if (seen[s] || !p[s * 4 + 3]) continue;
    let n = 0;
    piece.length = 0;
    stack[n++] = s;
    seen[s] = 1;
    while (n) {
      const q = stack[--n],
        qx = q % W;
      piece.push(q);
      for (const r of [q - 1, q + 1, q - W, q + W]) {
        if (r < 0 || r >= W * H || seen[r] || !p[r * 4 + 3]) continue;
        if ((r === q - 1 && qx === 0) || (r === q + 1 && qx === W - 1)) continue;
        seen[r] = 1;
        stack[n++] = r;
      }
    }
    if (piece.length < min) for (const q of piece) p[q * 4 + 3] = 0;
  }
}
// a copy of a picture whose see-through glow fades to nothing towards the picture's edges (the sun)
const SOFT = new Map();
function softEdges(im) {
  if (!im || !im.width) return im;
  if (SOFT.has(im)) return SOFT.get(im);
  const c = document.createElement('canvas');
  c.width = im.width;
  c.height = im.height;
  const x = c.getContext('2d');
  x.drawImage(im, 0, 0);
  // multiply alpha by a soft frame: fully kept in the middle, fading over the outer 18%
  const fx = c.width * 0.18,
    fy = c.height * 0.18;
  x.globalCompositeOperation = 'destination-in';
  const gx = x.createLinearGradient(0, 0, c.width, 0);
  gx.addColorStop(0, 'rgba(0,0,0,0)');
  gx.addColorStop(fx / c.width, 'rgba(0,0,0,1)');
  gx.addColorStop(1 - fx / c.width, 'rgba(0,0,0,1)');
  gx.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = gx;
  x.fillRect(0, 0, c.width, c.height);
  const gy = x.createLinearGradient(0, 0, 0, c.height);
  gy.addColorStop(0, 'rgba(0,0,0,0)');
  gy.addColorStop(fy / c.height, 'rgba(0,0,0,1)');
  gy.addColorStop(1 - fy / c.height, 'rgba(0,0,0,1)');
  gy.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = gy;
  x.fillRect(0, 0, c.width, c.height);
  SOFT.set(im, c);
  return c;
}
const WFLIP = {};
function weatherFlipped(w, k) {
  const key = w + ':' + k;
  if (WFLIP[key]) return WFLIP[key];
  const im = weatherLayer(w, k),
    c = document.createElement('canvas');
  c.width = im.width;
  c.height = im.height;
  const x = c.getContext('2d');
  x.translate(im.width, 0);
  x.scale(-1, 1);
  x.drawImage(im, 0, 0);
  return (WFLIP[key] = c);
}
// the sky for a weather, from the top of the screen down to the horizon
function drawWeatherSky(w, top, h) {
  const gr = g.createLinearGradient(0, 0, 0, top + h * 0.75);
  if (w === 'snow') {
    gr.addColorStop(0, '#6f86ac');
    gr.addColorStop(0.6, '#b4c6de');
    gr.addColorStop(1, '#e4ecf6');
  } else if (w === 'rain') {
    gr.addColorStop(0, '#2a3246');
    gr.addColorStop(0.6, '#4a5670');
    gr.addColorStop(1, '#7a879e');
  } else {
    gr.addColorStop(0, '#2f8ae0');
    gr.addColorStop(0.6, '#6ec0f8');
    gr.addColorStop(1, '#c8ecff');
  }
  g.fillStyle = gr;
  g.fillRect(0, 0, cv.width, cv.height);
}
// (older names)
const winterLayer = (k) => weatherLayer('snow', k),
  winterFlipped = (k) => weatherFlipped('snow', k),
  drawWinterSky = (top, h) => drawWeatherSky('snow', top, h);

// ---------- falling snow (screen space, in front of the world) ----------
const FLAKES = [];
for (let i = 0; i < 170; i++)
  FLAKES.push({ x: Math.random(), y: Math.random(), d: 0.35 + Math.random() * 0.65, ph: Math.random() * 6.28 });
let snowLast = 0;
function drawSnow() {
  const dt = Math.min(0.05, Math.max(0, (now - snowLast) / 1000));
  snowLast = now;
  const W = cv.width,
    H = cv.height,
    u = Math.max(1, H / 600); // flake size grows with the screen
  g.fillStyle = '#ffffff';
  for (const f of FLAKES) {
    // nearer flakes (bigger d) are bigger, faster and move more with the camera
    f.y += dt * (0.05 + f.d * 0.12);
    f.x += dt * Math.sin(now / 900 + f.ph) * 0.012;
    if (f.y > 1.02) {
      f.y = -0.02;
      f.x = Math.random();
    }
    // pinned to the world (moves exactly with the camera), so walking doesn't drag the snow along
    const sx = ((((f.x * W - cam.x * Z) % W) + W) % W),
      sy = ((((f.y * H - cam.y * Z) % H) + H) % H),
      s = (1.2 + f.d * 2.6) * u;
    g.globalAlpha = 0.45 + f.d * 0.5;
    g.beginPath();
    g.arc(sx, sy, s, 0, 7);
    g.fill();
  }
  g.globalAlpha = 1;
}
// the white flash, over everything
function drawWeatherFlash() {
  const t = (now - flashT) / FLASH_MS;
  if (t < 0 || t >= 1) return;
  g.fillStyle = `rgba(255,255,255,${(1 - t) * 0.85})`;
  g.fillRect(0, 0, cv.width, cv.height);
}

// ---------- rain (screen space, in front of the world) ----------
// slanted streaks with depth (nearer = longer, brighter, faster). They fall straight on past the bottom of the
// screen and come back in at the top: no splash rings (owner, Oct 21 2026)
const DROPS = [];
for (let i = 0; i < 260; i++) DROPS.push({ x: Math.random(), y: Math.random(), d: 0.3 + Math.random() * 0.7 });
let rainLast = 0;
function drawRain() {
  const dt = Math.min(0.05, Math.max(0, (now - rainLast) / 1000));
  rainLast = now;
  const W = cv.width,
    H = cv.height,
    u = Math.max(1, H / 600),
    slant = 0.22; // sideways per downwards
  g.lineCap = 'round';
  for (const r of DROPS) {
    r.y += dt * (0.9 + r.d * 1.1);
    r.x += dt * (0.9 + r.d * 1.1) * slant * (H / W);
    if (r.y > 1.05) {
      r.y -= 1.1;
      r.x = Math.random();
    }
    // pinned to the world like the snow
    const sx = (((r.x * W - cam.x * Z) % W) + W) % W,
      sy = (((r.y * H - cam.y * Z) % H) + H) % H,
      len = (8 + r.d * 16) * u;
    g.strokeStyle = `rgba(180,210,255,${0.25 + r.d * 0.45})`;
    g.lineWidth = (0.6 + r.d * 1.1) * u;
    g.beginPath();
    g.moveTo(sx, sy);
    g.lineTo(sx - len * slant, sy - len);
    g.stroke();
  }
  // a dim grey veil so the whole world looks wet and overcast
  g.fillStyle = 'rgba(30,40,60,.12)';
  g.fillRect(0, 0, W, H);
}

// ---------- desert sand (screen space, behind the world like the snow) ----------
// fine warm grains blowing sideways in gusts, nearer ones bigger and faster; a few long wisps of blown sand
const GRAINS = [];
for (let i = 0; i < 150; i++) GRAINS.push({ x: Math.random(), y: Math.random(), d: 0.3 + Math.random() * 0.7, ph: Math.random() * 6.28 });
const WISPS = [];
for (let i = 0; i < 9; i++) WISPS.push({ x: Math.random(), y: 0.35 + Math.random() * 0.6, d: 0.4 + Math.random() * 0.6, ph: Math.random() * 6.28 });
let sandLast = 0;
function drawSand() {
  const dt = Math.min(0.05, Math.max(0, (now - sandLast) / 1000));
  sandLast = now;
  const W = cv.width,
    H = cv.height,
    u = Math.max(1, H / 600),
    gust = 0.75 + 0.45 * Math.sin(now / 2300) + 0.2 * Math.sin(now / 610); // the wind comes and goes
  for (const s of GRAINS) {
    s.x -= dt * (0.05 + s.d * 0.16) * gust;
    s.y += dt * (0.008 + Math.sin(now / 700 + s.ph) * 0.02);
    if (s.x < -0.02) {
      s.x = 1.02;
      s.y = Math.random();
    }
    // pinned to the world like the snow
    const sx = (((s.x * W - cam.x * Z) % W) + W) % W,
      sy = (((s.y * H - cam.y * Z) % H) + H) % H,
      sz = (0.8 + s.d * 1.6) * u;
    const low = Math.min(1, 0.25 + sy / H); // thicker near the ground, thin up in the sky
    g.fillStyle = (s.d > 0.7 ? 'rgba(255,214,150,' : 'rgba(232,160,96,') + (0.3 + s.d * 0.4) * low + ')';
    g.fillRect(Math.round(sx), Math.round(sy), Math.ceil(sz * 1.6), Math.ceil(sz));
  }
  g.lineCap = 'round';
  for (const w of WISPS) {
    w.x -= dt * (0.09 + w.d * 0.12) * gust;
    if (w.x < -0.3) {
      w.x = 1.1;
      w.y = 0.35 + Math.random() * 0.6;
    }
    const sx = (((w.x * W - cam.x * Z) % (W * 1.4)) + W * 1.4) % (W * 1.4) - W * 0.2,
      sy = (((w.y * H - cam.y * Z) % H) + H) % H,
      len = (60 + w.d * 120) * u;
    g.strokeStyle = 'rgba(255,200,140,' + 0.1 * w.d * gust + ')';
    g.lineWidth = (1.5 + w.d * 2.5) * u;
    g.beginPath();
    g.moveTo(sx, sy);
    g.quadraticCurveTo(sx + len * 0.5, sy - 6 * u * Math.sin(now / 500 + w.ph), sx + len, sy + 3 * u);
    g.stroke();
  }
  // a faint warm haze over the backdrop
  g.fillStyle = 'rgba(255,150,80,.06)';
  g.fillRect(0, 0, W, H);
}
