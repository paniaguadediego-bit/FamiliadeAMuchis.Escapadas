'use strict';
// ☁️ Firebase: entrada con Google, perfil (nombre, emoji y color) y grupo con código de invitación.
// Solo se carga si firebase-config.js trae la configuración. También las marcas compartidas.

const FB_DIR = 'vendor/firebase-10.14.1/';
const K_GRUPO = 'esc.grupo';
// (v87) Icono de cada grupo (lo elige cualquiera del grupo; va en la cabecera junto a tu emoji).
const ICONOS_GRUPO = ['👨‍👩‍👧‍👦', '👫', '🏠', '🌋', '🌴', '🏖️', '⛰️', '🥾', '🍷', '🎉', '🚗', '⚽', '🐢', '🦜', '🌻', '⭐'];
const grupoIc = g => (g && g.icono) || '👥';
const COLORES = ['#0b6e4f', '#1f5fbf', '#c0392b', '#d97706', '#7c3aed', '#db2777', '#0f766e', '#475569'], NOM_COLOR = ['verde', 'azul', 'rojo', 'naranja', 'morado', 'rosa', 'turquesa', 'gris'];
const NUBE = { estado: 'apagada', user: null, perfil: null, editarPerfil: false, grupo: null, miembros: {}, msg: '', ocupado: false,
  marcasGrupo: {}, recientes: [], sincronizado: false, planes: [] };
const nubeConfigurada = () => !!(window.FIREBASE_CONFIG && window.FIREBASE_CONFIG.apiKey);

function cargarScript(src) {
  return new Promise((ok, ko) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = ko; document.head.appendChild(s); });
}
const repintarNube = () => { pintarYo(); if (typeof tab !== 'undefined' && tab === 'grupo') render(); };
// Arriba a la derecha: tu cara (v165).
function pintarYo() {
  const p = NUBE.user && NUBE.perfil && !NUBE.editarPerfil ? NUBE.perfil : null;
  pintarMenuBtn(p);
}
function avisoNube(m) { NUBE.msg = m; repintarNube(); }

async function iniciarNube() {
  if (!nubeConfigurada()) return;
  NUBE.estado = 'cargando';
  try { for (const f of ['app', 'auth', 'firestore']) await cargarScript(`${FB_DIR}firebase-${f}-compat.js`); }
  catch { NUBE.estado = 'error'; NUBE.msg = 'No se pudo cargar Firebase. Prueba a recargar con conexión.'; return repintarNube(); }
  firebase.initializeApp(window.FIREBASE_CONFIG);
  NUBE.auth = firebase.auth(); NUBE.db = firebase.firestore();
  // Copia en el móvil: lo leído se ve sin conexión y lo escrito sin red se envía al volver.
  try { await NUBE.db.enablePersistence({ synchronizeTabs: true }); } catch {}
  NUBE.estado = 'lista';
  NUBE.auth.onAuthStateChanged(async u => {
    NUBE.user = u; NUBE.perfil = null; NUBE.grupo = null; NUBE.miembros = {};
    if (NUBE.offGrupo) { NUBE.offGrupo(); NUBE.offGrupo = null; }
    dejarMarcas();
    if (u) { await cargarPerfil(); await buscarGrupo(); }
    repintarNube();
  });
}

// ---------- entrar y salir ----------
async function entrarGoogle() {
  NUBE.msg = '';
  try { await NUBE.auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()); }
  catch (e) {
    const c = e && e.code || '';
    avisoNube(c === 'auth/popup-closed-by-user' || c === 'auth/cancelled-popup-request' ? ''
      : c === 'auth/popup-blocked' ? 'El móvil ha bloqueado la ventana de Google. Permite ventanas emergentes y vuelve a probar.'
      : c === 'auth/unauthorized-domain' ? 'Falta añadir paniaguadediego-bit.github.io en Firebase → Authentication → Configuración → Dominios autorizados.'
      : c === 'auth/configuration-not-found' || c === 'auth/operation-not-allowed' ? 'Falta activar la entrada con Google en Firebase → Authentication → Método de acceso.'
      : c === 'auth/network-request-failed' ? 'Sin conexión. Para entrar hace falta internet (solo la primera vez).'
      // (v197) Se veía «Firebase: Error (auth/internal-error)»: es que la página de Google no llegó a cargar.
      : c === 'auth/internal-error' || c === 'auth/web-storage-unsupported' || c === 'auth/operation-not-supported-in-this-environment' ? 'Google no ha podido abrirse. Abre este enlace en Chrome o Safari (no dentro de otra app), quita el bloqueador de anuncios si tienes uno y vuelve a probar.'
      : `No se pudo entrar. Vuelve a probar en un rato. (${String(c || 'sin código').replace('auth/', '')})`);
  }
}
async function salirCuenta() {
  if (!await confirmar({ ic: '🚪', titulo: '¿Seguro que quieres cerrar sesión?', texto: 'Tus marcas se quedan en este móvil. Para volver a ver al grupo tendrás que entrar otra vez con Google.', si: 'Sí, cerrar sesión', peligro: true })) return;
  try { localStorage.removeItem(K_GRUPO); } catch {}
  if (NUBE.offMisGrupos) { NUBE.offMisGrupos(); NUBE.offMisGrupos = null; } NUBE.misGrupos = [];
  await NUBE.auth.signOut();
}

