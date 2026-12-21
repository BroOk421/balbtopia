// Coloured chat text (owner, Dec 21 2026: "kung kaya ba na lagyan ng color yung font like parang sa css pero by chat,
// lalagyan lang ng <> tapos hex color").
// - In a chat message (or a sign), <#rgb> or <#rrggbb> colours the text after it, until the next colour tag or </>
//   (back to the normal colour). Example: "<#ff3040>red <#3080ff>blue</> normal". Anything else in < > stays as typed.
// - Drawn on the game canvas: every fillText / measureText of a string with such tags draws / measures the coloured
//   pieces without the tags (a patch on the 2D canvas, only for strings that have a tag), so the chat bubble, the stacked
//   bubble and the sign bubble all just work. Wrapped lines keep the colour they were in (ccCarry on bubbleLines /
//   wrapText). In the chat list (HTML) the tags become coloured spans (ccHtml, globalchat.js).
// ===== chat colours =====
const CC_RE = /<#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})>|<\/>/g,
  CC_TEST = /<#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})>|<\/>/;
const ccHas = (t) => typeof t === 'string' && t.indexOf('<') >= 0 && CC_TEST.test(t);
// the text in pieces: [{ t, c }] (c = '#hex' or null = the normal colour)
function ccRuns(text) {
  const out = [];
  let c = null,
    last = 0,
    m;
  CC_RE.lastIndex = 0;
  while ((m = CC_RE.exec(text))) {
    if (m.index > last) out.push({ t: text.slice(last, m.index), c });
    c = m[1] ? '#' + m[1] : null;
    last = CC_RE.lastIndex;
  }
  if (last < text.length) out.push({ t: text.slice(last), c });
  return out;
}
const ccPlain = (text) => (ccHas(text) ? String(text).replace(CC_RE, '') : String(text));
// the colour still on at the end of the text (null = normal)
function ccEnd(text) {
  let c = null,
    m;
  CC_RE.lastIndex = 0;
  while ((m = CC_RE.exec(text))) c = m[1] ? '#' + m[1] : null;
  return c;
}
{
  const P2 = CanvasRenderingContext2D.prototype,
    mt = P2.measureText,
    ft = P2.fillText;
  P2.measureText = function (t, ...a) {
    return ccHas(t) ? mt.call(this, ccPlain(t), ...a) : mt.call(this, t, ...a);
  };
  P2.fillText = function (t, x, y, ...a) {
    if (!ccHas(t)) return ft.call(this, t, x, y, ...a);
    const runs = ccRuns(t),
      total = runs.reduce((n, r) => n + mt.call(this, r.t).width, 0),
      al = this.textAlign,
      dir = this.direction === 'rtl';
    let x0 = x;
    if (al === 'center') x0 = x - total / 2;
    else if (al === 'right' || (al === 'end' && !dir) || (al === 'start' && dir)) x0 = x - total;
    const keepFill = this.fillStyle;
    this.textAlign = 'left';
    try {
      for (const r of runs) {
        this.fillStyle = r.c || keepFill;
        ft.call(this, r.t, x0, y);
        x0 += mt.call(this, r.t).width;
      }
    } finally {
      this.textAlign = al;
      this.fillStyle = keepFill;
    }
  };
}
// wrapped lines: a line that starts while a colour is on gets that colour's tag in front
function ccCarry(lines) {
  let c = null;
  return lines.map((l) => {
    const out = c ? '<#' + c.slice(1) + '>' + l : l;
    if (ccHas(l)) c = ccEnd(out);
    return out;
  });
}
if (typeof bubbleLines === 'function')
  bubbleLines = ((prev) =>
    function (text, ...a) {
      const lines = prev(text, ...a);
      return ccHas(String(text)) ? ccCarry(lines) : lines;
    })(bubbleLines);
if (typeof wrapText === 'function')
  wrapText = ((prev) =>
    function (text, ...a) {
      const lines = prev(text, ...a);
      return ccHas(String(text)) ? ccCarry(lines) : lines;
    })(wrapText);
// the chat list: escaped text with the tags turned into coloured spans
function ccHtml(text, esc) {
  if (!ccHas(text)) return esc(text);
  return ccRuns(String(text))
    .map((r) => (r.c ? `<span style="color:${r.c}">${esc(r.t)}</span>` : esc(r.t)))
    .join('');
}
