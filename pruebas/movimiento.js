// v150: todo evento con foto (o la de su sitio, dicho), carteles que pasan solos, planes del grupo a la vista y movimiento.
const { abrir, conGrupo, tab, ok } = require('./comun');
(async () => {
  const { p, errores, cerrar } = await abrir({ sencillo: true, diseno: false }) /* piezas del diseño de antes */;
  await p.waitForFunction(() => AGENDAS_LISTAS && MINIS.size && Object.keys(FOTOS).length); await tab(p, 'eventos'); await p.waitForTimeout(600);
  const f = await p.evaluate(() => { const ev = SITIOS.filter(s => s.tipo === 'evento'), sin = ev.filter(s => !fotoSrc(s.id, true) || !fotoSrc(s.id)).map(s => s.id), de = ev.filter(s => !fotoPropia(s.id));
    return { n: ev.length, sin, prestadas: de.length, dicho: de.every(s => { const a = apoyoDe(s); return !a.de || fotoCredito(s.id).includes('Foto de'); }), grandes: ev.filter(s => fotoSrc(s.id, true) && !/^fotos\/ev|330px|^icons|wikimedia/.test(fotoSrc(s.id, true)) && !FOTOS[s.id]).length }; });
  console.log('Eventos:', f.n, '| con foto de su sitio:', f.prestadas);
  ok('ningún evento sin foto', !f.sin.length, f.sin.slice(0, 5)); ok('la foto prestada dice de dónde es', f.dicho); ok('en las listas, solo miniaturas', !f.grandes, f.grandes);
  const cola = await p.evaluate(() => { const s = SITIOS.find(s => FOTOS_AG[s.id] && apoyoDe(s).de), d = document.createElement('div'); d.innerHTML = `<div class="ficha-foto">${fotoImg(s.id)}${fotoCredito(s.id)}</div>`; const i = d.querySelector('img'); fotoFalla(i); return { src: i.src === apoyoDe(s).src, cr: d.querySelector('.credito').textContent }; });
  ok('si la del evento no carga, la del sitio (y lo dice)', cola.src && /Foto de/.test(cola.cr), cola);
  const at = await p.$$eval('.ev-atajos button', l => new Set(l.map(b => Math.round(b.getBoundingClientRect().top))).size); ok('los 3 atajos, en una línea', at === 1, at);
  // Carteles
  ok('hay carteles, cada uno con foto', await p.locator('.poster').count() >= 3 && await p.locator('.poster img').count() === await p.locator('.poster').count());
  await p.waitForTimeout(5300); ok('pasan solos', await p.evaluate(() => posterI) === 1);
  await p.evaluate(() => render()); await p.waitForTimeout(200); ok('al repintar siguen donde estaban', await p.evaluate(() => posterI === 1 && document.querySelector('[data-posters]').scrollLeft > 50));
  ok('nada se sale de lado', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  // Desplazar deprisa no deja nada invisible.
  await p.evaluate(() => { for (let y = 0; y < 6000; y += 700) scrollTo(0, y); }); await p.waitForTimeout(700);
  ok('tras desplazar, todas las fichas visibles', await p.evaluate(() => [...document.querySelectorAll('.ficha')].every(x => getComputedStyle(x).opacity === '1' && getComputedStyle(x).transform === 'none')));
  // Grupo: un evento se propone para su día, y el plan se ve el primero.
  await conGrupo(p); await tab(p, 'eventos');
  const e = await p.evaluate(() => { const f = [...document.querySelectorAll('.ev-sem .ficha')].map(x => x.dataset.ficha).filter(id => { const v = proximaVez(sitio(id)); return v[0] === v[1] && v[0] > hoyISO(); }); const id = f[Math.min(3, f.length - 1)]; planForm = { sitioId: id }; abiertas.add(id); render(); return { id, dia: proximaVez(sitio(id))[0] }; });
  ok('proponer un evento: su día, sin votar otros', await p.inputValue('#pl-fecha') === e.dia && !(await p.locator('.pl-votar, #pl-hasta').count()), e);
  await p.click('[data-plan="crear"]'); ok('saltan los iconos', await p.locator('.salta').count() > 0); await p.waitForTimeout(1000); ok('y se van', !(await p.locator('.salta').count()));
  await p.evaluate(() => { __store.planes.z = { sitioId: 'teide', destino: '', isla: 'tenerife', fecha: rangoRueda(0)[1], hasta: '', nota: '', propone: 'u2', apuntados: ['u2'] }; __emit('planes'); });
  await tab(p, 'finde'); ok('en la rueda, los planes los primeros', await p.evaluate(() => document.querySelector('.rueda').children[0].classList.contains('t-plan')));
  await tab(p, 'grupo'); ok('en Grupo, los planes antes del pasaporte', await p.evaluate(() => { const t = document.getElementById('view').innerText; return t.indexOf('a la vista') > 0 && t.indexOf('a la vista') < t.search(/PASAPORTE/i); }));
  // Quieto si el móvil lo pide.
  await p.emulateMedia({ reducedMotion: 'reduce' }); await tab(p, 'eventos'); const i0 = await p.evaluate(() => posterI); await p.waitForTimeout(5000);
  ok('con «reducir movimiento», nada se mueve', await p.evaluate(() => posterI) === i0);
  ok('sin errores: ' + errores, !errores.length); await cerrar(); process.exit();
})();
