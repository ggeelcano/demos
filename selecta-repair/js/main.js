(function () {
  var TEL = '34624305077';
  var wa = function (texto) { return 'https://wa.me/' + TEL + '?text=' + encodeURIComponent(texto); };

  // Menú móvil
  var boton = document.querySelector('.menu-boton');
  var menu = document.getElementById('menu');
  if (boton && menu) {
    var cerrar = function () { menu.classList.remove('abierto'); boton.setAttribute('aria-expanded', 'false'); boton.setAttribute('aria-label', 'Abrir menú'); };
    boton.addEventListener('click', function () {
      var abierto = menu.classList.toggle('abierto');
      boton.setAttribute('aria-expanded', abierto ? 'true' : 'false');
      boton.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
    });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) cerrar(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('abierto')) { cerrar(); boton.focus(); } });
  }

  // Enlaces de producto: WhatsApp con el producto ya escrito
  document.querySelectorAll('[data-producto]').forEach(function (a) {
    a.href = wa('Hola, quería información sobre ' + a.getAttribute('data-producto') + '.');
  });

  // Carrusel (sin avance automático)
  var pista = document.getElementById('pista');
  if (pista) {
    var slides = pista.children;
    var puntos = document.querySelectorAll('.slider__puntos button');
    var actual = 0;
    var ir = function (i) {
      actual = (i + slides.length) % slides.length;
      pista.scrollTo({ left: slides[actual].offsetLeft - pista.offsetLeft, behavior: 'smooth' });
    };
    var marcar = function () {
      var i = Math.round(pista.scrollLeft / pista.clientWidth);
      actual = i;
      puntos.forEach(function (p, k) { if (k === i) p.setAttribute('aria-current', 'true'); else p.removeAttribute('aria-current'); });
    };
    document.querySelector('.slider__flecha--ant').addEventListener('click', function () { ir(actual - 1); });
    document.querySelector('.slider__flecha--sig').addEventListener('click', function () { ir(actual + 1); });
    puntos.forEach(function (p, k) { p.addEventListener('click', function () { ir(k); }); });
    var t;
    pista.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(marcar, 80); });
  }

  // Formulario de contacto a WhatsApp
  var form = document.getElementById('form-contacto');
  if (form) {
    var msg = document.getElementById('f-mensaje');
    var error = document.getElementById('f-mensaje-error');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var txt = msg.value.trim();
      if (!txt) { msg.setAttribute('aria-invalid', 'true'); error.hidden = false; msg.focus(); return; }
      msg.removeAttribute('aria-invalid'); error.hidden = true;
      var nombre = form.nombre.value.trim();
      window.open(wa('Hola' + (nombre ? ', soy ' + nombre : '') + '. ' + txt), '_blank', 'noopener');
    });
  }

  var anio = document.getElementById('anio');
  if (anio) anio.textContent = new Date().getFullYear();
})();
