import { CAJAS, PROD, TODO, eur, esc, llano, paso, cant, foto, ZONAS, zonaDe, PUNTOS, proximos } from './tienda.js';
import { montarChat } from './chat.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- cesta ---------- */
const CL = 'mastika-cesta'; let cesta = {}; try { cesta = JSON.parse(localStorage.getItem(CL)) || {}; } catch {}
for (const k of Object.keys(cesta)) if (!TODO.has(+k)) delete cesta[k];
let entrega = { modo: 'casa', dia: 0, punto: 0 };
const suma = () => Object.entries(cesta).reduce((t, [k, q]) => t + TODO.get(+k).p * q, 0);
function guarda() { try { localStorage.setItem(CL, JSON.stringify(cesta)); } catch {} pintaCuenta(); if ($('#cesta').open) pintaCesta(); }
function pintaCuenta() { $('#cuenta').textContent = Object.keys(cesta).length; }
let tt; export function aviso(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 2400); }
export function anade(id, q) { const p = TODO.get(+id); if (!p || p.ag) return; cesta[id] = (cesta[id] || 0) + (q ?? 1); guarda(); aviso(`${p.n}, en tu cesta`); }
function pintaCesta() {
  const l = Object.entries(cesta); const c = $('#cesta-cuerpo'), pie = $('#cesta-pie');
  if (!l.length) { c.innerHTML = '<p style="padding:26px 0">Todavía no has elegido nada.</p><p><a class="bot" href="#cajas" data-cierra>Ver las cajas</a></p>'; pie.innerHTML = ''; return; }
  c.innerHTML = l.map(([k, q]) => { const p = TODO.get(+k); return `<div class="ci"><img src="${foto(p)}" alt=""><b>${esc(p.n)}</b><span>${eur(p.p * q)}</span><p><button data-q="-1" data-id="${k}" aria-label="Quitar ${esc(p.n)}">−</button><span>${cant(p, q)}</span><button data-q="1" data-id="${k}" aria-label="Poner más ${esc(p.n)}">+</button></p></div>`; }).join('');
  const s = suma(), env = entrega.modo === 'casa' ? 5 : 0, falta = 10 - s; const dias = proximos(4, entrega.modo !== 'casa');
  pie.innerHTML = `<div class="ent"><button data-modo="casa" aria-pressed="${entrega.modo === 'casa'}">A domicilio, 5 €</button><button data-modo="punto" aria-pressed="${entrega.modo !== 'casa'}">Lo recojo, gratis</button></div>
  ${entrega.modo !== 'casa' ? `<label><span class="vh">Punto de recogida</span><select id="s-punto">${PUNTOS.map((p, i) => `<option value="${i}"${i === entrega.punto ? ' selected' : ''}>${p[0]}</option>`).join('')}</select></label>` : ''}
  <label><span class="vh">Día</span><select id="s-dia">${dias.map((d, i) => `<option value="${i}"${i === entrega.dia ? ' selected' : ''}>${d.t[0].toUpperCase() + d.t.slice(1)}</option>`).join('')}</select></label>
  <p class="tot"><span>Productos</span><span>${eur(s)}</span></p>${env ? `<p class="tot"><span>Envío a Valencia ciudad</span><span>${eur(env)}</span></p>` : ''}<p class="tot tot--f"><span>Total</span><span>${eur(s + env)}</span></p>
  ${falta > 0.004 ? `<p class="falta">Te faltan ${eur(falta)} para el pedido mínimo.</p>` : ''}<button class="bot" id="pedir"${falta > 0.004 ? ' disabled style="opacity:.5"' : ''}>Hacer el pedido</button>`;
}
$('#cesta').addEventListener('click', e => {
  const b = e.target.closest('button,a'); if (e.target === $('#cesta')) return $('#cesta').close(); if (!b) return;
  if (b.hasAttribute('data-cierra')) $('#cesta').close();
  else if (b.dataset.q) { const p = TODO.get(+b.dataset.id); const q = (cesta[p.id] || 0) + paso(p) * +b.dataset.q; if (q <= 0) delete cesta[p.id]; else cesta[p.id] = q; guarda(); }
  else if (b.dataset.modo) { entrega.modo = b.dataset.modo; entrega.dia = 0; pintaCesta(); }
  else if (b.id === 'pedir' && !b.disabled) { const d = proximos(4, entrega.modo !== 'casa')[entrega.dia]; try { localStorage.setItem('mastika-pedido', JSON.stringify({ cesta, modo: entrega.modo, punto: PUNTOS[entrega.punto][0], dia: d.t, total: suma() + (entrega.modo === 'casa' ? 5 : 0) })); } catch {} location.href = 'trastienda.html#pedido'; }
});
$('#cesta').addEventListener('change', e => { if (e.target.id === 's-dia') entrega.dia = +e.target.value; if (e.target.id === 's-punto') entrega.punto = +e.target.value; });
$('#abre-cesta').onclick = () => { pintaCesta(); $('#cesta').showModal(); };
document.addEventListener('click', e => { const b = e.target.closest('[data-mas]'); if (b) anade(+b.dataset.mas); });
$('#pide-pareja').onclick = () => anade(11513);

