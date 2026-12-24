'use strict';
// 🎟️ Eventos con fecha: son sitios de tipo «evento» con un campo `cuando` que dice cómo se calcula su fecha cada año.
//   { "tipo": "fija", "mes": 9, "dia": 7, "dias": 1 }              → todos los años el 7 de septiembre
//   { "tipo": "pascua", "desde": -52, "hasta": -42 }                → días respecto al Domingo de Pascua de ese año
//   { "tipo": "semana", "mes": 8, "dow": 0, "n": -1, "dias": 1 }    → n-ésimo día de la semana del mes (dow 0 = domingo; n -1 = el último)
//   { "tipo": "fechas", "lista": [["2027-02-05", "2027-02-14"]] }   → fechas sueltas, año a año
// Las fechas exactas de programa cambian: los eventos llevan VERIFICAR y su fuente.

// Domingo de Pascua (calendario gregoriano, algoritmo de Meeus/Jones/Butcher).
function pascua(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25),
    g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4,
    l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mes = Math.floor((h + l - 7 * m + 114) / 31),
    dia = ((h + l - 7 * m + 114) % 31) + 1;
  return `${y}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
}
const isoMas = (iso, n) => { const d = new Date(iso + 'T12:00'); d.setDate(d.getDate() + n); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const iso3 = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
function nSemana(y, mes, dow, n) {
  if (n > 0) { const p = new Date(y, mes - 1, 1, 12); const d = 1 + (dow - p.getDay() + 7) % 7 + 7 * (n - 1); return iso3(y, mes, d); }
  const u = new Date(y, mes, 0, 12); const d = u.getDate() - (u.getDay() - dow + 7) % 7; return iso3(y, mes, d);
}
// [desde, hasta] de un evento en el año y, o null.
function fechasEn(s, y) {
  const c = s && s.cuando; if (!c) return null;
  if (c.tipo === 'fija') { const a = iso3(y, c.mes, c.dia); return [a, isoMas(a, (c.dias || 1) - 1)]; }
  if (c.tipo === 'pascua') { const p = pascua(y); return [isoMas(p, c.desde), isoMas(p, c.hasta ?? c.desde)]; }
  if (c.tipo === 'semana') { const a = nSemana(y, c.mes, c.dow, c.n); return [isoMas(a, c.antes ? -c.antes : 0), isoMas(a, (c.dias || 1) - 1)]; }
  if (c.tipo === 'fechas') { const f = (c.lista || []).find(([a]) => a.startsWith(String(y))); return f ? [f[0], f[1] || f[0]] : null; }
  return null;
}
// Próxima vez (o la que está en marcha) a partir de hoy.
function proximaVez(s, desde = hoyISO()) {
  const y = +desde.slice(0, 4);
  for (const yy of [y, y + 1]) { const f = fechasEn(s, yy); if (f && f[1] >= desde) return f; }
  return null;
}
const esEvento = s => s && s.tipo === 'evento' && s.cuando;
// Eventos que caen (aunque sea un día) entre a y b.
const eventosEntre = (a, b) => SITIOS.filter(esEvento).map(s => [s, proximaVez(s, a)]).filter(([, f]) => f && f[0] <= b && f[1] >= a)
  .sort((x, y) => x[1][0].localeCompare(y[1][0]));
// (v77) En tarjetas y listas: «3 oct – 24 ene» (el año solo si no es este) y el municipio en corto.
function fechaCorta(f) {
  const y0 = hoyISO().slice(0, 4), t = iso => { const d = new Date(iso + 'T12:00'); return d.getDate() + ' ' + d.toLocaleDateString('es-ES', { month: 'short' }).replace('.', '') + (iso.slice(0, 4) !== y0 ? ' ' + iso.slice(0, 4) : ''); };
  return f[1] > f[0] ? `${t(f[0])} – ${t(f[1])}` : t(f[0]);
}
const muniCorto = m => (m || '').replace('San Cristóbal de ', '').replace(' de Tenerife', '').replace(' de Chasna', '');
// (v89) «Hoja de calendario»: la fecha como una hojita (día grande, mes debajo) a la izquierda de cada fila de Nuevo,
// Por revisar y Sin fecha. Sin fecha: «?».
// (v101) 1 día: una hojita · (v102) 2 días: taco «23 • 24» · 3 o más: inicio → fin.
function hojaHTML(f) {
  if (!f || !f[0]) return '<span class="hoja sin"><b>?</b><small>sin fecha</small></span>';
  const una = iso => { const d = new Date(iso + 'T12:00'); return `<span class="hoja"><b>${d.getDate()}</b><small>${esc(d.toLocaleDateString('es-ES', { month: 'short' }).replace('.', ''))}</small></span>`; };
  const fin = f[1] && f[1] > f[0] ? f[1] : f[0], n = Math.round((new Date(fin + 'T12:00') - new Date(f[0] + 'T12:00')) / 864e5) + 1;
  if (n === 1) return una(f[0]);
  if (n === 2) { // (v102) solo 2 días: un taco con los dos («23 • 24»); 3 o más, inicio → fin
    const dias = Array.from({ length: n }, (_, i) => +masDias(f[0], i).slice(8)), m = (a, b) => new Date(a + 'T12:00').toLocaleDateString('es-ES', { month: 'short' }).replace('.', '');
    const mes = m(f[0]) === m(fin) ? m(f[0]) : `${m(f[0])}-${m(fin)}`;
    return `<span class="hoja taco n${n}" title="${n} días"><b>${dias.join('<i>•</i>')}</b><small>${esc(mes)}</small></span>`; }
  return `<span class="hojas rango" title="Del ${esc(fechaCorta([f[0], f[0]]))} al ${esc(fechaCorta([fin, fin]))}">${una(f[0])}<i aria-hidden="true">→</i>${una(fin)}</span>`;
}
// (v103) Sello diminuto de la categoría (su dibujo; si no tiene, su emoji) para la esquina de las miniaturas.
const catSello = s => { const d = catDibujo(s); return d ? `<img class="mini-cat" src="${d}" alt="" title="${esc((CAT_EV[catDe(s)] || [])[1] || '')}">` : `<i class="mini-ic">${catIc(s)}</i>`; };
// (v101) Dibujo de la categoría (si lo hay) para las miniaturas de los eventos.
const catDibujo = s => s && (s.tipo === 'evento' || !s.tipo) && typeof CAT_IMG !== 'undefined' && CAT_IMG.has(catDe(s)) ? `icons/cat/${catDe(s)}.webp` : '';
const hastaTxt = f => f && f[1] && f[1] > f[0] ? 'hasta ' + fechaCorta([f[1], f[1]]) : '';
function fechaEventoTxt(f) {
  const t = iso => new Date(iso + 'T12:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  const y = f[0].slice(0, 4) !== hoyISO().slice(0, 4) ? ' de ' + f[0].slice(0, 4) : '';
  const r = f[1] > f[0] ? `del ${t(f[0])} al ${t(f[1])}${y}` : `${t(f[0])}${y}`; return r[0].toUpperCase() + r.slice(1);
}
// En la ficha de un evento: cuándo es la próxima vez.
function cuandoHTML(s) {
  if (!esEvento(s)) return '';
  const f = proximaVez(s), hoy = hoyISO();
  if (!f) return s.cuandoTxt ? `<div class="cuando">📅 ${esc(s.cuandoTxt)}</div>` : '';
  const ya = f[0] <= hoy && f[1] >= hoy, dias = Math.round((new Date(f[0] + 'T12:00') - new Date(hoy + 'T12:00')) / 864e5);
  return `<div class="cuando">📅 <b>${!ya ? 'Próxima:' : f[1] > hoy ? 'Ya abierto:' : f[0] < hoy ? 'Último día:' : 'Hoy:'}</b> ${esc(ya && f[1] > hoy ? 'hasta el ' + fechaEventoTxt([f[1], f[1]]).toLowerCase() : fechaEventoTxt(f))}${!ya ? ` <span class="muted">(${dias === 1 ? 'mañana' : `en ${dias} días`})</span>` : ''}
    ${s.cuandoTxt ? `<div class="muted">${esc(s.cuandoTxt)}</div>` : ''}</div>`;
}
// Orden de importancia: destacados de la isla, luego los de la agenda con foto, luego el resto; y por fecha.
// Primero lo que empieza en el rango que se mira (no lo que ya lleva semanas), lo corto antes que lo largo
// (una exposición de tres meses no es «el plan del finde»), los destacados de la isla y lo que tiene foto.
const durDias = f => Math.round((new Date(f[1] + 'T12:00') - new Date(f[0] + 'T12:00')) / 864e5);
const pesoEvento = (s, f, desde) => (s.destacado ? 0 : 2) + (FOTOS[s.id] || (typeof FOTOS_AG !== 'undefined' && FOTOS_AG[s.id]) ? 0 : 1)
  + (durDias(f) > 14 ? 4 : durDias(f) > 4 ? 1 : 0) + (desde && f[0] < desde ? 2 : 0);
// (v105) Los 💛 ya no cambian el orden de los eventos (pedido del usuario): solo llevan el corazón.
// (v109) Orden cronológico (por el día en que empieza); a igual día, primero lo destacado, con foto y corto.
const ordenarEventos = (l, desde) => l.slice().sort((a, b) => a[1][0].localeCompare(b[1][0]) || pesoEvento(a[0], a[1], desde) - pesoEvento(b[0], b[1], desde));

// ---------- 📰 agenda automática (data/agenda.json, la actualiza GitHub Actions cada mañana) ----------
let AGENDA_SITIOS = [], FOTOS_AG = {}, AGENDA_INFO = null;
// (v93) Música va primero y en Eventos (sale de Cultura). «Con niños» deja de ser categoría: cada uno decide si es para niños;
// los eventos que la traían de las agendas pasan a «Otros» (ver catDe).
const CAT_EV = { musica: ['🎵', 'Música'], fiestas: ['🎉', 'Fiestas'], cine: ['🎬', 'Cine'], teatro: ['🎭', 'Teatro y espectáculos'], deporte: ['🏃', 'Deporte'],
  expo: ['🖼️', 'Exposiciones'], feria: ['🛍️', 'Ferias y mercados'], otros: ['🎟️', 'Otros'] };
// (v75) Dibujos de las categorías de Eventos (aportados por el usuario): icons/cat/<clave>.webp
const CAT_IMG = new Set(['musica', 'fiestas', 'deporte', 'expo', 'feria', 'otros']); // (v98) Música con el dibujo del usuario
const catDe = s => { const c = s.categoria || (s.tipo === 'evento' ? 'fiestas' : 'otros'); return c === 'ninos' ? 'otros' : c; };
const catIc = s => (CAT_EV[catDe(s)] || CAT_EV.otros)[0];
// Varias agendas (Turismo de Tenerife y, desde v44, Auditorio de Tenerife): se juntan y se quitan los repetidos
// (mismo nombre y misma fecha de inicio; se queda la primera fuente).
let AGENDAS_LISTAS = false; // (v140) hasta que llegan las agendas, Eventos y Teatro muestran «Cargando…» en vez de una lista a medias
const AGENDAS = {}, FUENTE_AG = { tenerife: ['Agenda de Turismo de Tenerife', 'Turismo de Tenerife'], auditorio: ['Auditorio de Tenerife', 'Auditorio de Tenerife'],
  ayto: ['Web del ayuntamiento', 'Ayuntamiento'], tickety: ['Tickety (venta de entradas)', 'Tickety'], fever: ['Fever (venta de entradas)', 'Fever'],
  tmusic: ['tenerife.music (agenda de música)', 'tenerife.music'], htenerife: ['Hoy Tenerife (hoytenerife.app)', 'Hoy Tenerife'], cevents: ['Canarias Events (canarias.events)', 'Canarias Events'],
  lagenda: ['lagenda.org (agenda cultural)', 'lagenda.org'] }; // (v139) las 3 últimas, al final: ante un repetido gana la fuente más fiable
const VACIAS = new Set('de la el en y los las del al con por para un una su sus the of and in at to teatro leal laguna tenerife santa santo san cruz auditorio sala canarias 2025 2026 2027 2028'.split(' '));
// (v147) ¿Es el mismo evento contado por dos agendas? Se comparan las palabras con peso del nombre, pasando a español las del
// inglés de canarias.events, quitando ordinales («XLII», «42.ª») y el «en Los Cristianos - Tenerife» del final. Solo entre
// agendas distintas, el mismo día y en el mismo municipio (antes la cabalgata de un pueblo tapaba la de otro).
const EN_ES = { phantom: 'fantasma', tribute: 'tributo', classics: 'clasicos', black: 'negras', butterflies: 'mariposas', concert: 'concierto', chamber: 'camara',
  orchestra: 'orquesta', europe: 'europa', saint: 'san', sylvester: 'silvestre', run: 'carrera', race: 'carrera', christmas: 'navidad', parade: 'cabalgata', kings: 'reyes',
  exhibition: 'exposicion', workshop: 'taller', market: 'mercado', vienna: 'viena', symphony: 'sinfonica', tejinera: 'tejina', lagunera: 'laguna', agrupaciones: 'grupos', agrupacion: 'grupo' };
// Palabras que dicen de qué clase es, no cuál es: solas no bastan, y si las dos dicen clases distintas (taller y cabalgata), no es el mismo.
const CLASE_EV = { taller: 1, talleres: 1, concierto: 2, conciertos: 2, tributo: 2, recital: 2, musica: 2, cabalgata: 3, procesion: 3, llegada: 3, romeria: 3, carrera: 4, trail: 4,
  cuentacuentos: 5, exposicion: 6, espectaculo: 7, teatro: 7, feria: 8, mercado: 8 };
const GENERICAS = new Set('navidad navideno festival fiesta fiestas presentacion entradas agotadas popular infantil familiar gira tour majestades mm ss programa actividades carnaval'.split(' '));
const LUGAR_VACIO = new Set('calle avda avenida plaza sala salon centro cultural municipal casa cultura biblioteca publica espacio parque recinto club cine edificio ayuntamiento zona varios varias municipio auditorium sinfonica camara'.split(' '));
const ROMANO = /^(?=[ivxl]{2,}$)x{0,3}(xl|l?x{0,3})(ix|iv|v?i{0,3})$/;
const palabrasEv = t => sinTildes(t).replace(/[^a-z0-9]+/g, ' ').trim().split(' ').map(w => EN_ES[w] || w);
function firmaEv(e) {
  const muni = new Set(palabrasEv(e.municipio || '')), nom = String(e.nombre).replace(/\s+en\s+[^–—:-]{3,30}\s-\s*Tenerife\s*$/i, '');
  const todas = palabrasEv(nom).filter(w => w.length > 2 && !VACIAS.has(w) && !ROMANO.test(w) && !/^\d+$/.test(w));
  const lug = palabrasEv((e.lugar || '').replace(/obispo rey redondo/i, 'Leal'));
  return { todas, clases: new Set(todas.map(w => CLASE_EV[w]).filter(Boolean)), propias: todas.filter(w => !CLASE_EV[w] && !GENERICAS.has(w) && !muni.has(w)),
    lugar: lug.filter(w => w.length > 3 && (w === 'leal' || !VACIAS.has(w)) && !LUGAR_VACIO.has(w) && !muni.has(w)), muni: e.municipio || '', cat: e.categoria, hasta: e.hasta,
    navidad: (new Date(e.hasta) - new Date(e.desde)) > 6 * 864e5 && todas.every(w => ['navidad', 'programa', 'feria'].includes(w) || muni.has(w)) && todas.includes('navidad') };
}
// Igual, una empieza por la otra («elabora»/«elaborar») o una letra distinta en palabras largas («Familienqo»/«Familiengo»).
const casiIgual = (a, b) => a === b || (Math.min(a.length, b.length) >= 6 && (a.startsWith(b) || b.startsWith(a)))
  || (a.length >= 8 && a.length === b.length && [...a].filter((c, i) => c !== b[i]).length === 1);
const contenida = (c, l) => c.length > 0 && c.every(w => l.some(x => casiIgual(w, x)));
function mismoEvento(a, b) {
  // En otro municipio, solo si el nombre es el mismo artista u obra (a veces una agenda se equivoca de municipio).
  if (a.muni && b.muni && a.muni !== b.muni) return a.propias.length === b.propias.length && a.propias.every(w => b.propias.includes(w))
    && (a.propias.length >= 4 || (a.propias.length >= 2 && ['musica', 'teatro'].includes(a.cat) && ['musica', 'teatro'].includes(b.cat)));
  if (a.navidad && b.navidad) return true; // «Navidad en Adeje» y «Navidad en Adeje 2026 - 2027»: el programa del municipio
  if (a.clases.size && b.clases.size && ![...a.clases].some(c => b.clases.has(c))) return false;
  // Una palabra-código en común (letras y números: «K42») = el mismo («K42 Anaga Marathon» y «La K42 Canarias Anaga Maratón…») (v136).
  if (a.todas.some(w => w.length >= 3 && /\d/.test(w) && /[a-z]/.test(w) && !/^\d+(o|a|er|ro|th|st|nd|rd|h)$/.test(w) && b.todas.includes(w))) return true;
  const [c, l] = a.propias.length <= b.propias.length ? [a, b] : [b, a];
  if (c.propias.length >= 2 && (contenida(c.propias, l.propias) || (casiIgual(a.propias[0], b.propias[0]) && casiIgual(a.propias[1], b.propias[1])))) return true;
  // Con una sola palabra propia («Grito», «Arco») o ninguna («Espectáculo»), además tienen que acabar a la vez y no ser en sitios distintos.
  if (Math.abs(new Date(a.hasta) - new Date(b.hasta)) > 864e5) return false;
  const juntos = a.lugar.some(w => b.lugar.includes(w)), sinSaber = !a.lugar.length || !b.lugar.length;
  if (c.propias.length === 1) return c.propias[0].length >= 3 && contenida(c.propias, l.propias) && (juntos || sinSaber);
  const [m, n] = a.todas.length <= b.todas.length ? [a, b] : [b, a];
  return contenida(m.todas, n.todas) && (juntos || (sinSaber && m.lugar.concat(n.lugar).some(w => a.todas.concat(b.todas).includes(w))));
}
let AGENDA_ALIAS = {}; // id del repetido que no se enseña → id del que sí (enlaces y planes hechos con él siguen funcionando)
function cargarAgenda(d, clave = 'tenerife') {
  AGENDAS[clave] = d;
  if (clave === 'tenerife') AGENDA_INFO = d && { fuente: d.fuente, actualizado: d.actualizado };
  FOTOS_AG = {}; AGENDA_ALIAS = {}; AGENDA_SITIOS = [];
  const vistos = new Map(), porDia = {}, norm = t => sinTildes(t).replace(/[^a-z0-9]+/g, ' ').trim();
  for (const k of Object.keys(FUENTE_AG)) {
    const doc = AGENDAS[k]; if (!doc) continue;
    for (const e of (doc.eventos || []).filter(e => e.hasta >= hoyISO())) {
      // Repetido: mismo nombre, día y municipio en cualquier agenda; o «el mismo evento» (mismoEvento) en otra agenda. Dentro de una
      // misma agenda, dos nombres distintos el mismo día son dos eventos (las obras de un mismo festival) (v94).
      const clv = norm(e.nombre) + '|' + e.desde + '|' + (e.municipio || ''), f = firmaEv(e), dia = porDia[e.desde] || (porDia[e.desde] = []);
      const ya = vistos.get(clv) || (dia.find(o => o.k !== k && mismoEvento(f, o.f)) || {}).id;
      if (ya) { AGENDA_ALIAS[e.id] = ya; if (e.foto && !FOTOS_AG[ya]) FOTOS_AG[ya] = { src: e.foto, credito: FUENTE_AG[k][1], enlace: e.url, mini: e.id }; continue; } // (v150) si el repetido trae foto y este no, se aprovecha
      dia.push({ id: e.id, f, k }); vistos.set(clv, e.id);
      if (e.foto) FOTOS_AG[e.id] = { src: e.foto, credito: FUENTE_AG[k][1], enlace: e.url };
      AGENDA_SITIOS.push({ id: e.id, nombre: e.nombre, tipo: 'evento', municipio: e.municipio || '', lat: e.lat, lon: e.lon, aprox: !!e.aprox, agenda: true,
        categoria: e.categoria, lugar: e.lugar, desc: e.extracto || '', fuente: e.fuente || FUENTE_AG[k][0], url: e.url, ...(e.verificar ? { verificar: e.verificar } : {}),
        cuando: { tipo: 'fechas', lista: [[e.desde, e.hasta]] }, visto: e.visto || '' });
    }
  }
}

// ---------- 🎬 Cartelera de cine (data/cine.json: SensaCine, cada mañana con GitHub Actions; solo las sesiones del día) ----------
let CINE = null, cineSel = null, cineVO = false, cineOrden = null;
// (v62) Fondo de la cartelera: foto del municipio del cine (de sus fichas, Wikimedia Commons), muy atenuada.
// (v67) Cada obra o concierto lleva de fondo, muy suave, la foto de SU sala (si es una de las que tienen ficha con foto en
// Wikimedia Commons). De los cines no hay fotos libres: sus tarjetas llevan un telón dibujado, no una foto de otro sitio.
// (v69) La agenda de Turismo da la dirección, no la sala: se mira también la descripción («llega al Teatro Leal…») y la calle
// del Teatro Leal (Obispo Rey Redondo, según Wikipedia).
const SALAS = [[/teatro leal|obispo rey redondo/i, 'teatro-leal'], [/teatro guimer[aá]/i, 'teatro-guimera'], [/auditorio de tenerife|auditorio ad[aá]n mart[ií]n|sala sinf[oó]nica|sala de c[aá]mara/i, 'auditorio']];
function salaFoto(s) {
  const t = `${s.lugar || ''} ${s.nombre || ''} ${(s.desc || '').slice(0, 220)}`;
  let id = (SALAS.find(([re]) => re.test(t)) || [])[1];
  if (!id && String(s.id).startsWith('au-') && /^\s*\(?sala|^\s*$/i.test(s.lugar || '')) id = 'auditorio'; // programación del Auditorio, en sus salas
  if (!id && /candlelight/i.test(s.nombre || '')) return 'velas'; // (v149) Candlelight: un color de velas, sin foto
  return id ? fotoSrc(id) : '';
}
// (v62) Ruleta horizontal de cines (como la rueda de Planes, de lado): la del centro es la elegida.
function girarCines() {
  const r = document.querySelector('[data-cinerueda]'); if (!r) return;
  const ps = [...r.children];
  const centro = () => { const cx = r.scrollLeft + r.clientWidth / 2; let m = null, md = 1e9;
    ps.forEach(t => { const d = Math.abs(t.offsetLeft + t.offsetWidth / 2 - cx); if (d < md) { md = d; m = t; } }); return m; };
  // (v64) Cada fotograma solo transforma (sin leer más de lo justo) y enciende al momento la pantalla del centro.
  const pinta = () => { const cx = r.scrollLeft + r.clientWidth / 2;
    ps.forEach(t => { const d = (t._x - cx) / t._w, a = Math.min(Math.abs(d), 2.5);
      t.style.transform = `rotateY(${(d * -22).toFixed(1)}deg) scale(${(1 - a * 0.1).toFixed(3)})`; t.style.opacity = Math.max(0.3, 1 - a * 0.3).toFixed(2); });
    const m = centro(); ps.forEach(t => t.classList.toggle('on', t === m)); };
  const medir = () => ps.forEach(t => { t._x = t.offsetLeft + t.offsetWidth / 2; t._w = t.offsetWidth; });
  medir();
  const on = r.querySelector('.pantalla.on');
  if (on) r.scrollLeft = on.offsetLeft - (r.clientWidth - on.offsetWidth) / 2;
  pinta();
  // Al parar: solo se cambia la lista de películas (no toda la pestaña).
  const elegir = () => { const m = centro(); if (!m || m.dataset.cine === cineSel) return; cineSel = m.dataset.cine; save('esc.cine', cineSel);
    const tmp = document.createElement('div'); tmp.innerHTML = carteleraHTML();
    const nuevo = tmp.querySelector('[data-cinecuerpo]'), viejo = document.querySelector('[data-cinecuerpo]');
    if (nuevo && viejo) viejo.replaceWith(nuevo); else render(); };
  let pend = 0, fin = 0;
  r.addEventListener('scroll', () => { if (!pend) pend = requestAnimationFrame(() => { pend = 0; pinta(); });
    clearTimeout(fin); fin = setTimeout(elegir, 140); }, { passive: true });
  r.addEventListener('scrollend', () => { clearTimeout(fin); elegir(); });
  girarCines.medir = () => { medir(); pinta(); };
}
// (v147) Un solo aviso de giro del móvil (antes se añadía otro cada vez que se pintaba la cartelera).
addEventListener('resize', () => { if (girarCines.medir && document.querySelector('[data-cinerueda]')) girarCines.medir(); });
// (v70) Fotos de los cines hechas por el grupo (no hay fotos libres en ningún sitio): fotos/cines/<id>.jpg, sin datos EXIF.
// Mientras un cine no tenga la suya, sus películas llevan el telón dibujado.
const FOTOS_CINE = { // id de SensaCine → { src, autor }. (v74) Ilustraciones aportadas por el usuario (una lámina, recortada en 5).
  E0627: { src: 'fotos/cines/E0627.jpg', autor: 'ilustración del grupo' }, // Yelmo Meridiano
  E0284: { src: 'fotos/cines/E0284.jpg', autor: 'ilustración del grupo' }, // Multicines Tenerife (La Laguna)
  E0622: { src: 'fotos/cines/E0622.jpg', autor: 'ilustración del grupo' }, // Yelmo La Villa (La Orotava)
  E0541: { src: 'fotos/cines/E0541.jpg', autor: 'ilustración del grupo' }, // Zentral Center
  E0700: { src: 'fotos/cines/E0700.jpg', autor: 'ilustración del grupo' }, // X-Sur (Gran Sur)
};
const cineSala = id => FOTOS_CINE[id] ? `style="--sala:url('${esc(FOTOS_CINE[id].src)}')"` : '';
// (v71) Tomaticket no se puede leer (Cloudflare bloquea a los programas, como FilmAffinity): enlace a una búsqueda que abre la
// persona (Google limitado a tomaticket.es y Tenerife). Lo que encuentres, «➕ Añadir un evento» para el grupo.
const tomaticketHTML = que => `<a class="card ev-enlace tt-enlace" href="https://www.google.com/search?q=${encodeURIComponent(`site:tomaticket.es Tenerife ${que}`.trim())}" target="_blank" rel="noopener">🎟️ Más en Tomaticket${que ? ` (${esc(que)}s)` : ''} <span class="tr-ver">Buscar ›</span><small class="muted">Venta de entradas con eventos que no salen en las agendas. Lo que te guste, añádelo con «➕ Añadir un evento».</small></a>`;
const peliAbiertas = new Set(); // sinopsis abiertas (no se cierran al repintar)
document.addEventListener('toggle', e => { const d = e.target; if (d.dataset && d.dataset.peli) { if (d.open) peliAbiertas.add(d.dataset.peli); else peliAbiertas.delete(d.dataset.peli); } }, true);
const ORDEN_CINE = { estrenos: 'Estrenos primero', publico: '⭐ Público', prensa: '⭐ Prensa', titulo: 'Título (A-Z)' };
const cineHoy = () => CINE && CINE.fecha === hoyISO();
const VERS = { VOSE: 'VOSE', VO: 'VO', Doblada: '' };
const CINE_CORTO = { E0627: 'Meridiano', E0284: 'Multicines La Laguna', E0622: 'La Villa', E0700: 'X-Sur', E0541: 'Zentral Center' };
function carteleraHTML() {
  if (!CINE) return `<div class="card muted centro">🎬 ${navigator.onLine ? 'Cargando la cartelera…' : 'La cartelera se verá cuando haya conexión.'}</div>`;
  const fc = typeof favs === 'function' ? favs().cines : [];
  const cines = CINE.cines.filter(c => c.peliculas.length || c.aviso); // (v107) los 💛 ya no cambian el orden de los cines
  if (!cineSel || !cines.some(c => c.id === cineSel)) cineSel = load('esc.cine', (cines[0] || {}).id);
  const c = cines.find(x => x.id === cineSel) || cines[0]; if (!c) return '<div class="card muted">Sin cartelera.</div>';
  const fechaTxt = new Date(CINE.fecha + 'T12:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  if (!cineOrden) cineOrden = load('esc.cineorden', 'estrenos');
  const nota = (p, k) => (p.notas && p.notas[k]) || 0;
  const pelis = c.peliculas.map(p => [p, p.sesiones.filter(s => !cineVO || s.v !== 'Doblada')]).filter(([, ss]) => ss.length)
    .sort(([a], [b]) => cineOrden === 'publico' ? nota(b, 'usuarios') - nota(a, 'usuarios') : cineOrden === 'prensa' ? nota(b, 'prensa') - nota(a, 'prensa')
      : cineOrden === 'titulo' ? a.titulo.localeCompare(b.titulo, 'es') : (!!b.estreno - !!a.estreno) || a.titulo.localeCompare(b.titulo, 'es'));
  const nVO = x => x.peliculas.filter(p => p.sesiones.some(s => s.v !== 'Doblada')).length;
  // (v96) El título en una sola fila (fecha corta) y debajo la nota de cuándo se actualiza.
  const fCorta = new Date(CINE.fecha + 'T12:00').toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '');
  const dia = new Date(CINE.fecha + 'T12:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'short' }).replace(/\./g, '');
  return (nuevo() ? cineCabNuevoHTML(cines, c, fc) : `<div class="cine-cab"><b>🎬 Sesiones ${cineHoy() ? 'de hoy · ' : 'del '}${esc(cineHoy() ? fCorta : dia)}</b>
      <span class="muted">${cineHoy() ? 'Se leen cada mañana de SensaCine (con repesca a mediodía)' : 'Aún no ha llegado la de hoy: se lee cada mañana, con repesca a mediodía'}</span></div>
    <div class="cine-rueda" data-cinerueda role="tablist" aria-label="Cines (desliza)">${cines.map(x => `<button class="pantalla ${x.id === c.id ? 'on' : ''}" data-cine="${x.id}" role="tab" aria-selected="${x.id === c.id}">
      <b>${fc.includes(x.id) ? '💛 ' : ''}${esc(CINE_CORTO[x.id] || x.nombre)}</b><small>${esc(x.municipio.replace('San Cristóbal de ', '').replace(' de Tenerife', ''))}${nVO(x) ? ' · VOSE' : ''}</small></button>`).join('')}</div>`) + `
    <div data-cinecuerpo><div class="chips"><button class="chip ${cineVO ? 'on' : ''}" data-cinevo>🗣️ Solo versión original (VOSE)</button>
      <label class="orden-sel"><span class="vh">Ordenar películas</span><select id="cine-orden">${Object.entries(ORDEN_CINE).map(([k, n]) => `<option value="${k}" ${cineOrden === k ? 'selected' : ''}>↕️ ${n}</option>`).join('')}</select></label></div>
    <p class="muted cuenta-lista">${esc(c.nombre)} · ${esc(c.municipio)} · ${pelis.length} película${pelis.length === 1 ? '' : 's'}${c.aviso ? ' · ⚠️ ' + esc(c.aviso) : ''}
