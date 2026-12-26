// v165: diseño nuevo: cabecera con 🔍 y tu cara, y favoritos. Uso: node pruebas/nuevo_cabecera.js
const { abrir, conGrupo, ok, captura } = require('./comun');
(async () => {
  const { p, errores, cerrar } = await abrir(); p.setDefaultTimeout(8000); await p.waitForFunction(() => AGENDAS_LISTAS);
  const ev = (f, x) => p.evaluate(f, x), pausa = (t = 300) => p.waitForTimeout(t), di = ok, botones = () => p.locator('header button:visible').count();
  di('sin sesión: 🔍 y ⋮', await botones() === 2 && !(await p.locator('.con-cara').count()));
  await conGrupo(p); await ev(() => { NUBE.misGrupos = [{ id: 'PRUEBA23', nombre: 'Familia', n: 3 }]; pintarYo(); }); di('con sesión: 🔍 y tu cara', await botones() === 2 && await p.locator('.con-cara').count() === 1 && !(await ev(() => title.dataset.g)));
  await ev(() => { NUBE.misGrupos = [{ id: 'PRUEBA23', nombre: 'Familia', n: 3 }, { id: 'X', nombre: 'Hermanos', n: 2 }]; pintarYo(); }); di('con dos grupos se lee en cuál estás', await ev(() => title.dataset.g === '👥 Familia'));
  await p.click('#menubtn'); di('tu cara abre perfil, favoritos y grupos', await p.locator('[data-miperfil]').isVisible() && await p.locator('#view [data-cambiagrupo]').count() === 2);
  await p.click('[data-massec="favoritos"]'); await pausa(); di('favoritos, ahí mismo', await ev(() => tab === 'mas') && await p.locator('.ms-favoritos .fav').isVisible());
  // Sin favoritos: elegir y, al acabar, ya filtra.
  await ev(() => ir('eventos')); await pausa(); const n = () => ev(() => { const a = diaCartel(), s = proximoSabado(); return listaEventos(a, s, false).corta.length; }), todos = await n();
  await p.click('[data-zona]'); await p.click('[data-zn="norte"]'); await p.click('[data-znok]'); await pausa();
  di('al acabar ya filtra', await ev(() => evSoloFav()) && /Norte/.test(await p.textContent('.zn-b.on')));
  const pocos = await n(); di('sale menos y solo lo tuyo', pocos < todos && await ev(() => [...document.querySelectorAll('.ficha')].every(f => esFav(sitio(f.dataset.ficha)))), [todos, pocos]);
  for (const v of ['finde', 'eventos', 'teatro']) { await ev(v => ir(v), v); await pausa(); di(`${v}: el botón de la zona, una vez`, await p.locator('.zn-b.on').count() === 1); }
  for (const v of ['sitios', 'mapa', 'cine', 'grupo']) { await ev(v => ir(v), v); await pausa(150); di(`${v}: sin filtro`, await p.locator('.zn-b').count() === 0); }
  await ev(() => ir('finde')); await p.click('[data-zona]'); await p.click('[data-zn=""]'); await p.click('[data-znok]'); await pausa(); di('«Toda la isla» lo quita', !(await ev(() => evSoloFav())));
  // Marcar desde la ficha.
  const ficha = async id => { await ev(id => { const b = document.createElement('button'); b.dataset.irficha = id; document.body.append(b); b.click(); b.remove(); }, id); await p.waitForTimeout(900); return p.locator(`[id="f-${id}"]`); };
  let f = await ficha('playa-americas'); di('la ficha de un sitio no habla de favoritos', await f.locator('.ff').count() === 0);
  const tea = await ev(() => { const x = eventosEntre(hoyISO(), masDias(hoyISO(), 60)).find(([s]) => teatroDe(s)); return x ? x[0].id : ''; }); if (tea) { f = await ficha(tea); const b = f.locator('[data-fav="esc.favteatros"]'), top = () => f.evaluate(x => x.getBoundingClientRect().top); await b.scrollIntoViewIfNeeded(); const y0 = await top(); await b.click(); await pausa(800); di('la ficha sigue abierta y en su sitio', await f.evaluate(x => x.open) && Math.abs(await top() - y0) < 5); await captura(p, 'nuevo_favficha'); di('un teatro se añade desde su obra', await ev(id => load('esc.favteatros', []).includes(teatroDe(sitio(id))), tea)); }
  di('no se sale de ancho', await ev(() => document.documentElement.scrollWidth <= innerWidth)); di('sin errores: ' + errores, !errores.length); await cerrar();
  process.exit(); })().catch(e => { console.error('❌ Error', e.message); process.exit(1); });
