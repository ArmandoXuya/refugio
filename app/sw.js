/* Refugio · service worker (lo genera scripts/publicar-web.mjs; no editar el sw.js publicado)
 * - Guarda toda la app al instalarse: funciona sin internet.
 * - Cuando hay versión nueva, espera a que la persona toque "Actualizar". */
const VERSION = '202612102316';
const CACHE = 'refugio-' + VERSION;
const ARCHIVOS = [
 "./",
 "./assets/icon-background.png",
 "./assets/icon-foreground.png",
 "./assets/icon-only.png",
 "./assets/icon/apple-touch-icon.png",
 "./assets/icon/favicon.png",
 "./assets/icon/icon-192.png",
 "./assets/icon/icon-512.png",
 "./assets/icon/icon-only.png",
 "./assets/splash-dark.png",
 "./assets/splash.png",
 "./assets/sql-wasm-browser.wasm",
 "./chunk-1WgjXSTw.js",
 "./chunk-8ET7K2vy.js",
 "./chunk-BB9wSFfZ.js",
 "./chunk-BLxaQkHB.js",
 "./chunk-BcOW7l3L.js",
 "./chunk-BoTw7Kav.js",
 "./chunk-BqSKSUeB.js",
 "./chunk-C6-r_sbI.js",
 "./chunk-CFyfID_n.js",
 "./chunk-C_S07Dat.js",
 "./chunk-Cm3GH3gq.js",
 "./chunk-Cq3GDbRL.js",
 "./chunk-DB1bBDwO.js",
 "./chunk-DFXNSNqw.js",
 "./chunk-DR4qdyhB.js",
 "./chunk-Diav2STL.js",
 "./chunk-DlL6k1zO.js",
 "./chunk-DrCWub6w.js",
 "./chunk-DsKIfx6r.js",
 "./chunk-DwuxoV1h.js",
 "./chunk-K-1mPvwg.js",
 "./chunk-q0MkmXI7.js",
 "./chunk-tKQTylEy.js",
 "./iconos/apple-touch-icon.png",
 "./iconos/icon-192.png",
 "./iconos/icon-512.png",
 "./iconos/icon-maskable-512.png",
 "./index.html",
 "./main-CBLFS3NZ.js",
 "./manifest.webmanifest",
 "./styles-GS6OR7ML.css"
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS)));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith('refugio-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (e) => {
  if (e.data === 'activar') self.skipWaiting();
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // Google, Drive, etc.: directo a internet
  // Pantallas de la app (/lectura, /ajustes…): siempre la misma página
  if (req.mode === 'navigate') {
    e.respondWith(caches.match('./index.html', { cacheName: CACHE }).then((r) => r || fetch(req)));
    return;
  }
  e.respondWith(
    caches.match(req, { cacheName: CACHE, ignoreSearch: true }).then((r) => r || fetch(req)),
  );
});
