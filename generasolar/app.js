/* Motor de tienda: cabecera, menú, buscador, catálogo, ficha, cesta y pie.
   Lee window.TIENDA (marca y textos), window.PRODUCTOS y window.CATS. */
(() => {
  const T = window.TIENDA, P = window.PRODUCTOS, C = window.CATS;
  const PAG = document.body.dataset.pag;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const eur = n => { try { return n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' }) + ' €'; } catch { return n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €'; } };
  // sin tildes, «10.240» = «10240» y «5 kW» = «5kw»
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/(\d)[.,](\d{3})(?!\d)/g, '$1$2').replace(/(\d)\s+(kwh|kw|wh|w|v|ah|kg|g|mm)\b/g, '$1$2');
  const qs = new URLSearchParams(location.search);
  const porId = new Map(P.map(p => [p.id, p]));
  const porSlug = new Map(P.map(p => [p.s, p]));
  const catPorSlug = new Map(C.map(c => [c.s, c]));

  // ---------- iconos ----------
  const I = {
    izq: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H4M10 6l-6 6 6 6"/></svg>',
    der: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16M14 6l6 6-6 6"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    lupa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    cesta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M5 8h14l-1.2 11.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>',
    tel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2m0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2m4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3a.5.5 0 0 0 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.4.8 3.2.7a2.8 2.8 0 0 0 1.8-1.3 2.3 2.3 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3"/></svg>',
    camion: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M2 6h11v10H2zM13 9h4.5L21 12.5V16h-8z"/><circle cx="6" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg>',
    escudo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>',
    tarjeta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6 15h4"/></svg>',
    caja: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M3 7.5L12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5l9 4.5 9-4.5M12 12v9"/></svg>',
    vuelta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.3-5.7L4 8.5"/><path d="M4 4v4.5h4.5"/></svg>',
    euro: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M17 6.5A7 7 0 1 0 17 17.5"/><path d="M4 10h9M4 14h9"/></svg>',
    hoja: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M5 19C5 9 11 4 20 4c0 9-5 15-15 15z"/><path d="M5 19l8-8"/></svg>',
    regalo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><rect x="3" y="8" width="18" height="4"/><path d="M5 12v9h14v-9M12 8v13M12 8C10 4 6.5 4.5 7.5 7c.5 1 4.5 1 4.5 1s4-.1 4.5-1c1-2.5-2.5-3-4.5 1"/></svg>',
    reloj: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    persona: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  };

  // ---------- precios y existencias ----------
  const variaciones = p => (p.v || []);
  function rango(p) {
    const vs = variaciones(p).filter(v => v.st !== 'ago');
    const lista = vs.length ? vs : variaciones(p);
    if (!lista.length) return { min: p.p, max: p.p, r: p.r };
    const ps = lista.map(v => v.p);
    const min = Math.min(...ps), max = Math.max(...ps);
    const vmin = lista.find(v => v.p === min);
    return { min, max, r: vmin.r };
  }
  const iva = T.iva ? `<span class="iva">${esc(T.iva)}</span>` : '';
  function htmlPrecio(p) {
    const { min, max, r } = rango(p);
    const desde = min !== max ? '<span class="desde">desde</span>' : '';
    const tach = r > min ? `<del>${eur(r)}</del>` : '';
    return `<p class="precio">${tach}${desde}${eur(min)}${iva}</p>`;
  }
  const textoDisp = { ok: T.textoDisp?.ok ?? 'En stock', res: T.textoDisp?.res ?? 'Se puede reservar', ago: T.textoDisp?.ago ?? 'Agotado' };
  const descuento = p => { const { min, r } = rango(p); return r > min ? Math.round((1 - min / r) * 100) : 0; };

  function tarjeta(p) {
    const d = descuento(p);
    const sello = p.st === 'ago' ? '<span class="sello ago">Agotado</span>' : d ? `<span class="sello">-${d}%</span>` : p.nuevo ? '<span class="sello nuevo">Novedad</span>' : '';
    const [w, h] = p.wh || [600, 600];
    const url = `producto.html?p=${encodeURIComponent(p.s)}`;
    const boton = p.st === 'ago' ? `<a class="btn bsec" href="${url}">Ver producto</a>`
      : variaciones(p).length > 1 ? `<a class="btn bsec" href="${url}">${esc(T.textoElegir || 'Elegir opciones')}</a>`
        : `<button class="btn" type="button" data-add="${p.id}" data-var="${variaciones(p)[0]?.id || 0}">${esc(T.textoAnadir || 'Añadir a la cesta')}</button>`;
    return `<article class="tarj">
      <a class="tarj-img${p.fit ? ' cubre' : ''}" href="${url}" tabindex="-1" aria-hidden="true">${sello}<img src="${esc(p.i[0] || T.sinFoto)}" alt="" loading="lazy" width="${w}" height="${h}"></a>
      <div class="tarj-txt">
        ${p.b && T.verMarca ? `<p class="marca">${esc(p.b)}</p>` : ''}
        <h3><a href="${url}">${esc(p.n)}</a></h3>
        ${T.verDisp ? `<p class="disp ${p.st}">${esc(textoDisp[p.st])}</p>` : ''}
        ${htmlPrecio(p)}
        ${boton}
      </div></article>`;
  }

  // ---------- cesta (localStorage) ----------
  const CLAVE = 'cesta-' + T.slug;
  const leer = () => { try { return JSON.parse(localStorage.getItem(CLAVE)) || []; } catch { return []; } };
  const guardar = c => { localStorage.setItem(CLAVE, JSON.stringify(c)); pintarNum(); };
  function lineaInfo(l) {
    const p = porId.get(l.id); if (!p) return null;
    const v = variaciones(p).find(x => x.id === l.v);
    return { p, v, precio: v ? v.p : p.p, img: (v && v.i) || p.i[0] || T.sinFoto, opcion: v && variaciones(p).length > 1 ? v.a : '' };
  }
  const subtotal = c => c.reduce((s, l) => { const x = lineaInfo(l); return s + (x ? x.precio * l.q : 0); }, 0);
  const unidades = c => c.reduce((s, l) => s + l.q, 0);
  function anadir(id, v, q = 1) {
    const c = leer(); const l = c.find(x => x.id === id && x.v === v);
    if (l) l.q += q; else c.push({ id, v, q });
    guardar(c); abrirMini();
  }
  function pintarNum() {
    const n = unidades(leer());
    $$('.ico-cesta .num').forEach(e => { e.textContent = n; e.dataset.n = n; });
    $$('.ico-cesta').forEach(a => a.setAttribute('aria-label', `Cesta, ${n} ${n === 1 ? 'producto' : 'productos'}`));
  }

  // ---------- cabecera, menú y pie ----------
  const urlCat = s => `tienda.html?c=${encodeURIComponent(s)}`;
  const hrefMenu = m => m.href || (m.cat ? urlCat(m.cat) : m.info ? `info.html?p=${m.info}` : 'tienda.html');
  function cabecera() {
    const avisos = (T.avisos || []).map((a, i) => `<span${i === 0 ? ' class="ver"' : ''}>${a}</span>`).join('');
    const items = T.menu.map(m => {
      const actual = (PAG === 'tienda' && m.cat && m.cat === qs.get('c')) || (PAG === 'info' && m.info === qs.get('p')) ? ' aria-current="page"' : '';
      if (!m.hijos) return `<li><a href="${hrefMenu(m)}"${actual}>${esc(m.t)}</a></li>`;
      return `<li class="tiene"><a href="${hrefMenu(m)}"${actual}>${esc(m.t)}</a><ul class="sub">${m.hijos.map(h => `<li><a href="${hrefMenu(h)}">${esc(h.t)}</a></li>`).join('')}</ul></li>`;
    }).join('');
    const itemsCajon = T.menu.map(m => `<li><a href="${hrefMenu(m)}">${esc(m.t)}</a>${m.hijos ? `<ul>${m.hijos.map(h => `<li><a href="${hrefMenu(h)}">${esc(h.t)}</a></li>`).join('')}</ul>` : ''}</li>`).join('');
    const tel = T.telefono ? `<a class="cab-tel" href="tel:${T.telefono.replace(/\s/g, '')}">${I.tel}${esc(T.telefono)}</a>` : '';
    $('#cab').outerHTML = `
      ${avisos ? `<div class="tope"><div class="cont">${avisos}</div></div>` : ''}
      <header class="cab${T.buscaMovil === false ? ' sin-busca-movil' : ''}">
        <div class="cont cab-in">
          <button class="hamb" type="button" aria-label="Abrir menú" aria-controls="cajon" aria-expanded="false">${I.menu}</button>
          <a class="logo" href="./"><img src="${T.logo}" alt="${esc(T.nombre)}" width="${T.logoWH[0]}" height="${T.logoWH[1]}"></a>
          <form class="busca" action="tienda.html" role="search" autocomplete="off">
            <label class="vh" for="q">Buscar productos</label>
            <input id="q" name="q" type="search" placeholder="${esc(T.buscaTexto || 'Buscar productos')}" value="${esc(PAG === 'tienda' ? qs.get('q') || '' : '')}" aria-autocomplete="list" aria-controls="sug">
            <button type="submit" aria-label="Buscar">${I.lupa}</button>
            <div class="sug" id="sug" hidden></div>
          </form>
          <div class="cab-der">${tel}<a class="ico-cesta" href="cesta.html" aria-label="Cesta">${I.cesta}<span class="num" data-n="0">0</span></a></div>
        </div>
        <nav class="menu" aria-label="Categorías"><div class="cont"><ul>${items}</ul></div></nav>
      </header>
      <div class="velo" hidden></div>
      <aside class="cajon" id="cajon" aria-label="Menú">
        <div class="cajon-cab"><img src="${T.logoCajon || T.logo}" alt="${esc(T.nombre)}"><button class="cerrar" type="button" aria-label="Cerrar menú">${I.x}</button></div>
        <nav><ul>${itemsCajon}</ul></nav>
        <div class="cajon-pie">${T.telefono ? `<a href="tel:${T.telefono.replace(/\s/g, '')}">${esc(T.telefono)}</a>` : ''}${T.email ? `<a href="mailto:${T.email}">${esc(T.email)}</a>` : ''}</div>
      </aside>
      <aside class="mini" id="mini" aria-label="Tu cesta">
        <div class="mini-cab"><h2>Tu cesta</h2><button class="cerrar" type="button" aria-label="Cerrar cesta">${I.x}</button></div>
        <div class="mini-lineas"></div><div class="mini-pie"></div>
      </aside>
      <div class="aviso" id="aviso" hidden role="dialog" aria-modal="true" aria-labelledby="aviso-t"><div class="fondo"></div><div class="caja"><h2 id="aviso-t"></h2><div class="aviso-txt"></div><button class="btn" type="button">Entendido</button></div></div>`;

    // avisos que van rotando en el móvil
    const spans = $$('.tope span');
    if (spans.length > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      let i = 0; setInterval(() => { spans[i].classList.remove('ver'); i = (i + 1) % spans.length; spans[i].classList.add('ver'); }, 4000);
    }
    // cajón
    const velo = $('.velo'), cajon = $('#cajon'), mini = $('#mini'), hamb = $('.hamb');
    const cerrarTodo = () => { cajon.classList.remove('abierto'); mini.classList.remove('abierto'); $('.filtros')?.classList.remove('abierto'); velo.hidden = true; hamb.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; };
    window.__cerrarTodo = cerrarTodo;
    window.__abrirPanel = el => { el.classList.add('abierto'); velo.hidden = false; document.body.style.overflow = 'hidden'; };
    hamb.onclick = () => { window.__abrirPanel(cajon); hamb.setAttribute('aria-expanded', 'true'); $('.cerrar', cajon).focus(); };
    velo.onclick = cerrarTodo;
    $$('.cerrar', cajon).concat($$('.cerrar', mini)).forEach(b => b.onclick = cerrarTodo);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { cerrarTodo(); $('#aviso').hidden = true; $('#sug').hidden = true; } });
    $('#aviso .btn').onclick = () => $('#aviso').hidden = true;
    $('#aviso .fondo').onclick = () => $('#aviso').hidden = true;
    buscador();
    pintarNum();
  }
  function aviso(t, html) { $('#aviso-t').textContent = t; $('.aviso-txt').innerHTML = html; $('#aviso').hidden = false; $('#aviso .btn').focus(); }

  function pie() {
    const f = T.pie || {};
    const cols = (f.columnas || []).map(c => `<div><h2>${esc(c.t)}</h2><ul>${c.items.map(i => `<li><a href="${i.href || hrefMenu(i)}"${i.fuera ? ' target="_blank" rel="noopener"' : ''}>${esc(i.t)}</a></li>`).join('')}</ul></div>`).join('');
    $('#pie').outerHTML = `<footer class="pie"><div class="cont">
      <div class="pie-cols">
        <div><img class="pie-logo" src="${T.logoPie || T.logo}" alt="${esc(T.nombre)}" loading="lazy">${f.texto ? `<p>${f.texto}</p>` : ''}</div>
        ${cols}
        <div><h2>Contacto</h2><ul>${(f.contacto || []).map(x => `<li>${x}</li>`).join('')}</ul></div>
      </div>
      <div class="pie-bajo"><span>© 2026 ${esc(T.razon || T.nombre)}</span><span>${f.bajo || ''}</span></div>
    </div></footer>`;
  }

  // ---------- buscador con sugerencias ----------
  const indice = P.map(p => ({ p, t: norm([p.n, p.b, p.sku, (p.c || []).map(s => catPorSlug.get(s)?.n).join(' '), p.tags].join(' ')), n: norm(p.n) }));
  function buscar(q) {
    const ts = norm(q).split(/\s+/).filter(Boolean);
    if (!ts.length) return [];
    // palabra entera (5kw no cuenta dentro de 15kw) puntúa más
    const entera = (txt, t) => { let i = txt.indexOf(t); while (i >= 0) { const a = txt[i - 1] || ' ', z = txt[i + t.length] || ' '; if (!/[a-z0-9]/.test(a) && !/[a-z0-9]/.test(z)) return true; i = txt.indexOf(t, i + 1); } return false; };
    return indice.filter(x => ts.every(t => x.t.includes(t)))
      .map(x => ({ p: x.p, s: (x.n.startsWith(ts[0]) ? 3 : 0) + (ts.every(t => x.n.includes(t)) ? 2 : 0) + ts.filter(t => entera(x.n, t)).length * 3 + (x.p.st === 'ago' ? -4 : 0) }))
      .sort((a, b) => b.s - a.s).map(x => x.p);
  }
  function buscador() {
    const inp = $('#q'), sug = $('#sug'); let t, act = -1;
    const pintar = () => {
      const q = inp.value.trim();
      if (q.length < 2) { sug.hidden = true; return; }
      const r = buscar(q);
      sug.innerHTML = r.length ? r.slice(0, 6).map(p => `<a href="producto.html?p=${encodeURIComponent(p.s)}"><img src="${esc(p.i[0] || T.sinFoto)}" alt=""><div><div class="s-n">${esc(p.n)}</div><div class="s-p">${eur(rango(p).min)}</div></div></a>`).join('') + `<a class="s-todo" href="tienda.html?q=${encodeURIComponent(q)}">Ver ${r.length === 1 ? 'el resultado' : `los ${r.length} resultados`}</a>`
        : `<div class="s-nada">No hay productos con «${esc(q)}».</div>`;
      sug.hidden = false; act = -1;
    };
    inp.addEventListener('input', () => { clearTimeout(t); t = setTimeout(pintar, 120); });
    inp.addEventListener('focus', () => { if (inp.value.trim().length >= 2) pintar(); });
    inp.addEventListener('keydown', e => {
      const as = $$('a', sug); if (sug.hidden || !as.length) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault(); act = (act + (e.key === 'ArrowDown' ? 1 : -1) + as.length) % as.length;
        as.forEach((a, i) => a.classList.toggle('act', i === act));
      } else if (e.key === 'Enter' && act >= 0) { e.preventDefault(); location.href = as[act].href; }
    });
    document.addEventListener('click', e => { if (!e.target.closest('.busca')) sug.hidden = true; });
  }

  // ---------- cesta lateral ----------
  function htmlLineas(c, mini) {
    return c.map((l, k) => {
      const x = lineaInfo(l); if (!x) return '';
      const url = `producto.html?p=${encodeURIComponent(x.p.s)}`;
      return `<div class="linea" data-k="${k}">
        <a href="${url}" tabindex="-1" aria-hidden="true"><img src="${esc(x.img)}" alt="" loading="lazy"></a>
        <div><a class="l-n" href="${url}">${esc(x.p.n)}</a>${x.opcion ? `<div class="l-v">${esc(x.opcion)}</div>` : ''}
          <div class="l-acc"><div class="cantidad"><button type="button" data-d="-1" aria-label="Quitar una unidad">−</button><input type="number" min="1" value="${l.q}" aria-label="Cantidad"><button type="button" data-d="1" aria-label="Añadir una unidad">+</button></div>
          <button class="quitar" type="button">Eliminar</button></div>${mini ? '' : `<div class="l-v">${eur(x.precio)} / ud.</div>`}</div>
        <div class="l-p">${eur(x.precio * l.q)}</div></div>`;
    }).join('');
  }
  function engancharLineas(cont, repintar) {
    cont.onclick = e => {
      const fila = e.target.closest('.linea'); if (!fila) return;
      const c = leer(), l = c[+fila.dataset.k];
      if (e.target.closest('[data-d]')) { l.q = Math.max(1, l.q + +e.target.closest('[data-d]').dataset.d); guardar(c); repintar(); }
      else if (e.target.closest('.quitar')) { c.splice(+fila.dataset.k, 1); guardar(c); repintar(); }
    };
    cont.onchange = e => {
      const fila = e.target.closest('.linea'); if (!fila || e.target.type !== 'number') return;
      const c = leer(); c[+fila.dataset.k].q = Math.max(1, parseInt(e.target.value) || 1); guardar(c); repintar();
    };
  }
  function barraEnvio(st) {
    if (!T.envioGratis) return '';
    const falta = T.envioGratis - st;
    const pct = Math.min(100, st / T.envioGratis * 100);
    return `<div class="envio-barra">${falta > 0 ? `Te faltan <b>${eur(falta)}</b> para el envío gratis.` : `<b>Tu pedido tiene envío gratis.</b>`}<div class="barra"><i style="width:${pct}%"></i></div></div>`;
  }
  function pintarMini() {
    const c = leer(), cont = $('.mini-lineas'), pieM = $('.mini-pie');
    if (!c.length) { cont.innerHTML = '<p class="vacio">Tu cesta está vacía.</p>'; pieM.innerHTML = `<a class="btn" href="tienda.html">${esc(T.textoSeguir || 'Ver la tienda')}</a>`; return; }
    cont.innerHTML = htmlLineas(c, true);
    const st = subtotal(c);
    pieM.innerHTML = `${barraEnvio(st)}<div class="fila"><span>Subtotal</span><span>${eur(st)}</span></div><a class="btn" href="cesta.html">Ver la cesta y pagar</a><button class="btn bsec" type="button" data-seguir>Seguir comprando</button>`;
    $('[data-seguir]', pieM).onclick = window.__cerrarTodo;
    engancharLineas(cont, () => { pintarMini(); if (PAG === 'cesta') pagCesta(); });
  }
  function abrirMini() { pintarMini(); window.__abrirPanel($('#mini')); $('#mini .cerrar').focus(); }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-add]'); if (!b) return;
    anadir(+b.dataset.add, +b.dataset.var || 0, 1);
  });

  // ---------- portada ----------
  function elegir(s) {
    let lista = P.filter(p => p.st !== 'ago' || s.conAgotados);
    if (s.ids) lista = s.ids.map(id => porId.get(id)).filter(Boolean);
    else if (s.cat) lista = lista.filter(p => (p.c || []).includes(s.cat));
    else if (s.filtro === 'oferta') lista = lista.filter(p => descuento(p) > 0);
    if (s.orden === 'precio') lista = [...lista].sort((a, b) => rango(a).min - rango(b).min);
    return lista.slice(0, s.max || 8);
  }
  const ventajas = (vs, col) => `<section class="ventajas" aria-label="Ventajas"${col ? ` style="--vent-col:${col}"` : ''}><div class="cont"><ul>${vs.map(v => `<li>${I[v.i] || ''}<div><b>${esc(v.t)}</b>${v.d ? `<small>${esc(v.d)}</small>` : ''}</div></li>`).join('')}</ul></div></section>`;
  // Un objeto 3D en la cabecera (opcional): lienzo + foto de repuesto si no hay WebGL + rótulo con enlace
  const tresD = d => `<div class="hero-3d"><canvas role="img" aria-label="${esc(d.alt)}"></canvas>${d.foto ? `<img class="hero-3d-foto" src="${d.foto}" alt="${esc(d.alt)}" width="${d.fotoWH?.[0] || 400}" height="${d.fotoWH?.[1] || 800}">` : ''}<span class="hero-3d-ayuda" aria-hidden="true">${esc(d.ayuda || 'Arrastra para girarla')}</span>${d.pie ? `<a class="hero-3d-pie" href="${d.pie.href}">${esc(d.pie.t)}</a>` : ''}</div>`;
  const SEC = {
    hero: s => `<section class="hero${s.centro ? ' centro' : ''}${s.tresD ? ' con-3d' : ''}" style="background-image:url('${s.img}')${s.pos ? `;background-position:${s.pos}` : ''}"><div class="cont"><div class="hero-txt">
      ${s.ante ? `<p class="ante">${esc(s.ante)}</p>` : ''}<h1>${s.titulo}</h1>${s.texto ? `<p>${s.texto}</p>` : ''}
      <div class="botones">${(s.botones || []).map((b, i) => `<a class="btn ${b.clase || (i ? 'linea-clara' : '')}" href="${b.href}">${esc(b.t)}</a>`).join('')}</div></div>${s.tresD ? tresD(s.tresD) : ''}</div></section>`,
    ventajas: s => ventajas(s.items, s.col),
    cats: s => `<section class="sec${s.gris ? ' gris' : ''}"><div class="cont">${s.titulo ? `<div class="sec-cab${s.centro ? ' centro' : ''}"><h2>${esc(s.titulo)}</h2>${s.sub ? `<p>${esc(s.sub)}</p>` : ''}</div>` : ''}
      <div class="cats${s.foto ? ' foto' : ''}" style="--cats-col:${s.col || s.items.length}">${s.items.map(c => `<a class="cat" href="${c.href || urlCat(c.cat)}"><img src="${c.img}" alt="" loading="lazy" width="400" height="400"><span>${esc(c.t)}</span></a>`).join('')}</div></div></section>`,
    productos: s => { const l = elegir(s); if (!l.length) return ''; return `<section class="sec${s.gris ? ' gris' : ''}${s.clase ? ' ' + s.clase : ''}"><div class="cont"><div class="sec-cab${s.centro ? ' centro' : ''}"><h2>${esc(s.titulo)}</h2>${s.sub ? `<p>${esc(s.sub)}</p>` : ''}${s.verTodo ? `<a href="${s.verTodo}">${esc(s.verTodoT || 'Ver todo')}</a>` : ''}</div>
      <div class="${s.fila ? 'fila-prod' : 'rejilla'}${s.movilFila ? ' movil-fila' : ''}"${s.col ? ` style="--rej-col:${s.col}"` : ''}>${l.map(tarjeta).join('')}</div></div></section>`; },
    historia: s => `<section class="sec${s.gris ? ' gris' : ''}${s.clase ? ' ' + s.clase : ''}"><div class="cont historia${s.inv ? ' inv' : ''}"${s.ratio ? ` style="--h-ratio:${s.ratio}"` : ''}>
      <div class="h-img"><img src="${s.img}" alt="${esc(s.alt || '')}" loading="lazy"></div>
      <div>${s.ante ? `<p class="ante">${esc(s.ante)}</p>` : ''}<h2>${esc(s.titulo)}</h2>${s.textos.map(t => `<p>${t}</p>`).join('')}${s.firma ? `<img class="firma" src="${s.firma}" alt="${esc(s.firmaAlt || '')}" loading="lazy">` : ''}${s.boton ? `<p><a class="btn bsec" href="${s.boton.href}">${esc(s.boton.t)}</a></p>` : ''}</div></div></section>`,
    banda: s => `<section class="banda${s.centro ? ' centro' : ''}${s.clase ? ' ' + s.clase : ''}" style="background-image:url('${s.img}')"><div class="cont"><div class="b-txt">${s.ante ? `<p class="ante">${esc(s.ante)}</p>` : ''}<h2>${s.titulo}</h2>${s.texto ? `<p>${s.texto}</p>` : ''}${s.boton ? `<a class="btn claro" href="${s.boton.href}">${esc(s.boton.t)}</a>` : ''}</div></div></section>`,
    banners: s => `<section class="sec${s.gris ? ' gris' : ''}"><div class="cont">${s.titulo ? `<div class="sec-cab"><h2>${esc(s.titulo)}</h2></div>` : ''}<div class="banners" style="--ban-col:${s.col || 2}">${s.items.map(b => `<a href="${b.href}"><img src="${b.img}" alt="${esc(b.alt)}" loading="lazy" width="${b.w || 1280}" height="${b.h || 640}"></a>`).join('')}</div></div></section>`,
    boletin: s => `<section class="sec${s.gris ? ' gris' : ''}${s.clase ? ' ' + s.clase : ''}"><div class="cont boletin"><div><h2>${esc(s.titulo)}</h2><p>${s.texto}</p></div>
      <form class="f-boletin" novalidate><label class="vh" for="bol-email">Tu correo electrónico</label><input id="bol-email" type="email" required placeholder="Tu correo electrónico"><button class="btn" type="submit">${esc(s.boton || 'Apuntarme')}</button>
      <label class="legal"><input type="checkbox" required> <span>He leído y acepto la <a href="${T.privacidad || '#'}" target="_blank" rel="noopener">política de privacidad</a>.</span></label></form></div></section>`,
    puntos: s => `<section class="sec${s.gris ? ' gris' : ''}"><div class="cont">${s.titulo ? `<div class="sec-cab centro"><h2>${esc(s.titulo)}</h2>${s.sub ? `<p>${s.sub}</p>` : ''}</div>` : ''}<div class="puntos">${s.items.map(x => `<div class="punto"><img src="${x.img}" alt="" loading="lazy" width="630" height="300"><h3>${esc(x.t)}</h3><p>${x.d}</p></div>`).join('')}</div></div></section>`,
    texto: s => `<section class="sec${s.gris ? ' gris' : ''}"><div class="cont texto-largo">${s.html}</div></section>`,
    vitrina: s => {
      const its = s.items.map(x => ({ ...x, p: porId.get(x.id) })).filter(x => x.p);
      if (!its.length) return '';
      return `<section class="vitrina${s.clase ? ' ' + s.clase : ''}" id="${s.ancla || 'vitrina'}"${s.fondo ? ` style="background-image:url('${s.fondo}')"` : ''} aria-roledescription="carrusel" aria-label="${esc(s.titulo)}"><div class="cont">
        <div class="v-cab">${s.ante ? `<p class="ante">${esc(s.ante)}</p>` : ''}<h2>${esc(s.titulo)}</h2>
          <div class="v-minis" role="group" aria-label="Elige un vino">${its.map((x, k) => `<button type="button" data-vi="${k}" aria-pressed="${k === 0}" aria-label="${esc(x.p.n)}"><img src="${x.img}" alt="" loading="lazy"><span>${esc(x.corto || x.p.n)}</span></button>`).join('')}</div>
          ${s.verTodo ? `<a class="v-todo" href="${s.verTodo}">${esc(s.verTodoT || 'Ver todo')}</a>` : ''}</div>
        <div class="v-escena" aria-live="polite">${its.map((x, k) => { const p = x.p, url = `producto.html?p=${encodeURIComponent(p.s)}`, vs = variaciones(p);
          const boton = vs.length > 1 ? `<a class="btn" href="${url}">${esc(T.textoElegir || 'Elegir opciones')}</a>` : `<button class="btn" type="button" data-add="${p.id}" data-var="${vs[0]?.id || 0}">${esc(T.textoAnadir || 'Añadir a la cesta')}</button>`;
          return `<article class="v-item"${k ? ' hidden' : ''} data-vi="${k}" aria-roledescription="diapositiva" aria-label="${k + 1} de ${its.length}">
            <a class="v-foto" href="${url}" tabindex="-1" aria-hidden="true"><img src="${x.img}" alt="" ${k ? 'loading="lazy"' : ''}></a>
            <div class="v-txt"><h3><a href="${url}">${esc(p.n)}</a></h3>${x.frase ? `<p class="v-frase">${x.frase}</p>` : ''}
              ${(x.datos || []).length ? `<dl class="v-datos">${x.datos.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>` : ''}
              <div class="v-compra">${htmlPrecio(p)}${boton}</div>
              <p class="v-ver"><a href="${url}">Ver la ficha del vino</a></p></div></article>`; }).join('')}
          <div class="v-flechas"><button type="button" class="v-ant" aria-label="Vino anterior">${I.izq || '&larr;'}</button><button type="button" class="v-sig" aria-label="Vino siguiente">${I.der || '&rarr;'}</button></div></div>
      </div></section>`;
    },
    accesos: s => `<section class="sec accesos${s.gris ? ' gris' : ''}"><div class="cont"><ul>${s.items.map(x => `<li>${x.ico || ''}<h3>${esc(x.t)}</h3><p>${x.d}</p><a class="btn" href="${x.href}">${esc(x.boton || 'Ver más')}</a></li>`).join('')}</ul></div></section>`,
  };
  function pagInicio() {
    $('#main').innerHTML = T.portada.map(s => SEC[s.tipo](s)).join('');
    $$('.vitrina').forEach(v => {
      const items = $$('.v-item', v), minis = $$('.v-minis button', v); let act = 0;
      const ir = k => {
        act = (k + items.length) % items.length;
        items.forEach((it, i) => { it.hidden = i !== act; });
        minis.forEach((m, i) => m.setAttribute('aria-pressed', String(i === act)));
        minis[act]?.scrollIntoView?.({ block: 'nearest', inline: 'center', behavior: 'smooth' });
      };
      minis.forEach((m, i) => m.onclick = () => ir(i));
      $('.v-ant', v).onclick = () => ir(act - 1); $('.v-sig', v).onclick = () => ir(act + 1);
    });
    T.portada.filter(s => s.tresD && s.tresD.js).forEach(s => {
      const m = document.createElement('script'); m.type = 'module'; m.src = s.tresD.js;
      m.onerror = () => $('.hero-3d')?.classList.add('sin-3d');
      document.body.appendChild(m);
    });
    $$('.f-boletin').forEach(f => f.onsubmit = e => {
      e.preventDefault();
      const em = $('input[type=email]', f), ok = $('input[type=checkbox]', f);
      $('.ok-msg', f)?.remove();
      const msg = !/^\S+@\S+\.\S+$/.test(em.value) ? 'Escribe un correo válido.' : !ok.checked ? 'Tienes que aceptar la política de privacidad.' : T.boletinOk || '¡Gracias! Te hemos apuntado.';
      f.insertAdjacentHTML('beforeend', `<p class="ok-msg" role="status"${msg.startsWith('¡') ? '' : ' style="color:var(--ago)"'}>${esc(msg)}</p>`);
    });
  }

  // ---------- catálogo ----------
  const hijos = s => C.filter(c => c.pa === s);
  const enCat = (p, s) => (p.c || []).includes(s) || hijos(s).some(h => enCat(p, h.s));
  function pagTienda() {
    const est = { f: qs.get('f') || '', c: qs.get('c') || '', q: qs.get('q') || '', m: qs.getAll('m'), o: qs.get('o') || 'rel', d: qs.get('d') === '1', n: 24 };
    const cat = catPorSlug.get(est.c);
    const migas = [`<a href="./">Inicio</a>`, `<a href="tienda.html">${esc(T.textoTienda || 'Tienda')}</a>`];
    if (cat) { const cad = []; let x = cat; while (x) { cad.unshift(x); x = catPorSlug.get(x.pa); } cad.forEach((c, i) => migas.push(i === cad.length - 1 ? `<span aria-current="page">${esc(c.n)}</span>` : `<a href="${urlCat(c.s)}">${esc(c.n)}</a>`)); }
    const titulo = est.q ? `Resultados para «${esc(est.q)}»` : cat ? esc(cat.n) : est.f === 'oferta' ? 'Ofertas' : esc(T.textoTienda || 'Tienda');
    const descCat = cat && T.textosCat?.[cat.s];
    $('#main').innerHTML = `<div class="cont">
      <nav class="migas" aria-label="Estás en">${migas.join('<span aria-hidden="true">/</span>')}</nav>
      <div class="cat-cab"><h1>${titulo}</h1>${descCat ? `<p>${descCat}</p>` : ''}</div>
      <div class="catalogo">
        <aside class="filtros" aria-label="Filtros"></aside>
        <div><div class="barra-cat"><button class="btn bsec btn-filtrar" type="button">Filtrar</button><span class="cuenta" aria-live="polite"></span>
          <label><span class="vh">Ordenar</span><select class="orden"><option value="rel">Recomendados</option><option value="pa">Precio: de menor a mayor</option><option value="pd">Precio: de mayor a menor</option><option value="az">Nombre</option></select></label></div>
          <div class="chips"></div><div class="rejilla"></div><div class="mas"></div></div>
      </div></div>`;
    const filtros = $('.filtros'), orden = $('.orden');
    orden.value = est.o;
    const base = () => {
      let l = est.q ? buscar(est.q) : P.slice();
      if (est.c) l = l.filter(p => enCat(p, est.c));
      if (est.f === 'oferta') l = l.filter(p => descuento(p) > 0);
      return l;
    };
    function url() {
      const u = new URLSearchParams();
      if (est.f) u.set('f', est.f); if (est.c) u.set('c', est.c); if (est.q) u.set('q', est.q); est.m.forEach(m => u.append('m', m));
      if (est.o !== 'rel') u.set('o', est.o); if (est.d) u.set('d', '1');
      history.replaceState(null, '', 'tienda.html' + (u.toString() ? '?' + u : ''));
    }
    function pintar() {
      const b = base();
      let l = b.filter(p => (!est.m.length || est.m.includes(p.b)) && (!est.d || p.st !== 'ago'));
      if (est.o === 'pa') l.sort((a, z) => rango(a).min - rango(z).min);
      else if (est.o === 'pd') l.sort((a, z) => rango(z).min - rango(a).min);
      else if (est.o === 'az') l.sort((a, z) => a.n.localeCompare(z.n, 'es'));
      else if (!est.q) l.sort((a, z) => (a.st === 'ago') - (z.st === 'ago') || (z.dest || 0) - (a.dest || 0) || a.ord - z.ord);
      $('.cuenta').textContent = `${l.length} ${l.length === 1 ? 'producto' : 'productos'}`;
      $('.rejilla').innerHTML = l.length ? l.slice(0, est.n).map(tarjeta).join('') : `<p class="vacio">No hay productos con estos filtros.</p>`;
      $('.mas').innerHTML = l.length > est.n ? `<button class="btn bsec" type="button">Ver más productos (${l.length - est.n})</button>` : '';
      const bm = $('.mas button'); if (bm) bm.onclick = () => { est.n += 24; pintar(); };
      // chips de filtros activos
      const ch = [];
      if (est.q) ch.push(`<button class="chip" type="button" data-quitar="q">«${esc(est.q)}» ✕</button>`);
      est.m.forEach(m => ch.push(`<button class="chip" type="button" data-quitar="m" data-v="${esc(m)}">${esc(m)} ✕</button>`));
      if (est.d) ch.push(`<button class="chip" type="button" data-quitar="d">Solo disponibles ✕</button>`);
      $('.chips').innerHTML = ch.join('');
      // panel de filtros
      const tops = C.filter(c => !c.pa && !c.oculta);
      const cuenta = s => P.filter(p => enCat(p, s)).length;
      const arbol = (lista, nivel) => `<ul>${lista.filter(c => !c.oculta).map(c => {
        const abierta = est.c && (est.c === c.s || hijos(c.s).some(h => h.s === est.c || hijos(h.s).some(n => n.s === est.c)));
        const subs = hijos(c.s).filter(h => !h.oculta);
        return `<li><a href="${urlCat(c.s)}"${est.c === c.s ? ' aria-current="true"' : ''}><span>${esc(c.n)}</span><small>${cuenta(c.s)}</small></a>${subs.length && abierta && nivel < 2 ? arbol(subs, nivel + 1) : ''}</li>`;
      }).join('')}</ul>`;
      const marcas = [...new Set(b.map(p => p.b).filter(Boolean))].sort((a, z) => a.localeCompare(z));
      filtros.innerHTML = `<div class="cerrar-filtros"><b>Filtrar</b><button class="cerrar" type="button" aria-label="Cerrar filtros">${I.x}</button></div>
        <div class="grupo"><h2>Categorías</h2><ul><li><a href="tienda.html"${!est.c ? ' aria-current="true"' : ''}><span>Todos los productos</span><small>${P.length}</small></a></li></ul>${arbol(tops, 0)}</div>
        ${marcas.length > 1 ? `<div class="grupo"><h2>Marca</h2><div class="marcas">${marcas.map(m => `<label><input type="checkbox" value="${esc(m)}"${est.m.includes(m) ? ' checked' : ''} data-f="m"> ${esc(m)} <small>${b.filter(p => p.b === m).length}</small></label>`).join('')}</div></div>` : ''}
        ${T.verDisp ? `<div class="grupo"><h2>Disponibilidad</h2><label><input type="checkbox" data-f="d"${est.d ? ' checked' : ''}> Ocultar agotados</label></div>` : ''}`;
      $('.cerrar', filtros).onclick = window.__cerrarTodo;
      url();
    }
    filtros.addEventListener('change', e => {
      const f = e.target.dataset.f;
      if (f === 'm') est.m = $$('input[data-f=m]:checked', filtros).map(i => i.value);
      if (f === 'd') est.d = e.target.checked;
      est.n = 24; pintar();
    });
    $('.chips').onclick = e => {
      const b = e.target.closest('[data-quitar]'); if (!b) return;
      const k = b.dataset.quitar;
      if (k === 'q') { est.q = ''; $('#q').value = ''; $('.cat-cab h1').textContent = cat ? cat.n : (T.textoTienda || 'Tienda'); }
      if (k === 'm') est.m = est.m.filter(m => m !== b.dataset.v);
      if (k === 'd') est.d = false;
      pintar();
    };
    orden.onchange = () => { est.o = orden.value; pintar(); };
    $('.btn-filtrar').onclick = () => { window.__abrirPanel(filtros); $('.cerrar', filtros).focus(); };
    document.title = `${titulo.replace(/&[^;]+;/g, '"')} · ${T.nombre}`;
    pintar();
  }

  // ---------- ficha de producto ----------
  async function pagProducto() {
    const p = porSlug.get(qs.get('p')) || P[0];
    document.title = `${p.n} · ${T.nombre}`;
    const cat = (p.c || []).map(s => catPorSlug.get(s)).find(c => c && !c.oculta) || catPorSlug.get((p.c || [])[0]);
    const vs = variaciones(p);
    let v = vs.length ? (vs.find(x => x.st !== 'ago') || vs[0]) : null;
    const fotos = [...p.i];
    vs.forEach(x => { if (x.i && !fotos.includes(x.i)) fotos.push(x.i); });
    const [w, h] = p.wh || [800, 800];
    $('#main').innerHTML = `<div class="cont">
      <nav class="migas" aria-label="Estás en"><a href="./">Inicio</a><span aria-hidden="true">/</span><a href="tienda.html">${esc(T.textoTienda || 'Tienda')}</a>${cat ? `<span aria-hidden="true">/</span><a href="${urlCat(cat.s)}">${esc(cat.n)}</a>` : ''}</nav>
      <div class="ficha">
        <div class="galeria"><div class="principal"><img src="${esc(fotos[0] || T.sinFoto)}" alt="${esc(p.n)}" width="${w}" height="${h}"></div>
          ${fotos.length > 1 ? `<div class="miniaturas">${fotos.map((f, k) => `<button type="button" aria-pressed="${k === 0}" aria-label="Ver foto ${k + 1}"><img src="${esc(f)}" alt=""></button>`).join('')}</div>` : ''}</div>
        <div class="f-info">
          ${p.b ? `<p class="marca">${esc(p.b)}</p>` : ''}
          <h1>${esc(p.n)}</h1>
          ${p.sku && T.verSku ? `<p class="sku">Ref. ${esc(p.sku)}</p>` : ''}
          <div class="f-precio"></div>
          ${T.verDisp || p.st === 'ago' ? `<p class="disp f-disp"></p>` : ''}
          ${p.cd ? `<p class="corto">${esc(p.cd)}</p>` : ''}
          ${vs.length > 1 ? `<div class="opciones" role="group" aria-labelledby="op-et"><span class="et" id="op-et">${esc(p.an || 'Opción')}</span><div class="ops">${vs.map(x => `<button type="button" data-v="${x.id}" class="${x.st === 'ago' ? 'agotada' : ''}" aria-pressed="false">${esc(x.a)}</button>`).join('')}</div></div>` : ''}
          <div class="comprar"><div class="cantidad"><button type="button" data-q="-1" aria-label="Quitar una unidad">−</button><input type="number" min="1" value="1" aria-label="Cantidad"><button type="button" data-q="1" aria-label="Añadir una unidad">+</button></div>
            <button class="btn f-add" type="button">${esc(T.textoAnadir || 'Añadir a la cesta')}</button></div>
          ${T.whatsapp ? `<a class="pregunta" href="https://wa.me/${T.whatsapp}?text=${encodeURIComponent('Hola, tengo una duda sobre: ' + p.n)}" target="_blank" rel="noopener">${I.wa}¿Dudas con este producto? Pregúntanos por WhatsApp</a>` : ''}
          ${(T.fichaPuntos || []).length ? `<ul class="f-puntos">${T.fichaPuntos.map(x => `<li>${I[x.i] || I.check}<span>${x.t}</span></li>`).join('')}</ul>` : ''}
        </div>
      </div>
      <section class="f-desc" aria-labelledby="desc-t"><h2 class="tit-sec" id="desc-t">${esc(T.textoDesc || 'Descripción')}</h2><div class="cuerpo"><p class="vacio">Cargando…</p></div></section>
      <section class="sec" style="padding-top:20px"><div class="sec-cab"><h2>${esc(T.textoRel || 'También te puede interesar')}</h2></div><div class="fila-prod rel"></div></section>
    </div>`;
    const pintarV = () => {
      const precio = v ? v.p : p.p, normal = v ? v.r : p.r, st = v ? v.st : p.st;
      $('.f-precio').innerHTML = `<p class="precio">${normal > precio ? `<del>${eur(normal)}</del>` : ''}${eur(precio)}${iva}</p>`;
      const d = $('.f-disp'); if (d) { d.className = `disp f-disp ${st}`; d.textContent = textoDisp[st]; }
      $$('.opciones button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.v === v?.id)));
      const add = $('.f-add'); add.disabled = st === 'ago'; add.textContent = st === 'ago' ? 'Agotado' : st === 'res' ? (T.textoReservar || 'Reservar') : (T.textoAnadir || 'Añadir a la cesta');
      if (v?.i) cambiarFoto(fotos.indexOf(v.i));
    };
    const cambiarFoto = k => {
      if (k < 0) return; $('.principal img').src = fotos[k];
      $$('.miniaturas button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === k)));
    };
    $$('.miniaturas button').forEach((b, k) => b.onclick = () => cambiarFoto(k));
    $$('.opciones button').forEach(b => b.onclick = () => { v = vs.find(x => x.id === +b.dataset.v); pintarV(); });
    const qIn = $('.comprar input');
    $$('.comprar [data-q]').forEach(b => b.onclick = () => { qIn.value = Math.max(1, (parseInt(qIn.value) || 1) + +b.dataset.q); });
    $('.f-add').onclick = () => anadir(p.id, v ? v.id : 0, Math.max(1, parseInt(qIn.value) || 1));
    pintarV();
    // relacionados
    const rel = P.filter(x => x.id !== p.id && x.st !== 'ago' && (x.c || []).some(c => (p.c || []).includes(c))).slice(0, 8);
    const rel2 = rel.length < 4 ? rel.concat(P.filter(x => x.id !== p.id && !rel.includes(x) && x.st !== 'ago').slice(0, 8 - rel.length)) : rel;
    $('.rel').innerHTML = rel2.map(tarjeta).join('');
    // descripción
    const cuerpo = $('.f-desc .cuerpo');
    try {
      const r = await fetch(`fichas/${p.id}.json`); const j = await r.json();
      cuerpo.innerHTML = j.d || `<p>${esc(p.cd || '')}</p>`;
      if (T.descComoDatos) {
        const filas = $$('p', cuerpo).map(x => x.textContent.trim().match(/^([^:]{3,60}?\??):\s*(.+)$/s)).filter(Boolean);
        if (filas.length >= 3) cuerpo.innerHTML = `<dl class="datos-ficha">${filas.map(m => `<div><dt>${esc(m[1].replace(/\/es$/, '').trim())}</dt><dd>${esc(m[2].replace(/,$/, '').trim())}</dd></div>`).join('')}</dl>`;
      }
      if (cuerpo.scrollHeight > 760) {
        cuerpo.classList.add('corto-alto');
        cuerpo.insertAdjacentHTML('afterend', '<button class="btn bsec leer-mas" type="button" aria-expanded="false">Leer la descripción completa</button>');
        $('.leer-mas').onclick = e => { cuerpo.classList.remove('corto-alto'); e.target.remove(); };
      }
    } catch { cuerpo.innerHTML = `<p>${esc(p.cd || '')}</p>`; }
  }

  // ---------- página de la cesta ----------
  function pagCesta() {
    const c = leer();
    if (!c.length) { $('#main').innerHTML = `<div class="cont"><div class="cat-cab"><h1>Tu cesta</h1></div><div class="vacio"><p>Tu cesta está vacía.</p><a class="btn" href="tienda.html">${esc(T.textoSeguir || 'Ver la tienda')}</a></div></div>`; return; }
    const st = subtotal(c);
    const gratis = T.envioGratis && st >= T.envioGratis;
    $('#main').innerHTML = `<div class="cont"><div class="cat-cab"><h1>Tu cesta</h1></div><div class="cesta-pag">
      <div>${barraEnvio(st)}<div class="lineas">${htmlLineas(c, false)}</div><p style="margin-top:18px"><a href="tienda.html">← ${esc(T.textoSeguir || 'Seguir comprando')}</a></p></div>
      <aside class="resumen" aria-label="Resumen del pedido"><h2>Resumen</h2>
        <div class="fila"><span>Subtotal (${unidades(c)} ${unidades(c) === 1 ? 'producto' : 'productos'})</span><span>${eur(st)}</span></div>
        <div class="fila"><span>Envío</span><span>${gratis ? 'Gratis' : esc(T.textoEnvio || 'Se calcula en el siguiente paso')}</span></div>
        <div class="fila total"><span>Total</span><span>${eur(st)}</span></div>
        ${T.iva ? `<p class="nota">${esc(T.iva)}.</p>` : ''}
        <button class="btn f-pagar" type="button">Finalizar compra</button>
        ${T.pagos ? `<p class="nota">${T.pagos}</p>` : ''}
      </aside></div></div>`;
    engancharLineas($('.lineas'), () => { pagCesta(); pintarNum(); });
    $('.f-pagar').onclick = () => aviso(T.pagoAviso?.t || 'Pago', T.pagoAviso?.html || '');
  }

  // ---------- páginas de información ----------
  function pagInfo() {
    const k = qs.get('p'), i = (T.info || {})[k];
    if (!i) { $('#main').innerHTML = `<div class="cont vacio"><p>Página no encontrada.</p></div>`; return; }
    document.title = `${i.t} · ${T.nombre}`;
    $('#main').innerHTML = `${i.cabImg ? `<section class="hero centro" style="--hero-alto:340px;--hero-alto-movil:260px;background-image:url('${i.cabImg}')"><div class="cont"><div class="hero-txt"><h1>${esc(i.t)}</h1></div></div></section>` : `<div class="cont"><nav class="migas" aria-label="Estás en"><a href="./">Inicio</a><span aria-hidden="true">/</span><span>${esc(i.t)}</span></nav><div class="cat-cab"><h1>${esc(i.t)}</h1></div></div>`}
      <div class="sec" style="padding-top:${i.cabImg ? '48px' : '10px'}"><div class="cont texto-largo">${i.html}</div></div>
      ${(i.despues || []).map(s => SEC[s.tipo](s)).join('')}`;
  }

  cabecera();
  pie();
  ({ inicio: pagInicio, tienda: pagTienda, producto: pagProducto, cesta: pagCesta, info: pagInfo })[PAG]?.();
})();
