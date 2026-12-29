// Cabecera, menú, buscador, caja y formularios. Es una demostración: no cobra ni envía nada.
import { emblema } from './etiquetas.js';
import { luna, dibujaLuna } from './luna.js';
import { reducido } from './util.js';

const D = document.documentElement, V = window.VINOS, PK = window.PACKS, PL = window.PLATOS, GRATIS = 90, MIN = 3, TOPE = 36;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], de = id => V.find(v => v.id === id), min = v => v.n.toLowerCase();
const eur = n => (n % 1 ? n.toFixed(2).replace('.', ',') : String(n)).replace(/\B(?=(\d{3})+(?!\d)(?=,|$))/g, '.') + '\u00a0€', pl = (n, u, p) => n + ' ' + (n === 1 ? u : p);
const llano = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

// ---------- la caja ----------
let C = {}, cae = null; const lee = () => { C = {}; try { const g = JSON.parse(localStorage.getItem('b923') || '{}'); for (const v of V) if (g[v.id] > 0) C[v.id] = Math.min(TOPE, g[v.id] | 0); } catch { } }; lee();
const nB = () => V.reduce((a, v) => a + (C[v.id] || 0), 0), tot = () => V.reduce((a, v) => a + (C[v.id] || 0) * v.p, 0);
function pon(id, n) { n = Math.max(0, Math.min(TOPE, n)); if (n > (C[id] || 0)) cae = id; if (n) C[id] = n; else delete C[id]; try { localStorage.setItem('b923', JSON.stringify(C)); } catch { } pinta(); }
window.CAJA = { pon, suma: (id, k = 1) => pon(id, (C[id] || 0) + k), vacia: () => { C = {}; pon(V[0].id, 0); }, ver: () => ({ ...C }), total: tot, n: nB };
function consejo() {
  const n = nB(), t = tot(); if (!n) return { p: 0, t: '' };
  if (n < MIN) return { p: t / GRATIS, t: `${MIN - n === 1 ? 'Te falta' : 'Te faltan'} ${pl(MIN - n, 'botella', 'botellas')} para el pedido mínimo.` };
  if (t >= GRATIS) return { p: 1, t: 'Has llegado a la luna: envío gratis a la Península.' };
  const r = GRATIS - t, [v, q] = V.map(x => [x, Math.ceil(r / x.p)]).filter(x => x[1] < 4).sort((a, b) => a[0].p * a[1] - b[0].p * b[1] || a[1] - b[1])[0]; return { p: t / GRATIS, t: `Te faltan ${eur(r)} para el envío gratis a la Península.`, v, q }; // la forma más barata de llegar, con 3 botellas como mucho
}
function cajones() { const L = V.flatMap(v => Array(C[v.id] || 0).fill(v.id)), H = []; let i = 0; do { const q = L.length - i <= 3 ? 3 : 6; H.push([q, L.slice(i, i + q)]); i += q; } while (i < L.length); return H; }
const COHETE = '<g class="coh"><g transform="rotate(43) scale(.046) translate(-510 -360)"><path d="M790 38L835 85 735 185C700 225 625 365 580 425L325 665 210 548 450 292C500 250 640 180 690 137Z" fill="currentColor"/><path d="M216 542L78 673M268 604L97 776M331 659L200 794" stroke="currentColor" stroke-width="22"/></g></g>';
const enVuelo = t => { const k = 1 - t, x = k * k * 14 + 2 * k * t * 160 + t * t * 318, y = k * k * 62 - 2 * k * t * 8 + t * t * 34; return `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${(Math.atan2(t * 42 - k * 70, k * 146 + t * 158) * 180 / Math.PI).toFixed(2)}deg)`; }; // punto y ángulo sobre la trayectoria
function vuelo(c) { // el cohete de su marca va hacia la luna, que se llena al llegar al envío gratis
  const r = 15, k = Math.cos(Math.min(1, c.p) * Math.PI), a = Math.abs(k) * r, luz = c.p < .02 ? '' : `<path d="M336 ${38 - r}A${r} ${r} 0 0 1 336 ${38 + r}A${a.toFixed(2)} ${r} 0 0 ${k > 0 ? 0 : 1} 336 ${38 - r}Z" fill="#fff" stroke="none"/>`;
  return `<svg viewBox="0 0 352 74" aria-hidden="true"><path class="via" d="M14 62Q160 -8 318 34"/><circle cx="336" cy="38" r="${r}" fill="#121212"/>${luz}<circle cx="336" cy="38" r="${r}" fill="none" stroke="currentColor"/>${COHETE}</svg><p>${c.t}${c.v ? ` <button type="button" class="li" data-suma="${c.v.id}" data-cu="${c.q}" data-callado>Añadir ${c.q > 1 ? c.q + ' ' : ''}${c.v.n}, ${eur(c.v.p * c.q)}</button>` : ''}</p>`;
}
const paso = v => `<div class="paso" role="group" aria-label="Botellas de ${v.n}"><button type="button" data-q="-1" data-id="${v.id}" aria-label="Quitar una de ${v.n}">−</button><output>${C[v.id]}</output><button type="button" data-q="1" data-id="${v.id}" aria-label="Añadir una de ${v.n}">+</button></div>`;
const packs = () => `<div class="packs"><h2>Cajas ya pensadas</h2>${PK.map(p => `<div><p class="mq">${p.n.toLowerCase()}</p><p class="peq">${p.d}</p><button type="button" class="li" data-pack="${p.id}" data-callado>Añadir, ${eur(Object.entries(p.q).reduce((a, [i, q]) => a + q * de(i).p, 0))}</button></div>`).join('')}</div>`;
function pinta() {
  const n = nB(), t = tot(), c = consejo(), f = document.activeElement, donde = f?.dataset?.q ? [f.dataset.q, f.dataset.id, f.closest('dialog') ? '#cesta ' : 'main '] : null;
  $$('[data-n]').forEach(e => e.textContent = n); $$('[data-irc]').forEach(e => e.setAttribute('aria-label', 'Caja, ' + (n ? pl(n, 'botella', 'botellas') + ', ' + eur(t) : 'vacía')));
  $$('[data-caja]').forEach(e => { e.innerHTML = `<div class="emba" role="img" aria-label="${n ? 'Tu caja: ' + V.filter(v => C[v.id]).map(v => C[v.id] + ' ' + v.n).join(', ') : 'Caja vacía de 3 botellas'}">${cajones().map(([q, l]) => `<div class="cajon">${Array.from({ length: q }, (_, k) => `<div class="hue" ${l[k] ? `data-h="${l[k]}"` : ''}>${l[k] ? emblema(l[k]) : '<i></i>'}</div>`).join('')}</div>`).join('')}</div>`; if (cae) $$(`[data-h="${cae}"]`, e).pop()?.classList.add('cae'); });
  $$('[data-lineas]').forEach(e => { e.innerHTML = V.filter(v => C[v.id]).map(v => `<li><a class="mi" href="vino.html?v=${v.id}" style="--bg:${v.bg}" tabindex="-1" aria-hidden="true"><img src="img/w/bot-${v.id}-m.webp" alt="" width="221" height="760"></a><div><a class="mq" href="vino.html?v=${v.id}">${min(v)}</a>${paso(v)}</div><b>${eur(v.p * C[v.id])}</b></li>`).join(''); });
  $$('[data-vuelo]').forEach(e => { e.className = 'vuelo'; e.hidden = !n; if (!e.firstChild || e.dataset.t !== c.t) { const p = +e.dataset.p || 0, q = Math.min(1, c.p) * .93; e.innerHTML = vuelo(c); e.dataset.t = c.t; const g = $('.coh', e); g.style.transform = enVuelo(q); if (!reducido && q !== p) g.animate(Array.from({ length: 13 }, (_, i) => ({ transform: enVuelo(p + (q - p) * i / 12) })), { duration: 900, easing: 'cubic-bezier(.2,.75,.2,1)' }); e.dataset.p = q; } });
  $$('[data-vacia]').forEach(e => e.hidden = !!n); $$('[data-llena]').forEach(e => e.hidden = !n); $$('[data-total]').forEach(e => e.textContent = eur(t)); $$('[data-envio]').forEach(e => e.textContent = !n ? '' : t >= GRATIS ? 'Gratis' : 'Según código postal');
  $$('[data-pagar]').forEach(e => { e.disabled = n < MIN; if (e.matches('a')) { e.toggleAttribute('aria-disabled', n < MIN); } }); $$('[data-corta]').forEach(e => e.hidden = n >= MIN); $$('[data-packs]').forEach(e => e.hidden = n > 5);
  if (donde && !document.contains(f)) ($(`${donde[2]}[data-q="${donde[0]}"][data-id="${donde[1]}"]`) || $('#cesta[open] [data-cierra]') || $('h1'))?.focus?.({ preventScroll: true }); cae = null; document.dispatchEvent(new CustomEvent('caja'));
}

