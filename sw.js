const CACHE = 'aspa-v2';
const BASE = [
  './',
  'index.html',
  'manifest.webmanifest',
  'assets/css/app.css',
  'assets/js/app.js',
  'assets/js/store.js',
  'assets/js/data.js',
  'assets/js/quiz.js',
  'assets/js/ui.js',
  'assets/fonts/jakarta.woff2',
  'assets/icons/icon.svg',
  'assets/icons/apple-touch-icon.png',
  'data/catalogo.json'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(CACHE).then(async c => {
      const hit = await c.match(req, { ignoreSearch: true });
      const red = fetch(req).then(r => {
        if (r.ok) c.put(req, r.clone());
        return r;
      }).catch(() => hit || (req.mode === 'navigate' ? c.match('index.html') : Response.error()));
      return hit ? (e.waitUntil(red), hit) : red;
    })
  );
});
