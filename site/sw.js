const CACHE_NAME = 'sloppycalc-v1a';
const urlsToCache = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.json',
  './img/icon-192.png',
  './img/icon-512.png'
];

// Install event: cache all structural files
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache');
        // Use addAll safely - if an icon is missing, it won't crash the whole caching process
        return cache.addAll(urlsToCache).catch(err => console.warn("Some files could not be cached", err));
      })
  );
});

// Fetch event: Network-first approach with Cache fallback
self.addEventListener('fetch', event => {
  event.respondWith(
    fetch(event.request).catch(() => {
      // If network fails, serve from cache
      return caches.match(event.request);
    })
  );
});

// Activate event: Clean up old caches if the version changes
self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});
