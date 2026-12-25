'use strict';
// (v162) 🎨 Las pantallas de la app: iconos dibujados, cartelera de Eventos, agenda de Planes, Explorar, Grupo, lo tuyo, Mapa y portada.
// Nació como un diseño aparte que se podía apagar; desde la v170 es el único. Aspecto en nuevo.css.
const IC_NUEVO = {
  finde: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', explorar: 'M12 3a9 9 0 100 18 9 9 0 000-18zM15.5 8.5l-2 5-5 2 2-5z', mapa: 'M3 6.5l6-2.5 6 2.5 6-2.5v13.5l-6 2.5-6-2.5-6 2.5zM9 4v13.5M15 6.5V20',
  eventos: 'M4 7h16v3.5a1.5 1.5 0 000 3V17H4v-3.5a1.5 1.5 0 000-3zM14 7v10', teatro: 'M5 4h14v8a7 7 0 01-14 0zM9 9h.01M15 9h.01M9 13.5c1.8 1.6 4.2 1.6 6 0', cine: 'M4 10h16v10H4zM4 10l-.7-3.5L18.8 3l.8 3.4zM9 5.5l2 3.3M14 4.3l2 3.3',
  grupo: 'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.3a3.5 3.5 0 010 6.4M18 14.5c2.1.9 3.5 2.9 3.5 5.5', mas: 'M4 7h16M4 12h16M4 17h16',
  buscar: 'M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l4.5 4.5', opciones: 'M12 5h.01M12 12h.01M12 19h.01', cerca: 'M12 21s7-6.2 7-11.5A7 7 0 005 9.5C5 14.8 12 21 12 21zM12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z',
  corazon: 'M12 20S4 15 4 9.3A4.3 4.3 0 0112 7a4.3 4.3 0 018 2.3C20 15 12 20 12 20z' };
const icN = (k, lleno) => `<svg class="ic-n" aria-hidden="true" viewBox="0 0 24 24" fill="${lleno ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="${k === 'opciones' ? 3.4 : 2}" stroke-linecap="round" stroke-linejoin="round"><path d="${IC_NUEVO[k]}"/></svg>`;

// Cabecera con sus iconos y la barra del móvil del color del tema.
function applyNuevo() {
  document.getElementById('buscabtn').innerHTML = icN('buscar'); pintarYo();
  const t = load('esc.theme', 'auto'), osc = t === 'dark' || (t !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches), c = document.querySelector('meta[name="theme-color"]');
  if (c) c.content = osc ? '#1b1026' : '#ffffff';
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyNuevo);

