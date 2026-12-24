// v94: los avisos de los ayuntamientos con fecha entran directamente como eventos (sin bandeja «Por revisar»); ✖️ No los apaga.
// Uso: node pruebas/revision.js
const P = require('./comun');
(async () => {
  const { p, errores, cerrar } = await P.abrir();
  const sab = await p.evaluate(() => isoMas(proximoSabado(), 7)); // (v137) el sábado que viene: el de «este finde» puede haber pasado si es domingo
  const doc = { notas: [], avisos: [
    { id: 'rv-aro-1', municipio: 'Arona', clase: 'agenda', titulo: 'Festival de Magia de prueba', url: 'https://www.arona.org/Agenda?id=1', desde: sab, hasta: sab, lugar: 'Auditorio Infanta Leonor', extracto: 'Espectáculo de magia.', categoria: 'teatro', foto: '', lat: 28.05, lon: -16.71, visto: sab },
    { id: 'rv-lagn-x', municipio: 'San Cristóbal de La Laguna', clase: 'noticia', titulo: 'La Laguna prepara su gran fiesta navideña', url: 'https://www.aytolalaguna.es/x/', desde: '', hasta: '', lugar: '', extracto: '', categoria: 'feria', foto: '', lat: null, lon: null, visto: sab },
    { id: 'rv-pue-9', municipio: 'Puerto de la Cruz', clase: 'noticia', titulo: 'Fiesta de prueba en el Puerto', url: 'https://www.puertodelacruz.es/n/', desde: sab, hasta: sab, lugar: '', extracto: '', categoria: 'fiestas', foto: '', lat: null, lon: null, visto: sab }] };
  await p.evaluate(d => { cargarRevision(d); mezclarSitios(); }, doc);
  console.log('Con fecha, ya son eventos:', await p.evaluate(() => ['rv-aro-1', 'rv-pue-9'].every(id => SITIOS.some(s => s.id === id && s.verificar))), '| sin fecha, fuera:', await p.evaluate(() => !SITIOS.some(s => s.id === 'rv-lagn-x')));
  await P.semanas(p); await P.tab(p, 'eventos'); await p.waitForTimeout(300);
  console.log('Sin bandeja «Por revisar»:', await p.locator('[data-revcaja]').count() === 0, '| la fiesta en la lista:', await p.locator('#f-rv-pue-9').count());
  await p.evaluate(() => abrirSemanaDe('rv-pue-9')); // (v140) las semanas plegadas crean sus fichas al abrirse
  await p.evaluate(() => { setMarca('rv-pue-9', { estado: 'no' }); render(); }); await p.waitForTimeout(200);
  console.log('✖️ No: apagada y con etiqueta:', await p.$eval('#f-rv-pue-9', d => [d.classList.contains('e-no'), getComputedStyle(d).opacity, d.querySelector('.est-pill').textContent.trim()].join(' | ')));
  await p.$eval('#f-rv-pue-9', d => d.scrollIntoView({ block: 'center' })); console.log('Captura:', await P.captura(p, 'revision'));
  console.log('Errores de página:', errores.length ? errores.join(' | ') : 'ninguno');
  await cerrar(); process.exit(errores.length ? 1 : 0);
})();
