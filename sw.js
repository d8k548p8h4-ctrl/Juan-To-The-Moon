const V = "jttm-v8";
const FILES = ["./", "index.html", "manifest.webmanifest", "icon.png", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "boxer.jpg", "lv0.jpg", "lv1.jpg", "lv2.jpg", "lv3.jpg", "lv4.jpg", "lv5.jpg", "card0.jpg", "card1.jpg", "card2.jpg", "card3.jpg", "card4.jpg", "card5.jpg"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Réseau d'abord (les mises à jour arrivent seules), cache en secours hors ligne.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  if (new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request,{cache:"no-cache"}).then(r => {
      const copy = r.clone();
      caches.open(V).then(c => c.put(e.request, copy));
      return r;
    }).catch(() => caches.match(e.request).then(m => m || caches.match("./")))
  );
});
