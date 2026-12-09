const CACHE = 'aspa-v6';
const BASE = ['./', 'index.html', 'manifest.webmanifest', 'data/catalogo.json', 'icons/icon-192.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const k = await caches.keys();
    await Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)));
    if (self.registration.navigationPreload) await self.registration.navigationPreload.enable();
    await self.clients.claim();
  })());
});

const guardar = async (req, res) => {
  if (res && res.ok && res.type === 'basic') {
    const c = await caches.open(CACHE);
    await c.put(req, res.clone());
  }
  return res;
};

async function pagina(e) {
  const c = await caches.open(CACHE);
  const red = (async () => {
    const pre = await e.preloadResponse;
    const res = pre || await fetch(e.request, { cache: 'no-cache' });
    if (res.ok) await c.put('index.html', res.clone());
    return res;
  })();
  const espera = new Promise(r => setTimeout(r, 3500, null));
  try {
    const res = await Promise.race([red, espera]);
    if (res) return res;
    const hit = await c.match('index.html');
    if (hit) {
      e.waitUntil(red.catch(() => undefined));
      return hit;
    }
    return await red;
  } catch {
    return (await c.match('index.html')) || Response.error();
  }
}

async function primeroCache(req) {
  const hit = await caches.match(req);
  if (hit) return hit;
  return guardar(req, await fetch(req));
}

async function revalidar(e) {
  const req = e.request;
  const hit = await caches.match(req, { ignoreSearch: true });
  const red = fetch(req.url, { cache: 'no-cache' }).then(r => guardar(req, r)).catch(() => hit || Response.error());
  if (hit) {
    e.waitUntil(red.catch(() => undefined));
    return hit;
  }
  return red;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (req.mode === 'navigate') return e.respondWith(pagina(e));
  if (/\/(assets|img|icons)\//.test(url.pathname)) return e.respondWith(primeroCache(req));
  e.respondWith(revalidar(e));
});
