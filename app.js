'use strict';

// Versión visible arriba. Súbela a la vez que CACHE en sw.js y --css-ver al final de styles.css.
const VERSION = 'v212';
// Si el móvil mezcla el app.js nuevo con la hoja de estilos vieja, se vuelve a pedir la hoja.
addEventListener('load', () => { try {
  const v = getComputedStyle(document.documentElement).getPropertyValue('--css-ver').replace(/["'\s]/g, '');
  const l = document.querySelector('link[rel="stylesheet"][href^="styles.css"]');
  if (l && v !== VERSION && navigator.onLine) l.href = 'styles.css?v=' + VERSION;
} catch {} });

// ---------- utilidades ----------
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sinTildes = t => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
// (v146) Móvil nuevo = aún no hay nada guardado de la app: le tocará la ventana de favoritos (favoritos.js).
try { if (!Object.keys(localStorage).some(k => k.startsWith('esc.'))) save('esc.bienvenida', 'pendiente'); } catch {}
// (v170) Lo que guardaba el diseño de antes, que ya no existe.
try { ['nuevo', 'sencillo', 'evsolofav', 'evzonas', 'pistas', 'ruedaexp'].forEach(k => localStorage.removeItem('esc.' + k)); } catch {}
const hoyISO = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };

const K_MARCAS = 'esc.marcas', K_THEME = 'esc.theme';

// ---------- catálogo ----------
const TIPOS = {
  sendero: ['🥾', 'Sendero'], playa: ['🏖️', 'Playa o charco'], mirador: ['👀', 'Mirador'], pueblo: ['🏘️', 'Pueblo'],
  museo: ['🏛️', 'Museo'], naturaleza: ['🌳', 'Naturaleza'], guachinche: ['🍷', 'Guachinche'],
  restaurante: ['🍽️', 'Restaurante'], evento: ['🎟️', 'Evento'], curioso: ['✨', 'Curioso']
};
const tipoIc = t => (TIPOS[t] || ['📍'])[0];
const tipoNom = t => (TIPOS[t] || ['', 'Otro'])[1];
const ESTADOS = { quiero: ['🔖', 'Quiero ir'], fuimos: ['✅', 'Visitado'], no: ['✖️', 'No'] };
const MUNICIPIOS = ['Adeje', 'Arafo', 'Arico', 'Arona', 'Buenavista del Norte', 'Candelaria', 'El Rosario', 'El Sauzal',
  'El Tanque', 'Fasnia', 'Garachico', 'Granadilla de Abona', 'Guía de Isora', 'Güímar', 'Icod de los Vinos', 'La Guancha',
  'La Matanza de Acentejo', 'La Orotava', 'La Victoria de Acentejo', 'Los Realejos', 'Los Silos', 'Puerto de la Cruz',
  'San Cristóbal de La Laguna', 'San Juan de la Rambla', 'San Miguel de Abona', 'Santa Cruz de Tenerife', 'Santa Úrsula',
  'Santiago del Teide', 'Tacoronte', 'Tegueste', 'Vilaflor de Chasna'];

let SITIOS = [];
// 🧸 Con niños: del catálogo (s.ninos = qué dice la fuente) o porque alguien (tú o el grupo) lo marcó en su ficha.
const quienNinos = id => Object.entries((typeof NUBE !== 'undefined' && NUBE.marcasGrupo && NUBE.marcasGrupo[id]) || {}).filter(([u, m]) => m.ninos && u !== (NUBE.user && NUBE.user.uid)).map(([u]) => u);
const conNinos = id => { const s = sitio(id); return !!((s && s.ninos) || marca(id).ninos || (enGrupo() && quienNinos(id).length)); };
// (v147) Enlaces de fuera (los escribe el grupo o llegan de una agenda): solo http/https; «www.sitio.es» se completa. Si no, ''.
const webDe = u => { u = String(u || '').trim(); if (/^[\w-]+(\.[\w-]+)+([/?#]|$)/.test(u)) u = 'https://' + u;
  try { return /^https?:$/.test(new URL(u).protocol) ? u : ''; } catch { return ''; } };
// (v148) El mismo camino en Wikipedia y en la red de senderos del Cabildo: se enseña uno solo (el primero, con los km y el trazado
// del segundo). Lo que se marcó en el segundo se ve en el que queda (marca) y los enlaces a él lo abren (sitio).
const UNIDOS = { 'sen-barranco-del-infierno': 'barranco-infierno', 'sen-barranco-de-masca': 'masca-barranco', 'sen-rambla-de-castro': 'rambla-castro' };
const UNIDO_DE = Object.fromEntries(Object.entries(UNIDOS).map(([a, b]) => [b, a]));
function unirSitios(l) {
  for (const [a, b] of Object.entries(UNIDOS)) { const x = l.find(s => s.id === a), y = l.find(s => s.id === b); if (!x || !y) continue;
    Object.assign(y, { km: x.km, desnivel: x.desnivel, circular: x.circular }); y.desc += ' ' + x.desc; l = l.filter(s => s !== x); }
  return l;
}
const sitio = id => SITIOS.find(s => s.id === id) || ((AGENDA_ALIAS[id] || UNIDOS[id]) ? SITIOS.find(s => s.id === (AGENDA_ALIAS[id] || UNIDOS[id])) : undefined); // (v147) repetido de otra agenda → el que se enseña
// SITIOS = catálogo (BASE) + los que añade el grupo (propios.js).
// (v140) Arranque más rápido y sin parpadeos: las pintadas de los archivos que llegan se juntan (renderPronto) y las agendas se
// cargan todas a la vez, se juntan una sola vez y se pintan una sola vez (antes eran ~13 pintadas completas seguidas).
let renderT = 0;
const renderPronto = () => { clearTimeout(renderT); renderT = setTimeout(render, 60); };
const pSitios = fetch('data/sitios.json').then(r => r.json()).then(d => { BASE = unirSitios(Array.isArray(d) ? d : []); mezclarSitios(); render(); abrirEnlace(); quizaBienvenida(); })
  .catch(() => { BASE = []; mezclarSitios(); render(); });

// ---------- fotos (Wikimedia Commons, del artículo de Wikipedia de cada sitio) ----------
// data/fotos.json = { sitioId: { src (960 px), archivo, autor?, licencia? } }. El service worker guarda cada foto vista (sin conexión).
let FOTOS = {};
fetch('data/fotos.json').then(r => r.json()).then(d => { FOTOS = d || {}; renderPronto(); if (bvCapa()) pintarBienvenida(); }).catch(() => {});
// Agenda de Turismo de Tenerife (eventos.js): eventos con fecha y su foto.
// Trazados de los senderos oficiales (data/senderos.json: {id: [[lat, lon], …]}), para dibujarlos en el mapa.
let TRAZOS = {};
fetch('data/senderos.json').then(r => r.json()).then(d => { TRAZOS = d || {}; for (const a in UNIDOS) if (TRAZOS[a]) { TRAZOS[UNIDOS[a]] = TRAZOS[a]; delete TRAZOS[a]; } if (tab === 'mapa') pintarMapa(); else if (tab === 'sitios') renderPronto(); }).catch(() => {});
fetch('data/cine.json').then(r => r.json()).then(d => { CINE = d; if (tab === 'eventos' || tab === 'finde') renderPronto(); }).catch(() => {});
fetch('data/festivos.json').then(r => r.json()).then(d => { FESTIVOS = d; renderPronto(); }).catch(() => {});
const AG_ARCHIVOS = [['tenerife', 'agenda'], ['auditorio', 'agenda_auditorio'], ['fever', 'agenda_fever'], ['tmusic', 'agenda_tenerifemusic'], ['htenerife', 'agenda_hoytenerife'],
  ['cevents', 'agenda_canariasevents'], ['lagenda', 'agenda_lagenda'], ['tickety', 'agenda_tickety']];
Promise.all([...AG_ARCHIVOS.map(([, f]) => fetch(`data/${f}.json`).then(r => r.json()).catch(() => null)), fetch('data/revision.json').then(r => r.json()).catch(() => null)]).then(res => pSitios.then(() => {
  const rev = res.pop(); res.forEach((d, i) => { if (d) AGENDAS[AG_ARCHIVOS[i][0]] = d; });
  const t = AGENDAS.tenerife; AGENDA_INFO = t && { fuente: t.fuente, actualizado: t.actualizado };
  if (rev) cargarRevision(rev); else cargarAgenda(t, 'tenerife'); // las dos juntan todas las agendas una vez
  AGENDAS_LISTAS = true; mezclarSitios(); render(); setTimeout(() => limpiarMinis().catch(() => {}), 8000);
  abrirEnlace(); // (v145) los enlaces a eventos de las agendas: al cargar el catálogo aún no existían
}));
// (v118) Eventos: en las listas, su miniatura propia de 160 px (fotos/ev, herramientas/miniaturas_eventos.py); las originales
// (1200 px o más) agotaban la memoria del móvil y Eventos se pintaba a trozos al desplazar. La grande, solo al abrir la ficha.
let MINIS = new Set();
const miniNombre = id => id.toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 90);
fetch('data/miniaturas.json').then(r => r.json()).then(d => { MINIS = new Set(d || []); renderPronto(); }).catch(() => {});
// (v209) Las fotos de eventos que ya no están en las agendas se borran de este móvil (la caché `escapadas-fotos` crecía sin parar). Solo las de
// eventos: fotos/ev y las de la agenda de Turismo; las de los sitios (Wikimedia) y las tuyas (misfotos.js) no se tocan. Sin las listas, no hace nada.
async function limpiarMinis() {
  const t = AGENDAS.tenerife; if (!window.caches || !MINIS.size || !(t && (t.eventos || []).length)) return 0;
  const vivas = new Set([...MINIS].map(x => `/fotos/ev/${miniNombre(x)}.webp`)), fotos = new Set(Object.values(AGENDAS).flatMap(d => (d && d.eventos) || []).map(e => e.foto).filter(Boolean).map(u => { try { return new URL(u).href; } catch { return u; } }));
  if (!await caches.has('escapadas-fotos')) return 0;
  const c = await caches.open('escapadas-fotos'); let n = 0;
  for (const k of await c.keys()) {
    const u = new URL(k.url), mia = u.origin === location.origin && u.pathname.includes('/fotos/ev/');
    if (mia ? !vivas.has(u.pathname.slice(u.pathname.indexOf('/fotos/ev/'))) : u.hostname === 'www.webtenerife.com' && !fotos.has(u.href)) { await c.delete(k); n++; }
  }
  return n;
}
// (v150) Todo evento lleva foto: la suya; si su web no la da, la del sitio donde es o una de su municipio (Wikimedia Commons, y se dice
// de dónde es: 📍 en la miniatura y su nombre al abrir); y si tampoco, el dibujo de su categoría. Nunca una inventada.
const fotoPropia = id => MIS_FOTOS[id] || FOTOS[id] || FOTOS_AG[id]; // (v171) la tuya manda (misfotos.js)
const mini330 = src => src.replace('/960px-', '/330px-');
let apoyoN = 0, apoyoPor = null, APOYO = {};
function apoyoDe(s) { // → { src, mini, de } (de = sitio de la foto; sin él, es el dibujo)
  if (!s || s.tipo !== 'evento') return null; if (APOYO[s.id]) return APOYO[s.id];
  const n = Object.keys(FOTOS).length + BASE.length;
  if (n !== apoyoN) { apoyoN = n; APOYO = {}; apoyoPor = {}; BASE.forEach(x => { if (x.tipo !== 'evento' && FOTOS[x.id]) (apoyoPor[x.municipio] = apoyoPor[x.municipio] || []).push(x); }); }
  const l = (apoyoPor || {})[s.municipio] || [], lug = sinTildes(`${s.lugar || ''} ${s.nombre || ''}`), sala = (SALAS.find(([re]) => re.test(`${s.lugar || ''} ${s.nombre || ''}`)) || [])[1];
  const x = (sala && FOTOS[sala] && BASE.find(y => y.id === sala)) || l.find(y => y.nombre.length > 6 && lug.includes(sinTildes(y.nombre)))
    || l[[...String(s.id)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % (l.length || 1)]; // la misma siempre para cada evento, y variada entre ellos
  if (!x) { const d = catDibujo(s) || 'icons/cat/otros.webp'; return { src: d, mini: d }; }
  return APOYO[s.id] = { src: FOTOS[x.id].src, mini: mini330(FOTOS[x.id].src), de: x.nombre, archivo: FOTOS[x.id].archivo, autor: autorDe(x.id) };
}
const fotoSrc = (id, mini) => { const f = fotoPropia(id), mia = MIS_FOTOS[id];
  if (mia) return mini ? mia.mini : mia.src;
  if (f && !mini) return f.src;
  if (f && FOTOS[id]) return mini330(f.src);
  if (f && MINIS.has(f.mini || id)) return `fotos/ev/${miniNombre(f.mini || id)}.webp`; // en listas, nunca la enorme
  if (f && !MINIS.size) return ''; // aún no se sabe qué miniaturas hay
  const a = apoyoDe(sitio(id)); return a ? (mini ? a.mini : a.src) : ''; };
const autorDe = id => FOTOS[id] && FOTOS[id].autor ? `${FOTOS[id].autor} · ${FOTOS[id].licencia} · ` : ''; // (v161) autor y licencia, también cuando la foto es prestada
const creditoApoyo = a => a && a.de ? `<a class="credito" href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(a.archivo || '')}" target="_blank" rel="noopener">📍 Foto de ${esc(a.de)} · ${esc(a.autor || '')}Wikimedia Commons</a>` : '';
const fotoCredito = id => MIS_FOTOS[id] ? '<span class="credito">📷 Tu foto · solo en este móvil</span>' : !FOTOS[id] && FOTOS_AG[id] ? `<a class="credito" href="${esc(FOTOS_AG[id].enlace)}" target="_blank" rel="noopener">📷 ${esc(FOTOS_AG[id].credito || 'Turismo de Tenerife')}</a>` : FOTOS[id] && FOTOS[id].archivo ? `<a class="credito" href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(FOTOS[id].archivo)}" target="_blank" rel="noopener">📷 ${esc(autorDe(id))}Wikimedia Commons</a>` : creditoApoyo(apoyoDe(sitio(id)));
// <img> perezosa. Si no carga, prueba las siguientes (data-f): la grande y, en eventos, la del sitio; si ninguna, desaparece.
function fotoImg(id, cls = '', mini = false) {
  const peq = mini || (cls === 'banner-foto' && !fotoPropia(id)), src = fotoSrc(id, peq); if (!src) return '';
  const a = apoyoDe(sitio(id)), otras = [mini && fotoPropia(id) ? fotoSrc(id) : '', a ? (peq ? a.mini : a.src) : ''].filter(x => x && x !== src).map(x => x.replace(/ /g, '%20'));
  return `<img class="${cls}" src="${esc(src)}" alt="" loading="lazy" decoding="async"${otras.length ? ` data-f="${esc(otras.join(' '))}" data-fid="${esc(id)}"` : ''} onerror="fotoFalla(this)">`;
}
function fotoFalla(img) {
  const l = (img.dataset.f || '').split(' ').filter(Boolean); if (!l.length) return (img.closest('.ficha-foto, .mp-f-foto') || img).remove(); // (v190) sin foto, sin hueco ni crédito
  img.dataset.f = l.slice(1).join(' '); img.src = l[0];
  const a = apoyoDe(sitio(img.dataset.fid)), c = img.parentElement && img.parentElement.querySelector('.credito'); // ya no es la del evento: que lo diga
  if (a && c && l[0] === a.src.replace(/ /g, '%20')) { if (a.de) c.outerHTML = creditoApoyo(a); else c.remove(); }
}
// Banner de municipio: foto de su portada (o del primer sitio con foto) con el degradado de su color.
const portadaDe = m => { const t = muniTema(m); return (t.portada && FOTOS[t.portada]) ? t.portada : ((SITIOS.find(s => s.municipio === m && FOTOS[s.id]) || {}).id || ''); };

// ---------- isla elegida (esqueleto: hoy solo Tenerife tiene catálogo) ----------
let islaSel = load('esc.isla', 'tenerife'); if (!ISLAS[islaSel] || !ISLAS[islaSel].activa) islaSel = 'tenerife';
const enIsla = s => islaDe(s) === islaSel;

// ---------- marcas (se guardan en el móvil y, con grupo, nube.js las sube) ----------
// { [sitioId]: { estado: 'quiero'|'fuimos'|'no', estrellas: 0-5, nota, fecha, actualizado } }
let marcas = load(K_MARCAS, {});
const marca = id => marcas[id] || marcas[UNIDO_DE[id]] || {};
function setMarca(id, cambios) {
  const m = { ...marca(id), ...cambios, actualizado: Date.now() };
  if (cambios.estado) m.fecha = hoyISO();
  if (!m.estado) delete m.estado;
  if (!m.estrellas) delete m.estrellas;
  if (!m.nota) delete m.nota;
  if (!m.ninos) delete m.ninos;
  if (!m.estado && !m.estrellas && !m.nota && !m.ninos) delete marcas[id]; else marcas[id] = m;
  const gemelo = UNIDO_DE[id], habia = gemelo && marcas[gemelo]; if (habia) delete marcas[gemelo]; // (v148) la marca pasa al que queda
  save(K_MARCAS, marcas);
  if (habia && typeof subirMarca === 'function') subirMarca(gemelo);
  if (typeof subirMarca === 'function') subirMarca(id); // al grupo (nube.js), o en cola si no hay red
}

// ---------- tema ----------
const TEMAS = { auto: ['🌓', 'Auto'], light: ['☀️', 'Claro'], dark: ['🌙', 'Oscuro'] };
function applyTheme() {
  const t = load(K_THEME, 'auto'), tb = $('#tema');
  if (tb) { tb.textContent = (TEMAS[t] || TEMAS.auto)[0]; tb.title = 'Tema: ' + (TEMAS[t] || TEMAS.auto)[1]; }
  if (t === 'auto') document.documentElement.removeAttribute('data-theme');
  else document.documentElement.setAttribute('data-theme', t);
  applyNuevo(); // (v162) la barra del móvil, del color del tema
}
// El tema y la letra se eligen en «Lo tuyo» (loTuyoHTML).
applyTheme();

// ---------- tamaño de letra ----------
const LETRAS = { compacta: 'Compacta', normal: 'Normal', grande: 'Grande' };
function applyLetra() { const l = load('esc.letra', 'compacta'); if (l === 'compacta') delete document.documentElement.dataset.letra; else document.documentElement.dataset.letra = l; }
applyLetra();

// ---------- pestañas ----------
// (v169) Cuatro habitaciones; lo tuyo y los ajustes, en tu cara (vista `mas`). Vistas internas: finde, tiempo, eventos, cultura, sitios, mapa, grupo, mas.
const TABS = [['finde', 'Planes'], ['explorar', 'Explorar'], ['eventos', 'Eventos'], ['grupo', 'Grupo']];
const VISTAS = { finde: 'Escapadas', eventos: 'Eventos', cultura: 'Cine', cine: 'Cine', teatro: 'Teatro', tiempo: 'Tiempo', sitios: 'Explorar', mapa: 'Mapa', grupo: 'Grupo', finca: 'La finca', guia: 'Guía', mas: 'Más' };
const CASA_DE = { sitios: 'explorar', mapa: 'explorar', cultura: 'eventos', tiempo: 'finde', finca: 'grupo', guia: '', mas: '' }; // (v169) qué botón de la barra se marca en cada vista
const pestañaDe = t => CASA_DE[t] ?? t; // (v98) Cine y Teatro = vista «cultura»
let tab = load('esc.tab', 'finde');
if (!VISTAS[tab]) tab = 'finde';
let vueltaA = null;
function ir(t) {
  if (t === 'explorar') t = 'sitios';
  guPasa(t); // (v182) la guía apunta dónde estabas
  if (t === 'cine' || t === 'teatro') { culSec = t; save('esc.cultura', t); t = 'cultura'; } // (v98) dos pestañas, una vista
  if (!irFicha) evFoco = null; // (v145)
  if (t === 'mas' && tab !== 'mas') vueltaA = { t: tab, y: scrollY }; // (v169) de dónde venías al abrir lo tuyo
  const antes = tab;
  tab = t; save('esc.tab', t); window.scrollTo(0, 0); render();
}
// Botón «atrás» del móvil (v122, v198): siempre hay UNA entrada de más en el historial (la «guarda», state.escTab). Atrás la gasta y aquí se decide:
// cerrar lo que esté abierto, volver a Planes o, ya en Planes, avisar; solo si se repite en 2,5 s se sale. Nadie más toca el historial.
history.scrollRestoration = 'manual'; // que atrás no mueva la página
let hayGuarda = !!(history.state && history.state.escTab), salidaT = 0;
function ponerGuarda() { clearTimeout(salidaT); salidaT = 0; const a = document.querySelector('.sale-av'); if (a) a.remove(); if (!hayGuarda && !location.hash) { history.pushState({ escTab: 1 }, ''); hayGuarda = true; } }
function atrasDentro() { // true: había algo que hacer dentro de la app
  const c = document.querySelector('.confirma-fondo:not(.plan-capa)'), r = document.querySelector('#resumen [data-resumencerrar]');
  if (c) c.click(); else if (r) r.click(); else if (zonaCapa()) cerrarZona(); else if (planVisto) cerrarPlanVisto(); else if (document.querySelector('.busca-capa')) cerrarBusca();
  else if (caAtras()) ; else if (tab === 'finca') ir('grupo'); else if (guAtras()) ; else if (tab === 'mas' && vueltaA && vueltaA.t !== 'finde') volverDeMas(); // desde lo tuyo: a donde estabas
  else if (tab !== 'finde') { tab = 'finde'; save('esc.tab', 'finde'); window.scrollTo(0, 0); render(); }
  else return false;
  return true;
}
addEventListener('popstate', () => {
  if (location.hash) return; // los enlaces #f= / #d= los atiende abrirEnlace
  const enGuarda = !!(history.state && history.state.escTab); hayGuarda = enGuarda;
  if (atrasDentro()) return ponerGuarda();
  if (enGuarda) return history.back(); // quedaba una guarda de más (un enlace abierto con la app ya abierta)
  if (esIphone() && yaInstalada()) return ponerGuarda(); // ahí «atrás» no sale de la app: no hay nada que avisar
  const a = document.createElement('div'); a.className = 'sale-av'; a.setAttribute('role', 'status'); a.textContent = 'Pulsa atrás otra vez para salir'; document.body.append(a);
  clearTimeout(salidaT); salidaT = setTimeout(ponerGuarda, 2500);
});
for (const x of ['pointerdown', 'keydown']) addEventListener(x, () => { if (salidaT) ponerGuarda(); }, true); // si sigue usando la app, vuelve a hacer falta avisar
function pintarTabs() {
  $('#tabs').innerHTML = TABS.map(([k, n]) => `<button class="${k === pestañaDe(tab) ? 'on' : ''}" data-tab="${k}"><span>${icN(k)}</span>${n}</button>`).join('');
}
document.addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (!b) return;
  // (v180) De la lista de playas al mapa: las mismas playas, no todo otra vez.
  if (b.dataset.tab === 'mapa' && tab === 'sitios' && fTipo) { mpPon([fTipo]); }
  if (tab === 'mapa' && b.dataset.tab !== 'mapa') MP.sel = null; // (v190) al volver al mapa, sin la tarjeta de antes tapándolo
  if (b.closest('.sel') && ['eventos', 'teatro'].includes(b.dataset.tab)) evSec = 'dias'; // (v190) Todo ↔ Teatro: siempre por «Estos días»
  ir(b.dataset.tab); });
$('#buscabtn').addEventListener('click', () => abrirBusca()); // (v84) busca en todo, no solo sitios

// (v124) Alto de la cabecera (con la franja), para que el título de cada semana se quede pegado justo debajo al desplazar.
const altoCab = () => { const h = document.querySelector('header'); if (h) document.documentElement.style.setProperty('--cab-h', (h.offsetHeight + 14) + 'px'); const n = $('#tabs'); if (n) document.documentElement.style.setProperty('--nav-h', n.offsetHeight + 'px'); }; // (v167) y el de la barra, para el menú
addEventListener('resize', altoCab);
function render() {
  pintarTabs(); altoCab();
  $('#title').textContent = tab === 'mas' ? 'Lo tuyo' : VISTAS[tab === 'mapa' ? 'sitios' : tab === 'cultura' ? 'eventos' : tab] || 'Escapadas';
  const v = $('#view');
  // (v90) Al cambiar de pestaña (no al repintar dentro de ella), la vista entra con un fundido corto y las tarjetas en cascada.
  if (v.dataset.vista !== tab) { v.dataset.dir = sentidoVista(v.dataset.vista, tab); v.dataset.vista = tab; v.classList.remove('entra'); void v.offsetWidth; v.classList.add('entra'); clearTimeout(v._entra); v._entra = setTimeout(() => v.classList.remove('entra'), 700); }
  v.innerHTML = tab === 'finde' ? viewFinde() : tab === 'tiempo' ? viewTiempo() : tab === 'eventos' ? viewEventos() : tab === 'cultura' ? viewCultura() : tab === 'sitios' ? viewSitios() : tab === 'mapa' ? viewMapa()
    : tab === 'grupo' ? viewGrupo() : tab === 'finca' ? viewFinca() : tab === 'guia' ? viewGuia() : viewMas();
  if (typeof ponerBorrador === 'function') ponerBorrador(); // (v145) lo que se estaba escribiendo no se pierde al repintar
  if (typeof planVisto !== 'undefined' && planVisto) pintarPlanVisto(); // (v152) la ventana del plan, al día
  if (tab === 'mapa') pintarMapa();
  alAparecer(); trasNuevo();
  if (tab === 'finde') moverPase();
  if (tab === 'tiempo') montarEscena();
  if (evSec === 'nuevo' && (tab === 'eventos' || (tab === 'cultura' && culSec === 'teatro')) && typeof novMarcarVisto === 'function' && AGENDA_SITIOS.length) novMarcarVisto(tab === 'eventos' ? 'eventos' : 'teatro');
  if ((tab === 'sitios' || tab === 'eventos' || tab === 'cultura') && irFicha) {
    // Directo a la ficha (también si las fotos de encima tardan en cargar y la empujan).
    const id = irFicha; irFicha = null; let y = null;
    const ver = () => { if (!document.getElementById('f-' + id) && typeof abrirSemanaDe === 'function') abrirSemanaDe(id); // (v140) semanas plegadas: sus fichas se crean al abrirlas
      const el = document.getElementById('f-' + id); if (!el || (y !== null && Math.abs(scrollY - y) > 4)) return;
      const sem = el.closest('details.ev-sem'); if (sem && !sem.open) { sem.open = true; if (typeof evAbiertas !== 'undefined') evAbiertas.add(sem.dataset.sem); } // (v108) su semana, abierta
      el.scrollIntoView({ block: 'start' }); y = scrollY; };
    requestAnimationFrame(ver); setTimeout(ver, 350); setTimeout(ver, 900);
  }
}

// ---------- 📤 compartir (WhatsApp, etc.) y enlaces que abren la app en una ficha (#f=id) o un día (#d=AAAA-MM-DD) ----------
const urlApp = h => location.origin + location.pathname.replace(/index\.html$/, '') + '#' + h;
function compartir(clave) {
  const [t, id] = [clave.slice(0, 1), clave.slice(2)]; let texto = '', url = '';
  if (t === 's') { const s = sitio(id); if (!s) return;
    const f = typeof proximaVez === 'function' && esEvento(s) ? proximaVez(s) : null;
    texto = `${tipoIc(s.tipo)} ${s.nombre}${s.municipio ? ' (' + s.municipio + ')' : ''}${f ? ' · ' + fechaEventoTxt(f) : ''}. ¿Vamos?`; url = urlApp('f=' + id); }
  else { const p = (NUBE.planes || []).find(x => x.id === id); if (!p) return; const s = p.sitioId && sitio(p.sitioId);
    texto = `📅 Plan: ${s ? s.nombre : p.destino} · ${enVotacion(p) ? 'votando el día (' + p.opciones.map(diaCorto).join(', ') + ')' : fechaPlan(p)}. ¿Te apuntas?`; url = urlApp('d=' + p.fecha); }
  if (navigator.share) navigator.share({ title: 'Escapadas', text: texto, url }).catch(() => {});
  else window.open('https://wa.me/?text=' + encodeURIComponent(texto + ' ' + url), '_blank', 'noopener');
}
document.addEventListener('click', e => { const b = e.target.closest('[data-compartir]'); if (b) { e.preventDefault(); compartir(b.dataset.compartir); } });
function abrirEnlace() {
  const h = decodeURIComponent(location.hash.slice(1)); if (!h || !SITIOS.length) return;
  if (h === 'guia') ir('guia'); // (v179) enlace para mandar la guía a alguien
  else if (/^g=/.test(h)) recibirInvitacion(h); // (v192) invitación a un grupo
  else if (h.startsWith('f=') && sitio(h.slice(2))) { const b = document.createElement('button'); b.dataset.irficha = h.slice(2); b.hidden = true; document.body.append(b); b.click(); b.remove(); }
  else if (/^d=\d{4}-\d{2}-\d{2}$/.test(h) && typeof calSel !== 'undefined') { calSel = h.slice(2); ir('finde'); setTimeout(() => { const x = document.querySelector('.pl-agenda'); if (x) x.scrollIntoView({ block: 'start' }); }, 300); }
  else if (h.startsWith('f=') && (!AGENDAS_LISTAS || (h.startsWith('f=g-') && grupoEsperado() && !NUBE.propiosListos))) return; // (v145) aún falta por cargar: se reintenta
  else if (h.startsWith('f=')) avisoEnlace();
  else return;
  history.replaceState(hayGuarda ? { escTab: 1 } : null, '', location.pathname + location.search); ponerGuarda();
}
// (v145) El enlace es de algo que ya no está (un evento pasado) o de un sitio de un grupo en el que no estás.
function avisoEnlace() { confirmar({ ic: '🔗', titulo: 'Este enlace ya no se puede abrir', texto: 'Puede ser un evento que ya pasó o un sitio de un grupo en el que no estás.', si: 'Ver eventos', no: 'Cerrar' }).then(ok => { if (ok) ir('eventos'); }); }
addEventListener('hashchange', abrirEnlace);

// ---------- fichas ----------
const abiertas = new Set();
// Sin coordenadas exactas (agenda: solo el municipio), se busca por el nombre y el lugar.
const gmaps = s => `https://www.google.com/maps/search/?api=1&query=${!isFinite(s.lat) || s.lat === null || s.aprox ? encodeURIComponent([s.lugar || s.nombre, s.municipio, 'Tenerife'].filter(Boolean).join(', ')) : s.lat + ',' + s.lon}`;
// Icono y subtítulo de la ficha: los eventos llevan el de su categoría y su próxima fecha.
const icFicha = s => s.tipo === 'evento' && typeof catIc === 'function' ? catIc(s) : tipoIc(s.tipo);
function subFicha(s) {
  if (s.tipo === 'evento' && typeof proximaVez === 'function') {
    const f = proximaVez(s), d = x => new Date(x + 'T12:00').toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
    // (v91) La fecha ya va en la hojita de calendario: aquí el día de la semana, «hasta …» si dura varios días y el municipio.
    if (f && f[0] < hoyISO() && f[1] > hoyISO()) return ['abierto ' + hastaTxt(f), muniCorto(s.municipio)].filter(Boolean).join(' · '); // (v148) ya empezó: su primer día no dice nada
    if (f) return [new Date(f[0] + 'T12:00').toLocaleDateString('es-ES', { weekday: 'long' }), hastaTxt(f), muniCorto(s.municipio)].filter(Boolean).join(' · ');
  }
  if (s.tipo === 'sendero' && s.km) return `${s.cerrado ? 'Tramos cerrados · ' : ''}${String(s.km).replace('.', ',')} km · +${s.desnivel} m · ${muniCorto(s.municipio)}`; // (v180) lo que se mira para elegir ruta
  return `${s.cerrado ? 'Cerrado por ahora · ' : ''}${tipoNom(s.tipo)} · ${s.municipio}`; // (v211) se sabe sin abrir la ficha
}
// (v78) Notas abiertas con «📝 Añadir nota» (aún vacías).
const notasAbiertas = new Set();
// (v101) Miniatura: la foto con el dibujo de su categoría en la esquina; sin foto, el dibujo de la categoría (eventos) o el icono.
function miniFicha(s) {
  // (v103) Eventos: foto (o recuadro vacío) con el dibujo de su categoría diminuto abajo a la derecha. Sitios: como siempre.
  if (s.tipo === 'evento') return `<span class="mini-foto${(a => a && a.de && fotoSrc(s.id, true) === a.mini)(apoyoDe(s)) ? ' de-sitio' : ''}">${fotoImg(s.id, '', true)}</span>`; // (v110) la categoría va en la esquina del recuadro
  if (s.tipo === 'sendero' && !fotoSrc(s.id) && TRAZOS[s.id]) return `<span class="mini-foto tz-c">${trazoSVG(s.id, 48, 48)}</span>`;
  return fotoSrc(s.id) ? `<span class="mini-foto">${fotoImg(s.id, '', true)}<span class="mini-ic">${icFicha(s)}</span></span>` : `<span class="ic">${icFicha(s)}</span>`;
}
// (v148) Qué hay que comprobar, dicho entero (antes, un «Verificar» suelto que nadie entendía).
// (v180) Notas de cuando se revisó el catálogo («No consta en el texto», «Texto de fuente vacío»): a quien lee la ficha no le dicen nada.
const VER_INTERNO = /\btexto\b|no consta|no aparecen|no cita|no figura|no dice que|^Sin municipio/i;
function verificarHTML(s) {
  if (!s.verificar) return '';
  const t = typeof s.verificar === 'string' ? s.verificar : 'datos sin confirmar', m = /^Leído de ([^:]+): confirma (.+)$/.exec(t);
  return `<p class="ver-txt">⚠️ ${m ? `Confirma ${esc(m[2])} antes de ir: lo hemos leído en ${esc(m[1])}.` : VER_INTERNO.test(t) ? 'No hemos podido confirmar todo lo que dice esta ficha: míralo en su web antes de ir.' : `Por comprobar: ${esc(t)}`}</p>`;
}
// (v148) Y ahora ¿qué? Los dos pasos siguientes, con texto: su web y cómo llegar.
function irHTML(s) {
  const web = webDe(s.url), n = s.agenda ? '🔗 Web y entradas' : s.propio ? '🔗 Abrir enlace' : '📚 Más información';
  return `<div class="ficha-ir">${web ? `<a class="btn ${s.agenda ? '' : 'sec'}" href="${esc(web)}" target="_blank" rel="noopener">${n}</a>` : ''}<a class="btn sec" href="${gmaps(s)}" target="_blank" rel="noopener">🌐 Cómo llegar</a></div>`;
}
function fichaHTML(s) {
  const m = marca(s.id), e = m.estado;
  const sala = s.tipo === 'evento' && typeof salaFoto === 'function' ? salaFoto(s) : ''; // (v67) foto de su sala, muy suave
  // (v94) Tu marca se ve de un vistazo: tinte y etiqueta (🔖 Quiero ir · ✅ Visitado · ✖️ No me interesa, apagada) y 📅 si hay plan.
  const conPlan = typeof enGrupo === 'function' && enGrupo() && typeof proximosPlanes === 'function' && proximosPlanes().some(p => p.sitioId === s.id);
  const pill = e ? `<span class="est-pill p-${e}">${ESTADOS[e][0]} ${e === 'no' ? 'No me interesa' : ESTADOS[e][1]}</span>` : conPlan ? '<span class="est-pill p-plan">📅 Plan</span>' : '';
  const ct = enCartel(s), fi = !ct && enFila(s), est = `${caritasMini(s.id)}${pill}${m.estrellas ? `<small> ${'⭐'.repeat(m.estrellas)}</small>` : ''}`; // (v162) cartelera
  return `<details class="ficha${ct ? cartelCls(s) : fi ? ' fila' : ''} ${e ? 'e-' + e : ''}${conPlan ? ' con-plan' : ''}${sala ? ' con-sala' : ''}" id="f-${esc(s.id)}" data-ficha="${esc(s.id)}" ${abiertas.has(s.id) ? 'open' : ''}${sala ? ` style="--sala:${sala === 'velas' ? 'linear-gradient(100deg, transparent 30%, #f59e0b 75%, #7c2d12)' : `url('${esc(sala)}')`}"` : ''}>
    ${ct ? cartelHTML(s, est) : fi ? `<summary>${filaDentro(s, est)}</summary>` : `<summary>${s.tipo === 'evento' && typeof hojaHTML === 'function' && typeof proximaVez === 'function' && proximaVez(s) ? hojaHTML(proximaVez(s)) : ''}${miniFicha(s)}<span class="nom">${s.tipo === 'evento' ? favIc(s) : ''}${esc(s.nombre)}<small>${esc(subFicha(s))}${distCasa(s) != null ? ` · 📍 ${esc(fmtKm(distCasa(s)))}` : ''}</small></span>
      ${s.tipo === 'evento' && typeof catSello === 'function' ? `<span class="cat-esquina">${catSello(s)}</span>` : ''}<span class="est">${est}</span></summary>`}
    ${tab === 'sitios' && !abiertas.has(s.id) ? '<div class="cuerpo" data-vacio></div>' : `<div class="cuerpo">${cuerpoHTML(s)}</div>`}</details>`;
}
// (v208) El cuerpo de la ficha, aparte: en Explorar, el de las cerradas no se pinta hasta abrirlas (eran 20.000 elementos).
function cuerpoHTML(s) {
  const m = marca(s.id), e = m.estado;
  const datos = [s.km && `🥾 ${String(s.km).replace('.', ',')} km · ⛰️ +${s.desnivel} m${s.circular ? ' · 🔁 circular' : ' · lineal'}`, s.ninos && `🧸 Con niños: ${esc(s.ninos)}`, s.lugar && `📍 ${esc(s.lugar)}`, distTxt(s) && esc(distTxt(s)), s.duracion && `⏱️ ${esc(s.duracion)}`, s.dificultad && `💪 ${esc(s.dificultad)}`, s.acceso && `🚗 ${esc(s.acceso)}`].filter(Boolean);
  return `
      ${abiertas.has(s.id) && fotoSrc(s.id) ? `<div class="ficha-foto">${fotoImg(s.id)}${fotoCredito(s.id)}</div>` : fotoSrc(s.id) ? '<div class="ficha-foto" data-pendiente></div>' : ''}
      ${fotoMiaHTML(s)}
      ${cuandoHTML(s)}
      ${s.programa ? programaHTML(s) : ''}
      <p>${esc(s.desc)}</p>
      ${s.tipo === 'sendero' ? senderoHTML(s) : ''}
      ${datos.length ? `<div class="datos">${datos.map(d => `<span>${d}</span>`).join('')}</div>` : ''}
      
      ${s.cierre && s.cierre.dias[s.cierre.dias.length - 1] >= hoyISO() ? `<p class="ver-txt cierre-txt">📅 ${esc(s.cierre.txt)}.</p>` : ''}${verificarHTML(s)}
      ${irHTML(s)}
      ${grupoEnFicha(s.id)}
      <div class="marcas">${Object.entries(ESTADOS).map(([k, [ic, n]]) => `<button class="${e === k ? 'on' : ''}" data-est="${k}" data-id="${esc(s.id)}">${ic} ${n}</button>`).join('')}</div>
      ${favFichaHTML(s)}
      ${e || m.estrellas || m.ninos || m.nota ? `${e === 'fuimos' || m.estrellas ? `<div class="estrellas" aria-label="Valoración">${[1, 2, 3, 4, 5].map(n => `<button class="${(m.estrellas || 0) >= n ? 'on' : ''}" data-estr="${n}" data-id="${esc(s.id)}" aria-label="${n} estrellas">★</button>`).join('')}</div>` : ''}
      <div class="ficha-extra">${s.tipo !== 'evento' ? `<button class="sec mini ${m.ninos ? 'on' : ''}" data-ninos="${esc(s.id)}" aria-pressed="${!!m.ninos}">🧸 ${m.ninos ? 'Bien con niños ✓' : 'Bien con niños'}</button>` : ''}${m.nota || notasAbiertas.has(s.id) ? '' : `<button class="sec mini" data-notaabrir="${esc(s.id)}">📝 Añadir nota</button>`}</div>
      ${s.tipo !== 'evento' && enGrupo() && quienNinos(s.id).length ? `<div class="muted mini-nota">🧸 También: ${quienNinos(s.id).map(u => iconoDe(perfilDe(u)) + ' ' + esc(perfilDe(u).nombre)).join(', ')}</div>` : ''}
      ${m.nota || notasAbiertas.has(s.id) ? `<textarea class="nota" aria-label="Nota" maxlength="1000" data-nota="${esc(s.id)}" placeholder="📝 Nota (${enGrupo() ? 'la verá el grupo' : 'solo en este móvil'})">${esc(m.nota || '')}</textarea>` : ''}` : ''}
      ${e === 'fuimos' ? fechaFuimosHTML(s) : m.fecha ? `<div class="muted">Marcado el ${esc(new Date(m.fecha + 'T12:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }))}</div>` : ''}
      ${planesEnFicha(s.id)}
      <div class="ficha-pie">${s.propio ? `<span class="fuente propio-de">👥 ${esc(s.fuente)}${webDe(s.url) ? ` · <a href="${esc(webDe(s.url))}" target="_blank" rel="noopener">enlace</a>` : ''}</span>`
        : `<span class="fuente">📚 ${webDe(s.url) ? `<a href="${esc(webDe(s.url))}" target="_blank" rel="noopener">${esc(s.fuente || s.url)}</a>` : esc(s.fuente || '—')}</span>`}
        <span class="pie-ic">${fotoMiaPie(s)}<button class="ic-b" data-compartir="s:${esc(s.id)}" aria-label="Compartir" title="Compartir">📤</button>${isFinite(s.lat) && s.lat !== null && !s.aprox ? `<button class="ic-b" data-vermapa="${esc(s.id)}" aria-label="Ver en el mapa" title="Ver en el mapa">🗺️</button>` : ''}</span></div>
      ${accionesPropio(s) ? `<div class="acciones">${accionesPropio(s)}</div>` : ''}
    `;
}
// (v132) Al abrir una ficha tocándola, se queda donde estaba: durante medio segundo se deshace cualquier salto (el navegador
// reajustando el scroll al crecer la lista, la franja de la semana pegada arriba, la foto al cargar o un repintado del grupo).
let dedoMovido = 0; ['touchmove', 'wheel'].forEach(t => addEventListener(t, () => { dedoMovido = Date.now(); }, { passive: true })); // (v180) y la rueda del ratón
function fijarFicha(id, alto) { // alto: dónde estaba al tocarla (en la cartelera cambia de fila al abrirse)
  const el0 = document.getElementById(id); if (!el0) return;
  const y0 = alto ?? el0.getBoundingClientRect().top, t0 = Date.now();
  const fijar = () => { if (dedoMovido > t0) return; const el = document.getElementById(id); if (!el) return;
    const dy = el.getBoundingClientRect().top - y0; if (Math.abs(dy) > 2) scrollBy(0, dy); };
  requestAnimationFrame(() => { fijar(); requestAnimationFrame(fijar); }); [120, 300, 600].forEach(ms => setTimeout(fijar, ms));
}
const repintarFicha = id => {
  const el = document.getElementById('f-' + id), s = sitio(id);
  if (el && s) { el.outerHTML = fichaHTML(s); if (typeof ponerBorrador === 'function') ponerBorrador(); }
  document.querySelectorAll('[data-cuenta]').forEach(c => { c.outerHTML = cuentaHTML(); });
};
// (v208) Lo que estaba cerrado se rellena al abrirlo.
function llenarFicha(d) {
  const c = d.querySelector('.cuerpo[data-vacio]'), s = c && sitio(d.dataset.ficha); if (!s) return;
  c.removeAttribute('data-vacio'); c.innerHTML = cuerpoHTML(s); ponerBorrador();
}
let MUNI_L = {}; // municipio o zona → sus sitios, de la última pintada
function llenarMuni(d) {
  const f = d.querySelector('.fichas[data-vacio]'), l = f && MUNI_L[d.dataset.muni]; if (!l) return;
  f.removeAttribute('data-vacio'); f.innerHTML = l.map(fichaHTML).join(''); ponerBorrador(); alAparecer(f);
}
const muniFichas = (k, ss, abierto) => { MUNI_L[k] = ss; return abierto ? `<div class="fichas">${ss.map(fichaHTML).join('')}</div>` : '<div class="fichas" data-vacio></div>'; };
document.addEventListener('toggle', e => {
  const d = e.target; if (!d.dataset) return;
  if (d.dataset.ficha) {
    if (d.open) { abiertas.add(d.dataset.ficha); llenarFicha(d); const ff = d.querySelector('.ficha-foto[data-pendiente]'); if (ff) { ff.removeAttribute('data-pendiente'); ff.innerHTML = fotoImg(d.dataset.ficha) + fotoCredito(d.dataset.ficha); }
      if (Date.now() - toqueSummary < 600) fijarFicha(d.id, d.classList.contains('ct') ? toqueAlto : undefined); }
    else abiertas.delete(d.dataset.ficha);
  }
  if (d.dataset.muni) { if (d.open) { muniAbiertos.add(d.dataset.muni); llenarMuni(d); } else muniAbiertos.delete(d.dataset.muni); }
}, true);
document.addEventListener('click', e => {
  const na = e.target.closest('[data-notaabrir]'); if (na) { const id = na.dataset.notaabrir; notasAbiertas.add(id); abiertas.add(id); repintarFicha(id); const t = document.querySelector(`#f-${CSS.escape(id)} textarea.nota`); if (t) t.focus(); return; }
  const k = e.target.closest('[data-ninos]'); if (k) { const id = k.dataset.ninos; setMarca(id, { ninos: !marca(id).ninos }); abiertas.add(id); if (tab === 'mapa') pintarMapa(); else repintarFicha(id); return; }
  const b = e.target.closest('[data-est],[data-estr]'); if (!b) return;
  const id = b.dataset.id;
  if (b.dataset.est) setMarca(id, { estado: marca(id).estado === b.dataset.est ? '' : b.dataset.est });
  else { const n = +b.dataset.estr; setMarca(id, { estrellas: marca(id).estrellas === n ? 0 : n }); }
  abiertas.add(id);
  if (tab === 'mapa') { pintarMapa(); return; }
  repintarFicha(id);
});
let notaT = 0;
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset && t.dataset.nota) { clearTimeout(notaT); const id = t.dataset.nota, v = t.value; notaT = setTimeout(() => setMarca(id, { nota: v.trim() }), 400); }
});
let irFicha = null, evFoco = null; // evFoco (v145): el evento que se acaba de abrir, para enseñarlo aunque los filtros no lo listen
document.addEventListener('click', e => {
  const b = e.target.closest('[data-irficha]'); if (!b) return;
  const id = b.dataset.irficha, s = sitio(id); if (!s) return;
  evFoco = s.tipo === 'evento' ? id : null;
  // Los eventos tienen su pestaña.
  if (s.tipo === 'evento' && typeof CULTURA !== 'undefined' && CULTURA.includes(catDe(s))) { abiertas.add(id); irFicha = id; culSec = catDe(s); evSec = 'dias'; evCerradas.clear(); ir('cultura'); return; }
  if (s.tipo === 'evento') { abiertas.add(id); irFicha = id; ponerCats(catsEventos()); evSec = 'dias'; evCerradas.clear(); ir('eventos'); return; }
  abiertas.add(id); muniAbiertos.add(s.municipio); irFicha = id; fTipo = fEst = fGrupo = fZona = fNinos = fCol = ''; q = ''; if (orden !== 'municipio') { orden = 'municipio'; save('esc.orden', orden); } ir('sitios');
});

// ---------- 🏠 Este finde ---------- (la pestaña está en finde.js)
function cuentaHTML() {
  const vals = Object.values(marcas), n = k => vals.filter(m => m.estado === k).length;
  return `<div class="cuenta" data-cuenta><div><b>${n('fuimos')}</b>✅ Visitados</div><div><b>${n('quiero')}</b>🔖 Quiero ir</div><div><b>${SITIOS.length - Object.keys(marcas).filter(k => marcas[k].estado).length}</b>Sin marcar</div></div>`;
}
function viewFinde() { return viewFindeS5(); }

// ---------- 📍 Sitios ----------
// 📚 Colecciones (idea de Komoot): grupos de sitios hechos con datos que la app ya tiene. [icono, nombre, filtro, solo con grupo]
const COLECCIONES = {
  // (v38) Solo las que no repiten un filtro; están en la fila de «temáticas» de los filtros, junto a 🧸 Con niños.
  lluvia: ['🌧️', 'Día de lluvia', s => s.tipo === 'museo'],
  charcos: ['💦', 'Charcos y piscinas', s => s.tipo === 'playa' && /charco|piscina/i.test(s.nombre + ' ' + s.desc)],
  circulares: ['🔁', 'Senderos circulares', s => !!s.circular]
};
let q = '', fTipo = '', fEst = '', fGrupo = '', fZona = '', fNinos = '', fCol = '', orden = load('esc.orden', 'municipio');
const muniAbiertos = new Set();
const ESTADOS_F = [['', '🗂️', 'Todos'], ['quiero', '🔖', 'Quiero ir'], ['fuimos', '✅', 'Visitado'], ['no', '✖️', 'No'], ['sin', '⬜', 'Sin marcar']];
const GRUPO_F = [['', '👥', 'Da igual'], ['nadie', '🌱', 'Nadie ha ido'], ['ganas', '🔖', 'Alguien quiere ir'], ['fueron', '✅', 'Alguien lo visitó']];
const ORDENES = { municipio: '🏘️ Por municipio', zona: '🏞️ Por zona', nombre: '🔤 Nombre (A-Z)', cerca: '📍 Más cerca de mí', valorados: '⭐ Mejor valorados', deseados: '🔖 Más deseados', cortos: '🥾 Senderos más cortos' };
const zonaNom = s => typeof zonaDe === 'function' ? zonaDe(s) : '';
// ---------- 💛 Favoritos (v50): municipios y cines de cada persona (solo en este móvil) ----------
let FAV = null, ZMUNI = null;
// Zona de un municipio = la de la mayoría de sus sitios del catálogo (el primer pueblo puede caer en otra zona, p. ej. Anaga).
function zonaMuni(m) {
  if (!ZMUNI && BASE.length) { ZMUNI = {}; const c = {};
    BASE.forEach(s => { if (s.aprox || s.tipo === 'evento') return; const z = zonaNom(s); if (!z) return; const k = c[s.municipio] = c[s.municipio] || {}; k[z] = (k[z] || 0) + 1; });
    for (const [mu, k] of Object.entries(c)) ZMUNI[mu] = Object.entries(k).sort((x, y) => y[1] - x[1])[0][0]; }
  return (ZMUNI || {})[m] || '';
}
// Áreas: las 6 zonas del tiempo y Santa Cruz – La Laguna juntas (pedido del usuario: «tienen que funcionar juntos»).
const AREAS_EXTRA = { metro: ['🏙️', 'Santa Cruz, La Laguna y Tegueste', ['Santa Cruz de Tenerife', 'San Cristóbal de La Laguna', 'Tegueste']] };
// (v168) La Orotava sale «Teide» por sus sitios de Las Cañadas, pero su casco (y sus eventos) son del Norte: cuenta en las dos.
const muniEnZona = (m, k) => zonaMuni(m) === k || (k === 'norte' && m === 'La Orotava');
function favs() {
  if (!FAV) { const munis = new Set(load('esc.favmunis', [])), cines = load('esc.favcines', []), areas = new Set(load('esc.favareas', []));
    for (const [k, ms] of [['teide', ['La Orotava']], ['laguna', ['San Cristóbal de La Laguna', 'Tegueste']]]) if (areas.delete(k)) ms.forEach(m => munis.add(m)); // (v183) ya no son zonas aparte
    if (!load('esc.zonas183', false)) { if (areas.has('este') && !areas.has('metro')) { munis.add('Santa Cruz de Tenerife'); save('esc.favmunis', [...munis]); } save('esc.zonas183', true); } // antes «Este» traía Santa Cruz: quien la tenía no la pierde
    const enArea = new Set(MUNICIPIOS.filter(m => [...areas].some(k => muniEnQuick(m, k))));
    FAV = { munis, cines, areas, enArea, zonas: new Set([...munis, ...enArea].map(zonaMuni).filter(Boolean)) }; }
  return FAV;
}
const favMuni = m => favs().munis.has(m) || favs().enArea.has(m); // el municipio o un área que lo incluye
// (v95) Teatros y salas favoritos (esc.favteatros): se reconocen por el lugar, el nombre o la descripción del evento.
const TEATROS = [['leal', 'Teatro Leal', /teatro leal|obispo rey redondo/i], ['guimera', 'Teatro Guimerá', /teatro guimer[aá]/i],
  ['auditorio', 'Auditorio de Tenerife', /auditorio de tenerife|auditorio ad[aá]n mart[ií]n/i], ['sauzal', 'Teatro El Sauzal', /teatro (de )?el sauzal|teatro amateur (de )?el sauzal/i],
  ['mutua', 'Espacio Mutua Tinerfeña', /mutua tinerfe/i], ['rayuela', 'Café Teatro Rayuela', /rayuela/i], ['tejina', 'Teatro Unión Tejina', /uni[oó]n tejina/i],
  ['principe', 'Teatro Príncipe Felipe', /pr[ií]ncipe felipe/i], ['infanta', 'Auditorio Infanta Leonor', /infanta leonor/i]];
const teatroDe = s => { if (!s || s.tipo !== 'evento') return ''; if (String(s.id).startsWith('au-')) return 'auditorio';
  const t = `${s.lugar || ''} ${s.nombre || ''} ${(s.desc || '').slice(0, 220)}`; return (TEATROS.find(([, , re]) => re.test(t)) || [])[0] || ''; };
const favTeatro = s => { const t = teatroDe(s); return !!t && load('esc.favteatros', []).includes(t); };
const favIc = s => s && favTeatro(s) ? '<span class="fav-ic" title="Tu teatro favorito">💛</span>' : '';
function alternarFav(clave, v) {
  const l = load(clave, []), i = l.indexOf(v); if (i >= 0) l.splice(i, 1); else l.push(v);
  save(clave, l); FAV = null;
  if (typeof bvCapa === 'function' && bvCapa()) pintarBienvenida(); else render(); // (v146) con la ventana abierta, solo ella
}
const zonasOrden = () => Object.entries(ZONAS).sort(([a], [b]) => favs().zonas.has(b) - favs().zonas.has(a));
// favoritosHTML() y la ventana de bienvenida: favoritos.js
document.addEventListener('click', e => { const b = e.target.closest('[data-fav]'); if (b) { e.preventDefault(); e.stopPropagation();
  const f = b.closest('.ff') && b.closest('.ficha'), y = f && f.getBoundingClientRect().top; alternarFav(b.dataset.fav, b.dataset.v); if (f) fijarFicha(f.id, y); } }, true);
// ⭐ media de tus estrellas y las del grupo; 🔖 cuántos quieren ir (tú incluido).
function notaMedia(id) {
  const v = [marca(id).estrellas || 0, ...(enGrupo() ? Object.entries(NUBE.marcasGrupo[id] || {}).filter(([u]) => u !== NUBE.user.uid).map(([, m]) => m.estrellas || 0) : [])].filter(Boolean);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
}
const ganas = id => (marca(id).estado === 'quiero' ? 1 : 0) + (enGrupo() ? otrosEn(id).quiero.length : 0);
function filtrados() {
  const a = sinTildes(q).trim(), pal = a && palabrasBusca(a);
  return SITIOS.filter(s => enIsla(s) && !s.agenda && (!fTipo || s.tipo === fTipo) && (!fZona || zonaNom(s) === fZona)
    && (!fCol || (COLECCIONES[fCol] && COLECCIONES[fCol][2](s))) && (!fNinos || conNinos(s.id)) && (!fEst || (fEst === 'sin' ? !marca(s.id).estado : marca(s.id).estado === fEst))
    && (!fGrupo || !enGrupo() || (fGrupo === 'nadie' ? nadieFue(s.id) : fGrupo === 'ganas' ? otrosEn(s.id).quiero.length > 0 : otrosEn(s.id).fuimos.length > 0))
    && (!a || (h => pal.every(p => tiene(h, p)))(sinTildes([s.nombre, s.municipio, s.desc, tipoNom(s.tipo)].join(' ')))));
}
function ordenar(lista) {
  const l = lista.slice(), nom = (x, y) => x.nombre.localeCompare(y.nombre, 'es'), a = sinTildes(q).trim();
  // Al buscar, primero lo que lo lleva en el nombre, luego en el municipio y luego en la descripción.
  if (a && (orden === 'municipio' || orden === 'zona')) { const r = x => sinTildes(x.nombre).includes(a) ? 0 : sinTildes(x.municipio).includes(a) ? 1 : 2; return l.sort((x, y) => r(x) - r(y) || nom(x, y)); }
  if (orden === 'nombre') return l.sort(nom);
  if (orden === 'cerca') { if (!casa()) pedirAqui(); return casa() ? l.sort((x, y) => (distCasa(x) ?? 1e9) - (distCasa(y) ?? 1e9)) : l.sort(nom); }
  if (orden === 'valorados') return l.sort((x, y) => notaMedia(y.id) - notaMedia(x.id) || nom(x, y));
  if (orden === 'cortos') return l.sort((x, y) => (x.km || 1e9) - (y.km || 1e9) || nom(x, y));
  if (orden === 'deseados') return l.sort((x, y) => ganas(y.id) - ganas(x.id) || nom(x, y));
  return l;
}
function filtrosHTML(lista) {
  const tiposHay = Object.keys(TIPOS).filter(t => SITIOS.some(s => s.tipo === t));
  const activos = [
    fTipo && ['fTipo', tipoIc(fTipo) + ' ' + tipoNom(fTipo)],
    fEst && ['fEst', ESTADOS_F.find(x => x[0] === fEst).slice(1).join(' ')],
    fGrupo && ['fGrupo', GRUPO_F.find(x => x[0] === fGrupo).slice(1).join(' ')],
    fZona && ['fZona', ZONAS[fZona].ic + ' ' + ZONAS[fZona].nom],
    fNinos && ['fNinos', '🧸 Con niños'],
    fCol && ['fCol', COLECCIONES[fCol][0] + ' ' + COLECCIONES[fCol][1]]
  ].filter(Boolean);
  // (v177) Un panel limpio detrás de «Filtros»: pastillas para el tipo y lo especial; el resto, en una línea cada uno. Lo puesto se ve siempre y se quita de un toque.
  const pills = (clave, actual, ops) => ops.map(([k, ic, n]) => `<button class="fm ${actual === k ? 'on' : ''}" data-filtro="${clave}" data-v="${esc(k)}" aria-pressed="${actual === k}"><span>${ic}</span>${esc(n)}</button>`).join('');
  const lin = (tit, at, ops, act) => `<label class="fl"><span>${tit}</span><select ${at}>${ops.map(([k, n]) => `<option value="${k}" ${act === k ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>`;
  const islas = Object.entries(ISLAS).filter(([, i]) => i.activa);
  return `<div class="buscador"><input id="q" type="search" aria-label="Buscar sitio, pueblo o tipo" placeholder="🔍 Buscar sitio, pueblo o tipo" value="${esc(q)}" autocomplete="off"></div>
    ${activos.length || q || orden !== 'municipio' ? `<div class="fx"><button data-exvolver>‹ Todo Explorar</button>${activos.map(([k, n]) => `<button class="fm on" data-filtro="${k}" aria-label="Quitar el filtro ${esc(n)}">${esc(n)} ✕</button>`).join('')}</div>` : ''}
    <section class="filtros-mini" aria-label="Filtros">
      <h3>Tipo de sitio</h3><div class="fo">${pills('fTipo', fTipo, tiposHay.map(t => [t, tipoIc(t), tipoNom(t).split(' ')[0]]))}</div>
      <h3>Especial</h3><div class="fo">${pills('fNinos', fNinos, [['si', '🧸', 'Con niños']])}${pills('fCol', fCol, Object.entries(COLECCIONES).map(([k, [ic, n]]) => [k, ic, n]))}</div>
      <div class="fls">${islas.length > 1 ? lin('Isla', 'data-fsel="isla"', islas.map(([k, i]) => [k, i.nombre]), islaSel) : ''}${lin('Tus marcas', 'data-fsel="fEst"', ESTADOS_F.map(([k, , n]) => [k, n]), fEst)}
        ${enGrupo() ? lin('El grupo', 'data-fsel="fGrupo"', GRUPO_F.map(([k, , n]) => [k, n]), fGrupo) : ''}${lin('Ordenar', 'id="orden"', Object.entries(ORDENES).map(([k, n]) => [k, n.slice(n.indexOf(' ') + 1)]), orden)}</div>
      <button class="fv" data-exfiltros>Ver ${lista.length} sitios</button>
    </section>`;
}
// Búsqueda o filtros sin resultados: por qué puede ser y qué hacer (quitar filtros, buscar fuera o añadirlo el grupo).
function sinResultadosHTML() {
  const t = q.trim(), a = sinTildes(t), filtros = !!(fTipo || fEst || fGrupo || fZona || fNinos || fCol);
  const comer = /guachinch|restaur|bar\b|comer|cena|almuerzo|tasca|bodega|cafe/.test(a);
  const lineas = [];
  if (t) lineas.push(`No hay nada con «${esc(t)}» en el catálogo${filtros ? ' con los filtros que tienes puestos' : ''}.`);
  else lineas.push('Nada con esos filtros.');
  if (comer) lineas.push('Los guachinches del catálogo salen del censo del Cabildo; los que falten, y los restaurantes, los añade el grupo.');
  else if (t) lineas.push('El catálogo sale de Wikipedia y no tiene todos los rincones; si lo conocéis, añadidlo.');
  const botones = [
    filtros && '<button class="sec mini" data-filtro="limpiar">✕ Quitar filtros</button>',
    t && `<a class="btn sec mini" href="https://www.google.com/maps/search/${encodeURIComponent(t + ' Tenerife')}" target="_blank" rel="noopener">🌐 Buscar en Google Maps</a>`,
    t && enGrupo() && `<button class="mini" data-propio="nuevo" data-tipo="${comer ? (/restaur|cena|almuerzo|cafe|bar\b/.test(a) ? 'restaurante' : 'guachinche') : 'curioso'}" data-nombre="${esc(t)}">➕ Añadir «${esc(t)}»</button>`,
    t && !enGrupo() && '<button class="sec mini" data-tab="grupo">👥 Entra en el grupo para añadirlo</button>'
  ].filter(Boolean);
  return `<div class="card sin-res">${lineas.map(l => `<p>${l}</p>`).join('')}<div class="acciones">${botones.join('')}</div></div>`;
}
function viewSitios() {
  if (!SITIOS.length) return '<div class="vacio"><div class="grande">⏳</div>Cargando sitios…</div>';
  const lista = ordenar(filtrados()), filtro = !!(q || fTipo || fEst || fGrupo || fZona || fNinos || fCol);
  const total = SITIOS.filter(s => enIsla(s) && !s.agenda).length; // (v148) sin los eventos de las agendas, que aquí no salen
  const portada = !filtro && orden === 'municipio'; // (v163) la portada de Explorar
  const cab = explorarCab() + `<div class="ex-filtros${exFiltros ? '' : ' cerrado'}">${filtrosHTML(lista)}</div>` + (portada ? explorarHTML(lista) : `<p class="muted cuenta-lista">${lista.length} sitios</p>`) + propioBotonHTML();
  if (!lista.length) return cab + sinResultadosHTML();
  // Agrupado: por municipio (banners) o por zona; si no, lista seguida en el orden elegido.
  // Buscando: lista seguida, primero lo que coincide en el nombre (ver ordenar).
  if (sinTildes(q).trim() && (orden === 'municipio' || orden === 'zona')) return cab + `<div class="lista-plana">${lista.map(fichaHTML).join('')}</div>`;
  if (orden === 'zona') {
    return cab + zonasOrden().map(([z, Z]) => { const ss = lista.filter(s => zonaNom(s) === z).sort((x, y) => x.nombre.localeCompare(y.nombre, 'es'));
      return ss.length ? `<details class="muni zona" data-muni="z:${z}" ${filtro || muniAbiertos.has('z:' + z) ? 'open' : ''}><summary class="banner" style="--h:${{ oeste: 25, sur: 40, este: 210, laguna: 345, norte: 130, teide: 8 }[z]}">${fotoImg(({ oeste: 'los-gigantes', sur: 'el-medano', este: 'teresitas', laguna: 'catedral-laguna', norte: 'garachico-caleton', teide: 'teide' })[z], 'banner-foto')}<span class="banner-tx"><span class="banner-ic">${Z.ic}</span><span class="banner-n"><b>${esc(Z.nom)}</b><small>${ss.length} sitios</small></span></span></summary>${muniFichas('z:' + z, ss, filtro || muniAbiertos.has('z:' + z))}</details>` : ''; }).join('');
  }
  if (orden !== 'municipio') return cab + `<div class="lista-plana">${lista.map(fichaHTML).join('')}</div>`;
  const grupos = MUNICIPIOS.map(m => [m, lista.filter(s => s.municipio === m)]).filter(g => g[1].length).sort((x, y) => favMuni(y[0]) - favMuni(x[0])); // tu zona, primero
  return cab + `<div id="lista">${grupos.map(([m, ss]) => `<details class="muni" data-muni="${esc(m)}" ${filtro || muniAbiertos.has(m) ? 'open' : ''}>
      <summary class="banner" style="${varsMuni(m)}">${portadaDe(m) ? fotoImg(portadaDe(m), 'banner-foto') : ''}<span class="banner-tx"><span class="banner-ic">${muniTema(m).ic}</span>
        <span class="banner-n"><b>${esc(m)}</b><small>${esc(muniTema(m).lema)}</small></span>
        <span class="n">${filtro ? (v => (v ? `${v} ✅ · ` : '') + ss.length)(ss.filter(s => marca(s.id).estado === 'fuimos').length) : cuentaTicks(ss)}</span>${favMuni(m) ? `<span class="fav-ban" title="En tu zona">📍</span>` : ''}</span></summary>
      ${muniFichas(m, ss, filtro || muniAbiertos.has(m))}</details>`).join('')}</div>`;
}
// (v116, pedido del usuario) El «N ✅ · total» de cada municipio no cuenta fiestas/eventos ni senderos (siguen en la lista).
const cuentaVisto = (v, n) => v ? `${v} ✅ · ${n}` : `${n} sitio${n === 1 ? '' : 's'}`; // (v193) sin visitar nada, «0 ✅ · 8» no se entendía
const cuentaTicks = ss => { const c = ss.filter(s => s.tipo !== 'evento' && s.tipo !== 'sendero'); return cuentaVisto(c.filter(s => marca(s.id).estado === 'fuimos').length, c.length); };
document.addEventListener('click', e => {
  const b = e.target.closest('[data-filtro]'); if (!b) return;
  const k = b.dataset.filtro, v = b.dataset.v;
  if (k === 'limpiar') { fTipo = fEst = fGrupo = fZona = fNinos = fCol = ''; }
  else if (k === 'fNinos') fNinos = fNinos ? '' : 'si';
  else if (b.classList.contains('fm') && b.classList.contains('on') && k !== 'isla') { if (k === 'fTipo') fTipo = ''; else if (k === 'fEst') fEst = ''; else if (k === 'fGrupo') fGrupo = ''; else if (k === 'fZona') fZona = ''; else if (k === 'fCol') fCol = ''; }
  else if (k === 'isla') { if (!ISLAS[v].activa) return; islaSel = v; save('esc.isla', v); }
  else if (k === 'fTipo') fTipo = v; else if (k === 'fEst') fEst = v; else if (k === 'fGrupo') fGrupo = v; else if (k === 'fZona') fZona = v; else if (k === 'fCol') fCol = v;
  render();
});
document.addEventListener('change', e => { const f = e.target.dataset && e.target.dataset.fsel, v = e.target.value; if (!f) return;
  if (f === 'fEst') fEst = v; else if (f === 'fGrupo') fGrupo = v; else if (f === 'isla') { islaSel = v; save('esc.isla', v); } render(); });
document.addEventListener('change', e => { if (e.target.id === 'orden') { orden = e.target.value; save('esc.orden', orden); render(); } });
let qT = 0;
document.addEventListener('input', e => {
  if (e.target.id !== 'q') return; q = e.target.value; clearTimeout(qT);
  qT = setTimeout(() => { const pos = e.target.selectionStart; render(); const i = $('#q'); if (i) { i.focus(); try { i.setSelectionRange(pos, pos); } catch {} } }, 200);
});

// ---------- 🗺️ Mapa propio (sin librerías) ----------
// Teselas de OpenStreetMap con conexión (se guardan las vistas); sin conexión, la silueta de la isla y los puntos.
const MPT = 256, MPZ = [9, 16], MPZ_ICONOS = 12; // zoom mínimo y máximo; desde MPZ_ICONOS se ve el icono de cada tipo
// (v130) Los que son menos, con icono ya desde el zoom 11; senderos y guachinches, que son muchos, desde el 12.
const mpPunto = (t, z) => z < (MP_DENSOS.includes(t) ? MPZ_ICONOS : 11); // ¿puntito o icono?
const mpX = (lon, z) => (lon + 180) / 360 * MPT * 2 ** z;
const mpY = (lat, z) => { const s = Math.sin(lat * Math.PI / 180); return (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * MPT * 2 ** z; };
const mpLon = (x, z) => x / (MPT * 2 ** z) * 360 - 180;
const mpLat = (y, z) => 180 / Math.PI * Math.atan(Math.sinh(Math.PI - 2 * Math.PI * y / (MPT * 2 ** z)));
// Silueta aproximada de Tenerife [lon, lat], solo de fondo para cuando no hay teselas.
const ISLA = [[-16.923, 28.342], [-16.84, 28.37], [-16.765, 28.375], [-16.72, 28.38], [-16.64, 28.395], [-16.55, 28.42],
  [-16.48, 28.43], [-16.42, 28.49], [-16.32, 28.575], [-16.22, 28.58], [-16.13, 28.585], [-16.12, 28.53], [-16.24, 28.46],
  [-16.37, 28.35], [-16.37, 28.29], [-16.41, 28.22], [-16.43, 28.16], [-16.44, 28.14], [-16.53, 28.04], [-16.69, 28.0],
  [-16.72, 28.05], [-16.74, 28.08], [-16.82, 28.18], [-16.84, 28.245], [-16.9, 28.3]];
const MP = { z: null, c: [28.29, -16.6], sel: null, yo: null };
// Tipos que se ven en el mapa: ninguno elegido = todos; se pueden elegir uno o varios.
// Senderos y guachinches son la mitad del mapa: con «Todo», de lejos van en puntos más pequeños, suaves y por debajo (v185; antes no salían y era raro).
const MP_DENSOS = ['sendero', 'guachinche'];
const mpTipos = new Set([...load('esc.mptipos', []), load('esc.mpmodo', '')].filter(Boolean)); localStorage.removeItem('esc.mpmodo'); // hasta la v183, los dos iban en «modos» aparte
const mpVe = t => !mpTipos.size || mpTipos.has(t);
const mpPon = l => { mpTipos.clear(); l.forEach(t => mpTipos.add(t)); save('esc.mptipos', l); };
// Al tocar un tipo cambian solo los botones y los puntos: ni la fila se mueve ni el mapa se vuelve a cargar. Si a la vista no queda ninguno, se aleja hasta verlos.
function mpTocaTipo(k) {
  mpPon(!k ? [] : mpTipos.has(k) ? [...mpTipos].filter(t => t !== k) : [...mpTipos, k]); MP.sel = null;
  document.querySelectorAll('[data-mptipo]').forEach(b => { const on = b.dataset.mptipo ? mpTipos.has(b.dataset.mptipo) : !mpTipos.size; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  const n = $('.mc-nota'), el = $('#mapa'); if (n) n.style.visibility = mpTipos.size ? 'hidden' : ''; if (!el) return;
  const W = el.clientWidth / 2, H = el.clientHeight / 2, z = MP.z, x = mpX(MP.c[1], z), y = mpY(MP.c[0], z);
  if (puntos().some(s => Math.abs(mpX(s.lon, z) - x) < W && Math.abs(mpY(s.lat, z) - y) < H)) mpDibujar(el); else mpEncuadrar();
}
// Municipios que se ven en el mapa (ninguno = todos); al elegirlos, el mapa se encuadra en sus puntos.
const mpMunis = new Set(load('esc.mpmunis', [])); let mpMunisAbierto = false;
function mpEncuadrar() {
  const el = $('#mapa'); if (!el) return; const ps = puntos(); if (!ps.length || !mpMunis.size) { mpEncajar(el.clientWidth, el.clientHeight); mpDibujar(el); return; }
  const la = ps.map(s => s.lat), lo = ps.map(s => s.lon), [a, b, c, d] = [Math.min(...la), Math.max(...la), Math.min(...lo), Math.max(...lo)];
  let z = MPZ[1]; while (z > MPZ[0] && (mpX(d, z) - mpX(c, z) > el.clientWidth - 50 || mpY(a, z) - mpY(b, z) > el.clientHeight - 50)) z--;
  MP.c = [(a + b) / 2, (c + d) / 2]; MP.z = Math.min(z, 15); mpDibujar(el);
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-mpmunis]'); if (t) { mpMunisAbierto = !mpMunisAbierto; render(); if (!mpMunisAbierto) mpEncuadrar(); return; }
  const z = e.target.closest('[data-mpzona]'); if (z) { const ms = [...document.querySelectorAll(`[data-mpzona="${z.dataset.mpzona}"] ~ [data-mpmuni]`)].map(b => b.dataset.mpmuni);
    const todos = ms.every(m => mpMunis.has(m)); ms.forEach(m => todos ? mpMunis.delete(m) : mpMunis.add(m)); save('esc.mpmunis', [...mpMunis]); MP.sel = null; render(); return; }
  const m = e.target.closest('[data-mpmuni]'); if (m) { const k = m.dataset.mpmuni; if (!k) mpMunis.clear(); else if (mpMunis.has(k)) mpMunis.delete(k); else mpMunis.add(k);
    save('esc.mpmunis', [...mpMunis]); MP.sel = null; render(); if (!k) mpEncuadrar(); }
});
function viewMapa() {
  if (!SITIOS.length) return '<div class="vacio"><div class="grande">⏳</div>Cargando sitios…</div>';
  const tiposHay = Object.keys(TIPOS).filter(t => SITIOS.some(s => s.tipo === t));
  if (MP.elegir) return `<div class="aviso-elegir">👆 <b>Toca en el mapa dónde está el sitio.</b> Acerca con ＋ o con dos dedos para afinar.<button class="sec mini" data-propio="cancelar-mapa">Cancelar</button></div>
    <div class="mapa elegir" id="mapa"><div class="mp-vista"><div class="mp-capa"></div></div>
      <div class="mp-bot"><button data-mpz="1" aria-label="Acercar">+</button><button data-mpz="-1" aria-label="Alejar">−</button><button data-mpyo aria-label="Dónde estoy">🎯</button></div>
      <div class="mp-zoom" aria-live="polite"></div><div class="mp-attr">© OpenStreetMap</div><div class="mp-info"></div></div>`;
  const zonasM = Object.entries(ZONAS).map(([z, Z]) => [z, Z, MUNICIPIOS.filter(m => zonaDe(SITIOS.find(s => s.municipio === m && !s.agenda && !s.aprox) || { municipio: m }) === z)]);
  const munis = `<div class="mp-munis"><button class="mp-mu-btn ${mpMunis.size ? 'act' : ''}" data-mpmunis>📍 Municipios${mpMunis.size ? ` (${mpMunis.size})` : ': todos'} ${mpMunisAbierto ? '▴' : '▾'}</button>
    ${mpMunisAbierto ? `<div class="mp-mu-panel">${zonasM.map(([z, Z, ms]) => `<div class="mp-mu-z"><button class="mp-mu-zona" data-mpzona="${z}">${Z.ic} ${esc(Z.nom)}</button>${ms.map(m => `<button class="mp-tipo ${mpMunis.has(m) ? 'on' : ''}" data-mpmuni="${esc(m)}">${esc(m)}</button>`).join('')}</div>`).join('')}
      <div class="mp-mu-pie"><button class="enlace" data-mpmuni="">✕ Todos los municipios</button><button class="mini" data-mpmunis>Ver en el mapa</button></div></div>` : ''}</div>`;
  return mapaNuevoHTML(tiposHay, munis); // (v78) solo las primeras veces
}
// Los de la agenda solo salen si se elige «Evento» (van al centro de su municipio, aproximados).
const puntos = () => SITIOS.filter(s => enIsla(s) && (!mpMunis.size || mpMunis.has(s.municipio)) && (!(s.agenda || s.aprox) || mpTipos.has('evento')) && mpVe(s.tipo) && isFinite(s.lat) && s.lat !== null && isFinite(s.lon));
// Zoom con la isla entera a la vista (con él se decide cuándo los puntitos pasan a iconos).
function zEncaje(W, H) {
  const la = ISLA.map(c => c[1]), lo = ISLA.map(c => c[0]);
  const [a, b, c, d] = [Math.min(...la), Math.max(...la), Math.min(...lo), Math.max(...lo)];
  let z = 14; while (z > MPZ[0] && (mpX(d, z) - mpX(c, z) > W - 20 || mpY(a, z) - mpY(b, z) > H - 20)) z--;
  return { z, c: [(a + b) / 2, (c + d) / 2] };
}
function mpEncajar(W, H) { const e = zEncaje(W, H); MP.c = e.c; MP.z = MP.zFit = e.z; }
function pintarMapa() {
  const el = $('#mapa'); if (!el) return;
  if (MP.z == null) mpEncajar(el.clientWidth, el.clientHeight);
  if (MP.zFit == null) MP.zFit = zEncaje(el.clientWidth, el.clientHeight).z;
  mpDibujar(el);
  if (!el._mp) { el._mp = 1; mpGestos(el); }
}
function mpDibujar(el) {
  const W = el.clientWidth, H = el.clientHeight, z = MP.z, n = 2 ** z;
  const ox = mpX(MP.c[1], z) - W / 2, oy = mpY(MP.c[0], z) - H / 2;
  const P = (lat, lon) => [mpX(lon, z) - ox, mpY(lat, z) - oy];
  let h = `<svg class="mp-isla" width="${W}" height="${H}"><path d="M${ISLA.map(([lo, la]) => P(la, lo).map(v => v.toFixed(1)).join(',')).join('L')}Z"/></svg>`;
  // Trazado del sendero elegido (o de todos los visibles de tipo sendero si se han elegido los senderos y hay zoom).
  const trazar = id => { const t = TRAZOS[id]; return t ? `<polyline points="${t.map(([la, lo]) => P(la, lo).map(v => v.toFixed(1)).join(',')).join(' ')}"/>` : ''; };
  const ids = MP.sel && TRAZOS[MP.sel] ? [MP.sel] : (mpTipos.has('sendero') && z >= 12 ? puntos().filter(s => TRAZOS[s.id]).map(s => s.id) : []);
  if (ids.length) h += `<svg class="mp-traza ${MP.sel ? 'sel' : ''}" width="${W}" height="${H}">${ids.map(trazar).join('')}</svg>`;
  for (let tx = Math.floor(ox / MPT) - 1; tx <= Math.floor((ox + W) / MPT) + 1; tx++)
    for (let ty = Math.floor(oy / MPT) - 1; ty <= Math.floor((oy + H) / MPT) + 1; ty++) {
        if (ty < 0 || ty >= n) continue;
        h += `<img class="mp-t" alt="" draggable="false" src="https://tile.openstreetmap.org/${z}/${((tx % n) + n) % n}/${ty}.png" style="left:${tx * MPT - ox}px;top:${ty * MPT - oy}px" onerror="this.remove()">`;
      }
  // De lejos, puntitos; al acercarse, el icono de cada tipo (`mpPunto`).
  const S = z >= 15 ? 1 : z >= 14 ? .9 : .8;
  // Puntos que se pisan: se separan empujando cada pareja que choca, con un muelle suave hacia su sitio real
  // (como en viaje-corea). Un hilo marca dónde está de verdad el que se ha movido.
  const vis = puntos().map(s => { const [x, y] = P(s.lat, s.lon); return { s, x, y, x0: x, y0: y, peq: mpPunto(s.tipo, z) }; })
    .filter(o => o.x > -40 && o.y > -40 && o.x < W + 40 && o.y < H + 40), D = 30 * S, gr = vis.filter(o => !o.peq); // solo se apartan los iconos
  for (let it = 0; it < 60; it++) {
    let mov = false;
    for (let a = 0; a < gr.length; a++) for (let c = a + 1; c < gr.length; c++) {
      const A = gr[a], B = gr[c]; let dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy);
      if (d >= D) continue; mov = true;
      if (d < 0.01) { const ang = (c * 2.39996) % (2 * Math.PI); dx = Math.cos(ang); dy = Math.sin(ang); d = 1; }
      const f = (D - d) / d / 2; A.x -= dx * f; A.y -= dy * f; B.x += dx * f; B.y += dy * f;
    }
    gr.forEach(o => { o.x += (o.x0 - o.x) * 0.02; o.y += (o.y0 - o.y) * 0.02; });
    if (!mov) break;
  }
  const hilos = vis.filter(o => Math.hypot(o.x - o.x0, o.y - o.y0) > 6);
  if (hilos.length) h += `<svg class="mp-hilo" width="${W}" height="${H}">${hilos.map(o => `<line x1="${o.x0.toFixed(1)}" y1="${o.y0.toFixed(1)}" x2="${o.x.toFixed(1)}" y2="${o.y.toFixed(1)}"/>`).join('')}</svg>`;
  const suave = o => o.peq && !mpTipos.size && MP_DENSOS.includes(o.s.tipo); vis.sort((a, b) => suave(b) - suave(a));
  vis.forEach(o => {
    const { s, x, y, peq } = o;    const e = marca(s.id).estado;
    h += `<button class="mp-pt ${peq ? 'peq' : ''} ${suave(o) ? 'suave' : ''} ${e ? 'e-' + e : ''} ${MP.sel === s.id ? 'sel' : ''} ${enGrupo() && otrosEn(s.id).fuimos.length ? 'g-fue' : ''}${' ct-t-' + s.tipo}" data-mpp="${esc(s.id)}" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px" aria-label="${esc(s.nombre)}">${tipoIc(s.tipo)}</button>`;
  });
  if (MP.yo) { const [x, y] = P(MP.yo[0], MP.yo[1]); h += `<span class="mp-yo" style="left:${x}px;top:${y}px"></span>`; }
  const zb = el.querySelector('.mp-zoom'); if (zb) { const hay = vis.some(o => o.peq); zb.textContent = hay ? '🔎 Acerca para ver qué es cada punto' : ''; zb.hidden = !hay; }
  const capa = el.querySelector('.mp-capa'); capa.style.transform = ''; capa.style.setProperty('--mps', S); capa.innerHTML = h;
  const inf = el.querySelector('.mp-info'), s = MP.sel && sitio(MP.sel);
  inf.innerHTML = s ? mpFicha(s) : ''; inf.classList.toggle('on', !!s);
}
function mpFicha(s) {
  const m = marca(s.id);
  return `<div class="mp-f">${fotoSrc(s.id, true) ? `<div class="mp-f-foto">${fotoImg(s.id, '', true)}</div>` : ''}<div class="row"><b>${tipoIc(s.tipo)} ${esc(s.nombre)}</b><button class="sec mini" data-mpcerrar aria-label="Cerrar">✕</button></div>
    <div class="muted">${esc(s.municipio)}${s.km ? ` · 🥾 ${String(s.km).replace('.', ',')} km · ⛰️ +${s.desnivel} m${s.circular ? ' · 🔁' : ''}` : ''}${m.estado ? ' · ' + ESTADOS[m.estado].join(' ') : ''}${m.estrellas ? ' · ' + '⭐'.repeat(m.estrellas) : ''}</div>
    ${grupoEnFicha(s.id)}
    <div class="marcas mp-marcas">${Object.entries(ESTADOS).map(([k, [ic, n]]) => `<button class="${m.estado === k ? 'on' : ''}" data-est="${k}" data-id="${esc(s.id)}">${ic} ${n}</button>`).join('')}</div>
    ${s.verificar ? '<div class="ver">⚠️ VERIFICAR</div>' : ''}
    <div class="acciones"><button class="mini" data-irficha="${esc(s.id)}">📍 Ver ficha</button><a class="btn sec mini" href="${gmaps(s)}" target="_blank" rel="noopener">🌐 Google Maps</a></div></div>`;
}
function mpGestos(el) {
  const v = el.querySelector('.mp-vista'), capa = () => el.querySelector('.mp-capa');
  const ps = new Map(); let ini = null, movido = false, pinch = null;
  const mover = (dx, dy, s = 1) => { capa().style.transform = `translate(${dx}px,${dy}px) scale(${s})`; };
  v.addEventListener('pointerdown', e => {
    if (e.target.closest('.mp-info')) return;
    v.setPointerCapture(e.pointerId); ps.set(e.pointerId, [e.clientX, e.clientY]);
    if (ps.size === 1) { ini = [e.clientX, e.clientY]; movido = false; pinch = null; }
    if (ps.size === 2) { const [a, b] = [...ps.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), s: 1 }; movido = true; }
  });
  v.addEventListener('pointermove', e => {
    if (!ps.has(e.pointerId)) return; ps.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch && ps.size === 2) { const [a, b] = [...ps.values()]; pinch.s = Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.d; capa().style.transformOrigin = `${el.clientWidth / 2}px ${el.clientHeight / 2}px`; mover(0, 0, pinch.s); return; }
    if (!ini || pinch) return;
    const dx = e.clientX - ini[0], dy = e.clientY - ini[1];
    if (Math.hypot(dx, dy) > 6) movido = true;
    if (movido) mover(dx, dy);
  });
  const fin = e => {
    if (!ps.has(e.pointerId)) return; ps.delete(e.pointerId);
    if (pinch) { if (!ps.size) { mpZoom(el, Math.round(Math.log2(pinch.s))); pinch = null; ini = null; } return; }
    if (!ini) return;
    const dx = e.clientX - ini[0], dy = e.clientY - ini[1]; ini = null;
    if (movido) { MP.c = [mpLat(mpY(MP.c[0], MP.z) - dy, MP.z), mpLon(mpX(MP.c[1], MP.z) - dx, MP.z)]; mpDibujar(el); return; }
    const t = document.elementFromPoint(e.clientX, e.clientY), b = t && t.closest('.mp-pt');
    // Eligiendo la ubicación de un sitio nuevo: el toque en el mapa da las coordenadas.
    if (MP.elegir && !(t && t.closest('.mp-bot'))) { const r = el.getBoundingClientRect(), z = MP.z, ox = mpX(MP.c[1], z) - el.clientWidth / 2, oy = mpY(MP.c[0], z) - el.clientHeight / 2;
      MP.elegir([+mpLat(oy + e.clientY - r.top, z).toFixed(5), +mpLon(ox + e.clientX - r.left, z).toFixed(5)]); return; }
    MP.sel = b ? b.dataset.mpp : null; mpDibujar(el);
  };
  v.addEventListener('pointerup', fin); v.addEventListener('pointercancel', fin);
  v.addEventListener('dblclick', () => mpZoom(el, 1));
}
function mpZoom(el, dz) { MP.z = Math.min(MPZ[1], Math.max(MPZ[0], MP.z + dz)); mpDibujar(el); }
document.addEventListener('click', e => {
  const el = $('#mapa');
  const t = e.target.closest('[data-mptipo]'); if (t) { mpTocaTipo(t.dataset.mptipo); return; }
  const v = e.target.closest('[data-vermapa]');
  if (v) { const s = sitio(v.dataset.vermapa); if (s) { MP.sel = s.id; MP.c = [s.lat, s.lon]; MP.z = Math.max(MP.z || 0, 15);
      const t = TRAZOS[s.id]; if (t) { const la = t.map(x => x[0]), lo = t.map(x => x[1]), W = Math.min(innerWidth - 40, 600), H = 380; let z = 16;
        while (z > 10 && (mpX(Math.max(...lo), z) - mpX(Math.min(...lo), z) > W - 60 || mpY(Math.min(...la), z) - mpY(Math.max(...la), z) > H - 60)) z--;
        MP.c = [(Math.min(...la) + Math.max(...la)) / 2, (Math.min(...lo) + Math.max(...lo)) / 2]; MP.z = z; } if (s.agenda) mpPon(['evento']); else if (MP_DENSOS.includes(s.tipo)) mpPon([s.tipo]); else if (!mpVe(s.tipo)) mpPon([]); ir('mapa'); } return; }
  if (!el) return;
  if (e.target.closest('[data-mpz]')) mpZoom(el, +e.target.closest('[data-mpz]').dataset.mpz);
  else if (e.target.closest('[data-mpfit]')) { MP.sel = null; mpEncajar(el.clientWidth, el.clientHeight); mpDibujar(el); }
  else if (e.target.closest('[data-mpcerrar]')) { MP.sel = null; mpDibujar(el); }
  else if (e.target.closest('[data-mpyo]')) {
    if (!navigator.geolocation) return alert('Este móvil no da la ubicación.');
    navigator.geolocation.getCurrentPosition(p => { MP.yo = [p.coords.latitude, p.coords.longitude]; MP.c = MP.yo; if (MP.z < 13) MP.z = 13; mpDibujar(el); },
      () => alert('No se pudo saber dónde estás (activa la ubicación).'), { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
  }
});
addEventListener('resize', () => { if (tab === 'mapa') pintarMapa(); });

// ---------- 👥 Grupo ----------
// La pestaña la pinta nube.js (Firebase: entrada, perfil y grupo).
function viewGrupo() { return viewNube() + (!enGrupo() && !NUBE.editarPerfil ? seccionesHTML(SECS_GRUPO) : ''); } // (v169) diario y resumen, también sin grupo

// ---------- Lo tuyo y sus secciones ----------
// (v56) Aviso propio «¿Seguro?»: confirmar({ ic, titulo, texto, si, peligro }) → Promise<true|false>.
function confirmar({ ic = '❓', titulo = '¿Seguro?', texto = '', si = 'Sí', no = 'Cancelar', peligro = false } = {}) {
  return new Promise(ok => {
    const f = document.createElement('div'); f.className = 'confirma-fondo';
    f.innerHTML = `<div class="confirma" role="alertdialog" aria-modal="true" aria-labelledby="cf-t"><div class="cf-ic">${ic}</div><h3 id="cf-t">${esc(titulo)}</h3>${texto ? `<p>${esc(texto)}</p>` : ''}
      <div class="cf-bot">${no ? `<button class="sec" data-cf="no">${esc(no)}</button>` : ''}<button class="${peligro ? 'danger' : ''}" data-cf="si">${esc(si)}</button></div></div>`;
    const fin = v => { f.remove(); document.removeEventListener('keydown', tecla); ok(v); };
    const tecla = e => { if (e.key === 'Escape') fin(false); };
    f.addEventListener('click', e => { const b = e.target.closest('[data-cf]'); if (b) fin(b.dataset.cf === 'si'); else if (e.target === f) fin(false); });
    document.addEventListener('keydown', tecla); document.body.appendChild(f); f.querySelector('[data-cf]').focus();
  });
}
// (v53) Cada utilidad en su botón (se abre debajo; una a la vez). La letra, siempre a la vista. El tema se cambia arriba (🌓).
let masSec = '';
const secsMas = () => [ // (v169) se reparten entre Planes, Grupo y lo tuyo (`SECS_*` en nuevo.js)
    ['tiempo', '🌤️', 'El tiempo', null], // (v81) ya no es pestaña: abre su página
    !grupoEsperado() && ['pasaporte', '🛂', 'Pasaporte y con ganas de ir', () => pasaporteHTML() + ganasHTML()],
    ['guia', '👣', 'Guía de la app', null],
    ['favoritos', '💛', 'Favoritos', () => favoritosHTML()],
    ['festivos', '🎉', 'Festivos', () => festivosHTML()],
    ['diario', '📔', 'Mi diario', () => diarioHTML()],
    ['finca', '🥔', 'La finca', null], // (v199) el juego del grupo: abre su página
    ['resumen', '🖨️', 'Resumen del año', () => resumenBotonesHTML()],
    ['fotos', '📷', 'Fotos', () => `<div class="card"><p>${(n => n ? `Has puesto <b>${n}</b> ${n === 1 ? 'foto tuya' : 'fotos tuyas'}.` : 'Puedes poner tu foto en cualquier sitio: abre su ficha y toca 📷.')(Object.keys(MIS_FOTOS).length)} Las tuyas se quedan solo en este móvil y no las ve el grupo.</p>
      <p class="muted">Las demás fotos que ves también se quedan en el móvil. Para tenerlas todas antes de ir a una zona sin cobertura (unos 45 MB, mejor con wifi):</p>
      <button class="sec" data-fotosdl>⬇️ Descargar todas las fotos</button></div>`],
    ['copia', '💾', 'Copia de mis marcas y fotos', () => `<div class="card"><p class="muted">Tus marcas y tus fotos viven en este móvil. Guarda una copia (lleva las dos cosas) por si cambias de móvil o borras datos del navegador.</p>
      <div class="row"><button class="sec" data-exportar>⬇️ Exportar</button><button class="sec" data-importar>⬆️ Importar</button></div></div>`],
    ['instalar', '📲', 'Instalar en el móvil', () => `<div class="card">${instalarBtnHTML()}<ol class="pasos"><li><b>Android (Chrome):</b> menú ⋮ → «Instalar aplicación» o «Añadir a pantalla de inicio».</li>
      <li><b>iPhone (Safari):</b> botón Compartir → «Añadir a pantalla de inicio». Hazlo antes de marcar sitios: la app instalada empieza de cero. Sin instalar, Safari puede borrar tus marcas si pasas una semana sin abrirla.</li>
      <li>Ábrela una vez con conexión: desde entonces funciona sin ella (las calles del mapa, solo las zonas que hayas visto).</li></ol></div>`],
    ['datos', '📚', 'Sobre los datos', () => `<div class="card"><p>Cada sitio lleva su fuente. Lo marcado con <span class="ver">⚠️ VERIFICAR</span> está pendiente de comprobar (coordenadas, horarios, precios o accesos): confírmalo antes de ir.</p>
      <p class="muted">Mapa © colaboradores de OpenStreetMap.</p></div>`],
    ['borrar', '🧹', 'Borrar mis marcas', () => `<div class="card"><p class="muted">Borra todas tus marcas${grupoEsperado() ? ', también las que ve el grupo' : ' de este móvil'} (no se puede deshacer, salvo con una copia). Tus fotos no se borran.</p><button class="danger" data-borrar>Borrar todas mis marcas</button></div>`],
  ].filter(Boolean);
function viewMas() {
  return loTuyoHTML();
}
document.addEventListener('click', e => { const b = e.target.closest('[data-massec]'); if (!b) return; masSec = masSec === b.dataset.massec ? '' : b.dataset.massec; render();
  if (masSec) setTimeout(() => { const x = document.querySelector('.mas-item.on'); if (x) x.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 40); });
document.addEventListener('click', async e => {
  const lt = e.target.closest('[data-setletra]'); if (lt) { save('esc.letra', lt.dataset.setletra); applyLetra(); render(); if (tab === 'mapa') pintarMapa(); return; }
  if (e.target.closest('[data-exportar]')) {
    const fotos = await fotosParaCopia(); if (!fotos) alert('No se han podido leer tus fotos: la copia lleva solo las marcas.');
    const txt = JSON.stringify({ app: 'escapadas', version: VERSION, exportado: new Date().toISOString(), marcas, ...(fotos && Object.keys(fotos).length ? { fotos } : {}) }, null, 1);
    const nombre = `escapadas-marcas-${hoyISO()}.json`, f = new File([txt], nombre, { type: 'application/json' });
    try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: nombre }); return; } } catch (err) { if (err && err.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = nombre; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    return;
  }
  if (e.target.closest('[data-importar]')) { $('#file').click(); return; }
  if (e.target.closest('[data-borrar]') && await confirmar({ ic: '🧹', titulo: '¿Seguro que quieres borrar tus marcas?', texto: grupoEsperado() ? 'Se borran de este móvil y también del grupo. No se puede deshacer (salvo con una copia).' : 'Se borran todas las de este móvil. No se puede deshacer (salvo con una copia).', si: 'Sí, borrar', peligro: true })) {
    const ids = Object.keys(marcas); marcas = {}; save(K_MARCAS, marcas); ids.forEach(subirMarca); render(); // (v145) también en la nube: si no, volvían al sincronizar
  }
});
// Descarga todas las fotos (grande y miniatura) para que el service worker las guarde.
let fotosBajando = false;
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-fotosdl]'); if (!b || fotosBajando) return;
  if (!navigator.onLine) return alert('Sin conexión: prueba con wifi.');
  fotosBajando = true; const ids = Object.keys(FOTOS); let n = 0, mal = 0, seguidas = 0;
  for (const id of ids) {
    for (const src of new Set([fotoSrc(id), fotoSrc(id, true)])) { let v = false; try { v = (await fetch(src)).ok; } catch {} if (v) seguidas = 0; else { mal++; seguidas++; } }
    if (seguidas >= 4) break; // Wikimedia pide una pausa: insistir solo la alarga
    n++; const bb = document.querySelector('[data-fotosdl]'); if (bb) bb.textContent = `⬇️ Descargando… ${n} de ${ids.length}`;
  }
  fotosBajando = false; const bb = document.querySelector('[data-fotosdl]'); if (bb) bb.textContent = mal ? `⏳ Faltan fotos: Wikimedia pide una pausa. Toca aquí dentro de un rato y sigue donde iba` : `✅ Fotos guardadas (${n})`;
});
// Importar: se juntan con las que hay; si un sitio está en los dos, gana la marca más reciente.
$('#file').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    const d = JSON.parse(await f.text()), m = d && d.marcas; if (!m || typeof m !== 'object') throw 0;
    const nuevas = [], quitadas = load('esc.borradas', {});
    for (const [id, v] of Object.entries(m)) if (v && typeof v === 'object' && (!marcas[id] || (v.actualizado || 0) > (marcas[id].actualizado || 0))) {
      marcas[id] = v; nuevas.push(id);
      if (quitadas[id]) { v.actualizado = Date.now(); delete quitadas[id]; } // la habías quitado y ahora la recuperas: manda la copia
    }
    save('esc.borradas', quitadas);
    save(K_MARCAS, marcas); nuevas.forEach(subirMarca); const nf = await importarFotos(d.fotos); alert(`Importadas ${nuevas.length} marcas${nf ? ` y ${nf} ${nf === 1 ? 'foto' : 'fotos'}` : ''}.`); render(); // (v145) y al grupo, si lo hay
  } catch { alert('Ese archivo no es una copia de marcas de Escapadas.'); }
});

