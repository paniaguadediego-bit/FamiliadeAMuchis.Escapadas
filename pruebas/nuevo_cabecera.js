// v165: diseño nuevo: cabecera con 🔍 y tu cara, y favoritos. Uso: node pruebas/nuevo_cabecera.js
const { abrir, conGrupo, ok, captura } = require('./comun');
(async () => { await Promise.all([true, false].map(async sencillo => {
  const m = sencillo ? 'sencillo' : 'completo', { p, errores, cerrar } = await abrir({ sencillo, diseno: true }); p.setDefaultTimeout(8000); await p.waitForFunction(() => AGENDAS_LISTAS);
  const ev = (f, x) => p.evaluate(f, x), pausa = (t = 300) => p.waitForTimeout(t), di = (n, c, d) => ok(`${m} · ${n}`, c, d), botones = () => p.locator('header button:visible').count();
  di('sin sesión: 🔍 y ⋮', await botones() === 2 && !(await p.locator('.con-cara').count()));
  await conGrupo(p); await ev(() => { NUBE.misGrupos = [{ id: 'PRUEBA23', nombre: 'Familia', n: 3 }]; pintarYo(); }); di('con sesión: 🔍 y tu cara', await botones() === 2 && await p.locator('.con-cara').count() === 1 && !(await ev(() => title.dataset.g)));
  await ev(() => { NUBE.misGrupos = [{ id: 'PRUEBA23', nombre: 'Familia', n: 3 }, { id: 'X', nombre: 'Hermanos', n: 2 }]; pintarYo(); }); di('con dos grupos se lee en cuál estás', await ev(() => title.dataset.g === '👥 Familia'));
  await p.click('#menubtn'); di('tu cara abre perfil, favoritos y grupos', await p.locator('.menu-pop [data-menuir="grupo"]').isVisible() && await p.locator('.menu-pop [data-favir]').isVisible() && await p.locator('.menu-pop [data-cambiagrupo]').count() === 2);
  await p.click('.menu-pop [data-favir]'); await pausa(); di('«Mis favoritos» abre Más por ahí', await ev(() => tab === 'mas') && await p.locator('.ms-favoritos .fav').isVisible() && !(await p.locator('.menu-pop').count()));
  // Sin favoritos: elegir y, al acabar, ya filtra.
  await ev(() => ir('eventos')); await pausa(); const n = () => ev(() => { const a = diaCartel(), s = proximoSabado(); return (sencillo() ? listaSencillo(a, s, false).corta.length : [...document.querySelectorAll('.ficha')].length); }), todos = await n();
  await p.click('[data-lomio="1"]'); await pausa(); di('sin favoritos: deja elegirlos', await p.locator('.bv').isVisible());
  await p.click('.bv [data-fav="esc.favareas"][data-v="norte"]'); await p.click('[data-bienvenida="seguir"]'); await p.click('[data-bienvenida="seguir"]'); di('explica el sitio nuevo', /encima de las listas/.test(await p.textContent('.bv')) && !/corazón de arriba/.test(await p.textContent('.bv'))); await p.click('[data-bienvenida="fin"]'); await pausa();
  di('al acabar ya filtra', await ev(() => evSoloFav()) && await p.locator('[data-lomio="1"].on').count() === 1);
  const pocos = await n(); di('sale menos y solo lo tuyo', pocos < todos && await ev(() => [...document.querySelectorAll('.ficha')].every(f => esFav(sitio(f.dataset.ficha)))), [todos, pocos]);
  await p.click('.lm-c'); await pausa(); di('«Cambiar» va a favoritos', await p.locator('.ms-favoritos .fav').isVisible());
  for (const v of ['finde', 'eventos', 'teatro']) { await ev(v => ir(v), v); await pausa(); di(`${v}: el filtro a la vista, una vez`, await p.locator('.lm').count() === 1 && await p.locator('[data-lomio="1"].on').count() === 1); }
  for (const v of ['sitios', 'mapa', 'cine', 'grupo']) { await ev(v => ir(v), v); await pausa(150); di(`${v}: sin filtro`, await p.locator('.lm').count() === 0); }
  await ev(() => ir('finde')); await p.click('[data-lomio=""]'); await pausa(); di('«Todo» lo quita', !(await ev(() => evSoloFav())));
  // Marcar desde la ficha.
  const ficha = async id => { await ev(id => { const b = document.createElement('button'); b.dataset.irficha = id; document.body.append(b); b.click(); b.remove(); }, id); await p.waitForTimeout(900); return p.locator(`[id="f-${id}"]`); };
  let f = await ficha('playa-americas'), mu = await ev(() => sitio('playa-americas').municipio); const b = f.locator('.ff'); await b.scrollIntoViewIfNeeded(); const top = () => f.evaluate(x => x.getBoundingClientRect().top), y0 = await top(); await b.click(); await pausa(800);
  di('desde la ficha se añade el municipio', await ev(mu => favs().munis.has(mu), mu) && /en tus favoritos/.test(await b.textContent())); di('la ficha sigue abierta y en su sitio', await f.evaluate(x => x.open) && Math.abs(await top() - y0) < 5, [y0, await top()]); await captura(p, 'nuevo_favficha_' + m[0]);
  await b.click(); await pausa(); di('y se quita', !(await ev(mu => favs().munis.has(mu), mu)));
  f = await ficha('garachico-caleton'); di('si entra por una zona, lo dice', /por una zona favorita/.test(await f.locator('.ff').textContent()));
  const tea = await ev(() => { const x = eventosEntre(hoyISO(), masDias(hoyISO(), 60)).find(([s]) => teatroDe(s)); return x ? x[0].id : ''; }); if (tea) { f = await ficha(tea); await f.locator('[data-fav="esc.favteatros"]').click(); await pausa(); di('un teatro se añade desde su obra', await ev(id => load('esc.favteatros', []).includes(teatroDe(sitio(id))), tea)); }
  di('no se sale de ancho', await ev(() => document.documentElement.scrollWidth <= innerWidth)); di('sin errores: ' + errores, !errores.length); await cerrar(); }));
  // Al volver al de siempre, su cabecera de siempre.
  { const { p, cerrar } = await abrir({ diseno: true }); await conGrupo(p); await p.evaluate(() => { save('esc.nuevo', false); applyNuevo(); ir('eventos'); }); ok('el de siempre recupera su barra', await p.isVisible('#yo') && await p.isVisible('#favbtn') && await p.textContent('#menubtn') === '⋮' && !(await p.locator('.con-cara, .lm').count())); await cerrar(); }
  process.exit(); })().catch(e => { console.error('❌ Error', e.message); process.exit(1); });
