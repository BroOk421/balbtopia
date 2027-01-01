// Picture Machines (owner, Dec 30 2026). Weather Machines whose backdrop is one of his paintings, drawn like the Desert
// Machine's backdrop (drawPicBg): "eto try mo itong apat, tapos yung sa city palit mo sa city, ikaw na bahala mag-naming". Like the other
// machines, one runs at a time and a punch switches it on / off (weather.js: isWeatherT, currentWeather; PIC_W says
// which one runs, CITY_W that one of them does). Each has a weather underneath for the rest of the game: the City and
// the Starry Sea are 'night' (its darkness and lights; at night the picture's lit windows glow, daynight.js), the
// Sunset Lake and the Alpine Dawn are 'sunny'.
// Pictures (art-source/background/picbg_cut.py, from his 6400 x 3456 paintings in art-source/background/pics/):
// assets/background/bg_<name>_hd.webp (3240 x 1942, Medium / High graphics) and bg_<name>.webp (1620 x 971, Low /
// Lowest); only the one the graphics setting wants is loaded, the small one stands in while the HD one loads.
// Blocks 580 (City Machine, since the 1st city backdrop), 581-586 (permanent; NEXT FREE BLOCK: 587). Shop WORLD tab,
// 10,000 gold each like the other machines. Loaded after world/weather.js and world/daynight.js.
const WEATHER_CITY = 580;
const PIC_BG = [
  { t: 580, id: 'city_weather_machine', name: 'City Machine', pic: 'city', ground: 0.86, wx: 'night', fx: ['#3a4a7a', '#ffd870', '#c8d4ec'], desc: 'Place it in a world for a city at night: streets, shops and towers with lit windows under a stormy sky.' },
  { t: 581, id: 'starry_sea_machine', name: 'Starry Sea Machine', pic: 'starry_sea', ground: 0.82, wx: 'night', fx: ['#1c2440', '#e8a060', '#c8d0ec'], desc: 'Place it in a world for a starry night over the sea: towering clouds parting on a last glow of sunset.' },
  { t: 582, id: 'sunset_lake_machine', name: 'Sunset Lake Machine', pic: 'sunset_lake', ground: 0.8, wx: 'sunny', fx: ['#8a3a3a', '#ff9ac0', '#6ac0e0'], desc: 'Place it in a world for a lake at sunset: red pines, pink flowers and mountains mirrored in the water.' },
  { t: 583, id: 'alpine_dawn_machine', name: 'Alpine Dawn Machine', pic: 'alpine_dawn', ground: 0.84, wx: 'sunny', fx: ['#e06040', '#ffc070', '#c8d0e8'], desc: 'Place it in a world for a blazing dawn over snowy peaks, dark pines and a still mountain lake.' },
  // (owner, Dec 30 2026: two more paintings, "yan gawin mo rin jan")
  { t: 584, id: 'sakura_valley_machine', name: 'Sakura Valley Machine', pic: 'sakura_valley', ground: 0.8, wx: 'sunny', fx: ['#f0a0c0', '#6aa050', '#bcd8f0'], desc: 'Place it in a world for a spring morning in a valley: cherry blossoms, a little shrine, tea fields and a snowy peak.' },
  { t: 585, id: 'chocolate_land_machine', name: 'Chocolate Land Machine', pic: 'chocolate_land', ground: 0.8, wx: 'sunny', fx: ['#6a3a20', '#e8b070', '#f0d8c0'], desc: 'Place it in a world for a land made of chocolate: a cocoa river, a candy castle, wafer towers and frosted peaks at sunset.' },
  // (owner, Jan 1 2027: his three clouds, "naka-animate random pa-left na gumagalaw ... naka-opacity sa likod ... bg blue
  // sky") not a still picture: drawCloudSky (below) animates it; `pic` is only its icon / loading picture
  { t: 586, id: 'cloud_sky_machine', name: 'Cloud Sky Machine', pic: 'cloud_sky', anim: 'clouds', ground: 0.8, wx: 'sunny', fx: ['#3a84de', '#ffffff', '#b2deff'], desc: 'Place it in a world for a bright blue sky with big fluffy clouds drifting slowly past, and fainter ones far behind them.' },
];
const PIC_BG_T = new Map(PIC_BG.map((p) => [p.t, p]));
for (const p of PIC_BG) {
  if (BLOCK[p.t] && p.t !== WEATHER_CITY) console.error('citymachine.js: block number used twice: ' + p.t);
  BLOCK[p.t] = { id: p.id, name: p.name, hits: 8, art: 'deco', solid: false, fx: p.fx };
  ITEMS[p.id] = { name: p.name, kind: 'block', block: p.t, desc: p.desc + ' Punch it once to switch it off, again to switch it on.', rarity: 'Epic' };
  SHOP.push({ id: p.id, gold: 10000, cat: 'world' });
  DECO[p.id] = () => {};
}
HD_DECO.city_weather_machine = (x, a) => {
  const { P, R } = a;
  HD_DECO.night_weather_machine(x, a); // the Night Machine's globe...
  // ...with a little skyline in it: dark towers with lit windows
  for (const [bx, bw, bh] of [[6, 3, 7], [9, 4, 11], [13, 3, 6], [16, 4, 13], [20, 3, 8], [23, 3, 10]]) {
    const top = 25 - bh;
    for (let i = bx; i < bx + bw; i++)
      for (let j = top; j < 25; j++) if (Math.hypot(i + 0.5 - 16, j + 0.5 - 14) <= 11.5) P(i, j, '#141a30');
    for (let j = top + 1; j < 24; j += 2)
      for (let i = bx + 1; i < bx + bw - 1 + (bw === 3 ? 1 : 0); i += 2) if (Math.hypot(i + 0.5 - 16, j + 0.5 - 14) <= 11.5) P(i, j, (i + j) % 3 ? '#ffd870' : '#6a7aa8');
  }
  R(15, 0, 2, 1, '#ffd870');
};
// the other machines' icons (owner: "yung bg mismo ilagay sa icon, papaliitin lang"): the Night Machine's globe with
// the machine's own picture shrunk into it, over the globe's dark rim too (owner: no black border) (pixels baked by art-source/background/picbg_icons.py)
// PIC_ICON_PX start (made by art-source/background/picbg_icons.py)
const PIC_ICON_PX = {"starry_sea_machine":{"c":["#f7ac89","#bc8b95","#967c91","#7a6782","#5c6187","#5c5774","#574f6c","#4e5274","#444f72","#414a69","#424767","#384763","#384061","#2f3f60","#2c3a5a","#2c3752","#283756","#273656","#2a3148","#24304a"],"p":["..........................","........ooqooqqnlr........","......nnqqqqonnnonno......",".....niehnmjonniliijo.....","....tpoheeedoohhkknotp....","...otttookhelohhjottttt...","..ptptppphehlnhehosttpto..","..ottrrmkjiqoonmlkmppttl..",".stttmklilonoonnijmkmnssl.",".lljmmjjihiiilieefhjhimjm.",".miheiheiedeeeieeedhhmomj.",".oljhheedeeeeeecceefhomhj.",".mjkjidcdcdceeccdfdcfiikf.",".hiomifdccdccccdcccefjmjf.",".jjgfgfddcccbbbbccddfgfek.",".kfddbbdbbaaabbccbbcbbdfh.",".fjeecbbbbbbaaaaaaabbdgfe.",".eggffccbaaaaaaaaaacfffgk.","..gkggkgdcbaaaaabdggggkk..","..kjhkkkjgfdbaacffffgggg..","...eefeedddddbcddddeeee...","....mlkjjjjhkgffhjllms....",".....nllljjjlggkjjijh.....","......lmmljjjkmkijll......","..........................",".........................."]},"sunset_lake_machine":{"c":["#ded4d2","#d5c0c8","#c2b1bb","#cb9ca0","#6a9acb","#e0878b","#cf7582","#a27986","#74788b","#4580b4","#9a6072","#686063","#763f59","#515667","#4d2941","#2e556d","#254353","#1f3b51","#202a42","#2a1633"],"p":["..........................","........jjjjeeeeee........","......eeeeeeeeeeeeee......",".....eeeeeeeeeeeeeeee.....","....eccceecccccccccccc....","...nkkihfcddcbbbbbbbbba...","..gggkkkggghkggfbaaaaaah..","..dbbbbbbbbfffbbfgffbdff..",".ffffaaaaaaaaaahkkfafbako.",".nhdhhffdnnihhnnlllghbfmo.",".pjinjighiinihiiiihhkkgmo.",".iioohighihhhhhhhhgggffmt.",".mltokfffingfgffffffffkoo.",".oottmghjpnkffffffffbagom.",".ttttmmppnniihfdfkmmdafoo.",".ttttoomnnomiiiilotokhltt.",".ttttooooooommnnntttmmott.",".tssoooqrsssonpprtttoosst.","..qlmlllprolonppqrssorrr..","..lllllklqllllppqrqqqqqq..","...nllnpprqqqpppqrqrrqr...","....qqqrqrqqqnppprrrrr....",".....qnnnqqnplijprrqm.....","......hffnlfiffhprrm......","..........................",".........................."]},"alpine_dawn_machine":{"c":["#fad2bd","#e3bc9a","#baaaba","#ea976a","#b199b9","#8697c6","#e2855c","#ed7354","#df644f","#9d83a2","#ad6669","#d74f40","#bc5158","#9f4e5e","#bb393b","#913748","#73415a","#3c426f","#562a40","#1f213f"],"p":["..........................","........ffffffffff........","......eeeeeeeeffjjfj......",".....jkjjjejjjjjjjjqq.....","....ccccccccceceecccce....","...eeccccccccccccccccce...","..sqqpppppnnnnnqnnqnnqqp..","..iiiiiiiilllllliiiiiiii..",".aaaaaaaaaaaaaaaaaaaaaaaa.",".bbbbbebbddkjjkkkkkddbbbd.",".kmmopoppopppppoppppoonkd.",".ppooooooooololoooooloooo.",".ollliiillllllllllllollll.",".innhhhhhhhiilihmqnhqnhii.",".rrrkdddddghhhhmqrrqrrkhh.",".rrrqddaadddggnqnrrrrrrkg.",".rrqqpibdddigknknsrrqqqrq.",".qqqnomdggdghiimpqqqqsnqq.","..snnnphiididhhimnmmpsmm..","..ttsssmppismhhimmnnssmn..","...ttttstsqtspmmmnnnqsm...","....ttttttttsqqqnmmnqs....",".....rrrrttttsnkkhhdn.....","......ssrrrtttnmhmnq......","..........................",".........................."]},"sakura_valley_machine":{"c":["#fdefbc","#eee4c4","#ecd8bc","#d0dad4","#b2d2e4","#9bcced","#c0bcaf","#98c0db","#8abbeb","#7db2e9","#909775","#887d56","#68845f","#66773f","#5c6e48","#6d6242","#596340","#4b6038","#52503c","#38472c"],"p":["..........................","........iiiiiiijji........","......iiiiiiiiiiiiii......",".....fffffffffffffefi.....","....ffffffffffffffffff....","...effeffffffffffeeffff...","..eeegcdeeeeeeeedddefdce..","..deedcbbddddddddeddbacg..",".gccddddddbbbbbbbdbbccgcd.",".bdbbbbccbaaaaaaabbbbccbb.",".gccaaaaaaaaaaaaaaccaaaac.",".lcccgkgaaaaaaacggghgcccc.",".mmmmmkkkkgggccggggggggkk.",".rroookgkmkkkkgcbcgkmkkmm.",".rsmoooqommkkkgggkkmooomm.",".ttqpmorqookkggmmmkklmmmq.",".stssqsrrmlllmkkkkmmmmort.",".ttpppslkroonkkkkmronplrt.","..lpsqnkkolormmllnlklggs..","..llppsprnllnnkmnrkgnlnn..","...lllppqsrnnnnnnnnnnnn...","....lkkllppsqmsrrrrrrr....",".....plkklnrtrtttttrt.....","......pllrrrnorrrrtt......","..........................",".........................."]},"chocolate_land_machine":{"c":["#fed186","#f8b876","#e8a668","#da8f69","#ba903a","#cc7e64","#ca7a65","#c77262","#bf7062","#bf685a","#a0703f","#b86057","#a96044","#a05228","#88522a","#8a4321","#863c1b","#7c3a1b","#773216","#5d250e"],"p":["..........................","........jjjjjjjjjj........","......jiihhijjjjjiii......",".....hhhhhhhhhhhhhhii.....","....hhhhhhhhhhhhhhhhhg....","...ggfggggggffgggggfghg...","..gddggfgffffffffdfgfcdg..","..baabdfdabddddddddcaaad..",".ccbbbbdcccccccbacdbccccd.",".bbccbccccbbbbbbbbcccccbb.",".afaibbbbbbbaabbbbbbbcdaa.",".fnpspnmjbbaaaabbcdfnqrnd.",".prqqrrqrnmfcbdfmmnqprrrr.",".nnnmnssrrpmdemmmnnnnnpnn.",".prnnnsqqpnmmpnnnmppnmnqr.",".pssnpppppnrpmqpnqppqpsts.",".ssssrrsstppnmsrpsrsrstst.",".sqpqpprqkmnnnqprrpponnpq.","..rprqqrqnnpnnpmmspnpprr..","..srpqqssttsqpqppqrpqqqr..","...tttttssrqqqqsssttttt...","....ttsrqrrqqrsrqqqsst....",".....orrsrqssqqrrrsrr.....","......oookkonnkokkkk......","..........................",".........................."]},"cloud_sky_machine":{"c":["#eef7fc","#d2e8f9","#bdd8ef","#a2caf0","#7fbaf6","#67b2ff","#5daeff","#56a8ff","#4fa6ff","#44a0ff","#379bff","#2994ff","#2290ff","#208fff","#1f90ff","#1e90ff","#1e8fff","#1c8eff","#198dff","#158aff"],"p":["..........................","........qqqqqqqqqq........","......qqqqqqqqqqqqqq......",".....qqqqqqqqqqqqqqqq.....","....qqqqqqqqqqqqqqqqrk....","...rmqqqqqqqqqqqqqnnoif...","..ihisqqqqqqqqqqqqsmghgf..","..gghkoqqqqqqmqomnkgffgf..",".ighhjlrqqqqmtrstljiiihij.",".hhfgkmqqqqmtfbdkrsssnmll.",".jjjkkmrqqqqeaaabgsmmqrrr.",".nssssrqqoskaabcdfsttmqqq.",".qnnnnqqqqnmgcacekrfitqqq.",".tmqqqqqqmrshaabdedacjmmq.",".kqqqqqqmtjbcbbaaddbceptm.",".ftmnqqoskdaabbabbcdcdfgr.",".efssmnrkdbbcbbccbcddccdj.",".cdfktqqmrmkkhiefiijhklld.","..cbdiqqrqrsstssttsstssf..","..ffhjoqqqnoommnmmmomoms..","...ttsqqqqqqqqqqqqqqqos...","....moqqqqqqqqqqqqqqqq....",".....qqqqqqqqqqqqqqqq.....","......qqqqqqqqqqqqqq......","..........................",".........................."]}};
// PIC_ICON_PX end
for (const [id, d] of Object.entries(PIC_ICON_PX))
  HD_DECO[id] = (x, a) => {
    const { P } = a;
    HD_DECO.night_weather_machine(x, a);
    d.p.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== '.') P(3 + i, 1 + j, d.c[row.charCodeAt(i) - 97]);
    });
    // (owner: "wag mo lang lagyan ng itim na border") the globe's dark ring is covered with the picture's own edge
    // colours (the nearest pixel inside), so the picture fills the whole globe with no black line round it
    for (let j = 1; j < 25; j++)
      for (let i = 3; i < 30; i++) {
        const r = Math.hypot(i + 0.5 - 16, j + 0.5 - 14);
        if (r <= 11.5 || r > 12.6) continue;
        const k = 11 / r,
          ii = Math.round(16 + (i + 0.5 - 16) * k - 0.5) - 4,
          jj = Math.round(14 + (j + 0.5 - 14) * k - 0.5) - 2,
          ch = d.p[jj] && d.p[jj][ii];
        if (ch && ch !== '.') P(i, j, d.c[ch.charCodeAt(0) - 97]);
      }
  };
