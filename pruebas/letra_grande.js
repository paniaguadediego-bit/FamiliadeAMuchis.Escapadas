// v168: con letra grande y móvil bajo (360×640), nada se sale por los lados ni queda debajo de la barra: pestañas, ventanas y formularios. Uso: node pruebas/letra_grande.js
const { abrir, conGrupo, ok } = require('./comun');
(async () => {
  const { p, errores, cerrar } = await abrir(); p.setDefaultTimeout(6000); await p.waitForFunction(() => AGENDAS_LISTAS); await conGrupo(p); await p.setViewportSize({ width: 360, height: 640 });
  await p.evaluate(() => { save('esc.letra', 'grande'); applyLetra(); __store.planes = { x: { isla: 'tenerife', hasta: '', nota: 'Llevar abrigo', propone: 'u2', apuntados: ['u2'], sitioId: '', destino: 'Asadero con un nombre larguísimo en Las Raíces', fecha: masDias(hoyISO(), 1) } }; __emit('planes'); render(); });
  const mira = async (n, q) => { await p.waitForTimeout(350); const r = await p.evaluate(q => { const raiz = document.querySelector(q || '#view'), mal = []; if (!raiz) return ['no está']; if (document.documentElement.scrollWidth > innerWidth) mal.push('la página se desplaza de lado');
    const desliza = x => { for (let e = x.parentElement; e && e !== document.body; e = e.parentElement) if (/auto|scroll/.test(getComputedStyle(e).overflowX) && e.scrollWidth > e.clientWidth + 2) return true; return false; };
    raiz.querySelectorAll('button, a, select, input, textarea, h2, h3').forEach(x => { const r = x.getBoundingClientRect(); if (!r.width || !x.checkVisibility() || x.closest('svg') || desliza(x)) return; if (r.right > innerWidth + 1 || r.left < -1) mal.push(`${x.tagName}.${x.className} ${x.id} ${x.textContent.trim().slice(0, 20)}`); });
    if (q) { const b = raiz.getBoundingClientRect(); if (b.bottom > innerHeight + 1 && getComputedStyle(raiz).position !== 'absolute') mal.push('la ventana acaba fuera'); } return [...new Set(mal)].slice(0, 5); }, q); ok(n, !r.length, r); };
  const pon = v => p.evaluate(v => ir(v), v);
  for (const t of ['finde', 'explorar', 'mapa', 'eventos', 'teatro', 'cine', 'tiempo', 'grupo', 'mas']) { await pon(t); await mira(t); }
  await p.click('#buscabtn'); await p.fill('#busca-q', 'playa'); await mira('buscador', '.busca-capa'); await p.keyboard.press('Escape');
  await pon('finde'); await p.locator('[data-verplan]').first().click(); await mira('ventana del plan', '.plan-hoja'); await p.click('.plan-x');
  await p.evaluate(() => { const b = document.createElement('button'); b.dataset.plan = 'abrir'; b.dataset.sabado = proximoSabado(); b.dataset.carrusel = '0'; document.querySelector('#view').append(b); b.click(); }); await p.waitForTimeout(300); await p.evaluate(() => { document.querySelectorAll('#view details').forEach(d => { if (d.querySelector('#pl-op2')) d.open = true; }); });
  await mira('proponer un plan'); ok('las fechas del plan caben enteras', await p.evaluate(() => { const c = document.querySelector('#pl-fecha'), f = c && c.closest('.row').parentElement.getBoundingClientRect(); return !!c && [...document.querySelectorAll('#pl-fecha, #pl-hasta, #pl-op2, #pl-op3')].every(x => { const r = x.getBoundingClientRect(); return r.width > 120 && r.right <= f.right + 1; }); }));
  await pon('teatro'); await p.click('[data-zona]'); await p.click('[data-znabre="sur"]'); await mira('ventana de la zona', '.zn'); await p.click('[data-znok]');
  await pon('eventos'); await p.locator('[data-propio]').first().click(); await mira('añadir un evento');
  for (const k of ['favoritos', 'festivos', 'diario', 'resumen', 'fotos', 'copia', 'instalar', 'datos', 'borrar']) { await p.evaluate(k => { abrirSec(k); }, k); await mira('Más · ' + k); }
  await p.evaluate(() => { confirmar({ titulo: '¿Borrar todas tus marcas de este grupo?', texto: 'También las que ve el grupo.', si: 'Borrar todas', peligro: true }); }); await mira('confirmar', '.confirma'); await p.keyboard.press('Escape');
  await p.evaluate(() => { abrirBienvenida(); }); for (const n of [1, 2, 3]) { await mira('bienvenida ' + n, '.bv'); if (n < 3) await p.click('[data-bienvenida="seguir"]'); }
  ok('sin errores: ' + errores, !errores.length); await cerrar(); process.exit(); })().catch(e => { console.error('❌ Error', e.message); process.exit(1); });
