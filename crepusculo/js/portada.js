(() => {
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const R = matchMedia('(prefers-reduced-motion:reduce)').matches, AHORRO = navigator.connection && navigator.connection.saveData, lim = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));

  // el asterisco del logo es la ventana al vídeo; al bajar se abre hasta llenar la pantalla
  const ab = $('.abre'), fi = $('.fija'), cv = $('canvas', fi), x = cv.getContext('2d'), vi = $('video', fi), pa = $('.para'), cab = $('.cab'), av = $('[data-gg-aviso]');
  const A = new Path2D(window.AST.d), [ax, ay, ar] = window.AST.c;
  let W, H, d, cx, cy, s0, s1, giro = -.12, ant = 0, t0 = 0, quieto = R, vis = true, sucio = true;
  const mide = () => {
    const alto = av ? av.offsetHeight : 0; ab.style.marginTop = alto ? -alto + 'px' : ''; W = fi.clientWidth; H = fi.clientHeight; d = Math.min(devicePixelRatio || 1, W > 1600 ? 1.25 : 2); cv.width = W * d; cv.height = H * d;
    const m = W < 941, techo = alto + 66, suelo = $('.t1').offsetTop - 6, hueco = Math.max(150, suelo - techo); cx = W * (m ? .56 : .75); cy = m ? techo + hueco / 2 : H * .52 + alto / 2; s0 = (m ? Math.min(hueco, W * 1.2) : Math.min(H * 1.02, W * .62)) / 490;
    s1 = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) / (ar * .95); sucio = true;
  };
  const pinta = t => {
    if (!t0) t0 = t; const dt = Math.min(50, t - ant); ant = t;
    const p = R ? 0 : lim((scrollY - ab.offsetTop) / Math.max(1, ab.offsetHeight - H)), q = lim(p / .74);
    const e = R ? 1 : lim((t - t0) / 850), k = e - 1, ent = 1 + 2.1 * k * k * k + 1.1 * k * k;
    if (!quieto) giro += dt * .00011;
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, cv.width, cv.height);
    if (q < 1) {
      x.fillStyle = '#d9003c'; x.fillRect(0, 0, cv.width, cv.height); x.globalCompositeOperation = 'destination-out';
      const s = Math.max(.001, s0 * Math.pow(s1 / s0, q) * ent) * d, a = giro + q * 1.5; x.translate(cx * d, cy * d); x.rotate(a); x.scale(s, s); x.translate(-ax, -ay); x.fill(A);
    }
    fi.style.setProperty('--p', p.toFixed(4)); fi.classList.toggle('dentro', p > .56); cab.classList.toggle('v', p > .4); cab.classList.toggle('s', scrollY > ab.offsetTop + ab.offsetHeight - 90);
    window.LISTO = e === 1; sucio = e < 1;
  };
  const bucle = t => { if (vis && (!quieto || sucio)) pinta(t); requestAnimationFrame(bucle); };
  mide(); document.fonts && document.fonts.ready.then(mide); addEventListener('resize', mide); addEventListener('scroll', () => { sucio = true; if (!vis) cab.classList.toggle('s', scrollY > ab.offsetTop + ab.offsetHeight - 90); }, { passive: true }); requestAnimationFrame(bucle);
  const conVideo = !R && !AHORRO;
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (!vis) cab.classList.toggle('s', scrollY > 100); if (conVideo && vi.src) vis && !quieto ? vi.play().catch(() => { }) : vi.pause(); }).observe(fi);
  if (conVideo) { const pon = () => { vi.src = W < 941 ? vi.dataset.v : vi.dataset.h; if (W < 941) vi.poster = 'video/fiesta-m.jpg'; vi.play().catch(() => { }); }; document.readyState === 'complete' ? pon() : addEventListener('load', pon); } else pa.hidden = true;
  pa.addEventListener('click', () => { quieto = !quieto; pa.setAttribute('aria-pressed', quieto); quieto ? vi.pause() : vi.play().catch(() => { }); });

  // linterna de luz negra
  const ne = $('.negra'); if (ne) {
    const li = $('.lienzo', ne), mu = $('.mu', ne), ap = $('.ap', ne), en = $('.en', ne), todo = $('.todo', ne);
    let px = .3, py = .45, tx = px, ty = py, ult = -1e9, r = 0, on = false, luz = false, n = 0;
    const paso = t => {
      if (!on) return; const w = li.clientWidth, h = li.clientHeight, mw = mu.offsetWidth;
      if (t - ult > 2600 && !R) { tx = .5 + .36 * Math.cos(t * .00052); ty = .5 + .2 * Math.sin(t * .00081); }
      px += (tx - px) * .1; py += (ty - py) * .1; const obj = luz ? Math.hypot(mw, h) * 1.9 : lim(w * .2, 130, 320); r += (obj - r) * .07;
      mu.style.transform = `translateX(${(-(mw - w) * px).toFixed(1)}px)`; en.style.setProperty('--x', (mw * px).toFixed(1) + 'px'); en.style.setProperty('--y', (h * py).toFixed(1) + 'px'); en.style.setProperty('--r', r.toFixed(1) + 'px'); requestAnimationFrame(paso);
    };
    const va = e => { const b = li.getBoundingClientRect(); tx = lim((e.clientX - b.left) / b.width); ty = lim((e.clientY - b.top) / b.height); ult = performance.now(); };
    li.addEventListener('pointermove', va, { passive: true }); li.addEventListener('pointerdown', va, { passive: true });
    new IntersectionObserver(([e]) => { const a = on; on = e.isIntersecting; if (on && !a) requestAnimationFrame(paso); }).observe(ne);
    todo.addEventListener('click', () => { luz = !luz; todo.setAttribute('aria-pressed', luz); $('span', todo).textContent = luz ? 'Apagar' : 'Encender todo'; });
    $$('[data-f]', ne).forEach(b => b.addEventListener('click', async () => { const f = b.dataset.f, yo = ++n, im = new Image(); im.srcset = `img/f/${f}-m.webp 1200w, img/f/${f}.webp 2000w`; im.sizes = en.sizes; im.src = `img/f/${f}.webp`; $$('[data-f]', ne).forEach(q => q.setAttribute('aria-pressed', q === b)); await im.decode().catch(() => { }); if (yo !== n) return; r = 0; [ap, en].forEach(i => { i.srcset = im.srcset; i.src = im.src; }); en.alt = 'Mural de Crepúsculo Club: ' + $('span', b).textContent; }));
  }

  // el muro de carteles se mueve al bajar
  const mr = $('.muro'); if (mr && !R) { const F = $$('.fl', mr); let v = false; const m = () => { if (!v) return; const b = mr.getBoundingClientRect(), k = lim((innerHeight - b.top) / (innerHeight + b.height)); F.forEach(f => { const s = Math.max(0, f.scrollWidth - mr.clientWidth) * (innerWidth < 941 ? .3 : .55); f.style.transform = `translateX(${(-(+f.dataset.s < 0 ? k : 1 - k) * s).toFixed(1)}px)`; }); }; new IntersectionObserver(([e]) => { v = e.isIntersecting; m(); }).observe(mr); addEventListener('scroll', () => requestAnimationFrame(m), { passive: true }); }
})();
