// Menú, galería con visor, calendario de reserva y enlace de WhatsApp.
(function () {
  'use strict';
  var TEL = '34633233535';

  /* ---------- menú de hamburguesa ---------- */
  var hamb = document.querySelector('.hamburguesa'), menu = document.getElementById('menu');
  function cerrarMenu() { menu.classList.remove('abierto'); hamb.setAttribute('aria-expanded', 'false'); hamb.setAttribute('aria-label', 'Abrir menú'); }
  hamb.addEventListener('click', function () {
    var abierto = menu.classList.toggle('abierto');
    hamb.setAttribute('aria-expanded', abierto ? 'true' : 'false');
    hamb.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
  });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) cerrarMenu(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('abierto')) cerrarMenu(); });

  /* ---------- galería ---------- */
  var FOTOS = [
    ['piscina', 'Piscina y jardín', 'g-ancha g-alta'],
    ['casa-piscina', 'La casa vista desde la piscina', 'g-ancha'],
    ['salon', 'Salón con chimenea y Smart TV', ''],
    ['comedor', 'Comedor', 'g-alta'],
    ['fachada', 'Fachada y porche', ''],
    ['jardin', 'Jardín y solárium', ''],
    ['cocina', 'Cocina', ''],
    ['habitacion-1', 'Habitación roja', ''],
    ['habitacion-2', 'Habitación naranja', ''],
    ['jardin-panoramica', 'Vista del jardín', 'g-ancha'],
    ['salon-comedor', 'Salón comedor', 'g-alta'],
    ['barbacoa', 'Barbacoa y merendero', ''],
    ['habitacion-3', 'Habitación verde', ''],
    ['habitacion-4', 'Habitación morada', ''],
    ['solarium', 'Solárium junto a la piscina', ''],
    ['patio', 'Patio junto a la casa', ''],
    ['chimenea-exterior', 'Lateral de la casa', '']
  ];
  var EN_REJILLA = 7;
  var rejilla = document.getElementById('galeria-rejilla');
  FOTOS.slice(0, EN_REJILLA).forEach(function (f, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = f[2]; b.dataset.i = i;
    b.setAttribute('aria-label', 'Ver foto: ' + f[1]);
    var img = document.createElement('img');
    img.src = 'img/g-' + f[0] + '-p.jpg'; img.alt = f[1]; img.loading = 'lazy'; img.decoding = 'async';
    b.appendChild(img); rejilla.appendChild(b);
  });

  var visor = document.getElementById('visor'), vImg = visor.querySelector('img'), vTxt = visor.querySelector('.visor-txt'), vNum = visor.querySelector('.visor-num');
  var actual = 0, ultimoFoco = null;
  function mostrar(i) {
    actual = (i + FOTOS.length) % FOTOS.length;
    vImg.style.transform = ''; vImg.src = 'img/g-' + FOTOS[actual][0] + '.jpg'; vImg.alt = FOTOS[actual][1];
    vTxt.textContent = FOTOS[actual][1]; vNum.textContent = (actual + 1) + ' de ' + FOTOS.length;
    new Image().src = 'img/g-' + FOTOS[(actual + 1) % FOTOS.length][0] + '.jpg';
  }
  function abrir(i) { ultimoFoco = document.activeElement; mostrar(i); visor.hidden = false; document.body.style.overflow = 'hidden'; visor.querySelector('.visor-cerrar').focus(); }
  function cerrar() { visor.hidden = true; document.body.style.overflow = ''; if (ultimoFoco) ultimoFoco.focus(); }
  rejilla.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) abrir(+b.dataset.i); });
  document.getElementById('ver-todas').addEventListener('click', function () { abrir(0); });
  document.querySelectorAll('.foto[data-foto]').forEach(function (b) { b.addEventListener('click', function () {
    for (var k = 0; k < FOTOS.length; k++) if (FOTOS[k][0] === b.dataset.foto) return abrir(k);
  }); });
  visor.querySelector('.visor-cerrar').addEventListener('click', cerrar);
  visor.querySelector('.visor-ant').addEventListener('click', function () { mostrar(actual - 1); });
  visor.querySelector('.visor-sig').addEventListener('click', function () { mostrar(actual + 1); });
  visor.addEventListener('click', function (e) { if (e.target === visor) cerrar(); });
  document.addEventListener('keydown', function (e) {
    if (visor.hidden) return;
    if (e.key === 'Escape') cerrar();
    else if (e.key === 'ArrowRight') mostrar(actual + 1);
    else if (e.key === 'ArrowLeft') mostrar(actual - 1);
    else if (e.key === 'Tab') { // foco dentro del visor
      var f = visor.querySelectorAll('button'), pri = f[0], ult = f[f.length - 1];
      if (e.shiftKey && document.activeElement === pri) { e.preventDefault(); ult.focus(); }
      else if (!e.shiftKey && document.activeElement === ult) { e.preventDefault(); pri.focus(); }
    }
  });
  // deslizar con el dedo
  var x0 = null, y0 = 0, idp = null;
  vImg.addEventListener('pointerdown', function (e) { x0 = e.clientX; y0 = e.clientY; idp = e.pointerId; try { vImg.setPointerCapture(e.pointerId); } catch (_) {} });
  vImg.addEventListener('pointermove', function (e) { if (x0 === null || e.pointerId !== idp) return; vImg.style.transform = 'translateX(' + (e.clientX - x0) + 'px)'; });
  function finDesliz(e) {
    if (x0 === null) return; var dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) mostrar(actual + (dx < 0 ? 1 : -1)); else vImg.style.transform = '';
  }
  vImg.addEventListener('pointerup', finDesliz); vImg.addEventListener('pointercancel', function () { x0 = null; vImg.style.transform = ''; });

  /* ---------- calendario ---------- */
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var DSEM = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
  var hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  var vista = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
  var entrada = null, salida = null, campo = 'entrada', personas = 4;
  var cont = document.getElementById('cal-meses'), titulos = document.getElementById('cal-titulos'), cal = document.getElementById('calendario');
  var bAnt = document.getElementById('cal-ant'), bSig = document.getElementById('cal-sig');
  var maxMes = new Date(hoy.getFullYear() + 1, hoy.getMonth() + 6, 1);

  function nMeses() { return window.matchMedia('(min-width: 760px)').matches ? 2 : 1; }
  function mismo(a, b) { return a && b && a.getTime() === b.getTime(); }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function corta(d) { return d.getDate() + ' ' + MESES[d.getMonth()].slice(0, 3) + ' ' + d.getFullYear(); }
  function larga(d) { return DSEM[(d.getDay() + 6) % 7] + ' ' + d.getDate() + ' de ' + MESES[d.getMonth()] + ' de ' + d.getFullYear(); }
  function noches() { return entrada && salida ? Math.round((salida - entrada) / 86400000) : 0; }

  /* Precio orientativo con las tarifas 2026 de la casa. Solo da precio cuando la tarifa lo deja claro; si no, se consulta. */
  var TARIFAS = {
    alta: { finde: 1050, sabdom: 1000, dia: 450, semana: 2300, uno: 1000 },  // 1 de marzo a 31 de octubre
    baja: { finde: 700, sabdom: 650, dia: 250, semana: 1700, uno: 1000 }     // 1 de noviembre a 28 de febrero
  };
  function calcular() {
    var n = noches(); if (!n) return null;
    var temporadas = {}, viernes = 0, sabados = 0, especial = false;
    for (var k = 0; k < n; k++) {
      var d = new Date(entrada.getFullYear(), entrada.getMonth(), entrada.getDate() + k), m = d.getMonth();
      temporadas[m >= 2 && m <= 9 ? 'alta' : 'baja'] = 1;
      if (d.getDay() === 5) viernes++;
      if (d.getDay() === 6) sabados++;
      if (m === 11 && (d.getDate() === 24 || d.getDate() === 31)) especial = true;
    }
    if (especial) return { nota: 'Nochebuena y Nochevieja tienen tarifa especial: 1.500 €. Os confirmamos el total.' };
    var tt = Object.keys(temporadas); if (tt.length > 1 || n > 7) return { nota: 'Para estas fechas os damos el precio por WhatsApp.' };
    var T = TARIFAS[tt[0]], p = null, q = '';
    if (n === 7) { p = T.semana; q = 'Semana completa'; }
    else if (n === 1) { p = sabados ? T.sabdom : T.uno; q = sabados ? 'Sábado y domingo' : 'Un solo día'; }
    else if (viernes === 1 && sabados === 1) { p = T.finde + (n - 2) * T.dia; q = 'Fin de semana completo' + (n > 2 ? ' y ' + (n - 2) + (n === 3 ? ' día adicional' : ' días adicionales') : ''); }
    else if (!viernes && !sabados && tt[0] === 'alta') { p = n * T.dia; q = n + ' días entre semana'; }
    if (p === null || (n < 7 && p > T.semana)) return { nota: 'Para estas fechas os damos el precio por WhatsApp.' };
    return { precio: p, que: q };
  }
  function euros(x) { return String(x).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' €'; }

  function pintar() {
    var n = nMeses(); cal.style.setProperty('--n', n);
    cont.innerHTML = ''; titulos.innerHTML = '';
    for (var k = 0; k < n; k++) {
      var m0 = new Date(vista.getFullYear(), vista.getMonth() + k, 1);
      var t = document.createElement('span'); t.textContent = MESES[m0.getMonth()].charAt(0).toUpperCase() + MESES[m0.getMonth()].slice(1) + ' ' + m0.getFullYear(); titulos.appendChild(t);
      var mes = document.createElement('div'); mes.className = 'cal-mes';
      ['L', 'M', 'X', 'J', 'V', 'S', 'D'].forEach(function (d) { var s = document.createElement('span'); s.className = 'cal-dsem'; s.textContent = d; mes.appendChild(s); });
      var hueco = (m0.getDay() + 6) % 7;
      for (var h = 0; h < hueco; h++) mes.appendChild(document.createElement('span'));
      var dias = new Date(m0.getFullYear(), m0.getMonth() + 1, 0).getDate();
      for (var d = 1; d <= dias; d++) {
        var f = new Date(m0.getFullYear(), m0.getMonth(), d), b = document.createElement('button');
        b.type = 'button'; b.className = 'cal-dia'; b.textContent = d; b.dataset.f = iso(f);
        b.setAttribute('aria-label', larga(f));
        var pasado = f < hoy || (campo === 'salida' && entrada && f <= entrada);
        if (pasado) b.disabled = true;
        if (mismo(f, hoy)) b.classList.add('hoy');
        if (mismo(f, entrada)) b.classList.add('inicio');
        if (mismo(f, salida)) b.classList.add('fin');
        if (entrada && salida && f > entrada && f < salida) b.classList.add('en-rango');
        if (mismo(f, entrada) || mismo(f, salida)) b.setAttribute('aria-pressed', 'true');
        mes.appendChild(b);
      }
      cont.appendChild(mes);
    }
    bAnt.disabled = vista <= new Date(hoy.getFullYear(), hoy.getMonth(), 1);
    bSig.disabled = vista >= maxMes;
    actualizar();
  }
  function actualizar() {
    document.getElementById('val-entrada').textContent = entrada ? corta(entrada) : 'Elige fecha';
    document.getElementById('val-salida').textContent = salida ? corta(salida) : 'Elige fecha';
    document.querySelectorAll('.campo-fecha').forEach(function (c) { c.classList.toggle('activo', c.dataset.campo === campo); });
    document.getElementById('personas').textContent = personas;
    document.querySelector('[data-copia="entrada"]').textContent = entrada ? corta(entrada) : 'Elige fecha';
    document.querySelector('[data-copia="salida"]').textContent = salida ? corta(salida) : 'Elige fecha';
    document.querySelector('[data-copia="personas"]').textContent = personas;
    var r = document.getElementById('resumen'), n = noches();
    if (!entrada) r.textContent = 'Elige la fecha de entrada.';
    else if (!salida) r.textContent = 'Entrada el ' + larga(entrada) + '. Ahora elige la salida.';
    else r.textContent = n + (n === 1 ? ' noche' : ' noches') + ', del ' + larga(entrada) + ' al ' + larga(salida) + ', ' + personas + (personas === 1 ? ' persona.' : ' personas.');
    var txt = 'Hola, quería consultar disponibilidad y precio de la Casa Rural El Pocillo.';
    if (entrada) txt += '\nEntrada: ' + larga(entrada) + '.';
    if (salida) txt += '\nSalida: ' + larga(salida) + ' (' + n + (n === 1 ? ' noche' : ' noches') + ').';
    txt += '\nPersonas: ' + personas + '.';
    var c = calcular(), caja = document.getElementById('precio');
    caja.hidden = !c; caja.textContent = '';
    if (c) {
      var linea = function (et, t) { var e = document.createElement(et); e.textContent = t; caja.appendChild(e); };
      if (c.precio) { linea('strong', euros(c.precio)); linea('span', c.que + '. Precio orientativo por la casa entera, con las tarifas de 2026 y el IVA incluido. En festivos y puentes cambia.'); txt += '\nPrecio orientativo de la web: ' + euros(c.precio) + '.'; }
      else linea('span', c.nota);
      if (personas > 10) linea('span', 'A partir de 10 personas hay un suplemento.');
    }
    txt += '\nGracias.';
    document.getElementById('boton-wa').href = 'https://wa.me/' + TEL + '?text=' + encodeURIComponent(txt);
  }
  cont.addEventListener('click', function (e) {
    var b = e.target.closest('.cal-dia'); if (!b || b.disabled) return;
    var p = b.dataset.f.split('-'), f = new Date(+p[0], +p[1] - 1, +p[2]);
    if (campo === 'entrada' || !entrada || f <= entrada) { entrada = f; salida = null; campo = 'salida'; }
    else { salida = f; campo = 'entrada'; }
    pintar();
  });
  document.querySelectorAll('.campo-fecha').forEach(function (c) { c.addEventListener('click', function () { campo = c.dataset.campo; if (campo === 'salida' && !entrada) campo = 'entrada'; pintar(); }); });
  document.querySelectorAll('.br-campo').forEach(function (c) { c.addEventListener('click', function () {
    var ir = c.dataset.ir;
    if (ir !== 'personas') { campo = ir === 'salida' && entrada ? 'salida' : 'entrada'; pintar(); }
    document.getElementById('reserva').scrollIntoView({ block: 'start' });
  }); });
  bAnt.addEventListener('click', function () { vista = new Date(vista.getFullYear(), vista.getMonth() - 1, 1); pintar(); });
  bSig.addEventListener('click', function () { vista = new Date(vista.getFullYear(), vista.getMonth() + 1, 1); pintar(); });
  document.getElementById('menos').addEventListener('click', function () { if (personas > 1) { personas--; actualizar(); } });
  document.getElementById('mas').addEventListener('click', function () { if (personas < 15) { personas++; actualizar(); } });
  var anchoPrevio = nMeses(); window.addEventListener('resize', function () { var n = nMeses(); if (n !== anchoPrevio) { anchoPrevio = n; pintar(); } });
  pintar();
})();
