'use strict';
// 📍 Tu zona (v183, pedido del usuario): un botón igual en Planes, Eventos y Teatro, y una sola ventana. Lo elegido se queda hasta que se cambie.
// 💛 Favoritos: solo teatros y cines (con un corazón en el propio teatro o cine). Y la ventana de bienvenida en 3 pasos (solo la primera vez).
// Se guarda en el móvil: esc.favareas (zonas enteras), esc.favmunis (pueblos sueltos), esc.favteatros y esc.favcines (la lógica, favs(), en app.js).
// esc.bienvenida: 'pendiente' (móvil nuevo, aún no la ha cerrado) o 'hecha'.

const FAV_FOTO_TEATRO = { leal: 'teatro-leal', guimera: 'teatro-guimera', auditorio: 'auditorio' };
const FAV_CINES = [['E0627', 'Yelmo Meridiano', 'Santa Cruz'], ['E0284', 'Multicines La Laguna', 'La Laguna'], ['E0622', 'Yelmo La Villa', 'La Orotava'], ['E0700', 'X-Sur', 'Adeje'], ['E0541', 'Zentral Center', 'Arona']];

// ---------- 📍 tu zona ----------
const ZONAS_LM = [['metro', 'Santa Cruz y La Laguna'], ['norte', 'Norte'], ['sur', 'Sur'], ['este', 'Este'], ['oeste', 'Oeste']]; // entre las cinco, los 31 municipios, sin repetir
const muniEnQuick = (m, k) => { const met = AREAS_EXTRA.metro[2].includes(m); return k === 'metro' ? met : !met && muniEnZona(m, k); }; // Santa Cruz sale «este» por el tiempo: aquí, solo en la suya
const zonaMunis = k => MUNICIPIOS.filter(m => muniEnQuick(m, k));
const hayZona = () => favs().areas.size + favs().munis.size > 0;
function zonaTxt() {
  const n = [...ZONAS_LM.filter(([k]) => favs().areas.has(k)).map(x => x[1]), ...[...favs().munis].filter(m => !favs().enArea.has(m)).map(muniCorto)];
  return !n.length ? 'Toda la isla' : n.length > 3 ? `${n[0]}, ${n[1]} y ${n.length - 2} más` : juntos(n);
}
const zonaBtnHTML = () => `<button class="zn-b${hayZona() ? ' on' : ''}" data-zona aria-haspopup="dialog" aria-label="Zona: ${esc(zonaTxt())}. Cambiar"><i aria-hidden="true">📍</i><span>${esc(zonaTxt())}</span><i aria-hidden="true">▾</i></button>`;
let zonaAbierta = ''; // la zona con los pueblos desplegados
function zonaFilasHTML() {
  const fila = (k, n, est, sub, mas = '') => `<div class="zn-f"><button class="zn-r" role="checkbox" data-zn="${k}" aria-checked="${est === 'parte' ? 'mixed' : !!est}"><i class="${est ? 'on' : ''}" aria-hidden="true">${est === 'parte' ? '–' : est ? '✓' : ''}</i><span>${esc(n)}${sub ? `<small>${esc(sub)}</small>` : ''}</span></button>${mas}</div>`;
  return `<div class="zn-l" role="group" aria-label="Zonas">${fila('', 'Toda la isla', hayZona() ? '' : 'si')}${ZONAS_LM.map(([k, n]) => {
    const ms = zonaMunis(k), on = favs().areas.has(k), mios = ms.filter(m => on || favs().munis.has(m)), ab = zonaAbierta === k;
    return fila(k, n, on ? 'si' : mios.length ? 'parte' : '', !on && mios.length ? `Solo ${mios.length > 3 ? `${mios.length} de ${ms.length} pueblos` : juntos(mios.map(muniCorto))}` : '', `<button class="zn-m" data-znabre="${k}" aria-expanded="${ab}" aria-label="Pueblos de ${esc(n)}">Pueblos ${ab ? '▴' : '▾'}</button>`)
      + (ab ? `<div class="zn-p" role="group" aria-label="Pueblos de ${esc(n)}">${ms.map(m => `<button data-znmuni="${esc(m)}" aria-pressed="${mios.includes(m)}" class="${mios.includes(m) ? 'on' : ''}">${esc(muniCorto(m))}</button>`).join('')}</div>` : ''); }).join('')}</div>`;
}
function zonaGuarda(areas, munis) { save('esc.favareas', [...areas]); save('esc.favmunis', [...munis]); FAV = null; save('esc.favaviso', { n: 3, hasta: '9999-12-31' }); } // ya ha elegido (también «Toda la isla»): no se le vuelve a pedir
function zonaToca(k) {
  const a = new Set(favs().areas), m = new Set(favs().munis); if (!k) { a.clear(); m.clear(); } else { if (a.has(k)) a.delete(k); else a.add(k); zonaMunis(k).forEach(x => m.delete(x)); }
  zonaGuarda(a, m);
}
function zonaTocaMuni(x) {
  const a = new Set(favs().areas), m = new Set(favs().munis), k = ZONAS_LM.find(([z]) => muniEnQuick(x, z))[0], ms = zonaMunis(k);
  if (a.has(k)) { a.delete(k); ms.forEach(y => m.add(y)); m.delete(x); } else if (m.has(x)) m.delete(x); else m.add(x);
  if (ms.every(y => m.has(y))) { a.add(k); ms.forEach(y => m.delete(y)); } // todos sus pueblos = la zona entera
  zonaGuarda(a, m);
}
const zonaCapa = () => document.querySelector('.zn-fondo');
function abrirZona() {
  if (zonaCapa()) return; zonaAbierta = '';
  const f = document.createElement('div'); f.className = 'zn-fondo'; f.innerHTML = '<div class="zn" role="dialog" aria-modal="true" aria-labelledby="zn-t" tabindex="-1"></div>';
  document.body.append(f); document.documentElement.classList.add('con-bv'); pintarZona(); f.firstChild.focus({ preventScroll: true });
}
function cerrarZona() {
  const f = zonaCapa(); if (!f) return; f.remove(); document.documentElement.classList.remove('con-bv'); render();
  const b = document.querySelector('[data-zona]'); if (b) b.focus({ preventScroll: true });
}
// El botón dice cuánto se va a ver: lo de esta semana (en Teatro, sus obras).
function zonaListo() {
  if (!AGENDAS_LISTAS || !['finde', 'eventos', 'cultura'].includes(tab)) return 'Listo';
  const te = tab === 'cultura', cs = tab === 'eventos' ? leerCats() : null, n = eventosEntre(hoyISO(), masDias(hoyISO(), 6)).filter(([s]) => (te ? catDe(s) === 'teatro' : !CULTURA.includes(catDe(s)) && (!cs || cs.has(catDe(s)))) && pasaFav(s)).length;
  return n ? `Ver ${n} ${te ? n === 1 ? 'obra' : 'obras' : n === 1 ? 'evento' : 'eventos'} de esta semana` : 'Listo · nada esta semana';
}
const mismoBoton = (caja, d) => [...caja.querySelectorAll('button')].find(x => Object.keys(d).length && Object.keys(d).every(k => x.dataset[k] === d[k])); // para no perder el foco al repintar
function pintarZona() {
  const c = document.querySelector('.zn'); if (!c) return; const antes = c.querySelector('.zn-c'), y = antes ? antes.scrollTop : 0, foco = c.contains(document.activeElement) ? { ...document.activeElement.dataset } : {};
  const te = TEATROS.filter(([id]) => load('esc.favteatros', []).includes(id)).map(x => x[1]);
  c.innerHTML = `<h2 id="zn-t">¿Qué zona quieres ver?</h2><div class="zn-c">${zonaFilasHTML()}${te.length && hayZona() ? `<p class="muted zn-n">También sale lo de tus teatros 💛: ${esc(juntos(te))}.</p>` : ''}</div><button class="zn-ok" data-znok>${zonaListo()}</button>`;
  c.querySelector('.zn-c').scrollTop = y; (mismoBoton(c, foco) || c).focus({ preventScroll: true });
}
document.addEventListener('click', e => {
  if (e.target.closest('[data-zona]')) { abrirZona(); return; }
  if (e.target.closest('[data-znok]') || e.target.classList.contains('zn-fondo')) { cerrarZona(); return; }
  const b = e.target.closest('[data-zn], [data-znabre], [data-znmuni]'); if (!b) return;
  if ('zn' in b.dataset) zonaToca(b.dataset.zn); else if (b.dataset.znmuni) zonaTocaMuni(b.dataset.znmuni); else zonaAbierta = zonaAbierta === b.dataset.znabre ? '' : b.dataset.znabre;
  if (bvCapa()) pintarBienvenida(); else pintarZona();
});
document.addEventListener('keydown', e => {
  const c = zonaCapa(); if (!c) return;
  if (e.key === 'Escape') { e.stopImmediatePropagation(); cerrarZona(); return; }
  if (e.key !== 'Tab') return; const l = c.querySelectorAll('button'), p = l[0], u = l[l.length - 1], a = document.activeElement; // el foco no sale de la ventana
  if (e.shiftKey && (a === p || a === c.firstChild)) { e.preventDefault(); u.focus(); } else if (!e.shiftKey && a === u) { e.preventDefault(); p.focus(); }
});

