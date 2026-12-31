'use strict';
// 📅 Planes del grupo, qué días puede cada cual, findes y puentes. La agenda se pinta en nuevo.js.
// grupos/{gid}/planes/{id}: sitioId ('' si es un destino libre), destino (texto), isla, fecha (AAAA-MM-DD),
// hasta (AAAA-MM-DD, opcional: planes de varios días), nota, propone (uid), apuntados [uid], creado.
// Un plan puede ser un sitio del catálogo o un destino libre en cualquier isla («Finde en La Palma»).

const colPlanes = () => NUBE.db.collection('grupos').doc(NUBE.grupo.id).collection('planes');
// (v206) Lo que llega del grupo no se da por bueno: fechas a votar que sean fechas y votos que sean listas (con otra cosa, la ventana se rompía).
function planLimpio(p) {
  if ('opciones' in p) p.opciones = (Array.isArray(p.opciones) ? p.opciones : []).filter(f => typeof f === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(f));
  if ('votos' in p) p.votos = Object.fromEntries(Object.entries(p.votos || {}).filter(([, v]) => Array.isArray(v)));
  return p;
}
function seguirPlanes(gid) {
  if (NUBE.offPlanes) NUBE.offPlanes();
  NUBE.offPlanes = NUBE.db.collection('grupos').doc(gid).collection('planes').onSnapshot(q => {
    NUBE.planesTodos = q.docs.map(d => planLimpio({ id: d.id, ...d.data() })).sort((a, b) => a.fecha.localeCompare(b.fecha));
    montarPlanes(); refrescarVista();
  }, () => {});
}
// (v207) Quien ya no está en el grupo no cuenta como apuntado ni vota; y lo que propuso, si no va nadie más, no sale (solo esa persona podría cancelarlo).
function montarPlanes() {
  const ms = (NUBE.grupo && NUBE.grupo.miembros) || [], est = u => ms.includes(u);
  NUBE.planes = (NUBE.planesTodos || []).map(p => ({ ...p, apuntados: (p.apuntados || []).filter(est), ...(p.votos ? { votos: Object.fromEntries(Object.entries(p.votos).filter(([u]) => est(u))) } : {}) }))
    .filter(p => est(p.propone) || p.apuntados.length);
}
const finPlan = p => p.hasta && p.hasta > p.fecha ? p.hasta : p.fecha;
// (v145) Un plan en votación sigue vivo mientras quede alguna de sus fechas por llegar (antes desaparecía al pasar la primera).
const proximosPlanes = () => (NUBE.planes || []).filter(p => finPlan(p) >= hoyISO() || (enVotacion(p) && p.opciones.some(f => f >= hoyISO())));
// ¿Cae (o puede caer, si se está votando) entre a y b?
const planEntre = (p, a, b) => (p.fecha <= b && finPlan(p) >= a) || (enVotacion(p) && p.opciones.some(f => f >= a && f <= b && f >= hoyISO()));
// Día por el que se ordena y se anuncia: el suyo o, si se vota, la primera fecha que aún no ha pasado.
const diaPlan = p => enVotacion(p) ? p.opciones.find(f => f >= hoyISO()) || p.fecha : p.fecha;

