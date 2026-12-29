// Name tag icons (owner, Dec 25 2026: "kapag subscriber ... blue yung bg circle tapos may check sa gitna, parang verified
// ... lagay mo sa tabi ng ign niya: flag, name, tapos verified ... yung flag pwede palitan ng badge like sa
// achievements, pwedeng palit-palit kung flag or badge").
// - VERIFIED: a subscriber's name tag ends with a blue circle and a white check. Yours: isSub() (subscriber.js); other
//   players: the server's player_subs (schema.sql), asked for the players around you once a minute.
// - BADGE: in Menu -> Profile -> FLAG you can pick one of YOUR unlocked achievement badges (achievements.js) instead of a
//   flag. Saved with the player (`tb`), sent to the others in the flag field as 'A:<achievement id>' (net.js accepts it
//   only for a real achievement id), drawn in the flag's place without the flag's dark box.
// A GM's tag keeps the turning GM letters there (gmbadge.js). Loaded after render/gmbadge.js.
// ===== tag icons =====
let myTagBadge = null; // an achievement id, or null = the flag
const tagBadgeOk = (c) => typeof c === 'string' && c.startsWith('A:') && typeof ACH !== 'undefined' && ACH.some((a) => a.id === c.slice(2));
// what goes in your flag slot: 'A:<id>' while the badge is still yours, else your flag
function tagSlotCode() {
  if (myTagBadge && typeof achGot !== 'undefined' && achGot[myTagBadge] && tagBadgeOk('A:' + myTagBadge)) return 'A:' + myTagBadge;
  return myFlag;
}

// ---------- subscribers around you ----------
const TAG_SUBS = new Set(); // lower-case names of other players who are subscribers
let tagSubAt = 0;
function tagSubPoll() {
  if (Date.now() - tagSubAt < 60000) return;
  tagSubAt = Date.now();
  try {
    if (!(Net.online && Net.sb && Net.remotes && Net.remotes.size)) return;
    const byId = new Map();
    for (const [id, r] of Net.remotes) if (r && r.name) byId.set(id, String(r.name).toLowerCase());
    Net.sb.rpc('player_subs', { p_ids: [...byId.keys()].slice(0, 60) }).then(({ data, error }) => {
      if (error || !Array.isArray(data)) return;
      TAG_SUBS.clear();
      for (const row of data) if (byId.has(row.id)) TAG_SUBS.add(byId.get(row.id));
    });
  } catch (e) {}
}
function tagSubName(n) {
  if (!n) return false;
  const l = String(n).toLowerCase();
  tagSubPoll();
  try {
    if (typeof playerName !== 'undefined' && l === String(playerName).toLowerCase()) return typeof isSub === 'function' && isSub();
  } catch (e) {}
  return TAG_SUBS.has(l);
}

// ---------- the pictures ----------
let TAG_CHECK = null;
// the verified mark: 12 x 12, a blue circle with a darker rim and a white check
function tagCheckPic() {
  if (TAG_CHECK) return TAG_CHECK;
  const c = document.createElement('canvas');
  c.width = c.height = 12;
  const x = c.getContext('2d');
  for (let j = 0; j < 12; j++)
    for (let i = 0; i < 12; i++) {
      const d = Math.hypot(i + 0.5 - 6, j + 0.5 - 6);
      if (d > 6) continue;
      x.fillStyle = d > 5 ? '#0b4f8a' : j < 4 && d < 4.2 ? '#4fb6ff' : '#1d9bf0';
      x.fillRect(i, j, 1, 1);
    }
  x.fillStyle = '#ffffff';
  for (const [i, j] of [[3, 6], [4, 7], [5, 8], [6, 7], [7, 6], [8, 5], [9, 4], [3, 5], [4, 6], [5, 7], [6, 6], [7, 5], [8, 4]]) x.fillRect(i, j, 1, 1);
  return (TAG_CHECK = c);
}
const tagAch = (code) => (tagBadgeOk(code) ? ACH.find((a) => a.id === code.slice(2)) : null);

// ---------- the tag ----------
const tagSizes = () => {
  const fh = Math.round(3.4 * Z);
  return { fh, bs: Math.round(fh * 1.35), vs: Math.round(fh * 1.15), gap: Math.round(1.3 * Z) };
};
const tagIsGM = (n) => typeof gmbName === 'function' && gmbName(n);
const tagInnerW = tagWidthOnly; // (the width without these icons: shadow.js + gmbadge.js)
drawNameTag = ((prev) =>
  function (name, x, y, flag, ...rest) {
    const sub = tagSubName(name),
      ach = !tagIsGM(name) ? tagAch(flag) : null;
    if (!sub && !ach) return prev(name, x, y, tagBadgeOk(flag) ? null : flag, ...rest);
    const { fh, bs, vs, gap } = tagSizes(),
      inFlag = ach || tagBadgeOk(flag) ? null : flag,
      inner = tagInnerW(name, inFlag),
      bw = ach ? bs + gap : 0,
      vw = sub ? vs + gap : 0,
      total = bw + inner + vw,
      left = x - total / 2,
      w = prev(name, left + bw + inner / 2, y, inFlag, ...rest);
    if (!w) return w;
    const mid = y - 0.3 * Z - fh / 2; // the flag's middle row
    g.save();
    g.imageSmoothingEnabled = false;
    if (ach) g.drawImage(achBadge(ach), Math.round(left), Math.round(mid - bs / 2), bs, bs);
    if (sub) g.drawImage(tagCheckPic(), Math.round(left + bw + inner + gap), Math.round(mid - vs / 2), vs, vs);
    g.restore();
    return total;
  })(drawNameTag);
