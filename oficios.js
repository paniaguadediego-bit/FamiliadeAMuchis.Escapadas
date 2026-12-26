'use strict';
// 🥔 Oficios de la finca (v202, fase 2: «que entretenga más de 15 minutos»): pescar en la costa, recolectar en el monte, cocinar y hacer recados a los vecinos.
// Todo da perras, la moneda antigua, para mejorar la caña y la cesta o comprar muebles especiales. Sin esperas ni límites al día.
// Lo de cada persona va en `esc.oficio.{uid}` y en grupos/{gid}/finca/m-{uid} (solo lo escribe ella). `gasto` = lo que ha cocinado de la despensa del grupo.
const OF_SITIOS = { costa: 'La costa', monte: 'El monte', cocina: 'La cocina', animales: 'Mis animales' };
// v = perras que vale; d = dificultad (toques acertados que pide); p = lo a menudo que pica. noche: solo de 20:00 a 7:00.
const PECES = { chicharro: { n: 'Chicharro', v: 2, d: 1, p: 24 }, salema: { n: 'Salema', v: 2, d: 1, p: 20 }, sargo: { n: 'Sargo', v: 3, d: 1, p: 16 }, cabrilla: { n: 'Cabrilla', v: 4, d: 2, p: 14 }, vieja: { n: 'Vieja', v: 5, d: 2, p: 12 }, bocinegro: { n: 'Bocinegro', v: 6, d: 2, p: 9 }, pulpo: { n: 'Pulpo', v: 7, d: 2, p: 7 }, sama: { n: 'Sama', v: 11, d: 3, p: 4 }, medregal: { n: 'Medregal', v: 14, d: 3, p: 3 }, morena: { n: 'Morena', v: 12, d: 3, p: 10, noche: true }, cholla: { n: 'Una cholla', v: 1, d: 1, p: 5 } };
const SILVESTRE = { mora: { n: 'Moras', v: 1, p: 24 }, tomillo: { n: 'Tomillo', v: 1, p: 20 }, berros: { n: 'Berros', v: 2, p: 18 }, castana: { n: 'Castañas', v: 2, p: 15 }, almendra: { n: 'Almendras', v: 3, p: 12 }, tuno: { n: 'Tunos', v: 3, p: 10 }, seta: { n: 'Setas', v: 5, p: 5 } };
const PLATOS = { mermelada: { n: 'Mermelada de moras', v: 9, de: { mora: 4 } }, bizcocho: { n: 'Bizcocho de almendras', v: 14, de: { almendra: 3, mora: 1 } }, arrugadas: { n: 'Papas arrugadas', v: 10, de: { papa: 3 } }, viejapapas: { n: 'Vieja con papas', v: 16, de: { vieja: 1, papa: 2 } }, potaje: { n: 'Potaje de berros', v: 15, de: { berros: 2, papa: 1, millo: 1 } }, escaldon: { n: 'Escaldón de gofio', v: 15, de: { millo: 2, chicharro: 1 } }, caldo: { n: 'Caldo de pescado', v: 18, de: { cabrilla: 1, papa: 1, tomate: 1 } }, crema: { n: 'Crema de calabaza', v: 13, de: { calabaza: 1, tomillo: 2 } }, ensalada: { n: 'Ensalada de aguacate', v: 14, de: { aguacate: 1, tomate: 1 } } };
const COSAS = { ...PECES, ...SILVESTRE, ...PLATOS };
const OF_GESTOS = ['Cortar', 'Remover', 'Sal', 'Fuego'];
const OF_MEJORAS = { cana: { n: 'Caña', l: ['de junco', 'buena', 'de campeonato'], ef: 'zona verde más ancha' }, cesta: { n: 'Cesta', l: ['pequeña', 'grande', 'sin fondo'], ef: 'a veces coges dos' } }, OF_PRECIO = [0, 60, 200];
const MUEBLES_TIENDA = { gramola: 90, chimenea: 120, telescopio: 160, futbolin: 200, drago: 240, barca: 300 }; // los de siempre siguen gratis

