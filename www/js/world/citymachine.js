// Picture Machines (owner, Dec 30 2026). Weather Machines whose backdrop is one of his paintings, drawn like the Desert
// Machine's backdrop (drawPicBg): "eto try mo itong apat, tapos yung sa city palit mo sa city, ikaw na bahala mag-naming". Like the other
// machines, one runs at a time and a punch switches it on / off (weather.js: isWeatherT, currentWeather; PIC_W says
// which one runs, CITY_W that one of them does). Each has a weather underneath for the rest of the game: the City and
// the Starry Sea are 'night' (its darkness and lights; at night the picture's lit windows glow, daynight.js), the
// Sunset Lake and the Alpine Dawn are 'sunny'.
// Pictures (art-source/background/picbg_cut.py, from his 6400 x 3456 paintings in art-source/background/pics/):
// assets/background/bg_<name>_hd.webp (3240 x 1942, Medium / High graphics) and bg_<name>.webp (1620 x 971, Low /
// Lowest); only the one the graphics setting wants is loaded, the small one stands in while the HD one loads.
// Blocks 580 (City Machine, since the 1st city backdrop), 581-585 (permanent; NEXT FREE BLOCK: 586). Shop WORLD tab,
// 10,000 gold each like the other machines. Loaded after world/weather.js and world/daynight.js.
const WEATHER_CITY = 580;
const PIC_BG = [
  { t: 580, id: 'city_weather_machine', name: 'City Machine', pic: 'city', vid: 'city', ground: 0.86, wx: 'night', fx: ['#3a4a7a', '#ffd870', '#c8d4ec'], desc: 'Place it in a world for a city at night: streets, shops and towers with lit windows under a stormy sky.' },
  { t: 581, id: 'starry_sea_machine', name: 'Starry Sea Machine', pic: 'starry_sea', ground: 0.82, wx: 'night', fx: ['#1c2440', '#e8a060', '#c8d0ec'], desc: 'Place it in a world for a starry night over the sea: towering clouds parting on a last glow of sunset.' },
  { t: 582, id: 'sunset_lake_machine', name: 'Sunset Lake Machine', pic: 'sunset_lake', vid: 'sunset_lake', ground: 0.8, wx: 'sunny', fx: ['#8a3a3a', '#ff9ac0', '#6ac0e0'], desc: 'Place it in a world for a lake at sunset: red pines, pink flowers and mountains mirrored in the water.' },
  { t: 583, id: 'alpine_dawn_machine', name: 'Alpine Dawn Machine', pic: 'alpine_dawn', vid: 'alpine_dawn', ground: 0.84, wx: 'sunny', fx: ['#e06040', '#ffc070', '#c8d0e8'], desc: 'Place it in a world for a blazing dawn over snowy peaks, dark pines and a still mountain lake.' },
  // (owner, Dec 30 2026: two more paintings, "yan gawin mo rin jan")
  { t: 584, id: 'sakura_valley_machine', name: 'Sakura Valley Machine', pic: 'sakura_valley', vid: 'sakura_valley', ground: 0.8, wx: 'sunny', fx: ['#f0a0c0', '#6aa050', '#bcd8f0'], desc: 'Place it in a world for a spring morning in a valley: cherry blossoms, a little shrine, tea fields and a snowy peak.' },
  { t: 585, id: 'chocolate_land_machine', name: 'Chocolate Land Machine', pic: 'chocolate_land', vid: 'chocolate_land', ground: 0.8, wx: 'sunny', fx: ['#6a3a20', '#e8b070', '#f0d8c0'], desc: 'Place it in a world for a land made of chocolate: a cocoa river, a candy castle, wafer towers and frosted peaks at sunset.' },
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
const PIC_ICON_PX = {"starry_sea_machine":{"c":["#f7ac89","#bc8b95","#967c91","#7a6782","#5c6187","#5c5774","#574f6c","#4e5274","#444f72","#414a69","#424767","#384763","#384061","#2f3f60","#2c3a5a","#2c3752","#283756","#273656","#2a3148","#24304a"],"p":["..........................","........ooqooqqnlr........","......nnqqqqonnnonno......",".....niehnmjonniliijo.....","....tpoheeedoohhkknotp....","...otttookhelohhjottttt...","..ptptppphehlnhehosttpto..","..ottrrmkjiqoonmlkmppttl..",".stttmklilonoonnijmkmnssl.",".lljmmjjihiiilieefhjhimjm.",".miheiheiedeeeieeedhhmomj.",".oljhheedeeeeeecceefhomhj.",".mjkjidcdcdceeccdfdcfiikf.",".hiomifdccdccccdcccefjmjf.",".jjgfgfddcccbbbbccddfgfek.",".kfddbbdbbaaabbccbbcbbdfh.",".fjeecbbbbbbaaaaaaabbdgfe.",".eggffccbaaaaaaaaaacfffgk.","..gkggkgdcbaaaaabdggggkk..","..kjhkkkjgfdbaacffffgggg..","...eefeedddddbcddddeeee...","....mlkjjjjhkgffhjllms....",".....nllljjjlggkjjijh.....","......lmmljjjkmkijll......","..........................",".........................."]},"sunset_lake_machine":{"c":["#dfcecc","#d7bbc2","#f0aa8f","#96aad4","#cf948c","#6995cc","#d8797c","#a27482","#717490","#3e7abb","#8f5766","#685765","#4e5460","#553a4d","#4f1f33","#254e72","#1f3b51","#14324a","#15223f","#22102e"],"p":["..........................","........jjjjffjjjf........","......fffffffffffffd......",".....ffffffffffffdddd.....","....fddddddddddddddddd....","...lkkihcdehddbbdddbbba...","..egghhgggghkggccabbaaah..","..ccabbabbccccccegccccgc..",".ecccaabaabaaabilkgaccaho.",".mhehhechpmihhmmlllhhbeln.",".pjimpighiimihiiiihhhkhkt.",".iiooiighihhhhhhhhgggggkt.",".kltoggggimgggggggccccgon.",".ootokghppmkgcccccggcceon.",".ttttonpppmlihcccknocacnn.",".ttttoonlnolliiilotokhltt.",".ttttoonnooonlpmntttonstt.",".tssonoqqstqonppqtttoosst.","..snnnnlqrnnnmppqrssoqrr..","..nnlnlklqnllkppqrrqqqrr..","...mlmmqqrqqqpppqrqrrrr...","....qqqqqrqqqnppqrrrrr....",".....qqmmrnmpmijprrqn.....","......hggmneigchprrn......","..........................",".........................."]},"alpine_dawn_machine":{"c":["#fad2bd","#e3bc9a","#baaaba","#ea976a","#b199b9","#8697c6","#e2855c","#ed7354","#df644f","#9d83a2","#ad6669","#d74f40","#bc5158","#9f4e5e","#bb393b","#913748","#73415a","#3c426f","#562a40","#1f213f"],"p":["..........................","........ffffffffff........","......eeeeeeeeffjjfj......",".....jkjjjejjjjjjjjqq.....","....ccccccccceceecccce....","...eeccccccccccccccccce...","..sqqpppppnnnnnqnnqnnqqp..","..iiiiiiiilllllliiiiiiii..",".aaaaaaaaaaaaaaaaaaaaaaaa.",".bbbbbebbddkjjkkkkkddbbbd.",".kmmopoppopppppoppppoonkd.",".ppooooooooololoooooloooo.",".ollliiillllllllllllollll.",".innhhhhhhhiilihmqnhqnhii.",".rrrkdddddghhhhmqrrqrrkhh.",".rrrqddaadddggnqnrrrrrrkg.",".rrqqpibdddigknknsrrqqqrq.",".qqqnomdggdghiimpqqqqsnqq.","..snnnphiididhhimnmmpsmm..","..ttsssmppismhhimmnnssmn..","...ttttstsqtspmmmnnnqsm...","....ttttttttsqqqnmmnqs....",".....rrrrttttsnkkhhdn.....","......ssrrrtttnmhmnq......","..........................",".........................."]},"sakura_valley_machine":{"c":["#fdefbc","#eee4c4","#ecd8bc","#d0dad4","#b2d2e4","#9bcced","#c0bcaf","#98c0db","#8abbeb","#7db2e9","#909775","#887d56","#68845f","#66773f","#5c6e48","#6d6242","#596340","#4b6038","#52503c","#38472c"],"p":["..........................","........iiiiiiijji........","......iiiiiiiiiiiiii......",".....fffffffffffffefi.....","....ffffffffffffffffff....","...effeffffffffffeeffff...","..eeegcdeeeeeeeedddefdce..","..deedcbbddddddddeddbacg..",".gccddddddbbbbbbbdbbccgcd.",".bdbbbbccbaaaaaaabbbbccbb.",".gccaaaaaaaaaaaaaaccaaaac.",".lcccgkgaaaaaaacggghgcccc.",".mmmmmkkkkgggccggggggggkk.",".rroookgkmkkkkgcbcgkmkkmm.",".rsmoooqommkkkgggkkmooomm.",".ttqpmorqookkggmmmkklmmmq.",".stssqsrrmlllmkkkkmmmmort.",".ttpppslkroonkkkkmronplrt.","..lpsqnkkolormmllnlklggs..","..llppsprnllnnkmnrkgnlnn..","...lllppqsrnnnnnnnnnnnn...","....lkkllppsqmsrrrrrrr....",".....plkklnrtrtttttrt.....","......pllrrrnorrrrtt......","..........................",".........................."]},"chocolate_land_machine":{"c":["#ffce80","#f8b66c","#f1a668","#dc8d60","#bf8c30","#cd7b60","#ce7a58","#c9725a","#c26c56","#aa703e","#b9604a","#a95f3e","#a04e1e","#895922","#88481f","#8c3f16","#873810","#7d3510","#752d0a","#5c1e03"],"p":["..........................","........iiiiiiiiii........","......iiiiiiiiiiiiii......",".....hhhhhhhhhhhhhhhh.....","....hhhhhhhhhhhhghhhhh....","...gffgfggffggggggfffhf...","..fcdhffgdfffffffdfffcdf..","..baabddcabddddddddcaaac..",".cccbbbdcccccccbacdcccccd.",".bccccccccbbbbbbbbcccccbb.",".bgbicbcbbbbaabbbbbbbcdaa.",".iorsomljbbbaabbbcdgmqsod.",".psqqqqqrmlecbdgllmrprrrr.",".mmmlmssrrpmgejlmmmmompmm.",".qqmmmsqqpmejmmmmloqmlmqr.",".psrppppppmqplpmmqppqprts.",".ssssrrsstppmlsrpsqsrstss.",".sqpqpprpjmmmmqprrpqoompq.","..rprpqrqlmpmmmmmrpmppqr..","..srpqqssstrppqooqqpqrpq..","...tstttssrqqqqssssttst...","....ttsrqqrqqrrrrrrsst....",".....orrssrssqrqrrssr.....","......nnnnnronnonnlj......","..........................",".........................."]}};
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
// (owner, Jan 1 2027: "papalitan neto [a video], pag patapos na mag-fade tapos babalik sa una para hindi halata yung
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
