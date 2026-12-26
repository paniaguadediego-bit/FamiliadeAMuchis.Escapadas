'use strict';
// 🥔 La finca (v199, pedida por el usuario: «estilo Stardew Valley», del grupo, a ritmo de días y con premios por las escapadas).
// Un terreno de 25 parcelas para todo el grupo: uno planta, otro riega, otro cosecha; no hace falta coincidir. Nada se seca ni se pierde.
// Firestore: grupos/{gid}/finca/p0…p24 {cultivo, plantado, quien, riegos: {'AAAA-MM-DD': uid}} y j-{uid} {cosecha: {papa: 3}} (cada uno, lo suyo).
// Entregas (v200): e-{día en que empezó el encargo} {cultivo, n, quien}: solo se crea, así nadie entrega dos veces. En la despensa queda lo cosechado menos lo entregado.
// Sin grupo (o si la nube no deja), se juega en el móvil: `esc.finca`. Dibujos: herramientas/finca.py → icons/finca.png.
const FI_HOJA = /*HOJA*/"brote papa papa_l papa_f millo millo_l millo_f tomate tomate_l tomate_f vina vina_l vina_f platano platano_l platano_f calabaza calabaza_l calabaza_f aguacate aguacate_l aguacate_f strelitzia strelitzia_l strelitzia_f seca mojada hierba hierba2 casa maceta drago faro basilica piramide auditorio torre barca barril pino molino vela almendro charco tajinaste sombrilla bartolo pastor candelaria benavente gallina"/*FIN*/.split(' ');
const FI = 5, FI_T = 64, FI_COLS = 7, FI_FILAS = 11, FI_Y = 3; // parcelas por lado, píxeles por casilla, casillas de la escena y fila donde empieza el huerto
// dias: cuántos días distintos hay que regarla. Se abre con `c` cosechas entre todos o con `m` municipios visitados.
const CULTIVOS = { papa: { n: 'Papas', dias: 2, c: 0 }, millo: { n: 'Millo', dias: 3, c: 5 }, tomate: { n: 'Tomates', dias: 3, c: 12 }, vina: { n: 'Viña', dias: 5, c: 25 }, platano: { n: 'Plátanos', dias: 6, c: 40 },
  calabaza: { n: 'Calabazas', dias: 4, m: 1 }, aguacate: { n: 'Aguacates', dias: 6, m: 5 }, strelitzia: { n: 'Estrelitzias', dias: 4, m: 10 } };
const ADORNOS = { 'Icod de los Vinos': ['drago', 'Un drago'], 'Buenavista del Norte': ['faro', 'Un faro'], 'Candelaria': ['basilica', 'Una basílica'], 'Güímar': ['piramide', 'Una pirámide'], 'Santa Cruz de Tenerife': ['auditorio', 'El Auditorio'],
  'San Cristóbal de La Laguna': ['torre', 'Una torre'], 'La Laguna': ['torre', 'Una torre'], 'Puerto de la Cruz': ['barca', 'Una barca'], 'Tacoronte': ['barril', 'Un barril de vino'], 'Vilaflor': ['pino', 'Un pino'], 'Vilaflor de Chasna': ['pino', 'Un pino'], 'Arico': ['molino', 'Un aerogenerador'],
  'Granadilla de Abona': ['vela', 'Una vela de windsurf'], 'Santiago del Teide': ['almendro', 'Un almendro en flor'], 'Garachico': ['charco', 'Un charco'], 'La Orotava': ['tajinaste', 'Un tajinaste'], 'Arona': ['sombrilla', 'Una sombrilla'], 'Adeje': ['sombrilla', 'Una sombrilla'] };
// (v200) Vecinos con sus dichos y sus encargos. Inventados, menos Pepe Benavente (homenaje a un artista público): de él solo, el título de su tema y su programa; nada de frases que no dijo.
const VECINOS = {
  bartolo: { n: 'Cho Bartolo', d: ['¿Y qué hago, mi niño, me lo cargo al hombro?', '¡Chacho, qué papas más buenas!', 'Este saco no lo levanta ni un camello, muchacho.'] },
  pastor: { n: 'Cho Juan, el pastor', d: ['Leche y gofio, como Dios manda.', 'Las cabras me saben el camino mejor que yo.', '¿Y no habrá un fisquito de queso?'] },
  candelaria: { n: 'Cha Candelaria', d: ['¡Agüita, cómo está el huerto!', 'Mi niño, come algo, que estás flaquito.', 'Eso con un mojito queda de escándalo.'] },
  benavente: { n: 'Pepe Benavente', d: ['¡Quiero ser como Pepe!'] } };
