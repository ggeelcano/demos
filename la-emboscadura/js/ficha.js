/* Ficha: formatos, imágenes, compra y lector de las primeras páginas */
(() => {
const { $, $$, R, eur, anadir, avisar, abrir } = Emb, quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const f = $('[data-compra]'); if (!f) return;
const figs = $$('[data-escenario] figure'), mins = $$('.f-min button'), nom = (figs.find(x => x.style.viewTransitionName) || {}).style?.viewTransitionName;
function ver(v) { const g = figs.find(x => x.dataset.v === v); if (!g) return; figs.forEach(x => { x.hidden = x !== g; x.style.viewTransitionName = x === g && nom ? nom : ''; }); mins.forEach(b => b.setAttribute('aria-pressed', b.dataset.va === v)); if (v.startsWith('jaq/')) g.scrollLeft = (g.scrollWidth - g.clientWidth) * .75; }
mins.forEach(b => b.addEventListener('click', () => ver(b.dataset.va)));
const n = f.elements.n, cant = $('.cant', f);
function formato(foto) {
  const r = $('[name=fm]:checked', f) || $('[name=fm][type=hidden]', f); if (!r) return; const { p, a, img, f: fo } = r.dataset.p ? r.dataset : Emb.PR[r.value];
  $('[data-precio]').innerHTML = `<span class="precio">${+a > +p ? `<s><span class="oculto">Antes </span>${eur(+a)}</s> ` : ''}<b>${eur(+p)}</b></span>`;
  $$('[data-env]').forEach(d => { d.hidden = !d.dataset.env.split(' ').includes(fo); }); const dig = fo === 'ebook' || fo === 'audio'; if (cant) cant.style.display = dig ? 'none' : ''; f.classList.toggle('digital', dig);
  if (foto) ver(img);
}
f.addEventListener('change', ev => { if (ev.target.name === 'fm') formato(true); if (ev.target.name === 'talla') $('[data-err]', f).hidden = true; if (ev.target === n) n.value = Math.min(20, Math.max(1, parseInt(n.value, 10) || 1)); });
cant?.addEventListener('click', ev => { const d = ev.target.closest('[data-mas]') ? 1 : ev.target.closest('[data-menos]') ? -1 : 0; if (d) n.value = Math.min(20, Math.max(1, (parseInt(n.value, 10) || 1) + d)); });
f.noValidate = true;
f.addEventListener('submit', ev => { ev.preventDefault(); const t = f.elements.talla; if (t && !t.value) { $('[data-err]', f).hidden = false; $('[name=talla]', f).focus(); return; }
  const r = $('[name=fm]:checked', f) || $('[name=fm]', f); anadir(r.value, Math.min(20, Math.max(1, parseInt(n?.value, 10) || 1)), t?.value || ''); abrir('cesta'); });
const q = new URLSearchParams(location.search).get('formato'); const pre = q && $(`[name=fm][data-f="${CSS.escape(q)}"]`, f); if (pre) { pre.checked = true; const d = pre.closest('details'); if (d) d.open = true; }
formato(!!pre);

/* lector */
const boton = $('[data-hojear]'), L = $('#lector'); if (!boton || !L) return;
const K = boton.dataset.hojear, N = +boton.dataset.n, [w, h] = L.dataset.dim.split('x').map(Number), pl = $('[data-pliego]', L), num = $('[data-num]', L), ant = $('[data-ant]', L), sig = $('[data-sig]', L);
L.style.setProperty('--r', w / h); const BL = (L.dataset.blancas || '').split(',').map(Number); let i = 1, mov = false; const doble = () => matchMedia('(min-width:821px)').matches && innerWidth / innerHeight > 1;
const src = k => `${R}img/muestra/${K}/${k}.webp`, cara = (k, l) => `<div class="hoja ${l}">${k >= 1 && k <= N ? `<img src="${src(k)}" width="${w}" height="${h}" alt="Página ${k} de la muestra">` : ''}</div>`;
const izq = () => (i % 2 ? i - 1 : i); // en doble página, la 1 va sola a la derecha
function pinta() { if (doble()) { const a = izq(); pl.innerHTML = `<div class="pliego">${a < 1 ? '<div class="hoja vacia"></div>' : cara(a, 'iz')}${a + 1 > N ? '<div class="hoja vacia"></div>' : cara(a + 1, 'de')}</div>`; num.textContent = a < 1 ? `Página 1 de ${N}` : a + 1 > N ? `Página ${a} de ${N}` : `Páginas ${a} y ${a + 1} de ${N}`; ant.disabled = a < 1; sig.disabled = a + 1 >= N; }
  else { pl.innerHTML = `<div class="pliego sola">${cara(i, 'de')}</div>`; num.textContent = `Página ${i} de ${N}`; ant.disabled = i <= 1; sig.disabled = i >= N; }
  for (const k of [i + 1, i + 2, i + 3]) if (k <= N) new Image().src = src(k); }
async function ir(d) {
  if (mov || (d > 0 ? sig : ant).disabled) return; const D = doble(), a0 = izq(), i0 = i; i = D ? Math.max(1, a0 + 2 * d) : i + d; if (!D) while (BL.includes(i) && i + d >= 1 && i + d <= N) i += d; // en móvil no se enseñan las páginas en blanco if (quieto) return pinta();
  mov = true; const a1 = izq(), viejo = pl.firstElementChild, hoja = document.createElement('div'); hoja.className = 'vuelta ' + (d > 0 ? 'der' : 'izq');
  if (D) { // la hoja lleva por delante la página que se va y por detrás la que llega
    hoja.innerHTML = d > 0 ? cara(a0 + 1, 'de') + cara(a1, 'iz') : cara(a0, 'iz') + cara(a1 + 1, 'de'); const [vi, vd] = viejo.children; const nueva = document.createElement('div'); nueva.innerHTML = d > 0 ? (a1 + 1 > N ? '<div class="hoja vacia"></div>' : cara(a1 + 1, 'de')) : (a1 < 1 ? '<div class="hoja vacia"></div>' : cara(a1, 'iz')); (d > 0 ? vd : vi).replaceWith(nueva.firstElementChild); viejo.append(hoja);
    await Promise.all([...hoja.querySelectorAll('img')].map(x => x.decode().catch(() => {}))); await hoja.animate([{ transform: 'rotateY(0)' }, { transform: `rotateY(${-180 * d}deg)` }], { duration: 720, easing: 'cubic-bezier(.45,.05,.25,1)', fill: 'forwards' }).finished;
  } else { hoja.innerHTML = cara(d > 0 ? i0 : i, 'de'); hoja.classList.add('una'); if (d > 0) viejo.innerHTML = cara(i, 'de'); viejo.append(hoja); await hoja.querySelector('img')?.decode().catch(() => {}); const k = [{ transform: 'rotateY(0)' }, { transform: 'rotateY(-105deg)' }]; await hoja.animate(d > 0 ? k : k.reverse(), { duration: 480, easing: 'ease-in-out', fill: 'forwards' }).finished; }
  mov = false; pinta();
}
boton.addEventListener('click', () => { i = 1; L.showModal(); pinta(); sig.focus(); });
ant.addEventListener('click', () => ir(-1)); sig.addEventListener('click', () => ir(1));
L.addEventListener('keydown', ev => { if (ev.key === 'ArrowRight') ir(1); if (ev.key === 'ArrowLeft') ir(-1); });
let x0 = null; pl.addEventListener('pointerdown', ev => { x0 = ev.clientX; }); addEventListener('pointerup', ev => { if (x0 === null) return; const dx = ev.clientX - x0; x0 = null; if (Math.abs(dx) > 40) ir(dx < 0 ? 1 : -1); else if (Math.abs(dx) < 6 && ev.target.closest('.hoja')) { const r = pl.getBoundingClientRect(); ir(ev.clientX > r.left + r.width / 2 ? 1 : -1); } });
let tr; addEventListener('resize', () => { clearTimeout(tr); tr = setTimeout(() => L.open && !mov && pinta(), 150); });
})();
