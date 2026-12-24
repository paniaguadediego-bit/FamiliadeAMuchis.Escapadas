// v85: 🆕 «Nuevo en la agenda» = recién anunciado (7 días), que no ha empezado ni empieza en menos de 3 días; también los avisos
// de los ayuntamientos con fecha sin decidir. Uso: node pruebas/novedades.js
const P = require('./comun');
(async () => {
  const { p, errores, cerrar } = await P.abrir();
  await p.waitForFunction(() => AGENDA_SITIOS.some(s => s.id.startsWith('tk-')) && AGENDA_SITIOS.some(s => s.id.startsWith('fv-')) && AGENDA_SITIOS.some(s => s.id.startsWith('au-')), null, { timeout: 15000 }).catch(() => {});
  await p.evaluate(() => { const h = hoyISO(), d = n => masDias(h, n);
    cargarRevision({ notas: [], avisos: [{ id: 'rv-aro-9', municipio: 'Arona', clase: 'agenda', titulo: 'Concierto de un ayuntamiento', url: 'https://www.arona.org/', desde: d(20), hasta: d(20), lugar: '', extracto: '', categoria: 'musica', foto: '', lat: null, lon: null, visto: h }] }); // primero: rehace AGENDA_SITIOS
    AGENDA_SITIOS.forEach(s => { s.visto = ''; });
    const ev = (id, nombre, desde, hasta, visto) => AGENDA_SITIOS.push({ id, nombre, tipo: 'evento', municipio: 'Santa Cruz de Tenerife', lat: 28.46, lon: -16.25, aprox: true, agenda: true,
      categoria: 'musica', lugar: 'Auditorio', desc: 'Prueba', fuente: 'Agenda', url: 'https://www.webtenerife.com/agenda/', cuando: { tipo: 'fechas', lista: [[desde, hasta]] }, visto });
    ev('ag-nuevo', 'Concierto recién anunciado', d(240), d(240), h);
    ev('ag-ayer', 'Concierto anunciado ayer', d(40), d(40), d(-1));
    ev('ag-empezado', 'Expo ya empezada', d(-5), d(60), h);
    ev('ag-pronto', 'Concierto pasado mañana', d(2), d(2), h);
    ev('ag-viejo', 'Anunciado hace 10 días', d(90), d(90), d(-10));
    mezclarSitios(); render(); });
  await p.evaluate(() => { evRango = 'anio'; }); // (v140) ¡Nuevo! respeta el rango de fechas de arriba: aquí, el próximo año
  console.log('Punto en Eventos (la música está ahí):', await p.locator('#tabs [data-tab="eventos"] i.badge').count());
  await P.semanas(p); await P.tab(p, 'eventos'); if (!(await p.locator('[data-novcaja][open]').count())) await p.click('[data-novcaja] > summary'); await p.waitForTimeout(200);
  console.log('Resumen:', (await p.textContent('details.novedades summary')).replace(/\s+/g, ' ').trim());
  console.log('Lista:', await p.$$eval('.nov .hoja-tx b', x => x.map(e => e.textContent.trim()).join(' | ')));
  console.log('Grupos:', await p.$$eval('.hoja-grupo', x => x.map(e => e.textContent).join(', ')));
  console.log('Captura:', await P.captura(p, 'novedades'));
  await p.click('.nov [data-irficha="ag-nuevo"]'); await p.waitForTimeout(600);
  console.log('Abre su ficha:', await p.evaluate(() => tab), await p.locator('#f-ag-nuevo[open]').count());
  // v100: ¡Nuevo! por pestaña
  await p.evaluate(() => { const h = hoyISO(); AGENDA_SITIOS.push({ id: 'ag-obra', nombre: 'Obra recién anunciada', tipo: 'evento', municipio: 'Santa Cruz de Tenerife', lat: 28.46, lon: -16.25, aprox: true, agenda: true,
    categoria: 'teatro', lugar: 'Teatro Guimerá', desc: 'Prueba', fuente: 'Agenda', url: 'https://www.webtenerife.com/agenda/', cuando: { tipo: 'fechas', lista: [[masDias(h, 30), masDias(h, 30)]] }, visto: h }); mezclarSitios(); });
  const lista = async () => (await p.locator('details.novedades').count()) ? (await p.click('[data-novcaja] > summary').catch(() => {}), await p.$$eval('.nov .hoja-tx b', x => x.map(e => e.textContent.trim()))) : [];
  await P.tab(p, 'teatro'); await p.waitForTimeout(200); const t = await lista();
  console.log('Teatro: solo teatro:', t.length > 0 && t.every(n => /Obra/.test(n)), JSON.stringify(t));
  await P.tab(p, 'cine'); await p.waitForTimeout(200); console.log('Cine sin ¡Nuevo!:', await p.locator('details.novedades').count() === 0);
  await P.semanas(p); await P.tab(p, 'eventos'); await p.waitForTimeout(200); console.log('Eventos sin la obra:', !(await p.$$eval('.nov .hoja-tx b', x => x.map(e => e.textContent))).some(n => /Obra/.test(n)));
  console.log('Orden de pestañas:', await p.$$eval('#tabs button', x => x.map(b => b.dataset.tab).join(' · ')));
  console.log('Errores de página:', errores.length ? errores.join(' | ') : 'ninguno'); await cerrar(); process.exit(errores.length ? 1 : 0);
})();
