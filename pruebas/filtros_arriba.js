// v177: las tres vistas de Eventos y Teatro (Estos días, Más adelante por meses, Nuevo), y los paneles de filtros de Eventos y Explorar. Uso: node pruebas/filtros_arriba.js
const P = require('./comun'), { ok } = P;
(async () => { await Promise.all([[412, ''], [360, 'grande']].map(async ([w, letra]) => {
  const { p, errores, cerrar } = await P.abrir(), di = (n, c, d) => ok(`${w}${letra} · ${n}`, c, d), ev = (f, x) => p.evaluate(f, x), toca = async s => { await p.click(s); await p.waitForTimeout(250); }; p.setDefaultTimeout(8000);
  await p.setViewportSize({ width: w, height: 700 }); await p.waitForFunction(() => AGENDAS_LISTAS); await P.conGrupo(p); await ev(l => { document.documentElement.dataset.letra = l; }, letra);
  await ev(() => { const h = hoyISO(), d = n => masDias(h, n);
    const e = (id, nombre, muni, cat, f, g = f) => AGENDA_SITIOS.push({ id, nombre, tipo: 'evento', municipio: muni, lat: 28.4, lon: -16.3, aprox: true, agenda: true, categoria: cat, lugar: 'Sala', desc: 'Prueba', fuente: 'Agenda', url: 'https://x.es/', cuando: { tipo: 'fechas', lista: [[f, g]] }, visto: h });
    e('t-13', 'Concierto del día 13', 'Arona', 'musica', d(13)); e('t-14', 'Concierto del día 14', 'Arona', 'musica', d(14)); e('t-largo', 'Expo larga', 'La Orotava', 'expo', d(5), d(80)); e('t-lejos', 'Concierto lejano', 'Arona', 'musica', d(200));
    e('t-obra', 'Obra cercana', 'Arona', 'teatro', d(3)); e('t-obra2', 'Obra lejana', 'La Orotava', 'teatro', d(40)); mezclarSitios(); render(); });
  const bien = () => ev(() => document.documentElement.scrollWidth <= innerWidth), hay = id => p.locator('#f-' + id).count(), mes = n => ev(n => masDias(hoyISO(), n).slice(0, 7), n), todo = async () => { const b = p.locator('[data-evmestodo]'); if (await b.count()) { await b.click(); await p.waitForTimeout(250); } };
  // Todo
  await P.tab(p, 'eventos'); di('tres vistas y 14 días', await p.locator('.ev-sec button').count() === 3 && await p.locator('.tira-dias button').count() === 14 && await bien());
  await ev(() => { evVer = isoMas(hoyISO(), 13); render(); }); di('el último de «Estos días»', await hay('t-13') === 1);
  await toca('[data-evsec="luego"]'); await toca(`[data-evmes="${await mes(14)}"]`); await todo(); di('«Más adelante» sigue justo donde acaba', await hay('t-14') === 1 && await hay('t-13') === 0); di('lo que empieza antes no se repite', await hay('t-largo') === 0);
  di('por orden de fecha y sin repetir ninguno', await ev(() => { const f = [...document.querySelectorAll('.ficha.fila')].map(x => [FILA_F[x.dataset.ficha][0], x.id]); return f.length > 0 && f.every((x, i) => !i || f[i - 1][0] <= x[0]) && new Set(f.map(x => x[1])).size === f.length; }));
  di('cada mes, con su cuenta', await ev(() => parseInt(document.querySelector('.ev-meses .on small').textContent) === document.querySelectorAll('.ficha.fila').length));
  await P.captura(p, `vistas_luego_${w}`); await toca(`[data-evmes="${await mes(200)}"]`); await todo(); di('a otro mes de un toque', await hay('t-lejos') === 1 && await hay('t-14') === 0);
  await ev(() => scrollTo(0, 9e9)); const sig = p.locator('.ev-luego [data-arriba]'); if (await sig.count()) { await sig.click(); await p.waitForTimeout(250); di('y el siguiente, desde abajo', await ev(() => scrollY === 0)); }
  di('no se pinta todo de golpe', await ev(() => document.querySelectorAll('#view *').length) < 9000, await ev(() => document.querySelectorAll('#view *').length));
  await ev(() => { zonaGuarda(['norte'], []); evMes = ''; render(); }); await toca(`[data-evmes="${await mes(14)}"]`); await todo(); di('con otra zona, solo la suya', await hay('t-14') === 0 && await p.locator('.ficha.fila').count() > 0 && /Norte/.test(await p.textContent('.zn-b'))); await ev(() => { zonaGuarda([], []); render(); });
  // Abrir uno por enlace o buscador desde otra vista
  await ev(() => { const b = document.createElement('button'); b.dataset.irficha = 't-lejos'; document.body.append(b); b.click(); b.remove(); }); await p.waitForTimeout(900); di('abrir uno lejano desde el buscador lo enseña', await p.locator('#f-t-lejos[open]').isVisible());
  // Teatro
  await P.tab(p, 'teatro'); await toca('[data-plegar="0"]'); di('Teatro, estos días: solo lo cercano', await hay('t-obra') === 1 && await hay('t-obra2') === 0 && await bien()); await toca('[data-evsec="luego"]'); await toca(`[data-evmes="${await mes(40)}"]`); di('y más adelante, el resto', await hay('t-obra2') === 1 && await p.locator('.ficha.fila').evaluateAll(l => l.every(f => catDe(sitio(f.dataset.ficha)) === 'teatro')));
  // Filtros de Eventos
  await P.tab(p, 'eventos'); await toca('[data-evfiltros]'); await toca('[data-evcat="musica"]'); di('tocar un tipo deja solo ese', await ev(() => [...leerCats()].join() === 'musica')); await toca('[data-evcat="expo"]'); di('otro se suma', await ev(() => leerCats().size === 2)); di('panel a lo ancho', await bien()); await P.captura(p, `vistas_filtros_ev_${w}`);
  await toca('[data-evcats="todas"]'); di('Todo', await ev(() => leerCats().size === catsEventos().length));
  // Filtros de Explorar
  await P.tab(p, 'sitios'); await toca('[data-exfiltros]'); await P.captura(p, `vistas_filtros_ex_${w}`, true); await toca('.fo [data-v="playa"]'); await p.selectOption('[data-fsel="fEst"]', 'sin'); await p.selectOption('[data-fsel="fGrupo"]', 'nadie'); await p.waitForTimeout(250);
  di('se combinan y el botón dice cuántos son', await ev(() => fTipo === 'playa' && fEst === 'sin' && fGrupo === 'nadie' && document.querySelector('.fv').textContent.includes(filtrados().length)) && /\(3\)/.test(await p.textContent('.sel-b')) && await bien());
  di('botones de 44 px', await p.$$eval('.filtros-mini :is(button, select)', l => l.every(b => b.getBoundingClientRect().height >= 43.5))); await toca('.fv'); di('«Ver» cierra el panel y deja la lista a la vista', !(await p.locator('.filtros-mini').isVisible()) && await ev(() => scrollY === 0) && await p.locator('.ficha').count() > 0);
  await toca('.fx [data-filtro="fEst"]'); di('lo puesto se quita de un toque', await ev(() => fEst === '' && fTipo === 'playa')); await toca('[data-exvolver]'); di('volver a Explorar', await p.locator('.ex-g').count() === 1);
  // Portada
  await P.tab(p, 'finde'); di('tiempo y festivo, arriba y en una línea', await ev(() => { const [a, b] = [...document.querySelectorAll('.pch button')].map(x => x.getBoundingClientRect()); return a.top === b.top && a.height >= 44 && b.right <= innerWidth && b.bottom < document.querySelector('.pn').getBoundingClientRect().top; }) && await p.locator('.ms-g').count() === 0);
  await toca('.pch [data-massec="festivos"]'); di('Festivos se abre debajo', await p.locator('.mas-panel').isVisible() && await bien()); await toca('.pch [data-massec="festivos"]'); di('y se cierra', await p.locator('.mas-panel').count() === 0);
  di('sin errores: ' + errores, !errores.length); await cerrar(); })); process.exit(); })().catch(e => { console.error('❌ Error', e.message); process.exit(1); });
