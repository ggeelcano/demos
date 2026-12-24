/* Ficha: imágenes, formatos, compra y lector de páginas reales */
(() => {
const { $, $$, R, eur, PR, anadir, abrir } = CB, quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const f = $('[data-compra]'); if (!f) return;
const figs = $$('[data-galeria] figure'), mins = $$('.f-min button');
const ver = v => { if (!figs.some(x => x.dataset.v === v)) return; figs.forEach(x => { x.hidden = x.dataset.v !== v; }); mins.forEach(b => b.setAttribute('aria-pressed', b.dataset.va === v)); };
mins.forEach(b => b.addEventListener('click', () => ver(b.dataset.va)));
const n = f.elements.n, cant = $('.f-cant', f);
function formato(foto) { const r = $('[name=fm]:checked', f) || $('[name=fm]', f), p = PR[r.value]; $('[data-precio]', f).innerHTML = `${p.a ? `<s><span class="oculto">Antes </span>${eur(p.a)}</s> ` : ''}<b>${eur(p.p)}</b>`; if (cant) cant.hidden = p.f !== 'papel'; $$('[data-nota]', f).forEach(d => { d.hidden = d.dataset.nota !== r.value; }); if (foto) ver(p.img); }
f.addEventListener('change', ev => { if (ev.target.name === 'fm') formato(true); if (ev.target === n) n.value = Math.min(20, Math.max(1, parseInt(n.value, 10) || 1)); });
cant?.addEventListener('click', ev => { const d = ev.target.closest('[data-mas]') ? 1 : ev.target.closest('[data-menos]') ? -1 : 0; if (d) n.value = Math.min(20, Math.max(1, (parseInt(n.value, 10) || 1) + d)); });
f.addEventListener('submit', ev => { ev.preventDefault(); const r = $('[name=fm]:checked', f) || $('[name=fm]', f); anadir(r.value, PR[r.value].f === 'papel' ? parseInt(n?.value, 10) || 1 : 1); abrir('cesta'); });
const pide = new URLSearchParams(location.search).get('formato'), pre = pide && $(`[name=fm][value="${CSS.escape(pide)}"]`, f); if (pre) pre.checked = true; formato(!!pre);

/* lector: doble página en pantalla ancha, una sola en el móvil */
const L = $('#lector'); if (!L) return;
const P = L.dataset.hojas.split(','), N = P.length, pl = $('[data-pliego]', L), num = $('[data-num]', L), ant = $('[data-ant]', L), sig = $('[data-sig]', L); let i = 1, mov = false;
const doble = () => matchMedia('(min-width:821px)').matches && innerWidth / innerHeight > 1, izq = () => (i % 2 ? i - 1 : i);
const VACIA = '<div class="hoja vacia"></div>', cara = (k, l) => k < 1 || k > N ? VACIA : `<div class="hoja ${l}"><img src="${R}img/pag/${P[k - 1]}.webp" alt="Página ${k} de la muestra"></div>`;
function pinta() {
  if (doble()) { const a = izq(); pl.innerHTML = `<div class="pliego">${cara(a, 'iz')}${cara(a + 1, 'de')}</div>`; num.textContent = a < 1 ? `Página 1 de ${N}` : a + 1 > N ? `Página ${a} de ${N}` : `Páginas ${a} y ${a + 1} de ${N}`; ant.disabled = a < 1; sig.disabled = a + 1 >= N; }
  else { pl.innerHTML = `<div class="pliego sola">${cara(i, 'de')}</div>`; num.textContent = `Página ${i} de ${N}`; ant.disabled = i <= 1; sig.disabled = i >= N; }
  for (const k of [i + 1, i + 2, i + 3]) if (k <= N) new Image().src = `${R}img/pag/${P[k - 1]}.webp`;
}
async function ir(d) {
  if (mov || (d > 0 ? sig : ant).disabled) return; const D = doble(), a0 = izq(), i0 = i; i = D ? Math.max(1, a0 + 2 * d) : i + d; if (quieto) return pinta();
  mov = true; const a1 = izq(), viejo = pl.firstElementChild, hoja = document.createElement('div'); hoja.className = 'vuelta ' + (d > 0 ? 'der' : 'izq'); const listas = () => Promise.all([...hoja.querySelectorAll('img')].map(x => x.decode().catch(() => {})));
  if (D) { // la hoja lleva por delante la página que se va y por detrás la que llega
    hoja.innerHTML = d > 0 ? cara(a0 + 1, 'de') + cara(a1, 'iz') : cara(a0, 'iz') + cara(a1 + 1, 'de'); const t = document.createElement('div'); t.innerHTML = d > 0 ? cara(a1 + 1, 'de') : cara(a1, 'iz'); viejo.children[d > 0 ? 1 : 0].replaceWith(t.firstElementChild); viejo.append(hoja);
    await listas(); await hoja.animate([{ transform: 'rotateY(0)' }, { transform: `rotateY(${-180 * d}deg)` }], { duration: 700, easing: 'cubic-bezier(.45,.05,.25,1)', fill: 'forwards' }).finished;
  } else { hoja.innerHTML = cara(d > 0 ? i0 : i, 'de'); hoja.classList.add('una'); if (d > 0) viejo.innerHTML = cara(i, 'de'); viejo.append(hoja); await listas(); const k = [{ transform: 'rotateY(0)' }, { transform: 'rotateY(-105deg)' }]; await hoja.animate(d > 0 ? k : k.reverse(), { duration: 460, easing: 'ease-in-out', fill: 'forwards' }).finished; }
  mov = false; pinta();
}
document.addEventListener('click', ev => { const b = ev.target.closest('[data-hojear]'); if (!b) return; i = +b.dataset.hojear || 1; L.showModal(); pinta(); (sig.disabled ? ant : sig).focus(); });
ant.addEventListener('click', () => ir(-1)); sig.addEventListener('click', () => ir(1));
L.addEventListener('keydown', ev => { if (ev.key === 'ArrowRight') ir(1); if (ev.key === 'ArrowLeft') ir(-1); });
let x0 = null; pl.addEventListener('pointerdown', ev => { x0 = ev.clientX; }); addEventListener('pointerup', ev => { if (x0 === null) return; const dx = ev.clientX - x0; x0 = null; if (Math.abs(dx) > 40) ir(dx < 0 ? 1 : -1); });
let tr; addEventListener('resize', () => { clearTimeout(tr); tr = setTimeout(() => L.open && !mov && pinta(), 150); });
})();
