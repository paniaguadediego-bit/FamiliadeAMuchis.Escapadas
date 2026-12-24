// v167: con letra grande y en móviles bajos, el menú de la cabecera (el del diseño de antes: en el nuevo ya no hay menú, `nuevo_habitaciones.js`) acaba encima de la barra y se llega a todo. Uso: node pruebas/menu_letra.js
const { abrir, conGrupo, ok } = require('./comun');
(async () => { await Promise.all([[false, true], [false, false]].map(async ([diseno, sencillo]) => {
  const { p, errores, cerrar } = await abrir({ diseno, sencillo }); p.setDefaultTimeout(8000); await p.waitForFunction(() => AGENDAS_LISTAS); await conGrupo(p);
  await p.evaluate(() => { NUBE.misGrupos = [{ id: 'PRUEBA23', nombre: 'Familia', n: 3 }, { id: 'X', nombre: 'Hermanos', n: 2 }]; });
  for (const letra of ['compacta', 'grande']) for (const [width, height] of [[412, 839], [360, 640], [320, 560]]) {
    const m = `${diseno ? 'nuevo' : 'de siempre'} · ${sencillo ? 'sencillo' : 'completo'} · ${letra} ${width}×${height}: `;
    await p.evaluate(l => { save('esc.letra', l); applyLetra(); render(); }, letra); await p.setViewportSize({ width, height }); await p.waitForTimeout(150); await p.click('#menubtn'); await p.waitForTimeout(300);
    const r = await p.evaluate(() => { const x = document.querySelector('.menu-pop'), b = x.getBoundingClientRect(); return { abajo: b.bottom, barra: document.querySelector('#tabs').getBoundingClientRect().top, sobra: x.scrollHeight - x.clientHeight, ancho: x.scrollWidth <= x.clientWidth }; });
    ok(m + 'acaba encima de la barra', r.abajo <= r.barra && r.ancho, r); if (diseno && width === 412) ok(m + 'cabe entero', r.sobra <= 1, r);
    await p.mouse.move(width - 100, 200); await p.mouse.wheel(0, 900); await p.waitForTimeout(200);
    const u = await p.evaluate(() => { const a = document.querySelector('[data-setletra="grande"]'); if (!a) return null; const b = a.getBoundingClientRect(); return { toca: a.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2)), y: document.querySelector('.menu-pop').scrollTop, pag: scrollY }; });
    ok(m + 'se llega al último botón', u && u.toca, u);
    if (letra === 'grande' && height === 560) { await p.click('[data-tema="light"]'); await p.waitForTimeout(150); ok(m + 'al cambiar el tema no vuelve arriba', u.y > 0 && await p.evaluate(() => document.querySelector('.menu-pop').scrollTop) >= u.y - 2, u.y); }
    await p.keyboard.press('Escape'); }
  ok('sin errores: ' + errores, !errores.length); await cerrar(); })); process.exit(); })().catch(e => { console.error('❌ Error', e.message); process.exit(1); });
