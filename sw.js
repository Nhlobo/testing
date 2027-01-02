/* Mapengo Innovations service worker.
 *
 * Strategy (see README, "Service worker"):
 *  - HTML navigations: network first with a bounded wait (NAV_TIMEOUT_MS). If the network is slow or
 *    down, serve the last cached copy of that page, else offline.html. The network request keeps
 *    running in the background and refreshes the cache, so stale HTML is never kept indefinitely.
 *  - Same-origin static assets (CSS, JS, images, fonts, manifest): stale-while-revalidate. Files are
 *    not fingerprinted, so a pure cache-first rule would pin old CSS and JS. Bump VERSION to drop
 *    every cache on the next visit.
 *  - Core pages (the main navigation, the Blog listing and every article) and the CSS and JS they need are
 *    stored on install in the shell cache, so they open offline even if the visitor never opened them
 *    online. A fresher copy kept from a visit always wins over the install-time copy.
 *  - Never intercepted: non-GET requests (form posts), cross-origin requests, Range and media requests.
 */
const VERSION = 'v16';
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
  './assets/css/pages.css',
  './assets/css/home.css',
  './assets/css/inner.css',
  './assets/css/services.css',
  './assets/css/work.css',
  './assets/css/tech.css',
  './assets/css/landing.css',
  './assets/js/components.js',
  './assets/js/main.js',
  './assets/js/home.js',
  './assets/img/logo.png',
  './assets/img/favicon.svg',
  './assets/img/favicon-32.png',
  './site.webmanifest'
];

/* Pages stored on install. Keep in step with the main navigation in assets/js/components.js and with
 * blog/posts/ (tests/sw-core-pages.test.js checks both). */
const CORE_PAGES = [
  './',
  './services/',
  './work/',
  './pricing/',
  './about/',
  './technologies/',
  './blog/',
  './blog/posts/building-mobile-apps-south-africa/',
  './blog/posts/designing-for-africa/',
  './blog/posts/digital-transformation-sa/',
  './careers/',
  './contact/'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(SHELL)
      .then(cache => Promise.all(
        SHELL_ASSETS.concat(CORE_PAGES).map(u => cache.add(new Request(u, { cache: 'reload' })).catch(() => {}))
      ))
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
  return response && response.status === 200 && response.type === 'basic' && !response.redirected;
}

/* Write a copy into a cache. Never rejects, so a failed or full cache can never affect the response. */
function store(cacheName, request, response, max) {
  return caches.open(cacheName)
    .then(cache => cache.put(request, response))
    .then(() => trim(cacheName, max))
    .catch(() => {});
}

/* Find a stored copy of a page. A copy kept from a visit (PAGES) is newer than the install-time copy (SHELL).
 * /blog and /blog/ are the same page, as are /x/ and /x/index.html, so each form is tried. */
async function lookup(request) {
  const url = new URL(request.url);
  url.search = ''; url.hash = '';
  const forms = [url.href];
  if (url.pathname.endsWith('/index.html')) forms.push(url.href.slice(0, -'index.html'.length));
  else if (url.pathname.endsWith('/')) forms.push(url.href + 'index.html');
  else forms.push(url.href + '/', url.href + '/index.html');
  for (const name of [PAGES, SHELL]) {
    const cache = await caches.open(name);
    for (const form of forms) {
      const hit = await cache.match(form, { ignoreSearch: true });
      if (hit) return hit;
    }
  }
  return undefined;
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
    const cached = await lookup(request);
    if (cached) return cached;
    return await network;       // nothing cached: keep waiting for the network
  } catch (err) {
    const cached = await lookup(request);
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
