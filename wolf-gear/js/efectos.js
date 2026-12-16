// Efectos de la muestra de Wolf Gear. Uno solo en la portada: brasas que suben por delante del poncho;
// en las tarjetas, la segunda foto del producto al pasar el ratón, como en cualquier tienda buena.
(() => {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const raton = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const css = document.createElement('style');
  css.textContent = `
.hero::before{z-index:1}
.hero .brasas{position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none}.hero>.cont{z-index:3}
[data-pag=inicio] .hero .brasas{z-index:4}
.tarj-img .f2{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;padding:0;opacity:0;transition:opacity .45s ease;z-index:0}
.tarj-img .sello{z-index:2}
.tarj-img:hover .f2{opacity:1}
.cab{transition:box-shadow .3s}.cab.bajado{box-shadow:0 8px 24px -10px rgba(0,0,0,.6)}`;
  document.head.appendChild(css);

  // ---------- portada: brasas que suben (en la portada, por todo el ancho y por delante del poncho) ----------
  const hero = document.querySelector('.hero');
  const ancho = document.body.dataset.pag === 'inicio' ? [.02, .96] : [.35, .7];
  if (hero && !quieto) brasas(hero);
  function brasas(caja) {
    const cv = document.createElement('canvas'); cv.className = 'brasas'; cv.setAttribute('aria-hidden', 'true');
    caja.appendChild(cv);
    const cx = cv.getContext('2d');
    // chispa pre-pintada (un punto con halo naranja)
    const sp = document.createElement('canvas'); sp.width = sp.height = 64;
    const sx = sp.getContext('2d'), g = sx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,240,200,1)'); g.addColorStop(.18, 'rgba(255,170,60,.95)'); g.addColorStop(.45, 'rgba(255,100,20,.35)'); g.addColorStop(1, 'rgba(255,80,0,0)');
    sx.fillStyle = g; sx.fillRect(0, 0, 64, 64);
    let W = 0, H = 0, dpr = 1, parts = [], vivo = true, ult = 0;
    const N = () => Math.round(Math.min(90, Math.max(28, W / 18)));
    const nueva = (arriba) => ({
      x: W * (ancho[0] + Math.random() * ancho[1]), y: arriba ? Math.random() * H : H + 10 + Math.random() * 60,
      r: 1 + Math.random() * 2.6, vy: 22 + Math.random() * 55, vx: -8 + Math.random() * 10,
      fase: Math.random() * 6.28, osc: .6 + Math.random() * 1.6, vida: 0, dura: 3.5 + Math.random() * 4.5,
    });
    const medir = () => {
      const r = caja.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1);
      W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      while (parts.length < N()) parts.push(nueva(true)); parts.length = N();
    };
    medir(); addEventListener('resize', medir);
    new IntersectionObserver(e => { vivo = e[0].isIntersecting; if (vivo) { ult = 0; requestAnimationFrame(paso); } }).observe(caja);
    function paso(t) {
      if (!vivo || document.hidden) { if (vivo) setTimeout(() => requestAnimationFrame(paso), 400); return; }
      const dt = ult ? Math.min(.05, (t - ult) / 1000) : .016; ult = t;
      cx.clearRect(0, 0, W, H); cx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i]; p.vida += dt;
        p.y -= p.vy * dt; p.x += (p.vx + Math.sin(p.vida * p.osc + p.fase) * 18) * dt;
        const k = p.vida / p.dura;
        if (k >= 1 || p.y < -20) { parts[i] = nueva(false); continue; }
        const a = Math.min(1, p.vida * 2) * (1 - k) * (.55 + .45 * Math.sin(p.vida * 9 + p.fase));
        const s = p.r * 7 * (1 - k * .5);
        cx.globalAlpha = Math.max(0, a); cx.drawImage(sp, p.x - s / 2, p.y - s / 2, s, s);
      }
      cx.globalAlpha = 1; requestAnimationFrame(paso);
    }
    requestAnimationFrame(paso);
  }

  // ---------- segunda foto del producto al pasar el ratón ----------
  const porSlug = new Map((window.PRODUCTOS || []).map(p => [p.s, p]));
  function fotos2(raiz) {
    if (!raton) return;
    $$('.tarj-img:not([data-f2])', raiz).forEach(a => {
      a.dataset.f2 = '1';
      const s = new URLSearchParams((a.getAttribute('href') || '').split('?')[1] || '').get('p');
      const p = porSlug.get(s); if (!p || !p.i || !p.i[1]) return;
      const im = new Image(); im.className = 'f2'; im.alt = ''; im.loading = 'lazy'; im.src = p.i[1];
      a.appendChild(im);
    });
  }
  fotos2(document);
  // la tienda pinta de nuevo las tarjetas al filtrar u ordenar
  const main = document.getElementById('main');
  if (main) new MutationObserver(ms => { if (ms.some(m => m.addedNodes.length)) fotos2(main); }).observe(main, { childList: true, subtree: true });

  // ---------- cabecera con sombra al bajar ----------
  let pend = false;
  const cab = document.querySelector('.cab');
  addEventListener('scroll', () => { if (!pend) { pend = true; requestAnimationFrame(() => { pend = false; cab?.classList.toggle('bajado', scrollY > 8); }); } }, { passive: true });
})();
