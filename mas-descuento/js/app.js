// Motor de la tienda: cabecera, buscador, baldas de producto, carro y páginas. Sin dependencias.
(() => {
'use strict';
const T = window.TIENDA, P = window.PRODUCTOS, L = window.LISTA, { norm, raiz, partes, cerca } = L;
const por = new Map(P.map(p => [p.id, p])), cat = new Map(window.CATS.map(c => [c.s, c])), corto = new Map(T.pasillos);
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const eur = n => n.toFixed(2).replace('.', ',') + '\u00a0€', pl = (n, s, p) => `${n}\u00a0${n === 1 ? s : p}`;
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, foto = id => `img/p/${id}-1.webp`, url = p => `producto.html?p=${p.s}`;
const pagina = document.body.dataset.pag, qs = new URLSearchParams(location.search);
const ico = { lupa: '<circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4.5 4.5"/>', carro: '<path d="M2 3h3l2.6 12h11l2.4-9H6"/><circle cx="9" cy="20" r="1.6"/><circle cx="17" cy="20" r="1.6"/>', lista: '<path d="M9 5h11M9 12h11M9 19h11"/><path d="m3 5 1.2 1.2L6.5 4M3 12l1.2 1.2L6.5 11M3 19l1.2 1.2L6.5 18"/>', casa: '<path d="m3 11 9-8 9 8v10h-6v-6H9v6H3z"/>', baldas: '<path d="M3 3v18M21 3v18M3 9h18M3 16h18M7 9V5h3v4M14 9V6h4v3M6 16v-3h5v3M14 16v-4h3v4"/>', mas: '<path d="M12 5v14M5 12h14"/>', menos: '<path d="M5 12h14"/>', x: '<path d="M5 5l14 14M19 5 5 19"/>', ok: '<path d="m4 12 5 5L20 6"/>', tel: '<path d="M5 3h4l2 5-2.5 1.5a12 12 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>', moto: '<circle cx="5.5" cy="17" r="3"/><circle cx="18.500" cy="17" r="3"/><path d="M8.500 17H14l2-7h3M12 10h4M3 10h6v4H4"/>' };
const svg = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${ico[n]}</svg>`;
// precio con los céntimos pequeños, como en sus carteles
const precio = (n, c = '') => { const [a, b] = n.toFixed(2).split('.'); return `<span class="px ${c}"><span aria-hidden="true">${a}<sup>,${b}</sup><i>€</i></span><span class="v">${eur(n)}</span></span>`; };
const UD = { kg: 'kg', L: 'L', ud: 'ud', m: 'm', docena: 'docena' }, medida = p => p.u ? `${eur(p.u[0])}/${UD[p.u[1]]}` : '';

// ---------- carro ----------
const CLAVE = 'md-carro', lee = k => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch { return []; } }, escribe = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
let carro = new Map(lee(CLAVE).filter(([id, q]) => por.has(id) && q > 0));
const lineas = (m = carro) => [...m].map(([id, q]) => ({ ...por.get(id), q })), suma = (m = carro) => Math.round([...m].reduce((s, [id, q]) => s + por.get(id).p * q, 0) * 100) / 100, piezas = (m = carro) => [...m.values()].reduce((a, b) => a + b, 0);
const avisa = []; // funciones que se repintan al cambiar el carro
function cambia(aviso) { escribe(CLAVE, [...carro]); pintaCarro(); for (const f of avisa) f(aviso); }
function pon(id, q, { calla, de } = {}) {
  const antes = carro.get(id) || 0, p = por.get(id); if (!p || p.t) return; q = Math.max(0, Math.min(99, q));
  if (q) carro.set(id, q); else carro.delete(id); cambia({ id, antes, q });
  if (de && q > antes) vuela(p, de);
  if (!calla) q > antes ? di(`${p.n}: ${q} en el carro. Total, ${eur(suma())}.`, null, true) : q ? di(`${p.n}: quedan ${q}.`, null, true) : di(`Has quitado ${p.n}.`, ['Deshacer', () => { pon(id, antes, { calla: true }); di('Vuelve a estar en el carro.'); }]);
}
function echa(items, texto) { const copia = new Map(carro); for (const [id, q] of items) if (por.has(id)) carro.set(id, Math.min(99, (carro.get(id) || 0) + q)); cambia({}); if (texto) di(texto, ['Deshacer', () => { carro = copia; cambia({}); }]); }
function trueque(cambios) { const m = new Map(); for (const [id, q] of carro) { const n = cambios[id] || id; m.set(n, (m.get(n) || 0) + q); } carro = m; cambia({}); }
const rebajas = (m = carro) => { const r = []; for (const [id, q] of m) { const o = T.ifa[id] && por.get(T.ifa[id]), p = por.get(id); if (o && o.p < p.p) r.push({ p, o, q, a: Math.round((p.p - o.p) * q * 100) / 100 }); } return r; };
let tAviso; function di(texto, boton, soloVoz) { const a = $('#aviso'); a.className = 'aviso' + (soloVoz ? ' solo-voz' : ' se-ve'); a.innerHTML = `<span>${esc(texto)}</span>`; if (boton) { const b = document.createElement('button'); b.textContent = boton[0]; b.onclick = () => { a.className = 'aviso'; boton[1](); }; a.append(b); } clearTimeout(tAviso); tAviso = setTimeout(() => { a.className = 'aviso'; }, boton ? 7000 : 4000); }
function vuela(p, de) { // la foto salta de la balda al carro
  const a = $$('[data-carro]').find(e => e.offsetParent && e.getClientRects().length); if (quieto || !a || !de?.isConnected) return; const r = de.getBoundingClientRect(), d = a.getBoundingClientRect(), i = new Image(); i.src = foto(p.id); i.alt = ''; i.className = 'vuela'; const t = Math.min(110, r.width);
  Object.assign(i.style, { left: r.left + r.width / 2 - t / 2 + 'px', top: r.top + r.height / 2 - t / 2 + 'px', width: t + 'px', height: t + 'px' }); document.body.append(i);
  const x = d.left + d.width / 2 - (r.left + r.width / 2), y = d.top + d.height / 2 - (r.top + r.height / 2);
  i.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${x * 0.45}px,${Math.min(0, y * 0.45) - 60}px) scale(.8)`, opacity: 1, offset: 0.45 }, { transform: `translate(${x}px,${y}px) scale(.15)`, opacity: 0.7 }], { duration: 520, easing: 'cubic-bezier(.45,.05,.55,.95)' }).finished.finally(() => i.remove());
}