// ---------- datos ----------
let ofC = null, ofDe = '', ofReloj = 0, ofMsg = '';
const ofNums = (o, vale) => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k, n]) => vale(k) && Number.isFinite(n) && n > 0).map(([k, n]) => [k, Math.floor(n)]));
const ofLimpia = d => ({ cosas: ofNums(d.cosas, k => Object.hasOwn(COSAS, k)), album: ofNums(d.album, k => Object.hasOwn(COSAS, k)), gasto: ofNums(d.gasto, k => Object.hasOwn(CULTIVOS, k)), perras: Number.isFinite(d.perras) ? Math.max(0, Math.floor(d.perras)) : 0, cana: [1, 2, 3].includes(d.cana) ? d.cana : 1, cesta: [1, 2, 3].includes(d.cesta) ? d.cesta : 1,
  compras: Array.isArray(d.compras) ? d.compras.filter(k => Object.hasOwn(MUEBLES_TIENDA, k)) : [], hechos: Number.isFinite(d.hechos) ? d.hechos : 0, recados: Array.isArray(d.recados) ? d.recados.filter(r => r && VECINOS[r.v] && Object.hasOwn(COSAS, r.k) && r.n > 0 && r.n < 9 && r.p > 0).slice(0, 3) : [], actualizado: Number.isFinite(d.actualizado) ? d.actualizado : 0 });
function ofD() {
  const u = fiYo(); if (ofC && ofDe === u) return ofC; if (ofReloj) ofSube();
  let d = load('esc.oficio.' + u, null); if (!d && u !== 'yo' && (d = load('esc.oficio.yo', null))) d = { ...d, gasto: {}, actualizado: 0 }; // lo jugado sin grupo no se pierde al entrar en uno
  ofDe = u; ofC = ofLimpia(d || {}); return ofC;
}
function ofLlega(v) { const d = ofD(); if ((v.actualizado || 0) > d.actualizado) { ofC = ofLimpia(v); save('esc.oficio.' + ofDe, ofC); } } // lo mío, desde otro móvil
function ofGuarda() { const d = ofD(); d.actualizado = Date.now(); save('esc.oficio.' + ofDe, d); clearTimeout(ofReloj); ofReloj = setTimeout(ofSube, 4000); } // a la nube, de vez en cuando
function ofSube() { clearTimeout(ofReloj); ofReloj = 0; if (ofC && fiGrupo() && ofDe === NUBE.user.uid) fiCol().doc('m-' + ofDe).set(JSON.parse(JSON.stringify(ofC))).catch(() => {}); }
addEventListener('visibilitychange', () => { if (document.hidden && ofReloj) ofSube(); }); addEventListener('pagehide', () => { if (ofReloj) ofSube(); });
const ofGastos = () => { const m = { ...((fiGrupo() && NUBE.finca && NUBE.finca.m) || {}) }; m[fiYo()] = ofD().gasto; return Object.values(m); };
const ofHay = k => CULTIVOS[k] ? fiDespensa(fiDatos())[k] || 0 : ofD().cosas[k] || 0;
const ofNom = k => (CULTIVOS[k] || COSAS[k]).n, ofDib = (k, z) => fiDibujo(CULTIVOS[k] ? k + '_f' : k, z);
const ofPerras = n => `${n} ${n === 1 ? 'perra' : 'perras'}`;
function ofGana(k, n = 1) { const d = ofD(), nueva = !d.album[k]; d.cosas[k] = (d.cosas[k] || 0) + n; d.album[k] = (d.album[k] || 0) + n; ofGuarda(); return nueva; }
function ofQuita(k, n) { const d = ofD(); if (CULTIVOS[k]) d.gasto[k] = (d.gasto[k] || 0) + n; else if ((d.cosas[k] -= n) <= 0) delete d.cosas[k]; }
const ofSortea = l => { let t = Math.random() * l.reduce((a, x) => a + x[1].p, 0); return (l.find(x => (t -= x[1].p) < 0) || l[0])[0]; };

