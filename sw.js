/* Bump VERSION on every release so installed apps pick up the new files. */
const VERSION = 'grad1-v10';
const ASSETS = [
  './', 'index.html', 'citizenship.html', 'science.html', 'style.css',
  'app.js', 'data-citizenship.js', 'data-science.js', 'manifest.json', 'icon-192.png',
  'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png',
  'img/camel.webp', 'img/desert.webp', 'img/island.webp', 'img/mountain.webp', 'img/neighbor.webp',
  'img/oasis.webp', 'img/penguin.webp', 'img/plain.webp', 'img/valley.webp', 'img/sci/adult-plant.webp',
  'img/sci/air.webp', 'img/sci/bag.webp', 'img/sci/ball.webp', 'img/sci/bird.webp', 'img/sci/book.webp',
  'img/sci/books.webp', 'img/sci/boy-desk.webp', 'img/sci/boy.webp', 'img/sci/calf.webp', 'img/sci/chair.webp',
  'img/sci/chick.webp', 'img/sci/cow.webp', 'img/sci/desert.webp', 'img/sci/dog.webp', 'img/sci/duck.webp',
  'img/sci/duckling.webp', 'img/sci/egg.webp', 'img/sci/fish.webp', 'img/sci/flower.webp', 'img/sci/food.webp',
  'img/sci/forest.webp', 'img/sci/frog-tadpole.webp', 'img/sci/giraffes.webp', 'img/sci/green-fish.webp', 'img/sci/hen.webp',
  'img/sci/kangaroos.webp', 'img/sci/kit.webp', 'img/sci/lamb.webp', 'img/sci/meadow.webp', 'img/sci/ocean.webp',
  'img/sci/parent-flower.webp', 'img/sci/pencil.webp', 'img/sci/poult.webp', 'img/sci/prairie-dogs.webp', 'img/sci/rabbit.webp',
  'img/sci/scissors.webp', 'img/sci/seed.webp', 'img/sci/sheep.webp', 'img/sci/shelter.webp', 'img/sci/snake.webp',
  'img/sci/tapir-1.webp', 'img/sci/tapir-2.webp', 'img/sci/tapir-3.webp', 'img/sci/tapirs.webp', 'img/sci/tomato-plants.webp',
  'img/sci/turkey.webp', 'img/sci/tv.webp', 'img/sci/water.webp', 'img/sci/wetland.webp', 'img/sci/young-leaves.webp',
  'img/sci/young-plant.webp',
  'img/sci/help/desert.svg', 'img/sci/help/forest.svg', 'img/sci/help/meadow.svg', 'img/sci/help/ocean.svg', 'img/sci/help/tapir-1.svg', 'img/sci/help/tapir-2.svg', 'img/sci/help/tapir-3.svg', 'img/sci/help/wetland.svg'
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
      }).catch(() => cached || (req.mode === 'navigate' ? cache.match('index.html') : Response.error()));
      return cached || fresh;
    })
  );
});
