'use strict';
// 🥔 La finca (v199, pedida por el usuario: «estilo Stardew Valley», del grupo, a ritmo de días y con premios por las escapadas).
// Un terreno de 25 parcelas para todo el grupo: uno planta, otro riega, otro cosecha; no hace falta coincidir. Nada se seca ni se pierde.
// Firestore: grupos/{gid}/finca/p0…p24 {cultivo, plantado, quien, riegos: {'AAAA-MM-DD': uid}} y j-{uid} {cosecha: {papa: 3}} (cada uno, lo suyo).
// Entregas (v200): e-{día en que empezó el encargo} {cultivo, n, quien}: solo se crea, así nadie entrega dos veces. En la despensa queda lo cosechado menos lo entregado.
// Sin grupo (o si la nube no deja), se juega en el móvil: `esc.finca`. Dibujos: herramientas/finca.py → icons/finca.png.
const FI_HOJA = /*HOJA*/"brote papa papa_l papa_f millo millo_l millo_f tomate tomate_l tomate_f vina vina_l vina_f platano platano_l platano_f calabaza calabaza_l calabaza_f aguacate aguacate_l aguacate_f strelitzia strelitzia_l strelitzia_f seca mojada hierba hierba2 casa maceta drago faro basilica piramide auditorio torre barca barril pino molino vela almendro charco tajinaste sombrilla chicharro salema sargo cabrilla vieja bocinegro sama medregal mermelada bizcocho arrugadas viejapapas potaje escaldon caldo crema ensalada bi_lagarto bi_pinzon bi_presa bi_cabra bi_camello bi_cochino morena pulpo cholla mora tomillo berros castana almendra tuno seta gramola chimenea telescopio futbolin bartolo pastor candelaria benavente gallina yeray azada regadera cama sofa mesa silla tele cocina nevera estanteria lampara alfombra cesta hamaca surf acuario cuadro ventana timple farolillos"/*FIN*/.split(' ');
const FI = 5, FI_T = 64, FI_COLS = 7, FI_FILAS = 11, FI_Y = 3; // parcelas por lado, píxeles por casilla, casillas de la escena y fila donde empieza el huerto
// dias: cuántos días distintos hay que regarla. Se abre con `c` cosechas entre todos o con `m` municipios visitados.
const CULTIVOS = { papa: { n: 'Papas', dias: 2, c: 0 }, millo: { n: 'Millo', dias: 3, c: 5 }, tomate: { n: 'Tomates', dias: 3, c: 12 }, vina: { n: 'Viña', dias: 5, c: 25 }, platano: { n: 'Plátanos', dias: 6, c: 40 },
  calabaza: { n: 'Calabazas', dias: 4, m: 1 }, aguacate: { n: 'Aguacates', dias: 6, m: 5 }, strelitzia: { n: 'Estrelitzias', dias: 4, m: 10 } };
const ADORNOS = { 'Icod de los Vinos': ['drago', 'Un drago'], 'Buenavista del Norte': ['faro', 'Un faro'], 'Candelaria': ['basilica', 'Una basílica'], 'Güímar': ['piramide', 'Una pirámide'], 'Santa Cruz de Tenerife': ['auditorio', 'El Auditorio'],
  'San Cristóbal de La Laguna': ['torre', 'Una torre'], 'La Laguna': ['torre', 'Una torre'], 'Puerto de la Cruz': ['barca', 'Una barca'], 'Tacoronte': ['barril', 'Un barril de vino'], 'Vilaflor': ['pino', 'Un pino'], 'Vilaflor de Chasna': ['pino', 'Un pino'], 'Arico': ['molino', 'Un aerogenerador'],
  'Granadilla de Abona': ['vela', 'Una vela de windsurf'], 'Santiago del Teide': ['almendro', 'Un almendro en flor'], 'Garachico': ['charco', 'Un charco'], 'La Orotava': ['tajinaste', 'Un tajinaste'], 'Arona': ['sombrilla', 'Una sombrilla'], 'Adeje': ['sombrilla', 'Una sombrilla'] };
// (v200) Vecinos con sus dichos y sus encargos. Inventados, menos Pepe Benavente (homenaje a un artista público): de él solo, el título de su tema y su programa; nada de frases que no dijo.
const VECINOS = {
  bartolo: { n: 'Cho Bartolo', d: ['¿Y qué hago, mi niño, me lo cargo al hombro?', '¡Chacho, qué papas más buenas!', 'Este saco no lo levanta ni un camello, muchacho.', 'Yo cola hago hasta para salir de mi casa.'] },
  pastor: { n: 'Cho Juan, el pastor', d: ['Leche y gofio, como Dios manda.', 'Las cabras me saben el camino mejor que yo.', '¿Y no habrá un fisquito de queso?', 'Aquí arriba no hay ni cobertura ni prisa.'] },
  candelaria: { n: 'Cha Candelaria', d: ['¡Agüita, cómo está el huerto!', 'Mi niño, come algo, que estás flaquito.', 'Eso con un mojito queda de escándalo.', 'Todo sube menos la pensión.'] },
  benavente: { n: 'Pepe Benavente', d: ['¡Quiero ser como Pepe!'] },
  yeray: { n: 'Yeray', d: ['¡Chacho! ¡Corre, que esto está lleno de coyotes!', 'Busco piso. Bueno, busco cuarto. Bueno, busco sofá.', 'Hoy vine en guagua. Salí ayer.'] } };
