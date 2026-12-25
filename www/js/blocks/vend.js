// Vending Machine (bought in the Shop), classic style:
//   The world owner places it, then wrenches it to put items in (one kind of item, up to VEND_MAX)
//   and to set a price in Gold Locks: "N Gold Locks each" or "N items for 1 Gold Lock".
//   Anyone else wrenches it to buy; the Gold Locks they pay wait inside until the owner collects them.
//   A machine with items or Gold Locks in it can't be broken, and Clear World leaves it alone.
// ===== vend =====
const VEND = 117,
  VEND_MAX = 20000, // how many a machine holds in all (not shown to players)
  VEND_ADD = 200; // how many can go in with one Add
// you walk through it like a wall picture (solid: false); wrench it as before
BLOCK[VEND] = { id: 'vending_machine', name: 'Vending Machine', hits: 5, art: 'vend', solid: false, fx: ['#aeb4bf', '#e4e8ee', '#6e7480'] }; // (silver since Dec 24 2026)
ITEMS.vending_machine = {
  name: 'Vending Machine',
  kind: 'block',
  block: VEND,
  desc: 'Sell your items to other players for Gold Locks. Place it (a locked world, or one without a Gold Lock: then the machine is yours once you set it up), stand on it and wrench it, pick the item from your bag and set how many and the price.',
  rarity: 'Rare',
};
const vends = new Map(); // tile index -> { id, n (how many inside), p (price), per (true: p items for 1 WL), e (Gold Locks earned) }
const isVendT = (t) => t === VEND;
const vendBusy = (i) => {
  const v = vends.get(i);
  return !!v && (v.n > 0 || v.e > 0);
};
function setVend(i, v) {
  // c: how many times the owner has collected (a visitor's old copy from before a collect isn't taken: vendSaleOk)
  // o: (Dec 21 2026) who set it up, kept only in a world without a Gold Lock (vendMine)
  if (v && (v.id || v.e)) vends.set(i, { id: v.id || null, n: v.n | 0, p: Math.max(1, v.p | 0), per: !!v.per, e: v.e | 0, c: v.c | 0, ...(v.o ? { o: String(v.o).slice(0, 24) } : {}) });
  else vends.delete(i);
}
function vendChanged(i) {
  Net.sendVend(i, vends.get(i) || null);
  saveWorld();
  savePlayer();
}
// trusted: from build:NAME (a builder). Otherwise it is a visitor's sale, taken only if it looks like one: same
// item, price and kind, stock down and earnings up by at least what it cost (the server checks the same: vend_ok)
Net.onVend = (p, trusted = true) => {
  if (!p || !Number.isInteger(p.i) || p.i < 0 || p.i >= fg.length) return;
  if (!trusted && !vendSaleOk(vends.get(p.i), p.v)) return;
  const o = vends.get(p.i);
  setVend(p.i, p.v);
  const nv = vends.get(p.i);
  if (vendNews(o, nv)) vendFlash.set(p.i, now); // the owner set it up: everyone sees it flash
  // (owner, Dec 18 2026: "yung tunog kapag may bumili maririnig ng malapit, parang sa boombox: malapit rinig, sobrang
  // layo di na rinig") someone else bought from it: the vend sound, loud close by, quieter further off, silent past
  // VEND_HEAR tiles
  else if (o && nv && o.id === nv.id && nv.n < o.n && inWorld && !P.dead) {
    const d = Math.hypot((p.i % WW) * TS + 16 - (P.x + P.w / 2), ((p.i / WW) | 0) * TS + 16 - (P.y + P.h / 2)) / TS,
      v = 1 - d / VEND_HEAR;
    if (v > 0.05) Sfx.play('vend', v * v);
    // (owner, later: "hindi nakikita ng ibang player yung pag animate ng pag bili") the buyer's Gold Locks hop into the
    // machine on everyone's screen too: from the other player standing at it (the nearest within VEND_BUYER_R tiles)
    const vx = p.i % WW,
      vy = (p.i / WW) | 0;
    let buyer = null,
      bd = VEND_BUYER_R * TS;
    for (const r of Net.remotes.values()) {
      if (r.dead) continue;
      const dd = Math.hypot(r.x + r.w / 2 - (vx * TS + 16), r.y + r.h / 2 - (vy * TS + 16));
      if (dd < bd) (bd = dd), (buyer = r);
    }
    if (buyer && d < 30) vendLockHop(() => ({ x: buyer.x + buyer.w / 2, y: buyer.y + buyer.h * 0.45 }), vx, vy, Math.max(1, (nv.e | 0) - (o.e | 0)));
  }
};
// ---------- the flash (owner, Oct 25 2026): setting an item / price makes the machine light up white for a moment
// up to 3 Gold Lock pictures hop from `from` (a function: where the buyer is) into the machine at (vx, vy) and vanish
// (fast, no little squares)
const VEND_BUYER_R = 3;
function vendLockHop(from, vx, vy, n) {
  for (let k = 0; k < Math.min(3, n); k++)
    flyers.push({ id: 'world_lock', qty: 1, from, to: () => ({ x: vx * TS + 16, y: vy * TS + 15 }), t0: now + k * 55, dur: 240, noLabel: true, noSpark: true, liftK: 0.4, size: 11 });
}
const VEND_HEAR = 16; // tiles: how far another player's purchase is heard (vend.mp3, fading with distance)
const VEND_FLASH_MS = 450,
  vendFlash = new Map(); // tile -> when it flashed
