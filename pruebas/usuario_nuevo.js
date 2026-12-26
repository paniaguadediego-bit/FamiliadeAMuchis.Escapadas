// (v190) Lo que confundía a quien estrena la app: Teatro vacío, buscador, tarjeta del mapa, foto que no carga y grupo sin red. Uso: node pruebas/usuario_nuevo.js
const { ok, abrir, tab: ve } = require('./comun');
(async () => {
  const { p, errores, cerrar } = await abrir(); p.setDefaultTimeout(6000); await p.setViewportSize({ width: 390, height: 800 });
  const ev = (f, x) => p.evaluate(f, x), pausa = (t = 300) => p.waitForTimeout(t);
  await p.waitForFunction(() => AGENDAS_LISTAS);
  await p.route(/wikimedia|wikipedia/, r => r.abort());
  // Teatro, siempre por «Estos días»
  await ve(p, 'eventos'); await p.click('[data-evsec="nuevo"]'); await p.click('.sel [data-tab="teatro"]'); await pausa();
  ok('de «Nuevo» a Teatro: se abre en «Estos días»', await ev(() => evSec === 'dias' && tab === 'cultura'));
  await p.click('[data-zona]'); await p.locator('[data-znabre="este"]').last().click(); await p.locator('[data-znmuni="Güímar"]').last().click(); await p.keyboard.press('Escape'); await ev(() => cerrarZona()); await pausa();
  await p.click('[data-evsec="nuevo"]'); await pausa(); const av = await p.textContent('#view');
  ok('con zona y en «Nuevo», el aviso no habla de fechas', /en tu zona \(Güímar\)/.test(av) && !av.includes('en estas fechas'), av.slice(0, 200));
  // Buscador
  const busca = q => ev(q => { const n = document.createElement('div'); n.innerHTML = buscaResHTML(q); return { ids: [...n.querySelectorAll('[data-irficha]')].map(x => x.dataset.irficha), munis: n.querySelectorAll('[data-buscamuni]').length, ops: [...n.querySelectorAll('[data-buscaop]')].map(x => x.dataset.buscaop) }; }, q);
  for (const q of ['piscina', 'charco']) { const r = await busca(q); ok(`«${q}»: primero los que lo dicen, y sin municipios de playa`, r.munis === 0 && await ev(([id, q]) => sinTildes(sitio(id).nombre + ' ' + sitio(id).desc).includes(q), [r.ids[0], q]), r); }
  ok('«comer» no saca «comercio»', await ev(() => !tiene('bonos comercio', ['comer']) && tiene('donde comer bien', ['comer'])));
  for (const q of ['que hacer con lluvia', 'si llueve']) ok(`«${q}»: museos, cine y teatro`, ['museos', 'cine', 'teatro'].every((x, i, a) => a.includes(x)) && await busca(q).then(r => ['museos', 'cine', 'teatro'].every(x => r.ops.includes(x))));
  await p.click('#buscabtn'); await p.fill('#busca-q', 'lluvia'); await p.click('[data-buscaop="museos"]'); await pausa();
  ok('y «Museos» lleva a los museos', await ev(() => tab === 'sitios' && fTipo === 'museo' && !document.querySelector('.busca-capa')));
  // Foto que no carga: ni hueco ni crédito
  await ev(() => { fTipo = 'playa'; render(); }); await p.locator('#view .ficha > summary').first().click(); await pausa(1200);
  ok('foto que falla: ni hueco ni crédito', await ev(() => { const f = document.querySelector('.ficha[open]'); return !!f && !f.querySelector('.ficha-foto, .credito'); }));
  // Mapa
  const tarj = () => p.locator('.mp-info.on').count();
  await p.locator('.ficha[open] [data-vermapa]').first().click(); await pausa(); ok('desde la ficha, el mapa enseña su tarjeta', await tarj() === 1);
  await p.click('[data-mpfit]'); await pausa(); ok('«ver toda la isla» la cierra', await tarj() === 0);
  await ev(() => { MP.sel = 'teresitas'; pintarMapa(); }); ok('(vuelve a salir)', await tarj() === 1);
  await p.click('#tabs [data-tab="eventos"]'); await ev(() => ir('mapa')); await pausa(); ok('al volver de otra pestaña, el mapa está despejado', await tarj() === 0);
  // Grupo sin red
  await ev(() => { NUBE.estado = 'cargando'; ir('grupo'); }); await p.context().setOffline(true); await pausa(); ok('Grupo sin red: lo dice', /Sin conexión/.test(await p.textContent('#view')));
  await p.context().setOffline(false); await pausa(); ok('y al volver, deja de decirlo', !/Sin conexión/.test(await p.textContent('#view')));
  ok('sin errores', !errores.length, errores); await cerrar();
})();
