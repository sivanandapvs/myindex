/**
 * GDI Service Worker
 * Strategy:
 *   - CDN assets (versioned):  Cache-First
 *   - Everything else:         left to the browser
 */

const CACHE_VERSION = 'gdi-2.6.0';
const CDN_ORIGIN = 'https://cdn.jsdelivr.net';

// ── Install ───────────────────────────────────────────────────────────────────
self.addEventListener('install', event => {
  self.skipWaiting();
});

// ── Activate — purge old caches ───────────────────────────────────────────────
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== CACHE_VERSION)
          .map(key => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// ── Fetch ─────────────────────────────────────────────────────────────────────
self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);

  // 1. Never intercept non-GET or chrome-extension requests
  if (request.method !== 'GET') return;
  if (url.protocol === 'chrome-extension:') return;

  // 2. CDN assets — Cache-First
  if (url.origin === CDN_ORIGIN || url.hostname.endsWith('.jsdelivr.net')) {
    event.respondWith(cacheFirst(request));
    return;
  }

  // 3. Other CDN origins used by GDI (video.js, plyr)
  const cdnHosts = [
    'vjs.zencdn.net',
    'cdn.plyr.io',
  ];
  if (cdnHosts.some(h => url.hostname === h || url.hostname.endsWith('.' + h))) {
    event.respondWith(cacheFirst(request));
    return;
  }

  // Everything on this site itself (pages, settings, file links) is private and
  // changes, so it always comes from the network and is never stored.
});

// ── Strategies ────────────────────────────────────────────────────────────────

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;

  try {
    const networkResponse = await fetch(request);
    if (networkResponse.ok) {
      const cache = await caches.open(CACHE_VERSION);
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch {
    return new Response('Offline — resource not cached', { status: 503 });
  }
}
