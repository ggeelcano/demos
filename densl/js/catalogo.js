import { $, $$, F, P, busca, tarjeta, esc } from './web.js';
const u = new URLSearchParams(location.search), q = (u.get('q') || '').trim(), fi = F.findIndex(f => f.slug === u.get('f')), si = +u.get('s') || 0, TANDA = 36;
const f = F[fi], s = f?.s.find(x => x[0] === si); const subs = f ? new Set(f.s.map(x => x[0])) : null;
let r = q ? busca(q) : P; if (f) r = r.filter(p => s ? p[5].includes(si) : p[4] === fi || p[5].some(x => subs.has(x)));
const orig = r; let ver = TANDA;
const t = q ? `Resultados de «${q}»` : s ? s[1] : f ? f.n : 'Catálogo'; $('#tit').textContent = t; document.title = `${t} | DENSL`; if (q) $('#q').value = q;
$('#mig').innerHTML = `<li><a href="index.html">Inicio</a></li>` + (f || q ? `<li><a href="catalogo.html">Catálogo</a></li>` : '<li>Catálogo</li>') + (f ? (s ? `<li><a href="catalogo.html?f=${f.slug}">${f.n}</a></li><li>${s[1]}</li>` : `<li>${f.n}</li>`) : q ? '<li>Búsqueda</li>' : '');
if (f) { const li = $(`.fil li[data-f="${f.slug}"]`); $('ul', li).hidden = false; (s ? $(`a[data-s="${si}"]`, li) : $('a', li)).setAttribute('aria-current', 'page'); $$('.nav .f')[fi]?.setAttribute('aria-current', 'page'); $('.abrf').textContent = s ? s[1] : f.n; }
const b = $('.abrf'), fil = $('.fil'); b.addEventListener('click', () => { const a = fil.classList.toggle('ab'); b.setAttribute('aria-expanded', a); });
function pinta() { $('#rej').innerHTML = r.slice(0, ver).map((p, i) => tarjeta(p, i > 7)).join(''); $('#mas').hidden = ver >= r.length; $('#nada').hidden = r.length > 0; $('.barra').hidden = !r.length; $('#cuantos').textContent = r.length > ver ? `${ver} de ${r.length} productos` : `${r.length} ${r.length === 1 ? 'producto' : 'productos'}`; }
$('#mas').addEventListener('click', () => { const a = ver; ver += TANDA; pinta(); $$('#rej h3 a')[a]?.focus({ preventScroll: true }); });
$('#orden').addEventListener('change', e => { r = e.target.value === 'az' ? [...orig].sort((a, b) => a[2].localeCompare(b[2], 'es')) : orig; ver = TANDA; pinta(); });
pinta();