tagWidthOnly = ((prev) =>
  function (name, flag) {
    const sub = tagSubName(name),
      ach = !tagIsGM(name) ? tagAch(flag) : null,
      { bs, vs, gap } = tagSizes();
    return (ach ? bs + gap : 0) + prev(name, ach || tagBadgeOk(flag) ? null : flag) + (sub ? vs + gap : 0);
  })(tagWidthOnly);

// ---------- saved with the player ----------
playerData = ((prev) =>
  function () {
    return Object.assign(prev(), { tb: myTagBadge || null });
  })(playerData);
applyPlayer = ((prev) =>
  function (p) {
    prev(p);
    myTagBadge = p && typeof p.tb === 'string' && tagBadgeOk('A:' + p.tb) ? p.tb : null;
  })(applyPlayer);
// a new account doesn't keep the last player's badge
signInOnline = ((prev) =>
  async function (...a) {
    myTagBadge = null;
    return prev(...a);
  })(signInOnline);

// ---------- Profile -> FLAG: flags, or one of your achievement badges ----------
openFlagPicker = function () {
  const got = typeof ACH !== 'undefined' ? ACH.filter((a) => achGot && achGot[a.id]) : [],
    cur = tagSlotCode(),
    nowName = tagBadgeOk(cur) ? tagAch(cur).name + ' (badge)' : flagName(cur);
  const body = dialog(
    'FLAG OR BADGE',
    `<p class="dtext">Shown at the left of your name. Now: <b>${esc(nowName)}</b></p>
     <div class="tagtabs"><button type="button" class="btn tagtab" data-t="f">FLAGS</button><button type="button" class="btn ghost tagtab" data-t="b">BADGES <span>${got.length}</span></button></div>
     <div class="flaggrid" id="fpGrid"></div>
     <div class="tagbadges" id="tbGrid" hidden>${
       got.length ? '' : '<p class="mnote">No achievement badges yet. Unlock some in Achievements (the badge button in your Profile).</p>'
     }</div>`,
    [{ label: 'Cancel', cls: 'ghost', run: () => {} }],
  );
  const done = () => {
    savePlayer();
    if (!$('menu').hidden && menuTab === 'profile') renderMenu();
  };
  flagGrid(body.querySelector('#fpGrid'), tagBadgeOk(cur) ? null : cur, (c) => {
    closeDialog();
    myFlag = c;
    myTagBadge = null;
    done();
  });
  const tb = body.querySelector('#tbGrid');
  for (const a of got) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tagbadge' + (cur === 'A:' + a.id ? ' on' : '');
    b.title = a.name;
    b.setAttribute('aria-label', a.name);
    const im = document.createElement('canvas');
    im.width = im.height = 64;
    im.getContext('2d').drawImage(achBadge(a), 0, 0);
    b.appendChild(im);
    b.onclick = () => {
      closeDialog();
      myTagBadge = a.id;
      done();
    };
    tb.appendChild(b);
  }
  const tabs = body.querySelectorAll('.tagtab'),
    show = (t) => {
      body.querySelector('#fpGrid').hidden = t !== 'f';
      tb.hidden = t !== 'b';
      tabs.forEach((x) => x.classList.toggle('ghost', x.dataset.t !== t));
    };
  tabs.forEach((x) => (x.onclick = () => show(x.dataset.t)));
  show(tagBadgeOk(cur) ? 'b' : 'f');
};
// the profile's FLAG button shows the badge when one is picked
profile = ((prev) =>
  function (el) {
    prev(el);
    const code = tagSlotCode(),
      a = tagAch(code),
      fb = el.querySelector('#pFlag'),
      h = el.querySelector('.pinfo h3');
    if (a && fb) {
      fb.innerHTML = '';
      const im = document.createElement('canvas');
      im.width = im.height = 64;
      im.getContext('2d').drawImage(achBadge(a), 0, 0);
      im.style.cssText = 'width:22px;height:22px;image-rendering:pixelated';
      fb.appendChild(im);
      fb.title = 'Your flag or badge';
    }
    if (h && typeof isSub === 'function' && isSub() && !h.querySelector('.tagcheck')) {
      const v = document.createElement('canvas');
      v.width = v.height = 12;
      v.className = 'tagcheck';
      v.getContext('2d').drawImage(tagCheckPic(), 0, 0);
      v.style.cssText = 'width:12px;height:12px;image-rendering:pixelated;margin-left:5px;vertical-align:middle';
      h.appendChild(v);
    }
  })(profile);
{
  const st = document.createElement('style');
  st.textContent = `.tagtabs{display:flex;gap:6px;margin:6px 0}.tagtabs .btn{flex:1;font-size:9px;padding:7px 4px}.tagtabs span{opacity:.75}
.tagbadges{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;max-height:46vh;overflow:auto;padding:2px}
.tagbadges .mnote{grid-column:1/-1}
.tagbadge{aspect-ratio:1;border-radius:6px;border:2px solid transparent;background:rgba(0,0,0,.25);padding:3px;cursor:pointer}
.tagbadge canvas{width:100%;height:100%;image-rendering:pixelated;display:block}
.tagbadge.on,.tagbadge:hover{border-color:var(--sun,#ffd23f)}`;
  document.head.appendChild(st);
}
