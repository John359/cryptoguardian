const CACHE = 'cryptoguardian-v1';
const ASSETS = ['/cryptoguardian/', '/cryptoguardian/index.html', '/cryptoguardian/manifest.json'];

self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.url.includes('api.binance.com') || e.request.url.includes('fonts.')) {
    e.respondWith(fetch(e.request).catch(() => new Response('{"error":"offline"}')));
    return;
  }
  e.respondWith(fetch(e.request).then(r => {
    const c = r.clone();
    caches.open(CACHE).then(cache => cache.put(e.request, c));
    return r;
  }).catch(() => caches.match(e.request)));
});
self.addEventListener('push', e => {
  const d = e.data ? e.data.json() : {};
  e.waitUntil(self.registration.showNotification(d.title || '⛔ Guardian Alert', {
    body: d.body || 'Protection triggered on one of your positions',
    icon: '/cryptoguardian/icon-192.png',
    badge: '/cryptoguardian/icon-192.png',
    vibrate: [300, 100, 300, 100, 300],
    tag: 'guardian-alert', renotify: true
  }));
});