// ---------- horario y reparto ----------
const horas = f => { const s = f.toLocaleString('sv-SE', { timeZone: 'Europe/Madrid' }), dia = s.slice(0, 10), min = +s.slice(11, 13) * 60 + +s.slice(14, 16), sem = new Date(dia + 'T12:00:00Z').getUTCDay(); return { dia, min, sem }; };
const aMin = h => +h.slice(0, 2) * 60 + +h.slice(3), aHora = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`, esFin = h => [0, 5, 6].includes(h.sem) || T.festivos.includes(h.dia), tramos = h => T.horario[esFin(h) ? 'fin' : 'lab'];
function estado(f = new Date()) { const h = horas(f); for (const [a, b] of tramos(h)) { if (h.min >= aMin(a) && h.min < aMin(b)) return { abierto: true, hasta: b, h }; if (h.min < aMin(a)) return { abierto: false, abre: a, dia: 'hoy', h }; } return { abierto: false, abre: tramos(horas(new Date(+f + 864e5)))[0][0], dia: 'mañana', h }; }
const abre = e => e.abierto ? `Abierto ahora, hasta las ${e.hasta}` : `Cerrado ahora. Abre ${e.dia} a las ${e.abre}`;
const abreCorto = e => e.abierto ? `Abierto hasta las ${e.hasta}` : `Abre ${e.dia} a las ${e.abre}`;
function llegada() { const e = estado(); if (e.abierto && e.h.min + T.minutos <= aMin(e.hasta) + 15) return `hoy sobre las ${aHora(Math.ceil((e.h.min + T.minutos) / 5) * 5)}`; if (e.abierto) { const s = tramos(e.h).find(([a]) => aMin(a) > e.h.min); return s ? `hoy desde las ${aHora(aMin(s[0]) + T.minutos)}` : 'mañana por la mañana'; } return `${e.dia} desde las ${aHora(aMin(e.abre) + T.minutos)}`; }

// ---------- buscador ----------
const indice = P.map(p => ({ p, w: norm(p.n).split(' ').map(raiz), c: new Set(p.c.flatMap(s => partes(cat.get(s)?.n || ''))) }));
const memoria = new Map();
function buscar(txt, modo) { // modo: nada (todo), 'nombre' (sin mirar el pasillo) o 'exacto' (además, sin perdonar erratas)
  const soloNombre = !!modo, k = txt + '|' + (modo || ''); if (memoria.has(k)) return memoria.get(k); let q = partes(txt); if (!q.length) q = norm(txt).split(' ').filter(Boolean).map(raiz); if (!q.length) return [];
  const pasa = flojo => { const r = []; for (const e of indice) { let s = 0; for (const w of q) { let b = 0; for (let i = 0; i < e.w.length; i++) { const v = e.w[i] === w ? 14 : w.length > 2 && e.w[i].startsWith(w) ? 6 : 0; if (v) b = Math.max(b, v + (i === 0 ? 6 : i === 1 ? 2 : 0)); }
    if (!b && !soloNombre && e.c.has(w)) b = 3; if (!b && flojo && w.length > 3 && e.w.some(x => x.length > 3 && cerca(x, w, w.length > 7 ? 2 : 1))) b = 4; if (!b) { s = -1; break; } s += b; } if (s > 0) r.push([s - e.w.length * 0.2 - (e.p.t ? 5 : 0), e.p]); } return r; };
  let r = pasa(false); if (!r.length && modo !== 'exacto') r = pasa(true); r = r.sort((a, b) => b[0] - a[0] || a[1].p - b[1].p).map(x => x[1]);
  const d = !modo && por.get(L.directo(txt)); if (d) r = [d, ...r.filter(x => x !== d)]; memoria.set(k, r); return r;
}

// ---------- balda de productos ----------
function encaja(p) { // la foto se escala por el tamaño real del envase y se apoya en la balda
  const [x, y, w, h] = p.m.map(v => v / 1000), [W, H] = p.wh, alto = +p.o.slice(1).split(',')[0], k = 0.66 + 0.34 * Math.min(1, Math.max(0, (alto - 70) / 230)), s = Math.min(0.8 / (w * W), 0.97 * k / (h * H), 1 / 330);
  return `width:${(s * W * 100).toFixed(1)}%;left:${(50 - s * W * (x + w / 2) * 100).toFixed(1)}%;bottom:${(-s * H * (1 - y - h) * 100).toFixed(1)}%`;
}
const controles = (p, c = '') => p.t ? '' : `<div class="mm ${c}" role="group" aria-label="${esc(p.n)}" data-mm="${p.id}"><button type="button" class="me" aria-label="Quitar uno">${svg('menos')}</button><output>0</output><button type="button" class="ma" aria-label="Echar uno al carro">${svg('mas')}</button></div>`;
const tarjeta = (p, i = 9, h = 'h3') => `<li class="pr"><div class="pr-f"><a href="${url(p)}" tabindex="-1" aria-hidden="true"><img src="${foto(p.id)}" alt="" width="${p.wh[0]}" height="${p.wh[1]}" style="${encaja(p)}" ${i > 5 ? 'loading="lazy"' : ''} decoding="async"></a></div><div class="et">${precio(p.p, 'eti')}${controles(p)}</div><${h} class="pr-n"><a href="${url(p)}">${esc(p.n)}</a></${h}><p class="me-d">${p.t ? 'Solo en la tienda' : medida(p) + (p.f ? ', ya fría' : '')}</p></li>`;
const balda = (l, h) => `<ul class="balda">${l.map((p, i) => tarjeta(p, i, h)).join('')}</ul>`;
const ids = l => l.map(i => por.get(i)).filter(Boolean);
function pintaCarro() {
  for (const e of $$('[data-mm]')) { const q = carro.get(+e.dataset.mm) || 0; e.classList.toggle('con', q > 0); $('output', e).textContent = q; }
  const n = piezas(), s = suma(); for (const e of $$('[data-carro]')) { $('b', e).textContent = eur(s); const c = $('.num', e); c.textContent = n; c.hidden = !n; e.setAttribute('aria-label', n ? `Tu carro: ${pl(n, 'producto', 'productos')}, ${eur(s)}` : 'Tu carro está vacío'); }
}
document.addEventListener('click', e => { const b = e.target.closest('[data-mm] button'); if (!b) return; const g = b.closest('[data-mm]'), id = +g.dataset.mm, q = carro.get(id) || 0; pon(id, q + (b.classList.contains('ma') ? 1 : -1), { de: g.closest('.pr,.sg,.ficha,.pa-f')?.querySelector('img') }); if (!b.offsetParent) $('.ma', g)?.focus(); });

// ---------- ticket ----------
const linea = (l, editar) => `<li data-l="${l.id}"><a href="${url(l)}">${esc(l.n)}</a>${editar ? controles(l, 'fila') : `<span class="tk-q">${l.q > 1 ? l.q + ' ×' : ''}</span>`}<span class="tk-p">${(l.p * l.q).toFixed(2).replace('.', ',')}</span></li>`;
const cabTicket = () => { const f = new Date(); return `<div class="tk-c"><strong>Más Descuento</strong><span>${T.dir}<br>Talavera de la Reina</span><span>${f.toLocaleDateString('es-ES', { timeZone: 'Europe/Madrid' })} ${f.toLocaleTimeString('es-ES', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit' })}</span></div>`; };
function ticketVivo(caja, { envio = true, boton = true } = {}) { // el del catálogo y el del pedido
  const pinta = () => { const s = suma(), v = !carro.size; const baja = caja.querySelector('ol')?.scrollTop || 0;
    caja.innerHTML = `<div class="ticket">${cabTicket()}${v ? '<p class="tk-v">Tu carro está vacío. Lo que eches irá saliendo aquí.</p>' : `<ol tabindex="0" aria-label="Productos del carro">${lineas().map(l => linea(l, true)).join('')}</ol>`}<dl><div><dt>${pl(piezas(), 'producto', 'productos')}</dt><dd>${eur(s)}</dd></div>${envio && !v ? `<div><dt>A casa en Talavera</dt><dd>${eur(T.envio)}</dd></div>` : ''}<div class="tk-t"><dt>Total</dt><dd>${eur(v ? 0 : s + (envio ? T.envio : 0))}</dd></div></dl>${v || !boton ? '' : '<a class="bt" href="cesta.html">Terminar el pedido</a>'}</div>`; const o = caja.querySelector('ol'); if (o) o.scrollTop = baja; pintaCarro(); };
  pinta(); avisa.push(pinta);
}

// ---------- cabecera, pasillos, pie ----------
const rejaPasillos = () => `<ul class="pasillos">${T.pasillos.map(([s, n], i) => `<li><a href="tienda.html?c=${s}"><img src="img/f/${s}.webp" alt="" width="380" height="260" ${i > 8 ? 'loading="lazy"' : ''}><span>${n}</span></a></li>`).join('')}</ul>`;
function cabecera() {
  const e = estado();
  $('#cab').innerHTML = `<div class="tira"><div class="cont"><p><span class="so-o">${abre(e)}</span><span class="so-m">${abreCorto(e)}</span></p><p class="so-o">Te lo llevamos a casa en Talavera en ${T.minutos} minutos por ${eur(T.envio)}</p><p><a href="${T.telHref}">${svg('tel')}<span class="so-o">Pedidos por teléfono:</span> ${T.tel}</a></p></div></div>
  <header class="cab"><div class="cont"><a class="logo" href="index.html"><img src="img/logo-blanco.png" alt="Más Descuento, ir a la portada" width="200" height="199"></a>
  <form class="busca" role="search" action="tienda.html"><label class="v" for="q">Buscar productos</label><input id="q" name="q" type="search" placeholder="Busca leche, arepas, detergente…" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="sug" aria-autocomplete="list" value="${esc(pagina === 'tienda' ? qs.get('q') || '' : '')}"><button aria-label="Buscar">${svg('lupa')}</button><div id="sug" class="sug" hidden></div></form>
  <button type="button" class="b-lista so-o" data-lista>${svg('lista')}Hacer la lista</button>
  <a class="b-carro so-o" href="cesta.html" data-carro>${svg('carro')}<span class="num" hidden></span><b></b></a></div></header>
  <nav class="menu so-o" aria-label="Secciones"><div class="cont"><button type="button" data-pasillos aria-expanded="false" aria-controls="pas">${svg('baldas')}Pasillos</button><ul>${T.menu.map(([t, q]) => `<li><a href="tienda.html?${q}"${pagina === 'tienda' && location.search === '?' + q ? ' aria-current="page"' : ''}>${t}</a></li>`).join('')}</ul></div></nav>`;
  $('#pie').innerHTML = `<footer class="pie"><div class="cont"><div class="pie-1"><img src="img/logo-blanco.png" alt="Más Descuento" width="200" height="199" loading="lazy"><p>Supermercado en la ${T.dir}, Talavera de la Reina. Abierto los 7 días de la semana.</p></div>
  <div><h2>Comprar</h2><ul>${[['Todos los pasillos', 'tienda.html'], ['A 1 € o menos', 'tienda.html?f=euro'], ['Productos latinos', 'tienda.html?c=productos-latinos'], ['Marca ifa', 'tienda.html?f=ifa']].map(([t, h]) => `<li><a href="${h}">${t}</a></li>`).join('')}</ul></div>
  <div><h2>Ayuda</h2><ul><li><a href="info.html?p=envios">Envíos y devoluciones</a></li><li><a href="info.html?p=pago">Formas de pago</a></li><li><a href="info.html?p=contacto">Contacto y horario</a></li>${T.legal.map(([t, h]) => `<li><a href="${h}" target="_blank" rel="noopener">${t}</a></li>`).join('')}</ul></div>
  <div><h2>Contacto</h2><ul><li><a href="${T.telHref}">${T.tel}</a></li><li><a href="mailto:${T.mail}">${T.mail}</a></li><li><a href="${T.facebook}" target="_blank" rel="noopener">Facebook</a></li><li><a href="${T.instagram}" target="_blank" rel="noopener">Instagram</a></li></ul></div></div></footer>`;
  document.body.insertAdjacentHTML('beforeend', `<nav class="abajo" aria-label="Accesos"><a href="index.html"${pagina === 'inicio' ? ' aria-current="page"' : ''}>${svg('casa')}Inicio</a><button type="button" data-pasillos aria-expanded="false" aria-controls="pas">${svg('baldas')}Pasillos</button><button type="button" data-lista>${svg('lista')}Lista</button><a href="cesta.html" data-carro${pagina === 'cesta' ? ' aria-current="page"' : ''}><span class="ic">${svg('carro')}<span class="num" hidden></span></span><b></b></a></nav>
  <dialog id="pas" class="hoja" aria-labelledby="pas-t"><div class="hoja-c"><h2 id="pas-t">Pasillos</h2><button type="button" class="cerrar" aria-label="Cerrar">${svg('x')}</button></div>${rejaPasillos()}</dialog>
  <dialog id="lista" class="hoja hoja-l" aria-labelledby="lis-t"><div class="hoja-c"><h2 id="lis-t">La lista de la compra</h2><button type="button" class="cerrar" aria-label="Cerrar">${svg('x')}</button></div><div class="lis"></div></dialog><div id="aviso" class="aviso" role="status" aria-live="polite"></div>`);
  document.addEventListener('click', ev => { const t = ev.target; if (t.closest('[data-pasillos]')) $('#pas').showModal(); if (t.closest('[data-lista]')) abreLista(); if (t.closest('.cerrar')) t.closest('dialog').close(); if (t.tagName === 'DIALOG') t.close(); });
  for (const d of $$('dialog')) { d.addEventListener('close', () => { document.documentElement.classList.remove('con-hoja'); $$('[data-pasillos]').forEach(b => b.setAttribute('aria-expanded', 'false')); }); new MutationObserver(() => { if (d.open) { document.documentElement.classList.add('con-hoja'); if (d.id === 'pas') $$('[data-pasillos]').forEach(b => b.setAttribute('aria-expanded', 'true')); } }).observe(d, { attributes: true, attributeFilter: ['open'] }); }
  sugerencias();
}
function sugerencias() {
  const q = $('#q'), s = $('#sug'); let sel = -1; const cierra = () => { s.hidden = true; q.setAttribute('aria-expanded', 'false'); q.removeAttribute('aria-activedescendant'); sel = -1; };
  const pinta = () => { const t = q.value.trim(); if (t.length < 2) return cierra(); const r = buscar(t).filter(p => !p.t), ws = partes(t), cs = [...new Map(window.CATS.filter(c => ws.length && ws.every(w => partes(c.n).some(x => x.startsWith(w)))).map(c => [c.n, c])).values()].slice(0, 2);
    s.innerHTML = r.length || cs.length ? `${cs.map(c => `<a class="sg-c" href="tienda.html?c=${c.s}">Pasillo: ${esc(c.n)}</a>`).join('')}${r.slice(0, 6).map((p, i) => `<div class="sg" id="sg${i}"><a href="${url(p)}"><img src="${foto(p.id)}" alt="" width="48" height="48"><span>${esc(p.n)}<small>${medida(p)}</small></span>${precio(p.p, 'eti')}</a>${controles(p, 'fila')}</div>`).join('')}${r.length > 6 ? `<a class="sg-t" href="tienda.html?q=${encodeURIComponent(t)}">Ver los ${r.length} resultados</a>` : ''}` : `<p class="sg-n">No tenemos nada con «${esc(t)}». Prueba con otra palabra o llama al ${T.tel}.</p>`;
    s.hidden = false; q.setAttribute('aria-expanded', 'true'); sel = -1; pintaCarro(); };
  q.addEventListener('input', pinta); q.addEventListener('focus', () => { if (q.value.trim() && pagina !== 'tienda') pinta(); });
  q.addEventListener('keydown', e => { const f = $$('.sg>a', s); if (e.key === 'Escape') cierra(); if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && f.length && !s.hidden) { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + f.length) % f.length; $$('.sg', s).forEach((x, i) => x.classList.toggle('sel', i === sel)); q.setAttribute('aria-activedescendant', 'sg' + sel); } if (e.key === 'Enter' && sel >= 0 && f[sel]) { e.preventDefault(); location.href = f[sel].href; } });
  document.addEventListener('pointerdown', e => { if (!e.target.closest('.busca')) cierra(); });
}

