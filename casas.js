'use strict';
// 🥔 Las casas de la finca (v201, pedidas por el usuario): cada persona o pareja del grupo tiene la suya, en su zona de la isla o en otra isla, y la decora.
// Se guardan en grupos/{gid}/finca/h-{uid de quien la hizo} {isla, muni, barrio, con: [uids], muebles: {casilla: mueble}, pared, suelo}; sin grupo, en `esc.finca`.
// Quién vive dónde es dato personal: solo en Firestore, para el grupo. NUNCA nombres ni barrios de nadie en este código ni en los documentos.
const MUEBLES = { cama: 'Cama', sofa: 'Sofá', mesa: 'Mesa', silla: 'Silla', tele: 'Tele', cocina: 'Cocina', nevera: 'Nevera', estanteria: 'Estantería', lampara: 'Lámpara', alfombra: 'Alfombra', cesta: 'Cesta para animales', hamaca: 'Hamaca', surf: 'Tabla de surf', acuario: 'Acuario', maceta: 'Geranios', barril: 'Barril',
  gramola: 'Gramola', chimenea: 'Chimenea', telescopio: 'Telescopio', futbolin: 'Futbolín', drago: 'Drago', barca: 'Barca',
  cuadro: 'Cuadro del Teide', ventana: 'Ventana', timple: 'Timple', farolillos: 'Farolillos' };
const DE_PARED = ['cuadro', 'ventana', 'timple', 'farolillos'], CA_GRANDE = { cama: 92, sofa: 88, alfombra: 100, hamaca: 92, mesa: 76, estanteria: 84, nevera: 78, cocina: 74, chimenea: 84, futbolin: 84, drago: 84, barca: 80 };
const PAREDES = [['#f3e3c8', 'Crema'], ['#cfe6f5', 'Azul'], ['#f6d0cf', 'Rosa'], ['#cfe8cc', 'Verde'], ['#ffd98a', 'Amarillo'], ['#d9cdf0', 'Lila']], SUELOS = [['#b98252', 'Madera'], ['#c96f4a', 'Barro'], ['#d8d3cb', 'Piedra'], ['#8fb7c9', 'Hidráulico']];
const caPrecio = k => MUEBLES_TIENDA[k] && !ofD().compras.includes(k) ? MUEBLES_TIENDA[k] : 0; let caQuiere = '';
const CA_C = 7, CA_F = 8, CA_PARED = 2; // casillas de la habitación; las 2 primeras filas son pared
let fiSitio = 'huerto', caEdita = false, caMueble = 'cama', caForma = null, caAg = {}, caCorre = 0, caDeshacer = false, caHecho = '';
const caTodas = () => { const d = fiGrupo() ? NUBE.finca : load('esc.finca', null); return (d && d.h) || {}; };
const caGente = id => { const h = caTodas(); return [id, ...(h[id].con || []).filter(u => u !== id && !h[u])].filter(u => !fiGrupo() || NUBE.miembros[u]); };
const caIds = () => Object.keys(caTodas()).filter(id => caGente(id).length).sort();
const caMia = () => { const yo = fiYo(); return caIds().find(id => id === yo) || caIds().find(id => caGente(id).includes(yo)) || null; };
const caPerfil = u => fiGrupo() ? perfilDe(u) : { nombre: '', emoji: 'av-senderista' };
const caNombre = id => { const l = caGente(id).map(u => caPerfil(u).nombre).filter(Boolean); return l.length ? `Casa de ${l.length > 1 ? l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1] : l[0]}` : 'Mi casa'; };
const caDonde = c => [c.barrio, c.isla === 'tenerife' ? c.muni : ISLAS[c.isla].nombre].filter(Boolean).join(', ');
const caLimpia = v => ({ isla: Object.hasOwn(ISLAS, v.isla) ? v.isla : 'tenerife', muni: MUNICIPIOS.includes(v.muni) ? v.muni : '', barrio: String(v.barrio || '').slice(0, 40), con: Array.isArray(v.con) ? v.con.filter(x => typeof x === 'string') : [], muebles: v.muebles && typeof v.muebles === 'object' ? v.muebles : {}, pared: PAREDES[v.pared] ? v.pared : 0, suelo: SUELOS[v.suelo] ? v.suelo : 0 });
// cambios = campos sueltos ('muebles.17'), para que dos que viven juntos puedan decorar a la vez sin pisarse.
function caCambia(id, cambios) {
  const h = caTodas(), c = h[id]; if (!c) return;
  for (const [k, v] of Object.entries(cambios)) { const [a, b] = k.split('.'); if (b === undefined) c[a] = v; else if (v === null) delete c[a][b]; else c[a][b] = v; }
  if (fiGrupo()) { const u = { actualizado: Date.now() }; for (const [k, v] of Object.entries(cambios)) u[k] = v === null ? firebase.firestore.FieldValue.delete() : v; fiCol().doc('h-' + id).update(u).catch(() => { caHecho = 'No se pudo guardar. Prueba otra vez en un rato.'; casasAlDia(); }); }
  else { const d = load('esc.finca', null) || {}; d.h = h; save('esc.finca', d); }
}
function caCrea(v) {
  const id = fiYo(), c = { ...v, muebles: { 8: 'ventana', 11: 'cuadro', 22: 'cama', 40: 'sofa', 45: 'maceta' }, pared: 0, suelo: 0, actualizado: Date.now() };
  if (fiGrupo()) { NUBE.finca.h[id] = c; fiCol().doc('h-' + id).set(c).catch(() => { caHecho = 'No se pudo guardar. Prueba otra vez en un rato.'; casasAlDia(); }); } else { const d = load('esc.finca', null) || {}; d.h = { ...(d.h || {}), [id]: c }; save('esc.finca', d); }
  return id;
}
// De noche los animales de la finca duermen repartidos por las casas; de día están en el campo.
const esNoche = () => { const h = new Date().getHours(); return h < 7 || h >= 20; };
const caAnimales = id => { const l = caIds(), ne = Object.keys(fiDatos().e).length; return !esNoche() ? [] : [...biDeCasa(caGente(id)), ...FI_LOGROS.filter(x => x[2] && ne >= x[0]).map(x => x[2]).filter((_, i) => l[i % l.length] === id)]; }; // los que cría quien vive ahí y los de la finca que tocan

