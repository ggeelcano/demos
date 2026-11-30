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

  // Aparición suave
  if (!menosMovimiento && 'IntersectionObserver' in window) {
    doc.classList.add('js');
    var io = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('visto'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.aparece').forEach(function (el) { io.observe(el); });
  }

  // Hoja de pedido: compone el mensaje y abre WhatsApp
  var form = document.getElementById('pedido');
  var aviso = document.getElementById('f-aviso');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var negocio = form.negocio.value.trim();
    var pueblo = form.pueblo.value.trim();
    var tel = form.telefono.value.trim();
    var pedido = form.pedido.value.trim();
    var dia = form.dia.value.trim();
    form.negocio.removeAttribute('aria-invalid');
    form.pedido.removeAttribute('aria-invalid');
    if (!negocio || !pedido) {
      if (!negocio) form.negocio.setAttribute('aria-invalid', 'true');
      if (!pedido) form.pedido.setAttribute('aria-invalid', 'true');
      aviso.textContent = !negocio && !pedido ? 'Escribe el nombre de tu negocio y el pedido.' : (!negocio ? 'Escribe el nombre de tu negocio.' : 'Escribe qué necesitas.');
      (!negocio ? form.negocio : form.pedido).focus();
      return;
    }
    aviso.textContent = '';
    var texto = 'Hola, pedido de ' + negocio + (pueblo ? ' (' + pueblo + ')' : '') + ':\n' + pedido +
      (dia ? '\nReparto: ' + dia : '') + (tel ? '\nTeléfono: ' + tel : '');
    window.open('https://wa.me/34667491990?text=' + encodeURIComponent(texto), '_blank', 'noopener');
  });

  var anio = document.getElementById('anio');
  if (anio) anio.textContent = new Date().getFullYear();
})();