// ---------- lista de la compra ----------
let ultima = null; // lo último que se ha escrito, para poder cambiar algo después
function echaLista(texto) {
  const r = L.lee(texto, buscar, por); if (!r.length) return null; const copia = new Map(carro); for (const x of r) if (x.id) carro.set(x.id, Math.min(99, (carro.get(x.id) || 0) + x.q)); ultima = { r, copia, texto }; cambia({ lista: true }); return ultima;
}
const resumen = u => { const si = u.r.filter(x => x.id), no = u.r.filter(x => !x.id), s = si.reduce((a, x) => a + por.get(x.id).p * x.q, 0); return `${si.length ? `${si.length === 1 ? 'Echado al carro 1 producto' : `Echados al carro ${si.length} productos`}: ${eur(s)}.` : ''}${no.length ? ` No encuentro ${no.map(x => `«${esc(x.txt)}»`).join(', ')}.` : ''}`; };
function filasLista() { return `<p class="lis-r">${resumen(ultima)}</p><ul class="lis-f">${ultima.r.map((x, i) => x.id ? `<li><img src="${foto(x.id)}" alt="" width="56" height="56"><div><label for="ca${i}">${esc(x.txt)}</label><select id="ca${i}" data-i="${i}">${x.alt.map(id => `<option value="${id}"${id === x.id ? ' selected' : ''}>${esc(por.get(id).n)}, ${eur(por.get(id).p)}</option>`).join('')}</select></div>${controles(por.get(x.id), 'fila')}</li>` : '').join('')}</ul>`; }
function abreLista() {
  const d = $('#lista'), c = $('.lis', d);
  const pinta = () => { c.innerHTML = `<form class="lis-w"><label for="lt">Escribe lo que necesitas, separado por comas o uno en cada línea</label><textarea id="lt" rows="3" placeholder="2 leches, pan, docena de huevos, 1 kg de tomates, detergente"></textarea><button class="bt">Echar al carro</button></form>${ultima ? filasLista() + `<div class="lis-p"><button type="button" class="bt li" data-des>Deshacer</button><a class="bt" href="cesta.html">Ver el carro, ${eur(suma())}</a></div>` : ''}`; pintaCarro(); };
  pinta(); if (!d.open) d.showModal(); if (!ultima) $('#lt').focus();
  c.onsubmit = e => { e.preventDefault(); const t = $('#lt').value.trim(); if (!t) return $('#lt').focus(); echaLista(t); pinta(); };
  c.onchange = e => { const s = e.target.closest('select'); if (!s) return; const x = ultima.r[s.dataset.i], q = carro.get(x.id) || x.q, n = +s.value; carro.delete(x.id); carro.set(n, (carro.get(n) || 0) + q); x.id = n; cambia({}); const y = s.id; pinta(); $('#' + y)?.focus(); };
  c.onclick = e => { if (e.target.closest('[data-des]')) { carro = ultima.copia; ultima = null; cambia({}); pinta(); } };
}