const FI_ORDEN = ['bartolo', 'candelaria', 'benavente', 'pastor'];
// Lo que traen las entregas de todos: animales que se quedan a vivir y, al final, verbena. `av` = dibujo de los iconos de perfil.
const FI_LOGROS = [[1, 'Una gallina', 'gallina', 126, 144, 42], [2, 'Un gato', 'av-gato', 236, 84, 38], [4, 'Una cabra', 'av-cabra', 300, 78, 46], [6, 'Un perro', 'av-perro', 176, 82, 42], [8, 'Un camello', 'av-camello', 366, 82, 50], [10, 'Verbena con banderines', 'benavente', 0, 0, 0]];
const adornoDe = m => ADORNOS[m] || ['maceta', 'Una maceta de geranios'];

// ---------- datos ----------
let fiSem = load0('esc.semilla', 'papa'), fiMsg = '', fiCuando = 0, fiPremios = null;
function load0(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } } // app.js (load) se carga después
const fiGrupo = () => enGrupo() && !NUBE.fincaMal;
const fiYo = () => fiGrupo() ? NUBE.user.uid : 'yo';
const fiDatos = () => { const d = fiGrupo() ? NUBE.finca : load('esc.finca', null); return { p: (d && d.p) || {}, c: (d && d.c) || {}, e: (d && d.e) || {} }; };
const fiCol = () => NUBE.db.collection('grupos').doc(NUBE.grupo.id).collection('finca');
function seguirFinca(gid) {
  dejarFinca();
  NUBE.offFinca = NUBE.db.collection('grupos').doc(gid).collection('finca').onSnapshot(q => {
    const p = {}, c = {}, e = {};
    q.forEach(x => { const v = x.data() || {}; if (/^p\d+$/.test(x.id)) { if (Object.hasOwn(CULTIVOS, v.cultivo) && v.riegos && typeof v.riegos === 'object') p[x.id] = v; } else if (x.id.startsWith('j-')) c[x.id.slice(2)] = v.cosecha || {}; else if (x.id.startsWith('e-') && Object.hasOwn(CULTIVOS, v.cultivo) && Number.isFinite(v.n)) e[x.id.slice(2)] = v; });
    NUBE.finca = { p, c, e }; NUBE.fincaMal = false; if (tab === 'finca') fincaAlDia(); else if (tab === 'grupo') refrescarVista();
  }, () => { NUBE.fincaMal = true; if (tab === 'finca') render(); });
}
function dejarFinca() { if (NUBE.offFinca) NUBE.offFinca(); NUBE.offFinca = null; NUBE.finca = null; NUBE.fincaMal = false; }
const fiTotal = c => Object.values(c).reduce((a, x) => a + Object.values(x).reduce((b, n) => b + (Number.isFinite(n) ? n : 0), 0), 0);
const fiMunis = () => datosPasaporte().hechos;
const fiAbierta = (k, total, munis) => { const C = CULTIVOS[k]; return C.m ? munis >= C.m : total >= C.c; };
// Un riego cuenta al día siguiente. n = días ya crecidos; lista = se puede coger.
function fiEstado(v) {
  const C = CULTIVOS[v.cultivo], hoy = hoyISO(), n = Object.keys(v.riegos).filter(d => d < hoy).length, lista = n >= C.dias;
  return { C, n, lista, regada: !!v.riegos[hoy], faltan: Math.max(0, C.dias - n) };
}
function fiGuardar(id, v) { // null = queda vacía
  if (fiGrupo()) { const r = fiCol().doc(id); (v ? r.set(v) : r.delete()).catch(() => { fiMsg = 'No se pudo guardar en el grupo. Prueba otra vez en un rato.'; if (tab === 'finca') fincaAlDia(); });
    if (NUBE.finca) { if (v) NUBE.finca.p[id] = v; else delete NUBE.finca.p[id]; } return; }
  const d = fiDatos(); if (v) d.p[id] = v; else delete d.p[id]; save('esc.finca', d);
}
function fiSumar(k) {
  const u = fiYo(), d = fiDatos(), mio = { ...(d.c[u] || {}) }; mio[k] = (mio[k] || 0) + 1;
  if (fiGrupo()) { if (NUBE.finca) NUBE.finca.c[u] = mio; fiCol().doc('j-' + u).set({ cosecha: mio, actualizado: Date.now() }).catch(() => {}); }
  else { d.c[u] = mio; save('esc.finca', d); }
}
function fiRegar(id, v) {
  const hoy = hoyISO(), u = fiYo(), n = { ...v, riegos: { ...v.riegos, [hoy]: u } }; if (!fiGrupo()) return fiGuardar(id, n);
  if (NUBE.finca) NUBE.finca.p[id] = n; fiCol().doc(id).update({ ['riegos.' + hoy]: u }).catch(() => {}); // solo el riego de hoy: si sin conexión otra persona ya la cosechó o plantó otra cosa, no se pisa
}
// ---------- encargos (v200) ----------
// Cada 5 días viene un vecino, el mismo para todo el grupo (sale del calendario y del código), y pide algo que ya sepáis plantar.
function fiEncargo(mas = 0) { // mas = 1: el siguiente, para ir plantando
  const d = fiDatos(), hoy = hoyISO(), n = Math.round(Date.parse(hoy) / 864e5), b = Math.floor(n / 5) + mas, id = new Date(b * 5 * 864e5).toISOString().slice(0, 10);
  let h = b; for (const c of (fiGrupo() ? NUBE.grupo.id : 'yo')) h = (h * 31 + c.charCodeAt(0)) % 99991;
  const hecho = d.e[id], ks = Object.keys(CULTIVOS), quiere = ks[h % ks.length], k = hecho ? hecho.cultivo : fiAbierta(quiere, fiTotal(d.c), fiMunis().length) ? quiere : 'papa';
  return { id, v: FI_ORDEN[b % FI_ORDEN.length], k, n: hecho ? hecho.n : 2 + h % 3, hecho, quedan: 5 - (n - b * 5) };
}
const fiSuma = d => { const s = {}; for (const x of Object.values(d.c)) for (const [k, v] of Object.entries(x)) if (Object.hasOwn(CULTIVOS, k) && Number.isFinite(v)) s[k] = (s[k] || 0) + v; return s; };
const fiDespensa = d => { const s = fiSuma(d); for (const e of Object.values(d.e)) s[e.cultivo] = Math.max(0, (s[e.cultivo] || 0) - e.n); return s; };
function fiEntregar() {
  const q = fiEncargo(), d = fiDatos(); if (q.hecho || (fiDespensa(d)[q.k] || 0) < q.n) return;
  const v = { cultivo: q.k, n: q.n, quien: fiYo(), creado: Date.now() }, hay = Object.keys(d.e).length + 1, L = FI_LOGROS.find(l => l[0] === hay);
  if (fiGrupo()) { if (!NUBE.finca) return; NUBE.finca.e[q.id] = v; fiCol().doc('e-' + q.id).set(v).catch(() => {}); } // si otra persona se adelantó, manda la suya
  else { d.e[q.id] = v; save('esc.finca', d); }
  fiCuando = Date.now(); fiMsg = `${VECINOS[q.v].n} se lleva su encargo. ¡Muchas gracias!${L ? ` 🎉 ${L[1]} para la finca.` : ''}`; fincaAlDia();
}
let fiDicho = 0;
function fiBocadillo() { const b = document.querySelector('.fi-boca'); if (!b) return; const v = VECINOS[fiEncargo().v], t = v.d[fiDicho % v.d.length]; b.textContent = t; b.setAttribute('aria-label', `${v.n} dice: ${t} Tocar para que diga otra cosa`); }
async function fiCompartir() {
  const c = document.getElementById('finca'); if (!c) return;
  const b = await new Promise(ok => c.toBlob(ok, 'image/png')); if (!b) return; const f = new File([b], 'finca.png', { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], text: 'Mira cómo va la finca 🥔' }).catch(() => {}); return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'finca.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
