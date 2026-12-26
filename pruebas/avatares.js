// (v195) Iconos de perfil en pixel art: elegir, guardar, verse en todas partes y convivir con los emojis de antes. Uso: node pruebas/avatares.js
const { ok, abrir, conGrupo, captura } = require('./comun');
(async () => {
  const { p, errores, cerrar } = await abrir({ dispositivo: 'iPhone 13' }); p.setDefaultTimeout(6000); const ev = (f, x) => p.evaluate(f, x), pausa = (t = 500) => p.waitForTimeout(t);
  await p.waitForFunction(() => AGENDAS_LISTAS); await conGrupo(p);
  ok('cada clave cabe en las reglas (16 letras) y tiene nombre', await ev(() => Object.keys(AV).length >= 40 && Object.entries(AV).every(([k, a]) => k.length <= 16 && a.n)));
  ok('están las 8 islas, Valencia y Galicia', await ev(() => ['tenerife', 'grancanaria', 'lapalma', 'lagomera', 'elhierro', 'lanzarote', 'fuerteventura', 'lagraciosa', 'fallera', 'galicia'].every(k => AV['av-' + k])));
  ok('la hoja de dibujos tiene sitio para todos', await ev(async () => { const i = new Image(); i.src = 'icons/avatares.png'; await i.decode(); return i.width === 512 && i.height === AV_FILAS * 64; }));
  await ev(() => { ir('grupo'); NUBE.editarPerfil = true; render(); scrollTo(0, 0); }); await pausa(700); await captura(p, 'avatar_perfil');
  await p.fill('#pf-nombre', 'Dácil'); await p.click('[data-pfemoji="av-tenerife"]'); await pausa();
  ok('al elegir se ve cómo queda y no se pierde el nombre', await p.locator('.pf-asi .av').count() === 1 && await p.inputValue('#pf-nombre') === 'Dácil' && await p.locator('.av-elige .on').count() === 1); await captura(p, 'avatar_trajes');
  await p.click('[data-pfcolor="#db2777"]'); await pausa(); ok('el color cambia el aro de la muestra', await ev(() => getComputedStyle(document.querySelector('.pf-asi .carita')).borderColor) === 'rgb(219, 39, 119)');
  ok('Guardar siempre a mano', await ev(() => { const b = document.querySelector('[data-nube="perfil"]').getBoundingClientRect(); return b.bottom <= document.querySelector('#tabs').getBoundingClientRect().top + 1 && b.top > 0; }));
  await ev(() => { NUBE.perfil.emoji = 'av-tenerife'; NUBE.miembros[NUBE.user.uid] = NUBE.perfil; const u = Object.keys(NUBE.miembros).filter(x => x !== NUBE.user.uid); NUBE.miembros[u[0]].emoji = 'av-cabra'; NUBE.editarPerfil = false; render(); pintarYo(); scrollTo(0, 0); }); await pausa();
  ok('en el grupo y arriba, el dibujo; el emoji de antes sigue', await ev(() => [...document.querySelectorAll('.gr-p .av, #menubtn .av')].filter(e => { const b = e.getBoundingClientRect(); return b.width > 24 && Math.abs(b.width - b.height) < 2; }).length) === 3 && await p.locator('#menubtn .av').count() === 1 && await ev(() => [...document.querySelectorAll('.gr-p .carita')].some(c => !c.querySelector('.av') && c.textContent.trim()))); await captura(p, 'avatar_grupo');
  ok('una clave desconocida o rara no rompe nada', await ev(() => iconoDe({ emoji: 'av-noexiste' }) === '👤' && iconoDe({ emoji: '<b>x' }) === '&lt;b&gt;x' && iconoDe(null) === '👤' && iconoDe({ emoji: 'toString' }) === 'toString'));
  ok('sin errores', !errores.length, errores); await cerrar(); process.exit();
})().catch(e => { console.error('❌ Error', e.message); process.exit(1); });
