import { P, CDN } from './datos.js';
import { MOD, DISCOS, PIEZAS, COLOR_EST, lista, VACIO, aEnlace, deEnlace } from './montaje.js';

const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
const TIENDA = 'https://www.thegaragekode.es', WA = '34680134159';
const eur = (n) => n.toLocaleString('es-ES', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2, useGrouping: 'always' }) + ' €';
const img = (u, w) => CDN + u + '?width=' + w;
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const wa = (t) => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
const dto = (p, c) => c > p ? Math.round((1 - p / c) * 100) : 0;
const porH = new Map(P.map(p => [p.h, p])), porV = new Map(); P.forEach(p => p.v.forEach(v => porV.set(v.i, [p, v])));
const discos = DISCOS(P);
let tTost; const tostada = (t) => { const e = $('#tostada'); e.textContent = t; e.classList.add('ya'); clearTimeout(tTost); tTost = setTimeout(() => e.classList.remove('ya'), 2200); };

/* ================= MENÚ Y VENTANAS ================= */
const menu = $('#menu'), abre = $('#abreMenu');
const ponMenu = (o) => { menu.classList.toggle('ya', o); abre.setAttribute('aria-expanded', o); if (o) $('#cierraMenu').focus(); };
abre.onclick = () => ponMenu(true); $('#cierraMenu').onclick = () => { ponMenu(false); abre.focus(); };
menu.addEventListener('click', e => { if (e.target.closest('a')) ponMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('ya')) ponMenu(false); });
document.addEventListener('pointerdown', e => { if (menu.classList.contains('ya') && !menu.contains(e.target)) ponMenu(false); });
$$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-cierra]')) d.close(); }));

/* ================= CATÁLOGO ================= */
const CATS = { fatbikes: ['Fatbikes', 'Fatbikes eléctricas'], super73: ['SUPER73', 'SUPER73 y sus accesorios'], bicis: ['Bicicletas', 'Bicicletas eléctricas'], patinetes: ['Patinetes', 'Patinetes eléctricos'], infantil: ['Infantiles y motos', 'Bicis y motos eléctricas infantiles'], baterias: ['Baterías', 'Baterías'], accesorios: ['Accesorios', 'Accesorios'] };
const enCat = (p, c) => c === 'super73' ? (p.cat === 'super73-acc' || (p.m === 'SUPER73' && p.cat === 'fatbikes')) : c === 'infantil' ? (p.cat === 'infantil' || p.cat === 'emoto') : c === 'fatbikes' ? p.cat === 'fatbikes' : c === 'bicis' ? p.cat === 'bicis' || (p.cat === 'fatbikes' && p.m !== 'SUPER73') : p.cat === c;
const PRIMERO = ['super73-z-miami-astro-orange-edicion-especial', 'super73-zx-panthro-blue', 'engwe-e26-3-0-pro-bicicleta-electrica-de-doble-suspension-y-100-nm', 'super73-zx-bandit-edicion-especial'];
const F = { cat: 'fatbikes', n: 8 };
$('#pest').innerHTML = Object.entries(CATS).map(([k, v]) => `<button role="tab" data-c="${k}" aria-selected="${k === F.cat}">${v[0]}</button>`).join('');
const peso = (p) => { const i = PRIMERO.indexOf(p.h); return (p.d ? 0 : 1000) + (i >= 0 ? i : 10) + (p.cat === 'super73-acc' ? 20 : 0) + (/^disco-aero/.test(p.h) ? 20 : 0); };

