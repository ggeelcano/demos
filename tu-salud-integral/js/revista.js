// Lector de la revista: a doble página en el ordenador (las hojas giran) y página a página, con el dedo, en el móvil
const { REVISTAS, pag } = window.CASA;
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const quieta = matchMedia('(prefers-reduced-motion: reduce)').matches;
const movil = matchMedia('(max-width:760px)');
const q = new URLSearchParams(location.search);
const rv = REVISTAS.find(r => r.n === +q.get('n')) || REVISTAS[0];
const N = 12;
let p = Math.min(N, Math.max(1, +q.get('p') || 1)), k = Math.floor(p / 2), girando = false;

const alt = n => n >= 1 && n <= N ? `Página ${n}: ${rv.p[n - 1]}` : '';
const poner = (img, n) => { img.src = pag(rv.n, n); img.alt = alt(n); };
const cargar = n => { if (n >= 1 && n <= N) new Image().src = pag(rv.n, n); };

document.title = `${rv.t}, revista de ${rv.mes.toLowerCase()} · Tu Salud Integral`;
$('#r-tit').textContent = rv.t;
$('#r-num').textContent = `Número ${rv.n}, ${rv.mes.toLowerCase()}`;
$('#r-pdf').href = 'https://tusaludintegral.es/wp-content/uploads/' + rv.pdf;
$('#r-minis').innerHTML = rv.p.map((t, i) => `<button type="button" data-p="${i + 1}" aria-label="Página ${i + 1}: ${esc(t)}"><img src="${pag(rv.n, i + 1, '-m')}" alt="" width="170" height="255" loading="lazy"></button>`).join('');
$('#pases').innerHTML = rv.p.map((t, i) => `<button type="button" data-p="${i + 1}" aria-label="Ampliar la página ${i + 1}: ${esc(t)}"><img src="${pag(rv.n, i + 1)}" alt="" width="1240" height="1860" loading="${Math.abs(i + 1 - p) < 2 ? 'eager' : 'lazy'}"></button>`).join('');
$('#r-indice').innerHTML = rv.p.map((t, i) => i ? `<li><button type="button" data-p="${i + 1}"><b>${i + 1}</b>${esc(t)}</button></li>` : '').join('');
$('#r-otros').innerHTML = REVISTAS.filter(r => r !== rv).map(r => `<a href="revista.html?n=${r.n}"><img src="img/revista/${r.n}-portada.webp" alt="" width="640" height="960" loading="lazy">${esc(r.t)}<br>${r.mes.split(' ')[0]}</a>`).join('');

