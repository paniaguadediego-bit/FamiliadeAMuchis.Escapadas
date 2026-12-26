// v179 y v181: 👣 Guía: las pantallas en miniatura (cada zona, y «Llévame» a la de verdad), cada recorrido entero (tocando de verdad y con «Hazlo por mí»), nada se marca solo, la tira no tapa lo señalado, las dudas llevan donde dicen y la invitación. Uso: node pruebas/guia.js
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
async function minis(w, h, tema, letra, grupo) {
  const { p, errores, cerrar } = await P.abrir(), di = (n, c, d) => ok(`${w} mini · ${n}`, c, d), ev = (f, x) => p.evaluate(f, x); p.setDefaultTimeout(8000);
  await p.setViewportSize({ width: w, height: h }); await p.waitForFunction(() => AGENDAS_LISTAS); await ev(([t, l]) => { save('esc.theme', t); applyTheme(); save('esc.letra', l); applyLetra(); }, [tema, letra]); if (grupo) await P.conGrupo(p);
  await ev(() => ir('finde')); await p.click('.gu-inv [data-gumini]'); di('la invitación abre la primera', await ev(() => tab === 'guia' && gmi.p.id === 'planes'));
  await p.click('[data-gm="cierra"]'); di('cinco pantallas', await p.locator('.gm-l [data-gumini]').count() === 5); await P.captura(p, `mini_${w}`, true); await p.click('[data-gumini="planes"]');
  const mal = [], total = await ev(() => GUIA_PANT.map(x => [x.id, x.zonas.length]));
  for (const [id, n] of total) for (let i = 0; i < n; i++) {
    const e = await ev(() => { const on = document.querySelectorAll('.mv-z.on'), v = document.querySelector('.mv'); return { id: gmi.p.id, i: gmi.i, uno: on.length === 1, num: on[0].querySelector('.mv-num').textContent, ancho: document.documentElement.scrollWidth <= innerWidth, corta: [...v.querySelectorAll('.mv-z span')].filter(x => x.scrollWidth > x.clientWidth + 1 && x.clientWidth).map(x => x.textContent), ve: (() => { const z = on[0].getBoundingClientRect(), a = document.querySelector('.gm-ab').getBoundingClientRect(), n = document.getElementById('tabs').getBoundingClientRect(), c = document.getElementById('top').getBoundingClientRect(); return z.top >= c.bottom - 1 && z.bottom <= a.top + 1 && a.bottom <= n.top + 1; })(), pie: document.querySelector('.gm-pie').scrollWidth <= document.querySelector('.gm-pie').clientWidth }; });
    if (e.id !== id || e.i !== i || !e.uno || +e.num !== i + 1 || !e.ancho || !e.ve || e.corta.length || !e.pie) mal.push(e);
    if (!i || i === n - 1) { await p.waitForTimeout(350); await P.captura(p, `mini_${w}_${id}${i + 1}`); };
    if (grupo) { await p.click('[data-gm="lleva"]'); await p.waitForTimeout(700); const f = await ev(() => { const d = guDestino(), t = document.querySelector('.gu-tira').getBoundingClientRect(), r = d && d.getBoundingClientRect(); return { sel: guPaso().sel, tab, hay: !!d, ve: !!d && (!!d.closest('#tabs') || r.top < t.top - 10 && r.bottom > 0), aro: !document.querySelector('.gu-aro').hidden }; }); if (!f.hay || !f.ve || !f.aro) mal.push(f);
      if (!i) await P.captura(p, `mini_lleva_${id}`); await p.click('[data-gu="vuelve"]'); if (!await ev(([id, i]) => tab === 'guia' && gmi && gmi.p.id === id && gmi.i === i, [id, i])) mal.push('vuelve ' + id + i); }
    await p.click('[data-gm="sigue"]');
    if (i === n - 1) { if (!await ev(id => tab === 'guia' && !gmi && !gu && document.activeElement.dataset.gumini === id && /Vista/.test(document.activeElement.textContent), id)) mal.push('no vuelve al menú ' + id); const s = total[total.findIndex(x => x[0] === id) + 1]; if (s) await p.click(`[data-gumini="${s[0]}"]`); } }
  di('cada zona, encendida ella sola y bien dibujada' + (grupo ? ', y «Llévame» la señala de verdad' : ''), !mal.length, mal);
  di('las cinco, vistas', await ev(() => guDatos().m.length === 5));
  await ev(() => abrirMini('explorar')); await p.click('[data-gmz="2"]'); di('tocar una zona del dibujo la enciende', await ev(() => gmi.i === 2)); await p.click('#tabs [data-tab="finde"]'); await ev(() => ir('guia')); di('al volver, la página entera', await p.locator('.gm-l').count() === 1);
  di('no marca nada', await ev(() => !Object.keys(load('esc.marcas', {})).length)); di('sin errores', !errores.length, errores); await cerrar();
}
// (v182) Salir devuelve a donde estabas, con todo como estaba: por cualquier puerta y desde varias pantallas.
async function salidas() {
  const { p, errores, cerrar } = await P.abrir(), ev = (f, x) => p.evaluate(f, x); p.setDefaultTimeout(8000); await p.setViewportSize({ width: 412, height: 800 }); await p.waitForFunction(() => AGENDAS_LISTAS);
  const foto = () => ev(() => { const f = guFoto(); delete f.y; delete f.vueltaA; return JSON.stringify([f, [...document.querySelectorAll('.ficha[open]')].map(x => x.id)]); }), DESDE = {
    eventos: () => { ir('eventos'); evSec = 'dias'; evVer = isoMas(hoyISO(), 2); ponerCats(['musica', 'fiestas', 'otros']); render(); },
    explorar: () => { ir('sitios'); fTipo = 'playa'; orden = 'nombre'; save('esc.orden', orden); abiertas.add('charco-laja'); render(); },
    planes: () => { ir('finde'); calSel = masDias(hoyISO(), 1); zonaGuarda(['sur'], []); render(); },
    tuyo: () => { ir('eventos'); ir('mas'); } };
  const haz = async id => { await p.evaluate(id => { ir('guia'); }, id); await p.click(`.gu-r [data-guia="${id}"]`); for (let i = 0; i < await ev(() => gu.r.pasos.length); i++) { await p.waitForFunction(i => gu && gu.i === i, i); await p.waitForTimeout(450); await p.click('[data-gu="sigue"]'); } await p.waitForFunction(() => gu && !guPaso()); };
  for (const [k, f] of Object.entries(DESDE)) { await p.evaluate(f); await ev(() => scrollTo(0, 300)); await p.waitForTimeout(250); const a = await foto(), y = await ev(() => scrollY), mal = [];
    const igual = async n => { await p.waitForTimeout(1000); const b = await foto(), y2 = await ev(() => scrollY); if (a !== b || Math.abs(y - y2) > 40 || await ev(() => !!gu || !!gmi || !!guDe || !!document.querySelector('.gu-tira'))) mal.push([n, y, y2, a === b ? '' : [a, b]]); };
    if (k === 'eventos' || k === 'explorar') { await haz(k === 'eventos' ? 'finde' : 'sitios'); await p.click('[data-gu="menu"]'); if (!await ev(() => tab === 'guia' && !gu && !abiertas.has('teide') && document.querySelector('.gm-l'))) mal.push('menú'); await p.click('[data-gusale]'); await igual('recorrido, menú y salir'); }
    if (k === 'planes') { await haz('vuelta'); await p.click('[data-gu="fin"]'); await igual('recorrido y salir'); }
    await ev(() => ir('guia')); await p.click('[data-guia="sitios"]'); await p.waitForTimeout(450); await p.click('[data-gu="sigue"]'); await p.waitForFunction(() => gu.i === 1); await p.click('[data-gu="fin"]'); await igual('salir a medias');
    await ev(() => ir('guia')); await p.click('[data-gumini="ficha"]'); await p.click('[data-gm="lleva"]'); await p.waitForTimeout(500); await p.click('[data-gu="fin"]'); await igual('Llévame y salir');
    await ev(() => ir('guia')); await p.click('[data-gumini="eventos"]'); await p.goBack(); await p.waitForTimeout(200); if (!await ev(() => tab === 'guia' && !gmi)) mal.push('atrás: al menú'); await p.goBack(); await igual('atrás del móvil');
    ok(`Salir de la guía desde ${k}: todo como estaba`, !mal.length, mal); }
  ok('Salidas sin errores', !errores.length, errores); await cerrar();
}
async function dudas() {
  const { p, errores, cerrar } = await P.abrir(), ev = (f, x) => p.evaluate(f, x); p.setDefaultTimeout(8000);
  const mal = []; for (const [i, j, k] of await ev(() => GUIA_DUDAS.flatMap(([, l], i) => l.map((d, j) => [i, j, !!d[2]])).filter(x => x[2]))) { await ev(() => { if (document.querySelector('.busca-capa')) cerrarBusca(); cerrarZona(); ir('guia'); }); await p.locator(`[data-gulleva="${i}.${j}"]`).evaluate(b => { b.closest('details').open = true; b.click(); }); await p.waitForTimeout(120);
    if (await ev(() => tab === 'guia' && !document.querySelector('.busca-capa'))) mal.push([i, j]); }
  ok('Todas las dudas llevan a su sitio', !mal.length, mal); await ev(() => { if (document.querySelector('.busca-capa')) cerrarBusca(); });
  await P.tab(p, 'mas'); await p.click('.mas-btn[data-tab="guia"]'); ok('Se abre desde «Lo tuyo»', await ev(() => tab === 'guia'));
  await P.tab(p, 'finde'); await p.click('[data-guno]'); await p.reload(); await p.waitForTimeout(900); ok('La invitación cerrada no vuelve', await p.locator('.gu-inv').count() === 0);
  await ev(() => ir('guia')); await p.click('[data-guia="vuelta"]'); await p.keyboard.press('Escape'); ok('Escape la cierra', await p.locator('.gu-tira').count() === 0);
  const u = p.url().split('#')[0]; await p.goto('about:blank'); await p.goto(u + '#guia'); await p.waitForTimeout(1500); ok('El enlace #guia la abre', await ev(() => tab === 'guia'));
  await ev(() => localStorage.clear()); await p.goto('about:blank'); await p.goto(u); await p.waitForTimeout(1200); await p.click('[data-bienvenida="saltar"]'); await P.captura(p, 'guia_bienvenida'); await p.click('.bv [data-gumini]'); ok('Desde la bienvenida', await p.locator('.gmi').count() === 1 && await p.locator('.bv').count() === 0);
  await P.conGrupo(p); await ev(() => { empezarGuia('grupo'); guIr(3); }); await p.waitForTimeout(500); ok('Con grupo, señala «Invitar»', await ev(() => guDestino() && guDestino().dataset.nube === 'compartir'));
  ok('Dudas sin errores', !errores.length, errores); await cerrar();
}
Promise.all([recorridos(412, 800, 'light', 'compacta', true), recorridos(360, 640, 'dark', 'grande', false), minis(412, 800, 'light', 'compacta', true), minis(360, 640, 'dark', 'grande', false), salidas(), dudas()]).then(() => process.exit(), e => { console.error('❌ Error', e.message); process.exit(1); });
