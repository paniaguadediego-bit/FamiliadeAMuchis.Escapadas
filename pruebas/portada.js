// v30: portada de Planes (bienvenida, botones rápidos, carruseles, calendario de 2 semanas). Uso: node pruebas/portada.js
const P = require('./comun');
(async () => {
  const { p, errores, cerrar } = await P.abrir();
  console.log('Sin grupo:', (await p.textContent('.portada-tx')).replace(/\s+/g, ' ').trim());
  await P.conGrupo(p); await P.tab(p, 'finde');
  // (v127) «¿Algo más?» (➕ Plan, 🎲, 🎭) oculto por ahora: no debe salir.
  console.log('Sin «¿Algo más?»:', await p.locator('.pl-mas, [data-panel]').count() === 0);
  console.log('Calendario (esta semana y 4 más):', await p.locator('.cal-d').count(), 'días');
  console.log('Captura:', await P.captura(p, 'portada'));
  console.log('Errores de página:', errores.length ? errores.join(' | ') : 'ninguno');
  await cerrar(); process.exit(errores.length ? 1 : 0);
})();