/* ---------- menú y avisos ---------- */
const menu = $('#menu'), bm = $('#abre-menu'); bm.onclick = () => bm.setAttribute('aria-expanded', menu.classList.toggle('on')); menu.addEventListener('click', e => { if (e.target.closest('a')) { menu.classList.remove('on'); bm.setAttribute('aria-expanded', 'false'); } });
$('#aviso-dia').textContent = `Si pides hoy, te llega el ${proximos(1)[0].c}`;

/* ---------- catálogo ---------- */
const CATS = [['todo', 'Todo'], ['verdura', 'Verdura y aromáticas'], ['fruta', 'Fruta'], ['eco', 'Ecomercado'], ['comida', 'Comida para llevar'], ['bonos', 'Bonos']];
let cat = 'todo', ver = 20; const $q = $('#q');
$('#cats').innerHTML = CATS.map(([k, n]) => `<button data-c="${k}" aria-pressed="${k === cat}">${n}</button>`).join('');
$('#cats').onclick = e => { const b = e.target.closest('button'); if (!b) return; cat = b.dataset.c; ver = 20; $$('#cats button').forEach(x => x.setAttribute('aria-pressed', x === b)); pintaCat(); };
$('#solo').onchange = () => { ver = 20; pintaCat(); }; $q.oninput = () => { ver = 20; pintaCat(); }; $('#mas').onclick = () => { ver += 20; pintaCat(); };
const desc = p => p.u === 'kg' ? 'Por kilos' : p.d.replace(/^1 (manojo|unidad)\.?$/i, (m, x) => x[0].toUpperCase() + x.slice(1)).replace(/\.$/, '');
function pintaCat() {
  const q = llano($q.value.trim()), solo = $('#solo').checked; const l = PROD.filter(p => p.c !== 'packs' || q).filter(p => (cat === 'todo' || p.c === cat) && (!solo || p.x) && (!q || llano(p.n + ' ' + p.d).includes(q))); if (cat === 'todo' && !q) l.sort((a, b) => (b.x || 0) - (a.x || 0));
  $('#cuantos').textContent = l.length ? `${l.length} productos` : 'No tenemos nada con ese nombre. Prueba con otro.'; $('#mas').parentElement.hidden = l.length <= ver;
  $('#rejilla').innerHTML = l.slice(0, ver).map(p => `<article class="pr"><img src="${foto(p)}" alt="${esc(p.n)}" width="300" height="254" loading="lazy">${p.x ? '<em>Cosecha propia</em>' : ''}${p.po && p.po > p.p ? '<em class="of">Oferta</em>' : ''}<div class="pr__t"><h3>${esc(p.n)}</h3><small>${esc(desc(p))}</small><div class="pr__p"><b>${p.desde ? 'Desde ' : ''}${eur(p.p)}${p.u ? '/kg' : ''}${p.po && p.po > p.p ? `<s>${eur(p.po)}</s>` : ''}</b>${p.ag ? '<button disabled>Agotado</button>' : `<button data-mas="${p.id}" aria-label="Añadir ${esc(p.n)}">+</button>`}</div></div></article>`).join('');
}
pintaCat();

