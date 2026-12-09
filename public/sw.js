
// public/sw.js: offline support.
const CACHE = 'gcare-v2';
const SHELL = ['/', '/index.html', '/manifest.json'];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);

  if (
    req.method !== 'GET' ||
    url.origin !== location.origin ||
    url.pathname.startsWith('/api')
  ) {
    return;
  }

  // Pages: network first, then cached app shell.
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(async (response) => {
        if (response.ok) {
          const cache = await caches.open(CACHE);
          await cache.put('/index.html', response.clone());
        }
        return response;
      }).catch(() => caches.match('/index.html'))
    );
    return;
  }

  // Other files: cache first, then network.
  e.respondWith(
    caches.match(req).then(async (cachedResponse) => {
      if (cachedResponse) return cachedResponse;

      try {
        const response = await fetch(req);

        if (response.ok) {
          const cache = await caches.open(CACHE);
          await cache.put(req, response.clone());
        }

        return response;
      } catch (error) {
        return Response.error();
      }
    })
  );
});