// ---------- arranque ----------
// (v77) La versión ya no va en la cabecera: solo al pie de «Lo tuyo».
render(); cargarMisFotos();
ponerGuarda(); // (v198) atrás no saca de la app a la primera
iniciarNube();
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
// (v193) La app abierta en segundo plano de un día para otro: al volver, se pone al día (Hoy, eventos y palabra de la semana).
const DIA_ABIERTA = hoyISO(); let diaPintado = DIA_ABIERTA;
function revisarDia() {
  const d = hoyISO(); if (document.hidden || d === DIA_ABIERTA) return;
  const a = document.activeElement, escribe = (a && /^(INPUT|TEXTAREA)$/.test(a.tagName)) || planForm || Object.keys(BORRADOR).length;
  if (!escribe) location.reload(); else if (d !== diaPintado) { diaPintado = d; refrescarVista(); } // a medio escribir: no se pierde nada
}
for (const x of ['visibilitychange', 'pageshow', 'focus']) addEventListener(x, revisarDia, true);

// (v193) Instalar con un toque donde el navegador lo ofrece (Chrome en Android); en iPhone, los pasos.
let instalarEv = null;
const esIphone = () => /iPhone|iPad/.test(navigator.userAgent);
const yaInstalada = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const instalarBtnHTML = () => instalarEv ? '<button data-instalar>📲 Instalar ahora</button>' : '';
addEventListener('beforeinstallprompt', e => { e.preventDefault(); instalarEv = e; if (bvPaso === 3 && document.querySelector('.bv')) pintarBienvenida(); });
addEventListener('appinstalled', () => { instalarEv = null; });
document.addEventListener('click', async e => {
  if (!e.target.closest('[data-instalar]') || !instalarEv) return;
  const ev = instalarEv; instalarEv = null; // solo se puede usar una vez
  try { await ev.prompt(); } catch {}
  if (document.querySelector('.bv')) pintarBienvenida(); else render();
});

