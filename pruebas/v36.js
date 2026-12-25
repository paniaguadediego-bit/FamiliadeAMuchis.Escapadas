// v36 (puesta al día en v134: sin conmutador Lista/Mapa ni botones Todas/Ninguna): pestaña Tiempo, Explorar (conmutador, colecciones), municipios en el mapa, eventos por categorías.
const P = require('./comun');
(async () => {
  const { p, errores, cerrar } = await P.abrir();
  console.log('Pestañas:', await p.$$eval('#tabs button', x => x.map(e => e.textContent.trim()).join(' · ')));
  await p.click('#tabs [data-tab="explorar"]'); await p.waitForTimeout(300); console.log('Lista:', await P.captura(p, 'v36-lista'));
  await P.tab(p, 'mapa'); await p.waitForTimeout(300);
  await p.click('[data-mpmunis]'); await p.click('[data-mpmuni="Santa Úrsula"]'); await p.click('[data-mpmuni="La Victoria de Acentejo"]');
  console.log('Captura panel:', await P.captura(p, 'v36-munis'));
  await p.click('.mp-mu-pie [data-mpmunis]'); await p.click('[data-mpmodo="guachinche"]'); await p.waitForTimeout(400);
  console.log('Guachinches en 2 municipios:', await p.evaluate(() => puntos().length), '| zoom', await p.evaluate(() => MP.z));
  console.log('Mapa:', await P.captura(p, 'v36-mapa'));
  await p.evaluate(() => { mpMunis.clear(); mpTipos.clear(); ponerModo(""); });
  await P.tab(p, 'eventos'); await P.vista(p, 'luego', true); await p.evaluate(() => { ponerCats([]); render(); }); await p.waitForTimeout(150);
  P.ok('sin ninguna categoría puesta, salen todas', await p.locator('[data-evcats="todas"].on').count() === 1 && await p.locator('.ficha').count() > 0);
  await p.click('[data-evcat="deporte"]'); await p.click('[data-evcat="fiestas"]'); await p.waitForTimeout(150);
  P.ok('Deporte y fiestas, solo eso', await p.$$eval('.ficha', l => l.length > 0 && l.every(f => ['deporte', 'fiestas'].includes(catDe(sitio(f.dataset.ficha))))));
  await p.click('[data-evcat="fiestas"]'); await p.click('[data-evcat="deporte"]'); await p.waitForTimeout(150);
  P.ok('al quitar la última, vuelve todo', await p.locator('[data-evcats="todas"].on').count() === 1);
  await p.evaluate(() => { ponerCats(catsEventos()); render(); }); console.log('Eventos:', await P.captura(p, 'v36-eventos'));
  console.log('Errores de página:', errores.length ? errores.join(' | ') : 'ninguno'); await cerrar(); process.exit(errores.length ? 1 : 0);
})();