// ---------- perfil ----------
// Firestore puede quedarse esperando sin responder (p. ej., si la base de datos aún no existe): se corta a los X ms.
const conLimite = (pr, ms) => Promise.race([pr, new Promise((_, ko) => setTimeout(() => ko(new Error('tiempo')), ms))]);
async function cargarPerfil() {
  const u = NUBE.user;
  try {
    const d = await conLimite(NUBE.db.collection('perfiles').doc(u.uid).get(), 10000);
    if (d.exists) { NUBE.perfil = d.data(); NUBE.editarPerfil = false; return; }
  } catch (e) {
    NUBE.msg = e && e.message === 'tiempo' && !navigator.onLine ? 'Sin conexión: tu perfil se guardará al volver.'
      : 'No se pudo leer la base de datos (' + ((e && (e.code || e.message)) || '?') + '). ¿Está creada Firestore y publicadas las reglas?';
  }
  NUBE.perfil = { nombre: (u.displayName || '').split(' ')[0].slice(0, 40), emoji: 'av-moreno', color: COLORES[0] };
  NUBE.editarPerfil = true; // primera vez: que elija nombre y emoji
}
async function guardarPerfil(nombre, emoji, color) {
  nombre = String(nombre || '').trim().slice(0, 40);
  if (!nombre) return avisoNube('Escribe un nombre.');
  const p = { nombre, emoji, color, actualizado: firebase.firestore.FieldValue.serverTimestamp() };
  NUBE.perfil = { nombre, emoji, color }; NUBE.editarPerfil = false; NUBE.msg = '';
  if (NUBE.grupo) NUBE.miembros[NUBE.user.uid] = NUBE.perfil;
  repintarNube();
  try { await NUBE.db.collection('perfiles').doc(NUBE.user.uid).set(p); }
  catch (e) { avisoNube('No se pudo guardar el perfil: ' + (e.code || e.message)); }
}

// ---------- grupo ----------
// El id del grupo es su código de invitación: 8 caracteres sin letras que se confundan (O/0, I/1).
const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function nuevoCodigo() {
  const r = new Uint8Array(8); crypto.getRandomValues(r);
  return [...r].map(n => ALFABETO[n % 32]).join('');
}
const codigoBonito = c => c ? c.slice(0, 4) + '-' + c.slice(4) : '';
const limpiarCodigo = t => String(t || '').toUpperCase().replace(/[^A-Z0-9]/g, '');