// (owner, Jan 1 2027: "etong beach, kapag nag-beach blast yan yung magiging background") a Beach Blast island with no
// weather machine on shows his beach sunset picture the Picture Machine way (art-source/background/pics/beach.png ->
// bg_beach(_hd).webp by picbg_cut.py); not a machine you can buy. gameplay/blast.js sets BEACH_BG_NOW.
const PIC_BEACH = { id: 'beach_world', pic: 'beach', wx: 'sunny' };
currentWeather = ((prev) =>
  function () {
    const w = prev();
    if (typeof BEACH_BG_NOW !== 'undefined' && BEACH_BG_NOW) {
      PIC_W = PIC_BEACH;
      CITY_W = true;
      return 'sunny';
    }
    return w;
  })(currentWeather);
// ---------- the Cloud Sky Machine's moving sky ----------
// A blue gradient, then two layers of the owner's clouds (assets/background/cloud_sky_<1-3>.webp, art-source/background/
// cloud_sky_cut.py) drifting LEFT at their own random speeds: far ones smaller, slower and see-through (CS_BACK), near
// ones big and solid (CS_FRONT). A cloud that leaves on the left comes back past the right edge as a new random one
// (picture, height, size, speed). Sized by the screen's height.
const CLOUD_SKY = { top: '#3a8cf0' }, // (one plain blue, owner: "i-blue mo lang yung bg, parang may gradient, iww"; was #1a66da -> #6cb6ff)
  // (owner: "pangit yung naka-opacity; gawin mo na lang kulay dark blue na naka-opacity, kasing-laki rin ng nasa harap,
  // wag sa taas, dun lang din sa pwesto nung nasa harap") the far ones: the same clouds filled dark blue (CS_TINT),
  // see-through, as big as the near ones and in the same band of the sky
  // (then "ibaba mo pa yung clouds, dapat laging nasa paanan, hindi lalagpas sa taas or above lang ng konti; pa-right
  // to left pero sobrang bagal") `y` = how much of a cloud rises above YOUR FEET (the rest is below them), and slow
  // (owner, later: "liitan mo ng konti; kapag bumagsak bumabalik yung clouds, tumataas kapag umapak sa iba; stay mo lang
  // sa pwesto niya na nag-a-animate pa-left; damihan mo; meron din sa pataas") the clouds now live in the WORLD: each
  // has a world spot (x, y = its bottom, world px) all the way up the sky, so they stay put whatever you do (like the
  // blocks), drifting left at their own slow speed and coming round again on the right. w = width in world px.
  // n = clouds per 100 tiles of world width (the whole height of the sky).
  CS_BACK = { n: 32, w: [300, 440], v: [1.5, 3], a: 0.5, tint: true }, // (the dark blue see-through ones, behind)
  CS_FRONT = { n: 32, w: [300, 440], v: [3, 6], a: 1 }, // (14 + 14 left a zoomed-in screen empty: "blue parin")
  CS_IMG = [1, 2, 3].map((n) => {
    const im = new Image();
    im.src = 'assets/background/cloud_sky_' + n + '.webp';
    return im;
  }),
  CS = { back: null, front: null, t: 0, tint: [], world: null },
  CS_TINT = '#3a68c8'; // (then "wala akong makita, i-blue mo pa": bluer and 78 %, was #1c3a7a at 42 %)
