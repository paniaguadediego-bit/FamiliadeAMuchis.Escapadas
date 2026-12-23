// v151: remates visuales que se colaron (captura del usuario): esquinas, bordes y textos cortados.
const { abrir, conGrupo, tab, ok } = require('./comun');
(async () => {
  for (const sencillo of [true, false]) {
    const m = sencillo ? 'sencillo: ' : 'completo: ', { p, errores, cerrar } = await abrir({ sencillo });
    await p.waitForFunction(() => AGENDAS_LISTAS); await conGrupo(p);
    await tab(p, 'finde'); await p.waitForTimeout(500);
    const g = await p.evaluate(() => { const a = document.querySelector('.rueda-asa'); return a ? a.closest('.findes-pager').getBoundingClientRect().bottom - a.getBoundingClientRect().bottom : 0; });
    ok(m + '«gira aquí» entero', g >= 0, g);
    await tab(p, 'eventos'); await p.waitForTimeout(400);
    if (!(await p.evaluate(() => nuevo() && sencillo()))) { // la cartelera no tiene franjas de semana
    const f = await p.evaluate(() => { const c = document.querySelector('details.ev-sem[open] > summary, section.ev-sem > .sem-cab'), s = getComputedStyle(c), b = getComputedStyle(c, '::before');
      return { abajo: s.borderBottomLeftRadius, origen: s.backgroundOrigin.split(',')[0], tapa: b.backgroundImage.includes('radial'), n: (x => x ? getComputedStyle(x).borderTopLeftRadius : '14px')(document.querySelector('.nuevo-ban')) }; });
    ok(m + 'la línea de la semana sale de su franja y no asoma por las esquinas', f.abajo === '0px' && f.tapa, f); ok(m + 'sin raya en el borde derecho', f.origen === 'border-box', f); ok(m + '«¡Nuevo!» con esquinas redondas', f.n === '14px', f); }
    await tab(p, 'explorar'); await p.waitForTimeout(300);
    ok(m + 'la flecha del municipio no pisa el contador', await p.evaluate(() => { const b = document.querySelector('.muni > summary.banner'), a = getComputedStyle(b, '::after'), r = b.getBoundingClientRect(); return b.querySelector('.n').getBoundingClientRect().right <= r.right - parseFloat(a.right) - parseFloat(a.width); }));
    ok(m + 'sin errores: ' + errores, !errores.length); await cerrar();
  }
  process.exit();
})();
