// Service worker : permet d'utiliser l'application sans connexion.
// Stratégie « réseau d'abord » : en ligne, on sert toujours la dernière version
// (et on met le cache à jour) ; hors ligne, on sert la copie enregistrée.
// Changer CACHE seulement pour forcer le nettoyage des anciennes copies.
const CACHE = 'petits-mots-v1';
const CORE = [
  './',
  './manifest.webmanifest',
  './icons/icon-32.png',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './fonts/opendyslexic-400.woff2',
  './fonts/opendyslexic-700.woff2'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('petits-mots-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  // Toutes les pages (/, /index.html, ?…) correspondent à la même application.
  const key = request.mode === 'navigate' ? './' : request;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request);
      if (response.ok && !response.redirected) event.waitUntil(cache.put(key, response.clone()).catch(() => {}));
      return response;
    } catch (error) {
      const saved = await cache.match(key, { ignoreSearch: true });
      if (saved) return saved;
      return new Response('Pas de connexion. Ouvre d’abord l’application une fois avec Internet.', {
        status: 503,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    }
  })());
});
