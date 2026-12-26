// (v198) Atrás: cierra lo abierto, vuelve a Planes y, en Planes, solo sale a la segunda. Uso: node pruebas/atras.js
const { ok, abrir, captura } = require('./comun');
(async () => {
  const { p, errores, cerrar } = await abrir({ dispositivo: 'Pixel 7' }); p.setDefaultTimeout(6000); const ev = (f, x) => p.evaluate(f, x), pausa = (t = 300) => p.waitForTimeout(t);
  const url = p.url().split('#')[0], atras = async () => { await ev(() => { setTimeout(() => history.back()); }); await pausa(); }, dentro = () => p.url().startsWith('http'), aviso = () => p.locator('.sale-av').count();
  const nueva = async (h = '') => { await p.goto('about:blank'); await p.goto(url + h); await p.waitForFunction(() => typeof AGENDAS_LISTAS !== 'undefined' && AGENDAS_LISTAS); await pausa(); };
  await nueva(); await p.mouse.wheel(0, 900); await pausa(); const y = await ev(() => scrollY);
  await atras(); ok('en Planes, el primero avisa y no mueve la página', dentro() && await aviso() === 1 && y > 100 && Math.abs(await ev(() => scrollY) - y) < 5, y); await captura(p, 'atras_aviso');
  await pausa(2700); ok('el aviso se va solo', await aviso() === 0); await atras(); ok('y pasado el rato vuelve a avisar', dentro() && await aviso() === 1);
  await p.click('#tabs [data-tab="eventos"]'); await pausa(); ok('si sigue usando la app, el aviso se quita', await aviso() === 0);
  await atras(); ok('desde otra pestaña, a Planes', await ev(() => tab === 'finde') && await aviso() === 0); await atras(); ok('luego avisa', dentro() && await aviso() === 1);
  await atras(); await pausa(500); ok('y a la segunda sale', p.url() === 'about:blank', p.url());
  await nueva(); for (const t of ['eventos', 'finde', 'sitios', 'mapa', 'grupo', 'finde']) { await p.evaluate(x => ir(x), t); await pausa(80); }
  await atras(); ok('tras pasear por la barra, avisa igual', dentro() && await aviso() === 1); await atras(); await pausa(500); ok('y no quedan pasos de más', p.url() === 'about:blank', p.url());
  await nueva(); await ev(() => ir('eventos')); await pausa();
  for (const [n, abre, sel] of [['el buscador', () => abrirBusca(), '.busca-capa'], ['la zona', () => abrirZona(), '.zn-fondo'], ['una pregunta', () => { confirmar({}); }, '.confirma-fondo']]) {
    await ev(abre); await pausa(150); const antes = await p.locator(sel).count(); await atras(); ok('cierra ' + n + ' y sigue donde estaba', antes === 1 && await p.locator(sel).count() === 0 && await ev(() => tab === 'eventos')); }
  await ev(() => ir('finde')); await ev(() => abrirBusca()); await atras(); ok('también en Planes, sin avisar', dentro() && await p.locator('.busca-capa').count() === 0 && await aviso() === 0);
  await nueva('#f=teide'); await pausa(500); ok('un enlace abre su ficha', await ev(() => tab === 'sitios' && !location.hash)); await atras(); ok('atrás: a Planes', dentro() && await ev(() => tab === 'finde')); await atras(); ok('avisa', dentro() && await aviso() === 1); await atras(); await pausa(500); ok('y sale', p.url() === 'about:blank', p.url());
  await nueva(); await ev(() => { location.hash = 'f=teide'; }); await pausa(500); await atras(); await atras(); ok('enlace con la app abierta: avisa', dentro() && await aviso() === 1); await atras(); await pausa(500); ok('y sale', p.url() === 'about:blank', p.url());
  await nueva(); await p.reload(); await pausa(600); await atras(); ok('tras recargar, avisa', dentro() && await aviso() === 1); await atras(); await pausa(500); ok('y sale', p.url() === 'about:blank', p.url());
  ok('sin errores', !errores.length, errores); await cerrar(); process.exit();
})().catch(e => { console.error('❌ Error', e.message); process.exit(1); });
