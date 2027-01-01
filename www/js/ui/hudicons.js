// HUD picture buttons (owner, Jan 1 2027: "yan add mo, gawin mong icon din ayon sa naming nila"): the owner's mic,
// shop, message and newspaper pictures become the Voice chat, Shop, Chat and News buttons, the picture itself as
// the button (no box, like the Balb Diary and the Emotes, guide.js / emotebtn.js). Pictures: assets/ui/hud_<name>.png
// (art-source/ui/hud_icons_cut.py). Then ("eto rin") his ticket for the Balb Pass button. Loaded after ui/balbpass.js
// (the last of those buttons to be made).
// ===== hud icons =====
const HUD_PIC = (name) => {
  const im = document.createElement('img');
  im.src = 'assets/ui/hud_' + name + '.png';
  im.alt = '';
  im.draggable = false;
  im.className = 'hudpic';
  return im;
};
{
  const swap = (id, name, keep) => {
    const b = document.getElementById(id);
    if (!b) return;
    // keep the badge (news: unread count; chat: none here) and anything marked `keep`
    for (const el of [...b.childNodes]) if (!(el.nodeType === 1 && el.matches && el.matches(keep || '.badge'))) el.remove();
    b.prepend(HUD_PIC(name));
    b.classList.add('hudpicbtn');
  };
  swap('shopBtn', 'shop');
  swap('chatIcon', 'message');
  swap('newsBtn', 'news');
  // the voice button redraws its picture when it turns on / off (voice.js vcBtnMark -> vcMicPic)
  vcMicPic = () => HUD_PIC('mic');
  swap('vcBtn', 'mic');
  swap('bpBtn', 'battlepass', '.soon'); // (its SOON tag stays)
  swap('stwBtn', 'gift', '.dot'); // ("yung sa 7 days login yan palit mo": the Starter Week gift; its red dot stays)
  const st = document.createElement('style');
  const ids = ['#shopBtn', '#chatIcon', '#newsBtn', '#vcBtn', '#bpBtn', '#stwBtn'];
  st.textContent =
    ids.join(',') + ',' + ids.map((i) => 'body.hbcol ' + i).join(',') + '{background:none !important;border:0 !important;box-shadow:none !important;outline:0}' +
    '.hudpicbtn img.hudpic{height:32px;width:auto;max-width:42px;image-rendering:pixelated;display:block;filter:drop-shadow(0 2px 0 rgba(0,0,0,.35))}' +
    '#vcBtn img.hudpic{height:34px}' +
    '.hudpicbtn:hover img.hudpic{filter:brightness(1.12) drop-shadow(0 2px 0 rgba(0,0,0,.35))}.hudpicbtn:active img.hudpic{transform:translateY(1px)}' +
    // voice ON: a pulsing red glow round the mic instead of the red box
    '#vcBtn.on{animation:none !important}#vcBtn.on img.hudpic{animation:hudMicOn 1.2s ease-in-out infinite}' +
    '@keyframes hudMicOn{0%,100%{filter:drop-shadow(0 0 2px #ff3b30) drop-shadow(0 0 2px #ff3b30)}50%{filter:drop-shadow(0 0 6px #ff3b30) drop-shadow(0 0 3px #ff8a80)}}' +
    '#vcBtn.busy img.hudpic{opacity:.6}';
  document.head.appendChild(st);
}
// (owner, Jan 1 2027: "eto [the Diary / News / Balb Pass row] ilagay mo na lang sa right side din, tapos yung mic
// itabi mo sa message icon; kung di kasya, bawasan mo yung width nung chat") the Voice mic goes into the top right row
// right after the Chat icon; the Diary, News, Starter Week gift and Balb Pass leave the row under the profile card and
// stack on the right under the Emotes face (#hudRightCol). The chat ticker at the top already keeps clear of the
// leftmost top-right button (hudcard.js gcLayout), so it just gets narrower.
{
  const chat = document.getElementById('chatIcon'),
    vc = document.getElementById('vcBtn'),
    emo = document.getElementById('emoBtn');
  if (chat && vc) chat.after(vc);
  if (emo && emo.parentElement) {
    const col = document.createElement('div');
    col.id = 'hudRightCol';
    emo.parentElement.appendChild(col);
    col.appendChild(emo);
    for (const id of ['guideBtn', 'newsBtn', 'stwBtn', 'bpBtn']) {
      const b = document.getElementById(id);
      if (b) col.appendChild(b);
    }
  }
  const st = document.createElement('style');
  st.textContent =
    '#vcBtn{position:relative !important;top:auto !important;right:auto !important;margin:0 !important}' +
    // (owner: "medyo layo-layo mo rin spacing nila") more room between the pictures, in the row and the column
    '.topr{gap:14px !important}' +
    '#hudRightCol{position:absolute;top:100%;right:0;margin-top:14px;display:flex;flex-direction:column;align-items:center;gap:14px}' +
    '#hudRightCol > button{position:relative !important;top:auto !important;right:auto !important;margin:0 !important;flex:none}' +
    '#hudRightCol #stwBtn[hidden]{display:none !important}' +
    '#hudLeft{display:none !important}' +
    // the Emotes list opens to the left of the column now
    '#emoPanel{right:52px !important;margin-top:8px !important}' +
    'body.landing #hudRightCol{display:none}';
  document.head.appendChild(st);
  if (typeof gcLayout === 'function') setTimeout(gcLayout, 0);
}

