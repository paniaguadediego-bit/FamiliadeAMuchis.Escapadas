// Sube CACHE en cada sesión (y VERSION en app.js y --css-ver en styles.css) para que el móvil coja la versión nueva.
const CACHE = 'escapadas-v204';
// Calles del mapa (OpenStreetMap): solo las zonas que se han visto; no se borra al actualizar.
const MAPA = 'escapadas-mapa';
// Fotos de Wikimedia Commons: las que se han visto (o descargado en Más); tampoco se borra al actualizar.
const FOTOS = 'escapadas-fotos';
const FILES = [
  './', './index.html', './styles.css', './app.js', './nube.js', './avatares.js', './juego.js', './casas.js', './oficios.js', './animales.js', './icons/finca.png', './icons/avatares.png', './escena.js', './guia.js', './finde.js', './palabras.js', './diario.js', './islas.js', './eventos.js', './planes.js', './propios.js', './festivos.js', './favoritos.js', './movimiento.js', './nuevo.js', './misfotos.js', './nuevo.css', './fuentes/archivo.woff2', './data/fotos.json', './data/miniaturas.json', './data/agenda.json', './data/agenda_auditorio.json', './data/revision.json', './data/agenda_tickety.json', './data/agenda_fever.json', './data/agenda_tenerifemusic.json', './data/agenda_hoytenerife.json', './data/agenda_canariasevents.json', './data/agenda_lagenda.json', './fotos/portada.webp', './fotos/cines/E0627.jpg', './fotos/cines/E0284.jpg', './fotos/cines/E0622.jpg', './fotos/cines/E0541.jpg', './fotos/cines/E0700.jpg', './icons/cat/fiestas.webp', './icons/cat/deporte.webp', './icons/cat/expo.webp', './icons/cat/feria.webp', './icons/cat/musica.webp', './icons/cat/otros.webp', './data/festivos.json', './data/cine.json', './data/senderos.json', './firebase-config.js', './manifest.json', './data/sitios.json',
  './vendor/firebase-10.14.1/firebase-app-compat.js', './vendor/firebase-10.14.1/firebase-auth-compat.js', './vendor/firebase-10.14.1/firebase-firestore-compat.js',
  './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'
];

self.addEventListener('install', e => {
  // cache: 'reload' evita guardar copias viejas que el navegador tenga en memoria.
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== MAPA && k !== FOTOS).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// (v159) Wikimedia y OpenStreetMap dejan leer la respuesta (CORS): así se sabe si es la foto o un «espera» (429). Antes, sin poder
// leerla, el «espera» se guardaba como si fuera la foto y se quedaba rota para siempre en ese móvil.
async function guardarSiVale(c, req) {
  const r = await fetch(req.url, { mode: 'cors', credentials: 'omit' }); if (r.ok) c.put(req.url, r.clone()); return r;
}
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Teselas de OpenStreetMap: primero lo guardado; si no, red y se guarda.
  if (url.hostname === 'tile.openstreetmap.org') {
    e.respondWith(caches.open(MAPA).then(async c => {
      const g = await c.match(req.url); return g || guardarSiVale(c, req);
    }));
    return;
  }
  // Fotos de Wikimedia y de la agenda de Turismo de Tenerife: caché aparte.
  if (url.hostname === 'thumb.wikimedia.org' || url.hostname === 'upload.wikimedia.org' || (url.hostname === 'www.webtenerife.com' && url.pathname.startsWith('/-/media/'))
    || (url.origin === location.origin && url.pathname.includes('/fotos/ev/'))) { // (v118) miniaturas de eventos: no cambian

    e.respondWith(caches.open(FOTOS).then(async c => {
      const g = await c.match(req.url);
      if (url.hostname.endsWith('.wikimedia.org')) { // lo guardado antes de la v159 (ilegible) se vuelve a pedir una vez; si no llega, vale lo que había
        if (g && g.type !== 'opaque') return g;
        try { const r = await guardarSiVale(c, req); return r.ok || !g ? r : g; } catch (err) { if (g) return g; throw err; }
      }
      if (g) return g;
      const r = await fetch(req); if (r.ok || r.type === 'opaque') c.put(req.url, r.clone()); return r;
    }));
    return;
  }
  if (url.origin !== location.origin) return;
  // Con conexión: primero la red (así llegan las versiones nuevas) y se guarda copia.
  // Sin conexión o si la red tarda más de 3 s: la copia guardada.
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const red = fetch(req, { cache: 'no-cache' }).then(r => { if (r.ok) cache.put(req, r.clone()); return r; });
    const guardada = await cache.match(req, { ignoreSearch: true });
    const tiempo = new Promise(ok => setTimeout(ok, 3000));
    try {
      const r = await (guardada ? Promise.race([red, tiempo]) : red);
      if (r) return r;
    } catch (err) { /* sin conexión */ }
    return guardada || (await cache.match('./index.html')) || Response.error();
  })());
});
