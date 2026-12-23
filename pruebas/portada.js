// v154: portada «de un vistazo»: foto que abre su ficha, tiempo de tu zona, botones que dicen la verdad y palabra canaria. Uso: node pruebas/portada.js
const { abrir, conGrupo, tab, ok, captura } = require('./comun');
(async () => {
  for (const sencillo of [true, false]) {
    const m = sencillo ? 'sencillo: ' : 'completo: ', { p, errores, cerrar } = await abrir({ sencillo }); p.setDefaultTimeout(6000);
    await p.waitForFunction(() => AGENDAS_LISTAS && Object.keys(FOTOS).length); await tab(p, 'grupo'); await tab(p, 'finde'); await p.waitForTimeout(500);
    ok(m + 'tres botones; sin grupo, el tercero lleva a Grupo', await p.locator('.portada-bot button').count() === 3 && await p.locator('.portada-bot [data-tab="grupo"]').count() === 1);
    ok(m + 'el tiempo, de Santa Cruz si no hay favoritos', /Santa Cruz/.test(await p.textContent('.portada-t').catch(() => '')));
    await p.evaluate(() => { save('esc.favmunis', ['La Orotava']); FAV = null; render(); }); ok(m + 'y de tu municipio favorito si lo hay', /La Orotava/.test(await p.textContent('.portada-t')));
    await conGrupo(p); await tab(p, 'finde'); await captura(p, 'portada_' + (sencillo ? 's' : 'c'));
    ok(m + 'nada se corta ni se sale', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('.portada-bot button')].every(b => b.scrollHeight <= b.clientHeight + 1)));
    if (sencillo && !(await p.evaluate(() => nuevo()))) { const r = await p.evaluate(() => ({ rueda: document.querySelector('.pl-findes').getBoundingClientRect().bottom, tabs: document.querySelector('#tabs').getBoundingClientRect().top })); ok(m + 'la rueda cabe sin desplazar', r.rueda <= r.tabs + 2, r); }
    for (const v of ['hoy', 'finde']) { const n = +(await p.textContent(`[data-pverev="${v}"] b`)); await p.click(`[data-pverev="${v}"]`); await p.waitForTimeout(400);
      const en = await p.evaluate(() => [tab, evVer, +((document.querySelector('.sem-cab small, .ct-cab small') || {}).textContent || '0').split(' ')[0]]);
      ok(m + v + ': abre Eventos con lo que decía el botón', en[0] === 'eventos' && (!sencillo || (en[1] === v && en[2] === n)), [n, en]); await tab(p, 'finde'); await p.waitForTimeout(200); }
    await p.click('[data-plan="abrir"][data-carrusel]'); ok(m + 'sin planes, «Proponer» abre el formulario', await p.locator('#pl-destino').isVisible()); await p.click('[data-plan="cerrar"]');
    await p.evaluate(() => { __store.planes = { x: { isla: 'tenerife', hasta: '', nota: '', propone: 'u2', apuntados: ['u2'], sitioId: '', destino: 'Asadero con un nombre larguísimo en Las Raíces', fecha: masDias(hoyISO(), 1) } }; __emit('planes'); }); await p.waitForTimeout(500);
    ok(m + 'próximo plan: cuándo y cuál', /Mañana.*Asadero/.test((await p.textContent('.portada-bot [data-verplan]')).replace(/\s+/g, ' ')));
    await p.click('.portada-bot [data-verplan]'); ok(m + 'y abre su ventana', await p.locator('.plan-hoja').isVisible()); await p.click('.plan-x');
    await p.click('[data-palabra]'); ok(m + 'la palabra canaria se despliega, con su fuente', await p.locator('.palabra-def a').isVisible()); await p.click('[data-palabra]'); ok(m + 'y se pliega', !(await p.locator('.palabra-def').count()));
    const id = await p.getAttribute('.pf-ir', 'data-irficha'); ok(m + 'el nombre es el de la foto que se ve', await p.evaluate(id => sitio(id).nombre === document.querySelector('[data-pfnom]').textContent && document.querySelector('.pf.on').dataset.pf === id, id));
    await p.click('.pf-ir', { position: { x: 200, y: 75 } }); await p.waitForTimeout(500); ok(m + 'tocar la foto abre su ficha', await p.evaluate(id => tab === 'sitios' && document.getElementById('f-' + id).open, id));
    ok(m + 'sin errores: ' + errores, !errores.length); await cerrar();
  }
  process.exit();
})().catch(e => { console.error('Error', e.message); process.exit(1); });
