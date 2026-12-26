// v180: lo que se atascaba al usar la app como distintas personas (buscador con erratas, zonas, senderos, mapa, plan, cine). Uso: node pruebas/personas.js
const P = require('./comun'), { ok } = P;
(async () => {
  const { p, errores, cerrar } = await P.abrir(), ev = (f, x) => p.evaluate(f, x), espera = n => p.waitForTimeout(n || 300); p.setDefaultTimeout(8000);
  await p.waitForFunction(() => AGENDAS_LISTAS && CINE);
  // Una invitación cada vez, y nunca en Eventos ni Teatro
  ok('en Planes, primero la de la guía y sin la de zonas', await p.locator('.gu-inv').count() === 1 && await p.locator('.inv').count() === 0);
  await p.click('[data-guno]'); await espera(); ok('al quitarla, la de zonas', await p.locator('.gu-inv').count() === 0 && await p.locator('.inv').isVisible());
  await p.click('.inv [data-zona]'); await espera(); ok('la tarjeta abre la ventana de siempre', await p.locator('.zn').count() === 1); await p.keyboard.press('Escape'); await espera(); ok('cerrarla sin elegir no la da por contestada', await p.locator('.inv').count() === 1);
  for (const t of ['eventos', 'teatro']) { await P.tab(p, t); ok(`${t}: sin la tarjeta de zonas delante`, await p.locator('.inv').count() === 0); }
  // Buscador
  const busca = async t => { if (!await p.locator('.busca-capa').count()) await p.click('#buscabtn'); await p.fill('#busca-q', t); await espera(200); return p.innerText('.busca-res'); };
  for (const [mal, bien] of [['tiede', 'teide'], ['candelria', 'candelaria'], ['garahcico', 'garachico']]) { const r = await busca(mal); ok(`«${mal}» propone ${bien}`, /¿Querías decir/.test(r) && r.toLowerCase().includes(bien)); }
  ok('lo bien escrito no se corrige', !/Querías/.test(await busca('teide')));
  let r = await busca('niños'); ok('«niños» no trae San Juan de la Rambla', !/San Juan de la Rambla\n/.test(r.split('Sitios')[0])); ok('«niños»: el primer sitio va bien con ellos', await ev(() => conNinos(document.querySelector('.busca-res [data-irficha]').dataset.irficha)));
  const antes = await p.locator('.busca-fila').count(); await p.click('[data-buscamas]'); await espera(); ok('«Ver los que faltan» los enseña', await p.locator('.busca-fila').count() > antes);
  r = await busca('gratis'); ok('«gratis» explica los precios y da salidas', /no recoge precios/.test(r) && /Google Maps/.test(r) && await p.locator('.busca-nada button').count() === 2);
  ok('sin inyección al no encontrar', !await (async () => { await busca('<img src=x onerror=alert(1)>zz'); return p.locator('.busca-res img').count(); })());
  await busca('que hacer hoy'); await p.click('[data-buscaop="evhoy"]'); await espera(); ok('«qué hacer hoy» abre los eventos de hoy', await ev(() => tab === 'eventos' && diaCartel() === hoyISO()));
  await p.click('[data-evfiltros]'); await p.click('[data-buscaya]'); await espera(); ok('de los filtros a buscar con niños', await p.inputValue('#busca-q') === 'niños' && await p.locator('.busca-res [data-irficha]').count() > 3); await p.click('[data-buscacierra]');
  // Senderos: distancia en la lista, orden y mapa con lo mismo
  await P.tab(p, 'explorar'); await ev(() => { fTipo = 'sendero'; render(); }); ok('la fila dice km y subida', await ev(() => /km · \+\d+ m ·/.test(subFicha(SITIOS.find(s => s.km)))));
  ok('el municipio cuenta los senderos filtrados', await ev(() => [...document.querySelectorAll('details.muni')].every(d => d.querySelector('.n').textContent.trim() === String(d.querySelectorAll('.ficha').length))));
  await ev(() => { orden = 'cortos'; render(); }); ok('los más cortos, primero', await ev(() => { const k = [...document.querySelectorAll('.ficha')].map(f => sitio(f.dataset.ficha).km || 1e9); return k.length > 50 && k.every((x, i) => !i || k[i - 1] <= x); }));
  await p.click('.sel [data-tab="mapa"]'); await espera(); ok('al mapa, con senderos', await ev(() => puntos().every(s => s.tipo === 'sendero')));
  await ev(() => { orden = 'municipio'; ir('sitios'); fTipo = 'playa'; render(); }); await p.click('.sel [data-tab="mapa"]'); await espera(); ok('al mapa, con playas', await ev(() => puntos().length > 5 && puntos().every(s => s.tipo === 'playa')));
  // Notas de revisión del catálogo, en cristiano
  ok('ninguna ficha enseña notas internas', await ev(() => SITIOS.filter(s => s.verificar).every(s => !/\btexto\b|no consta|^.*comprobar: Sin municipio/i.test(verificarHTML(s)))));
  ok('lo útil se sigue diciendo', await ev(() => /Cómo está el mar/.test(verificarHTML(SITIOS.find(s => /^Cómo está el mar/.test(s.verificar))))));
  // Cine: sin VOSE aquí, dónde sí; y las sesiones pasadas
  await ev(() => { CINE = { fecha: hoyISO(), cines: [['E0284', 'Multicines Tenerife', 'Doblada'], ['E0700', 'X-Sur Cine', 'VOSE']].map(([id, nombre, v]) => ({ id, nombre, municipio: 'Arona', url: 'https://x.es/', peliculas: [{ titulo: 'Una', generos: [], sesiones: [{ h: '18:00', v }] }] })) }; cineSel = 'E0284'; cineVO = true; culSec = 'cine'; ir('cultura'); }); await espera();
  ok('el cine se llama igual en los dos sitios', /Multicines La Laguna \(Multicines Tenerife\)/.test(await p.textContent('.cuenta-lista')));
  await p.click('.cine-vo [data-cine="E0700"]'); await espera(); ok('un toque lleva al cine con VOSE', await p.locator('.ses.vo').count() === 1);
  // Plan sin destino
  await P.conGrupo(p); await P.tab(p, 'finde'); ok('con grupo, la guía no dice «¿Primera vez aquí?»', !/Primera vez/.test(await p.innerText('#view'))); await p.locator('.ag-prop').first().click(); await espera();
  await p.click('[data-plan="crear"]'); await espera(100); ok('sin destino: se dice junto al campo y sin fiesta', await p.locator('#pl-falta').isVisible() && await ev(() => document.activeElement.id === 'pl-destino') && !/🙋/.test(await ev(() => [...document.body.children].filter(x => x.id !== 'view' && x.tagName === 'SPAN').map(x => x.textContent).join(''))));
  await P.captura(p, 'personas_plan'); await p.fill('#pl-destino', 'Merienda'); ok('al escribir se quita el aviso', await p.locator('#pl-falta').count() === 0);
  // (v186) El botón de arriba: formulario suelto y sin día
  await p.click('[data-plan="cerrar"]'); await ev(() => { NUBE.planes = []; calSel = null; render(); }); await p.click('.portada button[data-plan="abrir"], .pn button[data-plan="abrir"]'); await p.waitForTimeout(700);
  ok('proponer desde arriba: suelto, fuera de los días', await p.locator('.plan-form').count() === 1 && await p.locator('.pl-agenda .plan-form').count() === 0); ok('y sin día puesto', await p.inputValue('#pl-fecha') === ''); ok('a la vista', await ev(() => { const r = document.querySelector('.plan-form').getBoundingClientRect(); return r.top >= document.querySelector('header').getBoundingClientRect().bottom && r.top < 200; })); await P.captura(p, 'plan_suelto');
  await p.fill('#pl-destino', 'Merienda'); await p.click('[data-plan="crear"]'); await espera(100); ok('sin día no se propone, y lo dice ahí', /Elige el día/.test(await p.textContent('#pl-falta')) && await ev(() => document.activeElement.id === 'pl-fecha' && !NUBE.planes.length)); await P.captura(p, 'plan_suelto_falta');
  const d3 = await ev(() => masDias(hoyISO(), 3)); await p.click(`[data-agsel="${d3}"]`); await espera(); ok('tocar un día de la tira lo pone, sin perder lo escrito', await p.inputValue('#pl-fecha') === d3 && await p.inputValue('#pl-destino') === 'Merienda' && await p.locator('#pl-falta').count() === 0);
  await p.click('[data-plan="cerrar"]'); await p.click('.pn button[data-plan="abrir"]'); await espera(); ok('con un día ya tocado, sale ese', await p.inputValue('#pl-fecha') === d3); await p.click('[data-plan="cerrar"]');
  await p.locator('.ag-prop').first().click(); await espera(); ok('«Plan» dentro de un día sigue en su día', await p.locator('.pl-agenda .plan-form').count() === 1 && await p.inputValue('#pl-fecha') === d3);
  console.log('Errores de página:', errores.length ? errores.join(' | ') : 'ninguno'); await cerrar(); process.exit(errores.length ? 1 : 0);
})();
