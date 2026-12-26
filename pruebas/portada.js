// v154: portada «de un vistazo»: foto que abre su ficha, tiempo de tu zona, botones que dicen la verdad y palabra canaria. Uso: node pruebas/portada.js
const { abrir, conGrupo, tab, ok, captura } = require('./comun');
(async () => {
  const { p, errores, cerrar } = await abrir(); p.setDefaultTimeout(6000);
  await p.waitForFunction(() => AGENDAS_LISTAS && Object.keys(FOTOS).length); await tab(p, 'grupo'); await tab(p, 'finde'); await p.waitForTimeout(500);
  ok('tres botones; sin grupo, el tercero lleva a Grupo', await p.locator('.portada-bot button').count() === 3 && await p.locator('.portada-bot [data-tab="grupo"]').count() === 1);
  ok('el tiempo, de Santa Cruz si no hay favoritos', /Santa Cruz/.test(await p.textContent('.portada-t').catch(() => '')));
  await p.evaluate(() => { save('esc.favmunis', ['La Orotava']); FAV = null; render(); }); ok('y de tu municipio favorito si lo hay', /La Orotava/.test(await p.textContent('.portada-t')));
  await conGrupo(p); await tab(p, 'finde'); await captura(p, 'portada_');
  ok('nada se corta ni se sale', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('.portada-bot button')].every(b => b.scrollHeight <= b.clientHeight + 1)));
  for (const v of ['hoy', 'finde']) { const n = +(await p.textContent(`[data-pverev="${v}"] b`)); await p.click(`[data-pverev="${v}"]`); await p.waitForTimeout(400);
    const en = await p.evaluate(() => [tab, evVer, +((document.querySelector('.ct-cab small') || {}).textContent || '0').split(' ')[0]]);
    ok(v + ': abre Eventos con lo que decía el botón', en[0] === 'eventos' && en[1] === v && en[2] === n, [n, en]); await tab(p, 'finde'); await p.waitForTimeout(200); }
  await p.click('[data-plan="abrir"][data-carrusel]'); ok('sin planes, «Proponer» abre el formulario', await p.locator('#pl-destino').isVisible()); await p.click('[data-plan="cerrar"]');
  await p.evaluate(() => { __store.planes = { x: { isla: 'tenerife', hasta: '', nota: '', propone: 'u2', apuntados: ['u2'], sitioId: '', destino: 'Asadero con un nombre larguísimo en Las Raíces', fecha: masDias(hoyISO(), 1) } }; __emit('planes'); }); await p.waitForTimeout(500);
  ok('próximo plan: cuándo y cuál', /Mañana.*Asadero/.test((await p.textContent('.portada-bot [data-verplan]')).replace(/\s+/g, ' ')));
  await p.click('.portada-bot [data-verplan]'); ok('y abre su ventana', await p.locator('.plan-hoja').isVisible()); await p.click('.plan-x');
  ok('la palabra canaria, debajo del tiempo y el festivo y encima de la foto (v187)', await p.evaluate(() => { const r = q => document.querySelector(q).getBoundingClientRect(), w = r('.palabra-c'); return w.top >= r('.pch').bottom && w.top - r('.pch').bottom < 20 && w.bottom <= r('.pn').top; }));
  await p.click('[data-palabra]'); ok('la palabra canaria se despliega, con su fuente', await p.locator('.palabra-def a').isVisible()); await p.click('[data-palabra]'); ok('y se pliega', !(await p.locator('.palabra-def').count()));
  const id = await p.getAttribute('.pf-ir', 'data-irficha'); ok('el nombre es el de la foto que se ve', await p.evaluate(id => sitio(id).nombre === document.querySelector('[data-pfnom]').textContent && document.querySelector('.pf.on').dataset.pf === id, id));
  await p.click('.pf-ir', { position: { x: 200, y: 75 } }); await p.waitForTimeout(500); ok('tocar la foto abre su ficha', await p.evaluate(id => tab === 'sitios' && document.getElementById('f-' + id).open, id));
  ok('sin errores: ' + errores, !errores.length); await cerrar();
  process.exit();
})().catch(e => { console.error('Error', e.message); process.exit(1); });
