// v84: menú ⋮ de la cabecera (grupos, tema, versión) y 🔍 buscar en todo. Uso: node pruebas/menu_busca.js
const P = require('./comun');
(async () => {
  const { p, errores, cerrar } = await P.abrir();
  await P.conGrupo(p);
  await p.evaluate(() => { NUBE.misGrupos = [{ id: 'PRUEBA23', nombre: 'Familia', n: 3 }, { id: 'HERMANOS', nombre: 'Hermanos', n: 4 }]; });
  if (!(await p.evaluate(() => nuevo()))) { // (v169) en el diseño nuevo no hay menú: lo tuyo es una página (nuevo_habitaciones.js)
  await p.click('#menubtn'); await p.waitForTimeout(150);
  console.log('Menú:', (await p.textContent('.menu-pop')).replace(/\s+/g, ' ').trim());
  console.log('Captura menú:', await P.captura(p, 'menu'));
  await p.click('.menu-pop [data-tema="dark"]'); await p.waitForTimeout(150);
  console.log('Tema oscuro:', await p.evaluate(() => document.documentElement.dataset.theme), '| menú sigue abierto:', await p.locator('.menu-pop').count());
  await p.click('.menu-pop [data-tema="auto"]'); await p.mouse.click(30, 600); await p.waitForTimeout(100);
  console.log('Se cierra al tocar fuera:', await p.locator('.menu-pop').count() === 0);
  }
  await p.click('#buscabtn'); await p.waitForTimeout(150);
  for (const t of ['teide', 'garachico', 'concierto', 'tiempo', 'navidad']) {
    await p.fill('#busca-q', t); await p.waitForTimeout(150);
    console.log(`«${t}»:`, await p.$$eval('.busca-res h3', h => h.map(x => x.textContent.replace(/\s+/g, ' ').trim()).join(' | ')));
  }
  await p.fill('#busca-q', 'teide'); await p.waitForTimeout(150); console.log('Captura búsqueda:', await P.captura(p, 'busca'));
  await p.click('.busca-res [data-irficha="teide"]'); await p.waitForTimeout(400);
  console.log('Abre la ficha:', await p.evaluate(() => tab), await p.locator('#f-teide[open]').count(), '| capa cerrada:', await p.locator('.busca-capa').count() === 0);
  await p.click('#buscabtn'); await p.fill('#busca-q', 'garachico'); await p.waitForTimeout(150); await p.click('[data-buscamuni="Garachico"]'); await p.waitForTimeout(300);
  console.log('Municipio abre Explorar:', await p.evaluate(() => tab), '| abierto:', await p.locator('details.muni[data-muni="Garachico"][open]').count());
  await p.click('#buscabtn'); await p.fill('#busca-q', 'tiempo'); await p.waitForTimeout(150); await p.click('[data-buscaop="tiempo"]'); await p.waitForTimeout(300);
  console.log('Opción tiempo:', await p.evaluate(() => tab));
  console.log('Errores de página:', errores.length ? errores.join(' | ') : 'ninguno');
  await cerrar(); process.exit(errores.length ? 1 : 0);
})();
