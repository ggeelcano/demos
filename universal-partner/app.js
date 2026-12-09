// Universal Partner · muestra (9-dic-2026) · tienda, cesta, ficha, «Personaliza tu ropa de trabajo» (camiseta 3D + logo), sobre la base de la v2 de MS Diseño Textil
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const MS = window.UP;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const euro = n => n.toFixed(2).replace('.', ',') + ' €';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const waUrl = t => `https://wa.me/${MS.wa}?text=${encodeURIComponent(t)}`;
  const img = id => `img/${id}.webp`;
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
  const hero = $('.hero'); // (la portada es ahora el perchero; se mantiene por si vuelve el carrusel)
  if (hero) {
    const slides = $$('.slide', hero), htabs = $$('.hero-nav button', hero);
    let is = 0, htimer;
    const programar = () => { clearTimeout(htimer); if (!quieto && !hero.classList.contains('pausa')) htimer = setTimeout(() => irSlide(is + 1), 6500); };
    const irSlide = k => { slides[is].classList.remove('on'); htabs[is].classList.remove('on'); is = (k + slides.length) % slides.length; slides[is].classList.add('on'); htabs[is].classList.add('on'); programar(); };
    htabs.forEach((t, k) => t.addEventListener('click', () => irSlide(k)));
    programar();
  }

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
  // se busca palabra a palabra, sin las vacías y sin plural ni género: «gorras», «camisetas de trabajo», «polos negros»…
  const VACIAS = new Set('de del la el las los un una unos unas para con y o en mi mis tu tus a al que quiero busco necesito por'.split(' '));
  const TABS_TXT = { san: 'sanidad estetica sanitario sanitaria clinica medico enfermera enfermero pijama casaca hospital residencia dentista', hos: 'hosteleria cocina cocinero chef camarero restaurante bar hotel sala delantal', ens: 'ensenanza colegio escuela profesora profesor maestra infantil guarderia babi', ind: 'industria obra trabajo alta visibilidad reflectante taller nave construccion mecanico fluor', per: 'personalizar personalizada logo empresa bordado serigrafia dtf', epi: 'epi proteccion seguridad casco guante gafas arnes', cal: 'calzado zapato zapatilla bota zueco seguridad', ofe: 'oferta ofertas rebaja descuento' };
  const raiz = w => { let r = w; if (r.length > 3) r = r.replace(/(es|s)$/, ''); if (r.length > 3) r = r.replace(/[ao]$/, ''); return r; };
  const buscar = () => {
    const t = norm(q.value.trim());
    if (!t) return filtrar('top');
    let pals = t.split(/[^a-z0-9]+/).filter(w => w && !VACIAS.has(w)).map(raiz);
    if (!pals.length) pals = [t];
    const donde = cards.map(c => norm(c.dataset.name) + ' ' + c.dataset.tabs.split(' ').map(x => TABS_TXT[x] || '').join(' '));
    let vale = donde.map(d => pals.every(w => d.includes(w)));
    if (!vale.some(Boolean)) vale = donde.map(d => pals.some(w => d.includes(w)));   // si no hay nada con todas las palabras, lo que coincida con alguna
    let n = 0;
    cards.forEach((c, k) => { c.hidden = !vale[k]; if (vale[k]) n++; });
    ttabs.forEach(b => { b.classList.remove('on'); b.setAttribute('aria-selected', 'false'); });
    info.hidden = false;
    info.textContent = n ? `${n} ${n === 1 ? 'artículo' : 'artículos'} para «${q.value.trim()}»` : `No vemos «${q.value.trim()}» en esta selección. Pregúntanos por WhatsApp: el catálogo completo es mucho más amplio.`;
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
    const txt = [`Hola, soy ${v('nombre')}${v('empresa') ? ` (${v('empresa')})` : ''}.`, `Quiero presupuesto de: ${v('prenda')}${v('cantidad') ? `, unas ${v('cantidad')} unidades` : ''}.`, `Técnica: ${v('tecnica')}.`, v('situacion') ? `Logo en: ${v('situacion')}.` : '', v('idea') ? `Más: ${v('idea')}` : ''].filter(Boolean).join('\n');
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

  // precio del estampado DTF por prenda según tamaño y cantidad (tarifa de su taller); null = más de 250 uds., con presupuesto
  const precioDTF = (tam, cant) => { const k = MS.dtf.tramos.findIndex(x => cant <= x), t = MS.dtf.tam.find(x => x.id === tam); return k < 0 || !t ? null : t.p[k]; };

  // =====================================================================
  // CESTA
  // =====================================================================
  const cesta = (() => {
    const KEY = 'up-cesta';
    let items = []; try { items = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { items = []; }
    let cp = '', recoger = false; try { cp = localStorage.getItem('up-cp') || ''; recoger = localStorage.getItem('up-recoger') === '1'; } catch (e) { }   // con las cookies bloqueadas la tienda sigue funcionando
    const el = $('#cesta'), fondo = $('#capaFondo'), body = $('#cestaBody'), pie = $('#cestaPie'), boton = $('#abrirCesta'), cuenta = $('#cuenta');
    const guardar = () => { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) { try { localStorage.setItem(KEY, JSON.stringify(items.map(i => ({ ...i, img: i.img && i.img.length > 200000 ? '' : i.img })))); } catch (e2) { } } };
    // el precio del logo DTF depende del total de prendas con ese mismo logo (tarifa por tramos de su taller)
    const recalcular = () => {
      const tot = {}; items.forEach(i => { if (i.dtf) tot[i.grupo] = (tot[i.grupo] || 0) + i.cant; });
      items.forEach(i => { if (!i.dtf) return; const n = Math.min(tot[i.grupo], 250); i.unit = Math.round((i.base + i.dtf.reduce((s2, t) => s2 + precioDTF(t, n), 0)) * 100) / 100; i.mas250 = tot[i.grupo] > 250; });
    };
    const unidades = () => items.reduce((s, i) => s + i.cant, 0);
    const subtotal = () => items.reduce((s, i) => s + i.unit * i.cant, 0);
    const cpL = () => cp.replace(/\s/g, '');
    const fuera = () => /^(07|35|38|51|52)/.test(cpL());   // Baleares, Canarias, Ceuta y Melilla: solo envían a la península
    const envio = () => (recoger || subtotal() >= MS.gratis ? 0 : fuera() ? null : MS.envio);
    const txtEnvio = e => (e === null ? 'Solo península' : e ? euro(e) : recoger ? 'Recogida en tienda' : 'Gratis');
    const pintarCuenta = () => {
      const n = unidades();
      cuenta.hidden = !n; cuenta.textContent = n;
      boton.setAttribute('aria-label', n ? `Abrir la cesta (${n} ${n === 1 ? 'producto' : 'productos'})` : 'Abrir la cesta');
    };
    const textoPedido = () => {
      const l = items.map((i, k) => `${k + 1}) ${i.nombre}${i.det.length ? ' · ' + i.det.join(' · ') : ''} · ${i.cant} ${i.cant === 1 ? 'ud.' : 'uds.'} · ${euro(i.unit * i.cant)}`);
      const e = envio();
      return ['Hola, quiero hacer este pedido:', ...l, `Subtotal: ${euro(subtotal())}`, recoger ? 'Lo recojo en la tienda de Valladolid (C/ Carraca 18).' : `Envío: ${e === null ? 'mi código postal es ' + cp + ' (fuera de la península)' : e ? euro(e) : 'gratis'}`, `Total: ${euro(subtotal() + (e || 0))}`, items.some(i => i.mas250) ? 'Son más de 250 prendas con el mismo logo: confirmadme el precio.' : '', items.some(i => i.diseno) ? 'Os mando el logo por aquí.' : ''].filter(Boolean).join('\n');
    };
    // importes, envío y enlaces se actualizan en su sitio, sin rehacer la lista: así no se pierde el foco ni el clic siguiente
    const totales = () => {
      if (!items.length || !$('#cSub')) return;
      const e = envio(), tot = euro(subtotal() + (e || 0));
      $$('.c-item', body).forEach(row => { const i = items[+row.dataset.k]; if (i) $('.c-precio', row).textContent = euro(i.unit * i.cant); });
      $('#cSub').textContent = euro(subtotal()); $('#cEnv').textContent = txtEnvio(e); $('#cTot').textContent = tot;
      $('#cpNota').textContent = recoger ? 'Gratis en C/ Carraca 18, Valladolid' : e === null ? 'Solo enviamos a la península. Puedes recogerlo en Valladolid.' : '';
      const falta = MS.gratis - subtotal(), barra = $('#cGratis');
      barra.hidden = recoger; barra.querySelector('i').style.width = Math.min(100, subtotal() / MS.gratis * 100) + '%';
      barra.querySelector('span').textContent = falta > 0 ? `Te faltan ${euro(falta)} para el envío gratis` : 'Tienes el envío gratis en península';
      $('#cpFila').hidden = recoger;
      $('#pagar').textContent = 'Pagar · ' + tot; $('#pagar').disabled = e === null;
      $('#cWa').href = waUrl(textoPedido());
    };
    const render = () => {
      if (!items.length) {
        body.innerHTML = `<div class="cesta-vacia">${ICO.bag}<p>Tu cesta está vacía.</p><a class="btn red sm" href="#tienda" data-cerrar>Ir a la tienda</a></div>`;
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
      pie.innerHTML = `<div class="c-tot">
          <p><span>Subtotal</span><span id="cSub"></span></p>
          <p><span>Envío</span><span id="cEnv"></span></p>
          <p class="grande"><span>Total <small>(IVA incluido)</small></span><strong id="cTot"></strong></p>
        </div>
        <p class="c-gratis" id="cGratis"><span></span><b><i></i></b></p>
        <div class="c-entrega" role="radiogroup" aria-label="Entrega"><label><input type="radio" name="entrega" value="casa"${recoger ? '' : ' checked'}> Envío con SEUR</label><label><input type="radio" name="entrega" value="tienda"${recoger ? ' checked' : ''}> Recoger en Valladolid</label></div>
        <label class="cp" id="cpFila">Código postal <input id="cpIn" value="${escH(cp)}" inputmode="numeric" maxlength="5" placeholder="47012"></label>
        <p class="cp-nota" id="cpNota"></p>
        <button type="button" class="btn red full" id="pagar"></button>
        <p class="c-aviso" id="avisoPago" role="status" hidden>En la web definitiva este botón abre vuestro pago seguro de Redsys (tarjeta) o Bizum. En esta muestra puedes mandar el pedido por WhatsApp.</p>
        <a class="btn outline full" id="cWa" href="#" target="_blank" rel="noopener">${ICO.wa}Enviar el pedido por WhatsApp</a>`;
      $$('.c-item', body).forEach(row => {
        const k = +row.dataset.k;
        montarCant($('.cant', row), v => { items[k].cant = v; recalcular(); guardar(); pintarCuenta(); totales(); });
        $('.c-quitar', row).addEventListener('click', () => { items.splice(k, 1); cambiar(); (focables(el)[0] || el).focus(); });
      });
      $('#cpIn').addEventListener('input', e2 => { cp = e2.target.value.trim(); try { localStorage.setItem('up-cp', cp); } catch (x) { } totales(); });
      $$('input[name=entrega]', pie).forEach(r => r.addEventListener('change', () => { recoger = r.value === 'tienda' && r.checked; try { localStorage.setItem('up-recoger', recoger ? '1' : ''); } catch (x) { } totales(); }));
      $('#pagar').addEventListener('click', () => { $('#avisoPago').hidden = false; });
      totales();
    };
    const cambiar = () => { recalcular(); guardar(); pintarCuenta(); render(); };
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
  // FICHA DE PRODUCTO: fotos, color y talla de su web, y logo DTF con su tarifa (o bordado con presupuesto)
  // =====================================================================
  const ficha = (() => {
    const modal = $('#ficha'), cont = $('#fichaIn');
    let p, st;
    const tamN = id => MS.dtf.tam.find(t => t.id === id).n;
    const unidad = () => {
      if (!st.logo) return { u: p.precio };
      if (st.logo === 'bordado') return { u: null };
      const d = precioDTF(st.tam, st.cant); return d == null ? { u: null } : { u: p.precio + d, d };
    };
    const detalles = () => {
      const d = [];
      if (st.color) d.push(st.color);
      if (p.tallas[0] !== 'Única') d.push('Talla ' + st.talla);
      if (st.logo === 'dtf') d.push(`Logo DTF ${tamN(st.tam)} en ${st.donde}`);
      if (st.logo === 'bordado') d.push(`Logo bordado en ${st.donde}`);
      if (st.logoNombre) d.push('Logo: ' + st.logoNombre);
      return d;
    };
    const pintarPrecio = () => {
      const { u, d } = unidad();
      $('#fPrecio', cont).firstChild.nodeValue = (u == null ? 'Con presupuesto ' : euro(u) + ' ');
      $('#fLogoP', cont).textContent = st.logo === 'dtf' ? (d != null ? `Logo: +${euro(d)} por prenda pidiendo ${st.cant} ${st.cant === 1 ? 'unidad' : 'unidades'}. Baja con la cantidad.` : 'Más de 250 unidades: te pasamos presupuesto.') : st.logo === 'bordado' ? 'El bordado va con presupuesto cerrado antes de empezar: pídelo por WhatsApp.' : '';
      $('#fTotal', cont).textContent = u == null ? 'Te pasamos precio' : euro(u * st.cant);
      $('#fAdd', cont).disabled = u == null;
      const msg = `Hola, me interesa: ${p.nombre}${p.marca ? ' (' + p.marca + ')' : ''} · ${detalles().join(' · ')} · ${st.cant} ${st.cant === 1 ? 'unidad' : 'unidades'}${u != null ? ' · ' + euro(u * st.cant) : ''}.${st.logo ? ' Os mando el logo por aquí.' : ''}`;
      $('#fWa', cont).href = waUrl(msg);
    };
    const pintarGaleria = () => {
      const im = p.img;
      $('.ficha-main img', cont).src = img(im[0]);
      $('.ficha-thumbs', cont).innerHTML = im.length > 1 ? im.map((id, i) => `<button type="button" class="${i ? '' : 'on'}" data-img="${id}" aria-label="Ver foto ${i + 1}"><img src="${img(id)}" alt=""></button>`).join('') : '';
      $$('.ficha-thumbs button', cont).forEach(b => b.addEventListener('click', () => { $('.ficha-main img', cont).src = img(b.dataset.img); $$('.ficha-thumbs button', cont).forEach(x => x.classList.toggle('on', x === b)); }));
    };
    const tallaIni = (p, t) => (p.tallas.includes(t) ? t : p.tallas.includes('M') ? 'M' : p.tallas[Math.floor((p.tallas.length - 1) / 2)]);
    const abrir = (id, opts = {}) => {
      p = MS.P[id]; if (!p) return;
      st = { color: p.colores.length ? (p.colores.find(c => c === opts.color) || p.colores[0]) : null, talla: tallaIni(p, opts.talla), cant: 1, logo: opts.logo && p.logo ? 'dtf' : null, tam: '10x10', donde: 'el pecho', logoNombre: '' };
      const unica = p.tallas[0] === 'Única';
      cont.innerHTML = `<div class="ficha">
        <button type="button" class="icon-btn modal-x" data-cerrar aria-label="Cerrar">${ICO.close}</button>
        <div class="ficha-gal"><div class="ficha-main"><img src="" alt="${escH(p.nombre)}"></div><div class="ficha-thumbs"></div></div>
        <div class="ficha-txt">
          <p class="ficha-tag">${escH(p.marca)}${p.ref ? ` · Ref. ${escH(p.ref)}` : ''}</p>
          <h2 id="fichaTitulo">${escH(p.nombre)}</h2>
          <p class="ficha-precio" id="fPrecio"> ${p.antes ? `<s>${euro(p.antes)}</s> ` : ''}<small>IVA incluido</small></p>
          ${p.colores.length > 1 ? `<div><p class="op-titulo">Color <span id="fColor">${escH(st.color)}</span></p><div class="op-chips" role="radiogroup" aria-label="Color">${p.colores.map(c => `<button type="button" role="radio" class="${c === st.color ? 'on' : ''}" aria-checked="${c === st.color}" data-c="${escH(c)}">${escH(c)}</button>`).join('')}</div></div>`
          : st.color ? `<p class="op-fijo">Color: ${escH(st.color)}</p>` : ''}
          ${unica ? '<p class="op-fijo">Talla única</p>' : `<div><p class="op-titulo">Talla</p><div class="tallas" role="radiogroup" aria-label="Talla">${p.tallas.map(t => `<button type="button" role="radio" class="${t === st.talla ? 'on' : ''}" aria-checked="${t === st.talla}" data-talla="${escH(t)}">${escH(t)}</button>`).join('')}</div></div>`}
          ${p.logo ? `<div><p class="op-titulo">Personalización</p>
            <div class="op-radio">
              <label class="op"><input type="radio" name="pers" value=""${st.logo ? '' : ' checked'}><span>Sin logo</span></label>
              <label class="op"><input type="radio" name="pers" value="dtf"${st.logo === 'dtf' ? ' checked' : ''}><span>Logo en DTF<small>Precio de nuestra tarifa según tamaño y cantidad</small></span></label>
              <label class="op"><input type="radio" name="pers" value="bordado"><span>Logo bordado<small>Presupuesto cerrado antes de empezar</small></span></label>
            </div>
            <div class="op-logo-det" id="fLogoDet"${st.logo ? '' : ' hidden'}>
              <div class="op-sels">
                <label>Tamaño<select class="op-sel" id="fTam">${MS.dtf.tam.map(t => `<option value="${t.id}"${t.id === st.tam ? ' selected' : ''}>${t.n}</option>`).join('')}</select></label>
                <label>Dónde<select class="op-sel" id="fDonde">${['el pecho', 'la espalda', 'la manga'].map(d => `<option>${d}</option>`).join('')}</select></label>
              </div>
              <div class="op-logo"><label class="btn outline sm subir">${ICO.upload}Subir tu logo<input type="file" id="fLogo" accept="image/png,image/jpeg,image/webp,image/svg+xml" class="sr"></label><span id="fLogoInfo">Opcional: también puedes mandarlo después por WhatsApp.</span></div>
            </div>
            <p class="op-logo-p" id="fLogoP" aria-live="polite"></p></div>` : '<p class="op-logo-p" id="fLogoP" hidden></p>'}
          <div class="cant-fila"><div class="cant"><button type="button" data-d="-1" aria-label="Una menos">−</button><input value="1" inputmode="numeric" aria-label="Cantidad"><button type="button" data-d="1" aria-label="Una más">+</button></div></div>
          <p class="ficha-total"><span>Total</span><strong id="fTotal"></strong></p>
          <div class="ficha-btns">
            <button type="button" class="btn red full" id="fAdd">${ICO.bag}Añadir a la cesta</button>
            <a class="btn outline full" id="fWa" href="#" target="_blank" rel="noopener">${ICO.wa}Pedir por WhatsApp</a>
          </div>
          <p class="res-envio">Plazo de entrega: ${escH(p.plazo)} · Envío gratis en península desde 65 €</p>
        </div>
      </div>`;
      pintarGaleria();
      if (p.colores.length > 1) montarRadios($('.op-chips', cont), 'button', b => { st.color = b.dataset.c; $('#fColor', cont).textContent = st.color; pintarPrecio(); });
      if (!unica) montarRadios($('.tallas', cont), 'button', b => { st.talla = b.dataset.talla; pintarPrecio(); });
      if (p.logo) {
        $$('input[name=pers]', cont).forEach(r => r.addEventListener('change', () => { st.logo = r.value || null; $('#fLogoDet', cont).hidden = !st.logo; $('#fTam', cont).disabled = st.logo !== 'dtf'; pintarPrecio(); }));
        $('#fTam', cont).addEventListener('change', e => { st.tam = e.target.value; pintarPrecio(); });
        $('#fDonde', cont).addEventListener('change', e => { st.donde = e.target.value; pintarPrecio(); });
        $('#fLogo', cont).addEventListener('change', async e => {
          const f = e.target.files[0]; if (!f) return;
          if (!/^image\//.test(f.type) || f.size > 10 * 1024 * 1024) { $('#fLogoInfo', cont).textContent = 'Sube una imagen PNG, JPG, WebP o SVG de menos de 10 MB.'; return; }
          st.logoImg = await reducir(await leerArchivo(f), 300); st.logoNombre = f.name;
          $('#fLogoInfo', cont).innerHTML = `<img src="${st.logoImg}" alt=""> ${escH(f.name)}`;
          pintarPrecio();
        });
      }
      montarCant($('.cant', cont), v => { st.cant = v; pintarPrecio(); });
      $('#fAdd', cont).addEventListener('click', () => {
        const { u } = unidad(); if (u == null) return;
        cesta.add({ nombre: p.nombre, det: detalles(), unit: u, base: p.precio, dtf: st.logo === 'dtf' ? [st.tam] : null, grupo: st.logo === 'dtf' ? 'logo-' + (st.logoNombre || 'pendiente') : null, cant: st.cant, img: img(p.img[0]), diseno: !!st.logo, clave: [p.id, st.color, st.talla, st.logo, st.tam, st.donde, st.logoNombre].join('|') }, $('.ficha-main img', cont));
        cerrarVentana(modal);
      });
      pintarPrecio();
      abrirVentana(modal, { foco: $('.modal-x', cont) });
      cont.scrollTop = 0; modal.scrollTop = 0;       // cada ficha se abre desde arriba, aunque la anterior se dejara bajada
    };
    // añadir directamente (perchero, probador, pasarela, órbita): misma cesta y mismo cálculo que la ficha
    const anadir = (id, { talla, color, logo, origen, foto } = {}) => {
      const q = MS.P[id]; if (!q) return;
      const t = tallaIni(q, talla), col = color || q.colores[0] || null;
      const d = logo ? precioDTF('10x10', 1) : 0;
      const det = [col, q.tallas[0] !== 'Única' ? 'Talla ' + t : null, logo ? 'Logo DTF 10 × 10 cm en el pecho' : null].filter(Boolean);
      cesta.add({ nombre: q.nombre, det, unit: q.precio + d, base: q.precio, dtf: logo ? ['10x10'] : null, grupo: logo ? 'logo-pendiente' : null, cant: 1, img: foto || img(q.img[0]), diseno: !!logo, clave: [q.id, col, t, logo ? 'dtf' : '', logo ? '10x10' : '', logo ? 'el pecho' : '', ''].join('|') }, origen);
    };
    modal.addEventListener('click', e => { if (e.target === modal || e.target.closest('[data-cerrar]')) cerrarVentana(modal); });
    $$('[data-ficha]').forEach(b => b.addEventListener('click', () => abrir(b.dataset.ficha)));
    return { abrir, anadir };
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
    const FUENTE = { dep: ['800', '"Barlow Condensed", "Arial Narrow", sans-serif'], rot: ['400', '"Permanent Marker", cursive'], cla: ['400', 'Marcellus, Georgia, serif'] };
    const st = { color: 'Negro', hex: '#16161a', talla: 'M', cant: 1, lado: 'f', capas: { f: [], b: [] }, sel: null };
    let uid = 0;
    const ed = $('#capaEd'), tEd = $('#textoEd'), rTam = $('#rTam'), rGiro = $('#rGiro'), err = $('#cfgErr');
    const error = t => { err.textContent = t; err.hidden = !t; };
    const oscura = hex => { const n = parseInt(hex.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) < 140; };
    const todas = () => [...st.capas.f, ...st.capas.b];
    const utiles = l => st.capas[l].filter(c => c.tipo === 'img' || c.text.trim());   // un texto que se ha dejado vacío no es un estampado
    const pintar = c => {
      const s = c.el.style;
      s.setProperty('--r', c.rot + 'deg');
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
      // el diseño entero se queda dentro de la zona de impresión: no se puede sacar de la camiseta
      const z = zonas[c.lado], hw = z.offsetWidth ? c.el.offsetWidth / 2 / z.offsetWidth : 0, hh = z.offsetHeight ? c.el.offsetHeight / 2 / z.offsetHeight : 0;
      c.cx = clamp(c.cx, Math.min(0.5, hw), Math.max(0.5, 1 - hw)); c.cy = clamp(c.cy, Math.min(0.5, hh), Math.max(0.5, 1 - hh));
      s.left = c.cx * 100 + '%'; s.top = c.cy * 100 + '%';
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
    // tamaño de la tarifa DTF en el que cabe lo de una cara (también tumbado: 18 × 8 cm entra en 10 × 20)
    const tamDe = m => MS.dtf.tam.find(x => (m.w <= x.w && m.h <= x.h) || (m.w <= x.h && m.h <= x.w)) || MS.dtf.tam[MS.dtf.tam.length - 1];
    const precio = () => {
      const T = MS.tee, lineas = [[`${T.nombre} · ${st.color.toLowerCase()}`, euro(T.precio)]];
      let unit = T.precio, mayor = st.cant > 250; const tams = [];
      for (const [l, n] of [['f', 'Delante'], ['b', 'Detrás']]) {
        const c = utiles(l); if (!c.length) continue;
        const m = medir(c), t = tamDe(m), p = precioDTF(t.id, Math.min(st.cant, 250));
        tams.push(t.id); unit += p; lineas.push([`${n}: logo ${cm(m)} → DTF ${t.n}`, '+' + euro(p)]);
      }
      unit = Math.round(unit * 100) / 100;
      // lo que costaría con el tramo siguiente
      const k = MS.dtf.tramos.findIndex(x => st.cant <= x), sig = k >= 0 && k < MS.dtf.tramos.length - 1 ? MS.dtf.tramos[k] + 1 : null;
      const unitSig = sig && tams.length ? Math.round((T.precio + tams.reduce((s, t) => s + precioDTF(t, sig), 0)) * 100) / 100 : null;
      return { unit, lineas, mayor, vacio: !tams.length, tams, sig, unitSig };
    };
    const descLado = l => {
      const c = utiles(l); if (!c.length) return null;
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
      $('#resLineas').innerHTML = p.lineas.map(([a, b]) => `<li><span>${escH(a)}</span><span>${escH(b)}</span></li>`).join('');
      $('#resUnidad').innerHTML = p.vacio ? 'Sube tu logo o añade un texto para ver el precio con el estampado.' : `<span>Precio por unidad${st.cant > 1 ? ' (' + st.cant + ' uds.)' : ''}</span><strong>${euro(p.unit)}</strong>`;
      $('#resTotal').textContent = p.mayor ? 'Te pasamos presupuesto' : euro(p.unit * st.cant);
      $('#resTramo').textContent = p.mayor ? 'Más de 250 unidades: te hacemos un presupuesto a medida.' : p.unitSig ? `Pidiendo ${p.sig} o más, la unidad sale a ${euro(p.unitSig)}.` : '';
      const add = $('#addCfg'); add.disabled = p.vacio || p.mayor;
      add.title = p.vacio ? 'Sube tu logo o añade un texto' : '';
      const lados = ladosTxt();
      $('#ladosInfo').textContent = lados.length ? (utiles('f').length && utiles('b').length ? 'Logo delante y detrás' : utiles('f').length ? 'Logo delante' : 'Logo detrás') : 'Sin logo todavía';
      const msg = [`Hola, quiero camisetas personalizadas (${MS.tee.nombre}):`, `· Color: ${st.color}`, `· Talla: ${st.talla}`, `· Cantidad: ${st.cant}`, ...lados.map(x => '· ' + x), p.vacio ? '· Logo: os lo mando por aquí' : '', p.mayor || p.vacio ? '¿Me pasáis precio?' : `Precio: ${euro(p.unit)} la unidad.`, lados.length ? 'Os mando el logo por aquí.' : ''].filter(Boolean).join('\n');
      $('#waCfg').href = waUrl(msg);
      Object.values(zonas).forEach(z => z.classList.toggle('con', !!z.children.length));
      if (st.sel) $('#medida').textContent = `Tamaño: ${cm(medir([st.sel]))} aprox.`;
      refrescar3d();
    };
    // en el móvil los ajustes del diseño van justo debajo de la camiseta, para ver el cambio mientras se toca
    const estrecho = matchMedia('(max-width:999px)');
    const colocarEd = () => { if (estrecho.matches) { if (ed.previousElementSibling !== stage) stage.after(ed); } else if (ed.previousElementSibling !== err) err.after(ed); };
    estrecho.addEventListener('change', colocarEd);
    const seleccionar = c => {
      st.sel = c || null;
      todas().forEach(x => x.el.classList.toggle('sel', x === c));
      if (c) colocarEd();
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
      salir3d(); error('');
      st.lado = l;
      prenda.classList.toggle('atras', l === 'b');
      $('.cara-f', prenda).inert = l === 'b'; $('.cara-b', prenda).inert = l === 'f';   // la cara que no se ve no recibe el foco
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
      if (c.tipo === 'img') { const i = $('img', el); if (!i.complete) i.onload = () => { pintar(c); actualizar(); seleccionar(st.sel); }; }
      return c;
    };
    const quitar = c => {
      error('');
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
      const w = Math.min(st.lado === 'f' ? 0.34 : 0.62, 0.85 * ZCM.h / (ZCM.w * ratio));   // delante, de pecho; detrás, grande
      nueva({ tipo: 'img', src, nombre, ratio, cx: st.lado === 'f' ? 0.66 : 0.5, cy: st.lado === 'f' ? 0.14 : 0.3, w, rot: 0 });
    };
    $('#subir').addEventListener('change', async e => {
      const f = e.target.files[0]; e.target.value = '';
      if (!f) return;
      if (!/^image\/(png|jpeg|webp|svg\+xml)$/.test(f.type)) return error('Ese archivo no vale: sube una imagen PNG, JPG, WebP o SVG.');
      if (f.size > 10 * 1024 * 1024) return error('La imagen pesa más de 10 MB. Prueba con una más ligera.');
      try { await anadirImagen(await reducir(await leerArchivo(f), 1400), f.name); } catch (x) { error('No hemos podido leer la imagen. Prueba con otra.'); }
    });
    $('#probarLogo').addEventListener('click', () => anadirImagen(img(oscura(st.hex) ? 'logo-up-blanco' : 'logo-up'), 'logo de Universal Partner'));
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
    stage.addEventListener('pointerdown', e => {
      if (ptr.has(e.pointerId) || e.target.closest('.stage-bar')) return;
      if (ptr.size && st.sel) {                       // segundo dedo fuera de la zona punteada: también sirve para pellizcar
        const z = zonas[st.sel.lado]; e.preventDefault();
        try { z.setPointerCapture(e.pointerId); } catch (x) { }
        ptr.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (ptr.size === 2) { const [a, b] = [...ptr.values()]; modo = 'pellizco'; base = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, w: st.sel.w }; }
        return;
      }
      if (e.target.closest('.capa')) return;
      seleccionar(null);
    });
    // talla y cantidad
    montarRadios($('.config .tallas'), 'button', b => { st.talla = b.dataset.talla; actualizar(); });
    montarCant($('[data-cant="cfg"]'), v => { st.cant = v; actualizar(); });
    $$('.cant-rapida button').forEach(b => b.addEventListener('click', () => { st.cant = +b.dataset.n; $('#cantCfg').value = st.cant; actualizar(); }));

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
    let anadiendo = false;
    $('#addCfg').addEventListener('click', async () => {
      const p = precio();
      if (p.vacio) return error('Sube tu logo o añade un texto antes de añadirla a la cesta.');
      if (p.mayor || anadiendo) return;              // un doble clic no mete dos camisetas
      anadiendo = true;
      try {
        const lado = utiles('f').length ? 'f' : 'b';
        const thumb = await miniatura(lado);
        const firma = ladosTxt().join(' | ');
        cesta.add({ nombre: MS.tee.nombre + ' con tu logo', det: [st.color, 'Talla ' + st.talla, ...ladosTxt()], unit: p.unit, base: MS.tee.precio, dtf: p.tams, grupo: 'gen-' + firma, cant: st.cant, img: thumb, diseno: true, clave: 'gen-' + Date.now() }, modo3d ? visor : $('.cara-' + st.lado, prenda));
      } finally { setTimeout(() => { anadiendo = false; }, 600); }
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
      modo3d = true; seleccionar(null); visor.hidden = false; marcarSeg('3d');
      if (api3d) stage.classList.add('modo3d');
      try {
        if (!api3d) {
          // mientras se descarga el 3D se sigue viendo la camiseta plana (con mala cobertura no se queda el hueco vacío)
          carga3d = carga3d || Promise.all([import('./camiseta3d.js'), cargar(img('tee-mask')), caras()]).then(([m, mascara, [f, b]]) => m.crearCamiseta3D(visor, { mascara, delante: f, detras: b }));
          api3d = await carga3d;
          if (modo3d) stage.classList.add('modo3d');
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
    $('.cara-b', prenda).inert = true;
    prenda.toggleAttribute('data-oscura', oscura(st.hex));
    actualizar();
    return {
      preparar: ({ color } = {}) => {
        const b = color && $(`.swatches .sw[data-color="${color}"]`); if (b) b.click();
        if (!sin3d && !todas().length) ver3d(); else verLado('f');
        irA('#personaliza');
      },
    };
  })();
  $$('a[href="#personaliza"]').forEach(a => a.addEventListener('click', () => { if (abiertas.length) abiertas.slice().reverse().forEach(v => cerrarVentana(v.el)); }));

  // en los carruseles se arrastra el carrusel, no la foto (con ratón el navegador intentaba arrastrar la imagen)
  document.addEventListener('dragstart', e => { if (e.target.closest && e.target.closest('#pcEscena, #obEscena, #srEscena, #rwEscena')) e.preventDefault(); });

  // lo que necesitan los módulos de las secciones copiadas de los vídeos (probador.js, pasarela.js...)
  window.MSTienda = { MS, euro, img, wa: waUrl, esc: escH, quieto, add: cesta.add, anadir: ficha.anadir, cesta: cesta.abrir, ficha: ficha.abrir, disenar: gen.preparar, radios: montarRadios, cargar: cargarImg, precioDTF };

})();
