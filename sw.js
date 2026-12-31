const CACHE = 'chenyuan-v100-10.0.0';
const ASSETS = ['./', './index.html', './version.js', './author-config.js', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
function offlineFallback(req) {
  const path = new URL(req.url).pathname;
  if (/\.js($|\?)/.test(path) || path.endsWith('.js')) {
    return new Response('', { status: 200, headers: { 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': 'no-store' } });
  }
  if (path.endsWith('.json') || path.endsWith('.webmanifest')) {
    return new Response('{}', { status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8' } });
  }
  return new Response('', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  if (url.pathname.endsWith('/version.js') || url.pathname.endsWith('/author-config.js')) {
    const key = url.pathname.endsWith('/version.js') ? './version.js' : './author-config.js';
    e.respondWith(
      fetch(req, { cache: 'no-store' }).then(res => {
        if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(key, copy)); return res; }
        return caches.match(key).then(hit => hit || new Response('', { status: 200, headers: { 'Content-Type': 'application/javascript; charset=utf-8' } }));
      }).catch(() => caches.match(key).then(hit => hit || new Response('', { status: 200, headers: { 'Content-Type': 'application/javascript; charset=utf-8' } })))
    );
    return;
  }

  if (req.mode === 'navigate' || url.pathname.endsWith('/index.html') || url.pathname.endsWith('/')) {
    e.respondWith(
      fetch(req).then(res => {
        if (res && res.ok && res.headers.get('content-type') && res.headers.get('content-type').includes('text/html')) {
          const copy = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy));
        }
        return res;
      }).catch(() => caches.match('./index.html').then(hit => hit || caches.match('./')))
    );
    return;
  }

  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res; }
      return offlineFallback(req);
    }).catch(() => offlineFallback(req)))
  );
});
self.addEventListener('message', e => { if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting(); });
