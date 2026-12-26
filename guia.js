'use strict';
// 👣 Guía (v179, pedido del usuario): para quien no conoce la app. Recorridos por la app DE VERDAD, tocando sus botones, con una tira abajo que no tapa
// lo que se señala, y dudas con «Llévame». Desde la v181, antes, las pantallas en miniatura (`GUIA_PANT`). Pensada con siete personas distintas (.claude/rules/guia.md).
// Un paso: v = vista donde ocurre · prep = dejarla lista · sel = lo que se señala · toca = hay que tocarlo (o «Hazlo por mí») · t, x = título y texto · demo = ejemplo.
// La guía nunca marca, borra ni comparte nada por ti: esos botones se señalan, sin `toca`. Si cambia un botón de aquí, `pruebas/guia.js` avisa.
// esc.guia: { no: 1 (invitación cerrada), h: [recorridos hechos] }.
const guClic = s => { const b = document.querySelector(s); if (b) b.click(); };
const GUIA_REC = [
  { id: 'vuelta', ic: '👣', t: 'La vuelta rápida', s: 'Un minuto: qué hay y dónde', c: 'coral', pasos: [
    { v: 'finde', sel: '#tabs', t: 'Cuatro botones, y ya está', x: 'Planes: qué hacer hoy. Explorar: sitios. Eventos: la agenda. Grupo: tu gente.' },
    { v: 'finde', sel: '[data-pverev="finde"]', toca: 1, t: 'Mira qué hay este finde', x: 'Toca aquí: sale todo lo que hay en la isla estos días.' },
    { v: 'eventos', sel: '#view .ficha:not([open]) > summary', toca: 1, t: 'Abre uno', x: 'Cualquiera. Mirar no cambia nada.' },
    { v: 'eventos', sel: '.ficha[open] [data-est="quiero"]', t: '¿Te gusta? «Quiero ir»', x: 'Lo guarda para luego. Si te equivocas, tócalo otra vez y se quita.' },
    { v: 'eventos', sel: '#tabs [data-tab="explorar"]', toca: 1, t: 'Ahora, los sitios', x: 'Playas, senderos, miradores, guachinches… Toca Explorar.' },
    { v: 'sitios', prep: () => guClic('[data-exvolver]'), sel: '.ct-t-sendero[data-filtro]', t: 'Elige por lo que te apetece', x: 'Cada color es un tipo de sitio. Arriba puedes verlos en el mapa.' },
    { v: 'sitios', sel: '#menubtn', t: 'Y aquí, lo tuyo', x: 'Letra más grande, modo oscuro, tus zonas y esta guía, cuando la necesites.' }] },
  { id: 'finde', ic: '🎠', t: '¿Qué hago este finde?', s: 'Tu zona, un plan y el tiempo', c: 'amarillo', pasos: [
    { v: 'finde', prep: () => { if (typeof lmVer === 'function' && lmVer() instanceof Set) { lmPon(null); render(); } if (zonasMias) { zonasMias = false; render(); } }, sel: '[data-lmzonas]', toca: 1, t: 'Primero, por dónde', x: 'Toca «Otra zona» y verás solo lo que queda cerca.' },
    { v: 'finde', sel: '[data-lmzona]', caja: 1, t: 'Elige una zona, o varias', x: 'Vale solo para hoy. Con «Toda la isla» vuelves a verlo todo.' },
    { v: 'finde', sel: '.ag-cartel', toca: 1, t: 'Abre un cartel', x: 'Hay más deslizando la fila hacia la izquierda.' },
    { v: 'eventos', sel: '.ficha[open] [data-compartir]', t: 'Mándaselo a alguien', x: 'Se envía un enlace por WhatsApp o por donde quieras. Se abre sin instalar nada.' },
    { v: 'finde', sel: '.portada-t', toca: 1, t: 'Y antes de salir, el cielo', x: 'Aquí puede llover en el norte y hacer sol en el sur.' },
    { v: 'tiempo', sel: '.t-zonas', t: 'Seis zonas, seis tiempos', x: 'Toca la tuya. En el dibujo, pasa el dedo por las horas.' }] },
  { id: 'sitios', ic: '🧭', t: 'Busco un sitio para ir', s: 'Playas, rutas, guachinches y el mapa', c: 'verde', pasos: [
    { v: 'sitios', prep: () => guClic('[data-exvolver]'), sel: '.ct-t-playa[data-filtro]', toca: 1, t: 'Empieza por las playas', x: 'Vale igual para los otros tipos.' },
    { v: 'sitios', sel: '[data-exfiltros]', t: '¿Vas con niños?', x: 'En Filtros está «Con niños», y también tus marcas y el orden.' },
    { v: 'sitios', sel: '#view .ficha:not([open]) > summary', toca: 1, t: 'Abre una', x: 'Van ordenadas por municipio.' },
    { v: 'sitios', sel: '.ficha[open] .ficha-ir', t: 'Cómo llegar', x: 'Abre Google Maps con el sitio puesto. Si ves ⚠️, compruébalo antes de ir.' },
    { v: 'sitios', sel: '.ficha[open] .row-est, .ficha[open] [data-est="fuimos"]', t: '¿Ya has estado?', x: '«Visitado» le pone el sello a ese municipio en tu pasaporte, en Grupo.' },
    { v: 'sitios', sel: '[data-tab="mapa"]', toca: 1, t: 'Míralos en el mapa', x: 'Para ver qué más hay al lado.' },
    { v: 'mapa', sel: '.mc-fila', t: 'Elige qué ver', x: 'Los senderos y los guachinches salen al tocarlos aquí.' }] },
  { id: 'grupo', ic: '👥', t: 'Quedar con mi gente', s: 'Con un ejemplo, sin entrar en ningún sitio', c: 'lila', pasos: [
    { v: 'grupo', sel: '#tabs [data-tab="grupo"]', t: 'El grupo es opcional', x: 'Todo lo demás funciona sin cuenta. Sirve para no preguntar por WhatsApp «¿y a ti qué te apetece?».' },
    { v: 'grupo', demo: 'ganas', t: 'Cada cual marca lo suyo', x: 'Ana y Leo quieren ir al mismo sitio. Toca tú también «Quiero ir».' },
    { v: 'grupo', demo: 'plan', t: 'Alguien propone y los demás se apuntan', x: 'Se propone desde la ficha de un sitio, con «Proponer plan». Prueba a apuntarte.' },
    { v: 'grupo', sel: '[data-nube="entrar"], [data-nube="crear"], [data-nube="compartir"]', t: 'Para empezar', x: 'Una persona crea el grupo y pasa el código. El resto entra con Google y lo escribe.' },
    { v: 'grupo', t: 'Qué ven de ti', x: 'Tu nombre, tu emoji y lo que marques, con tus notas. Tu correo, no. Tus fotos tampoco: se quedan en tu móvil.' }] }
];
const GUIA_DUDAS = [
  ['La app en el móvil', [
    ['¿Cómo la pongo como una app más?', 'Se instala desde el navegador, sin tienda. En iPhone, con Safari.', () => abrirSec('instalar')],
    ['La letra es pequeña', 'Hay tres tamaños.', () => ir('mas')],
    ['¿Funciona sin cobertura?', 'Sí, después de abrirla una vez con conexión. Si vas al monte, descarga antes las fotos.', () => abrirSec('fotos')],
    ['Cambio de móvil', 'Guarda una copia en el viejo y ábrela en el nuevo. Con grupo, tus marcas vuelven al entrar.', () => abrirSec('copia')]]],
  ['Encontrar cosas', [
    ['Quiero ver solo lo de mi zona', 'Elige tus zonas o municipios en Favoritos.', () => abrirSec('favoritos')],
    ['Estoy de visita y no conozco los pueblos', 'Empieza por el mapa: enseña qué hay cerca de donde duermes.', () => ir('mapa')],
    ['Busco algo concreto', 'La lupa de arriba busca en sitios, eventos y pueblos.', () => abrirBusca()],
    ['¿Dónde está lo que he marcado?', 'En Grupo, aunque no tengas grupo: «con ganas de ir», pasaporte y diario.', () => ir('grupo')]]],
  ['Dudas de confianza', [
    ['He tocado algo sin querer', 'Toca otra vez el mismo botón y se quita.'],
    ['¿Quién ve lo que marco?', 'Nadie: se guarda en tu móvil. Si entras en un grupo, lo ve ese grupo.'],
    ['¿Qué es el ⚠️?', 'Un dato que no hemos podido comprobar. Confírmalo antes de salir.'],
    ['¿De dónde salen los datos?', 'De webs públicas y con su enlace al lado.', () => abrirSec('datos')]]]
];