function tarjeta(p) {
  const d = dto(p.p, p.c), una = p.v.length === 1, desde = new Set(p.v.filter(v => v.d).map(v => v.p)).size > 1, m3 = MOD.some(m => m.h === p.h);
  return `<article class="prod">${d >= 3 && p.d ? `<span class="sello">-${d} %</span>` : ''}${p.dgt ? '<span class="sello sello--dgt">DGT</span>' : ''}
  <button class="prod__img" data-ver="${p.h}" aria-label="Ver ${esc(p.n)}"><img src="${img(p.im[0], 500)}" alt="" loading="lazy">${p.im[1] ? `<img src="${img(p.im[1], 500)}" alt="" loading="lazy">` : ''}</button>
  <small><span>${esc(p.m || 'The Garage Kode')}</span>${p.b ? `<span>${esc(p.b)}</span>` : ''}</small>
  <button class="prod__n" data-ver="${p.h}">${esc(p.n)}</button>
  <div class="precio"><span class="${d ? 'of' : ''}">${desde ? 'Desde ' : ''}${eur(p.p)}</span>${p.c ? `<s>${eur(p.c)}</s>` : ''}</div>
  ${m3 ? `<button class="enl monta3d" data-monta="${p.h}">Verla y montarla en 3D</button>` : ''}
  ${!p.d ? `<a class="bot bot--wa" href="${wa('Hola, ¿cuándo volvéis a tener «' + p.n + '»?')}" target="_blank" rel="noopener">Agotado: avísame</a>` : una ? `<button class="bot" data-add="${p.v[0].i}">Añadir al carrito</button>` : `<button class="bot" data-ver="${p.h}">Elegir opción</button>`}</article>`;
}
function filtra() {
  let l = P.filter(p => enCat(p, F.cat));
  const ma = $('#fMarca').value, pr = $('#fPrecio').value; if (ma) l = l.filter(p => p.m === ma);
  if (pr) { const [a, b] = pr.split('-').map(Number); l = l.filter(p => p.p >= a && p.p <= b); }
  if ($('#fOferta').checked) l = l.filter(p => p.c && p.d); if (F.cat === 'patinetes' && $('#fDgt').checked) l = l.filter(p => p.dgt); if ($('#fPleg').checked && !$('#lPleg').hidden) l = l.filter(p => p.pl);
  const o = $('#fOrden').value; l.sort(o === 'asc' ? (a, b) => a.p - b.p : o === 'desc' ? (a, b) => b.p - a.p : o === 'dto' ? (a, b) => (b.d * dto(b.p, b.c)) - (a.d * dto(a.p, a.c)) : (a, b) => peso(a) - peso(b));
  return l;
}
function pintaCat(cambia) {
  if (cambia) { const ms = [...new Set(P.filter(p => enCat(p, F.cat)).map(p => p.m).filter(Boolean))].sort(); $('#fMarca').innerHTML = '<option value="">Todas</option>' + ms.map(m => `<option>${esc(m)}</option>`).join(''); $('#fPrecio').value = ''; $('#lDgt').hidden = F.cat !== 'patinetes'; $('#lPleg').hidden = !P.some(p => enCat(p, F.cat) && p.pl); $('#fPleg').checked = $('#fDgt').checked = false; }
  const l = filtra(); $('#tCata').textContent = CATS[F.cat][1]; $('#cuenta').textContent = l.length === 1 ? '1 producto' : l.length + ' productos';
  $('#prods').innerHTML = l.slice(0, F.n).map(tarjeta).join('') || '<p class="vacio">No hay nada con esos filtros. Prueba a quitar alguno.</p>';
  $('#verMas').hidden = l.length <= F.n; $('#verMas').textContent = `Ver más (${l.length - F.n})`;
  $$('#pest button').forEach(b => b.setAttribute('aria-selected', b.dataset.c === F.cat));
}
const ponCat = (c) => { F.cat = c; F.n = 8; pintaCat(true); };
$('#pest').onclick = e => { const b = e.target.closest('button'); if (b) ponCat(b.dataset.c); };
for (const i of ['fMarca', 'fPrecio', 'fOrden', 'fOferta', 'fDgt', 'fPleg']) $('#' + i).onchange = () => { F.n = 8; pintaCat(); };
$('#verMas').onclick = () => { F.n += 12; pintaCat(); };
document.addEventListener('click', e => {
  const c = e.target.closest('[data-cat]'); if (c) ponCat(c.dataset.cat);
  const v = e.target.closest('[data-ver]'); if (v) abreFicha(v.dataset.ver);
  const a = e.target.closest('[data-add]'); if (a) { suma(+a.dataset.add); abreCarro(); }
  const m = e.target.closest('[data-monta]'); if (m) { const x = MOD.find(k => k.h === m.dataset.monta); $('#ficha').close(); ponMontaje({ modelo: x.id }); $('#montaje').scrollIntoView(); }
});
pintaCat(true);