// did the owner change what it sells (a new item, more of it, a new price)? (a sale only takes stock away)
const vendNews = (o, n) => !!n && !!n.id && (!o || o.id !== n.id || n.n > o.n || n.p !== o.p || n.per !== o.per);
let vendWhite = null; // the machine's shape in plain white
function vendWhitePic() {
  if (vendWhite) return vendWhite;
  const src = NEWART.vend || cells(VEND_ART),
    c = document.createElement('canvas');
  c.width = src.width;
  c.height = src.height;
  const x = c.getContext('2d');
  x.drawImage(src, 0, 0);
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = '#ffffff';
  x.fillRect(0, 0, c.width, c.height);
  return (vendWhite = c);
}
function vendSaleOk(o, n) {
  if (!o || !n || typeof n !== 'object' || typeof n.n !== 'number' || typeof n.e !== 'number') return false;
  if (n.id !== o.id || (n.p | 0) !== o.p || !!n.per !== o.per || (n.c | 0) !== o.c) return false;
  const sold = o.n - (n.n | 0),
    paid = (n.e | 0) - o.e;
  if (sold < 0 || paid < 0 || (n.n | 0) < 0) return false;
  return o.per ? paid * o.p >= sold : paid >= sold * o.p;
}
const priceText = (v) => (v.per ? v.p.toLocaleString() + ' for 1 Gold Lock' : v.p.toLocaleString() + ' Gold Lock' + (v.p > 1 ? 's' : '') + ' each');
// (owner, Dec 25 2026: "sa vend gawin mo pati mga tools ... yung mga ring dapat hindi droppable or nalalagay sa vend")
// tools may be sold now (not the wrench / fist everyone has); rings never
const isRingItem = (id) => !!ITEMS[id] && ITEMS[id].slot === 'ring';
const sellable = (id) =>
  ITEMS[id] && id !== 'wrench' && id !== 'fist' && !isRingItem(id) && !ITEMS[id].key && !LOCK_TIERS.includes(id) && id !== 'vending_machine';
// every ring can't be dropped (they are all made by now, once every script has run); still tradable
addEventListener('load', () => {
  for (const id in ITEMS) if (isRingItem(id)) ITEMS[id].noDrop = true;
});

