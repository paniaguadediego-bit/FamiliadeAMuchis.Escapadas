'use strict';
// 🌄 (v178, pedido del usuario) El tiempo como una escena en pixel art: el Teide, el mar y una casita que cambian con la hora y el cielo.
// Dibujo propio del usuario, traído de su app de casa. Todo son «niveles» de luz de 0 (sombra) a 7 (crema) que un tramado convierte en los
// 8 colores de la paleta de la hora. `pintar` rellena un array RGBA; abajo, el lienzo, el dedo y el teclado. Se carga antes que finde.js.
const ESCENA = (() => {
const ANCHO = 180;
const ALTO = 190;
const HORIZONTE = 104;
/** Desde aquí, el suelo liso donde van las barras. */
const SUELO = 148;
const BASE_BARRAS = 176;

const hex = (s) => s.split(" ").map((c) => [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)]);
const PALETAS = {
  noche: hex("0a1424 10243f 17365a 22507a 35719b 6a9dbb b9cfc9 fbefc2"),
  amanecer: hex("1f2238 432b4b 8a3350 c04d58 df7b66 f0a483 f8cfa5 fff0cc"),
  dia: hex("0f2b3a 17475a 1f6680 3389a3 62b0c0 9ed2d3 d6eadb fff6da"),
  atardecer: hex("25131f 5a1d28 9c2b25 cf4b22 ec7a26 f7a843 fcd07a fff0c2"),
  gris: hex("0d1d26 183039 274850 3e666b 5f8a8b 8db0ab c3d2c6 f3efdc"),
};

const mezcla = (a, b, t) => a + (b - a) * t;
const entre = (x, min = 0, max = 1) => Math.min(max, Math.max(min, x));
const mezclaPaletas = (a, b, t) => a.map((c, i) => c.map((v, k) => mezcla(v, b[i][k], t)));

/** Si la previsión guardada es antigua y no trae el sol. */
const SOL_SIN_DATOS = { sale: 7.5, pone: 19 };
const solDe = (d) => (d?.sale != null && d.pone != null && d.pone > d.sale ? { sale: d.sale, pone: d.pone } : SOL_SIN_DATOS);

function climaDe(codigo) {
  const c = { nubes: 0.05, lluvia: 0, niebla: 0, tormenta: 0, nieve: 0 };
  if (codigo >= 95) return { ...c, nubes: 1, lluvia: 1, tormenta: 1 };
  if ((codigo >= 71 && codigo <= 77) || codigo === 85 || codigo === 86) return { ...c, nubes: 0.9, nieve: 1 };
  if (codigo >= 80) return { ...c, nubes: 0.85, lluvia: codigo === 80 ? 0.45 : codigo === 81 ? 0.7 : 1 };
  if (codigo >= 61) return { ...c, nubes: 1, lluvia: codigo <= 61 ? 0.55 : codigo === 63 ? 0.75 : 1 };
  if (codigo >= 51) return { ...c, nubes: 0.85, lluvia: 0.3 };
  if (codigo >= 45) return { ...c, nubes: 0.5, niebla: 1 };
  return { ...c, nubes: codigo >= 3 ? 0.9 : codigo === 2 ? 0.55 : codigo === 1 ? 0.3 : 0.05 };
}
const escenaDe = (h) => ({ hora: h.hora, temp: h.temp, ...climaDe(h.codigo) });

/** Un paso hacia `b` (t de 0 a 1). */
function haciaEscena(a, b, t) {
  const s = { ...b };
  for (const k of Object.keys(b)) s[k] = Math.abs(b[k] - a[k]) < 0.01 ? b[k] : mezcla(a[k], b[k], t);
  return s;
}

const reloj = (h) => `${Math.floor(Math.round(h * 60) / 60)}:${String(Math.round(h * 60) % 60).padStart(2, "0")}`;
/** «Amanece a las 7:52», «Atardece a las 18:14» en la hora en que pasa; si no (o si llueve), cómo está el cielo. */
function textoEscena(h, sol) {
  const texto = cielo(h.codigo)[1];
  if (h.codigo <= 2) {
    if (h.hora === Math.floor(sol.sale)) return `Amanece a las ${reloj(sol.sale)}`;
    if (h.hora === Math.floor(sol.pone)) return `Atardece a las ${reloj(sol.pone)}`;
  }
  return h.lluvia >= 25 ? `${texto} · ${Math.round(h.lluvia)} %` : texto;
}

/** Los colores de una hora: noche → amanecer → día → atardecer → noche, tirando a gris si está cubierto. */
function paletaDe(e, sol) {
  const { sale, pone } = sol, P = PALETAS;
  const claves = [
    [-1, P.noche], [sale - 1.2, P.noche], [sale, P.amanecer], [sale + 0.8, P.amanecer], [sale + 2.2, P.dia],
    [pone - 2, P.dia], [pone - 0.8, P.atardecer], [pone + 0.2, P.atardecer], [pone + 1.3, P.noche], [26, P.noche],
  ];
  const i = Math.max(0, claves.findIndex(([h]) => h > e.hora) - 1);
  const [h0, p0] = claves[i], [h1, p1] = claves[i + 1];
  const base = mezclaPaletas(p0, p1, entre((e.hora - h0) / (h1 - h0)));
  const gris = Math.max(e.lluvia * 1.2, entre((e.nubes - 0.5) * 1.5), e.niebla * 0.6, e.nieve);
  return mezclaPaletas(base, P.gris, entre(gris, 0, 0.92) * mezcla(0.45, 1, luzDe(e.hora, sol)));
}
/** 0 de noche, 1 de día. */
const luzDe = (h, { sale, pone }) => entre(Math.min(h - sale + 0.8, pone + 0.8 - h) / 1.6);

/** Dónde está el sol (o la luna): un arco de izquierda a derecha por encima del Teide. */
function astro(h, { sale, pone }) {
  const luna = h < sale - 0.3 || h > pone + 0.3;
  const noche = 24 - pone + sale;
  const t = entre(luna ? ((h < sale ? h + 24 : h) - pone) / noche : (h - sale) / (pone - sale));
  return { luna, x: 15 + t * 104, y: HORIZONTE + 1 - 54 * Math.pow(Math.sin(Math.PI * t), 0.8) };
}
/** Fase de la luna: 0 nueva, 0,5 llena (luna nueva de referencia: 6-1-2000 18:14 UTC). */
const faseLuna = (ms) => ((((ms - 947182440000) / 86400000) % 29.530588) + 29.530588) % 29.530588 / 29.530588;

// ------------------------------------------------------------- lo que no se mueve

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const azar = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
/** Los mismos números, ya hechos: el ruido se pide miles de veces por fotograma y así el móvil casi no trabaja. */
const TABLA = Float32Array.from({ length: 4096 }, (_, i) => azar(i));
/** Ruido suave en una dimensión. */
const ruido = (x, semilla) => {
  const i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f);
  return mezcla(TABLA[(i + semilla * 57) & 4095], TABLA[(i + 1 + semilla * 57) & 4095], s);
};
const ruido2 = (x, y) => {
  const i = Math.floor(y), f = y - i, s = f * f * (3 - 2 * f);
  return mezcla(ruido(x, i + 11), ruido(x, i + 12), s);
};

