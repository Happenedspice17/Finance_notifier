const CACHE_NAME = 'price-alert-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/vite.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS);
    })
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request);
    })
  );
});

// Push Notification listener
self.addEventListener('push', (event) => {
  const data = event.data ? event.data.json() : {};
  const title = data.title || 'Price Alert';
  const options = {
    body: data.body || 'Target price reached!',
    icon: '/vite.svg',
    badge: '/vite.svg'
  };

  event.waitUntil(self.registration.showNotification(title, options));
});