/* ---------- reparto ---------- */
$('#pueblos').innerHTML = ZONAS.flatMap(z => z.l).sort().map(l => `<option value="${esc(l)}">`).join('');
export function textoZona(txt) { const r = zonaDe(txt); if (!r) return `No tengo ${esc(txt)} en la lista. Dentro de la península lo enviamos con MRW desde 6,50 €. Si vives cerca de Valencia, llámanos al <a href="tel:+34633790865">633 79 08 65</a> y lo miramos.`; const { z, l } = r; return z.mrw ? `A <b>${esc(l)}</b> lo enviamos con MRW desde <b>${eur(z.e)}</b>, según el peso. Te llega al día siguiente de salir de la huerta.` : `A <b>${esc(l)}</b> te lo llevamos nosotros por <b>${eur(z.e)}</b>, de martes a viernes. El próximo reparto al que llegas es el <b>${proximos(1)[0].t}</b>.`; }
$('#f-zona').onsubmit = e => { e.preventDefault(); const v = $('#pueblo').value.trim(); if (v) $('#zona-res').innerHTML = `<p>${textoZona(v)}</p>`; };
$('#puntos').innerHTML = PUNTOS.map(([n, d, h]) => `<li><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(n + ', ' + d + ', Valencia')}">${n}</a><time>${h}</time><span>${d}</span></li>`).join('');

/* ---------- club y boletín ---------- */
$$('[data-cada]').forEach(b => b.onclick = () => { $$('[data-cada]').forEach(x => x.setAttribute('aria-checked', x === b)); $('#club-p').textContent = b.dataset.cada === 's' ? '55,00 €' : '27,50 €'; });
$('#club-bot').onclick = () => aviso('En la web real, aquí pones tu dirección y el día de reparto');
$('#f-dto').onsubmit = e => { e.preventDefault(); $('#dto-ok').textContent = 'Apuntado. En la web real, el cupón sale en el momento.'; e.target.reset(); };

