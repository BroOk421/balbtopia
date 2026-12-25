// VIP badge (owner, Dec 26 2026: "gawa ka rin pala VIP same sa GM badge, gawan mo yan sa badge achievement, para naman
// yan sa mga supporters ng laro like na nag totopup, pero dapat ... 10 top up para makakuha ng vip badge").
// - A player with 10 or more top-ups (schema.sql VIP: `topups`, my_vip / player_vips / gm_topup) is a VIP. Top up isn't
//   open yet, so a GM writes them for now: /topup NAME [note] adds one, /untopup NAME takes the last one back.
// - A VIP can pick "VIP" in Menu -> Profile -> FLAG -> BADGES (first in the list; locked with the count until 10). Then
//   the flag slot shows the letters V I P, gold, each turning on its own with its thickness showing, like the GM's
//   (gmbadge.js letters). Saved with the player (`vipb`), sent as the flag 'VIP'; others only draw it when the
//   server says that player really is a VIP (player_vips, asked once a minute for the players around you).
// Loaded after render/tagicons.js.
// ===== VIP badge =====
const Vip = { n: 0, need: 10, at: 0 };
let myVipShow = false; // the VIP letters picked for the flag slot
const vipOn = () => Vip.n >= Vip.need;
function vipRefresh(force) {
  if (!force && Date.now() - Vip.at < 300000) return Promise.resolve();
  Vip.at = Date.now();
  try {
    if (!(Net.online && Net.sb && Net.me)) return Promise.resolve();
    return Net.sb.rpc('my_vip').then(({ data, error }) => {
      if (error || !data) return;
      Vip.n = data.n | 0;
      Vip.need = data.need | 0 || 10;
    });
  } catch (e) {
    return Promise.resolve();
  }
}
// VIPs around you
const VIP_NAMES = new Set();
let vipPollAt = 0;
function vipPoll() {
  if (Date.now() - vipPollAt < 60000) return;
  vipPollAt = Date.now();
  vipRefresh();
  try {
    if (!(Net.online && Net.sb && Net.remotes && Net.remotes.size)) return;
    const byId = new Map();
    for (const [id, r] of Net.remotes) if (r && r.name) byId.set(id, String(r.name).toLowerCase());
    Net.sb.rpc('player_vips', { p_ids: [...byId.keys()].slice(0, 60) }).then(({ data, error }) => {
      if (error || !Array.isArray(data)) return;
      VIP_NAMES.clear();
      for (const row of data) if (byId.has(row.id)) VIP_NAMES.add(byId.get(row.id));
    });
  } catch (e) {}
}
function vipName(n) {
  if (!n) return false;
  const l = String(n).toLowerCase();
  vipPoll();
  try {
    if (typeof playerName !== 'undefined' && l === String(playerName).toLowerCase()) return vipOn();
  } catch (e) {}
  return VIP_NAMES.has(l);
}
// your flag slot: VIP when picked and still a VIP
tagSlotCode = ((prev) =>
  function () {
    return myVipShow && vipOn() ? 'VIP' : prev();
  })(tagSlotCode);

