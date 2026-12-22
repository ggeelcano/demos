/* DIANA ÁLBUMES · propuesta de diseño v2 (3-dic-2026). Sin dependencias.
   Sobre la v1 (2-dic), con lo hablado con Roberto el 3-dic:
   - Dos niveles de precio: el público ve el PVP de su web y el fotógrafo con cuenta ve su precio profesional
     (en la muestra, PVP −20 % solo para enseñar cómo funciona).
   - Álbumes digitales: no se compran online. Se configuran igual en el Taller y se piden hablando con ellos.
   - Copias y fotoacabados: aparte, con subida de muchas fotos a la vez y número de copias por foto.
   - Taller en móvil: opciones plegadas una a una, modelos en tira horizontal y barra fija con precio y botón.
   - Se mantiene: el Taller, el mosaico limitado de materiales con «ver todos», el registro básico (facturación en la
     primera compra) y el envío de archivos por FTP o WeTransfer.
   v3 (15-dic-2026), con lo hablado con Raúl (gerente) el 15-dic:
   - Materiales de cerca: al pinchar un material se ve en grande justo debajo (como el zoom de su web) y, tocándolo, a pantalla
     completa con lupa (la foto de «Ver detalle» de su web). También con la lupa de cada material.
   - Imagen y texto para la tapa en los mismos álbumes que hoy lo piden en dianaalbumes.es (JPG, PNG, PDF o PSD).
   - Fotoacabados: plantilla para descargar junto a la subida, y PSD admitido con sus capas. */
