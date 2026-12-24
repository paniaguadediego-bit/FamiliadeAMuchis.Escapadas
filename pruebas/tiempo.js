// v81: El tiempo, desde Planes, con el mapita por zonas arriba. Uso: node pruebas/tiempo.js
const P = require('./comun');
(async () => {
  const { p, errores, cerrar } = await P.abrir();
  console.log('Pestañas:', await p.$$eval('#tabs button', x => x.map(e => e.textContent.replace(/\d+\+?$/, '').trim()).join(' · ')));
  await P.tab(p, 'finde'); await p.click('.ms-g [data-tab="tiempo"]'); await p.waitForTimeout(400);
  console.log('Pestaña marcada desde Tiempo:', await p.$eval('#tabs button.on', b => b.dataset.tab));
  console.log('Tiempo:', await p.evaluate(() => tab), '| mapita:', await p.locator('svg.mapa-t').count(), '| zonas:', await p.locator('.mapa-t g').count(), '| días:', await p.locator('[data-mtdia]').count());
  await p.locator('[data-mtdia]').nth(1).click(); await p.waitForTimeout(200);
  console.log('Cambia de día:', await p.$eval('[data-mtdia].on', b => b.textContent), '| sigue en Tiempo:', await p.evaluate(() => tab));
  console.log('Captura:', await P.captura(p, 'tiempo-tab'));
  await p.click('#tabs [data-tab="finde"]'); await p.waitForTimeout(300);
  await p.evaluate(() => ir('tiempo')); await p.waitForTimeout(200); console.log('«Ver el tiempo» abre su página:', await p.evaluate(() => tab));
  console.log('Errores de página:', errores.length ? errores.join(' | ') : 'ninguno');
  await cerrar(); process.exit(errores.length ? 1 : 0);
})();
