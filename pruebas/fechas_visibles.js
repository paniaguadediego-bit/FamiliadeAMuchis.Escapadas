// (v205) La casilla de la fecha se lee en Eventos y Festivos, en claro y oscuro, y la finca no comparte clases con el resto. Uso: node pruebas/fechas_visibles.js
const fs = require('fs'), path = require('path'), { ok, abrir, captura } = require('./comun'), raiz = path.join(__dirname, '..');
(async () => {
  const finca = ['juego.js', 'casas.js', 'oficios.js', 'animales.js'], clases = f => new Set([...fs.readFileSync(path.join(raiz, f), 'utf8').matchAll(/class="([^"]*)"/g)].flatMap(m => m[1].match(/\b(?:fi|of|bi|ca)-[a-z0-9]+\b/g) || []));
  const suyas = new Set(finca.flatMap(f => [...clases(f)])), choca = fs.readdirSync(raiz).filter(f => f.endsWith('.js') && !finca.includes(f)).flatMap(f => [...clases(f)].filter(c => suyas.has(c)).map(c => `${f}: ${c}`)); ok('la finca no comparte clases con el resto', !choca.length, choca);
  const { p, errores, cerrar } = await abrir({ dispositivo: 'Pixel 7' }); await p.waitForFunction(() => AGENDAS_LISTAS);
  const mira = () => p.evaluate(() => { // contraste del número con el fondo de su casilla, y sin dibujo detrás
    const n = c => c.match(/[\d.]+/g).map(Number), lum = c => { const [r, g, b] = n(c).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; }, l = [...document.querySelectorAll('#view .fi-d')].filter(e => e.offsetWidth);
    return { n: l.length, mal: l.filter(e => { const s = getComputedStyle(e), f = n(s.backgroundColor); if (f.length > 3 && f[3] < 1) return true; const a = lum(s.backgroundColor), b = lum(getComputedStyle(e.querySelector('b') || e).color); return s.backgroundImage !== 'none' || (Math.max(a, b) + .05) / (Math.min(a, b) + .05) < 4.5; }).length }; });
  for (const tema of ['light', 'dark']) {
    await p.evaluate(t => { document.documentElement.dataset.theme = t; ir('eventos'); }, tema); await p.waitForTimeout(300); let vistas = 0;
    for (const t of ['Estos días', 'Más adelante', 'Nuevo']) { const b = p.locator('#view button', { hasText: t }).first(); if (!await b.count()) { ok(`está la vista ${t}`, false); continue; } await b.click(); await p.waitForTimeout(300); const r = await mira(); vistas += r.n; ok(`${tema}, ${t}: ${r.n} fechas legibles`, r.mal === 0, r); if (t === 'Más adelante') await captura(p, 'fechas_' + tema); }
    ok(`${tema}: hay fechas que mirar`, vistas > 5);
    await p.evaluate(() => { const d = document.createElement('div'); d.className = 'fest'; d.innerHTML = '<ul><li><span class="fi-d"><small>vie</small><b>25</b><small>dic</small></span></li></ul>'; document.getElementById('view').append(d); }); const f = await mira(); ok(`${tema}, festivos: legible`, f.mal === 0 && f.n > 0, f);
  }
  ok('sin errores', !errores.length, errores); await cerrar(); process.exit();
})().catch(e => { console.error('❌ Error', e.message); process.exit(1); });