(function () {
  'use strict';
  var D = document, CLAVE = 'cesta-dianaalbumes-v2', K_NIVEL = 'dn-nivel', K_CUENTA = 'dn-cuenta', K_FACT = 'dn-facturacion';
  var $ = function (s, r) { return (r || D).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var RAIZ = (D.querySelector('link[href$="assets/tienda.css"]').getAttribute('href') || '').replace('assets/tienda.css', '');
  var MAT = window.DN_MAT || [], PR = window.DN_PRECIOS || { pro: 0.2, copias: {}, p: {} }, LAB = window.DN_LAB || [];
  var movil = window.matchMedia('(max-width: 980px)');
  var TEL = '965 242 694', TEL_H = 'tel:+34965242694';
  var logoPie = $('.foot-brand img'); if (logoPie) logoPie.src = RAIZ + 'assets/f/logo-pie.png';
  /* alto de la cabecera fija y de la cinta de la muestra, para las barras pegajosas */
  function medidas() {
    var ci = $('.gg-demo-cinta'), nv = $('nav'), r = D.documentElement.style;
    r.setProperty('--cinta-h', (ci ? Math.max(0, Math.round(innerHeight - ci.getBoundingClientRect().top)) : 0) + 'px');
    if (nv) r.setProperty('--nav-h', nv.offsetHeight + 'px');
  }
  medidas(); window.addEventListener('resize', medidas); window.addEventListener('load', medidas);

  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } return null; }
  function lsj(k, v) { if (v === undefined) { try { return JSON.parse(ls(k) || 'null'); } catch (e) { return null; } } ls(k, v === null ? null : JSON.stringify(v)); return null; }

  /* ── Precios: PVP para todos, precio profesional con cuenta ── */
  var alRefrescar = [];
  function esPro() { return ls(K_NIVEL) === 'pro'; }
  function eur(v) { return (Math.round(v * 100) / 100).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' €'; }
  function neto(pvp) { return esPro() ? Math.round(pvp * (1 - PR.pro) * 100) / 100 : pvp; }
  /* forma: 'ficha' (bloque grande), 'tarjeta' (listado), 'corto' (barra del móvil) */
  function htmlPrecio(pvp, desde, forma, suf) {
    suf = suf || '';
    if (forma === 'corto') return esPro() ? '<b>' + (desde ? 'Desde ' : '') + eur(neto(pvp)) + suf + '</b><small>tu precio · PVP ' + eur(pvp) + '</small>' : '<b>' + (desde ? 'Desde ' : '') + eur(pvp) + suf + '</b><small>IVA incluido</small>';
    if (forma === 'tarjeta') return esPro() ? '<span class="dn-pr dn-pr--pro"><small>' + (desde ? 'Desde' : 'Tu precio') + '</small> <b>' + eur(neto(pvp)) + suf + '</b> <s>' + eur(pvp) + '</s></span>' : '<span class="dn-pr"><small>' + (desde ? 'Desde' : '') + '</small> <b>' + eur(pvp) + suf + '</b></span>';
    if (esPro()) return '<span class="dn-pr dn-pr--pro"><small>' + (desde ? 'Tu precio profesional, desde' : 'Tu precio profesional') + '</small><b>' + eur(neto(pvp)) + suf + '</b><s>PVP ' + eur(pvp) + suf + '</s></span>';
    return '<span class="dn-pr"><small>' + (desde ? 'Desde' : 'Precio') + '</small><b>' + eur(pvp) + suf + '</b><i>IVA incluido</i></span>' +
      '<span class="dn-pr__pro">¿Fotógrafo profesional? <button type="button" class="dn-ver-precio" data-acceder>Accede</button> y verás tu precio.</span>';
  }
  function htmlConsulta(forma) {
    if (forma === 'tarjeta') return '<span class="dn-pr dn-pr--tel"><small>' + (esPro() ? 'Según tu tabla de precios' : 'Precio a consultar') + '</small></span>';
    if (forma === 'corto') return '<b>Se pide por teléfono</b><small>' + (esPro() ? 'con tu tabla de precios' : 'te damos el precio al llamar') + '</small>';
    return '<span class="dn-pr dn-pr--tel"><small>Álbum digital</small><b>Se pide hablando con nosotros</b><i>' +
      (esPro() ? 'Con la tabla de precios que te enviamos al registrarte.' : 'Te damos el precio por teléfono. Si eres fotógrafo, al registrarte te enviamos la tabla de precios.') + '</i></span>';
  }
  function norm(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/×/g, 'x').replace(/cm/g, '').replace(/[^a-z0-9.,x]/g, '').replace(/,/g, '.'); }
  /* precio PVP de un producto según las opciones elegidas ({índice de opción: valor}) */
  function precioDe(slug, op) {
    var e = PR.p[slug]; if (!e) return null;
    op = op || {};
    var cand = [];
    e.t.forEach(function (r) {
      var ok = true, esp = 0;
      for (var j = 0; j < e.o.length; j++) {
        var v = r[j]; if (!v) continue;
        var s = e.o[j] >= 0 ? op[e.o[j]] : null; if (s == null) continue;
        if (norm(s) !== v) { ok = false; break; } esp++;
      }
      if (ok) cand.push([esp, r[r.length - 1]]);
    });
    var completo = e.o.every(function (i) { return i < 0 || op[i] != null; });
    if (!cand.length) return { v: e.d, desde: true };
    if (completo) { cand.sort(function (a, b) { return b[0] - a[0]; }); return { v: cand[0][1], desde: false }; }
    return { v: Math.min.apply(null, cand.map(function (c) { return c[1]; })), desde: true };
  }
  function labDe(slug) { return LAB.filter(function (x) { return x.slug === slug; })[0] || null; }
  function modoDe(slug) { if (labDe(slug)) return 'lab'; if (PR.p[slug]) return 'online'; return 'consulta'; }

  /* ── apariciones ── */
  var rv = $$('.dn-rv');
  if (rv.length && 'IntersectionObserver' in window && !D.documentElement.classList.contains('quieto')) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('dn-in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('dn-in'); });

  $$('.dn-mat__pista').forEach(function (p) { p.innerHTML += p.innerHTML; });
  var hoy = new Date().getDay();
  $$('[data-dias]').forEach(function (tr) { if (tr.dataset.dias.split(',').indexOf(String(hoy)) >= 0) tr.classList.add('dn-hoy'); });

  var titL = $('[data-listado-titulo]');
  if (titL && !/[?&]q=/.test(location.search)) {
    var ponTit = function () { setTimeout(function () { var on = $('.gg-chip-on'); titL.textContent = on && on.dataset.cat ? on.textContent : 'Todos los modelos'; }, 0); };
    window.addEventListener('hashchange', ponTit); var chs = $('[data-chips]'); if (chs) chs.addEventListener('click', ponTit); ponTit();
  }

  /* ── Precios en los listados ── */
  function pintaTarjetas() {
    $$('.gg-prenda').forEach(function (a) {
      var l = $('a[href*="producto/"]', a), pe = $('.gg-prenda-precio', a); if (!l || !pe) return;
      var slug = (l.getAttribute('href').match(/producto\/([^\/]+)\.html/) || [])[1]; if (!slug) return;
      var c = PR.copias[slug], e = PR.p[slug];
      if (c) pe.innerHTML = htmlPrecio(c, false, 'tarjeta', ' / copia');
      else if (e) pe.innerHTML = htmlPrecio(e.d, true, 'tarjeta');
      else pe.innerHTML = htmlConsulta('tarjeta');
      pe.classList.add('dn-pr-on');
    });
  }
  alRefrescar.push(pintaTarjetas); pintaTarjetas();

  /* ── Carrito ── */
  function leer() { var c = lsj(CLAVE); return Array.isArray(c) ? c : []; }
  function guardar(c) { lsj(CLAVE, c); contador(); }
  function contador() { var n = leer().reduce(function (a, x) { return a + x.cant; }, 0); $$('[data-cesta-n]').forEach(function (el) { el.textContent = n; if (n) el.removeAttribute('hidden'); else el.setAttribute('hidden', ''); }); }
  function anadir(l) {
    var c = leer(), id = l.id || (l.slug + '::' + (l.detalle || ''));
    var ya = l.fijo ? null : c.filter(function (x) { return x.id === id; })[0];
    if (ya) ya.cant = Math.min(99, ya.cant + (l.cant || 1)); else c.push({ id: id, slug: l.slug, nombre: l.nombre, detalle: l.detalle || '', img: l.img, pvp: l.pvp, cant: l.cant || 1, fijo: !!l.fijo });
    guardar(c);
  }
  contador();
  window.DN_ANADIR = anadir; // lo usa cuentos.js

  /* ── Cuenta: acceder, registrarse, mi cuenta ── */
  var PROV = ['A Coruña', 'Araba/Álava', 'Albacete', 'Alicante', 'Almería', 'Asturias', 'Ávila', 'Badajoz', 'Baleares', 'Barcelona', 'Burgos', 'Cáceres', 'Cádiz', 'Cantabria', 'Castellón', 'Ceuta', 'Ciudad Real', 'Córdoba', 'Cuenca', 'Girona', 'Granada', 'Guadalajara', 'Gipuzkoa', 'Huelva', 'Huesca', 'Jaén', 'La Rioja', 'Las Palmas', 'León', 'Lleida', 'Lugo', 'Madrid', 'Málaga', 'Melilla', 'Murcia', 'Navarra', 'Ourense', 'Palencia', 'Pontevedra', 'Salamanca', 'Santa Cruz de Tenerife', 'Segovia', 'Sevilla', 'Soria', 'Tarragona', 'Teruel', 'Toledo', 'Valencia', 'Valladolid', 'Bizkaia', 'Zamora', 'Zaragoza'];
  var provOpts = '<option value="">Elige una opción…</option>' + PROV.map(function (p) { return '<option>' + p + '</option>'; }).join('');
  var capas = {}, ultimoFoco = null;
  function capa(nombre, html, alAbrir) {
    var c = capas[nombre];
    if (!c) {
      c = D.createElement('div'); c.className = 'dn-capa dn-capa--centro'; c.hidden = true; D.body.appendChild(c); capas[nombre] = c;
      c.addEventListener('click', function (e) { if (e.target === c || e.target.closest('[data-cerrar]')) cerrarCapa(c); });
    }
    c.innerHTML = html;
    ultimoFoco = D.activeElement; c.hidden = false; D.body.style.overflow = 'hidden';
    if (alAbrir) alAbrir(c);
    setTimeout(function () { var i = $('form:not([hidden]) input', c) || $('.dn-btn', c); if (i) i.focus(); }, 60);
    return c;
  }
  function cerrarCapa(c) { c.hidden = true; if (!$$('.dn-capa').some(function (x) { return !x.hidden; })) D.body.style.overflow = ''; if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus(); }
  var MUESTRA = '<p class="dn-nota dn-nota--muestra">Muestra de diseño: aquí no se crea ninguna cuenta ni se envían datos.</p>';

  function abrirAcceso(tab) {
    if (esPro()) return abrirCuenta();
    capa('acceso', '<div class="dn-acceso" role="dialog" aria-modal="true" aria-labelledby="dnAccTit">' +
      '<button type="button" class="dn-x" data-cerrar aria-label="Cerrar">&times;</button>' +
      '<span class="dn-eti">Fotógrafos profesionales</span><h3 id="dnAccTit">Accede o regístrate</h3>' +
      '<p>Con tu cuenta ves tu precio profesional en toda la tienda. Al registrarte te enviamos por correo la tabla de precios de los álbumes digitales.</p>' +
      '<div class="dn-pestanas" role="tablist"><button type="button" role="tab" aria-selected="true" data-tab="a">Acceder</button><button type="button" role="tab" aria-selected="false" data-tab="r">Registrarse</button></div>' +
      '<form class="dn-form" data-f="a"><label>Dirección de correo electrónico<input name="email" type="email" required autocomplete="email"></label><label>Contraseña<input type="password" required autocomplete="current-password"></label><button class="dn-btn" type="submit">Acceder</button></form>' +
      '<form class="dn-form" data-f="r" hidden><label>Nombre / Nombre comercio<input name="nombre" required autocomplete="name"></label><label>Teléfono<input name="tel" type="tel" required autocomplete="tel"></label><label>Empresa (Nombre Comercial)<input name="empresa" required autocomplete="organization"></label><label>Provincia<select name="prov" required>' + provOpts + '</select></label><label>Dirección de correo electrónico<input name="email" type="email" required autocomplete="email"></label><label>Contraseña<input type="password" required autocomplete="new-password"></label><button class="dn-btn dn-btn--cobre" type="submit">Registrarse</button><p class="dn-nota">Solo lo básico. Los datos de facturación te los pedimos en tu primera compra.</p></form>' +
      MUESTRA + '</div>', function (c) {
      function tabTo(t) { $$('[data-tab]', c).forEach(function (b) { b.setAttribute('aria-selected', b.dataset.tab === t ? 'true' : 'false'); }); $$('form', c).forEach(function (f) { f.hidden = f.dataset.f !== t; }); }
      $$('[data-tab]', c).forEach(function (b) { b.addEventListener('click', function () { tabTo(b.dataset.tab); }); });
      tabTo(tab || 'a');
      $$('form', c).forEach(function (f) {
        f.addEventListener('submit', function (e) {
          e.preventDefault();
          var d = {}; $$('[name]', f).forEach(function (i) { d[i.name] = i.value.trim(); });
          var antes = lsj(K_CUENTA) || {};
          if (f.dataset.f === 'r') { lsj(K_CUENTA, d); } else { lsj(K_CUENTA, antes.email === d.email ? antes : { email: d.email }); }
          ls(K_NIVEL, 'pro'); refrescar();
          capa('acceso', '<div class="dn-acceso" role="dialog" aria-modal="true" aria-labelledby="dnOkTit"><button type="button" class="dn-x" data-cerrar aria-label="Cerrar">&times;</button>' +
            '<span class="dn-eti">Área profesional</span><h3 id="dnOkTit">' + (f.dataset.f === 'r' ? 'Cuenta creada' : 'Has entrado') + '</h3>' +
            (f.dataset.f === 'r'
              ? '<p>Ya ves tu precio profesional en toda la tienda.</p><p>Te hemos enviado a <b>' + esc(d.email) + '</b> la tabla de precios de los álbumes digitales, que se piden hablando con nosotros.</p><p>Los datos de facturación te los pedimos en tu primera compra.</p>'
              : '<p>Ya ves tu precio profesional en toda la tienda.</p>') +
            '<div class="dn-resumen__btns" style="margin-top:18px"><button type="button" class="dn-btn" data-cerrar>Seguir</button></div>' + MUESTRA + '</div>');
        });
      });
    });
  }
  function abrirCuenta() {
    var u = lsj(K_CUENTA) || {}, f = lsj(K_FACT);
    capa('acceso', '<div class="dn-acceso" role="dialog" aria-modal="true" aria-labelledby="dnCtaTit"><button type="button" class="dn-x" data-cerrar aria-label="Cerrar">&times;</button>' +
      '<span class="dn-eti">Mi cuenta</span><h3 id="dnCtaTit">' + esc(u.empresa || u.nombre || u.email || 'Fotógrafo profesional') + '</h3>' +
      '<dl class="dn-cuenta">' + (u.nombre ? '<dt>Nombre</dt><dd>' + esc(u.nombre) + '</dd>' : '') + (u.email ? '<dt>Correo</dt><dd>' + esc(u.email) + '</dd>' : '') + (u.tel ? '<dt>Teléfono</dt><dd>' + esc(u.tel) + '</dd>' : '') +
      '<dt>Precios</dt><dd>Profesionales</dd><dt>Facturación</dt><dd>' + (f ? esc(f.nombre + ' · ' + f.nif) : 'Se pide en tu primera compra') + '</dd></dl>' +
      '<div class="dn-resumen__btns"><a class="dn-btn dn-btn--claro" href="' + RAIZ + 'cesta.html">Mi pedido</a><button type="button" class="dn-btn" data-salir>Cerrar sesión</button></div>' + MUESTRA + '</div>', function (c) {
      $('[data-salir]', c).addEventListener('click', function () { ls(K_NIVEL, 'pvp'); refrescar(); cerrarCapa(c); });
    });
  }

  /* ── Pedir un álbum digital (no se compra online) ── */
  function abrirConsulta(nombre, img, partes) {
    var u = esPro() ? (lsj(K_CUENTA) || {}) : {};
    capa('consulta', '<div class="dn-acceso dn-consulta" role="dialog" aria-modal="true" aria-labelledby="dnConTit"><button type="button" class="dn-x" data-cerrar aria-label="Cerrar">&times;</button>' +
      '<span class="dn-eti">Álbumes digitales</span><h3 id="dnConTit">Pedir el ' + esc(nombre.replace(/^Álbum (digital )?/, '')) + '</h3>' +
      '<p>Los álbumes digitales se piden hablando con nosotros. Déjanos tus datos y te llamamos para cerrar el pedido' + (esPro() ? ' con tu tabla de precios.' : '. Si eres fotógrafo, regístrate y te enviamos la tabla de precios.') + '</p>' +
      '<div class="dn-consulta__alb"><img src="' + esc(img) + '" alt="" width="72" height="72"><div><b>' + esc(nombre) + '</b><small>' + (partes.length ? esc(partes.join(' · ')) : 'Sin opciones elegidas: lo vemos por teléfono') + '</small></div></div>' +
      '<form class="dn-form"><label>Nombre o estudio<input name="n" required value="' + esc(u.empresa || u.nombre || '') + '"></label><label>Teléfono<input name="t" type="tel" required value="' + esc(u.tel || '') + '"></label><label>Correo electrónico<input name="e" type="email" value="' + esc(u.email || '') + '"></label><label>Comentarios<textarea name="c" rows="3" placeholder="Cuántos álbumes, fecha de entrega, dudas…"></textarea></label>' +
      '<button class="dn-btn dn-btn--cobre" type="submit">Enviar y que me llaméis</button><a class="dn-btn dn-btn--claro" href="' + TEL_H + '">O llama al ' + TEL + '</a></form>' +
      '<p class="dn-nota">Archivos en JPG a 254 ppp, perfil Adobe RGB, por FTP o WeTransfer. <a href="' + RAIZ + 'envio-archivos.html" style="text-decoration:underline">Cómo enviarlos</a></p>' +
      '<p class="dn-nota dn-nota--muestra">Muestra de diseño: el formulario no envía nada.</p></div>', function (c) {
      $('form', c).addEventListener('submit', function (e) {
        e.preventDefault();
        $('form', c).outerHTML = '<div class="dn-ok-caja"><b>Recibido.</b> Te llamamos en horario de oficina para cerrar el pedido: lunes a jueves de 9 a 14 h y de 17 a 19 h, viernes de 9 a 14 h.</div><div class="dn-resumen__btns" style="margin-top:14px"><button type="button" class="dn-btn" data-cerrar>Seguir mirando</button></div>';
      });
    });
  }

  D.addEventListener('click', function (e) {
    var a = e.target.closest('[data-acceder], a[href="#acceder"], a[href="#registro"]');
    if (a) { e.preventDefault(); abrirAcceso(a.getAttribute('href') === '#registro' || a.dataset.acceder === 'r' ? 'r' : 'a'); return; }
    var n = e.target.closest('button[data-nivel]');
    if (n) { ls(K_NIVEL, n.dataset.nivel); refrescar(); }
  });
  D.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    Object.keys(capas).forEach(function (k) { if (!capas[k].hidden) cerrarCapa(capas[k]); });
    if (panel && !panel.hidden) cerrarPanel();
  });

  function pintaCuenta() {
    var pro = esPro();
    D.documentElement.setAttribute('data-dn-nivel', pro ? 'pro' : 'pvp');
    $$('.nav-cta').forEach(function (a) { a.textContent = pro ? 'Mi cuenta' : 'Acceder'; });
    $$('.mm-cta').forEach(function (a) { a.textContent = pro ? 'Mi cuenta (profesional)' : 'Accede o regístrate'; });
    $$('[data-nivel]').forEach(function (b) { b.setAttribute('aria-pressed', (b.dataset.nivel === 'pro') === pro ? 'true' : 'false'); });
  }
  function refrescar() { pintaCuenta(); alRefrescar.forEach(function (f) { f(); }); }
  pintaCuenta();

  /* ── Panel «todos los materiales» ── */
  var panel = null, panelCb = null;
  function familia(n) { return n.split(' ')[0].replace(/^./, function (c) { return c.toUpperCase(); }); }
  function abrirPanel(titulo, ids, elegido, cb) {
    if (!panel) {
      panel = D.createElement('div'); panel.className = 'dn-capa'; panel.hidden = true;
      panel.innerHTML = '<div class="dn-panel" role="dialog" aria-modal="true" aria-labelledby="dnPanTit"><div class="dn-panel__cab" style="position:relative"><span class="dn-eti">Materiales</span><h3 id="dnPanTit"></h3><button type="button" class="dn-x" data-cerrar aria-label="Cerrar">&times;</button><input class="dn-buscar" type="search" placeholder="Busca un material (Becerro, Lino, Lugano…)" aria-label="Buscar material"><div class="dn-familias" data-fam></div></div><div class="dn-panel__cuerpo"><div class="dn-sw" data-lista></div></div><div class="dn-panel__pie"><span data-n></span><button type="button" class="dn-btn" data-cerrar>Listo</button></div></div>';
      D.body.appendChild(panel);
      panel.addEventListener('click', function (e) {
        if (e.target === panel || e.target.closest('[data-cerrar]')) return cerrarPanel();
        var f = e.target.closest('[data-f]'); if (f) { $$('[data-f]', panel).forEach(function (b) { b.setAttribute('aria-pressed', b === f ? 'true' : 'false'); }); filtrar(); return; }
        var z = e.target.closest('[data-zoom]');
        if (z) {
          var vis = $$('[data-swi]:not([hidden]) [data-m]', panel).map(function (b) { return +b.dataset.m; }), ya = $('[data-m][aria-pressed="true"]', panel);
          return abrirZoom(vis, +z.dataset.zoom, function (i) { var b = $('[data-m="' + i + '"]', panel); if (b) b.click(); }, ya ? +ya.dataset.m : null);
        }
        var m = e.target.closest('[data-m]'); if (m) { $$('[data-m]', panel).forEach(function (b) { b.setAttribute('aria-pressed', b === m ? 'true' : 'false'); }); if (panelCb) panelCb(+m.dataset.m); }
      });
      $('.dn-buscar', panel).addEventListener('input', filtrar);
    }
    $('#dnPanTit', panel).textContent = titulo;
    var fams = []; ids.forEach(function (i) { var f = familia(MAT[i].n); if (fams.indexOf(f) < 0) fams.push(f); });
    $('[data-fam]', panel).innerHTML = '<button type="button" data-f="" aria-pressed="true">Todos</button>' + fams.map(function (f) { return '<button type="button" data-f="' + esc(f) + '" aria-pressed="false">' + esc(f) + '</button>'; }).join('');
    $('[data-lista]', panel).innerHTML = ids.map(function (i) { return '<div class="dn-swi" data-swi data-nom="' + esc(MAT[i].n.toLowerCase()) + '" data-fa="' + esc(familia(MAT[i].n)) + '"><button type="button" data-m="' + i + '" aria-pressed="' + (i === elegido) + '"><img src="' + RAIZ + MAT[i].i + '" alt="" loading="lazy" width="140" height="140"><span>' + esc(MAT[i].n) + '</span></button>' + lupaHtml(i) + '</div>'; }).join('');
    $('.dn-buscar', panel).value = '';
    panelCb = cb; filtrar();
    panel.hidden = false; D.body.style.overflow = 'hidden';
    if (!movil.matches) setTimeout(function () { $('.dn-buscar', panel).focus(); }, 60);
  }
  function filtrar() {
    var q = $('.dn-buscar', panel).value.toLowerCase().trim(), f = ($('[data-f][aria-pressed="true"]', panel) || {}).dataset || {}, n = 0;
    $$('[data-swi]', panel).forEach(function (b) { var ok = (!q || b.dataset.nom.indexOf(q) >= 0) && (!f.f || b.dataset.fa === f.f); b.hidden = !ok; if (ok) n++; });
    $('[data-n]', panel).textContent = n + (n === 1 ? ' material' : ' materiales');
  }
  function cerrarPanel() { panel.hidden = true; D.body.style.overflow = ''; }

  /* ── Materiales de cerca (15-dic, Raúl): la foto grande del material, como su «Ver detalle», con lupa ── */
  var LUPA = '<svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.6"/><path d="M12.7 12.7L17.5 17.5M8.5 6.2v4.6M6.2 8.5h4.6"/></svg>';
  var MATPOS = {}; MAT.forEach(function (m, i) { MATPOS[m.i] = i; });
  function grande(i) { return RAIZ + MAT[i].i.replace('assets/m/', 'assets/mz/'); }
  function lupaHtml(i) { return '<button type="button" class="dn-lupa" data-zoom="' + i + '" aria-label="Ver ' + esc(MAT[i].n) + ' de cerca" title="Ver de cerca">' + LUPA + '</button>'; }
  var zoomC = null, zst = { ids: [], pos: 0, cb: null, elegido: null }, zoomFoco = null;
  function cerrarZoom() { zoomC.hidden = true; if (!$$('.dn-capa').some(function (x) { return !x.hidden; })) D.body.style.overflow = ''; if (zoomFoco && zoomFoco.focus) zoomFoco.focus(); }
  function pintaZoom() {
    var i = zst.ids[zst.pos], img = $('[data-zi]', zoomC), f = $('[data-zf]', zoomC), b = $('[data-zelegir]', zoomC);
    f.classList.remove('dn-cerca'); img.style.transformOrigin = '50% 50%';
    $('#dnZoomTit', zoomC).textContent = MAT[i].n;
    $('[data-zn]', zoomC).textContent = zst.ids.length > 1 ? 'Material ' + (zst.pos + 1) + ' de ' + zst.ids.length : 'Material';
    $$('[data-zp]', zoomC).forEach(function (x) { x.hidden = zst.ids.length < 2; });
    img.src = RAIZ + MAT[i].i; img.alt = MAT[i].n;
    var pre = new Image(); pre.onload = function () { if (zst.ids[zst.pos] === i) img.src = pre.src; }; pre.src = grande(i);
    if (zst.ids.length > 1) { var sig = new Image(); sig.src = grande(zst.ids[(zst.pos + 1) % zst.ids.length]); }
    b.hidden = !zst.cb; var ya = i === zst.elegido; b.textContent = ya ? 'Elegido' : 'Elegir este material'; b.disabled = ya;
  }
  function abrirZoom(ids, i, cb, elegido) {
    if (!zoomC) {
      zoomC = D.createElement('div'); zoomC.className = 'dn-capa dn-capa--centro dn-capa--zoom'; zoomC.hidden = true;
      zoomC.innerHTML = '<div class="dn-zoom" role="dialog" aria-modal="true" aria-labelledby="dnZoomTit">' +
        '<div class="dn-zoom__cab"><div><span class="dn-eti" data-zn></span><h3 id="dnZoomTit"></h3></div><button type="button" class="dn-x" data-zcerrar aria-label="Cerrar">&times;</button></div>' +
        '<div class="dn-zoom__foto" data-zf><img alt="" data-zi draggable="false">' +
        '<button type="button" class="dn-zoom__flecha dn-zoom__flecha--ant" data-zp="-1" aria-label="Material anterior">&#8249;</button><button type="button" class="dn-zoom__flecha dn-zoom__flecha--sig" data-zp="1" aria-label="Material siguiente">&#8250;</button></div>' +
        '<div class="dn-zoom__pie"><span class="dn-nota">Toca la foto para acercarla y muévete por ella.</span><button type="button" class="dn-btn dn-btn--cobre" data-zelegir>Elegir este material</button></div></div>';
      D.body.appendChild(zoomC);
      var f = $('[data-zf]', zoomC), img = $('[data-zi]', zoomC), toque = null;
      var origen = function (e) { var r = f.getBoundingClientRect(); img.style.transformOrigin = Math.min(100, Math.max(0, (e.clientX - r.left) / r.width * 100)) + '% ' + Math.min(100, Math.max(0, (e.clientY - r.top) / r.height * 100)) + '%'; };
      var paso = function (d) { zst.pos = (zst.pos + d + zst.ids.length) % zst.ids.length; pintaZoom(); };
      zoomC.addEventListener('click', function (e) {
        if (e.target === zoomC || e.target.closest('[data-zcerrar]')) return cerrarZoom();
        var p = e.target.closest('[data-zp]'); if (p) return paso(+p.dataset.zp);
        if (e.target.closest('[data-zelegir]') && zst.cb) { var i = zst.ids[zst.pos]; zst.cb(i); zst.elegido = i; return cerrarZoom(); }
      });
      f.addEventListener('pointerdown', function (e) { if (e.target.closest('[data-zp]')) return; toque = { x: e.clientX, y: e.clientY, mov: false }; });
      f.addEventListener('pointermove', function (e) {
        if (!f.classList.contains('dn-cerca') || (e.pointerType !== 'mouse' && !toque)) return;
        if (toque && Math.abs(e.clientX - toque.x) + Math.abs(e.clientY - toque.y) > 8) toque.mov = true;
        origen(e);
      });
      f.addEventListener('pointerup', function (e) { var t = toque; toque = null; if (!t || e.target.closest('[data-zp]') || (t.mov && f.classList.contains('dn-cerca'))) return; origen(e); f.classList.toggle('dn-cerca'); });
      f.addEventListener('pointercancel', function () { toque = null; });
      D.addEventListener('keydown', function (e) {
        if (!zoomC || zoomC.hidden) return;
        if (e.key === 'Escape') { e.stopPropagation(); return cerrarZoom(); }
        if (zst.ids.length > 1 && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); paso(e.key === 'ArrowLeft' ? -1 : 1); }
      }, true);
    }
    zst = { ids: ids.length ? ids : [i], pos: 0, cb: cb || null, elegido: elegido == null ? null : elegido };
    zst.pos = Math.max(0, zst.ids.indexOf(i));
    zoomFoco = D.activeElement; pintaZoom();
    zoomC.hidden = false; D.body.style.overflow = 'hidden';
    setTimeout(function () { $('[data-zcerrar]', zoomC).focus(); }, 60);
  }
  /* el mosaico de materiales de la portada también se puede mirar de cerca */
  $$('.dn-mat__pista').forEach(function (pista) {
    var ids = []; $$('.dn-mat__m img', pista).forEach(function (im) { var i = MATPOS[im.getAttribute('src')]; if (i != null && ids.indexOf(i) < 0) ids.push(i); });
    pista.addEventListener('click', function (e) { var m = e.target.closest('.dn-mat__m'); if (!m) return; var i = MATPOS[$('img', m).getAttribute('src')]; if (i != null) abrirZoom(ids, i); });
    $$('.dn-mat__m', pista).forEach(function (m) { m.classList.add('dn-mat__m--zoom'); });
  });

  /* ── Configurador (ficha y Taller). En móvil, cada opción es una fila plegable ── */
  function Config(cont, P, alCambiar) {
    var limpio = cont.cloneNode(false); cont.parentNode.replaceChild(limpio, cont); cont = limpio;
    var st = { mat: {}, op: {}, ori: null, lienzos: P.lienzos ? P.lienzos[0] : null, papel: null };
    var flecha = '<i aria-hidden="true"></i>';
    function cab(t, attr, val) { return '<button type="button" class="dn-grupo__cab" aria-expanded="false"><b>' + esc(t) + '</b><span ' + attr + '>' + val + '</span>' + flecha + '</button>'; }
    var h = '';
    P.mats.forEach(function (g, k) {
      h += '<div class="dn-grupo" data-g="' + k + '">' + cab(g.t, 'data-sel', 'Elige un material') + '<div class="dn-grupo__cuerpo"><div class="dn-sw" data-dest></div>' +
        '<button type="button" class="dn-matg" data-mg hidden><img alt="" data-mg-img><span class="dn-matg__txt"><b data-mg-nom></b><small>Tócalo para verlo aún más de cerca</small></span><span class="dn-matg__lupa" aria-hidden="true">' + LUPA + '</span></button>' +
        (g.ids.length > 12 ? '<button type="button" class="dn-todos" data-todos>Ver los ' + g.ids.length + ' materiales posibles</button>' : '') + '</div></div>';
    });
    P.ops.forEach(function (g, k) {
      h += '<div class="dn-grupo"' + (g.v.length === 1 ? ' data-hecho' : '') + '>' + cab(g.t, 'data-op-sel="' + k + '"', g.v.length === 1 ? esc(g.v[0]) : 'Elige una opción') + '<div class="dn-grupo__cuerpo"><div class="dn-op" data-op="' + k + '">' + g.v.map(function (t) { return '<button type="button" aria-pressed="' + (g.v.length === 1) + '" data-v="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + '</div></div></div>';
      if (g.v.length === 1) st.op[k] = g.v[0];
    });
    if (P.orientaciones.length > 1) h += '<div class="dn-grupo">' + cab('Orientación', 'data-ori-sel', 'Elige una') + '<div class="dn-grupo__cuerpo"><div class="dn-op" data-ori>' + P.orientaciones.map(function (t) { return '<button type="button" aria-pressed="false" data-v="' + esc(t) + '">' + esc(t.charAt(0).toUpperCase() + t.slice(1)) + '</button>'; }).join('') + '</div><p class="dn-nota">Para tamaños diferentes, contacta con Diana Álbumes.</p></div></div>';
    if (P.lienzos) h += '<div class="dn-grupo" data-hecho>' + cab('Lienzos', 'data-lz-sel', String(P.lienzos[0])) + '<div class="dn-grupo__cuerpo"><div class="dn-lienzos"><input type="range" min="' + P.lienzos[0] + '" max="' + P.lienzos[1] + '" step="1" value="' + P.lienzos[0] + '" aria-label="Número de lienzos" data-lz><output data-lz-v>' + P.lienzos[0] + '</output></div><p class="dn-nota">De ' + P.lienzos[0] + ' a ' + P.lienzos[1] + ' lienzos.</p></div></div>';
    var TP = (window.DN_TAPA || {})[P.slug] || 0;
    if (TP & 1) h += '<div class="dn-grupo" data-hecho>' + cab('Imagen para la tapa', 'data-ti-sel', 'Opcional') + '<div class="dn-grupo__cuerpo"><div class="dn-tapa">' +
      '<label class="dn-tapa__sube" data-ti-sube><input type="file" accept="image/jpeg,image/png,image/gif,image/tiff,application/pdf,.jpg,.jpeg,.png,.gif,.tif,.tiff,.pdf,.psd" data-ti hidden><span class="dn-btn dn-btn--claro">Subir la imagen</span></label>' +
      '<div class="dn-tapa__ver" data-ti-ver hidden><span class="dn-tapa__mini"><img alt="" data-ti-img hidden><span class="dn-foto__ext" data-ti-ext></span></span><b data-ti-nom></b><button type="button" class="dn-quitar" data-ti-x>Quitar</button></div></div>' +
      '<p class="dn-nota">La foto que va en la tapa. JPG, PNG, PDF o PSD. Si aún no la tienes, la mandas después con los archivos del pedido.</p></div></div>';
    if (TP & 2) h += '<div class="dn-grupo" data-hecho>' + cab('Texto para la tapa', 'data-tt-sel', 'Opcional') + '<div class="dn-grupo__cuerpo"><input class="dn-tapa__txt" type="text" maxlength="60" placeholder="Por ejemplo: Ana y Jon · 12.09.2026" aria-label="Texto para la tapa" data-tt><p class="dn-nota">El texto que llevará la tapa, tal cual lo escribas.</p></div></div>';
    if (P.papeles.length) h += '<div class="dn-grupo">' + cab('Papel', 'data-pap-sel', 'Elige el papel') + '<div class="dn-grupo__cuerpo"><div class="dn-op" data-pap>' + P.papeles.map(function (t) { return '<button type="button" aria-pressed="false" data-v="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + '</div></div></div>';
    cont.innerHTML = h;
    var gs = $$('.dn-grupo', cont);

    function abre(g, mover) {
      gs.forEach(function (x) { $('.dn-grupo__cab', x).setAttribute('aria-expanded', x === g ? 'true' : 'false'); });
      if (g && mover && movil.matches) setTimeout(function () {
        var r = g.getBoundingClientRect(), arriba = (($('nav') || {}).offsetHeight || 60) + 8;
        if (r.top < arriba || r.top > innerHeight * 0.55) window.scrollBy({ top: r.top - arriba, behavior: 'smooth' });
      }, 40);
    }
    function siguiente(g) { if (!movil.matches) return; var i = gs.indexOf(g); abre(gs.slice(i + 1).filter(function (x) { return !x.hasAttribute('data-hecho'); })[0] || null, true); }
    abre(gs.filter(function (x) { return !x.hasAttribute('data-hecho'); })[0] || null, false);

    function pintaSw(k) {
      var g = P.mats[k], box = $('[data-g="' + k + '"]', cont), sel = st.mat[k];
      var vis = g.ids.slice(0, 12); if (sel != null && vis.indexOf(sel) < 0) vis = [sel].concat(vis.slice(0, 11));
      $('[data-dest]', box).innerHTML = vis.map(function (i) { return '<div class="dn-swi"><button type="button" data-m="' + i + '" aria-pressed="' + (i === sel) + '" title="' + esc(MAT[i].n) + '" aria-label="' + esc(MAT[i].n) + '"><img src="' + RAIZ + MAT[i].i + '" alt="" loading="lazy" width="120" height="120"></button>' + lupaHtml(i) + '</div>'; }).join('');
      $('[data-sel]', box).textContent = sel != null ? MAT[sel].n : 'Elige un material';
      var mg = $('[data-mg]', box); mg.hidden = sel == null;
      if (sel != null && mg.dataset.m !== String(sel)) {
        var mi = $('[data-mg-img]', box), ch = new Image(); mg.dataset.m = sel; mi.src = RAIZ + MAT[sel].i;
        ch.onload = function () { if (mg.dataset.m === String(sel)) mi.src = ch.src; }; ch.src = grande(sel);
        $('[data-mg-nom]', box).textContent = MAT[sel].n; mg.setAttribute('aria-label', 'Ver ' + MAT[sel].n + ' de cerca');
      }
      if (sel != null) box.setAttribute('data-hecho', '');
    }
    P.mats.forEach(function (g, k) { pintaSw(k); });
    cont.addEventListener('click', function (e) {
      var c = e.target.closest('.dn-grupo__cab'), b, g;
      if (c) { g = c.parentNode; return abre(c.getAttribute('aria-expanded') === 'true' ? null : g, true); }
      var mgb = e.target.closest('[data-mg]');
      if (mgb) { var kg = +mgb.closest('[data-g]').dataset.g; return abrirZoom(P.mats[kg].ids, st.mat[kg], function (i) { st.mat[kg] = i; pintaSw(kg); cambio(); }, st.mat[kg]); }
      var z = e.target.closest('[data-zoom]');
      if (z) { var kz = +z.closest('[data-g]').dataset.g; return abrirZoom(P.mats[kz].ids, +z.dataset.zoom, function (i) { st.mat[kz] = i; pintaSw(kz); cambio(); }, st.mat[kz]); }
      if (e.target.closest('[data-ti-x]')) { st.tapaImg = null; var ti = $('[data-ti]', cont); ti.value = ''; pintaTapa(null); return cambio(); }
      var m = e.target.closest('[data-m]');
      if (m) { var k = +m.closest('[data-g]').dataset.g; st.mat[k] = +m.dataset.m; pintaSw(k); return cambio(); }
      var t = e.target.closest('[data-todos]');
      if (t) { var kk = +t.closest('[data-g]').dataset.g; return abrirPanel(P.mats[kk].t + ' · ' + P.nombre, P.mats[kk].ids, st.mat[kk], function (i) { st.mat[kk] = i; pintaSw(kk); cambio(); }); }
      if ((b = e.target.closest('[data-op] button'))) { var ko = +b.parentNode.dataset.op; st.op[ko] = b.dataset.v; marca(b); $('[data-op-sel="' + ko + '"]', cont).textContent = st.op[ko]; return hecho(b); }
      if ((b = e.target.closest('[data-ori] button'))) { st.ori = b.dataset.v; marca(b); $('[data-ori-sel]', cont).textContent = b.textContent; return hecho(b); }
      if ((b = e.target.closest('[data-pap] button'))) { st.papel = b.dataset.v; marca(b); $('[data-pap-sel]', cont).textContent = st.papel; return hecho(b); }
    });
    function pintaTapa(file) {
      var ver = $('[data-ti-ver]', cont), im = $('[data-ti-img]', cont), ex = $('[data-ti-ext]', cont), sel = $('[data-ti-sel]', cont);
      if (im.dataset.url) { URL.revokeObjectURL(im.dataset.url); im.dataset.url = ''; }
      $('[data-ti-sube]', cont).hidden = !!file; ver.hidden = !file; sel.textContent = file ? file.name : 'Opcional';
      if (!file) return;
      $('[data-ti-nom]', cont).textContent = file.name;
      var foto = /^image\/(jpeg|png|gif|webp)$/.test(file.type);
      im.hidden = !foto; ex.hidden = foto; ex.textContent = (file.name.split('.').pop() || '').toUpperCase().slice(0, 4);
      if (foto) { im.dataset.url = URL.createObjectURL(file); im.src = im.dataset.url; }
    }
    var ti = $('[data-ti]', cont);
    if (ti) ti.addEventListener('change', function () { var file = ti.files && ti.files[0]; if (!file) return; st.tapaImg = file.name; pintaTapa(file); cambio(); });
    var tt = $('[data-tt]', cont);
    if (tt) tt.addEventListener('input', function () { st.tapaTxt = tt.value.trim(); $('[data-tt-sel]', cont).textContent = st.tapaTxt ? '«' + st.tapaTxt + '»' : 'Opcional'; cambio(); });
    var lz = $('[data-lz]', cont);
    if (lz) lz.addEventListener('input', function () { st.lienzos = +lz.value; $('[data-lz-v]', cont).textContent = lz.value; $('[data-lz-sel]', cont).textContent = lz.value; cambio(); });
    function marca(b) { $$('button', b.parentNode).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); }
    function hecho(b) { var g = b.closest('.dn-grupo'); g.setAttribute('data-hecho', ''); cambio(); siguiente(g); }
    function cambio() { if (alCambiar) alCambiar(api); }
    var api = {
      st: st, P: P,
      precio: function () { return precioDe(P.slug, st.op); },
      partes: function () {
        var p = [];
        P.mats.forEach(function (g, k) { if (st.mat[k] != null) p.push((P.mats.length > 1 ? g.t + ': ' : '') + MAT[st.mat[k]].n); });
        P.ops.forEach(function (g, k) { if (st.op[k] != null) p.push(g.t.replace(' (cm)', '') + ': ' + st.op[k]); });
        if (st.ori) p.push(st.ori);
        if (P.lienzos) p.push(st.lienzos + ' lienzos'); if (st.papel) p.push('papel ' + st.papel.toLowerCase());
        if (st.tapaImg) p.push('imagen para la tapa: ' + st.tapaImg); if (st.tapaTxt) p.push('texto para la tapa: «' + st.tapaTxt + '»');
        return p;
      },
      falta: function () {
        for (var k = 0; k < P.mats.length; k++) if (st.mat[k] == null) return 'Elige ' + (P.mats.length > 1 ? 'el ' + P.mats[k].t.toLowerCase() : 'el material') + '.';
        for (var j = 0; j < P.ops.length; j++) if (st.op[j] == null) return 'Elige: ' + P.ops[j].t.replace(' (cm)', '').toLowerCase() + '.';
        if (P.orientaciones.length > 1 && !st.ori) return 'Elige la orientación.';
        if (P.papeles.length && !st.papel) return 'Elige el papel.';
        return '';
      },
      abrirFalta: function () { var g = gs.filter(function (x) { return !x.hasAttribute('data-hecho'); })[0]; if (g) { abre(g, false); var r = g.getBoundingClientRect(); window.scrollBy({ top: r.top - ((($('nav') || {}).offsetHeight || 60) + 12), behavior: 'smooth' }); } },
      resumen: function () {
        var r = [];
        P.mats.forEach(function (g, k) { r.push([P.mats.length > 1 ? g.t : 'Material', st.mat[k] != null ? MAT[st.mat[k]].n : '·']); });
        P.ops.forEach(function (g, k) { r.push([g.t.replace(' (cm)', ''), st.op[k] != null ? st.op[k] : '·']); });
        if (P.orientaciones.length > 1) r.push(['Orientación', st.ori || '·']);
        if (P.lienzos) r.push(['Lienzos', String(st.lienzos)]);
        if (P.papeles.length) r.push(['Papel', st.papel || '·']);
        if (TP & 1) r.push(['Imagen tapa', st.tapaImg || 'Sin subir']);
        if (TP & 2) r.push(['Texto tapa', st.tapaTxt ? '«' + st.tapaTxt + '»' : '·']);
        return r;
      }
    };
    return api;
  }
  window.DN_CONFIG = Config;

  /* ── Laboratorio: copias y fotoacabados con muchas fotos a la vez ── */
  function Lab(cont) {
    var fijo = cont.dataset.dnLab || '', enFicha = !!fijo;
    var copias = LAB.filter(function (x) { return x.k === 'copias'; }), fotoac = LAB.filter(function (x) { return x.k === 'fotoacabados'; });
    var hash = (location.hash || '').replace('#', '');
    var prod = labDe(fijo) || labDe(hash) || (hash === 'fotoacabados' ? fotoac[0] : copias[0]);
    var st = { prod: prod, tam: null, papel: null, def: 1 };
    var fotos = [], sig = 1;
    cont.innerHTML =
      '<div class="dn-lab__que">' +
      (enFicha ? '' : '<div class="dn-lab__tipos" role="tablist"><button type="button" data-tipo="copias">Copias</button><button type="button" data-tipo="fotoacabados">Fotoacabados</button></div><div class="dn-lab__prods" data-prods></div>') +
      '<div class="dn-lab__ops" data-ops></div></div>' +
      '<div class="dn-lab__zona" data-zona><svg viewBox="0 0 40 40" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="5" y="9" width="30" height="24" rx="2"/><circle cx="14" cy="17" r="3"/><path d="M5 29l9-8 7 6 5-4 9 7"/></svg>' +
      '<b>Arrastra aquí tus fotos</b><span>o</span><button type="button" class="dn-btn dn-btn--claro" data-examinar>Examinar…</button>' +
      '<small data-zona-txt></small>' +
      '<input type="file" multiple accept="image/jpeg,image/png,image/tiff,image/webp,.psd" hidden data-input></div>' +
      '<div class="dn-lab__barra" data-barra hidden><span class="dn-lab__n" data-cuenta></span>' +
      '<div class="dn-lab__todas"><span data-apl-txt><span class="dn-largo">Copias de cada foto</span><span class="dn-corto">Copias</span></span><div class="dn-cant-c"><button type="button" data-d="-1" aria-label="Menos">−</button><span data-def>1</span><button type="button" data-d="1" aria-label="Más">+</button></div><button type="button" class="dn-lab__apl" data-aplicar>Aplicar a todas</button></div>' +
      '<div class="dn-lab__acc"><button type="button" class="dn-quitar" data-ninguna hidden>Quitar selección</button><button type="button" class="dn-quitar" data-vaciar>Quitar todas</button></div>' +
      '<p class="dn-nota" style="flex-basis:100%;margin:0">Toca una foto para elegirla; así das otro número de copias solo a las elegidas.</p></div>' +
      '<ul class="dn-lab__fotos" data-fotos></ul>' +
      '<div class="dn-lab__pie" data-pie><div class="dn-lab__tot"><b data-tot></b><span data-tot-p></span></div><button type="button" class="dn-btn dn-btn--cobre" data-lab-anadir><span class="dn-largo">Añadir al pedido</span><span class="dn-corto">Añadir</span></button><p class="dn-falta" data-lab-falta aria-live="polite"></p></div>' +
      '<p class="dn-nota dn-nota--muestra">Muestra: las fotos no salen de tu ordenador. En la tienda se irían subiendo a vuestro servidor mientras eliges las copias.</p>';
    var lista = $('[data-fotos]', cont), input = $('[data-input]', cont), zona = $('[data-zona]', cont);

    function unidad() {
      if (st.prod.k === 'copias') return PR.copias[st.prod.slug] || null;
      if (!st.tam) return null; var p = precioDe(st.prod.slug, { 0: st.tam }); return p ? p.v : null;
    }
    function pintaQue() {
      $$('[data-tipo]', cont).forEach(function (b) { b.setAttribute('aria-selected', b.dataset.tipo === st.prod.k ? 'true' : 'false'); });
      var prods = $('[data-prods]', cont);
      if (prods) {
        prods.hidden = st.prod.k !== 'fotoacabados';
        prods.innerHTML = fotoac.map(function (p) { return '<button type="button" data-prod="' + p.slug + '" aria-pressed="' + (p === st.prod) + '"><img src="' + RAIZ + p.img + '" alt="" width="120" height="120" loading="lazy"><span>' + esc(p.nombre) + '</span></button>'; }).join('');
      }
      var h = '';
      if (st.prod.k === 'copias') {
        h += '<div class="dn-grupo dn-grupo--abierto"><div class="dn-lab__cab"><b>Tamaño</b><span>' + esc(st.prod.nombre.replace('Copias ', '')) + ' cm</span></div><div class="dn-op dn-op--precio">' + copias.map(function (p) {
          return '<button type="button" data-prod="' + p.slug + '" aria-pressed="' + (p === st.prod) + '">' + esc(p.nombre.replace('Copias ', '')) + '<small>' + eur(neto(PR.copias[p.slug])) + '</small></button>';
        }).join('') + '</div></div>';
        h += '<div class="dn-grupo dn-grupo--abierto"><div class="dn-lab__cab"><b>Papel</b><span>' + (st.papel ? esc(st.papel) : 'Elige el papel') + '</span></div><div class="dn-op">' + ['Seda lustre', 'Silk (mil puntos)'].map(function (t) { return '<button type="button" data-papel="' + t + '" aria-pressed="' + (st.papel === t) + '">' + t + '</button>'; }).join('') + '</div></div>';
      } else {
        h += '<div class="dn-grupo dn-grupo--abierto"><div class="dn-lab__cab"><b>Tamaño</b><span>' + (st.tam ? esc(st.tam) + ' cm' : 'Elige el tamaño') + '</span></div><div class="dn-op dn-op--precio">' + st.prod.tamanos.map(function (t) {
          var p = precioDe(st.prod.slug, { 0: t });
          return '<button type="button" data-tam="' + esc(t) + '" aria-pressed="' + (st.tam === t) + '">' + esc(t) + (p ? '<small>' + eur(neto(p.v)) + '</small>' : '') + '</button>';
        }).join('') + '</div></div>';
        h += '<div class="dn-lab__plantilla">' + (st.prod.plantilla ? '<a class="dn-btn dn-btn--claro" href="' + esc(st.prod.plantilla) + '" download>Descargar la plantilla</a><p class="dn-nota">Monta la foto en la plantilla y súbela aquí en <b>PSD, con sus capas</b>, o en JPG.</p>' : '<p class="dn-nota">Se admiten <b>PSD con sus capas</b>, TIFF y JPG.</p>') + '</div>';
      }
      $('[data-zona-txt]', cont).textContent = st.prod.k === 'copias' ? 'Puedes elegir todas las fotos del pedido de una vez (100, 150 o las que sean). JPG a 254 ppp, perfil Adobe RGB.' : 'JPG, TIFF o PSD. Los PSD se suben tal cual, con sus capas, sin pasar por WeTransfer.';
      $('[data-ops]', cont).innerHTML = h;
      if (!enFicha) { var tit = $('[data-lab-tit]'); if (tit) tit.textContent = st.prod.k === 'copias' ? 'Copias' : st.prod.nombre; }
      totales();
    }
    function totales() {
      var n = fotos.length, c = fotos.reduce(function (a, f) { return a + f.cant; }, 0), sel = fotos.filter(function (f) { return f.sel; }).length, u = unidad();
      $('[data-barra]', cont).hidden = !n;
      $('[data-cuenta]', cont).innerHTML = '<b>' + n + '</b> ' + (n === 1 ? 'foto' : 'fotos') + (sel ? ' · <b>' + sel + '</b> ' + (sel === 1 ? 'elegida' : 'elegidas') : '');
      $('[data-aplicar]', cont).innerHTML = '<span class="dn-largo">' + (sel ? 'Aplicar a ' + (sel === 1 ? 'la elegida' : 'las ' + sel + ' elegidas') : 'Aplicar a todas') + '</span><span class="dn-corto">' + (sel ? 'Aplicar a ' + sel : 'Aplicar a todas') + '</span>';
      $('[data-barra]', cont).classList.toggle('dn-con-sel', !!sel);
      $('[data-ninguna]', cont).hidden = !sel;
      var un = st.prod.k === 'copias' ? (c === 1 ? 'copia' : 'copias') : (c === 1 ? 'pieza' : 'piezas');
      $('[data-tot]', cont).textContent = n ? n + (n === 1 ? ' foto · ' : ' fotos · ') + c + ' ' + un : (st.prod.k === 'copias' ? 'Sube tus fotos' : 'Elige el tamaño y sube tus fotos');
      $('[data-tot-p]', cont).innerHTML = u ? (n ? eur(neto(u * c)) + (esPro() ? ' <small>tu precio · PVP ' + eur(u * c) + '</small>' : ' <small>IVA incluido</small>') : eur(neto(u)) + ' <small>por ' + (st.prod.k === 'copias' ? 'copia' : 'pieza') + (esPro() ? ', tu precio' : ', IVA incluido') + '</small>') : '';
      $('[data-pie]', cont).classList.toggle('dn-lab__pie--lleno', !!n);
    }
    function fila(f) {
      var ext = (f.nom.split('.').pop() || '').toUpperCase().slice(0, 4);
      return '<li class="dn-foto' + (f.sel ? ' dn-foto--sel' : '') + '" data-i="' + f.id + '"><button type="button" class="dn-foto__img" data-selec aria-pressed="' + f.sel + '" aria-label="Elegir ' + esc(f.nom) + '">' + (f.url ? '<img src="' + f.url + '" alt="">' : '<img alt="" hidden><span class="dn-foto__ext">' + esc(ext) + '</span>') + '</button>' +
        '<span class="dn-foto__nom" title="' + esc(f.nom) + '">' + esc(f.nom) + '</span>' +
        '<div class="dn-foto__cant"><button type="button" data-fq="-1" aria-label="Una copia menos">−</button><input type="number" min="1" max="99" value="' + f.cant + '" inputmode="numeric" aria-label="Copias de ' + esc(f.nom) + '" data-fv><button type="button" data-fq="1" aria-label="Una copia más">+</button></div>' +
        '<button type="button" class="dn-foto__x" data-fx aria-label="Quitar ' + esc(f.nom) + '">&times;</button></li>';
    }
    /* miniaturas de una en una para no llenar la memoria del móvil con 150 fotos a tamaño real */
    var cola = [], ocupado = false;
    function sigue() {
      var f = cola.shift(); if (!f) { ocupado = false; return; } ocupado = true;
      if (fotos.indexOf(f) < 0 || !window.createImageBitmap || !/^image\/(jpeg|png|webp|gif|bmp)$/.test(f.file.type)) return setTimeout(sigue, 0);
      var hecho = function (bm) {
        var lado = 240, r = Math.min(1, lado / Math.max(bm.width, bm.height)), w = Math.max(1, Math.round(bm.width * r)), h = Math.max(1, Math.round(bm.height * r));
        var cv = D.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').drawImage(bm, 0, 0, w, h); if (bm.close) bm.close();
        cv.toBlob(function (b) {
          if (b && fotos.indexOf(f) >= 0) { f.url = URL.createObjectURL(b); var li = $('[data-i="' + f.id + '"]', lista); if (li) { var im = $('img', li); im.src = f.url; im.hidden = false; var x = $('.dn-foto__ext', li); if (x) x.remove(); } }
          sigue();
        }, 'image/jpeg', 0.78);
      };
      createImageBitmap(f.file, { resizeWidth: 240, resizeQuality: 'medium' }).then(hecho, function () { return createImageBitmap(f.file).then(hecho); }).catch(function () { sigue(); });
    }
    function meter(files) {
      var nuevas = [], rep = 0;
      Array.prototype.forEach.call(files, function (file) {
        if (!/^image\//.test(file.type) && !/\.(psd|tif|tiff|jpe?g)$/i.test(file.name)) return;
        if (fotos.some(function (x) { return x.nom === file.name && x.file.size === file.size; })) { rep++; return; }
        var f = { id: sig++, file: file, nom: file.name, cant: st.def, sel: false, url: null }; fotos.push(f); nuevas.push(f);
      });
      if (nuevas.length) {
        var frag = D.createElement('template'); frag.innerHTML = nuevas.map(fila).join(''); lista.appendChild(frag.content);
        nuevas.forEach(function (f) { cola.push(f); }); if (!ocupado) sigue();
      }
      $('[data-lab-falta]', cont).textContent = rep ? (rep === 1 ? 'Una foto ya estaba y no se ha repetido.' : rep + ' fotos ya estaban y no se han repetido.') : '';
      totales();
    }
    function quitar(f) { var i = fotos.indexOf(f); if (i < 0) return; fotos.splice(i, 1); if (f.url) URL.revokeObjectURL(f.url); var li = $('[data-i="' + f.id + '"]', lista); if (li) li.remove(); }
    function porId(li) { var id = +li.dataset.i; return fotos.filter(function (f) { return f.id === id; })[0]; }

    cont.addEventListener('click', function (e) {
      var b;
      if ((b = e.target.closest('[data-tipo]'))) { st.prod = b.dataset.tipo === 'copias' ? copias[0] : fotoac[0]; st.tam = null; return pintaQue(); }
      if ((b = e.target.closest('[data-prod]'))) { var p = labDe(b.dataset.prod); if (p.k !== st.prod.k) st.tam = null; if (p.k === 'fotoacabados' && p !== st.prod) st.tam = null; st.prod = p; if (p.tamanos && p.tamanos.length === 1) st.tam = p.tamanos[0]; $('[data-lab-falta]', cont).textContent = ''; return pintaQue(); }
      if ((b = e.target.closest('[data-papel]'))) { st.papel = b.dataset.papel; $('[data-lab-falta]', cont).textContent = ''; return pintaQue(); }
      if ((b = e.target.closest('[data-tam]'))) { st.tam = b.dataset.tam; $('[data-lab-falta]', cont).textContent = ''; return pintaQue(); }
      if (e.target.closest('[data-examinar]')) return input.click();
      if ((b = e.target.closest('[data-d]'))) { st.def = Math.max(1, Math.min(99, st.def + (+b.dataset.d))); $('[data-def]', cont).textContent = st.def; return; }
      if (e.target.closest('[data-aplicar]')) {
        var sel = fotos.filter(function (f) { return f.sel; }), dest = sel.length ? sel : fotos;
        dest.forEach(function (f) { f.cant = st.def; var i = $('[data-i="' + f.id + '"] [data-fv]', lista); if (i) i.value = st.def; });
        if (sel.length) sel.forEach(function (f) { f.sel = false; var li = $('[data-i="' + f.id + '"]', lista); li.classList.remove('dn-foto--sel'); $('[data-selec]', li).setAttribute('aria-pressed', 'false'); });
        return totales();
      }
      if (e.target.closest('[data-ninguna]')) { fotos.forEach(function (f) { if (f.sel) { f.sel = false; var li = $('[data-i="' + f.id + '"]', lista); li.classList.remove('dn-foto--sel'); $('[data-selec]', li).setAttribute('aria-pressed', 'false'); } }); return totales(); }
      if (e.target.closest('[data-vaciar]')) { fotos.slice().forEach(quitar); cola = []; return totales(); }
      var li = e.target.closest('.dn-foto'); if (!li) {
        if (e.target.closest('[data-lab-anadir]')) return anadirLab();
        return;
      }
      var f = porId(li); if (!f) return;
      if (e.target.closest('[data-selec]')) { f.sel = !f.sel; li.classList.toggle('dn-foto--sel', f.sel); $('[data-selec]', li).setAttribute('aria-pressed', String(f.sel)); return totales(); }
      if ((b = e.target.closest('[data-fq]'))) { f.cant = Math.max(1, Math.min(99, f.cant + (+b.dataset.fq))); $('[data-fv]', li).value = f.cant; return totales(); }
      if (e.target.closest('[data-fx]')) { quitar(f); return totales(); }
    });
    lista.addEventListener('change', function (e) { var i = e.target.closest('[data-fv]'); if (!i) return; var f = porId(i.closest('.dn-foto')); f.cant = Math.max(1, Math.min(99, Math.round(+i.value) || 1)); i.value = f.cant; totales(); });
    input.addEventListener('change', function () { meter(input.files); input.value = ''; });
    ['dragenter', 'dragover'].forEach(function (t) { zona.addEventListener(t, function (e) { e.preventDefault(); zona.classList.add('dn-encima'); }); });
    ['dragleave', 'drop'].forEach(function (t) { zona.addEventListener(t, function (e) { e.preventDefault(); zona.classList.remove('dn-encima'); }); });
    zona.addEventListener('drop', function (e) { if (e.dataTransfer && e.dataTransfer.files) meter(e.dataTransfer.files); });
    /* soltar fotos en cualquier parte de la página no debe abrirlas en el navegador */
    window.addEventListener('dragover', function (e) { e.preventDefault(); });
    window.addEventListener('drop', function (e) { if (!e.target.closest || !e.target.closest('[data-zona]')) { e.preventDefault(); if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) meter(e.dataTransfer.files); } });

    function anadirLab() {
      var falta = $('[data-lab-falta]', cont);
      if (st.prod.k === 'copias' && !st.papel) { falta.textContent = 'Elige el papel.'; return; }
      if (st.prod.k !== 'copias' && !st.tam) { falta.textContent = 'Elige el tamaño.'; return; }
      if (!fotos.length) { falta.textContent = 'Sube al menos una foto.'; return; }
      var c = fotos.reduce(function (a, f) { return a + f.cant; }, 0), u = unidad();
      anadir({ id: 'lab:' + Date.now(), slug: st.prod.slug, nombre: st.prod.k === 'copias' ? st.prod.nombre : st.prod.nombre + ' ' + st.tam, img: st.prod.img,
        detalle: (st.prod.k === 'copias' ? 'Papel ' + st.papel.toLowerCase() + ' · ' : '') + fotos.length + (fotos.length === 1 ? ' foto · ' : ' fotos · ') + c + (st.prod.k === 'copias' ? (c === 1 ? ' copia' : ' copias') : (c === 1 ? ' pieza' : ' piezas')),
        pvp: Math.round(u * c * 100) / 100, cant: 1, fijo: true });
      var n = fotos.length; fotos.slice().forEach(quitar); cola = [];
      totales();
      falta.innerHTML = 'Añadido al pedido: ' + n + (n === 1 ? ' foto' : ' fotos') + ' y ' + c + (c === 1 ? ' unidad' : ' unidades') + '. <a href="' + RAIZ + 'cesta.html" style="text-decoration:underline">Ver el carrito</a>';
    }
    if (st.prod.tamanos && st.prod.tamanos.length === 1) st.tam = st.prod.tamanos[0];
    pintaQue();
    alRefrescar.push(pintaQue);
    if (!enFicha) window.addEventListener('hashchange', function () { var h = (location.hash || '').replace('#', ''), p = labDe(h) || (h === 'fotoacabados' ? fotoac[0] : h === 'copias' ? copias[0] : null); if (p && p !== st.prod) { st.prod = p; st.tam = p.tamanos && p.tamanos.length === 1 ? p.tamanos[0] : null; pintaQue(); } });
  }
  $$('[data-dn-lab]').forEach(Lab);

  /* ── Ficha de producto ── */
  var datosFicha = $('#dn-p');
  if (datosFicha) {
    var P = JSON.parse(datosFicha.textContent), modo = modoDe(P.slug);
    var precioFicha = $('.gg-ficha-precio'), fotoFicha = $('[data-ficha-img]');
    $$('.dn-galeria button').forEach(function (b) { b.addEventListener('click', function () { fotoFicha.src = b.dataset.src; $$('.dn-galeria button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); }); });
    var cont = $('[data-dn-conf]'), cfg = null, falta = $('[data-falta]');
    var pintaFicha = function () {
      if (!precioFicha) return;
      if (modo === 'online') { var p = cfg ? cfg.precio() : precioDe(P.slug, {}); precioFicha.innerHTML = htmlPrecio(p.v, p.desde, 'ficha'); }
      else if (modo === 'lab') { var l = labDe(P.slug); precioFicha.innerHTML = l.k === 'copias' ? htmlPrecio(PR.copias[P.slug], false, 'ficha', ' / copia') : htmlPrecio(PR.p[P.slug].d, true, 'ficha', ' / pieza'); }
      else precioFicha.innerHTML = htmlConsulta('ficha');
      precioFicha.classList.add('dn-pr-on');
    };
    if (cont && (P.mats.length || P.ops.length || P.lienzos || P.papeles.length || P.orientaciones.length > 1)) {
      cfg = Config(cont, P, function () { pintaFicha(); if (falta) falta.textContent = ''; });
    }
    if (modo === 'consulta') {
      var compra = $('.gg-compra');
      if (compra) compra.outerHTML = '<div class="dn-consulta-btns"><button type="button" class="dn-btn dn-btn--cobre" data-pedir>Pedir este álbum</button><a class="dn-btn dn-btn--claro" href="' + TEL_H + '">Llamar al ' + TEL + '</a></div>';
      D.addEventListener('click', function (e) { if (e.target.closest('[data-pedir]')) abrirConsulta(P.nombre, RAIZ + P.img, cfg ? cfg.partes() : []); });
    }
    if (modo === 'online') {
      D.addEventListener('click', function (e) {
        if (!e.target.closest('[data-anadir]')) return;
        e.stopPropagation(); e.preventDefault();
        var f = cfg ? cfg.falta() : '';
        if (f) { if (falta) falta.textContent = f; cfg.abrirFalta(); return; }
        var p = cfg ? cfg.precio() : precioDe(P.slug, {}), cantEl = $('[data-cant]');
        anadir({ slug: P.slug, nombre: P.nombre, detalle: cfg ? cfg.partes().join(' · ') : '', img: P.img, pvp: p.v, cant: Math.max(1, Math.min(99, +(cantEl && cantEl.value) || 1)) });
        var av = $('[data-aviso-cesta]'); if (av) av.innerHTML = 'Añadido al carrito. <a href="' + RAIZ + 'cesta.html" style="text-decoration:underline">Ver el carrito</a>';
      }, true);
    }
    alRefrescar.push(pintaFicha); pintaFicha();
  }

  /* ── Taller: modelo → material → formato → interior, en una sola pantalla ── */
  var taller = $('#dn-taller');
  if (taller) {
    var T = JSON.parse($('#dn-t').textContent), actual = null, cfgT = null;
    var lineas = $('[data-lineas]'), modelos = $('[data-modelos]');
    var vFoto = $('[data-v-foto]'), vMini = $('[data-v-mini]'), vMats = $$('[data-v-mat]');
    var resTit = $('[data-r-tit]'), resDl = $('[data-r-dl]'), resFalta = $('[data-r-falta]'), resLink = $('[data-r-ficha]'), resPrecio = $('[data-r-precio]'), resNota = $('[data-r-nota]');
    var bImg = $('[data-b-img]'), bMat = $('[data-b-mat]'), bNom = $('[data-b-nom]'), bPrecio = $('[data-b-precio]'), bFalta = $('[data-b-falta]');
    var btnsAccion = $$('[data-r-anadir], [data-b-btn]');
    function pintaModelos(lin) {
      $$('button', lineas).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.l === lin ? 'true' : 'false'); });
      modelos.innerHTML = T.filter(function (p) { return p.k === lin; }).map(function (p) { return '<button type="button" data-p="' + p.id + '" aria-pressed="' + (actual && actual.id === p.id) + '"><img src="' + RAIZ + p.img + '" alt="" loading="lazy" width="200" height="200"><span>' + esc(p.corto) + '</span></button>'; }).join('');
      modelos.scrollLeft = 0;
    }
    function elegir(id) {
      actual = T.filter(function (p) { return p.id === id; })[0];
      $$('button', modelos).forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.p === id ? 'true' : 'false'); });
      var on = $('[aria-pressed="true"]', modelos); if (on && modelos.scrollWidth > modelos.clientWidth) modelos.scrollTo({ left: on.offsetLeft - (modelos.clientWidth - on.offsetWidth) / 2, behavior: 'smooth' });
      vFoto.style.opacity = 0; setTimeout(function () { vFoto.src = RAIZ + actual.galeria[0]; vFoto.alt = actual.nombre; vFoto.style.opacity = 1; }, 180);
      vMini.innerHTML = actual.galeria.length > 1 ? actual.galeria.map(function (g, i) { return '<button type="button" data-g="' + i + '" aria-pressed="' + (i === 0) + '" aria-label="Foto ' + (i + 1) + '"><img src="' + RAIZ + g + '" alt="" width="64" height="64"></button>'; }).join('') : '';
      cfgT = Config($('[data-conf-t]'), actual, resumen);
      resLink.href = RAIZ + 'producto/' + actual.slug + '.html';
      resFalta.textContent = ''; if (bFalta) bFalta.textContent = '';
      resumen();
    }
    function resumen() {
      if (!actual) return;
      var m = modoDe(actual.slug), p = m === 'online' ? cfgT.precio() : null;
      resTit.textContent = actual.nombre;
      resDl.innerHTML = cfgT.resumen().map(function (r) { return '<dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('');
      resPrecio.innerHTML = p ? htmlPrecio(p.v, p.desde, 'ficha') : htmlConsulta('ficha');
      resNota.innerHTML = m === 'online' ? '' : 'Configúralo aquí y pídelo: te llamamos para cerrarlo.';
      btnsAccion.forEach(function (b) { b.textContent = m === 'online' ? (b.hasAttribute('data-b-btn') ? 'Añadir' : 'Añadir al pedido') : (b.hasAttribute('data-b-btn') ? 'Pedir' : 'Pedir este álbum'); });
      var pasoArch = $('.dn-paso-archivos'); if (pasoArch) pasoArch.hidden = !/digital/.test(actual.k + ' ' + actual.slug);
      var mat = null;
      vMats.forEach(function (v, k) { var i = cfgT.st.mat[k]; if (i != null && actual.mats[k]) { v.hidden = false; $('img', v).src = RAIZ + MAT[i].i; $('span', v).textContent = (actual.mats.length > 1 ? actual.mats[k].t + ': ' : '') + MAT[i].n; if (k === 0) mat = MAT[i]; } else v.hidden = true; });
      if (bNom) {
        bImg.src = RAIZ + actual.img; bNom.textContent = actual.corto;
        if (mat) { bMat.src = RAIZ + mat.i; bMat.hidden = false; } else bMat.hidden = true;
        bPrecio.innerHTML = p ? htmlPrecio(p.v, p.desde, 'corto') : htmlConsulta('corto');
      }
      resFalta.textContent = ''; if (bFalta) bFalta.textContent = '';
    }
    function accion() {
      if (modoDe(actual.slug) !== 'online') return abrirConsulta(actual.nombre, RAIZ + actual.img, cfgT.partes());
      var f = cfgT.falta();
      if (f) { resFalta.textContent = f; if (bFalta) bFalta.textContent = f; if (movil.matches) cfgT.abrirFalta(); return; }
      var p = cfgT.precio();
      anadir({ slug: actual.slug, nombre: actual.nombre, detalle: cfgT.partes().join(' · '), img: actual.img, pvp: p.v, cant: 1 });
      var ok = 'Añadido al pedido. <a href="' + RAIZ + 'cesta.html" style="text-decoration:underline">Ver el carrito</a>';
      resFalta.innerHTML = ok; if (bFalta) bFalta.innerHTML = ok;
    }
    lineas.addEventListener('click', function (e) { var b = e.target.closest('[data-l]'); if (b) { pintaModelos(b.dataset.l); var pr = T.filter(function (p) { return p.k === b.dataset.l; })[0]; if (pr) elegir(pr.id); } });
    modelos.addEventListener('click', function (e) { var b = e.target.closest('[data-p]'); if (b) elegir(+b.dataset.p); });
    vMini.addEventListener('click', function (e) { var b = e.target.closest('[data-g]'); if (!b) return; vFoto.src = RAIZ + actual.galeria[+b.dataset.g]; $$('button', vMini).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); });
    btnsAccion.forEach(function (b) { b.addEventListener('click', accion); });
    var porHash = function () { var h = (location.hash || '').replace('#', ''); return T.filter(function (p) { return p.slug === h; })[0] || T.filter(function (p) { return p.k === h; })[0]; };
    var porSlug = porHash() || T[0];
    pintaModelos(porSlug.k); elegir(porSlug.id);
    window.addEventListener('hashchange', function () { var p = porHash(); if (p && p !== actual) { pintaModelos(p.k); elegir(p.id); } });
    alRefrescar.push(resumen);
    /* la barra fija del móvil no tapa el pie */
    D.body.classList.add('dn-con-barra');
  }

  /* ── Carrito con precios, y datos de facturación solo la primera vez ── */
  var cc = $('[data-dn-cesta]');
  if (cc) {
    var pinta = function () {
      var c = leer(), lista = $('[data-dn-lineas]'), vacia = $('[data-dn-vacia]'), lado = $('[data-dn-lado]');
      contador();
      if (!c.length) { vacia.hidden = false; lista.innerHTML = ''; lado.hidden = true; return; }
      vacia.hidden = true; lado.hidden = false;
      var sub = 0, subPvp = 0, sinP = 0; // sinP: lo que aún no tiene precio (los cuentos)
      lista.innerHTML = c.map(function (x, i) {
        var sp = x.pvp == null, u = sp ? 0 : neto(x.pvp), t = u * x.cant; sub += t; subPvp += (x.pvp || 0) * x.cant; if (sp) sinP += x.cant;
        return '<li class="dn-linea-c"><img src="' + esc(RAIZ + x.img) + '" alt="" width="96" height="96"><div><b>' + esc(x.nombre) + '</b>' + (x.detalle ? '<small>' + esc(x.detalle) + '</small>' : '') +
          '<span class="dn-linea-c__p">' + (sp ? 'Precio por fijar' : x.fijo ? '' : eur(u) + ' / ud.') + (esPro() && !sp ? ' <s>PVP ' + eur(x.pvp) + '</s>' : '') + '</span></div>' +
          (x.fijo ? '<span class="dn-linea-c__fijo">1 envío</span>' : '<div class="dn-cant-c"><button type="button" data-q="-1" data-i="' + i + '" aria-label="Menos">−</button><span>' + x.cant + '</span><button type="button" data-q="1" data-i="' + i + '" aria-label="Más">+</button></div>') +
          '<div class="dn-linea-c__t"><b>' + (sp ? '' : eur(t)) + '</b><button type="button" class="dn-quitar" data-quitar="' + i + '">Quitar</button></div></li>';
      }).join('');
      var nArt = c.reduce(function (a, x) { return a + x.cant; }, 0); $('[data-dn-n]').textContent = nArt + (nArt === 1 ? ' artículo' : ' artículos');
      var gratis = sub >= 250, solo = sinP && !sub, mas = sinP ? (sinP === 1 ? ' + el cuento' : ' + los cuentos') : '';
      $('[data-dn-tot]').innerHTML = '<dt>Subtotal</dt><dd>' + (solo ? 'Por fijar' : eur(sub) + mas) + '</dd>' + (esPro() ? '<dt>Ahorro profesional</dt><dd>−' + eur(subPvp - sub) + '</dd>' : '') +
        '<dt>Envío</dt><dd>' + (gratis ? 'Gratis' : 'Gratis desde 250 €') + '</dd>' +
        '<dt class="dn-total">Total</dt><dd class="dn-total">' + (solo ? 'Por fijar' : eur(sub) + (gratis ? '' : ' <small>+ envío</small>')) + '</dd>';
      $('[data-dn-falta-envio]').textContent = gratis || solo ? '' : 'Te faltan ' + eur(250 - sub) + ' para el envío gratis.';
      $('[data-dn-nivel-nota]').innerHTML = esPro() ? 'Precios profesionales aplicados. IVA incluido.' : 'IVA incluido. ¿Eres fotógrafo profesional? <button type="button" class="dn-ver-precio" data-acceder>Accede</button> y verás tu precio.';
      pintaFact();
    };
    var pintaFact = function () {
      var caja = $('[data-dn-fact]'), f = lsj(K_FACT), u = esPro() ? (lsj(K_CUENTA) || {}) : {};
      if (f && !caja.dataset.editar) {
        caja.innerHTML = '<div class="dn-fact-ok"><span class="dn-eti">Facturar a</span><p><b>' + esc(f.nombre) + '</b><br>' + esc(f.nif) + '<br>' + esc(f.dir) + ', ' + esc(f.cp) + ' ' + esc(f.pob) + ' (' + esc(f.prov) + ')</p><button type="button" class="dn-quitar" data-fact-cambiar>Cambiar</button></div>';
        return;
      }
      caja.innerHTML = '<form class="dn-form dn-form--fact" data-fact-form><p class="dn-fact-tit"><b>Datos de facturación</b><span>Solo en tu primera compra; luego quedan guardados.</span></p>' +
        '<label>Nombre o razón social<input name="nombre" required autocomplete="organization" value="' + esc(f ? f.nombre : (u.empresa || u.nombre || '')) + '"></label>' +
        '<label>NIF / CIF<input name="nif" required value="' + esc(f ? f.nif : '') + '"></label>' +
        '<label>Dirección<input name="dir" required autocomplete="street-address" value="' + esc(f ? f.dir : '') + '"></label>' +
        '<div class="dn-form__2"><label>Código postal<input name="cp" required inputmode="numeric" autocomplete="postal-code" value="' + esc(f ? f.cp : '') + '"></label><label>Población<input name="pob" required autocomplete="address-level2" value="' + esc(f ? f.pob : '') + '"></label></div>' +
        '<label>Provincia<select name="prov" required>' + provOpts.replace('<option>' + esc((f && f.prov) || u.prov || '') + '</option>', '<option selected>' + esc((f && f.prov) || u.prov || '') + '</option>') + '</select></label>' +
        '<label>Correo electrónico<input name="email" type="email" required autocomplete="email" value="' + esc(f ? f.email : (u.email || '')) + '"></label>' +
        '<label>Teléfono<input name="tel" type="tel" required autocomplete="tel" value="' + esc(f ? f.tel : (u.tel || '')) + '"></label></form>';
    };
    cc.addEventListener('click', function (e) {
      var b = e.target.closest('[data-q]'), q = e.target.closest('[data-quitar]'), c = leer();
      if (b) { var x = c[+b.dataset.i]; x.cant = Math.max(1, Math.min(99, x.cant + (+b.dataset.q))); guardar(c); pinta(); }
      if (q) { c.splice(+q.dataset.quitar, 1); guardar(c); pinta(); }
      if (e.target.closest('[data-fact-cambiar]')) { $('[data-dn-fact]').dataset.editar = '1'; pintaFact(); }
      if (e.target.closest('[data-confirmar]')) {
        var fm = $('[data-fact-form]'), ok = $('[data-dn-ok]');
        if (fm) {
          if (!fm.reportValidity()) return;
          var d = {}; $$('[name]', fm).forEach(function (i) { d[i.name] = i.value.trim(); }); lsj(K_FACT, d); delete $('[data-dn-fact]').dataset.editar;
        }
        guardar([]); pinta();
        $('[data-dn-vacia]').innerHTML = '<b>Pedido confirmado.</b> Esto es una muestra: no se ha enviado nada. Tus datos de facturación quedan guardados para los próximos pedidos. <a href="' + RAIZ + 'taller.html" style="text-decoration:underline">Volver al Taller</a>';
        if (ok) ok.hidden = true;
      }
    });
    alRefrescar.push(pinta);
    pinta();
  }
})();
