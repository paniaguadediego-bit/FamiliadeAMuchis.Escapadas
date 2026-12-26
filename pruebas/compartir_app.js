// (v193) Lo que ve quien recibe la app: tarjeta de WhatsApp, evento por enlace, instalar y cambio de día. Uso: node pruebas/compartir_app.js
const fs = require('fs'), { ok, abrir, captura } = require('./comun');
(async () => {
  const { p, errores, cerrar } = await abrir({ nuevo: true }); p.setDefaultTimeout(6000);
  const ev = (f, x) => p.evaluate(f, x), pausa = (t = 400) => p.waitForTimeout(t), u = p.url().split('#')[0]; await p.waitForFunction(() => AGENDAS_LISTAS);
  const og = await ev(() => document.querySelector('[property="og:image"]').content); ok('tarjeta de WhatsApp con imagen que existe', /^https:/.test(og) && fs.existsSync('icons/' + og.split('/icons/')[1]), og);
  // Instalar
  await ev(() => { const e = new Event('beforeinstallprompt', { cancelable: true }); e.prompt = async () => { window.__inst = 1; }; dispatchEvent(e); });
  await p.click('[data-bienvenida="saltar"]'); await pausa(); await captura(p, 'bienvenida_instalar'); await p.click('.bv [data-instalar]'); await pausa(); ok('la bienvenida instala con un toque', await ev(() => window.__inst === 1) && !(await p.locator('[data-instalar]').count()) && await p.isVisible('.bv'));
  await p.setViewportSize({ width: 360, height: 640 }); await pausa(); ok('en un móvil bajo se llega a «Empezar»', await ev(() => { const r = document.querySelector('[data-bienvenida="fin"]').getBoundingClientRect(); return r.bottom <= innerHeight; }));
  await p.click('[data-bienvenida="fin"]');
  // Eventos por enlace: el título, a la vista
  const ids = await ev(() => { const h = hoyISO(), e = SITIOS.filter(s => s.agenda && proximaVez(s)), l = [e.find(s => proximaVez(s)[0] < h && proximaVez(s)[1] > isoMas(h, 3)), e.find(s => proximaVez(s)[0] > isoMas(h, 9)), e.find(s => proximaVez(s)[0] > h)]; return l.filter(Boolean).map(s => s.id); });
  for (const id of ids) {
    await p.goto('about:blank'); await p.goto(u + '#f=' + encodeURIComponent(id)); await p.waitForFunction(() => AGENDAS_LISTAS); await pausa(1300);
    const r = await ev(i => { const f = document.getElementById('f-' + i), t = f.querySelector('.ct-nom, .t, summary') || f, b = t.getBoundingClientRect(), x = document.elementFromPoint(b.left + 14, b.top + 14); return { a: f.contains(x), y: Math.round(b.top), q: x && x.className }; }, id); ok('enlace al evento ' + id + ': título a la vista', r.a, JSON.stringify(r));
  }
  // Cambio de día con la app abierta
  const lunes = await ev(() => { const d = new Date(); d.setDate(d.getDate() + 7); return d.getTime(); }), antes = await ev(() => palabraSemana().lema);
  await ev(() => { window.__viva = 1; }); await p.clock.setFixedTime(lunes); await ev(() => dispatchEvent(new Event('focus'))); await pausa(1500);
  ok('al volver otro día, se pone al día sola', await ev(() => !window.__viva)); ok('y la palabra es otra', await ev(() => palabraSemana().lema) !== antes, antes);
  await ev(() => { ir('sitios'); window.__viva = 1; }); await pausa(); await p.locator('#view input').first().fill('playa'); await p.clock.setFixedTime(lunes + 864e5); await ev(() => dispatchEvent(new Event('focus'))); await pausa(800); ok('si estás escribiendo, espera', await ev(() => window.__viva === 1 && document.activeElement.value === 'playa'));
  ok('sin errores', !errores.length, errores); await cerrar(); process.exit();
})().catch(e => { console.error('❌ Error', e.message); process.exit(1); });
