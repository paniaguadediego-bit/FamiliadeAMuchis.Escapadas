'use strict';
// 💛 Favoritos (v146): el menú con fotos de ☰ Más → Favoritos y la ventana de bienvenida en 3 pasos (solo la primera vez).
// Lo elegido se guarda en el móvil: esc.favareas, esc.favmunis, esc.favteatros y esc.favcines (la lógica, favs(), en app.js).
// esc.bienvenida: 'pendiente' (móvil nuevo, aún no la ha cerrado) o 'hecha'.

// Foto de cada zona (sitios del catálogo con foto; si faltara, queda el color del tema).
const FAV_FOTO = { metro: 'auditorio', oeste: 'los-gigantes', sur: 'playa-americas', este: 'basilica-candelaria', laguna: 'concepcion-laguna', norte: 'garachico-caleton', teide: 'roques-garcia' };
const FAV_FOTO_TEATRO = { leal: 'teatro-leal', guimera: 'teatro-guimera', auditorio: 'auditorio' };
const FAV_CINES = [['E0627', 'Yelmo Meridiano', 'Santa Cruz'], ['E0284', 'Multicines La Laguna', 'La Laguna'], ['E0622', 'Yelmo La Villa', 'La Orotava'], ['E0700', 'X-Sur', 'Adeje'], ['E0541', 'Zentral Center', 'Arona']];
const favAreas = () => [...Object.entries(AREAS_EXTRA).map(([k, [ic, n, ms]]) => [k, ic, n, ms]), ...Object.entries(ZONAS).map(([k, Z]) => [k, Z.ic, Z.nom, MUNICIPIOS.filter(m => muniEnZona(m, k))])];
let favZonaAbierta = '';

