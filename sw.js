// Permite abrir la app sin conexión. Con conexión, busca primero la versión nueva.
const CACHE = 'entreno-1';
const FILES = ['./', 'index.html', 'datos-locales.js', 'manifest.webmanifest', 'icono-192.png', 'icono-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), saved = await cache.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') cache.put(e.request, r.clone()); return r; });
    if (!saved) return net;
    // con mala señal no espera más de 2 segundos
    return Promise.race([net, new Promise(ok => setTimeout(ok, 2000, saved))]).catch(() => saved);
  })());
});
