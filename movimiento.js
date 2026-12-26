'use strict';
// (v150, pedido del usuario: «más dinámica») Movimiento de la app, todo aquí: la dirección al cambiar
// de pestaña, las tarjetas que suben al desplazar y la lluvia de iconos al marcar. Solo transform y opacity, sin dejar nunca nada
// oculto si algo falla, y quieto del todo si el móvil pide «reducir movimiento».
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- pestañas: la vista entra por el lado hacia el que vas ----------
function sentidoVista(antes, ahora) {
  if (!antes) return ''; const l = TABS.map(([k]) => k), a = l.indexOf(pestañaDe(antes)), b = l.indexOf(pestañaDe(ahora));
  return a === b ? (ahora === 'mapa' ? 'd' : antes === 'mapa' ? 'i' : '') : b > a ? 'd' : 'i';
}

// ---------- tarjetas que suben al desplazar ----------
// Solo las que estaban fuera de la pantalla y una vez por visita; lo que ya se ve no se toca al repintar.
let obsAparece = null, aparecidas = new Set(), aparecenEn = '';
function alAparecer(raiz) {
  if (quieto() || !('IntersectionObserver' in window)) return;
  if (aparecenEn !== tab) { aparecenEn = tab; aparecidas = new Set(); }
  if (!raiz && obsAparece) obsAparece.disconnect();
  if (!raiz || !obsAparece) { const vistas = new WeakSet();
    obsAparece = new IntersectionObserver(es => es.forEach(e => {
      const el = e.target; if (!vistas.has(el)) { vistas.add(el); if (e.isIntersecting) { obsAparece.unobserve(el); aparecidas.add(el.id); } return; }
      if (!e.isIntersecting) return; obsAparece.unobserve(el); aparecidas.add(el.id);
      if (e.boundingClientRect.top > innerHeight / 2) el.animate([{ opacity: .3, transform: 'translateY(22px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.7,.2,1)' });
    })); }
  (raiz || document.getElementById('view')).querySelectorAll('.ficha[id], .muni').forEach(el => { if (!el.id || !aparecidas.has(el.id)) obsAparece.observe(el); });
}

// ---------- al marcar o apuntarse: unos iconos saltan del botón y el móvil da un toque ----------
function saltar(x, y, ic) {
  if (quieto()) return; if (navigator.vibrate) navigator.vibrate(14);
  for (let i = 0; i < 8; i++) { const s = document.createElement('span'); s.className = 'salta'; s.setAttribute('aria-hidden', 'true'); s.textContent = ic; s.style.left = x + 'px'; s.style.top = y + 'px'; document.body.append(s);
    const dx = (i - 3.5) * 15 + (Math.random() - .5) * 14, dy = -50 - Math.random() * 60;
    s.animate([{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 }, { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1.1) rotate(${dx}deg)`, opacity: 1, offset: .55 },
      { transform: `translate(calc(-50% + ${dx * 1.3}px), calc(-50% + ${dy + 45}px)) scale(.7)`, opacity: 0 }], { duration: 750, easing: 'ease-out' }).onfinish = () => s.remove(); }
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-est], [data-plan="si"], [data-plan="crear"], [data-plan="votar"]'); if (!b || b.classList.contains('on') || b.getAttribute('aria-pressed') === 'true' || b.dataset.est === 'no') return;
  if (b.dataset.plan === 'crear' && !(document.getElementById('pl-fecha') || { value: 'x' }).value) return;
  if (b.dataset.plan === 'crear' && !(planForm && planForm.sitioId) && !(document.getElementById('pl-destino') || { value: 'x' }).value.trim()) return; // (v180) sin destino no se crea: nada que celebrar
  const r = b.getBoundingClientRect(); saltar(r.left + r.width / 2, r.top + r.height / 2, b.dataset.est === 'quiero' ? '🔖' : b.dataset.est ? '✅' : b.dataset.plan === 'votar' ? '🗳️' : '🙋');
}, true);
