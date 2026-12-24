// v140: zonas y fechas arriba del todo en Eventos y Teatro (antes de ¡Nuevo!), y ¡Nuevo! los respeta; semanas plegadas perezosas.
// Uso: node pruebas/filtros_arriba.js
const P = require('./comun');
(async () => {
  const { p, errores, cerrar } = await P.abrir();
  await p.evaluate(() => { const h = hoyISO(), d = n => masDias(h, n); localStorage.removeItem('esc.evzonas'); evZonas().clear();
    const ev = (id, nombre, muni, cat, f) => AGENDA_SITIOS.push({ id, nombre, tipo: 'evento', municipio: muni, lat: 28.4, lon: -16.3, aprox: true, agenda: true, categoria: cat, lugar: 'Sala', desc: 'Prueba', fuente: 'Agenda',
      url: 'https://x.es/', cuando: { tipo: 'fechas', lista: [[f, f]] }, visto: h });
    ev('t-cerca', 'Concierto nuevo en Arona', 'Arona', 'musica', d(20)); ev('t-lejos', 'Concierto nuevo lejano', 'Arona', 'musica', d(200)); ev('t-norte', 'Concierto nuevo en La Orotava', 'La Orotava', 'musica', d(21));
    ev('t-obra', 'Obra nueva en Arona', 'Arona', 'teatro', d(25)); ev('t-obra2', 'Obra nueva en La Orotava', 'La Orotava', 'teatro', d(26)); mezclarSitios(); render(); });
  await P.semanas(p); await P.tab(p, 'eventos'); await p.waitForTimeout(300);
  const primero = () => p.evaluate(() => [...document.querySelector('#view').children].slice(0, 3).map(e => e.className.split(' ')[0]).join(','));
  console.log('Eventos: fechas/zonas, iconos de categoría y ¡Nuevo! (en ese orden):', await primero());
  const nov = () => p.$$eval('.nov .hoja-tx b', x => x.map(e => e.textContent.trim()));
  if (!(await p.locator('[data-novcaja][open]').count())) await p.click('[data-novcaja] > summary');
  console.log('¡Nuevo! con 2 meses:', JSON.stringify(await nov()));
  await p.selectOption('#ev-rango', 'anio'); await p.waitForTimeout(200); if (!(await p.locator('[data-novcaja][open]').count())) await p.click('[data-novcaja] > summary');
  console.log('¡Nuevo! con 1 año (incluye el lejano):', (await nov()).some(n => /lejano/.test(n)));
  await p.evaluate(() => { evZonas().clear(); evZonas().add(zonaDe({ municipio: 'La Orotava' })); render(); }); await p.waitForTimeout(200); if (!(await p.locator('[data-novcaja][open]').count())) await p.click('[data-novcaja] > summary');
  console.log('¡Nuevo! solo zona de La Orotava:', JSON.stringify(await nov()));
  await p.click('[data-evcat="musica"]'); await p.waitForTimeout(200); if (!(await p.locator('[data-novcaja][open]').count())) await p.click('[data-novcaja] > summary').catch(() => {});
  console.log('Sin la categoría Música, ¡Nuevo! no la muestra:', !(await nov()).some(n => /Concierto nuevo/.test(n)));
  await p.click('[data-evcat="musica"]'); await p.waitForTimeout(200);
  await P.tab(p, 'teatro'); await p.waitForTimeout(300);
  console.log('Teatro: filtros antes que ¡Nuevo!:', await primero(), '| selector de fechas:', await p.locator('#cul-rango').count());
  await p.evaluate(() => { evZonas().clear(); render(); }); await p.selectOption('#cul-rango', 'finde'); await p.waitForTimeout(200);
  console.log('Teatro con «Este finde»: la obra de dentro de 25 días no sale:', (await p.locator('#f-t-obra').count()) === 0);
  await P.semanas(p); await P.tab(p, 'eventos'); await p.evaluate(() => { evRango = 'anio'; evZonas().clear(); render(); }); await p.waitForTimeout(300);
  const cerradas = await p.evaluate(() => [...document.querySelectorAll('details.ev-sem:not([open])')].filter(d => d.querySelector('.card')).length);
  console.log('Semanas plegadas sin fichas hechas:', cerradas === 0, '| al abrir una se llena:', await p.evaluate(() => { const d = document.querySelector('details.ev-sem:not([open])'); d.open = true; llenarSem(d); return !!d.querySelector('[id^="f-"]'); }));
  console.log('Captura:', await P.captura(p, 'filtros_arriba'));
  console.log('Errores de página:', errores.length ? errores.join(' | ') : 'ninguno'); await cerrar(); process.exit(errores.length ? 1 : 0);
})();
