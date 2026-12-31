'use strict';
// 👥 Sitios del grupo: los que añadís vosotros (guachinches, restaurantes, rincones…), para todos los del grupo.
// grupos/{gid}/sitios/{id}: { nombre, tipo, municipio, lat, lon, desc, url, autor, creado, actualizado }.
// En la app son sitios como los del catálogo, con id «g-<id>», sin foto y con «👥 Añadido por …» como fuente.
// Solo quien lo añadió lo edita o lo borra. Se carga antes que app.js: nada de SITIOS/load al cargar.

let BASE = [];        // catálogo de data/sitios.json (lo rellena app.js)
let propioForm = null; // formulario abierto: { _id?, nombre, tipo, municipio, lat, lon, desc, url }

function mezclarSitios() {
  const propios = (NUBE.propios || []).map(d => ({
    id: 'g-' + d._id, _id: d._id, propio: true, autor: d.autor, nombre: d.nombre, tipo: d.tipo, municipio: d.municipio,
    lat: d.lat, lon: d.lon, desc: d.desc || '', url: d.url || '', fuente: 'Añadido por ' + perfilDe(d.autor).nombre,
    ...(d.tipo === 'evento' && d.desde ? { desde: d.desde, hasta: d.hasta || d.desde, cuando: { tipo: 'fechas', lista: [[d.desde, d.hasta || d.desde]] } } : {})
  }));
  SITIOS = [...BASE, ...(typeof AGENDA_SITIOS !== 'undefined' ? AGENDA_SITIOS : []), ...propios];
}
const colPropios = () => NUBE.db.collection('grupos').doc(NUBE.grupo.id).collection('sitios');
function seguirPropios(gid) {
  if (NUBE.offPropios) NUBE.offPropios();
  NUBE.offPropios = NUBE.db.collection('grupos').doc(gid).collection('sitios').onSnapshot(q => {
    NUBE.propios = q.docs.map(d => ({ _id: d.id, ...d.data() })).filter(d => d.nombre && isFinite(d.lat) && isFinite(d.lon));
    NUBE.propiosListos = true; mezclarSitios(); refrescarVista(); abrirEnlace(); // (v145) enlaces a sitios del grupo
  }, () => {});
}
function dejarPropios() { if (NUBE.offPropios) { NUBE.offPropios(); NUBE.offPropios = null; } NUBE.propios = []; NUBE.propiosListos = false; if (BASE.length) mezclarSitios(); }

// ---------- ubicación ----------
// Coordenadas de un enlace de Google Maps (…/@28.41,-16.54,17z · ?q=28.41,-16.54 · !3d28.41!4d-16.54) o «28.41, -16.54».
function coordsDeTexto(t) {
  t = String(t || ''); try { t = decodeURIComponent(t); } catch { t = t.replace(/%2C/gi, ',').replace(/%20/g, ' '); } // (v206) un «%» suelto no es un enlace mal copiado
  const pats = [/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/, /@(-?\d+\.\d+),\s*(-?\d+\.\d+)/, /[?&](?:q|ll|query|destination)=(-?\d+\.\d+),\s*(-?\d+\.\d+)/, /^\s*(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)\s*$/];
  for (const p of pats) { const m = t.match(p); if (m) { const la = +m[1], lo = +m[2]; if (la > 27 && la < 30 && lo > -19 && lo < -13) return [+la.toFixed(5), +lo.toFixed(5)]; } }
  return null;
}
// Municipio probable: el del sitio del catálogo más cercano.
function muniCercano(la, lo) {
  let mejor = null, d = 1e9;
  for (const s of BASE) { const k = kmEntre([la, lo], [s.lat, s.lon]); if (k < d) { d = k; mejor = s; } }
  return mejor ? mejor.municipio : MUNICIPIOS[0];
}
// (v174) El municipio sale de la ubicación, salvo que lo hayas elegido tú (`muniMano`): entonces manda el tuyo.
function ponerUbicacion(c) {
  if (!propioForm) return; // se canceló mientras llegaba la ubicación
  propioForm.lat = c[0]; propioForm.lon = c[1];
  if (!propioForm.muniMano || !propioForm.municipio) { propioForm.municipio = muniCercano(c[0], c[1]); propioForm.muniMano = false; propioForm.muniAuto = true; }
}

