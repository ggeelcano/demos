// Tienda de Dream Bike: buscador, secciones, ficha, carrito y formularios a WhatsApp.
import { BICIS, OTROS, SECCIONES } from './datos.js';

const WA = '34607553345';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const nb = s => String(s).replace(/(d) (kg|Wh)/g, '$1 $2');
const eur = n => n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' }) + ' €';
const eur0 = n => (Math.abs(n - Math.round(n)) < 0.005 ? Math.round(n).toLocaleString('es-ES', { useGrouping: 'always' }) : n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })) + ' €';
const norm = s => (s || '').toString().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const suave = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
const abreWA = txt => window.open(`https://wa.me/${WA}?text=${encodeURIComponent(txt)}`, '_blank', 'noopener');
const foto = id => `img/p/${id}.webp`;

const TIPOS = [['emtb', 'E-MTB', 'Eléctricas de montaña', 137113], ['paseo', 'Eléctricas de paseo', 'Ciudad y cicloturismo', 137281], ['mtb', 'Montaña', 'Dobles y rígidas', 137040], ['gravel', 'Gravel', 'Carretera y pista', 137572], ['carretera', 'Carretera', 'Carbono', 137014], ['infantil', 'Infantil', 'Para los pequeños', 13579], ['ocasion', 'Ocasión', 'Segunda mano', 136465]];
const TIPO_TX = Object.fromEntries(TIPOS.map(t => [t[0], t[1]]));
const SEC = { bicis: [...TIPOS.map(t => [t[0], t[1]])], ...SECCIONES };
const SEC_TX = {}; for (const k in SECCIONES) for (const [g, n] of SECCIONES[k]) SEC_TX[k + g] = n;
const TAB_TX = { bicis: 'bicicletas', equip: 'artículos de equipación', comp: 'componentes y recambios', acc: 'accesorios' };
BICIS.forEach(b => { b.bici = true; b.tx = norm(`${b.n} ${TIPO_TX[b.t]} ${b.l} ${b.a} bicicleta bici ${['emtb', 'paseo'].includes(b.t) ? 'electrica ebike e-bike' : ''}`); });
OTROS.forEach(o => { o.tx = norm(`${o.n} ${SEC_TX[o.t + o.g] || ''}`); });
const TODO = [...BICIS, ...OTROS];
const porId = Object.fromEntries(TODO.map(p => [p.id, p]));
const dto = p => p.r > p.p ? Math.round((1 - p.p / p.r) * 100) : 0;
const coincide = (p, q) => { const t = p.tx, t2 = t.replace(/[\s.-]/g, ''); return norm(q).split(' ').every(w => { const s = w.replace(/(?<=\w{3})s$/, ''); return t.includes(s) || t2.includes(s.replace(/[\s.-]/g, '')); }); };

// cifras reales del catálogo
const N = { bicis: BICIS.length, comp: OTROS.filter(o => o.t === 'comp').length, bosch: BICIS.filter(b => /Bosch/.test(b.l)).length };
$$('[data-n]').forEach(e => { e.textContent = N[e.dataset.n]; });

// ---------- tarjetas ----------
const precio = p => `<span class="prod__precio">${eur0(p.p)}</span>${p.r ? `<s class="prod__antes">${eur0(p.r)}</s>` : ''}`;
function tarjeta(p) {
  const d = dto(p);
  return `<li class="prod${p.bici ? ' prod--bici' : ''}">
    ${d >= 5 ? `<span class="prod__dto">-${d}%</span>` : ''}
    <button type="button" class="prod__foto" data-ficha="${p.id}" aria-label="Ver ficha de ${esc(p.n)}"><img src="${foto(p.id)}" alt="" width="${p.bici ? 720 : 300}" height="${p.bici ? 500 : 300}" loading="lazy"></button>
    <p class="prod__marca">${p.bici ? TIPO_TX[p.t] + (p.a ? ' · ' + p.a : '') : esc(SEC_TX[p.t + p.g] || '')}</p>
    <h3><button type="button" data-ficha="${p.id}">${esc(p.n)}</button></h3>
    ${p.bici ? `<p class="prod__datos">${nb(esc(p.l)) || '&nbsp;'}</p>` : ''}
    <div class="prod__pie"><p class="prod__precios">${precio(p)}</p><button type="button" class="btn btn--nar" ${p.bici && p.ta.length > 1 ? `data-ficha="${p.id}">Ver tallas` : `data-anadir="${p.id}">Añadir`}</button></div>
  </li>`;
}

