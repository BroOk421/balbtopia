// BALB PASS (owner, Dec 2 2026): "balb pass parang battle pass pang 1 month ... 10 - hair, 15 - boots, 20 - armor,
// 25 - wing, 30 - wearable mga common seeds 20x pero rare gold worth 5k ... iba 1 balb coin yung balb coin nasa 10
// coins lang kada battle pass every month"; "binibili parang battle pass para siyang subscription one time kada month
// ... iba iba lang item na nasa battle pass ... lagay mo yan sa baba ng start week na icon gandanhan mo yung ui tapos
// may progress bar with animation dapat sa isang rectangle meron jan mga item sa loob yung mga item naka bilog tapos may
// progressbar sa likod nun gitna kulay green tapos may quest din para gumalaw yung progress ng exp maraming quest ...
// sa gilid ng section ng balb pass yung mga quest naka list pa vertical may progress bar kapag ok na may claim sa right
// side ... hindi pa available next time na kapag meron na akong googleplay pero i appear mo na coming soon lang".
// SO FAR ONLY THE LOOK, marked COMING SOON: nothing can be bought, earned or claimed yet (no server part).
// - Button under the Starter Week gift (#hudLeft): a pixel ticket.
// - The window: the season's 30 levels in a rectangle that scrolls sideways, each reward in a circle, a green bar
//   behind the circles' middles (moving stripes); the season's quests down the side, each with its bar and a CLAIM on
//   its right (locked). A GET BALB PASS button that says Coming soon.
// - Season 1 rewards (BP_SEASON): 10 hair, 15 boots, 20 "armor" (no armor in the game: a Rare jacket), 25 wings (no
//   Rare wings: Fairy Wings, Epic), 30 a wearable; Balb Coin x1 on ten levels (10 a month); 5,000 gold on four;
//   20 common seeds on the rest. Pass XP comes from the quests (BP_QUESTS); BP_XP_LV a level.
// Loaded after starterweek.js.
// ===== balb pass =====
const BP_SEASON = {
  name: 'Season 1',
  month: 'December 2026',
  // (Dec 2 2026 w, owner: "5 - warrior loincloth, 10 - warrior helmet, 15 - warrior sandals, 20 - 6-pax abs, 25 - ikaw na
  // magpangalan haha 30 - red hero cape"; 25 = his new glaive, items/glaive.js; the Fairy Wings are out)
  big: { 5: 'warrior_loincloth', 10: 'warrior_helmet', 15: 'warrior_sandals', 20: 'six_pack_abs', 25: 'warrior_glaive', 30: 'hero_cape' },
  // ("bawasan mo yung seeds gawin mo yung iba gold na") fewer seeds (Rare ones), more 5,000 gold
  gold: [3, 8, 12, 14, 18, 21, 26, 29],
  bc: [2, 4, 7, 9, 13, 16, 19, 22, 24, 28],
  seedN: 20,
};
// the whole season's outfit (the OUTFIT tab wears it)
const BP_SET = { pants: 'warrior_loincloth', hat: 'warrior_helmet', feet: 'warrior_sandals', shirt: 'six_pack_abs', back: 'hero_cape', hand: 'warrior_glaive' };
// ("gawin mong mga seeds rare na seeds wag yung mga common") Rare seeds, a few different ones spread over the list
function bpRareSeeds() {
  const gone = typeof GONE_ITEMS !== 'undefined' ? new Set([...GONE_ITEMS].map(String)) : new Set();
  const l = Object.keys(ITEMS)
    .filter((id) => /_seed$/.test(id) && !gone.has(id))
    .filter((id) => {
      const b = id.slice(0, -5);
      try {
        return ITEMS[b] && rarityOf(b) && rarityTier(rarityOf(b)) === 'Rare';
      } catch (e) {
        return false;
      }
    })
    .sort();
  const out = [];
  for (let n = 0; n < 6 && l.length; n++) out.push(l[Math.floor(((n + 0.5) * l.length) / 6)]);
  return out.length ? out : ['dirt_seed'];
}
const BP_LEVELS = 30,
  BP_XP_LV = 1000;