// wrench on a machine
// (owner, Dec 20 2026: "dapat yung character nakatayo lang sa vend sa mismong tile ... hindi lalabas yung wrench kapag
// wala sa mismong tile") you have to stand IN the machine's tile (it is walk-through) to use it: buy or set it up
function onVendTile(x, y) {
  const fx = Math.floor((P.x + P.w / 2) / TS);
  return fx === x && Math.floor(P.y / TS) <= y && Math.floor((P.y + P.h - 1) / TS) >= y;
}
// (owner, Dec 21 2026: "yung sa vend di magamit kapag walang wls, dapat nakakapag lagay kahit walang wls") who may set
// it up / fill it / collect: in a locked world the owner and co-owners (isAdmin), as before; in a world WITHOUT a Gold
// Lock the player who set it up (o), or anyone while nobody has (a new or empty machine); everyone else buys
function vendMine(i) {
  if (typeof ownLobby === 'function' && ownLobby() && !isAdmin()) return false;
  if (worldOwner) return isAdmin();
  const v = vends.get(i);
  return !v || !v.o || lc(v.o) === lc(playerName) || (v.n <= 0 && v.e <= 0);
}
function openVend(x, y) {
  if (!onVendTile(x, y)) return toast('Stand on the Vending Machine to use it');
  const i = at(x, y),
    v = vends.get(i);
  // an empty machine (owner, Oct 25 2026): no Confirm / Cancel any more, the bag opens at once; tapping an item
  // closes it and opens the machine's pop-up with that item, ready for how many and the price
  // (co-owners too: players on the access list, lock.js isAdmin)
  if (vendMine(i)) return v && (v.n > 0 || v.e > 0) ? vendOwner(i) : vendPick(i);
  if (!v || !v.id || v.n <= 0) return toast('This Vending Machine is empty');
  vendBuyer(i);
}
// (owner, Dec 20 2026: "Take" only; Collect = the Gold Lock picture with how many at its bottom right, like a bag
// slot) the earnings button: a .tcell square (trade slots' look, style.css) + .vcollect
const fmtVendQty = (n) => (n >= 1e6 ? +(n / 1e6).toFixed(1) + 'M' : n >= 1e4 ? +(n / 1e3).toFixed(1) + 'K' : String(n));
{
  const st = document.createElement('style');
  st.textContent = '.vend .vcollect{width:var(--vbh,32px);height:var(--vbh,32px);flex:0 0 var(--vbh,32px);cursor:pointer;border-color:#e8b84a}.vend .vcollect:disabled{opacity:.45;cursor:default;border-color:var(--night)}.vend .vcollect:not(:disabled):hover{border-color:var(--sun)}';
  document.head.appendChild(st);
}
function vendPick(i) {
  pickFromBag(
    'Tap the item to sell in the Vending Machine',
    (id) => sellable(id) && countItem(id) > 0,
    (id) => isVendT(fg[i]) && vendMine(i) && vendOwner(i, id),
    (id) => (isRingItem(id) ? "Rings can't be sold in a Vending Machine" : "This can't be sold in a Vending Machine"),
  );
}
function vendIcon(body, id) {
  const box = body.querySelector('.vpic');
  if (box && id) box.appendChild(shopPic(id));
}
// the owner: fill it, price it, empty it, collect. Only with the wrench (owner, Oct 25 2026: clicking the machine
// while holding an item no longer opens it). An empty machine opens the bag first (vendPick) and comes here with the
// picked item; a machine with something inside opens on what is in it.
function vendOwner(i, held) {
  const v = vends.get(i) || { id: null, n: 0, p: 1, per: false, e: 0 };
  const id = held || (v.id && v.n > 0 ? v.id : null),
    have = id ? countItem(id) : 0;
  const head = id
    ? `<div class="vrow"><div class="vpic"></div><div><b>${esc(ITEMS[id].name)}</b><br>${(v.id === id ? v.n : 0).toLocaleString()} inside<br><small>You have ${have.toLocaleString()}</small></div></div>`
    : '<p class="mnote">This machine is empty.</p><button class="btn" id="vPick" type="button">Choose an item from your bag</button>';
  const body = dialog(
    'VENDING MACHINE',
    `<div class="vend">
      ${head}
      <input type="hidden" id="vItem" value="${id && have > 0 ? esc(id) : ''}">
      <div class="lfield">Put in
        <div class="vline vwrap"><input id="vQty" class="vnum" type="number" min="1" max="${VEND_ADD}" placeholder="Qty" inputmode="numeric" value="${id && have > 0 ? Math.max(0, Math.min(have, VEND_ADD, VEND_MAX - (v.id === id ? v.n : 0))) || '' : ''}" ${id && have > 0 ? '' : 'disabled'} /><button class="btn" id="vAdd" type="button" ${id && have > 0 ? '' : 'disabled'}>Add</button>
        <button class="btn ghost" id="vTake" type="button" ${v.n > 0 ? '' : 'disabled'}>Take</button>
        <button class="tcell vcollect" id="vCollect" type="button" title="Collect ${v.e.toLocaleString()} Gold Locks" aria-label="Collect ${v.e.toLocaleString()} Gold Locks" ${v.e > 0 ? '' : 'disabled'}><img src="${iconCanvas('world_lock').toDataURL()}" alt=""><b>${fmtVendQty(v.e)}</b></button></div>
      </div>
      <div class="lfield">Price
        <div class="vline"><input id="vPrice" class="vnum" type="number" min="1" max="${VEND_PRICE_MAX}" placeholder="Price" value="${v.id ? v.p : ''}" inputmode="numeric" />
        <select id="vPer"><option value="each" ${v.per ? '' : 'selected'}>WL each</option><option value="per" ${v.per ? 'selected' : ''}>for 1 WL</option></select></div>
      </div>
    </div>`,
    [{ label: 'Close', cls: 'ghost', run: () => {} }],
  );
  if (id) vendIcon(body, id);
  const pick = body.querySelector('#vPick');
  if (pick) pick.onclick = () => vendPick(i);
  // holding an item: the amount box is ready to type in, and Enter adds
  const qty = body.querySelector('#vQty');
  // (owner, Dec 20 2026) it is already filled with all you have of it (up to VEND_ADD), selected so typing replaces it
  if (held && have > 0) setTimeout(() => (qty.focus(), qty.select()), 0);
  // the Gold Lock button as tall as the buttons beside it
  {
    const bh = body.querySelector('#vTake').offsetHeight;
    if (bh) body.querySelector('#vCollect').style.setProperty('--vbh', bh + 'px');
  }
  qty.onkeydown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      body.querySelector('#vAdd').click();
    }
  };
  const save = (nv) => {
    const o = vends.get(i);
    setVend(i, !worldOwner && nv && !nv.o ? { ...nv, o: playerName } : nv); // (no Gold Lock: it is yours now)
    if (vendNews(o, vends.get(i))) {
      vendFlash.set(i, now);
      Sfx.play(SFX_BREAK); // (owner: the break sound)
    }
    vendChanged(i);
    vendOwner(i, held && countItem(held) > 0 ? held : null);
  };
  body.querySelector('#vAdd').onclick = () => {
    const id = body.querySelector('#vItem').value,
      want = Math.floor(Number(body.querySelector('#vQty').value) || 0);
    if (!id) return toast('Choose the item you want to sell first');
    if (v.id && v.n > 0 && v.id !== id) return toast('Take out the ' + ITEMS[v.id].name + ' first: a machine sells one kind of item');
    if (want > VEND_ADD) return toast('You can put in up to ' + VEND_ADD + ' at a time');
    const n = Math.min(want, countItem(id), VEND_MAX - (v.id === id ? v.n : 0));
    if (n <= 0) return toast(want > 0 ? 'The machine is full' : 'Type how many to put in');
    for (let left = n; left > 0; ) {
      const k = Math.min(left, inv.find((s) => s.id === id).qty);
      takeItem(id, k);
      left -= k;
    }
    save({ ...v, id, n: (v.id === id ? v.n : 0) + n });
    toast('Put in ' + n.toLocaleString() + ' ' + ITEMS[id].name);
  };
  // (owner, Dec 20 2026: "alisin mo na yung set button, gawin mo automatic") the price is saved by itself once you
  // finish typing it (leaving the box / Enter) or pick WL each / for 1 WL
  // (owner, Dec 24 2026: "gawin mo dun sa price 3 digits lang") up to 999: a 4th digit can't be typed
  body.querySelector('#vPrice').oninput = (e) => {
    const el = e.target,
      d = String(el.value).replace(/\D/g, '').slice(0, 3);
    if (el.value !== d) el.value = d;
  };
  const setPrice = () => {
    const p = Math.min(VEND_PRICE_MAX, Math.floor(Number(body.querySelector('#vPrice').value) || 0)),
      per = body.querySelector('#vPer').value === 'per';
    if (p < 1) return toast('The price must be at least 1');
    if (p === v.p && per === !!v.per) return;
    save({ ...v, p, per });
    toast('Price set: ' + priceText(vends.get(i) || { p, per }));
  };
  body.querySelector('#vPrice').onchange = setPrice;
  // (owner, Dec 24 2026: "yung input sa price ayaw malagyan ng number") an on-handler that RETURNS false cancels the key:
  // `e.key === 'Enter' && ...` returned false for every other key, so no digit could be typed. Braces: returns nothing
  body.querySelector('#vPrice').onkeydown = (e) => {
    if (e.key === 'Enter') body.querySelector('#vPrice').blur();
  };
  body.querySelector('#vPer').onchange = setPrice;
  body.querySelector('#vTake').onclick = () => {
    if (!v.id || v.n <= 0) return;
    if (!addItem(v.id, v.n)) return;
    toast('Took out ' + v.n.toLocaleString() + ' ' + ITEMS[v.id].name);
    save({ ...v, n: 0 });
  };
  body.querySelector('#vCollect').onclick = () => {
    if (v.e <= 0 || !addItem('world_lock', v.e)) return;
    toast('Collected ' + v.e.toLocaleString() + ' Gold Locks');
    Native.haptic('medium');
    Sfx.play('vend'); // (owner, Dec 24 2026: taking the Gold Locks out sounds like a sale too)
    save({ ...v, e: 0, c: (v.c | 0) + 1 });
  };
}
// a visitor: how many, then buy
function vendBuyer(i) {
  const v = vends.get(i),
    unit = v.per ? v.p : 1, // items per purchase
    cost1 = v.per ? 1 : v.p, // Gold Locks per purchase
    room = Math.floor(Math.max(0, VEND_EARN_MAX - (v.e | 0)) / cost1), // purchases that still fit under VEND_EARN_MAX
    maxSets = Math.min(Math.floor(v.n / unit), room);
  if (room < 1) return toast('This machine is full of Gold Locks: its owner has to collect them first');
  if (maxSets < 1) return toast('Not enough left in this machine');
  const body = dialog(
    'VENDING MACHINE',
    `<div class="vend">
      <div class="vrow"><div class="vpic"></div><div><b>${esc(ITEMS[v.id].name)}</b><br>${v.n.toLocaleString()} left<br><small>${esc(priceText(v))}</small></div></div>
      <label class="lfield">${v.per ? 'How many sets of ' + unit.toLocaleString() : 'How many'}
        <div class="vline"><input id="vBuy" class="vnum" type="number" min="1" max="${Math.min(maxSets, VEND_ADD)}" value="1" placeholder="Qty" inputmode="numeric" /></div>
      </label>
      <p class="dmsg" id="vTotal"></p>
    </div>`,
    [
      { label: 'Cancel', cls: 'ghost', run: () => {} },
      {
        label: 'Buy',
        run: (b) => {
          const sets = Math.min(VEND_ADD, Math.floor(Number(b.querySelector('#vBuy').value) || 0)),
            cur = vends.get(i);
          if (!cur || cur.id !== v.id || cur.p !== v.p || cur.per !== v.per) return toast('The price just changed. Try again.'), false;
          if (sets < 1 || sets * unit > cur.n) return toast('There are only ' + cur.n.toLocaleString() + ' left'), false;
          const items = sets * unit,
            cost = sets * cost1;
          if ((cur.e | 0) + cost > VEND_EARN_MAX)
            return toast('This machine can only take ' + Math.max(0, VEND_EARN_MAX - (cur.e | 0)).toLocaleString() + ' more Gold Locks'), false;
          if (countItem('world_lock') < cost) return toast('You need ' + cost.toLocaleString() + ' Gold Locks'), false;
          for (let left = cost; left > 0; ) {
            const k = Math.min(left, inv.find((s) => s.id === 'world_lock').qty);
            takeItem('world_lock', k);
            left -= k;
          }
          if (!addItem(v.id, items)) {
            addItem('world_lock', cost);
            return false;
          }
          setVend(i, { ...cur, n: cur.n - items, e: cur.e + cost });
          vendChanged(i);
          Native.haptic('medium');
          // (owner, Dec 18 2026: "sa vend kapag bumili yan yung sfx, tapos yung world lock galing sa katawan papuntang vend
          // tapos mawawala") his vend.mp3, and the Gold Locks (up to 3 pictures) hop from you into the machine and vanish
          Sfx.play('vend');
          vendLockHop(() => ({ x: P.x + P.w / 2, y: P.y + P.h * 0.45 }), i % WW, (i / WW) | 0, cost);
          toast('Bought ' + items.toLocaleString() + ' ' + ITEMS[v.id].name + ' for ' + cost.toLocaleString() + ' WL');
        },
      },
    ],
  );
  vendIcon(body, v.id);
  const inp = body.querySelector('#vBuy'),
    total = () => {
      const s = Math.max(0, Math.min(maxSets, VEND_ADD, Math.floor(Number(inp.value) || 0)));
      body.querySelector('#vTotal').textContent = 'You get ' + (s * unit).toLocaleString() + ' for ' + (s * cost1).toLocaleString() + ' Gold Lock' + (s * cost1 === 1 ? '' : 's');
    };
  inp.oninput = total;
  total();
}