// ---------- tienda ----------
const F = { tab: 'bicis', g: '', q: '', precio: '', orden: 'rel' };
const DEST = [137124, 137113, 136906, 137169, 137572, 137036, 137014, 137281]; // las de sus banners y las de más tirón primero
const POR_PAG = 12; let ver = POR_PAG;
const lista = $('#productos');
function filtrar() {
  let r = F.q ? TODO.filter(p => coincide(p, F.q)) : F.tab === 'bicis' ? BICIS : OTROS.filter(o => o.t === F.tab);
  if (!F.q && F.g) r = r.filter(p => p.bici ? (F.g === 'elec' ? /Bosch/.test(p.l) : p.t === F.g) : p.g === F.g);
  if (F.precio && (F.tab === 'bicis' || F.q)) { const [a, b] = F.precio.split('-').map(Number); r = r.filter(p => p.p >= a && p.p <= b); }
  const d = p => { const i = DEST.indexOf(p.id); return i < 0 ? 99 : i; };
  const peso = p => ['infantil', 'ocasion'].includes(p.t) ? 0 : (+p.a || 2024);
  r = [...r];
  if (F.orden === 'pr') r.sort((a, b) => a.p - b.p); else if (F.orden === '-pr') r.sort((a, b) => b.p - a.p); else if (F.orden === 'dto') r.sort((a, b) => dto(b) - dto(a)); else if (F.q) r.sort((a, b) => (b.bici ? 1 : 0) - (a.bici ? 1 : 0)); else if (F.tab === 'bicis') r.sort((a, b) => (d(a) - d(b)) || (peso(b) - peso(a)));
  return r;
}
function pintar(reset = true) {
  if (reset) ver = POR_PAG;
  const r = filtrar();
  lista.innerHTML = r.slice(0, ver).map(tarjeta).join('');
  const que = F.q ? `resultados para «${esc(F.q)}»` : TAB_TX[F.tab];
  $('#resultado').innerHTML = r.length ? (r.length === 1 && F.q ? `1 resultado para «${esc(F.q)}»` : `${r.length.toLocaleString('es-ES')} ${que}`) : `No hay ${que}. <a href="https://wa.me/${WA}?text=${encodeURIComponent('Hola, busco: ' + F.q)}" target="_blank" rel="noopener">Pregúntanos por WhatsApp</a> y te lo buscamos.`;
  $('#ver-mas').hidden = r.length <= ver;
  $$('#tabs [data-tab]').forEach(b => b.setAttribute('aria-selected', String(!F.q && b.dataset.tab === F.tab)));
  const gs = SEC[F.tab];
  $('#subs').hidden = !!F.q;
  $('#subs').innerHTML = [['', 'Todo'], ...(F.tab === 'bicis' ? [['elec', 'Con motor Bosch']] : []), ...gs].map(([k, n]) => `<button type="button" data-g="${k}" aria-pressed="${k === F.g}">${n}</button>`).join('');
  $('#c-precio').hidden = !(F.tab === 'bicis' || F.q);
  const act = $('#subs [aria-pressed="true"]'); if (act && act.offsetLeft > $('#subs').clientWidth - 60) $('#subs').scrollLeft = act.offsetLeft - 20;
}
$('#tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (!b) return; F.tab = b.dataset.tab; F.g = ''; F.q = ''; $('#f-q').value = ''; pintar(); });
$('#subs').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b) return; const x = $('#subs').scrollLeft; F.g = b.dataset.g; pintar(); $('#subs').scrollLeft = x; });
$('#f-q').addEventListener('input', e => { F.q = e.target.value.trim(); pintar(); });
$('#f-precio').addEventListener('change', e => { F.precio = e.target.value; pintar(); });
$('#f-orden').addEventListener('change', e => { F.orden = e.target.value; pintar(); });
$('#ver-mas').addEventListener('click', () => { ver += POR_PAG * 2; pintar(false); });

// ir a una sección de la tienda: "comp:frenos", "bicis:emtb"…
export function irA(dest, { q = '', orden = 'rel' } = {}) {
  const [tab, g = ''] = dest.split(':');
  Object.assign(F, { tab, g, q, orden, precio: '' });
  $('#f-q').value = q; $('#f-orden').value = orden; $('#f-precio').value = '';
  pintar(); cerrarMenu();
  $('#tienda').scrollIntoView({ behavior: suave() });
}
document.addEventListener('click', e => {
  const a = e.target.closest('[data-ir]');
  if (a) { e.preventDefault(); irA(a.dataset.ir, { q: a.dataset.q || '', orden: a.dataset.orden || 'rel' }); return; }
  const b = e.target.closest('[data-ficha]'); if (b) { abrirFicha(+b.dataset.ficha); return; }
  const n = e.target.closest('[data-anadir]'); if (n) anadir(+n.dataset.anadir, 1);
  const c = e.target.closest('[data-cerrar]'); if (c) c.closest('dialog').close();
});
window.dbTienda = { irA };

