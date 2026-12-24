/* sw.js: service worker for offline loading. Language: JavaScript (Service Worker + Cache API).
   Strategy: network-first HTML, cache-first assets. Bump CACHE on releases. */
var CACHE = "gopal-portfolio-v28";
/* Precache list: every file downloaded on install - JavaScript array */
var SHELL = ["./", "./index.html", "./styles.css", "./script.js", "./case-study.html", "./case-study-content.js", "./case-studies.js", "./writing.html", "./writing-puzzle-engine.html", "./writing-db-scheduler.html", "./favicon.svg", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./venom-cursor.svg", "./venom-cursor-bite.svg"];

/* Install event: download and store the app shell, then activate at once - JavaScript (service worker events) */
self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); })
  );
});

/* Activate event: remove old cache versions and take control of open pages - JavaScript */
self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

/* Fetch event: network-first for page loads, cache-first for static files - JavaScript (Fetch + Cache API) */
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // fonts etc: default network

  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req).then(function (res) {
        if (res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { return c.put(req, copy); });
        }
        return res;
      }).catch(function () {
        return caches.match(req, { ignoreSearch: true }).then(function (cached) {
          return cached || new Response("This page is not available offline.", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
        });
      })
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
        return res;
      });
    })
  );
});


