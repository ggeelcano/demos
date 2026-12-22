/* Motor de tienda: cabecera, menú, buscador, catálogo, ficha, cesta y pie.
   Lee window.TIENDA (marca y textos), window.PRODUCTOS y window.CATS. */
(() => {
  const T = window.TIENDA, P = window.PRODUCTOS, C = window.CATS;
  const PAG = document.body.dataset.pag;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const eur = n => { try { return n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' }) + '\u00a0€'; } catch { return n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '\u00a0€'; } };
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
    const tach = r > min ? `<del>${eur(r)}</del>` : '';
    return `<p class="precio">${tach}${desde}${eur(min)}${iva}</p>`;
  }
  const textoDisp = { ok: T.textoDisp?.ok ?? 'En stock', res: T.textoDisp?.res ?? 'Se puede reservar', ago: T.textoDisp?.ago ?? 'Agotado' };
  const descuento = p => { const { min, r } = rango(p); return r > min ? Math.round((1 - min / r) * 100) : 0; };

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
    const cerrarTodo = () => { cajon.classList.remove('abierto'); mini.classList.remove('abierto'); $('.filtros')?.classList.remove('abierto'); velo.hidden = true; hamb.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; };
    window.__cerrarTodo = cerrarTodo;
    window.__abrirPanel = el => { el.classList.add('abierto'); velo.hidden = false; document.body.style.overflow = 'hidden'; };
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
  const indice = P.map(p => ({ p, t: norm([p.n, p.b, p.sku, (p.cl || []).join(' '), (p.c || []).map(s => catPorSlug.get(s)?.n).join(' '), p.tags].join(' ')), n: norm(p.n) }));
  function buscar(q) {
    const ts = norm(q).split(/\s+/).filter(Boolean);
    if (!ts.length) return [];
    // palabra entera (5kw no cuenta dentro de 15kw) puntúa más
    const entera = (txt, t) => { let i = txt.indexOf(t); while (i >= 0) { const a = txt[i - 1] || ' ', z = txt[i + t.length] || ' '; if (!/[a-z0-9]/.test(a) && !/[a-z0-9]/.test(z)) return true; i = txt.indexOf(t, i + 1); } return false; };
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
      const filasCat = cs.map(c => `<a class="s-cat" href="${urlCat(c.s)}">${I.carpeta}<div><div class="s-n">${esc(c.n)}</div><div class="s-p">${c.pa ? esc(rutaCat(c)) + ' · ' : ''}${nProd(nCat(c.s))}</div></div></a>`).join('');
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
    activar(); activarExtra();
    T.portada.filter(s => s.tresD && s.tresD.js).forEach(s => {
      const m = document.createElement('script'); m.type = 'module'; m.src = s.tresD.js;
      m.onerror = () => $('.hero-3d')?.classList.add('sin-3d');
      document.body.appendChild(m);
    });
  }

  // ---------- catálogo ----------
  const hijos = s => C.filter(c => c.pa === s);
  const enCat = (p, s) => (p.c || []).includes(s) || hijos(s).some(h => enCat(p, h.s));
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
        ${T.whatsapp ? `<a class="btn bsec f-presu" target="_blank" rel="noopener" href="https://wa.me/${T.whatsapp}?text=${encodeURIComponent('Hola, quiero presupuesto para:\n' + c.map(l => { const x = lineaInfo(l); return x ? `- ${l.q} x ${x.p.n}${x.opcion ? ' (' + x.opcion + ')' : ''}${x.p.sku ? ' [' + x.p.sku + ']' : ''}` : ''; }).filter(Boolean).join('\n'))}">${I.wa}Pedir presupuesto por WhatsApp</a>` : ''}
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
      ${i.html ? `<div class="sec" style="padding-top:${i.cabImg ? '48px' : '10px'}"><div class="cont texto-largo">${i.html}</div></div>` : ''}
      ${(i.despues || []).map(s => SEC[s.tipo](s)).join('')}`;
    activar();
  }

  // ---------- piezas propias de Genera Solar ----------
  const coma = n => String(Math.round(n * 100) / 100).replace('.', ',');
  const urlP = p => `producto.html?p=${encodeURIComponent(p.s)}`;
  const pz = n => `img/pz/${n}.webp`;
  I.balanza = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v16M8 20h8M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z"/></svg>';
  I.pdf = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 15.5h6"/></svg>';
  I.rejilla = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/></svg>';
  I.lista = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';
  I.lupaMas = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5M11 8v6M8 11h6"/></svg>';

  // Dibujo del kit con sus piezas: las placas que lleva, el inversor, las baterías y el generador
  function escena(k) {
    const filas = k.n > 5 && k.n % 2 === 0 ? 2 : 1, col = Math.ceil(k.n / filas);
    const placas = k.n ? `<div class="esc-campo" style="--c:${col};--f:${filas}">${`<img src="${pz('panel')}" alt="" width="380" height="798">`.repeat(k.n)}</div>` : '';
    const bat = k.b ? `<div class="esc-bat b-${k.b.replace(/\d+/, '')} n${k.bn}">${`<img src="${pz(k.b)}" alt="">`.repeat(k.bn)}</div>` : '';
    return `<div class="esc${k.n ? '' : ' sin-placas'}${k.g ? ' con-gen' : ''}">${placas}<div class="esc-eq"><img class="esc-inv" src="${pz(k.inv)}" alt="">${bat}${k.g ? `<img class="esc-gen" src="${pz('gen')}" alt="">` : ''}</div></div>`;
  }

  window.__escena = escena;

  // ---------- comparador ----------
  const CLAVEC = 'comparar-' + T.slug, MAXC = 4;
  const leerC = () => { try { return (JSON.parse(localStorage.getItem(CLAVEC)) || []).filter(id => porId.has(id)); } catch { return []; } };
  const enComp = id => leerC().includes(id);
  function bandeja() {
    let b = $('.bandeja'); if (!b) { document.body.insertAdjacentHTML('beforeend', '<div class="bandeja" role="region" aria-label="Productos para comparar" hidden></div>'); b = $('.bandeja'); }
    const ids = leerC();
    $$('[data-comp]').forEach(x => x.setAttribute('aria-pressed', String(ids.includes(+x.dataset.comp))));
    b.hidden = !ids.length || PAG === 'comparar';
    document.body.classList.toggle('con-bandeja', !b.hidden);
    b.innerHTML = b.hidden ? '' : `<div class="cont"><ul>${ids.map(id => { const p = porId.get(id); return `<li><img src="${esc(p.i[0] || T.sinFoto)}" alt="${esc(p.n)}"><button type="button" data-comp="${id}" aria-label="Quitar ${esc(p.n)}">${I.x}</button></li>`; }).join('')}</ul>
      <span class="bnd-t">${ids.length === 1 ? 'Añade otro producto para compararlos' : `${ids.length} productos`}</span>${ids.length > 1 ? '<a class="btn" href="comparar.html">Comparar</a>' : ''}<button class="bnd-x" type="button" data-comp-vaciar>Vaciar</button></div>`;
  }
  document.addEventListener('click', e => {
    if (e.target.closest('[data-comp-vaciar]')) { localStorage.setItem(CLAVEC, '[]'); bandeja(); if (PAG === 'comparar') pagComparar(); return; }
    const b = e.target.closest('[data-comp]'); if (!b) return;
    const id = +b.dataset.comp; let ids = leerC();
    if (ids.includes(id)) ids = ids.filter(x => x !== id);
    else if (ids.length >= MAXC) return aviso('Ya tienes cuatro', '<p>Se pueden comparar hasta cuatro productos a la vez. Quita uno para añadir este.</p>');
    else ids.push(id);
    localStorage.setItem(CLAVEC, JSON.stringify(ids)); bandeja(); if (PAG === 'comparar') pagComparar();
  });
  async function pagComparar() {
    const ps = leerC().map(id => porId.get(id)), m = $('#main');
    const cab = '<nav class="migas" aria-label="Estás en"><a href="./">Inicio</a><span aria-hidden="true">/</span><span aria-current="page">Comparar</span></nav><div class="cat-cab"><h1>Comparar productos</h1></div>';
    if (!ps.length) { m.innerHTML = `<div class="cont">${cab}<div class="vacio"><p>Marca «Comparar» en los productos que quieras ver uno al lado del otro.</p><a class="btn" href="tienda.html?c=inversores">Ver inversores</a></div></div>`; return; }
    const fs = await Promise.all(ps.map(p => fetch(`fichas/${p.id}.json`).then(r => r.json()).catch(() => ({ t: [] }))));
    const filas = new Map();
    fs.forEach((f, k) => (f.t || []).forEach(([a, b]) => { const c = norm(a); if (!filas.has(c)) filas.set(c, { a, v: [] }); filas.get(c).v[k] = b; }));
    const orden = [...filas.values()].map(f => ({ ...f, n: f.v.filter(Boolean).length })).filter(f => ps.length === 1 || f.n > 1);
    const fijas = [['Precio', ps.map(p => htmlPrecio(p))], ['Disponibilidad', ps.map(p => `<span class="disp ${p.st}">${esc(textoDisp[p.st])}</span>`)]];
    const claves = [['kw', 'Potencia', ' kW'], ['fase', 'Fases', ''], ['vb', 'Tensión de batería', ' V'], ['kwh', 'Capacidad', ' kWh'], ['v', 'Tensión', ' V'], ['pan', 'Paneles', ''], ['a', 'Corriente', ' A']]
      .filter(([k]) => ps.some(p => p.fx && p.fx[k] !== undefined)).map(([k, t, u]) => [t, ps.map(p => p.fx?.[k] === undefined ? '' : esc((typeof p.fx[k] === 'number' ? coma(p.fx[k]) : p.fx[k]) + u))]);
    const fila = ([t, vs], clase = '') => { const dif = new Set(vs.map(v => norm(String(v || '').replace(/<[^>]+>/g, '')))).size > 1; return `<tr class="${dif ? 'dif' : 'igual'} ${clase}"><th scope="row">${esc(t)}</th>${ps.map((_, k) => `<td>${vs[k] || '<span class="nd">No consta</span>'}</td>`).join('')}</tr>`; };
    m.innerHTML = `<div class="cont">${cab}
      ${ps.length > 1 ? '<label class="solo-dif"><input type="checkbox"> Ver solo las diferencias</label>' : ''}
      <div class="comp-caja" tabindex="0" role="region" aria-label="Tabla comparativa"><table class="comp" style="--n:${ps.length}"><thead><tr><th scope="col"><span class="vh">Dato</span></th>${ps.map(p => `<th scope="col"><button class="comp-q" type="button" data-comp="${p.id}" aria-label="Quitar ${esc(p.n)}">${I.x}</button><a href="${urlP(p)}"><img src="${esc(p.i[0] || T.sinFoto)}" alt="" width="160" height="160"><span>${esc(p.n)}</span></a></th>`).join('')}</tr></thead>
      <tbody>${fijas.map(f => fila(f)).join('')}${claves.map(f => fila(f)).join('')}${orden.map(f => fila([f.a, ps.map((_, k) => f.v[k] ? esc(f.v[k]) : '')])).join('')}
      <tr class="comp-b"><th scope="row"><span class="vh">Comprar</span></th>${ps.map(p => `<td>${botonP(p)}</td>`).join('')}</tr></tbody></table></div></div>`;
    const c = $('.solo-dif input'); if (c) c.onchange = () => $('.comp').classList.toggle('solo', c.checked);
  }

  // ---------- tarjeta y fila de producto ----------
  const botonP = p => p.st === 'ago' ? `<a class="btn bsec" href="${urlP(p)}">Ver producto</a>`
    : variaciones(p).length > 1 ? `<a class="btn bsec" href="${urlP(p)}">${esc(T.textoElegir || 'Elegir opciones')}</a>`
      : `<button class="btn" type="button" data-add="${p.id}" data-var="${variaciones(p)[0]?.id || 0}">${esc(p.st === 'res' ? T.textoReservar || 'Reservar' : T.textoAnadir || 'Añadir a la cesta')}</button>`;
  const claves = p => (p.cl || []).length ? `<ul class="cl">${p.cl.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
  const htmlDisp = p => `<p class="disp ${p.st}">${esc(textoDisp[p.st])}</p>`;
  const bComp = p => `<button class="b-comp" type="button" data-comp="${p.id}" aria-pressed="${enComp(p.id)}" aria-label="Comparar ${esc(p.n)}"><i></i>Comparar</button>`;
  function tarjeta(p, o) {
    const d = descuento(p), [w, h] = p.wh || [600, 600];
    const sello = p.st === 'ago' ? '<span class="sello ago">Agotado</span>' : d ? `<span class="sello">-${d}%</span>` : '';
    return `<article class="tarj${p.k ? ' es-kit' : ''}">
      <a class="tarj-img" href="${urlP(p)}" tabindex="-1" aria-hidden="true">${sello}<img src="${esc(p.i[0] || T.sinFoto)}" alt="" loading="lazy" width="${w}" height="${h}">${p.i2 && !p.k ? `<img class="otra" data-src="${esc(p.i2)}" alt="">` : ''}</a>
      <div class="tarj-txt">
        ${p.b ? `<p class="marca">${esc(p.b)}</p>` : ''}
        <h3><a href="${urlP(p)}">${esc(p.n)}</a></h3>
        ${claves(p)}
        <div class="tarj-pie">${htmlDisp(p)}${htmlPrecio(p)}${botonP(p)}${o && o.comp ? bComp(p) : ''}</div>
      </div></article>`;
  }
  const filaLista = p => `<article class="lis"><a class="lis-i" href="${urlP(p)}" tabindex="-1" aria-hidden="true"><img src="${esc(p.i[0] || T.sinFoto)}" alt="" loading="lazy" width="64" height="64"></a>
      <div class="lis-n"><h3><a href="${urlP(p)}">${esc(p.n)}</a></h3><p>${p.sku ? 'Ref. ' + esc(p.sku) : esc(p.b || '')}</p></div>
      <div class="lis-c">${claves(p)}</div>${htmlDisp(p)}${htmlPrecio(p)}<div class="lis-b">${botonP(p)}${bComp(p)}</div></article>`;
  // la segunda foto se pide solo al pasar el ratón
  document.addEventListener('mouseover', e => { const im = e.target.closest?.('.tarj-img')?.querySelector('img[data-src]'); if (im) { im.src = im.dataset.src; im.removeAttribute('data-src'); im.onload = () => im.classList.add('lista'); } });

  // ---------- secciones de portada ----------
  const KITS = P.filter(p => p.k && p.st !== 'ago');
  const nomKwh = v => v ? `${Math.round(v)} kWh` : 'Sin batería';
  Object.assign(SEC, {
    montador: s => { const vs = c => [...new Set(KITS.map(p => p.k[c]))].sort((a, b) => a - b);
      const grupo = (c, t, f) => `<fieldset data-g="${c}"><legend>${t}</legend><div class="mont-ops">${vs(c).map(v => `<button type="button" data-v="${v}" aria-pressed="false">${f(v)}</button>`).join('')}</div></fieldset>`;
      return `<section class="mont" id="montador"><div class="cont mont-in">
        <div class="mont-izq"><h1>${s.titulo}</h1><p class="mont-p">${s.texto}</p>
          ${grupo('kw', 'Inversor', v => { const tri = KITS.some(p => p.k.kw === v && p.k.f === 3); return `${v} kW${tri ? '<small>trifásico</small>' : ''}`; })}
          ${grupo('kwh', 'Batería de litio', nomKwh)}
          ${grupo('n', 'Placas de 600 W', v => v || 'Sin placas')}
          <p class="mont-aj" role="status"></p>
          <div class="mont-lleva"></div>
          ${s.ayuda ? `<p class="mont-ay">${s.ayuda}</p>` : ''}</div>
        <div class="mont-der"><div class="mont-esc" role="img"></div><div class="mont-res" aria-live="polite"></div></div>
      </div></section>`; },
    cats: s => `<section class="sec"><div class="cont"><div class="sec-cab"><h2>${esc(s.titulo)}</h2>${s.sub ? `<p>${esc(s.sub)}</p>` : ''}<a href="tienda.html">Ver todo el catálogo</a></div>
      <div class="cats" style="--cats-col:${s.col || s.items.length}">${s.items.map(c => { const d = P.filter(p => enCat(p, c.cat)).length; return `<a class="cat" href="${urlCat(c.cat)}"><img src="${c.img}" alt="" loading="lazy" width="400" height="400"><span>${esc(c.t)}<small>${d} productos</small></span></a>`; }).join('')}</div></div></section>`,
    potencias: s => { const l = P.filter(p => p.b === s.marca && p.st !== 'ago' && enCat(p, s.cat) && p.fx?.kw);
      const tabla = (f, t) => { const x = l.filter(p => p.fx.fase === f).sort((a, b) => a.fx.kw - b.fx.kw || rango(a).min - rango(b).min); return x.length ? `<div><h3>${t}</h3><table class="pot"><thead><tr><th scope="col">Potencia</th><th scope="col">Modelo</th><th scope="col">Precio</th></tr></thead><tbody>${x.map(p => `<tr><th scope="row">${coma(p.fx.kw)} kW</th><td><a href="${urlP(p)}">${esc(p.mod || p.n)}</a>${htmlDisp(p)}</td><td>${htmlPrecio(p)}</td></tr>`).join('')}</tbody></table></div>` : ''; };
      return l.length ? `<section class="sec gris"><div class="cont"><div class="sec-cab"><h2>${esc(s.titulo)}</h2>${s.sub ? `<p>${esc(s.sub)}</p>` : ''}<a href="${s.verTodo}">${esc(s.verTodoT)}</a></div><div class="pots">${tabla('Monofásico', 'Monofásicos')}${tabla('Trifásico', 'Trifásicos')}</div></div></section>` : ''; },
    gama: s => `<section class="sec"><div class="cont"><div class="sec-cab"><h2>${esc(s.titulo)}</h2></div><ul class="gama">${s.items.map(m => { const l = P.filter(p => p.b === m.b); return l.length ? `<li><a href="tienda.html?m=${encodeURIComponent(m.b)}"><img src="${esc(porId.get(m.id)?.i[0] || l[0].i[0])}" alt="" loading="lazy" width="120" height="120"><span><b>${esc(m.b)}</b><small>${esc(m.d)}</small><small>${l.length} productos</small></span></a></li>` : ''; }).join('')}</ul></div></section>`,
    ayuda: s => `<section class="ayuda" style="background-image:url('${s.img}')"><div class="cont"><div><h2>${esc(s.titulo)}</h2>${s.textos.map(t => `<p>${t}</p>`).join('')}<div class="botones">${s.botones.map((b, k) => `<a class="btn ${k ? 'linea-clara' : 'claro'}" href="${b.href}"${/^http/.test(b.href) ? ' target="_blank" rel="noopener"' : ''}>${b.i ? I[b.i] : ''}${esc(b.t)}</a>`).join('')}</div></div></div></section>`,
  });

  function activarExtra() {
    const sec = $('.mont'); if (!sec) return;
    const inicial = porId.get(T.kitInicial) || KITS[0]; let kit = inicial; const est = { kw: kit.k.kw, kwh: kit.k.kwh, n: kit.k.n };
    const nombres = { kw: 'el inversor', kwh: 'la batería', n: 'las placas' };
    const con = e => KITS.filter(p => ['kw', 'kwh', 'n'].every(c => p.k[c] === e[c])).sort((a, b) => (a.st !== 'ok') - (b.st !== 'ok') || rango(a).min - rango(b).min);
    const pintar = dibuja => {
      const iguales = con(est), k = kit.k, { min, max } = rango(kit);
      $$('fieldset', sec).forEach(f => { const g = f.dataset.g; $$('button', f).forEach(b => { const v = +b.dataset.v; b.setAttribute('aria-pressed', String(v === est[g])); }); });
      if (dibuja) { $('.mont-esc', sec).innerHTML = escena(k); $('.mont-esc', sec).setAttribute('aria-label', kit.n); }
      $('.mont-lleva', sec).innerHTML = `<h2>Este kit lleva</h2><ul>${kit.inc.map(([q, n]) => `<li>${q ? `<b>${q} ×</b> ` : ''}${esc(/^Estructura/.test(n) ? 'Estructura de aluminio, si la quieres' : n)}</li>`).join('')}</ul>`;
      $('.mont-res', sec).innerHTML = `
        ${iguales.length > 1 ? `<div class="mont-ver" role="group" aria-label="Tipo de batería">${iguales.map(p => `<button type="button" data-kit="${p.id}" aria-pressed="${p === kit}">${esc(p.k.bt)}<b>${eur(rango(p).min)}</b></button>`).join('')}</div>` : ''}
        <h2><a href="${urlP(kit)}">${esc(kit.n)}</a></h2>
        <dl>${k.n ? `<div><dt>Placas</dt><dd>${coma(k.kwp)} kWp</dd></div>` : ''}${k.ve ? `<div><dt>En verano</dt><dd>${k.ve} kWh/día</dd></div><div><dt>En invierno</dt><dd>${k.i} kWh/día</dd></div>` : ''}${k.g ? '<div><dt>Generador</dt><dd>4,6 kW</dd></div>' : ''}</dl>
        <div class="mont-pie"><div>${htmlPrecio(kit)}${htmlDisp(kit)}${max > min ? `<p class="mont-e">Con estructura para las placas, hasta ${eur(max)}</p>` : ''}</div>
        <div class="mont-b"><a class="btn verde" href="${urlP(kit)}">Ver el kit</a><a class="btn bsec" target="_blank" rel="noopener" href="https://wa.me/${T.whatsapp}?text=${encodeURIComponent('Hola, me interesa este kit: ' + kit.n)}">${I.wa}Preguntar</a></div></div>`;
    };
    sec.addEventListener('click', e => {
      const v = e.target.closest('[data-kit]'); if (v) { kit = porId.get(+v.dataset.kit); $('.mont-aj', sec).textContent = ''; return pintar(true); }
      const b = e.target.closest('fieldset button'); if (!b) return;
      const g = b.closest('fieldset').dataset.g, antes = { ...est }; est[g] = +b.dataset.v;
      let l = con(est);
      if (!l.length) { // no se vende esa combinación: el kit más parecido que sí
        const cerca = KITS.filter(p => p.k[g] === est[g]).map(p => ({ p, d: Math.abs(p.k.kw - est.kw) * 1.5 + Math.abs(p.k.kwh - est.kwh) / 5 + Math.abs(p.k.n - est.n) / 2 })).sort((x, y) => x.d - y.d)[0].p.k;
        est.kw = cerca.kw; est.kwh = cerca.kwh; est.n = cerca.n; l = con(est);
      }
      const cambiado = ['kw', 'kwh', 'n'].filter(c => c !== g && est[c] !== antes[c]).map(c => nombres[c]);
      $('.mont-aj', sec).textContent = cambiado.length ? `Esa combinación no se vende como kit: hemos ajustado ${cambiado.join(' y ')} al más parecido.` : '';
      kit = l.find(p => p.k.b === kit.k.b) || l[0]; pintar(true);
    });
    pintar(true);
  }

  // ---------- catálogo ----------
  const R = (...c) => c; // [desde, hasta), rótulo
  const FACETAS = {
    'kits-solares': [{ k: 'kw', t: 'Potencia del inversor', u: ' kW' }, { k: 'kwh', t: 'Batería', r: R([0, .1, 'Sin batería'], [.1, 8, '5 kWh'], [8, 13, '10 kWh'], [13, 18, '15-16 kWh'], [18, 1e9, '20 kWh o más']) }, { k: 'pan', t: 'Paneles', r: R([0, 1, 'Sin paneles'], [1, 7, 'Hasta 6'], [7, 11, 'De 7 a 10'], [11, 1e9, 'Más de 10']) }, { k: 'fase', t: 'Fases' }, { k: 'gen', t: 'Respaldo' }],
    inversores: [{ k: 'kw', t: 'Potencia', r: R([0, 1.01, 'Hasta 1 kW'], [1.01, 3.01, 'De 1 a 3 kW'], [3.01, 6.01, 'De 3 a 6 kW'], [6.01, 10.01, 'De 6 a 10 kW'], [10.01, 1e9, 'Más de 10 kW']) }, { k: 'fase', t: 'Fases' }, { k: 'vb', t: 'Tensión de batería', u: ' V' }],
    baterias: [{ k: 'kwh', t: 'Capacidad', r: R([0, 1, 'Menos de 1 kWh'], [1, 3, 'De 1 a 3 kWh'], [3, 6, 'De 3 a 6 kWh'], [6, 12, 'De 6 a 12 kWh'], [12, 1e9, 'Más de 12 kWh']) }, { k: 'v', t: 'Tensión', u: ' V' }],
    'reguladores-solares': [{ k: 'a', t: 'Corriente de carga', r: R([0, 21, 'Hasta 20 A'], [21, 51, 'De 30 a 50 A'], [51, 81, 'De 60 a 80 A'], [81, 1e9, '85 A o más']) }, { k: 'voc', t: 'Tensión máxima de placas', u: ' V' }],
    cargadores: [{ k: 'v', t: 'Tensión', u: ' V' }, { k: 'a', t: 'Corriente', u: ' A' }],
    'convertidores-dc-dc': [{ k: 've', t: 'Entrada' }, { k: 'vs', t: 'Salida' }, { k: 'a', t: 'Corriente', r: R([0, 10, 'Menos de 10 A'], [10, 20, 'De 10 a 19 A'], [20, 1e9, '20 A o más']) }],
    generadores: [{ k: 'kw', t: 'Potencia máxima', r: R([0, 3, 'Menos de 3 kW'], [3, 6, 'De 3 a 6 kW'], [6, 10, 'De 6 a 10 kW'], [10, 1e9, '10 kW o más']) }, { k: 'arr', t: 'Arranque' }, { k: 'fase', t: 'Fases' }],
    'estaciones-energia-genergy': [{ k: 'wh', t: 'Capacidad', r: R([0, 1000, 'Menos de 1 kWh'], [1000, 2500, 'De 1 a 2,5 kWh'], [2500, 1e9, 'Más de 2,5 kWh']) }],
    'paneles-solares': [{ k: 'w', t: 'Potencia', u: ' W' }],
    'soportes-placas-solares': [{ k: 'pan', t: 'Número de paneles' }, { k: 'inc', t: 'Montaje' }],
    'material-electrico': [{ k: 'sec', t: 'Sección' }, { k: 'color', t: 'Color' }],
  };
  function pagTienda() {
    const cat = catPorSlug.get(qs.get('c') || ''); let raiz = cat; while (raiz && catPorSlug.get(raiz.pa)) raiz = catPorSlug.get(raiz.pa);
    const fac = (raiz && FACETAS[raiz.s]) || [];
    const est = { f: qs.get('f') || '', c: cat ? cat.s : '', q: qs.get('q') || '', m: qs.getAll('m'), o: qs.get('o') || 'rel', d: qs.get('d') === '1', min: +qs.get('min') || 0, max: +qs.get('max') || 0, n: 24, x: {} };
    fac.forEach(f => { const v = qs.getAll('t_' + f.k); if (v.length) est.x[f.k] = v; });
    let vista = localStorage.getItem('vista-' + T.slug) || 'fotos';
    const migas = ['<a href="./">Inicio</a>', `<a href="tienda.html">${esc(T.textoTienda || 'Tienda')}</a>`];
    if (cat) { const cad = []; let x = cat; while (x) { cad.unshift(x); x = catPorSlug.get(x.pa); } cad.forEach((c, i) => migas.push(i === cad.length - 1 ? `<span aria-current="page">${esc(c.n)}</span>` : `<a href="${urlCat(c.s)}">${esc(c.n)}</a>`)); }
    const titulo = est.q ? `Resultados para «${esc(est.q)}»` : cat ? esc(cat.n) : est.f === 'oferta' ? 'Ofertas' : est.m.length === 1 ? esc(est.m[0]) : esc(T.textoTienda || 'Tienda');
    const desc = cat && T.textosCat?.[cat.s];
    const hs = raiz ? hijos(raiz.s).filter(h => !h.oculta && P.some(p => enCat(p, h.s))) : [];
    $('#main').innerHTML = `<div class="cont">
      <nav class="migas" aria-label="Estás en">${migas.join('<span aria-hidden="true">/</span>')}</nav>
      <div class="cat-cab"><h1>${titulo}</h1>${desc ? `<p>${desc}</p>` : ''}${raiz?.s === 'kits-solares' ? '<p class="cat-mont"><a class="btn bsec" href="./#montador">Elegir por inversor, batería y placas</a></p>' : ''}</div>
      ${hs.length > 1 ? `<nav class="subs" aria-label="Dentro de ${esc(raiz.n)}"><ul><li><a href="${urlCat(raiz.s)}"${cat === raiz ? ' aria-current="page"' : ''}>Todos</a></li>${hs.map(h => `<li><a href="${urlCat(h.s)}"${cat === h ? ' aria-current="page"' : ''}>${esc(h.n)}</a></li>`).join('')}</ul></nav>` : ''}
      <div class="catalogo"><aside class="filtros" aria-label="Filtros"></aside>
        <div><div class="barra-cat"><button class="btn bsec btn-filtrar" type="button">Filtrar</button><span class="cuenta" aria-live="polite"></span>
          <div class="vistas" role="group" aria-label="Ver como"><button type="button" data-vista="fotos" aria-label="Ver con fotos">${I.rejilla}</button><button type="button" data-vista="lista" aria-label="Ver en lista">${I.lista}</button></div>
          <label><span class="vh">Ordenar</span><select class="orden"><option value="rel">Recomendados</option><option value="pa">Precio: de menor a mayor</option><option value="pd">Precio: de mayor a menor</option><option value="az">Nombre</option></select></label></div>
          <div class="chips"></div><div class="res-cat"></div><div class="mas"></div></div></div></div>`;
    const filtros = $('.filtros'), orden = $('.orden'); orden.value = est.o;
    const base = (() => { let l = est.q ? buscar(est.q) : P.slice(); if (est.c) l = l.filter(p => enCat(p, est.c)); if (est.f === 'oferta') l = l.filter(p => descuento(p) > 0); return l; })();
    // valor de un producto en un filtro técnico, como rótulo
    const val = (p, f) => { const v = p.fx?.[f.k]; if (v === undefined) return null; if (f.r) return (f.r.find(([a, b]) => v >= a && v < b) || [])[2] ?? null; return (typeof v === 'number' ? coma(v) : v) + (f.u || ''); };
    const pasa = (p, menos) => (menos === 'm' || !est.m.length || est.m.includes(p.b)) && (!est.d || p.st !== 'ago') && (!est.min || rango(p).min >= est.min) && (!est.max || rango(p).min <= est.max)
      && fac.every(f => f.k === menos || !est.x[f.k]?.length || est.x[f.k].includes(val(p, f)));
    const url = () => {
      const u = new URLSearchParams(); if (est.f) u.set('f', est.f); if (est.c) u.set('c', est.c); if (est.q) u.set('q', est.q); est.m.forEach(m => u.append('m', m));
      Object.entries(est.x).forEach(([k, vs]) => vs.forEach(v => u.append('t_' + k, v))); if (est.min) u.set('min', est.min); if (est.max) u.set('max', est.max); if (est.o !== 'rel') u.set('o', est.o); if (est.d) u.set('d', '1');
      history.replaceState(null, '', 'tienda.html' + (u.toString() ? '?' + u : ''));
    };
    const opciones = (k, t, valores, marcadas) => { const vs = valores.filter(([, n, v]) => n || marcadas.includes(v)); if (vs.length < 2 && !marcadas.length) return '';
      return `<details class="grupo" open><summary>${esc(t)}</summary><div class="marcas">${vs.map(([rot, n, v]) => `<label><input type="checkbox" data-f="${k}" value="${esc(v)}"${marcadas.includes(v) ? ' checked' : ''}> ${esc(rot)} <small>${n}</small></label>`).join('')}</div></details>`; };
    function pintar() {
      const l = base.filter(p => pasa(p));
      if (est.o === 'pa') l.sort((a, z) => rango(a).min - rango(z).min); else if (est.o === 'pd') l.sort((a, z) => rango(z).min - rango(a).min); else if (est.o === 'az') l.sort((a, z) => a.n.localeCompare(z.n, 'es'));
      else if (!est.q) l.sort((a, z) => (a.st === 'ago') - (z.st === 'ago') || (z.dest || 0) - (a.dest || 0) || a.ord - z.ord);
      $('.cuenta').textContent = `${l.length} ${l.length === 1 ? 'producto' : 'productos'}`;
      const caja = $('.res-cat'); caja.className = 'res-cat ' + (vista === 'lista' ? 'en-lista' : 'rejilla');
      caja.innerHTML = l.length ? l.slice(0, est.n).map(p => vista === 'lista' ? filaLista(p) : tarjeta(p, { comp: true })).join('') : '<p class="vacio">No hay productos con estos filtros.</p>';
      $$('.vistas button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.vista === vista)));
      $('.mas').innerHTML = l.length > est.n ? `<button class="btn bsec" type="button">Ver más productos (${l.length - est.n})</button>` : '';
      const bm = $('.mas button'); if (bm) bm.onclick = () => { est.n += 24; pintar(); };
      const ch = [], chip = (k, v, t) => ch.push(`<button class="chip" type="button" data-quitar="${k}" data-v="${esc(v)}" aria-label="Quitar ${esc(t)}">${esc(t)} ${I.x}</button>`);
      if (est.q) chip('q', '', `«${est.q}»`); est.m.forEach(m => chip('m', m, m)); fac.forEach(f => (est.x[f.k] || []).forEach(v => chip('t:' + f.k, v, f.k === 'pan' && /^\d+$/.test(v) ? `${v} ${v === '1' ? 'panel' : 'paneles'}` : v)));
      if (est.min || est.max) chip('p', '', est.min && est.max ? `De ${est.min} a ${est.max} €` : est.min ? `Desde ${est.min} €` : `Hasta ${est.max} €`); if (est.d) chip('d', '', 'Solo disponibles');
      $('.chips').innerHTML = ch.join('') + (ch.length > 1 ? '<button class="chip-todo" type="button" data-quitar="todo">Quitar filtros</button>' : '');
      const tops = C.filter(c => !c.pa && !c.oculta), n = s => P.filter(p => enCat(p, s)).length;
      const marcas = [...new Set(base.map(p => p.b).filter(Boolean))].sort((a, z) => a.localeCompare(z)), bm2 = base.filter(p => pasa(p, 'm'));
      const abiertos = $$('details', filtros).map(d => [$('summary', d).textContent, d.open]);
      filtros.innerHTML = `<div class="cerrar-filtros"><b>Filtrar</b><button class="cerrar" type="button" aria-label="Cerrar filtros">${I.x}</button></div>
        ${fac.map(f => { const b = base.filter(p => pasa(p, f.k)), m = est.x[f.k] || []; const vs = f.r ? f.r.map(r => r[2]) : [...new Set(base.map(p => val(p, f)).filter(v => v !== null))].sort((a, z) => parseFloat(String(a).replace(',', '.')) - parseFloat(String(z).replace(',', '.')) || String(a).localeCompare(z)); return opciones('t:' + f.k, f.t, vs.map(v => [v, b.filter(p => val(p, f) === v).length, v]), m); }).join('')}
        ${marcas.length > 1 ? opciones('m', 'Marca', marcas.map(m => [m, bm2.filter(p => p.b === m).length, m]), est.m) : ''}
        <details class="grupo" open><summary>Precio</summary><div class="f-pre"><label>Desde<input type="number" min="0" step="10" inputmode="numeric" data-f="min" value="${est.min || ''}" placeholder="0"></label><label>Hasta<input type="number" min="0" step="10" inputmode="numeric" data-f="max" value="${est.max || ''}" placeholder="€"></label></div></details>
        <div class="grupo"><label><input type="checkbox" data-f="d"${est.d ? ' checked' : ''}> Ocultar agotados</label></div>
        <details class="grupo"${cat ? '' : ' open'}><summary>Categorías</summary><ul>${tops.map(c => `<li><a href="${urlCat(c.s)}"${raiz === c ? ' aria-current="true"' : ''}><span>${esc(c.n)}</span><small>${n(c.s)}</small></a></li>`).join('')}</ul></details>
        <div class="f-ver"><button class="btn" type="button">Ver ${l.length} ${l.length === 1 ? 'producto' : 'productos'}</button></div>`;
      $$('details', filtros).forEach(d => { const a = abiertos.find(x => x[0] === $('summary', d).textContent); if (a) d.open = a[1]; });
      $('.cerrar', filtros).onclick = window.__cerrarTodo; $('.f-ver button', filtros).onclick = window.__cerrarTodo;
      url(); bandeja();
    }
    filtros.addEventListener('change', e => {
      const f = e.target.dataset.f; if (!f) return; const id = f + '|' + e.target.value;
      if (f === 'm') est.m = $$('input[data-f=m]:checked', filtros).map(i => i.value);
      else if (f === 'd') est.d = e.target.checked;
      else if (f === 'min' || f === 'max') est[f] = Math.max(0, parseInt(e.target.value) || 0);
      else { const k = f.slice(2); est.x[k] = $$('input:checked', filtros).filter(i => i.dataset.f === f).map(i => i.value); if (!est.x[k].length) delete est.x[k]; }
      est.n = 24; const y = filtros.scrollTop; pintar(); filtros.scrollTop = y;
      $$('input', filtros).find(i => i.dataset.f + '|' + i.value === id)?.focus({ preventScroll: true });
    });
    $('.chips').onclick = e => {
      const b = e.target.closest('[data-quitar]'); if (!b) return; const k = b.dataset.quitar;
      if (k === 'q') { location.href = est.c ? urlCat(est.c) : 'tienda.html'; return; }
      if (k === 'todo') { est.m = []; est.x = {}; est.min = est.max = 0; est.d = false; }
      else if (k === 'm') est.m = est.m.filter(m => m !== b.dataset.v); else if (k === 'd') est.d = false; else if (k === 'p') est.min = est.max = 0;
      else { const c = k.slice(2); est.x[c] = est.x[c].filter(v => v !== b.dataset.v); if (!est.x[c].length) delete est.x[c]; }
      pintar();
    };
    $('.vistas').onclick = e => { const b = e.target.closest('[data-vista]'); if (!b) return; vista = b.dataset.vista; localStorage.setItem('vista-' + T.slug, vista); pintar(); };
    orden.onchange = () => { est.o = orden.value; pintar(); };
    $('.btn-filtrar').onclick = () => { window.__abrirPanel(filtros); $('.cerrar', filtros).focus(); };
    document.title = `${titulo} · ${T.nombre}`;
    pintar();
  }

  // ---------- ficha de producto ----------
  async function pagProducto() {
    const p = porSlug.get(qs.get('p')) || P[0]; document.title = `${p.n} · ${T.nombre}`;
    let f = { d: '', g: [], t: [], doc: [], inc: [] }; try { f = { ...f, ...(await (await fetch(`fichas/${p.id}.json`)).json()) }; } catch { /* sin ficha: queda lo básico */ }
    const hojas = (p.c || []).map(s => catPorSlug.get(s)).filter(c => c && !c.oculta), cat = hojas.find(c => c.pa) || hojas[0], cad = []; { let x = cat; while (x) { cad.unshift(x); x = catPorSlug.get(x.pa); } }
    const vs = variaciones(p); let v = vs.length ? (vs.find(x => x.st !== 'ago') || vs[0]) : null;
    const fotos = f.g.length ? f.g : p.i, k = p.k, precioMin = vs.length ? Math.min(...vs.map(x => x.p)) : 0;
    const wa = t => `https://wa.me/${T.whatsapp}?text=${encodeURIComponent(t)}`;
    const sec = [['incluye', 'Qué incluye', f.inc.length], ['datos', 'Datos técnicos', f.t.length], ['pdf', 'Documentos', f.doc.length], ['descripcion', 'Descripción', f.d]].filter(x => x[2]);
    const listaP = ids => (ids || []).map(id => porId.get(id)).filter(Boolean);
    const enKits = listaP(f.kits).sort((a, b) => (a.st === 'ago') - (b.st === 'ago') || rango(a).min - rango(b).min), junto = listaP(f.con).filter(x => x.st !== 'ago');
    const hoja = new Set((p.c || []).filter(s => !catPorSlug.get(s)?.oculta)), cerca = x => Math.abs(Math.log((x.fx?.kw || x.fx?.kwh || 1) / (p.fx?.kw || p.fx?.kwh || 1))) * 2 + Math.abs(Math.log(rango(x).min / rango(p).min)) + (x.b === p.b ? 0 : .6);
    const rel = P.filter(x => x.id !== p.id && x.st !== 'ago' && (x.c || []).some(c => hoja.has(c))).sort((a, b) => cerca(a) - cerca(b)).slice(0, 8);
    const filaProd = (t, l, id) => l.length ? `<section class="sec f-fila"${id ? ` id="${id}"` : ''}><div class="sec-cab"><h2>${esc(t)}</h2></div><div class="fila-prod">${l.map(x => tarjeta(x)).join('')}</div></section>` : '';
    const incluye = x => { const q = x.s && porSlug.get(x.s); const foto = x.pz && !['cuadro', 'caja'].includes(x.pz) ? pz(x.pz === 'panel' ? 'panel' : x.pz) : ''; return `<li><div class="inc-i${x.pz === 'panel' ? ' alto' : ''}">${foto ? `<img src="${foto}" alt="" loading="lazy">` : I[x.pz === 'cable' ? 'caja' : 'escudo']}</div><div><h3>${x.q ? `<span class="inc-q">${x.q} ×</span> ` : ''}${q ? `<a href="${urlP(q)}">${esc(x.n)}</a>` : esc(x.n)}</h3>${x.x ? `<p>${esc(x.x)}</p>` : ''}</div></li>`; };
    $('#main').innerHTML = `<div class="cont">
      <nav class="migas" aria-label="Estás en"><a href="./">Inicio</a>${cad.map(c => `<span aria-hidden="true">/</span><a href="${urlCat(c.s)}">${esc(c.n)}</a>`).join('')}</nav>
      <div class="ficha">
        <div class="galeria"><button class="principal" type="button" aria-label="Ampliar la foto"><img src="${esc(fotos[0] || T.sinFoto)}" alt="${esc(p.n)}" width="760" height="760">${I.lupaMas}</button>
          ${fotos.length > 1 ? `<div class="miniaturas">${fotos.map((x, i) => `<button type="button" aria-pressed="${i === 0}" aria-label="Ver foto ${i + 1}"><img src="${esc(x)}" alt=""></button>`).join('')}</div>` : ''}</div>
        <div class="f-info">
          ${p.b ? `<p class="marca"><a href="tienda.html?m=${encodeURIComponent(p.b)}">${esc(p.b)}</a></p>` : ''}
          <h1>${esc(p.n)}</h1>${p.sku ? `<p class="sku">Ref. ${esc(p.sku)}</p>` : ''}
          ${claves(p)}
          <div class="f-precio"></div><p class="disp f-disp"></p>
          ${p.cd ? `<p class="corto">${esc(p.cd)}</p>` : ''}
          ${k && k.ve ? `<dl class="f-prod"><div><dt>Producción en verano</dt><dd>${k.ve} kWh al día</dd></div><div><dt>Producción en invierno</dt><dd>${k.i} kWh al día</dd></div></dl>` : ''}
          ${vs.length > 1 ? `<div class="opciones" role="group" aria-labelledby="op-et"><span class="et" id="op-et">${esc((p.an || 'Opción').replace(/^(.)(.*)$/, (m, a, b) => a + (b === b.toUpperCase() ? b.toLowerCase() : b)))}</span><div class="ops">${vs.map(x => `<button type="button" data-v="${x.id}" class="${x.st === 'ago' ? 'agotada' : ''}" aria-pressed="false">${esc(x.a)}<small>${x.p > precioMin ? '+' + eur(x.p - precioMin) : ''}</small></button>`).join('')}</div></div>` : ''}
          <div class="comprar"><div class="cantidad"><button type="button" data-q="-1" aria-label="Quitar una unidad">−</button><input type="number" min="1" value="1" aria-label="Cantidad"><button type="button" data-q="1" aria-label="Añadir una unidad">+</button></div><button class="btn verde f-add" type="button"></button></div>
          <div class="f-acc"><a href="${wa('Hola, tengo una duda sobre: ' + p.n)}" target="_blank" rel="noopener">${I.wa}Preguntar por WhatsApp</a>${bComp(p)}</div>
          <ul class="f-puntos">${T.fichaPuntos.map(x => `<li>${I[x.i] || I.check}<span>${x.t}</span></li>`).join('')}</ul>
        </div>
      </div>
      ${sec.length > 1 ? `<nav class="f-nav" aria-label="En esta página"><ul>${sec.map(s => `<li><a href="#${s[0]}">${s[1]}</a></li>`).join('')}${enKits.length ? '<li><a href="#en-kits">Kits que lo llevan</a></li>' : ''}</ul></nav>` : ''}
      ${f.inc.length ? `<section class="f-sec" id="incluye"><h2 class="tit-sec">Qué incluye</h2><ul class="inc">${f.inc.map(incluye).join('')}</ul></section>` : ''}
      ${f.t.length || f.doc.length ? `<div class="f-dos${f.t.length && f.doc.length ? '' : ' uno'}">
        ${f.t.length ? `<section class="f-sec" id="datos"><h2 class="tit-sec">Datos técnicos</h2><table class="tec"><tbody>${f.t.map(([a, b]) => `<tr><th scope="row">${esc(a)}</th><td>${esc(b)}</td></tr>`).join('')}</tbody></table></section>` : ''}
        ${f.doc.length ? `<section class="f-sec" id="pdf"><h2 class="tit-sec">Documentos</h2><ul class="docs">${f.doc.map(([t, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${I.pdf}<span>${esc(t)}<small>PDF</small></span></a></li>`).join('')}</ul></section>` : ''}</div>` : ''}
      ${f.d ? `<section class="f-sec f-desc" id="descripcion"><h2 class="tit-sec">Descripción</h2><div class="cuerpo">${f.d}</div></section>` : ''}
      ${filaProd('Kits que lo llevan', enKits.slice(0, 10), 'en-kits')}
      ${filaProd('Se instala junto a', junto.slice(0, 8))}
      ${filaProd(T.textoRel || 'Productos relacionados', rel)}
    </div>
    <div class="f-barra" hidden><div class="cont"><span></span><button class="btn verde" type="button"></button></div></div>
    <dialog class="zoom" aria-label="Foto ampliada"><button class="cerrar" type="button" aria-label="Cerrar">${I.x}</button><img alt="${esc(p.n)}"></dialog>`;
    const add = $('.f-add'), barra = $('.f-barra'), bAdd = $('.btn', barra), qIn = $('.comprar input');
    const pintarV = () => {
      const precio = v ? v.p : p.p, normal = v ? v.r : p.r, st = v ? v.st : p.st;
      $('.f-precio').innerHTML = `<p class="precio">${normal > precio ? `<del>${eur(normal)}</del>` : ''}${eur(precio)}${iva}</p>`;
      const d = $('.f-disp'); d.className = `disp f-disp ${st}`; d.textContent = textoDisp[st] + (st === 'res' && p.res ? `. Envío previsto: ${p.res}` : '');
      $$('.opciones button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.v === v?.id)));
      [add, bAdd].forEach(b => { b.disabled = st === 'ago'; b.textContent = st === 'ago' ? 'Agotado' : st === 'res' ? (T.textoReservar || 'Reservar') : (T.textoAnadir || 'Añadir a la cesta'); });
      $('span', barra).textContent = eur(precio);
    };
    let foto = 0; const verFoto = i => { foto = i; $('.principal img').src = fotos[i]; $$('.miniaturas button').forEach((b, j) => b.setAttribute('aria-pressed', String(i === j))); };
    $$('.miniaturas button').forEach((b, i) => b.onclick = () => verFoto(i));
    const z = $('.zoom'); $('.principal').onclick = () => { $('img', z).src = fotos[foto]; z.showModal(); }; z.onclick = e => { if (e.target === z || e.target.closest('.cerrar')) z.close(); };
    $$('.opciones button').forEach(b => b.onclick = () => { v = vs.find(x => x.id === +b.dataset.v); pintarV(); });
    $$('.comprar [data-q]').forEach(b => b.onclick = () => { qIn.value = Math.max(1, (parseInt(qIn.value) || 1) + +b.dataset.q); });
    add.onclick = bAdd.onclick = () => anadir(p.id, v ? v.id : 0, Math.max(1, parseInt(qIn.value) || 1));
    new IntersectionObserver(([e]) => { barra.hidden = e.isIntersecting; }, { rootMargin: '0px 0px 200000px 0px' }).observe(add);
    pintarV(); bandeja();
    const tec = $('.tec'); if (tec && f.t.length > 14) { tec.classList.add('corta'); tec.insertAdjacentHTML('afterend', `<button class="btn bsec tec-mas" type="button">Ver los ${f.t.length} datos</button>`); $('.tec-mas').onclick = e => { tec.classList.remove('corta'); e.target.remove(); }; }
    const cu = $('.f-desc .cuerpo'); if (cu && cu.scrollHeight > 620) { cu.classList.add('corto-alto'); cu.insertAdjacentHTML('afterend', '<button class="btn bsec leer-mas" type="button">Leer la descripción completa</button>'); $('.leer-mas').onclick = e => { cu.classList.remove('corto-alto'); e.target.remove(); }; }
  }


  cabecera();
  pie();
  bandeja();
  ({ inicio: pagInicio, tienda: pagTienda, producto: pagProducto, cesta: pagCesta, info: pagInfo, comparar: pagComparar })[PAG]?.();
})();
