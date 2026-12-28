/* Refugio · service worker (lo genera scripts/publicar-web.mjs; no editar el sw.js publicado)
 * - Guarda toda la app al instalarse: funciona sin internet.
 * - Cuando hay versión nueva, espera a que la persona toque "Actualizar". */
const VERSION = '202612281927';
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
 "./chunk-3Ok0V2Xq.js",
 "./chunk-B6zH3iTz.js",
 "./chunk-BB9wSFfZ.js",
 "./chunk-BVyAJIh2.js",
 "./chunk-Bj34jpJ-.js",
 "./chunk-Bm3uKNX4.js",
 "./chunk-BtfZz7re.js",
 "./chunk-Bu2B2oWe.js",
 "./chunk-C3IBC9ES.js",
 "./chunk-CANgpwsA.js",
 "./chunk-CBHnx0wP.js",
 "./chunk-CGfWeuvT.js",
 "./chunk-Cp3UPjQW.js",
 "./chunk-Cx8JXgoj.js",
 "./chunk-DXMUmai1.js",
 "./chunk-DXY-qNfQ.js",
 "./chunk-DYEEyQi5.js",
 "./chunk-DYcEyr41.js",
 "./chunk-DkhyhefS.js",
 "./chunk-FZH63LFt.js",
 "./chunk-MEgRIKqH.js",
 "./chunk-rSdpN3yw.js",
 "./iconos/apple-touch-icon.png",
 "./iconos/icon-192.png",
 "./iconos/icon-512.png",
 "./iconos/icon-maskable-512.png",
 "./index.html",
 "./main-B4ET3R67.js",
 "./manifest.webmanifest",
 "./obs.html",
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
  if (url.pathname.endsWith('/obs.html')) return; // proyección para OBS: siempre de internet
  // Pantallas de la app (/lectura, /ajustes…): siempre la misma página
  if (req.mode === 'navigate') {
    e.respondWith(caches.match('./index.html', { cacheName: CACHE }).then((r) => r || fetch(req)));
    return;
  }
  e.respondWith(
    caches.match(req, { cacheName: CACHE, ignoreSearch: true }).then((r) => r || fetch(req)),
  );
});

// ---------- Avisos (iPhone y navegador): versículo del día y avisos de la iglesia ----------
self.addEventListener('push', (e) => {
  let d = {};
  try {
    d = e.data ? e.data.json() : {};
  } catch {
    d = { cuerpo: e.data ? e.data.text() : '' };
  }
  // puntito/número en el ícono de la app (iPhone y Windows); se borra al abrir Refugio
  const marca = self.navigator.setAppBadge ? self.navigator.setAppBadge(1).catch(() => undefined) : Promise.resolve();
  e.waitUntil(
    marca.then(() => self.registration.showNotification(d.titulo || 'Refugio', {
      body: d.cuerpo || '',
      icon: 'iconos/icon-192.png',
      badge: 'iconos/icon-192.png',
      data: { url: d.url || './' },
    })),
  );
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((ws) => {
      const w = ws.find((c) => c.url.startsWith(self.registration.scope));
      return w ? w.focus() : self.clients.openWindow(url);
    }),
  );
});
