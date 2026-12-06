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
