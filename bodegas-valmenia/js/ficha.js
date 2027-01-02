import { monta } from './escena.js'; import { giro, bucle } from './giro.js'; import { pon } from './tienda.js';
const M = document.querySelector('.escena'), id = M.dataset.v, sol = document.getElementById('sol'), n = document.getElementById('cuantas');
document.querySelector('.compra').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.d) n.value = Math.max(1, Math.min(60, (+n.value || 1) + +b.dataset.d)); else if (b.classList.contains('pon')) pon(id, Math.max(1, Math.min(60, Math.round(+n.value) || 1))); });
const HORAS = [[.12, 'Mediodía'], [.34, 'Primera hora de la tarde'], [.50, 'Media tarde'], [.64, 'Puesta de sol'], [.80, 'Anochecer'], [2, 'Noche']]; const dice = () => sol.setAttribute('aria-valuetext', HORAS.find(h => sol.value / 100 < h[0])[1]); dice();
try {
  const E = await monta(M.querySelector('canvas'), { vino: id, hora: sol.value / 100, giro: -.12, encuadre: (W, H) => ({ cx: W / 2, hy: H * .47, A: H * .72 }), grande: false }); E.mide(); E.pinta(); const g = giro(M.querySelector('.coge'), E.est); M.classList.add('viva'); let h = sol.value / 100; sol.addEventListener('input', dice);
  M.querySelector('canvas').addEventListener('webglcontextlost', e => { e.preventDefault(); M.classList.remove('viva'); });
  bucle(M, E, dt => { const d = sol.value / 100 - h, m = Math.abs(d) > .0005; if (m) h += d * (1 - Math.exp(-dt * 9)); E.est.hora = h; return g.paso(dt) || m || h > .5; });
} catch (e) { console.warn('La ficha se queda en foto:', e.message); sol.closest('.mueve').hidden = true; }