// the reward of each level 1..30 (made when the pass first opens: ITEMS / rarities are all in by then)
let BP_REWARDS = null;
function bpRewards() {
  if (BP_REWARDS) return BP_REWARDS;
  const out = [],
    seeds = bpRareSeeds();
  let sd = 0;
  for (let lv = 1; lv <= BP_LEVELS; lv++) {
    const big = BP_SEASON.big[lv];
    if (big) out.push({ lv, kind: 'item', id: big, n: 1, big: true });
    else if (BP_SEASON.gold.includes(lv)) out.push({ lv, kind: 'gold', n: 5000 });
    else if (BP_SEASON.bc.includes(lv)) out.push({ lv, kind: 'bc', n: 1 });
    else out.push({ lv, kind: 'item', id: seeds[sd++ % seeds.length], n: BP_SEASON.seedN });
  }
  return (BP_REWARDS = out);
}
// the quests (pass XP); `n` = how many, `xp` = pass XP
const BP_QUESTS = [
  { t: 'Break 500 blocks', n: 500, xp: 300 },
  { t: 'Plant 100 seeds', n: 100, xp: 250 },
  { t: 'Harvest 50 trees', n: 50, xp: 250 },
  { t: 'Splice 25 seeds', n: 25, xp: 300 },
  { t: 'Catch 15 fish', n: 15, xp: 300 },
  { t: 'Earn 10,000 gold', n: 10000, xp: 400 },
  { t: 'Play 60 minutes', n: 60, xp: 350 },
  { t: 'Visit 10 worlds', n: 10, xp: 200 },
  { t: 'Buy from a Vending Machine', n: 1, xp: 150 },
  { t: 'Trade with a player', n: 1, xp: 200 },
  { t: 'Finish 5 daily quests', n: 5, xp: 500 },
  { t: 'Break 50 Rare blocks', n: 50, xp: 450 },
  { t: 'Win a Splash Wars game', n: 1, xp: 500 },
];
const bpName = (r) => (r.kind === 'gold' ? r.n.toLocaleString() + ' Gold' : r.kind === 'bc' ? r.n + ' Balb Coin' : (r.n > 1 ? r.n + ' ' : '') + (ITEMS[r.id] ? ITEMS[r.id].name : r.id));
{
  const st = document.createElement('style');
  st.textContent = `
#bpPop{position:fixed;inset:0;z-index:9;display:grid;place-items:center;background:radial-gradient(circle at 50% 40%,rgba(20,60,40,.55),rgba(4,8,20,.8));padding:10px;box-sizing:border-box}
#bpPop[hidden]{display:none}
#bpPop .bp{position:relative;width:min(97vw,980px);height:min(calc(100vh - 20px),560px);box-sizing:border-box;display:grid;grid-template-columns:1fr minmax(220px,300px);gap:12px;
  padding:14px;border-radius:16px;background:linear-gradient(180deg,#183a5e 0%,#122a4a 50%,#0b1a33 100%);border:3px solid #57e389;
  box-shadow:0 0 0 3px #071225,0 0 0 5px rgba(87,227,137,.3),0 18px 40px rgba(0,0,0,.6),inset 0 0 50px rgba(87,227,137,.08);animation:bpIn .35s cubic-bezier(.2,1.4,.4,1)}
@keyframes bpIn{from{transform:scale(.75) translateY(20px);opacity:0}to{transform:none;opacity:1}}
#bpPop .bpx{position:absolute;top:8px;right:8px;z-index:3;width:30px;height:30px;border-radius:8px;border:2px solid #071225;background:linear-gradient(#e2463f,#a3201c);color:#fff;font:700 14px var(--pixel,monospace);cursor:pointer;box-shadow:inset 0 -3px 0 rgba(0,0,0,.25)}
#bpPop .bpmain{display:flex;flex-direction:column;min-width:0;min-height:0}
#bpPop .bphead{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
#bpPop .bptitle{font:20px var(--pixel,monospace);color:#fff;letter-spacing:2px;text-shadow:0 3px 0 #0a3a1e,0 0 14px rgba(87,227,137,.6)}
#bpPop .bptitle b{color:#57e389}
#bpPop .bpseason{font:600 12px Rubik,system-ui,sans-serif;color:#bfe9cf}
#bpPop .bpsoon{margin-left:auto;margin-right:36px;padding:6px 12px;border-radius:999px;background:linear-gradient(#ffd23f,#f2a01e);color:#3a2300;font:9px var(--pixel,monospace);letter-spacing:1px;box-shadow:0 3px 0 #7a4a00;animation:bpPulse 1.6s ease-in-out infinite}
@keyframes bpPulse{50%{transform:scale(1.06)}}
#bpPop .bplv{display:flex;align-items:center;gap:10px;margin:10px 0 8px;font:600 12px Rubik,system-ui,sans-serif;color:#d8f5e3}
#bpPop .bplv .lvb{display:grid;place-items:center;width:38px;height:38px;border-radius:10px;background:linear-gradient(#57e389,#1f9a52);color:#fff;font:12px var(--pixel,monospace);border:2px solid #0a3a1e;box-shadow:0 3px 0 #0a3a1e}
#bpPop .bplv .xpb{flex:1;height:12px;border-radius:8px;background:#071225;border:2px solid #24507a;overflow:hidden}
#bpPop .bplv .xpb i{display:block;height:100%;width:0;background:repeating-linear-gradient(-45deg,#57e389 0 8px,#3cc970 8px 16px);background-size:22px 22px;animation:bpStripe .8s linear infinite;transition:width 1.2s cubic-bezier(.2,.9,.3,1)}
@keyframes bpStripe{to{background-position:22px 0}}
#bpPop .bptrackbox{position:relative;flex:1;min-height:150px;border-radius:14px;background:linear-gradient(180deg,#0d2340,#0a1a31);border:2px solid #24507a;box-shadow:inset 0 0 24px rgba(0,0,0,.45);overflow:hidden}
#bpPop .bptrack{position:absolute;inset:0;overflow-x:auto;overflow-y:hidden;scrollbar-width:thin;scrollbar-color:#2f6a9a transparent}
#bpPop .bprow{position:relative;display:flex;align-items:center;gap:18px;height:100%;padding:0 28px;box-sizing:border-box;min-width:max-content}
#bpPop .bpline{position:absolute;left:28px;right:28px;top:50%;height:12px;margin-top:-6px;border-radius:8px;background:#071225;border:2px solid #24507a;overflow:hidden}
#bpPop .bpline i{display:block;height:100%;width:0;background:repeating-linear-gradient(-45deg,#57e389 0 8px,#3cc970 8px 16px);box-shadow:0 0 10px #57e389;animation:bpStripe .8s linear infinite;transition:width 1.6s cubic-bezier(.2,.9,.3,1)}
#bpPop .bpnode{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;gap:6px;width:64px}
#bpPop .bpnode .bplvl{font:8px var(--pixel,monospace);color:#9fc6e8}
#bpPop .bpnode .bpc{position:relative;width:54px;height:54px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 40% 35%,#2d5b8c,#163457);border:3px solid #3a75ad;box-shadow:0 4px 0 #071225,inset 0 -4px 0 rgba(0,0,0,.25)}
#bpPop .bpnode .bpc canvas{width:34px;height:34px;image-rendering:pixelated}
#bpPop .bpnode .bpq2{font:600 10px Rubik,system-ui,sans-serif;color:#e9f6ff;text-align:center;line-height:1.15;min-height:24px;max-width:72px}
#bpPop .bpnode.bpbig{width:82px}
#bpPop .bpnode.bpbig .bpc{width:70px;height:70px;border-color:#ffd23f;background:radial-gradient(circle at 40% 35%,#6a4ab8,#2b1a66);box-shadow:0 4px 0 #071225,0 0 16px rgba(255,210,63,.55)}
#bpPop .bpnode.bpbig .bpc canvas{width:46px;height:46px}
#bpPop .bpnode.bpbig .bplvl{color:#ffd23f}
#bpPop .bpnode.bpbc .bpc{border-color:#4fe3a1}
#bpPop .bpnode.bpgold .bpc{border-color:#ffd23f}
#bpPop .bpnode .lock{position:absolute;right:-3px;bottom:-3px;width:18px;height:18px;border-radius:50%;background:#071225;border:2px solid #3a75ad;display:grid;place-items:center}
#bpPop .bpnode .lock svg{width:10px;height:10px}
#bpPop .bpfoot{display:flex;align-items:center;gap:12px;margin-top:10px}
#bpPop .bpbuy{padding:11px 20px;border-radius:12px;border:2px solid #0a3a1e;background:linear-gradient(#57e389,#1f9a52);color:#fff;font:11px var(--pixel,monospace);letter-spacing:1px;box-shadow:0 4px 0 #0a3a1e;opacity:.75;cursor:not-allowed}
#bpPop .bpnote{font:500 12px Rubik,system-ui,sans-serif;color:#bfd6ee;line-height:1.35}
#bpPop .bpside{display:flex;flex-direction:column;min-height:0;border-radius:14px;background:linear-gradient(180deg,#0d2340,#0a1a31);border:2px solid #24507a;padding:10px;box-sizing:border-box;margin-top:34px}
#bpPop .bpside h3{margin:0 0 8px;font:11px var(--pixel,monospace);color:#57e389;letter-spacing:1px}
#bpPop .bpqs{flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:7px;padding-right:3px;scrollbar-width:thin;scrollbar-color:#2f6a9a transparent}
#bpPop .bpq{display:grid;grid-template-columns:1fr auto;gap:4px 8px;align-items:center;padding:8px 9px;border-radius:10px;background:linear-gradient(180deg,#183a5e,#12304f);border:1px solid #2c5f8e}
#bpPop .bpq .bqt{font:600 11.5px Rubik,system-ui,sans-serif;color:#fff}
#bpPop .bpq .bqx{font:9px var(--pixel,monospace);color:#57e389;margin-top:3px}
#bpPop .bpq .bqpb{grid-column:1;height:8px;border-radius:6px;background:#071225;border:1px solid #24507a;overflow:hidden}
#bpPop .bpq .bqpb i{display:block;height:100%;width:0;background:linear-gradient(90deg,#57e389,#9df0b8)}
#bpPop .bpq .bqpn{grid-column:1;font:500 10px Rubik,system-ui,sans-serif;color:#9fc6e8}
#bpPop .bpq .bqcl{grid-column:2;grid-row:1 / span 3;align-self:center;padding:7px 10px;border-radius:9px;border:2px solid #0a3a1e;background:linear-gradient(#57e389,#1f9a52);color:#fff;font:8px var(--pixel,monospace);box-shadow:0 3px 0 #0a3a1e;opacity:.5;cursor:not-allowed}
@media (max-width:700px),(max-height:430px){#bpPop .bp{grid-template-columns:1fr 200px;padding:10px;gap:8px}#bpPop .bptitle{font-size:15px}
  #bpPop .bpnode{width:56px}#bpPop .bpnode .bpc{width:46px;height:46px}#bpPop .bpnode.bpbig{width:70px}#bpPop .bpnode.bpbig .bpc{width:58px;height:58px}#bpPop .bpnode .bpq2{font-size:9px}
  #bpPop .bplv{margin:6px 0}#bpPop .bpfoot{margin-top:6px}#bpPop .bpbuy{padding:8px 14px;font-size:9px}#bpPop .bpnote{font-size:10.5px}}
#bpPop .bptabs{display:flex;gap:6px;margin-bottom:8px}
#bpPop .bptab{flex:1;padding:7px 4px;border-radius:9px;border:2px solid #24507a;background:#0b1d36;color:#9fc6e8;font:9px var(--pixel,monospace);letter-spacing:1px;cursor:pointer}
#bpPop .bptab.on{background:linear-gradient(#57e389,#1f9a52);border-color:#0a3a1e;color:#fff;box-shadow:0 3px 0 #0a3a1e}
#bpPop .bpout{flex:1;display:flex;flex-direction:column;min-height:0;gap:8px}
#bpPop .bpout[hidden]{display:none}
#bpPop .bpstage{flex:1;min-height:120px;width:100%;border-radius:12px;background:radial-gradient(ellipse at 50% 85%,rgba(87,227,137,.28),rgba(87,227,137,0) 60%),linear-gradient(180deg,#14325a,#0b1d36);border:1px solid #2c5f8e;image-rendering:pixelated}
#bpPop .bpset{display:flex;flex-wrap:wrap;gap:5px;justify-content:center}
#bpPop .bpset span{display:flex;align-items:center;gap:4px;padding:3px 7px 3px 4px;border-radius:8px;background:#12304f;border:1px solid #2c5f8e;font:600 10px Rubik,system-ui,sans-serif;color:#e9f6ff}
#bpPop .bpset span canvas{width:20px;height:20px}
#bpPop .bpset span b{font:7px var(--pixel,monospace);color:#ffd23f}
#bpPop .bpcal{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;grid-column:1}
#bpPop .bpcal i{display:grid;place-items:center;height:16px;border-radius:4px;background:#071225;border:1px solid #24507a;font:600 8.5px Rubik,system-ui,sans-serif;color:#6f93b8;font-style:normal}
#bpPop .bpcal i.on{background:#1f9a52;border-color:#57e389;color:#fff}
#bpPop .bpcal i.today{outline:2px solid #ffd23f}
#bpPop .bpcal i.pad{visibility:hidden}
#bpBtn{position:relative}
#bpBtn .soon{position:absolute;bottom:-5px;left:50%;transform:translateX(-50%);padding:1px 4px;border-radius:4px;background:#ffd23f;color:#3a2300;font:5px var(--pixel,monospace);white-space:nowrap;box-shadow:0 1px 0 #7a4a00}
body.landing #bpPop{display:none !important}`;
  document.head.appendChild(st);
}
const BP_POP = document.createElement('div');
BP_POP.id = 'bpPop';
BP_POP.hidden = true;
document.body.appendChild(BP_POP);
// the button: a pixel ticket with a star, under the Starter Week gift
const BP_BTN = document.createElement('button');
BP_BTN.id = 'bpBtn';
BP_BTN.type = 'button';
BP_BTN.className = 'newsbtn';
BP_BTN.title = 'Balb Pass (coming soon)';
BP_BTN.setAttribute('aria-label', 'Balb Pass');
BP_BTN.innerHTML =
  '<svg viewBox="0 0 16 16" width="22" height="22" shape-rendering="crispEdges" aria-hidden="true">' +
  '<rect x="1" y="4" width="14" height="9" fill="#1f9a52"/><rect x="1" y="4" width="14" height="1" fill="#9df0b8"/><rect x="2" y="5" width="12" height="7" fill="#57e389"/>' +
  '<rect x="0" y="7" width="2" height="3" fill="#183a5e"/><rect x="14" y="7" width="2" height="3" fill="#183a5e"/><rect x="11" y="5" width="1" height="7" fill="#1f9a52"/>' +
  '<rect x="6" y="6" width="1" height="1" fill="#ffd23f"/><rect x="5" y="7" width="3" height="2" fill="#ffd23f"/><rect x="4" y="8" width="5" height="1" fill="#ffd23f"/><rect x="5" y="9" width="1" height="2" fill="#ffd23f"/><rect x="7" y="9" width="1" height="2" fill="#ffd23f"/>' +
  '</svg><i class="soon">SOON</i>';
