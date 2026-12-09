// LA ÓRBITA — copia de la sección de productos flotando del reel de @ngocbuildswebsites:
// las prendas flotan en órbita; la de delante da el título y el precio; al tocar una se queda sola en grande
// con sus tallas y «Añadir a la cesta», y abajo las miniaturas para saltar de una a otra. Ropa Laboral Online: su calzado de seguridad.
(() => {
  const T = window.MSTienda, esc = document.getElementById('obEscena');
  if (!T || !esc || !T.MS.orbita) return;
  const $ = (s, c = esc) => c.querySelector(s), $$ = (s, c = esc) => [...c.querySelectorAll(s)];
  const O = { items: T.MS.orbita }, n = O.items.length, euro = T.euro, img = T.img;
  const items = $$('.ob-item'), minis = $$('.ob-minis button'), foco = $('.ob-foco');
  let i = 0, modo = 'orbita', talla = null;
  const dos = k => String(k + 1).padStart(2, '0');

  function colocar() {
    const W = esc.clientWidth, H = esc.clientHeight, movil = W < 820;
    items.forEach((el, k) => {
      const q = ((k - i) % n + n) % n;
      let x, y, s, rot, op = 1, z;
      if (modo === 'foco') {
        if (q === 0) { x = W * (movil ? 0.5 : 0.36); y = H * (movil ? 0.25 : 0.47); s = movil ? 1.05 : 1.3; rot = -5; z = 30; }
        else { x = W * (movil ? 0.5 : 0.36) + (q <= n / 2 ? 1 : -1) * W * 0.5; y = H * 0.4; s = 0.5; rot = 0; op = 0; z = 1; }
      } else {
        const a = q / n * Math.PI * 2 + Math.PI / 2;                       // q = 0 → abajo, delante
        const cx = W * (movil ? 0.5 : 0.63), cy = H * (movil ? 0.53 : 0.43), rx = W * (movil ? 0.36 : 0.28), ry = H * (movil ? 0.14 : 0.21);
        const prof = (Math.sin(a) + 1) / 2;                                // 1 delante … 0 al fondo
        x = cx + Math.cos(a) * rx; y = cy + Math.sin(a) * ry;
        s = 0.34 + Math.pow(prof, 2.2) * (movil ? 0.86 : 0.8); rot = -12 + Math.cos(a) * 15; z = Math.round(prof * 20) + 2;   // sin transparencia: las de atrás solo se ven más pequeñas, como en el vídeo
      }
      el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${s}) rotate(${rot}deg)`;
      el.style.opacity = op; el.style.zIndex = z;
      el.classList.toggle('delante', q === 0);
      el.style.pointerEvents = op < 0.2 ? 'none' : 'auto';
      $('button', el).tabIndex = op < 0.2 ? -1 : 0;
    });
    esc.dataset.modo = modo;
  }
  function textos() {
    const it = O.items[i];
    $('.ob-n').textContent = `${dos(i)} / ${dos(n - 1)}`;
    $('.ob-titulo').textContent = it.t;
    $('.ob-f-titulo').textContent = it.t;
    $('.ob-precio').textContent = `${it.marca} · ${euro(it.precio)}`; $('.ob-f-precio').textContent = `${it.marca} · ${euro(it.precio)}`;
    talla = null; $('.ob-tallas').innerHTML = it.tallas.map(t => `<button type="button" aria-pressed="false" data-talla="${T.esc(t)}">${T.esc(t)}</button>`).join(''); boton();
    $('.ob-cuenta').textContent = `${dos(i)} / ${dos(n - 1)}`;
    $('.ob-scrub i').style.transform = `translateX(${i * 100}%)`;
    minis.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-current', k === i ? 'true' : 'false'); });
  }
  function boton() { const b = $('.ob-add'); b.disabled = !talla; b.textContent = talla ? 'Añadir a la cesta' : 'Elige una talla'; }
  function ir(k) { i = ((k % n) + n) % n; colocar(); textos(); }
  function abrir(v) { modo = v ? 'foco' : 'orbita'; foco.hidden = !v; $('.ob-pie').hidden = !v; colocar(); if (v) $('.ob-cerrar').focus({ preventScroll: true }); }

  items.forEach((el, k) => $('button', el).addEventListener('click', () => { if (esc.dataset.arrastre) return; if (k !== i) ir(k); else abrir(modo !== 'foco'); }));
  $('.ob-ver').addEventListener('click', () => abrir(true));
  $('.ob-cerrar').addEventListener('click', () => { abrir(false); $('.ob-ver').focus({ preventScroll: true }); });
  minis.forEach((b, k) => b.addEventListener('click', () => ir(k)));
  $('.ob-prev').addEventListener('click', () => ir(i - 1));
  $('.ob-next').addEventListener('click', () => ir(i + 1));
  $('.ob-tallas').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; talla = b.dataset.talla; $$('.ob-tallas button').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); boton(); });
  $('.ob-add').addEventListener('click', () => {
    if (!talla) return; const it = O.items[i];
    T.anadir(it.pid, { talla, origen: $('img', items[i]), foto: img(it.img) });
  });
  $('.ob-disenar').addEventListener('click', () => T.ficha(O.items[i].pid, { talla }));
  $('.ob-scrub').addEventListener('click', e => { const r = e.currentTarget.getBoundingClientRect(); ir(Math.min(n - 1, Math.floor((e.clientX - r.left) / r.width * n))); });
  let x0 = null;
  esc.addEventListener('pointerdown', e => { if (e.target.closest('.ob-foco, .ob-pie, .ob-txt, .ob-scrub')) return; x0 = e.clientX; });
  esc.addEventListener('pointerup', e => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) < 45) return; esc.dataset.arrastre = '1'; setTimeout(() => delete esc.dataset.arrastre, 80); ir(i + (dx < 0 ? 1 : -1)); });
  esc.addEventListener('keydown', e => { if (e.key === 'ArrowRight') ir(i + 1); else if (e.key === 'ArrowLeft') ir(i - 1); else if (e.key === 'Escape' && modo === 'foco') abrir(false); });
  addEventListener('resize', colocar);
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { if (es[0].isIntersecting) colocar(); }, { threshold: 0.1 }).observe(esc);
  colocar(); textos(); boton();
})();
