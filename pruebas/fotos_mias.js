// v171: tu foto en un sitio: se guarda solo en el móvil, sin datos ocultos, se cambia, se quita y va en la copia. Uso: node pruebas/fotos_mias.js
const P = require('./comun'), { abrir, tab, ok } = P;
(async () => {
  const { p, errores, cerrar } = await abrir(); p.setDefaultTimeout(8000); await p.waitForFunction(() => AGENDAS_LISTAS && Object.keys(FOTOS).length);
  const ev = (f, x) => p.evaluate(f, x), w = t => p.waitForTimeout(t), peticiones = []; p.on('request', r => { if (r.method() !== 'GET') peticiones.push(r.url()); });
  // Una foto de 2400×1600 con datos ocultos (EXIF de mentira con un lugar dentro).
  const foto = color => ev(async color => { const c = document.createElement('canvas'); c.width = 2400; c.height = 1600; const x = c.getContext('2d'); x.fillStyle = color; x.fillRect(0, 0, 2400, 1600); x.fillStyle = '#fff'; x.fillRect(900, 500, 600, 600);
    const b = new Uint8Array(await (await new Promise(r => c.toBlob(r, 'image/jpeg', .9))).arrayBuffer()), t = new TextEncoder().encode('Exif\0\0GPS-DE-MI-CASA'), n = t.length + 2;
    return [...b.slice(0, 2), 0xff, 0xe1, n >> 8, n & 255, ...t, ...b.slice(2)]; }, color).then(a => ({ name: 'IMG_1.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(a) }));
  const abre = id => ev(id => { const b = document.createElement('button'); b.dataset.irficha = id; document.body.append(b); b.click(); b.remove(); }, id).then(() => w(700)), f = id => p.locator('#f-' + id);
  const elige = async (id, archivo) => { const [ch] = await Promise.all([p.waitForEvent('filechooser'), f(id).locator('[data-fotomia]').click()]); await ch.setFiles(archivo); await w(900); };
  const id = await ev(() => SITIOS.find(s => s.tipo === 'playa' && !FOTOS[s.id]).id), con = await ev(() => SITIOS.find(s => s.tipo === 'playa' && FOTOS[s.id]).id);
  await abre(id); ok('un sitio sin foto invita a poner la tuya', await f(id).locator('.foto-hueco').isVisible()); await P.captura(p, 'fotomia_hueco');
  await elige(id, await foto('#0a7ea4'));
  ok('sale en la ficha y dice que es tuya', /^blob:/.test(await f(id).locator('.ficha-foto img').getAttribute('src')) && /Tu foto · solo en este móvil/.test(await f(id).locator('.credito').textContent()));
  ok('y en la fila, en pequeño', await ev(id => { const i = document.querySelector(`#f-${id} summary .mini-foto img`); return !!i && i.src === MIS_FOTOS[id].mini; }, id)); await P.captura(p, 'fotomia_puesta');
  const g = await ev(async id => { const [x] = await conFotos('readonly', a => a.getAll()), t = new TextDecoder('latin1').decode(await x.grande.arrayBuffer()), i = await createImageBitmap(x.grande); return { id: x.id === id, oculto: /Exif|GPS-DE/.test(t), an: i.width, al: i.height, kb: Math.round(x.grande.size / 1024) }; }, id);
  ok('guardada más pequeña y sin datos ocultos', g.id && !g.oculto && g.an === 1280 && g.al === 853, g);
  ok('no sale del móvil: ni marcas ni peticiones', !peticiones.length && !(await ev(() => JSON.stringify({ ...localStorage }).includes('blob:') || /data:image\/jpeg/.test(JSON.stringify({ ...localStorage })))), peticiones);
  await p.reload(); await p.waitForFunction(() => AGENDAS_LISTAS && Object.keys(MIS_FOTOS).length === 1); await abre(id);
  ok('sigue ahí al volver a abrir la app', await ev(id => { const i = document.querySelector(`#f-${id} .ficha-foto img`); return !!i && i.naturalWidth === 1280; }, id));
  // Un archivo que no es una foto: avisa y no toca la que había.
  await elige(id, { name: 'x.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('no soy una foto') }); ok('si no se puede abrir, lo dice', /no se puede abrir/.test(await p.textContent('.confirma'))); await p.locator('.confirma button').last().click(); await w(300);
  ok('y la de antes sigue', await ev(id => !!MIS_FOTOS[id], id));
  // Copia y vuelta.
  const [dl] = await Promise.all([p.waitForEvent('download'), ev(() => { navigator.canShare = undefined; const b = document.createElement('button'); b.dataset.exportar = ''; document.body.append(b); b.click(); b.remove(); })]), copia = require('fs').readFileSync(await dl.path());
  ok('la copia lleva tu foto', !!JSON.parse(copia).fotos[id]);
  // Quitar.
  await f(id).locator('[data-fotoquitar]').click(); await w(200); await p.locator('.confirma button', { hasText: 'Sí, quitar' }).click(); await w(500);
  ok('se quita y vuelve el hueco', await f(id).locator('.foto-hueco').isVisible() && await ev(async () => !(await conFotos('readonly', a => a.getAll())).length));
  await p.setInputFiles('#file', { name: 'c.json', mimeType: 'application/json', buffer: copia }); await w(1000); ok('al importar la copia vuelve', await ev(id => !!MIS_FOTOS[id], id));
  await p.setInputFiles('#file', { name: 'c.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ marcas: {}, fotos: { teide: 'javascript:alert(1)', x: 5, y: 'data:image/svg+xml;base64,PHN2Zz4=' } })) }); await w(500);
  ok('de una copia rara no entra nada que no sea foto', await ev(() => Object.keys(MIS_FOTOS).length === 1));
  // En uno que ya tiene foto: la tuya manda y al quitarla vuelve la otra.
  await abre(con); await elige(con, await foto('#b45309')); ok('con foto de Commons, la tuya va delante', /^blob:/.test(await f(con).locator('.ficha-foto img').getAttribute('src')));
  await f(con).locator('[data-fotoquitar]').click(); await w(200); await p.locator('.confirma button', { hasText: 'Sí, quitar' }).click(); await w(500);
  ok('y al quitarla vuelve la de antes, con su autor', /wikimedia/.test(await f(con).locator('.ficha-foto img').getAttribute('src')) && /Commons/.test(await f(con).locator('.credito').textContent()));
  await ev(() => abrirSec('fotos')); await w(500); ok('Lo tuyo → Fotos las cuenta', /Has puesto 1 foto tuya/.test(await p.textContent('.mas-panel'))); await P.captura(p, 'fotomia_seccion');
  ok('sin errores', !errores.length, errores); await cerrar();
})();