// ---------- capas ----------
const equis = t => `<button type="button" class="x" data-cierra aria-label="${t}"><i></i><i></i></button>`;
const HAZ = {
  menu() { return ['capa', 'Menú', `<div class="cc">${equis('Cerrar el menú')}<button type="button" data-abre="cesta">Caja (<span data-n>${nB()}</span>)</button></div><nav class="mvi" aria-label="Los vinos"><ul>${V.map(v => `<li class="${v.osc ? 'osc' : ''}" style="--bg:${v.bg}"><a href="vino.html?v=${v.id}" data-m="${v.id}">${min(v)}</a></li>`).join('')}</ul></nav><nav class="mse" aria-label="Secciones"><a href="vinos.html">Todos los vinos</a><a href="visitas.html">Visitas y catas</a><a href="bodega.html">La bodega</a><button type="button" data-abre="buscar">Buscar</button><a class="fin2" href="tel:+34962121929">96 212 19 29</a><a href="https://www.instagram.com/baldovar923/" rel="noopener">Instagram</a></nav>${V.map(v => `<img class="mbo" data-b="${v.id}" src="img/w/bot-${v.id}-f.webp" alt="" width="1080" height="2300" loading="lazy">`).join('')}`]; },
  buscar() { return ['capa', 'Buscar', `<div class="cc">${equis('Cerrar el buscador')}<button type="button" data-abre="cesta">Caja (<span data-n>${nB()}</span>)</button></div><div class="bus"><label for="q">¿Qué hay de cena?</label><input id="q" type="search" autocomplete="off" spellcheck="false" placeholder="ostras" enterkeyhint="search"><div class="sug" role="group" aria-label="Ideas">${['ostras', 'salazones', 'arroz con setas', 'caza', 'queso', 'comida asiática', 'tinto', 'bobal'].map(s => `<button type="button" data-s="${s}">${s}</button>`).join('')}</div><p class="vh" role="status" id="qn"></p><ul class="rsl" id="qr"></ul></div>`]; },
  cesta() { return ['lat', 'Tu caja', `<div class="cc">${equis('Cerrar la caja')}<h2>Tu caja</h2><span style="width:44px"></span></div><div class="cu"><div class="vacia" data-vacia><p class="mq">Todavía no hay nadie a bordo.</p><p>Desde 3 botellas, mezcladas como quieras.</p></div><div data-caja></div><ul class="lineas" data-lineas></ul><div data-vuelo></div><div data-packs>${packs()}</div></div><div class="cpi" data-llena><p><span>Total</span><span class="mq" data-total></span></p><p class="peq" data-corta><span>El pedido mínimo es de 3 botellas.</span></p><button type="button" class="b todo" data-pagar data-ir="caja.html">Tramitar pedido</button></div>`]; },
};
function abre(id) {
  let d = document.getElementById(id); if (!d) { const [c, t, h] = HAZ[id](); d = document.createElement('dialog'); d.id = id; d.className = c; d.setAttribute('aria-label', t); d.innerHTML = h; document.body.append(d); d.addEventListener('click', e => { if (e.target === d && d.classList.contains('lat')) d.close(); }); prepara[id]?.(d); pinta(); }
  $$('dialog[open]').forEach(x => x !== d && x.close()); $('#nota-caja')?.classList.remove('ver'); if (!d.open) d.showModal(); return d;
}
const prepara = {
  menu(d) { const pon = id => { const v = de(id); d.style.backgroundColor = v ? v.bg : ''; d.classList.toggle('osc', !!v?.osc); $$('.mbo', d).forEach(i => i.classList.toggle('on', i.dataset.b === id)); }; $$('[data-m]', d).forEach(a => { a.addEventListener('pointerenter', e => e.pointerType === 'mouse' && innerWidth > 759 && pon(a.dataset.m)); a.addEventListener('focus', () => innerWidth > 759 && a.matches(':focus-visible') && pon(a.dataset.m)); }); if (innerWidth > 759) pon(V[0].id); },
  buscar(d) {
    const q = $('#q', d), r = $('#qr', d), P = Object.fromEntries(PL.map(([k, t]) => [k, t])), ficha = v => llano([v.n, v.tipo, v.cl, v.uva, v.gama, v.f, v.va || '', v.sue, v.pl.map(k => P[k]).join(' '), v.cata.join(' ')].join(' '));
    const T = V.map(v => [v, ficha(v)]), busca = () => {
      const p = llano(q.value).split(/\s+/).filter(x => x.length > 2 || /\d/.test(x)).map(x => x.replace(/(es|s)$/, '')).filter(x => !['con', 'para', 'los', 'las', 'una', 'del', 'comida'].includes(x)); let L = p.length ? T.filter(([, t]) => p.every(x => t.includes(x))).map(x => x[0]) : V; const nada = !L.length;
      if (nada && p.length > 1) L = T.filter(([, t]) => p.some(x => t.includes(x))).map(x => x[0]); r.innerHTML = (L.length ? '' : `<li class="nd">Con «${q.value.replace(/[<>&"]/g, '')}» no sale ninguno. Prueba con caza, queso o marisco.</li>`) + L.map(v => `<li class="${v.osc ? 'osc' : ''}" style="--bg:${v.bg}"><a href="vino.html?v=${v.id}">${min(v)}</a><span>${v.tipo}, ${eur(v.p)}</span><img src="img/w/bot-${v.id}-m.webp" alt="" width="221" height="760"><button type="button" class="mm" data-suma="${v.id}" aria-label="Añadir ${v.n} a la caja"><i></i></button></li>`).join(''); $('#qn', d).textContent = pl(L.length, 'vino', 'vinos');
    };
    q.addEventListener('input', busca); q.addEventListener('keydown', e => { if (e.key === 'Enter') { const a = $('a', r); if (a && q.value.trim()) a.click(); } }); $$('[data-s]', d).forEach(b => b.addEventListener('click', () => { q.value = b.dataset.s; busca(); })); busca();
  },
};