/* ---------- cajas ---------- */
let visor = null, sel = 11513, modo = 'hechas', mia = {}; const nCaja = p => p.cont.length;
$('#lista-cajas').innerHTML = CAJAS.map(p => `<button class="lc" role="radio" aria-checked="${p.id === sel}" data-id="${p.id}"><i></i><b>${esc(p.n)}</b><span>${nCaja(p)} variedades</span><em>${eur(p.p)}${p.po ? `<s>${eur(p.po)}</s>` : ''}</em></button>`).join('');
const uni = (p, q) => p.u === 'kg' ? (q === .5 ? '½ kg' : q + ' kg') : q > 1 ? q + ' ×' : '';
function pintaHecha() {
  const p = TODO.get(sel); $$('.lc').forEach(b => b.setAttribute('aria-checked', +b.dataset.id === sel)); $('#lleva-tit').textContent = 'Esta semana lleva';
  $('#lleva').innerHTML = p.cont.map(([id, q]) => { const x = TODO.get(id); return `<li><img src="${foto(x)}" alt="">${esc(x.n)} ${uni(x, q)}</li>`; }).join(''); $('#anade-caja').textContent = `Añadir por ${eur(p.p)}`; if (modo === 'hechas') llenar();
}
$('#lista-cajas').onclick = e => { const b = e.target.closest('.lc'); if (b) { sel = +b.dataset.id; pintaHecha(); } };
$('#lista-cajas').onkeydown = e => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const i = (CAJAS.findIndex(c => c.id === sel) + d + CAJAS.length) % CAJAS.length; sel = CAJAS[i].id; pintaHecha(); $$('.lc')[i].focus(); };
$('#anade-caja').onclick = () => anade(sel);
$('#cambiar-caja').onclick = () => { mia = Object.fromEntries(TODO.get(sel).cont); pestana('monta'); };
function pestana(m) { modo = m; for (const k of ['hechas', 'monta']) { $('#t-' + k).setAttribute('aria-selected', k === m); $('#t-' + k).tabIndex = k === m ? 0 : -1; $('#p-' + k).hidden = k !== m; } if (m === 'monta') pintaMonta(); llenar(); }
$('#t-hechas').onclick = () => pestana('hechas'); $('#t-monta').onclick = () => pestana('monta'); $('.pest').onkeydown = e => { if (/Arrow(Left|Right)/.test(e.key)) { pestana(modo === 'hechas' ? 'monta' : 'hechas'); $('#t-' + modo).focus(); } };
$$('[data-montar]').forEach(a => a.addEventListener('click', () => pestana('monta')));
let mf = 'verdura'; const MF = [['verdura', 'Verdura'], ['fruta', 'Fruta'], ['eco', 'Despensa']]; $('#monta-fil').innerHTML = MF.map(([k, n]) => `<button data-f="${k}" aria-pressed="${k === mf}">${n}</button>`).join('');
$('#monta-fil').onclick = e => { const b = e.target.closest('button'); if (!b) return; mf = b.dataset.f; $$('#monta-fil button').forEach(x => x.setAttribute('aria-pressed', x === b)); pintaMonta(); };
const tarjeta = p => { const q = mia[p.id] || 0; return `<img src="${foto(p)}" alt="" loading="lazy"><div>${esc(p.n)}<b>${eur(p.p)}${p.u ? '/kg' : ''}</b></div><p><button data-d="-1" aria-label="Quitar ${esc(p.n)}"${q ? '' : ' disabled style="opacity:.3"'}>−</button><span>${q ? (p.u ? (q + '').replace('.', ',') + ' kg' : q) : ''}</span><button data-d="1" aria-label="Poner ${esc(p.n)}">+</button></p>`; };
function pintaMonta() { const l = PROD.filter(p => p.c === mf && !p.ag && !p.desde || (p.c === mf && p.desde)); $('#monta').innerHTML = l.map(p => `<div class="mt${mia[p.id] ? ' si' : ''}" data-id="${p.id}">${tarjeta(p)}</div>`).join(''); pieMonta(); }
function pieMonta() { const t = Object.entries(mia).reduce((s, [k, q]) => s + TODO.get(+k).p * q, 0); $('#barra').style.width = Math.min(100, t * 10) + '%'; $('#monta-txt').textContent = !t ? 'Ve pulsando el + y mira cómo se llena.' : t < 10 ? `${eur(t)}. Te faltan ${eur(10 - t)} para el pedido mínimo.` : `${eur(t)}. Ya puedes pedirla.`; }
$('#monta').onclick = e => { const b = e.target.closest('[data-d]'); if (!b) return; const c = b.closest('.mt'), p = TODO.get(+c.dataset.id), d = +b.dataset.d; const q = Math.max(0, (mia[p.id] || 0) + d * paso(p)); if (q) mia[p.id] = q; else delete mia[p.id]; c.classList.toggle('si', !!q); c.innerHTML = tarjeta(p); c.querySelector(`[data-d="${d}"]`)?.focus({ preventScroll: true }); pieMonta(); llenar(); };
$('#vaciar-mia').onclick = () => { mia = {}; pintaMonta(); llenar(); };
$('#anade-mia').onclick = () => { const n = Object.keys(mia).length; if (!n) return aviso('Tu caja está vacía'); for (const k in mia) cesta[k] = (cesta[k] || 0) + mia[k]; guarda(); aviso('Tu caja está en la cesta'); };
function llenar() { const l = modo === 'hechas' ? TODO.get(sel).cont : Object.entries(mia).map(([k, q]) => [+k, q]); $('#visor-txt').textContent = modo === 'hechas' ? TODO.get(sel).n : l.length ? `Tu caja, con ${l.length} ${l.length === 1 ? 'producto' : 'productos'}` : 'Tu caja está vacía'; visor?.poner(l, modo + (modo === 'hechas' ? sel : '')); }
$('#sacudir').onclick = () => visor?.sacudir(); pintaHecha();

