// (v208) Explorar no pinta lo que está cerrado, y al abrirlo está todo. Uso: node pruebas/explorar_ligero.js
const { ok, abrir, conGrupo } = require('./comun');
(async () => {
  const { p, errores, cerrar } = await abrir(); p.setDefaultTimeout(6000); await conGrupo(p); await p.waitForFunction(() => AGENDAS_LISTAS);
  const ev = (f, x) => p.evaluate(f, x), pausa = (t = 400) => p.waitForTimeout(t), nodos = () => ev(() => document.querySelectorAll('#view *').length);
  await ev(() => { muniAbiertos.clear(); abiertas.clear(); ir('sitios'); }); await pausa();
  const n0 = await nodos(); ok(`la portada pesa poco (${n0})`, n0 < 2500);
  const muni = p.locator('details.muni[data-muni="Garachico"]'); await muni.locator('> summary').click(); await pausa();
  const r = await ev(() => { const d = document.querySelector('details.muni[data-muni="Garachico"]'); return [d.querySelectorAll('.ficha').length, SITIOS.filter(s => s.municipio === 'Garachico' && enIsla(s) && !s.agenda).length]; });
  ok('al abrir un municipio salen todas sus fichas: ' + r, r[0] === r[1] && r[0] > 3);
  const f = muni.locator('.ficha').nth(2), id = await f.getAttribute('data-ficha'); await f.locator('> summary').click(); await pausa(700);
  const igual = await ev(id => { const l = h => { const d = document.createElement('div'); d.innerHTML = h; return d.querySelector('.cuerpo').innerHTML.replace(/\s+/g, ' '); }; return l(document.getElementById('f-' + id).outerHTML) === l(fichaHTML(sitio(id))); }, id);
  ok('la ficha abierta tiene el cuerpo entero', igual && await f.locator('[data-est="quiero"]').isVisible() && await f.locator('.ficha-pie').isVisible());
  await f.locator('[data-est="quiero"]').click(); await pausa(); ok('marcar funciona', await ev(i => marca(i).estado, id) === 'quiero' && await p.locator(`#f-${id} .p-quiero`).count() === 1);
  await ev(() => render()); await pausa(); ok('al repintar sigue abierta y entera', await p.locator(`#f-${id} [data-est="quiero"]`).isVisible());
  await muni.locator('> summary').click(); await pausa(); await ev(() => render()); await pausa(); await muni.locator('> summary').click(); await pausa(); ok('cerrar, repintar y volver a abrir', await muni.locator('.ficha').count() === r[1]);
  await ev(() => { abiertas.clear(); muniAbiertos.clear(); orden = 'nombre'; render(); }); await pausa(); const n1 = await nodos(), l = await ev(() => document.querySelectorAll('.lista-plana .ficha').length); ok(`por nombre están todos (${l}) y pesa poco (${n1})`, l > 500 && n1 < l * 16 + 2500);
  await p.locator('.lista-plana .ficha > summary').nth(5).click(); await pausa(); ok('y una ficha se abre entera', await p.locator('.lista-plana .ficha[open] .marcas').isVisible());
  await ev(() => { abiertas.clear(); orden = 'zona'; render(); }); await p.locator('details.muni.zona > summary').first().click(); await pausa(); ok('por zona también se rellena', await p.locator('details.muni.zona[open] .ficha').count() > 5);
  await ev(() => { orden = 'municipio'; fTipo = 'playa'; render(); }); await pausa(); ok('con un filtro, abiertos y con sus fichas', await ev(() => [...document.querySelectorAll('details.muni')].every(d => d.open && d.querySelector('.ficha'))));
  await ev(() => { fTipo = ''; muniAbiertos.clear(); abiertas.clear(); ir('finde'); const b = document.createElement('button'); b.dataset.irficha = 'teide'; document.body.append(b); b.click(); b.remove(); }); await pausa(1200);
  ok('ir directo a una ficha la enseña abierta', await p.locator('#f-teide .marcas').isVisible() && await ev(() => { const y = document.getElementById('f-teide').getBoundingClientRect().top; return y > -5 && y < innerHeight; }));
  ok('sin errores', !errores.length, errores); await cerrar(); process.exit();
})().catch(e => { console.error('❌ Error', e.message); process.exit(1); });
