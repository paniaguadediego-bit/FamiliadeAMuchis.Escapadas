// (v211) Lo cerrado al público se ve sin abrir la ficha y la app no lo propone. Uso: node pruebas/cerrados.js
const { ok, abrir, conGrupo, captura } = require('./comun');
(async () => {
  const { p, errores, cerrar } = await abrir(); p.setDefaultTimeout(6000); await conGrupo(p); await p.waitForFunction(() => AGENDAS_LISTAS);
  const ev = (f, x) => p.evaluate(f, x), pausa = (t = 400) => p.waitForTimeout(t);
  const l = await ev(() => SITIOS.filter(s => s.cerrado).map(s => [s.id, !!s.verificar])); ok('hay sitios cerrados y todos dicen por qué: ' + l.length, l.length > 0 && l.every(x => x[1]));
  ok('el plan B no los propone', await ev(() => {
    const antes = tiempo, dia = { [hoyISO()]: { c: 0, p: 0, v: 5, max: 25, min: 18 } }; let mal = 0, n = 0, sin = 0; tiempo = { t: Date.now(), z: Object.fromEntries(Object.keys(ZONAS).map(z => [z, dia])), h: {} };
    for (const c of SITIOS.filter(s => s.cerrado)) for (const s of SITIOS.filter(x => x.tipo !== 'evento' && x.id !== c.id && kmEntre([c.lat, c.lon], [x.lat, x.lon]) < 4)) { const i = ideasB({ sitioId: s.id, fecha: hoyISO() }, 20); n += i.length; mal += i.filter(x => x.cerrado).length; }
    for (const s of SITIOS) if (s.cerrado) { s._c = 1; delete s.cerrado; } const b = sitio('benijo'), cerca = SITIOS.find(x => x.tipo !== 'evento' && x.id !== b.id && kmEntre([b.lat, b.lon], [x.lat, x.lon]) < 4); sin = ideasB({ sitioId: cerca.id, fecha: hoyISO() }, 40).filter(x => x._c).length;
    for (const s of SITIOS) if (s._c) { s.cerrado = true; delete s._c; } tiempo = antes; return n > 0 && !mal && sin > 0; }));
  ok('Explorar no los propone ningún día del mes', await ev(() => { const R = Date.now, h = R(); let mal = 0, n = 0; for (let d = 0; d < 30; d++) { Date.now = () => h + d * 864e5; const c = document.createElement('div'); c.innerHTML = explorarHTML([]); const x = [...c.querySelectorAll('.ex-g, .ex-s')]; n += x.length; mal += x.filter(b => (sitio(b.dataset.irficha) || {}).cerrado).length; } Date.now = R; return n > 50 && !mal; }));
  await ev(() => { muniAbiertos.clear(); abiertas.clear(); fTipo = ''; orden = 'municipio'; muniAbiertos.add('Santa Cruz de Tenerife'); ir('sitios'); }); await pausa();
  const f = p.locator('#f-benijo'); ok('se lee «Cerrado por ahora» sin abrirla', /Cerrado por ahora/.test(await f.locator('> summary').innerText()));
  await f.locator('> summary').click(); await pausa(700); ok('dentro, el motivo', /desprendimientos/.test(await f.locator('.ver-txt').innerText()) && await f.locator('[data-est="quiero"]').isVisible()); await captura(p, 'cerrado');
  await p.click('#buscabtn'); await p.fill('#busca-q', 'gaviotas'); await pausa(300); ok('y en el buscador', /Cerrado por ahora/.test(await p.locator('.busca-res').innerText()));
  ok('sin errores', !errores.length, errores); await cerrar(); process.exit();
})().catch(e => { console.error('❌ Error', e.message); process.exit(1); });
