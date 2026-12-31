// v162: cartelera de Eventos (días, abrir, marcar, cerca de mí), contraste en claro y oscuro, y un solo diseño (v170).
const { abrir, conGrupo, tab, ok } = require('./comun');
(async () => {
  const { p, errores, cerrar } = await abrir(); p.setDefaultTimeout(8000); await p.waitForFunction(() => AGENDAS_LISTAS);
  const ev = (f, x) => p.evaluate(f, x), pausa = () => p.waitForTimeout(350);
  ok('un solo diseño y un solo modo: sin interruptores, aunque el móvil guardara los de antes', await ev(() => { ['nuevo', 'sencillo'].forEach(k => localStorage.setItem('esc.' + k, 'false')); return true; }) && (await p.reload(), await p.waitForFunction(() => typeof AGENDAS_LISTAS !== 'undefined' && AGENDAS_LISTAS), await ev(() => { ir('mas'); return document.documentElement.dataset.nuevo === '1' && localStorage.getItem('esc.nuevo') === null && localStorage.getItem('esc.sencillo') === null && !document.querySelector('[role="switch"]'); })));
  await tab(p, 'eventos');
  ok('iconos dibujados en la barra, con su nombre', await ev(() => [...document.querySelectorAll('#tabs button')].every(b => b.querySelector('svg.ic-n') && b.textContent.trim())));
  ok('sale la cartelera de hoy', await p.locator('.cartelera .ficha.ct').count() > 0 && await ev(() => document.querySelector('.tira-dias .on').dataset.evdia === hoyISO()));
  // Cada día enseña justo lo suyo, lo mismo que daría la lista de siempre.
  const dias = await ev(() => [...document.querySelectorAll('.tira-dias [data-evdia]')].map(b => b.dataset.evdia)), mal = [];
  for (const d of dias) { await p.click(`.tira-dias [data-evdia="${d}"]`); await p.waitForTimeout(120);
    const r = await ev(d => { const v = [...document.querySelectorAll('.cartelera .ficha')].filter(f => !f.closest('.sem-sigue')).map(f => f.dataset.ficha), t = eventosEntre(d, d).filter(([s, f]) => !CULTURA.includes(catDe(s)) && !sigueAbierto(f, d)).map(([s]) => s.id); return v.length === t.length && t.every(x => v.includes(x)); }, d); if (!r) mal.push(d); }
  ok(`los ${dias.length} días enseñan lo suyo`, !mal.length, mal);
  ok('el día elegido se ve en la tira', await ev(() => { const t = document.querySelector('.tira-dias'), b = t.querySelector('.on').getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth + 1; }));
  await p.click('.ct-cab [data-evdia="finde"]'); await pausa(); ok('todo el finde, por días', await p.locator('h3.ct-dia').count() >= 2 && /finde/.test(await p.textContent('.ct-cab h2')));
  await p.click('.ct-cab [data-evdia="finde"]'); await pausa(); ok('otro toque: vuelve a hoy', await ev(() => diaCartel() === hoyISO()));
  // Abrir un cartel de la columna derecha: a todo el ancho y sin saltar.
  await p.click(`.tira-dias [data-evdia="${await ev(() => proximoSabado())}"]`); await pausa();
  const c = p.locator('.cartelera .ficha.ct').nth(2), id = await c.getAttribute('data-ficha'); await c.scrollIntoViewIfNeeded(); await pausa(); const y = (await c.boundingBox()).y;
  await c.locator('summary').click(); await p.waitForTimeout(900); const a = await p.locator(`[id="f-${id}"]`).boundingBox(), ancho = await ev(() => document.querySelector('.cartelera').offsetWidth);
  ok('se abre a todo el ancho y en su sitio', Math.abs(a.width - ancho) < 2 && Math.abs(a.y - y) < 6, [a, y]);
  await p.locator(`[id="f-${id}"] [data-est="quiero"]`).click(); await pausa(); ok('se marca igual y sigue siendo cartel', await ev(id => marca(id).estado === 'quiero' && document.getElementById('f-' + id).matches('.ct[open]'), id));
  // Un evento de otro día abierto por enlace o buscador sale arriba.
  const otro = await ev(() => { const h = new Set(eventosEntre(hoyISO(), hoyISO()).map(([s]) => s.id)), x = eventosEntre(isoMas(hoyISO(), 2), isoMas(hoyISO(), 40)).find(([s]) => !h.has(s.id) && !CULTURA.includes(catDe(s)))[0].id; evVer = ''; return x; });
  await ev(id => { evFoco = id; abiertas.add(id); ir('eventos'); evFoco = id; render(); }, otro); await pausa(); ok('el abierto por enlace, arriba', await p.locator(`.ev-foco [id="f-${otro}"]`).count() === 1);
  await ev(() => { save('esc.favareas', ['metro']); FAV = null; ir('eventos'); }); await pausa(); ok('el 💛 también filtra', await ev(() => [...document.querySelectorAll('.cartelera .ficha')].every(f => esFav(sitio(f.dataset.ficha))))); await ev(() => { save('esc.favareas', []); FAV = null; render(); });
  // Contraste de los carteles y de los textos, en claro y oscuro.
  for (const t of ['light', 'dark']) { const r = await ev(t => { save('esc.theme', t); applyTheme(); render(); const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      const rgb = c => { cv.fillStyle = '#000'; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data].slice(0, 3); }, lum = c => rgb(c).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [.2126, .7152, .0722][i], 0);
      const con = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); }, S = e => getComputedStyle(e), raiz = S(document.documentElement), v = k => raiz.getPropertyValue(k).trim(), mal = [];
      document.querySelectorAll('.ficha.ct > summary, .tira-dias button, .ct-cab button').forEach(e => { if (con(S(e).color, S(e).backgroundColor) < 4.5) mal.push(e.className || e.parentElement.className); });
      for (const [a, b] of [['--fg', '--bg'], ['--muted', '--bg'], ['--muted', '--card'], ['--pri', '--bg'], ['--pri', '--card'], ['--pri-fg', '--pri'], ['--fg', '--pastilla'], ['--quiero', '--card'], ['--fuimos', '--card']]) if (con(v(a), v(b)) < 4.5) mal.push(a + ' en ' + b);
      return mal; }, t); ok('contraste en ' + (t === 'light' ? 'claro' : 'oscuro'), !r.length, r); }
  await conGrupo(p); for (const v of ['finde', 'sitios', 'mapa', 'eventos', 'grupo', 'mas', 'teatro', 'cine', 'tiempo']) { await ev(v => ir(v), v); await p.waitForTimeout(150); ok(v + ': no se sale de ancho', await ev(() => document.documentElement.scrollWidth <= innerWidth)); }
  // 📍 Cerca de mí: sin permiso se apaga sola; con él, solo lo que está a menos de 15 km.
  await ev(() => { NUBE.grupo = null; save('esc.favareas', []); FAV = null; ponerCats(catsEventos()); evVer = 'finde'; ir('eventos'); }); await pausa(); const n = () => p.locator('.cartelera .ficha').count(), todo = await n();
  await p.click('[data-evcerca]'); await p.waitForTimeout(600); ok('sin ubicación se apaga sola', await ev(() => !evCerca) && await n() === todo);
  await p.context().grantPermissions(['geolocation']); await p.context().setGeolocation({ latitude: 28.366, longitude: -16.723 }); // Icod
  await p.click('[data-evcerca]'); await p.waitForFunction(() => casa()); await pausa(); ok('Cerca de mí: solo a menos de 15 km', await n() < todo && await ev(() => [...document.querySelectorAll('.cartelera .ficha')].every(f => distCasa(sitio(f.dataset.ficha)) <= 15)), [await n(), todo]);
  ok('sin errores: ' + errores, !errores.length); await cerrar();
})().catch(e => { console.error('❌ Error', e.message); process.exit(1); });
