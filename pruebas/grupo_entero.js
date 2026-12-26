// (v191) El grupo de principio a fin: crear, unirse, proponer, votar, cortes de red y salir. Uso: node pruebas/grupo_entero.js
const { ok, abrir, conNube, tab: ve } = require('./comun');
const crea = async () => {
  const { p, errores, cerrar } = await abrir(); p.setDefaultTimeout(6000); await p.waitForFunction(() => AGENDAS_LISTAS);
  const ev = (f, x) => p.evaluate(f, x), pausa = (t = 350) => p.waitForTimeout(t); await conNube(p, 'u1', 'Marta'); await ve(p, 'grupo');
  ok('el nombre del grupo no viene escrito', await p.inputValue('#nombre-grupo') === '');
  await p.context().setOffline(true); await ev(() => { __red = false; }); await p.fill('#nombre-grupo', 'Los del monte'); await p.click('[data-nube="crear"]'); await pausa();
  ok('crear sin red: lo dice, no se apaga y guarda lo escrito', /Sin conexión/.test(await p.textContent('.aviso')) && await p.isEnabled('[data-nube="crear"]') && await p.inputValue('#nombre-grupo') === 'Los del monte');
  await p.fill('#codigo', 'ABCD2345'); await p.click('[data-nube="unirse"]'); await pausa(); ok('unirse sin red: también', /Sin conexión/.test(await p.textContent('.aviso')) && await p.isEnabled('[data-nube="unirse"]'));
  await p.context().setOffline(false); await ev(() => { __red = true; }); await p.click('[data-nube="crear"]'); await pausa(500); ok('con red, se crea', await ev(() => NUBE.grupo && NUBE.grupo.nombre) === 'Los del monte');
  await p.click('.ex-tit [data-plan="abrir"]'); await pausa(); ok('«Proponer uno» abre el formulario, sin día', await ev(() => tab === 'finde') && await p.isVisible('#pl-destino') && await p.inputValue('#pl-fecha') === '');
  const f = await ev(() => rangoFinde(2)[1]); await p.fill('#pl-destino', 'Asadero en casa de Luis'); await p.fill('#pl-fecha', f); await p.click('[data-plan="crear"]'); await pausa(1000);
  ok('recién propuesto, el plan queda a la vista', await ev(() => { const b = [...document.querySelectorAll('.ag-plan')].find(x => /Asadero/.test(x.textContent)); if (!b) return false; const r = b.getBoundingClientRect(); return r.top >= 60 && r.bottom <= innerHeight; }));
  await ev(() => { fTipo = 'playa'; ir('sitios'); }); await p.locator('#view .ficha > summary').first().click(); await p.locator('.ficha[open] [data-plan="abrir"]').click(); await pausa(); ok('desde una playa, sin día puesto', await p.inputValue('#pl-fecha') === '');
  ok('sin errores (crear)', !errores.length, errores); await cerrar();
};
const une = async () => {
  const { p, errores, cerrar } = await abrir(); p.setDefaultTimeout(6000); await p.waitForFunction(() => AGENDAS_LISTAS);
  const ev = (f, x) => p.evaluate(f, x), pausa = (t = 350) => p.waitForTimeout(t); await conNube(p, 'u2', 'Leo');
  await ev(() => { __db['grupos/ABCD2345'] = { nombre: 'Los del monte', miembros: ['u1'] }; __db['perfiles/u1'] = { nombre: 'Marta', emoji: '🌋', color: '#2563eb' };
    __db['grupos/ABCD2345/planes/a'] = { isla: 'tenerife', hasta: '', nota: '', sitioId: '', destino: 'Asadero', fecha: '2099-01-03', opciones: ['2099-01-03', '2099-01-04', '2099-02-01'], votos: {}, propone: 'u1', apuntados: ['u1'] }; });
  await ve(p, 'grupo'); await p.fill('#codigo', 'ZZZZ-9999'); await p.click('[data-nube="unirse"]'); await pausa(); ok('código que no existe: lo dice', /no existe/.test(await p.textContent('.aviso')));
  await p.fill('#codigo', 'abcd 2345'); await p.click('[data-nube="unirse"]'); await pausa(500); ok('en minúsculas y con espacio, entra', await ev(() => NUBE.grupo && NUBE.grupo.miembros.length) === 2);
  const t = await p.textContent('.ag-plan'); ok('en votación: todos los días, con su mes', /3, \S+ 4 ene o \S+ 1 feb/.test(t), t);
  await p.click('.ag-plan [data-plan="si"]'); await pausa(); ok('apuntarse', await ev(() => __db['grupos/ABCD2345/planes/a'].apuntados.includes('u2')));
  await p.context().setOffline(true); await ev(() => { __red = false; }); await p.click('.ajustes-g summary'); await p.click('[data-nube="salirgrupo"]'); await p.click('[data-cf="si"]'); await pausa(900);
  ok('salir sin red: sale, sin quedarse esperando', await ev(() => !NUBE.grupo)); await ev(() => { __red = true; }); await pausa(400); ok('y al volver la red, se envía', await ev(() => !__db['grupos/ABCD2345'].miembros.includes('u2')));
  ok('sin errores (unirse)', !errores.length, errores); await cerrar();
};
Promise.all([crea(), une()]).then(() => process.exit()).catch(e => { console.error('❌ Error', e.message); process.exit(1); });