${fc.includes(c.id) ? ' · 💛 tu cine' : ''}</p>
    <div class="cine-lista">
    ${pelis.length ? pelis.map(([p, ss]) => { // (v50) tocar la película despliega la sinopsis; debajo, FilmAffinity e IMDb
      const q = encodeURIComponent(p.original || p.titulo), sin = !!p.sinopsis, abierta = peliAbiertas.has(p.titulo);
      const cab = `${p.cartel ? `<img class="peli-cartel" src="${esc(p.cartel)}" alt="" loading="lazy" onerror="this.remove()">` : '<span class="peli-cartel peli-sinc">🎬</span>'}
      <div class="peli-tx"><b>${esc(p.titulo)}</b>${p.estreno ? ' <span class="peli-est">Estreno</span>' : ''}
        <div class="muted peli-m">${esc([p.generos.join(', '), p.edad && p.edad.replace(/^Película no recomendada a menores de /, '+').replace(/^Película /, '')].filter(Boolean).join(' · '))}${p.original ? `<br><i>${esc(p.original)}</i>` : ''}</div>
        ${p.notas ? `<div class="peli-notas">${p.notas.usuarios ? `<span>⭐ ${String(p.notas.usuarios).replace('.', ',')} <small>público</small></span>` : ''}${p.notas.prensa ? `<span>⭐ ${String(p.notas.prensa).replace('.', ',')} <small>prensa</small></span>` : ''}<small class="muted">/5 SensaCine</small></div>` : ''}
        <div class="peli-ses">${ss.map(s => `<span class="ses ${s.v !== 'Doblada' ? 'vo' : ''}">${esc(s.h)}${VERS[s.v] ? ` <small>${VERS[s.v]}</small>` : ''}${s.f ? ` <small>${esc(s.f)}</small>` : ''}</span>`).join('')}</div>
        ${sin ? '<span class="peli-pista">Sinopsis <i>▾</i></span>' : ''}</div>`;
      const pie = `<div class="peli-mas"><a href="https://www.filmaffinity.com/es/search.php?stext=${q}" target="_blank" rel="noopener">Ver en FilmAffinity ›</a>
        <a href="https://www.imdb.com/find/?q=${q}&s=tt" target="_blank" rel="noopener">Ver en IMDb ›</a></div>`;
      const fc2 = FOTOS_CINE[c.id] ? ' con-foto' : '', st = cineSala(c.id);
      return sin ? `<div class="card peli-d${fc2}" ${st}><details data-peli="${esc(p.titulo)}" ${abierta ? 'open' : ''}><summary class="peli">${cab}</summary><p class="peli-sin">${esc(p.sinopsis)}</p></details>${pie}</div>`
        : `<div class="card peli-d${fc2}" ${st}><div class="peli">${cab}</div>${pie}</div>`; }).join('')
      : `<div class="card muted">${cineVO ? 'Hoy no hay sesiones en versión original en este cine.' : 'Sin sesiones.'}</div>`}</div>
    <p class="muted ag-nota">📚 <a href="${esc(c.url)}" target="_blank" rel="noopener">Cartelera en SensaCine</a>. La app guarda solo las sesiones del día (se actualiza cada mañana); compra y horarios de otros días, en la web del cine.${FOTOS_CINE[c.id] ? ` Foto del cine: ${esc(FOTOS_CINE[c.id].autor)}.` : ''}</p></div>`;
}
document.addEventListener('click', e => {
  const c = e.target.closest('[data-cine]'); if (c) { const r = c.parentElement; if (r && r.matches('[data-cinerueda]')) r.scrollTo({ left: c.offsetLeft - (r.clientWidth - c.offsetWidth) / 2, behavior: 'smooth' }); else { cineSel = c.dataset.cine; save('esc.cine', cineSel); render(); } return; }
  if (e.target.closest('[data-cinevo]')) { cineVO = !cineVO; render(); return; }
  if (e.target.closest('[data-vercine]')) { culSec = 'cine'; save('esc.cultura', 'cine'); ir('cultura'); }
});

// ---------- 🎟️ pestaña Eventos ----------
const evSoloFav = () => nuevo() ? lmVer() === 'fav' || (lmVer() === null && hayZonaFav()) : load('esc.evsolofav', false); // (v109) «💛 Solo mis favoritos» en Eventos y Teatro
const esFav = s => typeof favIc === 'function' && favIc(s) !== '';
// (v168) Lo que se ve en Planes, Eventos y Teatro: tus favoritos, todo, o la zona que mires hoy (nuevo.js).
const pasaFav = s => nuevo() && lmVer() instanceof Set ? [...lmVer()].some(k => muniEnQuick(s.municipio, k)) : !evSoloFav() || esFav(s);
const favBotonHTML = () => ''; // (v143) el filtro vive en la barra de arriba (#favbtn)
// (v143) 💛/🤍 en la cabecera: filtra Planes (rueda), Eventos y Teatro por tus favoritos. Se ve solo en esas vistas.
function pintarFavBtn() {
  const b = document.getElementById('favbtn'); if (!b) return;
  const aqui = tab === 'finde' || tab === 'eventos' || (tab === 'cultura' && culSec === 'teatro'), on = evSoloFav();
  b.hidden = !aqui || nuevo(); b.textContent = on ? '💛' : '🤍'; b.setAttribute('aria-pressed', String(on)); b.classList.toggle('on', on);
  const t = on ? 'Solo tus favoritos: activado. Toca para ver todo' : 'Filtrar por mis favoritos';
  b.dataset.tip = t; b.setAttribute('aria-label', t); b.title = t;
}

const sinFavHTML = () => nuevo() ? (lmVer() instanceof Set || evSoloFav() ? `<div class="card muted">${evSoloFav() ? 'Nada de tus favoritos' : 'Nada en esa zona'} en estas fechas. <button class="enlace" data-lomio="">Ver toda la isla</button></div>` : '') : evSoloFav() ? `<div class="card muted">${load('esc.favmunis', []).length || load('esc.favareas', []).length || load('esc.favteatros', []).length ? 'Nada de tus favoritos en estas fechas.' : 'Aún no tienes favoritos: márcalos en ☰ Más → 💛 Favoritos.'} <button class="enlace" data-evsolofav>Ver todo</button></div>` : '';
// (v136) Zonas: varias a la vez (desplegable con casillas); vacío = toda la isla. Se recuerdan en esc.evzonas.
let evRango = null, zonasAbierto = false;
const evZonas = () => { if (!evZonas.s) evZonas.s = new Set(load('esc.evzonas', []).filter(z => ZONAS[z])); return evZonas.s; };
const enZonas = s => nuevo() || !evZonas().size || (typeof zonaDe === 'function' && evZonas().has(zonaDe(s)));
function zonasSelHTML(cls = '') {
  const z = evZonas(), txt = !z.size ? '🗺️ Toda la isla' : z.size === 1 ? `${ZONAS[[...z][0]].ic} ${ZONAS[[...z][0]].nom}` : `🗺️ ${z.size} zonas`;
  return `<details class="orden-sel zonas-sel ${cls} ${z.size ? 'act' : ''}" data-zonassel ${zonasAbierto ? 'open' : ''}><summary>${esc(txt)} <i>▾</i></summary>
    <div class="zonas-ops">${Object.entries(ZONAS).map(([k, Z]) => `<button class="zona-op ${z.has(k) ? 'on' : ''}" data-evzona="${k}" aria-pressed="${z.has(k)}"><span class="caja">${z.has(k) ? '✓' : ''}</span>${Z.ic} ${esc(Z.nom)}</button>`).join('')}
      <button class="enlace" data-evzona="">${z.size ? '✕ Toda la isla' : 'Marca una o varias'}</button></div></details>`;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-evzona]'); if (!b) return; const z = evZonas(), k = b.dataset.evzona;
  if (!k) { z.clear(); zonasAbierto = false; } else if (z.has(k)) z.delete(k); else z.add(k);
  save('esc.evzonas', [...z]); render(); });
document.addEventListener('toggle', e => { if (e.target.dataset && 'zonassel' in e.target.dataset) zonasAbierto = e.target.open; }, true);
// Se cierra al tocar fuera (como el menú ⋮) y al cambiar de pestaña.
document.addEventListener('pointerdown', e => { const d = document.querySelector('details.zonas-sel[open]'); if (d && !d.contains(e.target)) { d.open = false; zonasAbierto = false; } }, true); // (v104) se recuerda en esc.evrango; por defecto, 2 meses
// Categorías elegidas (una a una; «Todas» / «Ninguna»). Solo cine = cartelera completa.
let evCats = null; const leerCats = () => {
  if (evCats) return evCats;
  const l = load('esc.evcats', catsEventos()).filter(k => !CULTURA.includes(k) && k !== 'ninos');
  if (!load('esc.evmusica', false)) { if (!l.includes('musica')) l.unshift('musica'); save('esc.evmusica', true); save('esc.evcats', l); } // (v93) la música, marcada al llegar
  return evCats = new Set(l);
};
const evSoloCine = () => false; // (v39) el cine tiene su sitio en la pestaña Cultura
// 🎨 Cultura (v39): cine, teatro y música tienen su pestaña; Eventos se queda con lo demás.
const CULTURA = ['cine', 'teatro']; // (v93) la música pasa a Eventos
const catsEventos = () => Object.keys(CAT_EV).filter(k => !CULTURA.includes(k));
const evCerradas = new Set(); // semanas plegadas a mano (en esta visita)
// (v108) Todo plegado menos «Este finde y estos días» (para no saturar); se recuerda lo que abras o cierres en esta visita.
const evAbiertas = new Set();
const semAbierta = (k, primera) => evAbiertas.has(k) || (primera && !evCerradas.has(k));
function ponerCats(ks) { evCats = new Set(ks); save('esc.evcats', [...evCats]); }
// (v140) Filtros de zona y fechas arriba del todo en Eventos y Teatro (y también para ¡Nuevo!). Teatro tiene su propio rango (por defecto, un año).
let culRango = null;
const rangoAct = area => { if (area === 'teatro') { if (!culRango || !RANGOS[culRango]) culRango = load('esc.culrango', 'anio'); return culRango; }
  if (!evRango || !RANGOS[evRango]) evRango = load('esc.evrango', 'dos'); return evRango; };
function fechasDeRango(area) { const r = rangoAct(area), sab = proximoSabado(), hoy = hoyISO();
  return r === 'finde' ? [isoMas(sab, -1), isoMas(sab, 1)] : r === 'siguiente' ? [isoMas(sab, 6), isoMas(sab, 8)] : [hoy, isoMas(hoy, r === 'mes' ? 31 : r === 'dos' ? 62 : r === 'anio' ? 366 : 124)]; }
const rangoOps = area => Object.entries(RANGOS).map(([k, n]) => `<option value="${k}" ${rangoAct(area) === k ? 'selected' : ''}>${nuevo() ? '' : '📅 '}${n}</option>`).join('');
const catsHTML = () => `<div class="ev-cats ev-cats-g">${Object.entries(CAT_EV).filter(([k]) => !CULTURA.includes(k)).map(([k, [ic, n]]) => `<button class="fm ${evCats.has(k) ? 'on' : ''}" data-evcat="${k}" aria-pressed="${evCats.has(k)}">${CAT_IMG.has(k) ? `<img class="cat-img" src="icons/cat/${k}.webp" alt="" loading="lazy">` : `<span>${ic}</span>`}${esc(n.replace(' y espectáculos', '').replace(' y mercados', '').replace('Exposiciones', 'Expos'))}</button>`).join('')}</div>`;
const filtrosArribaHTML = area => `${nuevo() ? loMioHTML() : ''}<div class="filtros-barra filtros-top"><label class="orden-sel"><span class="vh">Cuándo</span><select id="${area === 'teatro' ? 'cul-rango' : 'ev-rango'}">${rangoOps(area)}</select></label>${nuevo() ? '' : zonasSelHTML()}</div>`;
// (v140) Las semanas plegadas no construyen sus fichas hasta que se abren (antes eran ~13.000 nodos de golpe).
const SEMS = {};
// (v148) Primero lo que pasa estos días, con el día por delante; lo que ya estaba abierto y dura más de 4 días (exposiciones, la
// Navidad de cada municipio…) va aparte, plegado, en «🕰️ También sigue abierto», con lo que acaba antes primero.
const DIAS_LARGO = 4;
const sigueAbierto = (f, a) => f[0] < a && durDias(f) > DIAS_LARGO;
function diaTxt(iso) { const h = hoyISO(), t = new Date(iso + 'T12:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  return (iso === h ? 'Hoy, ' : iso === isoMas(h, 1) ? 'Mañana, ' : '') + (iso === h || iso === isoMas(h, 1) ? t : t[0].toUpperCase() + t.slice(1)); }
function porDiasHTML(lista, desde) {
  const hoy = hoyISO(); let dia = '';
  return ordenarEventos(lista.map(([s, f]) => [s, [f[0] < hoy && f[1] >= hoy ? hoy : f[0], f[1]]]), desde).map(([s, f]) => { const c = f[0] !== dia ? `<h3 class="ev-dia">${esc(diaTxt(f[0]))}</h3>` : ''; dia = f[0]; return c + fichaHTML(s); }).join('');
}
const semCuerpo = k => nuevo() && tab === 'cultura' ? teatroCarteles(SEMS[k]) : SEMS[k].sigue ? (l => nuevo() && tab === 'eventos' && !evLargo ? cartelesHTML(l) : l.map(([s]) => fichaHTML(s)).join(''))(SEMS[k].lista) : porDiasHTML(SEMS[k].lista, SEMS[k].desde);
function sigueHTML(k, lista) {
  if (!lista.length) return '';
  return semHTML(k, 'sem-sigue', 'También sigue abierto', String(lista.length), lista.slice().sort((x, y) => x[1][1].localeCompare(y[1][1])), '', semAbierta(k, false), true);
}
function semHTML(k, cls, titulo, nTxt, lista, desde, abierta, sigue) {
  SEMS[k] = { ids: new Set(lista.map(([s]) => s.id)), lista, desde, sigue };
  return `<details class="ev-sem ${cls}" data-sem="${k}" ${abierta ? 'open data-lleno="1"' : ''}><summary><span><i class="sem-ic">${sigue ? '🕰️' : '📅'}</i> ${esc(titulo)}</span><small>${nTxt}</small></summary>${abierta ? semCuerpo(k) : ''}</details>`;
}
function llenarSem(d) { if (!d.open || d.dataset.lleno) return; const k = d.dataset.sem; if (!SEMS[k]) return; d.dataset.lleno = '1'; d.insertAdjacentHTML('beforeend', semCuerpo(k)); alAparecer(d); }
function abrirSemanaDe(id) { for (const k in SEMS) if (SEMS[k].ids.has(id)) { const d = document.querySelector(`details.ev-sem[data-sem="${k}"]`); if (d) { d.open = true; llenarSem(d); evAbiertas.add(k); evCerradas.delete(k); } return; } }
const RANGOS = { finde: 'Este finde', siguiente: 'El finde que viene', mes: 'Próximo mes', dos: 'Próximos 2 meses', todo: 'Próximos 4 meses', anio: 'Próximo año' };
// (v77) Pie plegado: de dónde salen los eventos y la búsqueda en Tomaticket, en una sola línea.
const fuentesHTML = (nota, extra) => `<details class="ag-fuentes"><summary>📚 De dónde salen los eventos ›</summary><p class="muted ag-nota">${nota}</p>${extra}</details>`;
// (v145) El evento que se acaba de abrir (enlace, buscador, rueda…) si los filtros, el 💛 o el modo sencillo no lo listan: arriba, aparte.
function focoHTML(lista) {
  const s = evFoco && sitio(evFoco); if (!s || lista.some(([x]) => x.id === s.id)) return '';
  return `<section class="ev-foco"><p class="muted mini-nota">El que has abierto:</p>${fichaHTML(s)}</section>`;
}
function viewEventos() {
  if (!SITIOS.length || !AGENDAS_LISTAS) return '<div class="vacio"><div class="grande">⏳</div>Cargando eventos…</div>';
  const sab = proximoSabado(), hoy = hoyISO();
  const [a, b] = fechasDeRango('eventos'); for (const k in SEMS) delete SEMS[k];
  leerCats();
  if (nuevo() ? !evLargo : sencillo()) return eventosSencillo(sab); // (v169) en el nuevo, día a día; por semanas, desde «Filtros» o «Más adelante»
  const lista = eventosEntre(a, b).filter(([s]) => evCats.has(catDe(s)) && enZonas(s) && pasaFav(s));
  // Agrupados por semana (lunes a domingo), con el finde de cada una como título.
  const semanas = {}, siguen = lista.filter(([, f]) => sigueAbierto(f, a));
  lista.filter(([, f]) => !sigueAbierto(f, a)).forEach(([s, f]) => { const ini = f[0] < a ? a : f[0], sb = typeof sabadoDe === 'function' ? sabadoDe(ini) : ini; (semanas[sb] = semanas[sb] || []).push([s, f]); });
  const titulo = sb => sb === sab ? 'Este finde y estos días' : sb === isoMas(sab, 7) ? 'La semana que viene' : `Semana del finde ${+isoMas(sb, 0).slice(8)}-${+isoMas(sb, 1).slice(8)} de ${new Date(sb + 'T12:00').toLocaleDateString('es-ES', { month: 'long' })}`;
  const act = AGENDA_INFO && AGENDA_INFO.actualizado ? new Date(AGENDA_INFO.actualizado).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }) : '';
  // (v141) Orden: fechas y zonas, iconos de categoría, ¡Nuevo! y la lista; las categorías también filtran ¡Nuevo!
  return (nuevo() ? evCabHTML() : filtrosArribaHTML('eventos')) + focoHTML(lista) + (nuevo() ? '' : catsHTML()) + novedadesHTML('eventos') + `
    ${typeof propioBotonHTML === 'function' && enGrupo() ? propioBotonHTML('evento') : ''}
    ${evSoloCine() && !lista.length ? '' : `<p class="muted cuenta-lista">${lista.length} evento${lista.length === 1 ? '' : 's'}${act ? ` · agenda de Turismo de Tenerife del ${esc(act)}` : ''}</p>`}
    ${evSoloCine() ? carteleraHTML() + (lista.length ? '<h2>🎟️ Otros eventos de cine</h2>' : '') : CINE && false ? `<button class="card ev-enlace" data-evcats="cine">🎬 Cartelera ${cineHoy() ? 'de hoy' : 'del día'}: ${CINE.cines.filter(c => c.peliculas.length).length} cines${CINE.cines.some(c => c.peliculas.some(p => p.sesiones.some(s => s.v !== 'Doblada'))) ? ', con VOSE' : ''} · <span class="tr-ver">Ver ›</span></button>` : ''}
    <div class="fila-lista">${favBotonHTML()}${lista.length > 1 ? '<span class="plegar-todo"><button class="enlace" data-plegar="0">▾ Desplegar todo</button><button class="enlace" data-plegar="1">▴ Plegar todo</button></span>' : ''}</div>
    ${evSoloCine() && !lista.length ? '' : lista.length ? Object.keys(semanas).sort().map((sb, i) => semHTML(sb, sb === sab ? 'sem-hoy' : 'sem-' + i % 5, titulo(sb), `${semanas[sb].length} evento${semanas[sb].length === 1 ? '' : 's'}`, semanas[sb], sb === sab ? isoMas(sab, -1) : isoMas(sb, -5), semAbierta(sb, sb === sab)) + (i ? '' : sigueHTML('sigue', siguen))).join('') + (Object.keys(semanas).length ? '' : sigueHTML('sigue', siguen))
      : sinFavHTML() || `<div class="card muted">${evCats.size ? 'Nada con esos filtros. Prueba con «Próximos 4 meses» o toda la isla.' : 'No hay ninguna categoría marcada: toca arriba las que quieras ver.'}</div>`}
    ${sinFechaHTML()}
    ${fuentesHTML('Los eventos salen de la agenda pública de Turismo de Tenerife (se actualiza sola cada mañana), del Auditorio, de Tickety y Fever, de tenerife.music, Hoy Tenerife, Canarias Events y lagenda.org, de las webs de los ayuntamientos, de las fiestas de la app y de los que añade el grupo. Confirma horarios y entradas en la web de cada uno.', tomaticketHTML(''))}
    `; // (v94) Sin «Por revisar» ni «Sin fecha»: los avisos con fecha ya son eventos
}
// (v112) Modo sencillo: sin ¡Nuevo!, sin dibujos de categorías ni filtros; este finde y el siguiente, todo (menos cine y teatro).
// (v149) Tres atajos para no recorrer toda la lista: 📅 Hoy, 🎠 Este finde y 📍 Cerca de mí (se combina con los otros dos).
// Se apagan con otro toque y no se guardan: al volver a abrir la app, sale todo. La ubicación no sale del móvil.
let evVer = '', evCerca = false;
const KM_CERCA = 15;
const atajosHTML = () => `<div class="ev-atajos" role="group" aria-label="Ver solo">${[['hoy', '📅', 'Hoy', evVer === 'hoy'], ['finde', '🎠', 'Este finde', evVer === 'finde'], ['cerca', '📍', 'Cerca de mí', evCerca]]
  .map(([k, ic, n, on]) => `<button class="${on ? 'on' : ''}" data-evver="${k}" aria-pressed="${on}">${ic} ${n}</button>`).join('')}</div>${!evCerca ? '' : `<p class="muted mini-nota">${casa() ? `A menos de ${KM_CERCA} km. Si no se sabe el sitio exacto, cuenta el centro del municipio.` : '⏳ Buscando dónde estás…'}</p>`}`;
document.addEventListener('click', e => { const b = e.target.closest('[data-evver]'); if (!b) return; const k = b.dataset.evver;
  if (k !== 'cerca') evVer = evVer === k ? '' : k; else { evCerca = !evCerca; if (evCerca && !casa()) pedirAqui(() => { evCerca = false; render(); }); }
  evFoco = null; render(); });
// Los del modo sencillo entre a y z: los de esos días (`corta`) y lo que ya estaba abierto (`siguen`). La portada cuenta con esto mismo.
function listaSencillo(ver, sab = proximoSabado(), cerca = false) {
  const hoy = hoyISO(), vie = isoMas(sab, -1), [p0, pN] = rangoRueda(0), ini = p0 < vie ? p0 : vie; // con puente, el finde empieza antes
  const dia = /^\d{4}-/.test(ver), a = dia ? ver : ver === 'finde' ? (hoy > ini ? hoy : ini) : hoy < vie ? hoy : ver === 'hoy' ? hoy : vie, z = ver === 'hoy' || dia ? a : ver === 'finde' ? (pN > isoMas(sab, 1) ? pN : isoMas(sab, 1)) : isoMas(sab, 8);
  const lista = eventosEntre(a, z).filter(([s]) => (!cerca || !casa() || (distCasa(s) ?? 1e9) <= KM_CERCA) && !CULTURA.includes(catDe(s)) && pasaFav(s)); // (v144) el 💛 también en sencillo
  return { a, z, lista, siguen: lista.filter(([, f]) => sigueAbierto(f, a)), corta: lista.filter(([, f]) => !sigueAbierto(f, a)) };
}
function eventosSencillo(sab) {
  if (nuevo()) return eventosCartelera(sab);
  const { a, z, lista, siguen, corta } = listaSencillo(evVer, sab, evCerca);
  const bloques = evVer ? [[a, z, evVer === 'hoy' ? 'Hoy' : 'Este finde']] : [[a, isoMas(sab, 1), 'Este finde y estos días'], [isoMas(sab, 2), isoMas(sab, 8), 'El finde que viene']];
  const html = bloques.map(([x, y, t], i) => { const l = corta.filter(([, f]) => (f[0] < a ? a : f[0]) >= x && (f[0] < a ? a : f[0]) <= y), sg = i ? '' : sigueHTML('sigue', siguen); if (!l.length) return sg;
    return `<section class="ev-sem ${x === a ? 'sem-hoy' : 'sem-1'}"><h2 class="sem-cab"><span><i class="sem-ic">📅</i> ${t}</span><small>${l.length} evento${l.length === 1 ? '' : 's'}</small></h2>${porDiasHTML(l, x)}</section>${sg}`; }).join('');
  return atajosHTML() + focoHTML(lista) + postersHTML(corta) + (html || sinFavHTML() || `<div class="card muted">${evVer || evCerca ? 'Nada con lo que has elegido arriba. Toca otra vez el botón verde para quitarlo.' : 'No hay eventos para estos dos findes.'}</div>`) + (evVer || evCerca ? '' : sinFechaHTML());
}
document.addEventListener('click', e => {
  const c = e.target.closest('[data-evcat]'); if (c) { leerCats(); const k = c.dataset.evcat; if (evCats.has(k)) evCats.delete(k); else evCats.add(k); ponerCats(evCats); render(); return; }
  const t = e.target.closest('[data-evcats]'); if (t) { const v = t.dataset.evcats; ponerCats(v === 'todas' ? catsEventos() : []); render(); }
});
document.addEventListener('click', e => { const b = e.target.closest('[data-evsolofav], #favbtn'); if (!b) return; save('esc.evsolofav', !evSoloFav()); render();
  if (b.id === 'favbtn') { const f = document.getElementById('favbtn'); f.classList.add('tip'); clearTimeout(f._tip); f._tip = setTimeout(() => f.classList.remove('tip'), 2200); } });
document.addEventListener('click', e => { const b = e.target.closest('[data-plegar]'); if (!b) return; const cerrar = b.dataset.plegar === '1';
  document.querySelectorAll('#view details.ev-sem').forEach(d => { const k = d.dataset.sem; d.open = !cerrar; llenarSem(d); if (cerrar) { evCerradas.add(k); evAbiertas.delete(k); } else { evCerradas.delete(k); evAbiertas.add(k); } }); });
document.addEventListener('toggle', e => { const d = e.target; if (d.dataset && d.dataset.sem) { const k = d.dataset.sem; if (d.open) { evCerradas.delete(k); evAbiertas.add(k); llenarSem(d); } else { evCerradas.add(k); evAbiertas.delete(k); } } }, true);
document.addEventListener('change', e => {
  if (e.target.id === 'ev-rango' && nuevo()) { evLargo = e.target.value !== 'dia'; evFoco = null; if (!evLargo) { render(); return; } }
  if (e.target.id === 'ev-rango') { evRango = e.target.value; save('esc.evrango', evRango); render(); }
  if (e.target.id === 'cul-rango') { culRango = e.target.value; save('esc.culrango', culRango); render(); }
});

document.addEventListener('change', e => { if (e.target.id === 'cine-orden') { cineOrden = e.target.value; save('esc.cineorden', cineOrden); render(); } });

// ---------- 🎨 pestaña Cultura: 🎬 Cine · 🎭 Teatro · 🎵 Música ----------
let culSec = null;
function viewCultura() {
  if (!culSec) culSec = load('esc.cultura', 'cine');
  if (!CULTURA.includes(culSec)) culSec = 'cine'; // (v93) la música ya no está aquí
  // (v98) Cine y Teatro son pestañas propias: sin conmutador (la vista interna sigue siendo «cultura» con culSec).
  const sw = '', swViejo = `<div class="conmutador cultura" role="tablist">${[['cine', '🎬', 'Cine'], ['teatro', '🎭', 'Teatro']].map(([k, ic, n]) =>
    `<button class="${culSec === k ? 'on' : ''}" data-cul="${k}" role="tab"><span>${ic}</span>${n}</button>`).join('')}</div>`;
  const sel = nuevo() ? eventosSelHTML() : '', nov = sel + (culSec === 'teatro' ? filtrosArribaHTML('teatro') + novedadesHTML('teatro') : ''); // (v100) en Cine no hay «¡Nuevo!»; (v140) Teatro: filtros arriba del todo
  if (culSec === 'cine') return nov + sw + carteleraHTML();
  if (!SITIOS.length || !AGENDAS_LISTAS) return nov + sw + '<div class="vacio">⏳ Cargando…</div>';
  const hoy = hoyISO(), [ra, rb] = fechasDeRango('teatro'); for (const k in SEMS) delete SEMS[k];
  const lista = eventosEntre(ra, rb).filter(([s]) => catDe(s) === culSec && enZonas(s) && pasaFav(s));
  const sab = proximoSabado(), semanas = {}, siguen = lista.filter(([, f]) => sigueAbierto(f, ra));
  lista.filter(([, f]) => !sigueAbierto(f, ra)).forEach(([s, f]) => { const ini = f[0] < ra ? ra : f[0], sb = sabadoDe(ini); (semanas[sb] = semanas[sb] || []).push([s, f]); });
  if (nuevo()) teatroGrande(semanas[Object.keys(semanas).sort()[0]] || []);
  const titulo = sb => sb === sab ? 'Este finde y estos días' : sb === isoMas(sab, 7) ? 'La semana que viene' : `Semana del finde ${+sb.slice(8)}-${+isoMas(sb, 1).slice(8)} de ${new Date(sb + 'T12:00').toLocaleDateString('es-ES', { month: 'long' })}`;
  const que = culSec === 'teatro' ? ['obra', 'obras', 'teatro y espectáculos'] : ['concierto', 'conciertos', 'música'];
  return nov + sw + focoHTML(lista) + `<p class="muted cuenta-lista">${lista.length} ${lista.length === 1 ? que[0] : que[1]} · ${esc(RANGOS[rangoAct('teatro')].toLowerCase())}</p>
    <div class="cine-lista cul-fondo">
    <div class="fila-lista">${favBotonHTML()}${lista.length > 1 ? '<span class="plegar-todo"><button class="enlace" data-plegar="0">▾ Desplegar todo</button><button class="enlace" data-plegar="1">▴ Plegar todo</button></span>' : ''}</div>
    ${lista.length ? Object.keys(semanas).sort().map((sb, i) => { const k = culSec + ':' + sb; return semHTML(k, sb === sab ? 'sem-hoy' : 'sem-' + i % 5, titulo(sb), String(semanas[sb].length), semanas[sb], sb === sab ? isoMas(sab, -1) : isoMas(sb, -5), semAbierta(k, sb === sab)) + (i ? '' : sigueHTML('teatro:sigue', siguen)); }).join('') + (Object.keys(semanas).length ? '' : sigueHTML('teatro:sigue', siguen))
      : sinFavHTML() || `<div class="card muted">No hay ${que[2]} en la agenda para esa zona. La agenda de Turismo de Tenerife se actualiza cada mañana.</div>`}</div>
    ${fuentesHTML('De las agendas de Turismo de Tenerife, el Auditorio, Tickety y Fever, y de los eventos del grupo. Confirma horarios y entradas en la web de cada uno. Fondos: fotos de cada sala (Wikimedia Commons).', tomaticketHTML(culSec === 'teatro' ? 'teatro' : 'concierto'))}`;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-cul]'); if (b) { culSec = b.dataset.cul; save('esc.cultura', culSec); render(); } });

// ---------- 🆕 Novedades (v42): eventos que la agenda encontró hace poco, aunque sean para dentro de meses ----------
// `visto` = día en que el lector los encontró por primera vez. Por pestaña (Eventos / Cultura), lo nuevo desde tu última visita.
// (v85) «Nuevo en la agenda» = recién anunciado, para poder apuntarse (y pillar entradas) a tiempo: lo encontrado por primera
// vez en los últimos 7 días, que aún no ha empezado ni empieza en menos de 3 días. Incluye los avisos de los ayuntamientos
// con fecha que nadie ha descartado. Lo más reciente arriba.
const NOV_DIAS = 7, NOV_MARGEN = 3;
const novVisto = () => load('esc.novvisto', {});
const novPrev = {}; // lo que había visto al entrar en la pestaña en esta visita (para resaltar lo nuevo)
const areaDe = s => catDe(s) === 'teatro' ? 'teatro' : catDe(s) === 'cine' ? 'cine' : 'eventos'; // (v100) ¡Nuevo! por pestaña: Eventos (música, fiestas…), Teatro; Cine sin banner
function novedades(area) {
  const hoy = hoyISO(), desde = isoMas(hoy, -NOV_DIAS), pronto = isoMas(hoy, NOV_MARGEN);
  const l = AGENDA_SITIOS.filter(s => s.visto && s.visto >= desde && areaDe(s) === area).map(s => ({ s, f: proximaVez(s), visto: s.visto, nombre: s.nombre, url: s.url, municipio: s.municipio }));
  const vistos = new Set(l.map(x => x.s.id));
  if (typeof REVISION !== 'undefined' && REVISION) (REVISION.avisos || []).forEach(a => {
    if (a.desde && a.visto && a.visto >= desde && !vistos.has(a.id) && !revEstado(a.id) && areaDe(a) === area)
      l.push({ a, f: [a.desde, a.hasta || a.desde], visto: a.visto, nombre: a.titulo, url: a.url, municipio: a.municipio });
  });
  return l.filter(x => x.f && x.f[0] >= pronto).sort((a, b) => b.visto.localeCompare(a.visto) || a.f[0].localeCompare(b.f[0]));
}
const novNuevas = area => { const v = novVisto()[area] || ''; return novedades(area).filter(x => x.visto > v && (!nuevo() || pasaFav(x.s || x.a || { municipio: x.municipio }))).length; };
function novedadesHTML(area) {
  const [fa, fb] = fechasDeRango(area); // (v140) ¡Nuevo! también respeta la zona y las fechas elegidas arriba
  const l = novedades(area).filter(x => x.f[0] <= fb && x.f[1] >= fa && enZonas(x.s || { municipio: x.municipio }) && (area !== 'eventos' || leerCats().has(catDe(x.s || x.a))) && pasaFav(x.s || x.a || { municipio: x.municipio })); if (!l.length) return '';
  if (!(area in novPrev)) novPrev[area] = novVisto()[area] || '';
  const nuevas = l.filter(x => x.visto > novPrev[area]).length, hoy = hoyISO();
  const dias = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
  const falta = f => { const d = dias(hoy, f), m = Math.round(d / 30.4); return d < 31 ? `en ${d} días` : m === 1 ? 'en 1 mes' : `en ${m} meses`; };
  const hace = v => { const d = dias(v, hoy); return d <= 0 ? 'hoy' : d === 1 ? 'ayer' : `hace ${d} días`; };
  const grupos = []; l.slice(0, 40).forEach(x => { const h = hace(x.visto), g = grupos.find(y => y[0] === h); if (g) g[1].push(x); else grupos.push([h, [x]]); });
  const fila = x => { const sub = [muniCorto(x.municipio), hastaTxt(x.f), x.a || (x.s && x.s.id.startsWith('rv-')) ? '📰 ayuntamiento' : ''].filter(Boolean).join(' · ');
    // (v91) Con foto o cartel del evento (agendas: su imagen; avisos: la de la noticia), a la derecha como en un banner pequeño.
    const foto = x.s ? fotoSrc(x.s.id, true) : (x.a.id && MINIS.has(x.a.id) ? `fotos/ev/${miniNombre(x.a.id)}.webp` : (apoyoDe({ ...x.a, tipo: 'evento', municipio: x.municipio }) || {}).mini || ''); // (v118) siempre la miniatura
    // (v103) Foto (o recuadro vacío) con el dibujo de su categoría diminuto abajo a la derecha, como en la lista.
    const sello = catSello(x.s || x.a);
    const dentro = `${hojaHTML(x.f)}<span class="hoja-tx"><b>${esc(x.nombre)}</b><small>${esc(sub)}</small></span><span class="hoja-foto">${foto ? `<img src="${esc(foto)}" alt="" loading="lazy" onerror="this.remove()">` : ''}</span><span class="cat-esquina">${sello}</span>`;
    return `<div class="hoja-fila nov ${x.visto > novPrev[area] ? 'sin-ver' : ''}">${x.s ? `<button class="hoja-toque" data-irficha="${esc(x.s.id)}">${dentro}</button>` : `<a class="hoja-toque" href="${esc(x.url)}" target="_blank" rel="noopener">${dentro}</a>`}</div>`; };
  return `<details class="novedades" data-novcaja ${load('esc.novabierta', false) ? 'open' : ''}><summary class="nuevo-ban" aria-label="Nuevo en la agenda: ${l.length}${nuevas ? `, ${nuevas} sin ver` : ''}"><span>¡Nuevo!</span>${nuevas ? '<i class="nuevo-pto"></i>' : ''}<b class="pegatina" aria-hidden="true"><em>${l.length}</em>${area === 'teatro' ? (l.length === 1 ? 'obra' : 'obras') : (l.length === 1 ? 'plan' : 'planes')}</b></summary>
    ${grupos.map(([h, xs]) => `<div class="hoja-grupo">Anunciado ${esc(h)}</div>${xs.map(fila).join('')}`).join('')}
    <p class="muted mini-nota">Lo que las agendas y los ayuntamientos han publicado en los últimos 7 días y aún no ha empezado. Toca uno para ver su ficha y las entradas.</p></details>`;
}
document.addEventListener('toggle', e => { if (e.target.dataset && 'novcaja' in e.target.dataset) save('esc.novabierta', e.target.open); }, true); // (v62) cerrado por defecto: arriba del todo no tapa lo demás
// Al abrir la pestaña, lo de hoy queda visto (el contador se apaga; lo nuevo sigue resaltado hasta salir).
function novMarcarVisto(area) { const v = novVisto(); if (v[area] !== hoyISO()) { v[area] = hoyISO(); save('esc.novvisto', v); } }

// ---------- 📰 Por revisar (v49): avisos de las webs de 6 ayuntamientos (data/revision.json, cada mañana) ----------
// Nada entra solo: alguien del grupo (o tú, sin grupo) lo añade o lo descarta. Con fecha → a Eventos con ⚠️ VERIFICAR;
// sin fecha → «📰 Anunciados sin fecha». Con grupo: grupos/{gid}/revision/{id} = { estado: 'si'|'no', uid, actualizado }.
let REVISION = null;
// (v77) Ofertas de empleo y similares no son eventos (el lector ya las quita; esto vale para los datos ya leídos).
const REV_NO = /busca[n]? (personal|trabajador)|ofertas? de (trabajo|empleo)|selecci[oó]n de personal|vacantes?|puestos? de trabajo|entrevistas de trabajo|exposici[oó]n p[uú]blica del|expediente|cuenta general|informaci[oó]n p[uú]blica/i; // (v136) trámites que no son planes
function cargarRevision(d) { REVISION = d ? { ...d, avisos: (d.avisos || []).filter(a => !REV_NO.test(a.titulo)) } : d; aplicarRevision(); }
const revEstado = id => { const g = typeof enGrupo === 'function' && enGrupo(); const r = g ? (NUBE.revision || {})[id] : load('esc.revision', {})[id]; return r ? (r.estado || r) : ''; };
function aplicarRevision() {
  if (!REVISION) return;
  const centro = m => (typeof BASE !== 'undefined' ? BASE : []).find(s => s.municipio === m && s.tipo === 'pueblo') || {};
  // (v94) Ya no hay bandeja «Por revisar»: todo aviso con fecha entra como evento (con VERIFICAR); si no interesa, ✖️ No.
  const ok = (REVISION.avisos || []).filter(a => a.desde && revEstado(a.id) !== 'no');
  cargarAgenda({ eventos: ok.map(a => { const c = centro(a.municipio), exacto = isFinite(a.lat) && a.lat !== null;
    return { id: a.id, nombre: a.titulo, desde: a.desde, hasta: a.hasta || a.desde, lugar: a.lugar, municipio: a.municipio, categoria: a.categoria || 'otros',
      extracto: a.extracto, foto: a.foto, url: a.url, lat: exacto ? a.lat : c.lat, lon: exacto ? a.lon : c.lon, aprox: !exacto, visto: a.visto || '',
      fuente: 'Web del Ayuntamiento de ' + a.municipio.replace('San Cristóbal de ', ''), verificar: 'Leído de la web del ayuntamiento: confirma fecha y programa' }; }) }, 'ayto');
}
// (v138) 📰 Anunciados sin fecha: avisos sin día claro que suenan a plan (no crónicas ni obras), leídos hace ≤ 45 días.
const SF_SI = /festival|concierto|bel[eé]n|jornadas?|taller|programaci[oó]n|encuentro|exposici[oó]n|muestra|abre sus puertas|feria|mercad|ruta|excursi|visita|teatro|cine/i;
const SF_NO = /homenaj|alumbrado|parque|envejecimiento|comercio|comercial|ceip|colegio|reivindica|preg[oó]n|balance|asfalt|obras? /i;
const SF_PASADO = /el pasado|fue (el|la) protagonista|se convirti[oó]|se celebr[oó]|cerr[oó] |clausur/i;
function sinFechaLista() {
  if (!REVISION) return [];
  const lim = isoMas(hoyISO(), -45);
  return (REVISION.avisos || []).filter(a => !a.desde && revEstado(a.id) !== 'no' && (!a.visto || a.visto >= lim)
    && SF_SI.test(a.titulo + ' ' + (a.extracto || '')) && !SF_NO.test(a.titulo) && !SF_PASADO.test(a.extracto || ''));
}
function sinFechaHTML() {
  const l = sinFechaLista().filter(a => !nuevo() || pasaFav({ municipio: a.municipio })); if (!l.length) return '';
  return `<details class="sinfecha" data-sinfecha ${load('esc.sfabierta', false) ? 'open' : ''}><summary>📰 Anunciados sin fecha <small>${l.length} aviso${l.length === 1 ? '' : 's'} de ayuntamientos</small></summary>
    <p class="muted">Lo anuncian, pero sin un día claro: mira la fecha en su web. ✖️ lo quita de aquí${typeof enGrupo === 'function' && enGrupo() ? ' para todo el grupo' : ''}.</p>
    ${l.map(a => `<div class="sf-item"><a href="${esc(a.url)}" target="_blank" rel="noopener"><small>${esc(a.municipio.replace('San Cristóbal de ', ''))}</small><b>${esc(a.titulo)}</b>${a.extracto && !/^Ayuntamiento de/.test(a.extracto) ? `<span>${esc(a.extracto.slice(0, 140))}${a.extracto.length > 140 ? '…' : ''}</span>` : ''}</a><button class="sf-no" data-sfno="${esc(a.id)}" aria-label="Quitar: ${esc(a.titulo)}">✖️</button></div>`).join('')}
  </details>`;
}
document.addEventListener('toggle', e => { if (e.target.dataset && 'sinfecha' in e.target.dataset) save('esc.sfabierta', e.target.open); }, true);
document.addEventListener('click', e => { const b = e.target.closest('[data-sfno]'); if (!b) return; const id = b.dataset.sfno;
  if (typeof enGrupo === 'function' && enGrupo()) {
    NUBE.revision = { ...(NUBE.revision || {}), [id]: { estado: 'no', uid: NUBE.user.uid, actualizado: Date.now() } };
    NUBE.db.collection('grupos').doc(NUBE.grupo.id).collection('revision').doc(id).set({ estado: 'no', uid: NUBE.user.uid, actualizado: Date.now() }).catch(() => {});
  } else { const r = load('esc.revision', {}); r[id] = 'no'; save('esc.revision', r); }
  render(); });
function seguirRevision(gid) {
  if (NUBE.offRevision) NUBE.offRevision();
  NUBE.offRevision = NUBE.db.collection('grupos').doc(gid).collection('revision').onSnapshot(q => {
    const r = {}; q.forEach(d => { const v = d.data(); if (v && v.estado) r[d.id] = v; });
    NUBE.revision = r; aplicarRevision(); mezclarSitios(); refrescarVista();
  }, () => {});
}
