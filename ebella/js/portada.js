import { euros } from './datos.js';
import { $, $$, busca, cesta } from './eb.js';
const esc = $('.esc'), fijo = $('.fijo'), pasos = $$('.pasos>div'), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches; let v = busca($('[name=v]:checked').value), S = null, fase = -1;
function pon(f) { if (f === fase) return; fase = f; pasos.forEach((p, i) => p.classList.toggle('on', i === f)); }
function elige() { const g = v.id === 1597; $$('.mete').forEach(b => { b.dataset.mete = v.id; b.setAttribute('aria-label', `Añadir ${v.n} a la cesta, ${euros(v.pr)}`); $('span', b).textContent = euros(v.pr); }); $('#g1').textContent = g ? 'De 3 a 5 gotas' : 'En rostro y cuello'; $('#g2').textContent = g ? 'En rostro y cuello, con un masaje hasta que se absorban del todo.' : 'Con un masaje suave, hasta que se absorba del todo.'; $('#g3').textContent = v.n + ', ' + v.f.toLowerCase(); }
$$('[name=v]').forEach(r => r.addEventListener('change', () => { v = busca(r.value); elige(); S?.vial(v); })); elige(); pon(0);
const top0 = () => parseFloat(getComputedStyle(fijo).top) || 0, largo = () => esc.offsetHeight - fijo.offsetHeight, avance = () => Math.max(0, Math.min(1, (top0() - esc.getBoundingClientRect().top) / Math.max(1, largo())));
// «Ver cómo se usa» baja la página despacio, y se para en cuanto se toca algo
$('#uso').addEventListener('click', () => {
  const y0 = scrollY, base = esc.getBoundingClientRect().top + scrollY - top0(), y = base + largo(), h = document.documentElement; if (quieto) return scrollTo(0, base + largo() * .22);
  const t0 = performance.now(), ms = 13000, ev = ['wheel', 'touchstart', 'keydown', 'pointerdown']; let para = false; const corta = () => para = true, fin = () => { h.style.scrollBehavior = ''; ev.forEach(e => removeEventListener(e, corta)); }; ev.forEach(e => addEventListener(e, corta, { passive: true })); h.style.scrollBehavior = 'auto';
  (function va(n) { const k = Math.min(1, (n - t0) / ms); if (para) return fin(); scrollTo(0, y0 + (y - y0) * k); if (k >= 1) return fin(); requestAnimationFrame(va); })(t0);
});
// lo que la portada queda por debajo de la pantalla antes de empezar a bajar
const sobra = () => $('.txt').style.setProperty('--so', Math.max(0, fijo.getBoundingClientRect().bottom - innerHeight) + 'px'); addEventListener('scroll', sobra, { passive: true }); addEventListener('resize', sobra); sobra(); document.fonts.ready.then(sobra); addEventListener('load', sobra);
// los diez viales: el que se pulsa se abre y los demás se recogen
const gama = $$('.gama li'); gama.forEach(l => $('.abre', l).addEventListener('click', () => { gama.forEach(x => { const a = x === l; x.classList.toggle('ab', a); $('.abre', x).setAttribute('aria-expanded', a); }); $('.inf a', l).focus({ preventScroll: true }); }));
// si el 3D falla, o el móvil se queda sin memoria a mitad, se queda la foto
function sin(e) { console.warn('Sin 3D:', e.message); if (S) S.op.fijo = true; S = null; esc.classList.add('sin3d'); fijo.classList.remove('va'); $('#uso').hidden = true; $('.mu').hidden = false; pon(0); window.LISTO = 2; }
$('#c').addEventListener('webglcontextlost', () => { if (window.LISTO === 1) sin(Error('la gráfica se ha parado')); });
try {
  const { escena } = await import('./escena.js'); S = window.S = await escena($('#c'), { vial: v, giro: -.25, toque: fijo, guarda: /cartel/.test(location.hash), alMover: p => { if (S) pon(p < .115 ? 0 : p < .34 ? 1 : p < .87 ? 2 : 3); } });
  const lee = () => S?.progreso(avance()); addEventListener('scroll', lee, { passive: true }); addEventListener('resize', lee); S.salta(avance()); await S.arranca(); if (S.op.vial !== v) S.pon(v); fijo.classList.add('va'); window.LISTO = 1;
} catch (e) { sin(e); }