// ---------- 📱 las pantallas en miniatura (v181, como en MIO-Check) ----------
// Un móvil dibujado por pantalla: una zona encendida y numerada, el resto apagado. `h` = dibujo de la zona (datos de ejemplo), `sel` = lo mismo en la app
// de verdad, que es a donde lleva «Llévame» (señalado con el aro de los recorridos). `prep` deja la pantalla lista. `pruebas/guia.js` comprueba cada `sel`.
const mz = l => l.map(x => `<span>${x}</span>`).join('');
const verFichaEj = () => { const b = document.createElement('button'); b.dataset.irficha = 'charco-laja'; document.body.append(b); b.click(); b.remove(); };
const GUIA_PANT = [
  { id: 'planes', v: 'finde', on: 'finde', ic: 'finde', t: 'Planes', s: 'La portada: qué hay hoy y qué hacer este finde.', c: 'coral', zonas: [
    { h: `<span class="mv-2">${mz(['<small>Hoy en tu zona</small><b>⛅ 23°</b>', '<small>Próximo festivo</small><b>🎉 vie 1</b>'])}</span>`, sel: '.pch', t: 'El cielo y el próximo festivo', x: 'Toca el tiempo y verás las seis zonas de la isla, hora a hora.' },
    { h: `<span class="mv-2 mv-n">${mz(['<b>12</b>eventos hoy', '<b>40</b>este finde'])}</span>`, sel: '[data-pverev="finde"]', t: 'Mira cuánto hay', x: 'Lo de hoy y lo de este finde. Toca un número y sale la lista.' },
    { h: `<span class="mv-pas">${mz(['Favoritos', 'Toda la isla', 'Otra zona'])}</span>`, sel: '.lm', t: 'Quédate con lo que te pilla cerca', x: '«Otra zona» vale solo por hoy. Tus favoritos se recuerdan.' },
    { h: `<span class="mv-dias">${mz(['Hoy<b>1</b>', 'Sáb<b>2</b>', 'Dom<b>3</b>', 'Lun<b>4</b>'])}</span><span class="mv-2 mv-k">${mz(['Concierto en la plaza', 'Mercadillo'])}</span>`, sel: '.ag-tira', t: 'O elige otro día', x: 'Debajo salen los carteles de ese día. Con grupo, también vuestros planes.' },
    { nav: 1, sel: '#tabs', t: 'Cuatro botones, y ya está', x: 'Planes para hoy, Explorar para sitios, Eventos para la agenda y Grupo para tu gente.' }] },
  { id: 'explorar', v: 'sitios', on: 'explorar', ic: 'explorar', t: 'Explorar', s: 'Los sitios de la isla: playas, rutas, guachinches…', c: 'verde', prep: () => guClic('[data-exvolver]'), zonas: [
    { m: 1, h: '<span class="mv-sel"><b>Lista</b><span>Mapa</span></span>', sel: '.sel', t: 'En lista o en el mapa', x: 'Si has elegido playas, el mapa enseña solo playas.' },
    { m: 1, h: '<span class="mv-pas"><span>⚙︎ Filtros</span></span>', sel: '[data-exfiltros]', t: 'Afina con los filtros', x: 'Con niños, día de lluvia, charcos, lo que has marcado… y el orden.' },
    { h: '<span class="mv-bus">🔍 Buscar sitio, pueblo o tipo</span>', sel: '#q', t: 'Busca por nombre', x: 'Un sitio, un pueblo o lo que quieras hacer.' },
    { h: `<span class="mv-2 mv-t">${mz(['Senderos', 'Playas', 'Miradores', 'Pueblos', 'Guachinches', 'Museos'])}</span>`, sel: '.ex-tipos', t: 'O por lo que te apetece', x: 'Cada color es un tipo de sitio. Dentro van por municipio.' }] },
  { id: 'ficha', v: 'sitios', on: 'explorar', ic: 'cerca', t: 'La ficha de un sitio', s: 'Lo que sale al tocar cualquiera.', c: 'amarillo', prep: verFichaEj, zonas: [
    { h: '<span class="mv-tit">Charco de la Laja</span><span class="mv-p">Piscina natural en la costa norte.</span><span class="mv-av">⚠️ Míralo en su web antes de ir</span>', sel: '.ficha[open] .ver-txt', t: 'Qué es, y qué falta por comprobar', x: 'Si ves el triángulo de aviso, hay algo que no hemos podido confirmar.' },
    { h: `<span class="mv-2 mv-b">${mz(['📚 Más información', '🌐 Cómo llegar'])}</span>`, sel: '.ficha[open] .ficha-ir', t: 'Cómo llegar', x: 'Abre Google Maps con el sitio puesto.' },
    { h: `<span class="mv-3 mv-b">${mz(['🔖 Quiero ir', '✅ Visitado', '✖️ No'])}</span>`, sel: '.ficha[open] .marcas', t: 'Márcalo', x: '«Quiero ir» lo guarda. «Visitado» sella ese municipio en tu pasaporte. Se quita tocando otra vez.' },
    { h: '<span class="mv-red"><small>📚 De dónde sale</small><span>📤</span></span>', sel: '.ficha[open] [data-compartir]', t: 'Mándaselo a alguien', x: 'Se envía un enlace. Quien lo recibe lo abre sin instalar nada.' }] },
  { id: 'eventos', v: 'eventos', on: 'eventos', ic: 'eventos', t: 'Eventos', s: 'La agenda: fiestas, conciertos, teatro y cine.', c: 'rosa', prep: () => { evSec = 'dias'; evFoco = null; render(); }, zonas: [
    { h: '<span class="mv-sel"><b>Todo</b><span>Teatro</span><span>Cine</span></span>', sel: '.sel', t: 'Todo, teatro o cine', x: 'El cine trae las sesiones de hoy, y cuáles son en versión original.' },
    { h: `<span class="mv-pas mv-osc">${mz(['Estos días', 'Más adelante', 'Nuevo'])}</span>`, sel: '.ev-sec', t: '¿Para cuándo?', x: '«Nuevo» es lo que se ha anunciado esta semana.' },
    { h: `<span class="mv-dias">${mz(['Hoy<b>1</b>', 'Sáb<b>2</b>', 'Dom<b>3</b>', 'Lun<b>4</b>'])}</span>`, sel: '.tira-dias', t: 'Elige el día', x: 'La fila se desliza: hay dos semanas.' },
    { h: `<span class="mv-2 mv-k">${mz(['Concierto en la plaza', 'Romería'])}</span>`, sel: '#view .ficha > summary', t: 'Toca un cartel', x: 'Se abre con el sitio, la fecha y su web, donde están las entradas.' }] },
  { id: 'grupo', v: 'grupo', on: 'grupo', ic: 'grupo', t: 'Grupo', s: 'Para decidir entre todos. Es opcional.', c: 'lila', zonas: [
    { h: '<span class="mv-cod"><b>👥 Tu gente</b><span class="mv-car"><span>🌋</span><span>🐢</span><span>🦎</span></span><span class="mv-inv">Código <b>Invitar</b></span></span>', sel: '.gr-h, [data-nube="entrar"], [data-nube="crear"]', t: 'Quiénes sois', x: 'Una persona crea el grupo y pasa el código. Se entra con Google; nadie ve tu correo.' },
    { h: '<span class="mv-plan"><b>Charco de la Laja</b><small>Sábado · van 2</small><i>✓ Voy</i></span>', sel: '.gr-h + .ex-tit', t: 'El próximo plan', x: 'Alguien propone y los demás se apuntan, comentan o votan el día.' },
    { h: '<span class="mv-gan"><b>Con ganas de ir</b><small>Mirador · 🐢 🦎</small></span>', sel: '.gr-gan', t: 'Dónde coincidís', x: 'Lo que cada cual marca con «Quiero ir», junto.' },
    { h: '<span class="mv-pas mv-sello"><b>4</b> de 31 municipios</span>', sel: '.gr-pas, .ms-pasaporte', t: 'Vuestro pasaporte', x: 'Un sello por cada municipio con algún sitio visitado. Funciona también sin grupo.' }] }
];
let gmi = null; // { p: pantalla, i: zona encendida }
document.addEventListener('click', e => { if (e.target.closest('[data-tab]')) gmi = null; }, true); // salir por la barra: la próxima vez, la página entera
function miniHTML() {
  const { p, i } = gmi, z = p.zonas[i], n = p.zonas.length;
  const nav = `<span class="mv-nav">${[['finde', 'Planes'], ['explorar', 'Explorar'], ['eventos', 'Eventos'], ['grupo', 'Grupo']].map(([k, t]) => `<span class="${k === p.on ? 'on' : ''}">${icN(k)}${t}</span>`).join('')}</span>`;
  const zona = (x, j) => `<button class="mv-z${x.nav ? ' mv-znav' : x.m ? ' mv-m' : ''}${j === i ? ' on' : ''}" data-gmz="${j}" aria-label="${j + 1}: ${esc(x.t)}"${j === i ? ' aria-current="step"' : ''}>${x.nav ? nav : x.h}<i class="mv-num" aria-hidden="true">${j + 1}</i></button>`;
  return `<section class="gmi" aria-label="${esc(p.t)}"><div class="gm-cab"><span class="gm-ic gu-${p.c}">${icN(p.ic)}</span><h2 tabindex="-1">${esc(p.t)}</h2><button data-gm="cierra">‹ Guía</button></div><p class="gm-s">${esc(p.s)}</p>
    <div class="mv" role="group" aria-label="Dibujo de la pantalla, con datos de ejemplo"><small class="mv-ej">Ejemplo</small>${p.zonas.map(zona).join('')}${p.zonas.some(x => x.nav) ? '' : `<div class="mv-pie" aria-hidden="true">${nav}</div>`}</div>
    <div class="gm-ab"><div class="gm-tx" aria-live="polite"><b>${esc(z.t)}</b><p>${esc(z.x)}</p></div>
    <div class="gm-pie"><button data-gm="atras" aria-label="Anterior">←</button><button class="gm-si" data-gm="sigue">${i < n - 1 ? `Siguiente · ${i + 1} de ${n}` : '✓ Listo, al menú'}</button><button data-gm="lleva">Llévame</button></div></div></section>`;
}
// La zona encendida, siempre a la vista encima del texto (en móviles bajos o con letra grande, el dibujo no cabe entero).
function miniVe() { const z = document.querySelector('.mv-z.on'), a = document.querySelector('.gm-ab'); if (!z || !a) return; const r = z.getBoundingClientRect(), f = a.getBoundingClientRect().top - 10, c = document.getElementById('top').getBoundingClientRect().bottom + 14; if (r.bottom > f) scrollBy(0, r.bottom - f); else if (r.top < c) scrollBy(0, r.top - c); }
function abrirMini(id, i = 0) { const p = GUIA_PANT.find(x => x.id === id); if (!p) return; gmi = { p, i }; guGuarda({ no: 1 }); if (tab === 'guia') { render(); scrollTo(0, 0); } else ir('guia'); const h = document.querySelector('.gmi h2'); if (h) h.focus({ preventScroll: true }); miniVe(); }
document.addEventListener('click', e => {
  const a = e.target.closest('[data-gumini]'); if (a) { if (typeof bvCapa === 'function' && bvCapa()) cerrarBienvenida(); abrirMini(a.dataset.gumini); return; }
  if (!gmi) return; const pon = (i, q) => { gmi.i = i; render(); const b = document.querySelector(q); if (b) b.focus({ preventScroll: true }); miniVe(); };
  const z = e.target.closest('[data-gmz]'); if (z) return pon(+z.dataset.gmz, `[data-gmz="${z.dataset.gmz}"]`);
  const b = e.target.closest('[data-gm]'); if (!b) return; const { p, i } = gmi, q = `[data-gm="${b.dataset.gm}"]`;
  if (b.dataset.gm === 'cierra') guMenu();
  else if (b.dataset.gm === 'atras') { if (i) pon(i - 1, q); else guMenu(); }
  else if (b.dataset.gm === 'lleva') { const x = p.zonas[i]; gmi = null; arrancarGuia({ mini: { id: p.id, i }, pasos: [{ v: p.v, prep: p.prep, sel: x.sel, t: x.t, x: x.x }] }); }
  else if (i < p.zonas.length - 1) pon(i + 1, q);
  else { guGuarda({ m: [...new Set([...(guDatos().m || []), p.id])] }); guMenu(); } // (v182, pedido del usuario) al menú, a elegir la siguiente
});