function marcar() {
  const vistas = movil.matches ? [p] : [2 * k, 2 * k + 1].filter(n => n >= 1 && n <= N);
  $('#r-pag').textContent = vistas.length === 2 ? `Páginas ${vistas[0]} y ${vistas[1]} de ${N}` : `Página ${vistas[0]} de ${N}`;
  $$('#r-minis button, #r-indice button').forEach(b => vistas.includes(+b.dataset.p) ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
  const m = $('#r-minis [aria-current]'), c = $('#r-minis'); if (m && c.scrollWidth > c.clientWidth) c.scrollTo({ left: m.offsetLeft - c.clientWidth / 2, behavior: quieta ? 'auto' : 'smooth' });
  $('#r-ant').disabled = !k; $('#r-sig').disabled = k === N / 2;
  history.replaceState(null, '', `?n=${rv.n}&p=${vistas[0]}`);
}
function fijas(a = 2 * k, b = 2 * k + 1) {
  const I = $('.fija.izq'), D = $('.fija.der');
  I.classList.toggle('nada', a < 1); D.classList.toggle('nada', b > N);
  if (a >= 1) poner($('#f-izq'), a); if (b <= N) poner($('#f-der'), b);
}
const postura = () => { $('#libro').classList.toggle('cerrada', !k); $('#libro').classList.toggle('final', k === N / 2); };

async function girar(d) {
  const n = k + d; if (girando || n < 0 || n > N / 2) return;
  if (quieta) { k = n; p = Math.max(1, 2 * k); fijas(); postura(); marcar(); return; }
  girando = true;
  const v = $('#vuelta'), [a, b] = v.querySelectorAll('img');
  v.classList.toggle('atras', d < 0);
  // la hoja que gira lleva por delante la página que se ve y por detrás la que viene
  if (d > 0) { poner(a, 2 * k + 1); poner(b, 2 * k + 2); } else { poner(a, 2 * k); poner(b, 2 * k - 1); }
  await Promise.all([a, b].map(i => i.decode().catch(() => { })));
  v.hidden = false;
  if (d > 0) fijas(2 * k, 2 * k + 3); else fijas(2 * k - 2, 2 * k + 1);
  k = n; p = Math.max(1, 2 * k); postura(); marcar();
  await v.animate([{ transform: 'rotateY(0deg)' }, { transform: `rotateY(${d > 0 ? -180 : 180}deg)` }], { duration: 820, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'forwards' }).finished;
  fijas();
  await Promise.all([$('#f-izq'), $('#f-der')].map(i => i.src ? i.decode().catch(() => { }) : 0));
  v.hidden = true; v.getAnimations().forEach(x => x.cancel()); girando = false;
  [2, 3, 4, 5, -1, -2].forEach(x => cargar(2 * k + x));
}
function irA(n) {
  p = n;
  if (movil.matches) { const e = $(`#pases [data-p="${n}"]`); $('#pases').scrollTo({ left: e.offsetLeft - 18, behavior: quieta ? 'auto' : 'smooth' }); return; }
  const kk = Math.floor(n / 2);
  if (Math.abs(kk - k) === 1) return girar(kk - k);
  if (kk !== k && !girando) { k = kk; fijas(); postura(); marcar(); }
}
$('#r-ant').onclick = () => girar(-1);
$('#r-sig').onclick = () => girar(1);
document.addEventListener('keydown', e => { if ($('#lupa').open || e.target.matches('input')) return; if (e.key === 'ArrowRight') girar(1); if (e.key === 'ArrowLeft') girar(-1); });
$('#r-minis').onclick = e => { const b = e.target.closest('[data-p]'); if (b) irA(+b.dataset.p); };
$('#r-indice').onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; irA(+b.dataset.p); $('.lector').scrollIntoView({ behavior: quieta ? 'auto' : 'smooth' }); };

// ---------- ampliar: la página a tamaño grande, empezando por donde se ha tocado ----------
function ampliar(n, fx = .5, fy = 0) {
  const d = $('#lupa'), i = $('#lupa-img'), v = $('.lupa-v'); poner(i, n); d.showModal();
  const ir = () => v.scrollTo({ left: i.offsetWidth * fx - v.clientWidth / 2, top: i.offsetHeight * fy - v.clientHeight / 2, behavior: 'instant' });
  i.complete && i.naturalWidth ? ir() : i.onload = ir;
}
$('#libro').onclick = e => { const f = e.target.closest('.fija'); if (!f || girando) return; const r = f.getBoundingClientRect(); ampliar(f.classList.contains('izq') ? 2 * k : 2 * k + 1, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); };
$('#pases').onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; const r = b.getBoundingClientRect(); ampliar(+b.dataset.p, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); };
$('#r-zoom').onclick = () => ampliar(movil.matches ? p : k === 0 ? 1 : 2 * k);
$('#lupa-x').onclick = () => $('#lupa').close();
$('.lupa-v').onclick = () => $('#lupa').close();

// ---------- móvil: la página que está a la vista ----------
const ojo = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting || !movil.matches) return;
  p = +e.target.dataset.p; k = Math.floor(p / 2); marcar(); cargar(p + 1); cargar(p + 2);
}), { root: $('#pases'), threshold: .6 });
$$('#pases button').forEach(b => ojo.observe(b));

const montar = () => { k = Math.floor(p / 2); fijas(); postura(); marcar(); if (movil.matches) { const e = $(`#pases [data-p="${p}"]`); $('#pases').scrollTo({ left: e.offsetLeft - 18, behavior: 'instant' }); } };
movil.addEventListener('change', montar);
montar();
[1, 2, 3, 4].forEach(x => cargar(2 * k + x));
