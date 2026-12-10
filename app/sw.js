/* Refugio · service worker (lo genera scripts/publicar-web.mjs; no editar el sw.js publicado)
 * - Guarda toda la app al instalarse: funciona sin internet.
 * - Cuando hay versión nueva, espera a que la persona toque "Actualizar". */
const VERSION = '202612102102';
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
 "./chunk-3dE35e1W.js",
 "./chunk-BB9wSFfZ.js",
 "./chunk-BFyB7bGb.js",
 "./chunk-BKgVQVBC.js",
 "./chunk-BQHQjmnQ.js",
 "./chunk-BtoQZ9s8.js",
 "./chunk-C-7hKeHG.js",
 "./chunk-C7bpejJ-.js",
 "./chunk-CAIudwpm.js",
 "./chunk-CBQIh4ty.js",
 "./chunk-CDwp-qsN.js",
 "./chunk-CG-ouqia.js",
 "./chunk-CHM7cp8i.js",
 "./chunk-CLKId3Fv.js",
 "./chunk-CNbWNdsH.js",
 "./chunk-CUgUfInP.js",
 "./chunk-D5WzXScL.js",
 "./chunk-DGSdwFw8.js",
 "./chunk-DHXOs1_y.js",
 "./chunk-D_oWJIFH.js",
 "./chunk-DxDoV6qE.js",
 "./chunk-wsUZqtzK.js",
 "./iconos/apple-touch-icon.png",
 "./iconos/icon-192.png",
 "./iconos/icon-512.png",
 "./iconos/icon-maskable-512.png",
 "./index.html",
 "./main-LWHXVKHN.js",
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
