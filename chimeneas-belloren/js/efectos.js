// «¿Qué estufa necesito?»: m² × altura = m³ y las estufas cuya ficha dice que calientan al menos ese volumen.
// Solo usa el «volumen calefactable» de cada ficha (campo vol de datos.js); las que no lo tienen no salen.
(function () {
  var P = window.PRODUCTOS || [];
  var LENA = ['estufas-de-lena', 'estufas-lena-fundicion', 'chimeneas-metalicas', 'insertables-de-lena', 'inserts-fundicion', 'hornos-de-lena'];
  var eur = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });
  var num = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 });
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var tipoDe = function (p) { var c = p.c || []; if (c.indexOf('estufas-de-pellets') >= 0 || c.some(function (x) { return /pellet/.test(x); })) return 'pellet'; return c.some(function (x) { return LENA.indexOf(x) >= 0; }) ? 'lena' : 'otro'; };
  var CAT = { 'estufas-de-lena': 'Estufa de leña', 'estufas-lena-fundicion': 'Estufa de leña en fundición', 'chimeneas-metalicas': 'Chimenea metálica', 'insertables-de-lena': 'Insertable de leña', 'inserts-fundicion': 'Insertable en fundición', 'hornos-de-lena': 'Horno de leña' };
  var familia = function (p) { for (var k in CAT) if ((p.c || []).indexOf(k) >= 0) return CAT[k]; return ''; };

  document.querySelectorAll('[data-calc]').forEach(function (caja) {
    var f = caja.querySelector('form'), res = caja.querySelector('.calc-res');
    var muestra = 8;
    function calcular(e) {
      if (e) e.preventDefault();
      var m2 = parseFloat(String(f.m2.value).replace(',', '.')), alto = parseFloat(String(f.alto.value).replace(',', '.')) || 2.5;
      var tipo = (f.querySelector('input[name=tipo]:checked') || {}).value || 'todas';
      if (!(m2 > 0)) { res.innerHTML = '<p class="calc-msg">Escribe los metros cuadrados de la zona que quieres calentar.</p>'; return; }
      var m3 = Math.round(m2 * alto);
      var l = P.filter(function (p) { return p.vol && p.st !== 'ago' && p.vol >= m3 && (tipo === 'todas' || tipoDe(p) === tipo); })
        .sort(function (a, b) { return a.vol - b.vol || a.p - b.p; });
      var cab = '<p class="calc-total"><strong>' + num.format(m2) + ' m² × ' + num.format(alto) + ' m = ' + num.format(m3) + ' m³.</strong> ';
      if (!l.length) {
        res.innerHTML = cab + (tipo === 'pellet' ? 'Nuestras fichas de estufas de pellet no indican el volumen calefactable, así que no podemos filtrarlas por metros.' : 'Ninguna de nuestras fichas indica un volumen calefactable tan grande.') + ' Llámanos al <a href="tel:+34964633019">964 63 30 19</a> y te decimos cuál te conviene.</p>';
        return;
      }
      var filas = l.slice(0, muestra).map(function (p) {
        var url = 'producto.html?p=' + encodeURIComponent(p.s);
        var vs = (p.v || []);
        var boton = vs.length > 1 ? '<a class="btn bsec" href="' + url + '">Elegir opción</a>' : '<button class="btn" type="button" data-add="' + p.id + '" data-var="' + (vs[0] ? vs[0].id : 0) + '">Añadir a la cesta</button>';
        return '<li class="calc-fila"><a class="calc-img" href="' + url + '" tabindex="-1" aria-hidden="true"><img src="' + esc(p.i[0] || 'img/sin-foto.webp') + '" alt="" loading="lazy" width="120" height="120"></a>' +
          '<div class="calc-nom"><span class="calc-fam">' + esc(familia(p)) + '</span><a href="' + url + '">' + esc(p.n) + '</a></div>' +
          '<dl class="calc-dat"><div><dt>Potencia</dt><dd>' + esc(p.kw || '—') + '</dd></div><div><dt>Calienta</dt><dd>' + 'hasta ' + num.format(p.vol) + ' m³</dd></div></dl>' +
          '<div class="calc-pre">' + (vs.length > 1 ? '<span>desde</span> ' : '') + eur.format(p.p) + '</div>' + boton + '</li>';
      }).join('');
      res.innerHTML = cab + l.length + (l.length === 1 ? ' producto cubre' : ' productos cubren') + ' ese volumen según su ficha. Las ordenamos de la más ajustada a la más holgada.</p><ul class="calc-lista">' + filas + '</ul>' +
        (l.length > muestra ? '<button class="btn bsec calc-mas" type="button">Ver las ' + l.length + '</button>' : '');
      var mas = res.querySelector('.calc-mas'); if (mas) mas.onclick = function () { muestra = 999; calcular(); };
    }
    f.addEventListener('submit', function (e) { muestra = 8; calcular(e); });
    calcular();
    f.addEventListener('change', function (e) { if (e.target.name === 'tipo' && res.innerHTML) { muestra = 8; calcular(); } });
  });

  // ficha de producto: bloque de datos clave sacados de su ficha técnica, debajo del precio
  if (document.body.dataset.pag === 'producto') {
    var slug = new URLSearchParams(location.search).get('p'), pr = P.filter(function (x) { return x.s === slug; })[0];
    var pon = function () {
      var ref = document.querySelector('.f-precio'); if (!pr || !pr.dk || !ref || document.querySelector('.clave')) return !!ref;
      var dl = document.createElement('dl'); dl.className = 'clave';
      dl.innerHTML = pr.dk.map(function (d) { return '<div><dt>' + esc(d[0]) + '</dt><dd>' + esc(d[1]) + '</dd></div>'; }).join('');
      ref.parentNode.insertBefore(dl, ref.nextSibling); return true;
    };
    if (!pon()) { var n = 0, t = setInterval(function () { if (pon() || ++n > 40) clearInterval(t); }, 100); }
  }
})();