// ---------- formulario ----------
function propioFormHTML() {
  const f = propioForm, hay = isFinite(f.lat) && f.lat !== null, ev = f.tipo === 'evento', ej = ev ? 'Nombre (p. ej. Fiesta de San Roque)' : 'Nombre (p. ej. Guachinche El Lagar)', que = ev ? '¿De qué va? (hora, entradas, qué llevar…)' : '¿Qué tiene de bueno? (lo que pedir, cuándo abre…)'; // (v172) habla de lo que añades
  return `<div class="card propio-form" id="propio-form">
    <h3>${f._id ? '✏️ Editar' : '➕ Añadir'} ${ev ? 'un evento' : 'un sitio'}${f._id ? '' : ' al grupo'}</h3>
    <input id="pf-n" maxlength="80" aria-label="${ej}" placeholder="${ej}" value="${esc(f.nombre || '')}">
    <div class="row">
      <label class="orden-sel"><span class="vh">Tipo</span><select id="pf-t">${Object.entries(TIPOS).map(([k, [ic, n]]) => `<option value="${k}" ${f.tipo === k ? 'selected' : ''}>${ic} ${n}</option>`).join('')}</select></label>
      <label class="orden-sel"><span class="vh">Municipio</span><select id="pf-m">${f.municipio ? '' : '<option value="" selected>Elige municipio</option>'}${MUNICIPIOS.map(m => `<option ${f.municipio === m ? 'selected' : ''}>${esc(m)}</option>`).join('')}</select></label>
    </div>
    <div class="pf-ubi ${hay ? 'ok' : ''}">${hay ? `📍 ${f.lat.toFixed(4)}, ${f.lon.toFixed(4)} · <a href="https://www.google.com/maps/search/?api=1&query=${f.lat},${f.lon}" target="_blank" rel="noopener">comprobar</a>${f.muniAuto ? `<br>Municipio puesto por cercanía: ${esc(f.municipio)}. Si no es ese, cámbialo arriba.` : ''}` : '📍 Falta la ubicación: al ponerla, el municipio se rellena solo'}</div>
    <div class="acciones"><button class="sec mini" data-propio="gps">📍 Estoy aquí</button><button class="sec mini" data-propio="mapa">🗺️ Tocar en el mapa</button></div>
    <input id="pf-l" aria-label="Pega un enlace de Google Maps" placeholder="…o pega un enlace de Google Maps" autocomplete="off">
    ${f.tipo === 'evento' ? `<div class="row"><div style="flex:1"><label class="muted" for="pf-desde">Desde</label><input type="date" id="pf-desde" value="${esc(f.desde || '')}"></div><div style="flex:1"><label class="muted" for="pf-hasta">Hasta</label><input type="date" id="pf-hasta" value="${esc(f.hasta || '')}"></div></div>` : ''}
    <textarea id="pf-d" maxlength="600" aria-label="${que}" placeholder="${que}">${esc(f.desc || '')}</textarea>
    <input id="pf-u" maxlength="300" aria-label="Web o enlace (opcional)" placeholder="Web o enlace (opcional)" value="${esc(f.url || '')}">
    <div class="row"><button data-propio="guardar">💾 Guardar</button><button class="sec" data-propio="cerrar">Cancelar</button></div>
  </div>`;
}
// (v173) El formulario, siempre a la vista: justo debajo de la cabecera y en su pestaña (los eventos en Eventos; lo demás, en Explorar).
function verFormPropio(foco) {
  if (!propioForm) return;
  const suya = propioForm.tipo === 'evento' ? 'eventos' : 'sitios';
  if (document.getElementById('propio-form') && tab === suya) render(); else ir(suya);
  if (!document.getElementById('propio-form')) return;
  const n = foco && document.getElementById(foco); if (n) n.focus({ preventScroll: true });
  const h = document.querySelector('header'); fijarFicha('propio-form', (h ? h.offsetHeight : 0) + 10);
}
// En Sitios, arriba: el botón o el formulario.
function propioBotonHTML(tipo) {
  if (!enGrupo()) return '';
  if (propioForm) return (propioForm.tipo === 'evento') === (tipo === 'evento') ? propioFormHTML() : '';
  return tipo === 'evento' ? `<button class="sec anadir-propio" data-propio="nuevo" data-tipo="evento">➕ Añadir un evento que conozcáis</button>`
    : `<button class="sec anadir-propio" data-propio="nuevo">➕ Añadir un sitio (guachinche, restaurante, rincón…)</button>`;
}
// Lo escrito en el formulario se guarda en propioForm para no perderlo al repintar.
function leerForm() {
  if (!propioForm) return; const v = id => (document.getElementById(id) || {}).value;
  if (v('pf-n') !== undefined) { propioForm.nombre = v('pf-n'); propioForm.tipo = v('pf-t'); propioForm.municipio = v('pf-m'); propioForm.desc = v('pf-d'); propioForm.url = v('pf-u'); }
  if (v('pf-desde') !== undefined) { propioForm.desde = v('pf-desde'); propioForm.hasta = v('pf-hasta'); }
}
async function guardarPropio() {
  leerForm(); const f = propioForm, nombre = String(f.nombre || '').trim();
  if (!nombre) return alert('Ponle un nombre.');
  if (!isFinite(f.lat) || f.lat === null) return alert('Falta la ubicación: «Estoy aquí», tocar en el mapa o pegar un enlace de Google Maps.');
  if (f.tipo === 'evento' && !/^\d{4}-\d\d-\d\d$/.test(f.desde || '')) return alert('¿Cuándo es? Pon la fecha del evento.');
  const web = webDe(f.url);
  if (String(f.url || '').trim() && !web) return alert('El enlace no parece una web: tiene que empezar por https://');
  const d = { nombre: nombre.slice(0, 80), tipo: TIPOS[f.tipo] ? f.tipo : 'curioso', municipio: MUNICIPIOS.includes(f.municipio) ? f.municipio : muniCercano(f.lat, f.lon),
    lat: f.lat, lon: f.lon, desc: String(f.desc || '').trim().slice(0, 600), url: web.length <= 300 ? web : '', autor: NUBE.user.uid,
    ...(f.tipo === 'evento' ? { desde: f.desde, hasta: f.hasta && f.hasta >= f.desde ? f.hasta : f.desde } : {}),
    actualizado: firebase.firestore.FieldValue.serverTimestamp() };
  const id = f._id; propioForm = null;
  try {
    if (id) await colPropios().doc(id).set({ ...d, creado: (NUBE.propios.find(x => x._id === id) || {}).creado || d.actualizado });
    else { const ref = await colPropios().add({ ...d, creado: d.actualizado }); irFicha = 'g-' + ref.id; abiertas.add(irFicha); muniAbiertos.add(d.municipio); }
  } catch (e) { alert('No se pudo guardar (' + (e.code || e.message) + ').'); }
  render();
}
async function borrarPropio(s) {
  if (!await confirmar({ ic: '🗑️', titulo: `¿Seguro que quieres borrar «${s.nombre}»?`, texto: 'Se borra para todo el grupo.', si: 'Sí, borrar', peligro: true })) return;
  colPropios().doc(s._id).delete().catch(e => alert('No se pudo borrar (' + (e.code || e.message) + ').'));
}
// En la ficha de un sitio propio: editar y borrar (solo quien lo añadió).
function accionesPropio(s) {
  if (!s.propio || !enGrupo() || s.autor !== NUBE.user.uid) return '';
  return `<button class="sec mini" data-propio="editar" data-id="${esc(s.id)}">✏️ Editar</button><button class="danger mini" data-propio="borrar" data-id="${esc(s.id)}">🗑️ Borrar</button>`;
}