const fiDias = n => n === 1 ? 'mañana' : `en ${n} días`;
function tocarParcela(i) {
  if (fiGrupo() && !NUBE.finca) return;
  fiCuando = Date.now(); const id = 'p' + i, hoy = hoyISO(), d = fiDatos(), v = d.p[id]; fiAndar(i);
  if (!v) {
    if (!fiAbierta(fiSem, fiTotal(d.c), fiMunis().length)) fiSem = 'papa';
    fiGuardar(id, { cultivo: fiSem, plantado: hoy, quien: fiYo(), riegos: { [hoy]: fiYo() } }); fiEfecto(i, 'agua');
    fiMsg = `${CULTIVOS[fiSem].n}: plantado y regado. Listo ${fiDias(CULTIVOS[fiSem].dias)} si se riega cada día.`;
  } else {
    const e = fiEstado(v);
    if (e.lista) {
      const antes = fiTotal(d.c); fiSumar(v.cultivo); fiGuardar(id, null); fiEfecto(i, v.cultivo + '_f'); const ahora = antes + 1;
      const nueva = Object.values(CULTIVOS).find(C => C.c && antes < C.c && ahora >= C.c); fiMsg = nueva ? `🎉 ¡Semilla nueva: ${nueva.n}! Lleváis ${ahora} cosechas.` : `${e.C.n}: ¡cosechado! Va${ahora === 1 ? '' : 'n'} ${ahora}.`;
    } else if (e.regada) { const u = v.riegos[hoy], p = fiGrupo() && u !== fiYo() && perfilDe(u); fiMsg = `Hoy ya está regado${p ? ` (${p.nombre || 'alguien del grupo'})` : ''}. ${e.C.n}: listo ${fiDias(e.faltan)}.`; }
    else { fiRegar(id, v); fiEfecto(i, 'agua'); fiMsg = `Regado. ${e.C.n}: listo ${fiDias(e.faltan)}${e.faltan > 1 ? ' si se riega cada día' : ''}.`; }
  }
  fincaAlDia();
}

