'use strict';
// (v162) 🎨 Diseño nuevo, a prueba: se enciende en el menú ⋮ o en ☰ Más (`esc.nuevo`, apagado de serie, solo en este móvil).
// Apagado no cambia nada. Aspecto en nuevo.css; aquí, los iconos dibujados y la cartelera de Eventos (modo sencillo).
const nuevo = () => load('esc.nuevo', false) === true;
const IC_NUEVO = {
  finde: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', explorar: 'M12 3a9 9 0 100 18 9 9 0 000-18zM15.5 8.5l-2 5-5 2 2-5z', mapa: 'M3 6.5l6-2.5 6 2.5 6-2.5v13.5l-6 2.5-6-2.5-6 2.5zM9 4v13.5M15 6.5V20',
  eventos: 'M4 7h16v3.5a1.5 1.5 0 000 3V17H4v-3.5a1.5 1.5 0 000-3zM14 7v10', teatro: 'M5 4h14v8a7 7 0 01-14 0zM9 9h.01M15 9h.01M9 13.5c1.8 1.6 4.2 1.6 6 0', cine: 'M4 10h16v10H4zM4 10l-.7-3.5L18.8 3l.8 3.4zM9 5.5l2 3.3M14 4.3l2 3.3',
  grupo: 'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.3a3.5 3.5 0 010 6.4M18 14.5c2.1.9 3.5 2.9 3.5 5.5', mas: 'M4 7h16M4 12h16M4 17h16',
  buscar: 'M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l4.5 4.5', opciones: 'M12 5h.01M12 12h.01M12 19h.01', cerca: 'M12 21s7-6.2 7-11.5A7 7 0 005 9.5C5 14.8 12 21 12 21zM12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z',
  corazon: 'M12 20S4 15 4 9.3A4.3 4.3 0 0112 7a4.3 4.3 0 018 2.3C20 15 12 20 12 20z' };
const icN = (k, lleno) => `<svg class="ic-n" aria-hidden="true" viewBox="0 0 24 24" fill="${lleno ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="${k === 'opciones' ? 3.4 : 2}" stroke-linecap="round" stroke-linejoin="round"><path d="${IC_NUEVO[k]}"/></svg>`;

function applyNuevo() {
  const on = nuevo(), h = document.documentElement; if (on) h.dataset.nuevo = '1'; else delete h.dataset.nuevo;
  const b = document.getElementById('buscabtn'), m = document.getElementById('menubtn'); if (b) b.innerHTML = on ? icN('buscar') : '🔍'; if (m) m.innerHTML = on ? icN('opciones') : '⋮';
  const t = load('esc.theme', 'auto'), osc = t === 'dark' || (t !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches), c = document.querySelector('meta[name="theme-color"]');
  if (c) c.content = !on ? '#0b6e4f' : osc ? '#1b1026' : '#ffffff';
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyNuevo);
function nuevoHTML() {
  const on = nuevo();
  return `<button class="sencillo-sw ${on ? 'on' : ''}" data-alternanuevo role="switch" aria-checked="${on}"><span class="mas-ic">🎨</span><span><b>Probar el diseño nuevo</b><small>${on ? 'Activado. Apágalo para volver al de siempre.' : 'Otros colores y los eventos como una cartelera. Puedes volver cuando quieras.'}</small></span><i class="sw" aria-hidden="true"></i></button>`;
}
document.addEventListener('click', e => { if (!e.target.closest('[data-alternanuevo]')) return;
  save('esc.nuevo', !nuevo()); evVer = ''; evFoco = null; applyNuevo(); cerrarMenu(); render(); });

