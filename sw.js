// Startet sofort aus dem Cache (auch offline) und holt neue Fassungen im Hintergrund.
// Eine geänderte Seite erscheint deshalb erst einen Start später.
const CACHE = "montagsmaler-v1";
const FILES = ["./", "manifest.webmanifest", "fonts/caveat-brush.woff2", "fonts/nunito.woff2", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("montagsmaler-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  const key = e.request.mode === "navigate" ? "./" : e.request;
  const fresh = fetch(e.request.url, {cache: "no-cache"}).then(async r => {
    if (r.ok) await (await caches.open(CACHE)).put(key, r.clone());
    return r;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.match(key).then(hit => hit || fresh));
});