// ---------- fechas ----------
const isoDe = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const masDias = (iso, n) => { const d = new Date(iso + 'T12:00'); d.setDate(d.getDate() + n); return isoDe(d); };
// Sábado del finde de ese día: el próximo (hoy si es sábado; ayer si es domingo, que aún es «este finde»).
function sabadoDe(iso) { const d = new Date(iso + 'T12:00'), w = d.getDay(); d.setDate(d.getDate() + (w === 0 ? -1 : 6 - w)); return isoDe(d); }
const proximoSabado = () => sabadoDe(hoyISO());
const diaCorto = iso => new Date(iso + 'T12:00').toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric' });
const fechaPlan = p => {
  const f = iso => new Date(iso + 'T12:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  const t = p.hasta && p.hasta > p.fecha ? `${f(p.fecha)} → ${f(p.hasta)}` : f(p.fecha); return t[0].toUpperCase() + t.slice(1);
};

// ---------- crear, apuntarse, cancelar ----------
let planForm = null; // { sitioId?, sabado? } del formulario abierto
// (v145) Borrador de lo que se escribe en un plan, su plan B, un comentario o el código de grupo: si alguien del grupo marca algo
// mientras tanto, la vista se repinta y antes se perdía. Se vuelve a poner tras cada repintado (render y repintarFicha, app.js).
const BORRADOR = {}, ES_BORRADOR = /^(pl|pb|cm)-|^(codigo|nombre-grupo)$/;
const borrarBorrador = re => { for (const k in BORRADOR) if (re.test(k)) delete BORRADOR[k]; };
function ponerBorrador() {
  for (const k in BORRADOR) { const el = document.getElementById(k); if (el && el.value !== BORRADOR[k]) el.value = BORRADOR[k]; }
  if (BORRADOR['pl-op2'] || BORRADOR['pl-op3']) { const d = document.querySelector('.pl-votar'); if (d) d.open = true; }
}
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const t = e.target; if (t.id && ES_BORRADOR.test(t.id)) BORRADOR[t.id] = t.value; }));
// (v180) Falta el destino o el día: se dice junto al campo y se lleva allí (antes, un aviso del navegador… y salían emojis de fiesta).
function faltaCampo(id, tx) {
  const c = document.getElementById(id); if (!c) return;
  document.querySelectorAll('#pl-falta').forEach(x => x.remove()); c.insertAdjacentHTML('afterend', `<p class="pl-falta" id="pl-falta" role="alert">${esc(tx)}</p>`);
  c.setAttribute('aria-describedby', 'pl-falta'); c.setAttribute('aria-invalid', 'true'); c.focus();
  c.addEventListener('input', () => { const x = document.getElementById('pl-falta'); if (x) x.remove(); c.removeAttribute('aria-invalid'); }, { once: true });
}
// (v191) Recién propuesto para otro finde, el plan quedaba abajo, fuera de la vista: se lleva hasta él.
function ensenarPlan(d) {
  if (tab !== 'finde' || planForm) return;
  const p = (NUBE.planes || []).find(x => x.propone === NUBE.user.uid && x.sitioId === d.sitioId && x.destino === d.destino && x.fecha === d.fecha);
  const b = p && document.querySelector(`.pl-agenda [data-verplan="${CSS.escape(p.id)}"], .ag-plan [data-verplan="${CSS.escape(p.id)}"]`); if (!b) return;
  b.closest('.ag-plan').scrollIntoView({ block: 'center' }); b.focus({ preventScroll: true });
}
async function proponerPlan(d) {
  if (d.fecha && d.fecha < hoyISO()) return alert('Ese día ya ha pasado.');
  if (d.hasta && d.hasta < d.fecha) return alert('La vuelta es antes que la ida.');
  const isla = ISLAS[d.isla] ? d.isla : 'tenerife';
  let sitioId = d.sitioId || '', destino = String(d.destino || '').trim().slice(0, 80);
  if (!sitioId && destino && isla === 'tenerife') { const s = SITIOS.find(x => sinTildes(x.nombre) === sinTildes(destino)); if (s) { sitioId = s.id; destino = ''; } }
  if (sitioId && sitioId.startsWith('ag-')) destino = ((sitio(sitioId) || {}).nombre || destino).slice(0, 80);
  if (!sitioId && !destino) destino = isla !== 'tenerife' ? `Finde en ${ISLAS[isla].nombre}` : '';
  if (!sitioId && !destino) return faltaCampo('pl-destino', 'Escribe a dónde vamos: un sitio o lo que queráis.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.fecha || '')) return faltaCampo('pl-fecha', 'Elige el día.');
  if ((d.opciones || []).some(f => f && f < hoyISO())) return alert('Una de las otras fechas ya ha pasado.');
  const formAntes = planForm, escrito = Object.fromEntries(Object.entries(BORRADOR).filter(([k]) => k.startsWith('pl-'))); // por si no se puede enviar
  planForm = null; borrarBorrador(/^pl-/);
  const planB = leerB(d.planB), dias = d.hasta && d.hasta > d.fecha ? durDias([d.fecha, d.hasta]) : 0;
  // 🗳️ Varias fechas para votar: la primera hace de fecha del plan hasta que quien propone fije una.
  const opciones = [...new Set([d.fecha, ...(d.opciones || [])].filter(f => /^\d{4}-\d{2}-\d{2}$/.test(f || '') && f >= hoyISO()))].sort().slice(0, 3);
  if (opciones.length > 1) d.fecha = opciones[0];
  const hasta = dias ? masDias(d.fecha, dias) : ''; // (v176) la vuelta va con la ida: antes, con otra fecha más temprana, el plan duraba hasta la vuelta de la primera
  setTimeout(() => ensenarPlan({ sitioId, destino, fecha: d.fecha }), 500);
  try {
    await colPlanes().add({ ...(opciones.length > 1 ? { opciones, votos: {} } : {}), sitioId, destino, isla, fecha: d.fecha, hasta, nota: String(d.nota || '').trim().slice(0, 300),
      propone: NUBE.user.uid, apuntados: [NUBE.user.uid], creado: firebase.firestore.FieldValue.serverTimestamp(), ...(planB ? { planB } : {}) });
  } catch (e) {
    if (!planForm) { planForm = formAntes; Object.assign(BORRADOR, escrito); } // lo escrito vuelve al formulario
    alert('No se pudo proponer (' + (e.code || e.message) + '). No se ha perdido lo que has escrito: prueba otra vez.');
  }
  refrescarVista();
}
// ---------- 🅱️ plan B ----------
// planB: { sitioId, destino } — un sitio de la app o un texto libre. Cualquiera del grupo lo pone o lo cambia.
function leerB(texto) {
  const t = String(texto || '').trim().slice(0, 80); if (!t) return null;
  const s = SITIOS.find(x => sinTildes(x.nombre) === sinTildes(t));
  return s ? { sitioId: s.id, destino: '' } : { sitioId: '', destino: t };
}
function guardarB(id, b) {
  colPlanes().doc(id).update({ planB: b ? b : firebase.firestore.FieldValue.delete() }).catch(e => alert('No se pudo (' + (e.code || e.message) + ').'));
  planBForm = null; borrarBorrador(/^pb-/); refrescarVista();
}
let planBForm = null; // id del plan con el formulario de plan B abierto
// ¿Pinta mal el tiempo para ese plan? Solo con previsión (próximos días) y sitios de Tenerife con zona.
function avisoTiempo(p) {
  const s = p.sitioId && sitio(p.sitioId); if (!s || typeof tiempoDe !== 'function') return null;
  const t = tiempoDe(zonaDe(s), p.fecha); if (!t) return null;
  if (tiempoVale(s, p.fecha).ok) return null;
  return { s, t, zona: ZONAS[zonaDe(s)] };
}
// Ideas de plan B para ese día: que encajen con el tiempo, cerca del plan A; primero bajo techo y lo que el grupo quiere.
function ideasB(p, n = 3) {
  const a = sitio(p.sitioId); if (!a) return [];
  return SITIOS.filter(x => x.id !== a.id && !x.cerrado && !(x.cierre && x.cierre.dias.includes(p.fecha)) && x.tipo !== 'evento' && enIsla(x) && tiempoDe(zonaDe(x), p.fecha) && tiempoVale(x, p.fecha).ok)
    .map(x => [x, kmEntre([a.lat, a.lon], [x.lat, x.lon]) - (x.tipo === 'museo' ? 8 : 0) - 4 * (typeof ganas === 'function' ? ganas(x.id) : 0)])
    .sort((u, v) => u[1] - v[1]).slice(0, n).map(([x]) => x);
}
function planBHTML(p) {
  const b = p.planB, bs = b && b.sitioId && sitio(b.sitioId), av = avisoTiempo(p);
  const nombreB = bs ? `<button class="plan-b-s" data-irficha="${esc(bs.id)}">${tipoIc(bs.tipo)} ${esc(bs.nombre)}</button> <small class="muted">${esc(bs.municipio)}${av && tiempoDe(zonaDe(bs), p.fecha) ? ' · ' + (tiempoVale(bs, p.fecha).ok ? 'el tiempo acompaña ✓' : 'tampoco pinta bien') : ''}</small>` : b ? `<b>${esc(b.destino)}</b>` : '';
  let h = '';
  if (av) {
    const [ic, txt] = cielo(av.t.c);
    const por = tiempoVale(av.s, p.fecha).por || '';
    h += `<div class="aviso-tiempo">${por ? `🏖️ <b>${esc(por)}</b>` : '🌧️ <b>El tiempo pinta mal</b>'} en ${esc(av.zona.nom)}: ${ic} ${esc(txt.toLowerCase())}${av.t.p >= 20 ? `, ${av.t.p}% de probabilidad de lluvia`.replace(/ de lluvia$/, /lluv|chubas/i.test(txt) ? '' : ' de lluvia') : ''}${av.t.v >= 40 ? `, viento ${Math.round(av.t.v)} km/h` : ''}.
      ${b ? '' : (() => { const ideas = ideasB(p); return ideas.length ? `<div class="ideas-b">Ideas de plan B para ese día:${ideas.map(x => `<div class="idea-b"><button class="plan-b-s" data-irficha="${esc(x.id)}">${tipoIc(x.tipo)} ${esc(x.nombre)}</button><small class="muted"> ${esc(x.municipio)}</small><button class="sec mini" data-plan="b-usar" data-id="${esc(p.id)}" data-sitio="${esc(x.id)}">🅱️ Usar</button></div>`).join('')}</div>` : ''; })()}</div>`;
  }
  if (planBForm === p.id) {
    h += `<div class="plan-b-form"><input id="pb-${esc(p.id)}" list="pl-sitios-b" maxlength="80" aria-label="Plan B: un sitio de la app o lo que queráis" placeholder="Sitio o lo que queráis" value="${esc(bs ? bs.nombre : b ? b.destino : '')}">
      <datalist id="pl-sitios-b">${SITIOS.map(x => `<option value="${esc(x.nombre)}">`).join('')}</datalist>
      <div class="row"><button class="mini" data-plan="b-guardar" data-id="${esc(p.id)}">Guardar</button>${b ? `<button class="sec mini" data-plan="b-quitar" data-id="${esc(p.id)}">Quitar plan B</button>` : ''}<button class="sec mini" data-plan="b-cerrar">Cancelar</button></div></div>`;
  } else if (b) h += `<div class="plan-b">🅱️ <span>Plan B:</span> ${nombreB} <button class="sec mini" data-plan="b-abrir" data-id="${esc(p.id)}" aria-label="Cambiar plan B">✏️</button></div>`;
  return h;
}

function apuntarse(id, si) {
  const F = firebase.firestore.FieldValue;
  colPlanes().doc(id).update({ apuntados: si ? F.arrayUnion(NUBE.user.uid) : F.arrayRemove(NUBE.user.uid) }).catch(e => alert('No se pudo (' + (e.code || e.message) + ').'));
}
async function cancelarPlan(id) { if (await confirmar({ ic: '🗑️', titulo: '¿Seguro que quieres cancelar este plan?', texto: 'Se cancela para todo el grupo.', si: 'Sí, cancelar', no: 'No', peligro: true })) colPlanes().doc(id).delete().catch(() => {}); }

// ---------- cómo se ve un plan ----------
// 🗳️ Votación de fechas: cada uno marca las que le valen; quien propone fija la elegida.
const enVotacion = p => Array.isArray(p.opciones) && p.opciones.length > 1;
function votacionHTML(p) {
  if (!enVotacion(p)) return '';
  const votos = p.votos || {}, yo = NUBE.user.uid, quien = f => Object.keys(votos).filter(u => (votos[u] || []).includes(f));
  const max = Math.max(...p.opciones.map(f => quien(f).length));
  return `<div class="votacion"><div class="gl-t">🗳️ ¿Qué día os va mejor? <small class="muted">Toca los que te valgan</small></div>${p.opciones.filter(f => f >= hoyISO()).map(f => { const q = quien(f), mio = q.includes(yo);
    return `<div class="voto ${max && q.length === max ? 'lider' : ''}"><button class="mini ${mio ? '' : 'sec'}" data-plan="votar" data-id="${esc(p.id)}" data-f="${esc(f)}" aria-pressed="${mio}">${mio ? '✓ ' : ''}${esc(diaCorto(f))} ${esc(new Date(f + 'T12:00').toLocaleDateString('es-ES', { month: 'short' }))}</button>
      <span class="voto-n">${q.length}</span><span class="voto-caras">${q.map(u => iconoDe(perfilDe(u))).join('')}</span>
      ${p.propone === yo ? `<button class="sec mini" data-plan="fijar" data-id="${esc(p.id)}" data-f="${esc(f)}">Fijar</button>` : ''}</div>`; }).join('')}
    <div class="muted mini-nota">${p.propone === yo ? 'Cuando lo tengáis claro, toca «Fijar» en el día elegido.' : `Lo fija ${esc(perfilDe(p.propone).nombre)} cuando lo tengáis claro.`}</div></div>`;
}
function votar(id, f) {
  const p = (NUBE.planes || []).find(x => x.id === id); if (!p) return;
  const uid = NUBE.user.uid, mios = new Set((p.votos || {})[uid] || []);
  if (mios.has(f)) mios.delete(f); else mios.add(f);
  colPlanes().doc(id).update({ ['votos.' + uid]: [...mios].sort() }).catch(e => alert('No se pudo votar (' + (e.code || e.message) + ').'));
}
function fijar(id, f) {
  const D = firebase.firestore.FieldValue;
  const p = (NUBE.planes || []).find(x => x.id === id) || {};
  colPlanes().doc(id).update({ fecha: f, ...(p.hasta ? { hasta: p.hasta > p.fecha ? masDias(f, durDias([p.fecha, p.hasta])) : '' } : {}), opciones: D.delete(), votos: D.delete() }).catch(e => alert('No se pudo (' + (e.code || e.message) + ').'));
}
// 💬 Comentarios de cada plan (idea de Howbout): grupos/{gid}/comentarios/{id} = { planId, uid, texto, creado }.
// Una sola escucha para todo el grupo; cada uno escribe y borra solo lo suyo.
const comentAbiertos = new Set();
function seguirComentarios(gid) {
  if (NUBE.offComent) NUBE.offComent();
  NUBE.offComent = NUBE.db.collection('grupos').doc(gid).collection('comentarios').onSnapshot(q => {
    const c = {}; q.forEach(d => { const v = d.data(); if (v && v.planId) (c[v.planId] = c[v.planId] || []).push({ id: d.id, ...v }); });
    Object.values(c).forEach(l => l.sort((a, b) => (a.creado || 0) - (b.creado || 0)));
    NUBE.coment = c; refrescarVista();
  }, () => {});
}
function comentariosHTML(p) {
  const l = (NUBE.coment || {})[p.id] || [], abierto = comentAbiertos.has(p.id), yo = NUBE.user.uid;
  const hora = t => t ? new Date(t).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }) + ' ' + new Date(t).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }) : '';
  return `<div class="coment"><button class="enlace" data-plan="coment-ver" data-id="${esc(p.id)}">💬 ${l.length ? `${l.length} comentario${l.length > 1 ? 's' : ''}` : 'Comentar'}${l.length && !abierto ? ` · <span class="muted">${iconoDe(perfilDe(l[l.length - 1].uid))} «${esc(l[l.length - 1].texto.slice(0, 40))}${l[l.length - 1].texto.length > 40 ? '…' : ''}»</span>` : ''}</button>
    ${abierto ? `<div class="coment-l">${l.map(c => `<div class="coment-m ${c.uid === yo ? 'mio' : ''}">${carita(perfilDe(c.uid))}<div><b>${esc(c.uid === yo ? 'Tú' : perfilDe(c.uid).nombre)}</b> <small class="muted">${esc(hora(c.creado))}</small>${c.uid === yo ? ` <button class="enlace borrar" data-plan="coment-borrar" data-id="${esc(c.id)}" aria-label="Borrar comentario">✕</button>` : ''}<div>${esc(c.texto)}</div></div></div>`).join('')}
      <div class="coment-n"><input id="cm-${esc(p.id)}" maxlength="300" aria-label="Escribe al grupo…" placeholder="Escribe al grupo…" autocomplete="off"><button class="mini" data-plan="comentar" data-id="${esc(p.id)}">Enviar</button></div></div>` : ''}</div>`;
}
function comentar(planId) {
  const i = document.getElementById('cm-' + planId), t = (i && i.value || '').trim().slice(0, 300); if (!t) return;
  i.value = ''; borrarBorrador(/^cm-/); i.blur();
  NUBE.db.collection('grupos').doc(NUBE.grupo.id).collection('comentarios').add({ planId, uid: NUBE.user.uid, texto: t, creado: Date.now() })
    .catch(e => { const k = 'cm-' + planId, x = document.getElementById(k); if (!(x && x.value)) { BORRADOR[k] = t; ponerBorrador(); } alert('No se pudo enviar (' + (e.code || e.message) + ').'); });
}
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id && e.target.id.startsWith('cm-')) comentar(e.target.id.slice(3)); });
function planHTML(p, { conSitio = true, compacto = false } = {}) {
  const s = p.sitioId && sitio(p.sitioId), isla = ISLAS[p.isla] || ISLAS.tenerife, yoVoy = (p.apuntados || []).includes(NUBE.user.uid);
  const fueron = s ? Object.entries(NUBE.marcasGrupo[p.sitioId] || {}).filter(([, m]) => m.estado === 'fuimos').map(([u]) => u) : [];
  const caras = us => us.map(u => `<span class="gm">${carita(perfilDe(u))}<span>${esc(perfilDe(u).nombre)}</span></span>`).join('');
  const titulo = s ? `<button class="plan-s" data-irficha="${esc(s.id)}">${tipoIc(s.tipo)} ${esc(s.nombre)} <small>· ${esc(s.municipio)}</small></button>`
    : `<div class="plan-s">${isla.ic} ${esc(p.destino || 'Plan')}${p.isla && p.isla !== 'tenerife' ? ` <small>· ${esc(isla.nombre)}</small>` : ''}</div>`;
  const foto = s ? fotoImg(s.id, 'plan-foto') : '';
  return `<div class="plan ${foto ? 'con-foto' : ''} ${compacto ? 'compacto' : ''}" style="${s ? varsMuni(s.municipio) : '--h:200'}">
    ${conSitio ? `<div class="plan-cab">${foto}<div class="plan-cab-tx"><div class="plan-f">${enVotacion(p) ? '🗳️ Día por decidir' : '📅 ' + esc(fechaPlan(p))}</div>${titulo}</div></div>` : `<div class="plan-f solo">${enVotacion(p) ? '🗳️ Día por decidir' : '📅 ' + esc(fechaPlan(p))}</div>`}
    <div class="plan-cuerpo">
      <div class="muted">Propone ${iconoDe(perfilDe(p.propone))} ${esc(perfilDe(p.propone).nombre)}${p.nota ? ` · «${esc(p.nota)}»` : ''}</div>
      <div class="gl"><span class="gl-t">🙋 Van (${(p.apuntados || []).length})</span>${caras(p.apuntados || [])}</div>
      ${s ? (fueron.length ? `<div class="gl"><span class="gl-t">✅ Ya lo visitaron</span>${caras(fueron)}</div>` : s.tipo === 'evento' ? '' : '<div class="muted">🌱 Nadie del grupo ha ido todavía.</div>') : ''}
      ${votacionHTML(p)}
      ${comentariosHTML(p)}
      ${planBHTML(p)}
      <div class="acciones">${yoVoy ? `<button class="sec mini" data-plan="no" data-id="${esc(p.id)}">Ya no voy</button>` : `<button class="mini" data-plan="si" data-id="${esc(p.id)}">🙋 Me apunto</button>`}
        <button class="sec mini" data-compartir="p:${esc(p.id)}">📤</button>
        ${!p.planB && planBForm !== p.id ? `<button class="sec mini" data-plan="b-abrir" data-id="${esc(p.id)}">🅱️ Plan B</button>` : ''}
        ${p.propone === NUBE.user.uid ? `<button class="danger mini" data-plan="cancelar" data-id="${esc(p.id)}">Cancelar plan</button>` : ''}</div>
    </div></div>`;
}
// Formulario: desde una ficha (sitio fijo) o desde un día de la agenda (sitio, destino libre u otra isla).
function formPlanHTML(f) {
  const s = f.sitioId && sitio(f.sitioId), v = s && esEvento(s) ? tab === 'eventos' && evSec === 'dias' && diaCartel() !== 'finde' && proximaVez(s, diaCartel()) || proximaVez(s) : null; // (v150) un evento se propone para su día, no para el sábado
  const desdeHoy = x => x > hoyISO() ? x : hoyISO(); // en domingo, «este sábado» ya ha pasado
  const sab = f.suelto ? calSel || '' : !v && !f.sabado && f.carrusel !== 'a' ? '' : /* (v191) desde la ficha de un sitio, sin día puesto */ desdeHoy(f.carrusel === 'a' && f.sabado ? f.sabado : v ? v[0] : f.sabado || proximoSabado()), unDia = v && v[0] === v[1];
  return `<div class="card plan-form" id="plan-form">${f.suelto ? '<h2>Proponer un plan</h2>' : ''}
    ${s ? `<b>${tipoIc(s.tipo)} ${esc(s.nombre)}</b>` : `${Object.values(ISLAS).filter(i => i.activa).length > 1 ? `<label class="muted" for="pl-isla">Isla</label>
      <select id="pl-isla">${Object.entries(ISLAS).filter(([, i]) => i.activa).map(([k, i]) => `<option value="${k}">${i.ic} ${esc(i.nombre)}</option>`).join('')}</select>` : ''}
      <label class="muted" for="pl-destino">¿A dónde?</label>
      <input id="pl-destino" list="pl-sitios" maxlength="80" placeholder="Sitio o lo que queráis">
      <datalist id="pl-sitios">${SITIOS.map(x => `<option value="${esc(x.nombre)}">`).join('')}</datalist>`}
    <div class="row"><div style="flex:1"><label class="muted" for="pl-fecha">Día</label><input type="date" id="pl-fecha" value="${sab}" min="${hoyISO()}"></div>
      ${unDia ? '' : `<div style="flex:1"><label class="muted" for="pl-hasta">Hasta (opcional)</label><input type="date" id="pl-hasta" min="${hoyISO()}"></div>`}</div>
    ${unDia ? '' : `<details class="pl-votar"><summary>🗳️ ¿No sabéis qué día? Añade otras fechas y que el grupo vote</summary>
      <div class="row"><div style="flex:1"><label class="muted" for="pl-op2">Otra fecha</label><input type="date" id="pl-op2" min="${hoyISO()}"></div>
        <div style="flex:1"><label class="muted" for="pl-op3">Y otra</label><input type="date" id="pl-op3" min="${hoyISO()}"></div></div></details>`}
    <label class="muted" for="pl-nota">Nota (opcional)</label><input id="pl-nota" maxlength="300" placeholder="Hora, lugar de quedada…">
    <label class="muted" for="pl-b">🅱️ Plan B (opcional)</label><input id="pl-b" list="pl-sitios-b" maxlength="80" placeholder="Por si llueve o cierra">
    <datalist id="pl-sitios-b">${SITIOS.map(x => `<option value="${esc(x.nombre)}">`).join('')}</datalist>
    <div class="row"><button data-plan="crear">📅 Proponer al grupo</button><button class="sec" data-plan="cerrar">Cancelar</button></div></div>`;
}
// En la ficha: los planes de ese sitio y el botón para proponer.
function planesEnFicha(id) {
  if (!enGrupo()) return '';
  const ps = proximosPlanes().filter(p => p.sitioId === id);
  return ps.map(p => planHTML(p, { conSitio: false })).join('')
    + (planForm && planForm.sitioId === id ? formPlanHTML(planForm) : `<div class="acciones"><button class="sec mini" data-plan="abrir" data-sitio="${esc(id)}">📅 Proponer plan</button></div>`);
}

