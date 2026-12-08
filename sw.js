// Fresh copy when online, saved copy when offline or very slow.
var CACHE = "duuka-books-app-v1";
var FILES = ["./", "index.html", "manifest.json", "icon-192.png", "icon-512.png"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  var fresh = fetch(req).then(function (res) {
    if (!res.ok) return res;
    var copy = res.clone();
    return caches.open(CACHE).then(function (c) { return c.put(req, copy); }).then(function () { return res; });
  });
  e.waitUntil(fresh.catch(function () {}));
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(function (saved) {
    if (!saved) return fresh;
    var wait = new Promise(function (done) { setTimeout(function () { done(saved); }, 3000); });
    return Promise.race([fresh.then(function (r) { return r.ok ? r : saved; }, function () { return saved; }), wait]);
  }));
});
