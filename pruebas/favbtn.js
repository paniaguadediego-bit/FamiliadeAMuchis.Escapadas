// v143: 💛 en la cabecera filtra Planes (rueda), Eventos, ¡Nuevo! y Teatro por favoritos.
const P = require('./comun');
(async () => {
  const { p, errores, cerrar } = await P.abrir({ dispositivo: 'Desktop Chrome' });
  const vis = () => p.evaluate(() => !document.getElementById('favbtn').hidden);
  console.log('Sin botón «Solo mis favoritos» en la lista:', await p.evaluate(() => !document.body.innerText.includes('Solo mis favoritos')));
  await P.tab(p, 'mapa'); console.log('Oculto en Mapa:', !(await vis()));
  await P.tab(p, 'eventos'); console.log('Visible en Eventos:', await vis());
  const total = await p.evaluate(() => document.querySelector('.cuenta-lista').textContent.match(/\d+/)[0]);
  await p.evaluate(() => { save('esc.favmunis', ['Adeje']); FAV = null; render(); });
  await p.click('#favbtn'); await p.waitForTimeout(300);
  const fav = await p.evaluate(() => ({ n: document.querySelector('.cuenta-lista').textContent.match(/\d+/)[0], on: favbtn.getAttribute('aria-pressed'), ic: favbtn.textContent, tip: favbtn.dataset.tip, op: getComputedStyle(favbtn, '::after').opacity }));
  console.log('Eventos total', total, '→ favoritos', fav.n, JSON.stringify(fav));
  await P.captura(p, 'favbtn_eventos');
  await P.tab(p, 'finde'); console.log('Visible en Planes:', await vis());
  const tar = await p.evaluate(() => document.querySelectorAll('.ev-tarjeta').length);
  await p.click('#favbtn'); await p.waitForTimeout(300);
  const tar2 = await p.evaluate(() => document.querySelectorAll('.ev-tarjeta').length);
  console.log('Tarjetas rueda con 💛 activo', tar, '→ sin filtro', tar2);
  await p.hover('#favbtn'); await p.waitForTimeout(250);
  console.log('Tooltip al pasar el ratón:', await p.evaluate(() => getComputedStyle(favbtn, '::after').opacity === '1'));
  await P.captura(p, 'favbtn_planes');
  await p.evaluate(() => { ir('teatro'); }); await p.waitForTimeout(300); console.log('Visible en Teatro:', await vis());
  await p.evaluate(() => { ir('cine'); }); await p.waitForTimeout(300); console.log('Oculto en Cine:', !(await vis()));
  console.log('Errores de página:', errores.length ? errores.join('|') : 'ninguno');
  await cerrar();
})();