document.addEventListener('change', e => { if (e.target.id === 'pf-t' && propioForm) { leerForm(); verFormPropio('pf-t'); } }); // de evento a sitio (o al revés) cambia de pestaña con lo escrito
document.addEventListener('change', e => { if (e.target.id === 'pf-m' && propioForm) { leerForm(); propioForm.muniMano = !!propioForm.municipio; propioForm.muniAuto = false; render(); const m = document.getElementById('pf-m'); if (m) m.focus({ preventScroll: true }); } });
document.addEventListener('input', e => {
  if (propioForm && e.target.id !== 'pf-l' && e.target.closest('#propio-form')) leerForm(); // (v145) no se pierde si el grupo repinta la vista
  if (e.target.id === 'pf-l' && propioForm) {
    const c = coordsDeTexto(e.target.value);
    if (c) { leerForm(); ponerUbicacion(c); render(); }
    else if (/goo\.gl|maps\.app/.test(e.target.value)) { const u = document.querySelector('.pf-ubi'); if (u) u.textContent = '📍 Los enlaces cortos no traen coordenadas: abre el enlace, cópialo de la barra de direcciones (largo) o usa «Tocar en el mapa».'; }
  }
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-propio]'); if (!b) return;
  const a = b.dataset.propio;
  if (a === 'nuevo') { propioForm = { tipo: b.dataset.tipo || 'guachinche', municipio: '', lat: null, lon: null, nombre: b.dataset.nombre || '' }; render(); verFormPropio('pf-n'); }
  else if (a === 'cerrar') { propioForm = null; render(); const x = document.querySelector('.anadir-propio'); if (x) x.scrollIntoView({ block: 'center' }); }
  else if (a === 'guardar') guardarPropio();
  else if (a === 'gps') {
    leerForm(); if (!navigator.geolocation) return alert('Este móvil no da la ubicación.');
    navigator.geolocation.getCurrentPosition(p => { ponerUbicacion([+p.coords.latitude.toFixed(5), +p.coords.longitude.toFixed(5)]); render(); },
      () => alert('No se pudo saber dónde estás (activa la ubicación).'), { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
  }
  else if (a === 'mapa') {
    leerForm();
    const volver = tab; MP.elegir = c => { MP.elegir = null; ponerUbicacion(c); ir(volver); verFormPropio(); };
    if (isFinite(propioForm.lat) && propioForm.lat !== null) { MP.c = [propioForm.lat, propioForm.lon]; MP.z = 16; }
    MP.sel = null; ir('mapa');
  }
  else if (a === 'cancelar-mapa') { MP.elegir = null; if (propioForm) verFormPropio(); else ir('sitios'); }
  else if (a === 'editar') { const s = sitio(b.dataset.id); if (s) { propioForm = { _id: s._id, nombre: s.nombre, tipo: s.tipo, municipio: s.municipio, lat: s.lat, lon: s.lon, desc: s.desc, url: s.url, desde: s.desde, hasta: s.hasta }; render(); verFormPropio(); } }
  else if (a === 'borrar') { const s = sitio(b.dataset.id); if (s) borrarPropio(s); }
});