const CIMA_X = 72, CIMA_Y = 67;
/** Perfil del Teide: el cono, el hombro de Pico Viejo a la derecha y laderas tendidas. */
const teide = Array.from({ length: ANCHO }, (_, x) => {
  const d = x - CIMA_X;
  const cono = Math.abs(d) <= 2 ? CIMA_Y : d < 0 ? CIMA_Y + Math.pow(-d - 2, 0.92) * 1.02 : CIMA_Y + Math.pow(d - 2, 0.94) * 0.86;
  const hombro = 85 + Math.pow(Math.abs(x - 101), 1.3) * 0.34;
  return Math.round(Math.min(cono, hombro, 101 - ruido(x / 11, 3) * 7) + ruido(x / 3, 1) * 1.6);
});
/** Cabo donde está la casa. */
const cabo = Array.from({ length: ANCHO }, (_, x) => (x < 112 ? 999 : Math.round(HORIZONTE + 4 - Math.min(9, (x - 112) * 0.34) - ruido(x / 5, 7) * 2)));
const orilla = Array.from({ length: ANCHO }, (_, x) => Math.round(SUELO - 3 - ruido(x / 14, 5) * 7 - (x < 46 ? (46 - x) * 0.12 : 0) - (x > 140 ? (x - 140) * 0.1 : 0)));

/** Dibujos pequeños: cada carácter, un nivel (o una letra de color propio en `TINTAS`); el punto, nada. */

