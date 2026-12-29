// Ayuda: índice que sigue la lectura, fecha de entrega de hoy y formulario de contacto
import { $, $$, quieto } from './pp.js';
import { revisa, vigila } from './cesta.js';
import { enLetra, limite } from './plazo.js';
$('#plazo').textContent = `Si lo pides hoy, calculamos que te llega como muy tarde el ${enLetra(limite())}.`;

// ——— índice
const S = $$('.ay>section'), A = $$('.in a');
const mira = () => { const y = innerHeight * .4, s = S.findLast(s => s.getBoundingClientRect().top < y) || S[0]; A.forEach(a => a.hash === '#' + s.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); };
addEventListener('scroll', mira, { passive: true }); addEventListener('resize', mira); mira();
// al llegar con un ancla se salta directo; el desplazamiento suave es solo para el índice
addEventListener('load', () => setTimeout(() => !quieto && document.documentElement.classList.add('ya'), 400));

// ——— contacto
const f = $('#escribe'), ce = $('#ce'), mm = $('.mm', f), cm = $('#cm'), nota = $('#cmA');
const TEXTO = 'Es la medida por dentro del anillo o alrededor del dedo.';
// tallas de la tienda: de la 12, que son 52 mm, a la 24, que son 64; entre dos, la mayor
function talla() {
  const v = cm.validity.valid && cm.value ? +cm.value.replace(',', '.') : 0, t = Math.ceil((v - 40) / 2) * 2;
  nota.textContent = !v ? TEXTO : v < 52 || v > 64 ? 'Esa medida no está en la tienda, pero escríbenos y lo vemos juntos.' : v === t + 40 ? `Es la talla ${t} y ya la tenemos en la tienda.` : `Está entre la ${t - 2} y la ${t}. Te recomendamos la ${t}, que ya tenemos en la tienda.`;
}
const especial = si => { ce.checked = si; mm.hidden = !si; cm.required = si; talla(); };
ce.addEventListener('change', () => { especial(ce.checked); if (ce.checked) cm.focus(); }); cm.addEventListener('input', talla);
document.addEventListener('click', e => { if (e.target.closest('[data-medida]')) especial(true); });
// ayuda.html?medida=66#contacto llega con la medida puesta
const pide = new URLSearchParams(location.search).get('medida'); if (pide !== null) { cm.value = pide.slice(0, 4); especial(true); }
vigila(f);
f.addEventListener('submit', e => {
  e.preventDefault(); if (!revisa(f)) return; let p = $('.hecho', f); if (!p) { p = document.createElement('p'); p.className = 'hecho'; p.setAttribute('role', 'status'); f.append(p); }
  p.textContent = 'Esto es una muestra de la tienda y tu mensaje no se ha enviado ni guardado.'; p.scrollIntoView({ block: 'nearest', behavior: quieto ? 'auto' : 'smooth' });
});
