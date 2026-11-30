/* Fonte — service worker : hors connexion */
var V = 'fonte-v2';
var ASSETS = ["./", "index.html", "styles.css", "data.js", "mannequin.js", "app.js", "play.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "sounds/mix_321.webm", "sounds/mix_cote_01.webm", "sounds/mix_cote_02.webm", "sounds/mix_fin-exercice.webm", "sounds/mix_fin-seance.webm", "sounds/mix_fin-serie_01.webm", "sounds/mix_fin-serie_02.webm", "sounds/mix_go_01.webm", "sounds/mix_go_02.webm", "sounds/mix_pause.webm", "sounds/mix_record.webm", "sounds/mix_reprise.webm"];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(V).then(function (c) { return c.addAll(ASSETS.map(function (u) { return new Request(u, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== V && k !== 'fonte-fonts'; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open('fonte-fonts').then(function (c) {
      return c.match(req).then(function (hit) {
        var net = fetch(req).then(function (res) { c.put(req, res.clone()); return res; }).catch(function () { return hit; });
        return hit || net;
      });
    }));
    return;
  }
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(function (res) { var cp = res.clone(); caches.open(V).then(function (c) { c.put('index.html', cp); }); return res; })
      .catch(function () { return caches.match('index.html'); }));
    return;
  }
  e.respondWith(caches.match(req).then(function (hit) {
    var net = fetch(req).then(function (res) { if (res.ok) { var cp = res.clone(); caches.open(V).then(function (c) { c.put(req, cp); }); } return res; }).catch(function () { return hit; });
    return hit || net;
  }));
});