// ---------- 📅 Próximos findes y festivos (en Planes) ----------
// Claves de día: 'AAAA-MM-DD' (el día entero) y 'AAAA-MM-DDT' (la tarde: viernes y vísperas de festivo, las mismas del
// tiempo). Un «bloque» son los días que se deciden juntos: un finde (viernes tarde —o el viernes entero si es festivo—,
// sábado, domingo y jueves/lunes festivos de puente, con la tarde de su víspera) o un festivo suelto con su víspera.
const DSEM = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const nomDia = k => { const f = k.slice(0, 10); return DSEM[diaSemana(f)] + (k.endsWith('T') ? ' tarde' : ' ' + +f.slice(8)); };
// Víspera de festivo de lunes a jueves: su tarde cuenta (al día siguiente no se trabaja). Viernes y finde ya cuentan.
const esVispera = f => !!festivo(masDias(f, 1)) && !festivo(f) && [1, 2, 3, 4].includes(diaSemana(f));
const tardeAunVale = f => f > hoyISO() || (f === hoyISO() && new Date().getHours() < 20);
function bloqueDe(f) {
  const hoy = hoyISO(), w = diaSemana(f), vale = ks => ks.filter(k => k.endsWith('T') ? tardeAunVale(k.slice(0, 10)) : k >= hoy);
  // ¿Pertenece a un finde (con su puente)?
  const sab = w === 6 ? f : w === 0 ? masDias(f, -1) : w === 5 ? masDias(f, 1) : w === 1 && festivo(f) ? masDias(f, -2) : w === 4 && festivo(f) ? masDias(f, 2)
    : w === 3 && festivo(masDias(f, 1)) ? masDias(f, 3) : w === 4 && festivo(masDias(f, 1)) ? masDias(f, 2) : null;
  if (sab) {
    const vie = masDias(sab, -1), jue = masDias(sab, -2), lun = masDias(sab, 2), ks = [];
    if (festivo(jue)) ks.push(masDias(jue, -1) + 'T', jue); else if (festivo(vie)) ks.push(jue + 'T'); // víspera del viernes festivo
    ks.push(festivo(vie) ? vie : festivo(jue) ? vie : vie + 'T', sab, masDias(sab, 1));
    if (festivo(lun)) ks.push(lun);
    return { tipo: 'finde', sab, dias: vale(ks) };
  }
  // Festivo suelto (o su víspera).
  const fest = festivo(f) ? f : esVispera(f) ? masDias(f, 1) : null;
  if (fest) return { tipo: 'festivo', sab: fest, dias: vale([...(esVispera(masDias(fest, -1)) ? [masDias(fest, -1) + 'T'] : []), fest]) };
  return { tipo: 'suelto', sab: f, dias: vale([f]) }; // cualquier otro día (un cumpleaños un miércoles…)
}
const planesDelDia = f => proximosPlanes().filter(p => planEntre(p, f, f));
let calSel = null; // día elegido en la agenda (`agendaHTML`, nuevo.js)
// 💫 Mejor día: en las próximas 4 semanas, el día de finde, festivo o víspera en que más gente ha dicho 👍 (y menos 🙅).
function mejorDia() {
  const ms = (NUBE.grupo && NUBE.grupo.miembros) || [], hoy = hoyISO(); let mejor = null;
  for (let i = 0; i <= 28; i++) {
    const f = masDias(hoy, i), b = bloqueDe(f); if (b.tipo === 'suelto') continue;
    const k = b.dias.find(x => x.slice(0, 10) === f); if (!k) continue;
    const si = ms.filter(u => dispoDe(u, k) === 'si').length, no = ms.filter(u => dispoDe(u, k) === 'no').length;
    if (si >= 2 && (!mejor || si > mejor.si || (si === mejor.si && no < mejor.no))) mejor = { f, k, si, no };
  }
  return mejor;
}
// Días que abarca el finde i (0 = este): [primero, último], con sus puentes.
function rangoFinde(i) {
  const sab = masDias(proximoSabado(), 7 * i), ds = bloqueDe(sab).dias;
  return ds.length ? [ds[0].slice(0, 10), ds[ds.length - 1].slice(0, 10)] : [sab, masDias(sab, 1)];
}
// (v152) Tocar un plan abre el plan entero: votar el día, comentar, plan B, cancelar. Va el primero de <body>: si el mismo plan está también detrás, sus campos mandan.
let planVisto = null, planVistoDe = null;
function pintarPlanVisto() {
  let c = document.querySelector('.plan-capa'); const p = planVisto && enGrupo() && (NUBE.planes || []).find(x => x.id === planVisto);
  if (!p) { if (c) { c.remove(); document.body.classList.remove('con-capa'); if (planVistoDe && planVistoDe.isConnected) planVistoDe.focus({ preventScroll: true }); } planVisto = null; return; }
  const a = document.activeElement;
  if (c && a && a.tagName === 'INPUT' && c.contains(a)) { a.addEventListener('blur', () => setTimeout(pintarPlanVisto, 400), { once: true }); return; } // escribiendo: espera
  const nueva = !c; if (nueva) { c = document.createElement('div'); c.className = 'confirma-fondo plan-capa'; document.body.prepend(c); document.body.classList.add('con-capa'); }
  const y = nueva ? 0 : c.firstElementChild.scrollTop;
  c.innerHTML = `<div class="plan-hoja" role="dialog" aria-modal="true" aria-label="Plan del grupo"><button class="sec plan-x" data-cierraplan aria-label="Cerrar">✕</button>${planHTML(p)}</div>`;
  c.firstElementChild.scrollTop = y; ponerBorrador(); if (nueva) c.querySelector('.plan-x').focus({ preventScroll: true });
}
const cerrarPlanVisto = () => { planVisto = null; pintarPlanVisto(); };
document.addEventListener('click', e => {
  const b = e.target.closest('[data-verplan]'); if (b) { planVisto = b.dataset.verplan; planVistoDe = b; comentAbiertos.add(planVisto); pintarPlanVisto(); return; }
  if (e.target.closest('[data-cierraplan], .plan-hoja [data-irficha]') || (e.target.classList && e.target.classList.contains('plan-capa'))) cerrarPlanVisto();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && planVisto && !document.querySelector('.confirma')) cerrarPlanVisto(); });