// ---------- tipos, ofertas y lista del formulario ----------
$('#tipos').innerHTML = TIPOS.map(([k, n, sub, id]) => `<li><a href="#tienda" data-ir="bicis:${k}"><img src="${foto(id)}" alt="" width="720" height="500" loading="lazy"><b>${n}</b><span>${BICIS.filter(b => b.t === k).length} modelos</span></a></li>`).join('');
$('#lista-ofertas').innerHTML = BICIS.filter(b => b.t !== 'infantil' && b.t !== 'ocasion').sort((a, b) => dto(b) - dto(a)).slice(0, 8).map(tarjeta).join('');
$('#o-lista').innerHTML = [...new Set(BICIS.map(b => b.n))].sort().map(n => `<option value="${esc(n)}">`).join('');

// ---------- buscador de la cabecera ----------
const qCab = $('#q-cab'), sug = $('#sugerencias'); let sugIdx = -1;
const cierraSug = () => { sug.hidden = true; qCab.setAttribute('aria-expanded', 'false'); qCab.removeAttribute('aria-activedescendant'); };
qCab.addEventListener('input', () => {
  const q = qCab.value.trim(); if (q.length < 2) { cierraSug(); return; }
  const r = TODO.filter(p => coincide(p, q)).slice(0, 6);
  sug.innerHTML = r.length ? r.map((p, i) => `<li role="option" id="sug-${i}" aria-selected="false"><button type="button" data-ficha="${p.id}" tabindex="-1"><img src="${foto(p.id)}" alt=""><span>${esc(p.n)}<small>${p.bici ? esc(p.l) : esc(SEC_TX[p.t + p.g] || '')}</small></span><b>${eur0(p.p)}</b></button></li>`).join('') : `<li class="vacio">No encontramos «${esc(q)}».</li>`;
  sug.hidden = false; qCab.setAttribute('aria-expanded', 'true'); sugIdx = -1;
});
qCab.addEventListener('keydown', e => {
  const it = $$('li[role=option]', sug); if (e.key === 'Escape') cierraSug(); if (!it.length || sug.hidden) return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sugIdx = (sugIdx + (e.key === 'ArrowDown' ? 1 : -1) + it.length) % it.length; it.forEach((li, i) => li.setAttribute('aria-selected', String(i === sugIdx))); qCab.setAttribute('aria-activedescendant', it[sugIdx].id); }
  else if (e.key === 'Enter' && sugIdx >= 0) { e.preventDefault(); $('button', it[sugIdx]).click(); }
});
document.addEventListener('click', e => { if (!e.target.closest('.busca')) cierraSug(); });
$('#busca-cab').addEventListener('submit', e => { e.preventDefault(); cierraSug(); const q = qCab.value.trim(); if (q) irA('bicis', { q }); });

// ---------- menú del móvil ----------
const menu = $('#menu'), bMenu = $('#abrir-menu');
function cerrarMenu() { menu.classList.remove('abierto'); bMenu.setAttribute('aria-expanded', 'false'); bMenu.setAttribute('aria-label', 'Abrir menú'); }
bMenu.addEventListener('click', () => { const ab = !menu.classList.contains('abierto'); menu.classList.toggle('abierto', ab); bMenu.setAttribute('aria-expanded', String(ab)); bMenu.setAttribute('aria-label', ab ? 'Cerrar menú' : 'Abrir menú'); });
$$('#menu a').forEach(a => a.addEventListener('click', cerrarMenu));
document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrarMenu(); });