const favCorazon = (clave, v, on, nombre) => `<button class="fav-cor ${on ? 'on' : ''}" data-fav="${clave}" data-v="${esc(v)}" aria-pressed="${on}" aria-label="${on ? 'Quitar' : 'Añadir'} ${esc(nombre)} ${on ? 'de' : 'a'} favoritos">${on ? '💛' : '🤍'}</button>`;
function favZonasHTML() {
  // (v148) La zona «La Laguna» del tiempo ya va dentro de la primera: solo sale si alguien la tenía marcada (para poder quitarla).
  return `<div class="fav-grid">${favAreas().filter(([k]) => k !== 'laguna' || favs().areas.has(k)).map(([k, ic, n, ms]) => {
    const on = favs().areas.has(k), sueltos = ms.filter(m => favs().munis.has(m)).length, ab = favZonaAbierta === k;
    return `<div class="fav-card ${on ? 'on' : ''} ${k === 'metro' ? 'ancha' : ''} fz-${k}">${fotoImg(FAV_FOTO[k], 'banner-foto')}
        <button class="fav-abre" data-favzona="${k}" aria-expanded="${ab}"><b>${ic} ${esc(n)}</b><small>${on ? 'Toda la zona' : sueltos ? `${sueltos} de ${ms.length} municipios` : ms.length === 1 ? '1 municipio' : `${ms.length} municipios`} ${ab ? '▴' : '▾'}</small></button>
        ${favCorazon('esc.favareas', k, on, n)}</div>
      ${ab ? `<div class="fav-munis" role="group" aria-label="Municipios: ${esc(n)}">${ms.map(m => { const mio = favs().munis.has(m), area = !mio && favs().enArea.has(m);
        return `<button class="chip ${mio ? 'on' : ''}${area ? ' por-area' : ''}" data-fav="esc.favmunis" data-v="${esc(m)}" aria-pressed="${mio}"${area ? ' title="Ya entra por una zona que tienes marcada"' : ''}>${mio || area ? '💛' : '🤍'} ${esc(muniCorto(m))}</button>`; }).join('')}</div>` : ''}`; }).join('')}</div>`;
}
function favTarjetas(clave, l) {
  const sel = load(clave, []);
  return `<div class="fav-fila">${l.map(([id, n, sub, foto]) => { const on = sel.includes(id);
    return `<button class="fav-mini ${on ? 'on' : ''}" data-fav="${clave}" data-v="${id}" aria-pressed="${on}"><span class="fav-mini-f">${foto}</span><span class="fav-mini-c" aria-hidden="true">${on ? '💛' : '🤍'}</span><b>${esc(n)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</button>`; }).join('')}</div>`;
}
const favTeatrosHTML = () => favTarjetas('esc.favteatros', TEATROS.map(([id, n]) => [id, n, '', (FAV_FOTO_TEATRO[id] && fotoImg(FAV_FOTO_TEATRO[id], 'banner-foto')) || '<i>🎭</i>']));
const favCinesHTML = () => favTarjetas('esc.favcines', FAV_CINES.map(([id, n, m]) => [id, n, m, `<img class="banner-foto" src="fotos/cines/${id}.jpg" alt="" loading="lazy" decoding="async" onerror="this.remove()">`]));
// Lo elegido, en pastillas: se quitan tocándolas.
function favElegidos() {
  return [...favAreas().filter(([k]) => favs().areas.has(k)).map(([k, ic, n]) => ['esc.favareas', k, `${ic} ${n}`]), ...[...favs().munis].map(m => ['esc.favmunis', m, `🏘️ ${muniCorto(m)}`]),
    ...TEATROS.filter(([id]) => load('esc.favteatros', []).includes(id)).map(([id, n]) => ['esc.favteatros', id, `🎭 ${n}`]), ...FAV_CINES.filter(([id]) => favs().cines.includes(id)).map(([id, n]) => ['esc.favcines', id, `🎬 ${n}`])];
}
const favPastillas = l => `<div class="fav-sel">${l.map(([c, v, t]) => `<button data-fav="${c}" data-v="${esc(v)}" aria-label="Quitar ${esc(t)} de favoritos">${esc(t)} <i aria-hidden="true">✕</i></button>`).join('')}</div>`;

function favoritosHTML() {
  const l = favElegidos();
  return `<div class="fav">
    <div class="fav-tapa"><b>💛 Tus favoritos</b>${l.length ? favPastillas(l) : '<p>Aún no has elegido ninguno. Toca un 🤍 y se pone 💛.</p>'}</div>
    <h3>🗺️ Zonas y municipios</h3><p class="muted mini-nota">🤍 marca la zona entera; toca la foto para elegir solo algunos municipios.</p>${favZonasHTML()}
    <h3>🎭 Teatros y salas</h3>${favTeatrosHTML()}
    <h3>🎬 Cines</h3>${favCinesHTML()}
    <details class="fav-que"><summary>¿Para qué sirven?</summary><p class="muted">Tus 💛 llevan el corazón en Eventos y Teatro; en Explorar tus municipios salen primero y el tiempo de su zona va arriba. ${nuevo() ? 'Planes, Eventos y Teatro se abren con lo tuyo; con «Otra zona» o «Toda la isla», encima de las listas, miras el resto ese día.' : 'Con el botón 🤍 de la barra de arriba (en Planes, Eventos y Teatro) ves solo lo tuyo.'} Se guardan solo en este móvil.</p></details>
    <button class="sec" data-bienvenida="abrir">🪄 Elegir paso a paso</button></div>`;
}

// ---------- ventana de bienvenida ----------
let bvPaso = 0; // 0 = cerrada; 1 zonas, 2 teatros y cines, 3 dónde cambiarlo
const bvCapa = () => document.querySelector('.bv-fondo');
function abrirBienvenida() {
  if (bvCapa()) return;
  bvPaso = 1; favZonaAbierta = '';
  const f = document.createElement('div'); f.className = 'bv-fondo'; f.innerHTML = '<div class="bv" role="dialog" aria-modal="true" aria-labelledby="bv-t" tabindex="-1"></div>';
  document.body.append(f); document.documentElement.classList.add('con-bv'); pintarBienvenida(true); f.firstChild.focus();
}
function cerrarBienvenida() {
  const f = bvCapa(); if (!f) return; f.remove(); document.documentElement.classList.remove('con-bv');
  bvPaso = 0; favZonaAbierta = ''; save('esc.bienvenida', 'hecha'); if (loMioTras && hayFavFiltro()) { save('esc.evsolofav', true); lmPon('fav'); } else if (nuevo() && !hayZonaFav() && !load('esc.favaviso', null)) posponerInvita(); loMioTras = false; render();
}
function pintarBienvenida(arriba) {
  const caja = document.querySelector('.bv'); if (!caja) return;
  const antes = caja.querySelector('.bv-cuerpo'), y = arriba || !antes ? 0 : antes.scrollTop, foco = document.activeElement && caja.contains(document.activeElement) ? { ...document.activeElement.dataset } : null;
  const filas = [...caja.querySelectorAll('.fav-fila')].map(x => x.scrollLeft), l = favElegidos();
  const [t, sub, cuerpo] = bvPaso === 1 ? [nuevo() ? '¿Por dónde te mueves?' : '¿Qué zonas te gustan más?', nuevo() ? 'Verás solo lo de tus zonas. Toca un 🤍, o la foto para ir por municipios.' : 'Toca el 🤍 de una zona, o su foto para elegir municipios sueltos.', favZonasHTML()]
    : bvPaso === 2 ? ['¿Y para salir?', 'Los teatros, salas y cines a los que sueles ir.', `<h3>🎭 Teatros y salas</h3>${favTeatrosHTML()}<h3>🎬 Cines</h3>${favCinesHTML()}`]
    : [l.length ? '¡Listo! Estos son tus 💛' : 'Puedes elegirlos cuando quieras', l.length ? '' : nuevo() ? 'Sin favoritos te saldrá todo lo de la isla, que es mucho. Te lo recordaremos en unos días.' : 'Ahora no has marcado ninguno, y no pasa nada.', `${l.length ? favPastillas(l) : ''}
      <ul class="bv-donde">${nuevo() ? '<li><span class="bv-ic">👤</span><div><b>Cambiarlos: tu botón de arriba</b><small>Arriba a la derecha. Ahí están tus favoritos y todos los ajustes.</small></div></li>' : '<li><span class="bv-ic">☰</span><div><b>Cambiarlos: Más → 💛 Favoritos</b><small>«☰ Más» es el último botón de la barra de abajo.</small></div></li>'}
        <li><span class="bv-ic">💛</span><div>${nuevo() ? '<b>De entrada, lo tuyo</b><small>En Planes, Eventos y Teatro. ¿Un día te vas al sur? Toca «Otra zona» o «Toda la isla»: vale para ese día y luego vuelves a lo tuyo.</small>' : '<b>Ver solo lo tuyo: el corazón de arriba</b><small>Sale en Planes, Eventos y Teatro. En 💛 filtra; otro toque y vuelves a verlo todo.</small>'}</div></li>
        <li><span class="bv-ic">👥</span><div><b>Planes con tu gente: Grupo</b><small>Entra con Google para ver qué quiere hacer cada persona y apuntarte a los planes.</small></div></li></ul>`];
  caja.innerHTML = `<div class="bv-cab"><div class="bv-puntos" aria-label="Paso ${bvPaso} de 3">${[1, 2, 3].map(i => `<i class="${i === bvPaso ? 'on' : ''}"></i>`).join('')}</div>${bvPaso < 3 ? '<button class="enlace" data-bienvenida="saltar">Saltar</button>' : ''}</div>
    ${bvPaso === 1 ? '<p class="bv-lema"><b>👋 Descubre Tenerife y organiza planes con tu gente</b>Sitios, eventos y rutas de toda la isla, aunque no tengas cobertura.</p>' : ''}<h2 id="bv-t">${t}</h2>${sub ? `<p class="muted">${sub}</p>` : ''}<div class="bv-cuerpo">${cuerpo}</div>
    <div class="bv-pie">${bvPaso > 1 ? '<button class="sec" data-bienvenida="atras">Atrás</button>' : ''}<button data-bienvenida="${bvPaso < 3 ? 'seguir' : 'fin'}">${bvPaso < 3 ? 'Seguir' : 'Empezar'}${bvPaso < 3 && l.length ? ` · ${l.length} 💛` : ''}</button></div>`;
  caja.querySelector('.bv-cuerpo').scrollTop = y;
  if (!arriba) caja.querySelectorAll('.fav-fila').forEach((x, i) => { x.scrollLeft = filas[i] || 0; });
  if (foco) { const b = [...caja.querySelectorAll('button')].find(x => foco.fav ? x.dataset.fav === foco.fav && x.dataset.v === foco.v : foco.favzona ? x.dataset.favzona === foco.favzona : false); (b || caja).focus({ preventScroll: true }); }
}
// La llama app.js cuando ya hay catálogo. Si entra por un enlace compartido, no tapa lo que venía a ver: saldrá la próxima vez.
const ENTRA_POR_ENLACE = location.hash.length > 1;
function quizaBienvenida() { if (load('esc.bienvenida', '') === 'pendiente' && BASE.length && !ENTRA_POR_ENLACE) abrirBienvenida(); }

document.addEventListener('click', e => {
  const z = e.target.closest('[data-favzona]');
  if (z) { favZonaAbierta = favZonaAbierta === z.dataset.favzona ? '' : z.dataset.favzona; if (bvCapa()) pintarBienvenida(); else render(); return; }
  const b = e.target.closest('[data-bienvenida]'); if (!b) return;
  const a = b.dataset.bienvenida;
  if (a === 'abrir') abrirBienvenida();
  else if (a === 'saltar') { bvPaso = 3; pintarBienvenida(true); } // también al saltar se dice dónde están
  else if (a === 'fin') cerrarBienvenida();
  else { bvPaso += a === 'seguir' ? 1 : -1; pintarBienvenida(true); }
});
document.addEventListener('keydown', e => {
  const caja = document.querySelector('.bv'); if (!caja) return;
  if (e.key === 'Escape') cerrarBienvenida();
  else if (e.key === 'Tab') { const l = caja.querySelectorAll('button'), p = l[0], u = l[l.length - 1]; // el foco no sale de la ventana
    if (e.shiftKey && (document.activeElement === p || document.activeElement === caja)) { e.preventDefault(); u.focus(); } else if (!e.shiftKey && document.activeElement === u) { e.preventDefault(); p.focus(); } }
});