// (v201) Charlas entre vecinos: [quién, qué]. Los temas salen de las encuestas de 2026 (fuentes en IDEAS.md); la queja va a la situación, nunca a un colectivo.
// Pepe Benavente no opina de nada: es una persona real y solo dice su frase.
const FI_CHARLAS = [
  [['bartolo', 'Salí a las seis y llegué a las nueve. ¡La TF-5, mi niña!'], ['candelaria', 'Muchacho, ¿y de dónde venías?'], ['bartolo', 'De La Orotava.'], ['candelaria', 'Caminando llegabas antes.']],
  [['yeray', 'Me piden medio sueldo por un cuarto sin ventana.'], ['candelaria', '¿Medio? Dirás el sueldo entero.'], ['yeray', 'Pues me quedo en casa de mi madre hasta los cincuenta.'], ['candelaria', 'Tu madre ya se lo huele, mi niño.']],
  [['bartolo', 'El edificio de mi hermana ya es todo vacacional.'], ['pastor', '¿Y ella qué dice?'], ['bartolo', 'Que de vecino solo le queda el ruido de las maletas.']],
  [['pastor', 'Hoy me sacaron más fotos que al Teide.'], ['yeray', '¿Y les cobraste?'], ['pastor', 'Yo no. Pero la cabra se comió un sombrero.']],
  [['candelaria', 'Si el turismo va tan bien, ¿por qué el sueldo va tan mal?'], ['yeray', 'Eso digo yo, que trabajo en un hotel y no me da ni para el desayuno.'], ['candelaria', 'Vente, que hay potaje.']],
  [['candelaria', 'Ya me dieron cita con el especialista.'], ['bartolo', '¿Para cuándo?'], ['candelaria', 'Para cuando se me haya pasado.'], ['bartolo', 'Pues mira, así no falla.']],
  [['pastor', 'Urgencias, a tope. Cada vez somos más, y quien viene de fuera también se pone malo.'], ['candelaria', 'Normal, mi niño. Lo que no crecen son las camas.']],
  [['candelaria', 'Fui a por cuatro cosas y se me fue medio sueldo.'], ['bartolo', '¿Y qué compraste?'], ['candelaria', 'Tres. La cuarta la devolví.']],
  [['yeray', 'Una hora buscando aparcamiento en Santa Cruz.'], ['bartolo', '¿Y dónde lo dejaste?'], ['yeray', 'En La Laguna. Volví en tranvía.']],
  [['yeray', 'La guagua pasó llena y ni paró.'], ['pastor', 'Mi camello siempre tiene sitio.'], ['yeray', '¿Y llega a la hora?'], ['pastor', 'Igual que la guagua.']],
  [['bartolo', 'Quedé en el sur a las ocho.'], ['yeray', '¿Y qué tal?'], ['bartolo', 'Llegué hoy. Era el martes.'], ['yeray', 'La TF-1, ¿no?']],
  [['bartolo', 'Fui a la playa y no cabía ni la toalla.'], ['pastor', '¿Y qué hiciste?'], ['bartolo', 'Me senté en la nevera.']],
  [['candelaria', 'Ayer limpié todos los cristales.'], ['pastor', 'Y hoy entró la calima.'], ['candelaria', '¡Chacho, qué puntería!']],
  [['bartolo', 'Papas bonitas, con su piel y arrugadas.'], ['pastor', '¿Y el mojo?'], ['bartolo', 'El de mi madre. Lo demás es salsa.']],
  [['yeray', '¡Chacho! ¡Corre, que esto está lleno de coyotes!'], ['pastor', 'Son las cabras, Yeray.'], ['yeray', 'Pues corren igual.']],
  [['candelaria', 'Pepe, ¿y esa verbena para cuándo?'], ['benavente', '¡Quiero ser como Pepe!'], ['candelaria', 'Y yo, mi niño, y yo.']],
];
const FI_ORDEN = ['bartolo', 'candelaria', 'benavente', 'pastor'];
// Lo que traen las entregas de todos: animales que se quedan a vivir y, al final, verbena. `av` = dibujo de los iconos de perfil.
const FI_LOGROS = [[1, 'Una gallina', 'gallina'], [2, 'Un gato', 'av-gato'], [4, 'Una cabra', 'av-cabra'], [6, 'Un perro', 'av-perro'], [8, 'Un camello', 'av-camello'], [10, 'Verbena con banderines']];
const adornoDe = m => ADORNOS[m] || ['maceta', 'Una maceta de geranios'];

