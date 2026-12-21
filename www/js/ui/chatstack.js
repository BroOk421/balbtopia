// Chat bubble that stacks (owner, Dec 1 2026: "kapag nag chat ulit ako same chathead tapos tataas lang yung chat ko
// parang new line tapos yung new chat ko naman ulit every new chat sa baba galing pataas pero bawal spam").
// Every chat message still sets c.say = { text, t } (social.js / globalchat.js); here each new c.say is remembered in
// a list per character, and while more than one is still showing they share ONE bubble: the newest at the bottom, sliding in from
// below while the older ones move up a line. Each message goes away on its own time (the oldest first, from the top);
// the bubble is gone when the newest one is. At most CHAT_STACK_MAX messages / CHAT_STACK_LINES lines (the oldest
// drop off the top). Spam: the chat's own limit (social.js CHAT_BURST / CHAT_COOLDOWN) still holds.
// Loaded after render/skinwait.js, right before main.js (the outermost drawCharacter wrapper: render.js calls
// drawBubble(c.say.text, ...) inside it, shadow.js replays it inside too).
// ===== chatstack =====
const CHAT_STACK_MAX = 4, // messages in one bubble
  CHAT_STACK_LINES = 8, // wrapped lines in one bubble
  CHAT_STACK_IN = 200, // ms the newest message slides in
  CHAT_STACK_GAP = 1.2; // world px between two messages
let chatStackWho = null; // the messages of the character being drawn (its bubble is the stacked one)
// render.js draws our own player from a new object every frame, so the messages are kept by who it is (a remote's
// id, else the name), not on the object: key -> { last (the c.say seen last), log [{ text, at, life }] }
const CHAT_STACKS = new Map();
// the messages of `c` still showing, oldest first (adds a new c.say when there is one)
function chatStackLog(c) {
  const key = c.id || c.name;
  if (!key) return null;
  if (!c.say) {
    CHAT_STACKS.delete(key);
    return null;
  }
  let s = CHAT_STACKS.get(key);
  if (!s) CHAT_STACKS.set(key, (s = { last: null, log: [] }));
  if (c.say !== s.last) {
    s.last = c.say;
    s.log.push({ text: String(c.say.text), at: now, life: Math.max(1, +c.say.t || 4) * 1000 });
    while (s.log.length > CHAT_STACK_MAX) s.log.shift();
  }
  s.log = s.log.filter((m) => now - m.at < m.life);
  return s.log;
}
drawBubble = ((one) => {
  const stacked = function (text, x, y, a) {
    const log = chatStackWho;
    if (!log || log.length < 2) return one(text, x, y, a);
    g.font = '700 ' + BUBBLE_FONT(4.4 * Z).replace(/^\d+ /, ''); // (owner, Dec 22 2026: "yung chat head sa chat, naka bold na rin")
    const lh = 5 * Z,
      gap = CHAT_STACK_GAP * Z,
      parts = log.map((m) => bubbleLines(m.text, CHAT_BUBBLE_W * Z));
    // too many lines: the oldest messages drop off the top
    let total = parts.reduce((s, p) => s + p.length, 0);
    while (parts.length > 1 && total > CHAT_STACK_LINES) total -= parts.shift().length;
    const newest = log[log.length - 1],
      u = Math.min(1, Math.max(0, (now - newest.at) / CHAT_STACK_IN)),
      e = 1 - (1 - u) * (1 - u), // eases in
      hOf = (p) => p.length * lh,
      hOld = parts.slice(0, -1).reduce((s, p) => s + hOf(p) + gap, 0) - gap,
      hNew = hOf(parts[parts.length - 1]),
      h = hOld + (gap + hNew) * e + 4 * Z, // the bubble grows up as the new line comes in
      w = Math.max(...parts.flat().map((l) => g.measureText(l).width)) + 6 * Z,
      top = y - h;
    g.globalAlpha = a;
    bagBox(x - w / 2, top, w, h, 1.6 * Z, Math.max(1, 0.6 * Z), CHAT_BG_ALPHA);
    g.save();
    g.beginPath();
    g.rect(x - w / 2, top, w, h);
    g.clip(); // (the new message comes up from the bubble's bottom edge, not from below it)
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    let ly = top + 2 * Z;
    parts.forEach((p, k) => {
      const isNew = k === parts.length - 1;
      if (isNew) g.globalAlpha = a * e;
      p.forEach((l, j) => bagBoxText(l, x, ly + lh * (j + 0.5) + Z * 0.2));
      ly += hOf(p) + gap;
    });
    g.restore();
    g.textBaseline = 'alphabetic';
    g.globalAlpha = 1;
  };
  return stacked;
})(drawBubble);
drawCharacter = ((prev) =>
  function (c, ox, oy) {
    const was = chatStackWho;
    chatStackWho = chatStackLog(c);
    try {
      return prev(c, ox, oy);
    } finally {
      chatStackWho = was;
    }
  })(drawCharacter);
