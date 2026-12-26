'use strict';
// 🥔 Mis animales (v203, fase 3): cada persona cría los suyos, como un tamagotchi. Crecen por días cuidados y entrenan; si se descuidan enferman, pero nunca mueren (decisión del usuario).
// Se guardan en `esc.bichos.{uid}` y en grupos/{gid}/finca/a-{uid} {bichos: {especie: {...}}, actualizado}: solo los escribe su dueño y los ve el grupo (harán falta para los combates, fase 4).
// Clases, para los combates: Volcán gana a Monte, Monte a Cumbre y Cumbre a Volcán.
const ESPECIES = {
  lagarto: { n: 'Lagarto gigante', c: 'Volcán', b: { vida: 46, fuerza: 11, defensa: 14, agilidad: 9 }, gusta: 'tuno' },
  pinzon: { n: 'Pinzón azul', c: 'Cumbre', b: { vida: 34, fuerza: 10, defensa: 8, agilidad: 18 }, gusta: 'almendra' },
  presa: { n: 'Presa canario', c: 'Monte', b: { vida: 44, fuerza: 16, defensa: 10, agilidad: 11 }, gusta: 'sargo' },
  cabra: { n: 'Cabra', c: 'Cumbre', b: { vida: 42, fuerza: 12, defensa: 12, agilidad: 12 }, gusta: 'tomillo' },
  camello: { n: 'Camello canario', c: 'Volcán', b: { vida: 58, fuerza: 12, defensa: 11, agilidad: 7 }, gusta: 'berros' },
  cochino: { n: 'Cochino negro', c: 'Monte', b: { vida: 50, fuerza: 11, defensa: 16, agilidad: 7 }, gusta: 'castana' } };
const BI_GANA = { Volcán: 'Monte', Monte: 'Cumbre', Cumbre: 'Volcán' }, BI_STATS = { vida: 'Vida', fuerza: 'Fuerza', defensa: 'Defensa', agilidad: 'Agilidad' };
const BI_ETAPAS = [[0, 'Cría', 42], [3, 'Joven', 54], [7, 'Grande', 66], [15, 'Leyenda', 76]], BI_PRECIO = [0, 80, 160, 260, 380, 500]; // [días cuidados, nombre, tamaño]; lo que cuesta el primero, el segundo…
const BI_BAJA = { h: 100 / 48, m: 100 / 60, l: 100 / 72 }, BI_NEC = { h: 'Comida', m: 'Mimos', l: 'Limpieza' }, BI_H = 36e5; // puntos que bajan por hora
const BI_ENTRENOS = { fuerza: 'Toca cuando la raya pase por lo verde.', defensa: 'Toca cuando el aro llegue al círculo.', agilidad: 'Salta al lado contrario de la piedra.' };