// ---------- 👍 / 🙅 ¿Puedes ese día? ----------
// grupos/{gid}/disponibilidad/{uid}: { uid, no: [claves de día], si: [claves de día], actualizado }. Cada uno el suyo.
// (Antes era `nopuedo: [sábados]` = todo el finde: se sigue leyendo así.)
function seguirDisponibilidad(gid) {
  if (NUBE.offDispo) NUBE.offDispo();
  NUBE.offDispo = NUBE.db.collection('grupos').doc(gid).collection('disponibilidad').onSnapshot(q => {
    const d = {};
    q.forEach(x => { const v = x.data(); if (!v || !v.uid) return;
      const no = Array.isArray(v.no) ? v.no.slice() : [];
      (Array.isArray(v.nopuedo) ? v.nopuedo : []).forEach(sab => no.push(masDias(sab, -1) + 'T', masDias(sab, -1), sab, masDias(sab, 1)));
      d[v.uid] = { no, si: Array.isArray(v.si) ? v.si : [] }; });
    NUBE.dispo = d; refrescarVista();
  }, () => {});
}
const dispoDe = (u, k) => { const d = (NUBE.dispo || {})[u]; return !d ? '' : d.no.includes(k) ? 'no' : d.si.includes(k) ? 'si' : ''; };
function ponerDias(claves, val) {
  const uid = NUBE.user.uid, hoy = hoyISO(), d = (NUBE.dispo || {})[uid] || { no: [], si: [] };
  const no = new Set(d.no.filter(k => k.slice(0, 10) >= hoy)), si = new Set(d.si.filter(k => k.slice(0, 10) >= hoy)); // las pasadas se van solas
  claves.forEach(k => { no.delete(k); si.delete(k); if (val === 'no') no.add(k); else if (val === 'si') si.add(k); });
  const nueva = { no: [...no].sort().slice(0, 150), si: [...si].sort().slice(0, 150) };
  NUBE.dispo = { ...(NUBE.dispo || {}), [uid]: nueva }; refrescarVista(); // se ve al momento, también sin red
  NUBE.db.collection('grupos').doc(NUBE.grupo.id).collection('disponibilidad').doc(uid)
    .set({ uid, ...nueva, actualizado: Date.now() }).catch(e => alert('No se pudo guardar (' + (e.code || e.message) + ').'));
}
const SIG_DISPO = { '': 'si', si: 'no', no: '' }, IC_DISPO = { '': '·', si: '👍', no: '🙅' };
document.addEventListener('click', e => {
  if (!enGrupo()) return;
  const d = e.target.closest('[data-dia]'); if (d) { ponerDias([d.dataset.dia], SIG_DISPO[dispoDe(NUBE.user.uid, d.dataset.dia)]); return; }
});


