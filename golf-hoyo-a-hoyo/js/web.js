// Menú del móvil, fecha del día y buscador de la hemeroteca
(function () {
  var b = document.querySelector('.hamb'), m = document.getElementById('menu');
  if (b && m) b.addEventListener('click', function () {
    var a = m.classList.toggle('abierto');
    b.setAttribute('aria-expanded', a ? 'true' : 'false');
    b.setAttribute('aria-label', a ? 'Cerrar menú' : 'Abrir menú');
  });
  var h = document.querySelector('[data-hoy]');
  if (h) { var f = new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); h.textContent = f.charAt(0).toUpperCase() + f.slice(1); }
  var q = document.getElementById('q');
  if (q) q.addEventListener('input', function () {
    var t = q.value.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''), n = 0;
    document.querySelectorAll('.hemeroteca li').forEach(function (li) {
      var ok = !t || li.textContent.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').indexOf(t) > -1;
      li.hidden = !ok; if (ok) n++;
    });
    document.querySelectorAll('.hemeroteca section').forEach(function (s) { s.hidden = !s.querySelector('li:not([hidden])'); });
    document.querySelector('.sin-res').hidden = n > 0;
  });
})();
