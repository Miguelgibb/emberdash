// Emberdash offline cache. Bump VERSION whenever index.html changes so phones pick up the update.
const VERSION = 'emberdash-v1';
const FILES = [
  './', './index.html', './manifest.webmanifest', './fonts/fonts.css',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png',
  './icons/apple-touch-icon.png', './icons/favicon-32.png',
  "./fonts/140f1dd5bf.woff2",
  "./fonts/28c0b136ff.woff2",
  "./fonts/42a70c26d3.woff2",
  "./fonts/4f52d62547.woff2",
  "./fonts/5cfda61deb.woff2",
  "./fonts/82b5af4b06.woff2",
  "./fonts/8739727e3c.woff2",
  "./fonts/91d7c5f116.woff2",
  "./fonts/b3908b518e.woff2",
  "./fonts/c38671148b.woff2",
  "./fonts/ddcdac6f72.woff2",
  "./fonts/f87323f453.woff2"
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // Page: try network first so updates arrive, fall back to cache offline.
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => {
      const copy = r.clone(); caches.open(VERSION).then(c => c.put('./index.html', copy)); return r;
    }).catch(() => caches.match('./index.html')));
    return;
  }
  // Everything else: cache first.
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
