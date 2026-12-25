// v178: El tiempo: seis zonas, la escena en pixel art (se mueve, el dedo y el teclado cambian la hora), los días por horas y el finde. Y los festivos. Uso: node pruebas/tiempo.js
const P = require('./comun'), { ok } = P;
(async () => { await Promise.all([[412, 'light', ''], [360, 'dark', 'grande']].map(async ([w, tema, letra]) => {
  const { p, errores, cerrar } = await P.abrir(), di = (n, c, d) => ok(`${w} · ${n}`, c, d), ev = (f, x) => p.evaluate(f, x), pausa = (n = 250) => p.waitForTimeout(n); p.setDefaultTimeout(8000);
  await p.setViewportSize({ width: w, height: 780 }); await ev(([t, l]) => { document.documentElement.dataset.theme = t; document.documentElement.dataset.letra = l; }, [tema, letra]);
  const bien = () => ev(() => document.documentElement.scrollWidth <= innerWidth), foto = () => ev(() => { const c = document.querySelector('.escena canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let h = 0; for (let i = 0; i < d.length; i += 4) h = (h * 31 + d[i] * 65536 + d[i + 1] * 256 + d[i + 2]) >>> 0; return h; });
  await P.tab(p, 'finde'); await p.click('.pch [data-tab="tiempo"]'); await pausa(400);
  di('desde Planes, y Planes sigue marcada', await p.$eval('#tabs button.on', b => b.dataset.tab) === 'finde' && await ev(() => tab === 'tiempo'));
  di('seis zonas con su tiempo; la de la portada, elegida', await p.locator('[data-tzona]').count() === 6 && /°/.test(await p.textContent('[data-tzona="teide"]')) && await ev(() => document.querySelector('[data-tzona].on').dataset.tzona === zonaPortada()));
  const a = await foto(); await pausa(500); di('la escena se mueve', a !== await foto());
  const s = await p.locator('.esc-h').boundingBox(), y = s.y + s.height / 2, x = h => s.x + (13 + h * 6.7) / 180 * s.width; await p.mouse.move(x(12), y); await p.mouse.down(); await p.mouse.move(x(18), y, { steps: 5 }); await p.mouse.up();
  di('el dedo cambia la hora', await p.getAttribute('.esc-h', 'aria-valuenow') === '18' && /Atardece a las 18:15|Nubes/.test(await p.textContent('.esc-tx span')), await p.textContent('.esc-tx span'));
  await pausa(900); await P.captura(p, `tiempo_${w}`, true); await p.locator('.esc-h').press('ArrowRight'); di('y el teclado', await p.getAttribute('.esc-h', 'aria-valuenow') === '19');
  if (new Date().getHours() !== 19) await p.click('[data-escahora]'); di('«Ahora» vuelve', await ev(() => escHora === null && +document.querySelector('.esc-h').getAttribute('aria-valuenow') === new Date().getHours()) && !await p.locator('[data-escahora]').isVisible());
  di('tres días por horas y cinco más', await p.locator('.td').count() === 3 && await p.locator('.td').nth(1).locator('.td-h > div').count() === 8 && await p.locator('.td-r > div').count() === 5 && await bien());
  await p.click('[data-tzona="norte"]'); await pausa(); di('otra zona: su escena, su lluvia', /La Orotava/.test(await p.textContent('.esc-tx b')) && /6,2 mm/.test(await p.textContent('.td >> nth=1')) && await ev(() => tab === 'tiempo'));
  di('el finde compara las seis', await p.locator('.card.tiempo tbody tr').count() === 6);
  // Un móvil con la previsión guardada de antes (sin horas) no se rompe
  await ev(() => { delete tiempo.h; for (const z of Object.values(tiempo.z)) for (const d of Object.values(z)) { delete d.sale; delete d.pone; delete d.mm; } navigator.__defineGetter__('onLine', () => false); render(); }); di('previsión guardada de antes: sin escena, pero con los días', await p.locator('.escena').count() === 0 && await p.locator('.td-r > div').count() > 3);
  // Festivos
  await P.tab(p, 'finde'); di('la portada dice qué es cada botón', /^Hoy en /.test(await p.textContent('.pch .portada-t small')) && await p.textContent('.pch [data-massec] small') === 'Próximo festivo');
  await p.click('.pch [data-massec="festivos"]'); await pausa(); di('cinco próximos, por fecha', await p.locator('.fest li').count() === 5 && await bien());
  await P.captura(p, `festivos_${w}`, true); await p.selectOption('#mimuni', 'Arafo'); await pausa(); di('con tu pueblo, también los suyos', await p.locator('.fest li', { hasText: 'solo en Arafo' }).count() >= 1 && await p.inputValue('#mimuni') === 'Arafo');
  di('puentes bien contados', await ev(() => { save('esc.mimuni', ''); return puenteDe('2027-01-01') === '3 días seguidos' && puenteDe('2027-02-02') === 'puente si coges el lunes' && puenteDe('2027-01-06') === '' && puenteDe('2027-03-25') === '4 días seguidos' && puenteDe('2027-05-01') === 'cae en sábado' && puenteDe('2027-11-01') === '3 días seguidos'; }));
  di('sin errores: ' + errores, !errores.length); await cerrar(); })); process.exit(); })().catch(e => { console.error('❌ Error', e.message); process.exit(1); });