// ---------- entrar y salir sin dejar rastro (v182, pedido del usuario) ----------
// Al entrar se apunta dónde estabas y cómo tenías las pantallas; al salir vuelve todo igual. Lo que marques de verdad (🔖 ✅ ⭐) no se toca.
let guDe = null;
const GU_SETS = () => [abiertas, muniAbiertos, peliAbiertas, evAbiertas, evCerradas, mpTipos, mpMunis, comentAbiertos];
const GU_CLAVES = ['esc.orden', 'esc.evcats', 'esc.mptipos', 'esc.mpmodo', 'esc.mpmunis', 'esc.cultura', 'esc.cine', 'esc.cineorden'];
const guFoto = () => ({ tab, y: scrollY, vueltaA, sets: GU_SETS().map(s => [...s]), ls: GU_CLAVES.map(k => localStorage.getItem(k)), mp: { z: MP.z, c: MP.c, sel: MP.sel }, cats: evCats && [...evCats],
  v: [q, fTipo, fEst, fGrupo, fZona, fNinos, fCol, orden, exFiltros, evSec, evFiltros, evVer, evCerca, evMes, evMesTodo, evFoco, culSec, cineSel, cineVO, cineOrden, loMio, loMioDia, zonasMias, lmAbre, calSel, planForm, planBForm, masSec, mpModo, mpMunisAbierto, pasAbierto, tZona, escHora] });
