/* DIANA ÁLBUMES · cuentos personalizados (22-dic-2026)
   - El nombre y la edad cambian en la portada y en los textos mientras se escriben.
   - El libro se abre y se pasa tocándolo, arrastrando, con las flechas o con el teclado.
   - La foto se queda en el navegador: no se envía a ningún sitio. En la muestra el dibujo es siempre el de ejemplo.
   - En pantalla estrecha se ve una página cada vez; en ancha, la doble página. */
(function () {
  'use strict';
  var D = document, R = D.querySelector('[data-cuento]'); if (!R) return;
  var $ = function (s, r) { return (r || R).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || R).querySelectorAll(s)); };
  var NUM = { 3: 'tres', 4: 'cuatro', 5: 'cinco', 6: 'seis', 7: 'siete', 8: 'ocho', 9: 'nueve', 10: 'diez' };
  var EJ = 'Leo', RESTO = 'y la ballena de la ría';
  var st = { nombre: EJ, edad: 6, tapa: 'dura', paso: 0 };
  var mesa = $('[data-mesa]'), vaiven = $('[data-vaiven]'), libro = $('[data-libro]'), hojas = $$('[data-hoja]');
  var estrecha = window.matchMedia('(max-width: 640px)');
  var u = 18;

  /* ── Dónde está cada pieza en cada parada ── */
  var ANCHO = [{ t: 0, x: -25, r: 'Portada' }, { t: 1, x: 0, r: 'Por dentro, 1 de 2' }, { t: 2, x: 0, r: 'Por dentro, 2 de 2' }, { t: 3, x: 25, r: 'Contraportada' }];
  var MOVIL = [{ t: 0, x: -25, r: 'Portada' }, { t: 1, x: 25, r: 'Por dentro, 1 de 4' }, { t: 1, x: -25, r: 'Por dentro, 2 de 4' }, { t: 2, x: 25, r: 'Por dentro, 3 de 4' }, { t: 2, x: -25, r: 'Por dentro, 4 de 4' }, { t: 3, x: 25, r: 'Contraportada' }];
  function paradas() { return estrecha.matches ? MOVIL : ANCHO; }
  function grosor() { return st.tapa === 'dura' ? [0.34, 0.95, 0.34] : [0.07, 0.95, 0.07]; }
  function postura(n) {
    var p = paradas()[n], g = grosor(), e = estrecha.matches, cerrado = p.t === 0 || p.t === 3, s = cerrado ? (e ? 1 : 1.08) : 1;
    // cerrado y girado ocupa menos ancho: se centra con lo que se ve de verdad
    var v = { x: cerrado ? p.x * s * 0.925 : p.x, rx: cerrado ? (e ? 5 : 7) : (e ? 3 : 13), ry: p.t === 0 ? -25 : p.t === 3 ? 25 : 0, s: s };
    for (var i = 0; i < 3; i++) {
      var z = g[i] / 2, j;
      if (i < p.t) { for (j = 0; j < i; j++) z += g[j]; } else { for (j = i + 1; j < 3; j++) z += g[j]; }
      v['r' + i] = i < p.t ? -180 : 0; v['z' + i] = z;
    }
    // abierto, los dos lados llegan a la misma altura: apertura plana, sin escalón en el centro
    v.b0 = p.t === 1 ? 1 : 0; v.b1 = p.t === 2 ? 1 : 0;
    return v;
  }
  function mezcla(a, b, k) { var o = {}; for (var c in a) o[c] = a[c] + (b[c] - a[c]) * k; return o; }
  var ahora = null, bloques = $$('[data-bloque]'), sueloI = $('.cu-suelo--i'), sueloD = $('.cu-suelo--d');
  function coloca(v) {
    ahora = v; var g = grosor();
    libro.style.transform = 'translateX(' + v.x.toFixed(3) + '%) rotateX(' + v.rx.toFixed(2) + 'deg) rotateY(' + v.ry.toFixed(2) + 'deg) scale(' + v.s.toFixed(4) + ')';
    hojas.forEach(function (h, i) { h.style.transform = 'translateZ(' + (v['z' + i] * u).toFixed(2) + 'px) rotateY(' + v['r' + i].toFixed(2) + 'deg)'; });
    bloques.forEach(function (b, i) {
      var alto = v['b' + i], z = (g[i * 2] / 2 + g[1] * alto) * u + 0.3;
      b.style.transform = (i ? '' : 'rotateY(180deg) ') + 'translateZ(' + z.toFixed(2) + 'px)'; b.style.setProperty('--alto', alto.toFixed(3));
    });
    // la sombra de cada lado sigue a la tapa que baja o que sube
    var si = Math.max(0, -Math.cos(v.r0 * Math.PI / 180)), sd = Math.max(0, Math.cos(v.r2 * Math.PI / 180));
    sueloI.style.opacity = si; sueloI.style.transform = 'scaleX(' + Math.max(0.01, si).toFixed(3) + ')'; sueloD.style.opacity = sd; sueloD.style.transform = 'scaleX(' + Math.max(0.01, sd).toFixed(3) + ')';
  }
  var cuadro = 0, quieto = window.matchMedia('(prefers-reduced-motion: reduce)');
  function mueve(hasta, ms) {
    cancelAnimationFrame(cuadro); var desde = ahora, t0 = 0;
    if (!desde || quieto.matches || D.documentElement.classList.contains('quieto')) return coloca(hasta);
    var paso = function (t) {
      if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms), s = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      coloca(k < 1 ? mezcla(desde, hasta, s) : hasta); if (k < 1) cuadro = requestAnimationFrame(paso);
    };
    cuadro = requestAnimationFrame(paso);
  }
  /* cerrado se mueve un poco solo; al abrirlo se queda quieto sin dar un salto */
  function mece(si) {
    if (si) { vaiven.style.transition = ''; vaiven.style.transform = ''; vaiven.classList.add('is-vivo'); return; }
    if (!vaiven.classList.contains('is-vivo')) return;
    var m = getComputedStyle(vaiven).transform;
    vaiven.classList.remove('is-vivo'); vaiven.style.transform = m === 'none' ? 'rotateY(0deg)' : m;
    vaiven.offsetWidth; vaiven.style.transition = 'transform .9s ease'; vaiven.style.transform = 'rotateY(0deg)';
  }
  var otraVez;
  function ir(n, ms) {
    var P = paradas(); st.paso = Math.max(0, Math.min(P.length - 1, n));
    var t = P[st.paso].t, cerrado = t === 0 || t === 3;
    mece(false); clearTimeout(otraVez); if (cerrado) otraVez = setTimeout(function () { mece(true); }, 2600);
    mueve(postura(st.paso), ms || 1100);
    $('[data-rotulo]').textContent = P[st.paso].r;
    $('[data-ant]').disabled = st.paso === 0; $('[data-sig]').disabled = st.paso === P.length - 1;
    mesa.setAttribute('aria-label', 'Vista previa del cuento: ' + P[st.paso].r);
  }

  /* ── Medidas: --u es 1 cm del libro ── */
  var anchoVisto = 0;
  function medir(aviso) {
    // en el móvil salta también al esconderse la barra del navegador o al salir el teclado: si el ancho no cambia, no se toca nada
    var w = libro.offsetWidth; if (aviso && w === anchoVisto) return; anchoVisto = w;
    u = w / 41; R.style.setProperty('--u', u.toFixed(3) + 'px');
    var g = grosor(); hojas.forEach(function (h, i) { h.style.setProperty('--g', Math.max(1, g[i] * u).toFixed(2) + 'px'); });
    R.style.setProperty('--gp', (g[1] * u).toFixed(2) + 'px'); ajustaTitulo(); cancelAnimationFrame(cuadro); coloca(postura(st.paso));
  }
  function ajustaTitulo() {
    var b = $('.cu-titulo b'), i = $('.cu-titulo i'); b.style.setProperty('--k', 1);
    var cabe = b.clientWidth, mide = i.offsetWidth; b.style.setProperty('--k', mide > cabe ? (cabe / mide).toFixed(3) : 1);
  }

  /* ── Nombre, edad y tapa ── */
  function limpio(s) { s = String(s).replace(/\s+/g, ' ').replace(/^ /, ''); return s ? s.charAt(0).toLocaleUpperCase('es') + s.slice(1) : ''; }
  function escribe() {
    var n = st.nombre.trim() || '…';
    $$('[data-n]').forEach(function (e) { e.textContent = n; });
    $$('[data-e]').forEach(function (e) { e.textContent = NUM[st.edad]; });
    $('[data-titulo]').textContent = n + ' ' + RESTO;
    $('[data-detalle]').textContent = (st.tapa === 'dura' ? 'Tapa dura' : 'Tapa blanda') + ', 20 x 20 cm';
    ajustaTitulo();
  }
  var campo = $('[data-nombre]');
  campo.addEventListener('input', function () { st.nombre = limpio(campo.value); escribe(); $('[data-dicho]').textContent = ''; });
  campo.addEventListener('blur', function () { campo.value = st.nombre = limpio(campo.value).trim(); escribe(); });
  $('[data-edad]').addEventListener('change', function (e) { st.edad = +e.target.value; escribe(); });
  $$('[data-tapa-op]').forEach(function (b) {
    b.addEventListener('click', function () {
      st.tapa = b.getAttribute('data-tapa-op'); R.setAttribute('data-tapa', st.tapa);
      $$('[data-tapa-op]').forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      medir(); escribe();
    });
  });

  /* ── Pasar las páginas ── */
  $('[data-ant]').addEventListener('click', function () { ir(st.paso - 1); });
  $('[data-sig]').addEventListener('click', function () { ir(st.paso + 1); });
  mesa.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ir(st.paso + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); ir(st.paso - 1); }
  });
  var tira = null;
  mesa.addEventListener('pointerdown', function (e) { if (e.button) return; tira = { x: e.clientX, y: e.clientY, k: 0, d: 0, id: e.pointerId }; });
  mesa.addEventListener('pointermove', function (e) {
    if (!tira || e.pointerId !== tira.id) return;
    var dx = e.clientX - tira.x, dy = e.clientY - tira.y;
    if (!tira.d) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
      tira.d = 1; mece(false); cancelAnimationFrame(cuadro); mesa.classList.add('is-arrastrando'); try { mesa.setPointerCapture(e.pointerId); } catch (x) { /* sin captura */ }
    }
    var hacia = dx < 0 ? 1 : -1, n = st.paso + hacia, hay = n >= 0 && n < paradas().length;
    tira.k = Math.min(1, Math.abs(dx) / (mesa.clientWidth * (estrecha.matches ? 0.8 : 0.55))) * (hay ? 1 : 0); tira.n = n;
    coloca(hay ? mezcla(postura(st.paso), postura(n), tira.k) : postura(st.paso));
  });
  function suelta(e) {
    if (!tira || (e && e.pointerId !== tira.id)) return;
    var t = tira; tira = null; mesa.classList.remove('is-arrastrando');
    if (t.d) { ir(e && e.type === 'pointerup' && t.k > 0.18 ? t.n : st.paso, 700); return; }
    if (!e || e.type !== 'pointerup' || Math.abs(e.clientX - t.x) > 8 || Math.abs(e.clientY - t.y) > 8) return;
    var P = paradas(), c = mesa.getBoundingClientRect(), medio = c.left + c.width / 2;
    if (st.paso === 0) ir(1); else if (st.paso === P.length - 1) ir(st.paso - 1); else ir(st.paso + (e.clientX >= medio ? 1 : -1));
  }
  mesa.addEventListener('pointerup', suelta); mesa.addEventListener('pointercancel', suelta);

  /* ── La foto ── */
  var foto = $('[data-foto]'), EJ_FOTO = foto.getAttribute('src'), zona = $('[data-zona]'), aviso = $('[data-aviso]'), pie = $('[data-pie-dibujo]'), entrada = $('[data-entrada]'), urlFoto = null;
  function di(html) { aviso.innerHTML = html; aviso.hidden = !html; }
  function usa(f) {
    if (!f) return;
    if (!/^image\//.test(f.type) && !/\.(jpe?g|png|webp|heic|heif)$/i.test(f.name)) return di('Eso no es una foto. Prueba con un JPG o un PNG.');
    var url = URL.createObjectURL(f), im = new Image();
    im.onload = function () {
      if (urlFoto) URL.revokeObjectURL(urlFoto); urlFoto = url; foto.src = url; foto.alt = 'La foto que has subido'; pie.textContent = 'Dibujo de ejemplo';
      di('Esto es una muestra y el dibujo sigue siendo el de Leo. En la tienda se dibuja a partir de tu foto. <button type="button" data-volver>Volver a la foto de ejemplo</button>');
    };
    im.onerror = function () { URL.revokeObjectURL(url); di('No se puede abrir esa foto. Prueba con un JPG o un PNG.'); };
    im.src = url;
  }
  entrada.addEventListener('change', function () { usa(entrada.files[0]); entrada.value = ''; });
  ['dragenter', 'dragover'].forEach(function (n) { zona.addEventListener(n, function (e) { e.preventDefault(); zona.classList.add('is-encima'); }); });
  ['dragleave', 'drop'].forEach(function (n) { zona.addEventListener(n, function (e) { e.preventDefault(); zona.classList.remove('is-encima'); }); });
  zona.addEventListener('drop', function (e) { usa(e.dataTransfer && e.dataTransfer.files[0]); });
  aviso.addEventListener('click', function (e) {
    if (!e.target.closest('[data-volver]')) return;
    foto.src = EJ_FOTO; foto.alt = 'Foto de ejemplo: un niño rubio de pelo rizado'; pie.textContent = 'Así sale en el cuento'; di('');
    if (urlFoto) { URL.revokeObjectURL(urlFoto); urlFoto = null; } entrada.focus();
  });

  /* ── Al pedido ── */
  $('[data-anadir-cuento]').addEventListener('click', function () {
    var dicho = $('[data-dicho]');
    if (!st.nombre.trim()) { dicho.textContent = 'Falta el nombre.'; campo.focus(); return; }
    var n = st.nombre.trim();
    window.DN_ANADIR({ id: 'cuento:' + [n, st.edad, st.tapa].join(':'), slug: 'cuento-ballena', nombre: 'Cuento «' + n + ' ' + RESTO + '»', detalle: (st.tapa === 'dura' ? 'Tapa dura' : 'Tapa blanda') + ' · 20 x 20 cm · ' + st.edad + ' años', img: 'assets/cuento/mini.webp', pvp: null, cant: 1 });
    dicho.innerHTML = 'Añadido al pedido. <a href="cesta.html" style="text-decoration:underline">Ver el carrito</a>';
  });

  /* ── Arranque: primero la portada; las páginas de dentro, cuando ya se ve ── */
  estrecha.addEventListener('change', function () { var t = (estrecha.matches ? ANCHO : MOVIL)[st.paso].t; ir(paradas().map(function (p) { return p.t; }).indexOf(t)); medir(); });
  window.addEventListener('resize', medir);
  escribe(); medir(); ir(0); mece(true);
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(ajustaTitulo);
  var dentro = function () { $$('img[data-src]').forEach(function (i) { i.src = i.getAttribute('data-src'); i.removeAttribute('data-src'); }); };
  if (D.readyState === 'complete') dentro(); else window.addEventListener('load', dentro);
})();
