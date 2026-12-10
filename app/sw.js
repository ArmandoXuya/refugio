/* Refugio · service worker (lo genera scripts/publicar-web.mjs; no editar el sw.js publicado)
 * - Guarda toda la app al instalarse: funciona sin internet.
 * - Cuando hay versión nueva, espera a que la persona toque "Actualizar". */
const VERSION = '202612102148';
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
 "./chunk--gGxdXNK.js",
 "./chunk-1WgjXSTw.js",
 "./chunk-6EzOXiFI.js",
 "./chunk-BB9wSFfZ.js",
 "./chunk-BSXu9jVg.js",
 "./chunk-BctZ4tWf.js",
 "./chunk-Bh6YF7Yo.js",
 "./chunk-BrN1SfMQ.js",
 "./chunk-BsNbg5mL.js",
 "./chunk-BwVDSEld.js",
 "./chunk-C3yKzsim.js",
 "./chunk-CEOL65eZ.js",
 "./chunk-CueDEewm.js",
 "./chunk-D-WbDTu-.js",
 "./chunk-D3-hZ6j3.js",
 "./chunk-DB7sJtu1.js",
 "./chunk-DBPAX0OG.js",
 "./chunk-DEdSo2Ix.js",
 "./chunk-DZrBv7E6.js",
 "./chunk-Dt2ZHX-a.js",
 "./chunk-O063t0G-.js",
 "./chunk-pu7qWvu-.js",
 "./chunk-v5btR8Il.js",
 "./iconos/apple-touch-icon.png",
 "./iconos/icon-192.png",
 "./iconos/icon-512.png",
 "./iconos/icon-maskable-512.png",
 "./index.html",
 "./main-O7WSWJKI.js",
 "./manifest.webmanifest",
 "./styles-RTMBIJUU.css"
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