// ---------- pantallas ----------
const fiPestanas = () => `<div class="fi-pest" role="group" aria-label="Parte de la finca">${[['huerto', 'Huerto'], ['costa', 'Costa'], ['monte', 'Monte'], ['cocina', 'Cocina'], ['animales', 'Animales'], ['casas', 'Casas']].map(([k, n]) => `<button data-fisitio="${k}" aria-pressed="${k === (fiSitio === 'huerto' || OF_SITIOS[fiSitio] ? fiSitio : 'casas')}">${n}</button>`).join('')}</div>`;
function viewCasas() {
  if (fiGrupo() && !NUBE.finca) return '<p class="muted">⏳ Abriendo las casas…</p>';
  if (fiSitio !== 'casas' && !caIds().includes(fiSitio)) { fiSitio = 'casas'; caEdita = false; }
  setTimeout(casasMonta); return caForma ? caFormaHTML() : fiSitio === 'casas' ? caMapaHTML() : caCasaHTML(fiSitio);
}
const CA_ISLAS = { 'gran-canaria': [398, 235, 40, 38], fuerteventura: [428, 120, 18, 44], lanzarote: [424, 48, 24, 20], 'la-graciosa': [380, 24, 12, 8], 'la-palma': [34, 70, 20, 34], 'la-gomera': [48, 210, 22, 20], 'el-hierro': [30, 292, 20, 14] };
let caMuni = null;
function caPunto(c) { // dónde va la casa en el mapa (448 × 340): el centro de los sitios del catálogo de su municipio, u otra isla
  if (c.isla !== 'tenerife') { const [x, y] = CA_ISLAS[c.isla]; return [x, y]; }
  if (!caMuni) { caMuni = {}; for (const m of MUNICIPIOS) { const l = SITIOS.filter(s => s.municipio === m && Number.isFinite(s.lat) && !s.agenda); if (l.length) caMuni[m] = [l.reduce((a, s) => a + s.lat, 0) / l.length, l.reduce((a, s) => a + s.lon, 0) / l.length]; } }
  return caXY(caMuni[c.muni] || [28.27, -16.6]);
}
const caXY = ([la, ln]) => [86 + (ln + 16.93) / .83 * 262, 262 - (la - 27.99) / .61 * 218];
function caMapaHTML() {
  const ids = caIds(), h = caTodas(), mia = caMia(), sitio = []; // las que caen juntas se apartan
  const pos = ids.map(id => { let [x, y] = caPunto(h[id]); for (let i = 0; i < 24 && sitio.some(([a, b]) => Math.abs(a - x) < 58 && Math.abs(b - y) < 54); i++) { y += i % 2 ? 0 : 27; x += i % 2 ? (x > 224 ? -30 : 30) : 0; if (y > 296) y = 50; } x = Math.max(32, Math.min(416, x)); y = Math.max(34, Math.min(306, y)); sitio.push([x, y]); return [x, y]; });
  return `<div class="ca-mapa"><canvas id="ca-mapa" width="448" height="340" aria-hidden="true"></canvas>${ids.map((id, i) => `<button data-fisitio="${esc(id)}" style="left:${pos[i][0] / 4.48}%;top:${pos[i][1] / 3.4}%" aria-label="${esc(caNombre(id))}, ${esc(caDonde(h[id]))}">${fiDibujo('casa', 46)}</button>`).join('')}</div>
    ${mia ? '' : '<button data-caforma>Poner mi casa</button>'}
    ${ids.length ? `<div class="ca-lista">${ids.map(id => `<button data-fisitio="${esc(id)}"><span class="ca-caras">${caGente(id).map(u => carita(caPerfil(u))).join('')}</span><span><b>${esc(caNombre(id))}</b><small>${esc(caDonde(h[id]))}</small></span></button>`).join('')}</div>` : '<p class="muted">Aún no hay ninguna. Pon la tuya, di con quién vives y decórala.</p>'}`;
}
function caFormaHTML() {
  const f = caForma, otros = fiGrupo() ? Object.keys(NUBE.miembros).filter(u => u !== (f.id || fiYo())) : [];
  return `<form class="ca-forma" data-caguarda><h3>${f.id ? 'Mudanza' : 'Tu casa'}</h3>
    <label>Isla <select name="isla">${Object.entries(ISLAS).map(([k, v]) => `<option value="${k}" ${k === f.isla ? 'selected' : ''}>${v.nombre}</option>`).join('')}</select></label>
    <label class="ca-muni" ${f.isla === 'tenerife' ? '' : 'hidden'}>Municipio <select name="muni">${MUNICIPIOS.map(m => `<option ${m === f.muni ? 'selected' : ''}>${m}</option>`).join('')}</select></label>
    <label>Barrio o zona <input name="barrio" maxlength="40" value="${esc(f.barrio)}" autocomplete="off" placeholder="Opcional"></label>
    <p class="muted">${fiGrupo() ? 'Lo ve solo tu grupo. ' : 'Se queda en este móvil. '}Pon la zona, no la dirección.</p>
    ${otros.length ? `<fieldset><legend>¿Quién más vive aquí?</legend>${otros.map(u => `<label class="ca-con"><input type="checkbox" name="con" value="${esc(u)}" ${f.con.includes(u) ? 'checked' : ''}> ${carita(caPerfil(u))} ${esc(caPerfil(u).nombre || '')}</label>`).join('')}</fieldset>` : ''}
    <div class="fila-btn"><button type="submit">Guardar</button><button type="button" class="sec" data-canoforma>Cancelar</button></div></form>`;
}
function caCasaHTML(id) {
  const c = caLimpia(caTodas()[id]), mia = caGente(id).includes(fiYo()), pinta = (l, k, sel) => l.map(([col, n], i) => `<button data-ca${k}="${i}" style="--c:${col}" aria-pressed="${i === sel}" aria-label="${k === 'pared' ? 'Pared' : 'Suelo'}: ${n}"></button>`).join('');
  return `<button class="enlace volver-mas" data-fisitio="casas">‹ Casas</button><h2>${esc(caNombre(id))}</h2><p class="muted ca-donde">${esc(caDonde(c))}</p>
    ${mia ? `<div class="ca-barra"><button data-caedita aria-pressed="${caEdita}">${caEdita ? 'Listo' : 'Decorar'}</button>${caEdita ? '' : '<button class="sec" data-caforma="1">Mudanza</button>'}</div>` : ''}
    <p class="ca-msg" role="status">${esc(caHecho)}</p>
    ${caEdita && mia ? `<div class="ca-pal" role="group" aria-label="Mueble">${Object.entries(MUEBLES).map(([k, n]) => `<button data-camueble="${k}" aria-pressed="${k === caMueble}" aria-label="${n}${caPrecio(k) ? `, cuesta ${ofPerras(caPrecio(k))}` : ''}">${fiDibujo(k, 40)}${caPrecio(k) ? `<small>${caPrecio(k)}</small>` : ''}</button>`).join('')}</div>` : ''}
    <div class="ca-hab"><canvas id="ca-hab" width="${CA_C * FI_T}" height="${CA_F * FI_T}" aria-hidden="true"></canvas>${caEdita && mia ? `<div class="ca-cas" role="group" aria-label="Habitación">${Array.from({ length: CA_C * CA_F }, (_, i) => `<button data-cacas="${i}" aria-label="${i < CA_C * CA_PARED ? 'Pared' : 'Suelo'} ${Math.floor(i / CA_C) + 1}-${i % CA_C + 1}: ${MUEBLES[c.muebles[i]] || 'vacío'}"></button>`).join('')}</div>` : ''}</div>
    ${caEdita && mia ? `<div class="ca-col"><span>Pared</span>${pinta(PAREDES, 'pared', c.pared)}</div><div class="ca-col"><span>Suelo</span>${pinta(SUELOS, 'suelo', c.suelo)}</div>${id === fiYo() ? `<button class="enlace" data-cadeshace>${caDeshacer ? 'Tocar otra vez para quitarla con todo' : 'Quitar esta casa'}</button>` : ''}`
      : `<p class="muted">${esNoche() ? caAnimales(id).length ? 'Los animales ya están recogidos.' : '' : 'De día los animales están en el campo. De noche duermen repartidos por las casas.'}</p>`}`;
}
function caAtras() { if (tab !== 'finca' || fiSitio === 'huerto') return false; if (caForma) caForma = null; else if (caEdita) caEdita = false; else if (biE || biForma) { biE = null; biForma = ''; } else if (ofCo) { ofCo = null; ofMsg = ''; } else fiSitio = fiSitio === 'casas' || OF_SITIOS[fiSitio] ? 'huerto' : 'casas'; caHecho = ''; caDeshacer = false; render(); return true; }
function casasAlDia() { if (tab !== 'finca' || fiSitio === 'huerto' || caForma) return; if (OF_SITIOS[fiSitio]) { if (document.querySelector('.of-bajo')) ofAlDia(); else render(); return; } const f = document.activeElement, s = f && ['cacas', 'camueble', 'capared', 'casuelo', 'caedita'].find(k => f.dataset[k] !== undefined), q = s && `[data-${s}="${f.dataset[s]}"]`; render(); if (q) { const b = document.querySelector(q); if (b) b.focus({ preventScroll: true }); } }
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || tab !== 'finca') return; const D = b.dataset;
  if (D.fisitio !== undefined) { fiSitio = D.fisitio; caEdita = false; caForma = null; caHecho = ''; ofMsg = ''; ofCo = null; biE = null; biForma = ''; biComida = false; caDeshacer = false; caAg = {}; render(); return scrollTo(0, 0); }
  if (D.caforma !== undefined) { caForma = D.caforma ? { id: fiSitio, ...caLimpia(caTodas()[fiSitio]) } : { isla: 'tenerife', muni: MUNICIPIOS[0], barrio: '', con: [] }; render(); return scrollTo(0, 0); }
  if (D.canoforma !== undefined) { caForma = null; return render(); }
  if (D.caedita !== undefined) { caEdita = !caEdita; caDeshacer = false; caHecho = caEdita ? 'Elige un mueble y toca dónde va. Tocar un mueble puesto lo quita.' : ''; return casasAlDia(); }
  if (D.camueble && caPrecio(D.camueble)) { // de la tienda: el primer toque dice el precio y el segundo lo compra
    const k = D.camueble, d = ofD(), pr = caPrecio(k); if (d.perras < pr) caHecho = `${MUEBLES[k]}: cuesta ${pr} y tienes ${ofPerras(d.perras)}.`; else if (caQuiere !== k) { caQuiere = k; caHecho = `${MUEBLES[k]}: cuesta ${pr} de tus ${d.perras} perras. Toca otra vez para comprarlo.`; } else { d.perras -= pr; d.compras.push(k); ofGuarda(); caQuiere = ''; caMueble = k; caHecho = `🎉 ${MUEBLES[k]}: comprado. Toca el suelo donde lo quieras.`; } return casasAlDia();
  }
  if (D.camueble) { caMueble = D.camueble; caHecho = `${MUEBLES[caMueble]}: toca ${DE_PARED.includes(caMueble) ? 'la pared' : 'el suelo'}.`; return casasAlDia(); }
  if (D.cacas !== undefined) {
    const i = +D.cacas, c = caLimpia(caTodas()[fiSitio]), pared = i < CA_C * CA_PARED; if (c.muebles[i]) { caHecho = `${MUEBLES[c.muebles[i]] || 'Mueble'}: quitado.`; caCambia(fiSitio, { ['muebles.' + i]: null }); }
    else if (pared !== DE_PARED.includes(caMueble)) caHecho = `${MUEBLES[caMueble]} va en ${pared ? 'el suelo' : 'la pared'}.`; else { caHecho = `${MUEBLES[caMueble]}: puesto.`; caCambia(fiSitio, { ['muebles.' + i]: caMueble }); } return casasAlDia();
  }
  if (D.capared !== undefined) { caCambia(fiSitio, { pared: +D.capared }); return casasAlDia(); }
  if (D.casuelo !== undefined) { caCambia(fiSitio, { suelo: +D.casuelo }); return casasAlDia(); }
  if (D.cadeshace !== undefined) { if (!caDeshacer) { caDeshacer = true; return casasAlDia(); } const id = fiSitio, h = caTodas(); delete h[id]; if (fiGrupo()) fiCol().doc('h-' + id).delete().catch(() => {}); else { const d = load('esc.finca', {}); d.h = h; save('esc.finca', d); } caDeshacer = caEdita = false; fiSitio = 'casas'; render(); }
});
document.addEventListener('change', e => { if (e.target.name === 'isla' && e.target.closest('.ca-forma')) document.querySelector('.ca-muni').hidden = e.target.value !== 'tenerife'; });
document.addEventListener('submit', e => {
  const f = e.target.closest('[data-caguarda]'); if (!f) return; e.preventDefault(); const F = new FormData(f), isla = F.get('isla'), v = { isla, muni: isla === 'tenerife' ? F.get('muni') : '', barrio: (F.get('barrio') || '').trim().slice(0, 40), con: F.getAll('con').slice(0, 6) }, id = caForma.id;
  if (id && id !== fiYo() && !v.con.includes(fiYo())) v.con.push(fiYo()); if (id) caCambia(id, v); caForma = null; fiSitio = id || caCrea(v); caAg = {}; render(); scrollTo(0, 0);
});

