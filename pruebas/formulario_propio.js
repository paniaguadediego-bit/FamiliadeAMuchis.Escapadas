// v172: el formulario de añadir habla de lo que añades (sitio o evento) y al cambiar el tipo no se pierde lo escrito. Uso: node pruebas/formulario_propio.js
const P = require('./comun'), { abrir, conGrupo, tab, ok } = P;
(async () => {
  const { p, errores, cerrar } = await abrir(); p.setDefaultTimeout(8000); await p.waitForFunction(() => AGENDAS_LISTAS); await conGrupo(p);
  const tit = async () => (await p.textContent('#propio-form h3')).trim(), ej = () => p.getAttribute('#pf-n', 'placeholder');
  await tab(p, 'eventos'); await p.locator('[data-propio="nuevo"][data-tipo="evento"]').first().click(); await p.waitForTimeout(300);
  const visto = () => p.evaluate(() => { const f = document.getElementById('propio-form'); if (!f) return 'no está'; const r = f.getBoundingClientRect(), cab = document.querySelector('header').getBoundingClientRect().bottom, nav = document.getElementById('tabs').getBoundingClientRect().top; return r.top >= cab - 1 && (r.top < cab + 40 || r.bottom <= nav) ? true : [r.top, cab, r.bottom, nav]; }).then(v => v === true || (console.log('  form:', v), false));
  await p.waitForTimeout(500); ok('se abre a la vista, bajo la cabecera', await visto());
  ok('desde Eventos: «Añadir un evento al grupo», con sus fechas', /Añadir un evento al grupo/.test(await tit()) && /Fiesta/.test(await ej()) && await p.isVisible('#pf-desde'), await tit()); await P.captura(p, 'form_evento');
  await p.fill('#pf-n', 'Verbena'); await p.fill('#pf-d', 'A las 22:00'); await p.evaluate(() => { propioForm.tipo = 'curioso'; document.getElementById('pf-t').value = 'curioso'; propioForm = null; ir('sitios'); exFiltros = true; render(); });
  await p.locator('[data-propio="nuevo"]').first().click(); await p.waitForTimeout(300);
  ok('desde Explorar: «Añadir un sitio al grupo», sin fechas', /Añadir un sitio al grupo/.test(await tit()) && /Guachinche/.test(await ej()) && !(await p.locator('#pf-desde').count()), await tit());
  await p.fill('#pf-n', 'Lugar de prueba'); await p.selectOption('#pf-t', 'playa'); await p.waitForTimeout(300); ok('al cambiar el tipo no se pierde el nombre', await p.inputValue('#pf-n') === 'Lugar de prueba');
  await p.waitForTimeout(700); ok('desde Explorar, también a la vista', await visto());
  await p.selectOption('#pf-t', 'evento'); await p.waitForTimeout(900);
  ok('de sitio a evento: pasa a Eventos con lo escrito', await p.evaluate(() => tab) === 'eventos' && await p.inputValue('#pf-n') === 'Lugar de prueba' && await p.isVisible('#pf-desde') && await visto());
  await p.click('[data-propio="mapa"]'); await p.waitForTimeout(400); await p.evaluate(() => MP.elegir([28.36, -16.72])); await p.waitForTimeout(900);
  ok('al volver de tocar el mapa, a la vista y con la ubicación', await visto() && /28\.36/.test(await p.textContent('.pf-ubi')));
  await p.click('[data-propio="cerrar"]'); await p.waitForTimeout(300); ok('al cancelar, el botón queda a la vista', await p.locator('.anadir-propio').isVisible() && await p.evaluate(() => { const r = document.querySelector('.anadir-propio').getBoundingClientRect(); return r.top > 0 && r.bottom < innerHeight; }));
  await p.evaluate(() => { __store.sitios = { z: { nombre: 'Verbena', tipo: 'evento', municipio: 'Adeje', lat: 28.1, lon: -16.7, desc: 'x', url: '', autor: NUBE.user.uid, desde: masDias(hoyISO(), 3), hasta: masDias(hoyISO(), 3) } }; NUBE.propios = [{ _id: 'z', ...__store.sitios.z }]; mezclarSitios(); ir('sitios'); const b = document.createElement('button'); b.dataset.propio = 'editar'; b.dataset.id = 'g-z'; document.body.append(b); b.click(); b.remove(); }); await p.waitForTimeout(900);
  ok('al editar un evento desde otra pestaña, sale su formulario', await p.evaluate(() => tab) === 'eventos' && /Editar un evento/.test(await tit()) && await visto());
  ok('al editar, dice qué editas', await p.evaluate(() => { const g = propioForm, h = t => { propioForm = { _id: 'z', tipo: t, municipio: 'Adeje', lat: 28.1, lon: -16.7 }; const x = propioFormHTML(); return x; }, r = /Editar un evento</.test(h('evento')) && /Editar un sitio</.test(h('playa')); propioForm = g; return r; }));
  ok('sin errores', !errores.length, errores); await cerrar();
})();
