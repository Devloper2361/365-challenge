const CACHE_VERSION = '365-challenge-v4';
const CACHE_PREFIX = '365-challenge-';

const CORE_ASSETS = [
  '/',
  '/manifest.json',
  '/favicon.ico',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-512.png',
  '/icons/apple-touch-icon.png',
];

const STATIC_EXT_PATTERN = /\.(?:js|css|woff2?|png|svg|json|ico)$/i;

function isSameOriginGet(request) {
  if (request.method !== 'GET') return false;
  try {
    const url = new URL(request.url);
    return url.origin === self.location.origin;
  } catch {
    return false;
  }
}

function isStaticAsset(url) {
  if (url.pathname.startsWith('/_next/static/')) return true;
  if (url.pathname.startsWith('/icons/')) return true;
  if (url.pathname === '/manifest.json') return true;
  return STATIC_EXT_PATTERN.test(url.pathname);
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_VERSION);
      await Promise.allSettled(
        CORE_ASSETS.map(async (assetUrl) => {
          try {
            const response = await fetch(assetUrl, { cache: 'reload' });
            if (response && response.ok) {
              await cache.put(assetUrl, response);
            }
          } catch {
            // Skip individual missing/unreachable optional asset so install succeeds
          }
        })
      );
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names
          .filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_VERSION)
          .map((oldName) => caches.delete(oldName))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || data.type !== 'CACHE_ASSETS' || !Array.isArray(data.urls)) {
    return;
  }

  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_VERSION);
      const uniqueUrls = Array.from(new Set(data.urls)).filter((raw) => {
        if (typeof raw !== 'string') return false;
        try {
          const parsed = new URL(raw, self.location.origin);
          return parsed.origin === self.location.origin;
        } catch {
          return false;
        }
      });

      await Promise.allSettled(
        uniqueUrls.map(async (rawUrl) => {
          try {
            const existing = await cache.match(rawUrl);
            if (existing) return;
            const response = await fetch(rawUrl);
            if (response && response.ok) {
              await cache.put(rawUrl, response);
            }
          } catch {
            // Silently ignore individual transient fetch failures
          }
        })
      );

      if (event.source && typeof event.source.postMessage === 'function') {
        event.source.postMessage({ type: 'CACHE_COMPLETE' });
      }
    })()
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (!isSameOriginGet(request)) return;

  const url = new URL(request.url);

  // Navigation requests: Network-first with cached '/' offline fallback
  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_VERSION);
        try {
          const networkResponse = await fetch(request);
          if (networkResponse && networkResponse.ok) {
            cache.put('/', networkResponse.clone()).catch(() => {});
          }
          return networkResponse;
        } catch {
          const cachedExact = await cache.match(request);
          if (cachedExact) return cachedExact;
          const cachedRoot = await cache.match('/');
          if (cachedRoot) return cachedRoot;
          return new Response('Offline', {
            status: 503,
            statusText: 'Service Unavailable',
            headers: { 'Content-Type': 'text/plain; charset=utf-8' },
          });
        }
      })()
    );
    return;
  }

  // Static assets: Cache-first with network fallback + runtime caching
  if (isStaticAsset(url)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_VERSION);
        const cached = await cache.match(request);
        if (cached) return cached;

        try {
          const networkResponse = await fetch(request);
          if (networkResponse && networkResponse.ok) {
            cache.put(request, networkResponse.clone()).catch(() => {});
          }
          return networkResponse;
        } catch {
          return new Response('', { status: 504, statusText: 'Offline' });
        }
      })()
    );
  }
});