// ---------- portada ----------
const sec = (t, cuerpo, { mas, c = '', id = '' } = {}) => `<section class="sec ${c}"${id ? ` id="${id}"` : ''}><div class="cont"><div class="sec-t"><h2>${t}</h2>${mas ? `<a href="${mas[1]}">${mas[0]}</a>` : ''}</div>${cuerpo}</div></section>`;
function inicio() {
  const euro = P.filter(p => p.p <= 1 && !p.t), frias = P.filter(p => p.f), variado = ids(T.frias).filter(p => p.f);
  const hoy = horas(new Date()), fin = esFin(hoy);
  $('#main').innerHTML = `<section class="hero"><div class="cont"><div class="h-t"><h1><span data-h>Este carro lleno cuesta</span> <span class="cartel" data-total></span></h1><p class="h-p" data-hp></p><div class="h-b" data-hb></div></div>
  <div class="h-c"><div class="tresd"><canvas role="img" aria-label="Carro de la compra en 3D con los productos de la lista"></canvas><img class="tresd-f" src="img/carro.webp" alt="" width="900" height="900" hidden></div></div>
  <form class="h-l"><label for="hl">Escribe tu lista y te llenamos el carro</label><textarea id="hl" rows="2" placeholder="2 leches, pan, huevos, tomates, detergente"></textarea><button class="bt">Echar al carro</button><p class="h-lr" role="status"></p></form>
  <details class="h-k"><summary>Ver el ticket</summary><div class="ticket">${cabTicket()}<ol tabindex="0" aria-label="Productos del carro"></ol><dl><div class="tk-t"><dt>Total</dt><dd data-tt></dd></div></dl></div></details></div></section>
  ${sec('Pasillos', rejaPasillos(), { mas: [`Ver los ${P.length.toLocaleString('es-ES')} productos`, 'tienda.html'] })}
  ${sec(`Todo esto, a ${precio(1, 'eti').replace('<sup>,00</sup>', '')} o menos`, balda(ids(T.euro).filter(p => p.p <= 1)), { mas: [`Ver los ${euro.length}`, 'tienda.html?f=euro'], c: 'eu' })}
  ${sec('Bebidas que te llegan ya frías', balda(variado.slice(0, 12)), { mas: [`Ver las ${frias.length}`, 'tienda.html?f=fria'], c: 'fr' })}
  ${sec('Compras ya hechas', `<ul class="hechas">${T.hechas.map((h, i) => { const l = h.items.filter(([id]) => por.has(id)), n = l.reduce((a, x) => a + x[1], 0); return `<li><div><h3>${h.t}</h3><p>${l.map(([id, q]) => (q > 1 ? q + ' × ' : '') + esc(por.get(id).n.replace(/\s\d.*$/, ''))).join(', ')}</p></div><div class="he-f">${l.map(([id]) => `<a href="${url(por.get(id))}" tabindex="-1" aria-hidden="true"><img src="${foto(id)}" alt="" width="90" height="90" loading="lazy"></a>`).join('')}</div><div class="he-p">${precio(l.reduce((a, [id, q]) => a + por.get(id).p * q, 0), 'eti')}<button type="button" class="bt" data-he="${i}">Echar los ${n} al carro</button></div></li>`; }).join('')}</ul>`)}
  ${sec('Productos latinos', balda(ids(T.latinos).slice(0, 12)), { mas: [`Ver los ${P.filter(p => p.c.includes('productos-latinos')).length}`, 'tienda.html?c=productos-latinos'] })}
  <section class="sec tienda" id="tienda"><div class="cont"><div class="ti-d"><h2>Estamos en la ${T.dir}</h2><p>${T.ciudad}</p>
  <table class="hor"><caption class="v">Horario de la tienda</caption><tbody><tr${fin ? '' : ' class="hoy"'}><th scope="row">De lunes a jueves</th><td>${T.horario.lab.map(x => x.map(aMin).map(aHora).join(' a ')).join(' y ')}</td></tr><tr${fin ? ' class="hoy"' : ''}><th scope="row">Viernes, sábados, domingos y festivos</th><td>${T.horario.fin.map(x => x.map(aMin).map(aHora).join(' a ')).join(' y ')}</td></tr></tbody></table><p class="ti-e">${abre(estado())}.</p>
  <div class="ti-b"><a class="bt" href="${T.mapa}" target="_blank" rel="noopener">Cómo llegar</a><a class="bt li" href="${T.telHref}">Llamar al ${T.tel}</a></div><h3>También en la tienda</h3><ul class="ti-s">${T.servicios.map(s => `<li>${s}</li>`).join('')}</ul></div>
  <div class="ti-c"><h3>Super Combos, solo comprando en la tienda</h3><div>${[[20522, 'Super Combo de pan de leña, Coca Cola de 2 litros y fabada asturiana ifa'], [17687, 'Super Combo de detergente, suavizante y papel higiénico']].map(([id, a]) => `<img src="img/combo-${id}.webp" alt="${a}, por ${eur(por.get(id).p)}" width="620" height="1102" loading="lazy">`).join('')}</div></div></div></section>`;
  $('#main').addEventListener('click', e => { const b = e.target.closest('[data-he]'); if (b) { const h = T.hechas[b.dataset.he]; echa(h.items, `${h.t}: ya está en el carro.`); } });
  portada3d();
}
function portada3d() { // título, ticket y carro 3D van a la vez: cada producto que cae suma en la cuenta
  const H = $('.hero'), total = $('[data-total]'), tt = $('[data-tt]'), ol = $('.h-k ol'), hp = $('[data-hp]'), hb = $('[data-hb]'), hh = $('[data-h]'), det = $('.h-k'), caja = $('.tresd'); let ifa = false, c3 = null, turno = 0;
  const ancho = matchMedia('(min-width:1180px)'), abreTk = () => { det.open = ancho.matches; }; abreTk(); ancho.addEventListener('change', abreTk);
  const ej = () => new Map(T.ejemplo.map(i => [ifa && T.ifa[i] || i, 1])), que = () => carro.size ? carro : ej();
  const cifra = n => { total.innerHTML = precio(n); tt.textContent = eur(n); };
  const textos = () => { const m = que(), s = suma(m), n = piezas(m), mio = !!carro.size, r = rebajas(m), a = r.reduce((x, y) => x + y.a, 0); hh.textContent = mio ? 'Tu carro va por' : 'Este carro lleno cuesta';
    hp.textContent = mio ? `${pl(n, 'producto', 'productos')}. Si te lo llevamos a casa en Talavera, ${eur(s + T.envio)}.` : `${n} productos de nuestras baldas. En Talavera te lo llevamos a casa por ${eur(T.envio)} más.`;
    hb.innerHTML = `${mio ? '<a class="bt am" href="cesta.html">Terminar el pedido</a>' : '<button type="button" class="bt am" data-coge>Echar todo a mi carro</button>'}${a > 0.004 ? `<button type="button" class="bt cl" data-ifa>Cambiarlo a marca ifa: ${eur(s - a)}</button>` : !mio && ifa ? `<button type="button" class="bt cl" data-ifa>Volver a las marcas: ${eur(suma(new Map(T.ejemplo.map(i => [i, 1]))))}</button>` : ''}`; };
  async function llena() {
    const yo = ++turno, m = que(), ls = lineas(m), antes = new Set($$('li', ol).map(l => +l.dataset.l)); textos();
    for (const l of $$('li', ol)) if (!m.has(+l.dataset.l)) l.remove(); const mio = carro.size > 0;
    const pinta = l => { const v = ol.querySelector(`[data-l="${l.id}"]`), h = linea(l, mio); if (v) v.outerHTML = h; else { ol.insertAdjacentHTML('beforeend', h); if (!quieto) ol.lastElementChild.classList.add('sale'); ol.scrollTop = 1e6; } };
    for (const l of ls) if (antes.has(l.id)) pinta(l); const nuevas = ls.filter(l => !antes.has(l.id)); let va = suma(new Map(ls.filter(l => antes.has(l.id)).map(l => [l.id, l.q])));
    const fin = () => { for (const l of ls) pinta(l); cifra(suma(m)); pintaCarro(); };
    if (!c3 || quieto) { fin(); c3?.pon(ls, { rapido: true }); return; }
    cifra(va); const vistas = new Set(); await c3.pon(ls, { ritmo: ls.length > 8 ? 120 : 170, toca: l => { if (yo !== turno || vistas.has(l.id)) return; vistas.add(l.id); if (nuevas.some(x => x.id === l.id)) { pinta(l); va = Math.round((va + l.p * l.q) * 100) / 100; cifra(va); } } });
    if (yo === turno) setTimeout(() => { if (yo === turno) fin(); }, 700 + nuevas.length * 180);
  }
  hb.addEventListener('click', e => { if (e.target.closest('[data-coge]')) { const m = ej(); carro = new Map(m); cambia({}); di('El carro ya es tuyo. Quita o añade lo que quieras.'); } if (e.target.closest('[data-ifa]')) { if (carro.size) { const r = rebajas(); trueque(T.ifa); di(`Cambiado a marca ifa: ahorras ${eur(r.reduce((x, y) => x + y.a, 0))}.`); } else { ifa = !ifa; llena(); } $('[data-ifa],[data-coge],a', hb)?.focus(); } });
  const f = $('.h-l'), ta = $('#hl'), envia = () => { const t = ta.value.trim(); if (!t) return ta.focus(); const u = echaLista(t); if (!u) return; $('.h-lr').innerHTML = `${resumen(u)} <button type="button" data-lista>Cambiar algún producto</button>`; ta.value = ''; if (!ancho.matches) caja.scrollIntoView({ block: 'center', behavior: quieto ? 'auto' : 'smooth' }); };
  f.addEventListener('submit', e => { e.preventDefault(); envia(); }); ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); envia(); } });
  avisa.push(() => { if (carro.size) ifa = false; llena(); }); cifra(0); textos();
  const repuesto = () => { $('.tresd-f').hidden = false; $('canvas', caja).hidden = true; llena(); };
  const plazo = setTimeout(() => { if (!c3) { cifra(suma(que())); } }, 2500);
  import('./carro3d.js?v=2').then(m => m.crearCarro(caja, { fondo: '#ff5f01' })).then(c => { clearTimeout(plazo); c3 = c; window.__carro = c; llena(); }).catch(e => { console.warn('Sin 3D:', e.message); repuesto(); });
}

