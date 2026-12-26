// v139: las 3 agendas nuevas (tenerife.music, hoytenerife.app, canarias.events) entran en Eventos, sin repetidos y con su fuente.
// Uso: node pruebas/agendas_otras.js
const P = require('./comun');
(async () => {
  const { p, errores, cerrar } = await P.abrir();
  await P.tab(p, 'eventos'); await p.waitForTimeout(2500);
  const r = await p.evaluate(() => {
    const por = pre => SITIOS.filter(s => String(s.id).startsWith(pre));
    const nombres = SITIOS.filter(s => s.agenda).map(s => s.nombre.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() + '|' + s.cuando.lista[0][0]);
    const nuevos = SITIOS.filter(s => /^(tm|ht|ce)-/.test(s.id));
    return { tm: por('tm-').length, ht: por('ht-').length, ce: por('ce-').length, repetidos: nombres.length - new Set(nombres).size,
      fuentes: [...new Set(nuevos.map(s => s.fuente))], verificar: nuevos.every(s => s.verificar || (s.id.startsWith('ce-') && s.lugar === 'Plaza de Valle de Guerra')) /* (v190) año comprobado con otra fuente */, todos: SITIOS.filter(s => s.agenda).length };
  });
  console.log('Eventos por fuente nueva → tenerife.music:', r.tm, '| hoytenerife:', r.ht, '| canarias.events:', r.ce, '| total agendas:', r.todos);
  console.log('Con ⚠️ VERIFICAR todos:', r.verificar, '| nombre y día repetidos:', r.repetidos, '| fuentes:', r.fuentes.join(' · '));
  const id = await p.evaluate(() => { const s = SITIOS.find(s => /^(ht|ce|tm)-/.test(s.id)); return s ? s.id : ''; });
  if (id) { await p.evaluate(i => { location.hash = '#f=' + i; }, id); await p.waitForTimeout(600); console.log('Ficha de', id, 'abre:', await p.locator('#f-' + id).count() > 0); }
  console.log('Captura:', await P.captura(p, 'agendas_otras'));
  console.log('Errores de página:', errores.length ? errores.join(' | ') : 'ninguno');
  await cerrar(); process.exit(errores.length ? 1 : 0);
})();