const CASA = [
  "......................22..",
  "......................22..",
  "...3333333333333333333333.",
  "..333333333333333333333333",
  ".3323323323323323323323323",
  "33333333333333333333333333",
  ".666666666666666666555555.",
  ".666VV6666666666VV65VV555.",
  ".666VV6622222266VV65VV555.",
  ".6666666266662666665555555".slice(0, 26),
  ".666666621111266666555555.",
  ".666VV6621111266VV65VV555.",
  ".666VV6621111266VV65VV555.",
  ".666666621111266666555555.",
  ".555555521111255555444444.",
];
const PALMERA = [
  "...11....111....",
  ".11111..11111...",
  "11..1111111..11.",
  "1..111111111..1.",
  "..111.11.1111...",
  ".11...11...111..",
  ".1....11.....1..",
  "......11........",
  "......11........",
  ".......1........",
  ".......11.......",
  ".......11.......",
  ".......11.......",
  ".......11.......",
  "......111.......",
];
const CARDON = [
  "......00........00.....",
  "......00...00...00.....",
  "..00..00...00...00..00.",
  "..00..00...00...00..00.",
  "..00..00...00...00..00.",
  "..00..00.0.00.0.00..00.",
  "0.00..00.0.00.0.00..00.",
  "0.00..00.0.00.0.00..00.",
  "0.000.00.0.00.0.00.000.",
  "00.0000000.00.00000000.",
  ".000000000000000000000.",
  "..0000000000000000000..",
  "....000000000000000....",
  "......00000000000......",
];
const BARCA = ["......5.......", "......5.......", ".....55.......", "11111111111111", ".111111111111.", "..1111111111.."];
/** Dos gatas: despiertas y dormidas. */
const GATA = ["M...M.....", "MM.MM.....", "MPPMM.....", "OPOPM.....", "PPPPP.....", ".BPPPM....", ".BPPPMM...", ".BPPPPPP..", ".PPPPPPP.M", ".PP.PPPMMM"];
const GATA_DORMIDA = ["...PPMM....", "M.PPPMMPP..", "MMPPPPPPPP.", "PPPPPPPPPMM", ".BMMMPPPMM."];
const LORO = [
  ["......VV....", ".....VVV....", "....VVVR..A.", "VVVVVVVVVAAA", "..VVVVVVVVAB", "....VVVV...."],
  ["..........A.", "VVVVVVVVVAAA", "..VVVVVVVVAB", "...VVVVV....", "....VVVR....", ".....VV....."],
];
const ICONOS = {
  sol: ["..777..", ".77777.", "7777777", "7777777", "7777777", ".77777.", "..777.."],
  luna: ["..777..", ".777...", "777....", "777....", "7777..7", ".777777", "..7777."],
  gota: ["...7...", "...7...", "..777..", ".77777.", "7777777", "7777777", ".77777."],
  nube: [".......", "..777..", ".77777.", "77777777", "77777777", ".......", "......."],
};
/** Cifras de 7×11 (se pintan al triple): trazo de 2, esquinas comidas. */
const CIFRAS = {
  "0": [".77777.", "7777777", "77...77", "77...77", "77...77", "77...77", "77...77", "77...77", "77...77", "7777777", ".77777."],
  "1": ["..77", ".777", "7777", "..77", "..77", "..77", "..77", "..77", "..77", "..77", "..77"],
  "2": [".77777.", "7777777", "77...77", ".....77", "....777", "...777.", "..777..", ".777...", "777....", "7777777", "7777777"],
  "3": [".77777.", "7777777", "77...77", ".....77", "..7777.", "..7777.", ".....77", ".....77", "77...77", "7777777", ".77777."],
  "4": ["....77.", "...777.", "..7777.", ".77.77.", ".77.77.", "77..77.", "7777777", "7777777", "....77.", "....77.", "....77."],
  "5": ["7777777", "7777777", "77.....", "77.....", "777777.", "7777777", ".....77", ".....77", "77...77", "7777777", ".77777."],
  "6": [".77777.", "7777777", "77...77", "77.....", "777777.", "7777777", "77...77", "77...77", "77...77", "7777777", ".77777."],
  "7": ["7777777", "7777777", ".....77", ".....77", "....77.", "....77.", "...77..", "...77..", "..77...", "..77...", "..77..."],
  "8": [".77777.", "7777777", "77...77", "77...77", ".77777.", ".77777.", "77...77", "77...77", "77...77", "7777777", ".77777."],
  "9": [".77777.", "7777777", "77...77", "77...77", "77...77", "7777777", ".777777", ".....77", "77...77", "7777777", ".77777."],
  "-": ["....", "....", "....", "....", "....", "7777", "7777", "....", "....", "....", "...."],
  "°": [".77.", "7..7", "7..7", ".77."],
};
/** El centro de cada barra, en píxeles (24 horas). */
const xDeHora = (h) => 13 + h * 6.7;
const horaDeX = (x) => entre(Math.round((x - 13) / 6.7), 0, 23);

