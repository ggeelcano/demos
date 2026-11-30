(function () {
  'use strict';
  var doc = document.documentElement;
  var menosMovimiento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Menú móvil
  var btn = document.getElementById('menu-btn');
  var menu = document.getElementById('menu');
  function cerrarMenu() {
    menu.classList.remove('abierto');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', 'Abrir menú');
  }
  btn.addEventListener('click', function () {
    var abierto = menu.classList.toggle('abierto');
    btn.setAttribute('aria-expanded', abierto ? 'true' : 'false');
    btn.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
  });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) cerrarMenu(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.classList.contains('abierto')) { cerrarMenu(); btn.focus(); }
  });

  // Sombra de la cabecera al bajar
  var cab = document.getElementById('cabecera');
  function sombra() { cab.classList.toggle('con-sombra', window.scrollY > 8); }
  window.addEventListener('scroll', sombra, { passive: true });
  sombra();

  // Aparición suave de bloques
  if (!menosMovimiento && 'IntersectionObserver' in window) {
    doc.classList.add('js');
    var io = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('visto'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.aparece').forEach(function (el) { io.observe(el); });
  }

  // Formulario: compone el mensaje y abre WhatsApp
  var form = document.getElementById('formulario');
  var aviso = document.getElementById('f-aviso');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var nombre = form.nombre.value.trim();
    var empresa = form.empresa.value.trim();
    var tel = form.telefono.value.trim();
    var msg = form.mensaje.value.trim();
    form.nombre.removeAttribute('aria-invalid');
    form.mensaje.removeAttribute('aria-invalid');
    if (!nombre || !msg) {
      if (!nombre) form.nombre.setAttribute('aria-invalid', 'true');
      if (!msg) form.mensaje.setAttribute('aria-invalid', 'true');
      aviso.textContent = !nombre && !msg ? 'Escribe tu nombre y qué necesitas.' : (!nombre ? 'Escribe tu nombre.' : 'Cuéntanos qué necesitas.');
      (!nombre ? form.nombre : form.mensaje).focus();
      return;
    }
    aviso.textContent = '';
    var texto = 'Hola, soy ' + nombre + (empresa ? ' (' + empresa + ')' : '') + '.\n' + msg + (tel ? '\nMi teléfono: ' + tel : '');
    window.open('https://wa.me/34673992008?text=' + encodeURIComponent(texto), '_blank', 'noopener');
  });

  var anio = document.getElementById('anio');
  if (anio) anio.textContent = new Date().getFullYear();
})();