// ---------- cartelera ----------
// Cada evento sigue siendo su ficha de siempre (fichaHTML): solo cambia la tapa. Al tocarla se abre a todo el ancho.
let cartelGrande = '';
const enCartel = s => evSec === 'dias' && (tab === 'cultura' || tab === 'eventos' && s.tipo === 'evento');
// (v177) En «Más adelante» y «Nuevo», en filas: la fecha delante, el nombre y el pueblo. `FILA_F`: la fecha con la que ha salido en esa lista.
const FILA_F = {}, enFila = s => evSec !== 'dias' && (tab === 'cultura' || tab === 'eventos') && s.tipo === 'evento';
function filaDentro(s, est = '') {
  const f = FILA_F[s.id] || proximaVez(s), d = f && new Date(f[0] + 'T12:00'), t = o => d.toLocaleDateString('es-ES', o).replace('.', '');
  return `${d ? `<span class="fi-d"><small>${esc(t({ weekday: 'short' }))}</small><b>${d.getDate()}</b><small>${esc(t({ month: 'short' }))}</small></span>` : ''}<span class="fi-t"><b>${evSoloFav() ? '' : favIc(s)}${esc(s.nombre)}</b><small>${esc([muniCorto(s.municipio), f && f[1] > f[0] ? hastaTxt(f) : ''].filter(Boolean).join(' · '))}</small>${anioRaro(s, f) ? '<small class="fi-v">⚠️ ¿Es de este año? Mira su web</small>' : ''}<span class="est">${est}</span></span>`;
}
// (v177) Una web publicó el 24 de diciembre una Nochebuena «de 2027»: lo anunciado casi justo un año antes puede llevar mal el año. Se avisa; no se corrige a ojo.
const anioRaro = (s, f) => { if (!s.visto || !f) return false; const d = Math.round((new Date(f[0]) - new Date(s.visto)) / 864e5); return d >= 358 && d <= 385; };
const cartelCls = s => ` ct ct-${tab === 'cultura' ? 'd' + new Date(teatroDia(s) + 'T12:00').getDay() : catDe(s)}${cartelGrande === s.id ? ' ct-grande' : ''}${s.nombre.length > 44 ? ' ct-largo' : ''}`;
function cartelHTML(s, est) {
  const d = diaCartel(), f = proximaVez(s, d === 'finde' ? undefined : d), hasta = tab === 'cultura' ? (f ? f[0] < hoyISO() ? hastaTxt(f) : `${f[0] === f[1] ? new Date(f[0] + 'T12:00').toLocaleDateString('es-ES', { weekday: 'short' }).replace('.', '') + ' ' : ''}${fechaCorta(f)}` : '') : f && f[1] > (d === 'finde' ? f[0] : d) ? hastaTxt(f) : '', km = distCasa(s), g = cartelGrande === s.id;
  const na = tab !== 'cultura' && s.programa && f && s.programa[f[0]] ? s.programa[f[0]].length : 0, cuanto = na ? `${na} acto${na === 1 ? '' : 's'}` : hasta;
  const mini = `<span class="ct-foto"${g && fotoSrc(s.id, true) ? ` style="background-image:url('${esc(fotoSrc(s.id, true))}')"` : ''}>${g ? fotoImg(s.id) : miniFicha(s)}</span>`;
  return `<summary>${g ? mini : ''}<span class="ct-nom">${favIc(s)}${esc(s.nombre)}</span><span class="ct-pie"><span class="ct-txt">${cuanto ? `<b>${esc(cuanto)}</b>` : ''}<span>${esc(muniCorto(s.municipio))}</span>${km != null ? `<span>a ${esc(fmtKm(km))}</span>` : ''}<span class="est">${est}</span></span>${g ? '' : mini}</span></summary>`;
}
// El día elegido: una fecha, o 'finde' (el finde entero, con su puente). Sin elegir, hoy.
const diaCartel = () => evVer === 'finde' ? 'finde' : /^\d{4}-/.test(evVer) && evVer >= hoyISO() ? evVer : hoyISO();
const cartelesHTML = l => l.length ? `<div class="cartelera">${l.map(([s]) => fichaHTML(s)).join('')}</div>` : '';
let evSec = 'dias', evFiltros = false; // (v177) 'dias' (2 semanas, día a día) · 'luego' (por meses) · 'nuevo' (recién anunciado); vale para Todo y Teatro
const irLuegoHTML = () => '<div class="ev-luego"><button data-evsec="luego">Ver lo que viene más adelante</button></div>';
const evSecHTML = area => `<div class="ev-sec" role="group" aria-label="Cuándo">${[['dias', 'Estos días'], ['luego', 'Más adelante'], ['nuevo', 'Nuevo']].map(([k, n]) => `<button data-evsec="${k}" class="${evSec === k ? 'on' : ''}" aria-pressed="${evSec === k}">${n}${k === 'nuevo' && evSec !== k && novNuevas(area) ? '<i class="sel-p" aria-label="con novedades"></i>' : ''}</button>`).join('')}</div>`;
const evPorDia = v => { evVer = v; evSec = 'dias'; ponerCats(catsEventos()); }; // desde la portada o la agenda: ese día, con todo
const selHTML = (l, actual, et) => `<div class="sel" role="group" aria-label="${et}">${l.map(([k, n, p]) => `<button data-tab="${k}" class="${k === actual ? 'on' : ''}" aria-pressed="${k === actual}">${n}${p ? '<i class="sel-p" aria-label="con novedades"></i>' : ''}</button>`).join('')}</div>`;
function eventosSelHTML(filtros = '') {
  const a = tab === 'eventos' ? 'eventos' : culSec;
  return `<div class="sel-f">${selHTML([['eventos', 'Todo'], ['teatro', 'Teatro', a !== 'teatro' && novNuevas('teatro')], ['cine', 'Cine']], a, 'Qué ver')}${filtros}</div>`;
}
function evCabHTML() {
  const cs = leerCats(), quitadas = catsEventos().filter(k => !cs.has(k)).length;
  return eventosSelHTML(`<button class="sel-b ${evFiltros || quitadas ? 'on' : ''}" data-evfiltros aria-expanded="${evFiltros}">Filtros${quitadas ? ` (${cs.size})` : ''}</button>`)
    + (evFiltros ? `<section class="ev-fil" aria-label="Filtros"><h3>¿Qué te apetece?</h3>${catsHTML()}<button class="ev-ninos" data-buscaya="niños">🔍 Buscar planes para ir con niños</button></section>` : '')
    + evSecHTML('eventos') + loMioLinea();
}
document.addEventListener('click', e => {
  if (e.target.closest('[data-evfiltros]')) { evFiltros = !evFiltros; render(); return; }
  const v = e.target.closest('[data-evsec]'); if (v) { evSec = v.dataset.evsec; evMes = ''; evMesTodo = false; evFoco = null; abiertas.clear(); scrollTo(0, 0); render(); }
});
function eventosCartelera(sab) {
  const cs = leerCats(), pasa = l => l.filter(([s]) => cs.has(catDe(s))), todo = catsEventos().every(k => cs.has(k));
  const hoy = hoyISO(), d = diaCartel(), { a, z, ...ls } = listaEventos(d, sab, evCerca), [lista, siguen, corta] = [ls.lista, ls.siguen, ls.corta].map(pasa), corto = (iso, o) => new Date(iso + 'T12:00').toLocaleDateString('es-ES', o).replace('.', '');
  const dias = []; for (let x = hoy; x < isoMas(hoy, DIAS_CERCA); x = isoMas(x, 1)) dias.push(x);
  // El cartel grande: con foto suya, primero los destacados y los 💛.
  const g = corta.filter(([s]) => fotoPropia(s.id)).sort((x, y) => (y[0].destacado ? 2 : 0) + (favIc(y[0]) ? 1 : 0) - (x[0].destacado ? 2 : 0) - (favIc(x[0]) ? 1 : 0))[0];
  cartelGrande = g ? g[0].id : '';
  const obras = evCerca ? 0 : eventosEntre(a, z).filter(([s, f]) => catDe(s) === 'teatro' && pasaFav(s) && !sigueAbierto(f, a)).length; // (v180) «Todo» no las lista: se dice y se enlaza
  const resto = corta.filter(x => x !== g), dia = f => f[0] < a ? a : f[0], n = corta.length;
  const tira = `<div class="tira-dias" data-lado="eventos" role="group" aria-label="Elige el día">${dias.map(x => `<button class="${x === d ? 'on' : ''}" data-evdia="${x}" aria-pressed="${x === d}" aria-label="${esc(diaTxt(x))}"><small>${x === hoy ? 'Hoy' : corto(x, { weekday: 'short' }).replace(/^./, c => c.toUpperCase())}</small><b>${+x.slice(8)}</b></button>`).join('')}</div>`;
  const tit = d === 'finde' ? 'Este finde' : d === hoy ? 'Hoy' : d === isoMas(hoy, 1) ? 'Mañana' : corto(d, { weekday: 'long', day: 'numeric' }).replace(',', '').replace(/^./, c => c.toUpperCase());
  const cuerpo = d !== 'finde' ? cartelesHTML([...(g ? [g] : []), ...resto])
    : cartelesHTML(g ? [g] : []) + [...new Set(resto.map(x => dia(x[1])))].sort().map(x => `<h3 class="ct-dia">${esc(diaTxt(x))}</h3>${cartelesHTML(resto.filter(y => dia(y[1]) === x))}`).join('');
  return evCabHTML() + tira + `<div class="ct-cab"><h2>${esc(tit)}<small>${n} evento${n === 1 ? '' : 's'}</small></h2><button class="${d === 'finde' ? 'on' : ''}" data-evdia="finde" aria-pressed="${d === 'finde'}">Todo el finde</button><button class="${evCerca ? 'on' : ''}" data-evcerca aria-pressed="${evCerca}" aria-label="Cerca de mí" title="Cerca de mí">${icN('cerca')}</button></div>`
    + (evCerca ? `<p class="muted ct-nota">${casa() ? `A menos de ${KM_CERCA} km. Si no se sabe el sitio exacto, cuenta el centro del municipio.` : 'Buscando dónde estás…'}</p>` : '')
    + focoHTML(lista) + cuerpo + (n ? '' : !todo ? '<div class="card muted">Nada con los filtros que has puesto. <button class="enlace" data-evcats="todas">Ver todo tipo de eventos</button></div>' : sinFavHTML() || `<div class="card muted">Nada ${evCerca ? 'cerca de ti ' : ''}${d === hoy ? 'hoy' : 'ese día'}${siguen.length ? ', salvo lo que sigue abierto' : ''}. Prueba con otro día.</div>`)
    + (obras ? `<button class="ct-obras" data-tab="teatro"><span aria-hidden="true">🎭</span><span>Y ${obras} ${obras === 1 ? 'obra o concierto de teatro' : 'obras y conciertos de teatro'}</span><b>Ver ›</b></button>` : '')
    + sigueHTML('sigue', siguen, !n) + (n ? '' : vecinosHTML(a, z, cs)) + (evCerca ? '' : sinFechaHTML()) + irLuegoHTML() + (enGrupo() ? propioBotonHTML('evento') : '');
}
document.addEventListener('click', e => { const b = e.target.closest('[data-evdia]'); if (!b) return; const k = b.dataset.evdia;
  evVer = k === 'finde' && evVer === 'finde' ? '' : k; evFoco = null; render(); });
// Lo que se desliza de lado (días y filas) no vuelve al principio al repintar, y el día elegido siempre se ve.
const ladoX = {};
function trasNuevo() {
  const mb = document.getElementById('menubtn'); mb.classList.toggle('abierta', tab === 'mas'); mb.setAttribute('aria-expanded', String(tab === 'mas'));
  document.querySelectorAll('#view [data-lado]').forEach(t => { const k = t.dataset.lado; t.scrollLeft = ladoX[k] || 0; t.addEventListener('scroll', () => { ladoX[k] = t.scrollLeft; }, { passive: true });
    const b = t.matches('.tira-dias, .cn-tira') && t.querySelector('.on'); if (b && (b.offsetLeft < t.scrollLeft || b.offsetLeft + b.offsetWidth > t.scrollLeft + t.clientWidth)) t.scrollLeft = b.offsetLeft - (t.clientWidth - b.offsetWidth) / 2; });
}
const mayus = s => s.replace(/^./, c => c.toUpperCase());

