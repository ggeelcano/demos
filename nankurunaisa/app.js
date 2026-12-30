// Tienda: probador, ficha, cesta, buscador, filtros y guía de tallas. Datos en datos.js (los genera _tools/build.mjs)
(() => {
  const { P, G, PR, PL } = window.NK, B = document.documentElement.dataset.b || '';
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const por = Object.fromEntries(P.map(p => [p.s, p])), planas = new Set(PL);
  const euro = n => (Number.isInteger(n) ? n : n.toFixed(2).replace('.', ',')) + ' €';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const vari = (p, id) => p.op ? p.op.v.find(v => v.id === id) || p.op.v[0] : null;
  const hay = p => p.t.filter(t => !(p.ag || []).includes(t));
  const foto = (p, v) => `${p.s}-${v ? v.f[0] : p.f[0]}`;
  const mini = n => `<span class="mf"><img src="${B}img/p/${n}-m.webp" alt="" width="520" height="650"${planas.has(n) ? ' class="plana"' : ''}></span>`;
  const look = (p, v) => (v && v.look) || p.look;
  const nombreTalla = (p, t) => p.para[0] === 'kids' ? `${t} años` : `talla ${t}`;

  // ---------- ventanas ----------
  const abre = id => { const d = $('#' + id); if (d && !d.open) d.showModal(); return d; };
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-abre]'); if (a) { if (a.dataset.abre === 'buscar') busca(''); abre(a.dataset.abre); }
    const c = e.target.closest('[data-cierra]'); if (c) c.closest('dialog').close();
    if (e.target.matches && e.target.matches('dialog')) { const r = e.target.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) e.target.close(); }
  });

  // ---------- grupos de opciones (se recorren también con las flechas) ----------
  const marca = (g, b) => $$('[role=radio]', g).forEach(x => { x.setAttribute('aria-checked', x === b); x.tabIndex = x === b ? 0 : -1; });
  document.addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], g = d && e.target.closest && e.target.closest('[role=radiogroup]'); if (!g) return;
    const l = $$('[role=radio]:not(:disabled)', g), i = l.indexOf(e.target); if (i < 0) return; e.preventDefault();
    const s = l[(i + d + l.length) % l.length], v = s.dataset.v, q = s.dataset.q, t = s.dataset.t; s.click(); const f = v ? `[data-v="${v}"]` : q ? `[data-q="${q}"]` : `[data-t="${t}"]`; const n = $(f, document.contains(g) ? g : document); n && n.focus();
  });
  function opciones(p, est, id) {
    const v = vari(p, est.v), libres = hay(p), uno = est.t || libres[0]; let h = '';
    if (p.op) h += `<div class="op"><p class="op-t" id="${id}-c"><span>${p.op.n}: <b>${esc(v.n)}</b></span></p><div class="colores" role="radiogroup" aria-labelledby="${id}-c">${p.op.v.map(x => `<button type="button" role="radio" data-v="${x.id}" aria-checked="${x === v}" tabindex="${x === v ? 0 : -1}" aria-label="${esc(x.n)}" title="${esc(x.n)}" style="--c:${x.h}${x.h2 ? `;--c2:${x.h2}` : ''}"></button>`).join('')}</div></div>`;
    if (p.t.length > 1) h += `<div class="op op-talla"><p class="op-t"><span id="${id}-t">${p.para[0] === 'kids' ? 'Edad, en años' : 'Talla'}<b class="pide"></b></span>${$('#guia') ? '<button type="button" data-abre="guia">Guía de tallas</button>' : ''}</p><div class="tallas" role="radiogroup" aria-labelledby="${id}-t">${p.t.map(t => { const no = !libres.includes(t); return `<button type="button" role="radio" data-t="${t}" aria-checked="${t === est.t}" tabindex="${t === uno ? 0 : -1}"${no ? ` disabled title="Agotada" aria-label="${t}, agotada"` : ''}>${t}</button>`; }).join('')}</div></div>`;
    else if (p.t.length) h += '<p class="op">Talla única</p>';
    return h;
  }
  function eligeTalla(c, est, b) { est.t = b.dataset.t; marca(b.parentNode, b); const o = $('.op-talla', c); o.classList.remove('falta'); $('.pide', o).textContent = ''; }
  function compra(c, p, est) {
    if (p.t.length > 1 && !est.t) { const o = $('.op-talla', c); o.classList.add('falta'); $('.pide', o).textContent = p.para[0] === 'kids' ? ': elige una edad' : ': elige una talla'; const l = $('[role=radio]:not(:disabled)', o); l.focus(); avisa(p.para[0] === 'kids' ? 'Elige una edad para añadirla a la cesta' : 'Elige una talla para añadirla a la cesta'); return; }
    const v = vari(p, est.v), t = p.t.length === 1 ? p.t[0] : est.t || ''; const l = cesta.find(x => x.s === p.s && x.v === (v ? v.id : '') && x.t === t);
    if (l) l.n++; else cesta.push({ s: p.s, v: v ? v.id : '', t, n: 1 }); guarda(); abre('cesta');
  }
  let reloj; const avisa = t => { const x = $('.toast'); x.textContent = t; x.hidden = false; clearTimeout(reloj); reloj = setTimeout(() => { x.hidden = true; }, 3200); };

  // ---------- cesta ----------
  let cesta = []; const lee = () => { try { cesta = JSON.parse(localStorage.getItem('nk-cesta')) || []; } catch { cesta = []; } cesta = cesta.filter(l => por[l.s] && l.n > 0); };
  const guarda = () => { try { localStorage.setItem('nk-cesta', JSON.stringify(cesta)); } catch { } pintaCesta(); };
  function pintaCesta() {
    const n = cesta.reduce((a, l) => a + l.n, 0), c = $('.cuenta'); c.hidden = !n; c.textContent = n;
    $('.cab-cesta').setAttribute('aria-label', n ? `Abrir la cesta: ${n} ${n === 1 ? 'producto' : 'productos'}` : 'Abrir la cesta');
    const L = $('#cesta-l'), F = $('#cesta-p'); F.hidden = !n;
    if (!n) { L.innerHTML = `<div class="vacia"><p>Todavía no has añadido nada.</p><a class="btn" href="${B}tienda/">Ver la tienda</a></div>`; return; }
    L.innerHTML = cesta.map((l, i) => { const p = por[l.s], v = p.op ? vari(p, l.v) : null; return `<div class="linea">${mini(foto(p, v))}<div><h3><a href="${B}p/${p.s}/">${esc(p.n)}</a></h3><p>${esc([v && v.n, l.t && l.t !== 'Única' && nombreTalla(p, l.t)].filter(Boolean).join(', ').replace(/^./, c => c.toUpperCase()))}</p><div class="cant"><button type="button" data-menos="${i}" aria-label="Quitar una ${esc(p.n)}">−</button><span>${l.n}</span><button type="button" data-mas="${i}" aria-label="Añadir otra ${esc(p.n)}">+</button></div></div><p class="precio">${euro(p.pr * l.n)}</p></div>`; }).join('');
    F.innerHTML = `<p class="total"><span>Total</span><span>${euro(cesta.reduce((a, l) => a + l.n * por[l.s].pr, 0))}</span></p><p>El envío es gratis.</p><button type="button" class="btn" data-pagar>Finalizar compra</button><p class="eco" role="status"></p>`;
  }
  $('#cesta').addEventListener('click', e => {
    const m = e.target.closest('[data-menos],[data-mas]');
    if (m) { const mas = m.dataset.mas != null, i = +(mas ? m.dataset.mas : m.dataset.menos); cesta[i].n += mas ? 1 : -1; if (!cesta[i].n) cesta.splice(i, 1); guarda(); ($(mas ? `[data-mas="${i}"]` : `[data-menos="${i}"]`) || $('#cesta [data-cierra]')).focus(); }
    if (e.target.closest('[data-pagar]')) $('#cesta-p .eco').textContent = 'Esta tienda es una muestra: aquí se abriría el pago con tarjeta.';
  });
  addEventListener('storage', () => { lee(); pintaCesta(); }); addEventListener('pageshow', e => { if (e.persisted) { lee(); pintaCesta(); } });
  lee(); pintaCesta();

  // ---------- buscador ----------
  const plano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const indice = P.map(p => [p, plano([p.n, p.tipo, p.tipo + 's', p.para.join(' '), p.para[0] === 'kids' ? 'niño niña niños niñas' : '', p.col, p.d, p.op ? p.op.v.map(v => v.n).join(' ') : ''].join(' '))]);
  function busca(t) {
    const q = plano(t).split(/\s+/).filter(Boolean), r = q.length ? indice.filter(([, x]) => q.every(w => x.includes(w))).map(([p]) => p) : P.slice(0, 6);
    $('#q-r').innerHTML = r.length ? r.map(p => `<a href="${B}p/${p.s}/">${mini(foto(p))}${esc(p.n)}<small>${euro(p.pr)}</small></a>`).join('') : `<p>No hay nada con «${esc(t)}». Prueba con «sudadera», «gorra» o «rosa».</p>`;
    $('#q-n').textContent = q.length ? `${r.length} resultados` : ''; if (!t) $('#q').value = '';
  }
  $('#q').addEventListener('input', e => busca(e.target.value));

  // ---------- modelo que gira ----------
  const PAUSA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12M15 6v12"/></svg>', SIGUE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 5.8v12.4L18 12 8.5 5.8Z"/></svg>';
  function modelo(caja) {
    const bp = $('[data-pausa]', caja); let antes = null;
    const g = new Giro(caja, { base: B, alCambiar(v, para) { $$('[data-ver]', caja).forEach(b => b.setAttribute('aria-pressed', v === (b.dataset.ver === '0' ? 'delante' : 'detras'))); if (para !== antes) { antes = para; bp.innerHTML = para ? SIGUE : PAUSA; bp.setAttribute('aria-label', para ? 'Que gire solo' : 'Parar el giro'); } } });
    caja.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.paso) g.paso(+b.dataset.paso); else if (b.dataset.ver) g.mira(+b.dataset.ver); else if (b.dataset.pausa != null) g.parar(!g.pausa); });
    g.alCambiar('delante', g.pausa); return g;
  }
  const calma = f => 'requestIdleCallback' in window ? requestIdleCallback(f, { timeout: 4000 }) : setTimeout(f, 1500);

  // ---------- probador de la portada ----------
  const prob = $('#probador');
  if (prob) {
    const caja = $('#giro'), g = modelo(caja), F = $('#prob-ficha'), T = $('#tira'), quien = $('.quien', prob);
    const e = { p: por[PR[0]], q: 'o', v: null, t: null }; const id = () => `${e.q}-${look(e.p, vari(e.p, e.v))}`;
    const lista = () => PR.map(s => por[s]).filter(p => e.q === 'a' || p.para.includes('hombre'));
    const tira = () => { T.innerHTML = lista().map(p => `<li><button type="button" data-s="${p.s}" aria-pressed="${p === e.p}"><span><img src="${B}img/giro/${e.q}-${look(p, vari(p))}/mini.webp" width="220" height="275" alt=""></span>${esc(p.c)}</button></li>`).join(''); };
    const ficha = () => { const p = e.p; F.innerHTML = `<h2><a href="p/${p.s}/">${esc(p.n)}</a></h2><p class="precio">${euro(p.pr)}</p><p class="desc">${esc(p.d)}</p>${opciones(p, e, 'pr')}<button type="button" class="btn" data-compra>Añadir a la cesta</button><a class="enlace" href="p/${p.s}/">Ver fotos y medidas</a>`; caja.setAttribute('aria-label', `Modelo con la ${p.n}. Con las flechas del teclado lo giras.`); };
    const pon = o => g.pon(id(), o);
    const elige = (s, o) => { const p = por[s]; if (!p) return; if (p !== e.p) { e.p = p; e.v = null; e.t = null; } if (!p.para.includes('hombre') && e.q === 'o') { e.q = 'a'; marca(quien, $('[data-q=a]', quien)); tira(); } $$('button', T).forEach(b => b.setAttribute('aria-pressed', b.dataset.s === s)); ficha(); pon(o); const b = $(`[data-s="${s}"]`, T); if (b) { const l = b.parentNode; T.scrollTo({ left: l.offsetLeft - (T.clientWidth - l.offsetWidth) / 2, behavior: 'smooth' }); } };
    quien.addEventListener('click', ev => { const b = ev.target.closest('[data-q]'); if (!b || b.dataset.q === e.q) return; e.q = b.dataset.q; marca(quien, b); if (e.q === 'o' && !e.p.para.includes('hombre')) { e.p = por[PR[0]]; e.v = e.t = null; ficha(); } tira(); pon(); });
    T.addEventListener('click', ev => { const b = ev.target.closest('[data-s]'); if (b) elige(b.dataset.s); });
    T.addEventListener('pointerover', ev => { const b = ev.target.closest('[data-s]'); if (b) g.carga(`${e.q}-${look(por[b.dataset.s], vari(por[b.dataset.s]))}`); });
    F.addEventListener('click', ev => { const v = ev.target.closest('[data-v]'), t = ev.target.closest('[data-t]'); if (v) { e.v = v.dataset.v; ficha(); $(`[data-v="${e.v}"]`, F).focus({ preventScroll: true }); pon(); } else if (t) eligeTalla(F, e, t); else if (ev.target.closest('[data-compra]')) compra(F, e.p, e); });
    const pide = new URLSearchParams(location.search).get('prueba'); tira(); ficha(); if (por[pide] && PR.includes(pide)) elige(pide, { desde: 0 }); else pon({ desde: 0 });
    document.addEventListener('click', ev => { const a = ev.target.closest('[data-probar]'); if (!a || ev.ctrlKey || ev.metaKey || ev.shiftKey) return; ev.preventDefault(); elige(a.dataset.probar, { desde: 0 }); prob.scrollIntoView({ block: 'start' }); caja.focus({ preventScroll: true }); });
    addEventListener('load', () => calma(() => lista().slice(0, 4).forEach(p => g.carga(`${e.q}-${look(p, vari(p))}`))));
  }

  // ---------- ficha de producto ----------
  const prod = $('.prod');
  if (prod) {
    const p = por[prod.dataset.s], F = $('#compra'), gal = $('#prod-f'), pg = $('#prod-giro'), e = { v: null, t: null, q: p.para.includes('hombre') ? 'o' : 'a' }; let g = null;
    const pinta = () => { F.innerHTML = opciones(p, e, 'fi') + '<button class="btn">Añadir a la cesta</button>'; };
    const fotos = () => { const v = p.op ? vari(p, e.v).id : '', l = $$('figure', gal); l.forEach(f => { f.hidden = !!f.dataset.color && f.dataset.color !== v; }); l.filter(f => f.dataset.color === v).concat(l.filter(f => f.dataset.color !== v)).forEach(f => gal.append(f)); const altas = $$('figure:not([hidden]):not(.ancha)', gal); l.forEach(f => f.classList.remove('sola')); if ((altas.length + (pg ? 1 : 0)) % 2 && altas.length) altas.at(-1).classList.add('sola'); };
    pinta(); fotos();
    if (pg) { g = modelo($('#giro')); g.pon(`${e.q}-${look(p, vari(p))}`, { desde: 0 }); pg.addEventListener('click', ev => { const b = ev.target.closest('[data-q]'); if (b && b.dataset.q !== e.q) { e.q = b.dataset.q; marca(b.parentNode, b); g.pon(`${e.q}-${look(p, vari(p, e.v))}`); } }); }
    F.addEventListener('click', ev => { const v = ev.target.closest('[data-v]'), t = ev.target.closest('[data-t]'); if (v) { e.v = v.dataset.v; pinta(); $(`[data-v="${e.v}"]`, F).focus({ preventScroll: true }); fotos(); if (!pg) gal.scrollTo({ left: 0, behavior: 'smooth' }); if (g) g.pon(`${e.q}-${look(p, vari(p, e.v))}`); } else if (t) eligeTalla(F, e, t); });
    F.addEventListener('submit', ev => { ev.preventDefault(); compra(F, p, e); });
    const med = $('#ancho'); if (med) med.addEventListener('input', () => {
      const T = G[p.guia], x = parseFloat(med.value.replace(',', '.')), sal = $('#mi-talla'), pone = i => $$('#guia tr').forEach(r => [...r.children].forEach((c, k) => c.classList.toggle('marca', i != null && k === i + 1))); if (!(x >= 30 && x <= 90)) { sal.textContent = ''; pone(null); return; }
      let i = 0; T.pecho.forEach((c, k) => { if (Math.abs(c - x) <= Math.abs(T.pecho[i] - x)) i = k; }); const cm = String(T.pecho[i]).replace('.', ','), t = T.t[i];
      sal.textContent = x < T.pecho[0] - 2.5 ? `La más pequeña es la ${T.t[0]}, de ${cm} cm. Te quedará más ancha que la tuya.` : x > T.pecho.at(-1) + 2.5 ? `La más grande es la ${t}, de ${cm} cm. Te quedará más justa que la tuya.` : !p.t.includes(t) || (p.ag || []).includes(t) ? `Tu talla es la ${t}, de ${cm} cm. Ahora mismo está agotada.` : `Tu talla es la ${t}, de ${cm} cm.`; pone(i);
    });
  }

  // ---------- tienda ----------
  const lista = $('#lista');
  if (lista) {
    const form = $('#filtros'), orden = $('#orden'), sitio = form.parentNode, tarj = new Map($$('.tarjeta', lista).map(x => [x.dataset.s, x])), u = new URLSearchParams(location.search), N = ['para', 'tipo', 'talla'];
    N.forEach(n => u.getAll(n).forEach(v => $$(`[name="${n}"]`, form).forEach(c => { if (c.value === v) c.checked = true; }))); if (u.get('orden')) orden.value = u.get('orden');
    const aplica = () => {
      const [para, tipo, talla] = N.map(n => $$(`[name="${n}"]:checked`, form).map(c => c.value)); const t2 = p => hay(p).map(t => t === '2XL' ? 'XXL' : t);
      const r = P.filter(p => (!para.length || para.some(x => p.para.includes(x))) && (!tipo.length || tipo.includes(p.tipo)) && (!talla.length || talla.some(t => t2(p).includes(t)))); if (orden.value) r.sort((a, b) => (a.pr - b.pr) * (orden.value === 'menos' ? 1 : -1));
      tarj.forEach(x => { x.hidden = true; }); r.forEach(p => { const x = tarj.get(p.s); x.hidden = false; lista.append(x); });
      const uno = (n, v) => $$(`[name="${n}"]`, form).find(c => c.value === v).parentNode.textContent.trim(); const tit = para.length === 1 && !tipo.length ? uno('para', para[0]) : tipo.length === 1 && !para.length ? uno('tipo', tipo[0]) : 'Tienda';
      $('#tt').textContent = tit; document.title = `${tit} | Nankurunaisa`; $('#tn').textContent = `${r.length} ${r.length === 1 ? 'producto' : 'productos'}`; $('#nada').hidden = !!r.length; const k = para.length + tipo.length + talla.length; $('[type=reset]', form).hidden = !k; $('.b-filtrar').textContent = k ? `Filtrar (${k})` : 'Filtrar';
      $$('.cab-nav a').forEach(a => { if (a.textContent === tit) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
      const q = new URLSearchParams(); N.forEach((n, i) => [para, tipo, talla][i].forEach(v => q.append(n, v))); if (orden.value) q.set('orden', orden.value); history.replaceState(null, '', q.size ? '?' + q : location.pathname);
    };
    form.addEventListener('change', aplica); form.addEventListener('submit', e => e.preventDefault()); form.addEventListener('reset', () => setTimeout(aplica)); orden.addEventListener('change', aplica); $('#limpia').addEventListener('click', () => form.reset());
    const mq = matchMedia('(max-width:980px)'), coloca = () => { if (mq.matches) $('#pf-x').append(form); else { sitio.prepend(form); const d = $('#p-filtros'); if (d.open) d.close(); } }; mq.addEventListener('change', coloca); coloca(); aplica();
  }

  // ---------- novedades ----------
  $('.novedades').addEventListener('submit', e => { e.preventDefault(); const c = $('#correo'), eco = $('.pie .eco'); if (!c.checkValidity()) { eco.textContent = 'Escribe un correo válido, como nombre@correo.es.'; c.focus(); return; } eco.textContent = 'Esta tienda es una muestra: tu correo no se ha guardado.'; });
})();
