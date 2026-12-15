// BAYRAMZADA ACADEMY Service Worker. Yalnız tətbiq fayllarını keşləyir; istifadəçi datasına (IndexedDB) toxunmur.
const VERSION = "ab-32c2be7ff432";
const PRECACHE = ["./","app.config.json","assets/lab-py.js","assets/lab-sql.js","assets/main-76c598d7.js","assets/styles-ba1f5942.css","content/M01.json","content/M02.json","content/M03.json","content/M04.json","content/M05.json","content/M10.json","content/M11.json","content/M12.json","content/curriculum.json","content/index.json","datasets/D01_mini_retail.sql","datasets/D01_mini_sales_flat.csv","datasets/D12_mini_customers_raw.csv","datasets/D12_mini_orders_raw.csv","datasets/HR_schema_sqlite.sql","datasets/M04_D12_cedvelleri.sql","datasets/index.json","icons/icon-180.png","icons/icon-192.png","icons/icon-512.png","icons/icon.svg","index.html","manifest.webmanifest","yoxla.html","yoxla.js"];
// Laboratoriya kitabxanaları (Pyodide, sqlite-wasm): yalnız sabitlənmiş versiya ünvanları, ilk istifadədə keşlənir, tətbiq yenilənəndə silinmir
const LAB = "lab-assets-1";
const LAB_PREFIXES = ["https://cdn.jsdelivr.net/pyodide/v314.0.8/", "https://cdn.jsdelivr.net/npm/@sqlite.org/sqlite-wasm@3.55.0-build1/"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(PRECACHE.map(u => new Request(u, { cache: "reload" }))))); });
self.addEventListener("activate", e => { e.waitUntil((async () => { for (const k of await caches.keys()) if ((k.startsWith("bb-") || k.startsWith("ab-")) && k !== VERSION) await caches.delete(k); await self.clients.claim(); })()); });
self.addEventListener("message", e => { if (e.data === "SKIP_WAITING") self.skipWaiting(); if (e.data === "VERSION" && e.ports[0]) e.ports[0].postMessage({ version: VERSION, files: PRECACHE.length - 1 }); });
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.origin !== self.location.origin) {
    if (!LAB_PREFIXES.some(p => r.url.startsWith(p))) return; // başqa xarici sorğulara qarışmırıq
    e.respondWith((async () => { const c = await caches.open(LAB); const hit = await c.match(r.url); if (hit) return hit;
      const res = await fetch(r); if (res.ok && res.status === 200) c.put(r.url, res.clone()); return res; })());
    return;
  }
  if (/\/(yoxla\.html|yoxla\.js|files\.json)$/.test(u.pathname)) return; // diaqnostika həmişə şəbəkədən (SW-dən keçmir)
  e.respondWith((async () => {
    const c = await caches.open(VERSION);
    const hit = await c.match(r.mode === "navigate" ? "./" : r, { ignoreSearch: true });
    if (hit) return hit;
    try { return await fetch(r); } catch { if (r.mode === "navigate") { const i = await c.match("./"); if (i) return i; } return new Response("Offline", { status: 503 }); }
  })());
});