// ---------- 📅 Planes: la agenda (v163, en vez de la rueda y del calendario) ----------
// La rueda vertical atrapaba el dedo al bajar por la página (queja del usuario). Aquí lo vertical es solo la página: los días van uno debajo de
// otro, con su «¿Puedes?», sus planes y sus eventos en una fila que se desliza de lado. Arriba, 5 semanas de días (lo que era el calendario).
// Sin elegir día: hoy y el finde con su puente. Al elegir uno, solo ese. El elegido es `calSel`, como en el calendario.
const AG_TOPE = 8; // carteles por día antes de «Ver todo»
function agendaDias() {
  const hoy = hoyISO(), clave = f => bloqueDe(f).dias.find(k => k.slice(0, 10) === f) || f;
  if (calSel && calSel < hoy) calSel = null;
  if (calSel) return [clave(calSel)]; // (v169, pedido del usuario) al tocar un día, solo ese día
  return [clave(hoy), ...bloqueDe(proximoSabado()).dias.filter(k => k.slice(0, 10) !== hoy)];
}
function agendaHTML() {
  const g = enGrupo(), hoy = hoyISO(), claves = agendaDias(), dias = claves.map(k => k.slice(0, 10)), mej = g ? mejorDia() : null, yo = g && NUBE.user.uid;
  const tira = `<div class="tira-dias ag-tira" data-lado="agenda" role="group" aria-label="Elige un día">${Array.from({ length: 35 }, (_, i) => masDias(hoy, i)).map(f => {
    const k = bloqueDe(f).dias.find(x => x.slice(0, 10) === f) || f, n = g ? planesDelDia(f).length : 0, mio = g ? dispoDe(yo, k) : '', fest = festivo(f), d = +f.slice(8);
    const marcas = `${n ? `<i class="ag-p">${n > 1 ? n : ''}</i>` : ''}${mej && mej.f === f ? '💫' : mio ? IC_DISPO[mio] : fest ? '🎉' : ''}`;
    return `<button class="${f === calSel ? 'on' : !calSel && dias.includes(f) ? 'esta' : ''}" data-agsel="${f}" aria-pressed="${f === calSel}" aria-label="${esc(diaTxt(f))}${fest ? ', festivo' : ''}${n ? `, ${n} plan${n > 1 ? 'es' : ''}` : ''}${mio ? `, ${mio === 'si' ? 'puedes' : 'no puedes'}` : ''}${mej && mej.f === f ? ', el mejor día del grupo' : ''}"><small>${f === hoy ? 'Hoy' : DSEM[diaSemana(f)]}</small><b>${d}</b><span class="ag-m">${marcas || (d === 1 ? esc(new Date(f + 'T12:00').toLocaleDateString('es-ES', { month: 'short' })) : '')}</span></button>`; }).join('')}</div>`;
  const tit = !calSel ? (dias.length > 1 && diaSemana(hoy) !== 6 && diaSemana(hoy) !== 0 ? 'Hoy y el finde' : 'Este finde') : mayus(diaTxt(calSel).replace(/^(Hoy|Mañana), /, ''));
  const fd = planForm && (planForm.carrusel || !planForm.sitioId) ? planForm.sabado : '', hayForm = fd && g; // dónde va el formulario de proponer
  const vistos = new Set(dias), mas = g && !calSel ? proximosPlanes().filter(p => ![...vistos].some(d => planEntre(p, d, d))).sort((x, y) => diaPlan(x).localeCompare(diaPlan(y))) : [];
  return `<section class="pl-agenda"><div class="ct-cab"><h2>${esc(tit)}${mej ? `<small>💫 El mejor día: ${esc(nomDia(mej.k))} (${mej.si} pueden)</small>` : ''}</h2>${calSel ? '<button data-agsel="">Hoy y el finde</button>' : ''}</div>${loMioHTML()}${tira}
    ${hayForm && !vistos.has(fd) ? formPlanHTML(planForm) : ''}${claves.map((k, i) => agendaDiaHTML(dias[i], k, hayForm && fd === dias[i])).join('')}
    ${mas.length ? `<h2>Más planes</h2>${mas.map(planCartelHTML).join('')}` : ''}</section>`;
}
function agendaDiaHTML(f, k, conForm) {
  const g = enGrupo(), fest = festivo(f), t = tiempoDe(zonaPortada(), f), hoy = hoyISO();
  const lista = eventosEntre(f, f).filter(([s, v]) => !sigueAbierto(v, f) && pasaFav(s));
  // Primero lo que empieza ese día, lo destacado, lo tuyo 💛 y lo que trae foto; así lo que dura toda la semana no sale repetido el primero.
  const peso = ([s, v]) => (v[0] === f ? 0 : 4) + (s.destacado ? -2 : 0) + (favIc(s) ? -1 : 0) + (fotoPropia(s.id) ? 0 : 1), evs = lista.slice().sort((a, b) => peso(a) - peso(b));
  const total = lista.length, ps = g ? planesDelDia(f) : [];
  let puede = '';
  if (g) { const ms = NUBE.grupo.miembros || [], yo = NUBE.user.uid, mio = dispoDe(yo, k), si = ms.filter(u => dispoDe(u, k) === 'si'), no = ms.filter(u => u !== yo && dispoDe(u, k) === 'no');
    puede = `<div class="ag-puede"><button class="d-${mio || 'nada'}" data-dia="${k}" aria-label="${esc(nomDia(k))}: ${mio === 'si' ? 'puedes' : mio === 'no' ? 'no puedes' : '¿puedes?'} (toca para cambiar)">${mio === 'si' ? '👍 Puedo' : mio === 'no' ? '🙅 No puedo' : '¿Puedes?'}</button>${conForm ? '' : `<button class="ag-prop" data-plan="abrir" data-sabado="${f}" data-carrusel="a" aria-label="Proponer un plan para ${esc(nomDia(k))}">Plan</button>`}${si.length ? `<span class="ag-caras" title="Pueden: ${esc(si.map(u => perfilDe(u).nombre).join(', '))}">${si.slice(0, 5).map(u => carita(perfilDe(u))).join('')}<small>${si.length === 1 ? 'puede' : 'pueden'}</small></span>` : ''}${no.length ? `<small class="muted">🙅 ${no.length}</small>` : ''}</div>`; }
  return `<div class="ag-dia" data-agdia="${f}"><div class="ag-f"><small>${f === hoy ? 'Hoy' : DSEM[diaSemana(f)]}</small><b>${+f.slice(8)}</b>${t ? `<button class="ag-t" data-tab="tiempo" aria-label="${esc(cielo(t.c)[1])}, ${Math.round(t.max)} grados: ver el tiempo">${cielo(t.c)[0]} ${Math.round(t.max)}°</button>` : ''}</div><div class="ag-c">
    ${fest ? `<div class="ag-fest">🎉 ${esc(fest)}</div>` : esVispera(f) ? '<div class="ag-fest">🌆 Víspera de festivo</div>' : ''}${puede}
    ${ps.map(planCartelHTML).join('')}
    ${conForm ? formPlanHTML(planForm) : ''}
    ${evs.length ? `<div class="ag-fila" data-lado="d${f}">${evs.slice(0, AG_TOPE).map(([s]) => { const ya = ps.find(p => p.sitioId === s.id);
      return `<div class="ag-ev ct-${catDe(s)}"><button class="ag-cartel" data-irficha="${esc(s.id)}"><span class="ct-nom">${favIc(s)}${esc(s.nombre)}</span><span class="ct-pie"><span class="ct-txt">${esc(muniCorto(s.municipio))}</span>${miniFicha(s)}</span></button>${g ? ya ? `<button class="ag-va" data-verplan="${esc(ya.id)}" aria-haspopup="dialog">Ya es un plan</button>` : `<button class="ag-va" data-plan="abrir" data-sitio="${esc(s.id)}" data-sabado="${f}" data-carrusel="a" aria-label="Proponer ${esc(s.nombre)} al grupo">¿Vamos?</button>` : ''}</div>`; }).join('')}
      ${total > AG_TOPE ? `<button class="ag-todo" data-agver="${f}"><b>${lista.filter(([s]) => !CULTURA.includes(catDe(s))).length || total}</b>eventos<span>Ver todo</span></button>` : ''}</div>` : `<p class="muted ag-nada">${evSoloFav() ? 'Nada de tus favoritos este día.' : lmVer() instanceof Set ? 'Nada en esa zona este día.' : 'Sin eventos en la agenda.'}</p>`}</div></div>`;
}
function planCartelHTML(p) {
  const s = p.sitioId && sitio(p.sitioId), van = p.apuntados || [], voy = van.includes(NUBE.user.uid), nc = ((NUBE.coment || {})[p.id] || []).length, vot = enVotacion(p), foto = s ? fotoImg(s.id) : '';
  return `<div class="ag-plan"><button class="ag-plan-t" data-verplan="${esc(p.id)}" aria-haspopup="dialog">${foto ? `<span class="ag-plan-f">${foto}</span>` : ''}<span class="ag-plan-x"><span class="ag-van">${vot ? 'Día por decidir' : van.length === 1 ? 'Va 1' : `Van ${van.length}`}</span><b>${esc(s ? s.nombre : p.destino || 'Plan')}</b><small>${esc([fechaPlan(p), s && muniCorto(s.municipio)].filter(Boolean).join(' · '))}</small>${p.nota ? `<small>«${esc(p.nota)}»</small>` : ''}</span></button>
    <div class="ag-plan-p"><span class="ag-caras">${van.slice(0, 6).map(u => carita(perfilDe(u))).join('')}</span><button class="ag-com" data-verplan="${esc(p.id)}" aria-haspopup="dialog">${vot ? '🗳️ Votar' : `💬 ${nc || 'Comentar'}`}</button><button class="${voy ? 'voy' : 'ir'}" data-plan="${voy ? 'no' : 'si'}" data-id="${esc(p.id)}" aria-pressed="${voy}">${voy ? '✓ Voy' : 'Me apunto'}</button></div></div>`;
}
document.addEventListener('click', e => {
  const s = e.target.closest('[data-agsel]'); if (s) { calSel = s.dataset.agsel === calSel ? null : s.dataset.agsel || null; planForm = null; ladoX.agenda = calSel ? ladoX.agenda : 0; render(); return; }
  const v = e.target.closest('[data-agver]'); if (v) { evPorDia(v.dataset.agver); evCerca = false; evFoco = null; ir('eventos'); }
});
// Al abrir un evento desde un día de la agenda, Eventos sale por ese día.
document.addEventListener('click', e => { const d = e.target.closest('[data-agdia]'); if (d && e.target.closest('[data-irficha]')) { evPorDia(d.dataset.agdia); evCerca = false; } }, true);

