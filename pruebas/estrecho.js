// v144: a 188 px (375 con zoom al 200 %), 320 y 375 px nada se sale de la pantalla.
const P = require('./comun');
(async () => {
  const { p, errores, cerrar } = await P.abrir({ sencillo: true }); await P.conGrupo(p);
  const playa = await p.evaluate(() => SITIOS.find(s => s.tipo === 'playa').id);
  for (const w of [188, 320, 375]) {
    await p.setViewportSize({ width: w, height: w < 200 ? 406 : 700 });
    for (const v of ['finde', 'eventos', 'mapa', 'grupo', 'mas', 'ficha']) {
      if (v === 'ficha') { await p.evaluate(i => { location.hash = '#f=' + i; abrirEnlace(); }, playa); await p.waitForTimeout(1100); } else await P.tab(p, v);
      await p.waitForFunction(() => { const m = document.querySelector('main'); return m && !m.getAnimations().some(x => x.playState === 'running'); }); // (v160) medir con la vista ya quieta: entra deslizándose por el lado
      const r = await p.evaluate(() => { const f = [];
        document.querySelectorAll('header *, main *').forEach(e => { const b = e.getBoundingClientRect(); if (!b.width || (b.right <= innerWidth + 1 && b.left >= -1)) return;
          for (let q = e.parentElement; q; q = q.parentElement) if (/auto|scroll/.test(getComputedStyle(q).overflowX) && q !== document.body && q !== document.documentElement) return; // filas que se deslizan
          if (e.closest('.fuente') && getComputedStyle(e.closest('.fuente')).textOverflow === 'ellipsis') return; // se corta con «…»
          if (e.closest('svg, #mapa, .mapa, [class*=rueda], .paginador')) return;
          f.push(e.tagName + '.' + String(e.className).slice(0, 24) + ' ' + Math.round(b.left) + '..' + Math.round(b.right)); });
        const t = document.getElementById('title'); return { fuera: f.length, ej: f.slice(0, 4), cab: Math.round(document.querySelector('header').offsetHeight), titulo: t.scrollWidth <= t.clientWidth + 1 }; });
      if (r.fuera) P.ok(`${w} ${v}: nada se sale`, false);
      console.log(w, v, r.fuera ? 'SE SALE ' + JSON.stringify(r) : `bien (cabecera ${r.cab} px, título entero: ${r.titulo})`);
      if (w === 188 || v === 'finde') await P.captura(p, `estrecho_${v}_${w}`);
    }
  }
  console.log('Errores de página:', errores.length ? errores.join('|') : 'ninguno'); await cerrar(); process.exit(errores.length ? 1 : 0);
})();
