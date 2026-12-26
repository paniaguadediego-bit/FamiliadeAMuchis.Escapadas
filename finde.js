'use strict';
// 🏠 Planes (antes «Este finde»): tiempo en 6 zonas (Open-Meteo) y «más cerca de mí».
// La ubicación del móvil se pide solo al ordenar por cercanía y se queda en memoria: no se guarda en ningún sitio.

const K_TIEMPO = 'esc.tiempo16h'; // 6 zonas, 16 días

// ---------- zonas ----------
// Seis zonas con tiempo muy distinto (elegidas por el usuario). El orden es el de la tabla.
const ZONAS = {
  // `lugar`: el sitio desde donde se pide la previsión (lo que se enseña en el Tiempo). (v41) El Sur pasa de Arona casco
  // (≈ 600 m de altura) a Los Cristianos, en la costa.
  oeste: { ic: '🌅', nom: 'Oeste', lugar: 'Playa San Juan', punto: [28.19, -16.80] },
  sur: { ic: '🏝️', nom: 'Sur', lugar: 'Los Cristianos', punto: [28.05, -16.717] },
  este: { ic: '⚓', nom: 'Este', lugar: 'Santa Cruz', punto: [28.44, -16.29] },
  laguna: { ic: '🏛️', nom: 'La Laguna', lugar: 'La Laguna', punto: [28.487, -16.316] },
  norte: { ic: '🌿', nom: 'Norte', lugar: 'La Orotava', punto: [28.39, -16.52] },
  teide: { ic: '🌋', nom: 'Teide y alrededores', lugar: 'Las Cañadas', punto: [28.22, -16.63] }
};
const TEIDE = [28.2724, -16.6425];
const ZONA_MUNI = {
  oeste: ['Santiago del Teide', 'Guía de Isora'],
  sur: ['Adeje', 'Arona', 'San Miguel de Abona', 'Granadilla de Abona', 'Vilaflor de Chasna', 'Arico', 'Fasnia'],
  este: ['Güímar', 'Arafo', 'Candelaria', 'Santa Cruz de Tenerife', 'El Rosario'],
  laguna: ['San Cristóbal de La Laguna', 'Tegueste']
};
function kmEntre([a, b], [c, d]) {
  const R = 6371, r = x => x * Math.PI / 180, dl = r(c - a), dg = r(d - b);
  const h = Math.sin(dl / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(dg / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
function zonaDe(s) {
  if (!s.municipio && (!isFinite(s.lat) || s.lat === null)) return '';
  // Teide y alrededores: Las Cañadas (cerca del pico, sin la ladera norte) y la parte alta de La Orotava (Cumbre Dorsal).
  if ((kmEntre([s.lat, s.lon], TEIDE) < 11 && s.lat < 28.33) || (s.municipio === 'La Orotava' && s.lat < 28.35)) return 'teide';
  if (s.municipio === 'Santa Cruz de Tenerife' && s.lat > 28.53) return 'norte'; // costa norte y cumbres de Anaga
  if (s.municipio === 'El Rosario' && s.lat > 28.43) return 'laguna';           // La Esperanza
  for (const [z, ms] of Object.entries(ZONA_MUNI)) if (ms.includes(s.municipio)) return z;
  return 'norte';
}

// ---------- dónde estoy (solo en memoria, para «📍 Más cerca de mí») ----------
let aqui = null, aquiPidiendo = false;
try { localStorage.removeItem('esc.casa'); localStorage.removeItem('esc.sorp'); } catch {} // «Mi casa» ya no existe: se borra lo que quedara guardado
const casa = () => aqui;
function distCasa(s) { return aqui && isFinite(s.lat) && s.lat !== null ? kmEntre(aqui, [s.lat, s.lon]) : null; }
const fmtKm = km => km < 1 ? 'menos de 1 km' : Math.round(km) + ' km';
const distTxt = s => { const k = distCasa(s); return k == null ? '' : `📍 a ${fmtKm(k)} de ti`; };
function pedirAqui(siFalla) {
  if (aqui || aquiPidiendo) return; if (!navigator.geolocation) { alert('Este móvil no da la ubicación.'); if (siFalla) siFalla(); return; }
  aquiPidiendo = true;
  navigator.geolocation.getCurrentPosition(p => { aquiPidiendo = false; aqui = [p.coords.latitude, p.coords.longitude]; render(); },
    () => { aquiPidiendo = false; alert('No se pudo saber dónde estás (activa la ubicación).'); if (siFalla) siFalla(); }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 300000 });
}

// ---------- tiempo (Open-Meteo, sin clave) ----------
const WMO = [[0, '☀️', 'Despejado'], [1, '🌤️', 'Poco nuboso'], [2, '⛅', 'Nubes y claros'], [3, '☁️', 'Nublado'],
  [48, '🌫️', 'Niebla'], [57, '🌦️', 'Llovizna'], [67, '🌧️', 'Lluvia'], [77, '🌨️', 'Nieve'], [82, '🌦️', 'Chubascos'],
  [86, '🌨️', 'Chubascos de nieve'], [99, '⛈️', 'Tormenta']];
const cielo = c => (WMO.find(([n]) => c <= n) || WMO[WMO.length - 1]).slice(1);
// Se lee de localStorage la primera vez que hace falta (finde.js se carga antes que app.js, que trae load/save).
let tiempo, tiempoPidiendo = false, tiempoFallo = 0; // cuándo falló: no se insiste hasta pasados 5 min (v197)
const leerTiempo = () => { if (tiempo === undefined) tiempo = load(K_TIEMPO, null); return tiempo; };
async function pedirTiempo() {
  if (tiempoPidiendo || !navigator.onLine || Date.now() - tiempoFallo < 3e5) return;
  leerTiempo();
  if (tiempo && tiempo.h && Date.now() - tiempo.t < 3 * 3600e3) return; // como mucho cada 3 h
  tiempoPidiendo = true;
  try {
    const zs = Object.keys(ZONAS), la = zs.map(z => ZONAS[z].punto[0]).join(','), lo = zs.map(z => ZONAS[z].punto[1]).join(',');
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${la}&longitude=${lo}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,precipitation_sum,sunrise,sunset&hourly=weather_code,temperature_2m,precipitation_probability,wind_speed_10m&timezone=Atlantic%2FCanary&forecast_days=16`, { cache: 'no-store' });
    if (!r.ok) throw r.status;
    const d = await r.json(), arr = Array.isArray(d) ? d : [d];
    const porZona = {}, porHoras = {}, reloj = v => { const m = /T(\d\d):(\d\d)/.exec(v || ''); return m ? +m[1] + m[2] / 60 : undefined; };
    zs.forEach((z, i) => {
      const x = arr[i] && arr[i].daily; if (!x) return;
      porZona[z] = {}; x.time.forEach((f, j) => { porZona[z][f] = { c: x.weather_code[j], max: x.temperature_2m_max[j], min: x.temperature_2m_min[j], p: x.precipitation_probability_max[j], v: x.wind_speed_10m_max[j], mm: (x.precipitation_sum || [])[j] || 0, sale: reloj((x.sunrise || [])[j]), pone: reloj((x.sunset || [])[j]) }; });
      // La tarde (14 a 20 h) de cada día, con la previsión por horas: se guarda como «AAAA-MM-DDT» (viernes y vísperas de festivo).
      const h = arr[i].hourly; if (!h) return;
      // (v178) Hora a hora, solo los 5 primeros días: [temperatura, cielo, % de lluvia].
      const hs = porHoras[z] = {};
      h.time.slice(0, 120).forEach((t, j) => { (hs[t.slice(0, 10)] = hs[t.slice(0, 10)] || [])[+t.slice(11, 13)] = [Math.round(h.temperature_2m[j] * 10) / 10, h.weather_code[j] ?? 0, h.precipitation_probability[j] ?? 0]; });
      const tardes = {};
      h.time.forEach((t, j) => { const f = t.slice(0, 10), hora = +t.slice(11, 13); if (hora < 14 || hora > 20) return;
        const a = tardes[f] = tardes[f] || { c: 0, max: -99, min: 99, p: 0, v: 0 };
        a.c = Math.max(a.c, h.weather_code[j] ?? 0); a.max = Math.max(a.max, h.temperature_2m[j]); a.min = Math.min(a.min, h.temperature_2m[j]);
        a.p = Math.max(a.p, h.precipitation_probability[j] ?? 0); a.v = Math.max(a.v, h.wind_speed_10m[j] ?? 0); });
      for (const [f, a] of Object.entries(tardes)) porZona[z][f + 'T'] = a;
    });
    if (!Object.keys(porZona).length) throw 0;
    { tiempoFallo = 0; tiempo = { t: Date.now(), z: porZona, h: porHoras }; save(K_TIEMPO, tiempo); if (tab === 'finde' || tab === 'tiempo') render(); }
  } catch { tiempoFallo = Date.now(); if (tab === 'tiempo' && !tiempo) setTimeout(render); }
  tiempoPidiendo = false;
}
document.addEventListener('click', e => { if (e.target.closest('[data-tiempootra]')) { tiempoFallo = 0; pedirTiempo(); render(); } });
const tiempoDe = (z, f) => { const t = leerTiempo(); return (t && t.z[z] && t.z[z][f]) || null; };
// ¿Se puede ir a algo así ese día con ese tiempo?
function tiempoVale(s, f) {
  const t = tiempoDe(zonaDe(s), f); if (!t) return { ok: true, nota: '' };
  const lluvia = t.p >= 50 || (t.c >= 51 && t.c !== 3), nieve = (t.c >= 71 && t.c <= 77) || t.c === 85 || t.c === 86;
  if (s.tipo === 'museo') return { ok: true, nota: lluvia ? 'bajo techo ☂️' : '' };
  if (zonaDe(s) === 'teide' && (nieve || t.v >= 60)) return { ok: false };
  if (s.tipo === 'playa') { const ok = t.c <= 2 && t.p < 30 && t.max >= 21;
    return { ok, nota: `${cielo(t.c)[0]} ${Math.round(t.max)}°`, por: ok || lluvia ? '' : t.max < 21 ? `Fresco para playa (${Math.round(t.max)}°)` : 'Poco sol para playa' }; }
  if (lluvia) return { ok: false };
  if (s.tipo === 'sendero' && t.v >= 50) return { ok: false };
  return { ok: true, nota: `${cielo(t.c)[0]} ${Math.round(t.max)}°` };
}

// ---------- fechas del finde ----------
function diasFinde() {
  const d = new Date(), dia = d.getDay();
  const sab = new Date(d); sab.setDate(d.getDate() + (dia === 0 ? -1 : 6 - dia));
  const dom = new Date(sab); dom.setDate(sab.getDate() + 1);
  const iso = x => new Date(x.getTime() - x.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  return [[iso(sab), 'Sábado'], [iso(dom), 'Domingo']].filter(([f]) => f >= hoyISO());
}
// Findes con previsión (Open-Meteo da 16 días): este, el que viene y, a veces, el siguiente.
let findeTiempo = 0; // cuál se ve en la tabla de Este finde
function findesConTiempo() {
  const t = leerTiempo(); if (!t) return [];
  const sab0 = (diasFinde()[0] || [hoyISO()])[0], dSab = new Date(sab0 + 'T12:00'); if (dSab.getDay() === 0) dSab.setDate(dSab.getDate() - 1);
  const iso = x => new Date(x.getTime() - x.getTimezoneOffset() * 6e4).toISOString().slice(0, 10), r = [];
  for (let i = 0; i < 3; i++) {
    const a = new Date(dSab); a.setDate(dSab.getDate() + 7 * i); const b = new Date(a); b.setDate(a.getDate() + 1); const v = new Date(a); v.setDate(a.getDate() - 1);
    const ahora = new Date(), tardeYa = iso(v) < hoyISO() || (iso(v) === hoyISO() && ahora.getHours() >= 20);
    const dias = [[iso(v) + 'T', 'Viernes tarde'], [iso(a), 'Sábado'], [iso(b), 'Domingo']].filter(([f]) => (f.endsWith('T') ? !tardeYa : f >= hoyISO()) && tiempoDe('norte', f));
    if (dias.length) r.push({ sab: iso(a), dias, nom: i === 0 ? 'Este finde' : i === 1 ? 'El que viene' : 'En 2 semanas' });
  }
  return r;
}
function tiempoHTML() {
  if (!leerTiempo()) return `<div class="card muted">${navigator.onLine ? tiempoFallo ? 'La web del tiempo no responde ahora mismo. <button data-tiempootra>Probar otra vez</button>' : '⏳ Buscando el tiempo…' : 'Sin conexión: el tiempo saldrá cuando vuelva internet.'}</div>`;
  const fs = findesConTiempo(); if (!fs.length) return '<div class="card muted">Sin previsión para el finde todavía.</div>';
  if (findeTiempo >= fs.length) findeTiempo = 0;
  const F = fs[findeTiempo], dias = F.dias;
  const filas = (typeof zonasOrden === 'function' ? zonasOrden() : Object.entries(ZONAS)).map(([z, Z]) => `<tr><th>${Z.ic} ${Z.lugar}</th>${dias.map(([f]) => {
    const t = tiempoDe(z, f); if (!t) return '<td class="muted">—</td>';
    const [ic, txt] = cielo(t.c);
    return `<td title="${esc(txt)}"><span class="t-ic">${ic}</span> <b>${Math.round(t.max)}°</b><span class="muted">/${Math.round(t.min)}°</span>${t.p >= 20 ? `<div class="t-p">💧 ${t.p}%</div>` : ''}${t.v >= 40 ? `<div class="t-p">💨 ${Math.round(t.v)} km/h</div>` : ''}</td>`; }).join('')}</tr>`).join('');
  const hace = Math.round((Date.now() - tiempo.t) / 3600e3), lejos = findeTiempo > 0;
  return `<div class="card tiempo">${fs.length > 1 ? `<div class="chips t-findes">${fs.map((x, i) => `<button class="chip ${i === findeTiempo ? 'on' : ''}" data-findetiempo="${i}">${esc(x.nom)} <small>${+x.sab.slice(8)}</small></button>`).join('')}</div>` : ''}
    <table><thead><tr><th></th>${dias.map(([f, n]) => `<th>${n.replace(' tarde', '<br><small>tarde</small>')} ${+f.slice(8, 10)}</th>`).join('')}</tr></thead><tbody>${filas}</tbody></table>
    <div class="muted t-pie">${lejos ? '⚠️ Previsión a más de una semana: puede cambiar · ' : ''}Open-Meteo · ${hace < 1 ? 'actualizado hace poco' : `de hace ${hace} h`}</div></div>`;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-findetiempo]'); if (b) { findeTiempo = +b.dataset.findetiempo; render(); } });

// ---------- 🌤️ pestaña Tiempo ----------
// (v178, pedido del usuario: «como lo tenemos montado en LV») Arriba, las seis zonas con el tiempo de hoy; la elegida, en una escena en pixel
// art (escena.js) y por horas hoy, mañana y pasado. Abajo, el resto de sus días y la tabla del finde, que compara las seis.
let tZona = null;
const zonaT = () => tZona || zonaPortada();
// Bloques de 2 h, de 8 a 24: el peor cielo, la más alta y la lluvia.
function bloquesT(z, f, hoy) {
  const hs = horasDe(z, f), r = [], ya = new Date().getHours();
  for (let d = 8; d < 24; d += 2) { const l = hs.filter(x => x.hora >= d && x.hora < d + 2); if (l.length) r.push({ d, c: Math.max(...l.map(x => x.codigo)), t: Math.round(Math.max(...l.map(x => x.temp))), p: Math.max(...l.map(x => x.lluvia)), ya: hoy && d + 2 <= ya }); }
  return r;
}
const lluviaT = x => x.mm >= .2 ? `☔ ${x.mm.toFixed(1).replace('.', ',')} mm · ${x.mm < 1 ? 'poca' : x.mm < 5 ? 'algo' : x.mm < 15 ? 'bastante' : 'mucha'}` : x.p >= 25 ? `☔ ${x.p} %` : '';
const gradosT = x => `<span class="td-g"><b>${Math.round(x.max)}°</b> / ${Math.round(x.min)}°</span>`;
function diaTiempoHTML(z, f, i) {
  const x = tiempoDe(z, f), [ic, tx] = cielo(x.c), ll = lluviaT(x);
  return `<section class="card td"><h3>${['Hoy', 'Mañana', 'Pasado mañana'][i]} · ${esc(new Date(f + 'T12:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'short' }).replace(',', '').replace('.', ''))}</h3>
    <p class="td-l"><span class="td-ic">${ic}</span><span>${esc(tx)}</span>${gradosT(x)}</p>${ll || x.v >= 40 ? `<p class="td-a">${[ll, x.v >= 40 ? `💨 viento de ${Math.round(x.v)} km/h` : ''].filter(Boolean).join(' · ')}</p>` : ''}
    <div class="td-h">${bloquesT(z, f, i === 0).map(b => `<div class="${b.ya ? 'ya' : ''}"><small>${b.d}h</small><span>${cielo(b.c)[0]}</span><b>${b.t}°</b>${b.p >= 25 ? `<em>${b.p}%</em>` : ''}</div>`).join('')}</div></section>`;
}
function viewTiempo() {
  pedirTiempo();
  const volver = '<button class="enlace volver-mas" data-tab="finde">‹ Planes</button>', hoy = hoyISO(), z = zonaT();
  if (!leerTiempo()) return volver + tiempoHTML();
  const dias = Array.from({ length: 10 }, (_, i) => masDias(hoy, i)).filter(f => tiempoDe(z, f)), conHoras = dias.filter(f => horasDe(z, f).length).slice(0, 3), resto = dias.filter(f => !conHoras.includes(f)).slice(0, 5);
  return `${volver}<div class="t-zonas" role="group" aria-label="Zona">${zonasOrden().map(([k, Z]) => { const x = tiempoDe(k, hoy); return `<button data-tzona="${k}" aria-pressed="${k === z}" class="${k === z ? 'on' : ''}"><span>${esc(Z.lugar)}</span><b>${x ? `${cielo(x.c)[0]} ${Math.round(x.max)}°` : '—'}</b></button>`; }).join('')}</div>
    ${escenaHTML(z)}${conHoras.map((f, i) => diaTiempoHTML(z, f, Math.round((new Date(f + 'T12:00') - new Date(hoy + 'T12:00')) / 864e5))).join('')}
    ${resto.length ? `<div class="card td-r">${resto.map(f => { const x = tiempoDe(z, f), [ic, tx] = cielo(x.c); return `<div><span class="td-d">${esc(new Date(f + 'T12:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric' }))}</span><span class="td-ic">${ic}</span><span class="td-tx">${esc(tx)}${x.p >= 25 ? ` · ${x.p}%` : ''}</span>${gradosT(x)}</div>`; }).join('')}</div>` : ''}
    <h2>🌤️ El fin de semana, zona a zona</h2>${tiempoHTML()}
    <p class="muted">Previsión de Open-Meteo, a la hora de Canarias. En la montaña y en el norte el tiempo cambia rápido: miradlo otra vez antes de salir.</p>`;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-tzona]'); if (b) { tZona = b.dataset.tzona; render(); } });


// (v117, pedido del usuario) Portada: solo el saludo con tu nombre y 📖 la palabra canaria de la semana (Academia Canaria de la
// Lengua, palabras.js); al tocarla se despliega su definición. Del resto queda la foto de fondo (con su crédito al abrir).
let palabraAbierta = false;
function palabraSemana() {
  // (v118) Cada palabra lleva su lunes (5 para lo que queda de 2026 y 52 para 2027); después se repiten las 52 de 2027.
  if (typeof PALABRAS === 'undefined' || !PALABRAS.length) return null;
  const hoy = new Date(hoyISO() + 'T12:00'), l = new Date(hoy); l.setDate(hoy.getDate() - (hoy.getDay() + 6) % 7);
  const lunes = `${l.getFullYear()}-${String(l.getMonth() + 1).padStart(2, '0')}-${String(l.getDate()).padStart(2, '0')}`;
  const fija = PALABRAS.find(p => p.lunes === lunes); if (fija) return fija;
  const ciclo = PALABRAS.filter(p => !p.extra); if (!ciclo.length) return PALABRAS[0];
  const n = Math.round((l - new Date('2027-01-04T12:00')) / (7 * 864e5)); // semanas desde el primer lunes de 2027: igual para todos
  return ciclo[((n % ciclo.length) + ciclo.length) % ciclo.length];
}
// (v154, elegido por el usuario) Portada «de un vistazo»: la foto de la isla (tocarla abre la ficha de ese sitio), la fecha, el tiempo de
// tu zona favorita y tres botones: lo de hoy, lo del finde y el próximo plan del grupo. Debajo, la palabra canaria.
// La zona del casco de tu municipio, no `zonaMuni` (que para La Orotava da Teide, donde están casi todos sus sitios).
const zonaPortada = () => { const f = favs(), m = [...f.munis][0], a = !m && [...f.areas].find(k => ZONAS[k]), n = m || [...f.enArea][0];
  return a || (n ? (Object.entries(ZONA_MUNI).find(([, ms]) => ms.includes(n)) || ['norte'])[0] : 'este'); };
function portadaBotones() {
  const n = v => listaEventos(v).corta.length, bot = (at, ic, b, tx, et) => `<button ${at} aria-label="${esc(et || `${b} ${tx}`)}"><i aria-hidden="true">${ic}</i><b>${esc(b)}</b><small>${esc(tx)}</small></button>`;
  const h = n('hoy'), f = n('finde'), g = typeof enGrupo === 'function' && enGrupo();
  const p = g && proximosPlanes().sort((a, b) => diaPlan(a).localeCompare(diaPlan(b)))[0];
  let plan = bot('data-tab="grupo"', '👥', 'Grupo', 'crear o entrar');
  if (g && !p) plan = bot(`data-plan="abrir"`, '🙋', 'Proponer', 'un plan');
  if (p) { const d = diaPlan(p), hoy = hoyISO(), s = p.sitioId && sitio(p.sitioId), van = (p.apuntados || []).length;
    const cuando = enVotacion(p) ? 'Votar' : d <= hoy ? 'Hoy' : d === masDias(hoy, 1) ? 'Mañana' : d < masDias(hoy, 7) ? nomDia(d) : new Date(d + 'T12:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }).replace('.', '');
    plan = bot(`data-verplan="${esc(p.id)}" aria-haspopup="dialog"`, enVotacion(p) ? '🗳️' : '🙋', cuando, s ? s.nombre : p.destino || 'Plan', `Próximo plan: ${s ? s.nombre : p.destino || 'Plan'}, ${cuando}, ${van === 1 ? 'va 1' : `van ${van}`}`); }
  return `<div class="portada-bot">${bot('data-pverev="hoy"', '📅', String(h), h === 1 ? 'evento hoy' : 'eventos hoy')}${bot('data-pverev="finde"', '🎠', String(f), 'este finde')}${plan}</div>`;
}
function portadaHTML() {
  const g = typeof enGrupo === 'function' && enGrupo(), hora = new Date().getHours();
  const saludo = hora < 13 ? 'Buenos días' : hora < 21 ? 'Buenas tardes' : 'Buenas noches';
  const nombre = g && NUBE.perfil && NUBE.perfil.nombre ? ', ' + NUBE.perfil.nombre.split(' ')[0] : '';
  const fecha = new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }), z = zonaPortada(), t = tiempoDe(z, hoyISO());
  // (v60) Pase de fotos de la isla en fundido (Wikimedia Commons, las de sus fichas). (v159) Solo se enseña la que ya ha cargado.
  if (portadaId !== PF_BASE && !PF_OK.has(portadaId)) portadaId = PF_BASE;
  const s0 = sitio(portadaId), fotos = pfImg(portadaId, true);
  return portadaNuevaHTML({ saludo: saludo + nombre, fecha: mayus(fecha), z, t, s0, fotos });
}
function palabraHTML() {
  const w = palabraSemana(); if (!w) return '';
  return `<div class="palabra-c"><button data-palabra aria-expanded="${palabraAbierta}"><span>📖 Palabra canaria de la semana: <b>${esc(w.lema)}</b></span> <span class="palabra-fl">${palabraAbierta ? '▴' : '▾'}</span></button>
    ${palabraAbierta ? `<div class="palabra-def">${w.d.map((x, i) => `<p>${w.d.length > 1 ? `<b>${i + 1}.</b> ` : ''}${esc(x.t)}${x.ej ? ` <i>${esc(x.ej)}</i>` : ''}</p>`).join('')}
      <p class="muted">Cambia cada lunes.</p><a class="palabra-pie" href="${esc(w.url)}" target="_blank" rel="noopener">📚 Academia Canaria de la Lengua</a></div>` : ''}</div>`;
}
document.addEventListener('click', e => {
  const v = e.target.closest('[data-pverev]'); if (v) {
    evPorDia(v.dataset.pverev);
    evCerca = false; evFoco = null; ir('eventos'); return; }
  const b = e.target.closest('[data-palabra]'); if (!b) return; palabraAbierta = !palabraAbierta;
  const n = document.createElement('div'); n.innerHTML = palabraHTML(); b.closest('.palabra-c').replaceWith(n.firstElementChild); document.querySelector('[data-palabra]').focus({ preventScroll: true }); });
// Vistas de la isla para el pase de la portada (todas con foto en data/fotos.json); el orden se baraja en cada visita.
const PORTADA_FOTOS = ['roques-garcia', 'los-gigantes', 'masca', 'benijo', 'garachico-caleton', 'teresitas', 'taganana', 'punta-teno', 'el-medano', 'teide']
  .map(id => [id, Math.random()]).sort((a, b) => a[1] - b[1]).map(([id]) => id);
// (v159) El Médano va dentro de la app (fotos/portada.webp, Berthold Werner, dominio público): la portada nunca se queda sin foto. Las demás
// se piden de una en una y entran cuando ya han cargado; la que falla (Wikimedia frena si se le piden muchas) se salta 10 minutos.
const PF_BASE = 'el-medano', PF_OK = new Set([PF_BASE]), PF_MAL = new Map();
let portadaId = PF_BASE, portadaT = 0, pfVista = false;
const pfImg = (id, on) => `<img class="portada-foto pf ${on ? 'on' : ''}" data-pf="${esc(id)}" src="${esc(id === PF_BASE ? './fotos/portada.webp' : fotoSrc(id))}" alt="" onload="pfCarga(this)" onerror="pfFalla(this)">`;
function pfSig() {
  const l = PORTADA_FOTOS.filter(id => id === PF_BASE || (sitio(id) && fotoSrc(id) && !(Date.now() - PF_MAL.get(id) < 600000)));
  return l[(l.indexOf(portadaId) + 1) % l.length];
}
const pfEn = id => document.querySelector(`[data-pase] .pf[data-pf="${id}"]`);
function pfPide() { // pone en espera, sin enseñarla, la foto siguiente
  const c = document.querySelector('[data-pase]'), id = pfSig(); if (!c || id === portadaId || pfEn(id)) return;
  c.insertAdjacentHTML('afterbegin', pfImg(id));
}
function pfPon(id) {
  const c = document.querySelector('[data-pase]'), s = sitio(id); if (!c || !s || !pfEn(id)) return;
  const antes = portadaId; portadaId = id;
  c.querySelectorAll('.pf').forEach(x => { x.classList.toggle('on', x.dataset.pf === id); if (![id, antes].includes(x.dataset.pf)) x.remove(); });
  const n = c.querySelector('[data-pfnom]'); if (n) n.textContent = s.nombre;
  const b = c.querySelector('.pf-ir'); if (b) { b.dataset.irficha = id; b.setAttribute('aria-label', 'Ver ' + s.nombre); }
}
function pfCarga(img) { const id = img.dataset.pf; PF_OK.add(id); PF_MAL.delete(id); if (!pfVista && id !== PF_BASE) { pfVista = true; pfPon(id); } } // la primera entra en cuanto llega
function pfFalla(img) {
  const id = img.dataset.pf, on = img.classList.contains('on'); img.remove(); if (id === PF_BASE) return; PF_OK.delete(id); PF_MAL.set(id, Date.now());
  if (on) { const c = document.querySelector('[data-pase]'); if (c && !pfEn(PF_BASE)) c.insertAdjacentHTML('afterbegin', pfImg(PF_BASE)); pfPon(PF_BASE); }
  setTimeout(pfPide, 3000);
}
addEventListener('online', () => { PF_MAL.clear(); pfPide(); });
function moverPase() {
  clearInterval(portadaT); pfPide();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  portadaT = setInterval(() => {
    if (!document.querySelector('[data-pase]')) return clearInterval(portadaT);
    const id = pfSig(), x = pfEn(id); if (id === portadaId) return;
    if (x && x.complete && x.naturalWidth) { pfPon(id); pfPide(); }
    else if (!x) pfPide();
    else if ((x.dataset.n = +(x.dataset.n || 0) + 1) > 2) pfFalla(x); // más de 14 s sin llegar: a por otra
  }, 7000);
}
// (v81) «Con ganas de ir» (tuyas y del grupo) y el contador: se movió de Planes a Grupo, debajo del pasaporte (pedido del usuario).
function ganasHTML() {
  const quiero = SITIOS.filter(s => marca(s.id).estado === 'quiero');
  const grupoQuiere = typeof enGrupo === 'function' && enGrupo()
    ? SITIOS.filter(s => marca(s.id).estado !== 'fuimos' && marca(s.id).estado !== 'quiero' && otrosEn(s.id).quiero.length).slice(0, 6) : [];
  const ganas = [...quiero, ...grupoQuiere];
  return `<section class="pl-sec pl-ganas"><h2>🔖 Con ganas de ir</h2>
    ${ganas.length ? `<div class="ev-carrusel ganas">${ganas.map(s => `<div class="ev-tarjeta"><button class="ev-ban banner-plano" data-irficha="${esc(s.id)}" style="${varsMuni(s.municipio)}">${fotoImg(s.id, 'banner-foto')}
      <span class="banner-tx"><span class="banner-n"><span class="ev-cuenta c-idea">${marca(s.id).estado === 'quiero' ? '🔖 Tú' : `🔖 ${otrosEn(s.id).quiero.map(([u]) => iconoDe(perfilDe(u))).join('')}`}</span><b>${tipoIc(s.tipo)} ${esc(s.nombre)}</b><small>${esc(s.municipio)}</small></span></span></button></div>`).join('')}</div>`
      : '<p class="muted mini-nota">Todavía nada: en Explorar, toca «Quiero ir» en una ficha.</p>'}
    ${Object.values(load('esc.marcas', {})).some(m => m && m.estado) ? cuentaHTML() : ''}</section>`;
}
function viewFindeS5() {
  if (!SITIOS.length) return '<div class="vacio"><div class="grande">⏳</div>Cargando sitios…</div>';
  pedirTiempo(); // para el resumen del tiempo y la agenda
  // (v65) Cada sección en su panel, con una franja de color arriba: se nota al pasar de una a otra.
  const sec = (k, html) => html && html.trim() ? `<section class="pl-sec pl-${k}">${html}</section>` : '';
  return `<div class="planes">${portadaHTML()}${agendaHTML()}</div>`;
}
addEventListener('online', () => { if (typeof tab !== 'undefined' && (tab === 'finde')) { if (leerTiempo()) tiempo.t = 0; tiempoFallo = 0; pedirTiempo(); } });