// ---------- pantalla ----------
const fiDibujo = (k, z = 44) => { const i = FI_HOJA.indexOf(k); return `<i class="fi-d" aria-hidden="true" style="width:${z}px;height:${z}px;background-size:${8 * z}px auto;background-position:${-(i % 8) * z}px ${-Math.floor(i / 8) * z}px"></i>`; };
const fiNombre = i => { const v = fiDatos().p['p' + i]; if (!v) return `Parcela ${i + 1}: vacía, tocar para plantar`; const e = fiEstado(v); return `Parcela ${i + 1}: ${e.C.n}, ${e.lista ? 'tocar para cosechar' : e.regada ? 'regada hoy' : 'tocar para regar'}`; };
function fiResumen() { // para el botón de Grupo
  const l = Object.values(fiDatos().p).map(fiEstado), a = l.filter(e => e.lista).length, b = l.filter(e => !e.lista && !e.regada).length, q = fiEncargo();
  return !q.hecho && (fiDespensa(fiDatos())[q.k] || 0) >= q.n ? 'Encargo por entregar' : a ? `${a} por cosechar` : b ? `${b} por regar` : l.length ? 'Todo regado hoy' : enGrupo() ? 'Un huerto entre todos' : 'Planta, riega y cosecha';
}
function viewFinca() {
  const g = enGrupo(); if (g && !NUBE.offFinca) seguirFinca(NUBE.grupo.id);
  setTimeout(montarFinca); if (Date.now() - fiCuando > 15000) fiMsg = '';
  return `<button class="enlace volver-mas" data-tab="grupo">‹ Grupo</button>
    <div class="fi-cab"><h2>${g && !NUBE.fincaMal ? `La finca de ${esc(NUBE.grupo.nombre)}` : 'Tu finca'}</h2></div>
    ${g ? NUBE.fincaMal ? '<p class="card muted">No se ha podido abrir la finca del grupo. De momento juegas solo en este móvil.</p>' : '' : '<p class="muted">Es solo tuya, en este móvil. Con un grupo, la finca es de todos: uno planta, otro riega y otro cosecha.</p>'}
    <p class="fi-msg" role="status"></p>
    <div class="fi-sem" role="group" aria-label="Qué plantar"></div>
    <div class="fi-esc"><canvas id="finca" width="${FI_COLS * FI_T}" height="${FI_FILAS * FI_T}" aria-hidden="true"></canvas>
      <div class="fi-huerto" role="group" aria-label="Huerto">${Array.from({ length: FI * FI }, (_, i) => `<button data-parcela="${i}"></button>`).join('')}</div><button class="fi-boca" data-fidicho></button></div>
    <div class="fi-bajo"></div>`;
}
function fiSemHTML() {
  const t = fiTotal(fiDatos().c), n = fiMunis().length, hay = Object.keys(CULTIVOS).filter(k => fiAbierta(k, t, n)); if (!hay.includes(fiSem)) fiSem = 'papa';
  return `<span aria-hidden="true">Plantar</span>` + hay.map(k => `<button class="${k === fiSem ? 'on' : ''}" data-semilla="${k}" aria-pressed="${k === fiSem}" aria-label="${CULTIVOS[k].n}, ${CULTIVOS[k].dias} días">${fiDibujo(k + '_f', 36)}</button>`).join('');
}
function fiBajoHTML() {
  const d = fiDatos(), total = fiTotal(d.c), munis = fiMunis(), n = munis.length, yo = fiYo(), cerradas = Object.entries(CULTIVOS).filter(([k]) => !fiAbierta(k, total, n));
  const falta = C => C.m ? `${C.m} ${C.m === 1 ? 'municipio visitado' : 'municipios visitados'}` : `${C.c} cosechas`;
  const suma = fiSuma(d);
  const quien = fiGrupo() ? Object.keys(d.c).filter(u => NUBE.miembros[u]).map(u => [u, fiTotal({ u: d.c[u] })]).sort((a, b) => b[1] - a[1]) : [];
  const q = fiEncargo(), V = VECINOS[q.v], tengo = fiDespensa(d), hay = tengo[q.k] || 0, ne = Object.keys(d.e).length, sig = FI_LOGROS.find(l => l[0] > ne), prox = fiEncargo(1);
  const enc = `<h3>Encargo de ${V.n}</h3><div class="fi-enc">${fiDibujo(q.k + '_f', 48)}<span><b>${q.n} de ${CULTIVOS[q.k].n.toLowerCase()}</b><small>${q.hecho ? `Entregado${fiGrupo() && NUBE.miembros[q.hecho.quien] ? ` por ${esc(q.hecho.quien === yo ? 'ti' : perfilDe(q.hecho.quien).nombre || '')}` : ''}. Vuelve otro vecino ${fiDias(q.quedan)}.` : `Hay ${hay} en la despensa. ${q.quedan === 1 ? 'Último día.' : `Quedan ${q.quedan} días.`}`}</small></span>${q.hecho ? '' : `<button data-fientrega ${hay < q.n ? 'disabled' : ''}>Entregar</button>`}</div>
    <p class="muted">Después, ${VECINOS[prox.v].n} querrá ${prox.n} de ${CULTIVOS[prox.k].n.toLowerCase()}. Entregas: ${ne}.${sig ? ` Con ${sig[0]} llega: ${sig[1].toLowerCase()}.` : ' ¡La finca está completa!'}</p>`;
  return `${enc}${cerradas.length ? `<h3>Próximas semillas</h3><div class="fi-prox">${cerradas.map(([k, C]) => `<span>${fiDibujo(k + '_f', 40)}<b>${C.n}</b><small>Con ${falta(C)}</small></span>`).join('')}</div>` : ''}
    <h3>Cosechado <small>${total}</small></h3>${total ? `<div class="fi-alm">${Object.entries(suma).map(([k, v]) => `<span>${fiDibujo(k + '_f', 32)}<b>${v}</b><small>quedan ${tengo[k] || 0}</small><span class="vh">${CULTIVOS[k].n}</span></span>`).join('')}</div>` : '<p class="muted">Nada todavía. Toca una parcela para plantar tus primeras papas.</p>'}
    ${quien.length > 1 ? `<div class="fi-gente">${quien.map(([u, v]) => `<span>${carita(perfilDe(u))} ${esc(u === yo ? 'Tú' : perfilDe(u).nombre || '')} <b>${v}</b></span>`).join('')}</div>` : ''}
    <h3>Adornos <small>${n} de ${MUNICIPIOS.length}</small></h3><p class="muted">Cada municipio que visitáis trae uno a la finca: marca «Visitado» en cualquiera de sus sitios.</p>
    ${n ? `<div class="fi-ado">${munis.map(m => `<span>${fiDibujo(adornoDe(m)[0], 40)}<small>${esc(m.replace(/ de (Abona|Acentejo|Chasna|Tenerife|los Vinos|Isora|la Rambla)$/, ''))}</small></span>`).join('')}</div>` : ''}
    <button class="sec" data-ficomparte>📤 Compartir una foto de la finca</button>
    <details class="fi-como"><summary>Cómo se juega</summary><p>Toca una parcela vacía para plantar, y una plantada para regarla. Cada día regado crece un poco, y cuando brilla se cosecha con otro toque. Si un día nadie riega, espera: no se seca ni se pierde nada.</p><p>Cada 5 días viene un vecino con un encargo. Al entregarlo sale de la despensa, y con las entregas van llegando animales.</p></details>`;
}
function fincaAlDia() { // al día sin repintar la escena (no se pierde ni el foco ni a dónde va tu personaje)
  const c = document.querySelector('.fi-bajo'), s = document.querySelector('.fi-sem'); if (!c) return;
  const abierto = c.querySelector('details[open]'), foco = document.activeElement && document.activeElement.dataset.semilla; c.innerHTML = fiBajoHTML(); s.innerHTML = fiSemHTML(); if (abierto) c.querySelector('details').open = true; if (foco) { const b = s.querySelector(`[data-semilla="${foco}"]`); if (b) b.focus({ preventScroll: true }); }
  document.querySelectorAll('[data-parcela]').forEach(b => b.setAttribute('aria-label', fiNombre(+b.dataset.parcela)));
  const m = document.querySelector('.fi-msg'), l = Object.values(fiDatos().p).map(fiEstado); if (m) m.textContent = fiGrupo() && !NUBE.finca ? '⏳ Abriendo la finca…' : fiMsg || (l.length ? `Hoy: ${l.filter(e => e.lista).length} por cosechar y ${l.filter(e => !e.lista && !e.regada).length} por regar.` : 'Toca una parcela para plantar.');
  fiBocadillo(); fiPremios = null; fiPinta();
}
document.addEventListener('click', e => {
  if (e.target.closest('[data-fidicho]')) { fiDicho++; return fiBocadillo(); }
  if (e.target.closest('[data-fientrega]')) return fiEntregar();
  if (e.target.closest('[data-ficomparte]')) return fiCompartir();
  const b = e.target.closest('[data-parcela]'); if (b) return tocarParcela(+b.dataset.parcela);
  const s = e.target.closest('[data-semilla]'); if (s) { fiSem = s.dataset.semilla; save('esc.semilla', fiSem); fiCuando = Date.now(); fiMsg = `Semilla: ${CULTIVOS[fiSem].n} (${CULTIVOS[fiSem].dias} días). Toca una parcela vacía.`; fincaAlDia(); }
});

