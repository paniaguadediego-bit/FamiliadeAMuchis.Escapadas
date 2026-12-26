// (v197) Cuando fallan las webs de fuera (tiempo y Google) se dice claro y no se insiste. Uso: node pruebas/fallos_red.js
const { ok, abrir, captura } = require('./comun');
(async () => {
  const { p, errores, cerrar } = await abrir({ dispositivo: 'iPhone 13' }); p.setDefaultTimeout(6000); const ev = (f, x) => p.evaluate(f, x), pausa = (t = 500) => p.waitForTimeout(t);
  let n = 0, mal = true; const bueno = await ev(() => fetch('https://api.open-meteo.com/v1/forecast').then(r => r.text()));
  await p.route('https://api.open-meteo.com/**', r => { n++; return mal ? r.fulfill({ status: 429, contentType: 'application/json', body: '{"error":true}' }) : r.fulfill({ contentType: 'application/json', body: bueno }); });
  await ev(() => localStorage.removeItem(K_TIEMPO)); await p.reload(); await p.waitForFunction(() => AGENDAS_LISTAS); await pausa(800);
  await ev(() => ir('tiempo')); await pausa();
  ok('dice que no responde y deja probar otra vez', await p.locator('[data-tiempootra]').isVisible() && !await p.getByText('Buscando el tiempo').count()); await captura(p, 'tiempo_falla');
  const antes = n; for (const t of ['finde', 'eventos', 'finde', 'tiempo']) { await ev(x => ir(x), t); await pausa(200); } ok('no insiste al cambiar de pestaña', n === antes && n === 1, [antes, n]);
  mal = false; await p.click('[data-tiempootra]'); await pausa(800); ok('al volver, sale el tiempo', !await p.locator('[data-tiempootra]').count() && await ev(() => !!leerTiempo()));
  const msg = async c => ev(async c => { window.firebase = { auth: { GoogleAuthProvider: function () {} } }; NUBE.auth = { signInWithPopup: async () => { throw { code: c, message: 'Firebase: Error (' + c + ').' }; } }; await entrarGoogle(); return NUBE.msg; }, c);
  ok('Google: mensajes que se entienden', /Chrome o Safari/.test(await msg('auth/internal-error')) && !/Firebase/.test(await msg('auth/raro')) && /\(raro\)/.test(await msg('auth/raro')) && await msg('auth/popup-closed-by-user') === '');
  ok('sin errores', !errores.length, errores); await cerrar(); process.exit();
})().catch(e => { console.error('❌ Error', e.message); process.exit(1); });
