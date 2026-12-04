(function () {
  // Aparición suave de bloques al hacer scroll
  var ap = document.querySelectorAll('.aparece');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    ap.forEach(function (el) { io.observe(el); });
  } else ap.forEach(function (el) { el.classList.add('visto'); });

  // Menú móvil
  var b = document.querySelector('.hamb'), m = document.getElementById('menu');
  if (b && m) {
    b.addEventListener('click', function () {
      var a = m.classList.toggle('abierto');
      b.setAttribute('aria-expanded', a ? 'true' : 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && m.classList.contains('abierto')) { m.classList.remove('abierto'); b.setAttribute('aria-expanded', 'false'); b.focus(); }
    });
  }

  // Mapa: se carga solo si el visitante lo pide (sin cookies de terceros de entrada)
  var bm = document.querySelector('[data-mapa]');
  if (bm) {
    bm.addEventListener('click', function () {
      var c = bm.closest('.mapa');
      c.innerHTML = '<iframe title="' + bm.getAttribute('data-titulo') + '" src="https://www.google.com/maps?q=39.4452514,-1.9596045&z=15&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>';
      c.classList.add('cargado');
      c.querySelector('iframe').focus(); // el botón desaparece: el foco pasa al mapa y no vuelve al principio de la página
    });
  }

  // Formulario de presupuesto
  var f = document.getElementById('form-presupuesto');
  if (f) {
    var qs = new URLSearchParams(location.search);
    ['producto', 'iml'].forEach(function (n) {
      var v = qs.get(n), s = f.querySelector('[name=' + n + ']');
      if (v && s) for (var i = 0; i < s.options.length; i++) if (s.options[i].value === v) s.selectedIndex = i;
    });
    if (qs.get('msg')) f.querySelector('[name=mensaje]').value = qs.get('msg');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!f.reportValidity()) return;
      var d = new FormData(f), L = f.dataset, lineas = [];
      f.querySelectorAll('[name]').forEach(function (el) {
        if (el.type === 'checkbox' || !d.get(el.name)) return;
        var lab = f.querySelector('label[for="' + el.id + '"]');
        lineas.push((lab ? lab.textContent.replace(/\s*\*$/, '') : el.name) + ': ' + d.get(el.name));
      });
      var asunto = L.asunto + ' - ' + (d.get('empresa') || d.get('nombre'));
      location.href = 'mailto:garpeber@garpeber.com?subject=' + encodeURIComponent(asunto) + '&body=' + encodeURIComponent(lineas.join('\n'));
    });
  }
})();