// ---------- 🧭 Explorar ----------
// Sin buscar ni filtrar: una foto grande que cambia cada día, los tipos en bloques de color y filas de fotos; debajo, los municipios de siempre.
// Con búsqueda, filtro u otro orden: la lista de siempre, con los filtros a la vista.
let exFiltros = false;
const EX_TIPOS = [['sendero', 'Senderos'], ['playa', 'Playas'], ['mirador', 'Miradores'], ['pueblo', 'Pueblos'], ['naturaleza', 'Naturaleza'], ['museo', 'Museos'], ['guachinche', 'Guachinches'], ['curioso', 'Curiosos']];
// Mezcla fija durante el día (no baila al repintar) y distinta al siguiente.
const barajaDia = (l, sal) => l.map(s => [[...(hoyISO() + sal + s.id)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261), s]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const exSub = s => s.km ? `${String(s.km).replace('.', ',')} km` : muniCorto(s.municipio);
const CARAS_EX = [['sitios', 'Lista'], ['mapa', 'Mapa']];
function explorarCab() {
  const n = [fTipo, fEst, fGrupo, fZona, fNinos, fCol].filter(Boolean).length;
  return `<div class="sel-f">${selHTML(CARAS_EX, 'sitios', 'Ver los sitios en')}<button data-exfiltros aria-expanded="${exFiltros}" class="sel-b ${exFiltros || n ? 'on' : ''}">Filtros${n ? ` (${n})` : ''}</button></div>`;
}
function explorarHTML(lista) {
  const base = SITIOS.filter(s => enIsla(s) && !s.agenda && s.tipo !== 'evento'), conFoto = base.filter(s => tieneFoto(s.id) && marca(s.id).estado !== 'no');
  const g = barajaDia(conFoto.filter(s => marca(s.id).estado !== 'fuimos' && /sendero|playa|mirador|naturaleza/.test(s.tipo)), 'g')[0];
  const fila = (k, tit, l, filtro) => l.length < 3 ? '' : `<div class="ex-tit"><h2>${esc(tit)}</h2>${filtro ? `<button data-filtro="${filtro[0]}" data-v="${filtro[1]}">Ver todo</button>` : ''}</div>
    <div class="ex-fila" data-lado="x${k}">${l.slice(0, 8).map(s => `<button class="ex-s" data-irficha="${esc(s.id)}"><span class="ex-f ct-t-${s.tipo}">${fotoImg(s.id, '', true)}</span><b>${esc(s.nombre)}</b><small>${esc(exSub(s))}${distCasa(s) != null ? ` · a ${esc(fmtKm(distCasa(s)))}` : ''}</small></button>`).join('')}</div>`;
  const de = (k, f) => barajaDia(conFoto.filter(f), k);
  const cerca = casa() ? conFoto.filter(s => distCasa(s) != null).sort((a, b) => distCasa(a) - distCasa(b)) : [], quieren = base.filter(s => ganas(s.id) > 0 && marca(s.id).estado !== 'fuimos' && tieneFoto(s.id)).sort((a, b) => ganas(b.id) - ganas(a.id));
  return `${g ? `<button class="ex-g" data-irficha="${esc(g.id)}">${fotoImg(g.id)}<span class="ex-gt"><span class="ex-pill">${esc(tipoNom(g.tipo))}${g.km ? ` · ${esc(exSub(g))}` : ''}</span><b>${esc(g.nombre)}</b><small>${esc(g.municipio)}</small></span></button>` : ''}
    <div class="ex-tipos">${EX_TIPOS.map(([t, n]) => [t, n, base.filter(s => s.tipo === t).length]).filter(x => x[2]).map(([t, n, c]) => `<button class="ct-t-${t}" data-filtro="fTipo" data-v="${t}"><b>${n}</b><small>${c} sitios</small></button>`).join('')}</div>
    ${fila('ganas', enGrupo() ? 'Con ganas de ir' : 'Quieres ir', quieren)}${fila('cerca', 'Cerca de ti', cerca)}
    ${fila('agua', 'Para darse un baño', de('a', s => s.tipo === 'playa'), ['fTipo', 'playa'])}${fila('vista', 'Con vistas', de('v', s => s.tipo === 'mirador'), ['fTipo', 'mirador'])}
    ${fila('verde', 'Para caminar y respirar', de('n', s => s.tipo === 'sendero' || s.tipo === 'naturaleza'), ['fTipo', 'sendero'])}${fila('lluvia', 'Si llueve', de('m', s => s.tipo === 'museo'), ['fTipo', 'museo'])}
    <div class="ex-tit"><h2>Por municipio</h2></div>`;
}
document.addEventListener('click', e => {
  if (e.target.closest('[data-exfiltros]')) { exFiltros = !exFiltros; if (!exFiltros) scrollTo(0, 0); render(); return; }
  if (e.target.closest('[data-exvolver]')) { fTipo = fEst = fGrupo = fZona = fNinos = fCol = ''; q = ''; if (orden !== 'municipio') { orden = 'municipio'; save('esc.orden', orden); } exFiltros = false; scrollTo(0, 0); render(); return; }
  if (e.target.closest('.ex-tipos [data-filtro], .ex-tit [data-filtro]')) scrollTo(0, 0);
});

// ---------- 🥾 ficha de sendero: km, subida y trazado real (data/senderos.json) ----------
function trazoSVG(id, W, H, grande) {
  const t = TRAZOS[id]; if (!t || t.length < 2) return '';
  const cx = Math.cos(28.3 * Math.PI / 180), xs = t.map(p => p[1] * cx), ys = t.map(p => -p[0]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
  const m = grande ? 34 : 5, e = Math.min((W - 2 * m) / (w || 1e-6), (H - 2 * m) / (h || 1e-6)), ox = (W - w * e) / 2, oy = (H - h * e) / 2, P = i => [((xs[i] - x0) * e + ox).toFixed(1), ((ys[i] - y0) * e + oy).toFixed(1)];
  const d = 'M' + t.map((_, i) => P(i).join(' ')).join('L');
  if (!grande) return `<svg class="tz-mini" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="${d}"/></svg>`;
  const a = P(0), z = P(t.length - 1), s = sitio(id), km = 111.2, paso = [.2, .5, 1, 2, 5, 10].find(k => k / km * e > 38) || 10, L = paso / km * e; // la escala, medida (1° ≈ 111,2 km)
  // La isla entera en pequeño, con el punto donde está.
  const ix = lo => ((lo + 16.93) * 76).toFixed(1), iy = la => ((28.6 - la) * 86).toFixed(1);
  return `<svg class="tz" viewBox="0 0 ${W} ${H}" role="img" aria-label="Trazado del sendero"><path class="tz-b" d="${d}"/><path class="tz-l" d="${d}"/>${s && s.circular ? '' : `<circle class="tz-z" cx="${z[0]}" cy="${z[1]}" r="7"/>`}<circle class="tz-a" cx="${a[0]}" cy="${a[1]}" r="7"/>
    <g class="tz-e" transform="translate(14 ${H - 14})"><path d="M0 -5V0H${L.toFixed(1)}V-5"/><text x="${(L + 6).toFixed(1)}" y="1">${paso < 1 ? paso * 1000 + ' m' : paso + ' km'}</text></g>
    <g class="tz-i" transform="translate(${W - 76} 12)"><path d="M${ISLA.map(([lo, la]) => ix(lo) + ' ' + iy(la)).join('L')}Z"/><circle cx="${ix(t[0][1])}" cy="${iy(t[0][0])}" r="4"/></g></svg>`;
}
function senderoHTML(s) {
  const tz = trazoSVG(s.id, 340, 230, true); if (!s.km && !tz) return '';
  const st = [s.km && ['a', String(s.km).replace('.', ',') + ' km', 'de recorrido'], s.desnivel != null && s.km && ['b', s.desnivel + ' m', 'de subida'], s.km && ['c', s.circular ? 'Circular' : 'Lineal', s.circular ? 'vuelve al inicio' : 'no vuelve al inicio']].filter(Boolean);
  return `<div class="sd">${st.length ? `<div class="sd-n">${st.map(([k, v, t]) => `<div class="sd-${k}"><b>${esc(v)}</b><small>${t}</small></div>`).join('')}</div>` : ''}
    ${tz ? `<div class="sd-m">${tz}${s.circular ? '' : '<span class="sd-ley"><i class="tz-a"></i>un extremo <i class="tz-z"></i>el otro</span>'}<button data-vermapa="${esc(s.id)}">${icN('mapa')} Ampliar en el mapa</button></div>` : ''}</div>`;
}

// ---------- 👥 Grupo (v164) ----------
// Primero la gente, el próximo plan y lo que apetece; el pasaporte, resumido (entero al tocarlo) y los ajustes al final.
let pasAbierto = false;
function grupoNuevoHTML({ yo, aviso, g, ms, mis, otros }) {
  const uid = NUBE.user.uid, solo = ms.length < 2, ps = proximosPlanes().sort((a, b) => diaPlan(a).localeCompare(diaPlan(b)));
  const caras = ms.map(([id, m]) => { const n = (m && m.nombre) || '…', x = `${carita(m)}<span>${esc(n)}</span>`; return id === uid ? `<button class="gr-p" data-nube="editar" aria-label="${esc(n)}: editar tu perfil">${x}<small>Editar</small></button>` : `<div class="gr-p">${x}</div>`; }).join('');
  return `${aviso}${mis.length > 1 ? selectorGruposHTML('en-grupo') : ''}
    <section class="gr-h"><h2>${esc(grupoIc(g))} ${esc(g.nombre)}</h2><div class="gr-ps">${caras}</div>
      <div class="gr-inv"><span><small>${solo ? 'Aún no hay nadie más. Pásales este código' : 'Código para invitar'}</small><b class="codigo">${esc(codigoBonito(g.id))}</b></span><button data-nube="compartir">Invitar</button></div></section>
    <div class="ex-tit"><h2>${ps.length ? 'Próximo plan' : 'Sin planes todavía'}</h2><button data-tab="finde">${ps.length > 1 ? `Ver los ${ps.length}` : ps.length ? 'Ver en Planes' : 'Proponer uno'}</button></div>
    ${ps.length ? planCartelHTML(ps[0]) : ''}
    ${ganasNuevoHTML()}${pasaporteNuevoHTML()}
    ${(n => n && n < SITIOS.length ? `<button class="gr-nadie" data-nadie><b>${n}</b><span>sitios donde no ha ido nadie del grupo</span><i aria-hidden="true">›</i></button>` : '')(SITIOS.filter(s => nadieFue(s.id)).length)}
    ${seccionesHTML(SECS_GRUPO)}
    <details class="card ajustes-g" data-ajustesg ${NUBE.ajustesAbiertos ? 'open' : ''}><summary>⚙️ Ajustes del grupo</summary>${yo}
      <p class="muted">Icono de «${esc(g.nombre)}» (lo ve todo el grupo)</p><div class="elige">${ICONOS_GRUPO.map(e => `<button class="${grupoIc(g) === e ? 'on' : ''}" data-grupoic="${e}">${e}</button>`).join('')}</div>
      ${otros}<div class="row"><button class="sec" data-nube="salirgrupo">Salir de «${esc(g.nombre)}»</button><button class="sec" data-nube="salir">Cerrar sesión</button></div></details>`;
}
function ganasNuevoHTML() {
  const mio = s => marca(s.id).estado === 'quiero', l = SITIOS.filter(s => mio(s) || (marca(s.id).estado !== 'fuimos' && otrosEn(s.id).quiero.length)).sort((a, b) => ganas(b.id) - ganas(a.id));
  return `<div class="ex-tit gr-gan"><h2>Con ganas de ir</h2></div>${l.length ? `<div class="ex-fila" data-lado="gganas">${l.slice(0, 20).map(s => `<button class="ex-s" data-irficha="${esc(s.id)}"><span class="ex-f ct-t-${s.tipo}">${fotoImg(s.id, '', true) || `<i aria-hidden="true">${tipoIc(s.tipo)}</i>`}<span class="gr-q">${[mio(s) && NUBE.perfil, ...otrosEn(s.id).quiero.map(([u]) => perfilDe(u))].filter(Boolean).slice(0, 4).map(p => carita(p)).join('')}</span></span><b>${esc(s.nombre)}</b><small>${esc(muniCorto(s.municipio))}</small></button>`).join('')}</div>`
    : '<p class="muted">Nada todavía. En Explorar, toca «Quiero ir» en lo que os apetezca y saldrá aquí.</p>'}`;
}
function pasaporteNuevoHTML() {
  const { porMuni, hechos, zonas, reto } = datosPasaporte(), falta = reto ? reto[1].length - reto[2].length : 0;
  return `<div class="ex-tit gr-pas"><h2>Pasaporte de Tenerife</h2><button data-pasabre aria-expanded="${pasAbierto}">${pasAbierto ? 'Resumir' : 'Ver los sellos'}</button></div>
    ${pasAbierto ? pasaporteHTML() : `<div class="ps"><div class="ps-n"><b>${hechos.length}</b><span>de 31 municipios con algún sitio visitado${reto ? `<small>${falta === 1 ? 'Solo falta 1' : `Faltan ${falta}`} para completar ${esc(reto[0].nom)}</small>` : ''}</span></div>
      ${zonas.map(([Z, l, h]) => `<div class="ps-z"><span>${esc(Z.nom.replace(' y alrededores', ''))}</span><span class="ps-c" role="img" aria-label="${h.length} de ${l.length}">${[...l].sort((a, b) => !!porMuni[b].vistos - !!porMuni[a].vistos).map(m => `<i class="${porMuni[m].vistos ? 'si' : ''}"></i>`).join('')}</span><small>${h.length}/${l.length}</small></div>`).join('')}</div>`}`;
}
document.addEventListener('click', e => { if (e.target.closest('[data-pasabre]')) { pasAbierto = !pasAbierto; render(); } });

// ---------- Lo que antes era ☰ Más (v169, «cuatro habitaciones»): cada cosa, en su sitio ----------
// El tiempo y los festivos, en Planes (dos botones de la portada, `portadaChips`); el diario, el resumen (y el pasaporte sin grupo), en Grupo; favoritos y ajustes, en «Lo tuyo» (tu cara).
const SECS_PLANES = ['tiempo', 'festivos'], SECS_GRUPO = ['pasaporte', 'diario', 'resumen'], SECS_AJUSTES = ['fotos', 'copia', 'instalar', 'datos'];
const secItem = (s, sub) => { const [k, ic, n, f] = s, on = masSec === k;
  return `<div class="mas-item ${sub ? 'ms-t ms-' + k : ''} ${on ? 'on' : ''}"><button class="mas-btn" ${f ? `data-massec="${k}" aria-expanded="${on}"` : `data-tab="${k}"`}><span class="mas-ic">${ic}</span><span>${esc(n)}${sub ? `<small>${esc(sub[k] || '')}</small>` : ''}</span><i>${f && on ? '▴' : '›'}</i></button>${on && f ? `<div class="mas-panel">${f()}</div>` : ''}</div>`; };
function seccionesHTML(ks) {
  const t = tiempoDe(zonaPortada(), hoyISO()), pf = festivosEntre(hoyISO(), masDias(hoyISO(), 120))[0], nv = Object.values(marcas).filter(m => m.estado === 'fuimos').length;
  const sub = { guia: 'Cada pantalla, explicada', tiempo: t ? `${cielo(t.c)[0]} ${Math.round(t.max)}° hoy` : '6 zonas de la isla', teatro: 'Obras y conciertos', cine: 'Cartelera', favoritos: 'Municipios, cines y teatros', festivos: pf ? `${+pf[0].slice(8)} ${new Date(pf[0] + 'T12:00').toLocaleDateString('es-ES', { month: 'short' })}: ${pf[1]}` : 'De la isla y locales', diario: nv ? `${nv} ${nv === 1 ? 'sitio visitado' : 'sitios visitados'}` : 'Lo que vayas visitando', resumen: 'Para guardar en PDF', pasaporte: 'Tus municipios' };
  const l = secsMas().filter(s => ks.includes(s[0]));
  return `<div class="ms-g${l.length % 2 ? ' impar' : ''}">${l.map(s => secItem(s, sub)).join('')}</div>`;
}
// Abre una sección esté donde esté (buscador, «Cambiar» de favoritos…) y la deja a la vista.
function abrirSec(k) {
  if (k === 'guia') { ir(k); return; } // tiene página propia
  const v = SECS_PLANES.includes(k) ? 'finde' : SECS_GRUPO.includes(k) ? 'grupo' : 'mas';
  masSec = k; ir(v);
  let y = null; // (v180) se repite por si lo de encima cambia de alto (el grupo al conectar), salvo que ya te hayas movido
  [60, 300, 900].forEach(ms => setTimeout(() => { const x = document.querySelector('.mas-item.on'); if (!x || masSec !== k || k === 'festivos' || (y !== null && Math.abs(scrollY - y) > 30)) return;
    scrollBy(0, x.getBoundingClientRect().top - document.getElementById('top').getBoundingClientRect().bottom - 8); y = scrollY; }, ms));
}
function volverDeMas() { const v = vueltaA || { t: 'finde', y: 0 }; masSec = ''; ir(v.t); scrollTo(0, v.y); }
function loTuyoHTML() {
  const g = enGrupo(), yo = NUBE.user && NUBE.perfil, secs = secsMas(), de = ks => ks.map(k => secs.find(s => s[0] === k)).filter(Boolean), T = load('esc.theme', 'auto'), L = load('esc.letra', 'compacta');
  const elige = (tit, l, act, at) => `<div class="ms-letra"><span>${tit}</span><div role="group" aria-label="${tit}">${l.map(([k, n]) => `<button class="${act === k ? 'on' : ''}" ${at}="${k}" aria-pressed="${act === k}">${esc(n)}</button>`).join('')}</div></div>`;
  return `<button class="enlace volver-mas" data-volver>‹ Volver</button>
    <button class="lt-yo" ${yo ? 'data-miperfil' : 'data-tab="grupo"'}>${yo ? carita(yo) : '<span class="lt-ic" aria-hidden="true">👥</span>'}<span><b>${esc(yo ? yo.nombre || 'Tú' : 'Entrar con tu gente')}</b><small>${yo ? 'Cambiar nombre, emoji y color' : 'Para compartir marcas y planes'}</small></span><i aria-hidden="true">›</i></button>
    ${g ? selectorGruposHTML('en-tuyo') : ''}
    ${seccionesHTML(['guia', 'favoritos'])}
    <div class="ex-tit"><h2>Ajustes</h2></div>${elige('Tema', Object.entries(TEMAS).map(([k, x]) => [k, x[1]]), T, 'data-tema')}${elige('Letra', Object.entries(LETRAS), L, 'data-setletra')}
    <div class="mas-lista">${de(SECS_AJUSTES).map(s => secItem(s)).join('')}</div>
    <div class="mas-lista peligro">${de(['borrar']).map(s => secItem(s)).join('')}</div>
    <p class="muted" style="text-align:center">Escapadas · Familia de A Muchis · ${VERSION}</p>`;
}
document.addEventListener('click', e => {
  if (e.target.closest('[data-volver]')) { volverDeMas(); return; }
  if (e.target.closest('[data-miperfil]')) { NUBE.editarPerfil = true; ir('grupo'); return; }
  const t = e.target.closest('#view [data-tema]'); if (t) { save('esc.theme', t.dataset.tema); applyTheme(); render(); }
});

// ---------- 🗺️ Mapa (v164): llena la pantalla; cada tipo, con el color que tiene en Explorar ----------
function mapaNuevoHTML(tiposHay, munis) {
  const chip = (t, attr, on, n) => `<button class="mc ct-t-${t} ${on ? 'on' : ''}" ${attr}="${t}" aria-pressed="${on}"><i aria-hidden="true"></i>${esc(n)}</button>`;
  const N = { ...Object.fromEntries(EX_TIPOS), evento: 'Eventos', restaurante: 'Restaurantes' }, filtro = mpModo || mpTipos.size;
  return `<div class="mc-cab">${selHTML(CARAS_EX, 'mapa', 'Ver los sitios en')}${munis}</div>
    <div class="mc-fila" data-lado="mapa" role="group" aria-label="Qué ver en el mapa">${filtro ? '<button class="mc todo" data-mptipo="">✕ Quitar</button>' : ''}${Object.keys(MP_MODOS).filter(t => tiposHay.includes(t)).map(t => chip(t, 'data-mpmodo', mpModo === t, N[t])).join('')}${tiposHay.filter(t => !MP_MODOS[t]).map(t => chip(t, 'data-mptipo', !mpModo && mpTipos.has(t), N[t] || tipoNom(t))).join('')}</div>
    <div class="mapa" id="mapa"><div class="mp-vista"><div class="mp-capa"></div></div>
      <div class="mp-bot"><button data-mpz="1" aria-label="Acercar">+</button><button data-mpz="-1" aria-label="Alejar">−</button><button data-mpfit aria-label="Ver toda la isla">⤢</button><button data-mpyo aria-label="Dónde estoy">${icN('cerca')}</button></div>
      <div class="mp-zoom" aria-live="polite"></div><div class="mp-attr">© OpenStreetMap</div><div class="mp-info"></div></div>
    ${filtro ? '' : '<p class="muted mc-nota">Los senderos y los guachinches salen al elegirlos arriba.</p>'}`;
}

// ---------- cabecera y favoritos (v165) ----------
// Arriba solo quedan 🔍 y tu cara (abre «Lo tuyo»: perfil, favoritos, grupos, ajustes). Antes, el círculo doble y ⋮ abrían lo mismo y el corazón,
// que parecía «guardar», era un filtro. Ahora el filtro se lee y está encima de la lista, y se marca desde la ficha.
function pintarMenuBtn(p) {
  const m = document.getElementById('menubtn'), h = document.getElementById('title'), gs = NUBE.misGrupos || []; if (!m) return;
  m.className = p ? 'sec con-cara' : 'sec'; m.style.setProperty('--cc', (p && p.color) || '#475569'); m.innerHTML = p ? `<span>${esc(p.emoji || '👤')}</span>` : icN('opciones');
  m.setAttribute('aria-label', p ? `${p.nombre || 'Tú'}: perfil, favoritos, grupos y opciones` : 'Opciones');
  if (h) { if (p && NUBE.grupo && gs.length > 1) h.dataset.g = `${grupoIc(NUBE.grupo)} ${NUBE.grupo.nombre}`; else delete h.dataset.g; } // con varios grupos, en cuál estás
}
const hayFavFiltro = () => ['esc.favmunis', 'esc.favareas', 'esc.favteatros'].some(k => load(k, []).length);
let loMioTras = false; // «Mis favoritos» sin tener ninguno: se eligen y, al acabar, ya filtra
// (v168, pedido del usuario) De entrada, lo tuyo. «Todo» u «Otra zona» son una excepción: no se guardan, y al día siguiente (o al volver a abrir la app) vuelves a lo tuyo.
let loMio = null, loMioDia = '', zonasMias = false; // null = de entrada · 'fav' · 'todo' · Set de zonas
const lmVer = () => loMioDia === hoyISO() ? loMio : null;
const hayZonaFav = () => ['esc.favmunis', 'esc.favareas'].some(k => load(k, []).length); // con solo teatros favoritos no se filtra de entrada: Eventos saldría casi vacío
const lmPon = v => { loMio = v; loMioDia = hoyISO(); };
const ZONAS_LM = [['metro', 'Santa Cruz y La Laguna'], ['norte', 'Norte'], ['sur', 'Sur'], ['este', 'Este'], ['oeste', 'Oeste']];
const muniEnQuick = (m, k) => k === 'metro' ? AREAS_EXTRA.metro[2].includes(m) : muniEnZona(m, k);
const juntos = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1];
// (v177) En Eventos y Teatro, en una línea: lo que se está viendo y «Cambiar zona», que abre el selector entero.
let lmAbre = false;
function loMioLinea() {
  if (loMio !== null && loMioDia !== hoyISO()) { loMio = null; zonasMias = lmAbre = false; }
  if (lmAbre) return loMioHTML() + '<div class="lm-1 abre"><button class="lm-c" data-lmabre>Listo</button></div>';
  const v = lmVer(), z = v instanceof Set, on = evSoloFav(), n = z ? juntos(ZONAS_LM.filter(([k]) => v.has(k)).map(x => x[1])) : on ? 'Mis favoritos' : 'Toda la isla';
  return `<div class="lm-1"><button class="lm-v${on || z ? ' fav' : ''}" data-lmabre>${on && !z ? icN('corazon', true) : ''}<span>${esc(n)}</span></button><button class="lm-c" data-lmabre aria-expanded="false">Cambiar zona</button></div>`;
}
document.addEventListener('click', e => { if (e.target.closest('[data-lmabre]')) { lmAbre = !lmAbre; if (!lmAbre) zonasMias = false; render(); } });
function loMioHTML() {
  if (loMio !== null && loMioDia !== hoyISO()) { loMio = null; zonasMias = false; } // otro día: lo tuyo, y las zonas recogidas
  const v = lmVer(), on = evSoloFav(), z = v instanceof Set ? v : null, abre = zonasMias || !!z;
  const mios = [...favAreas().filter(([k]) => favs().areas.has(k)).map(([, , n]) => n), ...[...favs().munis].map(muniCorto), ...TEATROS.filter(([id]) => load('esc.favteatros', []).includes(id)).map(([, n]) => n)];
  // (v180) La invitación, solo en Planes, de una en una (primero la de la guía) y si no estás ya eligiendo zona: en Eventos y Teatro tapaba lo que se iba a ver.
  return (tab === 'finde' && !abre && !guInvita() ? invitaHTML() : '') + `<div class="lm"><div role="group" aria-label="Qué ver"><button data-lomio="1" class="${on && !abre ? 'on' : ''}" aria-pressed="${on && !abre}">${icN('corazon', on && !abre)} Mis favoritos</button><button data-lomio="" class="${!on && !abre ? 'on' : ''}" aria-pressed="${!on && !abre}">Toda la isla</button><button data-lmzonas class="${abre ? 'on' : ''}" aria-expanded="${abre}">Otra zona</button></div></div>
    ${abre ? `<div class="lm-z" role="group" aria-label="Zonas">${ZONAS_LM.map(([k, n]) => `<button data-lmzona="${k}" class="${z && z.has(k) ? 'on' : ''}" aria-pressed="${!!(z && z.has(k))}">${esc(n)}</button>`).join('')}</div>` : ''}
    ${abre && !z ? `<p class="lm-q lm-qz">Elige una o varias. Mientras tanto, abajo sigue ${on ? 'lo de tus favoritos' : 'toda la isla'}.</p>` : on && mios.length ? `<p class="lm-q">${esc(mios.length > 3 ? mios.slice(0, 3).join(', ') + ` y ${mios.length - 3} más` : juntos(mios))} <button class="lm-c" data-favir>Cambiar</button></p>` : hayZonaFav() && v !== null ? '<p class="lm-q">Solo por hoy: mañana vuelves a tus favoritos.</p>' : ''}`;
}
// Sin favoritos: una tarjeta que los pide. «Ahora no» la aparta 3 días, luego 7 y luego 30.
let invSel = new Set();
const invitaToca = () => { const a = load('esc.favaviso', null); return !hayZonaFav() && (!a || hoyISO() >= a.hasta); };
function posponerInvita() { const n = (load('esc.favaviso', null) || { n: 0 }).n; save('esc.favaviso', { n: n + 1, hasta: masDias(hoyISO(), [3, 7, 30][Math.min(n, 2)]) }); }
function invitaHTML() {
  if (!invitaToca()) return '';
  const n = AGENDAS_LISTAS ? eventosEntre(hoyISO(), masDias(hoyISO(), 7)).length : 0;
  return `<section class="inv" aria-label="Elige tus zonas"><h2>¿Por dónde te mueves?</h2><p>${n > 20 ? `Hay ${n} eventos esta semana en toda la isla. ` : ''}Elige tus zonas y verás solo lo que te pilla cerca. Lo demás seguirá a un toque.</p>
    <div class="lm-z" role="group" aria-label="Tus zonas">${ZONAS_LM.map(([k, t]) => `<button data-invz="${k}" class="${invSel.has(k) ? 'on' : ''}" aria-pressed="${invSel.has(k)}">${esc(t)}</button>`).join('')}</div>
    <div class="inv-b">${invSel.size ? '<button class="inv-ok" data-inv="si">Ver lo mío</button>' : '<button data-inv="munis">Elegir municipios</button>'}<button data-inv="no">Ahora no</button></div></section>`;
}
function favFichaHTML(s) {
  const fila = (clave, v, n, on) => `<button class="ff ${on ? 'on' : ''}" data-fav="${clave}" data-v="${esc(v)}" aria-pressed="${on}">${icN('corazon', on)}${on ? `${esc(n)}, en tus favoritos` : `Añadir ${esc(n)} a favoritos`}</button>`;
  const m = s.municipio, t = teatroDe(s), T = t && TEATROS.find(([id]) => id === t);
  return `<div class="ffs">${T ? fila('esc.favteatros', t, T[1], load('esc.favteatros', []).includes(t)) : ''}${!MUNICIPIOS.includes(m) ? '' : favs().enArea.has(m) && !favs().munis.has(m) ? `<button class="ff on" data-favir>${icN('corazon', true)}${esc(muniCorto(m))}, por una zona favorita</button>` : fila('esc.favmunis', m, muniCorto(m), favs().munis.has(m))}</div>`;
}
document.addEventListener('click', e => {
  const l = e.target.closest('[data-lomio]');
  if (l) { zonasMias = lmAbre = false; if (l.dataset.lomio && !hayFavFiltro()) { loMioTras = true; abrirBienvenida(); return; } lmPon(l.dataset.lomio ? 'fav' : 'todo'); render(); return; }
  if (e.target.closest('[data-lmzonas]')) { if (lmVer() instanceof Set) { lmPon(null); zonasMias = false; } else zonasMias = !zonasMias; render(); return; }
  const lz = e.target.closest('[data-lmzona]'); if (lz) { const k = lz.dataset.lmzona, v = new Set(lmVer() instanceof Set ? lmVer() : []); if (v.has(k)) v.delete(k); else v.add(k); lmPon(v.size ? v : null); zonasMias = true; render(); return; }
  const iz = e.target.closest('[data-invz]'); if (iz) { const k = iz.dataset.invz; if (invSel.has(k)) invSel.delete(k); else invSel.add(k); render(); return; }
  const iv = e.target.closest('[data-inv]'); if (iv) { const q = iv.dataset.inv; if (q === 'munis') { loMioTras = true; abrirBienvenida(); return; } if (q === 'si') { save('esc.favareas', [...new Set([...load('esc.favareas', []), ...invSel])]); FAV = null; lmPon(null); } else posponerInvita(); invSel = new Set(); render(); return; }
  if (e.target.closest('[data-favir]')) abrirSec('favoritos');
});

// ---------- (v166) Portada, Teatro y Cine ----------
// (v177, elegido por el usuario) El tiempo de hoy y el próximo festivo, en dos botones bajo la fecha (antes, dos bloques al final de Planes).
function portadaChips(z, t) {
  const hoy = hoyISO(), pf = festivosEntre(masDias(hoy, 1), masDias(hoy, 200))[0], on = masSec === 'festivos', f = pf && fiestaCorta(pf[0]), zl = ZONAS[z].lugar;
  return `<div class="pch"><button class="portada-t" data-tab="tiempo" aria-label="${t ? `Tiempo de hoy en ${esc(zl)}: ${esc(cielo(t.c)[1])}, máxima ${Math.round(t.max)} grados` : 'El tiempo'}"><small>${t ? `Hoy en ${esc(zl)}` : 'El tiempo'}</small><b>${t ? `${cielo(t.c)[0]} ${Math.round(t.max)}°` : '🌤️ Ver'}</b></button><button data-massec="festivos" aria-expanded="${on}" class="${on ? 'on' : ''}" aria-label="${pf ? `Próximo festivo: ${esc(f)}, ${esc(pf[1])}` : 'Festivos'}"><small>Próximo festivo</small><b>🎉 ${pf ? esc(f) : 'Ver'}</b></button></div>${on ? `<div class="mas-item on"><div class="mas-panel">${festivosHTML()}</div></div>` : ''}`;
}
// Portada en mosaico: la foto limpia (solo el nombre del sitio) y los tres datos en bloques de color al lado y debajo.
function portadaNuevaHTML({ saludo, fecha, z, t, s0, fotos }) {
  return `<div class="pn-cab"><h2 class="portada-hola">${esc(saludo)}</h2><div class="portada-l"><span>${esc(fecha)}</span></div>${guInvita()}${portadaChips(z, t)}</div>
    <div class="pn"><div class="portada-h" data-pase>${fotos}${s0 ? `<button class="pf-ir" data-irficha="${esc(s0.id)}" aria-label="Ver ${esc(s0.nombre)}"></button><div class="portada-tx"><div class="pf-nom" aria-hidden="true"><b data-pfnom>${esc(s0.nombre)}</b><span class="pf-cred">Foto: Wikimedia Commons</span></div></div>` : ''}</div>${portadaBotones()}</div>`;
}
// Teatro: carteles por semana, cada día de la semana con su color; el primero de la semana más cercana, a lo ancho y con su foto.
const teatroDia = s => { const f = proximaVez(s), h = hoyISO(); return !f || f[0] < h ? h : f[0]; };
function teatroGrande(l) {
  const pts = ([s]) => (s.destacado ? 2 : 0) + (favIc(s) ? 1 : 0), g = l.filter(([s]) => fotoPropia(s.id)).sort((x, y) => pts(y) - pts(x) || x[1][0].localeCompare(y[1][0]))[0];
  cartelGrande = g ? g[0].id : '';
}
function teatroCarteles({ lista, sigue }) {
  const l = sigue ? lista : lista.slice().sort((x, y) => (y[0].id === cartelGrande) - (x[0].id === cartelGrande) || teatroDia(x[0]).localeCompare(teatroDia(y[0])));
  return cartelesHTML(l);
}
// Cine: los cines en una fila de botones (se tocan, no giran) y el día en grande.
function cineCabNuevoHTML(cines, c, fc) {
  const d = new Date(CINE.fecha + 'T12:00'), tx = mayus(d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }));
  return `<div class="cn-cab"><h2>${cineHoy() ? 'Hoy en el cine' : 'En el cine'}<small>${esc(tx)}${cineHoy() ? '' : ' · aún no ha llegado la cartelera de hoy'}</small></h2></div>
    <div class="cn-tira" data-lado="cines" role="tablist" aria-label="Cines">${cines.map(x => `<button class="pantalla-n ${x.id === c.id ? 'on' : ''}" data-cine="${x.id}" role="tab" aria-selected="${x.id === c.id}"><b>${fc.includes(x.id) ? icN('corazon', true) + ' ' : ''}${esc(CINE_CORTO[x.id] || x.nombre)}</b><small>${esc(x.municipio.replace('San Cristóbal de ', '').replace(' de Tenerife', ''))}</small></button>`).join('')}</div>`;
}
