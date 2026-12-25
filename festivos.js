'use strict';
// 🎉 Festivos (data/festivos.json): nacionales y de Canarias (BOE), el de la isla (2 de febrero, Candelaria) y los dos
// locales de cada municipio (BOC). Los locales que se ven son los del municipio elegido en Festivos (solo en este móvil).
// Se carga antes que app.js: nada de load/save al cargar, solo dentro de funciones.
let FESTIVOS = null;
const miMuni = () => load('esc.mimuni', '');
function festivo(f) {
  if (!FESTIVOS || !f) return '';
  const d = f.slice(0, 10), m = miMuni();
  return FESTIVOS.comunes[d] || (m && (FESTIVOS.locales[m] || {})[d] ? `${FESTIVOS.locales[m][d]} (${m})` : '');
}
// [[fecha, nombre]] entre a y b (incluidos), por fecha.
function festivosEntre(a, b) {
  const r = []; if (!FESTIVOS) return r;
  for (let f = a; f <= b; f = masDias(f, 1)) { const n = festivo(f); if (n) r.push([f, n]); }
  return r;
}
const diaSemana = f => new Date(f.slice(0, 10) + 'T12:00').getDay();
// (v178, el usuario: «no se entiende nada») Primero, cuáles vienen y si hacen puente; luego, los de tu pueblo; la fuente, al pie.
const fiestaCorta = f => new Date(f + 'T12:00').toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/[.,]/g, '');
function puenteDe(f) {
  const w = diaSemana(f), libre = x => [0, 6].includes(diaSemana(x)) || !!festivo(x);
  if (w === 0 || w === 6) return `cae en ${w ? 'sábado' : 'domingo'}`;
  if (w === 2 && !libre(masDias(f, -1)) || w === 4 && !libre(masDias(f, 1))) return `puente si coges el ${w === 2 ? 'lunes' : 'viernes'}`;
  let n = 1; for (let a = masDias(f, -1); libre(a); a = masDias(a, -1)) n++; for (let a = masDias(f, 1); libre(a); a = masDias(a, 1)) n++;
  return n > 2 ? `${n} días seguidos` : '';
}
function festivosHTML() {
  const m = miMuni(), hoy = hoyISO(), local = f => !!(m && !FESTIVOS.comunes[f]), todos = FESTIVOS ? festivosEntre(hoy, masDias(hoy, 400)) : [];
  const l = todos.filter(([f], i) => i < 5 || local(f)).slice(0, 7), falta = f => { const n = Math.round((new Date(f + 'T12:00') - new Date(hoy + 'T12:00')) / 864e5); return n === 0 ? 'hoy' : n === 1 ? 'mañana' : `en ${n} días`; };
  return `<div class="card fest"><h3>Próximos días de fiesta</h3>
    <ul>${l.map(([f, n]) => { const pu = puenteDe(f); return `<li><span class="fi-d"><small>${esc(fiestaCorta(f).split(' ')[0])}</small><b>${+f.slice(8)}</b><small>${esc(fiestaCorta(f).split(' ')[2])}</small></span><span><b>${esc(local(f) ? n.replace(/ \([^)]*\)$/, '') : n)}</b><small>${[falta(f), local(f) ? `solo en ${esc(m)}` : '', pu].filter(Boolean).join(' · ')}</small></span></li>`; }).join('')}</ul>
    <label class="fest-m" for="mimuni"><b>¿Y los de tu pueblo?</b><span>Cada municipio tiene dos días de fiesta propios. Elige el tuyo y saldrán en esta lista y en Planes.</span></label>
    <select id="mimuni"><option value="">Elige tu municipio</option>${MUNICIPIOS.map(x => `<option ${x === m ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>
    ${FESTIVOS ? `<details class="fest-f"><summary>De dónde salen las fechas</summary><p class="muted">Del calendario oficial, que se publica cada año: ${FESTIVOS.fuentes.map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc((n.split(' · ')[1] || n).replace('fiestas laborales', 'toda Canarias').replace('fiestas locales', 'por municipios'))}</a>`).join(' · ')}.</p></details>` : ''}</div>`;
}
document.addEventListener('change', e => { if (e.target.id === 'mimuni') { save('esc.mimuni', e.target.value); render(); } });
