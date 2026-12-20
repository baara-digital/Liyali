// Service Worker simple pour Layali — Les Mille et Une Nuits de l'Arabe
// Compatible avec un déploiement en sous-dossier (ex: https://baara-digital.github.io/Liyali/)
// Stratégie :
// - Shell applicatif & icônes préchargés relativement au scope du Service Worker.
// - Navigation HTML en Network-First (repli hors-ligne vers la page en cache).
// - Ressources statiques & polices Google en Stale-While-Revalidate.
// - Les appels /api/* (TTS audio), Firebase Auth/Firestore et requêtes non-GET ne sont jamais mis en cache ici.

const CACHE_NAME = 'layali-shell-v3';

const SCOPE_PATH = (() => {
  try {
    const scopeUrl = new URL(self.registration.scope);
    return scopeUrl.pathname.endsWith('/') ? scopeUrl.pathname : `${scopeUrl.pathname}/`;
  } catch {
    return './';
  }
})();

function toScopedUrl(relativePath) {
  const clean = String(relativePath || '').replace(/^\/+/, '');
  return `${SCOPE_PATH}${clean}`;
}

const PRECACHE_URLS = [
  toScopedUrl(''),
  toScopedUrl('manifest.json'),
  toScopedUrl('icon.svg'),
  toScopedUrl('pwa-192x192.png'),
  toScopedUrl('pwa-512x512.png'),
  toScopedUrl('apple-touch-icon.png'),
];

const STATIC_EXTENSION_RE = /\.(?:js|css|png|jpg|jpeg|webp|svg|ico|woff|woff2|json)$/i;
const FONT_HOST_RE = /^https:\/\/fonts\.(?:googleapis|gstatic)\.com$/i;
const SKIP_HOST_RE = /(?:firestore|identitytoolkit|securetoken|firebaseio|firebaseapp|firebase\.googleapis|accounts\.google)\.com$/i;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.allSettled(
          PRECACHE_URLS.map((url) =>
            fetch(url, { cache: 'reload' }).then((response) => {
              if (response.ok) {
                return cache.put(url, response);
              }
              return undefined;
            })
          )
        )
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

function shouldHandleRequest(request, url) {
  if (request.method !== 'GET') return false;
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;
  if (SKIP_HOST_RE.test(url.hostname)) return false;

  const isSameOrigin = url.origin === self.location.origin;

  if (isSameOrigin) {
    if (url.pathname.includes('/api/')) return false;
    if (url.pathname === toScopedUrl('sw.js')) return false;
    // Laisse passer les modules Vite internes en dev
    if (
      url.pathname.includes('/@vite') ||
      url.pathname.includes('/@react-refresh') ||
      url.pathname.includes('/@fs/') ||
      url.pathname.includes('/node_modules/') ||
      url.pathname.includes('/src/')
    ) {
      return false;
    }
    return request.mode === 'navigate' || STATIC_EXTENSION_RE.test(url.pathname);
  }

  return FONT_HOST_RE.test(url.origin);
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (!shouldHandleRequest(request, url)) {
    return;
  }

  const appShellUrl = toScopedUrl('');

  // Pages HTML : Network-First avec repli hors-ligne
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(appShellUrl, copy)).catch(() => {});
          }
          return response;
        })
        .catch(() =>
          caches.match(request).then((cached) => cached || caches.match(appShellUrl))
        )
    );
    return;
  }

  // Ressources statiques & polices : Stale-While-Revalidate
  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response && (response.ok || response.type === 'opaque')) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {});
          }
          return response;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});
