/* Refugio · service worker (lo genera scripts/publicar-web.mjs; no editar el sw.js publicado)
 * - Guarda toda la app al instalarse: funciona sin internet.
 * - Cuando hay versión nueva, espera a que la persona toque "Actualizar". */
const VERSION = '202612101553';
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
 "./chunk-B6W3Skm1.js",
 "./chunk-BB9wSFfZ.js",
 "./chunk-BBYLUHyI.js",
 "./chunk-BNbO4z5t.js",
 "./chunk-BRth5QYn.js",
 "./chunk-BYVk95Wl.js",
 "./chunk-BzNtg5Ov.js",
 "./chunk-BzptlEEy.js",
 "./chunk-CHcwScrD.js",
 "./chunk-CNWycZny.js",
 "./chunk-CRxl_Jn9.js",
 "./chunk-CWZAXxLE.js",
 "./chunk-CvYDHFtJ.js",
 "./chunk-D4qIF48K.js",
 "./chunk-D59Z5Oa4.js",
 "./chunk-DCZ7X3JB.js",
 "./chunk-DNxZfzZO.js",
 "./chunk-Dmw3kxhP.js",
 "./chunk-FShfco5Z.js",
 "./chunk-SqoL4HDd.js",
 "./chunk-Z6vEO8qx.js",
 "./chunk-nn_1pXWv.js",
 "./iconos/apple-touch-icon.png",
 "./iconos/icon-192.png",
 "./iconos/icon-512.png",
 "./iconos/icon-maskable-512.png",
 "./index.html",
 "./main-YGDKXFLS.js",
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
