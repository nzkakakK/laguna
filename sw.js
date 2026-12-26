// Po każdej zmianie plików aplikacji podbij numer wersji (tu i VERSION w app.js).
const CACHE = 'laguna-v8';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'car.js', 'codes.js', 'obd.js', 'cockpit.js', 'trip.js', 'manual.js', 'renault.js', 'auto.bin.gz', 'vendor/three.js', 'manifest.webmanifest', 'fonts/saira-latin-wght-normal.woff2', 'fonts/jersey-20-latin-400-normal.woff2', 'fonts/jersey-20-latin-ext-400-normal.woff2', 'fonts/saira-latin-ext-wght-normal.woff2', 'ikona-180.png', 'ikona-192.png', 'ikona-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('laguna-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => await c.match(e.request, { ignoreSearch: true }) || fetch(e.request)));
});
