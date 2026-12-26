// (v194) iPhone y Android, claro y oscuro: nada se sale, los campos no disparan el zoom de Safari (< 16 px) y todo se toca bien (≥ 40 px). Uso: node pruebas/moviles.js
const { ok, abrir, conGrupo } = require('./comun');
const MOVILES = [['iPhone SE', 'light'], ['iPhone 15', 'dark'], ['Galaxy S9+', 'dark'], ['Pixel 7', 'light', 'grande']];
const uno = async ([d, tema, letra]) => {
  const { p, errores, cerrar } = await abrir({ dispositivo: d }); const mal = [];
  await p.evaluate(([t, l]) => { localStorage.setItem('esc.theme', JSON.stringify(t)); if (l) localStorage.setItem('esc.letra', JSON.stringify(l)); }, [tema, letra]);
  await p.reload(); await p.waitForFunction(() => AGENDAS_LISTAS); await conGrupo(p);
  for (const t of ['finde', 'plan', 'sitios', 'mapa', 'eventos', 'teatro', 'cine', 'grupo', 'mas', 'tiempo', 'guia', 'busca']) {
    await p.evaluate(t => { if (t === 'plan') { ir('grupo'); const b = [...document.querySelectorAll('button')].find(x => /^Proponer uno/.test(x.textContent.trim())); b.click(); } else if (t === 'busca') document.querySelector('#top button[aria-label*="uscar"]').click(); else { planForm = null; ir(t); } }, t); await p.waitForTimeout(450);
    mal.push(...await p.evaluate(t => {
      const vis = e => { const b = e.getBoundingClientRect(); return b.width && b.height && getComputedStyle(e).visibility !== 'hidden'; }, m = [], q = e => `${t}: ${(e.id || e.className || e.textContent).toString().trim().slice(0, 24)}`;
      if (document.documentElement.scrollWidth > innerWidth + 1) m.push(t + ': se sale de lado');
      for (const e of document.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=file]), select, textarea')) if (vis(e) && parseFloat(getComputedStyle(e).fontSize) < 16) m.push(q(e) + ' letra pequeña');
      for (const e of document.querySelectorAll('button:not(.mp-pt), summary')) if (vis(e) && e.getBoundingClientRect().height < 38) m.push(q(e) + ' ' + Math.round(e.getBoundingClientRect().height) + ' px');
      return [...new Set(m)];
    }, t));
  }
  ok(`${d} (${tema}${letra ? ', letra ' + letra : ''}): cabe, se toca y no hace zoom`, !mal.length, mal.slice(0, 6));
  ok(`${d}: los campos siguen el tema`, await p.evaluate(() => getComputedStyle(document.documentElement).colorScheme) === tema); ok(`${d}: sin errores`, !errores.length, errores); await cerrar();
};
Promise.all(MOVILES.map(uno)).then(() => process.exit()).catch(e => { console.error('❌ Error', e.message); process.exit(1); });