// ---------- catálogo ----------
const FILTROS = { euro: ['A 1 € o menos', p => p.p <= 1], fria: ['Ya fría', p => p.f], ifa: ['Marca ifa', p => p.b === 'ifa' || /\bifa\b/i.test(p.n)] };
const ORDEN = { '': 'Orden de la tienda', kilo: 'Más barato por kilo o litro', precio: 'Precio, de menos a más', caro: 'Precio, de más a menos', az: 'De la A a la Z' };
function tienda() {
  const s = { c: qs.get('c') || '', q: (qs.get('q') || '').trim(), f: new Set((qs.get('f') || '').split(',').filter(x => FILTROS[x])), o: qs.get('o') || '', m: qs.get('m') || '' }; let ve = 48; const c = cat.get(s.c); if (!c) s.c = '';
  const raizC = c ? c.pa || c.s : '', hijas = x => window.CATS.filter(k => k.pa === x), base = s.q ? buscar(s.q) : P.filter(p => !s.c || p.c.includes(s.c)), solo = !s.c && !s.q && s.f.size === 1 ? [...s.f][0] : '';
  const titulo = s.q ? `«${s.q}»` : c ? (c.pa ? c.n : corto.get(c.s) || c.n) : solo ? { euro: 'A 1 € o menos', fria: 'Bebidas ya frías', ifa: 'Marca ifa' }[solo] : 'Todos los productos'; document.title = `${titulo} | Más Descuento`;
  const marcas = Object.entries(base.reduce((a, p) => { if (p.b) a[p.b] = (a[p.b] || 0) + 1; return a; }, {})).filter(x => x[1] > 1).sort((a, b) => b[1] - a[1]).slice(0, 30).sort((a, b) => a[0].localeCompare(b[0], 'es'));
  $('#main').innerHTML = `<div class="cont cat"><nav class="ca-l" aria-label="Pasillos"><ul>${T.pasillos.map(([k, n]) => `<li><a href="tienda.html?c=${k}"${k === s.c ? ' aria-current="page"' : ''}${k === raizC ? ' class="ab"' : ''}>${n}</a>${k === raizC && hijas(k).length ? `<ul>${hijas(k).map(h => `<li><a href="tienda.html?c=${h.s}"${h.s === s.c ? ' aria-current="page"' : ''}>${esc(h.n)}</a></li>`).join('')}</ul>` : ''}</li>`).join('')}</ul></nav>
  <div class="ca-c"><div class="ca-t"><h1>${esc(titulo)}</h1><p data-n role="status"></p></div>${raizC && hijas(raizC).length ? `<ul class="subs">${[[raizC, 'Todo'], ...hijas(raizC).map(h => [h.s, h.n])].map(([k, n]) => `<li><a href="tienda.html?c=${k}"${k === s.c ? ' aria-current="page"' : ''}>${esc(n)}</a></li>`).join('')}</ul>` : ''}
  <div class="ca-f"><fieldset><legend class="v">Filtrar</legend>${Object.entries(FILTROS).map(([k, [n, f]]) => { const h = base.filter(f).length; return h || s.f.has(k) ? `<label class="fi"><input type="checkbox" value="${k}"${s.f.has(k) ? ' checked' : ''}><span>${n}</span></label>` : ''; }).join('')}</fieldset>${marcas.length > 1 ? `<label class="se"><span class="v">Marca</span><select data-m><option value="">Todas las marcas</option>${marcas.map(([m]) => `<option${m === s.m ? ' selected' : ''}>${esc(m)}</option>`).join('')}</select></label>` : ''}<label class="se"><span class="v">Ordenar</span><select data-o>${Object.entries(ORDEN).map(([k, n]) => `<option value="${k}"${k === s.o ? ' selected' : ''}>${s.q && !k ? 'Lo más parecido' : n}</option>`).join('')}</select></label></div><div data-r></div></div><aside class="ca-k" aria-label="Tu carro"></aside></div>`;
  const pinta = () => { let r = base.filter(p => [...s.f].every(f => FILTROS[f][1](p)) && (!s.m || p.b === s.m)); const n = r.length; if (s.o === 'kilo') r = r.slice().sort((a, b) => (a.u ? (a.u[1] === 'kg' || a.u[1] === 'L' ? 0 : 1e4) + a.u[0] : 1e6) - (b.u ? (b.u[1] === 'kg' || b.u[1] === 'L' ? 0 : 1e4) + b.u[0] : 1e6)); else if (s.o === 'precio') r = r.slice().sort((a, b) => a.p - b.p); else if (s.o === 'caro') r = r.slice().sort((a, b) => b.p - a.p); else if (s.o === 'az') r = r.slice().sort((a, b) => a.n.localeCompare(b.n, 'es')); else if (!s.q) r = r.slice().sort((a, b) => a.ord - b.ord);
    $('[data-n]').textContent = pl(n, 'producto', 'productos'); $('[data-r]').innerHTML = n ? balda(r.slice(0, ve), 'h2') + (n > ve ? `<div class="mas-p"><p>Has visto ${ve} de ${n}</p><button type="button" class="bt li">Ver ${Math.min(48, n - ve)} más</button></div>` : '') : `<div class="nada"><p>${s.q ? `No encontramos nada con «${esc(s.q)}».` : 'No hay productos con esos filtros.'} Prueba con otra palabra, mira los pasillos o llámanos al <a href="${T.telHref}">${T.tel}</a> y lo buscamos.</p><button type="button" class="bt" data-pasillos>Ver los pasillos</button></div>`; pintaCarro(); };
  const guarda = () => { const u = new URLSearchParams(); if (s.c) u.set('c', s.c); if (s.q) u.set('q', s.q); if (s.f.size) u.set('f', [...s.f]); if (s.m) u.set('m', s.m); if (s.o) u.set('o', s.o); history.replaceState(null, '', 'tienda.html' + (u.size ? '?' + u.toString().replace(/%2C/g, ',') : '')); };
  $('.ca-f').addEventListener('change', e => { const t = e.target; if (t.type === 'checkbox') t.checked ? s.f.add(t.value) : s.f.delete(t.value); else if ('m' in t.dataset) s.m = t.value; else s.o = t.value; ve = 48; guarda(); pinta(); });
  $('[data-r]').addEventListener('click', e => { if (e.target.closest('.mas-p button')) { const d = ve; ve += 48; pinta(); $$('.pr-n a')[d]?.focus({ preventScroll: true }); } });
  pinta(); ticketVivo($('.ca-k')); const act = $('.subs [aria-current]'); if (act) act.parentElement.parentElement.scrollLeft = act.offsetLeft - 60;
}

