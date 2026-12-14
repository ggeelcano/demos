// Editorial Kaicron: cabecera, pie, cesta y páginas de la muestra (datos reales en datos.js)
(() => {
  const L = window.LIBROS;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const eur = n => n.toFixed(2).replace('.', ',') + ' €';
  const porId = id => L.find(l => l.id === id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const q = new URLSearchParams(location.search);
  const PAG = document.body.dataset.pagina;
  const HOLMGREN = 'permacultura-principios-y-senderos-mas-alla-de-la-sostenibilidad-edicion-revisada-2547';
  const HOLMGREN_OTRA = 'permacultura-principios-y-senderos-mas-alla-de-la-sustentabilidad-2365';
  const LUNARIO = 'lunario-2395';
  const CATS = [
    ['Permacultura', 'permacultura'], ['Economía y ecología', 'economia'], ['Grafología', 'grafologia'], ['Salud y cultura', 'salud'],
  ];
  const catSlug = c => (CATS.find(x => x[0] === c) || [, ''])[1];
  const catNombre = s => (CATS.find(x => x[1] === s) || [''])[0];

  const I = {
    lupa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    cesta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 8h14l-1.2 11.1a1 1 0 0 1-1 .9H7.2a1 1 0 0 1-1-.9L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    corazon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 20s-7-4.4-9-9a4.8 4.8 0 0 1 9-3 4.8 4.8 0 0 1 9 3c-2 4.6-9 9-9 9Z"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    candado: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>',
    camion: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg>',
    vuelta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.3-5.6"/><path d="M4 4v4h4"/></svg>',
    tel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
    izq: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>',
    der: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>',
  };

  // ---------- cesta (localStorage) ----------
  const CLAVE = 'kaicron-cesta';
  const leer = () => { try { return JSON.parse(localStorage.getItem(CLAVE)) || []; } catch (e) { return []; } };
  const guardar = c => { localStorage.setItem(CLAVE, JSON.stringify(c)); pintarContador(); };
  const unidades = c => c.reduce((s, x) => s + x.n, 0);
  const subtotal = c => c.reduce((s, x) => s + (porId(x.id)?.p || 0) * x.n, 0);
  const anadir = (id, n = 1, v = '') => {
    const c = leer(); const e = c.find(x => x.id === id && x.v === v);
    if (e) e.n += n; else c.push({ id, v, n });
    guardar(c); abrirPanel(id, v);
  };
  const favs = () => { try { return JSON.parse(localStorage.getItem('kaicron-favs')) || []; } catch (e) { return []; } };

  // ---------- cabecera y pie ----------
  const enlace = (href, txt, actual) => `<li><a href="${href}"${actual ? ' aria-current="page"' : ''}>${txt}</a></li>`;
  const catActual = PAG === 'libros' ? (q.get('cat') || '') : '';
  $('#cabecera').outerHTML = `
  <a class="saltar" href="#principal">Saltar al contenido</a>
  <div class="avisos"><div class="envoltura">
    <ul aria-label="Ventajas de comprar en la tienda">
      <li class="visible">${I.candado}Pago seguro con tarjeta</li>
      <li>${I.camion}Envíos con Correos y DHL</li>
      <li>${I.vuelta}Devoluciones hasta 15 días</li>
    </ul>
    <div class="contacto-top"><a href="tel:+34643710661">643 710 661</a><a href="mailto:info@kaicron.es">info@kaicron.es</a></div>
  </div></div>
  <header class="cabecera">
    <div class="envoltura cab-fila">
      <button class="hamburguesa" type="button" aria-label="Abrir el menú" aria-controls="menu" aria-expanded="false">${I.menu}</button>
      <a class="logo" href="index.html" aria-label="Editorial Kaicron, ir a la portada"><img src="img/logo.webp" alt="Editorial Kaicron" width="200" height="251"></a>
      <form class="buscador" role="search" action="libros.html">
        <label class="sr" for="buscar">Buscar libros</label>
        <input id="buscar" name="q" type="search" placeholder="Busca por título, autor o tema" value="${esc(q.get('q') || '')}">
        <button type="submit" aria-label="Buscar">${I.lupa}</button>
      </form>
      <div class="cab-acciones">
        <a class="cab-acc cuenta" href="#" onclick="return false">${I.user}<span class="txt"><small>Hola</small><b>Mi cuenta</b></span></a>
        <a class="cab-acc" href="#" onclick="return false" aria-label="Favoritos">${I.corazon}</a>
        <a class="cab-acc" href="cesta.html" id="ir-cesta">${I.cesta}<span class="num" id="num-cesta">0</span><span class="txt"><small>Mi cesta</small><b id="tot-cesta">0,00 €</b></span><span class="sr" id="sr-cesta"></span></a>
      </div>
    </div>
    <nav class="menu" id="menu" aria-label="Menú principal">
      <div class="menu-movil-cab"><b>Menú</b><button class="cerrar" type="button" aria-label="Cerrar el menú">${I.x}</button></div>
      <ul>
        ${enlace('index.html', 'Inicio', PAG === 'inicio')}
        ${enlace('libros.html', 'Todos los libros', PAG === 'libros' && !catActual && !q.get('q'))}
        ${CATS.map(([n, s]) => enlace('libros.html?cat=' + s, n, catActual === s)).join('')}
        ${enlace('index.html#nosotros', 'Sobre nosotros')}
        ${enlace('index.html#contacto', 'Contacto')}
        <li class="lunario-link"><a href="libro.html?l=${LUNARIO}">Lunario 2027</a></li>
      </ul>
    </nav>
  </header>`;

  $('#pie').outerHTML = `
  <footer class="pie" id="contacto">
    <div class="envoltura pie-cols">
      <div>
        <a class="logo-pie" href="index.html"><img src="img/logo.webp" alt="Editorial Kaicron" width="200" height="251"></a>
        <p>Editorial fundada en 2002. Publicamos libros de permacultura, ecología y sostenibilidad.</p>
        <div class="redes">
          <a href="#" onclick="return false" aria-label="Instagram de Kaicron"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7.3a4.7 4.7 0 1 0 0 9.4 4.7 4.7 0 0 0 0-9.4Zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6Zm6-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0ZM21.9 8c-.1-1.6-.4-3-1.6-4.2S17.6 2.2 16 2.1C14.4 2 9.6 2 8 2.1 6.4 2.2 5 2.6 3.8 3.8S2.2 6.4 2.1 8C2 9.6 2 14.4 2.1 16c.1 1.6.4 3 1.6 4.2s2.6 1.5 4.2 1.6c1.6.1 6.4.1 8 0 1.6-.1 3-.4 4.2-1.6s1.5-2.6 1.6-4.2c.1-1.6.1-6.4.2-8Zm-2.1 10a3 3 0 0 1-1.7 1.7c-1.2.5-4 .4-5.3.4s-4.1.1-5.3-.4A3 3 0 0 1 5.8 18c-.5-1.2-.4-4-.4-5.3s-.1-4.1.4-5.3A3 3 0 0 1 7.5 5.7c1.2-.5 4-.4 5.3-.4s4.1-.1 5.3.4a3 3 0 0 1 1.7 1.7c.5 1.2.4 4 .4 5.3s.1 4.1-.4 5.3Z"/></svg></a>
          <a href="#" onclick="return false" aria-label="Facebook de Kaicron"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 8V6.3c0-.8.2-1.3 1.4-1.3H17V2.2C16.7 2.1 15.7 2 14.6 2 12.2 2 10.6 3.4 10.6 6v2H8v3.2h2.6V22H14V11.2h2.7L17 8h-3Z"/></svg></a>
        </div>
      </div>
      <div>
        <h2>Libros</h2>
        <ul>
          <li><a href="libros.html">Todos los libros</a></li>
          ${CATS.map(([n, s]) => `<li><a href="libros.html?cat=${s}">${n}</a></li>`).join('')}
          <li><a href="libro.html?l=${LUNARIO}">Lunario 2027</a></li>
        </ul>
      </div>
      <div>
        <h2>Atención al cliente</h2>
        <ul>
          <li><a href="#" onclick="return false">Envíos y entregas</a></li>
          <li><a href="#" onclick="return false">Devoluciones</a></li>
          <li><a href="#" onclick="return false">Términos y condiciones</a></li>
          <li><a href="#" onclick="return false">Política de privacidad</a></li>
          <li><a href="#" onclick="return false">Política de cookies</a></li>
        </ul>
      </div>
      <div>
        <h2>Contacto</h2>
        <p><a href="tel:+34643710661">643 710 661</a><br><a href="mailto:info@kaicron.es">info@kaicron.es</a></p>
        <p>Apdo. de Correos 171<br>12594 Oropesa del Mar (Castellón)</p>
        <h2 style="margin-top:20px">Pago y envío</h2>
        <p>Pago con tarjeta a través de Redsys. Enviamos con Correos y DHL.</p>
        <div class="pago-logos" aria-hidden="true"><span>VISA</span><span>Mastercard</span><span>Redsys</span></div>
      </div>
    </div>
    <div class="pie-legal"><div class="envoltura"><span>© 2026 Editorial Kaicron S.L.</span><span>Precios con IVA incluido</span></div></div>
  </footer>
  <div class="velo" id="velo"></div>
  <aside class="panel-cesta" id="panel-cesta" aria-labelledby="panel-tit" aria-hidden="true" inert>
    <div class="panel-cab"><h2 id="panel-tit">${I.ok}Añadido a tu cesta</h2><button class="cerrar" type="button" aria-label="Cerrar">${I.x}</button></div>
    <div class="panel-cuerpo" id="panel-cuerpo"></div>
    <div class="panel-pie"><a class="btn bloque" href="cesta.html">Ver la cesta y pagar</a><button class="btn claro bloque" type="button" data-cerrar>Seguir comprando</button></div>
  </aside>`;

  // contador de la cabecera
  function pintarContador() {
    const c = leer(), n = unidades(c);
    $('#num-cesta').textContent = n;
    $('#tot-cesta').textContent = eur(subtotal(c));
    $('#sr-cesta').textContent = `Cesta: ${n} ${n === 1 ? 'libro' : 'libros'}, ${eur(subtotal(c))}`;
  }
  pintarContador();

  // menú móvil
  const menu = $('#menu'), hamb = $('.hamburguesa'), velo = $('#velo');
  const cerrarTodo = () => {
    menu.classList.remove('abierto'); hamb.setAttribute('aria-expanded', 'false'); $('.cabecera').style.zIndex = '';
    const p = $('#panel-cesta'); p.classList.remove('abierto'); p.setAttribute('aria-hidden', 'true'); p.inert = true;
    velo.classList.remove('abierto'); document.body.style.overflow = '';
  };
  hamb.addEventListener('click', () => { $('.cabecera').style.zIndex = 95; menu.classList.add('abierto'); hamb.setAttribute('aria-expanded', 'true'); velo.classList.add('abierto'); document.body.style.overflow = 'hidden'; $('.menu .cerrar').focus(); });
  $('.menu .cerrar').addEventListener('click', () => { cerrarTodo(); hamb.focus(); });
  velo.addEventListener('click', cerrarTodo);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrarTodo(); });
  $$('#panel-cesta .cerrar, #panel-cesta [data-cerrar]').forEach(b => b.addEventListener('click', cerrarTodo));

  // panel lateral al añadir
  function abrirPanel(id, v) {
    const l = porId(id), c = leer();
    const ya = new Set(c.map(x => x.id));
    const sug = L.filter(x => x.ok && x.c === l.c && !ya.has(x.id) && x.id !== HOLMGREN_OTRA && x.id !== LUNARIO).slice(0, 3);
    $('#panel-cuerpo').innerHTML = `
      <div class="panel-nuevo"><img src="img/${l.img}.webp" alt=""><div><h3>${esc(l.t)}</h3><p>${esc(l.a || l.c)}${v ? ' · ' + esc(v) : ''}</p><p class="precio">${eur(l.p)}</p></div></div>
      <div class="panel-total"><span>Tu cesta (${unidades(c)} ${unidades(c) === 1 ? 'libro' : 'libros'})</span><b>${eur(subtotal(c))}</b></div>
      ${sug.length ? `<div class="panel-sugerencias"><h3>También te puede interesar</h3>${sug.map(s => `<div class="sug"><img src="img/${s.img}.webp" alt=""><div><a href="libro.html?l=${s.id}">${esc(s.t)}</a><small>${eur(s.p)}</small></div><button type="button" data-anadir="${s.id}" aria-label="Añadir ${esc(s.t)} a la cesta">+</button></div>`).join('')}</div>` : ''}`;
    const p = $('#panel-cesta'); p.inert = false; p.setAttribute('aria-hidden', 'false'); p.classList.add('abierto'); velo.classList.add('abierto');
    setTimeout(() => $('#panel-cesta .cerrar').focus(), 50);
  }

  // clics de «añadir» y favoritos en cualquier página
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-anadir]');
    if (b) { e.preventDefault(); anadir(b.dataset.anadir, 1, b.dataset.v || ''); return; }
    const f = e.target.closest('[data-fav]');
    if (f) {
      e.preventDefault(); let fs = favs(); const id = f.dataset.fav;
      fs = fs.includes(id) ? fs.filter(x => x !== id) : [...fs, id];
      localStorage.setItem('kaicron-favs', JSON.stringify(fs));
      $$(`[data-fav="${id}"]`).forEach(x => x.setAttribute('aria-pressed', fs.includes(id)));
    }
  });

  // ---------- tarjeta de libro ----------
  const tarjeta = l => {
    const fav = favs().includes(l.id);
    return `<article class="libro">
      ${l.nuevo ? '<span class="etiqueta">Novedad</span>' : ''}${!l.ok ? '<span class="etiqueta agotado">Agotado</span>' : ''}
      <button class="fav" type="button" data-fav="${l.id}" aria-pressed="${fav}" aria-label="Guardar ${esc(l.t)} en favoritos">${I.corazon}</button>
      <a class="libro-portada" href="libro.html?l=${l.id}" tabindex="-1" aria-hidden="true"><img src="img/${l.img}.webp" alt="" loading="lazy"></a>
      <p class="autor">${esc(l.a)}</p>
      <h3><a href="libro.html?l=${l.id}">${esc(l.t)}</a></h3>
      <p class="precio">${eur(l.p)}</p>
      ${l.ok ? `<button class="btn" type="button" data-anadir="${l.id}"${l.id === LUNARIO ? ' data-v="2027 · Castellano"' : ''}>Añadir a la cesta</button>` : '<button class="btn" type="button" disabled>No disponible</button>'}
    </article>`;
  };
  const pinta = (sel, ids) => { const el = $(sel); if (el) el.innerHTML = ids.map(porId).filter(Boolean).map(tarjeta).join(''); };

  // ---------- PORTADA ----------
  if (PAG === 'inicio') {
    pinta('#esenciales', [HOLMGREN, 'revolucionario-de-una-brizna-de-paja-2371', 'la-ciudad-de-la-permacultura-2344', 'permacultura-esencial-2363',
      'la-gente-y-la-permacultura-2346', 'guia-de-permacultura-para-uso-de-la-tierra-2341', 'permacultura-en-macetas-2362', 'permacomix-2361']);
    pinta('#favoritos', ['sobrevivir-al-futuro-2374', 'residuo-cero-2370', 'permacultura-sanar-la-tierra-creando-alimento-2366', 'actuar-aqui-y-ahora-2303',
      'el-libro-vegano-de-la-permacultura-2323', 'clases-al-aire-libre-2310', 'solucion-residuo-cero-2375', 'permacultura-y-adaptacion-al-cambio-climatico-2367']);
    // categorías con tres portadas reales de cada una
    const portadasCat = { permacultura: ['p2096', 'p2238', 'p2113'], economia: ['p2126', 'p2122', 'p2080'], grafologia: ['p2095', 'p2108', 'p2132'], salud: ['p2111', 'p2084', 'p2121'] };
    $('#categorias').innerHTML = CATS.map(([n, s]) => {
      const lib = L.filter(l => l.c === n);
      const tres = portadasCat[s];
      return `<a class="cat" href="libros.html?cat=${s}"><div class="cat-abanico" aria-hidden="true">${tres.map(i => `<img src="img/${i}.webp" alt="" loading="lazy">`).join('')}</div>
        <div class="cat-pie"><h3>${n}</h3><span>${lib.length} títulos</span></div></a>`;
    }).join('');
    // carrusel
    const slides = $$('.slide'), puntos = $('.carr-controles');
    let i = 0, t;
    puntos.innerHTML = slides.map((s, k) => `<button type="button" aria-label="Ver banner ${k + 1} de ${slides.length}"${k ? '' : ' aria-current="true"'}></button>`).join('');
    const ir = k => { i = (k + slides.length) % slides.length; slides.forEach((s, n) => { s.classList.toggle('activo', n === i); s.setAttribute('aria-hidden', n !== i); s.inert = n !== i; }); $$('button', puntos).forEach((b, n) => b.setAttribute('aria-current', n === i)); };
    ir(0);
    $$('button', puntos).forEach((b, n) => b.addEventListener('click', () => { ir(n); reinicia(); }));
    $('.carr-flecha.ant').addEventListener('click', () => { ir(i - 1); reinicia(); });
    $('.carr-flecha.sig').addEventListener('click', () => { ir(i + 1); reinicia(); });
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // sin pase automático: el primer banner es el libro en 3D y no queremos que se vaya solo
    const reinicia = () => clearInterval(t);
    const carr = $('.carrusel');
    carr.addEventListener('mouseenter', () => clearInterval(t)); carr.addEventListener('mouseleave', reinicia);
    carr.addEventListener('focusin', () => clearInterval(t));
    reinicia();
    // lunario: idioma elegido
    const fl = $('#lunario-form');
    fl.addEventListener('submit', e => { e.preventDefault(); anadir(LUNARIO, 1, '2027 · ' + new FormData(fl).get('idioma')); });
  }

  // ---------- CATÁLOGO ----------
  if (PAG === 'libros') {
    const cat = q.get('cat') || '', busca = (q.get('q') || '').trim();
    const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    let lista = L.slice();
    if (cat) lista = lista.filter(l => catSlug(l.c) === cat);
    if (busca) lista = lista.filter(l => norm(l.t + ' ' + l.a + ' ' + l.c + ' ' + l.d.join(' ')).includes(norm(busca)));
    const titulo = busca ? `Resultados para «${esc(busca)}»` : cat ? catNombre(cat) : 'Todos nuestros títulos';
    document.title = (busca ? 'Buscar: ' + busca : cat ? catNombre(cat) : 'Todos los libros') + ' | Editorial Kaicron';
    $('#cat-tit').innerHTML = titulo;
    const hrefCat = s => 'libros.html' + (s ? '?cat=' + s : '');
    const cuenta = s => s ? L.filter(l => catSlug(l.c) === s).length : L.length;
    $('#filtro-cats').innerHTML = [['Todos los libros', '']].concat(CATS).map(([n, s]) => `<li><a href="${hrefCat(s)}"${!busca && cat === s ? ' aria-current="true"' : ''}>${n} <span>${cuenta(s)}</span></a></li>`).join('');
    $('#chips').innerHTML = [['Todos', '']].concat(CATS).map(([n, s]) => `<a href="${hrefCat(s)}"${!busca && cat === s ? ' aria-current="true"' : ''}>${n}</a>`).join('');
    const pintaLista = () => {
      let l = lista.slice();
      if ($('#solo-disp').checked) l = l.filter(x => x.ok);
      const o = $('#orden').value;
      if (o === 'az') l.sort((a, b) => a.t.localeCompare(b.t, 'es'));
      if (o === 'pa') l.sort((a, b) => a.p - b.p);
      if (o === 'pd') l.sort((a, b) => b.p - a.p);
      $('#cat-num').textContent = `${l.length} ${l.length === 1 ? 'libro' : 'libros'}`;
      $('#lista').innerHTML = l.length ? l.map(tarjeta).join('') : '';
      $('#lista-vacia').hidden = !!l.length;
    };
    $('#orden').addEventListener('change', pintaLista);
    $('#solo-disp').addEventListener('change', pintaLista);
    pintaLista();
  }

  // ---------- FICHA ----------
  if (PAG === 'libro') {
    const l = porId(q.get('l')) || porId(HOLMGREN);
    document.title = `${l.t}${l.a ? ', de ' + l.a : ''} | Editorial Kaicron`;
    const otra = l.id === HOLMGREN ? porId(HOLMGREN_OTRA) : l.id === HOLMGREN_OTRA ? porId(HOLMGREN) : null;
    const esLunario = l.id === LUNARIO;
    const fav = favs().includes(l.id);
    $('#migas').innerHTML = `<ol><li><a href="index.html">Inicio</a></li><li><a href="libros.html">Libros</a></li><li><a href="libros.html?cat=${catSlug(l.c)}">${l.c}</a></li><li aria-current="page">${esc(l.t)}</li></ol>`;
    $('#ficha').innerHTML = `
      <div class="ficha-foto">${l.nuevo ? '<span class="etiqueta">Novedad</span>' : ''}<img src="img/${l.img}.webp" alt="Portada de ${esc(l.t)}"></div>
      <div class="ficha-info">
        <h1>${esc(l.t)}</h1>
        <p class="autor">${l.a ? `de <a href="libros.html?q=${encodeURIComponent(l.a.split(' y ')[0])}">${esc(l.a)}</a>` : esc(l.c)}</p>
        <div class="precio">${eur(l.p)}</div>
        <p class="iva">IVA incluido. Gastos de envío según destino.</p>
        <p class="disponible${l.ok ? '' : ' no'}">${l.ok ? 'Disponible' : 'No disponible ahora mismo'}</p>
        ${otra ? `<a class="otra-edicion" href="libro.html?l=${otra.id}"><img src="img/${otra.img}.webp" alt=""><span><small>${l.id === HOLMGREN ? 'También tenemos la edición anterior' : 'Hay una edición revisada de este libro'}</small><b>${esc(otra.t)}</b> · ${eur(otra.p)}</span></a>` : ''}
        <form id="form-comprar">
          ${esLunario ? `
          <fieldset class="variante"><legend>Año</legend><div class="opciones">${['2027', '2026', '2025', '2024'].map((a, k) => `<label><input type="radio" name="anio" value="${a}"${k ? '' : ' checked'}><span>${a}</span></label>`).join('')}</div></fieldset>
          <fieldset class="variante"><legend>Idioma</legend><div class="opciones">${['Castellano', 'Catalán', 'Francés'].map((a, k) => `<label><input type="radio" name="idioma" value="${a}"${k ? '' : ' checked'}><span>${a}</span></label>`).join('')}</div></fieldset>` : ''}
          <div class="comprar">
            <div class="cantidad"><button type="button" data-paso="-1" aria-label="Quitar uno">−</button><label class="sr" for="cant">Cantidad</label><input id="cant" type="number" min="1" max="99" value="1" inputmode="numeric"><button type="button" data-paso="1" aria-label="Añadir uno">+</button></div>
            <button class="btn" type="submit"${l.ok ? '' : ' disabled'}>${I.cesta}${l.ok ? 'Añadir a la cesta' : 'No disponible'}</button>
          </div>
        </form>
        <button class="btn-fav" type="button" data-fav="${l.id}" aria-pressed="${fav}">${I.corazon}Guardar en favoritos</button>
        <ul class="garantias">
          <li>${I.camion}<span>Enviamos con Correos y DHL a la dirección que nos digas.</span></li>
          <li>${I.candado}<span>Pago seguro con tarjeta a través de Redsys.</span></li>
          <li>${I.vuelta}<span>Tienes 15 días para devolverlo.</span></li>
          <li>${I.tel}<span>¿Dudas con el libro? Llámanos al <a href="tel:+34643710661">643 710 661</a>.</span></li>
        </ul>
      </div>`;
    $('#desc').innerHTML = l.d.map(p => `<p>${esc(p)}</p>`).join('') || '<p>Pronto añadiremos la descripción de este libro.</p>';
    $('#detalles').innerHTML = [
      ['Autor', l.a], ['Editorial', 'Kaicron'], ['Categoría', `<a class="enlace" href="libros.html?cat=${catSlug(l.c)}">${l.c}</a>`],
      ['Edición', l.id === HOLMGREN ? 'Edición revisada' : ''], ['Idiomas', esLunario ? 'Castellano, catalán y francés' : ''],
    ].filter(x => x[1]).map(([k, v]) => `<div><dt>${k}</dt><dd>${k === 'Categoría' ? v : esc(v)}</dd></div>`).join('');
    const rel = L.filter(x => x.c === l.c && x.id !== l.id && x.ok).slice(0, 4);
    $('#rel-tit').textContent = `Más libros de ${l.c}`;
    $('#rel-ver').href = 'libros.html?cat=' + catSlug(l.c);
    pinta('#relacionados', rel.map(x => x.id));
    const cant = $('#cant');
    $$('[data-paso]').forEach(b => b.addEventListener('click', () => { cant.value = Math.max(1, Math.min(99, (+cant.value || 1) + +b.dataset.paso)); }));
    $('#form-comprar').addEventListener('submit', e => {
      e.preventDefault(); if (!l.ok) return;
      const f = new FormData(e.target);
      anadir(l.id, Math.max(1, +cant.value || 1), esLunario ? `${f.get('anio')} · ${f.get('idioma')}` : '');
    });
  }

  // ---------- CESTA ----------
  if (PAG === 'cesta') {
    // primera visita sin nada: dejamos dos libros para que se vea la cesta llena
    if (localStorage.getItem(CLAVE) === null) guardar([{ id: HOLMGREN, v: '', n: 1 }, { id: LUNARIO, v: '2027 · Castellano', n: 1 }]);
    const pintaCesta = () => {
      const c = leer();
      $('#cesta-vacia').hidden = !!c.length;
      $('#cesta-llena').hidden = !c.length;
      $('#cesta-tit').textContent = `Tu cesta (${unidades(c)} ${unidades(c) === 1 ? 'libro' : 'libros'})`;
      $('#lineas').innerHTML = c.map((x, k) => {
        const l = porId(x.id);
        return `<div class="linea-cesta">
          <a href="libro.html?l=${l.id}" tabindex="-1" aria-hidden="true"><img src="img/${l.img}.webp" alt=""></a>
          <div><h2><a href="libro.html?l=${l.id}">${esc(l.t)}</a></h2><p class="meta">${esc(l.a || l.c)}${x.v ? ' · ' + esc(x.v) : ''}</p>
            <div class="controles"><div class="cantidad"><button type="button" data-k="${k}" data-d="-1" aria-label="Quitar uno de ${esc(l.t)}">−</button><input type="number" min="1" max="99" value="${x.n}" data-k="${k}" aria-label="Cantidad de ${esc(l.t)}"><button type="button" data-k="${k}" data-d="1" aria-label="Añadir uno de ${esc(l.t)}">+</button></div>
            <button class="quitar" type="button" data-quitar="${k}">Quitar</button></div></div>
          <div class="total-linea">${eur(l.p * x.n)}${x.n > 1 ? `<span class="unidad">${eur(l.p)} / ud.</span>` : ''}</div>
        </div>`;
      }).join('');
      $('#r-sub').textContent = eur(subtotal(c));
      $('#barra-tot').textContent = eur(subtotal(c));
      $('#barra-pagar').hidden = !c.length;
      $('#r-total').textContent = eur(subtotal(c));
      const ya = new Set(c.map(x => x.id)), cat0 = c.length ? porId(c[0].id).c : 'Permacultura';
      pinta('#completa', L.filter(x => x.ok && x.c === cat0 && !ya.has(x.id) && x.id !== HOLMGREN_OTRA && x.id !== LUNARIO).slice(0, 4).map(x => x.id));
    };
    $('#lineas').addEventListener('click', e => {
      const c = leer(), b = e.target.closest('button'); if (!b) return;
      if (b.dataset.quitar !== undefined) { c.splice(+b.dataset.quitar, 1); guardar(c); pintaCesta(); $('#cesta-tit').focus(); return; }
      if (b.dataset.d) { const x = c[+b.dataset.k]; x.n = Math.max(1, Math.min(99, x.n + +b.dataset.d)); guardar(c); pintaCesta(); $(`[data-k="${b.dataset.k}"][data-d="${b.dataset.d}"]`)?.focus(); }
    });
    $('#lineas').addEventListener('change', e => { if (e.target.matches('input')) { const c = leer(); c[+e.target.dataset.k].n = Math.max(1, Math.min(99, +e.target.value || 1)); guardar(c); pintaCesta(); } });
    $('#form-cupon').addEventListener('submit', e => { e.preventDefault(); $('#cupon-msg').textContent = 'Ese código no es válido o ha caducado.'; });
    document.addEventListener('click', e => { if (e.target.closest('[data-anadir]')) setTimeout(pintaCesta, 0); });
    pintaCesta();
  }

  // ---------- COMPRA ----------
  if (PAG === 'compra') {
    let c = leer();
    if (!c.length) { c = [{ id: HOLMGREN, v: '', n: 1 }, { id: LUNARIO, v: '2027 · Castellano', n: 1 }]; guardar(c); }
    const mini = c.map(x => { const l = porId(x.id); return `<li><img src="img/${l.img}.webp" alt=""><span>${esc(l.t)}<small>${x.n} × ${eur(l.p)}${x.v ? ' · ' + esc(x.v) : ''}</small></span><b>${eur(l.p * x.n)}</b></li>`; }).join('');
    $$('.mini-lineas').forEach(u => u.innerHTML = mini);
    $$('.c-sub').forEach(e => e.textContent = eur(subtotal(c)));
    $$('.c-total').forEach(e => e.textContent = eur(subtotal(c)));
    $('#resumen-movil-tot').textContent = eur(subtotal(c));
    $('#btn-pagar').textContent = 'Pagar ' + eur(subtotal(c));
    const emp = $('#quiero-factura');
    emp.addEventListener('change', () => { $('#empresa').hidden = !emp.checked; });
    $('#form-compra').addEventListener('submit', e => {
      e.preventDefault();
      let primero = null;
      $$('#form-compra [required]').forEach(i => {
        const mal = i.type === 'checkbox' ? !i.checked : !i.value.trim() || (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(i.value)) || (i.id === 'cp' && !/^\d{5}$/.test(i.value.trim()));
        i.setAttribute('aria-invalid', mal);
        const err = $('#err-' + i.id); if (err) err.hidden = !mal;
        if (mal && !primero) primero = i;
      });
      if (primero) { primero.focus(); return; }
      $('#dlg-pago').showModal();
    });
    $('#dlg-cerrar').addEventListener('click', () => $('#dlg-pago').close());
  }
})();