/* ---------- 3D: se carga después de pintar la página ---------- */
const haz3d = () => { try { const c = document.createElement('canvas'); return !!(window.WebGL2RenderingContext && c.getContext('webgl2')); } catch { return false; } };
const sin3d = () => document.documentElement.classList.add('sin3d');
const mz = (a, b, t) => a.map((x, i) => Math.round(x + (b[i] - x) * t)); const CIELO = [[[253, 236, 222], [233, 240, 216]], [[224, 239, 246], [231, 239, 214]], [[250, 243, 226], [234, 238, 211]], [[252, 228, 196], [246, 224, 196]]];
async function portada() {
  const { crearPortada, ETIQUETAS } = await import('./portada3d.js'); const F = await import('./foto3d.js'); const P = crearPortada($('#lienzo')); await F.listo(); await P.arranca(); window.__portada = P; const fija = $('#fija'), es = $('#escena'), pasos = $$('.paso'), marcas = $$('.marcas li');
  const cont = $('#etiquetas'), chico = () => innerWidth < 900; const { Vector3 } = await import('three'); const E = ETIQUETAS.map(e => { const p = TODO.get(e.id), b = document.createElement('button'); b.className = 'etq' + (e.d === 'a' ? ' arr' : ''); b.innerHTML = `${esc(p.n)}<b>${eur(p.p)}${p.u ? '/kg' : ''}</b>`; b.setAttribute('aria-label', `Añadir ${p.n}`); b.onclick = () => anade(e.id, 1); cont.appendChild(b); return { ...e, b, v: new Vector3(...e.p) }; });
  const enMovil = new Set([1410, 1384, 1405, 1363]); let act = -1, sky = '';
  const leer = () => { const r = es.getBoundingClientRect(), alto = fija.offsetHeight, tope = parseFloat(getComputedStyle(fija).top) || 0; P.ir(Math.max(0, Math.min(3, (tope - r.top) / (r.height - alto) * 3.15 - .07))); };
  addEventListener('scroll', leer, { passive: true }); addEventListener('resize', leer); leer();
  P.alPaso.push(sm => {
    const i = Math.round(sm), c = Math.abs(sm - i) < .34 ? i : -1; if (c !== act) { act = c; pasos.forEach((p, k) => p.classList.toggle('ver', k === c)); } marcas.forEach((m, k) => m.classList.toggle('on', k === i));
    const a = Math.min(2, Math.floor(sm)), k = sm - a, s1 = mz(CIELO[a][0], CIELO[a + 1][0], k), s2 = mz(CIELO[a][1], CIELO[a + 1][1], k), n = `linear-gradient(rgb(${s1}),rgb(${s2}))`; if (n !== sky) { fija.style.background = sky = n; P.fondo(s1, s2); }
    const on = sm > .78 && sm < 1.1; for (const e of E) { const v = on && (!chico() || (enMovil.has(e.id) && (innerWidth > 350 || (e.id !== 1363 && e.id !== 1405)))); if (v !== e.on) { e.on = v; e.b.classList.toggle('on', v); e.b.tabIndex = v ? 0 : -1; } if (v) { const q = P.punto(e.v, P.isla), w = e.b.offsetWidth, h = e.b.offsetHeight; const x = Math.max(6, Math.min(P.W - w - 6, q.x - w / 2)), y = e.d === 'a' ? q.y - h - 18 : q.y + 18; e.b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; } }
  });
  await P.lista; document.documentElement.classList.add('listo3d');
}
async function elVisor() { const { crearVisor } = await import('./visor3d.js'); await (await import('./foto3d.js')).listo(); const v = crearVisor($('#visor')); await v.prepara(); visor = v; window.__visor = v; llenar(); }
if (haz3d()) { const arranca = () => { portada().catch(e => { console.error(e); sin3d(); }); const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); elVisor().catch(e => { console.error(e); sin3d(); }); } }, { rootMargin: '700px' }); io.observe($('#visor')); }; 'requestIdleCallback' in window ? requestIdleCallback(arranca, { timeout: 400 }) : setTimeout(arranca, 120); } else sin3d();

pintaCuenta(); montarChat({ anade, textoZona });
