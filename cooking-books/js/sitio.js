/* Cooking Books: cabecera, cesta, buscador y formularios */
(() => {
const R = document.body.dataset.raiz || '', PR = window.TIENDA.pr, OB = window.TIENDA.ob;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const eur = c => (c / 100).toFixed(2).replace('.', ',') + '\u00a0€';
const { esc, plano } = Definir, digital = id => PR[id].f !== 'papel';

/* cesta */
const CLAVE = 'cookingbooks-cesta'; let memoria = [];
const leer = () => { try { return (JSON.parse(localStorage.getItem(CLAVE)) || []).filter(l => PR[l.id] && l.n > 0); } catch { return memoria; } };
const guardar = ls => { memoria = ls; try { localStorage.setItem(CLAVE, JSON.stringify(ls)); } catch {} pintar(); document.dispatchEvent(new CustomEvent('cesta')); };
const clave = l => l.id + (l.v ? '-' + l.v.u : '');
const unidades = ls => ls.reduce((s, l) => s + l.n, 0), subtotal = ls => ls.reduce((s, l) => s + l.n * PR[l.id].p, 0);
function anadir(id, n = 1, vale = null) {
  const ls = leer(), ya = !vale && ls.find(l => l.id === id && !l.v);
  if (ya) ya.n = digital(id) ? 1 : Math.min(20, ya.n + n); else ls.push({ id, n: digital(id) ? 1 : n, ...(vale && { v: { ...vale, u: Date.now().toString(36) } }) });
  guardar(ls); $$('[data-cuenta]').forEach(b => { b.classList.remove('salta'); void b.offsetWidth; b.classList.add('salta'); });
}
const poner = (k, n) => guardar(leer().map(l => clave(l) === k ? { ...l, n: Math.min(20, n) } : l).filter(l => l.n > 0));
const linea = l => { const p = PR[l.id], k = clave(l); return `<div class="mc" data-l="${k}"><img src="${R}img/${p.img}.webp" alt=""><p class="mc-t"><a href="${R}${p.u}">${esc(p.t)}</a><span class="mc-n">${esc(p.n)}</span>${l.v ? `<span class="mc-n">Vale regalo para ${esc(l.v.para)}</span>` : ''}${p.r ? `<span class="mc-n">${esc(p.r)}</span>` : ''}</p><p class="mc-p">${eur(p.p * l.n)}</p>${digital(l.id) || l.v ? '' : `<div class="cant"><button type="button" data-menos aria-label="Quitar uno">−</button><input value="${l.n}" inputmode="numeric" aria-label="Cantidad de ${esc(p.t)}"><button type="button" data-mas aria-label="Añadir uno">+</button></div>`}<button type="button" class="enl" data-quita>Quitar<span class="oculto"> ${esc(p.t)}, ${esc(p.n)}</span></button></div>`; };
function pintar() {
  const ls = leer(), n = unidades(ls);
  $$('[data-cuenta]').forEach(b => { b.hidden = !n; b.textContent = n; });
  $$('[data-abre=cesta]').forEach(b => b.setAttribute('aria-label', n ? `Abrir la cesta, ${n} ${n === 1 ? 'artículo' : 'artículos'}` : 'Abrir la cesta'));
  const c = $('[data-minicesta]'); if (!c) return;
  if (!ls.length) { c.innerHTML = `<div class="mc-v"><p>Todavía no has añadido ningún libro.</p><a class="boton" href="${R}libros.html">Ver los libros</a></div>`; return; }
  const sc = $('.mc-l', c)?.scrollTop || 0, papel = ls.some(l => !digital(l.id));
  c.innerHTML = `<div class="mc-l">${ls.map(linea).join('')}</div><div class="mc-pie"><p class="mc-env">${papel ? 'El envío a España es gratis desde 17 €.' : 'Este pedido no lleva envío: todo llega por correo electrónico.'}</p><p class="mc-tot"><span>Subtotal</span><b>${eur(subtotal(ls))}</b></p><a class="boton" href="${R}cesta.html">Ver la cesta y pagar</a></div>`;
  $('.mc-l', c).scrollTop = sc;
}
document.addEventListener('click', ev => {
  const li = ev.target.closest('[data-l]'); if (!li) return; const k = li.dataset.l, l = leer().find(q => clave(q) === k); if (!l) return;
  const cual = ev.target.closest('[data-menos]') ? 'data-menos' : ev.target.closest('[data-mas]') ? 'data-mas' : ev.target.closest('[data-quita]') ? 'data-quita' : ''; if (!cual) return;
  const caja = li.closest('[data-minicesta],[data-ces]'); poner(k, cual === 'data-mas' ? l.n + 1 : cual === 'data-menos' ? l.n - 1 : 0);
  (caja && ($(`[data-l="${k}"] [${cual}]`, caja) || $('button,a', caja)))?.focus({ preventScroll: true });
});
document.addEventListener('change', ev => { const li = ev.target.closest('.cant') && ev.target.closest('[data-l]'); if (!li) return; const n = parseInt(ev.target.value, 10); poner(li.dataset.l, n > 0 ? n : 1); });

/* paneles */
const abrir = id => { const d = document.getElementById(id); if (d && !d.open) { d.showModal(); if (id === 'buscador') $('#q').focus(); } };
document.addEventListener('click', ev => {
  const a = ev.target.closest('[data-abre]'); if (a) return abrir(a.dataset.abre);
  if (ev.target.closest('[data-cierra]')) return ev.target.closest('dialog').close();
  if (ev.target.matches('dialog')) { const r = ev.target.getBoundingClientRect(); if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) ev.target.close(); return; }
  if (ev.target.closest('#movil a')) $('#movil').close();
  const b = ev.target.closest('[data-anade]'); if (b) { anadir(b.dataset.anade); abrir('cesta'); }
});

/* buscador de la cabecera: libros y palabras del diccionario */
const q = $('#q');
q?.addEventListener('input', () => {
  const t = q.value.trim(), c = $('[data-resultados]'), ps = plano(t).split(/\s+/).filter(Boolean); if (t.length < 2) { c.innerHTML = ''; return; }
  const ob = OB.filter(o => ps.every(p => plano(o.x).includes(p))), k = Definir.clave(t), pal = (window.DIC ? [...DIC.e.map(x => x[0]), ...Object.values(DIC.f).flat().filter(p => !DIC.p[p] && !DIC.e.some(x => x[0] === p))] : []).filter((p, i, a) => a.indexOf(p) === i).map(p => [p, Definir.clave(p)]).filter(x => x[1].startsWith(k) || x[1].includes(' ' + k)).sort((a, b) => a[1].length - b[1].length).slice(0, 8);
  c.innerHTML = !ob.length && !pal.length ? `<p class="res-n">No hay libros ni palabras de la muestra con «${esc(t)}».</p>` :
    (pal.length ? `<h3>En el diccionario</h3><ul class="res-p">${pal.map(p => `<li><a href="${R}diccionario.html?q=${encodeURIComponent(p[0])}">${esc(p[0])}</a></li>`).join('')}</ul>` : '') +
    (ob.length ? `<h3>Libros</h3><ul class="res">${ob.map(o => `<li><a href="${R}${o.u}"><img src="${R}img/${o.i}.webp" alt=""><span><b>${esc(o.t)}</b><span>${esc(o.a)}</span></span></a></li>`).join('')}</ul>` : '');
});

/* formularios: se comprueban y se confirman, no se envía nada */
function comprobar(form) {
  let mal = null; $$('.c-err', form).forEach(e => e.remove());
  for (const c of $$('input,select,textarea', form)) { if (c.disabled || c.closest('[hidden]')) continue; const ok = c.checkValidity() && !(c.required && !c.value.trim()); c.removeAttribute('aria-invalid'); c.removeAttribute('aria-describedby'); if (ok) continue;
    c.setAttribute('aria-invalid', 'true'); const id = (c.id || c.name) + '-e', tx = c.type === 'checkbox' ? 'Marca esta casilla para continuar.' : c.type === 'email' && c.value ? 'Revisa el correo: falta algo.' : c.pattern && c.value ? (c.dataset.mal || 'Revisa este dato.') : 'Este dato hace falta.';
    c.setAttribute('aria-describedby', id); (c.closest('.campo') || c.closest('.casilla') || c.parentElement).insertAdjacentHTML(c.type === 'checkbox' ? 'afterend' : 'beforeend', `<p class="c-err" id="${id}">${tx}</p>`); mal ||= c; }
  mal?.focus(); return !mal;
}
$$('form[data-simulado]').forEach(f => f.addEventListener('submit', ev => { ev.preventDefault(); if (!comprobar(f)) return; const d = document.createElement('div'); d.className = 'hecho'; d.tabIndex = -1; d.innerHTML = `${esc(f.dataset.simulado)}<small>Esto es una muestra: no se ha enviado ningún dato.</small>`; f.replaceWith(d); d.focus({ preventScroll: true }); }));

addEventListener('storage', e => { if (e.key === CLAVE) { pintar(); document.dispatchEvent(new CustomEvent('cesta')); } });
addEventListener('pageshow', e => { if (e.persisted) pintar(); });
window.CB = { $, $$, R, PR, eur, esc, plano, digital, leer, guardar, anadir, unidades, subtotal, linea, abrir, comprobar };
pintar();
})();
