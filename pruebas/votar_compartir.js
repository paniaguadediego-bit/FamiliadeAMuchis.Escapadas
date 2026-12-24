// v29: 💫 mejor día, 🗳️ votar fechas y 📤 compartir. Uso: node pruebas/votar_compartir.js
const P = require('./comun');
(async () => {
  const { p, errores, cerrar } = await P.abrir();
  console.log('Pestañas:', await p.$$eval('#tabs button', x => x.map(e => e.textContent.trim()).join(' · ')));
  await P.conGrupo(p);
  await p.evaluate(() => { const s = proximoSabado(); __store.disponibilidad = { u2: { uid: 'u2', si: [masDias(s, 7)], no: [] }, u3: { uid: 'u3', si: [masDias(s, 7)], no: [] } }; seguirDisponibilidad('PRUEBA23'); });
  await P.tab(p, 'finde'); await p.waitForTimeout(300);
  P.ok('sale el mejor día del grupo', /mejor día.*2 pueden/i.test(await p.textContent('.pl-agenda .ct-cab')), await p.textContent('.pl-agenda .ct-cab'));
  // Proponer con 3 fechas para votar
  await p.locator('.ag-prop').last().click(); await p.waitForTimeout(200);
  await p.fill('#pl-destino', 'Cena de Navidad'); await p.click('.pl-votar summary');
  const [a, b] = await p.evaluate(() => [masDias(proximoSabado(), 7), masDias(proximoSabado(), 14)]);
  await p.fill('#pl-op2', a); await p.fill('#pl-op3', b); await p.click('[data-plan="crear"]'); await p.waitForTimeout(400);
  const plan = await p.evaluate(() => Object.entries(__store.planes).find(([, x]) => x.destino === 'Cena de Navidad'));
  console.log('Plan con votación:', JSON.stringify(plan[1].opciones), JSON.stringify(plan[1].votos));
  await p.locator('.ag-plan-t', { hasText: 'Cena de Navidad' }).first().click(); await p.waitForTimeout(300); // en la ventana del plan
  await p.$eval(`[data-plan="votar"][data-f="${a}"]`, x => x.click()); await p.waitForTimeout(200);
  console.log('Mi voto:', JSON.stringify(await p.evaluate(id => __store.planes[id].votos, plan[0])));
  console.log('Captura:', await P.captura(p, 'votacion', true));
  await p.$eval(`[data-plan="fijar"][data-f="${a}"]`, x => x.click()); await p.waitForTimeout(200);
  console.log('Fijado:', JSON.stringify(await p.evaluate(id => { const x = __store.planes[id]; return [x.fecha, x.opciones, x.votos]; }, plan[0])));
  // Compartir (sin navigator.share: abre WhatsApp)
  await p.evaluate(() => { window.__abiertos = []; window.open = u => { __abiertos.push(u); }; Object.defineProperty(navigator, 'share', { value: undefined, configurable: true }); });
  await p.evaluate(() => compartir('s:teide'));
  console.log('Compartir sitio:', decodeURIComponent(await p.evaluate(() => __abiertos[0])).slice(0, 140));
  // Enlace #f=teide
  await p.evaluate(() => { location.hash = 'f=teide'; }); await p.waitForTimeout(1200);
  console.log('Enlace abre:', await p.evaluate(() => tab), '| ficha Teide abierta:', await p.locator('#f-teide[open]').count());
  console.log('Errores de página:', errores.length ? errores.join(' | ') : 'ninguno');
  await cerrar(); process.exit(errores.length ? 1 : 0);
})();
