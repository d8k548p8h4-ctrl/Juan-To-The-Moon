const V = "jttm-v9";
const FV = "jttm-fonts"; // polices Google : gardées d'une version à l'autre
const FONT_HOSTS = ["fonts.googleapis.com", "fonts.gstatic.com"];
const FILES = ["./", "index.html", "manifest.webmanifest", "icon.png", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "boxer.jpg", "lv0.jpg", "lv1.jpg", "lv2.jpg", "lv3.jpg", "lv4.jpg", "lv5.jpg", "card0.jpg", "card1.jpg", "card2.jpg", "card3.jpg", "card4.jpg", "card5.jpg"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== FV).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const u = new URL(e.request.url);
  // Polices : cache d'abord (gardées au premier passage en ligne), réseau sinon.
  if (FONT_HOSTS.includes(u.hostname)) {
    e.respondWith(
      caches.open(FV).then(c =>
        c.match(e.request, { ignoreVary: true }).then(m => m || fetch(e.request).then(r => {
          if (r && (r.ok || r.type === "opaque")) c.put(e.request, r.clone());
          return r;
        }))
      )
    );
    return;
  }
  if (u.origin !== self.location.origin) return;
  // Réseau d'abord (les mises à jour arrivent seules), cache en secours hors ligne.
  e.respondWith(
    fetch(e.request, { cache: "no-cache" }).then(r => {
      const copy = r.clone();
      caches.open(V).then(c => c.put(e.request, copy));
      return r;
    }).catch(() => caches.match(e.request).then(m => m || caches.match("./")))
  );
});
