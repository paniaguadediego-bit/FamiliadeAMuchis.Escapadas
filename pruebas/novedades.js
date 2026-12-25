// v177 (antes «¡Nuevo!», v85): la vista «Nuevo» = anunciado en los últimos 7 días, que no ha empezado ni empieza en menos de 3; también los avisos
// de los ayuntamientos con fecha. Y el aviso de «¿es de este año?». Uso: node pruebas/novedades.js
const P = require('./comun'), { ok } = P;
(async () => {
  const { p, errores, cerrar } = await P.abrir(); await p.waitForFunction(() => AGENDAS_LISTAS);
  await p.evaluate(() => { const h = hoyISO(), d = n => masDias(h, n);
    cargarRevision({ notas: [], avisos: [{ id: 'rv-aro-9', municipio: 'Arona', clase: 'agenda', titulo: 'Concierto de un ayuntamiento', url: 'https://www.arona.org/', desde: d(20), hasta: d(20), lugar: '', extracto: '', categoria: 'musica', foto: '', lat: null, lon: null, visto: h }] }); // primero: rehace AGENDA_SITIOS
    AGENDA_SITIOS.forEach(s => { s.visto = ''; });
    const ev = (id, nombre, desde, hasta, visto, mas) => AGENDA_SITIOS.push({ id, nombre, tipo: 'evento', municipio: 'Santa Cruz de Tenerife', lat: 28.46, lon: -16.25, aprox: true, agenda: true,
      categoria: 'musica', lugar: 'Auditorio', desc: 'Prueba', fuente: 'Agenda', url: 'https://www.webtenerife.com/agenda/', cuando: { tipo: 'fechas', lista: [[desde, hasta]] }, visto, ...mas });
    AGENDA_SITIOS.find(s => s.id === 'rv-aro-9').visto = h;
    ev('ag-nuevo', 'Concierto recién anunciado', d(240), d(240), h, { url: 'https://www.tomaticket.es/x' }); ev('ag-ayer', 'Concierto anunciado ayer', d(40), d(40), d(-1)); ev('ag-empezado', 'Expo ya empezada', d(-5), d(60), h);
    ev('ag-pronto', 'Concierto pasado mañana', d(2), d(2), h); ev('ag-viejo', 'Anunciado hace 10 días', d(90), d(90), d(-10)); ev('ag-anio', 'Nochebuena de la plaza', d(365), d(365), h);
    ev('ag-obra', 'Obra recién anunciada', d(30), d(30), h, { categoria: 'teatro' }); mezclarSitios(); render(); });
  const nombres = () => p.$$eval('.nv .fi-t > b', x => x.map(e => e.textContent.trim())), pon = async s => { await p.click(`[data-evsec="${s}"]`); await p.waitForTimeout(300); };
  await P.tab(p, 'eventos'); ok('punto rojo en «Nuevo» si hay algo sin ver', await p.locator('[data-evsec="nuevo"] .sel-p').count() === 1);
  await pon('nuevo'); const l = await nombres();
  ok('sale lo recién anunciado, también lo del ayuntamiento', ['recién anunciado', 'anunciado ayer', 'de un ayuntamiento', 'Nochebuena'].every(t => l.some(n => n.includes(t))) && l.length === 4, l);
  ok('por día de anuncio, lo último primero', (await p.$$eval('.ev-gr', x => x.map(e => e.textContent))).join() === 'Anunciado hoy,Anunciado ayer');
  ok('cada uno con su botón: Entradas solo donde se venden', await p.locator('.nv:has(#f-ag-nuevo) .nv-w').textContent() === 'Entradas' && await p.locator('.nv:has(#f-ag-ayer) .nv-w').textContent() === 'Web');
  ok('botones de 44 px y dentro de la pantalla', await p.$$eval('.nv-w', x => x.every(e => { const r = e.getBoundingClientRect(); return r.height >= 44 && r.right <= innerWidth; })));
  ok('lo anunciado un año justo antes avisa', await p.locator('.fi-v').count() === 1 && await p.locator('#f-ag-anio .fi-v').count() === 1);
  await P.captura(p, 'novedades'); await p.click('#f-ag-ayer > summary'); await p.waitForTimeout(400);
  ok('se abre ahí mismo, sin el botón encima', await p.locator('#f-ag-ayer[open] .cuerpo').isVisible() && !(await p.locator('.nv:has(#f-ag-ayer) .nv-w').isVisible()));
  await pon('dias'); ok('visto: el punto se apaga', await p.locator('[data-evsec="nuevo"] .sel-p').count() === 0);
  await P.tab(p, 'teatro'); await pon('nuevo'); const t = await nombres(); ok('en Teatro, solo teatro', t.length === 1 && /Obra/.test(t[0]), t);
  await P.tab(p, 'cine'); ok('en Cine no hay vistas', await p.locator('.ev-sec').count() === 0);
  ok('sin errores: ' + errores, !errores.length); await cerrar(); process.exit();
})().catch(e => { console.error('❌ Error', e.message); process.exit(1); });