// ---------- al añadir ----------
let tn; function nota(t) { let a = $('#nota-caja'); if (!a) { a = document.createElement('div'); a.id = 'nota-caja'; a.setAttribute('role', 'status'); document.body.append(a); a.getBoundingClientRect(); } a.innerHTML = `<span>${t}</span><button type="button" data-abre="cesta">Ver la caja</button>`; const f = $('.filtros'); a.style.top = f ? Math.max(56, f.getBoundingClientRect().bottom) + 4 + 'px' : ''; a.classList.add('ver'); clearTimeout(tn); tn = setTimeout(() => a.classList.remove('ver'), 5200); }
function vuela(id, b) { // el círculo de la etiqueta va del botón a la caja
  const m = $('.cab [data-irc]'), r = b.getBoundingClientRect(), s = m.getBoundingClientRect(); const fin = () => { m.classList.remove('bota'); m.getBoundingClientRect(); m.classList.add('bota'); }; if (reducido) return fin();
  const e = document.createElement('div'); e.className = 'vuela'; e.innerHTML = emblema(id); document.body.append(e); const x0 = r.left + r.width / 2, y0 = r.top + r.height / 2, x1 = s.left + s.width / 2, y1 = s.top + s.height / 2, L = []; for (let i = 0; i <= 12; i++) { const t = i / 12, k = 1 - t; L.push({ transform: `translate(${k * k * x0 + 2 * k * t * (x0 + (x1 - x0) * .25) + t * t * x1}px,${k * k * y0 + 2 * k * t * Math.min(y0, y1 + (y0 - y1) * .15) + t * t * y1}px) scale(${(1.5 - 1.2 * t).toFixed(2)}) rotate(${t * 260}deg)`, opacity: t < .9 ? 1 : .4 }); }
  e.animate(L, { duration: 720, easing: 'cubic-bezier(.4,.1,.5,1)' }).onfinish = () => { e.remove(); fin(); };
}
const aviso = t => { const c = consejo(); nota(`${t} ${c.t}`); };
document.addEventListener('click', e => {
  const b = e.target.closest('button,[data-abre]'); if (!b) return; const d = b.dataset;
  if (d.abre) { e.preventDefault(); const c = abre(d.abre); if (d.abre === 'buscar') $('#q', c).focus(); }
  else if (d.cierra !== undefined) b.closest('dialog').close();
  else if (d.suma) { const u = +d.cu || (b.closest('.compra') ? +$('.uds output').textContent : 1); CAJA.suma(d.suma, u); if (d.callado === undefined) { vuela(d.suma, b); aviso(`${pl(u, 'botella', 'botellas')} de ${de(d.suma).n} en tu caja.`); } }
  else if (d.pack) { const p = PK.find(x => x.id === d.pack), k = Object.keys(p.q); for (const i of k) C[i] = Math.min(TOPE, (C[i] || 0) + p.q[i]); pon(k[0], C[k[0]]); if (d.callado === undefined && !b.closest('.pedido')) { vuela(k[0], b); aviso(`${p.n} en tu caja.`); } }
  else if (d.q) pon(d.id, (C[d.id] || 0) + +d.q);
  else if (d.uds) { const o = $('output', b.parentNode); o.textContent = Math.max(1, Math.min(24, +o.textContent + +d.uds)); document.dispatchEvent(new CustomEvent('uds')); }
  else if (d.ir) location.href = d.ir;
  else if (d.acerca !== undefined) window.VIAJE?.ve(0);
  else if (d.pausa !== undefined) { pausados = !pausados; b.textContent = pausados ? 'Poner vídeos' : 'Pausar vídeos'; vids(); }
});
addEventListener('storage', e => { if (e.key === 'b923') { lee(); pinta(); } });

