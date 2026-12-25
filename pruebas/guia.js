// v179: 👣 Guía: cada recorrido entero (tocando de verdad y con «Hazlo por mí»), nada se marca solo, la tira no tapa lo señalado, las dudas llevan donde dicen y la invitación. Uso: node pruebas/guia.js
const P = require('./comun'), { ok } = P;
async function recorridos(w, h, tema, letra, tocando) {
  const { p, errores, cerrar } = await P.abrir(), di = (n, c, d) => ok(`${w} · ${n}`, c, d), ev = (f, x) => p.evaluate(f, x); p.setDefaultTimeout(8000);
  await p.setViewportSize({ width: w, height: h }); await ev(([t, l]) => { save('esc.theme', t); applyTheme(); save('esc.letra', l); applyLetra(); ir('finde'); }, [tema, letra]);
  di('invitación en Planes', await p.locator('.gu-inv').count() === 1); await P.captura(p, `guia_inv_${w}`);
  await ev(() => ir('guia')); di('cuatro recorridos y tres grupos de dudas', await p.locator('.gu-r [data-guia]').count() === 4 && await p.locator('.gu-g').count() === 3 && await p.textContent('#title') === 'Guía'); await p.waitForTimeout(800); await P.captura(p, `guia_${w}`, true);
  for (const id of ['vuelta', 'finde', 'sitios', 'grupo']) {
    await ev(() => ir('guia')); await p.click(`.gu-r [data-guia="${id}"]`); const n = await ev(() => gu.r.pasos.length), mal = [];
    for (let i = 0; i < n; i++) {
      await p.waitForFunction(i => gu && gu.i === i, i); await p.waitForTimeout(620);
      const e = await ev(() => { const s = guPaso(), d = guDestino(), t = document.querySelector('.gu-tira').getBoundingClientRect(), c = document.getElementById('top').getBoundingClientRect(), nav = document.getElementById('tabs').getBoundingClientRect(), r = d && d.getBoundingClientRect();
        const x = r && r.left + Math.min(r.width / 2, 60), y = r && Math.max(r.top, 0) + Math.min(r.height / 2, 30), q = r && document.elementFromPoint(x, y);
        return { t: s.t, falta: !!s.sel && !d, tapado: !!d && !(q && (d === q || d.contains(q) || q.contains(d) || (s.caja && d.parentElement.contains(q)))), tira: t.top >= c.bottom && t.bottom <= nav.top + 1, otra: !!d && !!d.closest('.ficha[open]') && !!gu.ficha && d.closest('.ficha').dataset.ficha !== gu.ficha, alta: !d || !!d.closest('#tabs,#top') || r.top < t.top, toca: !!s.toca, demo: !!s.demo, ancho: document.documentElement.scrollWidth <= innerWidth, sel: s.sel }; });
      if (e.falta && !(id === 'grupo' && i === 3) || e.tapado || e.otra || !e.tira || !e.alta || !e.ancho) mal.push(e);
      await P.captura(p, `guia_${w}_${id}${i + 1}`);
      if (e.demo) { await p.click('.gu-demo [data-gusi]'); if (!await p.locator('.gu-demo p').count()) mal.push('ejemplo ' + i); }
      if (e.toca && tocando) await p.evaluateHandle(() => guDestino()).then(d => d.asElement().click()); else await p.click('[data-gu="sigue"]');
    }
    await p.waitForFunction(() => gu && !guPaso()); await p.click('[data-gu="fin"]');
    di(`«${id}»: ${n} pasos, todo a la vista`, !mal.length && await ev(id => guDatos().h.includes(id) && !document.querySelector('.gu-tira, .gu-aro'), id), mal);
  }
  di('la guía no marca nada', await ev(() => !Object.keys(load('esc.marcas', {})).length)); await ev(() => ir('finde')); di('hecha: sin invitación', await p.locator('.gu-inv').count() === 0);
  di('sin errores', !errores.length, errores); await cerrar();
}
async function dudas() {
  const { p, errores, cerrar } = await P.abrir(), ev = (f, x) => p.evaluate(f, x); p.setDefaultTimeout(8000);
  const mal = []; for (const [i, j, k] of await ev(() => GUIA_DUDAS.flatMap(([, l], i) => l.map((d, j) => [i, j, !!d[2]])).filter(x => x[2]))) { await ev(() => { if (document.querySelector('.busca-capa')) cerrarBusca(); ir('guia'); }); await p.locator(`[data-gulleva="${i}.${j}"]`).evaluate(b => { b.closest('details').open = true; b.click(); }); await p.waitForTimeout(120);
    if (await ev(() => tab === 'guia' && !document.querySelector('.busca-capa'))) mal.push([i, j]); }
  ok('Todas las dudas llevan a su sitio', !mal.length, mal); await ev(() => { if (document.querySelector('.busca-capa')) cerrarBusca(); });
  await P.tab(p, 'mas'); await p.click('.mas-btn[data-tab="guia"]'); ok('Se abre desde «Lo tuyo»', await ev(() => tab === 'guia'));
  await P.tab(p, 'finde'); await p.click('[data-guno]'); await p.reload(); await p.waitForTimeout(900); ok('La invitación cerrada no vuelve', await p.locator('.gu-inv').count() === 0);
  await ev(() => ir('guia')); await p.click('[data-guia="vuelta"]'); await p.keyboard.press('Escape'); ok('Escape la cierra', await p.locator('.gu-tira').count() === 0);
  const u = p.url().split('#')[0]; await p.goto('about:blank'); await p.goto(u + '#guia'); await p.waitForTimeout(1500); ok('El enlace #guia la abre', await ev(() => tab === 'guia'));
  await ev(() => localStorage.clear()); await p.goto('about:blank'); await p.goto(u); await p.waitForTimeout(1200); await p.click('[data-bienvenida="saltar"]'); await P.captura(p, 'guia_bienvenida'); await p.click('.bv [data-guia]'); ok('Desde la bienvenida', await p.locator('.gu-tira').count() === 1 && await p.locator('.bv').count() === 0);
  await P.conGrupo(p); await ev(() => { empezarGuia('grupo'); guIr(3); }); await p.waitForTimeout(500); ok('Con grupo, señala «Invitar»', await ev(() => guDestino() && guDestino().dataset.nube === 'compartir'));
  ok('Dudas sin errores', !errores.length, errores); await cerrar();
}
Promise.all([recorridos(412, 800, 'light', 'compacta', true), recorridos(360, 640, 'dark', 'grande', false), dudas()]).then(() => process.exit(), e => { console.error('❌ Error', e.message); process.exit(1); });
