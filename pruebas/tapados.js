// v155: ningún botón visible queda tapado por otra cosa (se vería, pero el toque iría a otro sitio). Uso: node pruebas/tapados.js
const { abrir, conGrupo, tab, ok } = require('./comun');
// Los que no reciben su propio toque en el centro, tras llevar cada uno al medio de la pantalla.
const TAPADOS = () => { const mal = [], v = e => e.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  document.documentElement.style.scrollBehavior = 'auto';
  for (const b of [...document.querySelectorAll('button, a[href], summary, select, input')].filter(v).slice(0, 260)) {
    if (b.classList.contains('mp-pt')) continue; // los sitios juntos del mapa se separan con el zoom
    b.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
    const r = b.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2; if (r.width < 2 || r.height < 2 || x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) continue;
    const e = document.elementFromPoint(x, y); if (!e || b.contains(e) || (e.closest('label') && e.closest('label').contains(b)) || (e.tagName === 'LABEL' && e.control === b)) continue;
    if (b.classList.contains('pf-ir') && e.closest('.portada-h')) continue; // la foto de la portada: el centro puede caer en un botón suyo
    mal.push(`${(b.getAttribute('aria-label') || b.textContent).trim().slice(0, 40)} ← ${e.tagName}.${e.className}`); }
  scrollTo(0, 0); return [...new Set(mal)]; };
(async () => {
    const { p, errores, cerrar } = await abrir(); p.setDefaultTimeout(8000); await p.waitForFunction(() => AGENDAS_LISTAS);
    await conGrupo(p); const mira = async n => { await p.waitForTimeout(700); const t = await p.evaluate(TAPADOS); ok(`${n}: nada tapado`, !t.length, t.slice(0, 6)); };
    for (const t of ['finde', 'sitios', 'mapa', 'eventos', 'teatro', 'cine', 'tiempo', 'grupo', 'mas']) { await p.evaluate(t => { ir(t); render(); }, t); await mira(t); }
    ok('sin errores: ' + errores, !errores.length); await cerrar();
  process.exit();
})().catch(e => { console.error('Error', e.message); process.exit(1); });