// ---------- la escena ----------
const fiImg = new Image(), fiCaras = new Image(); let fiPos = null, fiMeta = null, fiMira = 1, fiFx = [], fiCorre = 0, fiTic = 0;
const fiQuieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const fiCasilla = i => ({ x: (1 + i % FI) * FI_T, y: (FI_Y + Math.floor(i / FI)) * FI_T });
function montarFinca() {
  if (!document.getElementById('finca')) return;
  for (const [im, src] of [[fiImg, 'icons/finca.png'], [fiCaras, 'icons/avatares.png']]) if (!im.src) { im.onload = fiPinta; im.src = src; }
  if (!fiPos) fiPos = { x: 2 * FI_T, y: 2 * FI_T }; fincaAlDia(); fiBucle();
}
function fiAndar(i) { const c = fiCasilla(i), m = { x: c.x + (c.x >= 3 * FI_T ? -34 : 34), y: c.y - 6 }; if (!fiPos || fiQuieto()) fiPos = m; else fiMeta = m; fiMira = c.x >= m.x ? 1 : -1; fiBucle(); }
function fiEfecto(i, que) { if (fiQuieto()) return; const c = fiCasilla(i), t = performance.now(); if (que === 'agua') for (let k = 0; k < 9; k++) fiFx.push({ t: t + k * 45, d: 420, x: c.x + 12 + (k * 23) % 42, y: c.y - 8, vy: 44, que }); else fiFx.push({ t, d: 900, x: c.x + 8, y: c.y, vy: -58, que }); fiBucle(); }
function fiBucle() { // solo corre mientras algo se mueve
  if (fiCorre) return; let antes = performance.now();
  const paso = t => { fiCorre = 0; if (tab !== 'finca' || document.hidden) return; const dt = Math.min(60, t - antes); antes = t;
    if (fiMeta) { const dx = fiMeta.x - fiPos.x, dy = fiMeta.y - fiPos.y, d = Math.hypot(dx, dy), v = dt * .42; if (d <= v) { fiPos = fiMeta; fiMeta = null; } else fiPos = { x: fiPos.x + dx / d * v, y: fiPos.y + dy / d * v }; fiTic += dt; }
    fiFx = fiFx.filter(f => t < f.t + f.d); fiPinta(); if (fiMeta || fiFx.length) fiCorre = requestAnimationFrame(paso); };
  fiCorre = requestAnimationFrame(paso);
}
function fiGente(x, p, px, py, anda) { // un personaje: el icono de su perfil; una cara o un emoji van sobre un cuerpo de su color
  const a = AV[p.emoji], T = FI_T; x.fillStyle = 'rgb(0 0 0 / .22)'; x.beginPath(); x.ellipse(px + 32, py + 61, 15, 4, 0, 0, 7); x.fill();
  if (a && !a.cara && fiCaras.complete) { const sx = a.i % 8 * T, sy = Math.floor(a.i / 8) * T, k = anda ? Math.floor(fiTic / 110) % 2 : -1, bota = anda ? -2 * k : 0; // al andar, un pie arriba y otro abajo
    x.drawImage(fiCaras, sx, sy, T, 50, px, py + bota, T, 50); x.drawImage(fiCaras, sx, sy + 50, 32, 14, px, py + 50 - (k === 0 ? 4 : 0), 32, 14); x.drawImage(fiCaras, sx + 32, sy + 50, 32, 14, px + 32, py + 50 - (k === 1 ? 4 : 0), 32, 14); return; }
  x.fillStyle = '#1b1026'; x.fillRect(px + 20, py + 36, 24, 24); x.fillStyle = /^#[0-9a-f]{6}$/i.test(p.color) ? p.color : '#475569'; x.fillRect(px + 22, py + 38, 20, 14); x.fillStyle = '#3a3048'; x.fillRect(px + 22, py + 52, 9, 7); x.fillRect(px + 33, py + 52, 9, 7);
  if (a && fiCaras.complete) x.drawImage(fiCaras, a.i % 8 * T, Math.floor(a.i / 8) * T, T, T, px + 9, py - 4, 46, 46);
  else { x.font = '32px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#000'; x.fillText(p.emoji && !p.emoji.startsWith('av-') ? p.emoji : '🙂', px + 32, py + 22); }
}
function fiPinta() {
  const c = document.getElementById('finca'); if (!c || !fiImg.complete || !fiImg.naturalWidth) return;
  const x = c.getContext('2d'), T = FI_T, W = FI_COLS * T, pon = (k, px, py, z = T) => { const i = FI_HOJA.indexOf(k); x.drawImage(fiImg, i % 8 * T, Math.floor(i / 8) * T, T, T, Math.round(px), Math.round(py), z, z); };
  x.imageSmoothingEnabled = false;
  // Cielo según la hora, el mar de nubes y el Teide.
  const h = new Date().getHours(), cielo = h < 7 || h >= 20 ? ['#1d2350', '#2c3570', '#46508c'] : h < 9 || h >= 18 ? ['#f08a5d', '#f7b27a', '#fbd6a2'] : ['#6fc1ee', '#96d4f4', '#bfe6fa'];
  cielo.forEach((k, i) => { x.fillStyle = k; x.fillRect(0, i * 40, W, 48); });
  const monte = (pts, col) => { x.fillStyle = col; x.beginPath(); pts.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b)); x.fill(); };
  monte([[60, 128], [196, 34], [214, 26], [236, 26], [252, 36], [400, 128]], '#8a7480'); monte([[196, 34], [214, 26], [236, 26], [252, 36], [240, 52], [226, 42], [212, 54]], '#f4f1f6'); monte([[236, 26], [252, 36], [400, 128], [270, 128]], '#75606d');
  monte([[0, 128], [0, 92], [70, 80], [150, 104], [250, 96], [340, 108], [W, 84], [W, 128]], '#4f8a4a');
  for (let f = 2; f < FI_FILAS; f++) for (let k = 0; k < FI_COLS; k++) pon((f * 3 + k * 5) % 4 ? 'hierba' : 'hierba2', k * T, f * T);
  const d = fiDatos(), hoy = hoyISO(); pon('casa', 0, T + 18, 110);
  const ne = Object.keys(d.e).length, de = (k, px, py, z) => { if (!k.startsWith('av-')) return pon(k, px, py, z); const a = AV[k]; if (fiCaras.complete && fiCaras.naturalWidth) x.drawImage(fiCaras, a.i % 8 * T, Math.floor(a.i / 8) * T, T, T, px, py, z, z); };
  FI_LOGROS.forEach(([n, , k, px, py, z]) => { if (z && ne >= n) de(k, px, py, z); });
  if (ne >= 10) for (let i = 0; i < 14; i++) { const px = 112 + i * 24; x.fillStyle = ['#ffd400', '#e2405f', '#2c6fbf', '#ffffff'][i % 4]; x.beginPath(); x.moveTo(px, 122); x.lineTo(px + 18, 122); x.lineTo(px + 9, 138); x.fill(); }
  // Un sitio fijo por municipio: a los lados del huerto y las tres filas de abajo.
  if (!fiPremios) fiPremios = new Set(fiMunis());
  MUNICIPIOS.forEach((m, i) => { if (!fiPremios.has(m)) return; const px = i < 10 ? (i % 2 ? 6 : 0) * T : (i - 10) % 7 * T, py = i < 10 ? (FI_Y + (i >> 1)) * T : (FI_Y + FI + Math.floor((i - 10) / 7)) * T; pon(adornoDe(m)[0], px + 4, py + 4, 56); });
  const fig = [], hoyAqui = new Set();
  for (let i = 0; i < FI * FI; i++) {
    const { x: px, y: py } = fiCasilla(i), v = d.p['p' + i], e = v && fiEstado(v); pon(e && e.regada ? 'mojada' : 'seca', px, py); if (!v) continue;
    pon(e.lista ? v.cultivo + '_l' : e.n * 2 >= e.C.dias ? v.cultivo : 'brote', px, py - 4);
    if (e.lista) { x.fillStyle = '#fff6b0'; for (const [a, b] of [[8, 12], [52, 8], [54, 44]]) { x.fillRect(px + a - 1, py + b - 5, 3, 11); x.fillRect(px + a - 5, py + b - 1, 11, 3); } }
    else if (!e.regada) { x.fillStyle = '#1b1026'; x.beginPath(); x.arc(px + 52, py + 13, 10, 0, 7); x.fill(); x.fillStyle = '#6fd0ff'; x.beginPath(); x.moveTo(px + 52, py + 5); x.lineTo(px + 57, py + 14); x.arc(px + 52, py + 15, 5, 0, Math.PI); x.fill(); }
    if (v.riegos[hoy]) hoyAqui.add(v.riegos[hoy]); if (v.plantado === hoy) hoyAqui.add(v.quien);
  }
  // Quien ha pasado hoy por la finca, delante de la casa.
  if (fiGrupo()) [...hoyAqui].filter(u => u !== fiYo() && NUBE.miembros[u]).slice(0, 2).forEach((u, i) => fig.push([perfilDe(u), (3.2 + i) * T, 2 * T - 2, false]));
  if (fiPos) fig.push([(NUBE.user && NUBE.perfil) || { emoji: 'av-senderista' }, fiPos.x, fiPos.y, !!fiMeta]);
  pon(fiEncargo().v, 5.7 * T, 2 * T - 6, 70);
  fig.sort((a, b) => a[2] - b[2]).forEach(f => fiGente(x, ...f));
  const t = performance.now(); for (const f of fiFx) { const q = (t - f.t) / f.d; if (q < 0) continue; if (f.que === 'agua') { x.fillStyle = '#6fd0ff'; x.fillRect(f.x, f.y + f.vy * q, 4, 9); } else { x.globalAlpha = 1 - q * q; pon(f.que, f.x, f.y + f.vy * q, 48); x.globalAlpha = 1; } }
}
addEventListener('visibilitychange', () => { if (!document.hidden && tab === 'finca') fincaAlDia(); });
