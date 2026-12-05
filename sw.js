// Mariam IA — service worker
// Changer VERSION à chaque mise à jour pour forcer le rafraîchissement du cache.
const VERSION = 'mariam-v1.1.0';
const COQUILLE = ['/', '/index.html', '/manifest.json', '/icon.svg', '/icon-192.png', '/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(COQUILLE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(cles => Promise.all(cles.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // Jamais de cache pour l'API ni pour les requêtes non GET
  if (e.request.method !== 'GET' || url.pathname.startsWith('/api/')) return;

  // Pages : réseau d'abord, cache si hors ligne
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request)
        .then(r => { const copie = r.clone(); caches.open(VERSION).then(c => c.put('/index.html', copie)); return r; })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }

  // Fichiers statiques et bibliothèques CDN : cache d'abord
  e.respondWith(
    caches.match(e.request).then(enCache => enCache || fetch(e.request).then(r => {
      if (r.ok && (url.origin === location.origin || url.hostname === 'cdnjs.cloudflare.com')) {
        const copie = r.clone();
        caches.open(VERSION).then(c => c.put(e.request, copie));
      }
      return r;
    }))
  );
});
