/* Offline-Cache der App-Huelle. KI-Modelle (Whisper/Tesseract) werden separat gecacht. */
const CACHE = 'zm-rechnung-v5';
const FILES = ['./', './index.html', './styles.css', './gate.js?v=5', './app.js', './core.js', './parser.js', './providers.js', './localai.js', './pdfgen.js', './seed.js', './manifest.json', './assets/icon-192.png', './assets/icon-512.png', './assets/qr-website.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then(async (c) => {
    for (const f of FILES) { try { await c.add(f); } catch (_) {} }
    self.skipWaiting();
  }));
});
self.addEventListener('activate', (e) => {
  // Nur eigene alte Caches loeschen – den Cache der Haupt-Website (Root-SW) in Ruhe lassen
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('zm-rechnung-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return; // CDN/KI nicht abfangen
  e.respondWith(fetch(e.request).then((r) => {
    const copy = r.clone();
    caches.open(CACHE).then((c) => c.put(e.request, copy));
    return r;
  }).catch(() => caches.match(e.request)));
});
