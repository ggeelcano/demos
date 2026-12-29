// La tienda: filtros por tipo y por plato, y dos tamaños de foto. El reparto de la pared cambia según cuántos vinos queden.
import { reducido } from './util.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], V = window.VINOS, muro = $('#muro'), cel = $$('.cel');
const q = new URLSearchParams(location.search), f = { cl: q.get('tipo') || '', pl: q.get('plato') || '' };
// columnas de 12 y encuadre de cada foto [columnas, alto %, arriba %]: entera, primer plano de etiqueta o de medio cuerpo
const E = [80, 6], M = [190, -84], P = [250, -128], REP = { 1: [[12, ...M]], 2: [[6, ...E], [6, ...E]], 3: [[5, ...E], [7, ...M], [12, ...P]], 4: [[7, ...M], [5, ...E], [5, ...E], [7, ...M]], 5: [[7, ...M], [5, ...E], [4, ...E], [4, ...E], [4, ...E]], 6: [[4, ...E], [4, ...E], [4, ...E], [5, ...E], [7, ...M], [12, ...P]], 8: [[7, ...M], [5, ...E], [4, ...E], [4, ...E], [4, ...E], [5, ...E], [7, ...M], [12, 0, 0]] };
function reparte() {
  let L = cel.filter(e => { const v = V.find(x => x.id === e.dataset.id), s = v ? (!f.cl || v.cl === f.cl) && (!f.pl || v.pl.includes(f.pl)) : !f.cl && !f.pl; e.hidden = !s; return s; }); const n = L.length, r = REP[n] || [];
  const movil = innerWidth < 760; let solos = 0; L.forEach((e, i) => { const [c, a, t] = r[i] || [4, ...E], im = e.querySelector('.fo'); e.style.gridColumn = 'span ' + c; const me = movil && c === 4 && n > 2; if (me) solos++; e.classList.toggle('me', me); if (a) { const [al, ar] = me ? [66, 5] : movil && a > 104 ? [150, -68] : innerWidth < 1100 && a > 104 ? [104, -20] : [a, t]; im.style.setProperty('--al', al + '%'); im.style.setProperty('--ar', ar + '%'); im.querySelector('.d').sizes = movil ? '84vw' : a > 104 ? '48vw' : '20vw'; im.style.setProperty('--iz', a > 104 && !movil ? (c === 12 ? '50%' : '57%') : '50%'); } });
  if (solos % 2) { const u = L.filter(e => e.classList.contains('me')).pop(), im = u.querySelector('.fo'); u.classList.remove('me'); im.style.setProperty('--al', '150%'); im.style.setProperty('--ar', '-68%'); }
  $('#nada').hidden = !!n; const c = V.filter(v => !muro.querySelector(`[data-id="${v.id}"]`).hidden).length; $('#cuantos').textContent = c === 1 ? '1 vino' : c + ' vinos';
  $$('[data-cl]').forEach(b => b.closest('.tipos') && b.setAttribute('aria-pressed', b.dataset.cl === f.cl)); $('#plato').value = f.pl;
  const u = new URLSearchParams(); if (f.cl) u.set('tipo', f.cl); if (f.pl) u.set('plato', f.pl); history.replaceState(null, '', u.size ? '?' + u : location.pathname);
}
let vt = 0; function cambia(h) { const arriba = () => { const y = muro.getBoundingClientRect().top + scrollY - $('.filtros').offsetHeight; if (scrollY > y) scrollTo({ top: y, behavior: 'instant' }); }; if (!document.startViewTransition || reducido) { h(); arriba(); return; } cel.forEach((e, i) => e.style.viewTransitionName = 'c' + i); const yo = ++vt, t = document.startViewTransition(() => { h(); arriba(); }); t.ready.catch(() => { }); t.finished.finally(() => { if (yo === vt) cel.forEach(e => e.style.viewTransitionName = ''); }); }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-cl],[data-tam]'); if (!b) return;
  if (b.dataset.cl !== undefined) cambia(() => { f.cl = b.dataset.cl; if (!b.closest('.tipos')) f.pl = ''; reparte(); }); else cambia(() => { muro.classList.toggle('peq2', b.dataset.tam === 'p'); $$('[data-tam]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
});
$('#plato').addEventListener('change', e => cambia(() => { f.pl = e.target.value; reparte(); })); let an = innerWidth < 760; addEventListener('resize', () => { if ((innerWidth < 760) !== an) { an = !an; reparte(); } }); reparte();