if ('serviceWorker' in navigator) {
  // Si llega una versión nueva, recarga una vez para usarla (sin perder datos).
  const habiaSW = !!navigator.serviceWorker.controller; let recargado = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (habiaSW && !recargado) { recargado = true; location.reload(); } });
  navigator.serviceWorker.register('./sw.js').then(r => {
    document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); });
  }).catch(() => {});
}

// ---------- tu cara (v169): abre lo tuyo, y otro toque te devuelve ----------
$('#menubtn').addEventListener('click', () => { if (tab === 'mas') volverDeMas(); else { masSec = ''; ir('mas'); } });
addEventListener('keydown', e => { if (e.key === 'Escape') cerrarBusca(); });

// ---------- 🔍 Buscar en todo (v84): sitios, eventos, películas, planes, festivos, municipios y opciones ----------
const OPCIONES_BUSCA = [['evhoy', '📅', 'Eventos de hoy', 'que hacer hoy esta noche plan'], ['evfinde', '🎠', 'Eventos de este finde', 'que hacer fin de semana sabado domingo plan'],
  ['guia', '👣', 'Guía de la app', 'ayuda como funciona tutorial instrucciones'], ['mas', '⚙️', 'Letra, tema y ajustes', 'tamaño letra grande modo oscuro claro configuracion perfil'], ['tiempo', '🌤️', 'El tiempo', 'previsión lluvia sol calor viento'], ['favoritos', '💛', 'Tu zona y favoritos', 'municipios áreas pueblos cines teatros cambiar'],
  ['finca', '🥔', 'La finca', 'juego huerto plantar regar pescar cocinar casas recados animales criar mascota'], ['festivos', '🎉', 'Festivos', 'calendario local'], ['diario', '📔', 'Mi diario', 'visitados'], ['resumen', '🖨️', 'Resumen del año', 'pdf imprimir'],
  ['fotos', '📷', 'Fotos', 'sin conexión descargar mis fotos'], ['copia', '💾', 'Copia de mis marcas y fotos', 'exportar importar'], ['instalar', '📲', 'Instalar en el móvil', 'android iphone'],
  ['datos', '📚', 'Sobre los datos', 'fuentes wikipedia'], ['borrar', '🧹', 'Borrar mis marcas', ''], ['pasaporte', '🛂', 'Pasaporte', 'sellos municipios'],
  ['grupo', '👥', 'Grupo', 'perfil código invitar unirme salir cerrar sesión'], ['mapa', '🗺️', 'Mapa', ''], ['cine', '🎬', 'Cine', 'cartelera películas sesiones'], ['teatro', '🎭', 'Teatro', 'obras espectáculos cultura cartelera']];