// ---------- datos ----------
let biC = null, biDe = '', biReloj = 0, biSel = null, biE = null, biComida = false, biForma = '', biAg = {};
const biN = (x, a, b, d) => Number.isFinite(x) ? Math.max(a, Math.min(b, x)) : d;
function biLimpia(d) {
  const r = { bichos: {}, actualizado: biN(d && d.actualizado, 0, 1e15, 0) };
  for (const [e, b] of Object.entries((d && d.bichos) || {})) if (Object.hasOwn(ESPECIES, e) && b && typeof b === 'object') { const p = b.p || {}, y = b.hoy || {};
    r.bichos[e] = { n: String(b.n || ESPECIES[e].n).slice(0, 14), dias: Math.floor(biN(b.dias, 0, 9999, 0)), h: biN(b.h, 0, 100, 70), m: biN(b.m, 0, 100, 70), l: biN(b.l, 0, 100, 70), t: biN(b.t, 0, 1e15, Date.now()), malo: !!b.malo, p: Object.fromEntries(Object.keys(BI_STATS).map(k => [k, Math.floor(biN(p[k], 0, 9999, 0))])),
      hoy: { d: typeof y.d === 'string' ? y.d.slice(0, 10) : '', h: !!y.h, m: !!y.m, l: !!y.l, e: biN(y.e, 0, 3, 0), b: biN(y.b, 0, 3, 0), ok: !!y.ok } }; }
  return r;
}
function biD() { // lo mío; al entrar en un grupo se lleva lo criado sin él
  const u = fiYo(); if (biC && biDe === u) return biC.bichos; if (biReloj) biSube(); let d = load('esc.bichos.' + u, null); if (!d && u !== 'yo' && (d = load('esc.bichos.yo', null))) d = { ...d, actualizado: 0 }; biDe = u; biC = biLimpia(d); return biC.bichos;
}
function biLlega(v) { biD(); if ((v.actualizado || 0) > biC.actualizado) { biC = biLimpia(v); save('esc.bichos.' + biDe, biC); } }
function biGuarda() { biD(); biC.actualizado = Date.now(); save('esc.bichos.' + biDe, biC); clearTimeout(biReloj); biReloj = setTimeout(biSube, 4000); }
function biSube() { clearTimeout(biReloj); biReloj = 0; if (biC && fiGrupo() && biDe === NUBE.user.uid) fiCol().doc('a-' + biDe).set(JSON.parse(JSON.stringify(biC))).catch(() => {}); }
addEventListener('visibilitychange', () => { if (document.hidden && biReloj) biSube(); }); addEventListener('pagehide', () => { if (biReloj) biSube(); });
const biEtapa = b => BI_ETAPAS.reduce((a, x, i) => b.dias >= x[0] ? i : a, 0);
const biNivel = b => 1 + b.dias + Math.floor(Object.values(b.p).reduce((a, n) => a + n, 0) / 6);
const biStat = (e, b, k) => Math.round(ESPECIES[e].b[k] * (1 + .06 * (biNivel(b) - 1))) + b.p[k];
// Cómo está ahora mismo: lo guardado menos lo que ha bajado desde entonces. Enferma si lleva un día entero con la comida a cero.
function biAhora(b) { const pasa = Math.max(0, Date.now() - b.t) / BI_H, v = k => Math.max(0, b[k] - BI_BAJA[k] * pasa); return { h: v('h'), m: v('m'), l: v('l'), malo: b.malo || pasa > b.h / BI_BAJA.h + 24 }; }
function biPon(b) { const a = biAhora(b), hoy = hoyISO(); Object.assign(b, { h: a.h, m: a.m, l: a.l, malo: a.malo, t: Date.now() }); if (b.hoy.d !== hoy) b.hoy = { d: hoy, h: false, m: false, l: false, e: 0, b: 0, ok: false }; return b; }
const biHoy = b => b.hoy.d === hoyISO() ? b.hoy : { h: false, m: false, l: false, e: 0, b: 0, ok: false };
function biCuida(b, k, mas) { // comida, mimos y limpieza el mismo día = un día cuidado: así crece
  b[k] = Math.min(100, b[k] + mas); b.hoy[k] = true; if (b.malo || b.hoy.ok || !(b.hoy.h && b.hoy.m && b.hoy.l)) return ''; const antes = biEtapa(b); b.hoy.ok = true; b.dias++; const e = biEtapa(b); return e > antes ? ` 🎉 ¡Ya es ${BI_ETAPAS[e][1].toLowerCase()}!` : ' Día completo: ha crecido.';
}
const biAviso = () => { for (const b of Object.values(biD())) { const a = biAhora(b); if (a.malo) return `${b.n} necesita una tisana`; if (a.h < 25) return `${b.n} tiene hambre`; } return ''; };
const biDeOtros = () => Object.entries((fiGrupo() && NUBE.finca && NUBE.finca.a) || {}).filter(([u]) => u !== fiYo() && NUBE.miembros[u]).flatMap(([u, l]) => Object.entries(l).map(([e, b]) => [u, e, b]));
const biDeCasa = us => us.flatMap(u => Object.keys(u === fiYo() ? biD() : (fiGrupo() && NUBE.finca && NUBE.finca.a && NUBE.finca.a[u]) || {})).map(e => 'bi_' + e);