/* ================= FICHA ================= */
function abreFicha(h) {
  const p = porH.get(h); if (!p) return; let v = p.v.find(x => x.d) || p.v[0]; const m3 = MOD.some(m => m.h === h);
  const pre = () => { const d = dto(v.p, v.c); return `<span class="${d ? 'of' : ''}">${eur(v.p)}</span>${d ? `<s>${eur(v.c)}</s>` : ''}`; };
  $('#fichaCont').innerHTML = `<div class="gal"><img class="gr" src="${img(p.im[0], 900)}" alt="${esc(p.n)}">${p.im.length > 1 ? `<div class="gal__mini">${p.im.map((u, i) => `<button data-i="${i}" aria-pressed="${!i}" aria-label="Foto ${i + 1}"><img src="${img(u, 140)}" alt=""></button>`).join('')}</div>` : ''}</div>
  <div class="ft"><h2>${esc(p.n)}</h2><div class="precio">${pre()}</div>${p.b ? `<p><b>Batería:</b> ${esc(p.b)}</p>` : ''}
  ${p.v.length > 1 ? `<label><b>Opción</b><select>${p.v.map(x => `<option value="${x.i}" ${x.d ? '' : 'disabled'} ${x === v ? 'selected' : ''}>${esc(x.t)}${x.d ? '' : ' (agotado)'}</option>`).join('')}</select></label>` : ''}
  ${p.d ? '<button class="bot" data-x="add">Añadir al carrito</button>' : ''}${m3 ? `<button class="bot bot--osc" data-monta="${h}">Verla en 3D y ponerle piezas</button>` : ''}
  <a class="bot bot--wa" target="_blank" rel="noopener" href="${wa('Hola, tengo una duda sobre «' + p.n + '» (' + TIENDA + '/products/' + h + ')')}">Preguntar por WhatsApp</a>
  ${p.x.map(t => `<p>${esc(t)}</p>`).join('')}<p><a class="enl" href="${TIENDA}/products/${h}" target="_blank" rel="noopener">Ver la ficha completa</a></p></div>`;
  const d = $('#ficha'); $$('.gal__mini button', d).forEach(b => b.onclick = () => { $('.gal .gr', d).src = img(p.im[b.dataset.i], 900); $$('.gal__mini button', d).forEach(k => k.setAttribute('aria-pressed', k === b)); });
  const s = $('select', d); if (s) s.onchange = () => { v = p.v.find(x => x.i === +s.value); $('.ft .precio', d).innerHTML = pre(); };
  const a = $('[data-x=add]', d); if (a) a.onclick = () => { suma(v.i); d.close(); abreCarro(); };
  if (!d.open) d.showModal(); d.scrollTop = 0;
}

