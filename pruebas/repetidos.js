// v147: repetidos entre agendas, enlaces de fuera solo http/https y municipios abiertos al filtrar por 🧸 o colección.
const { abrir, tab, ok } = require('./comun');
(async () => {
  const { p, errores, cerrar } = await abrir();
  await p.waitForFunction(() => AGENDAS_LISTAS);
  const r = await p.evaluate(() => {
    const e = (nombre, municipio, lugar, x = {}) => firmaEv({ nombre, municipio, lugar, categoria: 'otros', desde: '2027-01-05', hasta: '2027-01-05', ...x });
    const LL = 'San Cristóbal de La Laguna', SC = 'Santa Cruz de Tenerife', m = (a, b) => mismoEvento(e(...a), e(...b)) && mismoEvento(e(...b), e(...a));
    const si = [
      [['El fantasma de la ópera', SC, 'Auditorio de Tenerife'], ['The Phantom of the Opera', SC, 'Auditorium of Tenerife']],
      [['XI San Silvestre Tejinera', LL, 'Calle José Antonio Rodríguez'], ['11.ª carrera de San Silvestre de Tejina', LL, 'Plaza de la Iglesia, Tejina']],
      [['XLII SAN SILVESTRE LAGUNERA', LL, ''], ['42.ª Carrera de San Silvestre de La Laguna', LL, 'Historic centre of San Cristóbal']],
      [['Candlelight: Clásicos del Rock', LL, 'Espacio Mutua Tinerfeña'], ['Candlelight: Rock Classics', LL, 'Espacio Mutua Tinerfeña']],
      [['Cabalgata de SS.MM. Los Reyes Magos de Oriente', SC, ''], ['Procesión de Sus Majestades los Reyes Magos de Oriente', SC, 'Avenida de Bélgica']],
      [['Grito — Hovik Keuchkerian', LL, 'C. Obispo Rey Redondo, 50'], ['Grito', LL, 'Teatro Leal']],
      [["'ON AIR'", LL, 'C. Obispo Rey Redondo, 50'], ['Festival #En Paralelo 2027 - On Air - Teatro Leal de La Laguna', LL, 'Teatro Leal']],
      [['Campanadas 2027', 'La Orotava', ''], ['Campanadas', 'La Orotava', 'Plaza de la Constitución']],
      [['Espectáculo Arona', 'Arona', 'Auditorio Infanta Leonor'], ['Espectáculo', 'Arona', 'Auditorio Infanta Leonor']],
      [['Shado el Cleptómago', 'Arona', 'Auditorio Infanta Leonor'], ['Shado en Los Cristianos - Tenerife', 'Arona', 'Auditorio Infanta Leonor']],
      [['K42 Anaga Marathon', SC, ''], ['La K42 Canarias Anaga Maratón entra en escena', SC, '']],
      [['Navidad en Adeje', 'Adeje', '', { hasta: '2027-01-20' }], ['Navidad en Adeje 2026 - 2027', 'Adeje', '', { hasta: '2027-01-15' }]],
      [['Inauguración del Carnaval de Santa Cruz de Tenerife 2027', SC, SC], ['Ceremonia de apertura del Carnaval de Santa Cruz de Tenerife 2027', SC, 'Plaza de España']],
      [['Carnaval de Santa Cruz de Tenerife 2027', SC, 'Recinto Ferial', { hasta: '2027-02-28' }], ['Programa del Carnaval de Santa Cruz de Tenerife 2027', SC, '', { hasta: '2027-02-28' }]],
      [['Jazz in the Hall - Groove Elation, en el Teatro El Sauzal', 'El Sauzal', 'Sala Polivalente'], ['Sesión de «Jazz in the hall» en el Teatro El Sauzal', 'El Sauzal', 'Teatro El Sauzal']]];
    const no = [
      [['Inauguración del Carnaval de Santa Cruz de Tenerife 2027', SC, ''], ['Carnaval de Santa Cruz de Tenerife 2027', SC, '', { hasta: '2027-02-28' }]],
      [['Carnaval de Arona', 'Arona', '', { hasta: '2027-02-28' }], ['Carnaval de Adeje', 'Adeje', '', { hasta: '2027-02-28' }]],
      [['Apertura del Carnaval', SC, ''], ['Concurso de murgas del Carnaval', SC, '']],
      [['Paseo ganadero «Promesa Camino a San Antonio 2027»', 'La Matanza de Acentejo', 'VARIOS'], ['Pateada hasta San Antonio', 'La Matanza de Acentejo', 'Calle Baile']],
      [['El Buzón Real hace 19 paradas', 'Arona', ''], ['Diciembre 2026 en Arona', 'Arona', '']],
      [['Cabalgata de Reyes Magos', 'Arona', ''], ['Cabalgata de Reyes Magos', 'Adeje', '']],
      [['Taller de Reyes Magos', SC, ''], ['Cabalgata de Reyes Magos', SC, '']],
      [['Candlelight: Tributo a Michael Jackson', LL, 'Espacio Mutua Tinerfeña'], ['Candlelight: Ed Sheeran y Coldplay', LL, 'Espacio Mutua Tinerfeña']],
      [['Concierto', LL, 'Teatro Leal'], ['Concierto de Fulano', LL, 'Búho Club']],
      [['43º FIMC: Orquesta Sinfónica de Viena', SC, 'Auditorio'], ['Suite Atlántica | 43º FIMC #EnParalelo', SC, 'La Granja']],
      [['Grito', LL, 'Teatro Leal'], ['Grito de calle', LL, 'Búho Club']]];
    const mapa = si.filter(([a, b]) => !m(a, b)).map(x => x[0][0]), mal = no.filter(([a, b]) => m(a, b)).map(x => x[0][0]);
    const t0 = performance.now(); mezclarSitios(); cargarAgenda(AGENDAS.tenerife, 'tenerife'); mezclarSitios(); const ms = performance.now() - t0;
    const al = Object.entries(AGENDA_ALIAS);
    return { mapa, mal, ms, al: al.length, resuelve: al.every(([a, b]) => sitio(a) && sitio(a).id === b),
      web: ['https://a.es/x', 'http://a.es', 'www.a.es/b', 'javascript:alert(1)', 'data:text/html,x', '', 'mi casa'].map(webDe) };
  });
  ok('une los que son el mismo: faltan [' + r.mapa + ']', !r.mapa.length);
  ok('no une los distintos: sobran [' + r.mal + ']', !r.mal.length);
  ok(`los repetidos llevan al que se enseña (${r.al})`, r.resuelve);
  ok('juntar todas las agendas es rápido: ' + Math.round(r.ms) + ' ms', r.ms < 400);
  ok('enlaces: solo http/https, y «www.» se completa', JSON.stringify(r.web) === JSON.stringify(['https://a.es/x', 'http://a.es', 'https://www.a.es/b', '', '', '', '']));
  const fic = await p.evaluate(() => fichaHTML({ ...SITIOS[0], id: 'g-x', propio: true, url: 'javascript:alert(1)' }));
  ok('una ficha del grupo con enlace malo no lo pinta', !fic.includes('javascript:'));
  await tab(p, 'sitios');
  const ab = await p.evaluate(() => { fCol = Object.keys(COLECCIONES)[0]; render(); const d = [...document.querySelectorAll('details.muni')]; return [d.length, d.filter(x => x.open).length]; });
  ok('con una colección, los municipios salen abiertos: ' + ab, ab[0] > 0 && ab[0] === ab[1]);
  ok('sin errores: ' + errores, !errores.length);
  await cerrar();
})();