// ---------- pantalla ----------
const biCara = (e, z) => fiDibujo('bi_' + e, z);
function biBajoHTML() {
  const D = biD(), ks = Object.keys(D); if (!D[biSel]) biSel = ks[0] || null; if (biForma) return biFormaHTML();
  const faltan = Object.keys(ESPECIES).filter(e => !D[e]), pr = BI_PRECIO[ks.length], pe = ofD().perras;
  const adopta = faltan.length ? `<h3>${ks.length ? 'Adoptar otro' : 'Elige tu primer animal'} <small>${ks.length ? `${ofPerras(pr)} · tienes ${pe}` : 'gratis'}</small></h3><div class="bi-ado">${faltan.map(e => `<button data-biadopta="${e}" ${pe < pr ? 'disabled' : ''}>${biCara(e, 52)}<b>${ESPECIES[e].n}</b><small>${ESPECIES[e].c}</small></button>`).join('')}</div>` : '';
  const otros = biDeOtros(), og = otros.length ? `<h3>Los del grupo</h3><div class="of-rec">${otros.map(([u, e, b]) => `<div>${biCara(e, 40)}<span><b>${esc(b.n)}</b><small>${ESPECIES[e].n} de ${esc(perfilDe(u).nombre || '')} · ${BI_ETAPAS[biEtapa(b)][1]}</small></span><b>Nv ${biNivel(b)}</b></div>`).join('')}</div>` : '';
  if (!biSel) return adopta + og + biComoHTML();
  const b = D[biSel], E = ESPECIES[biSel], a = biAhora(b), y = biHoy(b), et = biEtapa(b), sig = BI_ETAPAS[et + 1];
  const elige = ks.length > 1 ? `<div class="bi-elige" role="group" aria-label="Animal">${ks.map(e => { const x = biAhora(D[e]); return `<button data-bielige="${e}" aria-pressed="${e === biSel}" aria-label="${esc(D[e].n)}${x.malo ? ', necesita una tisana' : x.h < 25 ? ', tiene hambre' : ''}">${biCara(e, 44)}${x.malo || x.h < 25 ? '<i></i>' : ''}</button>`; }).join('')}</div>` : '';
  const nec = Object.entries(BI_NEC).map(([k, n]) => `<div class="bi-nec"><span>${n}</span><span class="bi-barra ${a[k] < 25 ? 'poco' : ''}" role="img" aria-label="${n}: ${Math.round(a[k])} de 100"><i style="width:${Math.round(a[k])}%"></i></span><small>${y[k] ? 'hecho hoy' : 'falta hoy'}</small></div>`).join('');
  const hace = a.malo ? `<div class="of-mej"><span><b>Necesita una tisana</b><small>2 de tomillo del monte. Tienes ${ofHay('tomillo')}.</small></span><button data-bicura ${ofHay('tomillo') < 2 ? 'disabled' : ''}>Curar</button></div>` : '';
  const come = biComida ? `<div class="bi-come" role="group" aria-label="Comida"><button data-bicome="gofio">${biGofio}<b>Gofio</b><small>siempre hay</small></button>${Object.entries(ofD().cosas).filter(([k]) => k !== 'cholla').map(([k, n]) => `<button data-bicome="${k}">${ofDib(k, 36)}<b>${ofNom(k)}</b><small>${n}${k === E.gusta ? ' · le encanta' : ''}</small></button>`).join('')}</div><p class="muted">El pescado da fuerza; lo del monte, agilidad; los platos, vida y defensa. Hasta 3 mejoras al día.</p>` : '';
  const st = Object.entries(BI_STATS).map(([k, n]) => `<div><span>${n}</span><b>${biStat(biSel, b, k)}</b>${k === 'vida' ? '' : `<button data-bientrena="${k}" aria-label="Entrenar ${n.toLowerCase()}" ${y.e >= 3 || a.malo || a.h < 10 ? 'disabled' : ''}>Entrenar</button>`}</div>`).join('');
  return `${elige}<div class="bi-cab"><h3>${esc(b.n)} <small>Nv ${biNivel(b)}</small></h3><button class="enlace" data-binombre>Cambiar nombre</button></div><p class="muted">${E.n} · ${BI_ETAPAS[et][1]} · ${b.dias} ${b.dias === 1 ? 'día cuidado' : 'días cuidados'}${sig ? ` (${sig[1].toLowerCase()} con ${sig[0]})` : ''}</p>
    ${hace}${nec}<div class="bi-haz"><button data-bidacomida aria-expanded="${biComida}">Dar de comer</button><button data-bimima>Acariciar</button><button data-bilimpia>Limpiar</button></div>${come}
    <h3>Fuerzas <small>entrenos de hoy: ${y.e} de 3</small></h3><div class="bi-stats">${st}</div><p class="muted">Clase ${E.c}: fuerte contra ${BI_GANA[E.c]}, floja contra ${Object.keys(BI_GANA).find(k => BI_GANA[k] === E.c)}.</p>${adopta}${og}${biComoHTML()}`;
}
const biGofio = '<i class="bi-gofio" aria-hidden="true"></i>';
const biComoHTML = () => '<details class="fi-como"><summary>Cómo se crían</summary><p>Dale de comer, acarícialo y límpialo el mismo día: eso cuenta como un día cuidado, y así crece. Si pasa unos tres días sin comer, enferma y deja de crecer hasta que le des una tisana. Nunca se muere.</p><p>Cada animal entrena tres veces al día. De noche duermen en tu casa.</p></details>';
function biFormaHTML() { const i = document.querySelector('[data-binom]'), nuevo = !biD()[biForma], v = i ? i.value : nuevo ? '' : biD()[biForma].n; return `<form class="ca-forma bi-forma" data-biguarda>${biCara(biForma, 84)}<label>Nombre <input data-binom name="n" maxlength="14" autocomplete="off" value="${esc(v)}" placeholder="${ESPECIES[biForma].n}"></label><div class="fila-btn"><button type="submit">${nuevo ? 'Adoptar' : 'Guardar'}</button><button type="button" class="sec" data-binoforma>Cancelar</button></div></form>`; }
const biFrase = () => { const b = biD()[biSel]; if (!b) return 'Elige con quién empiezas. Podrás tener los seis.'; const a = biAhora(b); return a.malo ? `${b.n} no se encuentra bien.` : a.h < 25 ? `${b.n} tiene hambre.` : a.m < 25 ? `${b.n} quiere mimos.` : a.l < 25 ? `${b.n} necesita un baño.` : `${b.n} está a gusto.`; };
function biMandoHTML() { // los botones del entreno, justo debajo de la escena
  if (!biE) return ''; if (biE.fin) return `<button data-bifin>Seguir</button>`; return biE.q === 'agilidad' ? '<div class="bi-lados"><button data-bigolpe="-1">‹ Izquierda</button><button data-bigolpe="1">Derecha ›</button></div>' : `<button class="of-boton ya" data-bigolpe="0">${biE.q === 'fuerza' ? '¡Ya!' : '¡Cubrirse!'}</button>`;
}
function biMando() { const m = document.querySelector('.bi-mando'); if (m) m.innerHTML = biMandoHTML(); }

