/* Refugio · service worker (lo genera scripts/publicar-web.mjs; no editar el sw.js publicado)
 * - Guarda toda la app al instalarse: funciona sin internet.
 * - Cuando hay versión nueva, espera a que la persona toque "Actualizar". */
const VERSION = '202612131308';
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
 "./chunk-6lCDARqF.js",
 "./chunk-918yn7Xl.js",
 "./chunk-BAIdELRP.js",
 "./chunk-BB9wSFfZ.js",
 "./chunk-BClLNqwL.js",
 "./chunk-BOBbGJxS.js",
 "./chunk-BWZm6vcm.js",
 "./chunk-BhaR-t2j.js",
 "./chunk-BlVzfQc2.js",
 "./chunk-C1nF6TZh.js",
 "./chunk-C7AG-4QD.js",
 "./chunk-D7kkYGyV.js",
 "./chunk-DHuiXWuN.js",
 "./chunk-DMulCcNx.js",
 "./chunk-DN7ewCgh.js",
 "./chunk-DUe62qq0.js",
 "./chunk-DW3JGI4n.js",
 "./chunk-PP0tfciE.js",
 "./chunk-X-4hvm_R.js",
 "./chunk-aqK-MnsN.js",
 "./chunk-j6YYoJS3.js",
 "./chunk-ozk8w4Ee.js",
 "./iconos/apple-touch-icon.png",
 "./iconos/icon-192.png",
 "./iconos/icon-512.png",
 "./iconos/icon-maskable-512.png",
 "./index.html",
 "./main-XRPJ3NUL.js",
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