// ---------- recados ----------
// Tres a la vez, de lo que se puede conseguir ya. Pagan bastante más que vender. Pepe Benavente no pide nada (es una persona real).
function ofRecados() {
  const d = ofD(), quien = Object.keys(VECINOS).filter(v => v !== 'benavente'); let nuevo = false;
  while (d.recados.length < 3) {
    const t = Math.random(), usa = d.recados.map(r => r.k), total = fiTotal(fiDatos().c), mu = fiMunis().length;
    const pl = Object.keys(PLATOS).filter(k => Object.keys(PLATOS[k].de).every(i => !CULTIVOS[i] || (fiAbierta(i, total, mu) && total > 0))), l = t < .4 ? Object.keys(PECES).filter(k => PECES[k].d < 3 && k !== 'cholla') : t < .75 ? Object.keys(SILVESTRE) : pl;
    const k = l[Math.floor(Math.random() * l.length)]; if (usa.includes(k)) continue; const n = PLATOS[k] ? 1 : COSAS[k].v > 4 ? 1 : 2 + Math.floor(Math.random() * 2), v = quien.find(q => !d.recados.some(r => r.v === q) && Math.random() < .5) || quien.find(q => !d.recados.some(r => r.v === q));
    d.recados.push({ v, k, n, p: Math.round(COSAS[k].v * n * 2.2) + 2 }); nuevo = true;
  }
  if (nuevo) ofGuarda(); return d.recados;
}
function ofRecadosHTML() {
  return `<h3>Recados <small>${ofPerras(ofD().perras)}</small></h3><div class="of-rec">${ofRecados().map((r, i) => { const hay = ofHay(r.k); return `<div>${fiDibujo(r.v, 40)}<span><b>${r.n > 1 ? r.n + ' × ' : ''}${ofNom(r.k)}</b><small>${VECINOS[r.v].n.split(',')[0]} · tienes ${hay} · paga ${r.p}</small></span>${hay >= r.n ? `<button data-ofda="${i}">Dar</button>` : `<button class="sec" data-ofotro="${i}" aria-label="Cambiar el recado de ${ofNom(r.k)}">Otro</button>`}</div>`; }).join('')}</div>`;
}
function ofDar(i) {
  const d = ofD(), r = d.recados[i]; if (!r || ofHay(r.k) < r.n) return; ofQuita(r.k, r.n); d.perras += r.p; d.hechos++; const extra = d.hechos % 5 === 0 ? 25 : 0; d.perras += extra; d.recados.splice(i, 1); ofGuarda();
  ofDi(`${VECINOS[r.v].n.split(',')[0]} te da ${ofPerras(r.p)}.${extra ? ` ¡${d.hechos} recados! Propina de ${extra}.` : ''}`);
}
function ofDi(t) { if (fiSitio === 'huerto') { fiMsg = t; fiCuando = Date.now(); fincaAlDia(); } else { ofMsg = t; ofAlDia(); } }