// (v176) El formulario, justo debajo de la cabecera: centrado, en un móvil bajo quedaba medio tapado (como el de añadir, v173).
function verPlanForm() { const f = document.querySelector('.plan-form'), h = document.querySelector('header'); if (!f) return; fijarFicha('plan-form', (h ? h.offsetHeight : 0) + 10); }
document.addEventListener('change', e => { // la vuelta no puede ser antes que la ida
  if (e.target.id !== 'pl-fecha') return; const h = document.getElementById('pl-hasta'); if (!h) return;
  h.min = e.target.value || hoyISO(); if (h.value && h.value < h.min) { h.value = ''; delete BORRADOR['pl-hasta']; }
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-plan]'); if (!b) return;
  const a = b.dataset.plan, id = b.dataset.id, val = k => (document.getElementById(k) || {}).value || '';
  if (a === 'abrir') { if (tab === 'grupo') ir('finde'); borrarBorrador(/^pl-/); // (v191) «Proponer uno», en Grupo: directo al formulario
    planForm = b.dataset.sitio ? { sitioId: b.dataset.sitio, sabado: b.dataset.sabado, carrusel: b.dataset.carrusel } : { sabado: b.dataset.sabado, carrusel: b.dataset.carrusel, suelto: !b.dataset.sabado }; render(); verPlanForm(); }
  else if (a === 'cerrar') { planForm = null; borrarBorrador(/^pl-/); render(); }
  else if (a === 'crear') proponerPlan({ sitioId: planForm && planForm.sitioId, destino: val('pl-destino'), isla: val('pl-isla') || 'tenerife', fecha: val('pl-fecha'), opciones: [val('pl-op2'), val('pl-op3')], hasta: val('pl-hasta'), nota: val('pl-nota'), planB: val('pl-b') });
  else if (a === 'si' || a === 'no') apuntarse(id, a === 'si');
  else if (a === 'votar') votar(id, b.dataset.f);
  else if (a === 'coment-ver') { if (comentAbiertos.has(id)) comentAbiertos.delete(id); else comentAbiertos.add(id); render(); const x = document.getElementById('cm-' + id); if (x) x.focus(); }
  else if (a === 'comentar') comentar(id);
  else if (a === 'coment-borrar') { confirmar({ ic: '💬', titulo: '¿Borrar tu comentario?', si: 'Sí, borrar', peligro: true }).then(ok => { if (ok) NUBE.db.collection('grupos').doc(NUBE.grupo.id).collection('comentarios').doc(id).delete().catch(() => {}); }); }
  else if (a === 'fijar') fijar(id, b.dataset.f);
  else if (a === 'cancelar') cancelarPlan(id);
  else if (a === 'b-abrir') { planBForm = id; borrarBorrador(/^pb-/); render(); const f = document.getElementById('pb-' + id); if (f) { f.focus({ preventScroll: true }); f.closest('.plan-b-form').scrollIntoView({ block: 'center' }); } }
  else if (a === 'b-cerrar') { planBForm = null; borrarBorrador(/^pb-/); render(); }
  else if (a === 'b-guardar') { const b = leerB(val('pb-' + id)); if (!b) return alert('Escribe el plan B.'); guardarB(id, b); }
  else if (a === 'b-quitar') guardarB(id, null);
  else if (a === 'b-usar') guardarB(id, { sitioId: b.dataset.sitio, destino: '' });
});
