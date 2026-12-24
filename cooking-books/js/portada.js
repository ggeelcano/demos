/* Portada: el libro en 3D y la compra directa */
import { hayWebGL, crearLibro } from './libro3d.js';
const { $, PR, anadir, abrir } = CB, hero = $('[data-hero]'), escena = $('[data-escena]', hero), lienzo = $('canvas', escena), fijo = $('.h-fijo', escena), ctl = $('[data-ctl]', hero), sig = $('[data-libro=siguiente]', ctl), cer = $('[data-libro=cerrar]', ctl), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
$('[data-compra]', hero).addEventListener('submit', ev => { ev.preventDefault(); anadir(ev.target.elements.fm.value); abrir('cesta'); });
const rotulos = e => { cer.hidden = e === 'cerrado'; sig.hidden = e === 'pasado'; sig.textContent = e === 'cerrado' ? 'Abrir el libro' : 'Pasar página'; };
if (hayWebGL()) {
  try {
    const libro = crearLibro(lienzo, { base: 'img/3d/', alCambiar: rotulos, quieto });
    libro.listo.then(() => {
      requestAnimationFrame(() => requestAnimationFrame(() => { escena.classList.add('viva'); fijo.alt = ''; ctl.hidden = false; rotulos(libro.estado); }));
      sig.addEventListener('click', () => { libro.siguiente(); if (sig.hidden) cer.focus({ preventScroll: true }); });
      cer.addEventListener('click', () => { libro.cerrar(); sig.hidden = false; sig.focus({ preventScroll: true }); });
      new IntersectionObserver(es => libro.pausa(!es.at(-1).isIntersecting)).observe(escena);
      document.addEventListener('visibilitychange', () => libro.pausa(document.hidden));
      lienzo.addEventListener('webglcontextlost', e => { e.preventDefault(); escena.classList.remove('viva'); ctl.hidden = true; });
      lienzo.addEventListener('webglcontextrestored', () => { escena.classList.add('viva'); ctl.hidden = false; libro.pausa(false); });
      window.__libro = libro;
    }).catch(() => lienzo.remove());
  } catch { lienzo.remove(); }
} else lienzo.remove();