// ---------- drawing ----------
const vipSlot = () => {
  const fh = Math.round(3.4 * Z);
  return { fh, fw: Math.round(fh * 3.1), gap: Math.round(1.6 * Z) };
};
// (owner, Dec 26 2026: "lagyan mo ng kumikinang yung vip, gaya sa pickaxe na gold, pero maliit lang, di masyado
// mabilis yung pag taas tyaka yung pag litaw") small gold twinkles (pickglint.js picture) on the letters: 3 per tag,
// each on its own slow random timer, rising slowly, turning and fading. Kept per name, placed relative to the slot,
// so they move with the tag.
const VIP_GLINT = { slots: 3, wait: [1100, 2600], life: [1300, 1900], rise: [3, 6], size: [3.5, 5.5] };
const vipGlints = new Map(); // name -> { at: [next time per slot], list: [{ u, v (0..1 in the slot), t, life, rise, s, spin }] }
function vipGlintDraw(name, fx, fy, fw, fh) {
  if (typeof pgPic !== 'function') return;
  const now = performance.now(),
    key = String(name).toLowerCase(),
    R = (a) => a[0] + Math.random() * (a[1] - a[0]);
  let st = vipGlints.get(key);
  if (!st) vipGlints.set(key, (st = { at: Array.from({ length: VIP_GLINT.slots }, () => now + R([300, VIP_GLINT.wait[1]])), list: [] }));
  st.seen = now;
  for (let k = 0; k < VIP_GLINT.slots; k++)
    if (now >= st.at[k]) {
      st.at[k] = now + R(VIP_GLINT.wait);
      st.list.push({ u: Math.random(), v: 0.15 + Math.random() * 0.75, t: now, life: R(VIP_GLINT.life), rise: R(VIP_GLINT.rise), s: R(VIP_GLINT.size), spin: (Math.random() < 0.5 ? -1 : 1) * R([0.6, 1.1]) });
    }
  g.save();
  g.globalCompositeOperation = 'lighter';
  const base = g.getTransform(),
    pic = pgPic('golden_pickaxe');
  for (let n = st.list.length - 1; n >= 0; n--) {
    const q = st.list[n],
      e = (now - q.t) / q.life;
    if (e >= 1) {
      st.list.splice(n, 1);
      continue;
    }
    const grow = e < 0.25 ? e / 0.25 : 1 - (e - 0.25) * 0.5,
      s = q.s * Z * Math.max(0.1, grow);
    g.globalAlpha = Math.max(0, e < 0.2 ? e / 0.2 : 1 - (e - 0.2) / 0.8);
    g.translate(fx + q.u * fw, fy + q.v * fh - q.rise * Z * e);
    g.rotate(q.spin * Math.PI * 2 * e);
    g.drawImage(pic, -s / 2, -s / 2, s, s);
    g.setTransform(base);
  }
  g.restore();
  if (vipGlints.size > 40) for (const [k2, v] of vipGlints) if (now - v.seen > 5000) vipGlints.delete(k2);
}
// the three turning letters in the slot (fx, fy, fw, fh), the same way as the GM's
function vipDraw(fx, fy, fw, fh, name) {
  const t = performance.now() / 1000,
    lh = Math.round(fh * 1.25),
    lw = Math.round((lh * 7) / 9),
    y0 = Math.round(fy + fh - lh + Math.max(1, Math.round(0.2 * Z))),
    step = fw / 3;
  g.save();
  g.imageSmoothingEnabled = false;
  ['V', 'I', 'P'].forEach((ch, n) => {
    const a = t * 2.4 - n * 0.7,
      co = Math.cos(a),
      si = Math.sin(a),
      w = Math.max(1, Math.round(lw * Math.abs(co))),
      depth = Math.round(lw * 0.3 * Math.abs(si)),
      cx = fx + step * n + step / 2,
      bob = Math.round(Math.sin(t * 3 - n * 1.2) * 0.35 * Z),
      left = Math.round(cx - w / 2),
      dir = si >= 0 ? 1 : -1;
    for (let d = depth; d >= 1; d--) g.drawImage(gmbLetter(ch, true), left - dir * d, y0 + bob, w, lh);
    g.drawImage(gmbLetter(ch, false), left, y0 + bob, w, lh);
    if (co < 0) {
      g.globalAlpha = 0.25;
      g.drawImage(gmbLetter(ch, true), left, y0 + bob, w, lh);
      g.globalAlpha = 1;
    }
  });
  g.restore();
  if (name) vipGlintDraw(name, fx, fy, fw, fh);
}
const vipInnerW = tagWidthOnly; // (the width without the VIP slot: shadow.js + gmbadge.js + tagicons.js)
drawNameTag = ((prev) =>
  function (name, x, y, flag, ...rest) {
    if (flag !== 'VIP') return prev(name, x, y, flag, ...rest);
    if (!vipName(name) || (typeof gmbName === 'function' && gmbName(name))) return prev(name, x, y, null, ...rest);
    const { fh, fw, gap } = vipSlot(),
      inner = vipInnerW(name, null),
      total = fw + gap + inner,
      left = x - total / 2,
      w = prev(name, left + fw + gap + inner / 2, y, null, ...rest);
    if (!w) return w;
    vipDraw(Math.round(left), Math.round(y - 0.3 * Z - fh), fw, fh, name);
    return total;
  })(drawNameTag);
tagWidthOnly = ((prev) =>
  function (name, flag) {
    if (flag !== 'VIP') return prev(name, flag);
    if (!vipName(name) || (typeof gmbName === 'function' && gmbName(name))) return prev(name, null);
    const { fw, gap } = vipSlot();
    return fw + gap + prev(name, null);
  })(tagWidthOnly);

// ---------- saved with the player ----------
playerData = ((prev) =>
  function () {
    return Object.assign(prev(), { vipb: myVipShow ? 1 : 0 });
  })(playerData);
applyPlayer = ((prev) =>
  function (p) {
    prev(p);
    myVipShow = !!(p && p.vipb);
  })(applyPlayer);
signInOnline = ((prev) =>
  async function (...a) {
    myVipShow = false;
    Vip.n = 0;
    Vip.at = 0;
    const r = await prev(...a);
    vipRefresh(true);
    return r;
  })(signInOnline);

