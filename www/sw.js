// Service worker: keeps the game's files on the phone (owner, Dec 6 2026: "matagal parin mag open sa mobile, 3-5 minutes,
// kahit mabilis ang net"). The app plays the live site (GitHub Pages, capacitor server.url) and asks for ~1,600 files on
// every start; the Android WebView's own HTTP cache is small (the game is 20+ MB), so most of them came over the network
// again each time. Here every file listed in ota/manifest.json (path -> sha256, written by scripts/make-ota.js on each
// Pages deploy) is kept in Cache Storage under its hash: a start takes them from the phone, and only files whose hash
// changed are downloaded. After the first start it fetches the rest in the background, so the next start is fast.
// - index.html (the page itself): network first (4 s), the kept copy when offline / slow.
// - ota/manifest.json: always from the network (?t=), the kept copy when that fails.
// - A file not in the manifest, another site (Supabase, fonts...), not a GET: straight to the network, untouched.
// Registered from index.html only on https (the live site / the app), never on localhost.
// ===== sw =====
const SW_CACHE = 'balb-files-v1';
const SW_MAN_KEY = '__manifest__';
let swMan = null; // { build, map: { 'js/x.js': 'hash12', ... } }
let swManP = null;
const swScope = () => self.registration.scope; // ends with '/'

async function swLoadManifest(fromNet) {
  const cache = await caches.open(SW_CACHE);
  if (fromNet) {
    try {
      const r = await fetch(swScope() + 'ota/manifest.json?t=' + Date.now(), { cache: 'no-store' });
      if (r.ok) {
        const j = await r.json(),
          map = {};
        for (const f of j.files || []) map[f.file_name] = f.file_hash.slice(0, 12);
        const old = swMan && swMan.build;
        swMan = { build: j.build, map };
        await cache.put(SW_MAN_KEY, new Response(JSON.stringify(swMan)));
        if (old !== j.build) swClean(); // (files of older builds)
        return swMan;
      }
    } catch (e) {}
  }
  if (!swMan) {
    const r = await cache.match(SW_MAN_KEY);
    if (r) swMan = await r.json();
  }
  return swMan;
}
// the manifest: the kept one, else the network one (swFile waits at most 3 s for it)
function swManifest() {
  if (!swManP)
    swManP = swLoadManifest(false).then((m) => m || swLoadManifest(true)).then((m) => {
      if (!m) swManP = null; // (try again next time)
      return m;
    });
  return swManP;
}
async function swClean() {
  try {
    const cache = await caches.open(SW_CACHE),
      keep = new Set(Object.entries(swMan.map).map(([p, h]) => swScope() + p + '?h=' + h));
    for (const req of await cache.keys()) if (req.url !== SW_MAN_KEY && !req.url.endsWith('/' + SW_MAN_KEY) && !keep.has(req.url) && !req.url.endsWith('/index.html?kept=1')) await cache.delete(req);
  } catch (e) {}
}
// everything in the manifest, a few at a time, in the background (after a start)
let swFilling = false;
async function swFill() {
  if (swFilling || !swMan) return;
  swFilling = true;
  try {
    const cache = await caches.open(SW_CACHE),
      have = new Set((await cache.keys()).map((r) => r.url)),
      todo = Object.entries(swMan.map)
        .map(([p, h]) => swScope() + p + '?h=' + h)
        .filter((u) => !have.has(u) && !/\/(index\.html|sw\.js)\?/.test(u) && !/\.mp4\?/.test(u)); // (videos: see the fetch handler)
    let i = 0;
    const one = async () => {
      while (i < todo.length) {
        const u = todo[i++];
        try {
          const r = await fetch(u);
          if (r.ok) await cache.put(u, r);
        } catch (e) {}
      }
    };
    await Promise.all([one(), one(), one(), one()]);
  } finally {
    swFilling = false;
  }
}

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('message', (e) => {
  if (e.data === 'fill') e.waitUntil(swManifest().then(swFill));
});

async function swPage(req) {
  const cache = await caches.open(SW_CACHE),
    key = swScope() + 'index.html?kept=1';
  // a fresh manifest with every start of the page
  swManP = swLoadManifest(true);
  try {
    const r = await Promise.race([fetch(req), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 4000))]);
    if (r && r.ok) {
      cache.put(key, r.clone());
      return r;
    }
    return (await cache.match(key)) || r;
  } catch (e) {
    const k = await cache.match(key);
    if (k) return k;
    return fetch(req);
  }
}
async function swFile(req, rel) {
  let man = await Promise.race([swManifest(), new Promise((ok) => setTimeout(() => ok(null), 3000))]);
  if (!man) man = swMan;
  const h = man && man.map[rel];
  if (!h) return fetch(req);
  const cache = await caches.open(SW_CACHE),
    key = swScope() + rel + '?h=' + h,
    hit = await cache.match(key);
  if (hit) return hit;
  const r = await fetch(key);
  if (r.ok) cache.put(key, r.clone());
  return r;
}
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url),
    scope = new URL(swScope());
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  const rel = decodeURIComponent(url.pathname.slice(scope.pathname.length));
  if (req.mode === 'navigate' || rel === '' || rel === 'index.html') return e.respondWith(swPage(req));
  // (the deployed index.html asks for every script / stylesheet with ?v=<build> (scripts/stamp-build.js): that is the
  // same file the manifest hashes, so it is kept too; any other ?query goes to the network)
  const plainV = /^\?v=[^&]*$/.test(url.search);
  if (rel.startsWith('ota/') || rel === 'sw.js' || (url.search && !plainV)) return; // (the manifest, this file, other ?queries)
  // (Jan 1 2027) videos (the Picture Machines' looping backdrops) go straight to the network: a <video> asks for byte
  // ranges, and a whole cached file given back for a range request makes Safari refuse to play it; they are big too,
  // so they are not fetched ahead into the cache either (swFill)
  if (rel.endsWith('.mp4')) return;
  e.respondWith(swFile(req, rel));
});
