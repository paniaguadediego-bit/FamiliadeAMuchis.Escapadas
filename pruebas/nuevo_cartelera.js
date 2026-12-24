// v166: diseño nuevo: portada en mosaico, Teatro en carteles, Cine y franjas lisas. Uso: node pruebas/nuevo_cartelera.js
const { abrir, conGrupo, ok, captura } = require('./comun');
(async () => { await Promise.all([true, false].map(async sencillo => {
  const m = sencillo ? 'sencillo' : 'completo', { p, errores, cerrar } = await abrir({ sencillo, diseno: true }); p.setDefaultTimeout(8000); await p.waitForFunction(() => AGENDAS_LISTAS && CINE); await conGrupo(p);
  const ev = (f, x) => p.evaluate(f, x), di = (n, c, d) => ok(`${m} · ${n}`, c, d), ve = async (t, ms = 400) => { await ev(t => { ir(t); scrollTo(0, 0); }, t); await p.waitForTimeout(ms); };
  const ancho = () => ev(() => document.documentElement.scrollWidth <= innerWidth);
  await ve('mas'); await ve('finde'); await captura(p, 'nuevo_portada_' + m[0]);
  const c = await ev(() => { const r = q => document.querySelector(q).getBoundingClientRect(), f = r('.pn .portada-h'), b = [...document.querySelectorAll('.pn .portada-bot button')].map(x => x.getBoundingClientRect()); return { alLado: b[0].left >= f.right && b[1].left >= f.right, debajo: b[2].top >= f.bottom, alto: b.every(x => x.height >= 40), nom: document.querySelector('[data-pfnom]').getBoundingClientRect().bottom <= f.bottom }; });
  di('portada: dos datos al lado de la foto y el plan debajo', c.alLado && c.debajo && c.alto && c.nom, c); di('el tiempo se puede tocar', (await p.locator('.portada-t').boundingBox()).height >= 40);
  await ve('teatro'); await captura(p, 'nuevo_teatro_' + m[0]);
  const t = await ev(() => { const s = document.querySelector('details.ev-sem[open]'), f = [...s.querySelectorAll('.ficha')]; return { n: f.length, ct: f.every(x => x.classList.contains('ct')), grande: s.querySelectorAll('.ct-grande').length, primero: !s.querySelector('.ct-grande') || f[0].classList.contains('ct-grande'), fecha: f.every(x => /\d|hoy|mañana/i.test(x.querySelector('.ct-txt b').textContent)),
    orden: f.slice(1).map(x => teatroDia(sitio(x.dataset.ficha))).every((d, i, a) => !i || a[i - 1] <= d), color: f.every(x => x.classList.contains('ct-d' + new Date(teatroDia(sitio(x.dataset.ficha)) + 'T12:00').getDay())) }; });
  di('Teatro: carteles, uno grande y el primero', t.n > 0 && t.ct && t.grande <= 1 && t.primero, t); di('cada cartel dice su fecha, por orden y con el color de su día', t.fecha && t.orden && t.color, t);
  await p.locator('.ficha.ct:not(.ct-grande) > summary').first().click(); await p.waitForTimeout(400); di('un cartel se abre con su ficha', await p.locator('.ficha.ct[open] .cuerpo').first().isVisible()); di('Teatro: ancho', await ancho());
  const otra = p.locator('details.ev-sem:not([open]):not(.sem-sigue) > summary').first(); if (await otra.count()) { await otra.click(); await p.waitForTimeout(300); di('las semanas plegadas también son carteles', await ev(() => [...document.querySelectorAll('details.ev-sem[open] .ficha')].every(x => x.classList.contains('ct')))); }
  const liso = () => ev(() => [...document.querySelectorAll('.ev-sem > summary, .nuevo-ban')].every(x => { const s = getComputedStyle(x); return s.backgroundImage === 'none' && s.boxShadow === 'none' && x.getBoundingClientRect().height >= 44; }));
  di('Teatro: franjas lisas', await liso());
  await ev(() => { document.querySelector('details.ev-sem[open]').scrollIntoView(); scrollBy(0, 300); }); await p.waitForTimeout(300);
  const hueco = await ev(() => document.querySelector('details.ev-sem[open] > summary').getBoundingClientRect().top - document.querySelector('header').getBoundingClientRect().bottom); di('la franja se pega a la cabecera, sin hueco', Math.abs(hueco) <= 1.5, hueco);
  await ve('cine'); await captura(p, 'nuevo_cine_' + m[0]);
  const n = await p.locator('.cn-tira [data-cine]').count(); di('Cine: todos los cines en botones', n > 1 && n === await ev(() => CINE.cines.filter(c => c.peliculas.length || c.aviso).length));
  const id = await p.locator('.cn-tira [data-cine]').nth(n - 1).getAttribute('data-cine'); await p.locator(`.cn-tira [data-cine="${id}"]`).click(); await p.waitForTimeout(300);
  di('al tocar uno, sale el suyo y se queda a la vista', await ev(id => { const b = document.querySelector(`.cn-tira [data-cine="${id}"]`), r = b.getBoundingClientRect(); return cineSel === id && b.classList.contains('on') && r.left >= 0 && r.right <= innerWidth + 1; }, id)); di('Cine: ancho', await ancho());
  if (!sencillo) { await ve('eventos'); di('Eventos: franjas lisas', await liso()); }
  await p.setViewportSize({ width: 188, height: 640 }); for (const v of ['finde', 'teatro', 'cine']) { await ve(v, 250); di(`${v} a 188 px`, await ancho()); }
  di('letra muy grande: los botones del cine no se salen', await ev(() => [...document.querySelectorAll('[data-cinecuerpo] .chips > *')].every(x => { const r = x.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; })));
  await ev(() => { save('esc.nuevo', false); applyNuevo(); ir('cine'); }); await p.waitForTimeout(200); di('apagado, vuelve la ruleta de cines', await p.locator('.cine-rueda').count() === 1 && !(await p.locator('.cn-tira').count()));
  di('sin errores: ' + errores, !errores.length); await cerrar(); })); process.exit(); })().catch(e => { console.error('❌ Error', e.message); process.exit(1); });