function guLimpia() {
  const d = guDe; if (!d) return; irFicha = null;
  GU_SETS().forEach((s, i) => { s.clear(); d.sets[i].forEach(x => s.add(x)); }); GU_CLAVES.forEach((k, i) => { if (d.ls[i] === null) localStorage.removeItem(k); else localStorage.setItem(k, d.ls[i]); });
  Object.assign(MP, d.mp); evCats = d.cats && new Set(d.cats);
  [q, fTipo, fEst, fGrupo, fZona, fNinos, fCol, orden, exFiltros, evSec, evFiltros, evVer, evCerca, evMes, evMesTodo, evFoco, culSec, cineSel, cineVO, cineOrden, loMio, loMioDia, zonasMias, lmAbre, calSel, planForm, planBForm, masSec, mpModo, mpMunisAbierto, pasAbierto, tZona, escHora] = d.v;
}
// La llama `ir` antes de cambiar de vista.
function guPasa(t) { if (t === 'guia') { if (!guDe) guDe = guFoto(); } else if (tab === 'guia' && !gu) guDe = null; }
function guMenu() { salirGuia(); guLimpia(); const era = gmi && gmi.p.id; gmi = null; if (tab === 'guia') render(); else ir('guia'); scrollTo(0, 0); const b = era && document.querySelector(`[data-gumini="${era}"]`); if (b) b.focus({ preventScroll: true }); }
function guSale() {
  const d = guDe; salirGuia(); guLimpia(); gmi = null; guDe = null;
  const foco = d && d.v[15]; ir(d ? d.tab : 'finde'); if (!d) return;
  vueltaA = d.vueltaA; if (foco) { evFoco = foco; render(); }
  const t0 = Date.now(), pon = () => { if (tab === d.tab && !gu && dedoMovido < t0) scrollTo(0, d.y); }; pon(); [60, 200].forEach(ms => setTimeout(pon, ms)); // el navegador, al volver atrás en el historial, mueve la página después
}
// «Atrás» del móvil: de una miniatura al menú; del menú o de un recorrido, a donde estabas.
function guAtras() { if (!gu && tab !== 'guia') return false; if (!gu && gmi) guMenu(); else guSale(); return true; }

