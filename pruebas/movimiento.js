const { abrir, conGrupo, tab, ok } = require('./comun');
(async () => {
  const { p, errores, cerrar } = await abrir();
  await p.waitForFunction(() => AGENDAS_LISTAS && MINIS.size && Object.keys(FOTOS).length); await tab(p, 'eventos'); await p.waitForTimeout(600);
  const f = await p.evaluate(() => { const ev = SITIOS.filter(s => s.tipo === 'evento'), sin = ev.filter(s => !fotoSrc(s.id, true) || !fotoSrc(s.id)).map(s => s.id), de = ev.filter(s => !fotoPropia(s.id));
    return { n: ev.length, sin, prestadas: de.length, dicho: de.every(s => { const a = apoyoDe(s); return !a.de || fotoCredito(s.id).includes('Foto de'); }), grandes: ev.filter(s => fotoSrc(s.id, true) && !/^fotos\/ev|330px|^icons|wikimedia/.test(fotoSrc(s.id, true)) && !FOTOS[s.id]).length }; });
  console.log('Eventos:', f.n, '| con foto de su sitio:', f.prestadas);
  ok('ningún evento sin foto', !f.sin.length, f.sin.slice(0, 5)); ok('la foto prestada dice de dónde es', f.dicho); ok('en las listas, solo miniaturas', !f.grandes, f.grandes);
  const cola = await p.evaluate(() => { const s = SITIOS.find(s => FOTOS_AG[s.id] && apoyoDe(s).de), d = document.createElement('div'); d.innerHTML = `<div class="ficha-foto">${fotoImg(s.id)}${fotoCredito(s.id)}</div>`; const i = d.querySelector('img'); fotoFalla(i); return { src: i.src === apoyoDe(s).src, cr: d.querySelector('.credito').textContent }; });
  ok('si la del evento no carga, la del sitio (y lo dice)', cola.src && /Foto de/.test(cola.cr), cola);
  ok('nada se sale de lado', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  // Desplazar deprisa no deja nada invisible.
  await p.evaluate(() => { for (let y = 0; y < 6000; y += 700) scrollTo(0, y); }); await p.waitForTimeout(700);
  ok('tras desplazar, todas las fichas visibles', await p.evaluate(() => [...document.querySelectorAll('.ficha')].every(x => getComputedStyle(x).opacity === '1' && getComputedStyle(x).transform === 'none')));
  // Grupo: un evento se propone para su día.
  await conGrupo(p); await tab(p, 'eventos'); await p.evaluate(() => { evVer = proximoSabado(); if (evVer === hoyISO()) evVer = isoMas(evVer, 1); render(); });
  const e = await p.evaluate(() => { const f = [...document.querySelectorAll('.cartelera .ficha')].map(x => x.dataset.ficha).filter(id => { const v = proximaVez(sitio(id)); return v[0] === v[1] && v[0] > hoyISO(); }); const id = f[Math.min(3, f.length - 1)]; planForm = { sitioId: id }; abiertas.add(id); render(); return { id, dia: proximaVez(sitio(id))[0] }; });
  ok('proponer un evento: su día, sin votar otros', await p.inputValue('#pl-fecha') === e.dia && !(await p.locator('.pl-votar, #pl-hasta').count()), e);
  await p.click('[data-plan="crear"]'); ok('saltan los iconos', await p.locator('.salta').count() > 0); await p.waitForTimeout(1000); ok('y se van', !(await p.locator('.salta').count()));
  await tab(p, 'grupo'); ok('en Grupo, los planes antes del pasaporte', await p.evaluate(() => { const a = document.querySelector('#view .ag-plan'), b = [...document.querySelectorAll('#view h2')].find(h => /Pasaporte/.test(h.textContent)); return !!a && !!b && a.getBoundingClientRect().top < b.getBoundingClientRect().top; }));
  // Quieto si el móvil lo pide.
  await p.emulateMedia({ reducedMotion: 'reduce' }); await tab(p, 'eventos'); await p.evaluate(() => { document.querySelectorAll('.salta').forEach(s => s.remove()); saltar(100, 100, '✅'); });
  ok('con «reducir movimiento», no salta nada', !(await p.locator('.salta').count()));
  ok('sin errores: ' + errores, !errores.length); await cerrar(); process.exit();
})();
