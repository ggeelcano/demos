/* La Emboscadura: cabecera, cesta, buscador, audios, vídeos y formularios */
(() => {
const R = document.body.dataset.raiz || '', D = window.DATOS, PR = D.pr;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const eur = c => (c / 100).toFixed(2).replace('.', ',') + '\u00a0€';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const plano = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const digital = id => ['ebook', 'audio'].includes(PR[id].f);

/* ---- cesta ---- */
const CLAVE = 'emboscadura-cesta';
let memoria = [];
const leer = () => { try { return (JSON.parse(localStorage.getItem(CLAVE)) || []).filter(l => PR[l.id] && l.n > 0); } catch { return memoria; } };
const guardar = ls => { memoria = ls; try { localStorage.setItem(CLAVE, JSON.stringify(ls)); } catch {} pintar(); document.dispatchEvent(new CustomEvent('cesta')); };
const clave = l => l.id + (l.talla ? '-' + l.talla : '');
const unidades = ls => ls.reduce((s, l) => s + l.n, 0), subtotal = ls => ls.reduce((s, l) => s + l.n * PR[l.id].p, 0);
function anadir(id, n = 1, talla = '') {
  const ls = leer(), ya = ls.find(l => l.id === String(id) && (l.talla || '') === talla);
  if (ya) ya.n = digital(id) ? 1 : Math.min(20, ya.n + n); else ls.push({ id: String(id), n: digital(id) ? 1 : n, ...(talla && { talla }) });
  guardar(ls); $$('[data-cuenta]').forEach(b => { b.classList.remove('salta'); void b.offsetWidth; b.classList.add('salta'); });
}
const poner = (k, n) => guardar(leer().map(l => clave(l) === k ? { ...l, n: Math.min(20, n) } : l).filter(l => l.n > 0));
const que = ls => ({ libros: ls.filter(l => PR[l.id].f === 'papel').reduce((s, l) => s + l.n, 0), otros: ls.filter(l => PR[l.id].f === 'otro').reduce((s, l) => s + l.n, 0), digitales: ls.filter(l => digital(l.id)).length });
function lema(ls) {
  const q = que(ls);
  if (q.libros > 1) return `Llevas ${q.libros} libros y pagas un solo envío.`;
  if (q.libros === 1) return 'Puedes añadir más libros: el envío se paga una sola vez.';
  if (!q.otros && q.digitales) return 'Todo es descarga digital: este pedido no lleva gastos de envío.';
  return '';
}
const linea = l => { const p = PR[l.id], k = clave(l); return `<div class="mc" data-l="${k}"><img src="${R}img/${p.img}.webp" alt=""><p class="mc-t"><a href="${R}obras/${p.k}.html">${esc(p.t)}</a><span class="mc-n">${esc(p.n)}${l.talla ? ', talla ' + l.talla : ''}</span></p><p class="mc-p">${eur(p.p * l.n)}</p>${digital(l.id) ? '<p class="mc-n">Descarga digital</p>' : `<div class="cant"><button type="button" data-menos aria-label="Quitar uno">−</button><input value="${l.n}" inputmode="numeric" aria-label="Cantidad de ${esc(p.t)}"><button type="button" data-mas aria-label="Añadir uno">+</button></div>`}<button type="button" class="enl" data-quita>Quitar<span class="oculto"> ${esc(p.t)}, ${esc(p.n)}</span></button></div>`; };
function pintar() {
  const ls = leer(), n = unidades(ls);
  $$('[data-cuenta]').forEach(b => { b.hidden = !n; b.textContent = n; });
  $$('[data-abre=cesta]').forEach(b => b.setAttribute('aria-label', n ? `Abrir la cesta, ${n} ${n === 1 ? 'artículo' : 'artículos'}` : 'Abrir la cesta'));
  const c = $('[data-minicesta]'); if (!c) return;
  if (!ls.length) { c.innerHTML = `<div class="mc-v"><p>Todavía no has añadido ningún libro.</p><a class="boton" href="${R}catalogo.html">Ver el catálogo</a></div>`; return; }
  const m = lema(ls); const sc = $('.mc-l', c)?.scrollTop || 0;
  c.innerHTML = `<div class="mc-l">${ls.map(linea).join('')}</div><div class="mc-pie">${m ? `<p class="mc-env">${m}</p>` : ''}<p class="mc-tot"><span>Subtotal</span><b>${eur(subtotal(ls))}</b></p><a class="boton" href="${R}cesta.html">Ver la cesta y pagar</a></div>`;
  $('.mc-l', c).scrollTop = sc;
}
/* cantidades y quitar: sirve para el panel y para la página de la cesta */
document.addEventListener('click', ev => {
  const li = ev.target.closest('[data-l]'); if (!li) return; const k = li.dataset.l, l = leer().find(q => clave(q) === k); if (!l) return;
  const cual = ev.target.closest('[data-menos]') ? 'data-menos' : ev.target.closest('[data-mas]') ? 'data-mas' : ev.target.closest('[data-quita]') ? 'data-quita' : ''; if (!cual) return;
  const caja = li.closest('[data-minicesta],[data-ces]'); poner(k, cual === 'data-mas' ? l.n + 1 : cual === 'data-menos' ? l.n - 1 : 0);
  const sig = caja && ($(`[data-l="${k}"] [${cual}]`, caja) || $('button,a', caja)); sig?.focus({ preventScroll: true });
});
document.addEventListener('change', ev => { const li = ev.target.closest('.cant') && ev.target.closest('[data-l]'); if (!li) return; const n = parseInt(ev.target.value, 10); poner(li.dataset.l, n > 0 ? n : 1); });

/* ---- avisos y paneles ---- */
let tAviso; const avisar = t => { const a = $('[data-aviso]'); a.textContent = t; a.classList.add('si'); clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove('si'), 3800); };
const abrir = id => { const d = document.getElementById(id); if (d && !d.open) { d.showModal(); if (id === 'buscador') $('#q').focus(); } };
document.addEventListener('click', ev => {
  const a = ev.target.closest('[data-abre]'); if (a) return abrir(a.dataset.abre);
  if (ev.target.closest('[data-cierra]')) return ev.target.closest('dialog').close();
  if (ev.target.matches('dialog')) { const r = ev.target.getBoundingClientRect(); if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) ev.target.close(); return; }
  const m = ev.target.closest('#movil a'); if (m) $('#movil').close();
  const b = ev.target.closest('[data-anade]'); if (b) { anadir(b.dataset.anade); abrir('cesta'); }
});