// ---------- ficha ----------
function producto() {
  const k = qs.get('p') || '', p = P.find(x => x.s === k) || por.get(+k); if (!p) { $('#main').innerHTML = `<div class="cont nada"><h1>Ese producto ya no está</h1><p>Búscalo por el nombre o mira en los pasillos.</p><button type="button" class="bt" data-pasillos>Ver los pasillos</button></div>`; return; }
  document.title = `${p.n}, ${eur(p.p)} | Más Descuento`; const hoja = p.c.slice().sort((a, b) => L.cuenta(a) - L.cuenta(b))[0], ch = cat.get(hoja), pa = ch?.pa && cat.get(ch.pa);
  const grupo = P.filter(x => x.c.includes(hoja) && !x.t), w1 = partes(p.n)[0], mismos = p.u ? grupo.filter(x => x.id !== p.id && x.u && x.u[1] === p.u[1] && partes(x.n).includes(w1)) : [];
  const eq = T.ifa[p.id] && por.get(T.ifa[p.id]); if (eq?.u && p.u && eq.u[1] === p.u[1] && !mismos.includes(eq)) mismos.push(eq);
  const cerc = mismos.sort((a, b) => a.u[0] - b.u[0]), comp = cerc.length > 1 ? [p, ...cerc.slice(0, 5)].sort((a, b) => a.u[0] - b.u[0]) : [], uso = new Set(comp.map(x => x.id)), otros = grupo.filter(x => !uso.has(x.id) && x.id !== p.id).sort((a, b) => a.ord - b.ord).slice(0, 6), mx = comp.length ? Math.max(...comp.map(x => x.u[0])) : 1, o = T.ifa[p.id] && por.get(T.ifa[p.id]);
  $('#main').innerHTML = `<div class="cont"><nav class="migas" aria-label="Estás en"><ol><li><a href="tienda.html">Pasillos</a></li>${pa ? `<li><a href="tienda.html?c=${pa.s}">${esc(corto.get(pa.s) || pa.n)}</a></li>` : ''}${ch ? `<li><a href="tienda.html?c=${ch.s}">${esc(ch.n)}</a></li>` : ''}</ol></nav>
  <article class="ficha"><div class="fi-f"><img src="${foto(p.id)}" alt="${esc(p.n)}" width="${p.wh[0]}" height="${p.wh[1]}"></div><div class="fi-d"><h1>${esc(p.n)}</h1><div class="fi-p">${precio(p.p, 'eti gr')}<p>${medida(p)}${p.u ? '<br>' : ''}IVA incluido</p></div>
  ${p.t ? '<p class="fi-t">Esta oferta solo vale comprando en la tienda.</p>' : `<div class="fi-a">${controles(p, 'fila gr')}<button type="button" class="bt" data-echa>Echar al carro</button></div>${o && o.p < p.p ? `<p class="fi-o"><img src="${foto(o.id)}" alt="" width="56" height="56"><span>En marca ifa: <a href="${url(o)}">${esc(o.n)}</a>, ${eur(o.p)}. Ahorras ${eur(p.p - o.p)}.</span></p>` : ''}`}
  <ul class="fi-e"><li>${svg('moto')}<span><b>En Talavera, ${llegada()}.</b> El envío son ${eur(T.envio)}.${p.f ? ' Te llega ya fría.' : ''}</span></li><li>${svg('carro')}<span>Al resto de la península, por mensajería en 24 a 72 horas laborables.</span></li><li>${svg('tel')}<span>También por teléfono: <a href="${T.telHref}">${T.tel}</a>.</span></li></ul></div></article>
  ${comp.length ? `<section class="comp"><h2>¿Cuál sale mejor ${p.u[1] === 'kg' ? 'por kilo' : p.u[1] === 'L' ? 'por litro' : p.u[1] === 'm' ? 'por metro' : 'por unidad'}?</h2><ol>${comp.map(x => `<li${x.id === p.id ? ' class="este"' : ''}><img src="${foto(x.id)}" alt="" width="56" height="56" loading="lazy"><div><a href="${url(x)}">${esc(x.n)}</a>${x.id === p.id ? '<small>El que estás viendo</small>' : ''}<span class="bar" style="--w:${Math.max(4, x.u[0] / mx * 100).toFixed(0)}%"></span></div><b>${medida(x)}</b><span class="co-p">${eur(x.p)}</span>${controles(x, 'fila')}</li>`).join('')}</ol></section>` : ''}
  ${otros.length ? `<section class="rel"><h2>Más de ${esc(ch?.n || 'este pasillo')}</h2>${balda(otros)}</section>` : ''}</div>`;
  const b = $('[data-echa]'), pb = () => { if (b) b.hidden = carro.has(p.id); $('.fi-a .mm')?.classList.toggle('oculto', !carro.has(p.id)); }; b?.addEventListener('click', () => { pon(p.id, 1, { de: $('.fi-f img') }); $('.fi-a .ma').focus(); }); avisa.push(pb); pb();
}