// ---------- la página de la guía ----------
const guDatos = () => ({ h: [], ...load('esc.guia', {}) });
function viewGuia() {
  if (gmi) return miniHTML();
  const h = guDatos().h, m = guDatos().m || [];
  return `<button class="enlace volver-mas" data-gusale>‹ Salir de la guía</button>
    <h2>Conoce las pantallas</h2><p class="gu-lema">Míralas en un dibujo, sin tocar nada de verdad.</p>
    <div class="gm-l">${GUIA_PANT.map(p => `<button class="gu-${p.c}" data-gumini="${p.id}">${icN(p.ic)}<b>${esc(p.t)}</b><small>${m.includes(p.id) ? '✓ Vista' : `${p.zonas.length} cosas`}</small></button>`).join('')}</div>
    <h2>Practica tocando</h2><p class="gu-lema">Elige qué te trae por aquí. Es la app de verdad, y se puede dejar cuando quieras.</p>
    <div class="gu-r">${GUIA_REC.map(r => `<button class="gu-${r.c}" data-guia="${r.id}"><span class="gu-ic" aria-hidden="true">${r.ic}</span><span><b>${esc(r.t)}</b><small>${esc(r.s)}</small></span><small class="gu-n">${h.includes(r.id) ? '✓ Hecho' : `${r.pasos.length} pasos`}</small></button>`).join('')}</div>
    <h2>Resolver una duda</h2>${GUIA_DUDAS.map(([g, l], i) => `<h3 class="gu-g">${esc(g)}</h3>${l.map(([p, r, f], j) => `<details class="gu-d"><summary>${esc(p)}</summary><p>${esc(r)}</p>${f ? `<button data-gulleva="${i}.${j}">Llévame</button>` : ''}</details>`).join('')}`).join('')}`;
}
// Invitación en Planes, una vez: también para quien ya tenía la app y nadie se la explicó.
const guInvita = () => { const d = guDatos(); return d.no || d.h.length || gu ? '' : `<div class="gu-inv"><button data-gumini="planes"><b>👣 ${enGrupo() ? '¿Te enseño la app?' : '¿Primera vez aquí?'}</b><small>${enGrupo() ? 'Un paseo de un minuto' : 'Te enseño la app en un minuto'}</small></button><button data-guno aria-label="No volver a mostrar">✕</button></div>`; };