// (v192) Invitación por enlace: #g=CODIGO~Nombre. Se guarda en el móvil hasta unirse (entrar con Google tarda) y nunca une sin tocar «Unirme».
const K_INVITA = 'esc.invita', invitacion = () => load(K_INVITA, null), quitarInvitacion = () => { try { localStorage.removeItem(K_INVITA); } catch {} };
const enlaceGrupo = g => urlApp('g=' + g.id + '~' + encodeURIComponent(g.nombre).replace(/[!'()*]/g, c => '%' + c.charCodeAt(0).toString(16)));
function recibirInvitacion(h) {
  const m = /^g=([^~]*)~?(.*)$/s.exec(h), id = limpiarCodigo(m && m[1]);
  if (id.length !== 8) { NUBE.msg = 'El enlace de la invitación está incompleto. Pide que te lo manden otra vez.'; return ir('grupo'); }
  NUBE.msg = '';
  if ((NUBE.misGrupos || []).some(g => g.id === id)) cambiarGrupo(id); // ya estás dentro
  else save(K_INVITA, { id, nombre: m[2].trim().slice(0, 60) });
  ir('grupo');
}
function invitacionHTML() {
  const i = invitacion(); if (!i) return '';
  const n = i.nombre ? `«${esc(i.nombre)}»` : 'un grupo', bot = !NUBE.user ? '<button data-nube="entrar">Entrar con Google</button>' : `<button data-nube="aceptar" ${NUBE.ocupado ? 'disabled' : ''}>Unirme</button>`;
  return `<section class="gr-h gr-te"><h2>Te invitan a ${n}</h2><p>${NUBE.user ? 'Verás sus planes y lo que quiere hacer cada persona, y verán lo que marques.' : 'Entra con tu cuenta de Google y después toca «Unirme».'}</p>
    <div class="gr-te-b">${bot}<button class="sec" data-nube="noinvita">Ahora no</button></div>${esIphone() && !yaInstalada() ? `<p class="gr-te-i">¿La quieres en tu pantalla de inicio? Instálala primero y, ya en ella, ve a Grupo y escribe el código <b>${codigoBonito(i.id)}</b>.</p>` : ''}</section>`;
}
async function buscarGrupo() {
  try {
    const q = await NUBE.db.collection('grupos').where('miembros', 'array-contains', NUBE.user.uid).get();
    const ids = q.docs.map(d => d.id);
    NUBE.misGrupos = q.docs.map(d => ({ id: d.id, nombre: d.data().nombre || 'Grupo', icono: d.data().icono || '', n: (d.data().miembros || []).length }));
    let gid = null; try { gid = localStorage.getItem(K_GRUPO); } catch {}
    const inv = invitacion(); if (inv && ids.includes(inv.id)) { gid = inv.id; quitarInvitacion(); } // ya estabas en ese grupo
    if (!ids.includes(gid)) gid = ids[0] || null;
    if (gid) seguirGrupo(gid);
    seguirMisGrupos();
  } catch (e) { NUBE.msg = 'No se pudieron leer tus grupos (' + (e.code || e.message) + ').'; }
}
// (v53) Varios grupos (p. ej. la familia y los hermanos): la lista de los tuyos, al momento.
function seguirMisGrupos() {
  if (NUBE.offMisGrupos) NUBE.offMisGrupos();
  NUBE.offMisGrupos = NUBE.db.collection('grupos').where('miembros', 'array-contains', NUBE.user.uid).onSnapshot(q => {
    NUBE.misGrupos = q.docs.map(d => ({ id: d.id, nombre: d.data().nombre || 'Grupo', icono: d.data().icono || '', n: (d.data().miembros || []).length })).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
    repintarNube(); refrescarVista();
  }, () => {});
}
// Cambiar de grupo: se deja de escuchar el actual y se escucha el otro. Cada grupo guarda sus planes, disponibilidad y
// comentarios; tus marcas se suben también al grupo al que entras (gana la más reciente, como siempre).
function cambiarGrupo(gid) {
  if (!gid || (NUBE.grupo && NUBE.grupo.id === gid)) return;
  if (NUBE.offGrupo) { NUBE.offGrupo(); NUBE.offGrupo = null; }
  dejarMarcas(); NUBE.grupo = null;
  if (typeof planForm !== 'undefined') { planForm = null; borrarBorrador(/./); }
  seguirGrupo(gid); refrescarVista(); repintarNube();
}
function selectorGruposHTML(donde) {
  const l = NUBE.misGrupos || [];
  if (l.length < 2 || !NUBE.grupo) return '';
  return `<div class="grupos-sel ${donde}" role="tablist" aria-label="Tus grupos">${l.map(g => `<button class="chip ${g.id === NUBE.grupo.id ? 'on' : ''}" data-cambiagrupo="${g.id}" role="tab" aria-selected="${g.id === NUBE.grupo.id}">${esc(grupoIc(g))} ${esc(g.nombre)}</button>`).join('')}</div>`;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-cambiagrupo]'); if (b) cambiarGrupo(b.dataset.cambiagrupo); });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-grupoic]'); if (!b || !NUBE.grupo || !NUBE.db) return;
  const ic = b.dataset.grupoic; NUBE.grupo.icono = ic; pintarYo(); refrescarVista();
  NUBE.db.collection('grupos').doc(NUBE.grupo.id).update({ icono: ic }).catch(err => avisoNube('No se pudo guardar el icono (' + (err.code || err.message) + ').'));
});
// Escucha el grupo al momento: si entra alguien, aparece sin recargar.
function seguirGrupo(gid) {
  try { localStorage.setItem(K_GRUPO, gid); } catch {}
  if (NUBE.offGrupo) NUBE.offGrupo();
  NUBE.offGrupo = NUBE.db.collection('grupos').doc(gid).onSnapshot(async d => {
    if (!d.exists || !(d.data().miembros || []).includes(NUBE.user.uid)) { NUBE.grupo = null; return repintarNube(); }
    const nuevo = !NUBE.grupo || NUBE.grupo.id !== d.id;
    NUBE.grupo = { id: d.id, ...d.data() };
    if (nuevo) { seguirMarcas(d.id); seguirPlanes(d.id); seguirDisponibilidad(d.id); seguirFinca(d.id); seguirPropios(d.id); if (typeof seguirComentarios === 'function') seguirComentarios(d.id); if (typeof seguirRevision === 'function') seguirRevision(d.id); }
    await cargarMiembros(); repintarNube(); refrescarVista();
  }, () => { NUBE.grupo = null; dejarMarcas(); repintarNube(); });
}
async function cargarMiembros() {
  const ids = NUBE.grupo.miembros || [];
  await Promise.all(ids.filter(id => !NUBE.miembros[id]).map(async id => {
    try { const p = await NUBE.db.collection('perfiles').doc(id).get(); NUBE.miembros[id] = p.exists ? p.data() : { nombre: 'Sin nombre', emoji: '👤' }; }
    catch { NUBE.miembros[id] = { nombre: '…', emoji: '👤' }; }
  }));
}
// (v191) Sin red, Firestore no falla: espera sin decir nada y los botones se quedaban apagados. Ahora se dice, y si va lento se deja de esperar.
const SIN_RED = 'Sin conexión: para crear un grupo o unirte hace falta internet. Lo que has escrito se queda aquí.';
async function entrarEn(gid, escritura, malo) {
  NUBE.msg = ''; NUBE.ocupado = true; repintarNube();
  const ya = escritura.then(() => { NUBE.msg = ''; NUBE.abrirOtro = false; borrarBorrador(/^(codigo|nombre-grupo)$/); const i = invitacion(); if (i && i.id === gid) quitarInvitacion(); cambiarGrupo(gid); });
  try { await conLimite(ya, 12000); }
  catch (e) { NUBE.msg = e && e.message === 'tiempo' ? 'La conexión va muy lenta. El grupo aparecerá solo en cuanto responda.' : malo(e); }
  NUBE.ocupado = false; repintarNube();
}
async function crearGrupo(nombre) {
  if (!navigator.onLine) return avisoNube(SIN_RED);
  nombre = String(nombre || '').trim().slice(0, 60) || 'Mi grupo';
  const gid = nuevoCodigo();
  await entrarEn(gid, NUBE.db.collection('grupos').doc(gid).set({ nombre, codigoInvitacion: gid, miembros: [NUBE.user.uid], creadoPor: NUBE.user.uid, creado: firebase.firestore.FieldValue.serverTimestamp() }),
    e => 'No se pudo crear el grupo (' + (e.code || e.message) + '). Prueba otra vez.');
}
async function unirseGrupo(texto) {
  const gid = limpiarCodigo(texto);
  if (gid.length !== 8) return avisoNube('El código tiene 8 letras y números (por ejemplo ABCD-2345).');
  if ((NUBE.misGrupos || []).some(g => g.id === gid)) { NUBE.msg = ''; return cambiarGrupo(gid); } // ya estás: solo cambiar
  if (!navigator.onLine) return avisoNube(SIN_RED);
  await entrarEn(gid, NUBE.db.collection('grupos').doc(gid).update({ miembros: firebase.firestore.FieldValue.arrayUnion(NUBE.user.uid) }),
    e => e.code === 'unavailable' ? SIN_RED : 'Ese código no existe. Revísalo con quien te lo pasó.');
}
async function salirGrupo() {
  if (!NUBE.grupo || !await confirmar({ ic: '👋', titulo: `¿Seguro que quieres salir de «${NUBE.grupo.nombre}»?`, texto: 'Dejarás de ver sus planes y marcas. Podrás volver con el código del grupo.', si: 'Sí, salir', peligro: true })) return;
  const gid = NUBE.grupo.id;
  try { await conLimite(NUBE.db.collection('grupos').doc(gid).update({ miembros: firebase.firestore.FieldValue.arrayRemove(NUBE.user.uid) }), navigator.onLine ? 8000 : 300); } catch {} // (v191) sin red se envía al volver
  if (NUBE.offGrupo) { NUBE.offGrupo(); NUBE.offGrupo = null; }
  dejarMarcas(); NUBE.grupo = null; try { localStorage.removeItem(K_GRUPO); } catch {}
  const otro = (NUBE.misGrupos || []).find(x => x.id !== gid);
  if (otro) seguirGrupo(otro.id);
  refrescarVista();
  repintarNube();
}
async function compartirCodigo() {
  const g = NUBE.grupo; if (!g) return;
  const txt = `Únete a «${g.nombre}» en Escapadas: ${enlaceGrupo(g)}\nEntra con Google y toca «Unirme». Si te pide un código: ${codigoBonito(g.id)}`;
  try { if (navigator.share) { await navigator.share({ text: txt }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(txt); alert('Copiado. Pégalo en WhatsApp.'); } catch { prompt('Copia este mensaje:', txt); }
}

// ---------- marcas compartidas ----------
// Cada marca es grupos/{gid}/marcas/{uid}_{sitioId}. Las tuyas viven primero en el móvil (marcas, en app.js) y se
// suben al grupo; sin red, Firestore las guarda y las envía al volver. Las de todos llegan al momento (onSnapshot).
// Al quitar una marca se sube vacía (no se borra el documento) para que otro móvil tuyo sin red no la «resucite».
const K_BORRADAS = 'esc.borradas'; // { sitioId: cuándo la quitaste } (solo hace falta hasta subirla)
const vacia = m => !m || (!m.estado && !m.estrellas && !m.nota && !m.ninos);
const enGrupo = () => !!(NUBE.user && NUBE.grupo && NUBE.db);
// (v83) Con grupo guardado en el móvil, mientras carga la nube se cuenta como «en grupo»: así el pasaporte no sale un
// momento en Más y luego desaparece (al abrir la app, enGrupo() es falso hasta que llega el grupo).
const grupoEsperado = () => { if (enGrupo()) return true; try { return !!localStorage.getItem(K_GRUPO); } catch { return false; } };
const refMarca = id => NUBE.db.collection('grupos').doc(NUBE.grupo.id).collection('marcas').doc(NUBE.user.uid + '_' + id);
function datosMarca(id) {
  const m = marcas[id], b = load(K_BORRADAS, {});
  return { uid: NUBE.user.uid, sitioId: id, estado: (m && m.estado) || '', estrellas: (m && m.estrellas) | 0,
    nota: (m && m.nota) || '', ninos: !!(m && m.ninos), fecha: (m && m.fecha) || '', actualizado: (m && m.actualizado) || b[id] || Date.now() };
}
// La llama app.js cada vez que cambias una marca.
function subirMarca(id) {
  if (!marcas[id]) { const b = load(K_BORRADAS, {}); b[id] = Date.now(); save(K_BORRADAS, b); }
  if (!enGrupo()) return; // ya se subirá al sincronizar con el grupo
  refMarca(id).set(datosMarca(id)).catch(() => {});
}
function seguirMarcas(gid) {
  dejarMarcas();
  NUBE.offMarcas = NUBE.db.collection('grupos').doc(gid).collection('marcas').onSnapshot(q => {
    const porSitio = {}, mias = {}, todas = [];
    q.forEach(d => {
      const m = d.data(); if (!m || !m.uid || !m.sitioId) return;
      if (m.uid === NUBE.user.uid) mias[m.sitioId] = m;
      if (vacia(m)) return;
      const sid = UNIDOS[m.sitioId] || m.sitioId, ya = (porSitio[sid] = porSitio[sid] || {})[m.uid];
      if (!ya || (m.actualizado || 0) > (ya.actualizado || 0)) porSitio[sid][m.uid] = m;
      todas.push(m);
    });
    NUBE.marcasGrupo = porSitio;
    NUBE.recientes = todas.sort((a, b) => (b.actualizado || 0) - (a.actualizado || 0)).slice(0, 12);
    sincronizarMias(mias);
    refrescarVista();
  }, () => {});
}
function dejarMarcas() {
  if (NUBE.offMarcas) { NUBE.offMarcas(); NUBE.offMarcas = null; }
  if (NUBE.offPlanes) { NUBE.offPlanes(); NUBE.offPlanes = null; }
  dejarFinca();
  if (NUBE.offDispo) { NUBE.offDispo(); NUBE.offDispo = null; }
  if (NUBE.offComent) { NUBE.offComent(); NUBE.offComent = null; }
  if (NUBE.offRevision) { NUBE.offRevision(); NUBE.offRevision = null; }
  dejarPropios();
  NUBE.dispo = {}; NUBE.coment = {}; NUBE.revision = {}; if (typeof aplicarRevision === 'function') aplicarRevision();
  NUBE.planes = [];
  NUBE.marcasGrupo = {}; NUBE.recientes = []; NUBE.sincronizado = false;
}
// Junta lo del móvil con lo de la nube: gana lo más reciente de cada sitio.
function sincronizarMias(mias) {
  const b = load(K_BORRADAS, {}); let cambia = false;
  for (const [id, r] of Object.entries(mias)) {
    const l = marcas[id], tl = Math.max((l && l.actualizado) || 0, b[id] || 0);
    if ((r.actualizado || 0) > tl) { // la nube es más nueva (otro móvil tuyo)
      if (vacia(r)) delete marcas[id];
      else { const m = { actualizado: r.actualizado }; if (r.estado) m.estado = r.estado; if (r.estrellas) m.estrellas = r.estrellas; if (r.nota) m.nota = r.nota; if (r.ninos) m.ninos = true; if (r.fecha) m.fecha = r.fecha; marcas[id] = m; }
      delete b[id]; cambia = true;
    }
  }
  if (cambia) save(K_MARCAS, marcas);
  if (!NUBE.sincronizado) { // la primera vez: subir lo que el móvil tenga más nuevo
    NUBE.sincronizado = true;
    const ids = new Set([...Object.keys(marcas), ...Object.keys(b)]);
    for (const id of ids) {
      const r = mias[id], tl = Math.max((marcas[id] && marcas[id].actualizado) || 0, b[id] || 0);
      if (!r ? !!marcas[id] : tl > (r.actualizado || 0)) refMarca(id).set(datosMarca(id)).catch(() => {});
    }
    save(K_BORRADAS, b); // (v145) se guardan: con varios grupos, al cambiar al otro la marca quitada volvía
  }
}
// Repinta sin molestar: si estás escribiendo una nota, espera a que termines.
let refrescoT = 0;
function refrescarVista() {
  clearTimeout(refrescoT);
  refrescoT = setTimeout(() => {
    const a = document.activeElement;
    if (a && /^(TEXTAREA|INPUT)$/.test(a.tagName) && a.closest('#view')) { a.addEventListener('blur', refrescarVista, { once: true }); return; }
    if (typeof tab !== 'undefined' && tab === 'mapa') pintarMapa(); else render();
    pintarYo();
  }, 150);
}

// Lo de los demás (sin ti) en un sitio: { fuimos: [[uid, m]], quiero: [...] }
function otrosEn(id) {
  const r = { fuimos: [], quiero: [], no: [] }, ms = NUBE.marcasGrupo[id] || {};
  for (const [uid, m] of Object.entries(ms)) if (uid !== (NUBE.user && NUBE.user.uid) && r[m.estado]) r[m.estado].push([uid, m]);
  return r;
}
const nadieFue = id => !Object.values(NUBE.marcasGrupo[id] || {}).some(m => m.estado === 'fuimos');
const perfilDe = uid => NUBE.miembros[uid] || { nombre: '…', emoji: '👤' };
// En la ficha abierta: quién fue (con sus ⭐) y quién quiere ir.
function grupoEnFicha(id) {
  if (!enGrupo()) return '';
  const o = otrosEn(id), linea = (ic, txt, l) => l.length ? `<div class="gl"><span class="gl-t">${ic} ${txt}</span>${l.map(([u, m]) =>
    `<span class="gm" title="${esc(perfilDe(u).nombre)}">${carita(perfilDe(u))}<span>${esc(perfilDe(u).nombre)}${m.estrellas ? ` <small>${'⭐'.repeat(m.estrellas)}</small>` : ''}</span></span>`).join('')}</div>` : '';
  const notas = [...o.fuimos, ...o.quiero].filter(([, m]) => m.nota).map(([u, m]) => `<div class="gnota">${iconoDe(perfilDe(u))} «${esc(m.nota)}»</div>`).join('');
  const h = linea('✅', 'Visitado por', o.fuimos) + linea('🔖', 'Quieren ir', o.quiero) + notas;
  return h ? `<div class="grupo-ficha">${h}</div>` : ''; // (v78) si nadie lo ha marcado, nada
}
// En la ficha cerrada y en el mapa: las caritas de quien fue (hasta 3).
function caritasMini(id) {
  if (!enGrupo()) return '';
  const f = otrosEn(id).fuimos; if (!f.length) return '';
  return `<span class="cmini" title="Visitado por: ${esc(f.map(([u]) => perfilDe(u).nombre).join(', '))}">${f.slice(0, 3).map(([u]) => iconoDe(perfilDe(u))).join('')}${f.length > 3 ? `<small>+${f.length - 3}</small>` : ''}</span>`;
}
// Pestaña Grupo: quién lleva más, últimas marcas y lo que nadie ha hecho.
// (v54) Sin «Quién lleva más» ni «Últimas marcas» (pedido del usuario): queda el aviso de planes y «Nadie ha ido todavía».
document.addEventListener('toggle', e => { if (e.target.dataset && 'ajustesg' in e.target.dataset) NUBE.ajustesAbiertos = e.target.open; }, true);
document.addEventListener('click', e => { if (e.target.closest('[data-nadie]')) { fTipo = fEst = fZona = ''; q = ''; fGrupo = 'nadie'; ir('sitios'); } });

// ---------- pestaña 👥 Grupo ----------
const carita = (p, uid) => `<span class="carita" style="--cc:${esc((p && p.color) || '#475569')}" title="${esc((p && p.nombre) || '')}">${iconoDe(p)}</span>`;
const VENTAJAS_GRUPO = `<ul class="ventajas"><li>✅ Ver quién ha visitado cada sitio y quién quiere ir 🔖</li><li>📅 Proponer planes y apuntarte con un toque</li>
  <li>👍 Decir qué días puedes (findes, festivos y vísperas)</li><li>➕ Añadir guachinches, restaurantes y eventos que conozcáis</li></ul>`;
['online', 'offline'].forEach(x => addEventListener(x, () => { if (NUBE.estado !== 'lista') repintarNube(); })); // (v190)
function viewNube() {
  const aviso = NUBE.msg ? `<div class="aviso">${esc(NUBE.msg)}</div>` : '';
  if (!nubeConfigurada()) return `<div class="vacio"><div class="grande">👥</div><p class="big">El grupo aún no está conectado</p>
    <p class="muted">Falta enlazar la app con Firebase (la nube de Google donde se compartirán las marcas). Mientras tanto, tus marcas se guardan solo en este móvil.</p></div>`;
  if (NUBE.estado === 'error') return aviso;
  if (NUBE.estado !== 'lista' && !navigator.onLine) return '<div class="vacio"><div class="grande">👥</div><p class="big">Sin conexión</p><p class="muted">El grupo aparecerá solo cuando vuelva internet. Lo demás funciona igual, y tus marcas se guardan en el móvil.</p></div>';
  if (NUBE.estado !== 'lista') return '<div class="vacio"><div class="grande">⏳</div>Conectando…<p class="muted">Mientras tanto, lo demás ya funciona. Si tarda, mira si tienes conexión.</p></div>';
  if (!NUBE.user && invitacion()) return `${aviso}${invitacionHTML()}<div class="card"><b>Qué ganas al entrar</b>${VENTAJAS_GRUPO}</div>
    <p class="muted">El grupo ve tu nombre, tu icono y lo que marques; tu correo no se enseña a nadie.</p>`;
  if (!NUBE.user) return `<div class="vacio"><div class="grande">👥</div><p class="big">Escapadas en grupo</p>
    <p class="muted">Entra con tu cuenta de Google (una vez en cada móvil) para crear tu grupo o unirte al de tu gente con su enlace o su código.</p></div>
    <div class="card"><b>Qué ganas al entrar</b>${VENTAJAS_GRUPO}</div>
    ${aviso}<button data-nube="entrar">Entrar con Google</button>
    <p class="muted">El grupo ve tu nombre, tu icono y lo que marques; tu correo no se enseña a nadie.</p>`;
  if (!NUBE.perfil) return '<div class="vacio"><div class="grande">⏳</div>Cargando tu perfil…</div>' + aviso;
  const p = NUBE.perfil;
  if (NUBE.editarPerfil) return `<h2>🙂 Tu perfil</h2>${aviso}
    <div class="card"><label class="muted" for="pf-nombre">Nombre que verá el grupo</label>
      <input id="pf-nombre" maxlength="40" value="${esc(p.nombre || '')}" autocomplete="nickname">
      <div class="pf-asi">${carita(p)}<span><b>Así te verán</b><small>El color es el aro que rodea tu icono: ayuda a distinguiros en planes y listas.</small></span></div>
      <h4>Color de tu aro</h4><div class="elige">${COLORES.map((c, i) => `<button class="color ${p.color === c ? 'on' : ''}" data-pfcolor="${c}" style="background:${c}" aria-label="Color ${NOM_COLOR[i]}" aria-pressed="${p.color === c}"></button>`).join('')}</div>
      ${elegirAvatarHTML(p.emoji)}<div class="pf-pie"><button data-nube="perfil">Guardar</button></div></div>`;
  const yo = `<div class="card row yo">${carita(p)}<div style="flex:1"><b>${esc(p.nombre)}</b><div class="muted">${esc(NUBE.user.email || '')}</div></div><button class="sec mini" data-nube="editar">✏️</button></div>`;
  if (!NUBE.grupo) return `${yo}${aviso}${invitacionHTML()}
    <h2>👥 Grupo</h2>
    <div class="card"><b>Qué ganas en un grupo</b>${VENTAJAS_GRUPO}</div>
    <div class="card"><p>¿Alguien te ha pasado un código? Escríbelo aquí:</p>
      <input id="codigo" aria-label="Código del grupo" placeholder="ABCD-2345" autocapitalize="characters" autocomplete="off" maxlength="12">
      <button data-nube="unirse" ${NUBE.ocupado ? 'disabled' : ''}>Unirme con código</button></div>
    <div class="card"><p>¿Eres el primero? Crea el grupo y pasa el código a los demás.</p>
      <input id="nombre-grupo" aria-label="Nombre del grupo" placeholder="Nombre del grupo (p. ej. Los primos)" maxlength="60">
      <button class="sec" data-nube="crear" ${NUBE.ocupado ? 'disabled' : ''}>Crear grupo</button></div>`;
  const g = NUBE.grupo, ms = (g.miembros || []).map(id => [id, NUBE.miembros[id]]);
  const mis = NUBE.misGrupos || [];
  const otros = `<details class="card otro-grupo" ${NUBE.abrirOtro ? 'open' : ''}><summary>➕ Unirme a otro grupo o crear uno</summary>
      <p class="muted">Puedes estar en varios (la familia, los hermanos…) y cambiar cuando quieras: cada grupo guarda sus planes.</p>
      <input id="codigo" aria-label="Código del grupo" placeholder="ABCD-2345" autocapitalize="characters" autocomplete="off" maxlength="12">
      <button data-nube="unirse" ${NUBE.ocupado ? 'disabled' : ''}>Unirme con código</button>
      <input id="nombre-grupo" aria-label="Nombre del grupo nuevo (p. ej. Hermanos)" placeholder="Nombre del grupo nuevo (p. ej. Hermanos)" maxlength="60">
      <button class="sec" data-nube="crear" ${NUBE.ocupado ? 'disabled' : ''}>Crear grupo</button></details>`;
  // (v150) Los planes, antes del pasaporte; y si aún no hay nadie más en el grupo, el código para invitar también.
  const invitar = `<div class="card"><div class="muted">Código para invitar</div><div class="codigo">${esc(codigoBonito(g.id))}</div>
      <button class="sec" data-nube="compartir">📤 Pasar el código</button></div>`;
  return grupoNuevoHTML({ yo, aviso: aviso + invitacionHTML(), g, ms, mis, otros });
}
document.addEventListener('click', e => {
  const em = e.target.closest('[data-pfemoji]'), co = e.target.closest('[data-pfcolor]');
  if (em || co) { const n = document.getElementById('pf-nombre'); if (n) NUBE.perfil.nombre = n.value; if (em) NUBE.perfil.emoji = em.dataset.pfemoji; else NUBE.perfil.color = co.dataset.pfcolor; render(); return; }
  const b = e.target.closest('[data-nube]'); if (!b) return;
  const a = b.dataset.nube, val = id => (document.getElementById(id) || {}).value;
  if (a === 'entrar') entrarGoogle();
  else if (a === 'aceptar') { const i = invitacion(); if (i) unirseGrupo(i.id); }
  else if (a === 'noinvita') { quitarInvitacion(); NUBE.msg = ''; render(); }
  else if (a === 'salir') salirCuenta();
  else if (a === 'editar') { NUBE.editarPerfil = true; render(); }
  else if (a === 'perfil') guardarPerfil(val('pf-nombre'), NUBE.perfil.emoji, NUBE.perfil.color);
  else if (a === 'crear') crearGrupo(val('nombre-grupo'));
  else if (a === 'unirse') unirseGrupo(val('codigo'));
  else if (a === 'compartir') compartirCodigo();
  else if (a === 'salirgrupo') salirGrupo();
});
