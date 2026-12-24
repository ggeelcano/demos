/* Vale regalo: lo que se escribe se ve en el vale */
(() => {
const { $, $$, R, PR, eur, anadir, abrir, comprobar } = CB, f = $('[data-regalo]'), v = $('[data-vale]'); if (!f) return;
const pon = (k, t, vacio) => { const e = $(`[data-v=${k}]`, v); e.textContent = t.trim() || vacio; e.classList.toggle('falta', !t.trim()); };
function pinta() { const p = PR[f.elements.que.value]; $('[data-v=foto]', v).src = `${R}img/${p.img}.webp`; $('[data-v=obra]', v).textContent = p.t; $('[data-v=fmt]', v).textContent = p.rg || p.n; pon('para', f.elements.para.value, 'su nombre'); pon('de', f.elements.de.value, 'tu nombre'); pon('nota', f.elements.nota.value, 'Aquí va tu mensaje.'); $('[data-quedan]').textContent = `Quedan ${160 - f.elements.nota.value.length} letras`; $('[data-pr]').textContent = eur(p.p); const c = f.elements.como.value === 'correo'; $('[data-scorreo]').hidden = !c; f.elements.scorreo.required = c; }
f.addEventListener('input', pinta); f.addEventListener('change', pinta);
f.addEventListener('submit', ev => { ev.preventDefault(); if (!comprobar(f)) return; anadir(f.elements.que.value, 1, { para: f.elements.para.value.trim(), de: f.elements.de.value.trim() }); abrir('cesta'); });
const q = new URLSearchParams(location.search).get('que'), r = q && $(`[name=que][value="${CSS.escape(q)}"]`, f); if (r) r.checked = true; pinta();
})();