// ---------- drawing ----------
// a machine that is mostly one big glass window (the item for sale shows large inside it),
// a glowing sign strip on top, and a tray, coin slot and button along the bottom.
// (owner, Dec 24 2026: "yung sa vend gawin mo na lang kulay, imbis na red gawin mong parang silver") silver (was red)
const VEND_ART = ({ R, P }) => {
  R(0, 0, 16, 16, K);
  R(1, 1, 14, 14, '#aeb4bf');
  R(1, 1, 14, 1, '#eef1f5');
  R(1, 1, 1, 14, '#cfd4dc');
  R(14, 1, 1, 14, '#6e7480');
  // sign strip
  R(3, 1, 10, 1, '#ffd23f');
  P(5, 1, '#fff4b8');
  P(10, 1, '#fff4b8');
  // the glass window
  R(2, 2, 12, 11, K);
  R(3, 3, 10, 9, '#bfe8ff');
  R(3, 3, 10, 1, '#e8f8ff');
  R(3, 11, 10, 1, '#9fd0ec');
  // tray, coin slot, button
  R(3, 13, 6, 2, K);
  R(4, 13, 4, 1, '#2a2830');
  P(11, 13, '#ffd23f');
  P(11, 14, K);
  P(12, 13, '#7ccf5a');
  P(12, 14, '#9aa0ad');
};
// the window: 10 x 9 cells from cell (3, 3)
const VEND_GLASS = { x: 3 / 16, y: 3 / 16, w: 10 / 16, h: 9 / 16 };
function drawVend(x, y, px, py, T) {
  g.drawImage((NEWART.vend ||= cells(VEND_ART)), px, py, T, T);
  const v = vends.get(at(x, y));
  if (v && v.id && v.n > 0) drawVendItem(v, px, py, T);
  // (owner, Dec 24 2026: "sa loob nung vend kapag walang laman lagyan mo ng icon na pixel na walang laman") empty: a
  // little grey pixel open box in the glass
  else g.drawImage(vendEmptyPic(), px + T * VEND_GLASS.x, py + T * VEND_GLASS.y, T * VEND_GLASS.w, T * VEND_GLASS.h);
  // just set up: the whole machine glows white, fading back to normal
  const f = vendFlash.get(at(x, y));
  if (f !== undefined) {
    const u = (now - f) / VEND_FLASH_MS;
    if (u >= 1 || u < 0) vendFlash.delete(at(x, y));
    else {
      g.save();
      g.globalAlpha = 0.95 * (1 - u) * (1 - u);
      g.drawImage(vendWhitePic(), px, py, T, T);
      g.restore();
    }
  }
}
const VEND_PRICE_MAX = 999; // (3 digits, owner Dec 24 2026)
// (owner, Dec 24 2026: "kapag may bumili sa vend, 4 digits, 9999 yung limit ng vend lock") a machine holds at most
// 9999 Gold Locks of sales: buying stops there until its owner collects them (schema.sql vend_ok refuses more too)
const VEND_EARN_MAX = 9999;
// the empty sign (owner, Dec 24 2026: "palitan mo yung parang triangle na sign na may exclamation sa gitna"): a yellow
// warning triangle with a "!" (20 x 18 px over the glass's 10 x 9 cells), transparent round it
let VEND_EMPTY_PIC = null;
function vendEmptyPic() {
  if (VEND_EMPTY_PIC) return VEND_EMPTY_PIC;
  const c = document.createElement('canvas');
  c.width = 20;
  c.height = 18;
  const x = c.getContext('2d'),
    P = (a, b, col) => ((x.fillStyle = col), x.fillRect(a, b, 1, 1));
  const O = '#3a2a10', Y = '#ffd23f', L = '#fff08a', D = '#d89a1a';
  // rows 3..15: the triangle widens 1 px each side per row (apex 2 px wide at x 9-10)
  for (let j = 3; j <= 15; j++) {
    const half = 1 + (j - 3) * 0.62,
      a = Math.round(10 - half),
      b = Math.round(9 + half);
    for (let i = a; i <= b; i++) {
      const edge = i === a || i === b || j === 15 || j === 3;
      P(i, j, edge ? O : i <= a + 1 ? L : i >= b - 1 ? D : Y);
    }
  }
  // the "!"
  for (let j = 7; j <= 11; j++) (P(9, j, O), P(10, j, O));
  P(9, 13, O);
  P(10, 13, O);
  return (VEND_EMPTY_PIC = c);
}
function drawVendItem(v, px, py, T) {
  // the item, as big as the glass allows (cropped to its picture, like in the Display Box)
  const s = T * VEND_GLASS.h * 0.96;
  drawFitted(px + T * (VEND_GLASS.x + VEND_GLASS.w / 2) - s / 2, py + T * (VEND_GLASS.y + VEND_GLASS.h / 2) - s / 2, s, v.id);
  // glass shine over it
  g.fillStyle = 'rgba(255,255,255,.28)';
  g.beginPath();
  g.moveTo(px + T * 0.6, py + T * VEND_GLASS.y);
  g.lineTo(px + T * 0.72, py + T * VEND_GLASS.y);
  g.lineTo(px + T * 0.5, py + T * (VEND_GLASS.y + VEND_GLASS.h));
  g.lineTo(px + T * 0.38, py + T * (VEND_GLASS.y + VEND_GLASS.h));
  g.fill();
}
SHOP_ICON.vending_machine = () => cells(VEND_ART);

