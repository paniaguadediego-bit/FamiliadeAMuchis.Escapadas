// (v209) Se borran del móvil las fotos de eventos pasados, y nada más. Uso: node pruebas/limpiar_minis.js
const { ok, abrir } = require('./comun');
(async () => {
  const { p, errores, cerrar } = await abrir(); await p.waitForFunction(() => AGENDAS_LISTAS && MINIS.size);
  const r = await p.evaluate(async () => {
    const T = 'https://www.webtenerife.com/-/media/', e = AGENDAS.tenerife.eventos[0], viva = 'fotos/ev/' + miniNombre([...MINIS][0]) + '.webp'; e.foto = T + 'viva ñ.jpg?w=1200';
    const no = ['fotos/ev/ag-pasado-de-prueba.webp', T + 'pasada.jpg'], si = [viva, e.foto, 'https://thumb.wikimedia.org/x/teide.jpg', 'https://upload.wikimedia.org/x/anaga.jpg'];
    const c = await caches.open('escapadas-fotos'), m = await caches.open('escapadas-mapa'); for (const u of [...no, ...si]) await c.put(u, new Response('x')); await m.put('https://tile.openstreetmap.org/9/1/1.png', new Response('x'));
    const hay = async l => (await Promise.all(l.map(u => c.match(u)))).filter(Boolean).length;
    const minis = MINIS; MINIS = new Set(); const sin = await limpiarMinis(), a = await hay(no); MINIS = minis;
    const ag = AGENDAS.tenerife; AGENDAS.tenerife = null; const sin2 = await limpiarMinis(); AGENDAS.tenerife = ag;
    const n = await limpiarMinis(); return { sin, sin2, a, n, no: await hay(no), si: await hay(si), mapa: (await m.keys()).length, otra: await limpiarMinis() };
  });
  ok('sin las listas no borra nada', r.sin === 0 && r.sin2 === 0 && r.a === 2, r);
  ok('borra las de eventos pasados', r.n === 2 && r.no === 0, r);
  ok('conserva las de eventos vivos, las de los sitios y el mapa', r.si === 4 && r.mapa === 1, r);
  ok('la segunda vez no queda nada', r.otra === 0, r);
  ok('sin errores', !errores.length, errores); await cerrar();
})().catch(e => { console.error('❌ Error', e.message); process.exit(1); });
