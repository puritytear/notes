const cacheName = 'notes-shell-v1';
const files = ['./', './index.html', './style.css', './script.js', './manifest.json',
  './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(files)));
});

self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (!files.some(file => new URL(file, self.location.href).pathname === url.pathname)) return;

  event.respondWith((async () => {
    try {
      const response = await fetch(request);
      if (response.ok) {
        const copy = response.clone();
        await caches.open(cacheName).then(cache => cache.put(url.pathname, copy)).catch(() => {});
      }
      return response;
    } catch {
      const cache = await caches.open(cacheName);
      return (await cache.match(request, {ignoreSearch:true})) || Response.error();
    }
  })());
});