const LEJOS = Array.from({ length: 60 }, (_, i) => ({ x: Math.floor(azar(i) * ANCHO), y: Math.floor(azar(i + 90) * 84) + 2, b: azar(i + 200) }));
const NUBES = [
  { x: 14, y: 58, v: 0.9, r: [5, 8, 6, 4], desde: 0.15 },
  { x: 96, y: 66, v: 1.2, r: [4, 7, 9, 6], desde: 0.22 },
  { x: 150, y: 54, v: 0.7, r: [4, 6, 5], desde: 0.4 },
  { x: 52, y: 52, v: 1.0, r: [6, 9, 7, 5], desde: 0.5 },
  { x: 120, y: 80, v: 1.5, r: [4, 6, 8, 5], desde: 0.55 },
];

        

                                               

/** Pinta la escena en `datos` (RGBA, ANCHO × ALTO). */
function pintar(datos, e, o) {
  const { sol, t } = o;
  const paleta = paletaDe(e, sol);
  const luz = luzDe(e.hora, sol);
  const a = astro(e.hora, sol);
  // Tapado por las nubes: sigue estando, pero no brilla.
  const brillo = entre(1.25 - e.nubes * 1.1 - e.lluvia * 0.6) * (e.niebla ? 0.7 : 1);
  const estrellas = entre(1 - luz * 1.6) * entre(1 - e.nubes * 1.1);
  // Un resplandor suave cada 7 s: nada de parpadeos rápidos.
  const fase = t % 7;
  const rayo = e.tormenta > 0.5 && fase < 0.45 ? 1 - fase / 0.45 : 0;

  const poner = (x, y, c) => {
    if (x < 0 || y < 0 || x >= ANCHO || y >= ALTO) return;
    const i = (y * ANCHO + x) * 4;
    datos[i] = c[0]; datos[i + 1] = c[1]; datos[i + 2] = c[2]; datos[i + 3] = 255;
  };
  const nivel = (x, y, n) => {
    const v = entre(n, 0, 7), b = Math.floor(v);
    poner(x, y, paleta[Math.min(7, b + (v - b > BAYER[(y & 3) * 4 + (x & 3)] ? 1 : 0))]);
  };
  const tramado = (x, y, cuanto) => cuanto > BAYER[(y & 3) * 4 + (x & 3)];

  // Cielo.
  const techo = e.nubes * 0.5 + e.lluvia * 0.3;
  for (let y = 0; y <= HORIZONTE; y++) {
    const alto = y / HORIZONTE;
    for (let x = 0; x < ANCHO; x++) {
      const dx = x - a.x, dy = y - a.y, d = Math.sqrt(dx * dx + dy * dy);
      let n = 1.75 + alto * alto * 2.5 + brillo * (a.luna ? 0.9 : 1.8) * Math.exp(-d / (a.luna ? 13 : 24)) + rayo * 1.4 * alto;
      if (techo > 0.2) n += (ruido2(x / 26 + t * 0.03, y / 7) - 0.55) * 1.5 * techo * entre(y / 40, 0.45, 1);
      if (e.niebla) n = mezcla(n, 3.4 + alto, e.niebla * alto * 0.7);
      nivel(x, y, n);
    }
  }
  if (estrellas > 0.05)
    for (const s of LEJOS) {
      if (s.b > estrellas) continue;
      const parpadeo = Math.sin(t * (0.6 + s.b) + s.b * 40);
      nivel(s.x, s.y, 5.4 + parpadeo * 1.2);
      if (s.b < 0.06) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) nivel(s.x + i, s.y + j, 4);
    }

  // Sol o luna.
  const R = a.luna ? 9 : 10;
  if (brillo > 0.12)
    for (let j = -R; j <= R; j++)
      for (let i = -R; i <= R; i++) {
        if (i * i + j * j > R * R + 3) continue;
        const x = Math.round(a.x) + i, y = Math.round(a.y) + j;
        if (y > HORIZONTE || !tramado(x, y, brillo * 1.6)) continue;
        if (!a.luna) { nivel(x, y, 7); continue; }
        // La sombra de la fase: creciente se ilumina por la derecha; en el hemisferio norte, así se ve.
        const borde = Math.sqrt(Math.max(0, R * R - j * j)), k = Math.cos(2 * Math.PI * o.luna) * borde;
        const clara = o.luna < 0.5 ? i >= k : i <= -k;
        const crater = (i + 3) ** 2 + (j + 2) ** 2 < 7 || (i - 3) ** 2 + (j - 3) ** 2 < 5 || (i - 2) ** 2 + (j + 5) ** 2 < 2.5;
        if (clara) nivel(x, y, crater ? 5.7 : 7);
        else nivel(x, y, 2.6);
      }

  // Nubes sueltas: borde de arriba claro, panza en sombra.
  for (const n of NUBES) {
    const cuanto = entre((e.nubes - n.desde) * 5) * mezcla(1, 0.45, entre((e.nubes - 0.8) * 5));
    if (cuanto <= 0) continue;
    const ancho = n.r.reduce((s, r) => s + r * 1.5, 0);
    const x0 = ((n.x + t * n.v * 0.6) % (ANCHO + 60)) - 40;
    let cx = 0;
    const bolas = n.r.map((r) => { cx += r * 1.5; return { x: cx - r * 0.75, r }; });
    for (let y = -10; y <= 0; y++)
      for (let i = -4; i < ancho + 4; i++) {
        let dentro = false, luzNube = 0;
        for (const b of bolas) {
          const d = ((i - b.x) / b.r) ** 2 + (y / b.r) ** 2;
          if (d < 1) { dentro = true; luzNube = Math.max(luzNube, -y / b.r); }
        }
        const x = Math.round(x0 + i), Y = n.y + y;
        if (dentro && x >= 0 && x < ANCHO && tramado(x, Y, cuanto)) nivel(x, Y, mezcla(3.3, 6.2, luzNube) - e.lluvia * 1.2 - (1 - luz) * 1.6);
      }
  }

  // El Teide: iluminado por el lado del sol, nieve arriba, y un mar de nubes a los pies.
  const ladoSol = a.x < CIMA_X ? 1 : -1;
  for (let x = 0; x < ANCHO; x++)
    for (let y = teide[x]; y <= HORIZONTE; y++) {
      const hondo = y - CIMA_Y, d = x - CIMA_X;
      const ladera = d + (ruido(y / 5, 9) - 0.5) * 9 < 0 ? 1 : -1;
      let n = 1.5 + (ladera === ladoSol ? 0.75 : 0) + ruido2(x / 3.5 + y / 6, y / 9) * 0.8 + (hondo / 40) * 0.7;
      const nieve = 9 + ruido(x / 2.2, 4) * 8;
      if (hondo < nieve && Math.abs(d) < 24) n += ladera === ladoSol ? 3 : 1.8;
      if (e.niebla) n = mezcla(n, 3.6, e.niebla * 0.75);
      if (e.lluvia) n = mezcla(n, 2.7, e.lluvia * 0.4);
      const mar = entre(0.35 + e.nubes * 0.6 - e.lluvia * 0.4 + e.niebla);
      const alturaMar = 91 + Math.sin(x / 7 + t * 0.12) * 1.6 + ruido(x / 6 + t * 0.08, 6) * 5;
      if (y > alturaMar && y < 101 && tramado(x, y, mar * entre((101 - y) / 4))) n = mezcla(5.4, 3.8, (y - alturaMar) / 8) - (1 - luz) * 0.9;
      nivel(x, y, n + rayo);
    }

  // Mar, con el reflejo.
  for (let y = HORIZONTE + 1; y < ALTO; y++) {
    const p = (y - HORIZONTE) / (SUELO - HORIZONTE);
    for (let x = 0; x < ANCHO; x++) {
      if (y >= orilla[x]) { poner(x, y, paleta[0]); continue; }
      const ola = ruido2(x / (3 + p * 9) + t * 0.5, y * 0.8 + Math.sin(t * 0.4 + y) * 0.12);
      let n = 3.3 - p * 1.9 + (ola > 0.68 ? 0.9 : 0) + (y === HORIZONTE + 1 ? 0.8 : 0);
      const ancho = 5 + p * 13;
      const dx = Math.abs(x - a.x + Math.sin(y * 1.7 + t * 1.3) * (1 + p * 4));
      if (dx < ancho && brillo > 0.15 && azar(y * 13 + Math.floor((x + Math.floor(t * 2 + y) * 3) / (3 + p * 5))) > 0.42 + dx / ancho * 0.45) n = mezcla(n, a.luna ? 6.3 : 6.9, entre(brillo * 1.3));
      if (e.niebla) n = mezcla(n, 3.6, e.niebla * (1 - p) * 0.7);
      nivel(x, y, n + rayo * 0.6);
    }
  }

  const estampa = (d, x0, y0, f, alReves = false) =>
    d.forEach((fila, j) => { for (let i = 0; i < fila.length; i++) if (fila[i] !== ".") f(fila[i], x0 + (alReves ? fila.length - 1 - i : i), y0 + j); });
  /** De noche o con lluvia, los colores propios también se apagan. */
  const tinta = (c) => { const f = mezcla(0.5, 1, luz) * (1 - e.lluvia * 0.25), m = paleta[2]; return c.map((v, k) => mezcla(m[k], v, mezcla(0.7, 0.92, luz)) * f + (1 - f) * m[k] * 0.4); };

  // El cabo, la casa y la palmera.
  for (let x = 112; x < ANCHO; x++)
    for (let y = cabo[x]; y < HORIZONTE + 7 + (x - 112) * 0.05; y++) nivel(x, y, y === cabo[x] ? 2.4 : 0.9 + ruido2(x / 3, y / 2) * 0.8);
  const encendida = luz < 0.75 || e.lluvia > 0.4 || e.tormenta > 0;
  estampa(PALMERA, 128, 86, (c, x, y) => nivel(x, y, Number(c) - 0.2));
  estampa(CASA, 147, 84, (c, x, y) => {
    if (c === "V") return encendida ? poner(x, y, [255, 214, 120]) : nivel(x, y, 1.6);
    nivel(x, y, Number(c) - (Number(c) > 3 ? (1 - luz) * 1.7 + e.lluvia * 0.6 : 0) + rayo);
  });
  if (encendida)
    for (let y = HORIZONTE + 8; y < HORIZONTE + 22; y++)
      for (const vx of [152, 164]) {
        const x = vx + Math.round(Math.sin(y * 2 + t * 1.5) * 1.5);
        if (azar(y + vx + Math.floor(t * 2)) > 0.45) { poner(x, y, mezclaPaletas([[255, 214, 120]], [paleta[3]], (y - HORIZONTE) / 26)[0]); }
      }
  const mece = Math.round(Math.sin(t * 0.9) * 0.8);
  estampa(BARCA, 88, 116 + mece, (c, x, y) => nivel(x, y, Number(c)));

  // 🐱 Con buen tiempo, en el tejado; de noche duermen; si llueve, a la ventana.

  const blanca = [[250, 243, 232], [226, 214, 200], [178, 122, 82]], parda = [[232, 146, 66], [255, 232, 205], [204, 108, 40]];
  const mojada = e.lluvia > 0.25 || e.nieve > 0.25 || e.tormenta > 0.25;
  const gata = (d, x, y, [pelo, pecho, manchas], alReves) =>
    estampa(d, x, y, (c, px, py) => poner(px, py, c === "O" ? [240, 220, 90] : tinta(c === "B" ? pecho : c === "M" ? manchas : pelo)), alReves);
  if (mojada) {
    for (const [x, [pelo]] of [[151, blanca], [163, parda]]) {
      poner(x, 91, pelo); poner(x + 1, 92, pelo); poner(x, 92, pelo);
    }
  } else if (luz < 0.25) {
    gata(GATA_DORMIDA, 153, 81, parda, false);
    gata(GATA_DORMIDA, 62, orilla[67] - 3, blanca, false);
  } else {
    gata(GATA, 154, 76, parda, false);
    gata(GATA, 62, orilla[67] - 8, blanca, true);
  }

  // 🦜 Un loro cruza cuando hace bueno.
  const vuelta = t % 24;
  if (!mojada && !e.niebla && luz > 0.7 && vuelta < 13) {
    const x = Math.round(-14 + vuelta * 15.5), y = Math.round(80 + Math.sin(vuelta * 1.1) * 7);
    const color = { V: [62, 158, 62], R: [200, 60, 40], A: [244, 200, 48], B: [60, 50, 50] };
    estampa(LORO[Math.floor(t * 5) % 2], x, y, (c, px, py) => poner(px, py, tinta(color[c])));
  }

  // Primer plano: cardones y hierbas en sombra.
  estampa(CARDON, 0, orilla[8] - 13, (_, x, y) => poner(x, y, paleta[0]));
  for (let i = 0; i < 46; i++) {
    const x = i < 26 ? 24 + Math.floor(azar(i + 400) * 34) : 128 + Math.floor(azar(i + 400) * 52);
    const alto = 3 + azar(i + 500) * 7, viento = Math.sin(t * 1.1 + x * 0.3) * (1 + e.lluvia);
    for (let k = 0; k < alto; k++) poner(Math.round(x + (k / alto) ** 2 * (viento + azar(i) * 3 - 1.5)), orilla[x] - k, paleta[0]);
  }

  // Lluvia o nieve.
  const gotas = Math.round(Math.max(e.lluvia, e.nieve) * 130);
  for (let i = 0; i < gotas; i++) {
    const cae = e.nieve > e.lluvia ? 14 : 105 + azar(i) * 50;
    const y = Math.floor((azar(i + 700) * 150 + t * cae) % 150);
    const x = Math.floor((azar(i + 900 + Math.floor((azar(i + 700) * 150 + t * cae) / 150)) * (ANCHO + 40) - y * 0.22 + ANCHO) % ANCHO);
    if (y >= orilla[x]) continue;
    if (e.nieve > e.lluvia) { nivel(x, y, 6.5); continue; }
    const largo = 3 + Math.floor(azar(i + 40) * 3);
    for (let k = 0; k < largo; k++) nivel(x - Math.floor(k / 3), y + k, 4.7 + azar(i + 60) * 1.4);
  }
  for (let i = 0; i < e.lluvia * 16; i++) {
    const vida = (t * 1.4 + azar(i)) % 1, turno = Math.floor(t * 1.4 + azar(i));
    const x = Math.floor(azar(i * 7 + turno) * ANCHO), y = HORIZONTE + 8 + Math.floor(azar(i * 11 + turno) * 32), r = 1 + vida * 4;
    for (let k = 0; k < 14; k++) {
      const px = Math.round(x + Math.cos(k * 0.449) * r), py = Math.round(y + Math.sin(k * 0.449) * r * 0.4);
      if (px >= 0 && px < ANCHO && py < orilla[px] && py > HORIZONTE + 2) nivel(px, py, 5.4 - vida * 2);
    }
  }

  // Las barras: la altura es la temperatura; las de lluvia, tramadas en azul.
  for (let x = 0; x < ANCHO; x++) for (let y = SUELO + 1; y < ALTO; y++) poner(x, y, paleta[0]);
  const temps = o.horas.map((h) => h.temp), min = Math.min(...temps), rango = Math.max(4, Math.max(...temps) - min);
  for (const h of o.horas) {
    const x0 = Math.round(xDeHora(h.hora)) - 2;
    if (h.hora === o.elegida) continue;
    const alto = 3 + Math.round(((h.temp - min) / rango) * 11);
    for (let y = BASE_BARRAS - alto; y < BASE_BARRAS; y++)
      for (let x = x0; x < x0 + 5; x++) {
        const color = h.hora < o.ahora ? paleta[3] : paleta[5];
        if (h.lluvia >= 25) poner(x, y, (x + y) & 1 ? [92, 170, 220] : color);
        else poner(x, y, color);
      }
  }

  const icono = e.lluvia > 0.2 ? "gota" : e.nubes > 0.8 || e.niebla > 0.5 ? "nube" : a.luna ? "luna" : "sol";
  estampa(ICONOS[icono], Math.round(xDeHora(o.elegida)) - 3, BASE_BARRAS - 10, (_, x, y) => poner(x, y, paleta[7]));

  // La temperatura, a la derecha, con su sombra.
  const cifras = [...String(Math.round(e.temp))].map((c) => CIFRAS[c]);
  let x = ANCHO - 10 - 8;
  const grande = (d, x0, y0, s) => {
    for (const [dx, sombra] of [[1, true], [0, false]])
      estampa(d, 0, 0, (_, i, j) => { for (let q = 0; q < s; q++) for (let p = 0; p < s; p++) poner(x0 + i * s + p + dx, y0 + j * s + q + dx, sombra ? paleta[0] : paleta[7]); });
  };
  grande(CIFRAS["°"], x, 10, 2);
  for (const d of cifras.reverse()) { x -= d[0].length * 3 + 3; grande(d, x, 9, 3); }
}

