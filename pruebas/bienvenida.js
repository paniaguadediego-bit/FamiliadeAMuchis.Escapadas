// v146: ventana de favoritos la primera vez y menú de favoritos con fotos. Uso: node pruebas/bienvenida.js
const P = require('./comun'), { ok } = P;
async function primera() {
  const { p, errores, cerrar } = await P.abrir({ nuevo: true });
  ok('Móvil nuevo: sale la ventana', await p.locator('.bv').count() === 1); ok('Paso 1: 6 zonas con foto', await p.locator('.bv .fav-card img').count() === 6);
  await p.waitForTimeout(400); await P.captura(p, 'bienvenida1');
  await p.click('.bv [data-fav="esc.favareas"][data-v="norte"]'); await p.click('.bv [data-favzona="sur"]'); await p.click('.bv [data-fav="esc.favmunis"][data-v="Adeje"]');
  ok('Marca zona y municipio', await p.evaluate(() => load('esc.favareas', []).join() === 'norte' && load('esc.favmunis', []).join() === 'Adeje' && favMuni('Garachico'))); await P.captura(p, 'bienvenida1b');
  await p.reload(); await p.waitForTimeout(900); ok('Si se cierra a medias, vuelve a salir con lo marcado', await p.locator('.bv .fav-card.on').count() === 1);
  await p.click('[data-bienvenida="seguir"]'); await p.click('.bv [data-v="leal"]'); await p.click('.bv [data-v="E0622"]'); await P.captura(p, 'bienvenida2');
  await p.click('[data-bienvenida="seguir"]'); await P.captura(p, 'bienvenida3');
  ok('Paso 3: 4 elegidos y dónde cambiarlos', await p.locator('.bv .fav-sel button').count() === 4 && /tu botón de arriba/.test(await p.textContent('.bv-donde')));
  await p.click('[data-bienvenida="fin"]'); await p.reload(); await p.waitForTimeout(900); ok('Hecha: no vuelve a salir', await p.locator('.bv').count() === 0);
  await P.tab(p, 'mas'); await p.click('[data-massec="favoritos"]'); await p.waitForTimeout(300); ok('El menú enseña lo elegido', await p.locator('.fav-tapa .fav-sel button').count() === 4);
  await p.$eval('.fav', x => x.scrollIntoView()); await p.evaluate(() => scrollBy(0, -80)); await P.captura(p, 'favoritos_menu');
  await p.click('.fav-tapa [data-v="leal"]'); ok('Se quita desde las pastillas', await p.evaluate(() => !load('esc.favteatros', []).length));
  await p.click('[data-bienvenida="abrir"]'); ok('«Paso a paso» la abre otra vez', await p.locator('.bv').count() === 1); await p.keyboard.press('Escape'); ok('Escape la cierra', await p.locator('.bv').count() === 0);
  await p.evaluate(() => { document.documentElement.dataset.theme = 'dark'; }); await p.$eval('.fav', x => x.scrollIntoView()); await p.evaluate(() => scrollBy(0, -80)); await p.waitForTimeout(600); await P.captura(p, 'favoritos_oscuro');
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(900); await p.click('[data-bienvenida="saltar"]'); ok('Saltar enseña dónde están', await p.locator('.bv-donde').count() === 1);
  for (const w of [188, 320]) { await p.setViewportSize({ width: w, height: 560 }); for (const n of [1, 2, 3]) { await p.evaluate(x => { bvPaso = x; pintarBienvenida(true); }, n);
    ok(`Paso ${n} a ${w} px: cabe y el botón se ve`, await p.evaluate(() => { const c = document.querySelector('.bv'), b = document.querySelector('.bv-pie').getBoundingClientRect(), y = document.querySelector('.bv-cuerpo'); return c.scrollWidth <= c.clientWidth && y.scrollWidth <= y.clientWidth && b.bottom <= innerHeight && y.clientHeight > 100; })); if (w === 188) await P.captura(p, 'bienvenida_188_' + n); } }
  ok('Sin errores', !errores.length, errores); await cerrar();
}
async function otros() {
  const { p, errores, cerrar } = await P.abrir({ sencillo: true }), u = p.url();
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('esc.tab', '"finde"'); }); await p.reload(); await p.waitForTimeout(900); ok('Quien ya usaba la app: no sale', await p.locator('.bv').count() === 0);
  await p.evaluate(() => localStorage.clear()); await p.goto('about:blank'); await p.goto(u + '#f=teide'); await p.waitForTimeout(1500);
  ok('Nuevo por un enlace: ve la ficha, sin tapar', await p.locator('.bv').count() === 0 && await p.locator('#f-teide').count() === 1);
  await p.goto('about:blank'); await p.goto(u); await p.waitForTimeout(1200); ok('…y la ventana sale la vez siguiente', await p.locator('.bv').count() === 1);
  ok('Otros sin errores', !errores.length, errores); await cerrar();
}
Promise.all([primera(), otros()]).then(() => process.exit(0), e => { console.error(e); process.exit(1); });
