/* Refugio · service worker (lo genera scripts/publicar-web.mjs; no editar el sw.js publicado)
 * - Guarda toda la app al instalarse: funciona sin internet.
 * - Cuando hay versión nueva, espera a que la persona toque "Actualizar". */
const VERSION = '202612102225';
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
 "./chunk-8avjCJHd.js",
 "./chunk-B3B9U4vq.js",
 "./chunk-B4qpT8m1.js",
 "./chunk-BB9wSFfZ.js",
 "./chunk-BWuCr6q0.js",
 "./chunk-Bhur3_rJ.js",
 "./chunk-Bnj4zgnY.js",
 "./chunk-C9_t8URC.js",
 "./chunk-CWc5o635.js",
 "./chunk-CkdAdOsP.js",
 "./chunk-Ckx1WVXr.js",
 "./chunk-CuDEscHL.js",
 "./chunk-DPZi6HAo.js",
 "./chunk-DT9mSKjP.js",
 "./chunk-Dl-yOnWG.js",
 "./chunk-Dm8b1VGR.js",
 "./chunk-FjnN2rYh.js",
 "./chunk-JH3x3mUF.js",
 "./chunk-KsuQxRVT.js",
 "./chunk-Ydri4f4C.js",
 "./chunk-eJ1CXnV1.js",
 "./chunk-x3CMhODh.js",
 "./iconos/apple-touch-icon.png",
 "./iconos/icon-192.png",
 "./iconos/icon-512.png",
 "./iconos/icon-maskable-512.png",
 "./index.html",
 "./main-WAWPE5ZM.js",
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
