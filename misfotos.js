// 📷 (v171) Tus fotos de los sitios: se quedan SOLO en este móvil (IndexedDB `esc-fotos`); no se suben ni al grupo ni a ningún sitio.
// Se vuelven a dibujar en un lienzo antes de guardarlas: ocupan poco y pierden los datos ocultos (EXIF: lugar, fecha, móvil).
let MIS_FOTOS = {}; // id → { src, mini } (direcciones blob: de esta sesión)
const tieneFoto = id => !!(MIS_FOTOS[id] || FOTOS[id]);
let bdFotos = null;
const abrirBdFotos = () => bdFotos = bdFotos || new Promise((ok, mal) => {
  const r = indexedDB.open('esc-fotos', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('fotos', { keyPath: 'id' });
  r.onsuccess = () => ok(r.result); r.onerror = () => { bdFotos = null; mal(r.error); };
});
// Hace algo con el almacén y espera a que quede escrito de verdad.
const conFotos = (modo, f) => abrirBdFotos().then(bd => new Promise((ok, mal) => {
  const t = bd.transaction('fotos', modo), r = f(t.objectStore('fotos'));
  t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => mal(t.error);
}));
function ponerFotoMia({ id, grande, mini }) {
  soltarFotoMia(id); MIS_FOTOS[id] = { src: URL.createObjectURL(grande), mini: URL.createObjectURL(mini) };
}
function soltarFotoMia(id) { const f = MIS_FOTOS[id]; if (!f) return; delete MIS_FOTOS[id]; setTimeout(() => { URL.revokeObjectURL(f.src); URL.revokeObjectURL(f.mini); }, 2000); }
async function cargarMisFotos() {
  try { const l = await conFotos('readonly', a => a.getAll()); l.forEach(ponerFotoMia); if (l.length) renderPronto(); } catch { /* navegación privada o sin almacén: se sigue sin ellas */ }
}
// Lado largo máximo, siempre JPEG y con fondo blanco (Safari no escribe WebP).
const lienzoFoto = (img, lado) => new Promise((ok, mal) => {
  const k = Math.min(1, lado / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
  c.toBlob(b => b ? ok(b) : mal(new Error('lienzo')), 'image/jpeg', .82);
});
async function guardarFotoMia(id, archivo) {
  const u = URL.createObjectURL(archivo), img = new Image();
  try {
    await new Promise((ok, mal) => { img.onload = ok; img.onerror = () => mal(new Error('formato')); img.src = u; });
    const f = { id, grande: await lienzoFoto(img, 1280), mini: await lienzoFoto(img, 330), fecha: Date.now() };
    await conFotos('readwrite', a => a.put(f)); ponerFotoMia(f);
  } finally { URL.revokeObjectURL(u); }
}
// Para la copia (Lo tuyo → Copia): como texto, y de vuelta. Al importar no se pisa la que ya tengas.
const aTexto = b => new Promise((ok, mal) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => mal(r.error); r.readAsDataURL(b); });
async function fotosParaCopia() {
  const o = {}; try { for (const f of await conFotos('readonly', a => a.getAll())) o[f.id] = await aTexto(f.grande); } catch { return null; } return o;
}
async function importarFotos(o) {
  let n = 0; if (!o || typeof o !== 'object') return n;
  for (const [id, t] of Object.entries(o)) {
    if (MIS_FOTOS[id] || typeof t !== 'string' || !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(t)) continue;
    try { await guardarFotoMia(id, new Blob([Uint8Array.from(atob(t.slice(t.indexOf(',') + 1)), c => c.charCodeAt(0))], { type: 'image/jpeg' })); n++; } catch { /* esa no se puede leer: las demás siguen */ }
  }
  return n;
}
// En la ficha: sin foto, un hueco que invita; con la tuya, cambiar o quitar; con la de Commons, 📷 al pie.
const fotoMiaHTML = s => s.tipo === 'evento' ? '' : MIS_FOTOS[s.id]
  ? `<div class="foto-mia"><button class="sec mini" data-fotomia="${esc(s.id)}">📷 Cambiar foto</button><button class="sec mini" data-fotoquitar="${esc(s.id)}">Quitar</button></div>`
  : tieneFoto(s.id) ? '' : `<button class="foto-hueco" data-fotomia="${esc(s.id)}"><b>📷 Pon tu foto</b><small>Solo se guarda en este móvil</small></button>`;
const fotoMiaPie = s => s.tipo !== 'evento' && FOTOS[s.id] && !MIS_FOTOS[s.id] ? `<button class="ic-b" data-fotomia="${esc(s.id)}" aria-label="Poner tu foto" title="Poner tu foto">📷</button>` : '';
const avisoFoto = (titulo, texto) => confirmar({ ic: '📷', titulo, texto, si: 'Vale', no: '' });
let fotoMiaId = '';
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-fotomia]'); if (b) { fotoMiaId = b.dataset.fotomia; document.getElementById('filefoto').click(); return; }
  const q = e.target.closest('[data-fotoquitar]'); if (!q) return;
  const id = q.dataset.fotoquitar;
  if (!await confirmar({ ic: '📷', titulo: '¿Quitar tu foto de este sitio?', texto: `Se borra de la app${FOTOS[id] ? ' y vuelve la de antes' : ''}. La de tu galería no se toca.`, si: 'Sí, quitar', peligro: true })) return;
  try { await conFotos('readwrite', a => a.delete(id)); soltarFotoMia(id); repintarFicha(id); renderPronto(); } catch { avisoFoto('No se ha podido quitar', 'Prueba otra vez dentro de un momento.'); }
});
document.addEventListener('change', async e => {
  if (e.target.id !== 'filefoto') return;
  const f = e.target.files[0], id = fotoMiaId; e.target.value = ''; if (!f || !id) return;
  const b = document.querySelector(`[data-fotomia="${CSS.escape(id)}"]`); if (b) b.setAttribute('aria-busy', 'true');
  try { await guardarFotoMia(id, f); repintarFicha(id); renderPronto(); }
  catch (err) {
    if (b) b.removeAttribute('aria-busy');
    if (err && err.message === 'formato') avisoFoto('Esa foto no se puede abrir', 'Tu móvil no sabe leer ese formato aquí. Prueba con otra foto o con una captura de esa.');
    else avisoFoto('No se ha podido guardar', 'Puede que quede poco espacio en el móvil. Tu foto de la galería sigue igual.');
  }
});
