/* Refugio · service worker (lo genera scripts/publicar-web.mjs; no editar el sw.js publicado)
 * - Guarda toda la app al instalarse: funciona sin internet.
 * - Cuando hay versión nueva, espera a que la persona toque "Actualizar". */
const VERSION = '202612141718';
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
 "./chunk-9f_euBjE.js",
 "./chunk-B15kapaA.js",
 "./chunk-BB9wSFfZ.js",
 "./chunk-BL9lhR6j.js",
 "./chunk-BOY7JeYG.js",
 "./chunk-BjL_O_1W.js",
 "./chunk-BlNJ2swK.js",
 "./chunk-BwRiqWaI.js",
 "./chunk-CXv_A4Fj.js",
 "./chunk-CbjhiFxO.js",
 "./chunk-ChmNEdBl.js",
 "./chunk-CkMQepY7.js",
 "./chunk-D4wOd13Q.js",
 "./chunk-D5Rx0SKu.js",
 "./chunk-DFC7OGny.js",
 "./chunk-DGMtimsm.js",
 "./chunk-DPbQ0Yz_.js",
 "./chunk-DTxWpLZX.js",
 "./chunk-DhsWguQa.js",
 "./chunk-DyeHNhhD.js",
 "./chunk-RU6e1pNa.js",
 "./chunk-wGgbjlUw.js",
 "./iconos/apple-touch-icon.png",
 "./iconos/icon-192.png",
 "./iconos/icon-512.png",
 "./iconos/icon-maskable-512.png",
 "./index.html",
 "./main-GMX5VLQS.js",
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
