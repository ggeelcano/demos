import { VINOS, DESCORCHE, euros } from './datos.js';
import { $, $$, cesta } from './vv.js';
const V3 = ['toro', 'rueda', 'navarra'].map(i => VINOS.find(v => v.id === i)); let v = V3[0], S = null, fase = -1;
// la estantería: los botones encienden la luz de los suyos y apagan el resto
const est = $('.est'), hue = $$('#vinos li'); $$('#tipos button').forEach(b => b.addEventListener('click', () => { $$('#tipos button').forEach(x => x.setAttribute('aria-pressed', x === b)); hue.forEach(l => { const si = !b.dataset.t || l.dataset.t === b.dataset.t; l.classList.toggle('ap', !si); l.classList.toggle('en', !!b.dataset.t && si); }); }));
est.addEventListener('pointermove', e => { const r = est.getBoundingClientRect(); est.style.setProperty('--x', e.clientX - r.left + 'px'); est.style.setProperty('--y', e.clientY - r.top + 'px'); }, { passive: true });
// la cuenta, línea a línea
const barra = $('.barra'), fijo = $('.fijo'), pasos = $$('.pasos>div'), cu = $('.cuenta'), li = $$('li', cu), nota = $('p', cu);
function cuenta() { li[0].children[0].textContent = `${v.nombre}, ${v.tipo} ${v.ano}`; li[0].children[1].textContent = euros(v.precio); const con = fase >= 2; li[1].classList.toggle('no', !con); li[2].children[1].textContent = euros(v.precio + (con ? DESCORCHE : 0)); nota.textContent = con ? `Si te la llevas a casa, ${euros(v.precio)}.` : 'Lo que pone la etiqueta.'; cu.classList.toggle('no', fase < 1); $('.txt').classList.toggle('sola', fase < 1); }
const alta = () => $('.txt').style.setProperty('--hc', cu.offsetHeight + parseFloat(getComputedStyle(cu).marginTop) + 'px'); new ResizeObserver(alta).observe(cu);
function pon(f) { if (f === fase) return; fase = f; fijo.classList.toggle('fin', f === 3); pasos.forEach((p, i) => p.classList.toggle('on', i === f)); cuenta(); }
$$('.elige button').forEach((b, i) => b.addEventListener('click', () => { if (v === V3[i]) return; v = V3[i]; $$('.elige button').forEach((x, k) => x.setAttribute('aria-pressed', k === i)); cuenta(); S?.vino(v); }));
$('#compra').addEventListener('click', () => cesta.mete(v.id, 'llevar'));
const avance = () => { const r = barra.getBoundingClientRect(), t = barra.offsetHeight - fijo.offsetHeight, top = parseFloat(getComputedStyle(fijo).top) || 0; return Math.max(0, Math.min(1, (top - r.top) / Math.max(1, t))); };
$('#abre').addEventListener('click', () => { const t = barra.offsetHeight - fijo.offsetHeight, y = barra.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(fijo).top) || 0) + t; if (matchMedia('(prefers-reduced-motion: reduce)').matches) return scrollTo(0, y); const y0 = scrollY, t0 = performance.now(), ms = 7500; let para = false; const corta = () => para = true; for (const e of ['wheel', 'touchstart', 'keydown']) addEventListener(e, corta, { once: true, passive: true }); document.documentElement.style.scrollBehavior = 'auto'; (function va(n) { const k = Math.min(1, (n - t0) / ms); if (para || k >= 1 && (scrollTo(0, y), true)) { document.documentElement.style.scrollBehavior = ''; for (const e of ['wheel', 'touchstart', 'keydown']) removeEventListener(e, corta); return; } scrollTo(0, y0 + (y - y0) * k); requestAnimationFrame(va); })(performance.now()); });
pon(0);
// lo que la portada queda por debajo de la pantalla antes de empezar a bajar
const sobra = () => $('.txt').style.setProperty('--so', Math.max(0, fijo.getBoundingClientRect().bottom - innerHeight) + 'px'); addEventListener('scroll', sobra, { passive: true }); addEventListener('resize', sobra); sobra(); document.fonts.ready.then(sobra); addEventListener('load', sobra);
// si el 3D falla, o el móvil se queda sin memoria a mitad, se queda la foto
function sin(e) { console.warn('Sin 3D:', e.message); if (S) S.op.fijo = true; S = null; barra.classList.add('sin3d'); fijo.classList.remove('va'); pon(0); cu.classList.remove('no'); fase = 2; cuenta(); fase = 0; window.LISTO = 2; }
$('#c').addEventListener('webglcontextlost', () => { if (window.LISTO === 1) sin(Error('la gráfica se ha parado')); });
try {
  const [E, { escena }] = await Promise.all([import('./etiquetas.js'), import('./escena.js')]); const [, logo] = await Promise.all([E.fuentes(), E.carga('img/logo.webp')]);
  S = window.S = await escena($('#c'), { logo, toque: fijo, guarda: /cartel/.test(location.hash), alMover: p => pon(p < .115 ? 0 : p < .44 ? 1 : p < .9 ? 2 : 3) });
  S.vinoPrimero(v); const lee = () => { S?.progreso(avance()); }; addEventListener('scroll', lee, { passive: true }); addEventListener('resize', lee); S.salta(avance()); await S.arranca(); fijo.classList.add('va'); window.LISTO = 1;
} catch (e) { sin(e); }