let buscaQ = ''; const buscaMas = new Set(); // grupos de resultados desplegados con «Ver los N más»
function abrirBusca() {
  if (document.querySelector('.busca-capa')) return;
  document.body.insertAdjacentHTML('beforeend', `<div class="busca-capa" role="dialog" aria-label="Buscar"><div class="busca-cab">
    <input id="busca-q" type="search" aria-label="Busca sitios, eventos, películas, planes, festivos…" placeholder="🔍 Busca sitios, eventos, películas, planes, festivos…" autocomplete="off" value="${esc(buscaQ)}">
    <button class="sec" data-buscacierra aria-label="Cerrar">✕</button></div><div class="busca-res">${buscaResHTML(buscaQ)}</div></div>`);
  document.body.classList.add('con-capa'); const i = $('#busca-q'); i.focus(); i.select();
}
function cerrarBusca() { const c = document.querySelector('.busca-capa'); if (c) c.remove(); document.body.classList.remove('con-capa'); }
// (v148) Buscar como se habla: sin «para», «de», «en»…, singular o plural, y «niños» = infantil, familia, peques, cuentacuentos.
// Cada palabra es una lista de alternativas; basta con que aparezca una.
const BUSCA_VACIAS = new Set('hacer cuando si para de del la el los las en con y a un una unos unas por que al donde hay algo'.split(' '));
const BUSCA_SIN = [['nino', 'infantil', 'familia', 'peque', 'cuentacuentos', 'titere'], ['comer', 'guachinche', 'restaurante'], ['caminar', 'sendero', 'ruta'], ['bano', 'playa', 'charco', 'piscina']];
function palabrasBusca(t, literal) {
  const l = sinTildes(t).trim().split(/\s+/).filter(Boolean), utiles = l.filter(w => !BUSCA_VACIAS.has(w));
  return (utiles.length ? utiles : l).map(w => { const r = w.length > 5 && /[^aeiou]es$/.test(w) ? w.slice(0, -2) : w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : w;
    return !literal && BUSCA_SIN.find(g => g.includes(r) || (r === 'nina' && g[0] === 'nino')) || [r]; });
}
const tiene = (h, p) => p.some(x => x === 'nino' ? /\bnin[oa]s?\b/.test(h) : x === 'peque' ? /\bpeques?\b/.test(h) : x === 'comer' ? /\bcomer\b/.test(h) : h.includes(x));
// (v180) Erratas: la palabra más parecida de los nombres (una letra cambiada, de más, de menos o dos bailadas; dos si es larga).
function distLetras(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) { d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); }
  return d[a.length][b.length];
}
function corregirBusca(texto) {
  const voc = new Map(), mete = t => sinTildes(t).split(/[^a-z0-9ñ]+/).forEach(w => { if (w.length > 3) voc.set(w, (voc.get(w) || 0) + 1); });
  MUNICIPIOS.forEach(mete); SITIOS.forEach(s => { if (s.tipo !== 'evento' || proximaVez(s)) mete(s.nombre); }); Object.keys(TIPOS).forEach(t => mete(tipoNom(t))); OPCIONES_BUSCA.forEach(o => mete(o[2]));
  let cambia = false; const sale = sinTildes(texto).trim().split(/\s+/).map(w => {
    if (w.length < 4 || voc.has(w) || BUSCA_VACIAS.has(w)) return w;
    let mejor = null, nota = 9; for (const [v, n] of voc) { if (v[0] !== w[0] || Math.abs(v.length - w.length) > 2) continue; const d = distLetras(w, v); if (d <= (w.length > 7 ? 2 : 1) && d - Math.min(n, 99) / 100 < nota) { nota = d - Math.min(n, 99) / 100; mejor = v; } }
    if (mejor) cambia = true; return mejor || w; });
  return cambia ? sale.join(' ') : '';
}
// Nada de nada: por qué puede ser y por dónde seguir (antes, «prueba con otra palabra» y la pantalla vacía).
const buscaNadaHTML = t => `<div class="busca-nada"><p>No hay nada con «${esc(t)}».${/grati|precio|barat|entrada/.test(sinTildes(t)) ? ' La app no recoge precios: míralos en «Web y entradas» de cada evento.' : ''}</p>
  <a class="btn sec" href="https://www.google.com/maps/search/${encodeURIComponent(t + ' Tenerife')}" target="_blank" rel="noopener">🌐 Buscarlo en Google Maps</a><button class="sec" data-buscaop="evhoy">📅 Eventos de hoy</button><button class="sec" data-tab="explorar" data-buscacierra>Ver los sitios por tipo</button></div>`;
