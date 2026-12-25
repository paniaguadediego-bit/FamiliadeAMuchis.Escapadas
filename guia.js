'use strict';
// 👣 Guía (v179, pedido del usuario): para quien no conoce la app. Recorridos por la app DE VERDAD, tocando sus botones, con una tira abajo que no tapa
// lo que se señala, y dudas con «Llévame». Pensada con siete personas distintas (.claude/rules/guia.md).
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

// ---------- la página de la guía ----------
const guDatos = () => ({ h: [], ...load('esc.guia', {}) });
function viewGuia() {
  const h = guDatos().h;
  return `<button class="enlace volver-mas" data-tab="finde">‹ Planes</button>
    <p class="gu-lema">Elige qué te trae por aquí. Se aprende tocando, y se puede dejar cuando quieras.</p>
    <div class="gu-r">${GUIA_REC.map(r => `<button class="gu-${r.c}" data-guia="${r.id}"><span class="gu-ic" aria-hidden="true">${r.ic}</span><span><b>${esc(r.t)}</b><small>${esc(r.s)}</small></span><small class="gu-n">${h.includes(r.id) ? '✓ Hecho' : `${r.pasos.length} pasos`}</small></button>`).join('')}</div>
    <h2>Resolver una duda</h2>${GUIA_DUDAS.map(([g, l], i) => `<h3 class="gu-g">${esc(g)}</h3>${l.map(([p, r, f], j) => `<details class="gu-d"><summary>${esc(p)}</summary><p>${esc(r)}</p>${f ? `<button data-gulleva="${i}.${j}">Llévame</button>` : ''}</details>`).join('')}`).join('')}`;
}
// Invitación en Planes, una vez: también para quien ya tenía la app y nadie se la explicó.
const guInvita = () => { const d = guDatos(); return d.no || d.h.length || gu ? '' : `<div class="gu-inv"><button data-guia="vuelta"><b>👣 ${enGrupo() ? '¿Te enseño la app?' : '¿Primera vez aquí?'}</b><small>${enGrupo() ? 'Un paseo de un minuto' : 'Te enseño la app en un minuto'}</small></button><button data-guno aria-label="No volver a mostrar">✕</button></div>`; };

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
  const r = GUIA_REC.find(x => x.id === id); if (!r) return;
  if (typeof cerrarBusca === 'function') cerrarBusca();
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
  const p = guPaso(); if (tab !== p.v && !(p.v === 'eventos' && tab === 'cultura') && !(p.v === 'eventos' && tab === 'sitios')) ir(p.v);
  if (p.prep) p.prep();
  guPinta(); setTimeout(guCentra, 80); setTimeout(guCentra, 480);
}
function guPinta() {
  const c = document.querySelector('.gu-tira'), p = guPaso(), n = gu.r.pasos.length; if (!c) return;
  if (!p) { const q = GUIA_REC.find(r => !guDatos().h.includes(r.id));
    c.innerHTML = `<div class="gu-tx" aria-live="polite"><b>¡Hecho! Ya puedes moverte sin mí</b><p>La guía sigue arriba a la derecha, por si la necesitas.</p></div><div class="gu-pie">${q ? `<button class="gu-otro" data-guia="${q.id}">${esc(q.t)}</button>` : ''}<button class="gu-si" data-gu="fin">Terminar</button></div>`; return; }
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
  if (e.target.closest('[data-guno]')) { guGuarda({ no: 1 }); render(); return; }
  const l = e.target.closest('[data-gulleva]'); if (l) { const [i, j] = l.dataset.gulleva.split('.'); GUIA_DUDAS[i][1][j][2](); return; }
  if (!gu) return;
  if (e.target.closest('[data-gusi]')) { gu.si = !gu.si; guPinta(); return; }
  const b = e.target.closest('[data-gu]'); if (!b) return;
  if (b.dataset.gu === 'fin') { if (guPaso()) guGuarda({ no: 1 }); salirGuia(); if (tab === 'finde') render(); }
  else if (b.dataset.gu === 'atras') guIr(gu.i - 1);
  else { const p = guPaso(), d = p.toca && guDestino(); if (d) d.click(); else guIr(gu.i + 1); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && gu && !(typeof bvCapa === 'function' && bvCapa())) salirGuia(); });
