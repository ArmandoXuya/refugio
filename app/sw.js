/* Refugio · service worker (lo genera scripts/publicar-web.mjs; no editar el sw.js publicado)
 * - Guarda toda la app al instalarse: funciona sin internet.
 * - Cuando hay versión nueva, espera a que la persona toque "Actualizar". */
const VERSION = '202612141524';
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
 "./chunk-2tJUWS3J.js",
 "./chunk-9v400s6w.js",
 "./chunk-B6vUas51.js",
 "./chunk-BB9wSFfZ.js",
 "./chunk-BIRKWihn.js",
 "./chunk-BNMXwjYr.js",
 "./chunk-Blzg0pW4.js",
 "./chunk-CE8G1BKQ.js",
 "./chunk-CMZ1pcwf.js",
 "./chunk-CTwwSG26.js",
 "./chunk-CWo6l9OZ.js",
 "./chunk-ClBRuy0C.js",
 "./chunk-DBibirgt.js",
 "./chunk-DJdLrGGl.js",
 "./chunk-DP6hd78K.js",
 "./chunk-DRQe5fGU.js",
 "./chunk-DRpzX3D4.js",
 "./chunk-DpnF0Bew.js",
 "./chunk-Dsjr5olU.js",
 "./chunk-QYipHpi8.js",
 "./chunk-_uOPFwB7.js",
 "./chunk-oNiAq_vv.js",
 "./iconos/apple-touch-icon.png",
 "./iconos/icon-192.png",
 "./iconos/icon-512.png",
 "./iconos/icon-maskable-512.png",
 "./index.html",
 "./main-NM3RA3BC.js",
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
