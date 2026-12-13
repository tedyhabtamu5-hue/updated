const V = 'cj-v5';
const SHELL = ['./', './index.html', './style.css', './app.js', './dl.js', './manifest.json', './logo.svg', './404.html'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(V);
    for (const u of SHELL) { try { await c.add(new Request(u, { cache: 'reload' })); } catch { } }
    self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== V).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', e => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  /* navigations: network first, cached shell as fallback — never a 404 screen */
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const r = await fetch(req);
        if (r && r.ok) { const c = await caches.open(V); c.put('./index.html', r.clone()); return r; }
        throw 0;
      } catch {
        return (await caches.match('./index.html')) || (await caches.match('./')) ||
          new Response('<h1 style="font-family:sans-serif;color:#95ff50;background:#04120b;padding:40px">CineJoy</h1>',
            { headers: { 'Content-Type': 'text/html' } });
      }
    })());
    return;
  }

  /* images + tmdb: cache first, refresh in background */
  const isImg = req.destination === 'image' || /\.(jpg|jpeg|png|webp|svg)$/i.test(url.pathname);
  const isApi = url.hostname === 'api.themoviedb.org';

  if (isImg || isApi) {
    e.respondWith((async () => {
      const hit = await caches.match(req);
      const net = fetch(req).then(async r => {
        if (r && (r.ok || r.type === 'opaque')) { const c = await caches.open(V); c.put(req, r.clone()); }
        return r;
      }).catch(() => null);
      return hit || (await net) || new Response('', { status: 200 });
    })());
    return;
  }

  /* everything else: stale while revalidate */
  e.respondWith((async () => {
    const hit = await caches.match(req);
    const net = fetch(req).then(async r => {
      if (r && r.ok) { const c = await caches.open(V); c.put(req, r.clone()); }
      return r;
    }).catch(() => null);
    return hit || (await net) || new Response('', { status: 200 });
  })());
});
