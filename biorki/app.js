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

  // ---------- índice de categorías (opcional, con T.indice) ----------
  // ramas: cada categoría con todos los productos que cuelgan de ella o de sus hijas
  const ramas = new Map();
  P.forEach(p => (p.c || []).forEach(s => { let x = catPorSlug.get(s), n = 0; while (x && n++ < 10) { if (!ramas.has(x.s)) ramas.set(x.s, new Set()); ramas.get(x.s).add(p); x = catPorSlug.get(x.pa); } }));
  const nCat = s => ramas.get(s)?.size || 0;
  const subVis = s => C.filter(c => c.pa === s && !c.oculta && nCat(c.s));
  const IX = T.indice || null;
  const familias = () => (IX?.familias || C.filter(c => !c.pa && !c.oculta).map(c => c.s)).map(s => catPorSlug.get(s)).filter(c => c && nCat(c.s));
  const icoCat = s => I[IX?.iconos?.[s]] || '';
  const fotoCat = s => {
    const f = IX?.fotos?.[s]; if (f) return typeof f === 'number' ? (porId.get(f)?.i[0] || '') : f;
    const l = [...(ramas.get(s) || [])]; return (l.find(p => p.st !== 'ago' && p.i[0]) || l[0])?.i[0] || T.sinFoto || '';
  };
  const rutaCat = c => { const r = []; let x = catPorSlug.get(c.pa); while (x) { r.unshift(x.n); x = catPorSlug.get(x.pa); } return r.join(' › '); };
  const nProd = n => `${n} ${n === 1 ? 'producto' : 'productos'}`;
  const paginaIndice = () => IX?.pagina || 'info.html?p=categorias';
  // «Olla Magefesa Chef» dentro de «Magefesa» se lee «Chef»
  const escRe = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const cortaHija = (n, madre) => { if (!IX || !madre) return n; const r = n.replace(new RegExp('^(?:' + (IX.prefijo || '') + ')?' + escRe(madre.n) + '\\s+', 'i'), ''); return r === n || !r ? n : r[0].toUpperCase() + r.slice(1); };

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
    carpeta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2h8.5A1.5 1.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    sobre: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M3.5 6l8.5 7 8.5-7"/></svg>',
  };
  Object.assign(I, T.iconos || {});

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
    const tach = r > min ? ` <del><span class="vh">Antes </span>${eur(r)}</del>` : '';
    return `<p class="precio">${desde}${eur(min)}${tach}${iva}</p>`;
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
        ${window.__tarjExtra(p)}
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
    return { p, v, precio: v ? v.p : p.p, img: (v && v.i) || p.i[0] || T.sinFoto, opcion: v && variaciones(p).length > 1 ? v.a : p.tam || '' };
  }
  const subtotal = c => c.reduce((s, l) => { const x = lineaInfo(l); return s + (x ? x.precio * l.q : 0); }, 0);
  const unidades = c => c.reduce((s, l) => s + l.q, 0);
  function anadir(id, v, q = 1) {
    const c = leer(); const l = c.find(x => x.id === id && x.v === v);
    if (l) l.q += q; else c.push({ id, v, q });
    guardar(c); if (PAG === 'cesta') pagCesta(); else abrirMini();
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
    // índice: botón «Todas las categorías» con panel (escritorio) y familias plegables en el cajón (móvil)
    const fams = IX ? familias() : [];
    const nMas = IX?.verMas || 7;
    const todas = IX ? `<li class="todas"><button type="button" class="todas-btn" aria-expanded="false" aria-controls="mega">${I.menu}<span>${esc(IX.boton || 'Todas las categorías')}</span></button></li>` : '';
    const mega = IX ? `<div class="mega" id="mega" hidden><div class="cont mega-in">
        <ul class="mega-fams">${fams.map((f, k) => `<li><a href="${urlCat(f.s)}" data-fam="${k}"${k ? '' : ' class="act"'}>${icoCat(f.s)}<span>${esc(f.n)}</span></a></li>`).join('')}
          <li class="mega-todas"><a href="${paginaIndice()}">${esc(IX.verTodas || 'Ver todas las categorías')}</a></li></ul>
        ${fams.map((f, k) => `<div class="mega-pan" data-fam="${k}"${k ? ' hidden' : ''}><div class="mega-cab"><h2>${esc(f.n)}</h2><a href="${urlCat(f.s)}">Ver los ${nCat(f.s)} productos</a></div>
          <div class="mega-cols">${subVis(f.s).map(h => { const nn = subVis(h.s); return `<div class="mega-g"><a class="mega-sub" href="${urlCat(h.s)}">${esc(h.n)} <small>${nCat(h.s)}</small></a>${nn.length ? `<ul>${nn.slice(0, nMas).map(x => `<li><a href="${urlCat(x.s)}">${esc(cortaHija(x.n, h))}</a></li>`).join('')}${nn.length > nMas ? `<li><a class="mega-mas" href="${urlCat(h.s)}">Ver todas (${nn.length})</a></li>` : ''}</ul>` : ''}</div>`; }).join('')}</div></div>`).join('')}
      </div></div>` : '';
    const cajonNav = IX ? `<p class="cajon-tit">${esc(IX.tituloCajon || 'Categorías')}</p><ul class="cajon-fams">${fams.map(f => `<li><details><summary>${icoCat(f.s)}<span>${esc(f.n)}</span></summary><ul><li><a href="${urlCat(f.s)}"><b>Ver todo</b><small>${nCat(f.s)}</small></a></li>${subVis(f.s).map(h => `<li><a href="${urlCat(h.s)}">${esc(h.n)}<small>${nCat(h.s)}</small></a></li>`).join('')}</ul></details></li>`).join('')}</ul>
        <ul class="cajon-mas">${(IX.cajon || T.menu.filter(m => !m.cat)).map(m => `<li><a href="${hrefMenu(m)}">${esc(m.t)}</a></li>`).join('')}</ul>` : `<ul>${itemsCajon}</ul>`;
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
        <nav class="menu${IX ? ' con-indice' : ''}" aria-label="Categorías"><div class="cont"><ul>${todas}${items}</ul></div></nav>
        ${mega}
      </header>
      <div class="velo" hidden></div>
      <aside class="cajon" id="cajon" aria-label="Menú">
        <div class="cajon-cab"><img src="${T.logoCajon || T.logo}" alt="${esc(T.nombre)}"><button class="cerrar" type="button" aria-label="Cerrar menú">${I.x}</button></div>
        <nav>${cajonNav}</nav>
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
    const detras = v => $$('.salto, .tope, .cab, main, .pie, .barra-compra').forEach(e => { e.inert = v; });
    const cerrarTodo = () => { const de = !velo.hidden && window.__vuelve; window.__vuelve = null; detras(false); if (de && de.isConnected) setTimeout(() => de.focus({ preventScroll: true })); cajon.classList.remove('abierto'); mini.classList.remove('abierto'); $('.filtros')?.classList.remove('abierto'); velo.hidden = true; hamb.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; };
    window.__cerrarTodo = cerrarTodo;
    window.__abrirPanel = el => { if (velo.hidden) window.__vuelve = document.activeElement; if (!el.closest('main')) detras(true); el.classList.add('abierto'); velo.hidden = false; document.body.style.overflow = 'hidden'; };
    hamb.onclick = () => { window.__abrirPanel(cajon); hamb.setAttribute('aria-expanded', 'true'); $('.cerrar', cajon).focus(); };
    velo.onclick = cerrarTodo;
    $$('.cerrar', cajon).concat($$('.cerrar', mini)).forEach(b => b.onclick = cerrarTodo);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { cerrarTodo(); $('#aviso').hidden = true; $$('.sug').forEach(s => s.hidden = true); } });
    $('#aviso .btn').onclick = () => $('#aviso').hidden = true;
    $('#aviso .fondo').onclick = () => $('#aviso').hidden = true;
    if (IX) panelCategorias();
    buscador($('#q'), $('#sug'));
    pintarNum();
  }
  function panelCategorias() {
    const btn = $('.todas-btn'), mega = $('#mega');
    const abrir = v => { mega.hidden = !v; btn.setAttribute('aria-expanded', String(v)); };
    btn.onclick = () => abrir(mega.hidden);
    const activar = k => {
      $$('.mega-fams a[data-fam]').forEach(a => a.classList.toggle('act', a.dataset.fam === String(k)));
      $$('.mega-pan').forEach(p => { p.hidden = p.dataset.fam !== String(k); });
    };
    let t;
    $$('.mega-fams a[data-fam]').forEach(a => {
      // con ratón basta pasar por encima; con el dedo, el primer toque abre la familia y el segundo entra
      a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { clearTimeout(t); t = setTimeout(() => activar(a.dataset.fam), 70); } });
      a.addEventListener('pointerleave', () => clearTimeout(t));
      a.addEventListener('focus', () => activar(a.dataset.fam));
      a.addEventListener('click', e => { if (e.pointerType !== 'mouse' && !a.classList.contains('act')) { e.preventDefault(); activar(a.dataset.fam); } });
    });
    document.addEventListener('click', e => { if (!mega.hidden && !e.target.closest('#mega, .todas-btn')) abrir(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !mega.hidden) { abrir(false); btn.focus(); } });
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
    const ts = norm(q).split(/\s+/).filter(Boolean).map(t => t.length > 4 ? t.replace(/(ces|z)$/, '').replace(/(es|s)$/, '') : t);
    if (!ts.length) return [];
    // palabra entera (5kw no cuenta dentro de 15kw) puntúa más
    const entera = (txt, t) => { let i = txt.indexOf(t); while (i >= 0) { const a = txt[i - 1] || ' ', z = txt.slice(i + t.length).replace(/^(ces|es|s|z)(?![a-z0-9])/, '')[0] || ' '; if (!/[a-z0-9]/.test(a) && !/[a-z0-9]/.test(z)) return true; i = txt.indexOf(t, i + 1); } return false; };
    return indice.filter(x => ts.every(t => x.t.includes(t)))
      .map(x => ({ p: x.p, s: (x.n.startsWith(ts[0]) ? 3 : 0) + (ts.every(t => x.n.includes(t)) ? 2 : 0) + ts.filter(t => entera(x.n, t)).length * 3 + (x.p.st === 'ago' ? -4 : 0) }))
      .sort((a, b) => b.s - a.s).map(x => x.p);
  }
  // categorías cuyo nombre tiene lo escrito (solo con índice)
  function buscarCats(q) {
    const ts = norm(q).split(/\s+/).filter(Boolean);
    if (!IX || !ts.length) return [];
    return C.filter(c => !c.oculta && nCat(c.s)).map(c => ({ c, n: norm(c.n), t: norm(c.n + ' ' + rutaCat(c)) }))
      .filter(x => ts.every(t => x.t.includes(t)) && ts.some(t => x.n.includes(t)))
      .sort((a, z) => (z.n.startsWith(ts[0]) - a.n.startsWith(ts[0])) || nCat(z.c.s) - nCat(a.c.s)).slice(0, 3).map(x => x.c);
  }
  function buscador(inp, sug) {
    let t, act = -1;
    const pintar = () => {
      const q = inp.value.trim();
      if (q.length < 2) { sug.hidden = true; return; }
      const r = buscar(q), cs = buscarCats(q);
      const filasCat = cs.map(c => `<a class="s-cat" href="${urlCat(c.s)}">${I.carpeta}<div><div class="s-n">${esc(c.n)}</div><div class="s-p">${c.pa ? esc(rutaCat(c)) + ', ' : ''}${nProd(nCat(c.s))}</div></div></a>`).join('');
      const filasProd = r.slice(0, cs.length ? 5 : 6).map(p => `<a href="producto.html?p=${encodeURIComponent(p.s)}"><img src="${esc(p.i[0] || T.sinFoto)}" alt=""><div><div class="s-n">${esc(p.n)}</div><div class="s-p">${eur(rango(p).min)}</div></div></a>`).join('');
      sug.innerHTML = (cs.length ? `<p class="s-tit">Categorías</p>${filasCat}${r.length ? '<p class="s-tit">Productos</p>' : ''}` : '')
        + (r.length ? filasProd + `<a class="s-todo" href="tienda.html?q=${encodeURIComponent(q)}">Ver ${r.length === 1 ? 'el resultado' : `los ${r.length} resultados`}</a>`
          : cs.length ? '' : `<div class="s-nada">No hay productos con «${esc(q)}».</div>`);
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
    document.addEventListener('click', e => { if (!inp.form.contains(e.target)) sug.hidden = true; });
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
          <button class="quitar" type="button">Eliminar</button></div>${mini || l.q < 2 ? '' : `<div class="l-v">${eur(x.precio)} / ud.</div>`}</div>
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
    const st = subtotal(c);
    cont.innerHTML = htmlLineas(c, true) + window.__sugiere(c, st);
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
    else if (s.cat) lista = lista.filter(p => IX ? ramas.get(s.cat)?.has(p) : (p.c || []).includes(s.cat));
    else if (s.filtro === 'oferta') lista = lista.filter(p => descuento(p) > 0);
    if (s.orden === 'precio') lista = [...lista].sort((a, b) => rango(a).min - rango(b).min);
    return lista.slice(0, s.max || 8);
  }
  const ventajas = (vs, col) => `<section class="ventajas" aria-label="Ventajas"${col ? ` style="--vent-col:${col}"` : ''}><div class="cont"><ul>${vs.map(v => `<li>${I[v.i] || ''}<div><b>${esc(v.t)}</b>${v.d ? `<small>${esc(v.d)}</small>` : ''}</div></li>`).join('')}</ul></div></section>`;
  // Un objeto 3D en la cabecera (opcional): lienzo + foto de repuesto si no hay WebGL + rótulo con enlace
  // carrusel promocional: diapositivas con fotos de producto (fondo blanco fundido con el color de la diapositiva)
  const minRama = s => { const l = [...(ramas.get(s) || [])].filter(p => p.st !== 'ago'); return l.length ? Math.min(...l.map(p => rango(p).min)) : 0; };
  const carrusel = sl => `<div class="hb-slider" aria-roledescription="carrusel" aria-label="Promociones">
      ${sl.map((x, k) => { const fotos = (x.ids || []).map(id => porId.get(id)?.i[0]).filter(Boolean), desde = x.desde ? minRama(x.desde) : 0;
        return `<article class="hb-slide" data-k="${k}"${k ? ' hidden' : ''} style="--sl-fondo:${x.fondo || '#eef3fb'}" aria-roledescription="diapositiva" aria-label="${k + 1} de ${sl.length}">
          <div class="sl-txt">${x.ante ? `<p class="sl-ante">${esc(x.ante)}</p>` : ''}<h2>${esc(x.t)}</h2>${x.d ? `<p class="sl-d">${esc(x.d)}</p>` : ''}${desde ? `<p class="sl-desde">Desde ${eur(desde)}</p>` : ''}<a class="btn" href="${x.href}">${esc(x.boton || 'Ver más')}</a></div>
          <a class="sl-fotos n${fotos.length}" href="${x.href}" tabindex="-1" aria-hidden="true">${fotos.map(f => `<img src="${esc(f)}" alt="" width="300" height="300"${k ? ' loading="lazy"' : ''}>`).join('')}</a></article>`; }).join('')}
      ${sl.length > 1 ? `<div class="sl-nav"><div class="sl-puntos">${sl.map((x, k) => `<button type="button" aria-label="Ver promoción ${k + 1}: ${esc(x.t)}"${k ? '' : ' aria-current="true"'}></button>`).join('')}</div>
        <button type="button" class="sl-flecha sl-ant" aria-label="Promoción anterior">${I.izq}</button><button type="button" class="sl-flecha sl-sig" aria-label="Promoción siguiente">${I.der}</button></div>` : ''}</div>`;
  const tresD = d => `<div class="hero-3d"><canvas role="img" aria-label="${esc(d.alt)}"></canvas>${d.foto ? `<img class="hero-3d-foto" src="${d.foto}" alt="${esc(d.alt)}" width="${d.fotoWH?.[0] || 400}" height="${d.fotoWH?.[1] || 800}">` : ''}<span class="hero-3d-ayuda" aria-hidden="true">${esc(d.ayuda || 'Arrastra para girarla')}</span>${d.pie ? `<a class="hero-3d-pie" href="${d.pie.href}">${esc(d.pie.t)}</a>` : ''}</div>`;
  const SEC = {
    crudo: s => window.__sec(s.id),
    hero: s => `<section class="hero${s.centro ? ' centro' : ''}${s.tresD ? ' con-3d' : ''}" style="background-image:url('${s.img}')${s.pos ? `;background-position:${s.pos}` : ''}"><div class="cont"><div class="hero-txt">
      ${s.ante ? `<p class="ante">${esc(s.ante)}</p>` : ''}<h1>${s.titulo}</h1>${s.texto ? `<p>${s.texto}</p>` : ''}
      <div class="botones">${(s.botones || []).map((b, i) => `<a class="btn ${b.clase || (i ? 'linea-clara' : '')}" href="${b.href}">${esc(b.t)}</a>`).join('')}</div></div>${s.tresD ? tresD(s.tresD) : ''}</div></section>`,
    ventajas: s => ventajas(s.items, s.col),
    cats: s => `<section class="sec${s.gris ? ' gris' : ''}"><div class="cont">${s.titulo ? `<div class="sec-cab${s.centro ? ' centro' : ''}"><h2>${esc(s.titulo)}</h2>${s.sub ? `<p>${esc(s.sub)}</p>` : ''}</div>` : ''}
      <div class="cats${s.foto ? ' foto' : ''}" style="--cats-col:${s.col || s.items.length}">${s.items.map(c => `<a class="cat" href="${c.href || urlCat(c.cat)}"><img src="${c.img}" alt="" loading="lazy" width="400" height="400"><span>${esc(c.t)}</span></a>`).join('')}</div></div></section>`,
    productos: s => { const l = elegir(s); if (!l.length) return ''; return `<section${s.ancla ? ` id="${s.ancla}"` : ''} class="sec${s.gris ? ' gris' : ''}${s.clase ? ' ' + s.clase : ''}"><div class="cont"><div class="sec-cab${s.centro ? ' centro' : ''}"><h2>${esc(s.titulo)}</h2>${s.sub ? `<p>${esc(s.sub)}</p>` : ''}${s.verTodo ? `<a href="${s.verTodo}">${esc(s.verTodoT || 'Ver todo')}</a>` : ''}</div>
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
    accesos: s => `<section class="sec accesos${s.gris ? ' gris' : ''}${s.clase ? ' ' + s.clase : ''}"><div class="cont">${s.titulo ? `<div class="sec-cab${s.centro ? ' centro' : ''}"><h2>${esc(s.titulo)}</h2>${s.sub ? `<p>${esc(s.sub)}</p>` : ''}</div>` : ''}<ul${s.col ? ` style="--acc-col:${s.col}"` : ''}>${s.items.map(x => `<li>${x.ico || I[x.i] || ''}<h3>${esc(x.t)}</h3><p>${x.d}</p><a class="btn" href="${x.href}"${x.fuera ? ' target="_blank" rel="noopener"' : ''}>${esc(x.boton || 'Ver más')}</a></li>`).join('')}</ul></div></section>`,
    // cabecera con buscador grande, búsquedas frecuentes y atajos con foto
    busca: s => `<section class="hbusca"><div class="cont hb-in"><div class="hb-txt">
        ${s.ante ? `<p class="ante">${esc(s.ante)}</p>` : ''}<h1>${s.titulo}</h1>${s.texto ? `<p class="hb-p">${s.texto}</p>` : ''}
        <form class="hb-form" action="tienda.html" role="search" autocomplete="off"><label class="vh" for="q2">Buscar productos</label>
          <input id="q2" name="q" type="search" placeholder="${esc(s.placeholder || T.buscaTexto || '')}" aria-autocomplete="list" aria-controls="sug2"><button class="btn" type="submit">${I.lupa}<span>Buscar</span></button><div class="sug" id="sug2" hidden></div></form>
        ${(s.chips || []).length ? `<div class="hb-chips"><span>${esc(s.chipsT || 'Lo más buscado:')}</span>${s.chips.map(c => `<a href="${c.href || 'tienda.html?q=' + encodeURIComponent(c.q || c.t)}">${esc(c.t)}</a>`).join('')}</div>` : ''}</div>
      ${(s.slides || []).length ? carrusel(s.slides) : (s.atajos || []).length ? `<ul class="hb-atajos">${s.atajos.map(a => `<li><a href="${a.href}"><img src="${esc(a.img || porId.get(a.id)?.i[0] || '')}" alt="" width="88" height="88"><span><b>${esc(a.t)}</b><small>${esc(a.d)}</small></span>${I.der}</a></li>`).join('')}</ul>` : ''}
      </div></section>`,
    // todas las familias con foto, número de productos y sus primeras subcategorías
    familias: s => `<section class="sec fams-sec${s.gris ? ' gris' : ''}"><div class="cont"><div class="sec-cab"><h2>${esc(s.titulo)}</h2>${s.sub ? `<p>${esc(s.sub)}</p>` : ''}<a href="${paginaIndice()}">${esc(s.verTodoT || 'Ver todas las categorías')}</a></div>
      <ul class="fams">${familias().map(f => { const subs = subVis(f.s), m = s.max || 5; return `<li><a class="fam-img" href="${urlCat(f.s)}" tabindex="-1" aria-hidden="true"><img src="${esc(fotoCat(f.s))}" alt="" loading="lazy" width="120" height="120"></a>
        <div class="fam-txt"><h3><a href="${urlCat(f.s)}">${esc(f.n)}</a></h3><p class="fam-n">${nProd(nCat(f.s))}</p>
        ${subs.length ? `<ul>${subs.slice(0, m).map(h => `<li><a href="${urlCat(h.s)}">${esc(h.n)}</a></li>`).join('')}${subs.length > m ? `<li><a class="fam-mas" href="${urlCat(f.s)}">y ${subs.length - m} más</a></li>` : ''}</ul>` : ''}</div></li>`; }).join('')}</ul></div></section>`,
    // buscador guiado: marca → modelo → productos (sobre una rama del árbol de categorías)
    modelo: s => { const marcas = subVis(s.raiz).filter(m => !(s.excluir || []).includes(m.s)); if (!marcas.length) return '';
      return `<section class="sec modelo${s.gris ? ' gris' : ''}" id="${s.ancla || 'modelo'}" data-quitar="${esc(s.quitar || '')}" data-uno="${esc(s.unidad?.[0] || 'producto')}" data-varios="${esc(s.unidad?.[1] || 'productos')}"><div class="cont">
        <div class="mod-cab">${s.ante ? `<p class="ante">${esc(s.ante)}</p>` : ''}<h2>${esc(s.titulo)}</h2>${s.texto ? `<p>${s.texto}</p>` : ''}</div>
        <div class="mod-paso"><h3><span class="mod-num">1</span>${esc(s.paso1 || 'Elige la marca')}</h3><div class="mod-ops" role="group" aria-label="${esc(s.paso1 || 'Elige la marca')}">${marcas.map(m => `<button type="button" data-marca="${m.s}" aria-pressed="false">${esc(m.n)}<small>${nCat(m.s)}</small></button>`).join('')}</div></div>
        <div class="mod-paso mod-p2" hidden><h3><span class="mod-num">2</span>${esc(s.paso2 || 'Elige el modelo')}</h3><div class="mod-ops" role="group" aria-label="${esc(s.paso2 || 'Elige el modelo')}"></div></div>
        <div class="mod-res" aria-live="polite"></div>${s.pie ? `<p class="mod-pie">${s.pie}</p>` : ''}</div></section>`; },
    marcas: s => `<section class="sec marcas-sec${s.gris ? ' gris' : ''}"><div class="cont"><div class="sec-cab${s.centro ? ' centro' : ''}"><h2>${esc(s.titulo)}</h2>${s.sub ? `<p>${esc(s.sub)}</p>` : ''}</div>
      <ul class="logos">${s.items.map(m => `<li><a href="${m.cat ? urlCat(m.cat) : 'tienda.html?q=' + encodeURIComponent(m.q || m.t)}"><img src="${m.img}" alt="${esc(m.t)}" loading="lazy" width="${m.w || 130}" height="${m.h || 26}"></a></li>`).join('')}</ul></div></section>`,
    // índice completo de categorías con filtro
    indice: s => { const rama = (lista, madre) => `<ul>${lista.map(c => { const hs = subVis(c.s); return `<li data-t="${esc(norm(c.n))}"><a href="${urlCat(c.s)}">${esc(madre ? cortaHija(c.n, madre) : c.n)} <small>${nCat(c.s)}</small></a>${hs.length ? rama(hs, c) : ''}</li>`; }).join('')}</ul>`;
      const fs = familias();
      return `<section class="sec indice"><div class="cont">
        <div class="ix-busca"><label for="ix-q">${esc(s.etiqueta || 'Busca una categoría')}</label><input id="ix-q" type="search" placeholder="${esc(s.placeholder || '')}" autocomplete="off"></div>
        <nav class="ix-saltos" aria-label="Ir a una familia">${fs.map(f => `<a href="#ix-${f.s}">${icoCat(f.s)}<span>${esc(f.n)}</span></a>`).join('')}</nav>
        <div class="ix-fams">${fs.map(f => `<section class="ix-fam" id="ix-${f.s}" data-t="${esc(norm(f.n))}"><h2><a href="${urlCat(f.s)}">${icoCat(f.s)}<span>${esc(f.n)}</span></a> <small>${nProd(nCat(f.s))}</small></h2>${rama(subVis(f.s))}</section>`).join('')}</div>
        <p class="ix-nada" hidden>${esc(s.nada || 'No hay ninguna categoría con ese nombre.')} <a href="tienda.html">Buscarlo entre los productos</a></p></div></section>`; },
  };
  // lo que hace falta para que las secciones funcionen (portada y páginas de información)
  function activar() {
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
    if ($('#q2')) buscador($('#q2'), $('#sug2'));
    $$('.hb-slider').forEach(c => {
      const sl = $$('.hb-slide', c), pt = $$('.sl-puntos button', c); if (sl.length < 2) return;
      let act = 0, t = null, parado = false;
      const ir = k => { act = (k + sl.length) % sl.length; sl.forEach((x, i) => { x.hidden = i !== act; }); pt.forEach((b, i) => i === act ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); };
      const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const arrancar = () => { clearInterval(t); if (!quieto && !parado) t = setInterval(() => ir(act + 1), 6000); };
      const mano = k => { ir(k); arrancar(); };
      pt.forEach((b, i) => b.onclick = () => mano(i));
      $('.sl-ant', c).onclick = () => mano(act - 1); $('.sl-sig', c).onclick = () => mano(act + 1);
      c.addEventListener('mouseenter', () => clearInterval(t)); c.addEventListener('mouseleave', arrancar);
      c.addEventListener('focusin', () => clearInterval(t)); c.addEventListener('focusout', arrancar);
      // deslizar con el dedo
      let x0 = null;
      c.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
      c.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 40) mano(act + (dx < 0 ? 1 : -1)); }, { passive: true });
      arrancar();
    });
    $$('.modelo').forEach(sec => {
      const p2 = $('.mod-p2', sec), ops2 = $('.mod-ops', p2), res = $('.mod-res', sec);
      let marca = null;
      const quitar = sec.dataset.quitar ? new RegExp(sec.dataset.quitar, 'i') : null;
      const corto = (n, m) => { let x = quitar ? n.replace(quitar, '') : n; x = x.replace(new RegExp('^' + escRe(m.n) + '\\s+', 'i'), ''); return x.trim() || n; };
      const mostrar = c => {
        const l = [...(ramas.get(c.s) || [])].sort((a, z) => (a.st === 'ago') - (z.st === 'ago') || a.ord - z.ord);
        const nombre = c.s === marca.s ? marca.n : `${marca.n} ${corto(c.n, marca)}`;
        res.innerHTML = `<div class="mod-res-cab"><p><b>${l.length} ${l.length === 1 ? sec.dataset.uno : sec.dataset.varios}</b> para ${esc(nombre)}</p><a class="btn" href="${urlCat(c.s)}">Ver ${l.length === 1 ? 'la ficha' : 'todos'}</a></div><div class="fila-prod">${l.slice(0, 8).map(tarjeta).join('')}</div>`;
      };
      $$('[data-marca]', sec).forEach(b => b.onclick = () => {
        marca = catPorSlug.get(b.dataset.marca);
        $$('[data-marca]', sec).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        const ms = subVis(marca.s);
        if (ms.length) {
          p2.hidden = false; res.innerHTML = '';
          ops2.innerHTML = ms.map(m => `<button type="button" data-mod="${m.s}" aria-pressed="false">${esc(corto(m.n, marca))}<small>${nCat(m.s)}</small></button>`).join('')
            + `<button type="button" data-mod="${marca.s}" aria-pressed="false" class="mod-todos">No sé el modelo: ver todo ${esc(marca.n)}</button>`;
          p2.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        } else { p2.hidden = true; mostrar(marca); }
      });
      ops2.onclick = e => {
        const b = e.target.closest('[data-mod]'); if (!b) return;
        $$('[data-mod]', ops2).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        mostrar(catPorSlug.get(b.dataset.mod));
        res.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      };
    });
    $$('.indice').forEach(sec => {
      const inp = $('#ix-q', sec);
      inp.oninput = () => {
        const ts = norm(inp.value).split(/\s+/).filter(Boolean);
        const ok = el => ts.every(t => el.dataset.t.includes(t));
        // se ve si coincide, si coincide alguna de sus madres o alguna de sus hijas
        const ver = (li, heredado) => { const yo = heredado || ok(li); let hija = false; $$(':scope > ul > li', li).forEach(h => { if (ver(h, yo)) hija = true; }); li.hidden = !(yo || hija); return yo || hija; };
        let total = 0;
        $$('.ix-fam', sec).forEach(f => { const yo = ts.length > 0 && ok(f); let hija = false; $$(':scope > ul > li', f).forEach(li => { if (ver(li, yo)) hija = true; }); f.hidden = !(yo || hija || !ts.length); if (!f.hidden) total++; });
        $('.ix-nada', sec).hidden = total > 0;
        $('.ix-nada a', sec).href = 'tienda.html?q=' + encodeURIComponent(inp.value.trim());
      };
    });
    $$('.f-boletin').forEach(f => f.onsubmit = e => {
      e.preventDefault();
      const em = $('input[type=email]', f), ok = $('input[type=checkbox]', f);
      $('.ok-msg', f)?.remove();
      const msg = !/^\S+@\S+\.\S+$/.test(em.value) ? 'Escribe un correo válido.' : !ok.checked ? 'Tienes que aceptar la política de privacidad.' : T.boletinOk || '¡Gracias! Te hemos apuntado.';
      f.insertAdjacentHTML('beforeend', `<p class="ok-msg" role="status"${msg.startsWith('¡') ? '' : ' style="color:var(--ago)"'}>${esc(msg)}</p>`);
    });
  }
  function pagInicio() {
    $('#main').innerHTML = T.portada.map(s => SEC[s.tipo](s)).join('');
    activar();
    T.portada.filter(s => s.tresD && s.tresD.js).forEach(s => {
      const m = document.createElement('script'); m.type = 'module'; m.src = s.tresD.js;
      m.onerror = () => $('.hero-3d')?.classList.add('sin-3d');
      document.body.appendChild(m);
    });
  }

  // ---------- catálogo ----------
  const hijos = s => C.filter(c => c.pa === s);
  const enCat = (p, s) => (p.c || []).includes(s) || hijos(s).some(h => enCat(p, h.s));
  function pagTienda() {
    const est = { f: qs.get('f') || '', c: qs.get('c') || '', q: qs.get('q') || '', m: qs.getAll('m'), x: qs.getAll('x'), o: qs.get('o') || 'rel', d: qs.get('d') === '1', n: 24 };
    const cat = catPorSlug.get(est.c);
    const migas = [`<a href="./">Inicio</a>`, `<a href="tienda.html">${esc(T.textoTienda || 'Tienda')}</a>`];
    if (cat) { const cad = []; let x = cat; while (x) { cad.unshift(x); x = catPorSlug.get(x.pa); } cad.forEach((c, i) => migas.push(i === cad.length - 1 ? `<span aria-current="page">${esc(c.n)}</span>` : `<a href="${urlCat(c.s)}">${esc(c.n)}</a>`)); }
    const tit = () => est.q ? `Resultados para «${esc(est.q)}»` : cat ? esc(cat.n) : est.f === 'oferta' ? 'Ofertas' : est.m.length === 1 ? esc(est.m[0]) : est.x.length ? esc(est.x.map(k => window.__BK.PIEL.includes(k) ? 'Piel ' + k.toLowerCase() : k).join(', ')) : esc(T.textoTienda || 'Tienda'), titulo = tit();
    const descCat = cat && T.textosCat?.[cat.s];
    // con índice: las subcategorías (o las familias, en la tienda entera) van arriba con foto
    const subs = IX ? (cat ? subVis(cat.s) : (!est.q && !est.f && !est.m.length && !est.x.length ? familias() : [])) : [];
    const tope = matchMedia('(max-width:700px)').matches ? (IX?.subsMovil || 6) : (IX?.subsEscritorio || 12);
    const subHtml = subs.length ? `<nav class="subcats" aria-label="${cat ? `Dentro de ${esc(cat.n)}` : 'Familias'}"><ul>${subs.map((h, k) => `<li${k >= tope && subs.length > tope + 1 ? ' hidden' : ''}><a href="${urlCat(h.s)}"><img src="${esc(fotoCat(h.s))}" alt="" loading="lazy" width="64" height="64"><span><b>${esc(cortaHija(h.n, cat))}</b><small>${nProd(nCat(h.s))}</small></span></a></li>`).join('')}</ul>${subs.length > tope + 1 ? `<button class="btn bsec sub-todas" type="button">Ver las ${subs.length} ${cat ? 'subcategorías' : 'familias'}</button>` : ''}</nav>` : '';
    $('#main').innerHTML = `<div class="cont">
      <nav class="migas" aria-label="Estás en">${migas.join('<span aria-hidden="true">/</span>')}</nav>
      <div class="cat-cab"><h1>${titulo}</h1>${descCat ? `<p>${descCat}</p>` : ''}</div>
      ${subHtml}
      <div class="catalogo">
        <aside class="filtros" aria-label="Filtros"></aside>
        <div><div class="barra-cat"><button class="btn bsec btn-filtrar" type="button">Filtrar</button><span class="cuenta" aria-live="polite"></span>
          <label><span class="vh">Ordenar</span><select class="orden"><option value="rel">Recomendados</option><option value="pa">Precio: de menor a mayor</option><option value="pd">Precio: de mayor a menor</option><option value="az">Nombre</option></select></label></div>
          <div class="chips"></div><h2 class="vh">Productos</h2><div class="rejilla"></div><div class="mas"></div></div>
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
      if (est.f) u.set('f', est.f); if (est.c) u.set('c', est.c); if (est.q) u.set('q', est.q); est.m.forEach(m => u.append('m', m)); est.x.forEach(x => u.append('x', x));
      if (est.o !== 'rel') u.set('o', est.o); if (est.d) u.set('d', '1');
      history.replaceState(null, '', 'tienda.html' + (u.toString() ? '?' + u : ''));
    }
    function pintar() {
      const b = base();
      let l = b.filter(p => (!est.m.length || est.m.includes(p.b)) && (!est.d || p.st !== 'ago') && window.__casa(p, est.x));
      $('.cat-cab h1').innerHTML = tit();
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
      est.x.forEach(x => ch.push(`<button class="chip" type="button" data-quitar="x" data-v="${esc(x)}">${esc(x)} ✕</button>`));
      if (est.d) ch.push(`<button class="chip" type="button" data-quitar="d">Solo disponibles ✕</button>`);
      $('.chips').innerHTML = ch.join('');
      // panel de filtros
      const tops = IX ? familias() : C.filter(c => !c.pa && !c.oculta);
      const cuenta = s => IX ? nCat(s) : P.filter(p => enCat(p, s)).length;
      const arbol = (lista, nivel, madre) => `<ul>${lista.filter(c => !c.oculta).map(c => {
        const abierta = est.c && (est.c === c.s || hijos(c.s).some(h => h.s === est.c || hijos(h.s).some(n => n.s === est.c)));
        const subs = hijos(c.s).filter(h => !h.oculta && (!IX || nCat(h.s)));
        return `<li><a href="${urlCat(c.s)}"${est.c === c.s ? ' aria-current="true"' : ''}><span>${esc(cortaHija(c.n, madre))}</span><small>${cuenta(c.s)}</small></a>${subs.length && abierta && nivel < 2 ? arbol(subs, nivel + 1, c) : ''}</li>`;
      }).join('')}</ul>`;
      const marcas = [...new Set(b.map(p => p.b).filter(Boolean))].sort((a, z) => a.localeCompare(z));
      filtros.innerHTML = `<div class="cerrar-filtros"><b>Filtrar</b><button class="cerrar" type="button" aria-label="Cerrar filtros">${I.x}</button></div>
        <div class="grupo"><h2>Categorías</h2><ul><li><a href="tienda.html"${!est.c && est.f !== 'oferta' ? ' aria-current="true"' : ''}><span>Todos los productos</span><small>${P.length}</small></a></li><li><a href="tienda.html?f=oferta"${est.f === 'oferta' ? ' aria-current="true"' : ''}><span>Ofertas</span><small>${P.filter(p => descuento(p) > 0).length}</small></a></li></ul>${arbol(tops, 0)}</div>
        ${window.__necesita(b, l, est.x)}
        ${marcas.length > 1 ? `<div class="grupo"><h2>Marca</h2><div class="marcas">${marcas.map(m => `<label><input type="checkbox" value="${esc(m)}"${est.m.includes(m) ? ' checked' : ''} data-f="m"> ${esc(m)} <small>${b.filter(p => p.b === m).length}</small></label>`).join('')}</div></div>` : ''}
        ${T.verDisp ? `<div class="grupo"><h2>Disponibilidad</h2><label><input type="checkbox" data-f="d"${est.d ? ' checked' : ''}> Ocultar agotados</label></div>` : ''}`;
      $('.cerrar', filtros).onclick = window.__cerrarTodo;
      url();
    }
    filtros.addEventListener('change', e => {
      const f = e.target.dataset.f;
      if (f === 'm') est.m = $$('input[data-f=m]:checked', filtros).map(i => i.value);
      if (f === 'd') est.d = e.target.checked;
      if (f === 'x') est.x = $$('input[data-f=x]:checked', filtros).map(i => i.value);
      const cual = e.target.value, sc = $('.marcas', filtros)?.scrollTop, sp = filtros.scrollTop; est.n = 24; pintar(); if ($('.marcas', filtros)) $('.marcas', filtros).scrollTop = sc; filtros.scrollTop = sp; $$('input', filtros).find(i => i.dataset.f === f && i.value === cual)?.focus({ preventScroll: true });
    });
    $('.chips').onclick = e => {
      const b = e.target.closest('[data-quitar]'); if (!b) return;
      const k = b.dataset.quitar;
      if (k === 'q') { est.q = ''; $('#q').value = ''; $('.cat-cab h1').textContent = cat ? cat.n : (T.textoTienda || 'Tienda'); }
      if (k === 'm') est.m = est.m.filter(m => m !== b.dataset.v);
      if (k === 'x') est.x = est.x.filter(m => m !== b.dataset.v);
      if (k === 'd') est.d = false;
      pintar();
    };
    orden.onchange = () => { est.o = orden.value; pintar(); };
    $('.btn-filtrar').onclick = () => { window.__abrirPanel(filtros); $('.cerrar', filtros).focus(); };
    const bSub = $('.sub-todas'); if (bSub) bSub.onclick = () => { $$('.subcats li[hidden]').forEach(li => li.hidden = false); bSub.remove(); };
    document.title = `${titulo.replace(/&[^;]+;/g, '"')} | ${T.nombre}`;
    pintar();
  }

  // ---------- ficha de producto ----------
  async function pagProducto() {
    const p = porSlug.get(qs.get('p'));
    if (!p) { document.title = `Producto no encontrado | ${T.nombre}`; $('#main').innerHTML = '<div class="cont p-fin"><h1>Este producto no está</h1><p>Puede que haya cambiado de dirección. Búscalo arriba o mira la tienda entera.</p><a class="btn" href="tienda.html">Ver la tienda</a></div>'; return; }
    document.title = `${p.n} | ${T.nombre}`;
    const cat = (p.c || []).map(s => catPorSlug.get(s)).find(c => c && !c.oculta) || catPorSlug.get((p.c || [])[0]);
    const vs = variaciones(p);
    let v = vs.length ? (vs.find(x => x.st !== 'ago') || vs[0]) : null;
    const fotos = [...p.i];
    vs.forEach(x => { if (x.i && !fotos.includes(x.i)) fotos.push(x.i); });
    const [w, h] = p.wh || [800, 800];
    $('#main').innerHTML = `<div class="cont">
      <nav class="migas" aria-label="Estás en"><a href="./">Inicio</a><span aria-hidden="true">/</span><a href="tienda.html">${esc(T.textoTienda || 'Tienda')}</a>${(() => { if (!cat) return ''; const cad = [cat]; if (IX) { let x = catPorSlug.get(cat.pa); while (x) { cad.unshift(x); x = catPorSlug.get(x.pa); } } return cad.map(c => `<span aria-hidden="true">/</span><a href="${urlCat(c.s)}">${esc(c.n)}</a>`).join(''); })()}</nav>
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
      $('.f-precio').innerHTML = `<p class="precio">${eur(precio)}${normal > precio ? ` <del><span class="vh">Antes </span>${eur(normal)}</del>` : ''}${iva}</p>`;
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
      if (!j.d) { $('.f-desc').hidden = true; return; } cuerpo.innerHTML = j.d;
      if (T.descComoDatos) {
        const filas = $$('p', cuerpo).map(x => x.textContent.trim().match(/^([^:]{3,60}?\??):\s*(.+)$/s)).filter(Boolean);
        if (filas.length >= 3) cuerpo.innerHTML = `<dl class="datos-ficha">${filas.map(m => `<div><dt>${esc(m[1].replace(/\/es$/, '').trim())}</dt><dd>${esc(m[2].replace(/,$/, '').trim())}</dd></div>`).join('')}</dl>`;
      }
      if (cuerpo.scrollHeight > 1000) {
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
      <div>${barraEnvio(st)}<div class="lineas">${htmlLineas(c, false)}</div>${window.__sugiere(c, st)}<p style="margin-top:18px"><a href="tienda.html">${esc(T.textoSeguir || 'Seguir comprando')}</a></p></div>
      <aside class="resumen" aria-label="Resumen del pedido"><h2>Resumen</h2>
        <div class="fila"><span>Subtotal (${unidades(c)} ${unidades(c) === 1 ? 'producto' : 'productos'})</span><span>${eur(st)}</span></div>
        <div class="fila"><span>Envío a la Península</span><span>${gratis ? 'Gratis' : esc(T.textoEnvio || 'Se calcula en el siguiente paso')}</span></div>
        <div class="fila total"><span>Total</span><span>${eur(st + (gratis ? 0 : T.envioCoste))}</span></div>
        ${T.iva ? `<p class="nota">${esc(T.iva)}.</p>` : ''}
        <button class="btn f-pagar" type="button">Finalizar compra</button>
        ${T.pagos ? `<p class="nota">${T.pagos}</p>` : ''}
      </aside></div></div>`;
    engancharLineas($('.lineas'), () => { pagCesta(); pintarNum(); });
    $('.f-pagar').onclick = () => { location.href = 'pago.html'; };
  }

  // ---------- páginas de información ----------
  function pagInfo() {
    const k = qs.get('p'), i = (T.info || {})[k];
    if (!i) { $('#main').innerHTML = `<div class="cont p-fin"><h1>Esta página no está</h1><p>Puede que haya cambiado de dirección.</p><a class="btn" href="tienda.html">Ver la tienda</a></div>`; return; }
    document.title = `${i.t} | ${T.nombre}`;
    $('#main').innerHTML = `${i.cabImg ? `<section class="hero centro" style="--hero-alto:340px;--hero-alto-movil:260px;background-image:url('${i.cabImg}')"><div class="cont"><div class="hero-txt"><h1>${esc(i.t)}</h1></div></div></section>` : `<div class="cont"><nav class="migas" aria-label="Estás en"><a href="./">Inicio</a><span aria-hidden="true">/</span><span>${esc(i.t)}</span></nav><div class="cat-cab"><h1>${esc(i.t)}</h1></div></div>`}
      ${i.html ? `<div class="sec" style="padding-top:${i.cabImg ? '48px' : '10px'}"><div class="cont texto-largo">${i.html}</div></div>` : ''}
      ${(i.despues || []).map(s => SEC[s.tipo](s)).join('')}`;
    activar();
  }

  const anadirVarios = ls => { const c = leer(); ls.forEach(n => { const l = c.find(x => x.id === n.id && x.v === n.v); if (l) l.q += n.q; else c.push({ id: n.id, v: n.v, q: n.q }); }); guardar(c); abrirMini(); };
  window.__T = { anadir, anadirVarios, leer, subtotal, unidades, lineaInfo, htmlPrecio };
  cabecera();
  pie();
  ({ inicio: pagInicio, tienda: pagTienda, producto: pagProducto, cesta: pagCesta, info: pagInfo })[PAG]?.();
})();
