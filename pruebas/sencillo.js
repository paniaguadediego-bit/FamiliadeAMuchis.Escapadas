// v112: 🌿 modo sencillo (5 pestañas, Planes corto, fichas simples, Eventos limpio). Uso: node pruebas/sencillo.js
const P = require('./comun');
(async () => {
  const { p, errores, cerrar } = await P.abrir({ sencillo: true });
  await P.conGrupo(p);
  const tabs = () => p.$$eval('#tabs button', b => b.map(x => x.dataset.tab).join(','));
  console.log('Primera vez (por defecto), pestañas:', await tabs());
  await p.mouse.click(200, 400); await p.mouse.click(100, 600); await p.waitForTimeout(200); // (v115) tocar en cualquier sitio NO lo quita
  if (await p.locator('.bv').count()) await p.evaluate(() => cerrarBienvenida()); // en el diseño nuevo ahí cae «Mis favoritos», que deja elegirlos
  console.log('Sigue sencillo tras tocar la pantalla:', await p.evaluate(() => sencillo()));
  await p.click('#menubtn'); await p.waitForTimeout(150);
  await p.click('.menu-pop [data-alternasencillo]'); await p.waitForTimeout(300);
  console.log('Completo a mano, pestañas:', await tabs());
  await p.click('#menubtn'); await p.waitForTimeout(150);
  await p.click('.menu-pop [data-alternasencillo]'); await p.waitForTimeout(300);
  console.log('Sencillo:', await p.evaluate(() => document.documentElement.dataset.sencillo), '| pestañas:', await tabs());
  await P.tab(p, 'finde'); await p.waitForTimeout(400);
  console.log('Planes: páginas (3)', await p.locator('.finde-pag').count(), '| calendario', await p.locator('.pl-cal').count(), '| ¿algo más?', await p.locator('.pl-mas').count());
  console.log('Captura Planes:', await P.captura(p, 'sencillo-planes'));
  await P.tab(p, 'eventos'); await p.waitForTimeout(400);
  console.log('Eventos: categorías', await p.locator('.ev-cats').count(), '| filtros', await p.locator('.filtros-barra').count(), '| nuevo', await p.locator('.nuevo-ban').count(), '| fichas', await p.locator('details.ficha').count(), '|', await p.$$eval('#view h2', h => h.map(x => x.textContent).join(' / ')));
  console.log('Captura Eventos:', await P.captura(p, 'sencillo-eventos'));
  await p.evaluate(() => ir('explorar')); await p.waitForTimeout(300);
  await p.evaluate(() => { abiertas.add('teide'); setMarca('teide', { estado: 'fuimos', estrellas: 4, nota: 'hola' }); irFicha = 'teide'; render(); }); await p.waitForTimeout(500);
  console.log('Ficha: marcas', await p.locator('#f-teide .marcas button').count(), '| estrellas', await p.locator('#f-teide .estrellas').count(), '| nota', await p.locator('#f-teide textarea.nota').count(), '| compartir', await p.locator('#f-teide [data-compartir]').count(), '| fuente', await p.locator('#f-teide .fuente').count());
  console.log('Captura ficha:', await P.captura(p, 'sencillo-ficha'));
  await P.tab(p, 'mas'); await p.waitForTimeout(300);
  console.log('Más ofrece:', await p.$$eval('.mas-btn[data-tab]', b => b.map(x => x.dataset.tab).join(',')));
  await p.click('.mas-btn[data-tab="cine"]'); await p.waitForTimeout(300);
  console.log('Cine abre:', await p.evaluate(() => tab), '| pestaña marcada:', await p.$eval('#tabs button.on', b => b.dataset.tab));
  await P.tab(p, 'mas'); await p.click('[data-alternasencillo]'); await p.waitForTimeout(300);
  console.log('Desactivado:', await p.evaluate(() => document.documentElement.dataset.sencillo || 'no'), '| pestañas:', await tabs());
  console.log('Errores de página:', errores.length ? errores.join(' | ') : 'ninguno');
  await cerrar(); process.exit(errores.length ? 1 : 0);
})();