// ---------- dibujo ----------
function casasMonta() {
  for (const [im, src] of [[fiImg, 'icons/finca.png'], [fiCaras, 'icons/avatares.png']]) { if (!im.src) { im.onload = () => { fiFondo = null; fiPinta(); }; im.src = src; } if (!im.complete) im.addEventListener('load', caPinta, { once: true }); }
  caPinta(); if (caCorre || fiQuieto()) return; let antes = performance.now();
  const paso = t => { caCorre = 0; if (tab !== 'finca' || document.hidden || !document.getElementById('ca-hab')) return; caCorre = requestAnimationFrame(paso); if (t - antes < 28) return; const dt = Math.min(80, t - antes) * fiPrisa; antes = t;
    for (const a of Object.values(caAg)) { if (!fiMueve(a, dt, a.tipo === 'a' ? 26 : 42)) continue; a.espera -= dt; if (a.espera > 0) continue; a.espera = fiAzar(1500, 6000); a.ruta = [[fiAzar(0, 6) * FI_T, fiAzar(1.7, 6.9) * FI_T]]; } caPinta(); };
  if (document.getElementById('ca-hab')) caCorre = requestAnimationFrame(paso);
}
addEventListener('visibilitychange', () => { if (!document.hidden && tab === 'finca' && fiSitio !== 'huerto') casasMonta(); });
function caPinta() {
  const m = document.getElementById('ca-mapa'), c = document.getElementById('ca-hab'), T = FI_T;
  if (m) {
    const x = m.getContext('2d'); x.fillStyle = '#4aa3d8'; x.fillRect(0, 0, 448, 340); x.fillStyle = '#6cbbe6'; for (let i = 0; i < 70; i++) x.fillRect(i * 97 % 440, i * 53 % 336, 12, 3);
    const tierra = f => { x.lineJoin = 'round'; x.beginPath(); f(); x.strokeStyle = '#f0dca6'; x.lineWidth = 9; x.stroke(); x.fillStyle = '#7dbb55'; x.fill(); };
    tierra(() => { ISLA.forEach(([ln, la], i) => x[i ? 'lineTo' : 'moveTo'](...caXY([la, ln]))); x.closePath(); });
    const [tx, ty] = caXY([28.272, -16.642]); x.fillStyle = '#8a7480'; x.beginPath(); x.moveTo(tx - 34, ty + 16); x.lineTo(tx - 5, ty - 22); x.lineTo(tx + 6, ty - 22); x.lineTo(tx + 36, ty + 16); x.fill(); x.fillStyle = '#f4f1f6'; x.beginPath(); x.moveTo(tx - 11, ty - 14); x.lineTo(tx - 5, ty - 22); x.lineTo(tx + 6, ty - 22); x.lineTo(tx + 13, ty - 14); x.lineTo(tx + 1, ty - 9); x.fill();
    for (const k of new Set(caIds().map(id => caLimpia(caTodas()[id]).isla))) if (CA_ISLAS[k]) { const [a, b, r, s] = CA_ISLAS[k]; tierra(() => x.ellipse(a, b, r, s, 0, 0, 7)); if (fiImg.naturalWidth && a > 224) fiPieza(x, 'barca', (a + 330) / 2 - 26, b + 34, 34); }
  }
  if (!c || !fiImg.complete || !fiImg.naturalWidth || !caTodas()[fiSitio]) return;
  const x = c.getContext('2d'), h = caLimpia(caTodas()[fiSitio]), W = CA_C * T, H = CA_F * T, y0 = CA_PARED * T; x.imageSmoothingEnabled = false;
  x.fillStyle = PAREDES[h.pared][0]; x.fillRect(0, 0, W, y0); x.fillStyle = 'rgb(255 255 255 / .25)'; for (let i = 0; i < W; i += 32) x.fillRect(i, 0, 3, y0); x.fillStyle = '#6b4a34'; x.fillRect(0, y0 - 12, W, 12);
  x.fillStyle = SUELOS[h.suelo][0]; x.fillRect(0, y0, W, H - y0); x.fillStyle = 'rgb(0 0 0 / .13)'; if (h.suelo) for (let f = 0; f < 12; f++) for (let k = 0; k < 14; k++) { if (h.suelo === 3 ? (f + k) % 2 : 0) x.fillRect(k * 32, y0 + f * 32, 32, 32); else x.strokeStyle = 'rgb(0 0 0 / .16)', x.strokeRect(k * 32 + .5, y0 + f * 32 + .5, 32, 32); } else for (let f = 0; f < 24; f++) { x.fillRect(0, y0 + f * 16, W, 2); x.fillRect((f * 173) % W, y0 + f * 16, 2, 16); }
  const l = [];
  for (const [i, k] of Object.entries(h.muebles)) { if (!Object.hasOwn(MUEBLES, k) || !(+i >= 0 && +i < CA_C * CA_F)) continue; const px = i % CA_C * T, py = Math.floor(i / CA_C) * T, z = CA_GRANDE[k] || 64; l.push([DE_PARED.includes(k) || k === 'alfombra' ? -1 : py, () => fiPieza(x, k, Math.max(0, Math.min(W - z, px + (T - z) / 2)), py + T - z, z)]); }
  const van = [...caGente(fiSitio).map(u => ['u:' + u, 'u']), ...caAnimales(fiSitio).map(k => [k, 'a'])], si = new Set(van.map(v => v[0])); for (const k of Object.keys(caAg)) if (!si.has(k)) delete caAg[k];
  van.forEach(([k, tipo], i) => { const a = caAg[k] = caAg[k] || { tipo, x: (1.5 + i * 1.3 % 5) * T, y: (4 + i % 3) * T, ruta: [], mira: 1, fase: 0, espera: 800 + i * 900 }; l.push([a.y, () => { if (tipo === 'u') return fiGente(x, caPerfil(k.slice(2)), a); const v = AV[k]; if (!v || fiCaras.naturalWidth) fiMono(x, v ? fiCaras : fiImg, v ? v.i : FI_HOJA.indexOf(k), a.x + 8, a.y + 14, 50, a); }]); });
  l.sort((a, b) => a[0] - b[0]).forEach(f => f[1]());
}
