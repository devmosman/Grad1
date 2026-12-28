/* Bump VERSION on every release so installed apps pick up the new files. */
const PREFIX = 'grad1:' + self.registration.scope + ':';
const VERSION = PREFIX + 'v15.0';
const ASSETS = [
  'math.html', 'english.html', 'english.js', 'arabic.html', 'study.html', 'loader.js', 'tools.css', 'practice.mjs', 'math-steps.mjs', 'pond.mjs', 'games.mjs', 'workspace.mjs', 'progress.js',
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

// Install one consistent release. A failed download leaves the current worker active.
async function install() {
  const cache = await caches.open(VERSION);
  const paths = new Set(ASSETS);
  for (const subject of ['math','english','arabic']) {
    const path = subject + '.json';
    const response = await fetch(path, {cache:'reload'});
    if (!response.ok) throw Error(path);
    const {questions} = await response.clone().json();
    for (const q of questions) if (q.asset) paths.add(q.asset);
    await cache.put(path,response);
  }
  const files = [...paths];
  for (let i = 0; i < files.length; i += 20) {
    await cache.addAll(files.slice(i,i+20).map(path => new Request(path,{cache:'reload'})));
  }
  await self.skipWaiting();
}
self.addEventListener('install', e => e.waitUntil(install()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const name of await caches.keys()) {
    if (name.startsWith(PREFIX) && name !== VERSION) await caches.delete(name);
    if (name === 'grad1-v10' && await (await caches.open(name)).match('science.html')) {
      await caches.delete(name);
    }
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const hit = await cache.match(req,{ignoreSearch:true});
    if (hit) return hit;
    try { return await fetch(req); }
    catch { return req.mode === 'navigate' ? cache.match('index.html') : Response.error(); }
  })());
});
