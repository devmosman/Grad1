/* Bump VERSION on every release so installed apps pick up the new files. */
const VERSION = 'grad1-v4';
const ASSETS = [
  './', 'index.html', 'science.html', 'science-data.js', 'science-app.js', 'science-visual.js', 'style.css', 'data.js', 'app.js', 'manifest.json',
  'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png',
  'img/mountain.webp', 'img/desert.webp', 'img/plain.webp', 'img/penguin.webp', 'img/oasis.webp',
  'img/neighbor.webp', 'img/camel.webp', 'img/valley.webp', 'img/island.webp'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION && /^(cit-g1-|grad1-)/.test(k)).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* Stale-while-revalidate: answer from the cache at once, refresh it in the background. */
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(VERSION).then(async cache => {
      const cached = await cache.match(req, { ignoreSearch: true });
      const fresh = fetch(req).then(res => {
        if (res && res.ok) cache.put(req, res.clone());
        return res;
      }).catch(() => cached || (req.mode === 'navigate' ? cache.match(new URL(req.url).pathname.endsWith('/science.html') ? 'science.html' : 'index.html') : Response.error()));
      return cached || fresh;
    })
  );
});