BP_BTN.onclick = () => (BP_POP.hidden ? bpOpen() : bpClose());
{
  const row = document.getElementById('hudLeft');
  if (row) row.appendChild(BP_BTN); // (after the Starter Week gift: starterweek.js is loaded first)
  else (document.querySelector('.topr') || $('wrap')).appendChild(BP_BTN);
}
const BP_LOCK =
  '<svg viewBox="0 0 10 10" shape-rendering="crispEdges"><rect x="2" y="4" width="6" height="5" fill="#ffd23f"/><rect x="3" y="1" width="1" height="3" fill="#ffd23f"/><rect x="6" y="1" width="1" height="3" fill="#ffd23f"/><rect x="3" y="1" width="4" height="1" fill="#ffd23f"/><rect x="4" y="6" width="2" height="2" fill="#7a4a00"/></svg>';
function bpRender() {
  const xp = 0, // (coming soon: nobody has pass XP yet)
    lv = Math.floor(xp / BP_XP_LV);
  BP_POP.innerHTML = `<div class="bp" role="dialog" aria-label="Balb Pass">
  <button class="bpx" type="button" aria-label="Close">X</button>
  <div class="bpmain">
    <div class="bphead">
      <div class="bptitle">BALB <b>PASS</b></div>
      <div class="bpseason">${BP_SEASON.name} · ${BP_SEASON.month} · ${BP_LEVELS} levels</div>
      <div class="bpsoon">COMING SOON</div>
    </div>
    <div class="bplv"><span class="lvb">${lv}</span><span class="xpb"><i></i></span><span>${xp.toLocaleString()} / ${BP_XP_LV.toLocaleString()} XP</span></div>
    <div class="bptrackbox"><div class="bptrack"><div class="bprow"><div class="bpline"><i></i></div></div></div></div>
    <div class="bpfoot">
      <button class="bpbuy" type="button" disabled>GET BALB PASS</button>
      <div class="bpnote">A new pass every month with different rewards: a Rare outfit, gold, Balb Coins and Rare seeds. Finish quests to fill the bar. <b>Coming soon!</b></div>
    </div>
  </div>
  <div class="bpside">
    <div class="bptabs"><button type="button" class="bptab on" data-t="q">QUESTS</button><button type="button" class="bptab" data-t="o">OUTFIT</button></div>
    <div class="bpqs"></div>
    <div class="bpout" hidden><canvas class="bpstage"></canvas><div class="bpset"></div></div>
  </div>
</div>`;
  BP_POP.querySelector('.bpx').onclick = bpClose;
  const row = BP_POP.querySelector('.bprow');
  for (const r of bpRewards()) {
    const el = document.createElement('div');
    el.className = 'bpnode' + (r.big ? ' bpbig' : r.kind === 'bc' ? ' bpbc' : r.kind === 'gold' ? ' bpgold' : '');
    el.innerHTML = `<span class="bplvl">LV ${r.lv}</span><span class="bpc"></span><span class="bpq2"></span>`;
    let pic = null;
    try {
      pic = picCopy(rewardPic(r));
    } catch (e) {}
    if (pic) el.querySelector('.bpc').appendChild(pic);
    if (r.lv > lv) el.querySelector('.bpc').insertAdjacentHTML('beforeend', `<span class="lock">${BP_LOCK}</span>`);
    el.querySelector('.bpq2').textContent = bpName(r);
    el.title = 'Level ' + r.lv + ': ' + bpName(r);
    row.appendChild(el);
  }
  const qs = BP_POP.querySelector('.bpqs');
  for (const q of BP_QUESTS) {
    const el = document.createElement('div');
    el.className = 'bpq';
    el.innerHTML = `<div><div class="bqt"></div><div class="bqx">+${q.xp} XP</div></div><span class="bqpb"><i></i></span><span class="bqpn">0 / ${q.n.toLocaleString()}</span><button class="bqcl" type="button" disabled>CLAIM</button>`;
    el.querySelector('.bqt').textContent = q.t;
    qs.appendChild(el);
  }
  // (Dec 2 2026 w, owner: "yung 7 days na login wag lang 7 days sa loob ng calendar yon") the login quest is this
  // month's calendar: every day you played (menu.js playDays) is ticked, the goal is every day of the month
  {
    const d = new Date(),
      y = d.getFullYear(),
      m = d.getMonth(),
      days = new Date(y, m + 1, 0).getDate(),
      lead = new Date(y, m, 1).getDay(),
      pre = y + '-' + String(m + 1).padStart(2, '0') + '-',
      played = new Set((typeof playDays !== 'undefined' ? playDays : []).filter((x) => String(x).startsWith(pre)));
    const el = document.createElement('div');
    el.className = 'bpq';
    let cal = '';
    for (let i = 0; i < lead; i++) cal += '<i class="pad"></i>';
    for (let n = 1; n <= days; n++) {
      const k = pre + String(n).padStart(2, '0');
      cal += `<i class="${played.has(k) ? 'on' : ''}${n === d.getDate() ? ' today' : ''}">${n}</i>`;
    }
    el.innerHTML = `<div><div class="bqt">Log in every day of ${d.toLocaleString('en', { month: 'long' })}</div><div class="bqx">+1,000 XP</div></div><div class="bpcal">${cal}</div><span class="bqpn">${played.size} / ${days} days</span><button class="bqcl" type="button" disabled>CLAIM</button>`;
    qs.insertBefore(el, qs.firstChild);
  }
  // tabs: QUESTS | OUTFIT
  for (const b of BP_POP.querySelectorAll('.bptab'))
    b.onclick = () => {
      for (const o of BP_POP.querySelectorAll('.bptab')) o.classList.toggle('on', o === b);
      const out = b.dataset.t === 'o';
      BP_POP.querySelector('.bpqs').hidden = out;
      BP_POP.querySelector('.bpout').hidden = !out;
      if (out) bpStageStart();
    };
  const setBox = BP_POP.querySelector('.bpset');
  for (const r of bpRewards().filter((x) => x.big)) {
    const sp = document.createElement('span');
    let pic = null;
    try {
      pic = picCopy(rewardPic(r));
    } catch (e) {}
    if (pic) sp.appendChild(pic);
    sp.insertAdjacentHTML('beforeend', `${esc(bpName(r))} <b>LV ${r.lv}</b>`);
    setBox.appendChild(sp);
  }
  // the bars grow in (a small taste of it: the green line runs to the first circle)
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const first = row.querySelector('.bpnode');
      const line = BP_POP.querySelector('.bpline i');
      if (line && first) line.style.width = Math.max(4, first.offsetLeft + first.offsetWidth / 2 - 28) + 'px';
      const xb = BP_POP.querySelector('.bplv .xpb i');
      if (xb) xb.style.width = Math.max(3, (100 * (xp % BP_XP_LV)) / BP_XP_LV) + '%';
    }),
  );
}
function bpOpen() {
  bpRender();
  BP_POP.hidden = false;
  if (typeof STW_POP !== 'undefined') STW_POP.hidden = true;
  for (const k in keys) keys[k] = false;
}
function bpClose() {
  BP_POP.hidden = true;
}
// ---------- the OUTFIT tab: you, wearing the season's set, walking about and doing emotes ----------
// ("lagyan mo sa taas ng tabs para sa quest at ma claclaim na itsura na nag aanimate random like lakad, or emotion suot
// yung set na nasa monthly balb pass")
let bpStage = null; // { who, act, until, x, last }
const BP_EMOS = ['love', 'omg', 'angry', 'cry', 'nice']; // (no sleep: its lying pose needs pictures a preview may not have)
function bpStageStart() {
  if (bpStage) return;
  // your own skin (player.js `skin`), or a loaded one while yours is still coming in (config.js skinReady)
  let sk = typeof skin === 'string' ? skin : 'peach';
  if (typeof skinReady === 'function' && !skinReady(sk)) sk = 'peach';
  bpStage = {
    who: { x: 0, y: 0, w: P.w, h: P.h, face: 1, skin: sk, ground: true, walking: false, walkPh: 0, equipped: { ...BP_SET }, hand: 'fist', name: '', portrait: false, blink: 0 },
    act: 'stand',
    until: 0,
    x: 0,
    last: performance.now(),
  };
  requestAnimationFrame(bpStageStep);
}
function bpStageStep(t) {
  const st = bpStage,
    cvs = BP_POP.querySelector('.bpstage');
  if (!st || BP_POP.hidden || !cvs || cvs.closest('.bpout').hidden) return (bpStage = null);
  const dt = Math.min(0.05, (t - st.last) / 1000);
  st.last = t;
  const W = Math.max(60, Math.round(cvs.clientWidth)),
    H = Math.max(60, Math.round(cvs.clientHeight));
  if (cvs.width !== W || cvs.height !== H) (cvs.width = W), (cvs.height = H);
  const who = st.who,
    k = Math.max(1.5, Math.min(5, H / (CHAR_H * 2.7), W / (CHAR_H * 2.4))),
    span = Math.max(0, (W / 2 - CHAR_H * k * 1.05) / k); // world px he may walk from the middle (the glaive and cape stick out)
  // a new thing to do: walk somewhere, an emote, or just stand
  if (now > st.until) {
    const r = Math.random();
    who.emo = null;
    if (r < 0.45 && span > 4) {
      st.act = 'walk';
      st.to = (Math.random() * 2 - 1) * span;
      if (Math.abs(st.to - st.x) < 6) st.to = -st.x;
      st.until = now + 4000;
    } else if (r < 0.85) {
      st.act = 'emo';
      who.emo = BP_EMOS[Math.floor(Math.random() * BP_EMOS.length)];
      who.emoT = now;
      st.until = now + 2200;
    } else (st.act = 'stand'), (st.until = now + 1400);
  }
  who.walking = false;
  if (st.act === 'walk') {
    const d = st.to - st.x,
      v = 34 * dt;
    if (Math.abs(d) <= v) (st.x = st.to), (st.until = 0);
    else {
      who.face = Math.sign(d);
      st.x += Math.sign(d) * v;
      who.walking = true;
      who.walkPh = (who.walkPh || 0) + dt * 15 * (34 / 160) * 4;
    }
  }
  const x = cvs.getContext('2d');
  x.clearRect(0, 0, W, H);
  const saveZ = Z,
    saveG = g;
  g = x;
  Z = k;
  try {
    drawCharacter(who, W / 2 + (st.x - P.w / 2) * k, H - P.h * k - 6 * k);
  } catch (e) {
    console.warn('balbpass.js: outfit', e);
  } finally {
    Z = saveZ;
    g = saveG;
  }
  requestAnimationFrame(bpStageStep);
}
BP_POP.addEventListener('pointerdown', (e) => {
  if (e.target === BP_POP) bpClose();
});
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !BP_POP.hidden) bpClose();
});
// the trackpad / wheel scrolls the level row sideways
BP_POP.addEventListener(
  'wheel',
  (e) => {
    const tr = e.target.closest && e.target.closest('.bptrack');
    if (tr && Math.abs(e.deltaY) > Math.abs(e.deltaX)) (tr.scrollLeft += e.deltaY), e.preventDefault();
  },
  { passive: false },
);
