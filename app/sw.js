/* Refugio · service worker (lo genera scripts/publicar-web.mjs; no editar el sw.js publicado)
 * - Guarda toda la app al instalarse: funciona sin internet.
 * - Cuando hay versión nueva, espera a que la persona toque "Actualizar". */
const VERSION = '202612131929';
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
 "./chunk-B0K1sRvv.js",
 "./chunk-BB3gpWmR.js",
 "./chunk-BB9wSFfZ.js",
 "./chunk-BGhn-7A0.js",
 "./chunk-BGmU-oO5.js",
 "./chunk-BO42-lbP.js",
 "./chunk-BRmp8U9P.js",
 "./chunk-C05G6h5U.js",
 "./chunk-C9NnZtQ4.js",
 "./chunk-CF9gtSE-.js",
 "./chunk-CcNVQtKd.js",
 "./chunk-Cf-ElA_R.js",
 "./chunk-ClDOiPDL.js",
 "./chunk-CtOpMvJu.js",
 "./chunk-CtTt1YaA.js",
 "./chunk-DViE0tfr.js",
 "./chunk-IJsI_2ik.js",
 "./chunk-Sw3vEuXi.js",
 "./chunk-aU4nriC4.js",
 "./chunk-fskT-F2u.js",
 "./chunk-hE8zuCN2.js",
 "./chunk-sP1Sxq_4.js",
 "./iconos/apple-touch-icon.png",
 "./iconos/icon-192.png",
 "./iconos/icon-512.png",
 "./iconos/icon-maskable-512.png",
 "./index.html",
 "./main-IIF77RRP.js",
 "./manifest.webmanifest",
 "./styles-N2VRQ7YZ.css"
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