// ---------- si arriba va la línea de propuesta, la cabecera baja con ella ----------
const linea = $('[data-gg-aviso]'); if (linea) { const baja = () => D.style.setProperty('--av', Math.max(0, linea.offsetHeight - scrollY) + 'px'), mide = () => { D.style.setProperty('--av0', linea.offsetHeight + 'px'); baja(); }; addEventListener('scroll', baja, { passive: true }); addEventListener('resize', mide); mide(); }

// ---------- la cabecera toma el color de lo que tiene debajo ----------
const tonos = $$('[data-tono]').filter(e => e !== D); let pend = 0;
const cab = $('.cab'), der = $('.cab .der');
function tono() { pend = 0; let t = null, td = null, f = ''; for (const e of tonos) { const r = e.getBoundingClientRect(); if (r.top <= 34 && r.bottom > 34) { if (r.right > innerWidth - 80) td = e.dataset.tono; if (r.left > 60) continue; t = e.dataset.tono; f = r.width > innerWidth * .9 ? e.dataset.fondo || (innerWidth < 760 && e.dataset.movil) || (r.top < -8 && e.dataset.sube) || '' : ''; } } if (cab.style.backgroundColor !== f) cab.style.background = f; if (t && D.dataset.tono !== t) D.dataset.tono = t; if (td && der.dataset.td !== td) der.dataset.td = td; const v = $('.viaje'); if (v) D.toggleAttribute('data-portada', v.getBoundingClientRect().top > -innerHeight * .4); }
const pide = () => { if (!pend) pend = requestAnimationFrame(tono); }; addEventListener('scroll', pide, { passive: true }); addEventListener('resize', pide); document.addEventListener('tono', pide); tono();
$$('[data-hoy]').forEach(e => { const l = luna(); e.innerHTML = dibujaLuna(l.f) + `<span>hoy, ${l.nombre}</span>`; });

