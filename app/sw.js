/* Refugio · service worker (lo genera scripts/publicar-web.mjs; no editar el sw.js publicado)
 * - Guarda toda la app al instalarse: funciona sin internet.
 * - Cuando hay versión nueva, espera a que la persona toque "Actualizar". */
const VERSION = '202612111608';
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
 "./chunk--alL_QPs.js",
 "./chunk-1WgjXSTw.js",
 "./chunk-BB9wSFfZ.js",
 "./chunk-Bgvxg3d4.js",
 "./chunk-C-elngry.js",
 "./chunk-C43XvXru.js",
 "./chunk-C51R98bC.js",
 "./chunk-C6gdxYml.js",
 "./chunk-CHx9ZE_y.js",
 "./chunk-CJKnRmhj.js",
 "./chunk-CSlHKDXy.js",
 "./chunk-CWiID2yJ.js",
 "./chunk-Cf2CpL5G.js",
 "./chunk-Cfn-bp5Q.js",
 "./chunk-ClfjAz9R.js",
 "./chunk-CxVQPv_f.js",
 "./chunk-DQ2akVNP.js",
 "./chunk-aXa4fiMq.js",
 "./chunk-ddgtp99f.js",
 "./chunk-hQg_r8ji.js",
 "./chunk-mGF1NkaD.js",
 "./chunk-pvJUicBl.js",
 "./chunk-wj391MyX.js",
 "./iconos/apple-touch-icon.png",
 "./iconos/icon-192.png",
 "./iconos/icon-512.png",
 "./iconos/icon-maskable-512.png",
 "./index.html",
 "./main-WLLAH2K5.js",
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
