const CACHE = 'ak-portfolio-v1';
const ROOT = new URL('./', self.location.href);
const CORE = ["./","./index.html","./manifest.webmanifest","./assets/css/style.css","./assets/css/portfolio-v2.css","./assets/css/pwa.css","./assets/js/script.js","./assets/js/portfolio-core.js","./assets/js/portfolio-v2.js","./assets/js/visitor.js","./assets/js/pwa.js","./assets/data/portfolio-knowledge.json","./assets/images/my-avatar.png","./assets/images/pwa-192.png","./assets/images/pwa-512.png"];
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE.map(path => new Request(new URL(path, ROOT), {cache:'reload'}))))));
self.addEventListener('activate', event => event.waitUntil((async () => { for (const key of await caches.keys()) if (key.startsWith('ak-portfolio-') && key !== CACHE) await caches.delete(key); await self.clients.claim(); })()));
self.addEventListener('fetch', event => {
  const request = event.request, url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== ROOT.origin || !url.pathname.startsWith(ROOT.pathname)) return;
  if (request.mode !== 'navigate' && !url.pathname.startsWith(ROOT.pathname + 'assets/') && !CORE.some(path => new URL(path, ROOT).pathname === url.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request);
      if (response.ok && response.type === 'basic') await cache.put(request, response.clone());
      return response;
    } catch (error) {
      const stored = await cache.match(request);
      if (stored) return stored;
      if (request.mode === 'navigate') return (await cache.match(new URL('./index.html', ROOT))) || Response.error();
      return Response.error();
    }
  })());
});