// ---------- cartelera ----------
// Cada evento sigue siendo su ficha de siempre (fichaHTML): solo cambia la tapa. Al tocarla se abre a todo el ancho.
let cartelGrande = '';
const enCartel = s => nuevo() && sencillo() && tab === 'eventos' && s.tipo === 'evento';
const cartelCls = s => ` ct ct-${catDe(s)}${cartelGrande === s.id ? ' ct-grande' : ''}${s.nombre.length > 44 ? ' ct-largo' : ''}`;
function cartelHTML(s, est) {
  const d = diaCartel(), f = proximaVez(s, d === 'finde' ? undefined : d), hasta = f && f[1] > (d === 'finde' ? f[0] : d) ? hastaTxt(f) : '', km = distCasa(s), g = cartelGrande === s.id;
  const mini = `<span class="ct-foto"${g && fotoSrc(s.id, true) ? ` style="background-image:url('${esc(fotoSrc(s.id, true))}')"` : ''}>${g ? fotoImg(s.id) : miniFicha(s)}</span>`;
  return `<summary>${g ? mini : ''}<span class="ct-nom">${favIc(s)}${esc(s.nombre)}</span><span class="ct-pie"><span class="ct-txt">${hasta ? `<b>${esc(hasta)}</b>` : ''}<span>${esc(muniCorto(s.municipio))}</span>${km != null ? `<span>a ${esc(fmtKm(km))}</span>` : ''}<span class="est">${est}</span></span>${g ? '' : mini}</span></summary>`;
}
// El día elegido: una fecha, o 'finde' (el finde entero, con su puente). Sin elegir, hoy.
const diaCartel = () => evVer === 'finde' ? 'finde' : /^\d{4}-/.test(evVer) && evVer >= hoyISO() ? evVer : hoyISO();
const cartelesHTML = l => l.length ? `<div class="cartelera">${l.map(([s]) => fichaHTML(s)).join('')}</div>` : '';
function eventosCartelera(sab) {
  const hoy = hoyISO(), d = diaCartel(), { a, lista, siguen, corta } = listaSencillo(d, sab, evCerca), corto = (iso, o) => new Date(iso + 'T12:00').toLocaleDateString('es-ES', o).replace('.', '');
  const dias = []; for (let x = hoy; x <= isoMas(sab, 8); x = isoMas(x, 1)) dias.push(x);
  // El cartel grande: con foto suya, primero los destacados y los 💛.
  const g = corta.filter(([s]) => fotoPropia(s.id)).sort((x, y) => (y[0].destacado ? 2 : 0) + (favIc(y[0]) ? 1 : 0) - (x[0].destacado ? 2 : 0) - (favIc(x[0]) ? 1 : 0))[0];
  cartelGrande = g ? g[0].id : '';
  const resto = corta.filter(x => x !== g), dia = f => f[0] < a ? a : f[0], n = corta.length;
  const tira = `<div class="tira-dias" role="group" aria-label="Elige el día">${dias.map(x => `<button class="${x === d ? 'on' : ''}" data-evdia="${x}" aria-pressed="${x === d}" aria-label="${esc(diaTxt(x))}"><small>${x === hoy ? 'Hoy' : corto(x, { weekday: 'short' }).replace(/^./, c => c.toUpperCase())}</small><b>${+x.slice(8)}</b></button>`).join('')}</div>`;
  const tit = d === 'finde' ? 'Este finde' : d === hoy ? 'Hoy' : d === isoMas(hoy, 1) ? 'Mañana' : corto(d, { weekday: 'long', day: 'numeric' }).replace(',', '').replace(/^./, c => c.toUpperCase());
  const cuerpo = d !== 'finde' ? cartelesHTML([...(g ? [g] : []), ...resto])
    : cartelesHTML(g ? [g] : []) + [...new Set(resto.map(x => dia(x[1])))].sort().map(x => `<h3 class="ct-dia">${esc(diaTxt(x))}</h3>${cartelesHTML(resto.filter(y => dia(y[1]) === x))}`).join('');
  return tira + `<div class="ct-cab"><h2>${esc(tit)}<small>${n} evento${n === 1 ? '' : 's'}</small></h2><button class="${d === 'finde' ? 'on' : ''}" data-evdia="finde" aria-pressed="${d === 'finde'}">Todo el finde</button><button class="${evCerca ? 'on' : ''}" data-evver="cerca" aria-pressed="${evCerca}" aria-label="Cerca de mí" title="Cerca de mí">${icN('cerca')}</button></div>`
    + (evCerca ? `<p class="muted ct-nota">${casa() ? `A menos de ${KM_CERCA} km. Si no se sabe el sitio exacto, cuenta el centro del municipio.` : 'Buscando dónde estás…'}</p>` : '')
    + focoHTML(lista) + cuerpo + (n ? '' : sinFavHTML() || `<div class="card muted">Nada ${evCerca ? 'cerca de ti ' : ''}${d === hoy ? 'hoy' : 'ese día'}${siguen.length ? ', salvo lo que sigue abierto' : ''}. Prueba con otro día.</div>`)
    + sigueHTML('sigue', siguen) + (evCerca ? '' : sinFechaHTML());
}
document.addEventListener('click', e => { const b = e.target.closest('[data-evdia]'); if (!b) return; const k = b.dataset.evdia;
  evVer = k === 'finde' && evVer === 'finde' ? '' : k; evFoco = null; render(); });
// La tira de días no vuelve al principio al repintar, y el elegido siempre se ve.
let diasX = 0;
function trasNuevo() {
  const t = document.querySelector('.tira-dias'); if (!t) return; t.scrollLeft = diasX; t.addEventListener('scroll', () => { diasX = t.scrollLeft; }, { passive: true });
  const b = t.querySelector('.on'); if (b && (b.offsetLeft < t.scrollLeft || b.offsetLeft + b.offsetWidth > t.scrollLeft + t.clientWidth)) t.scrollLeft = b.offsetLeft - (t.clientWidth - b.offsetWidth) / 2;
}
