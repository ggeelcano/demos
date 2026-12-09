// EL PROBADOR — copia del probador virtual del reel de @victorpay (showroom):
// sala, modelo en el centro, prendas en tarjetas de cristal a los lados, pestañas por tipo,
// barra abajo con talla y «Añadir a la cesta», y barrido de luz al cambiar de prenda.
// Universal Partner: el mismo modelo, en la misma pose, con cada prenda de su tienda (fotos generadas con IA a partir de sus prendas).
(() => {
  const T = window.MSTienda, esc = document.getElementById('srEscena');
  if (!T || !esc || !T.MS.sala) return;
  const $ = (s, c = esc) => c.querySelector(s), $$ = (s, c = esc) => [...c.querySelectorAll(s)];
  const D = T.MS.sala, items = D.items, n = items.length;
  const cartas = $$('.sr-carta'), tabs = $$('.sr-tabs button'), fotos = $$('.sr-modelo img'), barrido = $('.sr-barrido');
  let i = 0, talla = null, frente = 0, turno = 0;
  const euro = T.euro, img = T.img;
  const prod = it => T.MS.P[it.pid];

  // coloca las tarjetas: la elegida queda detrás del modelo; las demás, a izquierda y derecha
  function colocar() {
    const W = esc.clientWidth, movil = W < 760;
    const cw = cartas[0].offsetWidth, mw = $('.sr-modelo').offsetWidth;
    const hueco = (movil ? mw * 0.36 : mw * 0.5) + cw * 0.5 + (movil ? 6 : 22), paso = cw + (movil ? 10 : 18);
    cartas.forEach((c, k) => {
      const o = k - i, a = Math.abs(o);
      const x = o === 0 ? 0 : Math.sign(o) * (hueco + (a - 1) * paso);
      const visibles = movil ? 2 : 3;
      c.style.transform = `translate(-50%, -50%) translateX(${x}px) scale(${o === 0 ? 0.7 : a === 1 ? 1 : a === 2 ? 0.92 : 0.84})`;
      c.style.opacity = o === 0 ? 0 : a <= visibles - 1 ? 1 : a === visibles ? 0.45 : 0;
      c.style.pointerEvents = o === 0 || a > visibles ? 'none' : 'auto';
      c.tabIndex = o === 0 || a > visibles ? -1 : 0;
      c.setAttribute('aria-pressed', o === 0);
    });
  }
  function barra() {
    const it = items[i], p = prod(it);
    $('.sr-b-img').src = img(it.pz);
    $('.sr-b-nombre').textContent = it.n;
    $('.sr-b-sub').textContent = it.sub;
    $('.sr-b-precio').textContent = it.logo ? `${euro(p.precio + T.precioDTF('10x10', 1))} con logo` : euro(p.precio);
    if (!talla || !p.tallas.includes(talla)) talla = p.tallas.includes('M') ? 'M' : p.tallas[0];
    $('.sr-tallas').innerHTML = p.tallas.map(t => `<button type="button" role="radio" aria-checked="${t === talla}" class="${t === talla ? 'on' : ''}" data-talla="${T.esc(t)}">${T.esc(t)}</button>`).join('');
    T.radios($('.sr-tallas'), 'button', b => { talla = b.dataset.talla; });
    tabs.forEach(t => { const on = t.dataset.cat === it.cat; t.classList.toggle('on', on); t.setAttribute('aria-selected', on); });
    esc.dataset.cat = it.cat;
  }
  async function vestir() {
    const it = items[i], src = img(it.mo), actual = fotos[frente];
    if (actual.getAttribute('src') === src) return;
    const t = ++turno;
    try { await T.cargar(src); } catch (e) { }
    if (t !== turno) return;
    const sig = fotos[1 - frente];
    sig.src = src; sig.alt = `El modelo con ${it.n.toLowerCase()} (${it.sub.toLowerCase()})`;
    sig.classList.add('on'); actual.classList.remove('on'); actual.alt = ''; frente = 1 - frente;
    if (!T.quieto) { barrido.style.setProperty('--mo', `url("${src}")`); barrido.classList.remove('va'); void barrido.offsetWidth; barrido.classList.add('va'); }
  }
  function ir(k) { i = ((k % n) + n) % n; colocar(); barra(); vestir(); }

  cartas.forEach((c, k) => c.addEventListener('click', () => ir(k)));
  tabs.forEach(t => t.addEventListener('click', () => ir(items.findIndex(x => x.cat === t.dataset.cat))));
  $('.sr-fl.prev').addEventListener('click', () => ir(i - 1));
  $('.sr-fl.next').addEventListener('click', () => ir(i + 1));
  esc.addEventListener('keydown', e => { if (e.target.closest('.sr-tallas')) return; if (e.key === 'ArrowRight') ir(i + 1); else if (e.key === 'ArrowLeft') ir(i - 1); });
  // deslizar con el dedo
  let x0 = null;
  esc.addEventListener('pointerdown', e => { if (e.target.closest('button, a')) return; x0 = e.clientX; });
  esc.addEventListener('pointerup', e => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) ir(i + (dx < 0 ? 1 : -1)); });
  $('.sr-add').addEventListener('click', () => {
    const it = items[i], p = prod(it);
    T.anadir(p.id, { talla, color: it.pcol, logo: it.logo, origen: fotos[frente], foto: img(it.pz) });
  });
  addEventListener('resize', colocar);
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { if (es[0].isIntersecting) colocar(); }, { threshold: 0.05 }).observe(esc);
  colocar(); barra();
})();
