// v163: diseño nuevo, parte 2: agenda de Planes (sin rueda), Explorar y ficha de sendero.
const { abrir, conGrupo, ok } = require('./comun');
(async () => { await Promise.all([true, false].map(async sencillo => {
  const m = sencillo ? 'sencillo' : 'completo', { p, errores, cerrar } = await abrir({ sencillo, diseno: true }); p.setDefaultTimeout(8000); await p.waitForFunction(() => AGENDAS_LISTAS && Object.keys(TRAZOS).length && Object.keys(FOTOS).length);
  const ev = (f, x) => p.evaluate(f, x), pausa = () => p.waitForTimeout(300), di = (n, c, d) => ok(`${m} · ${n}`, c, d);
  // Sin grupo: días y eventos, nada de proponer.
  await ev(() => ir('finde')); await pausa(); di('sin grupo: agenda sin «¿Puedes?» ni proponer', await p.locator('.ag-dia').count() >= 2 && !(await p.locator('.ag-puede, .ag-va').count()));
  await conGrupo(p); await pausa();
  di('sin rueda ni calendario', !(await p.locator('.rueda, .cal-g, [data-pager]').count()));
  di('nada atrapa el dedo al bajar', await ev(() => ![...document.querySelectorAll('#view *')].some(e => /auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 2 && !/TEXTAREA|SELECT/.test(e.tagName))));
  di('sale hoy y todo el finde', await ev(() => { const d = [...document.querySelectorAll('[data-agdia]')].map(x => x.dataset.agdia); return d[0] === hoyISO() && bloqueDe(proximoSabado()).dias.every(k => d.includes(k.slice(0, 10))) && new Set(d).size === d.length; }));
  di('cada día, eventos de ese día', await ev(() => [...document.querySelectorAll('[data-agdia]')].every(x => { const t = eventosEntre(x.dataset.agdia, x.dataset.agdia).map(([s]) => s.id); return [...x.querySelectorAll('.ag-cartel')].every(b => t.includes(b.dataset.irficha)); })));
  const sab = await ev(() => proximoSabado()), dia = `[data-agdia="${sab}"]`;
  await p.locator(`${dia} [data-dia]`).click(); await pausa(); di('«¿Puedes?» → 👍', /Puedo/.test(await p.locator(`${dia} [data-dia]`).textContent()) && await ev(s => NUBE.dispo.u1.si.includes(s), sab));
  // Proponer un evento desde su cartel: formulario en ese día, con ese día puesto, y no se pierde al repintar.
  const id = await p.locator(`${dia} .ag-cartel`).first().getAttribute('data-irficha'); await p.locator(`${dia} .ag-va`).first().click(); await pausa();
  di('«¿Vamos?»: formulario en su día', await p.locator(`${dia} .plan-form`).count() === 1 && await p.locator('.plan-form').count() === 1 && await p.inputValue('#pl-fecha') === sab);
  await p.fill('#pl-nota', 'A las 10'); await ev(() => render()); await pausa(); di('lo escrito sigue al repintar', await p.inputValue('#pl-nota') === 'A las 10');
  await p.click('[data-plan="crear"]'); await pausa(); di('el plan sale en su día y el cartel lo dice', await p.locator(`${dia} .ag-plan`).count() === 1 && await p.locator(`${dia} .ag-va[data-verplan]`).count() === 1 && await ev(id => NUBE.planes.some(x => x.sitioId === id), id));
  const voy = p.locator(`${dia} .ag-plan-p [data-plan]`), a = await voy.getAttribute('data-plan'); await voy.click(); await pausa(); di('apuntarse y quitarse con un toque', await voy.getAttribute('data-plan') !== a);
  await p.locator(`${dia} .ag-plan-t`).click(); await pausa(); di('tocar el plan lo abre entero', await p.locator('.plan-hoja').isVisible()); await p.click('.plan-x');
  await p.locator('.portada-bot button').nth(2).click(); await pausa(); await ev(() => { planVisto && cerrarPlanVisto(); });
  // Otro día, votación y planes lejanos.
  const lejos = await ev(() => masDias(proximoSabado(), 14)); await ev(f => colPlanes().add({ destino: 'Comida', fecha: f, propone: 'u2', apuntados: ['u2'] }), lejos); await pausa();
  di('el plan lejano sale en «Más planes»', await p.locator('.pl-agenda > .ag-plan').count() === 1);
  await p.click(`[data-agsel="${lejos}"]`); await pausa(); di('elegir un día enseña solo ese día, con su plan', await p.locator('[data-agdia]').count() === 1 && !(await ev(() => [...document.querySelectorAll('.pl-agenda h2')].some(h => h.textContent === 'Más planes'))) && await p.locator(`[data-agdia="${lejos}"] .ag-plan`).count() === 1 && await p.locator('.ag-tira .on').getAttribute('data-agsel') === lejos);
  await p.locator(`[data-agdia="${lejos}"] .ag-prop`).click(); await pausa(); di('«+ Plan» propone para ese día', await p.inputValue('#pl-fecha') === lejos); await p.click('[data-plan="cerrar"]');
  await p.click('.ct-cab [data-agsel=""]'); await pausa(); di('volver a hoy y el finde', await ev(() => !calSel && document.querySelector('[data-agdia]').dataset.agdia === hoyISO()));
  await ev(s => { const f = document.querySelector(`[data-agdia="${s}"] .ag-fila`); f.scrollLeft = 300; }, sab); await pausa(); await ev(() => render()); di('la fila no vuelve al principio al repintar', await ev(s => document.querySelector(`[data-agdia="${s}"] .ag-fila`).scrollLeft > 250, sab));
  const todo = p.locator(`${dia} .ag-todo`); if (await todo.count()) { await todo.click(); await pausa(); di('«Ver todo» lleva a Eventos', await ev(([s, sen]) => tab === 'eventos' && (!sen || diaCartel() === s), [sab, sencillo])); }
  await ev(() => ir('finde')); await pausa(); await p.locator(`${dia} .ag-cartel`).first().click(); await p.waitForTimeout(700); di('tocar un cartel abre su ficha', await ev(() => ['eventos', 'cultura'].includes(tab) && !!document.querySelector('.ficha[open]')));
  // Explorar
  await ev(() => ir('sitios')); await pausa();
  di('Explorar: foto grande, 8 tipos, filas y municipios', await ev(() => document.querySelectorAll('.ex-g').length === 1 && document.querySelectorAll('.ex-tipos button').length === 8 && document.querySelectorAll('.ex-fila').length >= 4 && document.querySelectorAll('.muni').length === 31));
  di('los números de cada tipo son los de la lista', await ev(() => [...document.querySelectorAll('.ex-tipos button')].every(b => { fTipo = b.dataset.v; const n = filtrados().length; fTipo = ''; return parseInt(b.querySelector('small').textContent) === n; })));
  di('filtros plegados', !(await p.locator('.filtros-mini').isVisible())); await p.click('[data-exfiltros]'); await pausa(); di('y se abren', await p.locator('.filtros-mini').isVisible()); await p.click('[data-exfiltros]');
  await p.click('.ex-tipos [data-v="mirador"]'); await pausa(); di('un tipo: solo esos, y se puede volver', await ev(() => !document.querySelector('.ex-g') && [...document.querySelectorAll('.ficha')].every(f => sitio(f.dataset.ficha).tipo === 'mirador')) && await p.locator('[data-exvolver]').isVisible());
  await p.click('[data-exvolver]'); await pausa(); di('volver', await p.locator('.ex-g').count() === 1);
  await p.fill('#q', 'teno'); await p.waitForTimeout(500); di('buscar deja la lista y el cursor', await ev(() => document.activeElement.id === 'q' && !document.querySelector('.ex-g') && document.querySelectorAll('.ficha').length > 0)); await p.click('[data-exvolver]'); await pausa();
  await p.locator('.ex-s').first().click(); await p.waitForTimeout(1200); di('tocar una foto abre su ficha a la vista', await ev(() => { const f = document.querySelector('.ficha[open]'); if (!f) return false; const y = f.getBoundingClientRect().top; return y > -5 && y < innerHeight / 2; }));
  // Sendero
  await ev(() => { const b = document.createElement('button'); b.dataset.irficha = 'sen-pr-tf-02'; document.body.append(b); b.click(); b.remove(); }); await p.waitForTimeout(1000);
  const f = p.locator('[id="f-sen-pr-tf-02"]'); di('sendero: km, subida, tipo y trazado', /10,1 km.*675 m.*Lineal/s.test(await f.locator('.sd-n').textContent()) && await f.locator('.tz .tz-l').count() === 1);
  di('todos los trazados caben en su marco', await ev(() => Object.keys(TRAZOS).filter(id => sitio(id)).every(id => { const n = trazoSVG(id, 340, 230, true).match(/tz-l" d="M([^"]+)/)[1].split(/[L ]/).map(Number); return n.every((v, i) => v >= 0 && v <= (i % 2 ? 230 : 340)); })));
  di('la escala cuadra con los km', await ev(() => { const s = SITIOS.find(x => x.id === 'sen-pr-tf-02'), t = trazoSVG(s.id, 340, 230, true), L = +t.match(/V0H([\d.]+)/)[1], k = parseFloat(t.match(/>([\d.]+) km</)[1]), n = t.match(/tz-l" d="M([^"]+)/)[1].split('L').map(x => x.split(' ').map(Number)); let d = 0; for (let i = 1; i < n.length; i++) d += Math.hypot(n[i][0] - n[i - 1][0], n[i][1] - n[i - 1][1]); return Math.abs(d / L * k / s.km - 1) < .25; }));
  await f.locator('[data-vermapa]').first().click(); await p.waitForTimeout(500); di('«Ampliar» lo abre en el mapa', await ev(() => tab === 'mapa' && MP.sel === 'sen-pr-tf-02'));
  for (const v of ['finde', 'sitios']) { await ev(v => ir(v), v); await pausa(); di(v + ': no se sale de ancho', await ev(() => document.documentElement.scrollWidth <= innerWidth)); }
  di('sin errores: ' + errores, !errores.length); await cerrar(); })); process.exit(); })().catch(e => { console.error('❌ Error', e.message); process.exit(1); });
