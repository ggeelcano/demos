// MS Diseño Textil · v2 · tienda, cesta, generador de camisetas y pasarela 3D
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const MS = window.MS;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const euro = n => n.toFixed(2).replace('.', ',') + ' €';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const waUrl = t => `https://wa.me/${MS.wa}?text=${encodeURIComponent(t)}`;
  const img = id => `../img/${id}.webp`;
  const escH = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const ICO = {
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8L5 8Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 10V6.5a3 3 0 0 1 6 0V10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1 2.7.1.2 1.8 2.8 4.5 3.9 1.7.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2l-.4-.3Z"/></svg>',
    prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    upload: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4m0 0-4.5 4.5M12 4l4.5 4.5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };
  const irA = sel => { const el = $(sel); if (el) el.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: 'start' }); };

  // ---------- ventanas: abrir/cerrar con foco atrapado ----------
  const abiertas = [];
  const focables = el => $$('a[href],button:not([disabled]),input:not([disabled]):not(.sr),select,textarea,[tabindex]:not([tabindex="-1"])', el).filter(x => x.offsetParent !== null || x === document.activeElement);
  const abrirVentana = (el, { fondo = null, foco = null, alCerrar = null } = {}) => {
    const previo = document.activeElement;
    document.getElementById('toast').hidden = true;
    el.hidden = false; if (fondo) fondo.hidden = false;
    document.body.style.overflow = 'hidden';
    const v = { el, fondo, previo, alCerrar };
    abiertas.push(v);
    requestAnimationFrame(() => (foco || focables(el)[0] || el).focus({ preventScroll: true }));
    return v;
  };
  const cerrarVentana = el => {
    const i = abiertas.findIndex(v => v.el === el); if (i < 0) return;
    const [v] = abiertas.splice(i, 1);
    el.hidden = true; if (v.fondo) v.fondo.hidden = true;
    if (!abiertas.length) document.body.style.overflow = '';
    if (v.alCerrar) v.alCerrar();
    if (v.previo && document.contains(v.previo)) v.previo.focus({ preventScroll: true });
  };
  document.addEventListener('keydown', e => {
    const v = abiertas[abiertas.length - 1]; if (!v) return;
    if (e.key === 'Escape') { e.preventDefault(); cerrarVentana(v.el); return; }
    if (e.key === 'Tab') {
      const f = focables(v.el); if (!f.length) return;
      const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });

  // ---------- aviso flotante ----------
  const toastEl = $('#toast'); let toastT;
  const toast = (txt, accion, fn) => {
    clearTimeout(toastT);
    toastEl.innerHTML = `<span>${escH(txt)}</span>${accion ? `<button type="button">${escH(accion)}</button>` : ''}`;
    toastEl.hidden = false;
    if (accion) $('button', toastEl).onclick = () => { toastEl.hidden = true; fn(); };
    toastT = setTimeout(() => { toastEl.hidden = true; }, 4200);
  };

  // ---------- barra superior ----------
  const msgs = $$('.topbar-msg span'); let im = 0;
  if (!quieto && msgs.length > 1) setInterval(() => { msgs[im].classList.remove('on'); im = (im + 1) % msgs.length; msgs[im].classList.add('on'); }, 4000);

  // ---------- portada ----------
  const hero = $('.hero');
  const slides = $$('.slide', hero), htabs = $$('.hero-nav button', hero);
  let is = 0, htimer;
  const irSlide = n => {
    slides[is].classList.remove('on'); htabs[is].classList.remove('on'); htabs[is].setAttribute('aria-selected', 'false');
    is = (n + slides.length) % slides.length;
    slides[is].classList.add('on'); htabs[is].classList.add('on'); htabs[is].setAttribute('aria-selected', 'true');
    $('img', slides[(is + 1) % slides.length]).loading = 'eager';
    programar();
  };
  const programar = () => { clearTimeout(htimer); if (!quieto && !hero.classList.contains('pausa')) htimer = setTimeout(() => irSlide(is + 1), 6500); };
  htabs.forEach((t, i) => t.addEventListener('click', () => irSlide(i)));
  hero.addEventListener('mouseenter', () => { hero.classList.add('pausa'); clearTimeout(htimer); });
  hero.addEventListener('mouseleave', () => { hero.classList.remove('pausa'); programar(); });
  hero.addEventListener('focusin', () => { hero.classList.add('pausa'); clearTimeout(htimer); });
  hero.addEventListener('focusout', () => { hero.classList.remove('pausa'); programar(); });
  programar();

  // ---------- menú móvil ----------
  const menu = $('#menu'), velo = $('#velo'), abrirM = $('#abrirMenu');
  const cerrarMenu = () => { menu.classList.remove('open'); velo.hidden = true; abrirM.setAttribute('aria-expanded', 'false'); if (!abiertas.length) document.body.style.overflow = ''; };
  abrirM.addEventListener('click', () => { menu.classList.add('open'); velo.hidden = false; abrirM.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden'; $('#cerrarMenu').focus(); });
  $('#cerrarMenu').addEventListener('click', () => { cerrarMenu(); abrirM.focus(); });
  velo.addEventListener('click', cerrarMenu);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { cerrarMenu(); abrirM.focus(); } });
  $$('a', menu).forEach(a => a.addEventListener('click', cerrarMenu));

  // ---------- tienda: pestañas y buscador ----------
  const rail = $('#rail'), cards = $$('.card', rail), ttabs = $$('.tabs button'), info = $('#searchInfo'), q = $('#q');
  const filtrar = tab => {
    ttabs.forEach(b => { const on = b.dataset.tab === tab; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    cards.forEach(c => c.hidden = !c.dataset.tabs.split(' ').includes(tab));
    info.hidden = true; q.value = ''; rail.scrollLeft = 0;
  };
  ttabs.forEach(b => b.addEventListener('click', () => filtrar(b.dataset.tab)));
  filtrar('top');
  $$('[data-go]').forEach(a => a.addEventListener('click', () => filtrar(a.dataset.go)));
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const buscar = () => {
    const t = norm(q.value.trim());
    if (!t) return filtrar('top');
    let n = 0;
    cards.forEach(c => { const ok = norm(c.dataset.name).includes(t) || norm(c.dataset.tabs).includes(t); c.hidden = !ok; if (ok) n++; });
    ttabs.forEach(b => { b.classList.remove('on'); b.setAttribute('aria-selected', 'false'); });
    info.hidden = false;
    info.textContent = n ? `${n} ${n === 1 ? 'prenda' : 'prendas'} para «${q.value.trim()}»` : `No tenemos «${q.value.trim()}» en la tienda, pero pregúntanos por WhatsApp: personalizamos casi cualquier textil.`;
    rail.scrollLeft = 0;
  };
  $('#buscador').addEventListener('submit', e => { e.preventDefault(); buscar(); irA('#tienda'); });
  q.addEventListener('input', () => { if (q.value.trim().length > 1 || !q.value) buscar(); });
  $$('.arrow[data-dir]').forEach(b => b.addEventListener('click', () => rail.scrollBy({ left: rail.clientWidth * 0.8 * +b.dataset.dir, behavior: quieto ? 'auto' : 'smooth' })));

  // ---------- formulario de oferta → WhatsApp ----------
  $('#formOferta').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, v = n => f.elements[n].value.trim(), err = $('#fErr');
    if (!v('nombre')) { err.hidden = false; f.elements.nombre.focus(); return; }
    err.hidden = true;
    const txt = [`Hola, soy ${v('nombre')}${v('empresa') ? ` (${v('empresa')})` : ''}.`, `Quiero oferta de: ${v('prenda')}${v('cantidad') ? `, unas ${v('cantidad')} unidades` : ''}.`, v('idea') ? `Idea: ${v('idea')}` : ''].filter(Boolean).join('\n');
    window.open(waUrl(txt), '_blank', 'noopener');
  });

  // ---------- cantidades (− / +) ----------
  const leerCant = inp => clamp(parseInt(inp.value, 10) || 1, 1, 999);
  const montarCant = (cont, alCambiar) => {
    const inp = $('input', cont);
    $$('button', cont).forEach(b => b.addEventListener('click', () => { inp.value = clamp(leerCant(inp) + +b.dataset.d, 1, 999); alCambiar(leerCant(inp)); }));
    inp.addEventListener('change', () => { inp.value = leerCant(inp); alCambiar(leerCant(inp)); });
  };
  // radios hechos con botones (role=radio)
  const montarRadios = (grupo, sel, alElegir) => {
    const bs = $$(sel, grupo);
    const marcar = b => { bs.forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); x.tabIndex = on ? 0 : -1; }); };
    bs.forEach(b => b.addEventListener('click', () => { marcar(b); alElegir(b); }));
    grupo.addEventListener('keydown', e => {
      const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!k) return;
      e.preventDefault(); const i = bs.indexOf(document.activeElement); const b = bs[(i + k + bs.length) % bs.length]; b.focus(); b.click();
    });
    const ini = bs.find(b => b.classList.contains('on')) || bs[0]; marcar(ini);
    return { marcar };
  };

  // =====================================================================
  // CESTA
  // =====================================================================
  const cesta = (() => {
    const KEY = 'ms-cesta-v2';
    let items = []; try { items = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { items = []; }
    let cp = localStorage.getItem('ms-cp') || '';
    const el = $('#cesta'), fondo = $('#capaFondo'), body = $('#cestaBody'), pie = $('#cestaPie'), boton = $('#abrirCesta'), cuenta = $('#cuenta');
    const guardar = () => { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) { try { localStorage.setItem(KEY, JSON.stringify(items.map(i => ({ ...i, img: i.img && i.img.length > 200000 ? '' : i.img })))); } catch (e2) { } } };
    const unidades = () => items.reduce((s, i) => s + i.cant, 0);
    const subtotal = () => items.reduce((s, i) => s + i.unit * i.cant, 0);
    const cpL = () => cp.replace(/\s/g, '');
    const envio = () => (cpL() === MS.cpRubi ? 0 : /^(07|35|38|51|52)/.test(cpL()) ? null : MS.envio); // null = a confirmar (Baleares, Canarias, Ceuta, Melilla)
    const txtEnvio = e => (e === null ? 'Te lo confirmamos' : e ? euro(e) : 'Gratis en Rubí');
    const pintarCuenta = () => {
      const n = unidades();
      cuenta.hidden = !n; cuenta.textContent = n;
      boton.setAttribute('aria-label', n ? `Abrir la cesta (${n} ${n === 1 ? 'producto' : 'productos'})` : 'Abrir la cesta');
    };
    const textoPedido = () => {
      const l = items.map((i, k) => `${k + 1}) ${i.nombre}${i.det.length ? ' · ' + i.det.join(' · ') : ''} · ${i.cant} ${i.cant === 1 ? 'ud.' : 'uds.'} · ${euro(i.unit * i.cant)}`);
      const e = envio();
      return ['Hola, quiero hacer este pedido:', ...l, `Subtotal: ${euro(subtotal())}`, `Envío: ${e === null ? 'a confirmar según destino' : e ? euro(e) : 'gratis (Rubí)'}`, `Total: ${euro(subtotal() + (e || 0))}${e === null ? ' + envío' : ''}`, items.some(i => i.diseno) ? 'Os mando el diseño por aquí.' : ''].filter(Boolean).join('\n');
    };
    const render = () => {
      if (!items.length) {
        body.innerHTML = `<div class="cesta-vacia">${ICO.bag}<p>Tu cesta está vacía.</p><a class="btn red sm" href="#disena" data-cerrar>Diseñar una camiseta</a></div>`;
        pie.innerHTML = ''; pie.hidden = true; return;
      }
      pie.hidden = false;
      body.innerHTML = items.map((i, k) => `<div class="c-item" data-k="${k}">
        ${i.img ? `<img src="${i.img}" alt="">` : '<img alt="">'}
        <div>
          <h3>${escH(i.nombre)}</h3>
          <p class="c-det">${i.det.map(escH).join(' · ')}</p>
          <div class="c-fila">
            <div class="cant sm"><button type="button" data-d="-1" aria-label="Una menos de ${escH(i.nombre)}">−</button><input value="${i.cant}" inputmode="numeric" aria-label="Cantidad de ${escH(i.nombre)}"><button type="button" data-d="1" aria-label="Una más de ${escH(i.nombre)}">+</button></div>
            <span class="c-precio">${euro(i.unit * i.cant)}</span>
          </div>
          <button type="button" class="c-quitar">Quitar</button>
        </div>
      </div>`).join('');
      const e = envio();
      pie.innerHTML = `<div class="c-tot">
          <p><span>Subtotal</span><span>${euro(subtotal())}</span></p>
          <p><span>Envío</span><span>${txtEnvio(e)}</span></p>
          <p class="grande"><span>Total <small>(IVA incluido)</small></span><strong>${euro(subtotal() + (e || 0))}</strong></p>
        </div>
        <label class="cp">Código postal <input id="cpIn" value="${escH(cp)}" inputmode="numeric" maxlength="5" placeholder="08191"> <span>${e === null ? 'Baleares, Canarias, Ceuta y Melilla: te confirmamos el envío' : e ? 'En Rubí el envío es gratis' : 'Entrega gratis'}</span></label>
        <button type="button" class="btn red full" id="pagar">Pagar · ${euro(subtotal() + (e || 0))}</button>
        <p class="c-aviso" id="avisoPago" hidden>En la web definitiva este botón abre el pago seguro (tarjeta, Bizum, Apple Pay, Google Pay o PayPal) con vuestra cuenta de Stripe. En esta muestra puedes mandar el pedido por WhatsApp.</p>
        <a class="btn outline full" href="${escH(waUrl(textoPedido()))}" target="_blank" rel="noopener">${ICO.wa}Enviar el pedido por WhatsApp</a>`;
      $$('.c-item', body).forEach(row => {
        const k = +row.dataset.k;
        montarCant($('.cant', row), v => { items[k].cant = v; cambiar(); });
        $('.c-quitar', row).addEventListener('click', () => { items.splice(k, 1); cambiar(); (focables(el)[0] || el).focus(); });
      });
      $('#cpIn').addEventListener('change', e2 => { cp = e2.target.value.trim(); localStorage.setItem('ms-cp', cp); render(); $('#cpIn').focus(); });
      $('#pagar').addEventListener('click', () => { $('#avisoPago').hidden = false; });
    };
    const cambiar = () => { guardar(); pintarCuenta(); render(); };
    const abrir = () => { render(); boton.setAttribute('aria-expanded', 'true'); abrirVentana(el, { fondo, alCerrar: () => boton.setAttribute('aria-expanded', 'false') }); };
    const cerrar = () => cerrarVentana(el);
    boton.addEventListener('click', abrir);
    fondo.addEventListener('click', cerrar);
    el.addEventListener('click', e => { if (e.target.closest('[data-cerrar]')) { cerrar(); } });
    const bote = () => { boton.classList.remove('bote'); void boton.offsetWidth; boton.classList.add('bote'); };
    const volar = (src, origen) => {
      if (quieto || !origen || !src) return bote();
      const r0 = origen.getBoundingClientRect(), d = boton.getBoundingClientRect();
      if (r0.bottom < 0 || r0.top > innerHeight) return bote();
      const s = clamp(Math.min(r0.width, r0.height) * 0.6, 60, 220);
      const x0 = r0.left + r0.width / 2, y0 = r0.top + r0.height / 2;
      const v = new Image(); v.src = src; v.className = 'vuela'; v.alt = '';
      Object.assign(v.style, { left: x0 - s / 2 + 'px', top: y0 - s / 2 + 'px', width: s + 'px', height: s + 'px' });
      document.body.appendChild(v);
      const dx = d.left + d.width / 2 - x0, dy = d.top + d.height / 2 - y0;
      const a = v.animate([
        { transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1 },
        { transform: `translate(${dx * 0.45}px,${dy * 0.45 - 90}px) scale(.62) rotate(-8deg)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${dx}px,${dy}px) scale(.1) rotate(10deg)`, opacity: 0.5 },
      ], { duration: 850, easing: 'cubic-bezier(.45,0,.55,1)' });
      a.onfinish = () => { v.remove(); bote(); };
    };
    const add = (it, origen) => {
      const ex = it.clave && items.find(i => i.clave === it.clave);
      if (ex) ex.cant += it.cant; else items.push(it);
      cambiar(); volar(it.img, origen);
      toast(`Añadido a la cesta: ${it.nombre}`, 'Ver cesta', abrir);
    };
    pintarCuenta();
    return { add, abrir };
  })();

  // =====================================================================
  // FICHA DE PRODUCTO (ropa laboral y diseños de la casa)
  // =====================================================================
  const ficha = (() => {
    const modal = $('#ficha'), cont = $('#fichaIn');
    let p, st;
    const imgsDe = () => (p.tipo === 'laboral' ? st.color.img : p.img);
    const unidad = () => {
      if (p.tipo !== 'laboral' || st.pers !== 'ambas') return { u: p.precio };
      const s = MS.supl.find(x => x.id === st.supl);
      return s.p == null ? { u: null } : { u: p.precio + s.p, s };
    };
    const detalles = () => {
      const d = [];
      if (p.tipo === 'laboral') d.push(st.color.n);
      else d.push(`Camiseta ${p.base}`);
      d.push('Talla ' + st.talla);
      if (p.tipo === 'laboral') d.push(st.pers === 'delante' ? 'Logo delante' : st.pers === 'detras' ? 'Logo en la espalda' : `Logo delante + espalda ${MS.supl.find(x => x.id === st.supl).n.toLowerCase()}`);
      if (st.logo) d.push('Logo: ' + st.logoNombre);
      return d;
    };
    const pintarPrecio = () => {
      const { u } = unidad();
      $('#fPrecio', cont).firstChild.nodeValue = u == null ? 'Precio a consultar ' : euro(u) + ' ';
      $('#fTotal', cont).textContent = u == null ? 'Te pasamos precio' : euro(u * st.cant);
      const add = $('#fAdd', cont); add.disabled = u == null;
      const msg = `Hola, me interesa: ${p.nombre} · ${detalles().join(' · ')} · ${st.cant} ${st.cant === 1 ? 'ud.' : 'uds.'}${u != null ? ' · ' + euro(u * st.cant) : ''}.${p.tipo === 'laboral' ? ' Os mando el logo por aquí.' : ''}`;
      $('#fWa', cont).href = waUrl(msg);
    };
    const pintarGaleria = () => {
      const im = imgsDe();
      $('.ficha-main img', cont).src = img(im[0]);
      $('.ficha-thumbs', cont).innerHTML = im.length > 1 ? im.map((id, i) => `<button type="button" class="${i ? '' : 'on'}" data-img="${id}" aria-label="Ver foto ${i + 1}"><img src="${img(id)}" alt=""></button>`).join('') : '';
      $$('.ficha-thumbs button', cont).forEach(b => b.addEventListener('click', () => { $('.ficha-main img', cont).src = img(b.dataset.img); $$('.ficha-thumbs button', cont).forEach(x => x.classList.toggle('on', x === b)); }));
    };
    const abrir = (id, opts = {}) => {
      p = MS.P[id]; if (!p) return;
      st = { color: p.colores ? (p.colores.find(c => c.id === opts.color) || p.colores[0]) : null, talla: 'M', cant: 1, pers: 'delante', supl: '15x15', logo: null, logoNombre: '' };
      const laboral = p.tipo === 'laboral';
      cont.innerHTML = `<div class="ficha">
        <button type="button" class="icon-btn modal-x" data-cerrar aria-label="Cerrar">${ICO.close}</button>
        <div class="ficha-gal"><div class="ficha-main"><img src="" alt="${escH(p.nombre)}"></div><div class="ficha-thumbs"></div></div>
        <div class="ficha-txt">
          <p class="ficha-tag">${escH(p.tag)}</p>
          <h2 id="fichaTitulo">${escH(p.nombre)}</h2>
          <p class="ficha-precio" id="fPrecio"> <small>IVA incluido</small></p>
          ${laboral ? `<div><p class="op-titulo">Color <span id="fColor">${escH(st.color.n)}</span></p><div class="op-colores" role="radiogroup" aria-label="Color">${p.colores.map(c => `<button type="button" role="radio" class="sw${c === st.color ? ' on' : ''}" aria-checked="${c === st.color}" data-c="${c.id}" style="--c:${c.hex}" aria-label="${escH(c.n)}"></button>`).join('')}</div></div>`
          : `<p class="op-fijo">Camiseta ${escH(p.base)} con el diseño estampado delante con DTF.</p>`}
          <div><p class="op-titulo">Talla</p><div class="tallas" role="radiogroup" aria-label="Talla">${MS.tallas.map(t => `<button type="button" role="radio" class="${t === 'M' ? 'on' : ''}" aria-checked="${t === 'M'}" data-talla="${t}">${t}</button>`).join('')}</div></div>
          ${laboral ? `<div><p class="op-titulo">Personalización</p>
            <div class="op-radio">
              <label class="op"><input type="radio" name="pers" value="delante" checked><span>Logo delante · incluido<small>Hasta 10 × 10 cm en el pecho</small></span></label>
              <label class="op"><input type="radio" name="pers" value="detras"><span>Logo solo en la espalda · incluido<small>Un estampado detrás</small></span></label>
              <label class="op"><input type="radio" name="pers" value="ambas"><span>Delante y espalda<small>La espalda suma según el tamaño</small></span></label>
              <select class="op-sel" id="fSupl" aria-label="Tamaño del estampado de la espalda" hidden>${MS.supl.map(s => `<option value="${s.id}">${s.n}${s.p != null ? ' · +' + euro(s.p) : ' · te pasamos precio'}</option>`).join('')}</select>
            </div></div>
            <div class="op-logo"><label class="btn outline sm subir">${ICO.upload}Subir tu logo<input type="file" id="fLogo" accept="image/png,image/jpeg,image/webp,image/svg+xml" class="sr"></label><span id="fLogoInfo">Opcional: también puedes mandarlo después por WhatsApp.</span></div>` : ''}
          <div class="cant-fila"><div class="cant"><button type="button" data-d="-1" aria-label="Una menos">−</button><input value="1" inputmode="numeric" aria-label="Cantidad"><button type="button" data-d="1" aria-label="Una más">+</button></div></div>
          <p class="ficha-total"><span>Total</span><strong id="fTotal"></strong></p>
          <div class="ficha-btns">
            <button type="button" class="btn red full" id="fAdd">${ICO.bag}Añadir a la cesta</button>
            <a class="btn outline full" id="fWa" href="#" target="_blank" rel="noopener">${ICO.wa}Pedir por WhatsApp</a>
          </div>
          <p class="res-envio">Envío 5,50 € a la península · Gratis en Rubí${laboral ? ' · Revisamos tu logo antes de estampar' : ''}</p>
        </div>
      </div>`;
      pintarGaleria();
      if (laboral) {
        montarRadios($('.op-colores', cont), '.sw', b => { st.color = p.colores.find(c => c.id === b.dataset.c); $('#fColor', cont).textContent = st.color.n; pintarGaleria(); pintarPrecio(); });
        $$('input[name=pers]', cont).forEach(r => r.addEventListener('change', () => { st.pers = r.value; $('#fSupl', cont).hidden = st.pers !== 'ambas'; pintarPrecio(); }));
        $('#fSupl', cont).addEventListener('change', e => { st.supl = e.target.value; pintarPrecio(); });
        $('#fLogo', cont).addEventListener('change', async e => {
          const f = e.target.files[0]; if (!f) return;
          if (!/^image\//.test(f.type) || f.size > 10 * 1024 * 1024) { $('#fLogoInfo', cont).textContent = 'Sube una imagen PNG, JPG, WebP o SVG de menos de 10 MB.'; return; }
          st.logo = await reducir(await leerArchivo(f), 300); st.logoNombre = f.name;
          $('#fLogoInfo', cont).innerHTML = `<img src="${st.logo}" alt=""> ${escH(f.name)}`;
          pintarPrecio();
        });
      }
      montarRadios($('.tallas', cont), 'button', b => { st.talla = b.dataset.talla; pintarPrecio(); });
      montarCant($('.cant', cont), v => { st.cant = v; pintarPrecio(); });
      $('#fAdd', cont).addEventListener('click', () => {
        const { u } = unidad(); if (u == null) return;
        const im = imgsDe()[0];
        cesta.add({ nombre: p.nombre, det: detalles(), unit: u, cant: st.cant, img: img(im), diseno: !!st.logo || p.tipo === 'laboral', clave: [p.id, st.color && st.color.id, st.talla, st.pers, st.pers === 'ambas' ? st.supl : '', st.logoNombre].join('|') }, $('.ficha-main img', cont));
        cerrarVentana(modal);
      });
      pintarPrecio();
      abrirVentana(modal, { foco: $('.modal-x', cont) });
    };
    modal.addEventListener('click', e => { if (e.target === modal || e.target.closest('[data-cerrar]')) cerrarVentana(modal); });
    $$('[data-ficha]').forEach(b => b.addEventListener('click', () => abrir(b.dataset.ficha)));
    return { abrir };
  })();

  // ---------- leer y reducir imágenes subidas ----------
  function leerArchivo(f) { return new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = ko; r.readAsDataURL(f); }); }
  function cargarImg(src) { return new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = src; }); }
  async function reducir(src, max) {
    if (/^data:image\/svg/.test(src)) return src;
    const i = await cargarImg(src);
    const k = Math.min(1, max / Math.max(i.naturalWidth, i.naturalHeight));
    if (k === 1) return src;
    const c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k);
    c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
    return c.toDataURL('image/png');
  }

  // =====================================================================
  // GENERADOR «DISEÑA TU CAMISETA»
  // =====================================================================
  const gen = (() => {
    const prenda = $('#prenda'), stage = $('#stage');
    const zonas = { f: $('.cara-f .zona'), b: $('.cara-b .zona') };
    const ZCM = { w: 30, h: 40 };                     // la zona de impresión equivale a 30 × 40 cm
    const ZG = { f: [0.3535, 0.239, 0.293, 0.3906], b: [0.3535, 0.166, 0.293, 0.3906] }; // x, y, ancho, alto (fracción de la foto)
    const FUENTE = { dep: ['800', '"Barlow Condensed", "Arial Narrow", sans-serif'], rot: ['400', '"Permanent Marker", cursive'], cla: ['700', 'Georgia, serif'] };
    const st = { color: 'Negro', hex: '#111111', talla: 'M', cant: 1, lado: 'f', capas: { f: [], b: [] }, sel: null };
    let uid = 0;
    const ed = $('#capaEd'), tEd = $('#textoEd'), rTam = $('#rTam'), rGiro = $('#rGiro'), err = $('#cfgErr');
    const error = t => { err.textContent = t; err.hidden = !t; };
    const oscura = hex => { const n = parseInt(hex.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) < 140; };
    const todas = () => [...st.capas.f, ...st.capas.b];
    const pintar = c => {
      const s = c.el.style;
      s.left = c.cx * 100 + '%'; s.top = c.cy * 100 + '%'; s.setProperty('--r', c.rot + 'deg');
      if (c.tipo === 'img') {
        // el diseño no puede pasar de la zona de impresión (30 × 40 cm): ni de ancho ni de alto
        c.w = Math.min(c.w, 1, ZCM.h / (ZCM.w * (c.ratio || 1)));
        s.width = c.w * 100 + '%';
      } else {
        s.fontWeight = FUENTE[c.font][0]; s.fontFamily = FUENTE[c.font][1]; s.fontSize = (c.w * 34) + 'cqw'; s.color = c.color; c.el.textContent = c.text || ' '; c.el.setAttribute('aria-label', 'Texto: ' + c.text);
        // un texto largo se encoge hasta caber en el ancho de la zona
        const zw = zonas[c.lado].offsetWidth, tw = c.el.offsetWidth;
        if (zw && tw > zw) { c.w = Math.max(0.05, c.w * zw / tw * 0.98); s.fontSize = (c.w * 34) + 'cqw'; }
      }
      if (st.sel === c) rTam.value = Math.round(c.w * 100);
    };
    // medida en cm de un conjunto de capas (caja que las abarca, sin contar el giro)
    const medir = lista => {
      if (!lista.length) return null;
      const z = zonas[lista[0].lado], W = z.offsetWidth, H = z.offsetHeight;
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const c of lista) { const w = c.el.offsetWidth, h = c.el.offsetHeight, cx = c.cx * W, cy = c.cy * H; x0 = Math.min(x0, cx - w / 2); x1 = Math.max(x1, cx + w / 2); y0 = Math.min(y0, cy - h / 2); y1 = Math.max(y1, cy + h / 2); }
      return { w: Math.round((x1 - x0) / W * ZCM.w), h: Math.round((y1 - y0) / H * ZCM.h) };
    };
    const cm = m => `${m.w} × ${m.h} cm`;
    const precio = () => {
      const f = st.capas.f.length, b = st.capas.b.length;
      const lineas = [['Camiseta DTF con un estampado', euro(14.9)]];
      let unit = 14.9, mayor = false;
      if (f && b) {
        const m = medir(st.capas.b);
        const s = MS.supl.find(x => x.p != null && m.w <= x.w && m.h <= x.h);
        if (s) { unit += s.p; lineas.push([`Espalda ${s.n.toLowerCase()} (${cm(m)})`, '+' + euro(s.p)]); }
        else { mayor = true; lineas.push([`Espalda de ${cm(m)}: más de 25 × 30 cm`, 'Te pasamos precio']); }
      }
      return { unit, lineas, mayor, vacio: !f && !b };
    };
    const descLado = l => {
      const c = st.capas[l]; if (!c.length) return null;
      const m = medir(c);
      const qu = c.map(x => x.tipo === 'img' ? 'imagen' : `texto «${x.text}»`).join(' + ');
      return `${qu} (${cm(m)})`;
    };
    const ladosTxt = () => {
      const f = descLado('f'), b = descLado('b');
      return [f && 'Delante: ' + f, b && 'Detrás: ' + b].filter(Boolean);
    };
    const actualizar = () => {
      const p = precio();
      $('#resLineas').innerHTML = p.lineas.map(([a, b]) => `<li class="${b === 'Te pasamos precio' ? 'aviso' : ''}"><span>${escH(a)}</span><span>${escH(b)}</span></li>`).join('') + (st.cant > 1 ? `<li><span>Cantidad</span><span>× ${st.cant}</span></li>` : '');
      $('#resTotal').textContent = p.mayor ? 'A consultar' : euro(p.unit * st.cant);
      const add = $('#addCfg'); add.disabled = p.vacio || p.mayor;
      add.title = p.vacio ? 'Sube una imagen o añade un texto' : '';
      const lados = ladosTxt();
      $('#ladosInfo').textContent = lados.length ? (st.capas.f.length && st.capas.b.length ? 'Delante y detrás' : st.capas.f.length ? 'Diseño delante' : 'Diseño detrás') : 'Sin diseño todavía';
      const msg = ['Hola, quiero una camiseta personalizada:', `· Color: ${st.color}`, `· Talla: ${st.talla}`, `· Cantidad: ${st.cant}`, ...lados.map(x => '· ' + x), p.vacio ? '· Diseño: os lo mando por aquí' : '', p.mayor ? '¿Me pasáis precio de la espalda?' : `Precio: ${euro(p.unit)} la unidad.`, lados.length ? 'Os mando el diseño por aquí.' : ''].filter(Boolean).join('\n');
      $('#waCfg').href = waUrl(msg);
      Object.values(zonas).forEach(z => z.classList.toggle('con', !!z.children.length));
      if (st.sel) $('#medida').textContent = `Tamaño: ${cm(medir([st.sel]))} aprox.`;
      refrescar3d();
    };
    const seleccionar = c => {
      st.sel = c || null;
      todas().forEach(x => x.el.classList.toggle('sel', x === c));
      ed.hidden = !c;
      if (!c) return;
      tEd.hidden = c.tipo !== 'txt';
      rTam.value = Math.round(c.w * 100); rGiro.value = c.rot;
      if (c.tipo === 'txt') {
        $('#txtValor').value = c.text;
        $$('.fuentes button').forEach(b => { const on = b.dataset.font === c.font; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
        $$('.tc').forEach(b => { const on = b.dataset.tc === c.color; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
      }
      $('#medida').textContent = `Tamaño: ${cm(medir([c]))} aprox.`;
    };
    const marcarSeg = v => $$('.seg button').forEach(b => { const on = b.dataset.ver === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    const verLado = l => {
      salir3d();
      st.lado = l;
      prenda.classList.toggle('atras', l === 'b');
      marcarSeg(l);
      $('#ladoNombre').textContent = l === 'f' ? 'delante' : 'detrás';
      if (st.sel && st.sel.lado !== l) seleccionar(null);
    };
    const nueva = c => {
      if (modo3d) verLado(st.lado); // para colocar el diseño se vuelve a la vista plana de esa cara
      if (st.capas[st.lado].length >= 4) return error('Como mucho, 4 elementos por cara.');
      error('');
      c.id = ++uid; c.lado = st.lado;
      const el = document.createElement('div');
      el.className = 'capa ' + c.tipo; el.dataset.id = c.id; el.tabIndex = 0; el.setAttribute('role', 'button');
      if (c.tipo === 'img') { const i = new Image(); i.src = c.src; i.alt = ''; i.draggable = false; el.appendChild(i); el.setAttribute('aria-label', 'Imagen: ' + (c.nombre || 'diseño')); }
      c.el = el; zonas[c.lado].appendChild(el);
      st.capas[c.lado].push(c);
      pintar(c); seleccionar(c); actualizar();
      if (c.tipo === 'img') { const i = $('img', el); if (!i.complete) i.onload = () => { actualizar(); seleccionar(st.sel); }; }
      return c;
    };
    const quitar = c => {
      st.capas[c.lado] = st.capas[c.lado].filter(x => x !== c);
      c.el.remove(); seleccionar(null); actualizar();
    };
    const capaDe = el => todas().find(x => x.id === +el.dataset.id);

    // color
    montarRadios($('.swatches'), '.sw', b => {
      st.color = b.dataset.color; st.hex = b.dataset.hex;
      prenda.style.setProperty('--tee', st.hex);
      prenda.toggleAttribute('data-oscura', oscura(st.hex));
      $('#colorNombre').textContent = st.color; actualizar();
    });
    // delante / detrás
    $$('.seg button').forEach(b => b.addEventListener('click', () => { tocadoSeg = true; if (b.dataset.ver === '3d') ver3d(); else verLado(b.dataset.ver); }));
    // subir imagen
    const anadirImagen = async (src, nombre) => {
      const i = await cargarImg(src);
      const ratio = (i.naturalHeight || 1) / (i.naturalWidth || 1);
      const w = Math.min(0.62, 0.85 * ZCM.h / (ZCM.w * ratio));
      nueva({ tipo: 'img', src, nombre, ratio, cx: 0.5, cy: st.lado === 'f' ? 0.36 : 0.32, w, rot: 0 });
    };
    $('#subir').addEventListener('change', async e => {
      const f = e.target.files[0]; e.target.value = '';
      if (!f) return;
      if (!/^image\/(png|jpeg|webp|svg\+xml)$/.test(f.type)) return error('Ese archivo no vale: sube una imagen PNG, JPG, WebP o SVG.');
      if (f.size > 10 * 1024 * 1024) return error('La imagen pesa más de 10 MB. Prueba con una más ligera.');
      try { await anadirImagen(await reducir(await leerArchivo(f), 1400), f.name); } catch (x) { error('No hemos podido leer la imagen. Prueba con otra.'); }
    });
    $('#probarLogo').addEventListener('click', () => anadirImagen(img('07e06c3d'), 'logo MS'));
    // texto
    $('#addTexto').addEventListener('click', () => {
      const c = nueva({ tipo: 'txt', text: 'TU TEXTO', font: 'dep', color: oscura(st.hex) ? '#ffffff' : '#111111', cx: 0.5, cy: st.lado === 'f' ? 0.3 : 0.22, w: 0.45, rot: 0 });
      if (c) { const t = $('#txtValor'); t.focus(); t.select(); }
    });
    $('#txtValor').addEventListener('input', e => { const c = st.sel; if (!c || c.tipo !== 'txt') return; c.text = e.target.value.slice(0, 40); pintar(c); actualizar(); });
    $$('.fuentes button').forEach(b => b.addEventListener('click', () => { const c = st.sel; if (!c || c.tipo !== 'txt') return; c.font = b.dataset.font; pintar(c); seleccionar(c); actualizar(); }));
    $$('.tc').forEach(b => b.addEventListener('click', () => { const c = st.sel; if (!c || c.tipo !== 'txt') return; c.color = b.dataset.tc; pintar(c); seleccionar(c); }));
    // tamaño, giro, centrar, quitar
    rTam.addEventListener('input', () => { const c = st.sel; if (!c) return; c.w = rTam.value / 100; pintar(c); actualizar(); });
    rGiro.addEventListener('input', () => { const c = st.sel; if (!c) return; c.rot = +rGiro.value; pintar(c); });
    $('#centrar').addEventListener('click', () => { const c = st.sel; if (!c) return; c.cx = 0.5; pintar(c); actualizar(); });
    $('#quitar').addEventListener('click', () => { if (st.sel) quitar(st.sel); });
    // arrastrar y pellizcar
    const ptr = new Map(); let modo = null, base = null;
    Object.values(zonas).forEach(z => {
      z.addEventListener('pointerdown', e => {
        const capaEl = e.target.closest('.capa');
        if (capaEl) seleccionar(capaDe(capaEl));
        if (!st.sel || (!capaEl && !ptr.size)) return;
        e.preventDefault();
        try { z.setPointerCapture(e.pointerId); } catch (x) { }
        ptr.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const r = z.getBoundingClientRect(), c = st.sel;
        if (ptr.size === 1) { modo = 'mover'; base = { x: e.clientX, y: e.clientY, cx: c.cx, cy: c.cy, W: r.width, H: r.height }; }
        else if (ptr.size === 2) { const [a, b] = [...ptr.values()]; modo = 'pellizco'; base = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, w: c.w }; }
      });
      z.addEventListener('pointermove', e => {
        if (!ptr.has(e.pointerId) || !st.sel) return;
        ptr.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const c = st.sel;
        if (modo === 'mover' && ptr.size === 1) { c.cx = clamp(base.cx + (e.clientX - base.x) / base.W, 0, 1); c.cy = clamp(base.cy + (e.clientY - base.y) / base.H, 0, 1); }
        else if (modo === 'pellizco' && ptr.size >= 2) { const [a, b] = [...ptr.values()]; c.w = clamp(base.w * Math.hypot(a.x - b.x, a.y - b.y) / base.d, 0.08, 1); rTam.value = Math.round(c.w * 100); }
        pintar(c); actualizar();
      });
      const fin = e => {
        ptr.delete(e.pointerId);
        if (ptr.size === 1 && st.sel) { const [p] = [...ptr.values()], r = z.getBoundingClientRect(); modo = 'mover'; base = { x: p.x, y: p.y, cx: st.sel.cx, cy: st.sel.cy, W: r.width, H: r.height }; }
        else if (!ptr.size) modo = null;
      };
      z.addEventListener('pointerup', fin); z.addEventListener('pointercancel', fin);
      z.addEventListener('keydown', e => {
        const c = st.sel; if (!c || !e.target.closest('.capa')) return;
        const d = e.shiftKey ? 0.05 : 0.01;
        const k = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] }[e.key];
        if (k) { e.preventDefault(); c.cx = clamp(c.cx + k[0], 0, 1); c.cy = clamp(c.cy + k[1], 0, 1); pintar(c); actualizar(); }
        else if (e.key === '+' || e.key === '-') { e.preventDefault(); c.w = clamp(c.w + (e.key === '+' ? 0.04 : -0.04), 0.08, 1); rTam.value = Math.round(c.w * 100); pintar(c); actualizar(); }
        else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); quitar(c); }
      });
      z.addEventListener('focusin', e => { const el = e.target.closest('.capa'); if (el) seleccionar(capaDe(el)); });
    });
    // clic fuera de las capas: deseleccionar
    stage.addEventListener('pointerdown', e => { if (ptr.has(e.pointerId) || e.target.closest('.capa') || e.target.closest('.stage-bar')) return; seleccionar(null); });
    // talla y cantidad
    montarRadios($('.config .tallas'), 'button', b => { st.talla = b.dataset.talla; actualizar(); });
    montarCant($('[data-cant="cfg"]'), v => { st.cant = v; actualizar(); });

    // miniatura de la camiseta (para la cesta)
    const cache = {};
    const cargar = src => cache[src] || (cache[src] = cargarImg(src));
    // pinta una cara (color + diseño + sombras de la tela) en un lienzo; sin fondo para la vista 3D
    const pintarCara = async (lado, S, fondo) => {
      const cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d');
      const [mask, shade, light] = await Promise.all([img('tee-mask'), img('tee-shade-' + lado), img('tee-light-' + lado)].map(cargar));
      // se pinta todo opaco y la silueta se recorta al final: así el canto no coge el gris de las sombras (filo claro en las oscuras)
      g.fillStyle = st.hex; g.fillRect(0, 0, S, S);
      const [zx, zy, zw, zh] = ZG[lado].map(v => v * S);
      for (const c of st.capas[lado]) {
        g.save(); g.translate(zx + c.cx * zw, zy + c.cy * zh); g.rotate(c.rot * Math.PI / 180);
        if (c.tipo === 'img') { const i = await cargar(c.src); const w = c.w * zw, h = w * c.ratio; g.drawImage(i, -w / 2, -h / 2, w, h); }
        else { g.font = `${FUENTE[c.font][0]} ${c.w * 0.34 * zw}px ${FUENTE[c.font][1]}`; g.fillStyle = c.color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(c.text, 0, 0); }
        g.restore();
      }
      g.globalCompositeOperation = 'multiply'; g.drawImage(shade, 0, 0, S, S);
      g.globalCompositeOperation = 'screen'; g.drawImage(light, 0, 0, S, S);
      g.globalCompositeOperation = 'destination-in'; g.drawImage(mask, 0, 0, S, S);
      if (fondo) { g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#efefef'; g.fillRect(0, 0, S, S); }
      g.globalCompositeOperation = 'source-over';
      return cv;
    };
    const miniatura = async lado => { const cv = await pintarCara(lado, 360, true); try { return cv.toDataURL('image/jpeg', 0.85); } catch (x) { return ''; } };
    $('#addCfg').addEventListener('click', async () => {
      const p = precio();
      if (p.vacio) return error('Sube una imagen o añade un texto antes de añadirla a la cesta.');
      if (p.mayor) return;
      const lado = st.capas.f.length ? 'f' : 'b';
      const thumb = await miniatura(lado);
      cesta.add({ nombre: 'Camiseta personalizada DTF', det: [st.color, 'Talla ' + st.talla, ...ladosTxt()], unit: p.unit, cant: st.cant, img: thumb, diseno: true, clave: 'dtf-' + Date.now() }, modo3d ? visor : $('.cara-' + st.lado, prenda));
    });

    // ---- vista 3D: la camiseta gira sola y se arrastra para girarla (como el cubo de Garpeber) ----
    // Three.js solo se descarga al llegar al generador. Si el navegador no puede, se queda la vista plana.
    const visor = $('#visor3d');
    let api3d = null, carga3d = null, modo3d = false, sin3d = !window.WebGLRenderingContext, tocadoSeg = false, t3d = null;
    const caras = () => Promise.all([pintarCara('f', 1024, false), pintarCara('b', 1024, false)]);
    function refrescar3d() { if (!api3d || !modo3d) return; clearTimeout(t3d); t3d = setTimeout(async () => { const [f, b] = await caras(); api3d.actualizar(f, b); }, 150); }
    function salir3d() { if (!modo3d) return; modo3d = false; stage.classList.remove('modo3d'); visor.hidden = true; }
    const asomar = () => { if (quieto) return; prenda.classList.add('vista'); setTimeout(() => prenda.classList.remove('vista'), 1500); };
    const ver3d = async () => {
      if (sin3d) return;
      modo3d = true; seleccionar(null); stage.classList.add('modo3d'); visor.hidden = false; marcarSeg('3d');
      try {
        if (!api3d) {
          carga3d = carga3d || Promise.all([import('./camiseta3d.js'), cargar(img('tee-mask')), caras()]).then(([m, mascara, [f, b]]) => m.crearCamiseta3D(visor, { mascara, delante: f, detras: b }));
          api3d = await carga3d;
          refrescar3d(); // por si el color o el diseño cambiaron mientras cargaba
          return;
        }
        const [f, b] = await caras(); api3d.actualizar(f, b);
      } catch (e) {
        console.warn('Vista 3D no disponible:', e);
        sin3d = true; const b3 = $('.seg [data-ver="3d"]'); if (b3) b3.hidden = true;
        verLado(st.lado); asomar();
      }
    };
    visor.addEventListener('girado', () => visor.classList.add('tocado'));
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => {
        if (!es[0].isIntersecting) return;
        io.disconnect();
        if (!sin3d && !tocadoSeg && !todas().length) ver3d(); else asomar();
      }, { threshold: 0.35 });
      io.observe(stage);
    }
    if (sin3d) { const b3 = $('.seg [data-ver="3d"]'); if (b3) b3.hidden = true; }
    prenda.toggleAttribute('data-oscura', oscura(st.hex));
    actualizar();
    return {
      preparar: ({ color } = {}) => {
        const b = color && $(`.swatches .sw[data-color="${color}"]`); if (b) b.click();
        if (!sin3d && !todas().length) ver3d(); else verLado('f');
        irA('#disena');
      },
    };
  })();
  $$('a[href="#disena"]').forEach(a => a.addEventListener('click', () => { if (abiertas.length) abiertas.slice().reverse().forEach(v => cerrarVentana(v.el)); }));

  // =====================================================================
  // PASARELA 3D
  // =====================================================================
  (() => {
    const stageR = $('#ringStage'), ring = $('#ring'), looks = $$('.look3', ring), n = looks.length, pop = $('#pop'), girar = $('#pasGirar');
    let paso = 0, timer = null, pausa = false, visible = false, ultimoToque = 0;
    const actual = () => ((paso % n) + n) % n;
    const medir = () => { const cw = looks[0].offsetWidth || 220; ring.style.setProperty('--rad', Math.round(cw / 2 / Math.tan(Math.PI / n) + 28) + 'px'); };
    const cerrarPop = () => { pop.hidden = true; pop.innerHTML = ''; $$('.pin[aria-expanded="true"]').forEach(p => p.setAttribute('aria-expanded', 'false')); };
    const pintar = () => {
      ring.style.setProperty('--ang', (-paso * 360 / n) + 'deg');
      const i = actual();
      looks.forEach((c, j) => {
        let d = Math.abs(j - i); d = Math.min(d, n - d);
        c.style.setProperty('--d', Math.min(d, 4));
        c.classList.toggle('front', d === 0); c.classList.remove('girada');
        $$('.pin', c).forEach(p => { p.tabIndex = d === 0 ? 0 : -1; });
        $$('.look3-cara.cb .pin', c).forEach(p => { p.tabIndex = -1; });
      });
      const L = MS.looks[i];
      $('#pasTitulo').textContent = L.t; $('#pasCat').textContent = L.cat;
      girar.hidden = !L.b; girar.lastChild.nodeValue = 'Ver la espalda';
      cerrarPop();
    };
    const mover = d => { paso += d; pintar(); };
    const auto = () => { clearInterval(timer); if (quieto) return; timer = setInterval(() => { if (!pausa && visible && pop.hidden && Date.now() - ultimoToque > 6000) mover(1); }, 3800); };
    $('#pasPrev').addEventListener('click', () => { ultimoToque = Date.now(); mover(-1); });
    $('#pasNext').addEventListener('click', () => { ultimoToque = Date.now(); mover(1); });
    // tocar una tarjeta lateral la trae al frente
    looks.forEach((c, j) => c.addEventListener('click', e => {
      if (e.target.closest('.pin')) return;
      ultimoToque = Date.now();
      const i = actual(); let d = j - i; if (d > n / 2) d -= n; if (d < -n / 2) d += n;
      if (d) mover(d);
    }));
    // deslizar con el dedo o el ratón
    let x0 = null, movido = false;
    stageR.addEventListener('pointerdown', e => { if (e.target.closest('.pin,.pop')) return; x0 = e.clientX; movido = false; });
    stageR.addEventListener('pointermove', e => { if (x0 != null && Math.abs(e.clientX - x0) > 8) movido = true; });
    stageR.addEventListener('pointerup', e => {
      if (x0 == null) return; const dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 45) { ultimoToque = Date.now(); mover(dx < 0 ? 1 : -1); }
    });
    stageR.addEventListener('click', e => { if (movido) { e.stopPropagation(); e.preventDefault(); movido = false; } }, true);
    stageR.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { mover(1); } else if (e.key === 'ArrowLeft') { mover(-1); } });
    stageR.addEventListener('mouseenter', () => { pausa = true; });
    stageR.addEventListener('mouseleave', () => { pausa = false; });
    stageR.addEventListener('focusin', () => { pausa = true; });
    stageR.addEventListener('focusout', () => { pausa = false; });
    // ver la espalda
    girar.addEventListener('click', () => {
      ultimoToque = Date.now(); const c = looks[actual()];
      const g = c.classList.toggle('girada');
      girar.lastChild.nodeValue = g ? 'Ver delante' : 'Ver la espalda';
      $$('.look3-cara.cf .pin', c).forEach(p => { p.tabIndex = g ? -1 : 0; });
      $$('.look3-cara.cb .pin', c).forEach(p => { p.tabIndex = g ? 0 : -1; });
      cerrarPop();
    });
    // el + abre la ficha rápida
    $$('.pin', ring).forEach(pin => {
      pin.setAttribute('aria-expanded', 'false');
      pin.addEventListener('click', e => {
        e.stopPropagation(); ultimoToque = Date.now();
        const L = MS.looks[+pin.dataset.look], p = L.p;
        const foto = pin.closest('.look3-cara').querySelector('img').getAttribute('src');
        let nombre, precio, boton;
        if (p.tipo === 'ficha') { const pr = MS.P[p.id]; nombre = pr.nombre + (p.color ? ' · ' + pr.colores.find(c => c.id === p.color).n.toLowerCase() : ''); precio = euro(pr.precio); boton = `<button type="button" class="btn red sm" data-acc="ficha">Elegir talla y añadir</button>`; }
        else if (p.tipo === 'dtf') { nombre = p.n; precio = p.precio; boton = `<button type="button" class="btn red sm" data-acc="dtf">Diseñar la mía</button>`; }
        else { nombre = p.n; precio = 'Precio según cantidad'; boton = `<a class="btn red sm" href="${escH(waUrl(`Hola, he visto «${L.t}» en vuestra web y quiero ${p.wa || 'algo parecido'}. ¿Me pasáis precio?`))}" target="_blank" rel="noopener">${ICO.wa}Pedir precio</a>`; }
        pop.innerHTML = `<img src="${foto}" alt=""><strong>${escH(nombre)}</strong><p class="pop-p">${escH(precio)}</p>${boton}<button type="button" class="pop-x" aria-label="Cerrar">${ICO.close}</button>`;
        pop.hidden = false; pin.setAttribute('aria-expanded', 'true');
        $('.pop-x', pop).addEventListener('click', () => { cerrarPop(); pin.focus(); });
        const acc = $('[data-acc]', pop);
        if (acc) acc.addEventListener('click', () => { if (acc.dataset.acc === 'ficha') ficha.abrir(p.id, { color: p.color }); else gen.preparar({ color: p.color }); cerrarPop(); });
        $('.btn', pop).focus({ preventScroll: true });
      });
    });
    document.addEventListener('click', e => { if (!pop.hidden && !e.target.closest('.pop,.pin')) cerrarPop(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { threshold: 0.35 }).observe(stageR);
    addEventListener('resize', medir);
    medir(); pintar(); auto();
  })();

  // =====================================================================
  // TRABAJOS: filtro y visor
  // =====================================================================
  (() => {
    const items = $$('.trab-item'), chips = $$('.chip');
    chips.forEach(c => c.addEventListener('click', () => {
      chips.forEach(x => { const on = x === c; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
      items.forEach(it => { it.hidden = c.dataset.cat !== 'Todos' && it.dataset.cat !== c.dataset.cat; });
    }));
    const visor = $('#visor'), cont = $('#visorIn');
    let t, k;
    const pintar = () => {
      const f = t.fotos[k];
      $('.vis-fig img', cont).src = img(f.id); $('.vis-fig img', cont).alt = f.alt;
      $('.vis-alt', cont).textContent = f.alt;
      $('.vis-cont', cont).textContent = t.fotos.length > 1 ? `${k + 1} de ${t.fotos.length}` : '';
    };
    $$('[data-trab]').forEach(b => b.addEventListener('click', () => {
      t = MS.trab[+b.dataset.trab]; k = 0;
      const varias = t.fotos.length > 1;
      cont.innerHTML = `<button type="button" class="icon-btn modal-x" data-cerrar aria-label="Cerrar">${ICO.close}</button>
        <figure class="vis-fig"><img src="" alt="">${varias ? `<button type="button" class="vis-nav prev" aria-label="Foto anterior">${ICO.prev}</button><button type="button" class="vis-nav next" aria-label="Foto siguiente">${ICO.next}</button>` : ''}</figure>
        <div class="vis-txt"><span class="vis-cont"></span><h2 id="visorTitulo">${escH(t.t)}</h2><p>${escH(t.d)}</p><p class="vis-alt"></p></div>`;
      if (varias) {
        $('.vis-nav.prev', cont).addEventListener('click', () => { k = (k - 1 + t.fotos.length) % t.fotos.length; pintar(); });
        $('.vis-nav.next', cont).addEventListener('click', () => { k = (k + 1) % t.fotos.length; pintar(); });
      }
      pintar();
      abrirVentana(visor, { foco: $('.modal-x', cont) });
    }));
    visor.addEventListener('click', e => { if (e.target === visor || e.target.closest('[data-cerrar]')) cerrarVentana(visor); });
    visor.addEventListener('keydown', e => { if (!t || t.fotos.length < 2) return; if (e.key === 'ArrowRight') { k = (k + 1) % t.fotos.length; pintar(); } if (e.key === 'ArrowLeft') { k = (k - 1 + t.fotos.length) % t.fotos.length; pintar(); } });
  })();
})();