// ---------- ficha ----------
const ficha = $('#ficha'); let actual = null, talla = '', specs = null;
async function abrirFicha(id) {
  const p = porId[id]; if (!p) return; actual = p; talla = '';
  cierraSug();
  $('#ficha-marca').textContent = p.bici ? `${TIPO_TX[p.t]}${p.a ? ' · temporada ' + p.a : ''}` : SEC_TX[p.t + p.g] || '';
  $('#ficha-t').textContent = p.n;
  const d = dto(p);
  $('#ficha-precio').innerHTML = `<b>${eur0(p.p)}</b>${p.r ? `<s>${eur0(p.r)}</s><span class="ficha__dto">-${d}%</span>` : ''}<small>IVA incluido</small>`;
  const f = $('#ficha-foto'); f.src = foto(p.id); f.alt = p.n; f.classList.toggle('cuadrada', !p.bici);
  $('#ficha-tallas').hidden = !(p.bici && p.ta.length);
  if (p.bici) { if (p.ta.length === 1) talla = p.ta[0]; $('#tallas-l').innerHTML = p.ta.map(t => `<label><input type="radio" name="talla" value="${esc(t)}"${t === talla ? ' checked' : ''}><span>${esc(t)}</span></label>`).join(''); }
  $('#ficha-cant').value = 1;
  const wa = $('#ficha-wa'); $('span', wa).textContent = p.bici ? 'Mejorar oferta por WhatsApp' : '¿Le vale a mi bici? Pregúntanos';
  ponerWA();
  $('#ficha-ventajas').innerHTML = (p.bici ? ['Envío a península por 25 €, de 2 a 6 días laborables', 'Financiación con Cetelem, Aplázame o Cofidis', 'Distribuidor Oficial KTM Bikes'] : ['Envío a península desde 7,99 €', '14 días para devolverlo', 'Te confirmamos la compatibilidad antes de enviarlo']).map(x => `<li>${x}</li>`).join('');
  $('#ficha-datos').innerHTML = ''; $('.ficha__datos').hidden = true; $('#ficha-desc').textContent = '';
  if (!ficha.open) ficha.showModal();
  $('.ficha__in').scrollTop = 0; ficha.scrollTop = 0;
  if (p.bici) {
    try { specs = specs || await (await fetch('js/specs.json')).json(); } catch (e) { return; }
    if (actual !== p) return;
    const s = specs[p.id]; if (!s) return;
    if (s.d) { const fin = Math.max(s.d.lastIndexOf('. '), s.d.endsWith('.') ? s.d.length - 1 : -1); $('#ficha-desc').textContent = (fin > 60 ? s.d.slice(0, fin + 1) : s.d).replace(/\s+([,.])/g, '$1'); }
    $('.ficha__datos').hidden = !s.e.length;
    $('#ficha-datos').innerHTML = s.e.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('');
  }
}
function ponerWA() { const p = actual; $('#ficha-wa').href = `https://wa.me/${WA}?text=${encodeURIComponent(p.bici ? `Hola, me interesa la ${p.n}${talla ? ', talla ' + talla : ''} (${eur0(p.p)}). ¿Me podéis mejorar la oferta?` : `Hola, ¿el ${p.n} le vale a mi bici? Modelo y año: `)}`; }
$('#tallas-l').addEventListener('change', e => { talla = e.target.value; ponerWA(); });
ficha.addEventListener('click', e => { if (e.target === ficha) ficha.close(); });
$('#ficha-anadir').addEventListener('click', () => {
  if (actual.bici && actual.ta.length && !talla) { const r = $('#tallas-l input'); $('#ficha-tallas').classList.add('falta'); r.focus(); setTimeout(() => $('#ficha-tallas').classList.remove('falta'), 1600); return; }
  anadir(actual.id, Math.max(1, Math.min(20, +$('#ficha-cant').value || 1)), talla); ficha.close();
});

