// ================================================================
//  SHOPEE WEATHER WEAR — service-worker.js
//  Faz o site funcionar offline (PWA)
// ================================================================

const CACHE_NAME = 'shopee-clima-v1';

const FILES_TO_CACHE = [
  '/',
  '/index.html',
  '/colecao.html',
  '/sobre.html',
  '/style.css',
  '/app.js',
  '/config.js',
  '/manifest.json'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      console.log('[SW] Salvando arquivos no cache...');
      return cache.addAll(FILES_TO_CACHE);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(key => key !== CACHE_NAME)
            .map(key => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(cached => {
      return cached || fetch(event.request).catch(() => {
        return caches.match('/index.html');
      });
    })
  );
});
