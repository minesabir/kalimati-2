const CACHE_NAME = "kalimati-v2";
const BASE_PATH = new URL(self.registration.scope).pathname.replace(/\/$/, "");
const appUrl = (path) => `${BASE_PATH}${path}`;
const APP_SHELL = [
  appUrl("/"),
  appUrl("/offline.html"),
  appUrl("/manifest.webmanifest"),
  appUrl("/icon-192.png"),
  appUrl("/icon-512.png"),
  appUrl("/images/kalimati-mascot.png"),
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(appUrl("/"), copy));
          return response;
        })
        .catch(
          async () =>
            (await caches.match(appUrl("/"))) ||
            caches.match(appUrl("/offline.html")),
        ),
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (!response || response.status !== 200 || response.type === "opaque") {
          return response;
        }
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        return response;
      });
    }),
  );
});
