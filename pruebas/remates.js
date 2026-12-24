// v151: remates visuales que se colaron (captura del usuario): esquinas, bordes y textos cortados.
const { abrir, conGrupo, tab, ok } = require('./comun');
(async () => {
  const { p, errores, cerrar } = await abrir();
  await p.waitForFunction(() => AGENDAS_LISTAS); await conGrupo(p);
  await tab(p, 'explorar'); await p.waitForTimeout(300);
  ok('la flecha del municipio no pisa el contador', await p.evaluate(() => { const b = document.querySelector('.muni > summary.banner'), a = getComputedStyle(b, '::after'), r = b.getBoundingClientRect(); return b.querySelector('.n').getBoundingClientRect().right <= r.right - parseFloat(a.right) - parseFloat(a.width); }));
  ok('sin errores: ' + errores, !errores.length); await cerrar();
  process.exit();
})();
