// (v196) Repaso antes de compartir: senderos circulares de verdad, nombres limpios, sin repetidos ni anuncios. Uso: node pruebas/antes_compartir.js
const { ok, abrir, captura } = require('./comun');
(async () => {
  const { p, errores, cerrar } = await abrir({ dispositivo: 'iPhone 13' }); const ev = (f, x) => p.evaluate(f, x);
  await p.waitForFunction(() => AGENDAS_LISTAS && Object.keys(TRAZOS).length);
  const mal = await ev(() => SITIOS.filter(s => s.km && TRAZOS[s.id]).filter(s => { const t = TRAZOS[s.id], a = t[0], b = t[t.length - 1], d = Math.hypot((a[0] - b[0]) * 111.2, (a[1] - b[1]) * 97.9); return s.circular ? d > .4 && d > s.km * .1 : d < .02 && s.km >= 1; }).map(s => s.id));
  ok('«circular» solo si el trazado vuelve al inicio', !mal.length, mal);
  ok('nombres: mayúsculas, siglas, comillas y letras de adorno', await ev(() => nombreLimpio('XLII SAN SILVESTRE LAGUNERA') === 'XLII San Silvestre Lagunera' && nombreLimpio('PHE FESTIVAL 2027') === 'PHE Festival 2027' && nombreLimpio('El ¨Aladdín¨ de hoy') === 'El «Aladdín» de hoy' && nombreLimpio('𝐂𝐚𝐦𝐩𝐚 de La Laguna') === 'Campa de La Laguna' && nombreLimpio('Orlando') === 'Orlando'));
  const r = await ev(() => { const g = (clave, l) => { AGENDAS[clave] = { ...AGENDAS[clave], eventos: l.map(e => ({ municipio: 'Arona', lugar: '', extracto: '', url: 'https://ejemplo.org', categoria: 'otros', ...e })) }; }; const [a, b] = Object.keys(FUENTE_AG), d = n => isoMas(hoyISO(), n);
    for (const k of Object.keys(FUENTE_AG)) AGENDAS[k] = null;
    g(a, [{ id: 'x1', nombre: 'Navidad en Arona', desde: d(-9), hasta: d(9) }, { id: 'x2', nombre: 'Velas de Disney', desde: d(5), hasta: d(5) }, { id: 'x3', nombre: 'Taller de barro', desde: d(1), hasta: d(1) }]);
    g(b, [{ id: 'y1', nombre: 'Navidad en Arona 2026 - 2027', desde: d(-3), hasta: d(8) }, { id: 'y2', nombre: 'Velas de Disney', desde: d(3), hasta: d(5) }, { id: 'y3', nombre: 'Taller de barro', desde: d(6), hasta: d(6) }, { id: 'y4', nombre: 'Pase previo para los medios del musical', desde: d(2), hasta: d(2) }]);
    cargarAgenda(AGENDAS[b], b); return { ids: AGENDA_SITIOS.map(s => s.id).sort().join(), nota: (AGENDA_SITIOS.find(s => s.id === 'x2') || {}).verificar || '', alias: AGENDA_ALIAS.y1 }; });
  ok('el mismo evento con otro inicio sale una vez; en fechas sueltas distintas, dos; sin pases de prensa', r.ids === 'x1,x2,x3,y3' && r.alias === 'x1', r);
  ok('si otra agenda da más días, se dice', /Otra agenda/.test(r.nota), r.nota);
  await p.reload(); await p.waitForFunction(() => AGENDAS_LISTAS && Object.keys(TRAZOS).length); await ev(() => { const b = document.createElement('button'); b.dataset.irficha = 'sen-pr-tf-06-3'; document.querySelector('#view').append(b); b.click(); }); await p.waitForTimeout(900);
  ok('el aviso se lee en la ficha', await p.locator('.ficha[open]', { hasText: 'no vuelve al inicio' }).filter({ hasText: 'mira antes cómo volver' }).count() === 1); await captura(p, 'sendero_no_circular');
  ok('sin errores', !errores.length, errores); await cerrar(); process.exit();
})().catch(e => { console.error('❌ Error', e.message); process.exit(1); });