return { ANCHO, ALTO, solDe, escenaDe, haciaEscena, textoEscena, faseLuna, xDeHora, horaDeX, pintar, paletaDe };
})();

// ---------- la escena en la pantalla del Tiempo ----------
let escHora = null, escActual = null; // la hora elegida con el dedo (null = ahora) y lo último pintado (para pasar de una a otra poco a poco)
const escX = n => `left:${(ESCENA.xDeHora(n) / ESCENA.ANCHO * 100).toFixed(2)}%`;
// Las 24 horas de un día en una zona: [{ hora, temp, codigo, lluvia }]
const horasDe = (z, f) => { const t = leerTiempo(), l = t && t.h && t.h[z] && t.h[z][f]; return (l || []).map((x, hora) => x && { hora, temp: x[0], codigo: x[1], lluvia: x[2] }).filter(Boolean); };
const escDatos = z => { const horas = horasDe(z, hoyISO()), ahora = new Date().getHours(), h = horas.find(x => x.hora === (escHora ?? ahora)); return h && { horas, ahora, h, sol: ESCENA.solDe(tiempoDe(z, hoyISO()) || undefined) }; };
function escenaHTML(z) {
  const d = escDatos(z); if (!d) return '';
  return `<section class="escena" data-escena="${z}" aria-label="El tiempo de hoy, hora a hora"><canvas width="${ESCENA.ANCHO}" height="${ESCENA.ALTO}" role="img"></canvas>
    <div class="esc-tx"><b>${esc(ZONAS[z].lugar)}</b><span></span><button data-escahora hidden>↩ Ahora</button></div>
    <div class="esc-h" role="slider" tabindex="0" aria-label="Hora" aria-valuemin="0" aria-valuemax="23"><b></b>${[0, 6, 12, 18, 23].map(n => `<i style="${escX(n)}">${n} h</i>`).join('')}</div></section>`;
}
// Textos de la hora elegida, sin repintar la página entera (si no, el dedo perdería el control).
function escTextos(el) {
  const d = escDatos(el.dataset.escena); if (!d) return null;
  const { h, sol } = d, tx = ESCENA.textoEscena(h, sol), gr = Math.round(h.temp), sl = el.querySelector('.esc-h'), m = sl.querySelector('b');
  el.querySelector('.esc-tx span').textContent = tx; el.querySelector('[data-escahora]').hidden = escHora === null;
  el.querySelector('canvas').setAttribute('aria-label', `${ZONAS[el.dataset.escena].lugar}, ${h.hora}:00, ${gr}°, ${tx}`);
  sl.setAttribute('aria-valuenow', h.hora); sl.setAttribute('aria-valuetext', `${h.hora}:00, ${gr}°, ${cielo(h.codigo)[1]}`);
  m.style.cssText = escX(Math.min(22, Math.max(1, h.hora))); m.textContent = escHora === null ? 'Ahora' : `${h.hora} h`;
  return d;
}
function elegirHora(el, n) {
  const d = escDatos(el.dataset.escena); if (!d || !d.horas.some(x => x.hora === n)) return;
  escHora = n === d.ahora ? null : n; escTextos(el); el._pinta(true);
}
// Tras pintar la página: 12 fotogramas por segundo, solo mientras se ve; con «reducir movimiento», un dibujo quieto.
function montarEscena() {
  const el = document.querySelector('[data-escena]'); if (!el) return;
  const c = el.querySelector('canvas'), ctx = c.getContext('2d'), img = ctx.createImageData(ESCENA.ANCHO, ESCENA.ALTO), z = el.dataset.escena;
  const quieta = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let d = escTextos(el), marco = 0, ultimo = 0, visible = true, minuto = new Date().getMinutes();
  const pinta = (ms, salto) => {
    if (!d) return;
    const m = new Date().getMinutes(); if (m !== minuto) { minuto = m; d = escTextos(el) || d; }
    const meta = { ...ESCENA.escenaDe(d.h), hora: escHora ?? d.ahora + m / 60 };
    escActual = !escActual || salto ? meta : ESCENA.haciaEscena(escActual, meta, .28);
    ESCENA.pintar(img.data, { ...escActual, temp: meta.temp }, { sol: d.sol, horas: d.horas, t: ms / 1000, luna: ESCENA.faseLuna(Date.now()), elegida: d.h.hora, ahora: d.ahora });
    ctx.putImageData(img, 0, 0);
  };
  el._pinta = () => { d = escDatos(z); if (quieta) pinta(3000, true); };
  pinta(quieta ? 3000 : performance.now(), quieta || !escActual); if (quieta) return;
  const paso = ms => { marco = 0; if (!visible || document.hidden || !el.isConnected) return; if (ms - ultimo >= 1000 / 12) { ultimo = ms; pinta(ms, false); } marco = requestAnimationFrame(paso); };
  const seguir = () => { if (!el.isConnected) { vigia.disconnect(); document.removeEventListener('visibilitychange', seguir); return; } if (!marco) marco = requestAnimationFrame(paso); };
  const vigia = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible || !el.isConnected) seguir(); });
  vigia.observe(c); document.addEventListener('visibilitychange', seguir); seguir();
}
const escDedo = e => { const s = e.target.closest && e.target.closest('.esc-h'); if (!s) return; const r = s.getBoundingClientRect(); elegirHora(s.parentElement, ESCENA.horaDeX((e.clientX - r.left) / r.width * ESCENA.ANCHO)); };
document.addEventListener('pointerdown', e => { const s = e.target.closest('.esc-h'); if (s) { s.setPointerCapture(e.pointerId); escDedo(e); } });
document.addEventListener('pointermove', e => { if (e.buttons) escDedo(e); });
document.addEventListener('keydown', e => { const s = e.target.closest && e.target.closest('.esc-h'); if (!s) return; const h = +s.getAttribute('aria-valuenow');
  const a = { ArrowRight: h + 1, ArrowUp: h + 1, ArrowLeft: h - 1, ArrowDown: h - 1, Home: 0, End: 23 }; if (e.key in a) { e.preventDefault(); elegirHora(s.parentElement, a[e.key]); } });
document.addEventListener('click', e => { const b = e.target.closest('[data-escahora]'); if (b) elegirHora(b.closest('[data-escena]'), new Date().getHours()); });