// ---------- carrito ----------
let cesta = []; try { cesta = JSON.parse(localStorage.getItem('db-cesta') || '[]').filter(l => porId[l.id]); } catch (e) {}
const dCesta = $('#cesta'); const clave = l => l.id + '|' + (l.t || '');
const guardar = () => { try { localStorage.setItem('db-cesta', JSON.stringify(cesta)); } catch (e) {} };
function sumas() { const sub = cesta.reduce((s, l) => s + porId[l.id].p * l.c, 0), nb = cesta.reduce((s, l) => s + (porId[l.id].bici ? l.c : 0), 0); return { sub, n: cesta.reduce((s, l) => s + l.c, 0), nb, env: nb === 1 ? 25 : null }; }
function pintarCesta() {
  const { sub, n, nb, env } = sumas();
  $('#cuenta-cesta').textContent = n; $('#total-cab').textContent = n ? eur(sub) : 'Carrito';
  $('#cesta-lista').innerHTML = cesta.length ? cesta.map(l => { const p = porId[l.id], k = esc(clave(l)); return `<li><img src="${foto(p.id)}" alt=""><div><div class="n">${esc(p.n)}${l.t ? `<small>Talla ${esc(l.t)}</small>` : ''}</div><div class="cant"><button type="button" data-k="${k}" data-d="-1" aria-label="Quitar una unidad">−</button><span>${l.c}</span><button type="button" data-k="${k}" data-d="1" aria-label="Añadir una unidad">+</button></div><button type="button" class="quitar" data-quitar="${k}">Quitar</button></div><div class="p">${eur(p.p * l.c)}</div></li>`; }).join('') : '<li class="cesta__vacia">Tu carrito está vacío.</li>';
  $('#cesta-pie').hidden = !cesta.length;
  $('#cesta-sub').textContent = eur(sub);
  $('#cesta-envio').textContent = env ? eur(env) : nb ? 'A consultar' : 'Desde 7,99 € según peso';
  $('#cesta-total').textContent = eur(sub + (env || 0)) + (env ? '' : ' + envío');
}
let tAviso = 0;
function anadir(id, c, t = '') {
  const p = porId[id]; if (p.bici && !t && p.ta.length === 1) t = p.ta[0];
  const l = cesta.find(x => x.id === id && (x.t || '') === t);
  if (l) l.c = Math.min(20, l.c + c); else cesta.push({ id, c, t });
  guardar(); pintarCesta();
  const av = $('#aviso-cesta'); av.textContent = `En el carrito: ${p.n}`; av.classList.add('ver'); clearTimeout(tAviso); tAviso = setTimeout(() => av.classList.remove('ver'), 2600);
}
$('#abrir-cesta').addEventListener('click', () => { pintarCesta(); dCesta.showModal(); });
dCesta.addEventListener('click', e => {
  if (e.target === dCesta) { dCesta.close(); return; }
  const b = e.target.closest('[data-k]'); if (b) { const l = cesta.find(x => clave(x) === b.dataset.k); l.c = Math.max(1, Math.min(20, l.c + +b.dataset.d)); guardar(); pintarCesta(); }
  const q = e.target.closest('[data-quitar]'); if (q) { cesta = cesta.filter(x => clave(x) !== q.dataset.quitar); guardar(); pintarCesta(); }
});
$('#cesta-pedir').addEventListener('click', () => {
  const { sub, env } = sumas();
  abreWA(`Hola, quiero hacer este pedido:\n${cesta.map(l => `- ${l.c} × ${porId[l.id].n}${l.t ? ' (talla ' + l.t + ')' : ''}: ${eur(porId[l.id].p * l.c)}`).join('\n')}\nTotal: ${eur(sub + (env || 0))}${env ? ' con envío a península' : ' más el envío'}`);
});
pintarCesta();

// ---------- formulario de oferta ----------
$('#form-oferta').addEventListener('submit', e => {
  e.preventDefault(); const t = $('#o-talla').value.trim(), c = $('#o-cp').value.trim();
  abreWA(`Hola, quiero que me mejoréis la oferta de esta bicicleta: ${$('#o-bici').value.trim()}${t ? `\nAltura o talla: ${t}` : ''}${c ? `\nCódigo postal: ${c}` : ''}`);
});

// ---------- banners ----------
const ban = $('#banners');
const mueve = s => { const w = ban.clientWidth, max = ban.scrollWidth - w; let x = ban.scrollLeft + s * w; if (x > max + 10) x = 0; if (x < -10) x = max; ban.scrollTo({ left: x, behavior: suave() }); };
$('#ban-izq').addEventListener('click', () => mueve(-1)); $('#ban-der').addEventListener('click', () => mueve(1));

// ---------- abierto o cerrado ahora (hora de Burgos) ----------
try {
  const [dia, hora] = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date()).replace(',', '').split(' ');
  const m = +hora.slice(0, 2) * 60 + +hora.slice(3), lab = !/Sat|Sun/.test(dia), ab = lab && ((m >= 540 && m < 840) || (m >= 900 && m < 1080));
  const el = $('#abierto'); el.textContent = ab ? 'Abierto ahora' : 'Cerrado ahora'; el.classList.toggle('si', ab);
} catch (e) {}

// los enlaces a un desplegable lo abren
const abreDetalle = () => { const d = location.hash && document.querySelector(location.hash.replace(/[^#\w-]/g, '') || null); if (d && d.tagName === 'DETAILS') { d.open = true; d.scrollIntoView(); } };
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#info-"]'); if (a) { const d = document.querySelector(a.getAttribute('href')); if (d) d.open = true; } });
addEventListener('hashchange', abreDetalle);
if (/^#info-/.test(location.hash)) abreDetalle();

// altura real de la cabecera (para la portada pegajosa)
const cab = $('.cab'); const altoCab = () => document.documentElement.style.setProperty('--cab-h', cab.offsetHeight + 'px');
altoCab(); addEventListener('resize', altoCab);

pintar();
