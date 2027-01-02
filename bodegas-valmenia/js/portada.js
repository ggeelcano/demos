import { monta } from './escena.js'; import { giro, bucle, quieto } from './giro.js'; import { VINOS, pon, euro } from './tienda.js';
const S = document.getElementById('dia'), marco = S.querySelector('.marco'), li = S.querySelector('canvas'), frases = [...S.querySelectorAll('.frase')], tit = S.querySelector('.titular'), barra = S.querySelector('.elige'); let vino = 'maz', g = null;
export const encuadre = (W, H) => W / H < .85 ? { cx: W / 2, hy: H * .545, A: H * .56 } : { cx: W / 2, hy: H * .505, A: H * .72 };
// --- el vino elegido abajo es el que está en escena
const dice = () => { const v = VINOS[vino]; barra.querySelectorAll('[role=radio]').forEach(b => { const s = b.dataset.v === vino; b.setAttribute('aria-checked', s); b.tabIndex = s ? 0 : -1; }); barra.querySelector('.precio').textContent = euro(v.precio); barra.querySelector('.pon').setAttribute('aria-label', 'Añadir ' + v.nombre + ' a la caja'); barra.querySelector('.ver').href = v.url; };
barra.addEventListener('click', e => { const b = e.target.closest('[role=radio]'); if (b) { vino = b.dataset.v; dice(); g ? g.cambia(vino) : marco.dataset.v = vino; } else if (e.target.closest('.pon')) pon(vino, 1); });
barra.querySelector('[role=radiogroup]').addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const L = [...barra.querySelectorAll('[role=radio]')], n = L[(L.findIndex(b => b.dataset.v === vino) + d + L.length) % L.length]; n.focus(); n.click(); }); dice();
// --- al bajar cae el sol
const lim = (a, b, x) => Math.max(0, Math.min(1, (x - a) / (b - a))), TR = [[.17, .24, .39, .45], [.48, .54, .64, .70], [.79, .86, 2, 3]]; let meta = 0, ya = 0;
const lee = () => { const r = S.getBoundingClientRect(), alto = marco.offsetHeight; meta = lim(0, r.height - alto, (parseFloat(getComputedStyle(marco).top) || 0) - r.top); };
const textos = p => { const a = 1 - lim(.07, .15, p); tit.style.opacity = a; tit.style.visibility = a ? 'visible' : 'hidden'; frases.forEach((f, i) => { const [x, y, z, w] = TR[i], o = lim(x, y, p) * (1 - lim(z, w, p)); f.style.opacity = o; f.style.visibility = o > .01 ? 'visible' : 'hidden'; f.style.transform = quieto ? '' : `translateY(${(1 - lim(x, y, p)) * 14 - lim(z, w, p) * 14}px)`; }); };
addEventListener('scroll', lee, { passive: true }); addEventListener('resize', lee); lee(); ya = meta; textos(ya);
// --- escena
try {
  const E = await monta(li, { vino, vinos: ['maz', 'cri', 'rob'], hora: ya, giro: -.12, encuadre }); E.mide(); E.est.hora = ya; E.pinta(); g = giro(marco.querySelector('.coge'), E.est); if (marco.dataset.v && marco.dataset.v !== 'maz') g.cambia(marco.dataset.v); S.classList.add('viva');
  li.addEventListener('webglcontextlost', e => { e.preventDefault(); S.classList.remove('viva'); S.classList.add('sin3d'); });
  bucle(marco, E, dt => { const d = meta - ya, m = Math.abs(d) > .0004; if (m) { ya += d * (quieto ? 1 : 1 - Math.exp(-dt * 7)); textos(ya); } else if (ya !== meta) { ya = meta; textos(ya); } E.est.hora = ya; return g.paso(dt) || m || ya > .5; });
} catch (e) { console.warn('La portada se queda en foto:', e.message); S.classList.add('sin3d'); const f = () => { ya = meta; textos(ya); S.style.setProperty('--h', ya); requestAnimationFrame(() => { }); }; addEventListener('scroll', f, { passive: true }); f(); }