// ---------- entrenos: tres intentos, un punto por acierto ----------
function biEntrena(q) {
  const b = biD()[biSel]; if (!b) return; const a = biAhora(b); if (biHoy(b).e >= 3 || a.malo || a.h < 10) return; biPon(b); b.hoy.e++; b.h = Math.max(0, b.h - 6);
  if (fiQuieto()) { b.p[q] += 2; biGuarda(); return ofDi(`${b.n} entrena: ${BI_STATS[q].toLowerCase()} +2.`); } // sin animaciones, sin puntería
  biGuarda(); biE = { q, e: biSel, n: 0, ok: 0, t: ofT }; biTurno(); ofMsg = BI_ENTRENOS[q]; ofAlDia(); biMando(); scrollTo(0, 0);
}
function biTurno() { Object.assign(biE, { t: ofT, zona: fiAzar(.1, .66), lado: Math.random() < .5 ? -1 : 1, dura: { fuerza: 1100, defensa: 1500, agilidad: 1250 }[biE.q] - biE.n * 170 }); }
const biRaya = () => { const q = (ofT - biE.t) / biE.dura % 2; return q < 1 ? q : 2 - q; }, biAro = () => 96 - 86 * (ofT - biE.t) / biE.dura;
function biGolpe(lado) {
  const E = biE; if (!E || E.fin) return; const bien = E.q === 'fuerza' ? biRaya() >= E.zona - .02 && biRaya() <= E.zona + .26 : E.q === 'defensa' ? Math.abs(biAro() - 36) < 11 : lado === -E.lado; if (E.q === 'agilidad') E.salto = lado; biResuelve(bien);
}
function biResuelve(bien) {
  const E = biE; if (bien) E.ok++; E.n++; ofDiSolo(bien ? '¡Muy bien!' : 'Casi.'); if (E.n < 3) return biTurno();
  const b = biD()[E.e]; E.fin = true; if (b) { b.p[E.q] += E.ok; biGuarda(); ofMsg = E.ok ? `${b.n}: ${BI_STATS[E.q].toLowerCase()} +${E.ok}.` : `${b.n} lo intentará mañana mejor.`; } ofAlDia(); biMando();
}

