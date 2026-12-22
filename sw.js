// TRUE COUNT offline support: the game is one file, so cache it and its icons.
// The page itself is fetched fresh when online (so updates arrive), and from the cache when offline.
const CACHE = 'tc-7c0de958e6';
// the full game, the demo and the beta may share a site: each only tidies up after itself
const kind = (k) => (/^tc-(demo|beta)-/.exec(k) || [0, 'full'])[1];
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && kind(k) === kind(CACHE)).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // only this game's own page: a demo or site in a folder below must not replace the offline copy
  const home = new URL('./', location).pathname, path = new URL(req.url).pathname;
  if (req.mode === 'navigate' && path !== home && path !== home + 'index.html') return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put('./index.html', copy)); return res; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req)));
});