// ---------- carro y pedido ----------
function cesta() {
  const M = $('#main'); document.title = 'Tu carro | Más Descuento'; const porPasillo = m => { const g = new Map(T.pasillos.map(([s, n]) => [s, { n, l: [] }])); for (const l of lineas(m)) (g.get(l.c.find(s => g.has(s))) || g.get('otros')).l.push(l); return [...g.values()].filter(x => x.l.length); };
  const huecos = () => { const r = [['ya', `Lo antes posible: ${llegada()}`]], ahora = new Date(); for (let d = 0; d < 2; d++) { const h = horas(new Date(+ahora + d * 864e5)); for (const [a, b] of tramos(h)) for (let m = aMin(a) + 30; m <= aMin(b); m += 60) if (d || m > h.min + 45) r.push([`${d}-${m}`, `${d ? 'Mañana' : 'Hoy'}, de ${aHora(m)} a ${aHora(Math.min(m + 60, aMin(b) + 30))}`]); } return r; };
  M.innerHTML = `<div class="cont ped"><div class="pe-i"><h1>Tu carro</h1><div data-p></div><form class="pe-f" novalidate><h2>Cómo te lo llevamos</h2>
  <fieldset class="op"><legend class="v">Dónde</legend><label><input type="radio" name="donde" value="talavera" checked><span><b>A casa en Talavera de la Reina</b>Área urbana, en ${T.minutos} minutos, ${eur(T.envio)}</span></label><label><input type="radio" name="donde" value="fuera"><span><b>Al resto de la península</b>GLS, Envialia o Seur, de 24 a 72 horas laborables</span></label></fieldset>
  <div class="ca" data-hora><label for="hora">Cuándo</label><select id="hora" name="hora">${huecos().map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></div>
  <div class="dos"><div class="ca"><label for="nom">Nombre</label><input id="nom" name="nom" autocomplete="name" required></div><div class="ca"><label for="tel">Teléfono</label><input id="tel" name="tel" type="tel" autocomplete="tel" inputmode="tel" required></div></div>
  <div class="ca"><label for="dir">Calle, número y piso</label><input id="dir" name="dir" autocomplete="street-address" required></div><div class="ca" data-cp hidden><label for="cp">Código postal y población</label><input id="cp" name="cp" autocomplete="postal-code"></div>
  <fieldset class="op tres"><legend>Si falta algún producto</legend>${[['Llamadme', 'llamar'], ['Ponedme uno parecido', 'parecido'], ['Quitadlo del pedido', 'quitar']].map(([t, v], i) => `<label><input type="radio" name="falta" value="${v}"${i ? '' : ' checked'}><span><b>${t}</b></span></label>`).join('')}</fieldset>
  <fieldset class="op tres"><legend>Cómo pagas</legend>${['Tarjeta', 'Bizum', 'Al recibirlo', 'Transferencia'].map((t, i) => `<label><input type="radio" name="pago" value="${t}"${i ? '' : ' checked'}><span><b>${t}</b></span></label>`).join('')}</fieldset>
  <div class="ca"><label for="nota">Algo que debamos saber (si quieres)</label><input id="nota" name="nota" placeholder="El telefonillo no funciona, llamad al llegar"></div>
  <button class="bt gran" data-ok></button><p class="pe-n">Esto es una muestra: no se cobra ni se envía nada.</p></form></div><aside class="pe-k" aria-label="Resumen"></aside></div>`;
  const f = $('.pe-f'), fuera = () => f.donde.value === 'fuera', total = () => suma() + (fuera() ? 0 : T.envio);
  const pinta = () => { const v = !carro.size, r = rebajas(), a = r.reduce((x, y) => x + y.a, 0), ult = lee('md-ultimo').filter(([i]) => por.has(i)); f.hidden = v; $('.pe-k').hidden = v; M.firstElementChild.classList.toggle('vacio', v);
    $('[data-p]').innerHTML = v ? `<p class="pe-v">Está vacío. Escribe la lista de la compra y te lo llenamos, o date una vuelta por los pasillos.</p><div class="ti-b"><button type="button" class="bt" data-lista>Hacer la lista</button><button type="button" class="bt li" data-pasillos>Ver los pasillos</button>${ult.length ? `<button type="button" class="bt li" data-rep>Repetir tu último pedido, ${eur(suma(new Map(ult)))}</button>` : ''}</div>`
      : `${r.length ? `<section class="baja"><h2>Puedes bajar la cuenta ${eur(a)}</h2><ul>${r.map(x => `<li><img src="${foto(x.o.id)}" alt="" width="56" height="56"><p><b>${esc(x.o.n)}</b> en vez de ${esc(x.p.n)}</p><button type="button" class="bt li" data-ca="${x.p.id}">Ahorrar ${eur(x.a)}</button></li>`).join('')}</ul>${r.length > 1 ? '<button type="button" class="bt" data-ca="todo">Cambiarlos todos</button>' : ''}</section>` : ''}${porPasillo().map(g => `<section class="pa"><h2>${g.n}</h2><ul>${g.l.map(l => `<li class="pa-f"><a href="${url(l)}" tabindex="-1" aria-hidden="true"><img src="${foto(l.id)}" alt="" width="72" height="72"></a><p><a href="${url(l)}">${esc(l.n)}</a><small>${!l.u ? eur(l.p) : eur(l.p) === eur(l.u[0]) ? medida(l) : `${eur(l.p)} (${medida(l)})`}</small></p>${controles(l, 'fila')}<b>${eur(l.p * l.q)}</b></li>`).join('')}</ul></section>`).join('')}<div class="ti-b pe-w"><a class="bt li" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('Lista de la compra en Más Descuento:\n' + lineas().map(l => `${l.q} × ${l.n}`).join('\n') + `\nTotal: ${eur(suma())}`)}">Mandar la lista por WhatsApp</a><button type="button" class="bt li" data-vacia>Vaciar el carro</button></div>`;
    if (!v) { $('.pe-k').innerHTML = `<div class="ticket">${cabTicket()}<ol tabindex="0" aria-label="Productos">${lineas().map(l => linea(l)).join('')}</ol><dl><div><dt>${pl(piezas(), 'producto', 'productos')}</dt><dd>${eur(suma())}</dd></div><div><dt>${fuera() ? 'Mensajería' : 'A casa en Talavera'}</dt><dd>${fuera() ? 'Te lo confirmamos' : eur(T.envio)}</dd></div><div class="tk-t"><dt>Total</dt><dd>${eur(total())}</dd></div></dl></div>`; $('[data-ok]').textContent = `Hacer el pedido, ${eur(total())}`; } pintaCarro(); };
  M.addEventListener('click', e => { const c = e.target.closest('[data-ca]'); if (c) { const r = rebajas(), t = c.dataset.ca === 'todo', x = r.filter(y => t || y.p.id === +c.dataset.ca); trueque(Object.fromEntries(x.map(y => [y.p.id, y.o.id]))); di(`Cambiado. Ahorras ${eur(x.reduce((a, y) => a + y.a, 0))}.`); $('.pe-i h1').setAttribute('tabindex', '-1'); }
    if (e.target.closest('[data-vacia]')) { const m = carro; carro = new Map(); cambia({}); di('Carro vacío.', ['Deshacer', () => { carro = m; cambia({}); }]); } if (e.target.closest('[data-rep]')) echa(lee('md-ultimo'), 'Tu último pedido ya está en el carro.'); if (e.target.closest('[data-imp]')) print(); });
  f.addEventListener('change', e => { if (e.target.name === 'donde') { $('[data-hora]').hidden = fuera(); $('[data-cp]').hidden = !fuera(); $('#cp').required = fuera(); pinta(); } });
  const mal = (i, t) => { const c = i.closest('.ca'); $('.err', c)?.remove(); i.removeAttribute('aria-invalid'); if (t) { i.setAttribute('aria-invalid', 'true'); i.setAttribute('aria-describedby', i.id + '-e'); c.insertAdjacentHTML('beforeend', `<p class="err" id="${i.id}-e">${t}</p>`); } return !!t; };
  f.addEventListener('submit', e => { e.preventDefault(); const er = [[f.nom, f.nom.value.trim() ? '' : 'Escribe tu nombre.'], [f.tel, f.tel.value.replace(/\D/g, '').length >= 9 ? '' : 'Escribe un teléfono de 9 cifras, por si falta algo.'], [f.dir, f.dir.value.trim().length > 4 ? '' : 'Escribe la calle, el número y el piso.'], ...(fuera() ? [[f.cp, f.cp.value.trim() ? '' : 'Escribe el código postal y la población.']] : [])].filter(([i, t]) => mal(i, t)); if (er.length) return er[0][0].focus(); hecho(); });
  function hecho() { const g = porPasillo(), n = piezas(), F = Object.fromEntries(new FormData(f)), ho = f.hora.selectedOptions[0]?.textContent.replace('Lo antes posible: ', ''), t = total(), falta = { llamar: 'llamar al cliente', parecido: 'poner uno parecido', quitar: 'quitarlo del pedido' }[F.falta]; escribe('md-ultimo', [...carro]);
    M.innerHTML = `<div class="cont hecho"><div class="he-t"><h1 tabindex="-1">Pedido hecho, ${esc(F.nom.trim().split(' ')[0])}</h1><p>${fuera() ? 'Sale por mensajería y llega en 24 a 72 horas laborables.' : `Te llega ${esc(ho.charAt(0).toLowerCase() + ho.slice(1))}.`} Es una muestra: no se ha cobrado ni enviado nada.</p><p>Esta es la hoja que os saldría en la tienda para prepararlo, ordenada por pasillos para no dar vueltas.</p><div class="ti-b"><button type="button" class="bt" data-imp>Imprimir la hoja</button><a class="bt li" href="index.html">Volver a la portada</a></div></div>
    <article class="hoja-p" aria-label="Hoja para preparar el pedido"><header><strong>Pedido de muestra</strong><span>${new Date().toLocaleString('es-ES', { timeZone: 'Europe/Madrid', dateStyle: 'short', timeStyle: 'short' })}</span></header><dl><div><dt>Entrega</dt><dd>${fuera() ? 'Mensajería' : esc(ho)}</dd></div><div><dt>Cliente</dt><dd>${esc(F.nom)}, ${esc(F.tel)}</dd></div><div><dt>Dirección</dt><dd>${esc(F.dir)}${fuera() ? ', ' + esc(F.cp) : ', Talavera de la Reina'}</dd></div><div><dt>Si falta algo</dt><dd>${falta}</dd></div>${F.nota ? `<div><dt>Nota</dt><dd>${esc(F.nota)}</dd></div>` : ''}<div><dt>Pago</dt><dd>${esc(F.pago)}, ${eur(t)}</dd></div></dl>${g.map(x => `<section><h2>${x.n}</h2><ul>${x.l.map(l => `<li><i aria-hidden="true"></i><b>${l.q}</b><span>${esc(l.n)}</span><em>${eur(l.p * l.q)}</em></li>`).join('')}</ul></section>`).join('')}<footer><span>${pl(n, 'producto', 'productos')}${fuera() ? '' : `, más ${eur(T.envio)} de envío`}</span><b>${eur(t)}</b></footer></article></div>`;
    carro = new Map(); avisa.length = 0; escribe(CLAVE, []); pintaCarro(); scrollTo(0, 0); $('.he-t h1').focus({ preventScroll: true }); }
  avisa.push(pinta); pinta();
}