// ---------- escena: el corral ----------
function biPaso(dt) {
  if (biE && !biE.fin) { const d = ofT - biE.t; if (biE.q === 'fuerza' ? d > 9000 : d > biE.dura) biResuelve(false); return; }
  for (const a of Object.values(biAg)) { if (!fiMueve(a, dt, a.v)) continue; a.espera -= dt; if (a.espera > 0) continue; a.espera = fiAzar(1200, 5200); a.ruta = [[fiAzar(10, 370), fiAzar(108, 214)]]; }
}
function biPinta(x, W, H, R) {
  const D = biD(), ks = Object.keys(D), noche = esNoche(); R(noche ? '#2c3570' : '#96d4f4', 0, 0, W, 96); if (noche) for (let i = 0; i < 24; i++) R('#fff6d0', i * 83 % W, i * 31 % 70, 3, 3);
  x.fillStyle = noche ? '#33506b' : '#5f9a4e'; x.beginPath(); x.moveTo(0, 100); x.lineTo(0, 62); x.lineTo(90, 44); x.lineTo(190, 72); x.lineTo(300, 50); x.lineTo(W, 74); x.lineTo(W, 100); x.fill();
  for (let f = 0; f < 5; f++) for (let k = 0; k < 7; k++) fiPieza(x, (f * 3 + k * 5) % 4 ? 'hierba' : 'hierba2', k * 64, 90 + f * 64); for (let i = 0; i < 12; i++) { R('#5a3a26', i * 40 + 2, 76, 9, 38); R('#9a6a3f', i * 40 + 4, 78, 5, 34); } R('#9a6a3f', 0, 84, W, 6); R('#9a6a3f', 0, 99, W, 6); if (noche) { x.fillStyle = 'rgb(20 24 70 / .3)'; x.fillRect(0, 90, W, H); }
  if (biE) return biPintaEntreno(x, W, H, R);
  for (const k of Object.keys(biAg)) if (!D[k]) delete biAg[k];
  const l = ks.map((e, i) => { const a = biAg[e] = biAg[e] || { tipo: 'a', x: 40 + i * 64 % 330, y: 130 + i * 37 % 80, ruta: [], mira: 1, fase: 0, espera: 500 + i * 600, v: { pinzon: 64, presa: 50, lagarto: 30 }[e] || 36 }, q = biAhora(D[e]), z = BI_ETAPAS[biEtapa(D[e])][2]; if (q.malo) a.ruta = [];
    return [a.y, () => { const py = a.y + 76 - z; if (e === biSel) { x.strokeStyle = '#ffd400'; x.lineWidth = 3; x.beginPath(); x.ellipse(a.x + 38, a.y + 74, z * .36, 7, 0, 0, 7); x.stroke(); } if (q.malo) x.globalAlpha = .65; fiMono(x, fiImg, FI_HOJA.indexOf('bi_' + e), a.x + (76 - z) / 2, py, z, a); x.globalAlpha = 1; const t = q.malo ? 'tomillo' : q.h < 25 ? BI_PIDE[e] : ''; if (t) { R('#1b1026', a.x + 46, py - 26, 34, 32); R('#ffffff', a.x + 48, py - 24, 30, 28); fiPieza(x, t, a.x + 50, py - 23, 26); } }]; });
  l.sort((a, b) => a[0] - b[0]).forEach(f => f[1]());
}
const BI_PIDE = Object.fromEntries(Object.entries(ESPECIES).map(([k, e]) => [k, e.gusta]));
function biPintaEntreno(x, W, H, R) {
  const E = biE, b = biD()[E.e]; if (!b) return; const z = BI_ETAPAS[biEtapa(b)][2] + 34, i = FI_HOJA.indexOf('bi_' + E.e), q = (ofT - E.t) / E.dura, salta = E.q === 'agilidad' && E.salto && E.n && ofT - E.t < 260 ? E.salto * 60 : 0, cx = W / 2 + salta, suelo = 236; fiMono(x, fiImg, i, cx - z / 2, suelo - z, z, { tipo: 'a', mira: 1 });
  for (let k = 0; k < 3; k++) { R('#1b1026', 16 + k * 26, 14, 20, 20); R(k < E.ok ? '#5fbf5a' : k < E.n ? '#c0504d' : '#ffffff', 19 + k * 26, 17, 14, 14); } if (E.fin) return;
  if (E.q === 'fuerza') { R('#1b1026', 40, 250, 368, 30); R('#c0504d', 44, 254, 360, 22); R('#5fbf5a', 44 + E.zona * 360, 254, .24 * 360, 22); R('#ffffff', 44 + biRaya() * 356, 246, 6, 38); }
  if (E.q === 'defensa') { const y = suelo - z / 2; x.lineWidth = 7; x.strokeStyle = '#1b1026'; x.beginPath(); x.arc(cx, y, 36, 0, 7); x.stroke(); x.lineWidth = 4; x.strokeStyle = '#5fbf5a'; x.stroke(); x.lineWidth = 6; x.strokeStyle = '#ffd400'; x.beginPath(); x.arc(cx, y, Math.max(4, biAro()), 0, 7); x.stroke(); }
  if (E.q === 'agilidad') { const px = W / 2 + E.lado * (210 - 170 * Math.min(1, q)); x.fillStyle = '#1b1026'; x.beginPath(); x.arc(px, suelo - 26, 18, 0, 7); x.fill(); x.fillStyle = '#8b8290'; x.beginPath(); x.arc(px, suelo - 26, 14, 0, 7); x.fill(); }
}
function biToca(e) { // tocar un animal en el corral: lo elige; si ya lo estaba, lo acaricia
  const c = e.target, r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * c.width, y = (e.clientY - r.top) / r.height * c.height; let k = null, cerca = 52; for (const [n, a] of Object.entries(biAg)) { const d = Math.hypot(a.x + 38 - x, a.y + 44 - y); if (d < cerca) { cerca = d; k = n; } }
  if (!k) return; if (k !== biSel) { biSel = k; ofMsg = ''; ofAlDia(); } else biMima();
}
function biMima() { const b = biD()[biSel]; if (!b) return; biPon(b); const g = biCuida(b, 'm', 34), a = biAg[biSel]; if (a) for (let i = 0; i < 3; i++) ofFx.push({ k: 'amor', t: ofT + i * 160, x: a.x + 20 + i * 13, y: a.y + 6 }); biGuarda(); ofDi(`${b.n} se deja querer.${g}`); }
document.addEventListener('click', ev => {
  if (tab !== 'finca' || fiSitio !== 'animales') return; const bt = ev.target.closest('button'), D = bt ? bt.dataset : {}, b = biD()[biSel];
  if (ev.target.id === 'oficio') return biE ? (biE.q !== 'agilidad' ? biGolpe(0) : 0) : biToca(ev);
  if (D.bielige) { biSel = D.bielige; biComida = false; ofMsg = ''; return ofAlDia(); }
  if (D.biadopta) { biForma = D.biadopta; ofMsg = 'Ponle nombre.'; return ofAlDia(); }
  if (D.binombre !== undefined) { biForma = biSel; return ofAlDia(); }
  if (D.binoforma !== undefined) { biForma = ''; ofMsg = ''; return ofAlDia(); }
  if (D.bigolpe !== undefined) return biGolpe(+D.bigolpe);
  if (D.bifin !== undefined) { biE = null; biMando(); return ofAlDia(); }
  if (!b) return;
  if (D.bidacomida !== undefined) { biComida = !biComida; return ofAlDia(); }
  if (D.bimima !== undefined) return biMima();
  if (D.bilimpia !== undefined) { biPon(b); const g = biCuida(b, 'l', 60); biGuarda(); return ofDi(`${b.n} queda como los chorros del oro.${g}`); }
  if (D.bicura !== undefined) { if (ofHay('tomillo') < 2) return; ofQuita('tomillo', 2); ofGuarda(); biPon(b); b.malo = false; b.h = Math.max(b.h, 30); biGuarda(); return ofDi(`${b.n} ya se encuentra mejor.`); }
  if (D.bientrena) return biEntrena(D.bientrena);
  if (D.bicome) {
    const k = D.bicome, E = ESPECIES[biSel]; biPon(b); if (b.h > 96) return ofDi(`${b.n} no puede más.`); let mas = 26, sube = '';
    if (k !== 'gofio') { if (!ofD().cosas[k]) return; ofQuita(k, 1); ofGuarda(); mas = Math.min(80, 20 + COSAS[k].v * 5) * (k === E.gusta ? 1.6 : 1); if (b.hoy.b < 3) { b.hoy.b++; const st = PECES[k] ? ['fuerza'] : SILVESTRE[k] ? ['agilidad'] : ['vida', 'defensa']; st.forEach(s => b.p[s]++); sube = ` ${st.map(s => BI_STATS[s]).join(' y ')} +1.`; } }
    const g = biCuida(b, 'h', mas); biGuarda(); return ofDi(`${b.n} come ${k === 'gofio' ? 'gofio' : ofNom(k).toLowerCase()}${k === E.gusta ? ', su comida favorita' : ''}.${sube}${g}`);
  }
});
document.addEventListener('submit', ev => {
  const f = ev.target.closest('[data-biguarda]'); if (!f) return; ev.preventDefault(); const D = biD(), e = biForma, n = (new FormData(f).get('n') || '').trim().slice(0, 14) || (D[e] ? D[e].n : ESPECIES[e].n), pr = BI_PRECIO[Object.keys(D).length]; biForma = '';
  if (D[e]) { D[e].n = n; biGuarda(); return ofDi(`Ahora se llama ${n}.`); } if (ofD().perras < pr) return ofAlDia(); if (pr) { ofD().perras -= pr; ofGuarda(); }
  D[e] = biLimpia({ bichos: { [e]: { n, h: 55, m: 55, l: 55, t: Date.now() } } }).bichos[e]; biSel = e; biGuarda(); ofDi(`🎉 ${n} ya es de la familia.`);
});
