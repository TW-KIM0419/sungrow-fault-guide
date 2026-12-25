const CACHE_NAME = 'sungrow-client-v8-8';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './faults_public.json'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k.startsWith('sungrow-client-v') && k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Stale-While-Revalidate：優先秒開快取，同時背景更新最新檔案
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (!url.href.startsWith(self.registration.scope) ||
      !ASSETS.some(asset => new URL(asset, self.registration.scope).pathname === url.pathname)) return;

  // Online visits use the latest form. Offline bookmarks share the canonical cached page.
  if (event.request.mode === 'navigate') {
    const key = new URL(url.pathname, url.origin).href;
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const response = await fetch(event.request, {cache: 'no-cache'});
        if (response.ok) await cache.put(key, response.clone()).catch(() => {});
        return response;
      } catch (err) {
        return (await cache.match(key)) || Response.error();
      }
    })());
    return;
  }
  event.respondWith(
    caches.match(event.request, {cacheName:CACHE_NAME}).then(cached => {
      const fetchPromise = fetch(event.request).then(response => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        }
        return response;
      }).catch(() => cached);
      return cached || fetchPromise;
    })
  );
});
