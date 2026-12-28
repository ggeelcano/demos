// Portada: enlaza las siete botellas 3D con el selector y el panel de compra.
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], V = window.VINOS, hero = $('.hero'), cv = $('#bot');
let i = 0, B = null;
const pts = v => v.pts.map(([g, n, a]) => `<span><b>${n}</b> ${g}${a ? ` <small>(añada ${a})</small>` : ''}</span>`).join('');
function pon(id) {
  i = V.findIndex(v => v.id === id); const v = V[i]; hero.style.setProperty('--vino', v.bg); hero.classList.toggle('osc', !!v.osc);
  $('#hn').textContent = v.n.toLowerCase(); $('#ht').textContent = `${v.tipo}, ${v.uva}, ${v.a}`; $('#hf').textContent = v.f; $('#hp').textContent = v.p + ' €'; $('#hpt').innerHTML = pts(v); $('#hs').dataset.suma = id; $('#hv').href = 'vino.html?v=' + id; $('.compra output').textContent = 1;
  $$('[data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); const im = $('.quieta'); if (im) { im.src = 'img/w/rec-' + id + '.webp'; }
}
$$('[data-v]').forEach(b => b.addEventListener('click', () => { const id = b.dataset.v; if (B) B.elige(V.findIndex(v => v.id === id)); else pon(id); }));
async function arranca() {
  try {
    const { crear } = await import('./botella3d.js?v=' + window.VER), ancha = () => innerWidth >= 960;
    B = await crear(cv, { orden: V.map(v => v.id), sel: i, fondos: Object.fromEntries(V.map(v => [v.id, v.bg])), al: id => pon(id), zona: (w, h) => ancha() ? { x: w * .5, y: h * .455, alto: Math.min(h * .78, w * .47), gap: Math.max(150, Math.min(w * .135, 205)), vec: 1 } : { x: w / 2, y: h * .485, alto: h * .88, gap: Math.max(98, w * .31), vec: 1 } });
    window.BOT = B; cv.style.opacity = 1; const q = $('.quieta'); if (q) q.hidden = true;
  } catch (e) { console.warn('Sin 3D:', e.message); cv.hidden = true; $('.mano')?.setAttribute('hidden', ''); }
}
if (document.readyState === 'complete') arranca(); else addEventListener('load', arranca);
