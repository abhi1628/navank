// Navank service worker: works offline after the first visit.
// Change VERSION whenever you upload new files so visitors get the update.
const VERSION = 'navank-v4';
const CORE = [
  './', 'index.html', 'copyright.html', 'manifest.webmanifest',
  'assets/css/style.css?v=4', 'assets/js/app.js?v=4', 'assets/js/engine.js?v=4', 'assets/js/content.js?v=4', 'assets/js/content.hi.js?v=4', 'assets/js/i18n.js?v=4',
  'assets/fonts/marcellus-latin-400-normal.woff2', 'assets/fonts/hanken-grotesk-latin-wght-normal.woff2',
  'assets/favicon.svg', 'assets/icons/icon-192.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const isPage = req.mode === 'navigate' || req.headers.get('accept')?.includes('text/html');
  if (isPage) {
    // pages: network first, cached copy when offline
    e.respondWith(fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(VERSION).then((c) => c.put(req, copy));
      return res;
    }).catch(() => caches.match(req).then((r) => r || caches.match('index.html'))));
  } else {
    // assets: cache first, then network (and cache it)
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
      return res;
    })));
  }
});
