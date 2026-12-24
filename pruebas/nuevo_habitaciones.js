// v169: diseño nuevo, «cuatro habitaciones» y un solo modo. Uso: node pruebas/nuevo_habitaciones.js
const { abrir, conGrupo, ok, captura } = require('./comun');
(async () => { await Promise.all([false, true].map(async grupo => {
  const { p, errores, cerrar } = await abrir({ sencillo: !grupo, diseno: true }); p.setDefaultTimeout(8000); await p.waitForFunction(() => AGENDAS_LISTAS && CINE && FESTIVOS); if (grupo) await conGrupo(p);
  const ev = (f, x) => p.evaluate(f, x), pausa = (t = 300) => p.waitForTimeout(t), di = (n, c, d) => ok(`${grupo ? 'con' : 'sin'} grupo · ${n}`, c, d);
  const barra = () => ev(() => [...document.querySelectorAll('#tabs .on')].map(b => b.dataset.tab).join()), bien = () => ev(() => document.documentElement.scrollWidth <= innerWidth);
  di('cuatro botones en la barra', await ev(() => [...document.querySelectorAll('#tabs button')].map(b => b.dataset.tab).join()) === 'finde,explorar,eventos,grupo');
  for (const [v, b] of [['tiempo', 'finde'], ['sitios', 'explorar'], ['mapa', 'explorar'], ['eventos', 'eventos'], ['teatro', 'eventos'], ['cine', 'eventos'], ['grupo', 'grupo'], ['mas', '']]) { await ev(v => ir(v), v); await pausa(120); di(`${v}: se marca «${b}» y cabe`, await barra() === b && await bien(), await barra()); }
  // Un solo modo
  await ev(() => ir('mas')); di('sin interruptor de modo', !(await p.locator('[data-alternasencillo]').count()) && await ev(() => !sencillo() && !document.documentElement.dataset.sencillo));
  // Todo lo que había en Más sigue en algún sitio
  const vistos = new Set(); for (const v of ['finde', 'grupo', 'mas']) { await ev(v => ir(v), v); await pausa(150); (await ev(() => [...document.querySelectorAll('.mas-btn')].map(b => b.dataset.massec || b.dataset.tab))).forEach(k => vistos.add(k)); }
  const secs = await ev(() => secsMas().map(s => s[0])); di('no se ha perdido ninguna sección', secs.length >= 9 && secs.every(k => vistos.has(k)), [secs, [...vistos]]);
  for (const k of secs.filter(k => k !== 'tiempo')) { await ev(k => { ir('eventos'); abrirSec(k); }, k); await pausa(500); const r = await ev(() => { const x = document.querySelector('.mas-item.on'), b = x && x.getBoundingClientRect(); return b && { alto: b.top, cab: document.getElementById('top').getBoundingClientRect().bottom, fin: innerHeight, n: document.querySelectorAll('.mas-panel').length }; });
    di(`${k}: se abre y queda a la vista`, r && r.n === 1 && r.alto >= r.cab - 2 && r.alto < r.fin - 120 && await bien(), r); }
  // Eventos: Todo, Teatro y Cine
  await ev(() => { masSec = ''; ir('eventos'); }); await p.click('.sel [data-tab="teatro"]'); await pausa(); di('Teatro desde el selector', await ev(() => tab === 'cultura' && culSec === 'teatro') && await p.locator('.sel .on').getAttribute('data-tab') === 'teatro' && await p.locator('.ct').count() > 0);
  await p.click('.sel [data-tab="cine"]'); await pausa(); di('Cine desde el selector', await p.locator('.cn-tira').isVisible()); await p.click('.sel [data-tab="eventos"]'); await pausa(); di('y de vuelta a Todo', await p.locator('.tira-dias').isVisible());
  // Filtros
  await ev(() => { lmPon('todo'); evPorDia('finde'); render(); }); const n0 = await p.locator('.ct').count();
  di('los filtros, guardados', !(await p.locator('.ev-cats').count())); await p.click('[data-evfiltros]'); await pausa(); di('se abren con categorías y fechas', await p.locator('.ev-fil .ev-cats button').count() >= 6 && await p.locator('#ev-rango').isVisible()); await captura(p, 'nuevo_filtros');
  await p.click('[data-evcats="ninguna"]'); await pausa(); await p.click('[data-evcat="musica"]'); await pausa(); di('solo música', await ev(() => [...document.querySelectorAll('.cartelera .ficha')].every(f => catDe(sitio(f.dataset.ficha)) === 'musica')) && await p.locator('.ct').count() < n0 && /\(1\)/.test(await p.textContent('.sel-b')));
  await p.click('[data-evfiltros]'); di('cerrados, se sabe que hay un filtro', /\(1\)/.test(await p.textContent('.sel-b')) && await p.locator('.sel-b.on').count() === 1);
  await ev(() => { ponerCats([]); render(); }); di('si no sale nada, se puede quitar', await p.locator('.card [data-evcats="todas"]').isVisible()); await p.click('.card [data-evcats="todas"]'); await pausa(); di('vuelve todo', await p.locator('.ct').count() === n0);
  // Más adelante, por semanas
  await p.locator('.ev-luego [data-evluego]').click(); await pausa(); di('más adelante: por semanas, dos meses', await p.locator('details.ev-sem').count() > 3 && await ev(() => evRango === 'dos' && scrollY === 0) && await bien());
  await p.click('[data-evfiltros]'); await p.selectOption('#ev-rango', 'anio'); await pausa(); di('un año', await ev(() => evLargo && evRango === 'anio')); await p.selectOption('#ev-rango', 'dia'); await pausa(); di('día a día otra vez', await p.locator('.tira-dias').isVisible());
  await ev(() => { document.querySelector('.tira-mas').click(); }); await pausa(); await p.click('[data-evdiario]'); await pausa(); di('desde la tira de días, ida y vuelta', await p.locator('.tira-dias').isVisible()); await p.click('[data-evfiltros]');
  // La portada y la agenda abren ese día aunque hubiera filtros o semanas
  await ev(() => { ponerCats(['musica']); evLargo = true; ir('finde'); }); await pausa(); await p.click('[data-pverev="finde"]'); await pausa(); di('la portada abre el finde entero, sin filtros', await ev(() => !evLargo && diaCartel() === 'finde' && leerCats().size === catsEventos().length));
  // Tiempo y festivos, en Planes
  await ev(() => ir('finde')); await pausa(); await p.locator('.ag-t').first().click(); await pausa(); di('tocar el tiempo de un día abre El tiempo', await ev(() => tab === 'tiempo')); await p.click('.volver-mas'); await pausa(); di('y vuelve a Planes', await ev(() => tab === 'finde'));
  // Explorar: Lista y Mapa
  await ev(() => ir('explorar')); await p.click('.sel [data-tab="mapa"]'); await pausa(); di('Mapa desde Explorar', await p.locator('#mapa').isVisible()); await p.click('.sel [data-tab="sitios"]'); await pausa(); di('y Lista', await p.locator('#q').isVisible());
  // Lo tuyo: se abre con tu botón y te devuelve a donde estabas
  await ev(() => { ir('teatro'); scrollTo(0, 500); }); await pausa(); const y = await ev(() => scrollY); await p.click('#menubtn'); await pausa(); di('tu botón abre lo tuyo, sin menú encima', await ev(() => tab === 'mas' && scrollY === 0) && !(await p.locator('.menu-pop').count())); await captura(p, 'nuevo_lotuyo_' + (grupo ? 'g' : 's'));
  await p.click('[data-volver]'); await pausa(); di('volver: misma pantalla y altura', await ev(() => tab === 'cultura' && culSec === 'teatro') && Math.abs(await ev(() => scrollY) - y) < 40, [y, await ev(() => scrollY)]);
  await p.click('#menubtn'); await pausa(); await p.click('#menubtn'); await pausa(); di('otro toque también vuelve', await ev(() => tab === 'cultura'));
  await p.click('#menubtn'); await pausa(); await p.goBack(); await pausa(); di('atrás del móvil: a donde estabas', await ev(() => tab === 'cultura')); await p.goBack(); await pausa(); di('y otra vez atrás: Planes', await ev(() => tab === 'finde'));
  await p.click('#menubtn'); await pausa(); await p.click('[data-tema="dark"]'); await pausa(); di('tema oscuro', await ev(() => document.documentElement.dataset.theme === 'dark' && tab === 'mas') && await p.locator('[data-tema="dark"].on').count() === 1); await p.click('[data-tema="auto"]');
  await p.click('[data-setletra="grande"]'); await pausa(); di('letra grande', await ev(() => document.documentElement.dataset.letra === 'grande') && await bien()); await p.click('[data-setletra="compacta"]'); await pausa();
  if (grupo) { await p.click('[data-miperfil]'); await pausa(); di('tu nombre abre tu perfil', await p.locator('#pf-nombre').isVisible()); await ev(() => { NUBE.editarPerfil = false; NUBE.misGrupos = [{ id: 'PRUEBA23', nombre: 'Familia', n: 3 }, { id: 'X', nombre: 'Hermanos', n: 2 }]; ir('mas'); }); di('con dos grupos, se cambia aquí', await p.locator('[data-cambiagrupo]').count() === 2); }
  else { await p.click('.lt-yo'); await pausa(); di('sin sesión, lleva a Grupo', await ev(() => tab === 'grupo')); }
  await ev(() => ir('mas')); await p.click('[data-alternanuevo]'); await pausa(); di('apagar el diseño nuevo devuelve la barra de antes', (await p.locator('#tabs button').count()) === (grupo ? 8 : 5) && await p.locator('[data-alternasencillo]').isVisible());
  di('sin errores: ' + errores, !errores.length); await cerrar(); })); process.exit(); })().catch(e => { console.error('❌ Error', e.message); process.exit(1); });