function buscaResHTML(texto, repe) {
  const pal = palabrasBusca(texto), lit = palabrasBusca(texto, true); // lit = lo escrito, sin sinónimos
  if (!pal.length || sinTildes(texto).trim().length < 2) return '<p class="muted centro">Escribe al menos 2 letras: un pueblo, un sitio, un concierto, una película, un plan del grupo, un festivo…</p>';
  const casa = (...t) => { const h = sinTildes(t.filter(Boolean).join(' ')); return pal.every(p => tiene(h, p)); };
  // Relevancia: todas las palabras en el nombre (y si empieza por ellas, mejor) > en el municipio > solo en la descripción.
  const nota = (nombre, muni) => { const n = sinTildes(nombre), m = sinTildes(muni); return (pal.every(p => tiene(n, p)) ? 4 : 0) + (pal[0].some(x => n.startsWith(x)) ? 2 : 0) + (pal.some(p => tiene(n, p)) ? 1 : 0) + (pal.every(p => tiene(m, p)) ? .5 : 0); };
  const peques = pal.some(p => p[0] === 'nino'); // «niños»: primero lo que se sabe que va bien con ellos
  const dice = t => { const h = sinTildes(t || ''); return lit.every(p => tiene(h, p)); }; // (v190) «piscina»: primero lo que dice piscina, luego las playas
  const porNota = l => l.map(s => [nota(s.nombre, s.municipio) + (dice(s.nombre) ? 8 : dice(s.desc) ? 7 : 0) + (peques && conNinos(s.id) ? 20 : 0), s]).sort((x, y) => y[0] - x[0]).map(x => x[1]);
  const grupos = [], hoy = hoyISO(), MAX = 6;
  const fila = (attrs, ic, tit, sub) => `<button class="busca-fila" ${attrs}><span class="busca-ic">${ic}</span><span><b>${esc(tit)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span></button>`;
  const add = (tit, l) => { if (l.length) grupos.push(`<h3>${tit} <small class="muted">${l.length}</small></h3>${l.slice(0, buscaMas.has(tit) ? 100 : MAX).join('')}${l.length > MAX && !buscaMas.has(tit) ? `<button class="sec busca-mas" data-buscamas="${esc(tit)}">Ver ${l.length - MAX > 94 ? '94' : l.length - MAX} más</button>` : ''}`); };
  add('Municipios', Object.keys(typeof MUNI !== 'undefined' ? MUNI : {}).filter(m => dice(m + ' ' + (MUNI[m].lema || ''))).map(m => fila(`data-buscamuni="${esc(m)}"`, MUNI[m].ic || '🏘️', m, MUNI[m].lema || '')));
  add('Sitios', porNota(SITIOS.filter(s => s.tipo !== 'evento' && casa(s.nombre, s.municipio, tipoNom(s.tipo), s.desc, peques && conNinos(s.id) ? 'niños' : ''))).map(s => fila(`data-irficha="${esc(s.id)}"`, tipoIc(s.tipo), s.nombre, s.km || s.cerrado ? subFicha(s) : `${tipoNom(s.tipo)} · ${muniCorto(s.municipio)}`)));
  add('Eventos', SITIOS.filter(s => s.tipo === 'evento' && proximaVez(s) && casa(s.nombre, s.municipio, s.lugar, s.desc)).sort((a, b) => nota(b.nombre, b.municipio) - nota(a.nombre, a.municipio) || proximaVez(a)[0].localeCompare(proximaVez(b)[0]))
    .map(s => fila(`data-irficha="${esc(s.id)}"`, typeof catIc === 'function' ? catIc(s) : '🎟️', s.nombre, `${fechaCorta(proximaVez(s))} · ${muniCorto(s.municipio)}`)));
  // Una fila por película (no una por cine): «En 3 cines: Meridiano, La Villa…»; al tocarla, su primer cine (el favorito si lo es).
  const pelis = new Map(), favC = typeof favs === 'function' ? (favs().cines || []) : [];
  if (typeof CINE !== 'undefined' && CINE) CINE.cines.forEach(c => c.peliculas.forEach(p => { if (casa(p.titulo, p.original, (p.generos || []).join(' '))) { if (!pelis.has(p.titulo)) pelis.set(p.titulo, []); pelis.get(p.titulo).push(c); } }));
  const corto = n => n.replace(/^(Yelmo Cines|Multicines|Cines)\s+/i, '');
  add('Películas hoy', [...pelis].map(([t, cs]) => { cs.sort((x, y) => favC.includes(y.id) - favC.includes(x.id)); return fila(`data-buscacine="${esc(cs[0].id)}"`, '🎬', t, `${cs.length > 1 ? `En ${cs.length} cines: ` : ''}${cs.map(c => CINE_CORTO[c.id] || corto(c.nombre)).join(', ')}`); }));
  if (typeof enGrupo === 'function' && enGrupo()) add('Planes del grupo', proximosPlanes().filter(p => { const s = p.sitioId && sitio(p.sitioId); return casa(s && s.nombre, p.destino, p.nota, s && s.municipio); })
    .map(p => { const s = p.sitioId && sitio(p.sitioId); return fila(`data-buscaplan="${esc(p.fecha)}"`, '🙋', s ? s.nombre : (p.destino || 'Plan'), `${fechaCorta([p.fecha, p.hasta || p.fecha])}${p.nota ? ' · ' + p.nota : ''}`); }));
  if (typeof festivosEntre === 'function') add('Festivos', festivosEntre(hoy, masDias(hoy, 365)).filter(([f, n]) => casa(n)).map(([f, n]) => fila(`data-buscadia="${f}"`, '🎉', n, fechaCorta([f, f]))));
  add('Opciones', OPCIONES_BUSCA.filter(([, , n, x]) => casa(n, x)).map(([k, ic, n]) => fila(`data-buscaop="${k}"`, ic, n, '')));
  if (/\blluvia|\bllueve|\bllover|\blloviendo|\bmal tiempo/.test(sinTildes(texto))) grupos.unshift(`<h3>Bajo techo</h3>${[['museos', '🏛️', 'Museos'], ['cine', '🎬', 'Cine'], ['teatro', '🎭', 'Teatro']].map(([k, ic, n]) => fila(`data-buscaop="${k}"`, ic, n, '')).join('')}`); // (v190)
  if (grupos.length) return grupos.join('');
  const otra = !repe && corregirBusca(texto), res = otra && buscaResHTML(otra, true);
  return res && !res.includes('busca-nada') ? `<p class="busca-quiza">¿Querías decir <b>${esc(otra)}</b>?</p>${res}` : buscaNadaHTML(texto);
}
document.addEventListener('input', e => { if (e.target.id === 'busca-q') { buscaQ = e.target.value; buscaMas.clear(); const r = document.querySelector('.busca-res'); if (r) r.innerHTML = buscaResHTML(buscaQ); } });
document.addEventListener('click', e => {
  const ya = e.target.closest('[data-buscaya]'); if (ya) { buscaQ = ya.dataset.buscaya; buscaMas.clear(); abrirBusca(); return; }
  if (!document.querySelector('.busca-capa')) return;
  const mas = e.target.closest('[data-buscamas]'); if (mas) { buscaMas.add(mas.dataset.buscamas); document.querySelector('.busca-res').innerHTML = buscaResHTML(buscaQ); return; }
  if (e.target.closest('[data-buscacierra]') || e.target.classList.contains('busca-capa')) return cerrarBusca();
  if (e.target.closest('.busca-res [data-irficha]')) return setTimeout(cerrarBusca); // la ficha la abre el manejador de siempre
  const m = e.target.closest('[data-buscamuni]');
  if (m) { cerrarBusca(); const n = m.dataset.buscamuni; fTipo = fEst = fGrupo = fZona = fNinos = fCol = ''; q = ''; orden = 'municipio'; save('esc.orden', orden); muniAbiertos.add(n); ir('sitios');
    setTimeout(() => { const d = document.querySelector(`details.muni[data-muni="${CSS.escape(n)}"]`); if (d) d.scrollIntoView({ block: 'start' }); }, 60); return; }
  const c = e.target.closest('[data-buscacine]');
  if (c) { cerrarBusca(); culSec = 'cine'; save('esc.cultura', culSec); cineSel = c.dataset.buscacine; save('esc.cine', cineSel); ir('cultura'); return; }
  const d = e.target.closest('[data-buscaplan], [data-buscadia]');
  if (d) { cerrarBusca(); calSel = d.dataset.buscaplan || d.dataset.buscadia; ir('finde'); setTimeout(() => { const x = document.querySelector('.pl-agenda'); if (x) x.scrollIntoView({ block: 'center' }); }, 80); return; }
  const o = e.target.closest('[data-buscaop]');
  if (o) { cerrarBusca(); const k = o.dataset.buscaop; if (k === 'evhoy' || k === 'evfinde') { evPorDia(k.slice(2)); evCerca = false; evFoco = null; ir('eventos'); return; }
    if (k === 'museos') { fEst = fGrupo = fZona = fNinos = fCol = ''; q = ''; fTipo = 'museo'; ir('sitios'); return; }
    if (['cine', 'teatro'].includes(k)) evSec = 'dias';
    if (['tiempo', 'mas', 'grupo', 'mapa', 'cine', 'teatro'].includes(k) || (k === 'pasaporte' && grupoEsperado())) ir(k === 'pasaporte' ? 'grupo' : k); else abrirSec(k); }
});

// (v90) Animación al abrir un desplegable: solo cuando lo abre la persona (no en cada repintado de la vista).
let toqueSummary = 0, toqueAlto = 0; document.addEventListener('click', e => { const s = e.target.closest('summary'); if (s) { toqueSummary = Date.now(); toqueAlto = s.parentElement.getBoundingClientRect().top; } }, true);
document.addEventListener('toggle', e => { const d = e.target; if (d.tagName !== 'DETAILS' || !d.open || !d.isConnected || Date.now() - toqueSummary > 600) return; d.classList.add('abre'); setTimeout(() => d.classList.remove('abre'), 350); }, true);
