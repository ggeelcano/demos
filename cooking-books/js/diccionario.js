/* Diccionario consultable: buscador, láminas de cada letra y referencias cruzadas */
(() => {
const { $, $$, R, esc } = CB, B = window.DIC, { html, busca, clave } = Definir.crear(B), caja = $('[data-dic]'); if (!caja) return;
const ent = $('[data-ent]', caja), lam = $('[data-lam]', caja), abc = $$('[data-letra]', caja), q = $('#d-q'), sug = $('[data-sug]', caja), ras = $('[data-rastro]', caja), ind = $('[data-indice]'), est = $('[data-estado]', caja);
const LET = Object.keys(B.f), arch = l => (l === 'Ñ' ? 'N-' : l), quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const letraDe = t => { const c = t.trim()[0].toUpperCase(); if (c === 'Ñ') return 'Ñ'; const k = Definir.plano(c).toUpperCase(); return LET.includes(k) ? k : 'A'; };
const fotoDe = t => { const k = clave(t), l = letraDe(t); let i = B.f[l].findIndex(p => clave(p) === k || (B.p[p] && clave(B.p[p]) === k)); return i < 0 ? null : [l, i]; };
let letra = 'A', camino = ['Absenta'];
/* posición de cada foto en la lámina, en tanto por ciento */
const X = [2.4, 26.6, 50.8, 74.8], Y = [1.2, 25.6, 50.2, 74.8], W = 23.4, H = 23.6;
const pos = (l, i) => { if (B.f[l].length === 4) return [i % 2 ? 50.2 : 1.8, i > 1 ? 50.4 : 1.2, 48, 48.4]; if (i < 4) return [X[i], Y[0], W, H]; if (i > 7) return [X[i - 8], Y[3], W, H]; return [i % 2 ? X[3] : X[0], i < 6 ? Y[1] : Y[2], W, H]; };
function lamina(l, marca = -1) {
  const cambia = l !== letra || !$('button', lam); letra = l;
  if (cambia) { lam.innerHTML = `<img src="${R}img/letras/${arch(l)}.webp" width="542" height="783" alt="Página de la letra ${l} con las fotos de ${esc(B.f[l].join(', '))}">` + B.f[l].map((p, i) => { const [x, y, w, h] = pos(l, i); return `<button type="button" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%" data-foto="${i}" aria-label="${esc(p)}"></button>`; }).join(''); if (ind) indice(l); }
  $$('button', lam).forEach((b, i) => b.classList.toggle('es', i === marca)); abc.forEach(b => b.setAttribute('aria-pressed', b.dataset.letra === l));
}
function indice(l) {
  const es = B.e.filter(x => letraDe(x[0]) === l), fs = B.f[l].filter((p, i, a) => a.indexOf(p) === i && !busca(p) && !B.p[p]);
  $('h2', ind).textContent = `Palabras con la letra ${l}`;
  $('p', ind).textContent = l === 'A' ? 'Las primeras páginas del libro, las de su muestra gratuita.' : es.length ? 'Las que se pueden leer en las páginas publicadas y las que tienen foto en la lámina.' : 'Las que tienen foto en la lámina. Sus definiciones están en el libro.';
  $('ul', ind).innerHTML = [...es.map(x => [x[0], 1]), ...fs.map(x => [x, 0])].sort((a, b) => (/^\d/.test(b[0]) - /^\d/.test(a[0])) || a[0].localeCompare(b[0], 'es')).map(([t, d]) => `<li><button type="button" class="${d ? '' : 'solo'}" data-ir="${esc(t)}">${esc(t)}</button></li>`).join('');
}
const recorte = (l, i) => { const [x, y, w, h] = pos(l, i); return `<span class="ent-f" role="img" aria-label="Foto de ${esc(B.f[l][i])}" style="background-image:url(${R}img/letras/${arch(l)}.webp);--x:${x / (100 - w) * 100}%;--y:${y / (100 - h) * 100}%;--w:${10000 / w}%;--r:${(w * 542) / (h * 783)}"></span>`; };
function ver(t, { mover = true, sumar = true } = {}) {
  const x = busca(t) || (B.p[t] && busca(B.p[t])), nom = x ? x[0] : t, f = fotoDe(x ? x[0] : t) || fotoDe(t);
  if (sumar && camino.at(-1) !== nom) camino = [...camino.filter(c => c !== nom), nom].slice(-6);
  lamina(f ? f[0] : letraDe(nom), f ? f[1] : -1);
  ent.innerHTML = `<h3 tabindex="-1">${esc(nom)}</h3>${f && !x ? recorte(...f) : ''}<div class="ent-d">${x ? html(x) : `<p class="fuera">Esta palabra tiene foto en la página de su letra, pero su definición no entra en la muestra gratuita. En el libro sí está.</p><p><a class="enl" href="${R}libros/gastronomia-de-la-a-a-la-z.html">Ver el libro y sus formatos</a></p>`}</div>`;
  const ed = $('.ent-d', ent); if (ed.scrollHeight > ed.clientHeight + 4) { ed.tabIndex = 0; ed.setAttribute('role', 'region'); ed.setAttribute('aria-label', 'Definición de ' + nom); }
  ras.innerHTML = camino.length > 1 ? `Has pasado por ${camino.slice(0, -1).map(c => `<button type="button" class="ref" data-ir="${esc(c)}">${esc(c)}</button>`).join(', ')}` : '';
  if (mover) { const r = ent.getBoundingClientRect(); if (r.top < 90 || r.top > innerHeight * .75) ent.scrollIntoView({ block: r.height > innerHeight * .6 ? 'start' : 'center', behavior: quieto ? 'auto' : 'smooth' }); $('h3', ent).focus({ preventScroll: true }); }
}
/* buscador */
const TODO = [...B.e.map(x => [x[0], 1]), ...LET.flatMap(l => B.f[l].filter((p, i, a) => a.indexOf(p) === i && !busca(p) && !B.p[p]).map(p => [p, 0]))].map(([t, d]) => [t, d, clave(t)]);
const hallar = t => { const k = clave(t); if (!k) return []; const peso = c => (c === k ? 0 : c.startsWith(k) ? 1 : c.includes(' ' + k) ? 2 : k.length > 2 && c.includes(k) ? 3 : 9); return TODO.map(x => [x, peso(x[2])]).filter(x => x[1] < 9).sort((a, b) => a[1] - b[1] || b[0][1] - a[0][1] || a[0][2].length - b[0][2].length).map(x => x[0]); };
const cerrar = () => { sug.hidden = true; sug.innerHTML = ''; };
q.addEventListener('input', () => {
  const t = q.value.trim(); if (!t) { est.textContent = ''; return cerrar(); }
  const r = hallar(t).slice(0, 7); sug.hidden = !r.length;
  sug.innerHTML = r.map(([n, d]) => `<li><button type="button" data-ir="${esc(n)}"><b>${esc(n)}</b>${d ? '' : '<span>con foto</span>'}</button></li>`).join('');
  est.textContent = r.length ? '' : `«${t}» no está en la muestra gratuita, que cubre el principio de la letra A y algunas páginas más.`;
});
q.closest('form').addEventListener('submit', ev => { ev.preventDefault(); const r = hallar(q.value)[0]; if (r) { cerrar(); q.value = ''; ver(r[0]); } });
q.addEventListener('keydown', ev => { if (ev.key === 'ArrowDown' && !sug.hidden) { ev.preventDefault(); $('button', sug).focus(); } if (ev.key === 'Escape') cerrar(); });
sug.addEventListener('keydown', ev => { const bs = $$('button', sug), i = bs.indexOf(document.activeElement); if (ev.key === 'ArrowDown') { ev.preventDefault(); bs[Math.min(bs.length - 1, i + 1)].focus(); } if (ev.key === 'ArrowUp') { ev.preventDefault(); i ? bs[i - 1].focus() : q.focus(); } if (ev.key === 'Escape') { cerrar(); q.focus(); } });
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-ir]'); if (b) { if (sug.contains(b)) { q.value = ''; est.textContent = ''; } cerrar(); return ver(b.dataset.ir); }
  const f = ev.target.closest('[data-foto]'); if (f) return ver(B.f[letra][+f.dataset.foto]);
  const l = ev.target.closest('[data-letra]'); if (l) { ev.preventDefault(); return lamina(l.dataset.letra); }
  if (!ev.target.closest('.dic-b')) cerrar();
});
addEventListener('keydown', ev => { if (ev.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && !document.querySelector('dialog[open]')) { ev.preventDefault(); q.focus(); } });
const pide = new URLSearchParams(location.search).get('q'); if (pide) { const r = hallar(pide)[0]; if (r) ver(r[0], { mover: false }); else { lamina('A', 2); q.value = pide; q.dispatchEvent(new Event('input')); } } else lamina('A', 2);
window.__dic = { pos, lamina, B };
})();