// ---------- el recorrido ----------
let gu = null; // { r: recorrido, i: paso, si: tocado en el ejemplo }
const guPaso = () => gu && gu.r.pasos[gu.i];
const guVe = x => { const r = x.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
function guDestino() {
  const p = guPaso(); if (!p || !p.sel) return null;
  if (gu.el && gu.el.isConnected && gu.el.matches(p.sel) && guVe(gu.el)) return gu.el;
  const l = [...document.querySelectorAll(p.sel)].filter(guVe); // si hay varias fichas abiertas, la que se acaba de tocar
  return (gu.el = l.find(x => gu.ficha && x.closest('#f-' + CSS.escape(gu.ficha))) || l[0] || null);
}
const guDemo = k => { const si = gu.si, yo = si ? '<i>Tú</i>' : '';
  return `<div class="gu-demo"><small>Ejemplo</small>${k === 'ganas' ? `<b>Charco de La Laja</b><span class="gu-caras"><i>🐢 Ana</i><i>🦎 Leo</i>${yo}</span><button data-gusi aria-pressed="${!!si}">🔖 Quiero ir</button>${si ? '<p>Coincidís los tres: ya hay plan.</p>' : ''}`
    : `<b>Sábado · Charco de La Laja</b><span class="gu-caras"><i>🐢 Ana propone</i><i>🦎 Leo va</i>${yo}</span><button data-gusi aria-pressed="${!!si}">${si ? '✓ Vas' : '🙋 Me apunto'}</button>${si ? '<p>Lo ven todos al momento. También se comenta y se vota el día.</p>' : ''}`}</div>`; };
function empezarGuia(id) {
  const r = GUIA_REC.find(x => x.id === id); if (r) arrancarGuia(r);
}
function arrancarGuia(r) {
  if (typeof cerrarBusca === 'function') cerrarBusca();
  if (!guDe) guDe = guFoto();
  gu = { r, i: 0 }; document.documentElement.classList.add('con-guia');
  if (!document.querySelector('.gu-tira')) { const d = document.createElement('div'); d.innerHTML = '<div class="gu-aro" hidden></div><section class="gu-tira" role="region" aria-label="Guía" tabindex="-1"></section>'; document.body.append(...d.children); requestAnimationFrame(guSigue); }
  guIr(0); document.querySelector('.gu-tira').focus({ preventScroll: true });
}
function salirGuia() {
  if (!gu) return; gu = null; document.documentElement.classList.remove('con-guia');
  document.querySelectorAll('.gu-tira, .gu-aro').forEach(x => x.remove());
}
function guGuarda(m) { save('esc.guia', { ...guDatos(), ...m }); }
function guIr(i) {
  if (i >= gu.r.pasos.length) { guGuarda({ h: [...new Set([...guDatos().h, gu.r.id])], no: 1 }); gu.i = i; gu.el = null; guPinta(); return; }
  gu.i = Math.max(0, i); gu.el = null; gu.si = false;
  const p = guPaso(); if (gu.r.mini ? tab !== p.v : tab !== p.v && !(p.v === 'eventos' && tab === 'cultura') && !(p.v === 'eventos' && tab === 'sitios')) ir(p.v);
  if (p.prep) p.prep();
  guPinta(); setTimeout(guCentra, 80); setTimeout(guCentra, 480);
}
function guPinta() {
  const c = document.querySelector('.gu-tira'), p = guPaso(), n = gu.r.pasos.length; if (!c) return;
  if (!p) { c.innerHTML = `<div class="gu-tx" aria-live="polite"><b>¡Hecho! Ya puedes moverte sin mí</b><p>La guía sigue arriba a la derecha, por si la necesitas.</p></div><div class="gu-pie"><button data-gu="fin">Salir</button><button class="gu-si" data-gu="menu">‹ Menú de la guía</button></div>`; return; }
  if (gu.r.mini) { c.innerHTML = `<div class="gu-tx" aria-live="polite"><b>${esc(p.t)}</b><p>${esc(p.x)}</p></div><div class="gu-pie"><button data-gu="fin">Salir</button><button class="gu-si" data-gu="vuelve">‹ Volver a la guía</button></div>`; return; }
  c.innerHTML = `<div class="gu-cab"><span class="gu-pt" role="img" aria-label="Paso ${gu.i + 1} de ${n}">${gu.r.pasos.map((_, j) => `<i class="${j <= gu.i ? 'on' : ''}"></i>`).join('')}</span><button data-gu="fin">Salir</button></div>
    <div class="gu-tx" aria-live="polite"><b>${esc(p.t)}</b><p>${esc(p.x)}</p></div>${p.demo ? guDemo(p.demo) : ''}
    <div class="gu-pie">${gu.i ? '<button data-gu="atras" aria-label="Paso anterior">←</button>' : ''}<button class="gu-si" data-gu="sigue">${p.toca && guDestino() ? 'Hazlo por mí' : gu.i === n - 1 ? 'Acabar' : 'Siguiente'}</button></div>`;
}
// Lo señalado, a la vista entre la cabecera y la tira.
const guHueco = () => [document.getElementById('top').getBoundingClientRect().bottom, document.querySelector('.gu-tira').getBoundingClientRect().top];
function guCentra() {
  const e = gu && guPaso() && guDestino(); if (!e) return; guPinta();
  if (e.closest('#tabs, #top')) return;
  const r = e.getBoundingClientRect(), [a, b] = guHueco(); if (r.top >= a + 6 && r.bottom <= b - 6) return;
  scrollBy(0, r.top - a - Math.max(12, (b - a - r.height) / 2));
}
// El aro sigue a lo señalado aunque la página se repinte o se desplace.
function guSigue() {
  const aro = document.querySelector('.gu-aro'); if (!gu || !aro) return; requestAnimationFrame(guSigue);
  const p = guPaso(), e = guDestino(), x = e && (p.caja ? e.parentElement : e); if (!x) { aro.hidden = true; return; }
  const r = x.getBoundingClientRect(), [a, b] = guHueco(), fijo = !!x.closest('#tabs, #top'), t = fijo ? r.top : Math.max(r.top - 4, a), f = fijo ? r.bottom : Math.min(r.bottom + 4, b);
  const l = Math.max(2, r.left - 4), d = Math.min(innerWidth - 2, r.right + 4); aro.hidden = f - t < 12;
  aro.style.cssText = `left:${l}px;top:${t}px;width:${d - l}px;height:${f - t}px`;
}
document.addEventListener('click', e => { // en captura: antes de que la app repinte y lo tocado deje de existir
  const c = gu && e.target.closest('[data-irficha], .ficha > summary'); if (c) gu.ficha = c.dataset.irficha || c.parentElement.dataset.ficha;
  const p = guPaso(); if (!p || !p.toca) return;
  const d = guDestino(), x = e.target.closest(p.sel); if (!x || !d || e.target.closest('.gu-tira')) return;
  const yo = gu; setTimeout(() => { if (gu === yo && guPaso() === p) guIr(gu.i + 1); }, 350);
}, true);
document.addEventListener('click', e => {
  const r = e.target.closest('[data-guia]'); if (r) { if (typeof bvCapa === 'function' && bvCapa()) cerrarBienvenida(); empezarGuia(r.dataset.guia); if (tab === 'finde') render(); return; }
  if (e.target.closest('[data-gusale]')) { guSale(); return; }
  if (e.target.closest('[data-guno]')) { guGuarda({ no: 1 }); render(); return; }
  const l = e.target.closest('[data-gulleva]'); if (l) { const [i, j] = l.dataset.gulleva.split('.'); GUIA_DUDAS[i][1][j][2](); return; }
  if (!gu) return;
  if (e.target.closest('[data-gusi]')) { gu.si = !gu.si; guPinta(); return; }
  const b = e.target.closest('[data-gu]'); if (!b) return;
  if (b.dataset.gu === 'vuelve') { const { id, i } = gu.r.mini; salirGuia(); guLimpia(); abrirMini(id, i); }
  else if (b.dataset.gu === 'menu') guMenu();
  else if (b.dataset.gu === 'fin') { if (guPaso()) guGuarda({ no: 1 }); guSale(); }
  else if (b.dataset.gu === 'atras') guIr(gu.i - 1);
  else { const p = guPaso(), d = p.toca && guDestino(); if (d) d.click(); else guIr(gu.i + 1); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && gu && !(typeof bvCapa === 'function' && bvCapa())) guSale(); });