// ---------- vídeos: solo cuando se ven ----------
let pausados = reducido; const vs = $$('.clips video'), enV = new Set(); const vids = () => vs.forEach(v => { if (enV.has(v) && !pausados) v.play().catch(() => { }); else v.pause(); });
if (vs.length) { const o = new IntersectionObserver(l => { l.forEach(x => x.isIntersecting ? enV.add(x.target) : enV.delete(x.target)); vids(); }, { rootMargin: '10% 0px' }); vs.forEach(v => o.observe(v)); if (reducido) $('[data-pausa]').textContent = 'Poner vídeos'; }

// ---------- formularios de muestra ----------
$$('form[data-muestra]').forEach(f => f.addEventListener('submit', e => {
  e.preventDefault(); const er = $('.err', f); for (const i of $$('[required]', f)) { const v = i.type === 'checkbox' ? i.checked : i.value.trim(); let t = ''; if (!v) t = i.dataset.f; else if (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(i.value)) t = 'Revisa el email.'; else if (i.name === 'cp' && !/^\d{5}$/.test(i.value.trim())) t = 'El código postal tiene 5 cifras.'; else if (i.type === 'tel' && !/^[+\d\s]{9,}$/.test(i.value.trim())) t = 'Escribe un teléfono de 9 cifras.'; if (t) { er.textContent = t; i.focus(); return; } }
  er.textContent = ''; const o = $('#' + f.dataset.muestra); o.hidden = false; f.hidden = true; o.focus();
}));
$('#regalo')?.addEventListener('change', e => { $('#nota').hidden = !e.target.checked; if (e.target.checked) $('#p7').focus(); });
pinta(); if (location.hash === '#caja') abre('cesta');
