// Registers sw.js (the files kept on the phone; owner, Dec 6 2026: the app took 3-5 minutes to open). Only on https
// (the live site and the app playing it), never on localhost / file. 25 s after the page has loaded it asks the
// worker to fetch, in the background, every file it does not keep yet, so the next start comes from the phone.
// ===== swreg =====
if ('serviceWorker' in navigator && location.protocol === 'https:' && !/^(localhost|127\.)/.test(location.hostname)) {
  navigator.serviceWorker.register('sw.js').catch((e) => console.warn('sw', e));
  window.addEventListener('load', () =>
    setTimeout(
      () =>
        navigator.serviceWorker.ready
          .then((r) => r.active && r.active.postMessage('fill'))
          .catch(() => {}),
      25000
    )
  );
}
// (Dec 6 2026, to find what is slow on the owner's phone) a small grey line under the loading bar: seconds since the
// page started, files loaded, and how many pictures are still loading. Gone with the loading screen.
(() => {
  const box = document.querySelector('#boot .bootin');
  if (!box) return;
  const d = document.createElement('p');
  d.id = 'bootDiag';
  d.style.cssText = 'font-size:10px;opacity:.55;margin-top:6px;letter-spacing:0';
  box.appendChild(d);
  const t0 = performance.now(),
    tick = () => {
      const boot = document.getElementById('boot');
      if (!boot || boot.hidden || getComputedStyle(boot).display === 'none') return;
      const files = performance.getEntriesByType('resource').length,
        // (owner, Dec 6 2026: "alisin mo na rin yung text na from internet") no phone / internet part any more
        // (owner, Dec 13 2026: "ibahin mo yung text dito, dapat loading files, ikaw na bahala") plain words instead of
        // "0s · 9 files · code": what it is doing and how far
        step = typeof bootTotal !== 'number' || !bootTotal ? 'Loading files (' + files + ')' : pending > 0 ? 'Loading pictures (' + pending + ' left)' : 'Connecting to the server';
      d.textContent = step;
      setTimeout(tick, 500);
    };
  tick();
})();

// (Dec 6 2026, the slow phone start) while the page's ~250 scripts are still being read, the scripts already run asked
// for ~700 pictures (character arms for every skin, worn pieces...) which took the few connections the scripts needed, so
// the code took ~45 s to arrive on a slow line. Pictures asked for while the page is still loading now wait until the
// last script has run (DOMContentLoaded), then all start; nothing else changes (onload etc. as before). And every
// script tag in index.html is `defer` (same order, run after the page is read, before DOMContentLoaded): the browser
// then asks for all of them at once instead of one after another (~37 s of round trips on a slow line).
(() => {
  const d = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
  if (!d || !d.set) return;
  const wait = new Map();
  let ready = false; // (the scripts are `defer`: readyState is already 'interactive' while they run)
  Object.defineProperty(HTMLImageElement.prototype, 'src', {
    configurable: true,
    enumerable: d.enumerable,
    get() {
      return wait.has(this) ? wait.get(this) : d.get.call(this);
    },
    set(v) {
      if (!ready) return void wait.set(this, v);
      d.set.call(this, v);
    },
  });
  // at DOMContentLoaded: first the pictures the loading screen waits for (A, assets.js), the others once those are in
  // (pending 0) or after 20 s at most, so they do not take the connections the loading screen needs
  document.addEventListener('DOMContentLoaded', () => {
    ready = true;
    Object.defineProperty(HTMLImageElement.prototype, 'src', d);
    const need = new Set(typeof A === 'object' ? Object.values(A) : []),
      needToo = (v) => /assets\/wear\/bare_/.test(v), // (the bare body: the loading screen waits for it too, pixelwear.js)
      later = [];
    for (const [im, v] of wait) need.has(v) || needToo(v) ? d.set.call(im, v) : later.push([im, v]);
    wait.clear();
    const t0 = performance.now(),
      go = () => {
        if (typeof pending === 'number' && pending > 0 && performance.now() - t0 < 20000) return void setTimeout(go, 200);
        for (const [im, v] of later) if (!im.getAttribute('src')) d.set.call(im, v);
      };
    go();
  });
})();