// ---------- páginas de texto ----------
function info() {
  const h = k => T.horario[k].map(x => x.map(aMin).map(aHora).join(' a ')).join(' y '), tel = `<a href="${T.telHref}">${T.tel}</a>`, ma = `<a href="mailto:${T.mail}">${T.mail}</a>`;
  const I = { envios: ['Envíos y devoluciones', `<h2>Pedidos en Talavera de la Reina</h2><p>En el área urbana de Talavera de la Reina recibes tu pedido en 30 minutos por 3,50 € de gastos de envío. Las entregas en la ciudad tardan de 30 minutos a 8 horas.</p><p>El reparto en Talavera se hace solo en el horario de la tienda: de lunes a jueves, de ${h('lab')}; viernes, sábados, domingos y festivos, de ${h('fin')}.</p><h2>Envíos a la península</h2><p>Trabajamos con agencias de envío exprés como GLS, Envialia o Seur. Las entregas tardan de 24 a 72 horas laborables, sin contar fines de semana ni festivos.</p><h2>Cuando te llegue</h2><p>Comprueba la cantidad y el estado de los productos. Si algo llega en mal estado o falta algo, llámanos al ${tel} o escríbenos a ${ma}.</p><h2>Cancelaciones y devoluciones</h2><p>Puedes cancelar el pedido sin dar ningún motivo mientras no se haya enviado. Para devolver un producto tienes 7 días; tiene que volver sin daños y en su embalaje. Recogemos en tu casa los productos enviados por error o defectuosos en un plazo de 3 días laborables, y devolvemos el importe en un máximo de 14 días hábiles.</p>`],
    pago: ['Formas de pago', '<p>Puedes pagar con tarjeta de crédito o débito, transferencia bancaria, Bizum o contra reembolso en las ciudades habilitadas.</p><p>El cargo en la tarjeta se hace al confirmar el pedido. Si pagas por transferencia, el pedido sale cuando el pago llega a la cuenta. Las transferencias nacionales suelen tardar de 24 a 48 horas hábiles.</p>'],
    contacto: ['Contacto y horario', `<h2>Pedidos por teléfono</h2><p>${tel}</p><h2>Correo</h2><p>${ma}</p><h2>Horario</h2><p>De lunes a jueves, de ${h('lab')}.<br>Viernes, sábados, domingos y festivos, de ${h('fin')}.</p><p>${abre(estado())}.</p><h2>Dirección</h2><p>${T.dir}, ${T.ciudad}</p><p><a class="bt" href="${T.mapa}" target="_blank" rel="noopener">Cómo llegar</a></p>`] };
  const k = I[qs.get('p')] ? qs.get('p') : 'contacto'; document.title = `${I[k][0]} | Más Descuento`; $('#main').innerHTML = `<div class="cont inf"><nav aria-label="Ayuda"><ul>${Object.entries(I).map(([x, [t]]) => `<li><a href="info.html?p=${x}"${x === k ? ' aria-current="page"' : ''}>${t}</a></li>`).join('')}</ul></nav><article><h1>${I[k][0]}</h1>${I[k][1]}</article></div>`;
}

cabecera(); ({ inicio, tienda, producto, cesta, info })[pagina](); pintaCarro();
addEventListener('storage', e => { if (e.key === CLAVE) { carro = new Map(lee(CLAVE).filter(([id]) => por.has(id))); pintaCarro(); for (const f of avisa) f({}); } });
addEventListener('pageshow', e => { if (e.persisted) { carro = new Map(lee(CLAVE).filter(([id]) => por.has(id))); pintaCarro(); for (const f of avisa) f({}); } });
window.__md = { buscar, estado, llegada, suma, get carro() { return carro; }, lista: t => L.lee(t, buscar, por) };
})();