// ---------- 💛 teatros y cines ----------
function favTarjetas(clave, l) {
  const sel = load(clave, []);
  return `<div class="fav-fila">${l.map(([id, n, sub, foto]) => { const on = sel.includes(id);
    return `<button class="fav-mini ${on ? 'on' : ''}" data-fav="${clave}" data-v="${id}" aria-pressed="${on}"><span class="fav-mini-f">${foto}</span><span class="fav-mini-c" aria-hidden="true">${on ? '💛' : '🤍'}</span><b>${esc(n)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</button>`; }).join('')}</div>`;
}
const favTeatrosHTML = () => favTarjetas('esc.favteatros', TEATROS.map(([id, n]) => [id, n, '', (FAV_FOTO_TEATRO[id] && fotoImg(FAV_FOTO_TEATRO[id], 'banner-foto')) || '<i>🎭</i>']));
const favCinesHTML = () => favTarjetas('esc.favcines', FAV_CINES.map(([id, n, m]) => [id, n, m, `<img class="banner-foto" src="fotos/cines/${id}.jpg" alt="" loading="lazy" decoding="async" onerror="this.remove()">`]));
function favoritosHTML() {
  return `<div class="fav"><h3>📍 Tu zona</h3><p class="muted mini-nota">Lo que se ve en Planes, Eventos y Teatro. En Explorar, tus pueblos salen primero.</p>${zonaBtnHTML()}
    <h3>🎭 Teatros y salas</h3><p class="muted mini-nota">Sus obras llevan 💛 y salen siempre, aunque no estén en tu zona.</p>${favTeatrosHTML()}
    <h3>🎬 Cines</h3><p class="muted mini-nota">Llevan 💛 en la cartelera y en el buscador.</p>${favCinesHTML()}<p class="muted mini-nota">Se guarda solo en este móvil.</p></div>`;
}

// ---------- ventana de bienvenida ----------
let bvPaso = 0; // 0 = cerrada; 1 zonas, 2 teatros y cines, 3 dónde cambiarlo
const bvCapa = () => document.querySelector('.bv-fondo');
function abrirBienvenida() {
  if (bvCapa()) return;
  bvPaso = 1; zonaAbierta = '';
  const f = document.createElement('div'); f.className = 'bv-fondo'; f.innerHTML = '<div class="bv" role="dialog" aria-modal="true" aria-labelledby="bv-t" tabindex="-1"></div>';
  document.body.append(f); document.documentElement.classList.add('con-bv'); pintarBienvenida(true); f.firstChild.focus();
}
function cerrarBienvenida() {
  const f = bvCapa(); if (!f) return; f.remove(); document.documentElement.classList.remove('con-bv');
  bvPaso = 0; save('esc.bienvenida', 'hecha'); if (!hayZona() && !load('esc.favaviso', null)) posponerInvita(); render();
}
function pintarBienvenida(arriba) {
  const caja = document.querySelector('.bv'); if (!caja) return;
  const antes = caja.querySelector('.bv-cuerpo'), y = arriba || !antes ? 0 : antes.scrollTop, foco = document.activeElement && caja.contains(document.activeElement) ? { ...document.activeElement.dataset } : null;
  const filas = [...caja.querySelectorAll('.fav-fila')].map(x => x.scrollLeft);
  const [t, sub, cuerpo] = bvPaso === 1 ? ['¿Por dónde te mueves?', 'Verás solo lo de tu zona. Puedes elegir varias, o solo algunos pueblos. ¿Estás de visita? Deja «Toda la isla».', zonaFilasHTML()]
    : bvPaso === 2 ? ['¿Y para salir?', 'Los teatros, salas y cines a los que sueles ir.', `<h3>🎭 Teatros y salas</h3>${favTeatrosHTML()}<h3>🎬 Cines</h3>${favCinesHTML()}`]
    : ['¡Listo!', '', `<ul class="bv-donde"><li><span class="bv-ic">📍</span><div><b>Verás: ${esc(zonaTxt())}</b><small>Se queda así hasta que lo cambies, con el botón 📍 de Planes, Eventos y Teatro.</small></div></li>
        <li><span class="bv-ic">⋮</span><div><b>Lo demás: el botón de arriba</b><small>Arriba a la derecha. Ahí están tus teatros y cines, los ajustes y la guía.</small></div></li>
        <li><span class="bv-ic">👥</span><div><b>Planes con tu gente: Grupo</b><small>Entra con Google para ver qué quiere hacer cada persona y apuntarte a los planes.</small></div></li>${yaInstalada() ? '' : `
        <li><span class="bv-ic">📲</span><div><b>Ponla en tu pantalla de inicio</b>${instalarBtnHTML() || `<small>${/iPhone|iPad/.test(navigator.userAgent) ? 'En Safari: botón Compartir → «Añadir a pantalla de inicio».' : 'Menú ⋮ del navegador → «Instalar aplicación».'}</small>`}</div></li>`}</ul>`];
  caja.innerHTML = `<div class="bv-cab"><div class="bv-puntos" aria-label="Paso ${bvPaso} de 3">${[1, 2, 3].map(i => `<i class="${i === bvPaso ? 'on' : ''}"></i>`).join('')}</div>${bvPaso < 3 ? '<button class="enlace" data-bienvenida="saltar">Saltar</button>' : ''}</div>
    ${bvPaso === 1 ? '<p class="bv-lema"><b>👋 Descubre Tenerife y organiza planes con tu gente</b>Sitios, eventos y rutas de toda la isla, aunque no tengas cobertura.</p>' : ''}<h2 id="bv-t">${t}</h2>${sub ? `<p class="muted">${sub}</p>` : ''}<div class="bv-cuerpo">${cuerpo}</div>
    <div class="bv-pie">${bvPaso > 1 ? '<button class="sec" data-bienvenida="atras">Atrás</button>' : ''}${bvPaso === 3 ? '<button class="sec" data-gumini="planes">👣 Enséñame la app</button>' : ''}<button data-bienvenida="${bvPaso < 3 ? 'seguir' : 'fin'}">${bvPaso < 3 ? 'Seguir' : 'Empezar'}</button></div>`;
  caja.querySelector('.bv-cuerpo').scrollTop = y;
  if (!arriba) caja.querySelectorAll('.fav-fila').forEach((x, i) => { x.scrollLeft = filas[i] || 0; });
  if (foco) (mismoBoton(caja, foco) || caja).focus({ preventScroll: true });
}
// La llama app.js cuando ya hay catálogo. Si entra por un enlace compartido, no tapa lo que venía a ver: saldrá la próxima vez.
const ENTRA_POR_ENLACE = location.hash.length > 1;
function quizaBienvenida() { if (load('esc.bienvenida', '') === 'pendiente' && BASE.length && !ENTRA_POR_ENLACE) abrirBienvenida(); }

document.addEventListener('click', e => {
  const b = e.target.closest('[data-bienvenida]'); if (!b) return;
  const a = b.dataset.bienvenida;
  if (a === 'saltar') { bvPaso = 3; pintarBienvenida(true); } // también al saltar se dice dónde están
  else if (a === 'fin') cerrarBienvenida();
  else { bvPaso += a === 'seguir' ? 1 : -1; pintarBienvenida(true); }
});
document.addEventListener('keydown', e => {
  const caja = document.querySelector('.bv'); if (!caja) return;
  if (e.key === 'Escape') cerrarBienvenida();
  else if (e.key === 'Tab') { const l = caja.querySelectorAll('button'), p = l[0], u = l[l.length - 1]; // el foco no sale de la ventana
    if (e.shiftKey && (document.activeElement === p || document.activeElement === caja)) { e.preventDefault(); u.focus(); } else if (!e.shiftKey && document.activeElement === u) { e.preventDefault(); p.focus(); } }
});
