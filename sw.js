// Offline mode: use the network when there is one, otherwise the saved copy
const CACHE = "lockin-v1";
const HOSTS = ["fonts.googleapis.com", "fonts.gstatic.com", "cdnjs.cloudflare.com", "cdn.jsdelivr.net"];

self.addEventListener("install", event => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE).then(cache => cache.add(new Request("./", { cache: "reload" }))));
});
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));

self.addEventListener("fetch", event => {
  const request = event.request, url = new URL(request.url);
  // Supabase is never cached, so scores are always live
  if (request.method !== "GET" || (url.origin !== location.origin && !HOSTS.includes(url.hostname))) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const key = request.mode === "navigate" ? "./" : request;
    try {
      const response = await fetch(request);
      if (response.ok || response.type === "opaque") await cache.put(key, response.clone());
      return response;
    } catch (error) {
      const saved = await cache.match(key);
      if (saved) return saved;
      throw error;
    }
  })());
});
