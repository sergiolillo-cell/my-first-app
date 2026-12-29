// Permite jugar sin conexión. Primero busca en la red (así llegan las novedades) y, si falla, usa la copia guardada.
const COPIA = 'bus-v28';
const ARCHIVOS = ['./', 'index.html', 'estilo.css', 'manifest.webmanifest', 'js/personajes.js', 'js/escenario.js',
  'js/musica.js', 'js/nucleo.js', 'js/duelo.js', 'js/estilo-dibujo.js', 'js/bolas-dibujo.js', 'js/three-juego.js', 'js/taller-3d.js', 'js/bolas-3d.js', 'js/bus-3d.js', 'js/hotel-3d.js', 'js/esqui-3d.js', 'js/bulos-3d.js', 'js/mision-bus.js', 'js/mision-hotel.js', 'js/mision-esqui.js', 'js/mision-bulos.js', 'js/mision-bolas.js', 'js/guia.js', 'js/menu-dibujo.js', 'js/menu.js', 'fuentes/press-start-2p.woff2', 'fuentes/lilita-one.woff2', 'iconos/icono-180.png', 'iconos/icono-192.png', 'iconos/icono-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(COPIA).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(n => n.startsWith('bus-') && n !== COPIA).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {
    if (r.ok) { const copia = r.clone(); e.waitUntil(caches.open(COPIA).then(c => c.put(e.request, copia))); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
