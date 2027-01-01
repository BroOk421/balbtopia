// Emote button (owner, Nov 28 2026: "yung mga command na emotions ... lagay ka ng isang icon na parang modal, pag
// click lilitaw yung mga list ng icon ng emotions, pag click sa isa tyaka gagana ... sa baba ng menu mo ilagay, lagyan
// mo ng mga icons"): a button right UNDER the menu button (top right, inside `.topr` so it zooms with it); tapping it
// opens a small panel of the emotes (5 columns, owner), each a pixel icon + its name; tapping one does what its chat command does
// (social.js chatCommand: /nice, /love, /omg, /cry, /angry, /sleep, /dance, /troll; /facejoke removed Nov 28 2026) and closes the panel. The one
// going on now is outlined. Tap the button again / anywhere else = close. Icons painted here (`EMO_BTN_ICONS`, 13 x 13
// pixel maps, the faces on one round yellow face). Loaded after hudbtns.js (same opacity / corners settings).
// ===== emote button =====
const EMO_BTN_LIST = [
  ['nice', 'Thumbs Up'],
  ['love', 'Love'],
  ['omg', 'Wow'],
  ['cry', 'Cry'],
  ['angry', 'Angry'], // (Nov 28 2026)
  ['sleep', 'Sleep'],
  ['dance', 'Dance'],
  ['troll', 'Troll'],
];
// palette: o outline, y face, Y face shade, k dark, w white, r red, R dark red, p pink, b blue, B light blue, s skin,
// S skin shade, n navy, m tongue
const EMO_BTN_PAL = { o: '#3a2a10', y: '#ffd23f', Y: '#e0a820', k: '#2a1a10', w: '#ffffff', r: '#ff3b5c', R: '#a8102c', p: '#ff9db0', b: '#2f7fe0', B: '#9fd4ff', s: '#ffc9a0', S: '#d8946a', n: '#16305f', m: '#ff6f8a' };
const EMO_BTN_FACE = [
  '....ooooo....',
  '..ooyyyyyoo..',
  '.oyyyyyyyyyo.',
  '.oyyyyyyyyyo.',
  'oyyyyyyyyyyyo',
  'oyyyyyyyyyyyo',
  'oyyyyyyyyyyyo',
  'oyyyyyyyyyyyo',
  'oyyyyyyyyyyyo',
  '.oyyyyyyyyYo.',
  '.oYyyyyyyYYo.',
  '..ooYYYYYoo..',
  '....ooooo....',
];
// a face: the round face with these rows laid over it ('.' = keep the face)
const emoFace = (rows) => EMO_BTN_FACE.map((f, j) => [...f].map((ch, i) => (rows[j] && rows[j][i] && rows[j][i] !== '.' ? rows[j][i] : ch)).join(''));
const EMO_BTN_ICONS = {
  nice: [
    '.....oo......',
    '....osso.....',
    '....osso.....',
    '...ossso.....',
    '...osso......',
    'ooooossoooo..',
    'onnosssssSo..',
    'onnossssssoo.',
    'onnosssssSo..',
    'onnossssssoo.',
    'onnossssSSo..',
    'ooooooooooo..',
    '.............',
  ],
  love: [
    '.............',
    '..ooo...ooo..',
    '.orrro.orrro.',
    'orwwrrorrrrro',
    'orwrrrrrrrrro',
    'orrrrrrrrrrro',
    'orrrrrrrrrrRo',
    '.orrrrrrrrRo.',
    '..orrrrrrRo..',
    '...orrrrRo...',
    '....orrRo....',
    '.....oRo.....',
    '......o......',
  ],
  omg: emoFace([
    '',
    '',
    '..kk.....kk..',
    '.............',
    '...ww...ww...',
    '...wk...wk...',
    '...kk...kk...',
    '',
    '.....kkk.....',
    '....kRRRk....',
    '.....kkk.....',
  ]),
  cry: emoFace([
    '',
    '',
    '',
    '..kk.....kk..',
    '...kk...kk...',
    '...B.....B...',
    '...B.....B...',
    '..B..kkk..B..',
    '..B.k...k.B..',
    '',
  ]),
  angry: emoFace([
    '',
    '',
    '..kk.....kk..',
    '...kk...kk...',
    '....k...k....',
    '...wk...kw...',
    '...kk...kk...',
    '',
    '....kkkkk....',
    '...k.....k...',
  ]).map((r, j) => (j > 0 && j < 12 ? r.replace(/y/g, j < 6 ? 'r' : 'y') : r)),
  sleep: [
    '.....BBBBBBB.',
    '.....BBBBBBB.',
    '.........BB..',
    '........BB...',
    '.......BB....',
    '.....BBBBBBB.',
    '.....BBBBBBB.',
    '.............',
    'BBBBB........',
    '...B.........',
    '..B..........',
    '.B...........',
    'BBBBB........',
  ],
  dance: [
    '.....oooooo..',
    '.....obbbbbo.',
    '.....oboooBo.',
    '.....oo...bo.',
    '.....bo...bo.',
    '.....bo...bo.',
    '.....bo...bo.',
    '..ooobo.ooobo',
    '.obbbbooobbbo',
    'obBbbbo.obbbo',
    'obbbbbo.oooo.',
    '.ooooo.......',
    '.............',
  ],
  facejoke: emoFace([
    '',
    '..www........',
    '.wwkkw..ww...',
    '.wkkkw..kk...',
    '.wwkkw.......',
    '..www........',
    '',
    '...kkkkkkk...',
    '....kmmmk....',
    '.....mmm.....',
  ]),
  troll: emoFace([
    '',
    '',
    '..kkk...kkk..',
    '...wk...wk...',
    '',
    '.kkkkkkkkkkk.',
    '.kwwwwwwwwwk.',
    '.kwkwkwkwkwk.',
    '..kwwwwwwwk..',
    '...kkkkkkk...',
  ]),
};
function emoBtnIcon(k, s) {
  const c = document.createElement('canvas'),
    m = EMO_BTN_ICONS[k];
  c.width = c.height = 13 * s;
  const x = c.getContext('2d');
  m.forEach((row, j) =>
    [...row].forEach((ch, i) => {
      if (ch === '.' || !EMO_BTN_PAL[ch]) return;
      x.fillStyle = EMO_BTN_PAL[ch];
      x.fillRect(i * s, j * s, s, s);
    }),
  );
  return c;
}
{
  const st = document.createElement('style');
  st.textContent =
    '#emoBtn{position:absolute;top:100%;right:0;margin-top:8px;width:38px;height:38px;padding:0;display:grid;place-content:center;cursor:pointer;' +
    'background:linear-gradient(var(--b-dim-top,#1d3a78),var(--b-dim-bot,#132a5a));border:2px solid var(--b-edge,#0a1530);border-radius:var(--hbRad,6px);' +
    'box-shadow:inset 0 -2px 0 rgba(0,0,0,.26);opacity:var(--hbOp,1)}' +
    'body.hbcol #emoBtn{background:var(--hbCol) !important}' +
    '#emoBtn canvas{width:26px;height:26px;image-rendering:pixelated;display:block}' +
    '#emoBtn.on{outline:2px solid var(--sun,#ffd23f);outline-offset:1px}' +
    '#emoBtn,body.hbcol #emoBtn{background:none !important;border:0 !important;box-shadow:none !important}' +
    '#emoBtn img,#emoBtn canvas.emoface{width:32px;height:auto;image-rendering:pixelated;display:block;filter:drop-shadow(0 2px 0 rgba(0,0,0,.35))}' +
    '#emoBtn:hover canvas.emoface{filter:brightness(1.12) drop-shadow(0 2px 0 rgba(0,0,0,.35))}#emoBtn.on{outline:0}#emoBtn.on canvas.emoface{filter:drop-shadow(0 0 3px var(--sun,#ffd23f))}' +
    '#emoPanel{position:absolute;top:100%;right:0;margin-top:54px;z-index:30;display:grid;grid-template-columns:repeat(5,58px);gap:6px;padding:10px;' +
    'background:rgba(10,21,48,.94);border:2px solid var(--b-edge,#0a1530);border-radius:10px;box-shadow:0 6px 18px rgba(0,0,0,.45)}' +
    '#emoPanel[hidden]{display:none}' +
    '#emoPanel h3{grid-column:1/-1;margin:0 0 2px;font-family:var(--pixel,monospace);font-size:8px;color:var(--sun,#ffd23f);letter-spacing:1px}' +
    '#emoPanel button{display:flex;flex-direction:column;align-items:center;gap:4px;padding:6px 2px 5px;cursor:pointer;color:#fff;' +
    'background:linear-gradient(var(--b-dim-top,#1d3a78),var(--b-dim-bot,#132a5a));border:2px solid var(--b-edge,#0a1530);border-radius:8px;font-family:var(--pixel,monospace);font-size:6px}' +
    '#emoPanel button:hover{filter:brightness(1.2)}' +
    '#emoPanel button[aria-pressed="true"]{border-color:var(--sun,#ffd23f)}' +
    '#emoPanel canvas{width:32px;height:32px;image-rendering:pixelated;display:block}' +
    '#emoPanel canvas.emohead{width:44px !important;height:36px !important;image-rendering:auto !important}' +
    '#emoPanel canvas.emoface{width:44px;height:40px;image-rendering:pixelated;display:block;filter:drop-shadow(0 2px 0 rgba(0,0,0,.35))}' +
    // (owner: "wag mo na lagyan ng button, parang sa emojis lang") the faces sit on the panel with no box round each
    '#emoPanel button{background:none !important;border:0 !important;box-shadow:none !important;padding:2px 0 !important}' +
    '#emoPanel button:hover canvas.emoface{filter:brightness(1.12) drop-shadow(0 2px 0 rgba(0,0,0,.35))}' +
    '#emoPanel button[aria-pressed="true"] canvas.emoface{filter:drop-shadow(0 0 3px var(--sun,#ffd23f)) drop-shadow(0 0 2px var(--sun,#ffd23f))}' +
    'body.landing #emoBtn,body.landing #emoPanel,body.rvbrun #emoPanel{display:none !important}';
  document.head.appendChild(st);
}
const EMO_BTN = document.createElement('button'),
  EMO_PANEL = document.createElement('div');