// ---------- the chat head (owner, Dec 1 2026: "yung vend lagyan mo rin ng chathead na yung name ng block or seeds or
// kung ano binenta dun tapos nakalagay sa baba yung mismong 1 world lock per 10 or 10 each"; then: "wag mo na lagyan ng
// icon ... yung vend item ... kulay neongreen tapos yung worldlock kulay neon yellow tapos yung bg niyan black tapos
// border green yung sa vend lang") ----------
// Standing in front of a machine that has something in it (like a sign's bubble, signs.js): a black bubble with a
// green border over it, the item's name in neon green and under it the price in neon yellow (priceText: "10 for 1
// Gold Lock" / "5 Gold Locks each"). Only the Vending Machine's bubble looks like this. A sign / door bubble wins.
const VEND_HEAD = { bg: '#000000', border: '#39ff14', name: '#39ff14', price: '#ffff33', out: '#ff4a4a' };
function vendUnderPlayer() {
  const tx = Math.floor((P.x + P.w / 2) / TS);
  for (const py of [P.y + P.h - 2, P.y + P.h / 2]) {
    const ty = Math.floor(py / TS);
    if (inW(tx, ty) && isVendT(fg[at(tx, ty)])) return at(tx, ty);
  }
  return -1;
}
drawSignBubble = ((prev) =>
  function (ox, oy) {
    prev(ox, oy);
    if (P.dead || signUnderPlayer() >= 0 || doorUnderPlayer() >= 0) return;
    const i = vendUnderPlayer(),
      v = i >= 0 ? vends.get(i) : null;
    if (i < 0) return;
    // (owner, Dec 24 2026: "kapag walang laman nakalagay Vending Machine, tapos sa baba out of stock") an empty
    // machine's bubble: its name and "Out of stock" (VEND_HEAD.out)
    const empty = !v || !v.id || !(v.n > 0) || !ITEMS[v.id];
    const x = i % WW,
      y = (i / WW) | 0,
      cx = ox + (x * TS + TS / 2) * Z,
      tipY = oy + (y * TS - SIGN_LIFT) * Z,
      U = Math.max(Z, 2.4 * gfxDpr()),
      name = empty ? 'Vending Machine' : ITEMS[v.id].name,
      price = empty ? 'Out of stock' : priceText(v);
    g.save();
    g.font = BUBBLE_FONT(4.4 * U);
    const lh = 5.6 * U,
      w = Math.max(g.measureText(name).width, g.measureText(price).width) + 6 * U,
      h = 2 * lh + 4.6 * U,
      bx = Math.round(Math.max(4, Math.min(cv.width - w - 4, cx - w / 2))),
      by = Math.round(tipY - h - 2 * U),
      bw = Math.max(1, Math.round(0.7 * U)),
      r = 1.6 * U;
    g.fillStyle = VEND_HEAD.bg;
    g.strokeStyle = VEND_HEAD.border;
    g.lineWidth = bw;
    g.beginPath();
    g.roundRect(bx + bw / 2, by + bw / 2, w - bw, h - bw, r);
    g.fill();
    g.stroke();
    g.textAlign = 'center';
    g.textBaseline = 'top';
    g.fillStyle = VEND_HEAD.name;
    g.fillText(name, bx + w / 2, by + 2.3 * U + U * 0.4);
    g.fillStyle = empty ? VEND_HEAD.out : VEND_HEAD.price;
    g.fillText(price, bx + w / 2, by + 2.3 * U + lh + U * 0.4);
    g.restore();
  })(drawSignBubble);