// a cloud picture filled with the dark blue (its shape kept), made once
function csTinted(n) {
  if (CS.tint[n]) return CS.tint[n];
  const im = CS_IMG[n],
    c = document.createElement('canvas');
  c.width = im.naturalWidth;
  c.height = im.naturalHeight;
  const x = c.getContext('2d');
  // (owner: "dapat yung pagka-silhouette, tanaw parin yung pagka-cloud niya ng konti") multiplied, not filled: the
  // cloud's own light and shade stay, just blue and darker; then cut back to the cloud's shape
  x.drawImage(im, 0, 0);
  x.globalCompositeOperation = 'multiply';
  x.fillStyle = CS_TINT;
  x.fillRect(0, 0, c.width, c.height);
  x.globalCompositeOperation = 'destination-in';
  x.drawImage(im, 0, 0);
  return (CS.tint[n] = c);
}
const csRnd = (a) => a[0] + Math.random() * (a[1] - a[0]);
// a cloud somewhere in the sky (anywhere = on start; else just past the world's right edge)
function csCloud(L, anywhere) {
  const WWp = WW * TS,
    top = 2 * TS, // (from near the top of the world)
    bot = WH * TS + 4 * TS; // ("dapat buong world meron clouds": all the way down, not only above the ground line)
  return { n: Math.floor(Math.random() * CS_IMG.length), w: csRnd(L.w), v: csRnd(L.v), y: top + Math.random() * (bot - top), x: anywhere ? Math.random() * (WWp + 600) - 300 : WWp + 100 + Math.random() * 300 };
}
function drawCloudSky() {
  if (!CS_IMG.every((im) => im.complete && im.naturalWidth)) return false;
  const W = cv.width,
    H = cv.height;
  g.fillStyle = CLOUD_SKY.top;
  g.fillRect(0, 0, W, H);
  if (!CS.back || CS.world !== worldName) {
    const per = ((WW * TS) / (100 * TS)) * (WH / (24 + 3)); // (more clouds for the taller band: the same density as before)
    CS.back = Array.from({ length: Math.round(CS_BACK.n * per) }, () => csCloud(CS_BACK, true));
    CS.front = Array.from({ length: Math.round(CS_FRONT.n * per) }, () => csCloud(CS_FRONT, true));
    CS.world = worldName;
    CS.t = now;
  }
  const dt = Math.min(0.1, Math.max(0, (now - CS.t) / 1000));
  CS.t = now;
  const sm = g.imageSmoothingEnabled,
    cx = typeof cam !== 'undefined' ? cam.x : 0,
    cy = typeof cam !== 'undefined' ? cam.y : 0;
  g.imageSmoothingEnabled = true;
  for (const [L, list] of [[CS_BACK, CS.back], [CS_FRONT, CS.front]]) {
    g.globalAlpha = L.a;
    for (let i = 0; i < list.length; i++) {
      const c = list[i],
        im = L.tint ? csTinted(c.n) : CS_IMG[c.n],
        w = c.w,
        h = (w * im.height) / im.width;
      c.x -= c.v * dt;
      if (c.x + w < -300) {
        list[i] = csCloud(L, false);
        continue;
      }
      const sx = (c.x - cx) * Z,
        sy = (c.y - h - cy) * Z;
      if (sx > W || sy > H || sx + w * Z < 0 || sy + h * Z < 0) continue; // (off the screen)
      g.drawImage(im, Math.round(sx), Math.round(sy), Math.round(w * Z), Math.round(h * Z));
    }
  }
  g.globalAlpha = 1;
  g.imageSmoothingEnabled = sm;
  return true;
}
const PIC_IMG = {};
function picImg(name) {
  const hd = typeof GFX === 'undefined' || GFX.res >= 1.5,
    get = (k) => {
      if (!PIC_IMG[k]) {
        PIC_IMG[k] = new Image();
        PIC_IMG[k].src = 'assets/background/bg_' + k + '.webp';
      }
      return PIC_IMG[k];
    },
    ok = (im) => im && im.complete && im.naturalWidth;
  const want = get(hd ? name + '_hd' : name);
  if (ok(want)) return want;
  return ok(PIC_IMG[name]) ? PIC_IMG[name] : ok(PIC_IMG[name + '_hd']) ? PIC_IMG[name + '_hd'] : null;
}
// (Jan 1 2027, later: "balik mo na lang sa dati, malag kasi": no machine has `vid` now, all are still pictures
// again; this stays in case a video comes back) (owner, Jan 1 2027: "papalitan neto [a video], pag patapos na mag-fade tapos babalik sa una para hindi halata yung
// pagka-ulit") a machine with `vid` plays assets/background/vid_<name>(_hd).mp4 on a loop instead of its still picture.
// The loop is baked into the file (art-source/background/picvid_cut.sh): Sakura Valley's last 2 s cross-fade into its
// first 2 s; Chocolate Land 1.5 s, City 2 s, Alpine Dawn's cross-fade is 1 s (its end looks unlike its start: a long mix looked broken; the owner
// didn't want it played backward either). Muted + playsinline so it may autoplay; the still picture
// shows until the video has a frame. It only plays while it is being drawn (paused 1.5 s after the machine is off).
// (owner, Jan 1 2027: "may na-corrupt kapag after fade, parang nag-glitch") a <video loop> hiccups when it jumps back
// to the start (the browser seeks, a frame repeats or goes missing). So each video has TWO players: the next one waits,
// paused and already showing its first frame, and takes over the moment the playing one reaches its end; the old one
// then goes back to the start and waits in turn. No seek ever happens on the one being drawn.
const PIC_VID = {};
function picVidEl(src) {
  const v = document.createElement('video');
  v.muted = true;
  v.defaultMuted = true;
  v.loop = false;
  v.playsInline = true;
  v.setAttribute('playsinline', '');
  v.setAttribute('muted', '');
  v.preload = 'auto';
  v.src = src;
  return v;
}
const picVidPlay = (v) => {
  if (!v.paused || v._starting) return;
  v._starting = true;
  const pr = v.play();
  if (pr && pr.then) pr.then(() => (v._starting = false), () => setTimeout(() => (v._starting = false), 1000));
  else v._starting = false;
};
const picVidReady = (v) => v.readyState >= 2 && v.videoWidth;
function picVid(name) {
  const k = typeof GFX === 'undefined' || GFX.res >= 1.5 ? name + '_hd' : name;
  let P = PIC_VID[k];
  if (!P) {
    const src = 'assets/background/vid_' + k + '.mp4';
    P = PIC_VID[k] = { els: [picVidEl(src), picVidEl(src)], cur: 0 };
  }
  P.usedAt = performance.now();
  const cur = P.els[P.cur],
    nxt = P.els[1 - P.cur];
  // the waiting player: paused on its first frame
  if (!nxt.paused && !nxt._starting) nxt.pause();
  if (nxt.paused && nxt.currentTime !== 0 && !nxt.seeking) nxt.currentTime = 0;
  const d = cur.duration;
  if (d && (cur.ended || cur.currentTime >= d - 0.034) && picVidReady(nxt) && !nxt.seeking) {
    P.cur = 1 - P.cur;
    picVidPlay(nxt);
    cur.pause();
    return nxt;
  }
  if (!cur.ended) picVidPlay(cur);
  return picVidReady(cur) ? cur : null;
}
setInterval(() => {
  const t = performance.now();
  for (const P of Object.values(PIC_VID)) if (t - (P.usedAt || 0) > 1500) for (const v of P.els) if (!v.paused) v.pause();
}, 500);
// (owner, Dec 30 2026: "gawin mo na lang kung paano ginawa sa Desert Machine, ganun na rin sa 4 machine") drawn like the
// Desert Machine's pictures (render.js drawBg): a backdrop layer sized to the screen (971 px tall at scale s, its
// bottom just under the ground line), sliding slowly with the camera (since changed: below).
const PIC_TALL = 1.35; // (a picture's height, x the screen's: room to slide up / down with the camera)
function drawPicBg(p) {
  if (p.anim === 'clouds' && drawCloudSky()) return;
  const im = (p.vid && picVid(p.vid)) || picImg(p.pic);
  if (!im) {
    g.fillStyle = p.wx === 'night' ? '#141428' : '#7a8ab8';
    g.fillRect(0, 0, cv.width, cv.height);
    return;
  }
  // (owner: "i-fix mo na lang yung bottom sa baba para di makita yung extension; kada talon sumusunod, pero kapag
  // na-reach yung tuktok, tyaka lang mapunta sa pinaka-tuktok ng image") the picture is a little taller than the
  // screen (PIC_TALL) and slides up / down slowly with the camera: with the camera at the bottom of the world its
  // bottom edge is on the screen's bottom, at the top of the world its top edge on the screen's top, in between in
  // proportion (each jump moves it a little). It always covers the whole screen: no stretched rows needed.
  // (owner: "try nga kung walang duplicate, pero isagad mo sa dulo") ONE copy, no repeats: left / right it slides
  // the same way as up / down: with the camera at the world's left edge the picture's left edge is on the screen's
  // left, at the right edge its right edge on the screen's right, in between in proportion
  const H = cv.height,
    W = cv.width,
    h = Math.max(H * PIC_TALL, ((W * PIC_TALL * 971) / 1620)),
    w = (h * 1620) / 971,
    camMax = Math.max(1, WH * TS - H / Z),
    camMaxX = Math.max(1, WW * TS - W / Z),
    t = Math.max(0, Math.min(1, cam.y / camMax)),
    tx = Math.max(0, Math.min(1, cam.x / camMaxX)),
    top = (H - h) * t,
    left = (W - w) * tx,
    sm = g.imageSmoothingEnabled;
  g.imageSmoothingEnabled = true;
  g.drawImage(im, Math.round(left), Math.round(top), Math.ceil(w), Math.ceil(h));
  g.imageSmoothingEnabled = sm;
}
// the night / sunny mountains (daynight.js drawAlpine) are not drawn while a Picture Machine runs: "drawn" is answered so
// the backdrop doesn't fall back to its old ridges either
drawAlpine = ((prev) =>
  function (x, look, ...a) {
    if (CITY_W && PIC_W && look === PIC_W.wx) return true;
    return prev(x, look, ...a);
  })(drawAlpine);
// (and a recoloured hills layer, if ever asked for, comes back null: drawBg skips it)
weatherLayer = ((prev) =>
  function (w, k) {
    if (CITY_W && (k === 'bg_far' || k === 'bg_big' || k === 'bg_mid' || k === 'bg_front')) return null;
    return prev(w, k);
  })(weatherLayer);
// the picture IS the backdrop: the usual one is not drawn at all (before daynight.js takes the backdrop's bright pixels
// for the glow); the world after it pixel-sharp, as groundhold.js does
drawBg = ((prev) =>
  function (...a) {
    if (!inWorld) return prev(...a);
    currentWeather(); // (sets CITY_W / PIC_W)
    if (!(CITY_W && PIC_W)) return prev(...a);
    drawPicBg(PIC_W);
    g.imageSmoothingEnabled = false;
  })(drawBg);
