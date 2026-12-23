(() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const I = {
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>'
  };

  /* cabecera */
  const hdr = $('.hdr');
  const solida = () => hdr && hdr.classList.toggle('solid', scrollY > 24);
  addEventListener('scroll', solida, { passive: true }); solida();

  /* desplegable de servicios */
  const dd = $('.dd');
  if (dd) {
    const b = $('button', dd);
    const cierra = () => { dd.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); };
    b.addEventListener('click', () => { const o = !dd.classList.contains('open'); dd.classList.toggle('open', o); b.setAttribute('aria-expanded', String(o)); });
    document.addEventListener('click', e => { if (!dd.contains(e.target)) cierra(); });
    dd.addEventListener('keydown', e => { if (e.key === 'Escape') { cierra(); b.focus(); } });
    dd.addEventListener('focusout', e => { if (!dd.contains(e.relatedTarget)) cierra(); });
  }

  /* menú del móvil */
  const bur = $('.burger'), mn = $('#mnav');
  if (bur && mn) {
    const pon = abrir => {
      mn.hidden = !abrir; bur.setAttribute('aria-expanded', String(abrir));
      bur.setAttribute('aria-label', abrir ? 'Cerrar menú' : 'Abrir menú');
      bur.innerHTML = abrir ? I.x : I.menu; hdr.classList.toggle('abierto', abrir);
      document.documentElement.style.overflow = abrir ? 'hidden' : '';
    };
    bur.addEventListener('click', () => pon(mn.hidden));
    addEventListener('keydown', e => { if (e.key === 'Escape' && !mn.hidden) { pon(false); bur.focus(); } });
    $$('a', mn).forEach(a => a.addEventListener('click', () => pon(false)));
    matchMedia('(min-width:1121px)').addEventListener('change', e => { if (e.matches) pon(false); });
  }

  /* visor de fotos */
  const lb = $('#lb');
  if (lb) {
    let grupo = [], i = 0;
    const img = $('img', lb), cap = $('figcaption', lb);
    const pinta = () => { const b = grupo[i]; img.src = b.dataset.src; img.alt = b.dataset.cap; cap.textContent = `${b.dataset.cap} · ${i + 1} de ${grupo.length}`; };
    const mueve = d => { i = (i + d + grupo.length) % grupo.length; pinta(); };
    $$('[data-lb]').forEach(b => b.addEventListener('click', () => {
      grupo = $$(`[data-lb="${b.dataset.lb}"]`).filter(x => !x.closest('[hidden]'));
      i = grupo.indexOf(b); pinta(); lb.showModal();
    }));
    $('.x', lb).addEventListener('click', () => lb.close());
    $('.ant', lb).addEventListener('click', () => mueve(-1));
    $('.sig', lb).addEventListener('click', () => mueve(1));
    lb.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') mueve(-1); if (e.key === 'ArrowRight') mueve(1); });
    lb.addEventListener('click', e => { if (e.target === lb || e.target.tagName === 'FIGURE') lb.close(); });
    lb.addEventListener('close', () => { img.removeAttribute('src'); });
  }

  /* filtros de trabajos */
  const fb = $$('.filtros button');
  fb.forEach(b => b.addEventListener('click', () => {
    fb.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    const c = b.dataset.cat;
    $$('.gal figure').forEach(f => { f.hidden = c !== 'todo' && f.dataset.cat !== c; });
  }));

  /* asistencia: mandar la ubicación por WhatsApp */
  $$('[data-ubica]').forEach(a => {
    const nota = a.parentElement.querySelector('.ubica-n'), rot = $('span', a);
    let lista = false, busca = false;
    a.addEventListener('click', e => {
      if (lista || !navigator.geolocation) return;
      e.preventDefault(); if (busca) return;
      busca = true; rot.textContent = 'Buscando dónde estás…'; nota.textContent = 'Si el móvil te pide permiso, dale a permitir.';
      const fin = (texto, aviso) => { busca = false; lista = true; a.href = 'https://wa.me/34608183461?text=' + encodeURIComponent(texto); rot.textContent = 'Abrir WhatsApp y enviar'; nota.textContent = aviso; };
      navigator.geolocation.getCurrentPosition(p => {
        const m = Math.max(5, Math.round(p.coords.accuracy / 5) * 5), q = p.coords.latitude.toFixed(5) + ',' + p.coords.longitude.toFixed(5);
        fin(`Hola, necesito asistencia en carretera. Estoy aquí: https://maps.google.com/?q=${q} (margen de unos ${m} m)`, `Ubicación lista, con un margen de unos ${m}\u00a0m.`);
      }, () => fin('Hola, necesito asistencia en carretera. Estoy en: ', 'No hemos podido ver dónde estás. Escríbenos la carretera y el kilómetro.'), { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 });
    });
  });

  /* planificador de maniobra */
  const svg = $('#plano');
  if (!svg) return;
  const F = id => $('#' + id);
  const nf = (v, d = 0) => v.toLocaleString('es-ES', { maximumFractionDigits: d, minimumFractionDigits: 0 });
  const NS = 'http://www.w3.org/2000/svg';
  let W = 900, H = 560, k = 1;
  const C = { linea: '#d9dde1', relleno: '#262b31', tenue: '#6c747d', dim: '#9aa3ad', red: '#d2281a', obs: '#191c20', rej: 'rgba(255,255,255,.045)' };

  function dibuja(ev) {
    // tamaño del lienzo según el ancho real: en móvil, lienzo más estrecho y rótulos que se leen
    const cw = svg.getBoundingClientRect().width || 640;
    W = cw < 560 ? 600 : 900; H = cw < 560 ? 500 : 560; k = W / cw;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const t = +F('p-peso').value, r = +F('p-dist').value, h = +F('p-alt').value;
    const hayObs = F('p-obs').checked, oh = +F('p-obsh').value;
    F('o-peso').textContent = nf(t, 1) + ' t';
    F('o-dist').textContent = nf(r) + ' m';
    F('o-alt').textContent = h ? nf(h) + ' m' : 'a ras de suelo';
    F('o-obsh').textContent = nf(oh) + ' m';
    F('obs-alto').hidden = !hayObs;

    // geometría en metros (0,0 = suelo bajo el eje de giro)
    const pie = { x: -1.4, y: 3.4 };
    const cargaAlto = 1.5, eslinga = 2.0, gancho = 0.8;
    const puntaY = h + cargaAlto + eslinga + gancho + 2.0;
    const L = Math.hypot(r - pie.x, puntaY - pie.y), ang = Math.atan2(puntaY - pie.y, r - pie.x) * 180 / Math.PI;
    const conApoyo = h >= 1;
    const sL = Math.max(4.4, r - 2.2), sR = r + 2.2;
    const libreIni = 3.8, libreFin = conApoyo ? sL : r - 1.3;
    const ox = Math.max(libreIni + 1.4, (libreIni + libreFin) / 2);
    const yPluma = x => pie.y + (puntaY - pie.y) * (x - pie.x) / (r - pie.x);
    const choca = hayObs && (yPluma(ox - 1.4) - 0.5 < oh);
    const minX = -10.4, maxX = Math.max((conApoyo ? sR : r + 1.3) + 3.2, 10);
    const minY = -3.4, maxY = Math.max(puntaY + 1.8, hayObs ? oh + 1.5 : 0, 9);
    const s = Math.min((W - 60) / (maxX - minX), (H - 40) / (maxY - minY));
    const x0 = 30 + ((W - 60) - (maxX - minX) * s) / 2;
    const X = x => x0 + (x - minX) * s, Y = y => H - 20 - (y - minY) * s;

    const g = [];
    const el = (tag, a, txt) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; g.push(e); return e; };
    const rect = (x1, y1, x2, y2, a) => el('rect', { x: X(x1), y: Y(y2), width: (x2 - x1) * s, height: (y2 - y1) * s, ...a });
    const poly = (pts, a) => el('polygon', { points: pts.map(([x, y]) => X(x) + ',' + Y(y)).join(' '), ...a });
    const lin = (x1, y1, x2, y2, a) => el('line', { x1: X(x1), y1: Y(y1), x2: X(x2), y2: Y(y2), ...a });
    const FS = 13.5 * k;
    const txt = (px, py, t, a) => el('text', { x: px, y: py, 'font-size': FS, fill: '#e9ecef', 'text-anchor': 'middle', ...a }, t);

    // rejilla de 5 m
    for (let x = Math.ceil(minX / 5) * 5; x <= maxX; x += 5) lin(x, 0, x, maxY, { stroke: C.rej, 'stroke-width': k });
    for (let y = 5; y <= maxY; y += 5) lin(minX, y, maxX, y, { stroke: C.rej, 'stroke-width': k });
    // suelo
    for (let px = X(minX); px < X(maxX); px += 12 * k) el('line', { x1: px, y1: Y(0) + k, x2: px - 7 * k, y2: Y(0) + 8 * k, stroke: '#3a4047', 'stroke-width': k });
    lin(minX, 0, maxX, 0, { stroke: C.tenue, 'stroke-width': 1.5 * k });

    // apoyo donde va la carga
    if (conApoyo) {
      rect(sL, 0, sR, h, { fill: C.obs, stroke: C.tenue, 'stroke-width': 1.2 * k });
      for (let q = 1; q < 3; q++) { const xx = sL + (sR - sL) * q / 3; lin(xx, 0, xx, h, { stroke: '#2c3137', 'stroke-width': k }); }
    }
    // obstáculo
    if (hayObs) {
      rect(ox - 1.4, 0, ox + 1.4, oh, { fill: C.obs, stroke: choca ? C.red : C.tenue, 'stroke-width': (choca ? 2 : 1.2) * k, 'stroke-dasharray': choca ? '' : `${5 * k} ${4 * k}` });
      const altoPx = oh * s, tx = X(ox) + 5 * k, ty = Y(oh / 2);
      el('text', { x: tx, y: ty, 'font-size': 12.5 * k, fill: choca ? '#ffb4a8' : C.dim, 'text-anchor': 'middle', transform: `rotate(-90 ${tx} ${ty})` }, altoPx > 120 * k ? `Obstáculo ${nf(oh)} m` : `${nf(oh)} m`);
    }

    // grúa: chasis, cabina, ruedas, gatos
    const est = { fill: C.relleno, stroke: C.linea, 'stroke-width': 1.2 * k, 'stroke-linejoin': 'round' };
    [[-9.3, -8.95], [2.0, 2.35]].forEach(([a, b]) => { rect(a, 0.15, b, 1.1, est); rect((a + b) / 2 - 0.55, 0, (a + b) / 2 + 0.55, 0.15, est); });
    rect(-9.4, 1.0, 2.0, 1.9, est);
    poly([[2.0, 1.0], [3.6, 1.0], [3.6, 2.2], [3.15, 3.1], [2.0, 3.1]], est);
    poly([[2.35, 2.0], [3.3, 2.0], [3.05, 2.8], [2.35, 2.8]], { fill: '#3b4249', stroke: 'none' });
    [-8.0, -6.6, -3.0, -1.6, 1.0].forEach(x => { el('circle', { cx: X(x), cy: Y(0.74), r: 0.62 * s, ...est }); el('circle', { cx: X(x), cy: Y(0.74), r: 0.22 * s, fill: C.linea }); });
    // superestructura y contrapeso
    rect(-3.2, 1.9, 1.5, 2.6, est);
    rect(-5.0, 2.0, -2.5, 3.7, est);
    rect(0.2, 2.6, 1.7, 4.0, est);
    rect(0.75, 3.0, 1.5, 3.7, { fill: '#3b4249' });
    // cilindro de elevación
    const dx = (r - pie.x) / L, dy = (puntaY - pie.y) / L, nx = -dy, ny = dx;
    const pc = { x: pie.x + dx * L * 0.3, y: pie.y + dy * L * 0.3 };
    lin(0.4, 2.6, pc.x, pc.y, { stroke: C.linea, 'stroke-width': Math.max(3, 0.32 * s), 'stroke-linecap': 'round' });
    lin(0.4, 2.6, pc.x, pc.y, { stroke: C.relleno, 'stroke-width': Math.max(1.5, 0.32 * s - 2.4), 'stroke-linecap': 'round' });
    // pluma telescópica en tres tramos
    [[0, 0.46, 0.44], [0.42, 0.76, 0.35], [0.72, 1, 0.27]].forEach(([a, b, hw]) => {
      const A = { x: pie.x + dx * L * a, y: pie.y + dy * L * a }, B = { x: pie.x + dx * L * b, y: pie.y + dy * L * b };
      poly([[A.x + nx * hw, A.y + ny * hw], [B.x + nx * hw, B.y + ny * hw], [B.x - nx * hw, B.y - ny * hw], [A.x - nx * hw, A.y - ny * hw]], est);
    });
    el('circle', { cx: X(r), cy: Y(puntaY), r: Math.max(3, 0.34 * s), ...est });
    el('circle', { cx: X(pie.x), cy: Y(pie.y), r: Math.max(2.5, 0.25 * s), fill: C.linea });
    // cable, gancho, eslingas y carga
    const gTop = puntaY - 2.0, gBot = gTop - gancho;
    lin(r, puntaY, r, gTop, { stroke: C.linea, 'stroke-width': 1.2 * k });
    rect(r - 0.32, gBot, r + 0.32, gTop, est);
    lin(r, gBot, r - 1.0, h + cargaAlto, { stroke: C.linea, 'stroke-width': 1.1 * k });
    lin(r, gBot, r + 1.0, h + cargaAlto, { stroke: C.linea, 'stroke-width': 1.1 * k });
    rect(r - 1.3, h, r + 1.3, h + cargaAlto, { fill: C.red, stroke: '#ff8a7a', 'stroke-width': k });
    if (2.6 * s > 40 * k && cargaAlto * s > 17 * k) txt(X(r), Y(h + cargaAlto / 2) + 5 * k, nf(t, 1) + ' t', { 'font-weight': 650, fill: '#fff' });
    else txt(X(r - 1.3) - 6 * k, Y(h + cargaAlto / 2) + 5 * k, nf(t, 1) + ' t', { 'font-weight': 650, fill: '#fff', 'text-anchor': 'end' });

    // cotas
    const cota = { stroke: C.dim, 'stroke-width': k };
    const raya = `${3 * k} ${3 * k}`;
    const yc = -2.0;
    lin(0, 0, 0, yc - 0.5, { ...cota, 'stroke-dasharray': raya });
    lin(r, 0, r, yc - 0.5, { ...cota, 'stroke-dasharray': raya });
    lin(0, yc, r, yc, cota);
    [0, r].forEach(x => el('line', { x1: X(x) - 5 * k, y1: Y(yc) + 5 * k, x2: X(x) + 5 * k, y2: Y(yc) - 5 * k, stroke: '#e9ecef', 'stroke-width': 1.4 * k }));
    txt((X(0) + X(r)) / 2, Y(yc) + FS + 4 * k, `Distancia ${nf(r)} m`, { 'font-weight': 600 });
    lin(0, 4.3, 0, 5.2, { ...cota, 'stroke-dasharray': raya });
    if (h > 0) {
      const xh = (conApoyo ? sR : r + 1.3) + 1.3;
      lin(xh, 0, xh, h, cota);
      [0, h].forEach(y => el('line', { x1: X(xh) - 5 * k, y1: Y(y) + 5 * k, x2: X(xh) + 5 * k, y2: Y(y) - 5 * k, stroke: '#e9ecef', 'stroke-width': 1.4 * k }));
      const cy = Y(h / 2), cx = X(xh) + FS + 2 * k;
      el('text', { x: cx, y: cy, 'font-size': FS, 'font-weight': 600, fill: '#e9ecef', 'text-anchor': 'middle', transform: `rotate(-90 ${cx} ${cy})` }, h * s > 110 * k ? `Altura ${nf(h)} m` : `${nf(h)} m`);
    }
    // rótulo de la pluma
    const mx = X(pie.x + dx * L * 0.6), my = Y(pie.y + dy * L * 0.6);
    const off = 0.44 * s + 10 * k;
    const lx = mx + (-dy) * off, ly = my - dx * off;
    el('text', { x: lx, y: ly, 'font-size': FS, 'font-weight': 600, fill: '#e9ecef', 'text-anchor': 'middle', transform: `rotate(${-ang} ${lx} ${ly})` }, `Pluma ≈ ${nf(L)} m`);

    svg.replaceChildren(...[(() => { const tt = document.createElementNS(NS, 'title'); tt.id = 'plano-t'; tt.textContent = `Dibujo de la maniobra: carga de ${nf(t, 1)} t a ${nf(r)} m de distancia${h ? ' y ' + nf(h) + ' m de altura' : ' a ras de suelo'}; pluma aproximada de ${nf(L)} m.`; return tt; })(), ...g]);

    F('r-pluma').textContent = nf(L) + ' m';
    F('r-ang').textContent = nf(ang) + '°';
    F('r-mom').textContent = nf(t * r, t * r < 10 ? 1 : 0) + ' t·m';
    F('aviso-obs').hidden = !choca;
    mensaje(t, r, h, hayObs, oh);
    // la grúa en 3D escucha lo mismo que el plano
    const tipo = ev && ev.target && ev.target.type;
    const det = { t, r, h, hayObs, oh, choca, usuario: tipo === 'range' || tipo === 'checkbox' };
    window.ultimaManiobra = det;
    document.dispatchEvent(new CustomEvent('maniobra', { detail: det }));
  }

  function mensaje(t, r, h, hayObs, oh) {
    const v = id => F(id).value.trim();
    const fecha = v('p-fecha') ? new Date(v('p-fecha') + 'T12:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
    const l = [
      'Hola, quiero presupuesto para una maniobra con grúa:',
      `- Peso de la carga: ${nf(t, 1)} t`,
      `- Distancia desde donde se pone la grúa: ${nf(r)} m`,
      `- Altura a la que hay que dejarla: ${h ? nf(h) + ' m' : 'a ras de suelo'}`,
      hayObs ? `- Hay que pasar por encima de algo de ${nf(oh)} m de alto` : '',
      v('p-lugar') ? `- Lugar: ${v('p-lugar')}` : '',
      fecha ? `- Fecha aproximada: ${fecha}` : '',
      v('p-coment') ? `- Comentarios: ${v('p-coment')}` : '',
      v('p-nombre') || v('p-tel') ? `Soy ${[v('p-nombre'), v('p-tel')].filter(Boolean).join(', teléfono ')}.` : ''
    ].filter(Boolean).join('\n');
    F('env-wa').href = 'https://wa.me/34608183461?text=' + encodeURIComponent(l);
    F('env-mail').href = 'mailto:administracion@desgran.com?subject=' + encodeURIComponent('Presupuesto de maniobra con grúa') + '&body=' + encodeURIComponent(l);
  }

  $$('#maniobra input, #maniobra textarea').forEach(e => e.addEventListener('input', dibuja));
  F('p-obs').addEventListener('change', dibuja);
  let ancho = 0, tm;
  new ResizeObserver(() => { const w = Math.round(svg.getBoundingClientRect().width); if (w && w !== ancho) { ancho = w; clearTimeout(tm); tm = setTimeout(dibuja, 60); } }).observe(svg);
  dibuja();

  // grúa en 3D: se carga solo cuando el planificador se acerca a la pantalla
  const fig3 = svg.closest('.plan-fig'), src3 = fig3 && fig3.dataset.g3d;
  if (src3 && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(en => {
      if (!en.some(e => e.isIntersecting)) return;
      io.disconnect();
      import(new URL(src3, document.baseURI).href).catch(e => console.warn('Sin 3D:', e));
    }, { rootMargin: '700px 0px' });
    io.observe(fig3);
  }
})();