/* ---- buscador ---- */
const q = $('#q');
function buscar(t) {
  const ps = plano(t).split(/\s+/).filter(Boolean); if (!ps.length) return { obras: [], blog: [] };
  const casa = s => { const h = plano(s); return ps.every(p => h.includes(p)); };
  const corto = o => [o.t, o.s, o.a, o.b].join(' '), peso = o => (plano(o.t).includes(ps.join(' ')) ? 0 : ps.every(p => plano(o.t).includes(p)) ? 1 : ps.every(p => plano(corto(o)).includes(p)) ? 2 : 3);
  return { obras: D.obras.filter(o => casa(corto(o) + ' ' + o.x)).sort((a, b) => peso(a) - peso(b)), blog: D.blog.filter(b => casa(b[1])) };
}
const nomF = { papel: 'Papel', audio: 'Audiolibro', ebook: 'eBook', otro: '' };
const resumenF = o => { const v = {}; for (const [f, p, , parte] of o.fm) if (!parte && !(v[f] <= p)) v[f] = p; return Object.entries(v).map(([f, p]) => (nomF[f] ? nomF[f] + ' ' : '') + eur(p)).join(', '); };
q?.addEventListener('input', () => {
  const t = q.value.trim(), c = $('[data-resultados]'); if (t.length < 2) { c.innerHTML = ''; return; }
  const r = buscar(t);
  c.innerHTML = !r.obras.length && !r.blog.length ? `<p class="res-n">Nada en el catálogo ni en el blog con «${esc(t)}».</p>` :
    (r.obras.length ? `<ul class="res">${r.obras.slice(0, 6).map(o => `<li><a href="${R}obras/${o.k}.html"><img src="${R}img/${o.i}.webp" alt=""><span><b>${esc(o.t)}</b><span>${resumenF(o)}</span></span></a></li>`).join('')}</ul>` : '') +
    (r.obras.length > 6 ? `<p class="res-n"><a class="enl" href="${R}catalogo.html?q=${encodeURIComponent(t)}">Ver los ${r.obras.length} títulos</a></p>` : '') +
    (r.blog.length ? `<div class="res-b"><b>En el blog</b>${r.blog.slice(0, 4).map(b => `<a href="${R}blog/${b[0]}.html">${esc(b[1])}</a>`).join('')}</div>` : '');
});

/* ---- audios ---- */
const reloj = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s % 60).padStart(2, '0'); };
let sonando = null;
$$('.pista').forEach(p => {
  const dur = +p.dataset.dur, b = $('.p-play', p), o = $('.p-o', p), lleno = $('.p-l', p), t = $('[data-tiempo]', p); let a = null; const nom = $('.p-n', p).textContent;
  const marca = s => { const f = Math.min(1, s / dur); lleno.style.setProperty('--p', f * 100 + '%'); o.setAttribute('aria-valuenow', Math.round(s)); o.setAttribute('aria-valuetext', `${reloj(s)} de ${reloj(dur)}`); t.textContent = s > .3 ? `${reloj(s)} / ${reloj(dur)}` : reloj(dur); };
  const crear = () => { if (a) return a; a = new Audio(/^https?:/.test(p.dataset.audio) ? p.dataset.audio : R + p.dataset.audio); a.preload = 'metadata';
    a.addEventListener('timeupdate', () => marca(a.currentTime)); a.addEventListener('ended', () => { a.currentTime = 0; marca(0); });
    a.addEventListener('playing', () => marca(a.currentTime)); a.addEventListener('play', () => { if (a.readyState < 3) t.textContent = 'Cargando'; if (sonando && sonando !== a) sonando.pause(); sonando = a; p.classList.add('suena'); b.setAttribute('aria-label', 'Pausar: ' + nom); });
    a.addEventListener('pause', () => { p.classList.remove('suena'); b.setAttribute('aria-label', 'Escuchar: ' + nom); });
    a.addEventListener('error', () => { if (!$('.p-err', p)) t.insertAdjacentHTML('afterend', '<p class="p-err" role="alert">No se ha podido cargar el audio.</p>'); });
    return a; };
  b.addEventListener('click', () => { crear(); a.paused ? a.play().catch(() => {}) : a.pause(); });
  const ir = s => { crear(); s = Math.min(dur - 1, Math.max(0, s)); if (a.readyState) a.currentTime = s; else { a.addEventListener('loadedmetadata', () => { a.currentTime = s; }, { once: true }); } marca(s); };
  o.addEventListener('click', ev => { const r = o.getBoundingClientRect(); ir((ev.clientX - r.left) / r.width * dur); if (a.paused) a.play().catch(() => {}); });
  o.addEventListener('keydown', ev => { const d = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: 30, PageDown: -30 }[ev.key]; if (d) { ev.preventDefault(); ir((a?.currentTime || +o.getAttribute('aria-valuenow') || 0) + d); } });
});