// ---------- the picker: VIP first in BADGES ----------
// a small picture of the three letters (for the picker and the profile button)
function vipPic(px = 64) {
  const c = document.createElement('canvas');
  c.width = c.height = px;
  const x = c.getContext('2d'),
    lh = Math.round(px * 0.38),
    lw = Math.round((lh * 7) / 9),
    gapx = Math.round(px * 0.03),
    x0 = Math.round((px - (lw * 3 + gapx * 2)) / 2);
  x.imageSmoothingEnabled = false;
  ['V', 'I', 'P'].forEach((ch, n) => x.drawImage(gmbLetter(ch, false), x0 + n * (lw + gapx), Math.round((px - lh) / 2), lw, lh));
  return c;
}
openFlagPicker = ((prev) =>
  function () {
    prev();
    vipRefresh(true);
    const body = $('dlgBody'),
      tb = body && body.querySelector('#tbGrid');
    if (!tb) return;
    const now = body.querySelector('.dtext b');
    if (now && myVipShow && vipOn()) now.textContent = 'VIP (badge)';
    // picking a flag or another badge turns the VIP letters off
    body.querySelectorAll('#fpGrid, #tbGrid').forEach((box) =>
      box.addEventListener('click', (e) => {
        if (e.target.closest('.vipbtn') || !e.target.closest('button')) return;
        myVipShow = false;
        savePlayer();
      }),
    );
    const note = tb.querySelector('.mnote');
    if (note && vipOn()) note.remove();
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tagbadge vipbtn' + (myVipShow && vipOn() ? ' on' : '') + (vipOn() ? '' : ' locked');
    b.title = vipOn() ? 'VIP' : 'VIP: ' + Vip.need + ' top-ups needed (you have ' + Vip.n + ')';
    b.setAttribute('aria-label', b.title);
    b.appendChild(vipPic());
    if (!vipOn()) {
      const s = document.createElement('small');
      s.textContent = Vip.n + '/' + Vip.need;
      b.appendChild(s);
    }
    b.onclick = () => {
      if (!vipOn()) return toast('VIP: ' + Vip.need + ' top-ups needed (you have ' + Vip.n + ')');
      closeDialog();
      myVipShow = true;
      savePlayer();
      if (!$('menu').hidden && menuTab === 'profile') renderMenu();
    };
    tb.prepend(b);
    // the BADGES tab count includes VIP when it's yours
    const tab = body.querySelector('.tagtab[data-t=b] span');
    if (tab && vipOn()) tab.textContent = String((+tab.textContent || 0) + 1);
    if (myVipShow && vipOn()) body.querySelector('.tagtab[data-t=b]').click();
  })(openFlagPicker);
profile = ((prev) =>
  function (el) {
    prev(el);
    vipRefresh();
    const fb = el.querySelector('#pFlag');
    if (fb && myVipShow && vipOn()) {
      fb.innerHTML = '';
      const im = vipPic();
      im.style.cssText = 'width:24px;height:24px;image-rendering:pixelated';
      fb.appendChild(im);
    }
  })(profile);

// ---------- GM: /topup NAME [note], /untopup NAME ----------
chatCommand = ((prev) =>
  function (text) {
    const [cmd0, ...rest] = String(text).slice(1).trim().split(/\s+/),
      cmd = String(cmd0 || '').toLowerCase();
    if ((cmd !== 'topup' && cmd !== 'untopup') || !isGM()) return prev(text);
    const name = String(rest[0] || '').replace(/^@/, '').trim();
    if (!name) return toast(cmd === 'topup' ? 'Type /topup NAME note' : 'Type /untopup NAME'), false;
    if (!(Net.online && Net.sb)) return toast('/' + cmd + ' works when playing online'), false;
    Net.sb.rpc('gm_topup', { p_name: name, p_add: cmd === 'topup', p_note: rest.slice(1).join(' ') }).then(({ data, error }) => {
      if (error)
        return toast(/Could not find|PGRST202|42883/i.test(error.message) ? 'VIP needs the new server setup (RE-RUN schema.sql)' : error.message);
      const n = data | 0;
      toast(name + ': ' + n + ' top-up' + (n === 1 ? '' : 's') + (n >= Vip.need ? ' (VIP)' : ' (' + (Vip.need - n) + ' more for VIP)'));
      vipPollAt = 0;
      if (name.toLowerCase() === String(playerName).toLowerCase()) vipRefresh(true);
    });
    return true;
  })(chatCommand);
{
  const st = document.createElement('style');
  st.textContent = `.tagbadge.vipbtn{position:relative}.tagbadge.vipbtn.locked canvas{filter:grayscale(1) brightness(.55)}
.tagbadge.vipbtn small{position:absolute;right:3px;bottom:2px;font:7px var(--pixel,monospace);color:#fff;text-shadow:1px 1px 0 #000}`;
  document.head.appendChild(st);
}
