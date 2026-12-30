// Nur vollständige, geprüfte App-Dateien für den Offline-Start verwenden.
const CACHE = 'zm-rechnung-v6';
const FILES = ['./index.html', './styles.css', './gate.js?v=5', './app.js',
  './core.js', './parser.js', './providers.js', './localai.js', './pdfgen.js', './seed.js'];
const OPTIONAL = ['./manifest.json', './assets/icon-192.png', './assets/icon-512.png', './assets/qr-website.png'];
const absolute = path => new URL(path, self.registration.scope).href;
const urls = new Set([...FILES, ...OPTIONAL].map(absolute));

function usable(response, url) {
  if (!response.ok) return false;
  const type = response.headers.get('content-type') || '';
  if (url.pathname.endsWith('.js')) return /javascript|ecmascript/i.test(type);
  if (url.pathname.endsWith('.css')) return /text\/css/i.test(type);
  if (url.pathname.endsWith('.html')) return /text\/html/i.test(type);
  return true;
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(FILES.map(async path => {
      const url = new URL(absolute(path));
      const response = await fetch(url.href, { cache: 'reload' });
      if (!usable(response, url)) throw new Error('Unvollständige App-Datei: ' + path);
      await cache.put(url.href, response);
    }));
    await Promise.all(OPTIONAL.map(path => cache.add(absolute(path)).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('zm-rechnung-') && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const home = request.mode === 'navigate' &&
    [absolute('./'), absolute('./index.html')].includes(url.origin + url.pathname);
  const key = home ? absolute('./index.html') : url.href;
  if (!urls.has(key)) return;
  event.respondWith((async () => {
    const cached = await caches.match(key, { cacheName: CACHE }).catch(() => null);
    if (!cached) return fetch(request);
    if (!home && request.cache !== 'reload') return cached;
    // Bei instabilem Netz den letzten vollständigen Stand zügig anzeigen.
    const network = fetch(request, { cache: 'no-cache' })
      .then(response => usable(response, new URL(key)) ? response : cached)
      .catch(() => cached);
    return Promise.race([network, new Promise(resolve => setTimeout(() => resolve(cached), 3500))]);
  })());
});
