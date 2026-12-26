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
  await p.click('.sel [data-tab="mapa"]'); await espera(); ok('al mapa, con senderos', await ev(() => mpModo === 'sendero' && puntos().every(s => s.tipo === 'sendero')));
  await ev(() => { orden = 'municipio'; ir('sitios'); fTipo = 'playa'; render(); }); await p.click('.sel [data-tab="mapa"]'); await espera(); ok('al mapa, con playas', await ev(() => !mpModo && puntos().length > 5 && puntos().every(s => s.tipo === 'playa')));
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
  console.log('Errores de página:', errores.length ? errores.join(' | ') : 'ninguno'); await cerrar(); process.exit(errores.length ? 1 : 0);
})();
