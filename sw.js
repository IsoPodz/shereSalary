/* github-pages-share/sw.js | Service Worker | Offline Cache (Sub-Path Safe for GitHub Pages) */
'use strict';

const CACHE_NAME = 'salary-2027-pwa-v37';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS.map((u) => new Request(u, { cache: 'no-cache' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const fetchFresh = () => {
    try {
      return fetch(new Request(req, { cache: 'no-cache' })).catch(() => fetch(req));
    } catch (e) {
      return fetch(req);
    }
  };

  event.respondWith(
    fetchFresh()
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((cached) => {
        if (cached) return cached;
        if (req.mode === 'navigate') {
          return caches.match('./index.html')
            .then((idx) => idx || caches.match('./'))
            .then((fallback) => fallback || new Response('Offline', { status: 503, statusText: 'Offline' }));
        }
        return new Response('', { status: 503, statusText: 'Offline' });
      }))
  );
});
