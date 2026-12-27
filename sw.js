/* Mapengo Innovations service worker.
 *
 * Strategy (see README, "Service worker"):
 *  - HTML navigations: network first with a bounded wait (NAV_TIMEOUT_MS). If the network is slow or
 *    down, serve the last cached copy of that page, else offline.html. The network request keeps
 *    running in the background and refreshes the cache, so stale HTML is never kept indefinitely.
 *  - Same-origin static assets (CSS, JS, images, fonts, manifest): stale-while-revalidate. Files are
 *    not fingerprinted, so a pure cache-first rule would pin old CSS and JS. Bump VERSION to drop
 *    every cache on the next visit.
 *  - Never intercepted: non-GET requests (form posts), cross-origin requests, Range and media requests.
 */
const VERSION = 'v13';
const SHELL = 'mapengo-shell-' + VERSION;
const PAGES = 'mapengo-pages-' + VERSION;
const ASSETS = 'mapengo-assets-' + VERSION;
const KEEP = [SHELL, PAGES, ASSETS];
const OFFLINE_URL = 'offline.html';
const NAV_TIMEOUT_MS = 4000;
const MAX_PAGES = 40;
const MAX_ASSETS = 150;

const SHELL_ASSETS = [
  './offline.html',
  './assets/css/main.css',
  './assets/img/logo.png',
  './assets/img/favicon-32.png',
  './site.webmanifest'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(SHELL)
      .then(cache => Promise.all(SHELL_ASSETS.map(u => cache.add(u).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('mapengo-') && !KEEP.includes(k)).map(k => caches.delete(k)));
    if (self.registration.navigationPreload) { try { await self.registration.navigationPreload.enable(); } catch (e) { /* optional */ } }
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

async function trim(cacheName, max) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}

function cacheable(response) {
  return response && response.status === 200 && response.type === 'basic';
}

/* Write a copy into a cache. Never rejects, so a failed or full cache can never affect the response. */
function store(cacheName, request, response, max) {
  return caches.open(cacheName)
    .then(cache => cache.put(request, response))
    .then(() => trim(cacheName, max))
    .catch(() => {});
}

async function navigate(event) {
  const request = event.request;
  const preload = event.preloadResponse;
  let writing = Promise.resolve();
  const network = (async () => {
    const pre = preload ? await preload : undefined;
    const response = pre || await fetch(request);
    if (cacheable(response)) writing = store(PAGES, request, response.clone(), MAX_PAGES);
    return response;
  })();
  // Registered now, while the event is still active, so the worker stays alive until the network
  // request and the cache write have both finished, even after a cached page was already shown.
  event.waitUntil(network.then(() => writing, () => {}).catch(() => {}));
  const timeout = new Promise(resolve => setTimeout(() => resolve(null), NAV_TIMEOUT_MS));
  try {
    const first = await Promise.race([network, timeout]);
    if (first) return first;
    const cached = await caches.match(request, { ignoreSearch: true });
    if (cached) return cached;
    return await network;       // nothing cached: keep waiting for the network
  } catch (err) {
    const cached = await caches.match(request, { ignoreSearch: true });
    return cached || (await caches.match(OFFLINE_URL)) || Response.error();
  }
}

async function revalidate(event) {
  const request = event.request;
  const cache = await caches.open(ASSETS);
  const cached = await cache.match(request);
  let writing = Promise.resolve();
  const refresh = fetch(request).then(response => {
    if (cacheable(response)) writing = store(ASSETS, request, response.clone(), MAX_ASSETS);
    return response;
  });
  event.waitUntil(refresh.then(() => writing, () => {}).catch(() => {}));
  if (cached) return cached;
  try { return await refresh; } catch (err) {
    const shell = await caches.match(request);
    return shell || Response.error();
  }
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/sw.js')) return;   // the worker script is never cached, so reads of it are never stale
  if (request.headers.has('range') || request.destination === 'video' || request.destination === 'audio') return;

  if (request.mode === 'navigate') { event.respondWith(navigate(event)); return; }
  if (/\.(?:css|js|mjs|png|jpe?g|webp|avif|gif|svg|ico|woff2?|ttf|json|webmanifest)$/i.test(url.pathname)) {
    event.respondWith(revalidate(event));
  }
});
