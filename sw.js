// Minimal service worker for app-shell caching
const CACHE = "jp-wotd-v1";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.map(k => k === CACHE ? null : caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  // Cache first for same-origin app shell
  if (url.origin === location.origin && (ASSETS.includes(url.pathname.replace(/^\//,"")) || url.pathname === "/" )) {
    event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request)));
  }
  // The remote iframe should go to network
});
