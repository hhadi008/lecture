// Service worker : permet d'utiliser l'application sans connexion.
// Stratégie « réseau d'abord » : en ligne, on sert toujours la dernière version
// (et on met le cache à jour) ; hors ligne, on sert la copie enregistrée.
// Changer CACHE seulement pour forcer le nettoyage des anciennes copies.
const CACHE = 'petits-mots-v1';
// Vidéos (gros fichiers) : cache à part, rempli par la page et conservé entre les versions.
// Pour changer une vidéo, lui donner un nouveau nom de fichier.
const MEDIA = 'petits-mots-media';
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
      .then(keys => Promise.all(keys.filter(k => k.startsWith('petits-mots-') && k !== CACHE && k !== MEDIA).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname.includes('/media/')) { event.respondWith(mediaResponse(request)); return; }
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

// Vidéos : cache d'abord (lecture hors connexion), avec gestion des requêtes « Range »
// que les navigateurs envoient pour lire une vidéo (Safari les exige).
async function mediaResponse(request) {
  const cache = await caches.open(MEDIA);
  const hit = await cache.match(request.url, { ignoreSearch: true });
  if (!hit) return fetch(request);
  const range = request.headers.get('range');
  if (!range) return hit;
  const blob = await hit.blob();
  const size = blob.size;
  const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
  let start = 0, end = size - 1;
  if (m && m[1] !== '') { start = +m[1]; if (m[2] !== '') end = Math.min(+m[2], size - 1); }
  else if (m && m[2] !== '') { start = Math.max(0, size - +m[2]); }
  if (!m || start >= size || start > end) {
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  }
  return new Response(blob.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': hit.headers.get('Content-Type') || 'video/mp4',
      'Content-Range': `bytes ${start}-${end}/${size}`,
      'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes'
    }
  });
}
