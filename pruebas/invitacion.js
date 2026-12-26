// (v192) Invitar al grupo con un enlace que lleva el código. Uso: node pruebas/invitacion.js
const { ok, abrir, conNube, captura } = require('./comun');
(async () => {
  const { p, errores, cerrar } = await abrir({ nuevo: true }); p.setDefaultTimeout(6000);
  const ev = (f, x) => p.evaluate(f, x), pausa = (t = 350) => p.waitForTimeout(t), u = p.url().split('#')[0];
  const enlace = await ev(() => enlaceGrupo({ id: 'ABCD2345', nombre: "Los d'Anaga <b>(20%)~ñ" })), h = enlace.slice(enlace.indexOf('#'));
  ok('el enlace no lleva nada que WhatsApp corte', /^#g=ABCD2345~[\w%.~-]+$/.test(h), h);
  // Móvil nuevo, sin sesión
  await ev(() => localStorage.clear()); await p.goto('about:blank'); await p.goto(u + h); await p.waitForFunction(() => AGENDAS_LISTAS); await pausa(500);
  await ev(() => { NUBE.estado = 'lista'; NUBE.user = null; render(); });
  ok('abre Grupo, sin la bienvenida encima y con la dirección limpia', await ev(() => tab === 'grupo' && !document.querySelector('.bv') && !location.hash));
  ok('dice quién invita, sin colar HTML', (await p.textContent('.gr-te h2')).includes("Los d'Anaga <b>(20%)~ñ") && !(await p.locator('.gr-te h2 b').count()));
  ok('y ofrece entrar con Google', await p.isVisible('.gr-te [data-nube="entrar"]')); await captura(p, 'invitacion_sin_sesion');
  await p.reload(); await p.waitForFunction(() => AGENDAS_LISTAS); await conNube(p, 'u2', 'Leo'); await ev(() => { __db['grupos/ABCD2345'] = { nombre: 'Los de Anaga', miembros: ['u1'] }; ir('grupo'); }); await pausa();
  await ev(() => cerrarBienvenida());
  ok('al volver de Google sigue ahí, y no une sola', await p.isVisible('.gr-te [data-nube="aceptar"]') && await ev(() => __db['grupos/ABCD2345'].miembros.length) === 1); await captura(p, 'invitacion_con_sesion');
  await p.click('[data-nube="aceptar"]'); await pausa(600); ok('un toque y dentro', await ev(() => NUBE.grupo && NUBE.grupo.nombre) === 'Los de Anaga' && !(await p.locator('.gr-te').count()) && await ev(() => !localStorage.getItem('esc.invita')));
  // Ya dentro, el mismo enlace; otro grupo; «Ahora no»; enlace roto
  await ev(() => ir('finde')); await pausa(); await ev(h => { location.hash = h; }, h); await pausa(500); ok('si ya estás, va al grupo sin preguntar', await ev(() => tab === 'grupo' && NUBE.grupo.id === 'ABCD2345') && !(await p.locator('.gr-te').count()));
  await ev(() => { __db['grupos/WXYZ2345'] = { nombre: 'Primos', miembros: ['u9'] }; location.hash = '#g=WXYZ2345~Primos'; }); await pausa(500);
  ok('con otro grupo, pregunta y no te saca del tuyo', /Primos/.test(await p.textContent('.gr-te')) && await ev(() => NUBE.grupo.id) === 'ABCD2345'); await captura(p, 'invitacion_otro_grupo');
  await p.click('[data-nube="noinvita"]'); await pausa(); ok('«Ahora no» la quita', !(await p.locator('.gr-te').count()));
  await ev(() => { location.hash = '#g=WXYZ2345~Primos'; }); await pausa(500); await p.click('[data-nube="aceptar"]'); await pausa(600); ok('y si se acepta, pasa al nuevo sin dejar el otro', await ev(() => NUBE.grupo.id === 'WXYZ2345' && NUBE.misGrupos.length === 2));
  await ev(() => { location.hash = '#g=AB'; }); await pausa(500); ok('enlace incompleto: lo dice', /incompleto/.test(await p.textContent('.aviso')));
  const m = await ev(async () => { let t = ''; Object.defineProperty(navigator, 'share', { configurable: true, value: async x => { t = x.text; } }); await compartirCodigo(); return t; }); ok('el mensaje lleva el enlace y el código', m.includes('#g=WXYZ2345~Primos') && m.includes('WXYZ-2345'), m);
  ok('sin errores', !errores.length, errores); await cerrar(); process.exit();
})().catch(e => { console.error('❌ Error', e.message); process.exit(1); });