/* ---- vídeos ---- */
document.addEventListener('click', ev => {
  const b = ev.target.closest('.video-btn'); if (!b) return; const v = b.closest('.video'), t = $('.v-t', v)?.textContent || 'Vídeo';
  if (sonando) sonando.pause(); const f = document.createElement('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${v.dataset.yt}?autoplay=1&rel=0`; f.title = t; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin';
  const p = document.createElement('p'); p.className = 'v-t'; p.textContent = t; b.replaceWith(f, p); f.focus();
});

/* ---- formularios: se comprueban y se confirman, no se envía nada ---- */
function comprobar(form) {
  let mal = null; $$('.c-err', form).forEach(e => e.remove());
  for (const c of $$('input,select,textarea', form)) { if (c.disabled) continue; const ok = c.checkValidity() && !(c.required && !c.value.trim()); c.removeAttribute('aria-invalid'); c.removeAttribute('aria-describedby'); if (ok) continue;
    c.setAttribute('aria-invalid', 'true'); const id = (c.id || c.name) + '-e'; const tx = c.type === 'checkbox' ? 'Marca esta casilla para continuar.' : c.type === 'email' && c.value ? 'Revisa el correo: falta algo.' : c.pattern && c.value ? (c.dataset.mal || 'Revisa este dato.') : 'Este dato hace falta.';
    c.setAttribute('aria-describedby', id); (c.closest('.campo') || c.closest('.casilla') || c.parentElement).insertAdjacentHTML(c.type === 'checkbox' ? 'afterend' : 'beforeend', `<p class="c-err" id="${id}">${tx}</p>`); mal ||= c; }
  mal?.focus(); return !mal;
}
$$('form[data-simulado]').forEach(f => f.addEventListener('submit', ev => { ev.preventDefault(); if (!comprobar(f)) return; const d = document.createElement('div'); d.className = 'hecho'; d.tabIndex = -1; d.innerHTML = `${esc(f.dataset.simulado)}<small>Esto es una muestra: no se ha enviado ningún dato.</small>`; f.replaceWith(d); d.focus({ preventScroll: true }); }));

/* ---- guía «por dónde empezar» ---- */
const tabs = $$('.g-l [role=tab]'), mvl = matchMedia('(max-width:980px)'), gp = $('.g-p');
const coloca = () => tabs.forEach(x => { const p = document.getElementById(x.getAttribute('aria-controls')); (mvl.matches ? x.parentElement : gp).append(p); }); // en móvil, cada libro se abre bajo su tema
if (gp) { coloca(); mvl.addEventListener('change', coloca); }
const elegir = (b, foco) => { tabs.forEach(x => { const s = x === b; x.setAttribute('aria-selected', s); x.tabIndex = s ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !s; }); if (foco) b.focus(); };
tabs.forEach((b, i) => {
  b.addEventListener('click', () => { elegir(b); if (mvl.matches) b.scrollIntoView({ block: 'start' }); });
  b.addEventListener('keydown', ev => { const n = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[ev.key]; if (n !== undefined) { ev.preventDefault(); elegir(tabs[(n + tabs.length) % tabs.length], true); } });
});

/* ---- preguntas: abrir la del enlace ---- */
const abreHash = () => { const d = location.hash && document.getElementById(location.hash.slice(1)); if (d?.tagName === 'DETAILS') { d.open = true; d.scrollIntoView(); } };
addEventListener('hashchange', abreHash); abreHash();

addEventListener('storage', e => { if (e.key === CLAVE) { pintar(); document.dispatchEvent(new CustomEvent('cesta')); } });
addEventListener('pageshow', e => { if (e.persisted) pintar(); });
window.Emb = { $, $$, R, D, PR, eur, esc, plano, digital, leer, guardar, anadir, unidades, subtotal, que, lema, linea, avisar, abrir, buscar, comprobar };
pintar();
})();
