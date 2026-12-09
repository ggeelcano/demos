(function () {
  'use strict';
  var WA = '34632582418';
  var D = window.FE_DATOS || { reparaciones: [], accesorios: [] };
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var wa = function (txt) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(txt); };
  var euros = function (n) { return (n % 1 ? n.toFixed(2).replace('.', ',') : String(n)) + ' €'; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var norm = function (s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim(); };

  // Altura de la cabecera fija (para la portada y los anclajes)
  var cab = $('.cab');
  function medirCab() { if (cab) document.documentElement.style.setProperty('--cab-h', cab.offsetHeight + 'px'); }
  medirCab(); addEventListener('resize', medirCab);

  // Menú del móvil
  var hamb = $('.hamb'), menu = $('#menu');
  function cerrarMenu() { if (!hamb) return; hamb.setAttribute('aria-expanded', 'false'); hamb.setAttribute('aria-label', 'Abrir menú'); menu.classList.remove('abierto'); medirCab(); }
  if (hamb) {
    hamb.addEventListener('click', function () {
      var abre = hamb.getAttribute('aria-expanded') !== 'true';
      hamb.setAttribute('aria-expanded', String(abre)); hamb.setAttribute('aria-label', abre ? 'Cerrar menú' : 'Abrir menú');
      menu.classList.toggle('abierto', abre);
    });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) cerrarMenu(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('abierto')) { cerrarMenu(); hamb.focus(); } });
  }

  // Abierto o cerrado ahora (lunes a sábado de 9:00 a 21:00, hora de Palma)
  function estadoHoy() {
    var p = new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    var v = {}; p.forEach(function (x) { v[x.type] = x.value; });
    var dia = norm(v.weekday).replace('.', ''), min = (+v.hour) * 60 + (+v.minute);
    var domingo = dia.indexOf('dom') === 0, sabado = dia.indexOf('sab') === 0;
    var abierto = !domingo && min >= 540 && min < 1260;
    var txt;
    if (abierto) txt = 'Abierto ahora, hasta las 21:00';
    else if (!domingo && min < 540) txt = 'Cerrado. Hoy abrimos a las 9:00';
    else if (sabado || domingo) txt = 'Cerrado. Abrimos el lunes a las 9:00';
    else txt = 'Cerrado. Mañana abrimos a las 9:00';
    var t = $('#estado-tiendas'); if (t) { t.textContent = txt; t.className = 'estado ' + (abierto ? 'estado--abierto' : 'estado--cerrado'); }
    var h = $('#estado-hoy'); if (h) h.innerHTML = abierto ? '<b>Abierto ahora</b> · Lunes a sábado de 9:00 a 21:00' : 'Lunes a sábado de 9:00 a 21:00';
  }
  estadoHoy(); setInterval(estadoHoy, 60000);

  // ---------- Precios de reparación ----------
  var lista = $('#precios-lista'), cuenta = $('#precios-cuenta'), buscar = $('#buscar'), mas = $('#precios-mas');
  var marca = '', verTodas = false, LIMITE = 12;
  function pintarPrecios() {
    if (!lista) return;
    var q = norm(buscar.value).split(' ').filter(Boolean);
    var filas = D.reparaciones.filter(function (r) {
      if (marca && r.m !== marca) return false;
      var t = norm(r.m + ' ' + r.mo + ' ' + r.r + (r.m === 'Samsung' ? ' samsung galaxy' : '') + (r.m === 'iPhone' ? ' apple' : ''));
      return q.every(function (w) { return t.indexOf(w) >= 0; });
    });
    var muestra = (verTodas || q.length || marca) ? filas : filas.slice(0, LIMITE);
    if (!filas.length) {
      lista.innerHTML = '<li><span class="vacio">No tenemos ese modelo en la lista. <a href="' + esc(wa('Hola, quería precio para reparar mi ' + buscar.value)) + '" target="_blank" rel="noopener">Pregúntanos por WhatsApp</a> y te decimos el precio.</span></li>';
    } else {
      lista.innerHTML = muestra.map(function (r) {
        var nombre = (r.m === 'Samsung' || r.m === 'Xiaomi' || r.m === 'Huawei' || r.m === 'LG') ? r.m + ' ' + r.mo : r.mo;
        var msg = 'Hola, quería reparar ' + r.r.toLowerCase() + ' de mi ' + nombre + ' (' + euros(r.p) + '). ¿Cuándo puedo pasar?';
        return '<li><span class="mo">' + esc(nombre) + '</span><span class="re">' + esc(r.r) + '</span><span class="pr">' + euros(r.p) + '</span>' +
          '<a class="ci" href="' + esc(wa(msg)) + '" target="_blank" rel="noopener" aria-label="Pedir cita: ' + esc(r.r + ' ' + nombre) + '">Pedir cita</a></li>';
      }).join('');
    }
    cuenta.textContent = filas.length === 1 ? '1 reparación' : filas.length + ' reparaciones' + (muestra.length < filas.length ? ' · mostrando ' + muestra.length : '');
    mas.hidden = muestra.length >= filas.length;
  }
  if (lista) {
    buscar.addEventListener('input', pintarPrecios);
    $$('.marcas .chip').forEach(function (b) {
      b.addEventListener('click', function () {
        marca = b.dataset.marca;
        $$('.marcas .chip').forEach(function (x) { var on = x === b; x.classList.toggle('activo', on); x.setAttribute('aria-pressed', String(on)); });
        pintarPrecios();
      });
    });
    mas.addEventListener('click', function () { verTodas = true; pintarPrecios(); });
    // desde la lista de servicios: filtra por tipo de reparación
    $$('[data-filtro]').forEach(function (a) {
      a.addEventListener('click', function () {
        var f = a.dataset.filtro;
        if (f === 'iPad') { buscar.value = ''; var c = $('.marcas [data-marca="iPad"]'); if (c) c.click(); }
        else { buscar.value = f; var t = $('.marcas [data-marca=""]'); if (t) t.click(); }
        pintarPrecios();
      });
    });
    pintarPrecios();
  }

  // ---------- Recogida a domicilio → WhatsApp ----------
  var form = $('#form-recogida');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var err = $('#r-error'), ok = $('#r-ok'), falta = [];
      ok.textContent = '';
      [['#r-nombre', 'nombre'], ['#r-movil', 'móvil'], ['#r-dir', 'dirección'], ['#r-averia', 'qué le pasa']].forEach(function (c) {
        var el = $(c[0]), vacio = !el.value.trim();
        el.setAttribute('aria-invalid', String(vacio));
        if (vacio) falta.push(c[1]);
      });
      var acepto = $('#r-acepto');
      if (falta.length) { err.textContent = 'Falta rellenar: ' + falta.join(', ') + '.'; $('[aria-invalid="true"]', form).focus(); return; }
      if (!acepto.checked) { err.textContent = 'Marca la casilla para que podamos usar tus datos.'; acepto.focus(); return; }
      err.textContent = '';
      var v = function (id) { return $(id).value.trim(); };
      var servicio = $('input[name="servicio"]:checked', form).value;
      var txt = 'Hola, quiero pedir recogida a domicilio.\n' +
        'Nombre: ' + v('#r-nombre') + '\nMóvil: ' + v('#r-movil') + '\nDirección: ' + v('#r-dir') +
        (v('#r-hora') ? '\nHora: ' + v('#r-hora') : '') + (v('#r-modelo') ? '\nModelo: ' + v('#r-modelo') : '') +
        '\nAvería: ' + v('#r-averia') + '\nServicio: ' + servicio;
      window.open(wa(txt), '_blank', 'noopener');
      ok.textContent = 'Te hemos abierto WhatsApp con la solicitud escrita. Solo falta darle a enviar.';
    });
    $$('input,textarea', form).forEach(function (el) { el.addEventListener('input', function () { if (el.value.trim()) el.removeAttribute('aria-invalid'); }); });
  }

  // ---------- Carrusel de móviles ----------
  var car = $('#carrusel');
  $$('.flecha').forEach(function (b) {
    b.addEventListener('click', function () {
      var li = car.querySelector('li'); var paso = li ? li.getBoundingClientRect().width + 16 : 300;
      var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      car.scrollBy({ left: paso * (+b.dataset.dir), behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  // ---------- Accesorios ----------
  var rej = $('#acc-rejilla'), accMas = $('#acc-mas'), cat = 'altavoces', accTodo = false;
  var NOMBRES = { altavoces: 'Altavoz bluetooth', auriculares: 'Auriculares', fundas: 'Funda', cargadores: 'Cargador' };
  function pintarAcc() {
    if (!rej) return;
    var items = D.accesorios.filter(function (a) { return a.c === cat; });
    var ver = accTodo ? items : items.slice(0, 8);
    rej.innerHTML = ver.map(function (a) {
      return '<li class="prod"><img src="' + esc(a.img) + '" alt="' + esc(a.n) + '" width="480" height="480" loading="lazy">' +
        '<div class="prod__txt"><span class="prod__cat">' + NOMBRES[a.c] + '</span><span class="prod__nom">' + esc(a.n) + '</span>' +
        '<div class="prod__pie"><span class="prod__pre">' + euros(a.p) + '</span>' +
        '<a class="prod__res" href="' + esc(wa('Hola, ¿tenéis ' + a.n + ' (' + euros(a.p) + ')? Me gustaría reservarlo.')) + '" target="_blank" rel="noopener" aria-label="Reservar ' + esc(a.n) + '">Reservar</a></div></div></li>';
    }).join('');
    accMas.hidden = ver.length >= items.length;
    accMas.textContent = 'Ver los ' + items.length;
  }
  var tabs = $$('.pestanas [role="tab"]');
  function elegir(t, foco) {
    tabs.forEach(function (x) { var on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; });
    cat = t.dataset.cat; accTodo = false; rej.setAttribute('aria-labelledby', t.id); pintarAcc(); if (foco) t.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { elegir(t); });
    t.addEventListener('keydown', function (e) {
      var n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (n) { e.preventDefault(); elegir(tabs[(i + n + tabs.length) % tabs.length], true); }
    });
  });
  if (accMas) accMas.addEventListener('click', function () { accTodo = true; pintarAcc(); });
  pintarAcc();
})();
