// Service Worker Giorenatto — v17
// Cambio clave: index.html y productos.json van NETWORK-FIRST (siempre el catálogo/stock más nuevo;
// caché solo si no hay internet). Fotos, logo y manifest siguen cache-first porque no cambian.
// IMPORTANTE: cada vez que subas cambios a index.html/sw.js, subí el número de CACHE (v3, v4…)
// para que los celus que ya instalaron la app pisen la versión vieja.
const CACHE = "giorenatto-v20261227r11"; // Navegación y compra simplificadas
const CORE = ["/", "/index.html", "/nosotros.html", "/404.html", "/logo.webp", "/logo-192.png", "/logo-512.png", "/manifest.webmanifest"];

// Rutas que SIEMPRE se piden a la red primero
const NETWORK_FIRST = /^\/(index\.html)?$|^\/nosotros\.html$|^\/productos\.json$|^\/movil\.html$|^\/caja\.html$|^\/tablero\.html$/;

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE).catch(() => {})).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  // Nunca tocar backend, otros orígenes, ni el panel de admin
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/admin")) return;
  // Las fotos de catálogo usan la caché HTTP nativa, respetando fetchpriority y evitando
  // la descarga en segundo plano de cada foto (incluso si ya está en caché).
  // El navegador revalida según Cache-Control del servidor y no se pierde la caché con cada versión.
  if (url.pathname.startsWith("/assets/products/")) return;

  if (url.pathname === "/assets/gio-analytics.js" || url.pathname === "/assets/gio-discovery.js" || url.pathname === "/medicion.html" || NETWORK_FIRST.test(url.pathname) || /^\/prendas\/[^/]+\.html$/.test(url.pathname) || /^\/(ropa-bebes|ropa-kids|bodies-bebe|ajuares-bebe|vestidos-infantiles|ideas-para-reyes|cambios-y-devoluciones)\.html$/.test(url.pathname)) {
    e.respondWith(
      fetch(e.request, { cache: "no-store" })
        .then((res) => {
          if (res && res.ok) caches.open(CACHE).then((c) => c.put(e.request, res.clone()));
          return res;
        })
        .catch(() => caches.match(e.request))
    );
    return;
  }

  // Assets estáticos: cache-first con actualización en segundo plano
  e.respondWith(
    caches.match(e.request).then((cached) => {
      const fetched = fetch(e.request)
        .then((res) => {
          if (res && res.ok) caches.open(CACHE).then((c) => c.put(e.request, res.clone()));
          return res;
        })
        .catch(() => cached);
      return cached || fetched;
    })
  );
});
