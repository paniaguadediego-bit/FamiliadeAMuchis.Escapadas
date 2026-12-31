// Base para probar Escapadas en un móvil simulado con Playwright (Chromium ya instalado).
// - Sirve la raíz del repo con un servidor propio (sin python ni npm).
// - Pixel 7, service worker bloqueado, Firebase falso, Open-Meteo y fotos simulados.
// Uso: const P = require('./comun'); const { p, errores, cerrar } = await P.abrir(); ... await P.conGrupo(p); ...
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium, devices } = require('playwright');
const RAIZ = path.resolve(__dirname, '..'), CAPTURAS = path.join(__dirname, 'capturas');
const TIPOS = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };
// PNG de 1×1 gris para las fotos (no se descargan fotos reales en las pruebas).
const PIXEL = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mN4/P8/AAX/Av4N70QqAAAAAElFTkSuQmCC', 'base64');

function servidor() {
  return new Promise(ok => {
    const s = http.createServer((req, res) => {
      const ruta = path.join(RAIZ, decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
      if (!ruta.startsWith(RAIZ)) { res.writeHead(403); return res.end(); }
      fs.readFile(ruta, (e, d) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': TIPOS[path.extname(ruta)] || 'application/octet-stream' }); res.end(d); });
    });
    s.listen(0, '127.0.0.1', () => ok(s));
  });
}
// Tiempo simulado: 16 días; zonas La Laguna y Norte con lluvia uno de cada tres días.
function tiempoFalso() {
  const dias = [], horas = [];
  for (let i = 0; i < 16; i++) { const d = new Date(); d.setDate(d.getDate() + i); const f = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); dias.push(f); for (let h = 0; h < 24; h++) horas.push(`${f}T${String(h).padStart(2, '0')}:00`); }
  const z = (ll, mx) => ({ daily: { time: dias, weather_code: dias.map((_, i) => ll && i % 3 === 1 ? 61 : 2), temperature_2m_max: dias.map(() => mx), temperature_2m_min: dias.map(() => mx - 7),
    precipitation_probability_max: dias.map((_, i) => ll && i % 3 === 1 ? 70 : 10), wind_speed_10m_max: dias.map(() => 20),
    precipitation_sum: dias.map((_, i) => ll && i % 3 === 1 ? 6.2 : 0), sunrise: dias.map(f => f + 'T07:52'), sunset: dias.map(f => f + 'T18:15') },
    hourly: { time: horas, weather_code: horas.map(() => 2), temperature_2m: horas.map((_, i) => mx - 7 + Math.round(7 * Math.sin(Math.PI * (i % 24) / 24))), precipitation_probability: horas.map(() => 10), wind_speed_10m: horas.map(() => 15) } });
  return JSON.stringify([z(false, 24), z(false, 25), z(false, 23), z(true, 18), z(true, 20), z(false, 11)]);
}
async function abrir({ dispositivo = 'Pixel 7', nuevo = false } = {}) { // nuevo: móvil recién estrenado, con la ventana de bienvenida (v146)
  const srv = await servidor(), url = `http://127.0.0.1:${srv.address().port}/index.html`;
  const b = await chromium.launch(), ctx = await b.newContext({ ...devices[dispositivo], serviceWorkers: 'block' });
  const p = await ctx.newPage(), errores = [];
  p.on('pageerror', e => { if (!/firebase is not defined/.test(e.message)) errores.push(e.message); });
  p.on('dialog', d => d.accept());
  await p.route('**/firebase-config.js', r => r.fulfill({ contentType: 'application/javascript', body: 'window.FIREBASE_CONFIG={apiKey:"x"};' }));
  await p.route('**/vendor/**', r => r.fulfill({ contentType: 'application/javascript', body: '' }));
  await p.route(u => /^https?:$/.test(u.protocol) && u.hostname !== '127.0.0.1', r => r.request().resourceType() === 'image' ? r.fulfill({ contentType: 'image/png', body: PIXEL }) : r.abort()); // (v145) nada de internet: las fotos de las agendas retrasaban la carga
  await p.route(/wikimedia\.org|webtenerife\.com\/-\/media|tile\.openstreetmap\.org/, r => r.fulfill({ contentType: 'image/png', body: PIXEL }));
  await p.route('https://api.open-meteo.com/**', r => r.fulfill({ contentType: 'application/json', body: tiempoFalso() }));
  await p.goto(url); await p.evaluate(nue => { localStorage.clear(); if (!nue) localStorage.setItem('esc.bienvenida', '"hecha"');
    Storage.prototype.setItem = () => {}; }, nuevo); // (v198) la página que se va ya no guarda nada: si lo hacía antes de recargar, el móvil dejaba de parecer nuevo
  await p.reload();
  await p.waitForFunction(() => typeof SITIOS !== 'undefined' && SITIOS.length > 100, null, { timeout: 15000 });
  await p.waitForTimeout(500);
  const cerrar = async () => { await b.close(); srv.close(); };
  return { p, errores, cerrar };
}
// Entra en un grupo falso («Familia», tú + Ana + Leo) con Firestore en memoria: window.__store tiene lo guardado.
async function conGrupo(p) {
  await p.evaluate(async () => {
    window.firebase = { firestore: { FieldValue: { serverTimestamp: () => Date.now(), arrayUnion: x => ({ u: x }), arrayRemove: x => ({ r: x }), delete: () => ({ del: 1 }) } } };
    const store = {}, subs = {};
    const emit = c => setTimeout(() => { const docs = Object.entries(store[c] || {}).map(([id, d]) => ({ id, data: () => d })); (subs[c] || []).forEach(f => f({ docs, forEach: fn => docs.forEach(fn) })); }, 5);
    const col = c => ({ onSnapshot: f => { (subs[c] = subs[c] || []).push(f); emit(c); return () => {}; },
      add: async d => { const id = 'x' + Math.random().toString(36).slice(2, 7); (store[c] = store[c] || {})[id] = d; emit(c); return { id }; },
      doc: id => ({ set: async d => { (store[c] = store[c] || {})[id] = d; emit(c); }, delete: async () => { delete store[c][id]; emit(c); },
        update: async u => { const d = store[c][id]; for (const [k0, v] of Object.entries(u)) { const ps = k0.split('.'), k = ps.pop(), o = ps.reduce((a, x) => (a[x] = a[x] || {}), d);
          if (v && v.del) delete o[k]; else o[k] = v && v.u ? [...new Set([...(o[k] || []), v.u])] : v && v.r ? (o[k] || []).filter(x => x !== v.r) : v; } emit(c); } }) });
    NUBE.db = { collection: top => ({ doc: id => ({ collection: c => col(c), update: async u => { const t = store[top] = store[top] || {}; t[id] = Object.assign(t[id] || {}, u); } }) }) }; window.__store = store; window.__emit = emit;
    NUBE.estado = 'lista'; NUBE.user = { uid: 'u1', email: 'x' }; NUBE.perfil = { nombre: 'Yo', emoji: '🌋', color: '#d97706' };
    NUBE.grupo = { id: 'PRUEBA23', nombre: 'Familia', miembros: ['u1', 'u2', 'u3'] };
    NUBE.miembros = { u1: NUBE.perfil, u2: { nombre: 'Ana', emoji: '🐢', color: '#db2777' }, u3: { nombre: 'Leo', emoji: '🦎', color: '#2563eb' } };
    seguirMarcas('PRUEBA23'); seguirPlanes('PRUEBA23'); seguirDisponibilidad('PRUEBA23'); seguirFinca('PRUEBA23'); seguirPropios('PRUEBA23'); seguirComentarios('PRUEBA23');
    await new Promise(r => setTimeout(r, 150)); render();
  });
}
// (v191) Firestore de mentira entero, con grupos que se crean y a los que se entra: __db = lo guardado; __red = false → nada responde.
const conNube = async (p, uid, nombre) => p.evaluate(async ([uid, nombre]) => {
  const D = window.__db = window.__db || {}, L = window.__l = window.__l || []; window.__red = true;
  window.firebase = { auth: undefined, firestore: { FieldValue: { serverTimestamp: () => Date.now(), arrayUnion: x => ({ u: x }), arrayRemove: x => ({ r: x }), delete: () => ({ del: 1 }) } } };
  const emit = () => setTimeout(() => L.forEach(l => l()), 5), cl = x => JSON.parse(JSON.stringify(x));
  const espera = f => new Promise((ok, no) => { const t = () => { if (!window.__red) return setTimeout(t, 100); try { ok(f()); } catch (e) { no(e); } }; t(); });
  const snap = (ruta, id) => ({ id, exists: !!D[ruta + '/' + id], data: () => cl(D[ruta + '/' + id]) });
  const lista = (ruta, fil) => { const ids = Object.keys(D).filter(k => k.startsWith(ruta + '/') && !k.slice(ruta.length + 1).includes('/')).map(k => k.slice(ruta.length + 1)); const docs = ids.map(i => snap(ruta, i)).filter(d => !fil || fil(d.data())); return { docs, forEach: f => docs.forEach(f) }; };
  const col = ruta => { const q = fil => ({ get: () => espera(() => lista(ruta, fil)), onSnapshot: f => { const l = () => f(lista(ruta, fil)); L.push(l); setTimeout(l, 5); return () => L.splice(L.indexOf(l), 1); } });
    return { ...q(), where: (c, op, v) => q(d => (d[c] || []).includes(v)), add: d => { const id = 'x' + Math.random().toString(36).slice(2, 8); D[ruta + '/' + id] = cl(d); emit(); return espera(() => ({ id })); },
      doc: id => ({ collection: c => col(ruta + '/' + id + '/' + c), get: () => espera(() => snap(ruta, id)), onSnapshot: f => { const l = () => f(snap(ruta, id)); L.push(l); setTimeout(l, 5); return () => L.splice(L.indexOf(l), 1); },
        set: (d, o) => { D[ruta + '/' + id] = o && o.merge ? { ...(D[ruta + '/' + id] || {}), ...cl(d) } : cl(d); emit(); return espera(() => 0); }, delete: () => { delete D[ruta + '/' + id]; emit(); return espera(() => 0); },
        update: u => espera(() => { const d = D[ruta + '/' + id]; if (!d) throw Object.assign(new Error('no'), { code: 'permission-denied' });
          for (const [k0, v] of Object.entries(u)) { const ps = k0.split('.'), k = ps.pop(), o = ps.reduce((a, x) => (a[x] = a[x] || {}), d); if (v && v.del) delete o[k]; else o[k] = v && v.u ? [...new Set([...(o[k] || []), v.u])] : v && v.r ? (o[k] || []).filter(x => x !== v.r) : v; } emit(); }) }) }; };
  NUBE.db = { collection: col, batch: () => { const l = []; return { set: (r, d) => l.push(() => r.set(d)), update: (r, d) => l.push(() => r.update(d)), delete: r => l.push(() => r.delete()), commit: () => espera(() => 0).then(async () => { for (const f of l) await f(); }) }; } }; NUBE.estado = 'lista'; NUBE.user = { uid, email: 'prueba@ejemplo.org' }; NUBE.perfil = { nombre, emoji: '🌋', color: '#d97706' }; D['perfiles/' + uid] = NUBE.perfil; NUBE.miembros = {}; NUBE.grupo = null; NUBE.misGrupos = [];
  await buscarGrupo(); render();
}, [uid, nombre]);
// Pestaña de abajo si existe (finde, explorar, eventos, grupo); si no, la vista (sitios, mapa, tiempo, cine, teatro, mas).
const tab = async (p, t) => { if (await p.locator(`#tabs [data-tab="${t}"]`).count()) await p.click(`#tabs [data-tab="${t}"]`); else await p.evaluate(x => ir(x), t); await p.waitForTimeout(300); };
// (v177) Eventos y Teatro tienen tres vistas: 'dias', 'luego' (por meses) y 'nuevo'. Deja puesta una y, si se pide, los filtros abiertos.
const vista = (p, v, filtros = false) => p.evaluate(([v, f]) => { evSec = v; evFiltros = f; evMes = ''; render(); }, [v, filtros]);
// Abre una sección esté donde esté (festivos, en Planes; diario, en Grupo…).
const seccion = async (p, k) => { await p.evaluate(k => { masSec = ''; abrirSec(k); }, k); await p.waitForTimeout(300); };
const captura = async (p, nombre, entera = false) => { fs.mkdirSync(CAPTURAS, { recursive: true }); const f = path.join(CAPTURAS, nombre + '.png'); await p.screenshot({ path: f, fullPage: entera }); return path.relative(RAIZ, f); };
// (v145) Un «false» impreso en un resultado cuenta como fallo: la prueba acaba en rojo aunque no haya errores de JavaScript.
// Lo que sea solo informativo no debe imprimirse como booleano suelto. ok(nombre, condición, detalle) = comprobación con ✅ / ❌.
let fallos = 0; const log = console.log;
console.log = (...a) => { if (a.includes(false)) fallos++; log(...a); };
const ok = (n, c, det) => { if (!c) fallos++; log(c ? '✅' : '❌', n, c || det === undefined ? '' : JSON.stringify(det)); };
process.on('exit', () => { if (fallos) { log(`❌ ${fallos} comprobaciones fallidas`); process.exitCode = 1; } });
module.exports = { ok, abrir, conGrupo, conNube, tab, captura, vista, seccion };