EMO_BTN.id = 'emoBtn';
EMO_BTN.type = 'button';
EMO_BTN.title = 'Emotes';
EMO_BTN.setAttribute('aria-label', 'Emotes');
EMO_BTN.setAttribute('aria-expanded', 'false');
// (owner, Jan 1 2027: "palitan mo yung emojis icon", his face picture, the picture itself as the button like the Balb
// Diary: art-source/ui/hud_icons_cut.py -> assets/ui/hud_emotes.png)
// (then "yung sa face, i-ayon mo yung kulay ng player") the face takes YOUR skin colour (emoSkinPic): the button's
// and every face in the list, redrawn when the list opens / your skin changes
const EMO_SKIN_SRC = ['#ffb49f', '#eda096', '#e9a09a', '#dc8d86', '#c1766a', '#bb7075'],
  EMO_SKIN_REF = [0xed, 0xa0, 0x96], // the face's main colour, matched to FACE_COLOR[skin][0]
  EMO_PICS = {};
function emoPicLoad(src) {
  if (EMO_PICS[src]) return EMO_PICS[src];
  const im = new Image();
  im.src = src;
  im.onload = () => emoSkinRefresh(true);
  return (EMO_PICS[src] = im);
}
const EMO_SKIN_SET = new Set(EMO_SKIN_SRC.map((h) => parseInt(h.slice(1), 16)));
function emoSkinPic(src, c) {
  const im = emoPicLoad(src);
  if (!im.complete || !im.naturalWidth) return c;
  c.width = im.naturalWidth;
  c.height = im.naturalHeight;
  const x = c.getContext('2d');
  x.clearRect(0, 0, c.width, c.height);
  x.drawImage(im, 0, 0);
  const sk = (typeof FACE_COLOR !== 'undefined' && FACE_COLOR[typeof skin !== 'undefined' ? skin : 'porcelain']) || null;
  if (!sk) return c;
  const t = [1, 3, 5].map((k) => parseInt(sk[0].slice(k, k + 2), 16)),
    d = x.getImageData(0, 0, c.width, c.height),
    p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    if (!p[i + 3] || !EMO_SKIN_SET.has((p[i] << 16) | (p[i + 1] << 8) | p[i + 2])) continue;
    for (let n = 0; n < 3; n++) p[i + n] = Math.max(0, Math.min(255, Math.round((t[n] * p[i + n]) / EMO_SKIN_REF[n])));
  }
  x.putImageData(d, 0, 0);
  return c;
}
let EMO_SKIN_NOW = null;
function emoSkinRefresh(force) {
  const sNow = typeof skin !== 'undefined' ? skin : '';
  if (!force && sNow === EMO_SKIN_NOW) return;
  EMO_SKIN_NOW = sNow;
  for (const c of document.querySelectorAll('#emoBtn canvas.emoface,#emoPanel canvas.emoface')) if (!c.dataset.k || !emoHeadPic(c.dataset.k, c)) emoSkinPic(c.dataset.src, c);
}
function emoFaceCanvas(src) {
  const c = document.createElement('canvas');
  c.className = 'emoface';
  c.dataset.src = src;
  return emoSkinPic(src, c);
}
EMO_BTN.appendChild(emoFaceCanvas('assets/ui/hud_emotes.png'));
// (then "yung itsura din sana, kung ano yung mukha nila kapag nag-thumbs up or love, yung mismong ulo lang") each face in
// the list is YOUR character's head exactly as the emote shows it in the world: your skin's standing picture
// (idle_open) cut at the neck, with that emote's face picture over it (blockybody.js blockyImg(skin, 'expr_...');
// Love adds its heart eyes, emotes.js LOVE_EYES / loveEyeBoxes). Until those have loaded, the drawn face above.
const EMO_EXPR = { nice: 'expr_nice', love: 'expr_love', omg: 'expr_omg', cry: 'expr_cry_05', angry: 'expr_angry', sleep: 'expr_sleep', dance: 'expr_nice', troll: 'expr_troll' },
  EMO_HEAD = { top: 46, h: 96 }; // the head in the 118 x 215 character picture
