// v148: lo que echó en falta alguien que no conoce la app: pasos siguientes en la ficha, orden de Eventos,
// Explorar con Lista y Mapa, bienvenida, buscador y repetidos del catálogo.
const { abrir, conGrupo, tab, ok } = require('./comun');
(async () => {
  let { p, errores, cerrar } = await abrir({ nuevo: true });
  await p.waitForSelector('.bv-fondo');
  ok('la bienvenida dice para qué es la app', /Descubre Tenerife/.test(await p.textContent('.bv-lema')));
  const z = await p.$$eval('.bv .fav-abre b', l => l.map(x => x.textContent)); ok('La Laguna sale una sola vez', z.filter(x => /Laguna/.test(x)).length === 1, z);
  await cerrar();
  ({ p, errores, cerrar } = await abrir()); await p.waitForFunction(() => AGENDAS_LISTAS); await p.waitForTimeout(300);
  ok('la barra: cuatro pestañas', (await p.$$eval('#tabs button', l => l.map(b => b.dataset.tab).join())) === 'finde,explorar,eventos,grupo');
  // Lo que dura semanas, aparte y plegado al final.
  await tab(p, 'eventos'); await p.evaluate(() => { evPorDia('finde'); render(); const d = document.querySelector('details[data-sem="sigue"]'); if (d) { d.open = true; llenarSem(d); } }); await p.waitForTimeout(400);
  ok('«También sigue abierto», con lo suyo dentro', await p.evaluate(() => { const d = document.querySelector('details[data-sem="sigue"]'); return !d || d.querySelectorAll('.ficha').length > 0; }));
  const e = await p.evaluate(() => { const l = [...document.querySelectorAll('.cartelera .ficha')].map(f => f.dataset.ficha), arriba = [...document.querySelectorAll('.cartelera .ficha')].filter(f => !f.closest('.ev-sem')).map(f => sitio(f.dataset.ficha)), hoy = hoyISO();
    return { dias: document.querySelectorAll('.ct-dia').length, largos: arriba.filter(s => { const v = proximaVez(s); return v[0] < hoy && durDias(v) > 4; }).length, total: l.length, distintos: new Set(l).size }; });
  ok('Eventos: por días y sin lo de hace semanas', e.dias > 0 && !e.largos && e.total === e.distintos, e);
  // Ficha de un evento: web, cómo llegar y qué comprobar, con texto.
  const id = await p.evaluate(() => { const s = AGENDA_SITIOS.find(s => s.verificar && s.url && document.getElementById('f-' + s.id)); return s.id; });
  const f = await p.evaluate(id => { const d = document.getElementById('f-' + id); d.open = true; return { ir: [...d.querySelectorAll('.ficha-ir a')].map(a => a.textContent + '|' + a.href.slice(0, 8)), v: d.querySelector('.ver-txt').textContent }; }, id);
  ok('ficha: «Web y entradas» y «Cómo llegar»', f.ir.length === 2 && /Web y entradas\|https/.test(f.ir[0]) && /Cómo llegar\|https/.test(f.ir[1]), f.ir); ok('ficha: explica qué confirmar', /Confirma .*antes de ir/.test(f.v), f.v);
  // Explorar: lista y mapa.
  await tab(p, 'explorar'); await p.evaluate(() => { orden = 'zona'; render(); }); ok('Explorar cuenta todos sus sitios', /^\d+ sitios/.test((await p.textContent('.cuenta-lista')).trim()), await p.textContent('.cuenta-lista'));
  await p.evaluate(() => { orden = 'municipio'; render(); }); await p.click('.sel [data-tab="mapa"]'); await p.waitForTimeout(400);
  ok('el mapa, dentro de Explorar', await p.isVisible('#mapa .mp-pt') && (await p.$eval('#tabs .on', b => b.dataset.tab)) === 'explorar' && /Acerca/.test(await p.textContent('.mp-zoom')));
  await p.click('.sel [data-tab="sitios"]'); ok('y vuelta a la lista', await p.isVisible('#q'));
  // Buscador y repetidos.
  const b = await p.evaluate(() => { const n = q => { const d = document.createElement('div'); d.innerHTML = buscaResHTML(q); return d.querySelectorAll('.busca-fila').length; };
    const sen = [['sen-barranco-de-masca', 'masca-barranco'], ['sen-barranco-del-infierno', 'barranco-infierno']];
    marcas = { 'sen-barranco-de-masca': { estado: 'quiero', actualizado: 5 } }; const vista = marca('masca-barranco').estado; setMarca('masca-barranco', { estado: '' });
    const nom = {}; SITIOS.filter(s => !s.agenda && s.tipo !== 'evento').forEach(s => { const k = s.nombre + s.municipio + s.tipo; nom[k] = (nom[k] || 0) + 1; });
    return { nav: n('navidad para niños'), belen: [n('belén'), n('belenes')], nada: n('xyzxyz'), alias: sen.every(([a, z]) => sitio(a).id === z && sitio(z).km && TRAZOS[z]), vista, luego: marca('masca-barranco').estado || '', dup: Object.entries(nom).filter(x => x[1] > 1).map(x => x[0]) }; });
  ok('buscar «navidad para niños» encuentra varios', b.nav > 3, b.nav); ok('singular y plural igual', b.belen[0] === b.belen[1] && b.belen[0] > 0 && !b.nada, b.belen);
  ok('senderos repetidos unidos, con sus km y trazado', b.alias && !b.dup.length, b.dup); ok('su marca se conserva y se puede quitar', b.vista === 'quiero' && b.luego === '', [b.vista, b.luego]);
  ok('sin errores: ' + errores, !errores.length);
  await cerrar();
})();
