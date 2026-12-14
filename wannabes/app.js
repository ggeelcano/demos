// Wannabes* · tienda de muestra: carrito, ficha, buscador, menú, pestañas, colecciones y avisos.
(() => {
  const D = window.WANNABES, P = D.P;
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const euro = n => n.toFixed(2).replace('.', ',') + ' €';
  const h = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const foto = (id, k) => `img/p/${id}-${k == null ? P[id].f[0] : k}.webp`;
  const header = $('.header');

  // ---------- aviso ----------
  let tAviso;
  function aviso(t) { const a = $('#aviso'); a.textContent = t; a.hidden = false; clearTimeout(tAviso); tAviso = setTimeout(() => a.hidden = true, 4200); }

  // ---------- paneles con foco atrapado ----------
  const velo = $('#velo'); let abierto = null, volver = null;
  function abrir(el, desde) {
    cerrar(true); abierto = el; volver = desde || document.activeElement;
    el.hidden = false; if (el.id === 'menuMovil' || el.id === 'cesta') velo.hidden = false;
    document.body.style.overflow = 'hidden';
    const f = el.querySelector('input, button, a[href]'); if (f) f.focus({ preventScroll: true });
    if (el.id === 'menuMovil') $('#abrirMenu').setAttribute('aria-expanded', 'true');
  }
  function cerrar(sinFoco) {
    if (!abierto) return; abierto.hidden = true; velo.hidden = true; document.body.style.overflow = '';
    if (abierto.id === 'menuMovil') $('#abrirMenu').setAttribute('aria-expanded', 'false');
    abierto = null; if (!sinFoco && volver && volver.focus) volver.focus({ preventScroll: true });
  }
  velo.addEventListener('click', () => cerrar());
  document.addEventListener('keydown', e => {
    if (!abierto) return;
    if (e.key === 'Escape') { e.preventDefault(); cerrar(); }
    if (e.key === 'Tab') { const f = $$('button:not([disabled]), a[href], input', abierto).filter(x => x.offsetParent !== null); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
  });
  document.addEventListener('click', e => { if (e.target.closest('[data-cierra]')) cerrar(); });
  $('#ficha').addEventListener('click', e => { if (e.target.id === 'ficha') cerrar(); });

  // ---------- menú y enlaces internos ----------
  $('#abrirMenu').addEventListener('click', e => abrir($('#menuMovil'), e.currentTarget));
  $('#cerrarMenu').addEventListener('click', () => cerrar());
  function irA(dest) { const y = dest.getBoundingClientRect().top + scrollY - header.offsetHeight - 8; scrollTo({ top: y, behavior: quieto ? 'auto' : 'smooth' }); }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    if (a.dataset.aviso) { e.preventDefault(); cerrar(true); aviso(a.dataset.aviso === 'cuenta' ? 'En la tienda de verdad aquí entras a tu cuenta: pedidos y direcciones.' : 'En la tienda de verdad aquí van vuestros textos legales de Shopify.'); return; }
    const dest = document.getElementById(a.getAttribute('href').slice(1)); if (!dest) return;
    e.preventDefault(); if (abierto) cerrar(true);
    if (a.dataset.tab) activarTab(a.dataset.tab);
    irA(dest);
  });

  // ---------- pestañas ----------
  const tabs = $$('.tabs [role="tab"]');
  function activarTab(k, foco) {
    tabs.forEach(b => { const on = b.dataset.t === k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; $('#panel-' + b.dataset.t).hidden = !on; if (on && foco) b.focus(); });
  }
  tabs.forEach(b => b.addEventListener('click', () => activarTab(b.dataset.t)));
  $('.tabs').addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const i = tabs.findIndex(b => b.getAttribute('aria-selected') === 'true'); activarTab(tabs[(i + d + tabs.length) % tabs.length].dataset.t, true); });

  // ---------- tarjeta (para buscador y colecciones) ----------
  function card(id) {
    const p = P[id];
    return `<article class="card"><button type="button" class="card-img" data-ficha="${id}" aria-label="Ver ${h(p.n)}"><img src="${foto(id)}" alt="${h(p.n)}" loading="lazy">${p.f[1] != null ? `<img class="alt" src="${foto(id, p.f[1])}" alt="" loading="lazy">` : ''}${p.ag ? '<span class="badge gris">Agotado</span>' : p.an ? '<span class="badge">Sale</span>' : ''}</button>
      <div class="card-txt"><h3 class="card-nom"><button type="button" data-ficha="${id}">${h(p.n)}</button></h3><p class="card-pr">${p.an ? `<s>${euro(p.an)}</s> ` : ''}<b${p.an ? ' class="rebaja"' : ''}>${euro(p.pr)}</b></p></div></article>`;
  }

  // ---------- colecciones (seasons) ----------
  const SEAS = [['SEASON 0 “LA ORIGINAL”', ['sudadera-la-original-en-glacier-gray']], ['SEASON 1 WANNABES* RESORT', ['bojit-cap', 'iconic-t-shirt']], ['SEASON 2 BOARD GAMES', ['board-games-crewneck', 'wnbs-crewneck', 'iconic-crewneck', 'chess-t-shirt', 'department-t-shirt', 'wannabes-spanish-deck']], ['SEASON 3 CASA DO SURF CRIATIVO', ['summer-jacket', 'summer-jacket-navy', 'praia-t-shirt', 'casa-do-surf-t-shirt', 'casa-do-surf-women-t-shirt', 'avo-women-t-shirt', 'iconic-cap']]];
  const sp = $('#seasonPanel');
  $$('[data-season]').forEach(b => b.addEventListener('click', () => {
    const k = +b.dataset.season, ya = b.getAttribute('aria-expanded') === 'true';
    $$('[data-season]').forEach(x => x.setAttribute('aria-expanded', 'false'));
    if (ya) { sp.hidden = true; return; }
    b.setAttribute('aria-expanded', 'true');
    sp.innerHTML = `<h3>${SEAS[k][0]}</h3><div class="grid">${SEAS[k][1].map(card).join('')}</div>`; sp.hidden = false;
    irA(sp);
  }));
  $$('[data-season]').forEach(b => { b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'seasonPanel'); });

  // ---------- carrito ----------
  let C = []; try { C = JSON.parse(localStorage.getItem('wannabes.carrito') || '[]').filter(x => P[x.id]); } catch (e) { C = []; }
  const guardar = () => { try { localStorage.setItem('wannabes.carrito', JSON.stringify(C)); } catch (e) { } };
  function addCart(id, talla, n = 1) {
    const p = P[id]; if (!p) return;
    const t = talla || (p.t.length ? null : 'Única'); if (!t) { abrirFicha(id); aviso('Elige tu talla'); return; }
    const x = C.find(c => c.id === id && c.t === t); if (x) x.n += n; else C.push({ id, t, n });
    guardar(); pintar(); aviso(`Añadido: ${p.n}${t !== 'Única' ? ' · talla ' + t : ''}`);
    const b = $('#abrirCesta'); b.animate && !quieto && b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 380 });
  }
  function pintar() {
    const n = C.reduce((s, c) => s + c.n, 0), tot = C.reduce((s, c) => s + c.n * P[c.id].pr, 0);
    const cn = $('#contador'); cn.textContent = n; cn.hidden = !n; $('#abrirCesta').setAttribute('aria-label', `Carrito, ${n} ${n === 1 ? 'producto' : 'productos'}`);
    $('#cesTotal').textContent = euro(tot);
    const falta = D.gratis - tot;
    $('#cesEnvioT').innerHTML = !C.length ? 'Envío gratis a partir de 80 €' : falta > 0 ? `Te faltan <b>${euro(falta)}</b> para el envío gratis` : '<b>Tienes el envío gratis</b> (24/48 h)';
    $('#cesEnvioB').style.width = Math.min(100, tot / D.gratis * 100) + '%';
    $('#cesLista').innerHTML = C.length ? C.map((c, i) => { const p = P[c.id]; return `<li><img src="${foto(c.id)}" alt=""><div><h3>${h(p.n)}</h3><p>${c.t === 'Única' ? 'Talla única' : 'Talla ' + h(c.t)}</p><div class="cant"><button type="button" data-menos="${i}" aria-label="Quitar uno">−</button><span>${c.n}</span><button type="button" data-mas="${i}" aria-label="Añadir uno">+</button></div><br><button type="button" class="quitar" data-quitar="${i}">Eliminar</button></div><b>${euro(p.pr * c.n)}</b></li>`; }).join('') : '<li class="ces-vacia">Tu carrito está vacío</li>';
    $('#pagar').disabled = !C.length;
  }
  $('#cesLista').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.mas) C[+b.dataset.mas].n++;
    else if (b.dataset.menos) { const c = C[+b.dataset.menos]; c.n--; if (!c.n) C.splice(+b.dataset.menos, 1); }
    else if (b.dataset.quitar) C.splice(+b.dataset.quitar, 1);
    else return;
    guardar(); pintar();
  });
  $('#abrirCesta').addEventListener('click', e => abrir($('#cesta'), e.currentTarget));
  $('#pagar').addEventListener('click', () => aviso('En la tienda de verdad aquí se paga con el checkout de Shopify (tarjeta, Bizum, Apple Pay…).'));
  pintar();

  // ---------- ficha ----------
  function abrirFicha(id, desde) {
    const p = P[id]; let k = 0, talla = null;
    const caja = $('#fichaCaja');
    const tallas = p.t.length ? `<p class="tallas-t">Talla</p><div class="tallas" role="group" aria-label="Talla">${p.t.map(t => `<button type="button" data-v="${h(t)}" aria-pressed="false"${p.ta.includes(t) ? ' disabled aria-label="' + h(t) + ', agotada"' : ''}>${h(t)}</button>`).join('')}</div>` : '';
    caja.innerHTML = `<button type="button" class="ic-btn fi-cerrar" data-cierra aria-label="Cerrar">${'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>'}</button>
      <div class="fi-fotos"><div class="fi-grande"><img id="fiImg" src="${foto(id, p.f[0])}" alt="${h(p.n)}"></div>
        <div class="fi-minis">${p.f.map((f, i) => `<button type="button" data-k="${f}" aria-current="${!i}" aria-label="Foto ${i + 1}"><img src="${foto(id, f)}" alt=""></button>`).join('')}</div></div>
      <div class="fi-txt"><h2 id="fichaTit">${h(p.n)}</h2>
        <p class="pr-precio">${p.an ? `<s>${euro(p.an)}</s> <span class="rebaja">${euro(p.pr)}</span>` : euro(p.pr)}</p>
        ${tallas}
        <button type="button" class="btn ancho" id="fiAdd"${p.ag ? ' disabled' : ''}>${p.ag ? 'Agotado' : 'Añadir al carrito'}</button>
        ${window.WBProbador && window.WBProbador.tiene(id) ? `<button type="button" class="btn btn-sec ancho fi-3d" id="fi3d">Pruébatelo en 3D</button>` : ''}
        <p class="pr-desc" style="margin-top:18px">${h(p.d)}</p>
        <p class="fi-envio">Envíos 24/48 h. Gratis a partir de 80 €.</p></div>`;
    abrir($('#ficha'), desde);
    caja.scrollTop = 0;
    caja.querySelectorAll('.fi-minis button').forEach(b => b.addEventListener('click', () => { $('#fiImg').src = foto(id, b.dataset.k); caja.querySelectorAll('.fi-minis button').forEach(x => x.setAttribute('aria-current', x === b)); }));
    caja.querySelectorAll('.tallas button').forEach(b => b.addEventListener('click', () => { talla = b.dataset.v; caja.querySelectorAll('.tallas button').forEach(x => x.setAttribute('aria-pressed', x === b)); }));
    const add = $('#fiAdd'); add.addEventListener('click', () => { if (p.t.length && !talla) { aviso('Elige tu talla'); return; } addCart(id, talla); cerrar(true); abrir($('#cesta')); });
    const b3 = $('#fi3d'); if (b3) b3.addEventListener('click', () => { cerrar(true); window.WBProbador.elegir(null, id, true); });
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-ficha]'); if (b) abrirFicha(b.dataset.ficha, b); });

  // ---------- buscador ----------
  const q = $('#q'), res = $('#busRes');
  $('#abrirBuscar').addEventListener('click', e => { abrir($('#buscador'), e.currentTarget); buscar(); });
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const SIN = { chaqueta: 'jacket', sudadera: 'crewneck hoodie', camiseta: 't-shirt', gorra: 'cap', sobrecamisa: 'jacket', baraja: 'deck', cartas: 'deck' };
  function buscar() {
    let t = norm(q.value.trim()); for (const [a, b] of Object.entries(SIN)) if (t.includes(a)) t = t.replace(a, b);
    const ids = Object.keys(P).filter(id => !t || t.split(/\s+/).some(w => norm(P[id].n + ' ' + P[id].d).includes(w)));
    res.innerHTML = ids.length ? `<p>${t ? ids.length + ' resultados' : 'Todos los productos'}</p><div class="grid">${ids.map(card).join('')}</div>` : '<p>No hay resultados. Prueba con «jacket», «crewneck» o «cap».</p>';
  }
  q.addEventListener('input', buscar);
  $('#busForm').addEventListener('submit', e => { e.preventDefault(); buscar(); });
  res.addEventListener('click', e => { if (e.target.closest('[data-ficha]')) { /* la ficha se abre encima */ } });

  // ---------- boletín ----------
  $('#boletin').addEventListener('submit', e => { e.preventDefault(); aviso('¡Gracias! En la tienda de verdad te llegaría el correo de bienvenida a la comunidad.'); e.target.reset(); });

  window.WB = { addCart, abrirFicha, aviso, euro, irA, cerrar, foto };
})();

// aparición suave al hacer scroll (sin JS o con «reducir movimiento» se ve todo desde el principio)
(() => {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const els = document.querySelectorAll('.sec-tit, .card, .lookbook li, .brand-img, .seasons li, .ventajas li');
  document.documentElement.classList.add('js-revela');
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
  els.forEach(el => { el.classList.add('revela'); io.observe(el); });
})();
