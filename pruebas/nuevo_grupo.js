// v164: diseño nuevo, parte 3: Grupo, Más y Mapa. Uso: node pruebas/nuevo_grupo.js
const { abrir, conGrupo, ok, captura } = require('./comun');
(async () => {
  const { p, errores, cerrar } = await abrir(); p.setDefaultTimeout(8000); await p.waitForFunction(() => AGENDAS_LISTAS && Object.keys(TRAZOS).length && Object.keys(FOTOS).length && FESTIVOS);
  const ev = (f, x) => p.evaluate(f, x), pausa = (t = 300) => p.waitForTimeout(t), di = ok, cap = n => captura(p, `nuevo3_${n}`);
  const ancho = n => ev(() => document.documentElement.scrollWidth <= innerWidth).then(v => di(n + ': no se sale de ancho', v));
  await conGrupo(p);
  // Sin sesión y sin grupo: se puede entrar, unirse y crear.
  await ev(() => { const g = NUBE.grupo, u = NUBE.user; window.__g = g; window.__u = u; NUBE.grupo = null; ir('grupo'); }); await pausa(); di('sin grupo: unirse y crear', await p.locator('[data-nube="unirse"]').isVisible() && await p.locator('[data-nube="crear"]').isVisible()); await cap('singrupo');
  await ev(() => { NUBE.user = null; render(); }); di('sin sesión: entrar con Google', await p.locator('[data-nube="entrar"]').isVisible()); await ev(() => { NUBE.user = __u; NUBE.grupo = __g; render(); }); await pausa();
  // Grupo
  di('todos los del grupo, con su nombre', /Yo.*Ana.*Leo/s.test(await p.textContent('.gr-ps')) && await p.locator('.gr-p').count() === 3);
  di('código e invitar a la vista', /PRUE-BA23/.test(await p.textContent('.gr-inv')) && await ev(() => document.querySelector('[data-nube="compartir"]').getBoundingClientRect().bottom < innerHeight - 70));
  di('sin planes: lleva a proponer', /Proponer/.test(await p.locator('.ex-tit [data-tab="finde"]').textContent()));
  await ev(async () => { const s = proximoSabado(); await colPlanes().add({ destino: 'Tarde', fecha: masDias(s, 7), propone: 'u2', apuntados: ['u2'] }); await colPlanes().add({ destino: 'Pronto', fecha: s, propone: 'u2', apuntados: ['u2'] });
    __store.marcas = { u2_teide: { uid: 'u2', sitioId: 'teide', estado: 'quiero', estrellas: 0, nota: '', actualizado: Date.now() }, u3_masca: { uid: 'u3', sitioId: 'masca', estado: 'fuimos', estrellas: 5, nota: '', actualizado: Date.now() } }; __emit('marcas'); }); await pausa(500);
  di('el próximo plan es el más cercano', await p.locator('.ag-plan').count() === 1 && /Pronto/.test(await p.textContent('.ag-plan')) && /Ver los 2/.test(await p.textContent('.ex-tit [data-tab="finde"]')));
  await p.click('.ag-plan [data-plan="si"]'); await pausa(); di('apuntarse desde Grupo', await p.locator('.ag-plan [data-plan="no"]').count() === 1);
  di('con ganas de ir: el de Ana, con su cara', await p.locator('.ex-s[data-irficha="teide"] .gr-q .carita').count() === 1);
  await ev(() => setMarca('teide', { estado: 'quiero' })); await ev(() => render()); await pausa(); di('si yo también quiero, dos caras', await p.locator('.ex-s[data-irficha="teide"] .gr-q .carita').count() === 2);
  const res = await ev(() => [+document.querySelector('.ps-n b').textContent, document.querySelectorAll('.ps-c i').length, document.querySelectorAll('.ps-c i.si').length]);
  await p.click('[data-pasabre]'); await pausa(); di('pasaporte: el resumen cuadra con los sellos', res[1] === 31 && res[0] === res[2] && await p.locator('.pas-m.si').count() === res[0] && await p.locator('.pas-m').count() === 31, res); await p.click('[data-pasabre]'); await pausa(); di('y se vuelve a plegar', !(await p.locator('.pasaporte').count()));
  await ancho('Grupo'); await p.click('.ajustes-g > summary'); await pausa(); di('ajustes: icono, otro grupo, salir', await p.locator('[data-nube="salirgrupo"]').isVisible() && await p.locator('.ajustes-g [data-grupoic]').first().isVisible() && await p.locator('.otro-grupo').isVisible()); await cap('ajustes');
  await p.click('.gr-p[data-nube="editar"]'); await pausa(); di('tocar tu cara edita tu perfil', await p.locator('#pf-nombre').isVisible()); await ev(() => { NUBE.editarPerfil = false; render(); });
  await p.click('.gr-nadie'); await pausa(); di('«no ha ido nadie» lleva a la lista', await ev(() => tab === 'sitios' && fGrupo === 'nadie')); await ev(() => { fGrupo = ''; });
  // Diario y resumen, en Grupo (el resto de lo que había en Más, en nuevo_habitaciones.js)
  await ev(() => ir('grupo')); await pausa(); for (const k of ['diario', 'resumen']) { await p.click(`[data-massec="${k}"]`); await pausa(200); di(`Grupo › ${k}: se abre, uno solo`, await p.locator('.mas-panel').count() === 1 && await ev(() => document.documentElement.scrollWidth <= innerWidth)); await p.click(`[data-massec="${k}"]`); await pausa(100); }
  await ev(() => { save('esc.letra', 'grande'); applyLetra(); render(); });
  for (const v of ['grupo', 'mapa']) { await ev(v => ir(v), v); await pausa(); await ancho(v + ' con letra grande'); } await ev(() => { save('esc.letra', 'compacta'); applyLetra(); });
  // Mapa
  await ev(() => { mpPon([]); MP.sel = null; ir('sitios'); ir('mapa'); }); await pausa(500);
  di('el mapa se ve entero, sin bajar', await ev(() => { const r = document.querySelector('#mapa').getBoundingClientRect(); return r.bottom <= document.querySelector('#tabs').getBoundingClientRect().top + 1 && r.height > innerHeight * .5; }), await ev(() => [document.querySelector('#mapa').getBoundingClientRect().bottom, document.querySelector('#tabs').getBoundingClientRect().top]));
  di('cada punto, del color de su tipo', await ev(() => ['playa', 'mirador', 'pueblo'].every(t => { const a = document.querySelector('.mp-pt.ct-t-' + t), b = document.querySelector(`.mc.ct-t-${t} i`); return a && b && getComputedStyle(a).backgroundColor === getComputedStyle(b).backgroundColor; })));
  await p.click('[data-mptipo="playa"]'); await pausa(); di('solo playas', await ev(() => [...document.querySelectorAll('.mp-pt')].every(b => sitio(b.dataset.mpp).tipo === 'playa') && document.querySelectorAll('.mp-pt').length > 20));
  // (v184) Los botones no se mueven al tocarlos, todos se suman y siempre se ve algo
  const tipos = () => ev(() => [...new Set([...document.querySelectorAll('.mp-pt')].map(b => sitio(b.dataset.mpp).tipo))].sort().join()), x = q => p.locator(q).evaluate(b => b.offsetLeft); await ev(() => { document.querySelector('.mc-fila').scrollLeft = 0; document.querySelector('#mapa').dataset.es = 'el mismo'; });
  const x0 = await x('[data-mptipo="sendero"]'); await p.click('[data-mptipo="sendero"]'); await pausa(); di('senderos se suma a playas, como los demás', await tipos() === 'playa,sendero' && await p.locator('.mc.on').count() === 2, await tipos()); await p.click('[data-mptipo="playa"]'); await pausa(); di('y quitando playas, solo senderos', await tipos() === 'sendero');
  await p.click('[data-mptipo="sendero"]'); await pausa(); di('tocar otra vez el mismo sitio lo quita: la fila no se ha movido', await x('[data-mptipo="sendero"]') === x0 && await ev(() => !mpTipos.size) && await ev(() => document.querySelector('#mapa').dataset.es === 'el mismo'));
  await p.click('[data-mptipo="guachinche"]'); await pausa(); await p.click('.mc.ct-t-todo'); await pausa(); di('«Todo» lo quita todo', await ev(() => !mpTipos.size) && await p.locator('.mc.on').count() === 1);
  await ev(() => { MP.c = [28.27, -16.64]; MP.z = 14; pintarMapa(); }); await p.click('[data-mptipo="playa"]'); await pausa(); di('si a la vista no hay ninguna, se aleja hasta verlas', await ev(() => document.querySelectorAll('.mp-pt').length > 20)); await p.click('.mc.ct-t-todo');
  await ev(() => { ir('sitios'); fTipo = 'museo'; render(); document.querySelector('.sel [data-tab="mapa"]').click(); }); await pausa(); di('desde la lista, el tipo elegido queda a la vista', await ev(() => { const r = document.querySelector('.mc.on').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; })); await ev(() => { mpPon([]); fTipo = ''; render(); });
  await p.click('.mp-mu-btn'); await pausa(); await p.click('[data-mpmuni="Garachico"]'); await pausa(); di('municipios', await ev(() => [...document.querySelectorAll('.mp-pt')].every(b => sitio(b.dataset.mpp).municipio === 'Garachico'))); await ancho('panel de municipios'); await cap('munis'); await p.click('[data-mpmuni=""]'); await p.click('.mp-mu-btn');
  await ev(() => { const b = document.createElement('button'); b.dataset.vermapa = 'teide'; document.body.append(b); b.click(); b.remove(); }); await pausa(500); di('la ficha del mapa cabe dentro', await ev(() => { const a = document.querySelector('.mp-f').getBoundingClientRect(), r = document.querySelector('#mapa').getBoundingClientRect(); return a.top >= r.top && a.bottom <= r.bottom; })); await cap('mapaficha');
  await p.click('.mc-cab [data-tab="sitios"]'); await pausa(); di('«Lista» vuelve a Explorar', await ev(() => tab === 'sitios'));
  di('sin errores: ' + errores, !errores.length); await cerrar(); process.exit(); })().catch(e => { console.error('❌ Error', e.message); process.exit(1); });