// ---------- pantallas ----------
function viewOficio() {
  setTimeout(ofMonta); const k = fiSitio, g = enGrupo(); if (fiGrupo() && !NUBE.finca) return '<p class="muted">⏳ Abriendo la finca…</p>';
  const cab = `<button class="enlace volver-mas" data-tab="grupo">‹ Grupo</button><div class="fi-cab"><h2>${OF_SITIOS[k]}</h2></div>${g && NUBE.fincaMal ? '<p class="card muted">No se ha podido abrir la finca del grupo. De momento juegas solo en este móvil.</p>' : ''}${fiPestanas()}<p class="fi-msg of-msg" role="status"></p>`;
  if (k === 'costa') return `${cab}<div class="of-esc"><canvas id="oficio" width="448" height="360" aria-hidden="true"></canvas></div><button class="of-boton" data-ofpesca>Lanzar</button><div class="of-bajo"></div>`;
  if (k === 'monte') return `${cab}<div class="of-esc"><canvas id="oficio" width="448" height="448" aria-hidden="true"></canvas><div class="of-claros" role="group" aria-label="El monte">${Array.from({ length: 9 }, (_, i) => `<button data-ofclaro="${i}"></button>`).join('')}</div></div><div class="of-bajo"></div>`;
  if (k === 'animales') return `${cab}<div class="of-esc"><canvas id="oficio" width="448" height="300" aria-hidden="true"></canvas></div><div class="bi-mando">${biMandoHTML()}</div><div class="of-bajo"></div>`;
  return `${cab}<div class="of-bajo"></div>`;
}
function ofBolsaHTML(lista, titulo) { // lo que llevas de aquí, para vender de una en una; lo que aún no has visto, en sombra
  const d = ofD(), ks = Object.keys(lista), vistos = ks.filter(k => d.album[k]).length;
  return `<h3>${titulo} <small>${vistos} de ${ks.length}</small></h3><div class="of-bolsa">${ks.map(k => { const n = d.cosas[k] || 0; return !d.album[k] ? `<span class="no">${ofDib(k, 40)}<b>?</b></span>` : `<button data-ofvende="${k}" ${n ? '' : 'disabled'} aria-label="${lista[k].n}: tienes ${n}. Vender una por ${ofPerras(lista[k].v)}">${ofDib(k, 40)}<b>${lista[k].n}</b><small>${n} · vale ${lista[k].v}</small></button>`; }).join('')}</div><p class="muted">Toca algo para vender una pieza. Los recados pagan más.</p>`;
}
function ofMejoraHTML(q) { const M = OF_MEJORAS[q], n = ofD()[q], pr = OF_PRECIO[n]; return `<div class="of-mej"><span><b>${M.n} ${M.l[n - 1]}</b><small>${n < 3 ? `La siguiente: ${M.ef}` : 'La mejor que hay'}</small></span>${n < 3 ? `<button data-ofmejora="${q}" ${ofD().perras < pr ? 'disabled' : ''}>${ofPerras(pr)}</button>` : ''}</div>`; }
function ofBajoHTML() {
  if (fiSitio === 'costa') return `${ofRecadosHTML()}${ofMejoraHTML('cana')}${ofBolsaHTML(PECES, 'Pesca')}<details class="fi-como"><summary>Cómo se pesca</summary><p>Lanza y espera. Cuando el corcho se hunda, toca «¡Ahora!». Luego toca «¡Tira!» cada vez que la raya pase por la zona verde. Los peces grandes piden más aciertos, y la morena solo sale de noche.</p></details>`;
  if (fiSitio === 'monte') return `${ofRecadosHTML()}${ofMejoraHTML('cesta')}${ofBolsaHTML(SILVESTRE, 'Recolecta')}<details class="fi-como"><summary>Cómo se recolecta</summary><p>Toca lo que vaya saliendo antes de que se esconda. Si coges cinco seguidas sin entretenerte, llevas una de regalo.</p></details>`;
  if (fiSitio === 'animales') return biBajoHTML();
  if (ofCo) return ofCocinaHTML();
  const p = Object.entries(PLATOS).map(([k, P]) => { const falta = Object.entries(P.de).some(([i, n]) => ofHay(i) < n); return `<div>${ofDib(k, 48)}<span><b>${P.n}</b><small class="of-ing">${Object.entries(P.de).map(([i, n]) => `<span class="${ofHay(i) < n ? 'falta' : ''}">${ofDib(i, 22)}${ofNom(i)} ${ofHay(i)}/${n}</span>`).join('')}</small></span><button data-ofcocina="${k}" ${falta ? 'disabled' : ''}>Cocinar</button></div>`; }).join('');
  return `${ofRecadosHTML()}<h3>Recetas</h3><div class="of-rec of-platos">${p}</div><p class="muted">Lo del huerto sale de la despensa${fiGrupo() ? ' del grupo' : ''}; el pescado y lo del monte, de lo tuyo.</p>${ofBolsaHTML(PLATOS, 'Platos')}`;
}
function ofAlDia() {
  const c = document.querySelector('.of-bajo'); if (!c) return; const f = document.activeElement, q = f && c.contains(f) && [...f.attributes].find(a => /^data-(of|bi)/.test(a.name)), ab = c.querySelector('details[open]'); c.innerHTML = ofBajoHTML(); if (ab && c.querySelector('details')) c.querySelector('details').open = true;
  if (q) { const b = c.querySelector(`[${q.name}="${q.value}"]`); if (b) b.focus({ preventScroll: true }); }
  const m = document.querySelector('.of-msg'); if (m) m.textContent = ofMsg || { costa: 'Lanza la caña y atento al corcho.', monte: 'Toca lo que vaya saliendo.', cocina: 'Elige una receta y acuérdate de los pasos.', animales: fiSitio === 'animales' ? biFrase() : '' }[fiSitio];
}

