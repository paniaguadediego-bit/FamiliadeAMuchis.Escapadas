// v159: si Wikimedia no da las fotos, la portada enseña la suya y el service worker no guarda el «espera» (429). Uso: node pruebas/fotos_red.js
const { abrir, tab, ok } = require('./comun');
const fs = require('fs'), path = require('path'), vm = require('vm');
(async () => {
  for (const falla of [true, false]) {
    const { p, errores, cerrar } = await abrir({ sencillo: true }); p.setDefaultTimeout(6000);
    if (falla) await p.route(/wikimedia\.org/, r => r.fulfill({ status: 429, body: 'espera' }));
    await p.reload(); await p.waitForFunction(() => AGENDAS_LISTAS && Object.keys(FOTOS).length); await p.waitForTimeout(4500);
    const v = await p.evaluate(() => { const x = document.querySelector('.pf.on'); return { id: x && x.dataset.pf, w: x && x.naturalWidth, nom: document.querySelector('[data-pfnom]').textContent, de: x && sitio(x.dataset.pf).nombre, n: document.querySelectorAll('.pf').length }; });
    ok(falla ? 'sin fotos de fuera: sale El Médano, cargada' : 'con fotos: entra una de fuera', falla ? v.id === 'el-medano' && v.w > 500 : v.id !== 'el-medano' && v.w > 0, v);
    ok('el nombre es el de la foto y no se piden todas a la vez', v.nom === v.de && v.n <= 3, v);
    const antes = await p.evaluate(() => portadaId); await p.waitForTimeout(7500);
    ok(falla ? 'y ahí sigue' : 'y va pasando', await p.evaluate(a => (portadaId === a) && !!document.querySelector('.pf.on'), antes) === falla);
    await p.evaluate(() => render()); await p.waitForTimeout(300); ok('repintar no la cambia ni la pierde', await p.evaluate(() => document.querySelector('.pf.on').dataset.pf === portadaId && document.querySelector('.pf.on').naturalWidth > 0));
    ok('sin errores: ' + errores, !errores.length); await cerrar();
  }
  // El service worker, con una red y una caché de mentira.
  const guardado = new Map(), oyentes = {}, R = (t, tipo, okk = true, status = 200) => ({ t, type: tipo, ok: okk, status, clone() { return this; } });
  let red; const cache = { match: async u => guardado.get(u), put: async (u, r) => { guardado.set(u, r); } };
  const ctx = { self: { addEventListener: (n, f) => { oyentes[n] = f; }, location: { origin: 'https://x' } }, caches: { open: async () => cache }, fetch: async () => { const r = red(); if (r instanceof Error) throw r; return r; }, location: { origin: 'https://x' }, URL, Request: class {}, Response: {}, setTimeout };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../sw.js'), 'utf8'), ctx);
  const pide = u => new Promise((si, no) => oyentes.fetch({ request: { method: 'GET', url: u }, respondWith: x => Promise.resolve(x).then(si, no) }));
  const F = 'https://thumb.wikimedia.org/a.jpg';
  red = () => R('espera', 'cors', false, 429); await pide(F); ok('un 429 no se guarda', !guardado.has(F));
  red = () => R('foto', 'cors'); await pide(F); ok('la foto buena sí', guardado.get(F).t === 'foto');
  red = () => new Error('sin red'); ok('sin conexión sale la guardada', (await pide(F)).t === 'foto');
  guardado.set(F, R('vieja', 'opaque', false, 0)); ok('la de antes, sin conexión, sigue sirviendo', (await pide(F)).t === 'vieja');
  red = () => R('espera', 'cors', false, 429); ok('y si piden pausa, también', (await pide(F)).t === 'vieja' && guardado.get(F).t === 'vieja');
  red = () => R('nueva', 'cors'); ok('con conexión se cambia por la buena', (await pide(F)).t === 'nueva' && guardado.get(F).t === 'nueva');
  const O = 'https://tile.openstreetmap.org/1/1/1.png'; red = () => R('no', 'cors', false, 429); await pide(O); ok('las calles del mapa, igual', !guardado.has(O));
  process.exit();
})().catch(e => { console.error('Error', e.message); process.exit(1); });
