// (v207) Quien creó el grupo cambia el código o quita a alguien; los demás, no. Uso: node pruebas/codigo_grupo.js
const { ok, abrir, conNube, tab: ve, captura } = require('./comun');
const base = p => p.evaluate(() => { __db['grupos/ABCD2345'] = { nombre: 'Los del monte', codigoInvitacion: 'ABCD2345', creadoPor: 'u1', miembros: ['u1', 'u2', 'u3'] };
  __db['perfiles/u1'] = { nombre: 'Marta', emoji: '🌋', color: '#2563eb' }; __db['perfiles/u2'] = { nombre: 'Leo', emoji: '🦎', color: '#c0392b' }; __db['perfiles/u3'] = { nombre: 'Ana <b>', emoji: '🐢', color: '#db2777' };
  __db['grupos/ABCD2345/marcas/u2_teide'] = { uid: 'u2', sitioId: 'teide', estado: 'fuimos', estrellas: 5, nota: 'Qué frío', actualizado: 5 }; __db['grupos/ABCD2345/marcas/u3_teide'] = { uid: 'u3', sitioId: 'teide', estado: 'fuimos', estrellas: 4, nota: '', actualizado: 5 };
  const pl = x => ({ isla: 'tenerife', hasta: '', nota: '', sitioId: '', fecha: '2099-01-03', ...x }); __db['grupos/ABCD2345/planes/a'] = pl({ destino: 'Asadero', propone: 'u1', apuntados: ['u1', 'u2'] }); __db['grupos/ABCD2345/planes/b'] = pl({ destino: 'Solo de Leo', propone: 'u2', apuntados: ['u2'] }); });
const nuevo = async (uid, nombre) => { const x = await abrir(), { p } = x; p.setDefaultTimeout(6000); await p.waitForFunction(() => AGENDAS_LISTAS); await conNube(p, uid, nombre); await base(p); await p.evaluate(() => buscarGrupo()); await p.waitForTimeout(400); await ve(p, 'grupo'); await p.click('.ajustes-g summary'); return { ...x, ev: (f, y) => p.evaluate(f, y), pausa: (t = 400) => p.waitForTimeout(t) }; };
const creadora = async () => {
  const { p, errores, cerrar, ev, pausa } = await nuevo('u1', 'Marta');
  ok('quien lo creó ve a los demás y no puede quitarse', await p.locator('[data-nube="quitar"]').count() === 2 && !await p.locator('[data-uid="u1"]').count() && !await p.locator('.gr-adm b b').count());
  ok('botones cómodos', await ev(() => [...document.querySelectorAll('.gr-adm button')].every(b => b.getBoundingClientRect().height >= 40)));
  await p.locator('.gr-adm').scrollIntoViewIfNeeded(); await captura(p, 'codigo_grupo');
  await p.click('[data-uid="u2"]'); await p.click('[data-cf="no"]'); await pausa(); ok('«Cancelar» no hace nada', await ev(() => __db['grupos/ABCD2345'].miembros.length === 3 && __db['grupos/ABCD2345'].codigoInvitacion === 'ABCD2345'));
  await p.click('[data-uid="u2"]'); await p.click('[data-cf="si"]'); await pausa(); await captura(p, 'codigo_grupo_hecho');
  const c1 = await ev(() => __db['grupos/ABCD2345'].codigoInvitacion); ok('quitar: fuera, con código nuevo', await ev(c => __db['grupos/ABCD2345'].miembros.join() === 'u1,u3' && c !== 'ABCD2345' && __db['codigos/' + c].gid === 'ABCD2345', c1), c1);
  ok('y lo dice con el código nuevo', (await p.textContent('.confirma')).includes(c1.slice(0, 4) + '-' + c1.slice(4))); await p.click('[data-cf="no"]'); await pausa();
  ok('sus marcas y sus planes ya no salen', await ev(() => Object.keys(NUBE.marcasGrupo.teide).join() === 'u3' && NUBE.planes.length === 1 && NUBE.planes[0].apuntados.join() === 'u1' && !NUBE.miembros.u2));
  ok('la pantalla enseña el nuevo', (await p.textContent('.gr-inv .codigo')).replace('-', '') === c1);
  await p.click('[data-nube="codigonuevo"]'); await p.click('[data-cf="si"]'); await pausa(); const c2 = await ev(() => __db['grupos/ABCD2345'].codigoInvitacion);
  ok('cambiar solo el código: nadie sale y el de antes se borra', await ev(([a, b]) => a !== b && !__db['codigos/' + a] && !!__db['codigos/' + b] && __db['grupos/ABCD2345'].miembros.length === 2, [c1, c2]));
  const m = await ev(async () => { let t = ''; Object.defineProperty(navigator, 'share', { configurable: true, value: async x => { t = x.text; } }); document.querySelector('[data-cf="si"]').click(); await new Promise(r => setTimeout(r, 200)); return t; });
  ok('«Invitar con el nuevo» manda el nuevo', m.includes('#g=' + c2 + '~') && !m.includes('ABCD2345'), m);
  await ev(c => { location.hash = '#g=' + c + '~x'; }, c2); await pausa(500); ok('su propio enlace nuevo no le pregunta', !await p.locator('.gr-te').count());
  await p.context().setOffline(true); await p.click('[data-nube="codigonuevo"]'); await p.click('[data-cf="si"]'); await pausa(); ok('sin red: lo dice y no cambia', /Sin conexión/.test(await p.textContent('.confirma')) && await ev(() => __db['grupos/ABCD2345'].codigoInvitacion) === c2);
  ok('sin errores (creadora)', !errores.length, errores); await cerrar();
};
const otra = async () => {
  const { p, errores, cerrar, ev, pausa } = await nuevo('u2', 'Leo');
  ok('quien no lo creó no ve nada de eso', !await p.locator('.gr-adm').count());
  await ev(() => cambiarCodigo('u3')); await pausa(); ok('ni puede llamarlo', !await p.locator('.confirma').count() && await ev(() => __db['grupos/ABCD2345'].miembros.length === 3));
  await ev(() => { marcas.teide = { estado: 'fuimos', actualizado: 5 }; const g = __db['grupos/ABCD2345']; g.miembros = ['u1', 'u3']; g.codigoInvitacion = 'NEWC2345'; __db['codigos/NEWC2345'] = { gid: 'ABCD2345' }; __l.forEach(l => l()); }); await pausa(600);
  ok('si te quitan: lo dice y conserva tus marcas', /Ya no estás en «Los del monte»/.test(await p.textContent('.aviso')) && await ev(() => !NUBE.grupo && !!marcas.teide && !NUBE.planes.length)); await captura(p, 'codigo_grupo_fuera');
  await p.fill('#codigo', 'newc-2345'); await p.click('[data-nube="unirse"]'); await pausa(600);
  ok('con el código nuevo entra en el mismo grupo y lo deja apuntado', await ev(() => NUBE.grupo && NUBE.grupo.id === 'ABCD2345' && __db['grupos/ABCD2345/entradas/u2'].codigo === 'NEWC2345' && __db['grupos/ABCD2345'].miembros.includes('u2')));
  ok('salir uno mismo no dice que te han quitado', await ev(async () => { const c = salirGrupo(); await new Promise(r => setTimeout(r, 100)); document.querySelector('[data-cf="si"]').click(); await c; return !NUBE.grupo && !/Ya no estás/.test(NUBE.msg); }));
  ok('sin errores (otra)', !errores.length, errores); await cerrar();
};
Promise.all([creadora(), otra()]).then(() => process.exit()).catch(e => { console.error('❌ Error', e.message); process.exit(1); });
