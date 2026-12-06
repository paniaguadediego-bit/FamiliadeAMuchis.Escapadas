// v138: 📰 Anunciados sin fecha al final de Eventos (completo y sencillo); filtra noticias y crónicas; ✖️ lo quita.
// Uso: node pruebas/sinfecha.js
const P = require('./comun');
(async () => {
  const { p, errores, cerrar } = await P.abrir();
  const hoy = await p.evaluate(() => hoyISO());
  const av = (id, titulo, extracto = '') => ({ id, municipio: 'San Cristóbal de La Laguna', clase: 'noticia', titulo, url: 'https://www.aytolalaguna.es/' + id, desde: '', hasta: '', lugar: '', extracto, categoria: 'otros', foto: '', lat: null, lon: null, visto: hoy });
  const doc = { notas: [], avisos: [av('rv-sf-plan', 'Festival de prueba con talleres y música', 'Habrá conciertos en la plaza.'),
    av('rv-sf-noti', 'La Laguna amplía y mejora el alumbrado público'), av('rv-sf-pasado', 'Jornadas de prueba', 'Se celebró el pasado fin de semana.')] };
  await p.evaluate(d => { cargarRevision(d); mezclarSitios(); }, doc);
  await P.tab(p, 'eventos'); await p.waitForTimeout(300);
  const ids = () => p.$$eval('[data-sfno]', b => b.map(x => x.dataset.sfno).join(','));
  console.log('Completo, caja:', await p.locator('details.sinfecha').count(), '| solo el plan:', await ids());
  await p.locator('details.sinfecha > summary').click(); await p.waitForTimeout(150);
  await p.$eval('details.sinfecha', d => d.scrollIntoView({ block: 'center' })); console.log('Captura:', await P.captura(p, 'sinfecha'));
  await p.locator('[data-sfno="rv-sf-plan"]').click(); await p.waitForTimeout(200);
  console.log('✖️ lo quita:', await p.locator('details.sinfecha').count() === 0);
  await p.evaluate(() => { const r = load('esc.revision', {}); delete r['rv-sf-plan']; save('esc.revision', r); save('esc.sencillo', true); location.reload(); });
  await p.waitForTimeout(1500);
  await p.evaluate(d => { cargarRevision(d); mezclarSitios(); }, doc);
  await P.tab(p, 'eventos'); await p.waitForTimeout(300);
  console.log('Sencillo, caja:', await p.locator('details.sinfecha').count());
  console.log('Errores de página:', errores.length ? errores.join(' | ') : 'ninguno');
  await cerrar(); process.exit(errores.length ? 1 : 0);
})();