/* ================= CARRITO ================= */
let car = []; try { car = JSON.parse(localStorage.getItem('tgk-carro') || '[]').filter(x => porV.has(x.i)); } catch {}
const guarda = () => { try { localStorage.setItem('tgk-carro', JSON.stringify(car)); } catch {} pintaCarro(); };
function suma(i, q = 1) { if (!porV.has(i)) return; const x = car.find(k => k.i === i); if (x) x.q += q; else car.push({ i, q }); guarda(); }
const totCar = () => car.reduce((a, x) => a + porV.get(x.i)[1].p * x.q, 0);
function sugerencias() {
  const hay = new Set(car.map(x => porV.get(x.i)[0].h)), cs = car.map(x => porV.get(x.i)[0]); let hs = [];
  if (cs.some(p => p.m === 'SUPER73')) hs.push('estriberas-s73', 'modulo-iot-master-v10-para-super73-gps-y-seguridad'); if (cs.some(p => ['patinetes', 'bicis', 'fatbikes'].includes(p.cat))) hs.push('casco-led-con-intermitentes-integrados-cp02', 'soporte-movil');
  return hs.filter(h => porH.has(h) && !hay.has(h) && porH.get(h).d).slice(0, 2).map(h => porH.get(h));
}
function pintaCarro() {
  const n = car.reduce((a, x) => a + x.q, 0), b = $('#numCarro'); b.hidden = !n; b.textContent = n; $('#abreCarro').setAttribute('aria-label', n ? `Abrir el carrito, ${n} artículos` : 'Abrir el carrito');
  const t = totCar(), f = 100 - t; $('#envio').innerHTML = !n ? '' : f > 0 ? `Te faltan <b>${eur(+f.toFixed(2))}</b> para el envío gratis<progress max="100" value="${t}"></progress>` : '<b>Tienes el envío gratis</b>';
  const sg = sugerencias();
  $('#carroLista').innerHTML = !n ? '<p class="vacio">Todavía no has añadido nada.</p>' : car.map(x => { const [p, v] = porV.get(x.i); return `<div class="linea"><img src="${img(p.im[0], 160)}" alt=""><div><b>${esc(p.n)}</b>${v.t ? `<small>${esc(v.t)}</small><br>` : ''}<span class="cant"><button data-m="${x.i}" aria-label="Quitar uno">−</button><span>${x.q}</span><button data-s="${x.i}" aria-label="Añadir uno">+</button></span><button class="quita" data-q="${x.i}">Quitar</button></div><b>${eur(+(v.p * x.q).toFixed(2))}</b></div>`; }).join('') + (sg.length ? `<div class="suge"><h3>Te puede hacer falta</h3>${sg.map(p => `<div class="linea"><img src="${img(p.im[0], 120)}" alt=""><div><b>${esc(p.n)}</b><small>${eur(p.p)}</small></div><button data-sg="${p.v.find(v => v.d).i}">Añadir</button></div>`).join('')}</div>` : '');
  $('#carroPie').innerHTML = !n ? '' : `<div class="carro__tot"><span>Total</span><span>${eur(+t.toFixed(2))}</span></div><a class="bot" href="${TIENDA}/cart/${car.map(x => x.i + ':' + x.q).join(',')}" target="_blank" rel="noopener">Finalizar pedido</a><a class="bot bot--wa" target="_blank" rel="noopener" href="${wa('Hola, quiero hacer este pedido:\n' + car.map(x => { const [p, v] = porV.get(x.i); return `- ${x.q} x ${p.n}${v.t ? ' (' + v.t + ')' : ''}`; }).join('\n') + '\nTotal: ' + eur(+t.toFixed(2)))}">Pedir por WhatsApp</a><p>Se paga en la pasarela de siempre de The Garage Kode.</p>`;
}
$('#carroLista').onclick = e => {
  const g = (k) => e.target.closest(`[data-${k}]`)?.dataset[k]; const m = +g('m'), s = +g('s'), q = +g('q'), sg = +g('sg');
  if (s) suma(s); if (sg) suma(sg); if (m) { const x = car.find(k => k.i === m); x.q--; car = car.filter(k => k.q > 0); guarda(); } if (q) { car = car.filter(k => k.i !== q); guarda(); }
};
const abreCarro = () => { pintaCarro(); if (!$('#carro').open) $('#carro').showModal(); };
$('#abreCarro').onclick = abreCarro; pintaCarro();

