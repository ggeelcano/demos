// EL PERCHERO (Universal Partner, sobre el de MS Diseño Textil v2) — portada de la tienda «HALE» del reel de @smartduke_technologies:
// una barra en perspectiva con las prendas colgadas; la de delante, grande, y las demás detrás, de canto.
// Se pasa de una a otra y, al tocar la prenda, se abre ahí mismo: talla, color, delante/detrás y a la cesta.
(() => {
  const T = window.MSTienda, esc = document.getElementById('pcEscena');
  if (!T || !esc || !T.MS.percha) return;
  const $ = (s, c = esc) => c.querySelector(s), $$ = (s, c = esc) => [...c.querySelectorAll(s)];
  const P = T.MS.percha, n = P.length, euro = T.euro, img = T.img;
  const prendas = $$('.pc-prenda'), rod = $('.pc-rod'), det = $('.pc-detalle');
  let i = 0, modo = 'rail', talla = null, vuelta = false;
  const col = new Array(n).fill(0);                          // color elegido de cada prenda
  const DX = [0, 0.105, 0.141, 0.17, 0.195, 0.216, 0.234, 0.25], S = [1, 0.8, 0.74, 0.69, 0.65, 0.61, 0.58, 0.55], PEND = 0.15;
  const actual = () => P[i], colorDe = k => P[k].colores[col[k]], prod = k => T.MS.P[colorDe(k).pid];

  function colocar() {
    const area = $('.pc-area'), W = area.clientWidth, H = area.clientHeight, movil = W < 820;
    const hx = W * (movil ? 0.36 : 0.27), hy = H * (movil ? 0.11 : 0.17), hF = H * (movil ? 0.64 : 0.62);
    const yd = movil ? 32 : H * 0.1;                                        // altura de la barra con la prenda abierta
    prendas.forEach((el, k) => {
      const q = ((k - i) % n + n) % n;
      let x, y, s, ry = 0, op = 1, z = 30 - q, h = hF;
      if (modo === 'detalle') {
        if (q === 0) { x = W * (movil ? 0.5 : 0.27); y = yd; s = 1; h = H * (movil ? 0.68 : 0.72); }
        else { x = W * 0.75; y = hy; s = 0.6; op = 0; ry = 66; }
      } else if (q === n - 1 && el.dataset.sale) { x = hx - W * 0.34; y = hy - W * 0.34 * PEND; s = 1.05; op = 0; }   // la que acaba de pasar sale por la izquierda
      else { const d = DX[Math.min(q, DX.length - 1)] * W * (movil ? 1.9 : 1); x = hx + d; y = hy + d * PEND; s = S[Math.min(q, S.length - 1)]; ry = q ? 66 : 0; if (q > 7 || x > W + 40) op = 0; }
      el.style.height = h + 'px';
      y -= h * s * 0.0253;                                                  // la barra pasa por dentro del gancho (ver _tools/v2-ganchos.js)
      el.style.transform = `translate(${x}px, ${y}px) translateX(-50%) scale(${s}) perspective(900px) rotateY(${ry}deg)`;
      el.style.opacity = op; el.style.zIndex = z;
      el.classList.toggle('delante', q === 0);
      el.style.pointerEvents = q === 0 ? 'auto' : 'none';
      $('button', el).tabIndex = q === 0 ? 0 : -1;
    });
    // la barra: en perspectiva en el perchero, recta en el detalle
    if (modo === 'detalle') { rod.style.transform = `translate(0px, ${yd}px) rotate(0deg)`; rod.style.width = (movil ? W : W * 0.5) + 'px'; }
    else { const x0 = hx - W * (movil ? 0.3 : 0.1), largo = W * (movil ? 0.9 : 0.36); rod.style.transform = `translate(${x0}px, ${hy - (hx - x0) * PEND}px) rotate(${Math.atan(PEND) * 180 / Math.PI}deg)`; rod.style.width = largo + 'px'; }
    esc.dataset.modo = modo;
  }
  function textos() {
    const p = actual(), c = colorDe(i);
    $('#pcN').textContent = String(i + 1).padStart(2, '0');
    $('.pc-cat').textContent = ' — ' + p.cat;
    $('#pcT1').textContent = p.n; $('#pcT2').textContent = 'en ' + c.n.toLowerCase();
    $('.pc-desc').textContent = p.desc;
    const q = prod(i); $('.pc-precio').textContent = euro(q.precio) + (c.logo ? ' + logo' : '');
    $('.pc-indice b').textContent = String(i + 1).padStart(2, '0');
    // detalle
    $('.pc-colores').innerHTML = p.colores.map((x, k) => `<button type="button" role="radio" aria-checked="${k === col[i]}" class="${k === col[i] ? 'on' : ''}" data-c="${k}">${T.esc(x.n)}</button>`).join('');
    if (p.colores.length > 1) T.radios($('.pc-colores'), 'button', b => { col[i] = +b.dataset.c; pintarPrenda(i); textos(); });
    $('.pc-col-caja').hidden = p.colores.length < 2;
    if (!talla || !q.tallas.includes(talla)) talla = q.tallas.includes('M') ? 'M' : q.tallas[Math.floor((q.tallas.length - 1) / 2)];
    $('.pc-tallas').innerHTML = q.tallas.map(t => `<button type="button" role="radio" aria-checked="${t === talla}" class="${t === talla ? 'on' : ''}" data-talla="${T.esc(t)}">${T.esc(t)}</button>`).join('');
      const logo = T.precioDTF('10x10', 1), logo101 = T.precioDTF('10x10', 101);
    const info = [['Personalización', c.logo ? `Precio con tu logo en el pecho (DTF de 10 × 10 cm): ${euro(q.precio + logo)} la unidad; baja a ${euro(q.precio + logo101)} a partir de 101. También en bordado.` : `Con tu logo bordado o en DTF en nuestro taller. Un logo de 10 × 10 cm en DTF suma ${euro(logo)} por prenda y baja con la cantidad.`], ['Tallas', q.tallas.join(', ') + '.'], ['Marca y plazo', `${q.marca}. Plazo de entrega: ${q.plazo}.`], ['Envío', 'Gratis en península a partir de 65 €. Por debajo, 4,99 €. O recógelo en la tienda de Valladolid.']];
    $('.pc-acordeon').innerHTML = info.map(([a, b]) => `<details><summary>${T.esc(a)}</summary><p>${T.esc(b)}</p></details>`).join('');
    $('.pc-caras').hidden = !c.pzb;
  }
  function pintarPrenda(k) { const c = colorDe(k), el = prendas[k]; $('.pc-f', el).src = img(c.pz); const b = $('.pc-b', el); if (c.pzb) b.src = img(c.pzb); else b.removeAttribute('src'); }
  function girar(v) { vuelta = v && !!colorDe(i).pzb; prendas[i].classList.toggle('vuelta', vuelta); $$('.pc-caras button').forEach(b => { const on = (b.dataset.cara === 'b') === vuelta; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); }
  function ir(k) {
    const antes = i; prendas.forEach(el => { delete el.dataset.sale; el.classList.remove('vuelta'); });
    i = ((k % n) + n) % n; vuelta = false;
    if (i === (antes + 1) % n) prendas[antes].dataset.sale = '1';
    colocar(); textos(); girar(false);
  }
  function abrir(v) {
    modo = v ? 'detalle' : 'rail'; det.hidden = !v; $('.pc-ver').hidden = v; $('.pc-volver').hidden = !v;
    if (!v) girar(false);
    colocar();
    if (v) $('.pc-volver').focus({ preventScroll: true }); else $('.pc-ver').focus({ preventScroll: true });
  }
  prendas.forEach((el, k) => $('button', el).addEventListener('click', () => { if (esc.dataset.arrastre) return; if (k === i && modo === 'rail') abrir(true); }));
  $('.pc-ver').addEventListener('click', () => abrir(true));
  $('.pc-volver').addEventListener('click', () => abrir(false));
  $('.pc-prev').addEventListener('click', () => ir(i - 1));
  $('.pc-next').addEventListener('click', () => ir(i + 1));
  $$('.pc-caras button').forEach(b => b.addEventListener('click', () => girar(b.dataset.cara === 'b')));
  $('.pc-add').addEventListener('click', () => {
    const c = colorDe(i), q = prod(i);
    T.anadir(q.id, { talla, color: c.pcol, logo: c.logo, origen: $('.pc-f', prendas[i]), foto: img(c.pz) });
  });
  $('.pc-mas').addEventListener('click', () => { const c = colorDe(i); T.ficha(c.pid, { talla, logo: c.logo, color: c.pcol }); });
  // arrastrar: en el perchero pasa de prenda; en el detalle le da la vuelta
  let x0 = null;
  esc.addEventListener('pointerdown', e => { if (e.target.closest('.pc-txt, .pc-ctl, .pc-volver')) return; x0 = e.clientX; });
  esc.addEventListener('pointerup', e => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) < 45) return; esc.dataset.arrastre = '1'; setTimeout(() => delete esc.dataset.arrastre, 80); if (modo === 'detalle') girar(!vuelta); else ir(i + (dx < 0 ? 1 : -1)); });
  esc.addEventListener('keydown', e => { if (e.target.closest('.pc-tallas, .pc-colores, .pc-acordeon')) return; if (e.key === 'ArrowRight') ir(i + 1); else if (e.key === 'ArrowLeft') ir(i - 1); else if (e.key === 'Escape' && modo === 'detalle') abrir(false); });
  addEventListener('resize', colocar);
  prendas.forEach((el, k) => pintarPrenda(k));
  colocar(); textos();
})();
