/* World Map service worker: precaches the app for offline use. The cache name changes on each build. */
const CACHE = 'worldmap-v44-ranges';
const ASSETS = ['./', 'index.html', 'app.js', 'surface.webp', 'detail.txt', 'rivers.json', 'countries.json', 'summits.json', 'states.json', 'wildlife.json', 'ranges.json', 'stamps/seal_world.webp', 'stamps/visa_africa.webp', 'stamps/visa_asia.webp', 'stamps/visa_europe.webp', 'stamps/visa_north_america.webp', 'stamps/visa_south_america.webp', 'stamps/visa_oceania.webp', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('worldmap-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET') return;
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((res) => {
    if (res.ok && new URL(req.url).origin === self.location.origin) { const cp = res.clone(); caches.open(CACHE).then((c) => c.put(req, cp)); }
    return res;
  }).catch(() => (req.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