// ---------- cocinar: acordarse de los pasos ----------
let ofCo = null;
function ofCocina(k) { const P = PLATOS[k]; if (Object.entries(P.de).some(([i, n]) => ofHay(i) < n)) return; const l = []; while (l.length < 3 + Object.keys(P.de).length) { const g = Math.floor(Math.random() * 4); if (g !== l[l.length - 1]) l.push(g); } ofCo = { k, l, n: -1, mal: 0 }; ofMsg = `${P.n}: apréndete los pasos.`; ofAlDia(); scrollTo(0, 0); }
function ofCocinaHTML() {
  const c = ofCo; return `<div class="of-olla">${ofDib(c.k, 72)}${c.n < 0 ? `<ol>${c.l.map(g => `<li>${OF_GESTOS[g]}</li>`).join('')}</ol><button data-ofya>Ya me lo sé</button><button class="sec" data-ofdeja>Dejarlo</button>`
    : `<p><b>Paso ${c.n + 1} de ${c.l.length}</b></p><div class="of-gestos">${OF_GESTOS.map((g, i) => `<button data-ofgesto="${i}">${g}</button>`).join('')}</div>`}</div>`;
}
function ofGesto(i) {
  const c = ofCo; if (!c || c.n < 0) return; if (c.l[c.n] !== i) { c.mal++; ofMsg = `Tocaba «${OF_GESTOS[c.l[c.n]]}». Sigue.`; } else ofMsg = '¡Eso es!'; c.n++;
  if (c.n >= c.l.length) { const P = PLATOS[c.k], e = Math.max(1, 3 - c.mal), pro = e * 2; ofCo = null; if (Object.entries(P.de).some(([k, n]) => ofHay(k) < n)) ofMsg = 'Alguien del grupo gastó lo que hacía falta.'; else { for (const [k, n] of Object.entries(P.de)) ofQuita(k, n); ofD().perras += pro; ofGana(c.k); ofMsg = `${P.n}: ${'⭐'.repeat(e)}. Propina de ${pro}.`; } }
  ofAlDia();
}

// ---------- pescar ----------
let ofT = 0, ofP = { f: 'nada', t: 0 }, ofFx = [], ofCorre = 0;
const OF_BOTON = { nada: 'Lanzar', espera: 'Esperando…', pica: '¡Ahora!', tira: '¡Tira!' };
function ofFase(f, mas) { ofP = { ...ofP, ...mas, f, t: ofT }; const b = document.querySelector('[data-ofpesca]'); if (b) { b.textContent = OF_BOTON[f]; b.classList.toggle('ya', f === 'pica' || f === 'tira'); } }
const ofPez = () => ofSortea(Object.entries(PECES).filter(([, P]) => !P.noche || esNoche()));
const ofMarca = () => { const q = (ofT - ofP.t) / ofP.vuelta % 2; return q < 1 ? q : 2 - q; }; // de 0 a 1 y vuelta
const ofVerde = () => [.22, .3, .4][ofD().cana - 1];
function ofPica() { ofFase('pica'); ofDiSolo('¡Pica!'); if (navigator.vibrate) try { navigator.vibrate(60); } catch {} }
function ofDiSolo(t) { ofMsg = t; const m = document.querySelector('.of-msg'); if (m) m.textContent = t; } // solo el mensaje: aquí el tiempo cuenta
function ofPesca() {
  const p = ofP;
  if (p.f === 'nada') { ofFx = []; ofFase('espera', { pez: ofPez(), ok: 0, mal: 0, tarda: fiAzar(1300, 4200) }); ofDiSolo('A esperar…'); if (fiQuieto()) setTimeout(() => { if (ofP.f === 'espera') ofPica(); }, 900); return; }
  if (p.f === 'espera') { ofFase('nada'); return ofDiSolo('Recogiste antes de tiempo.'); }
  if (p.f === 'pica') { if (fiQuieto()) return ofSaca(); ofFase('tira', { vuelta: [0, 1150, 950, 760][PECES[p.pez].d], zona: fiAzar(.05, .95 - ofVerde()) }); return ofDiSolo('Toca cuando la raya pase por lo verde.'); }
  const m = ofMarca(), z = ofVerde(); if (m >= p.zona - .02 && m <= p.zona + z + .02) { p.ok++; if (p.ok >= PECES[p.pez].d) return ofSaca(); ofDiSolo('¡Bien! Otra vez.'); } else { p.mal++; if (p.mal > 2) return ofEscapa('Se soltó. ¡Era grande!'); ofDiSolo('Uy, casi.'); }
  p.zona = fiAzar(.05, .95 - z);
}
function ofSaca() { const k = ofP.pez, P = PECES[k], nueva = ofGana(k); ofFase('nada'); ofFx = [{ k, t: ofT }]; ofDi(k === 'cholla' ? 'Una cholla. Alguien volvió descalzo.' : `${P.n}${nueva ? ', ¡el primero!' : '.'}`); }
function ofEscapa(t) { ofFase('nada'); ofDiSolo(t); }

