// (v206) Lo que llega del grupo o se pega con forma rara no ejecuta nada ni rompe la pantalla. Uso: node pruebas/datos_raros.js
const { abrir, conGrupo, tab, ok } = require('./comun');
(async () => {
  const { p, errores, cerrar } = await abrir(); await conGrupo(p); await tab(p, 'finde');
  const pon = (opciones, votos) => p.evaluate(async ([o, v]) => {
    const d = masDias(hoyISO(), 3), x = o.map(f => f === 'D' ? d : f === 'E' ? masDias(d, 1) : f);
    (__store.planes = __store.planes || {}).z1 = { sitioId: '', destino: 'Prueba', fecha: d, nota: '', propone: 'u1', apuntados: ['u2'], opciones: x, votos: v };
    __emit('planes'); await new Promise(r => setTimeout(r, 400)); planVisto = 'z1'; pintarPlanVisto(); await new Promise(r => setTimeout(r, 200));
    return { pwn: !!window.__pwn, votos: document.querySelectorAll('.plan-hoja .voto').length, img: document.querySelectorAll('.plan-hoja img[src="x"]').length };
  }, [opciones, votos]);
  const malo = 'zz"><img src=x onerror="window.__pwn=1">';
  const a = await pon(['D', 'E', malo], {}); ok('una fecha con código no se pinta ni se ejecuta; las buenas, sí', !a.pwn && !a.img && a.votos === 2, a);
  const b = await pon(['D', 'E'], { u2: 5, u3: null }); ok('un voto que no es una lista no rompe la ventana', b.votos === 2, b);
  const c = await pon(['D', malo], {}); ok('con una sola fecha buena no hay votación', !c.pwn && c.votos === 0, c);
  const u = await p.evaluate(() => ['bar 50% dto', '50% https://www.google.com/maps/@28.41,-16.54,17z', 'https://www.google.com/maps?q=28.41%2C-16.54', '100% ?q=28.41%2C-16.54'].map(t => { try { return String(coordsDeTexto(t)); } catch (e) { return e.message; } }));
  ok('pegar una ubicación con «%» suelto', JSON.stringify(u) === JSON.stringify(['null', '28.41,-16.54', '28.41,-16.54', '28.41,-16.54']), u);
  ok('sin errores: ' + errores, !errores.length);
  await cerrar();
})();
