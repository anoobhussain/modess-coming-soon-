/* Modess app: network first so new website deployments are not stuck on an old banner. */
const CACHE_PREFIX = 'modess-pwa-';
const CACHE = CACHE_PREFIX + 'v5';
const ROOT = new URL('./', self.registration.scope);
const home = new URL('./index.html', ROOT).href;
const assets = [
  './', './index.html', './styles.css?v=11', './install.js', './slideshow.js', './effects.js', './manifest.json',
  './logo.png', './favicon.png', './favicon.ico',
  './img/banner/cat-evening.webp?v=7', './img/banner/mobile-banner.webp?v=7',
  './modess-slide-2.webp', './modess-slide-3.webp',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-180.png',
  './icons/maskable-512.png'
].map(path => new URL(path, ROOT).href);
const knownAssets = new Set(assets);

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(assets.map(url => new Request(url, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    await Promise.all((await caches.keys())
      .filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

async function fetchOrCache(request, fallback) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request, {cache:'no-cache'});
    if (response.ok && response.type !== 'opaque') {
      try { await cache.put(request, response.clone()); } catch (_) { /* Continue online. */ }
    }
    return response;
  } catch (error) {
    return (await cache.match(request)) ||
      (fallback ? await cache.match(fallback) : undefined) ||
      new Response('Modess is offline. Please reconnect and try again.', {
        status:503, headers:{'Content-Type':'text/plain; charset=utf-8'}
      });
  }
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== ROOT.origin) return;
  const homeNavigation = request.mode === 'navigate' &&
    (url.pathname === ROOT.pathname || url.pathname === new URL(home).pathname);
  if (homeNavigation) {
    event.respondWith(fetchOrCache(request, home));
  } else if (knownAssets.has(url.href)) {
    event.respondWith(fetchOrCache(request));
  }
});
