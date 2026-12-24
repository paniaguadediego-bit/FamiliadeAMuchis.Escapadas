// v149: atajos de Eventos (Hoy, Este finde, Cerca de mí), compartir en la ficha sencilla y lo que se quitó.
const { abrir, tab, ok } = require('./comun');
(async () => {
  const { p, errores, cerrar } = await abrir({ sencillo: true, diseno: false }) /* piezas del diseño de antes */;
  const n = () => p.locator('.ev-sem .ficha').count(), pulsa = async k => { await p.click(`[data-evver="${k}"]`); await p.waitForTimeout(250); };
  await p.waitForFunction(() => AGENDAS_LISTAS); await tab(p, 'eventos'); await p.waitForTimeout(300);
  const todo = await n(); ok('salen los 3 atajos, apagados', await p.locator('.ev-atajos button').count() === 3 && !(await p.locator('.ev-atajos .on').count()));
  await pulsa('hoy'); const hoy = await n();
  ok('Hoy: menos, y todo pasa hoy', hoy < todo && await p.evaluate(() => [...document.querySelectorAll('.ev-sem .ficha')].every(f => eventosEntre(hoyISO(), hoyISO()).some(([s]) => s.id === f.dataset.ficha))), [hoy, todo]);
  await pulsa('finde'); const r = await p.evaluate(() => { const [a, b] = rangoRueda(0), v = isoMas(proximoSabado(), -1); return { on: document.querySelector('.ev-atajos .on').dataset.evver, bien: [...document.querySelectorAll('.ev-sem .ficha')].every(f => eventosEntre(a < v ? a : v, b).some(([s]) => s.id === f.dataset.ficha)) }; });
  ok('Este finde: solo del finde (con su puente)', r.on === 'finde' && r.bien, [await n(), r]);
  await pulsa('finde'); ok('otro toque y sale todo', await n() === todo);
  // Sin permiso: el botón se apaga y no se pierde nada.
  await pulsa('cerca'); await p.waitForTimeout(500); ok('sin ubicación se apaga solo', !(await p.locator('.ev-atajos .on').count()) && await n() === todo);
  await p.context().grantPermissions(['geolocation']); await p.context().setGeolocation({ latitude: 28.366, longitude: -16.723 }); // Icod
  await pulsa('cerca'); await p.waitForFunction(() => casa()); await p.waitForTimeout(300); const c = await n();
  ok('Cerca de mí: solo a menos de 15 km', c < todo && await p.evaluate(() => [...document.querySelectorAll('.ev-sem .ficha')].every(f => distCasa(sitio(f.dataset.ficha)) <= 15)), c);
  await pulsa('hoy'); ok('se combinan', await n() <= Math.min(c, hoy) && await p.locator('.ev-atajos .on').count() === 2);
  // Desde la rueda: se quitan los atajos para que se vea lo que sigue abierto.
  await tab(p, 'finde'); for (let i = 0; i < 4 && await p.evaluate(() => tab !== 'eventos'); i++) { await p.evaluate(() => { const b = document.querySelector('.rueda [data-versiguen]'); if (b) b.click(); else { evVer = ''; evCerca = false; ir('eventos'); } }); await p.waitForTimeout(700); } // el primer toque solo la centra
  ok('la rueda quita los atajos', await p.evaluate(() => tab === 'eventos') && !(await p.locator('.ev-atajos .on').count()));
  // Compartir
  await p.evaluate(() => { window.__c = null; Object.defineProperty(navigator, 'share', { configurable: true, value: d => { window.__c = d; return Promise.resolve(); } }); });
  await tab(p, 'eventos'); await p.locator('.ev-sem .ficha summary').first().click(); await p.waitForTimeout(300); await p.locator('.ficha[open] .ficha-ir [data-compartir]').first().click();
  const d = await p.evaluate(() => window.__c); ok('compartir: «¿Vamos?» y enlace a la ficha', d && /¿Vamos\?/.test(d.text) && /#f=/.test(d.url), d);
  ok('las velas, sin foto', await p.evaluate(() => { const s = SITIOS.find(s => /candlelight/i.test(s.nombre)); return !s || !/candlelight\.webp/.test(fichaHTML(s)); }));
  ok('sin errores: ' + errores, !errores.length); await cerrar();
})();