function emoHeadPic(k, c) {
  const sk = typeof skin !== 'undefined' ? skin : 'porcelain',
    base = IMG['skin_' + sk + '_open'],
    ex = typeof blockyImg === 'function' ? blockyImg(sk, EMO_EXPR[k]) || blockyImg('porcelain', EMO_EXPR[k]) : null;
  if (!base || !base.naturalWidth || !ex) return false;
  c.width = base.naturalWidth;
  c.height = EMO_HEAD.h;
  const x = c.getContext('2d');
  x.clearRect(0, 0, c.width, c.height);
  x.imageSmoothingEnabled = false;
  x.drawImage(base, 0, -EMO_HEAD.top);
  x.drawImage(ex, 0, -EMO_HEAD.top);
  if (k === 'love' && typeof loveEyeBoxes === 'function' && typeof LOVE_EYES !== 'undefined' && LOVE_EYES.naturalWidth) {
    const hb = loveEyeBoxes();
    if (hb) for (const [x0, y0, w, h] of hb) x.drawImage(LOVE_EYES, x0, y0, w, h, x0, y0 - EMO_HEAD.top, w, h);
  }
  c.classList.add('emohead');
  return true;
}
function emoHeadCanvas(k) {
  const c = emoFaceCanvas('assets/ui/emote_' + k + '.png');
  c.dataset.k = k;
  emoHeadPic(k, c);
  return c;
}
function emoHeadRefresh() {
  for (const c of EMO_PANEL.querySelectorAll('canvas[data-k]')) emoHeadPic(c.dataset.k, c);
}
setInterval(() => emoSkinRefresh(!!document.querySelector('#emoPanel canvas[data-k]:not(.emohead)')), 1500); // (also until the heads have loaded)
EMO_PANEL.id = 'emoPanel';
EMO_PANEL.hidden = true;
EMO_PANEL.setAttribute('role', 'menu');
EMO_PANEL.innerHTML = '<h3>EMOTES</h3>';
for (const [k, name] of EMO_BTN_LIST) {
  const b = document.createElement('button');
  b.type = 'button';
  b.dataset.emo = k;
  b.title = name + ' (/' + k + ')';
  b.setAttribute('role', 'menuitem');
  // (owner, Jan 1 2027: "parang yung sa emojis icon, yung mukha lang, tapos may text sa baba") his Emotes face with
  // each emote's eyes / brows / mouth (art-source/ui/emote_faces.py -> assets/ui/emote_<k>.png), the name under it
  b.appendChild(emoHeadCanvas(k));
  b.appendChild(document.createTextNode(name.toUpperCase()));
  EMO_PANEL.appendChild(b);
}
{
  const topr = document.querySelector('.topr');
  (topr || $('wrap')).appendChild(EMO_BTN);
  (topr || $('wrap')).appendChild(EMO_PANEL);
}
// which emote is going on now (outlined in the panel)
function emoBtnActive(k) {
  if (k === 'dance') return !!P.dance;
  if (k === 'troll') return P.jokeUntil > now && P.jokeKind === 'troll';
  return !!(P.emo && P.emo.k === k);
}
function emoBtnMark() {
  for (const b of EMO_PANEL.querySelectorAll('[data-emo]')) b.setAttribute('aria-pressed', String(emoBtnActive(b.dataset.emo)));
}
function emoPanelShow(on) {
  EMO_PANEL.hidden = !on;
  EMO_BTN.classList.toggle('on', on);
  EMO_BTN.setAttribute('aria-expanded', String(on));
  if (on) emoBtnMark(), emoSkinRefresh(true);
}
EMO_BTN.onclick = (e) => {
  e.stopPropagation();
  emoPanelShow(EMO_PANEL.hidden);
  EMO_BTN.blur(); // (so Space / Enter go to the game, not this button)
};
EMO_PANEL.onclick = (e) => {
  e.stopPropagation();
  const b = e.target.closest('[data-emo]');
  if (!b) return;
  b.blur();
  if (typeof chatCommand === 'function') chatCommand('/' + b.dataset.emo);
  emoPanelShow(false);
};
// tapping anywhere else closes it
document.addEventListener('pointerdown', (e) => {
  if (!EMO_PANEL.hidden && !EMO_PANEL.contains(e.target) && !EMO_BTN.contains(e.target)) emoPanelShow(false);
});
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !EMO_PANEL.hidden) emoPanelShow(false);
});