// ---------- recolectar ----------
let ofM = { l: {}, sig: 0, va: null, racha: 0, ult: 0 }, ofYo = null;
const ofClaro = i => ({ x: (i % 3) * 149 + 74, y: Math.floor(i / 3) * 128 + 142 });
function ofNace() { const libres = [...Array(9).keys()].filter(i => !ofM.l[i] && (!ofM.va || ofM.va.i !== i)); if (!libres.length) return; const k = ofSortea(Object.entries(SILVESTRE)); ofM.l[libres[Math.floor(Math.random() * libres.length)]] = { k, t: ofT, d: fiQuieto() ? Infinity : 11000 - SILVESTRE[k].v * 1000 }; ofRotula(); }
function ofRotula() { document.querySelectorAll('[data-ofclaro]').forEach(b => { const x = ofM.l[b.dataset.ofclaro]; b.setAttribute('aria-label', `Claro ${+b.dataset.ofclaro + 1}: ${x ? SILVESTRE[x.k].n : 'nada'}`); }); }
function ofVe(i) { if (!ofM.l[i]) return; if (fiQuieto()) { ofCoge(i); ofNace(); ofPinta(); return; } ofM.va = { i, t: 0 }; const c = ofClaro(i); ofYo.ruta = [[c.x - 32 + (c.x > 224 ? -34 : 34), c.y - 50]]; }
function ofCoge(i) {
  const x = ofM.l[i]; if (!x) return; delete ofM.l[i]; ofM.racha = ofT - ofM.ult < 7000 ? ofM.racha + 1 : 1; ofM.ult = ofT; const regalo = ofM.racha % 5 === 0, n = 1 + (Math.random() < [0, .3, .6][ofD().cesta - 1] ? 1 : 0) + (regalo ? 1 : 0), nueva = ofGana(x.k, n), c = ofClaro(i);
  ofFx.push({ k: x.k, t: ofT, x: c.x - 24, y: c.y - 44 }); ofRotula(); ofDi(`${SILVESTRE[x.k].n}${n > 1 ? ` × ${n}` : ''}${nueva ? ', ¡lo primero!' : ''}${regalo ? ` ¡${ofM.racha} seguidas!` : '.'}`);
}

