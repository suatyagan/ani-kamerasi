// Anı Kamerası: uygulama olarak yüklenebilmesi için basit service worker.
// Sayfalar her zaman önce internetten alınır (güncel kalsın); internet yoksa son kopya gösterilir.
// Supabase ve diğer dış adreslere hiç karışmaz.
const CACHE = "ak-v1";
const CORE = ["./panel.html", "./style.css", "./common.js", "./config.js", "./icons/icon-192.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request; const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith(fetch(req).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || new Response("İnternet bağlantısı yok. Bağlanınca tekrar deneyin.", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } }))));
});
