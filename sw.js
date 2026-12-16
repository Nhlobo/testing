const CACHE_NAME = 'mapengo-static-v9';
const OFFLINE_URL = 'offline.html';

const CORE_ASSETS = [
  './',
  './index.html',
  './offline.html',
  './assets/css/main.css',
  './assets/css/pages.css',
  './assets/css/home.css',
  './assets/css/landing.css',
  './assets/css/work.css',
  './assets/css/tech.css',
  './assets/css/cases.css',
  './assets/css/services.css',
  './assets/js/company.js',
  './assets/css/inner.css',
  './assets/js/main.js',
  './assets/js/components.js',
  './assets/js/home.js',
  './assets/img/logo.png',
  './assets/img/favicon-32.png',
  './assets/img/icon-192.png',
  './site.webmanifest',
  './assets/img/favicon-16.png',
  './contact/',
  './services/',
  './work/',
  './about/'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  // Let the browser handle media and partial (Range) requests itself so video plays and seeks
  if (event.request.headers.has('range') || event.request.destination === 'video' || event.request.destination === 'audio') return;

  event.respondWith(
    fetch(event.request)
      .then(response => {
        if (response && response.status === 200 && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy)).catch(() => {});
        }
        return response;
      })
      .catch(() => caches.match(event.request).then(cached => {
        if (cached) return cached;
        if (event.request.mode === 'navigate') return caches.match(OFFLINE_URL);
        return Promise.reject(new Error('Offline and no cache match'));
      }))
  );
});