// ---------- datos ----------
let fiSem = load0('esc.semilla', 'papa'), fiMsg = '', fiCuando = 0, fiPremios = null;
function load0(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } } // app.js (load) se carga después
const fiGrupo = () => enGrupo() && !NUBE.fincaMal;
const fiYo = () => fiGrupo() ? NUBE.user.uid : 'yo';
const fiDatos = () => { const d = fiGrupo() ? NUBE.finca : load('esc.finca', null); return { p: (d && d.p) || {}, c: (d && d.c) || {}, e: (d && d.e) || {}, h: (d && d.h) || {} }; };
const fiCol = () => NUBE.db.collection('grupos').doc(NUBE.grupo.id).collection('finca');
function seguirFinca(gid) {
  dejarFinca();
  NUBE.offFinca = NUBE.db.collection('grupos').doc(gid).collection('finca').onSnapshot(q => {
    const p = {}, c = {}, e = {}, h = {}, m = {}, a = {};
    q.forEach(x => { const v = x.data() || {}; if (/^p\d+$/.test(x.id)) { if (Object.hasOwn(CULTIVOS, v.cultivo) && v.riegos && typeof v.riegos === 'object') p[x.id] = v; } else if (x.id.startsWith('j-')) c[x.id.slice(2)] = v.cosecha || {}; else if (x.id.startsWith('e-') && Object.hasOwn(CULTIVOS, v.cultivo) && Number.isFinite(v.n)) e[x.id.slice(2)] = v; else if (x.id.startsWith('h-')) h[x.id.slice(2)] = caLimpia(v); else if (x.id.startsWith('m-')) { const u = x.id.slice(2); if (u === NUBE.user.uid) ofLlega(v); m[u] = ofLimpia(v).gasto; } else if (x.id.startsWith('a-')) { const u = x.id.slice(2); if (u === NUBE.user.uid) biLlega(v); a[u] = biLimpia(v).bichos; } });
    NUBE.finca = { p, c, e, h, m, a }; NUBE.fincaMal = false; if (tab === 'finca') fincaAlDia(); else if (tab === 'grupo') refrescarVista();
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
const fiDespensa = d => { const s = fiSuma(d); for (const e of Object.values(d.e)) s[e.cultivo] = Math.max(0, (s[e.cultivo] || 0) - e.n); for (const g of ofGastos()) for (const [k, n] of Object.entries(g)) s[k] = Math.max(0, (s[k] || 0) - n); return s; };
function fiEntregar() {
  const q = fiEncargo(), d = fiDatos(); if (q.hecho || (fiDespensa(d)[q.k] || 0) < q.n) return;
  const v = { cultivo: q.k, n: q.n, quien: fiYo(), creado: Date.now() }, hay = Object.keys(d.e).length + 1, L = FI_LOGROS.find(l => l[0] === hay);
  if (fiGrupo()) { if (!NUBE.finca) return; NUBE.finca.e[q.id] = v; fiCol().doc('e-' + q.id).set(v).catch(() => {}); } // si otra persona se adelantó, manda la suya
  else { d.e[q.id] = v; save('esc.finca', d); }
  fiCuando = Date.now(); fiMsg = `${VECINOS[q.v].n} se lleva su encargo. ¡Muchas gracias!${L ? ` 🎉 ${L[1]} para la finca.` : ''}`; fincaAlDia();
}
let fiDicho = 0, fiHabla = null;
function fiDice(k, texto) { // un solo bocadillo a la vez, encima de quien habla (k = null: ninguno)
  const b = document.querySelector('.fi-boca'); fiHabla = k; if (!b) return; b.hidden = !k; if (!k) return;
  const a = fiAg[k]; b.textContent = texto; b.setAttribute('aria-label', `${VECINOS[k].n} dice: ${texto}`);
  const W = b.parentNode.clientWidth, x = (a.x + 32) / (FI_COLS * FI_T) * W, w = b.offsetWidth, l = Math.max(6, Math.min(W - w - 6, x - w / 2)); b.style.left = l + 'px'; b.style.bottom = (1 - (a.y + 2) / (FI_FILAS * FI_T)) * 100 + '%'; b.style.setProperty('--cola', Math.max(16, Math.min(w - 22, x - l)) - 7 + 'px');
}
const fiFrase = k => { const l = VECINOS[k].d; return l[fiDicho++ % l.length]; };
async function fiCompartir() {
  const c = document.getElementById('finca'); if (!c) return;
  const b = await new Promise(ok => c.toBlob(ok, 'image/png')); if (!b) return; const f = new File([b], 'finca.png', { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], text: 'Mira cómo va la finca 🥔' }).catch(() => {}); return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'finca.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
const fiDias = n => n === 1 ? 'mañana' : `en ${n} días`;
// Tocar apunta la tarea: tu personaje va andando, la hace y sigue con la siguiente. Sin animaciones (o al irse de la pantalla), se hace al momento.
let fiCola = [], fiHaz = null;
function tocarParcela(i) {
  if (fiGrupo() && !NUBE.finca) return;
  fiCuando = Date.now(); const v = fiDatos().p['p' + i], e = v && fiEstado(v);
  if (fiQuieto() || (v && !e.lista && e.regada)) return fiHacer(i, fiSem);
  if (fiCola.some(j => j.i === i)) return;
  fiCola = fiCola.filter(j => j.i !== undefined); fiCola.push({ i, sem: fiSem });
  fiMsg = fiCola.length > 1 ? `${fiCola.length} tareas apuntadas.` : !v ? `Voy a plantar: ${CULTIVOS[fiSem].n.toLowerCase()}.` : e.lista ? 'Voy a cosechar.' : 'Voy a regar.'; fincaAlDia();
}
function fiHacer(i, sem) {
  fiCuando = Date.now(); const id = 'p' + i, hoy = hoyISO(), d = fiDatos(), v = d.p[id];
  if (!v) {
    if (!fiAbierta(sem, fiTotal(d.c), fiMunis().length)) sem = 'papa';
    fiGuardar(id, { cultivo: sem, plantado: hoy, quien: fiYo(), riegos: { [hoy]: fiYo() } });
    fiMsg = `${CULTIVOS[sem].n}: plantado y regado. Listo ${fiDias(CULTIVOS[sem].dias)} si se riega cada día.`;
  } else {
    const e = fiEstado(v);
    if (e.lista) {
      const antes = fiTotal(d.c); fiSumar(v.cultivo); fiGuardar(id, null); const c = fiCasilla(i); if (!fiQuieto()) fiFx.push({ t: fiT, d: 900, x: c.x + 8, y: c.y, vx: 0, vy: -64, g: 0, que: v.cultivo + '_f' }); const ahora = antes + 1;
      const nueva = Object.values(CULTIVOS).find(C => C.c && antes < C.c && ahora >= C.c); fiMsg = nueva ? `🎉 ¡Semilla nueva: ${nueva.n}! Lleváis ${ahora} cosechas.` : `${e.C.n}: ¡cosechado! Va${ahora === 1 ? '' : 'n'} ${ahora}.`;
    } else if (e.regada) { const u = v.riegos[hoy], p = fiGrupo() && u !== fiYo() && perfilDe(u); fiMsg = `Hoy ya está regado${p ? ` (${p.nombre || 'alguien del grupo'})` : ''}. ${e.C.n}: listo ${fiDias(e.faltan)}.`; }
    else { fiRegar(id, v); fiMsg = `Regado. ${e.C.n}: listo ${fiDias(e.faltan)}${e.faltan > 1 ? ' si se riega cada día' : ''}.`; }
  }
  fincaAlDia();
}
function fiVaciar() { const l = fiCola; fiCola = []; fiHaz = null; for (const j of l) if (j.i !== undefined && (!fiGrupo() || NUBE.finca)) { const v = fiDatos().p['p' + j.i], e = v && fiEstado(v); if (!v || e.lista || !e.regada) fiHacer(j.i, j.sem); } } // lo apuntado no se pierde
function fiHablar(k) { // ir a hablar con un vecino
  fiCuando = Date.now(); fiCortar(); if (fiQuieto()) return fiContesta(k);
  const a = fiAg[k]; a.ruta = []; a.ocup = true; a.hasta = fiT + 15000; fiCola = fiCola.filter(j => j.i !== undefined); fiCola.push({ v: k, x: a.x + (a.x > 3 * FI_T ? -44 : 44), y: a.y + 1 });
}
function fiContesta(k) { const f = fiFrase(k); fiAg[k].hasta = fiT + 4500; fiSig = fiT + 6500; fiDice(k, f); fiMsg = `${VECINOS[k].n}: «${f}»`; const m = document.querySelector('.fi-msg'); if (m) m.textContent = fiMsg; }

// ---------- pantalla ----------
const fiDibujo = (k, z = 44) => { const i = FI_HOJA.indexOf(k); return `<i class="fi-dib" aria-hidden="true" style="width:${z}px;height:${z}px;background-size:${8 * z}px auto;background-position:${-(i % 8) * z}px ${-Math.floor(i / 8) * z}px"></i>`; };
const fiNombre = i => { const v = fiDatos().p['p' + i]; if (!v) return `Parcela ${i + 1}: vacía, tocar para plantar`; const e = fiEstado(v); return `Parcela ${i + 1}: ${e.C.n}, ${e.lista ? 'tocar para cosechar' : e.regada ? 'regada hoy' : 'tocar para regar'}`; };
function fiResumen() { // para el botón de Grupo
  const l = Object.values(fiDatos().p).map(fiEstado), a = l.filter(e => e.lista).length, b = l.filter(e => !e.lista && !e.regada).length, q = fiEncargo();
  if (biAviso()) return biAviso();
  return !q.hecho && (fiDespensa(fiDatos())[q.k] || 0) >= q.n ? 'Encargo por entregar' : a ? `${a} por cosechar` : b ? `${b} por regar` : l.length ? 'Todo regado hoy' : enGrupo() ? 'Un huerto entre todos' : 'Planta, riega y cosecha';
}
function viewFinca() {
  const g = enGrupo(); if (g && !NUBE.offFinca) seguirFinca(NUBE.grupo.id);
  if (OF_SITIOS[fiSitio]) return viewOficio();
  if (fiSitio !== 'huerto') return `${fiSitio === 'casas' && !caForma ? `<button class="enlace volver-mas" data-tab="grupo">‹ Grupo</button><div class="fi-cab"><h2>${g && !NUBE.fincaMal ? `Las casas de ${esc(NUBE.grupo.nombre)}` : 'Tu casa'}</h2></div>${fiPestanas()}` : ''}${viewCasas()}`;
  setTimeout(montarFinca); if (Date.now() - fiCuando > 15000) fiMsg = '';
  return `<button class="enlace volver-mas" data-tab="grupo">‹ Grupo</button>
    <div class="fi-cab"><h2>${g && !NUBE.fincaMal ? `La finca de ${esc(NUBE.grupo.nombre)}` : 'Tu finca'}</h2></div>
    ${g ? NUBE.fincaMal ? '<p class="card muted">No se ha podido abrir la finca del grupo. De momento juegas solo en este móvil.</p>' : '' : '<p class="muted">Es solo tuya, en este móvil. Con un grupo, la finca es de todos: uno planta, otro riega y otro cosecha.</p>'}
    ${fiPestanas()}<p class="fi-msg" role="status"></p>
    <div class="fi-sem" role="group" aria-label="Qué plantar"></div>
    <div class="fi-esc"><canvas id="finca" width="${FI_COLS * FI_T}" height="${FI_FILAS * FI_T}" aria-hidden="true"></canvas>
      <div class="fi-huerto" role="group" aria-label="Huerto">${Array.from({ length: FI * FI }, (_, i) => `<button data-parcela="${i}"></button>`).join('')}</div><button class="fi-boca" data-fidicho hidden></button></div>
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
  const vec = `<div class="fi-vec" role="group" aria-label="Hablar con">${Object.entries(VECINOS).map(([k, v]) => `<button data-fivecino="${k}" aria-label="Hablar con ${v.n}">${fiDibujo(k, 44)}<small>${v.n.replace(/^(Cho|Cha) |, el pastor$| Benavente$/g, '')}</small></button>`).join('')}</div>`;
  return `${vec}${enc}${ofRecadosHTML()}${cerradas.length ? `<h3>Próximas semillas</h3><div class="fi-prox">${cerradas.map(([k, C]) => `<span>${fiDibujo(k + '_f', 40)}<b>${C.n}</b><small>Con ${falta(C)}</small></span>`).join('')}</div>` : ''}
    <h3>Cosechado <small>${total}</small></h3>${total ? `<div class="fi-alm">${Object.entries(suma).map(([k, v]) => `<span>${fiDibujo(k + '_f', 32)}<b>${v}</b><small>quedan ${tengo[k] || 0}</small><span class="vh">${CULTIVOS[k].n}</span></span>`).join('')}</div>` : '<p class="muted">Nada todavía. Toca una parcela para plantar tus primeras papas.</p>'}
    ${quien.length > 1 ? `<div class="fi-gente">${quien.map(([u, v]) => `<span>${carita(perfilDe(u))} ${esc(u === yo ? 'Tú' : perfilDe(u).nombre || '')} <b>${v}</b></span>`).join('')}</div>` : ''}
    <h3>Adornos <small>${n} de ${MUNICIPIOS.length}</small></h3><p class="muted">Cada municipio que visitáis trae uno a la finca: marca «Visitado» en cualquiera de sus sitios.</p>
    ${n ? `<div class="fi-ado">${munis.map(m => `<span>${fiDibujo(adornoDe(m)[0], 40)}<small>${esc(m.replace(/ de (Abona|Acentejo|Chasna|Tenerife|los Vinos|Isora|la Rambla)$/, ''))}</small></span>`).join('')}</div>` : ''}
    <button class="sec" data-ficomparte>📤 Compartir una foto de la finca</button>
    <details class="fi-como"><summary>Cómo se juega</summary><p>Toca una parcela vacía para plantar, y una plantada para regarla. Cada día regado crece un poco, y cuando brilla se cosecha con otro toque. Si un día nadie riega, espera: no se seca ni se pierde nada.</p><p>Cada 5 días viene un vecino con un encargo. Al entregarlo sale de la despensa, y con las entregas van llegando animales.</p><p>Puedes tocar varias parcelas seguidas: tu personaje las hace una a una. Toca la hierba para pasear, a un vecino para hablar con él y a un animal para acariciarlo.</p></details>`;
}
function fincaAlDia() { // al día sin repintar la escena (no se pierde ni el foco ni a dónde va tu personaje)
  const c = document.querySelector('.fi-bajo'), s = document.querySelector('.fi-sem'); if (!c) return casasAlDia();
  const abierto = c.querySelector('details[open]'), foco = document.activeElement && document.activeElement.dataset.semilla; c.innerHTML = fiBajoHTML(); s.innerHTML = fiSemHTML(); if (abierto) c.querySelector('details').open = true; if (foco) { const b = s.querySelector(`[data-semilla="${foco}"]`); if (b) b.focus({ preventScroll: true }); }
  document.querySelectorAll('[data-parcela]').forEach(b => b.setAttribute('aria-label', fiNombre(+b.dataset.parcela) + (fiCola.some(j => j.i === +b.dataset.parcela) ? ' (apuntada)' : '')));
  const m = document.querySelector('.fi-msg'), l = Object.values(fiDatos().p).map(fiEstado); if (m) m.textContent = fiGrupo() && !NUBE.finca ? '⏳ Abriendo la finca…' : fiMsg || (l.length ? `Hoy: ${l.filter(e => e.lista).length} por cosechar y ${l.filter(e => !e.lista && !e.regada).length} por regar.` : 'Toca una parcela para plantar.');
  fiFoto(); fiPinta();
}
document.addEventListener('click', e => {
  if (e.target.closest('[data-fidicho]')) { if (fiCh) fiCh.t = 0; else if (fiHabla) fiContesta(fiHabla); return; } // en una charla, pasa a la frase siguiente
  const ve = e.target.closest('[data-fivecino]'); if (ve) { const c = document.getElementById('finca'); if (c.getBoundingClientRect().top < 0) c.scrollIntoView({ block: 'center' }); return fiHablar(ve.dataset.fivecino); }
  if (e.target.id === 'finca') return fiToque(e);
  if (e.target.closest('[data-fientrega]')) return fiEntregar();
  if (e.target.closest('[data-ficomparte]')) return fiCompartir();
  const b = e.target.closest('[data-parcela]'); if (b) return tocarParcela(+b.dataset.parcela);
  const s = e.target.closest('[data-semilla]'); if (s) { fiSem = s.dataset.semilla; save('esc.semilla', fiSem); fiCuando = Date.now(); fiMsg = `Semilla: ${CULTIVOS[fiSem].n} (${CULTIVOS[fiSem].dias} días). Toca una parcela vacía.`; fincaAlDia(); }
});

// ---------- la escena (v201: mundo vivo) ----------
// fiT es el reloj del juego (ms); fiPrisa lo acelera en las pruebas. fiAg: vecinos, animales y gente del grupo, cada uno con su paseo.
const fiImg = new Image(), fiCaras = new Image(); let fiPos = null, fiFx = [], fiCorre = 0, fiT = 0, fiPrisa = 1, fiAg = {}, fiCh = null, fiSig = 2500, fiOrden = [], fiVe = null, fiFondo = null;
const fiQuieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const fiCasilla = i => ({ x: (1 + i % FI) * FI_T, y: (FI_Y + Math.floor(i / FI)) * FI_T });
const fiAzar = (a, b) => a + Math.random() * (b - a);
const FI_PASOS = { plantar: [['azada', 1350], ['siembra', 550], ['agua', 900]], regar: [['agua', 950]], cosechar: [['coge', 650]] };
function montarFinca() {
  if (!document.getElementById('finca')) return;
  for (const [im, src] of [[fiImg, 'icons/finca.png'], [fiCaras, 'icons/avatares.png']]) if (!im.src) { im.onload = () => { fiFondo = null; fiPinta(); }; im.src = src; }
  if (!fiPos) fiPos = { x: 2.4 * FI_T, y: 2 * FI_T, ruta: [], mira: 1, fase: 0 }; fiCortar(); fincaAlDia();
  if (fiQuieto()) { const k = fiEncargo().v; fiDice(k, VECINOS[k].d[0]); } fiBucle();
}
// Foto de los datos para no releerlos en cada fotograma, y quién anda por la finca.
function fiFoto() {
  const d = fiDatos(), hoy = hoyISO(), hoyAqui = new Set(), T = FI_T; fiVe = { d, q: fiEncargo(), ne: Object.keys(d.e).length, e: {} }; fiPremios = null; fiFondo = null;
  for (const [k, v] of Object.entries(d.p)) { fiVe.e[k] = fiEstado(v); if (v.riegos[hoy]) hoyAqui.add(v.riegos[hoy]); if (v.plantado === hoy) hoyAqui.add(v.quien); }
  const van = Object.keys(VECINOS).map(k => [k, 'v']); FI_LOGROS.forEach(([n, , k]) => { if (k && fiVe.ne >= n && !(esNoche() && caIds().length)) van.push([k, 'a']); }); // de noche duermen en las casas
  if (fiGrupo()) [...hoyAqui].filter(u => u !== fiYo() && NUBE.miembros[u]).slice(0, 3).forEach(u => van.push(['u:' + u, 'u']));
  const si = new Set(van.map(x => x[0])); for (const k of Object.keys(fiAg)) if (!si.has(k)) delete fiAg[k];
  van.forEach(([k, tipo], i) => { if (fiAg[k]) return; const arriba = k === fiVe.q.v || tipo === 'u'; fiAg[k] = { tipo, x: arriba ? (k === fiVe.q.v ? 5 : 3 + i % 2) * T : (i * 2.3 % 6) * T, y: arriba ? 2 * T - 4 : (8.2 + i * .7 % 1.8) * T, ruta: [], mira: 1, fase: 0, espera: 600 + i * 700, ocup: false, hasta: 0 }; });
}
const FI_ALTO = 2.6; // por encima (en casillas), delante de la casa; por debajo, la hierba de abajo. Entre medias se pasa por la derecha del huerto
function fiRuta(a, x, y) { const T = FI_T, r = [], sube = y < FI_ALTO * T, esta = a.y < FI_ALTO * T; if (sube !== esta) { const p = [[6 * T, 2 * T], [6 * T, 7.9 * T]]; if (sube) p.reverse(); if (esta || a.y > 7.8 * T) r.push(p[0]); r.push(p[1]); } else if (!sube && a.y < 7.8 * T) r.push([6 * T, 7.9 * T]); r.push([x, y]); return r; }
function fiMueve(a, dt, v) { // true = ya está
  const m = a.ruta[0]; if (!m) return true; const dx = m[0] - a.x, dy = m[1] - a.y, d = Math.hypot(dx, dy), s = v * dt / 1000; if (Math.abs(dx) > 1) a.mira = dx < 0 ? -1 : 1; a.fase += dt;
  if (d <= s) { [a.x, a.y] = m; a.ruta.shift(); } else { a.x += dx / d * s; a.y += dy / d * s; } return !a.ruta.length;
}
function fiCortar() { for (const a of Object.values(fiAg)) { a.ocup = false; a.hasta = 0; if (fiCh) a.ruta = []; } fiCh = null; fiSig = fiT + 2500; fiDice(null); }
function fiToque(e) { // tocar la hierba, un animal o un vecino
  const c = e.target, b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * c.width, y = (e.clientY - b.top) / b.height * c.height; let k = null, cerca = 38;
  for (const [n, a] of Object.entries(fiAg)) { const d = Math.hypot(a.x + 32 - x, a.y + 34 - y); if (d < cerca) { cerca = d; k = n; } }
  if (k && fiAg[k].tipo === 'v') return fiHablar(k);
  if (k && fiAg[k].tipo === 'a') { const a = fiAg[k]; a.ruta = []; a.espera = 2500; for (let i = 0; i < 3; i++) fiFx.push({ t: fiT + i * 180, d: 800, x: a.x + 18 + i * 12, y: a.y + 8, vx: 0, vy: -34, g: 0, que: 'amor' }); return; }
  if (fiQuieto() || y < 2 * FI_T) return; fiCola = fiCola.filter(j => j.i !== undefined); fiCola.push({ x: Math.max(0, Math.min(6 * FI_T, x - 32)), y: Math.min(10 * FI_T, y - 56) });
}
function fiTrabaja(dt) { // tu personaje: la primera tarea de la lista
  const j = fiCola[0], a = fiPos; if (!j) return; const T = FI_T;
  if (!j.ya) { j.ya = true; if (j.i !== undefined) { const c = fiCasilla(j.i), lado = c.x >= 3 * T ? -1 : 1; j.lado = -lado; a.ruta = [[c.x + lado * 36, c.y - 8]]; } else a.ruta = [[j.x, j.y]]; }
  if (!fiHaz) {
    if (!fiMueve(a, dt, 125)) return; if (j.v) { fiCola.shift(); return fiContesta(j.v); } if (j.i === undefined) { fiCola.shift(); return; }
    const v = fiVe.d.p['p' + j.i], e = v && fiEstado(v); a.mira = j.lado; if (v && !e.lista && e.regada) { fiCola.shift(); return fiHacer(j.i, j.sem); } // alguien se adelantó
    fiHaz = { l: FI_PASOS[!v ? 'plantar' : e.lista ? 'cosechar' : 'regar'], n: 0, t: 0, golpe: 0 };
  }
  const h = fiHaz, c = fiCasilla(j.i); h.t += dt; const [que, dura] = h.l[h.n];
  if (que === 'azada' && h.t > h.golpe * 450 + 330) { h.golpe++; for (let k = 0; k < 7; k++) fiFx.push({ t: fiT, d: 420, x: c.x + 32, y: c.y + 44, vx: fiAzar(-34, 34), vy: fiAzar(-60, -25), g: 90, col: k % 2 ? '#5f3a1f' : '#8f5a30', z: 4 }); }
  if (que === 'siembra' && h.t > h.golpe * 120) { h.golpe++; fiFx.push({ t: fiT, d: 380, x: c.x + 20 + h.golpe * 5 % 26, y: c.y + 20, vx: 0, vy: 26, g: 20, col: '#e9d3a0', z: 4 }); }
  if (que === 'agua' && h.t > h.golpe * 45) { h.golpe++; fiFx.push({ t: fiT, d: 360, x: c.x + 14 + h.golpe * 17 % 36, y: c.y + 12, vx: 0, vy: 34, g: 30, col: '#6fd0ff', z: 4 }); }
  if (h.t < dura) return; h.t = 0; h.golpe = 0; if (++h.n < h.l.length) return; fiHaz = null; fiCola.shift(); fiHacer(j.i, j.sem);
}
function fiVida(dt) { // paseos y charlas
  const T = FI_T;
  for (const [k, a] of Object.entries(fiAg)) {
    if (a.hasta && fiT > a.hasta) { a.hasta = 0; a.ocup = false; if (fiHabla === k) fiDice(null); }
    if (!fiMueve(a, dt, a.tipo === 'a' ? 34 : 50) || a.ocup) continue; a.espera -= dt; if (a.espera > 0) continue;
    a.espera = fiAzar(1500, 6000); const arriba = a.tipo !== 'a' && Math.random() < .4; a.ruta = fiRuta(a, fiAzar(arriba ? 2.2 : 0, 6) * T, arriba ? fiAzar(1.85, 2.05) * T : fiAzar(8, 9.9) * T);
  }
  if (fiCh) { if (fiT < fiCh.t || fiCh.van.some(k => fiAg[k].ruta.length)) return; const l = fiCh.D[++fiCh.n]; if (l) { fiDice(l[0], l[1]); fiCh.t = fiT + 1700 + l[1].length * 55; } else { fiCortar(); fiSig = fiT + fiAzar(4000, 9000); } return; }
  if (fiT < fiSig) return; if (!fiOrden.length) fiOrden = FI_CHARLAS.map((_, i) => i).sort(() => Math.random() - .5);
  const D = FI_CHARLAS[fiOrden.pop()], van = [...new Set(D.map(l => l[0]))], [x, y] = [[2.9, 2], [4.4, 2], [.6, 9.6], [2.4, 9.7], [4.4, 9.6]][Math.floor(Math.random() * 5)]; if (van.some(k => fiAg[k].ocup)) return;
  van.forEach((k, i) => { fiAg[k].ocup = true; fiAg[k].ruta = fiRuta(fiAg[k], (x + i * .95) * T, y * T - 4); }); fiCh = { D, van, n: -1, t: 0 };
}
function fiBucle() { // solo con la finca delante; a unos 30 fotogramas por segundo, para no gastar batería
  if (fiCorre || fiQuieto()) return; let antes = performance.now();
  const paso = t => { fiCorre = 0; if (tab !== 'finca' || document.hidden || !document.getElementById('finca')) return fiVaciar(); fiCorre = requestAnimationFrame(paso); if (t - antes < 28) return;
    const dt = Math.min(80, t - antes) * fiPrisa; antes = t; if (!fiVe || !fiPos) return; fiT += dt; fiTrabaja(dt); fiVida(dt); fiFx = fiFx.filter(f => fiT < f.t + f.d); fiPinta(); };
  fiCorre = requestAnimationFrame(paso);
}
// Un personaje de la hoja: al andar sube un pie y luego el otro, y el cuerpo se balancea.
function fiMono(x, im, i, px, py, z, a) {
  const T = FI_T, e = z / T, sx = i % 8 * T, sy = Math.floor(i / 8) * T, paso = a.ruta && a.ruta.length ? Math.floor(a.fase / 105) % 4 : -1, sube = paso === 1 || paso === 3 ? -2 : 0; x.save(); x.translate(Math.round(px + z / 2), Math.round(py + z));
  x.fillStyle = 'rgb(0 0 0 / .2)'; x.beginPath(); x.ellipse(0, -2, 15 * e, 4 * e, 0, 0, 7); x.fill();
  if (a.tipo === 'a') { if (a.mira < 0) x.scale(-1, 1); if (paso >= 0) { x.rotate(paso === 0 ? -.06 : paso === 2 ? .06 : 0); x.translate(0, sube * 2); } x.drawImage(im, sx, sy, T, T, -z / 2, -z, z, z); x.restore(); return; }
  if (paso >= 0) x.rotate(a.mira * .05); if (a.agacha) x.translate(0, 3);
  x.drawImage(im, sx, sy + 50, 32, 14, -z / 2, -14 * e + (paso === 0 ? -6 : 0), z / 2, 14 * e); x.drawImage(im, sx + 32, sy + 50, 32, 14, 0, -14 * e + (paso === 2 ? -6 : 0), z / 2, 14 * e);
  x.drawImage(im, sx, sy, T, 50, -z / 2, -z + sube + (a.agacha ? 2 : 0), z, 50 * e); x.restore();
}
function fiGente(x, p, a) { // alguien del grupo: el icono de su perfil; una cara o un emoji van sobre un cuerpo de su color
  const v = AV[p.emoji], T = FI_T, px = Math.round(a.x), y0 = Math.round(a.y); if (v && !v.cara) { if (fiCaras.complete && fiCaras.naturalWidth) fiMono(x, fiCaras, v.i, px, y0, T, a); return; }
  const paso = a.ruta.length ? Math.floor(a.fase / 105) % 4 : -1, py = y0 + (paso === 1 || paso === 3 ? -2 : 0); x.fillStyle = 'rgb(0 0 0 / .2)'; x.beginPath(); x.ellipse(px + 32, y0 + 61, 15, 4, 0, 0, 7); x.fill();
  x.fillStyle = '#1b1026'; x.fillRect(px + 20, py + 36, 24, 18); x.fillStyle = '#3a3048'; x.fillRect(px + 22, y0 + 50 - (paso === 0 ? 5 : 0), 9, 11); x.fillRect(px + 33, y0 + 50 - (paso === 2 ? 5 : 0), 9, 11); x.fillStyle = /^#[0-9a-f]{6}$/i.test(p.color) ? p.color : '#475569'; x.fillRect(px + 22, py + 38, 20, 14);
  if (v) { if (fiCaras.complete) x.drawImage(fiCaras, v.i % 8 * T, Math.floor(v.i / 8) * T, T, T, px + 9, py - 4, 46, 46); }
  else { x.font = '32px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#000'; x.fillText(p.emoji && !p.emoji.startsWith('av-') ? p.emoji : '🙂', px + 32, py + 22); }
}
const fiPieza = (x, k, px, py, z = FI_T) => { const i = FI_HOJA.indexOf(k); x.drawImage(fiImg, i % 8 * FI_T, Math.floor(i / 8) * FI_T, FI_T, FI_T, Math.round(px), Math.round(py), z, z); };
function fiPintaFondo() { // cielo, Teide, hierba, casa y adornos: se pinta una vez y se reutiliza
  const T = FI_T, W = FI_COLS * T, c = document.createElement('canvas'); c.width = W; c.height = FI_FILAS * T; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  const h = new Date().getHours(), cielo = h < 7 || h >= 20 ? ['#1d2350', '#2c3570', '#46508c'] : h < 9 || h >= 18 ? ['#f08a5d', '#f7b27a', '#fbd6a2'] : ['#6fc1ee', '#96d4f4', '#bfe6fa'];
  cielo.forEach((k, i) => { x.fillStyle = k; x.fillRect(0, i * 40, W, 48); });
  const monte = (pts, col) => { x.fillStyle = col; x.beginPath(); pts.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b)); x.fill(); };
  monte([[60, 128], [196, 34], [214, 26], [236, 26], [252, 36], [400, 128]], '#8a7480'); monte([[196, 34], [214, 26], [236, 26], [252, 36], [240, 52], [226, 42], [212, 54]], '#f4f1f6'); monte([[236, 26], [252, 36], [400, 128], [270, 128]], '#75606d');
  monte([[0, 128], [0, 92], [70, 80], [150, 104], [250, 96], [340, 108], [W, 84], [W, 128]], '#4f8a4a');
  for (let f = 2; f < FI_FILAS; f++) for (let k = 0; k < FI_COLS; k++) fiPieza(x, (f * 3 + k * 5) % 4 ? 'hierba' : 'hierba2', k * T, f * T);
  fiPieza(x, 'casa', 0, T + 18, 110);
  if (fiVe.ne >= 10) for (let i = 0; i < 14; i++) { const px = 112 + i * 24; x.fillStyle = ['#ffd400', '#e2405f', '#2c6fbf', '#ffffff'][i % 4]; x.beginPath(); x.moveTo(px, 116); x.lineTo(px + 18, 116); x.lineTo(px + 9, 132); x.fill(); }
  // Un sitio fijo por municipio: a los lados del huerto y las tres filas de abajo.
  fiPremios = new Set(fiMunis());
  MUNICIPIOS.forEach((m, i) => { if (!fiPremios.has(m)) return; const px = i < 10 ? (i % 2 ? 6 : 0) * T : (i - 10) % 7 * T, py = i < 10 ? (FI_Y + (i >> 1)) * T : (FI_Y + FI + Math.floor((i - 10) / 7)) * T; fiPieza(x, adornoDe(m)[0], px + 4, py + 4, 56); });
  return c;
}
function fiPinta() {
  const c = document.getElementById('finca'); if (!c || !fiVe || !fiPos || !fiImg.complete || !fiImg.naturalWidth) return;
  const x = c.getContext('2d'), T = FI_T, d = fiVe.d, mio = (NUBE.user && NUBE.perfil) || { emoji: 'av-senderista' }; x.imageSmoothingEnabled = false; if (!fiFondo) fiFondo = fiPintaFondo(); x.drawImage(fiFondo, 0, 0);
  for (let i = 0; i < FI * FI; i++) {
    const { x: px, y: py } = fiCasilla(i), v = d.p['p' + i], e = v && fiVe.e['p' + i], cola = fiCola.some(j => j.i === i); fiPieza(x, e && e.regada ? 'mojada' : 'seca', px, py);
    if (v) {
      fiPieza(x, e.lista ? v.cultivo + '_l' : e.n * 2 >= e.C.dias ? v.cultivo : 'brote', px, py - 4);
      if (e.lista) { x.fillStyle = '#fff6b0'; for (const [a, b] of [[8, 12], [52, 8], [54, 44]]) { x.fillRect(px + a - 1, py + b - 5, 3, 11); x.fillRect(px + a - 5, py + b - 1, 11, 3); } }
      else if (!e.regada) { x.fillStyle = '#1b1026'; x.beginPath(); x.arc(px + 52, py + 13, 10, 0, 7); x.fill(); x.fillStyle = '#6fd0ff'; x.beginPath(); x.moveTo(px + 52, py + 5); x.lineTo(px + 57, py + 14); x.arc(px + 52, py + 15, 5, 0, Math.PI); x.fill(); }
    }
    if (cola) { x.strokeStyle = '#fff6b0'; x.lineWidth = 3; x.setLineDash([9, 6]); x.strokeRect(px + 4, py + 4, T - 8, T - 8); x.setLineDash([]); }
  }
  const van = Object.entries(fiAg).map(([k, a]) => [a.y, () => {
    if (a.tipo === 'u') return fiGente(x, perfilDe(k.slice(2)), a); const z = a.tipo === 'v' ? 66 : k === 'av-camello' ? 58 : 46, av = AV[k]; if (av && !(fiCaras.complete && fiCaras.naturalWidth)) return; fiMono(x, av ? fiCaras : fiImg, av ? av.i : FI_HOJA.indexOf(k), a.x + (T - z) / 2, a.y + T - z, z, a);
    if (k === fiVe.q.v && !fiVe.q.hecho && fiHabla !== k) { const px = a.x + 32, py = a.y - 8; x.fillStyle = '#1b1026'; x.fillRect(px - 5, py - 17, 10, 24); x.fillStyle = '#ffd400'; x.fillRect(px - 3, py - 15, 6, 12); x.fillRect(px - 3, py, 6, 5); } }]);
  van.push([fiPos.y, () => {
    const h = fiHaz, que = h && h.l[h.n][0], m = fiPos.mira; fiPos.agacha = que === 'coge' || que === 'siembra' || (que === 'azada' && h.t % 450 > 300); fiGente(x, mio, fiPos); if (!h) return;
    x.save(); x.translate(Math.round(fiPos.x + 32 + m * 11), Math.round(fiPos.y + 44)); x.scale(m, 1);
    if (que === 'azada') { const q = h.t % 450 / 450, g = q < .6 ? -.7 * q / .6 : -.7 + 2.5 * Math.min(1, (q - .6) / .16); x.rotate(g); fiPieza(x, 'azada', -24, -43, 48); } // sube despacio y cae de golpe
    if (que === 'agua') { x.rotate(.35); fiPieza(x, 'regadera', -6, -26, 40); }
    x.restore(); }]);
  van.sort((a, b) => a[0] - b[0]).forEach(f => f[1]());
  for (const f of fiFx) { const s = (fiT - f.t) / 1000, q = (fiT - f.t) / f.d; if (q < 0) continue; const px = f.x + f.vx * s, py = f.y + f.vy * s + f.g * s * s; if (f.col) { x.fillStyle = f.col; x.fillRect(px, py, f.z, f.z + (f.col === '#6fd0ff' ? 5 : 0)); continue; }
    x.globalAlpha = Math.max(0, 1 - q * q); if (f.que === 'amor') { x.fillStyle = '#e2405f'; x.fillRect(px, py, 4, 4); x.fillRect(px + 6, py, 4, 4); x.fillRect(px, py + 3, 10, 4); x.fillRect(px + 3, py + 7, 4, 3); } else fiPieza(x, f.que, px, py, 48); x.globalAlpha = 1; }
}
addEventListener('visibilitychange', () => { if (document.hidden) return fiVaciar(); if (tab === 'finca' && fiSitio === 'huerto') { fincaAlDia(); fiBucle(); } });
addEventListener('pagehide', fiVaciar);
