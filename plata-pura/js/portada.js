// La portada: el plató en 3D sigue el avance de la página. Si no hay WebGL2, queda la foto.
import { $, $$, quieto } from './pp.js';
import { plato } from './trenza3d.js';
const sec = $('.plato'), fijo = $('.fijo', sec), pasos = $$('.pa', sec); let S, p = 0;
const cajaT = $('.pasos', sec), hueco = () => { const h = cajaT.offsetTop / fijo.offsetHeight; return { hueco: h, zonav: [1.6, 1 - h + .01] }; };
const tramo = (a, b, x) => Math.min(1, Math.max(0, (x - a) / (b - a)));
function mira() {
  const alto = sec.offsetHeight - fijo.offsetHeight, x = Math.min(1, Math.max(0, (fijo.getBoundingClientRect().top - sec.getBoundingClientRect().top) / Math.max(1, alto)));
  p = tramo(.07, .43, x) + tramo(.57, .93, x); const n = p < .36 ? 0 : p < .64 ? -1 : p < 1.36 ? 1 : p < 1.64 ? -1 : 2; pasos.forEach((e, i) => e.classList.toggle('on', S ? i === n : i === (n < 0 ? (p < 1 ? 0 : 1) : n))); S?.progreso(quieto ? Math.round(p) : p);
}
addEventListener('scroll', mira, { passive: true }); addEventListener('resize', () => { if (S) Object.assign(S.E, hueco()); mira(); }); document.fonts?.ready.then(() => { if (S) { Object.assign(S.E, hueco()); if (quieto) S.pinta(); } }); mira();
try {
  S = window.S = await plato($('canvas', sec), { quieto, toque: fijo, intro: scrollY < innerHeight * .5, zona: [.4, .5], ...hueco(), esVertical: () => matchMedia('(max-aspect-ratio:82/100)').matches }); if (p) S.salta(quieto ? Math.round(p) : p); mira(); fijo.classList.add('vivo'); if (S.E.pulido < 1) setTimeout(() => S.arranca(), 350);
  fijo.addEventListener('pointermove', e => { if (e.buttons) fijo.classList.add('tocado'); }, { passive: true }); const bp = $('.para', sec); bp.hidden = quieto; bp.addEventListener('click', () => { S.E.parada = !S.E.parada; S.E.vel = 0; bp.setAttribute('aria-pressed', S.E.parada); bp.setAttribute('aria-label', S.E.parada ? 'Reanudar el movimiento' : 'Parar el movimiento'); }); window.LISTO = 1;
} catch (e) { const i = $('.pos', sec); $$('source', sec).forEach(s => s.srcset = s.srcset.replace(/(-fin)?\.webp/, '-fin.webp')); i.src = 'img/plato-d-fin.webp'; $('canvas', sec).remove(); $('.gira', sec)?.remove(); window.LISTO = 2; }