/* ================= BUSCADOR ================= */
const plano = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const indice = P.map(p => [p, plano([p.n, p.m, p.b, p.cat, p.h.replace(/-/g, ' ')].join(' ')), plano(p.n + ' ' + p.m)]);
function busca() {
  const q = plano($('#q').value).split(/\s+/).filter(Boolean); if (!q.length) { $('#sug').innerHTML = ''; return; }
  const r = indice.filter(([, t]) => q.every(w => t.includes(w))).sort((a, b) => (b[0].d - a[0].d) || (q.every(w => b[2].includes(w)) - q.every(w => a[2].includes(w))) || (b[0].p - a[0].p)).slice(0, 8);
  $('#sug').innerHTML = r.map(([p]) => `<button data-bus="${p.h}"><img src="${img(p.im[0], 120)}" alt=""><span>${esc(p.n)}</span><b>${eur(p.p)}</b></button>`).join('') || `<p>No sale nada con eso. <a class="enl" href="${wa('Hola, estoy buscando: ' + $('#q').value)}" target="_blank" rel="noopener">Pregúntanos por WhatsApp</a></p>`;
}
$('#abreBusca').onclick = () => { $('#busca').showModal(); $('#q').focus(); }; $('#q').oninput = busca;
$('#busca form').onsubmit = e => { if (e.submitter?.classList.contains('x')) return; e.preventDefault(); $('#sug button')?.click(); };
$('#q').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('#sug button')?.click(); } };
$('#sug').onclick = e => { const b = e.target.closest('[data-bus]'); if (b) { $('#busca').close(); abreFicha(b.dataset.bus); } };