// ---------- escena ----------
function ofMonta() {
  if (!OF_SITIOS[fiSitio] || tab !== 'finca') return; for (const [im, src] of [[fiImg, 'icons/finca.png'], [fiCaras, 'icons/avatares.png']]) { if (!im.src) { im.onload = () => { fiFondo = null; fiPinta(); }; im.src = src; } if (!im.complete) im.addEventListener('load', ofPinta, { once: true }); }
  if (!ofYo) ofYo = { x: 190, y: 190, ruta: [], mira: 1, fase: 0 }; ofFase(ofP.f === 'tira' || ofP.f === 'pica' ? 'nada' : ofP.f); ofAlDia(); if (fiSitio === 'monte') { if (fiQuieto()) while (Object.keys(ofM.l).length < 4) ofNace(); ofRotula(); } ofPinta(); ofBucle();
}
addEventListener('visibilitychange', () => { if (!document.hidden && tab === 'finca' && OF_SITIOS[fiSitio]) ofMonta(); });
function ofBucle() {
  if (ofCorre || fiQuieto() || !document.getElementById('oficio')) return; let antes = performance.now();
  const paso = t => { ofCorre = 0; if (tab !== 'finca' || document.hidden || !document.getElementById('oficio')) { ofP = { f: 'nada', t: ofT }; ofM.va = null; biE = null; return; } ofCorre = requestAnimationFrame(paso); if (t - antes < 28) return; const dt = Math.min(80, t - antes) * fiPrisa; antes = t; ofT += dt; ofPaso(dt); ofPinta(); };
  ofCorre = requestAnimationFrame(paso);
}
function ofPaso(dt) {
  if (fiSitio === 'animales') biPaso(dt);
  if (fiSitio === 'costa') { const p = ofP, d = ofT - p.t; if (p.f === 'espera' && d > p.tarda) ofPica(); else if (p.f === 'pica' && d > 1500) ofEscapa('Se fue con la carnada.'); else if (p.f === 'tira' && d > 14000) ofEscapa('Se cansó de esperar y se fue.'); }
  if (fiSitio === 'monte') {
    if (ofT > ofM.sig && Object.keys(ofM.l).length < 4) { ofM.sig = ofT + fiAzar(500, 1500); ofNace(); }
    for (const [i, x] of Object.entries(ofM.l)) if (ofT - x.t > x.d && !(ofM.va && ofM.va.i === +i)) { delete ofM.l[i]; ofRotula(); }
    if (ofM.va && fiMueve(ofYo, dt, 230)) { ofM.va.t += dt; if (ofM.va.t > 260) { const i = ofM.va.i; ofM.va = null; ofCoge(i); } }
  }
  ofFx = ofFx.filter(f => ofT - f.t < 1500);
}
function ofPinta() {
  const c = document.getElementById('oficio'); if (!c || !ofYo || !fiImg.complete || !fiImg.naturalWidth) return; const x = c.getContext('2d'), W = 448, H = c.height, R = (k, a, b, w, h) => { x.fillStyle = k; x.fillRect(Math.round(a), Math.round(b), w, h); }, mio = (NUBE.user && NUBE.perfil) || { emoji: 'av-senderista' }, noche = esNoche(), quieto = { ruta: [], mira: -1, fase: 0 }; x.imageSmoothingEnabled = false;
  if (fiSitio === 'animales') biPinta(x, W, H, R);
  else if (fiSitio === 'costa') {
    R(noche ? '#2c3570' : '#96d4f4', 0, 0, W, 110); R(noche ? '#1d2350' : '#6fc1ee', 0, 0, W, 50); if (noche) for (let i = 0; i < 26; i++) R('#fff6d0', i * 83 % W, i * 37 % 90, 3, 3);
    x.fillStyle = noche ? '#3a3f63' : '#8fae9a'; x.beginPath(); x.moveTo(20, 110); x.lineTo(70, 86); x.lineTo(130, 78); x.lineTo(190, 96); x.lineTo(230, 110); x.fill(); // otra isla, al fondo
    R(noche ? '#1f4a78' : '#3f97cf', 0, 108, W, H); R(noche ? '#2a5c8f' : '#57abdd', 0, 108, W, 34); for (let i = 0; i < 46; i++) R(noche ? '#3a6fa3' : '#8fcdee', (i * 97 + Math.sin(ofT / 900 + i) * 8) % W, 120 + i * 53 % (H - 130), 16, 3);
    x.fillStyle = '#3a3440'; x.beginPath(); x.moveTo(W, 206); x.lineTo(330, 226); x.lineTo(292, 262); x.lineTo(306, 312); x.lineTo(270, H); x.lineTo(W, H); x.fill(); x.fillStyle = '#54495c'; x.beginPath(); x.moveTo(W, 206); x.lineTo(330, 226); x.lineTo(300, 256); x.lineTo(W, 250); x.fill(); // roca volcánica
    const py = 178, cy = 236 + (fiQuieto() ? 0 : Math.sin(ofT / 380) * 3), tira = ofP.f === 'tira', hunde = ofP.f === 'pica' || tira ? 9 : 0, fuera = ofP.f !== 'nada', px = 292, pt = [px - 50, py - 26 + (tira ? 12 : 0)]; fiGente(x, mio, { ...quieto, x: px + 10, y: py });
    x.strokeStyle = '#6b4a34'; x.lineWidth = 4; x.beginPath(); x.moveTo(px + 32, py + 44); x.quadraticCurveTo(px, py, ...pt); x.stroke();
    if (fuera) { const fx = 128 + (tira ? Math.sin(ofT / 90) * 10 : 0); x.strokeStyle = 'rgb(255 255 255 / .8)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(...pt); x.quadraticCurveTo(190, tira ? 190 : 226, fx, cy); x.stroke(); R('#1b1026', fx - 7, cy - 9 + hunde, 14, 14); R('#e2405f', fx - 5, cy - 7 + hunde, 10, 6); R('#ffffff', fx - 5, cy - 1 + hunde, 10, 4); if (hunde) { x.strokeStyle = '#ffffff'; x.lineWidth = 3; x.beginPath(); x.ellipse(fx, cy + 8, 22 + ofT / 40 % 12, 7, 0, 0, 7); x.stroke(); } }
    if (ofP.f === 'pica') { x.font = '700 44px sans-serif'; x.textAlign = 'center'; x.lineWidth = 7; x.strokeStyle = '#1b1026'; x.strokeText('!', 128, cy - 26); x.fillStyle = '#ffd400'; x.fillText('!', 128, cy - 26); }
    if (tira) { R('#1b1026', 40, 318, 368, 30); R('#c0504d', 44, 322, 360, 22); R('#5fbf5a', 44 + ofP.zona * 360, 322, ofVerde() * 360, 22); R('#ffffff', 44 + ofMarca() * 356, 314, 6, 38); for (let i = 0; i < PECES[ofP.pez].d; i++) R(i < ofP.ok ? '#5fbf5a' : '#1b1026', 44 + i * 20, 294, 14, 14); }
  } else {
    for (let f = 0; f < 7; f++) for (let k = 0; k < 7; k++) fiPieza(x, (f * 3 + k * 5) % 3 ? 'hierba' : 'hierba2', k * 64, f * 64); x.fillStyle = noche ? 'rgb(20 24 70 / .38)' : 'rgb(20 70 40 / .22)'; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 6; i++) fiPieza(x, i % 3 === 1 ? 'aguacate' : 'pino', i * 78 - 12, i % 2 ? 0 : 10, 92);
    const l = []; for (let i = 0; i < 9; i++) { const q = ofClaro(i), o = ofM.l[i]; x.fillStyle = 'rgb(16 40 20 / .3)'; x.beginPath(); x.ellipse(q.x, q.y + 12, 36, 12, 0, 0, 7); x.fill(); if (o) { const s = fiQuieto() ? 1 : Math.min(1, (ofT - o.t) / 220), queda = o.d - (ofT - o.t), z = 54 * s; if (queda < 1800 && !fiQuieto() && Math.floor(ofT / 130) % 2) continue; l.push([q.y - 46, () => fiPieza(x, o.k, q.x - z / 2, q.y + 14 - z, z)]); } }
    l.push([ofYo.y, () => { ofYo.agacha = !!(ofM.va && ofM.va.t); fiGente(x, mio, ofYo); }]); l.sort((a, b) => a[0] - b[0]).forEach(f => f[1]());
  }
  for (const f of ofFx) { const q = fiQuieto() ? .3 : (ofT - f.t) / 1500; x.globalAlpha = Math.max(0, 1 - q * q * q); if (f.k === 'amor') { const y = f.y - q * 40; if (q >= 0) { R('#e2405f', f.x, y, 5, 5); R('#e2405f', f.x + 7, y, 5, 5); R('#e2405f', f.x, y + 4, 12, 4); R('#e2405f', f.x + 3, y + 8, 6, 3); } } else if (f.x === undefined) { const z = 96; fiPieza(x, f.k, 176, 120 - q * 60, z); } else fiPieza(x, f.k, f.x, f.y - q * 60, 48); x.globalAlpha = 1; }
}
document.addEventListener('pointerdown', e => { const c = e.target.closest('[data-ofclaro]'); if (c && tab === 'finca') ofVe(+c.dataset.ofclaro); }); // al bajar el dedo: aquí el tiempo cuenta
document.addEventListener('click', e => {
  if (tab !== 'finca') return; const b = e.target.closest('button'), D = b ? b.dataset : {};
  if (D.ofpesca !== undefined || (e.target.id === 'oficio' && fiSitio === 'costa')) { ofPesca(); return ofPinta(); }
  if (D.ofclaro !== undefined && e.detail === 0) return ofVe(+D.ofclaro); // con teclado o lector de pantalla
  if (D.ofda !== undefined) return ofDar(+D.ofda);
  if (D.ofotro !== undefined) { ofD().recados.splice(+D.ofotro, 1); ofGuarda(); return ofDi('Otro recado.'); }
  if (D.ofvende) { const d = ofD(), k = D.ofvende; if (!d.cosas[k]) return; ofQuita(k, 1); d.perras += COSAS[k].v; ofGuarda(); return ofDi(`${COSAS[k].n}: vendido. Tienes ${ofPerras(d.perras)}.`); }
  if (D.ofmejora) { const d = ofD(), q = D.ofmejora, pr = OF_PRECIO[d[q]]; if (!pr || d.perras < pr) return; d.perras -= pr; d[q]++; ofGuarda(); return ofDi(`🎉 ${OF_MEJORAS[q].n} ${OF_MEJORAS[q].l[d[q] - 1]}.`); }
  if (D.ofcocina) return ofCocina(D.ofcocina);
  if (D.ofya !== undefined) { ofCo.n = 0; ofMsg = '¿Qué va primero?'; return ofAlDia(); }
  if (D.ofdeja !== undefined) { ofCo = null; ofMsg = ''; return ofAlDia(); }
  if (D.ofgesto !== undefined) return ofGesto(+D.ofgesto);
});
