/* Portada: el libro en 3D y la tira de títulos */
import { hayWebGL, crearLibro } from './libro3d.js';
const hero = document.querySelector('[data-hero]'), escena = hero.querySelector('[data-escena]'), lienzo = escena.querySelector('canvas'), fijo = escena.querySelector('.h-fijo');
const ctl = hero.querySelector('[data-ctl]'), sig = ctl.querySelector('[data-libro=siguiente]'), cer = ctl.querySelector('[data-libro=cerrar]'), panel = hero.querySelector('[data-panel]');
const datos = JSON.parse(document.getElementById('libros3d').textContent), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const tiras = [...hero.querySelectorAll('.h-tiras button')]; let libro = null, actual = 'aprendiendo';

function rotulos(e) { cer.hidden = e === 'cerrado'; const nada = e === 'pasado' || (e === 'abierto' && !libro?.tienePaginas); sig.hidden = nada; sig.textContent = e === 'cerrado' ? 'Abrir el libro' : 'Pasar página'; }
function ver(k) {
  if (k === actual) return; actual = k; const b = tiras.find(x => x.dataset.ver === k);
  tiras.forEach(x => x.setAttribute('aria-pressed', x === b)); hero.style.setProperty('--c', b.dataset.color);
  panel.replaceChildren(document.querySelector(`template[data-t="${k}"]`).content.cloneNode(true)); panel.classList.remove('cambia'); void panel.offsetWidth; panel.classList.add('cambia');
  if (libro) libro.cambiar(k, b.dataset.color); else { escena.querySelectorAll('source').forEach(s => s.remove()); fijo.src = `img/cub/${k}.webp`; fijo.classList.add('plana'); fijo.alt = 'Cubierta de «' + b.querySelector('img').alt + '»'; }
}
tiras.forEach(b => b.addEventListener('click', () => ver(b.dataset.ver)));

if (hayWebGL()) {
  try {
    libro = crearLibro(lienzo, { datos, base: 'img/libro3d/', inicial: actual, alCambiar: rotulos, quieto });
    libro.listo.then(() => {
      requestAnimationFrame(() => requestAnimationFrame(() => { escena.classList.add('viva'); fijo.setAttribute('aria-hidden', 'true'); fijo.alt = ''; ctl.hidden = false; rotulos(libro.estado); }));
      sig.addEventListener('click', () => { libro.siguiente(); if (sig.hidden) cer.focus({ preventScroll: true }); });
      cer.addEventListener('click', () => { libro.cerrar(); sig.focus({ preventScroll: true }); });
      tiras.forEach(b => b.addEventListener('pointerenter', () => libro.precargar(b.dataset.ver)));
      new IntersectionObserver(es => libro.pausa(!es.at(-1).isIntersecting)).observe(escena);
      document.addEventListener('visibilitychange', () => libro.pausa(document.hidden));
      lienzo.addEventListener('webglcontextlost', e => { e.preventDefault(); escena.classList.remove('viva'); ctl.hidden = true; });
      lienzo.addEventListener('webglcontextrestored', () => { escena.classList.add('viva'); ctl.hidden = false; libro.pausa(false); });
      window.__libro = libro;
    }).catch(() => { lienzo.remove(); libro = null; });
  } catch { lienzo.remove(); libro = null; }
} else lienzo.remove();
