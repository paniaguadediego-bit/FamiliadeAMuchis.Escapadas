// v176: programa día a día de un evento («Navidad en Güímar»), pueblos de al lado cuando no hay nada en los tuyos, y formularios de planes.
const { abrir, conGrupo, tab, ok, captura } = require('./comun');
(async () => {
  const { p, errores, cerrar } = await abrir(); p.setDefaultTimeout(6000);
  await p.waitForFunction(() => AGENDAS_LISTAS);
  ok('los 31 municipios tienen centro', await p.evaluate(() => MUNICIPIOS.filter(m => !isFinite(centroMuni(m).lat)).length) === 0);
  ok('ningún evento con municipio se queda sin sitio en el mapa', await p.evaluate(() => AGENDA_SITIOS.filter(s => MUNICIPIOS.includes(s.municipio) && s.lat === null).length) === 0);
  // Una agenda de mentira: el programa de Güímar (hoy no, mañana 2 actos y dentro de 4 días 1) y un concierto hoy en Candelaria.
  await p.evaluate(() => { for (const k in AGENDAS) delete AGENDAS[k]; for (const s of BASE) if (s.tipo === 'evento') delete s.cuando; localStorage.setItem('esc.favmunis', '["Güímar"]'); FAV = null;
    const d = n => isoMas(hoyISO(), n), b = { lugar: '', extracto: 'Actos de Navidad.', url: 'https://lagenda.org/x', foto: '', categoria: 'feria', lat: 28.31, lon: -16.41, aprox: true };
    cargarAgenda({ eventos: [
      { ...b, id: 'lg-g', nombre: 'Navidad en Güímar', municipio: 'Güímar', desde: d(-20), hasta: d(9), programa: { [d(1)]: [['12:00', 'Fin de Año de Día, plaza'], ['', 'Sigue: <b>carrusel</b>']], [d(4)]: [['18:00', 'Cabalgata']] } },
      { ...b, id: 'lg-g2', nombre: 'Navidad en Güímar', municipio: 'Güímar', desde: d(-20), hasta: d(9), programa: { [d(1)]: [['12:00', 'Fin de Año de Día, plaza'], ['11:00', 'Cuentos']] } },
      { ...b, id: 'lg-c', nombre: 'Concierto en Candelaria', municipio: 'Candelaria', categoria: 'musica', desde: d(0), hasta: d(0) },
      { ...b, id: 'lg-v', nombre: 'Concierto en la villa', municipio: 'La Orotava', categoria: 'musica', desde: d(0), hasta: d(0) },
      { ...b, id: 'lg-o', nombre: 'Concierto en Garachico', municipio: 'Garachico', categoria: 'musica', desde: d(0), hasta: d(0) }] }, 'lagenda');
    mezclarSitios(); render(); });
  await tab(p, 'eventos');
  ok('un día sin nada en Güímar: lo de los pueblos de al lado, no lo de la otra punta', await p.locator('#f-lg-c').isVisible() && !(await p.locator('#f-lg-o').count()) && !(await p.locator('#f-lg-v').count()) && await p.locator('.ct-dia', { hasText: 'pueblos de al lado' }).count() === 1);
  await captura(p, 'programas_vecinos');
  await p.locator('.tira-dias button').nth(1).click(); await p.waitForTimeout(300);
  ok('el día con actos, el programa sale como evento de ese día', await p.locator('.cartelera #f-lg-g').isVisible() && !(await p.locator('.ct-dia', { hasText: 'pueblos de al lado' }).count()));
  ok('dice cuántos actos (juntando las dos fichas, sin repetir)', (await p.locator('#f-lg-g summary').first().innerText()).includes('3 actos'));
  await p.locator('#f-lg-g > summary').click(); await p.waitForTimeout(700);
  const acts = await p.locator('#f-lg-g .prog > ul li').allInnerTexts();
  ok('en la ficha, los actos de ese día por hora', acts.length === 3 && /^11:00/.test(acts[0]) && /^12:00/.test(acts[1]) && acts[2].includes('<b>'), acts);
  ok('sin otra fecha que confunda', !(await p.locator('#f-lg-g .cuando').count()));
  ok('los demás días, plegados', !(await p.locator('#f-lg-g .prog details li').first().isVisible()));
  await p.locator('#f-lg-g .prog summary').click(); ok('y se abren', await p.locator('#f-lg-g .prog details li', { hasText: 'Cabalgata' }).isVisible());
  await captura(p, 'programas_ficha');
  ok('entre dos días con actos no sale', await p.evaluate(() => !eventosEntre(isoMas(hoyISO(), 2), isoMas(hoyISO(), 3)).some(([s]) => s.id === 'lg-g')));
  // Formularios de planes
  await p.evaluate(() => { abiertas.clear(); evVer = ''; }); await conGrupo(p); await tab(p, 'finde');
  for (const [w, h, letra] of [[412, 915, ''], [360, 640, 'grande']]) {
    await p.setViewportSize({ width: w, height: h }); await p.evaluate(l => { document.documentElement.dataset.letra = l; }, letra);
    await p.locator('.ag-prop').first().click(); await p.waitForTimeout(800);
    ok(`«Proponer» a ${w} px queda justo bajo la cabecera`, await p.evaluate(() => { const y = document.querySelector('.plan-form').getBoundingClientRect().top - document.querySelector('header').getBoundingClientRect().bottom; const f = document.querySelector('.plan-form').getBoundingClientRect(), fin = scrollY + innerHeight >= document.documentElement.scrollHeight - 2; return y >= 0 && (y < 60 || fin && f.bottom <= document.querySelector('#tabs').getBoundingClientRect().top); })); // en sábado o domingo la página es corta: vale al final, si se ve entero
    const cort = await p.evaluate(() => { const c = document.createElement('canvas').getContext('2d'); return [...document.querySelectorAll('.plan-form input[placeholder]')].filter(i => { const e = getComputedStyle(i); c.font = `${e.fontWeight} ${e.fontSize} ${e.fontFamily}`; return c.measureText(i.placeholder).width > i.clientWidth - parseFloat(e.paddingLeft) - parseFloat(e.paddingRight); }).map(i => i.id); });
    ok(`los textos de ayuda caben a ${w} px`, !cort.length, cort); await captura(p, 'programas_form_' + w);
    if (w === 412) await p.click('.plan-form [data-plan="cerrar"]');
  }
  const f = await p.evaluate(() => [3, 4, 1].map(n => isoMas(hoyISO(), n)));
  await p.fill('#pl-destino', 'Finde en El Hierro'); await p.fill('#pl-hasta', f[1]); await p.fill('#pl-fecha', await p.evaluate(() => isoMas(hoyISO(), 5)));
  ok('si la ida pasa de la vuelta, la vuelta se vacía', await p.inputValue('#pl-hasta') === '');
  await p.fill('#pl-fecha', f[0]); await p.fill('#pl-hasta', f[1]); await p.click('.pl-votar summary'); await p.fill('#pl-op2', f[2]);
  // Primero falla el envío: no se pierde nada. Luego, bien.
  await p.evaluate(() => { window.__col = colPlanes; NUBE.dbBien = NUBE.db; NUBE.db = { collection: () => ({ doc: () => ({ collection: () => ({ add: async () => { throw new Error('sin permiso'); } }) }) }) }; });
  await p.click('[data-plan="crear"]'); await p.waitForTimeout(400);
  ok('si no se puede enviar, lo escrito sigue ahí', await p.inputValue('#pl-destino') === 'Finde en El Hierro' && await p.inputValue('#pl-op2') === f[2] && await p.inputValue('#pl-hasta') === f[1]);
  await p.evaluate(() => { NUBE.db = NUBE.dbBien; }); await p.click('[data-plan="crear"]'); await p.waitForTimeout(400);
  const pl = await p.evaluate(() => Object.entries(__store.planes)[0]), mas = (x, n) => p.evaluate(([x, n]) => isoMas(x, n), [x, n]);
  ok('a votar, con su duración (2 días, no hasta la vuelta de la otra fecha)', pl[1].fecha === f[2] && pl[1].hasta === await mas(f[2], 1) && pl[1].opciones.length === 2, pl);
  await p.evaluate(([id, f]) => fijar(id, f), [pl[0], f[0]]); await p.waitForTimeout(200);
  ok('al fijar otra fecha, la vuelta va detrás', await p.evaluate(id => __store.planes[id].hasta, pl[0]) === f[1]);
  await p.evaluate(id => { planVisto = id; pintarPlanVisto(); }, pl[0]); await p.locator('.plan-hoja [data-plan="b-abrir"]').first().click(); await p.waitForTimeout(400);
  ok('plan B en un móvil bajo: «Guardar» se ve', await p.evaluate(() => { const r = document.querySelector('.plan-hoja [data-plan="b-guardar"]').getBoundingClientRect(); return r.top > 0 && r.bottom <= innerHeight; })); await captura(p, 'programas_planb');
  await p.evaluate(() => { planVisto = null; pintarPlanVisto(); }); await p.clock.setFixedTime(new Date('2027-01-10T12:00:00')); // un domingo
  ok('un domingo, proponer desde una ficha: sin día puesto, tampoco el sábado pasado', await p.evaluate(() => /id="pl-fecha" value="([^"]*)"/.exec(formPlanHTML({ sitioId: 'teide' }))[1] === ''));
  ok('sin errores: ' + errores, !errores.length); await cerrar();
  process.exit();
})().catch(e => { console.error('❌ Error', e.message); process.exit(1); });
