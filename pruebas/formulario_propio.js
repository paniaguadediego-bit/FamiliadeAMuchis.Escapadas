// v172: el formulario de añadir habla de lo que añades (sitio o evento) y al cambiar el tipo no se pierde lo escrito. Uso: node pruebas/formulario_propio.js
const P = require('./comun'), { abrir, conGrupo, tab, ok } = P;
(async () => {
  const { p, errores, cerrar } = await abrir(); p.setDefaultTimeout(8000); await p.waitForFunction(() => AGENDAS_LISTAS); await conGrupo(p);
  const tit = async () => (await p.textContent('#propio-form h3')).trim(), ej = () => p.getAttribute('#pf-n', 'placeholder');
  await tab(p, 'eventos'); await p.locator('[data-propio="nuevo"][data-tipo="evento"]').first().click(); await p.waitForTimeout(300);
  ok('desde Eventos: «Añadir un evento al grupo», con sus fechas', /Añadir un evento al grupo/.test(await tit()) && /Fiesta/.test(await ej()) && await p.isVisible('#pf-desde'), await tit()); await P.captura(p, 'form_evento');
  await p.fill('#pf-n', 'Verbena'); await p.fill('#pf-d', 'A las 22:00'); await p.evaluate(() => { propioForm.tipo = 'curioso'; document.getElementById('pf-t').value = 'curioso'; propioForm = null; ir('sitios'); exFiltros = true; render(); });
  await p.locator('[data-propio="nuevo"]').first().click(); await p.waitForTimeout(300);
  ok('desde Explorar: «Añadir un sitio al grupo», sin fechas', /Añadir un sitio al grupo/.test(await tit()) && /Guachinche/.test(await ej()) && !(await p.locator('#pf-desde').count()), await tit());
  await p.fill('#pf-n', 'Lugar de prueba'); await p.selectOption('#pf-t', 'playa'); await p.waitForTimeout(300); ok('al cambiar el tipo no se pierde el nombre', await p.inputValue('#pf-n') === 'Lugar de prueba');
  ok('al editar, dice qué editas', await p.evaluate(() => { const g = propioForm, h = t => { propioForm = { _id: 'z', tipo: t, municipio: 'Adeje', lat: 28.1, lon: -16.7 }; const x = propioFormHTML(); return x; }, r = /Editar un evento</.test(h('evento')) && /Editar un sitio</.test(h('playa')); propioForm = g; return r; }));
  ok('sin errores', !errores.length, errores); await cerrar();
})();