/* ================= BATERÍAS ================= */
const bats = {}; for (const p of P) { const m = p.h.match(/^bateria-/) && p.n.match(/^Batería (48|60)V (\d+)AH$/i); if (m) (bats[m[1]] ??= []).push({ ah: +m[2], p }); } Object.values(bats).forEach(l => l.sort((a, b) => a.ah - b.ah));
let bV = '48'; const rA = $('#rAh');
function pintaBat() {
  const l = bats[bV]; rA.max = l.length - 1; if (+rA.value > l.length - 1) rA.value = l.length - 1; const x = l[+rA.value];
  $('#batAh').textContent = x.ah + ' Ah'; rA.setAttribute('aria-valuetext', x.ah + ' amperios hora'); $('#batPre').textContent = eur(x.p.p); $('#batAntes').textContent = x.p.c ? eur(x.p.c) : ''; $('#batWh').textContent = `${bV} V × ${x.ah} Ah = ${(+bV * x.ah).toLocaleString('es-ES', { useGrouping: 'always' })} Wh`;
  $('#addBat').dataset.v = x.p.v[0].i; $('#waBat').href = wa(`Hola, ¿una batería de ${bV} V y ${x.ah} Ah vale para mi vehículo? Tengo: `);
  $$('.bat__v button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === bV));
}
$$('.bat__v button').forEach(b => b.onclick = () => { bV = b.dataset.v; pintaBat(); }); rA.oninput = pintaBat; pintaBat();
$('#addBat').onclick = e => { suma(+e.currentTarget.dataset.v); abreCarro(); };

/* ================= TALLER ================= */
{ const d = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Madrid' })), m = d.getHours() * 60 + d.getMinutes(), lab = d.getDay() > 0 && d.getDay() < 6, si = lab && ((m >= 540 && m < 840) || (m >= 960 && m < 1170)); const e = $('#abierto'); e.textContent = si ? 'Abierto ahora' : 'Cerrado ahora'; e.className = si ? 'si' : 'noa'; }
$('#cita').onsubmit = e => { e.preventDefault(); const f = new FormData(e.target); window.open(wa(`Hola, quiero pedir cita en el taller.\nVehículo: ${f.get('que')}\nQué le pasa: ${f.get('pasa')}`), '_blank', 'noopener'); };

/* ================= CONFIGURADOR (botones) ================= */
let st = { ...VACIO, ...(deEnlace(new URLSearchParams(location.search).get('montaje')) || {}) };
let visor = null; const VISTA = { disco: .5, guardaT: .62, guardaD: -.5, cesta: .05, bandeja: -.75, faro: -1.0, barra: -1.05, estriberas: .35, gps: -.25 };
const boton = (k, o, act, extra = '') => `<button data-k="${k}" aria-pressed="${act}">${o.h && porH.get(o.h) ? `<img src="${img(porH.get(o.h).im[0], 120)}" alt="" loading="lazy">` : '<span class="hueco"></span>'}<span><b>${o.n}</b>${o.d || extra ? `<small>${o.d || extra}</small>` : ''}</span><i>${o.p ? eur(o.p) : 'incluido'}</i></button>`;
function pintaPanel() {
  const m = MOD.find(x => x.id === st.modelo);
  $('#opModelo').innerHTML = MOD.map(x => `<button data-k="${x.id}" aria-pressed="${x.id === st.modelo}"><span class="bola" style="--a:${x.c[0]};--b:${x.c[1]}"></span><span><b>${x.n}</b><small>${eur(x.p)}</small></span></button>`).join('');
  if (!$('#opDisco').children.length) $('#opDisco').innerHTML = `<button class="sin" data-k="" aria-label="Sin disco" title="Sin disco"></button>` + discos.map(d => `<button data-k="${d.s}" aria-label="Disco ${d.n}" title="${d.n}" style="background-image:url(img/discos/${d.s}.webp)"></button>`).join('');
  $$('#opDisco button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.k || null) === st.disco)); const dd = discos.find(d => d.s === st.disco); $('#nomDisco').textContent = dd ? `${dd.n}, ${eur(dd.p)}` : 'sin disco';
  const ex = [['guardaT', PIEZAS.guardaT(m)], ['guardaD', PIEZAS.guardaD(m)], ['cesta', PIEZAS.cesta(m)]]; const bj = PIEZAS.bandeja(m); if (bj) ex.push(['bandeja', bj]);
  $('#opCarga').innerHTML = ex.map(([k, o]) => boton(k, o, !!st[k])).join('');
  $('#opLuces').innerHTML = boton('serie', { n: 'Faro de serie', h: m.h, p: 0 }, st.luces === 'serie') + boton('faro', PIEZAS.faro(m), st.luces === 'faro', m.serie !== 'ZA' ? `+ ${eur(85)} del módulo DC-DC` : '') + boton('barra', PIEZAS.barra(m), st.luces === 'barra', m.serie !== 'ZA' ? `+ ${eur(85)} del módulo DC-DC` : '');
  $('#notaLuces').hidden = m.serie === 'ZA' || st.luces === 'serie';
  $('#opEst').innerHTML = `<button class="sin" data-k="" aria-label="Sin estriberas" aria-pressed="${!st.estriberas}"></button>` + Object.entries(COLOR_EST).map(([k, c]) => `<button data-k="${k}" style="--a:${c}" aria-label="Estriberas ${k}" title="${k}" aria-pressed="${st.estriberas === k}"></button>`).join(''); $('#nomEst').textContent = st.estriberas ? `${st.estriberas}, 70 €` : 'sin estriberas';
  $('#opGps').innerHTML = boton('gps', PIEZAS.gps(), st.gps, 'localización en tiempo real');
  const l = lista(st, discos), t = l.reduce((a, x) => a + x.p, 0), an = l.reduce((a, x) => a + Math.max(x.a || 0, x.p), 0);
  $('#totTxt').textContent = 'SUPER73 ' + m.n; $('#totPre').textContent = eur(+t.toFixed(2)); $('#totAntes').textContent = an > t ? eur(+an.toFixed(2)) : ''; $('#totAhorro').textContent = an > t ? `Ahorras ${eur(+(an - t).toFixed(2))}` : '';
  $('#totNum').textContent = l.length === 1 ? 'Solo la bici' : `La bici y ${l.length - 1} ${l.length === 2 ? 'pieza' : 'piezas'}`; $('#totLista').innerHTML = l.map(x => `<li><span>${x.n}${x.d ? `, ${x.d}` : ''}</span><b>${eur(x.p)}</b></li>`).join('');
  $('#waMontaje').href = wa(`Hola, he montado esta SUPER73 en la web:\n${l.map(x => '- ' + x.n + (x.d ? ' (' + x.d + ')' : '')).join('\n')}\nTotal: ${eur(+t.toFixed(2))}\n¿La tenéis disponible?`);
}
function ponMontaje(o, foco) {
  Object.assign(st, o); const m = MOD.find(x => x.id === st.modelo); if (!PIEZAS.bandeja(m)) st.bandeja = false;
  const a = document.activeElement, gr = a?.closest('#opModelo,#opCarga,#opLuces,#opEst,#opGps'), k = a?.dataset?.k; pintaPanel(); if (gr && k !== undefined) $(`#${gr.id} [data-k="${k}"]`)?.focus({ preventScroll: true });
  if (visor) { visor.bici.set({ ...st }); if (foco && VISTA[foco] !== undefined) visor.mirar(VISTA[foco], foco === 'gps' ? .05 : 0); }
}
const enBoton = (id, f) => { $(id).onclick = e => { const b = e.target.closest('button'); if (b) f(b.dataset.k); }; };
enBoton('#opModelo', k => ponMontaje({ modelo: k }));
enBoton('#opDisco', k => ponMontaje({ disco: k || null }, k && 'disco'));
enBoton('#opCarga', k => ponMontaje({ [k]: !st[k] }, st[k] ? null : k));
enBoton('#opLuces', k => ponMontaje({ luces: k }, 'faro'));
enBoton('#opEst', k => ponMontaje({ estriberas: k || null }, k && 'estriberas'));
enBoton('#opGps', () => ponMontaje({ gps: !st.gps }, st.gps ? null : 'gps'));
$('#addMontaje').onclick = () => { lista(st, discos).forEach(x => suma(x.v)); abreCarro(); };
$('#copiaMontaje').onclick = async () => { const u = new URL(location.href); u.search = '?montaje=' + aEnlace(st); u.hash = 'montaje'; try { await navigator.clipboard.writeText(u.href); tostada('Enlace copiado'); } catch { prompt('Copia el enlace:', u.href); } };
pintaPanel();

/* ================= 3D ================= */
const hayGL = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();
let mod3d = null; const carga3d = () => mod3d ??= import('./escena3d.js');
const listo3d = (cont, es) => es.lista.then(() => { es.cv.classList.add('ya'); $('.poster', cont)?.classList.add('fuera'); });

/* --- configurador --- */
if (hayGL) new IntersectionObserver((es, o) => {
  if (!es[0].isIntersecting) return; o.disconnect();
  carga3d().then(({ crearEscena }) => { const c = $('#visor'); visor = crearEscena(c, { yaw: -.6, encuadre: { alto: 7.6, ancho: 11.6, y: 2.45, util: (W, H) => ({ w: W, h: H * (W > 700 ? .94 : .93), dx: 0, dy: H * (W > 700 ? .035 : .03) }) } }); visor.bici.set({ ...st }); listo3d(c, visor); window.__visor = visor; }).catch(() => {});
}, { rootMargin: '500px' }).observe($('#visor'));

/* --- portada --- */
const portada = ['miami-orange', 'zx-panthro', 'zx-palladium', 'zx-bandit']; let mPort = st.modelo && portada.includes(st.modelo) ? st.modelo : portada[0], hero = null;
const pintaPort = () => { $('#modelosPortada').innerHTML = portada.map(id => { const x = MOD.find(m => m.id === id); return `<button data-k="${id}" aria-pressed="${id === mPort}"><span class="bola" style="--a:${x.c[0]};--b:${x.c[1]}"></span><span><b>${x.n}</b><small>${eur(x.p)}<s>${eur(x.a)}</s></small></span></button>`; }).join(''); };
pintaPort(); enBoton('#modelosPortada', k => { mPort = k; pintaPort(); $(`#modelosPortada [data-k="${k}"]`).focus({ preventScroll: true }); hero?.bici.set({ modelo: k }); ponMontaje({ modelo: k }); });

if (hayGL) {
  const arranca = () => carga3d().then(({ crearEscena }) => {
    const cont = $('#escena'), pista = $('#portada'), p1 = $('.p1'), p2 = $('.p2'), p3 = $('.p3'), ms = $('#modelosPortada'); const movil = () => cont.clientWidth <= 860;
    const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    let prog = 0, k = 0;
    hero = crearEscena(cont, { yaw: -.62, encuadre: { y: 2.45, alto: 7.2, ancho: 10.9, util: (W, H) => movil() ? { w: W * .99, h: H * .56, dx: 0, dy: H * (.07 - .07 * k) } : { w: W * (.6 + .16 * k), h: H * .9, dx: W * (.19 - .235 * k), dy: H * .015 } } });
    hero.bici.set({ modelo: mPort }); listo3d(cont, hero); window.__hero = hero;
    const lis = $$('#etiquetas li'), svg = $('#guias'); svg.innerHTML = lis.map(() => '<line/><circle r="4"/>').join(''); const lin = $$('line', svg), cir = $$('circle', svg);
    const destino = { bateria: [.06, .40], motor: [.06, .72], suspension: [.83, .30], rueda: [.84, .70] }; let pre = null;
    const A = hero.bici.anclas, G = hero.bici.G;
    const ancla = { bateria: () => A.bateria.clone().add(G.bateria.position), motor: () => G.ruedaT.position.clone().add({ x: 0, y: 0, z: .3 }), suspension: () => A.faro.clone().set(2.45, 2.9, .55).add(G.horquilla.position), rueda: () => G.ruedaD.position.clone().add({ x: 1.2, y: -.5, z: .3 }) };
    const acc = (p) => ({ guardaT: p > .72, guardaD: p > .72, disco: p > .77 ? 'astro-orange-camouflage' : null, cesta: p > .82, luces: p > .86 ? 'faro' : 'serie', estriberas: p > .86 ? 'azul' : null });
    const pasaScroll = () => {
      const r = pista.getBoundingClientRect(), tot = r.height - cont.clientHeight; prog = Math.min(1, Math.max(0, -(r.top - 72) / tot));
      const o1 = 1 - suave(.05, .14, prog), o2 = suave(.2, .3, prog) * (1 - suave(.52, .6, prog)), o3 = suave(.66, .74, prog);
      p1.style.opacity = o1; p1.classList.toggle('no', o1 < .02); ms.style.opacity = o1; ms.classList.toggle('no', o1 < .02); p2.style.opacity = o2; p3.style.opacity = o3; p3.classList.toggle('no', o3 < .02);
      k = suave(.1, .3, prog) * (1 - suave(.54, .7, prog)); hero.bici.despiece(k); hero.zoom(1 - .18 * k); hero.ritmo = k > .02 ? 0 : 1;
      const ac = acc(prog), id = JSON.stringify(ac); if (id !== pre) { pre = id; hero.bici.set(ac); }
      if (k > .02 && !hero.est.arrastra) { const dos = Math.PI * 2, y = hero.est.yaw; let d = (-.42 - y) % dos; if (d > Math.PI) d -= dos; if (d < -Math.PI) d += dos; hero.est.yaw = y + d * Math.min(1, k * .22); hero.est.vel = 0; hero.est.meta = null; }
      hero.pedir();
    };
    hero.alFrame(() => {
      if (k > .02 && !hero.est.arrastra) pasaScroll();
      if (k < .02 || movil()) return false; const W = cont.clientWidth, H = cont.clientHeight;
      lis.forEach((li, i) => { const a = li.dataset.a, q = hero.punto(ancla[a]()), [dx, dy] = destino[a], izq = dx < .5, x = izq ? Math.max(64, W * dx - 30) : Math.min(W - 245, W * dx), y = H * dy; li.style.transform = `translate(${x}px,${y}px)`; const bx = izq ? x + li.offsetWidth + 12 : x - 12, by = y + 13; lin[i].setAttribute('x1', bx); lin[i].setAttribute('y1', by); lin[i].setAttribute('x2', q.x); lin[i].setAttribute('y2', q.y); cir[i].setAttribute('cx', q.x); cir[i].setAttribute('cy', q.y); });
      return true;
    });
    addEventListener('scroll', pasaScroll, { passive: true }); addEventListener('resize', pasaScroll); pasaScroll();
  }).catch(e => console.warn('3D no disponible', e));
  if (document.readyState === 'complete') arranca(); else addEventListener('load', () => setTimeout(arranca, 60));
} else $('#portada').style.height = 'auto';

if (new URLSearchParams(location.search).has('montaje')) addEventListener('load', () => $('#montaje').scrollIntoView());
