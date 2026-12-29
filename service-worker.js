// Opens the app without internet. Other apps share this address, so touch only this app's own saved copy.
const MINE = "phone-app:language-islands@", CACHE = MINE + "1.0.0", FILES = ["./", "index.html", "manifest.webmanifest", "icon.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith(MINE) && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
// The newest page when online, the saved copy when not. "no-cache" skips GitHub's ten-minute browser copy.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try { const r = await fetch(e.request, { cache: "no-cache" }); if (r.ok) e.waitUntil(cache.put(e.request, r.clone())); return r; }
    catch (error) { const kept = await cache.match(e.request, { ignoreSearch: true }); if (kept) return kept; throw error; }
  })());
});
