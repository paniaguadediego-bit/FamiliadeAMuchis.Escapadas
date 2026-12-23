// v145: los fallos de la auditoría, comprobados en modo sencillo y completo. Uso: node pruebas/auditoria.js
const P = require('./comun'), { ok } = P;
const w = (p, t) => p.waitForTimeout(t), visible = (p, id) => p.evaluate(i => !!document.getElementById('f-' + i), id);
const ponerPlan = (p, plan) => p.evaluate(async d => { const f = n => masDias(hoyISO(), n), x = { sitioId: 'teide', destino: '', isla: 'tenerife', hasta: '', nota: '', propone: 'u1', apuntados: ['u2'], ...d, fecha: f(d.fecha) };
  if (d.opciones) { x.opciones = d.opciones.map(f); x.votos = {}; } if (d.hasta) x.hasta = f(d.hasta); __store.planes = { a: x }; __emit('planes'); ir('finde'); }, plan).then(() => w(p, 500));

async function enlaces(sen) {
  const m = sen ? 'sencillo' : 'completo', { p, errores, cerrar } = await P.abrir({ sencillo: sen }); await p.waitForFunction(() => AGENDAS_LISTAS);
  const u = p.url().split('#')[0];
  const ids = await p.evaluate(() => { const f = (a, b) => { const e = eventosEntre(isoMas(hoyISO(), a), isoMas(hoyISO(), b)).find(([s, x]) => s.agenda && !CULTURA.includes(catDe(s)) && x[0] >= isoMas(hoyISO(), a)); return e && e[0].id; };
    return { cerca: f(1, 7), lejos: f(30, 90), teatro: AGENDA_SITIOS.find(s => catDe(s) === 'teatro' && proximaVez(s)).id, sitio: 'teide' }; });
  for (const [k, id] of Object.entries(ids)) {
    await p.goto('about:blank'); await p.goto(u + '#f=' + encodeURIComponent(id)); await p.waitForFunction(() => AGENDAS_LISTAS); await w(p, 1200);
    ok(`[${m}] el enlace abre su ficha (${k})`, await visible(p, id) && await p.evaluate(() => !location.hash), id);
  }
  await p.goto('about:blank'); await p.goto(u + '#f=ag-no-existe'); await p.waitForFunction(() => AGENDAS_LISTAS); await w(p, 500);
  ok(`[${m}] un enlace caducado avisa`, await p.locator('.confirma').count() === 1); await p.click('[data-cf="no"]');
  // Evento de la 3.ª página de la rueda, y uno que no es favorito con el 💛 puesto.
  const tocar = async id => { await p.evaluate(() => ir('finde')); await w(p, 300); await p.evaluate(i => { const b = document.createElement('button'); b.dataset.irficha = i; document.body.append(b); b.click(); b.remove(); }, id); await w(p, 900); }; // la pausa deja llegar el «atrás» del navegador
  const tercero = await p.evaluate(() => { const [a, b] = rangoRueda(2), e = eventosEntre(a, b).find(([s, f]) => !CULTURA.includes(catDe(s)) && f[0] >= a); return e ? e[0].id : ''; });
  if (tercero) { await tocar(tercero); ok(`[${m}] evento de dentro de 2 semanas, visible`, await visible(p, tercero), tercero); }
  for (const [k, id] of [['Eventos', ids.cerca], ['Teatro', ids.teatro]]) {
    await p.evaluate(i => { save('esc.evsolofav', true); save('esc.favmunis', [MUNICIPIOS.find(x => x !== sitio(i).municipio && x !== 'Santa Cruz de Tenerife')]); FAV = null; }, id);
    await tocar(id); ok(`[${m}] con 💛 puesto, el no favorito que abres se ve (${k})`, await visible(p, id), id);
  }
  await p.evaluate(() => { ir('finde'); ir('eventos'); }); await w(p, 300);
  ok(`[${m}] al volver a Eventos ya no queda aparte`, await p.locator('.ev-foco').count() === 0);
  ok(`[${m}] sin errores`, !errores.length, errores); await cerrar();
}
async function planesSencillo() {
  const { p, errores, cerrar } = await P.abrir({ sencillo: true }); await P.conGrupo(p); await p.waitForFunction(() => AGENDAS_LISTAS);
  for (const [n, d] of [['mañana', 1], ['pasado mañana', 2], ['en 3 días', 3], ['en 4 días', 4], ['este finde', 5], ['en 5 semanas', 35]]) {
    await ponerPlan(p, { fecha: d }); const c = await p.evaluate(() => nuevo() ? [document.querySelectorAll('.ag-dia .ag-plan').length, document.querySelectorAll('.pl-agenda > .ag-plan').length] : [document.querySelectorAll('.finde-pag .t-plan').length ? 1 : 0, document.querySelectorAll('.pl-prox .plan').length]);
    ok(`[sencillo] plan ${n}: se ve una vez (rueda o «Próximos planes»)`, c[0] + c[1] === 1, c);
  }
  await P.captura(p, 'proximos_planes', true);
  await p.evaluate(() => { location.hash = '#d=' + masDias(hoyISO(), 35); }); await w(p, 600);
  ok('[sencillo] el enlace a un día baja a «Próximos planes»', await p.evaluate(() => { const x = nuevo() ? document.querySelector(`[data-agdia="${masDias(hoyISO(), 35)}"] .ag-plan`) : document.querySelector('.pl-prox'), r = x.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }));
  await p.evaluate(() => { __store.planes = {}; __emit('planes'); }); await w(p, 400);
  ok('[sencillo] sin planes no sale la caja', await p.locator('.pl-prox, .ag-plan').count() === 0);
  ok('[sencillo] planes sin errores', !errores.length, errores); await cerrar();
}
async function grupo() {
  const { p, errores, cerrar } = await P.abrir(); await P.conGrupo(p); await p.waitForFunction(() => AGENDAS_LISTAS);
  // Votación con la primera fecha ya pasada.
  await ponerPlan(p, { fecha: -1, opciones: [-1, 6, 8], hasta: 1 });
  ok('Votación: sigue viva al pasar su primera fecha', await p.evaluate(() => proximosPlanes().length === 1));
  ok('Votación: la fecha pasada ya no se ofrece', await p.evaluate(() => (votacionHTML(NUBE.planes[0]).match(/data-plan="votar"/g) || []).length === 2));
  await p.evaluate(() => fijar('a', masDias(hoyISO(), 6))); await w(p, 300);
  ok('Fijar: día nuevo y sin «hasta» anterior', await p.evaluate(() => { const x = __store.planes.a; return x.fecha === masDias(hoyISO(), 6) && !x.hasta && !x.opciones; }));
  await ponerPlan(p, { fecha: -3, opciones: [-3, -2] });
  ok('Votación con todas las fechas pasadas: ya no sale', await p.evaluate(() => proximosPlanes().length === 0));
  // Formulario a medias mientras el grupo marca algo.
  await p.evaluate(() => { __store.planes = {}; __emit('planes'); calSel = proximoSabado(); render(); }); await w(p, 400);
  const PROP = await p.evaluate(() => nuevo() ? `[data-agdia="${proximoSabado()}"] .ag-prop` : '.dia-sel [data-plan="abrir"]');
  await p.click(PROP); await p.fill('#pl-destino', 'Cena en Garachico'); await p.fill('#pl-nota', 'A las 21 h'); await p.fill('#pl-b', 'Tasca');
  await p.click('.pl-votar summary'); const op2 = await p.evaluate(() => masDias(proximoSabado(), 7)); await p.fill('#pl-op2', op2);
  await p.evaluate(() => { __store.marcas = __store.marcas || {}; __store.marcas.u2_teide = { uid: 'u2', sitioId: 'teide', estado: 'quiero', estrellas: 0, nota: '', actualizado: Date.now() }; __emit('marcas'); document.activeElement.blur(); document.querySelector('.plan-form').dataset.viejo = 1; });
  await w(p, 600);
  const f = await p.evaluate(() => ({ repintado: !document.querySelector('.plan-form').dataset.viejo, v: ['pl-destino', 'pl-nota', 'pl-b', 'pl-op2'].map(i => document.getElementById(i).value), abierto: document.querySelector('.pl-votar').open }));
  ok('Formulario a medias: se conserva al repintar', f.repintado && f.abierto && f.v.join('|') === ['Cena en Garachico', 'A las 21 h', 'Tasca', op2].join('|'), f);
  await p.click('.plan-form [data-plan="cerrar"]'); await p.click(PROP);
  ok('Al cancelar y volver a abrir, sale vacío', await p.inputValue('#pl-destino') === ''); await p.click('.plan-form [data-plan="cerrar"]');
  // Borrar marcas con grupo, e importar una copia después.
  await p.evaluate(() => { setMarca('teide', { estado: 'fuimos' }); setMarca('masca', { estado: 'quiero' }); }); await w(p, 300);
  const copia = await p.evaluate(() => JSON.stringify({ marcas }));
  await p.evaluate(() => { ir('mas'); masSec = 'borrar'; render(); }); await p.click('[data-borrar]'); await p.click('[data-cf="si"]'); await w(p, 300);
  const re = () => p.evaluate(() => { seguirMarcas('PRUEBA23'); }).then(() => w(p, 400));
  await re(); ok('Borrar marcas: no vuelven al sincronizar', await p.evaluate(() => Object.keys(marcas).length === 0));
  ok('Borrar marcas: en la nube quedan vacías y la de Ana sigue', await p.evaluate(() => { const m = __store.marcas; return m.u1_teide.estado === '' && m.u1_masca.estado === '' && m.u2_teide.estado === 'quiero'; }));
  await p.evaluate(() => { __store.marcas.u1_teide = { uid: 'u1', sitioId: 'teide', estado: 'fuimos', estrellas: 0, nota: '', actualizado: 5 }; }); // como si fuera otro grupo con la marca antigua
  await re(); await re(); ok('Otro grupo con la marca antigua: tampoco vuelve', await p.evaluate(() => !marcas.teide && __store.marcas.u1_teide.estado === ''));
  await p.setInputFiles('#file', { name: 'c.json', mimeType: 'application/json', buffer: Buffer.from(copia) }); await w(p, 400); await re();
  ok('Importar la copia: vuelven al móvil y al grupo', await p.evaluate(() => marcas.teide.estado === 'fuimos' && marcas.masca.estado === 'quiero' && __store.marcas.u1_teide.estado === 'fuimos' && __store.marcas.u1_masca.estado === 'quiero'));
  // Enlace a un sitio del grupo.
  await p.evaluate(() => { __store.sitios = { z: { nombre: 'Prueba', tipo: 'curioso', municipio: 'Adeje', lat: 28.1, lon: -16.7, desc: 'x', url: '', autor: 'u2' } }; NUBE.propiosListos = false; NUBE.propios = []; mezclarSitios(); location.hash = '#f=g-z'; }); await w(p, 300);
  await p.evaluate(() => { __emit('sitios'); }); await w(p, 900); ok('Enlace a un sitio del grupo: espera y abre', await visible(p, 'g-z'));
  ok('Grupo sin errores', !errores.length, errores); await cerrar();
}
Promise.all([enlaces(true), enlaces(false), planesSencillo(), grupo()]).then(() => process.exit(0), e => { console.error(e); process.exit(1); });
