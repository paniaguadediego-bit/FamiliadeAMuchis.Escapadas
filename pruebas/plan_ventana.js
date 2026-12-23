// v152: en sencillo, tocar un plan de la rueda abre su ventana: votar, comentar, apuntarse y cancelar.
const { abrir, conGrupo, tab, ok, captura } = require('./comun');
(async () => {
  for (const sencillo of [true, false]) {
    const m = sencillo ? 'sencillo: ' : 'completo: ', { p, errores, cerrar } = await abrir({ sencillo }); p.setDefaultTimeout(6000);
    await p.waitForFunction(() => AGENDAS_LISTAS); await conGrupo(p);
    const s = await p.evaluate(() => { __store.planes = __store.planes || {}; const s = rangoRueda(0)[1], d = masDias(s, 1), b = { isla: 'tenerife', hasta: '', nota: '', sitioId: '' };
      __store.planes.libre = { ...b, destino: 'Comida en casa de Leo', fecha: s, opciones: [s, d], votos: { u2: [s] }, propone: 'u3', apuntados: ['u3'] };
      __store.planes.mio = { ...b, sitioId: 'teide', destino: '', fecha: s, nota: 'Llevad abrigo', propone: 'u1', apuntados: ['u1'] }; __emit('planes'); return s; });
    await tab(p, 'finde'); await p.waitForTimeout(600);
    const N = await p.evaluate(() => nuevo());
    ok(m + (N ? 'los dos planes, en su día de la agenda' : 'la rueda empieza por el primer plan'), N ? await p.locator(`[data-agdia="${s}"] .ag-plan`).count() === 2 : await p.evaluate(() => document.querySelector('.rueda').children[0].classList.contains('en-centro')));
    const abre = async t => { if (N) { await p.locator('.ag-plan-t', { hasText: t }).first().click(); await p.waitForTimeout(400); return; } const x = p.locator('.finde-pag').first().locator('.t-plan', { hasText: t }); if (!(await x.evaluate(e => e.classList.contains('en-centro')))) { await x.locator('.ev-ban').click(); await p.waitForTimeout(700); } await x.locator('.ev-ban').click(); await p.waitForTimeout(400); };
    await abre('Comida en casa'); ok(m + 'un plan libre se abre', await p.locator('.plan-hoja', { hasText: 'Comida en casa de Leo' }).count() === 1);
    await captura(p, 'plan_ventana_' + (sencillo ? 's' : 'c'));
    await p.click(`.plan-hoja [data-plan="votar"][data-f="${s}"]`); await p.waitForTimeout(400);
    ok(m + 'se vota y se ve', await p.evaluate(s => __store.planes.libre.votos.u1.includes(s) && document.querySelector('.plan-hoja [data-plan="votar"]').getAttribute('aria-pressed') === 'true', s));
    await p.fill('.plan-hoja #cm-libre', 'Llevo el p'); await p.evaluate(() => { __store.planes.libre.apuntados.push('u2'); __emit('planes'); }); await p.waitForTimeout(500);
    ok(m + 'si alguien se apunta mientras escribes, no se pierde', await p.inputValue('.plan-hoja #cm-libre') === 'Llevo el p');
    await p.fill('.plan-hoja #cm-libre', 'Llevo el postre'); await p.click('.plan-hoja [data-plan="comentar"]'); await p.waitForTimeout(700);
    ok(m + 'el comentario sale, una sola vez', await p.locator('.plan-hoja .coment-m', { hasText: 'Llevo el postre' }).count() === 1 && await p.evaluate(() => Object.keys(__store.comentarios).length) === 1);
    await p.click('.plan-hoja [data-plan="si"]'); await p.waitForTimeout(400); ok(m + 'apuntarse', await p.evaluate(() => __store.planes.libre.apuntados.includes('u1')));
    ok(m + 'no se sale de lado', await p.evaluate(() => { const h = document.querySelector('.plan-hoja'); return h.scrollWidth <= h.clientWidth; }));
    await p.click('.plan-x'); ok(m + 'se cierra con ✕', !(await p.locator('.plan-capa').count()) && !(await p.evaluate(() => document.body.classList.contains('con-capa'))));
    await abre('Teide'); await p.keyboard.press('Escape'); ok(m + 'y con Escape', !(await p.locator('.plan-capa').count()));
    await abre('Teide'); await p.click('.plan-hoja [data-plan="cancelar"]'); await p.click('[data-cf="si"]'); await p.waitForTimeout(500);
    ok(m + 'cancelar el tuyo cierra la ventana', !(await p.locator('.plan-capa').count()) && await p.evaluate(() => !__store.planes.mio));
    ok(m + 'sin errores: ' + errores, !errores.length); await cerrar();
  }
  process.exit();
})().catch(e => { console.error('Error', e.message); process.exit(1); });
