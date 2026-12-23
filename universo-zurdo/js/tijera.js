/* La portada es una hoja de papel y una tijera de la tienda (ErichKrause Standard, ficha 386) la recorta.
   Con la de zurdo la hoja de arriba queda al otro lado y se ve la línea; con la de diestro la tapa y el corte se tuerce.
   Va sola, se puede arrastrar y sigue a los 3 segundos de soltarla. */
(() => {
  const mesa = document.querySelector('.mesa'); if (!mesa) return;
  const cv = mesa.querySelector('canvas'), g = cv.getContext('2d'), bajo = mesa.querySelector('.bajo'), boton = bajo.querySelector('button');
  const texto = document.querySelector('.prueba-t');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const RAD = Math.PI / 180, BASE = 91.3 * RAD, PX = 376, PY = 844;       // centro del remache en la foto (a doble tamaño)
  const cruce = f => 35.5 / (Math.tan(f) + .0975), angulo = d => Math.atan(35.5 / d - .0975); // del remache a donde se cruzan los filos
  const FMAX = 13 * RAD, FMIN = 1.2 * RAD, DMIN = cruce(FMAX), DMAX = cruce(FMIN);
  const IM = {};
  const carga = n => new Promise((ok, no) => { const i = new Image(); i.onload = () => { IM[n] = i; ok(); }; i.onerror = no; i.src = `img/tij-${n}.webp`; });

  let W = 0, H = 0, D = 1, S = .5, yL = 0, hT = 0, hC = 0, A = 0, LO = 1, K = 1, margen = 20;
  let modo = 'z', estado = 'corta', front = 0, f = FMAX, fase = 'cierra', u = 0, ini = 0, retro = 0, tEst = 0, entra = 1, papel = 1;
  let dedo = null, objetivo = 0, agarre = 0, sigue = 0;

  const suave = x => x * x * (3 - 2 * x), lerp = (a, b, t) => a + (b - a) * t, lim = (x, a, b) => Math.min(b, Math.max(a, x));
  const linea = x => yL + A * Math.sin(x / LO + .5) + A * .4 * Math.sin(x / (LO * .41) + 2);
  // con la de diestro el corte se va de la línea y el borde queda mordido
  const ruido = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
  const desvio = x => { const r = Math.min(1, Math.max(0, x) / 140); return K * r * (7 + 9 * Math.sin(x / (88 * K) + 1.2) + 5 * Math.sin(x / (37 * K))) + K * r * 5 * (ruido(Math.floor(x / 9)) - .5); };
  const corte = x => modo === 'z' ? linea(x) : linea(x) + desvio(x);

  function medir() {
    const cs = getComputedStyle(mesa), v = n => parseFloat(cs.getPropertyValue(n)) || 0;
    const antes = W; W = mesa.clientWidth; H = mesa.clientHeight + 60; D = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.round(W * D); cv.height = Math.round(H * D);
    S = lim(.30 + W * .00018, .34, .56); K = S / .56; yL = bajo.offsetTop; hT = bajo.offsetHeight; hC = mesa.clientHeight - yL - hT;
    A = 9 * K; LO = lim(W / 9.5, 48, 150); margen = Math.max(14, (W - 1240) / 2 + 20);
    if (antes) { front *= W / antes; ini *= W / antes; }
  }

  // ---------- movimiento ----------
  const T_CIERRA = .46, T_ABRE = .28;
  function tijeretazo(dt) { // cierra avanzando el corte; abre moviendo la mano con el corte parado
    const d0 = DMIN * S, d1 = DMAX * S;
    if (fase === 'cierra') {
      u += dt / T_CIERRA; const e = suave(Math.min(1, u)), d = lerp(d0, d1, e); front = ini + d - d0; f = angulo(d / S);
      if (u >= 1) { fase = 'abre'; u = 0; }
    } else {
      u += dt / T_ABRE; f = angulo(lerp(d1, d0, suave(Math.min(1, u))) / S);
      if (u >= 1) { fase = 'cierra'; u = 0; ini = front; }
    }
  }
  function empezar() { estado = 'corta'; front = ini = 0; f = FMAX; fase = 'cierra'; u = 0; retro = 0; entra = 0; papel = 1; tEst = 0; }
  function paso(dt, ahora) {
    tEst += dt; if (entra < 1) entra = Math.min(1, entra + dt / .55);
    const auto = !dedo && ahora > sigue;
    if (estado === 'corta') {
      if (dedo) {
        const quiere = objetivo - front;
        if (quiere > 0) { retro += (0 - retro) * Math.min(1, dt * 14); if (retro < 4) tijeretazo(dt * lim(quiere / 55, .15, 3.2)); }
        else retro += (Math.min(front, -quiere) - retro) * Math.min(1, dt * 14);
      } else if (auto) { retro += (0 - retro) * Math.min(1, dt * 6); if (retro < 2 && entra > .6) tijeretazo(dt); }
      if (front > W + 6) { estado = 'cae'; tEst = 0; }
    } else if (estado === 'cae') { // la tira ya está suelta: cae mientras la tijera termina de salir
      tijeretazo(dt * 1.15); if (front - (DMIN + 460) * S > W && tEst > .8) { estado = 'limpio'; tEst = 0; }
    } else if (estado === 'limpio') { if (auto && tEst > 3.4 && !bajo.contains(document.activeElement) && !bajo.matches(':hover')) { estado = 'pon'; tEst = 0; papel = 0; } }
    else if (estado === 'pon') { papel = Math.min(1, tEst / .6); if (papel >= 1) empezar(); }
  }

  // ---------- dibujo ----------
  const DROP = () => hC * .98;
  function caida(s, sr) { // cuánto cuelga la tira a s píxeles por detrás del corte
    if (s <= 0) return 0; const M = DROP(), lejos = M * (1 - Math.exp(-Math.pow(s / (230 * K), 1.5)));
    const falta = Math.max(0, 27 * K - M * (1 - Math.exp(-Math.pow(sr / (230 * K), 1.5)))), z = s / sr;
    return lejos + falta * (z < 1 ? Math.pow(z, 1.5) : Math.exp(-Math.pow((z - 1) * sr / (120 * K), 2)));
  }
  function pinza(n, x, y, giro, dx = 0, dy = 0, recorte = 0) {
    g.save(); g.translate(x + dx, y + dy); g.rotate(giro);
    if (recorte) { g.beginPath(); g.rect(-400, -13 * S, 800, 1200); g.clip(); } // solo del remache hacia las asas
    g.scale(S / 2, S / 2); g.drawImage(IM[n], -PX, -PY); g.restore();
  }
  function sombra(n, x, y, giro, dx, dy, alfa) {
    g.save(); g.globalAlpha = alfa; g.translate(x + dx, y + dy); g.rotate(giro); g.scale(S * 2, S * 2); g.drawImage(IM['s' + n], -PX / 4 - 40, -PY / 4 - 40); g.restore();
  }
  function rayas(x0, x1, dy = 0, alfa = 1) {
    if (x1 <= x0) return; g.save(); g.globalAlpha = alfa; g.beginPath();
    for (let x = x0; x <= x1 + 6; x += 6) { const X = Math.min(x, x1); x === x0 ? g.moveTo(X, linea(X) + dy) : g.lineTo(X, linea(X) + dy); }
    g.setLineDash([13 * K + 2, 9 * K + 2]); g.lineDashOffset = x0; g.lineWidth = 2; g.strokeStyle = '#111'; g.stroke(); g.restore();
  }
  let letras = [];
  function medirLetras() {
    const t = W < 700 ? 'Recorta por la línea' : 'Recorta por la línea. También puedes arrastrar la tijera.';
    g.setTransform(1, 0, 0, 1, 0, 0); g.font = `500 ${W < 700 ? 14 : 16}px Rubik, sans-serif`; letras = []; let x = margen;
    for (const c of t) { const w = g.measureText(c).width; letras.push([c, x, w]); x += w; }
  }
  function pinta(t) {
    g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H);
    const yb = yL + hT, hay = estado === 'corta' || estado === 'cae', fx = estado === 'corta' ? Math.min(front, W + 24) : W + 24;
    const paso = W > 900 ? 5 : 3, cae = estado === 'cae' ? tEst : 0, alfaTira = estado === 'corta' ? 1 : estado === 'cae' ? lim(1 - cae / .62, 0, 1) : 0;
    const d = cruce(f) * S, sr = Math.max(24, d);
    const cuelga = x => { const s = fx - x; return caida(s, sr) * (1 + .035 * Math.sin(t * 2.3 + s / (95 * K))) + (cae ? 620 * cae * cae * (1.25 - .35 * x / W) : 0); };
    // hoja de arriba: lo que sigue pegado a la página, con lo que falta por cortar
    g.save(); g.shadowColor = 'rgba(80,32,0,.42)'; g.shadowBlur = 9 * D; g.shadowOffsetY = 3 * D; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-30, -30); g.lineTo(-30, corte(0));
    for (let x = 0; x < fx; x += paso) g.lineTo(x, corte(x));
    g.lineTo(fx, corte(fx)); if (fx < W + 20) { g.lineTo(fx, yb); g.lineTo(W + 30, yb); } else g.lineTo(W + 30, corte(W)); g.lineTo(W + 30, -30); g.closePath(); g.fill(); g.restore();
    rayas(0, Math.min(fx, W), -.6, .34);
    if (estado === 'pon' || (estado === 'corta' && entra < 1 && front < 2)) { // entra papel nuevo
      const y = lerp(yL - A * 2, yb, suave(papel)); g.save(); g.shadowColor = 'rgba(80,32,0,.42)'; g.shadowBlur = 9 * D; g.shadowOffsetY = 3 * D; g.fillStyle = '#fff'; g.fillRect(-30, -30, W + 60, y + 30); g.restore();
      if (estado === 'pon') { rayas(0, W, 0, lim(papel * 2 - 1, 0, 1)); return; }
    }
    if (!hay) return;
    const xf = fx - retro, a = Math.atan((linea(xf + 26 * K) - linea(xf - 40 * K)) / (66 * K)), sal = (1 - suave(entra)) * 260 * K;
    const rx = (estado === 'cae' ? front : xf) - Math.cos(a) * d - sal, ry = corte(Math.min(xf, W)) - Math.sin(a) * d, gA = BASE + a + f, gB = BASE + a - f, zurdo = modo === 'z';
    const bDy = zurdo ? -2 * K : 9 * K;
    if (zurdo) { sombra('b', rx, ry, gB, 5 * K, 12 * K, .3); pinza('b', rx, ry, gB, 0, bDy); }
    sombra('a', rx, ry, gA, 3 * K, 9 * K, .22); pinza('a', rx, ry, gA);
    // tira de abajo: cuelga por detrás del corte y tapa la hoja que va por debajo del papel
    if (alfaTira > 0) {
      g.save(); g.globalAlpha = alfaTira; g.beginPath(); g.moveTo(W + 30, corte(Math.min(W, fx)));
      if (fx < W) for (let x = W; x > fx; x -= 12) g.lineTo(x, linea(x)); else g.moveTo(W + 30, corte(W) + cuelga(W + 30));
      const arriba = []; for (let x = fx; x > -paso; x -= paso) arriba.push([x, corte(x) + cuelga(x)]);
      arriba.forEach(q => g.lineTo(q[0], q[1]));
      for (let k = arriba.length - 1; k >= 0; k--) { const [x, y] = arriba[k], s = fx - x, enc = Math.min(.2, s / (2600 * K)); g.lineTo(x, y + (yb - corte(x)) * (1 - enc)); }
      g.lineTo(Math.max(fx, 0), yb + (cae ? cuelga(fx) : 0)); g.lineTo(W + 30, yb + (cae ? cuelga(W + 30) : 0)); g.closePath();
      g.shadowColor = 'rgba(80,32,0,.4)'; g.shadowBlur = 13 * D; g.shadowOffsetY = 6 * D;
      const L = Math.max(430, 800 * K), gr = g.createLinearGradient(fx, 0, fx - L, 0); [[0, '#fff'], [.05, '#fbfaf9'], [.17, '#ebe9e7'], [.36, '#fcfbfb'], [.62, '#f3f1ef'], [1, '#dfdcd9']].forEach(([p, c]) => gr.addColorStop(p, c));
      g.fillStyle = gr; g.fill(); g.shadowColor = 'transparent'; g.clip(); sombra('a', rx, ry, gA, 0, 4 * K, .11); g.restore(); // la hoja que va por debajo se intuye a través del papel
      if (fx < W) rayas(fx + 3, W);
      g.save(); g.globalAlpha = alfaTira * .8; g.fillStyle = '#111'; g.font = `500 ${W < 700 ? 14 : 16}px Rubik, sans-serif`; g.textBaseline = 'middle';
      const yT = 27 * K + 10;
      for (const [c, x, w] of letras) { const cx = x + w / 2; if (cx < fx) { const y = cuelga(cx), p = Math.atan((cuelga(cx + 3) - cuelga(cx - 3)) / 6); g.save(); g.translate(cx, linea(cx) + y + yT); g.rotate(p); g.fillText(c, -w / 2, 0); g.restore(); } else g.fillText(c, x, linea(cx) + yT); }
      g.restore();
    }
    if (zurdo) { pinza('b', rx, ry, gB, 0, bDy, 1); pinza('a', rx, ry, gA, 0, 0, 1); }
    else { pinza('a', rx, ry, gA, 0, 0, 1); sombra('b', rx, ry, gB, 4 * K, 13 * K + bDy, .3); pinza('b', rx, ry, gB, 0, bDy); }
    g.save(); g.translate(rx, ry + (zurdo ? 0 : bDy)); g.rotate(BASE + a); g.scale(S / 2, S / 2); g.drawImage(IM.r, -26, -26); g.restore();
  }

  // ---------- marcha ----------
  let raf = 0, ult = 0, ve = true, lista = false, tapada = null;
  const mirarBoton = () => { const x = boton.offsetLeft + boton.offsetWidth, t = !(estado === 'limpio' || estado === 'cae' || front - retro > x + 60); if (t !== tapada) { tapada = t; mesa.classList.toggle('tapada', t); } };
  function vuelta(ms) {
    raf = 0; const dt = Math.min(.05, (ms - (ult || ms)) / 1000); ult = ms;
    if (!quieto || dedo) paso(dt, ms); pinta(ms / 1000); mirarBoton();
    if (ve && !document.hidden && (!quieto || dedo)) raf = requestAnimationFrame(vuelta);
  }
  const rodar = () => { if (lista && !raf) { ult = 0; raf = requestAnimationFrame(vuelta); } };
  const parar = () => { cancelAnimationFrame(raf); raf = 0; };
  const DICE = { z: 'La hoja de arriba queda al otro lado de la línea. Ves por dónde cortas.', d: 'Cogida con la izquierda, la hoja te tapa la línea y el corte se tuerce.' };
  const decir = () => { texto.textContent = DICE[modo]; };
  const quieta = () => { front = ini = W * (W < 700 ? .84 : .8); f = 7 * RAD; entra = 1; estado = 'corta'; };

  document.querySelectorAll('input[name=tij]').forEach(r => r.addEventListener('change', () => { modo = r.value; decir(); sigue = 0; quieto ? quieta() : empezar(); rodar(); }));
  mesa.addEventListener('pointerdown', e => {
    if (e.target.closest('button,a') || !lista) return;
    if (estado === 'limpio' || estado === 'pon' || estado === 'cae') { empezar(); entra = .7; }
    const x = e.clientX - mesa.getBoundingClientRect().left; dedo = e.pointerId; agarre = Math.max(front - retro, 30) - x; objetivo = x + agarre; mesa.classList.add('agarrada');
    if (e.pointerType === 'mouse') e.preventDefault(); try { mesa.setPointerCapture(e.pointerId); } catch { /* puntero ya suelto */ } rodar();
  });
  mesa.addEventListener('pointermove', e => { if (e.pointerId === dedo) objetivo = e.clientX - mesa.getBoundingClientRect().left + agarre; });
  const soltar = e => { if (e.pointerId !== dedo) return; dedo = null; sigue = performance.now() + 3000; mesa.classList.remove('agarrada'); };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => mesa.addEventListener(n, soltar));
  bajo.addEventListener('focusin', () => { if (quieto) return; estado = 'limpio'; tEst = 0; }); // con el teclado, el papel se aparta del botón

  decir();
  Promise.all(['a', 'b', 'r', 'sa', 'sb'].map(carga).concat(document.fonts?.load ? document.fonts.load('500 16px Rubik').catch(() => {}) : [])).then(() => {
    medir(); medirLetras(); lista = true; mesa.classList.add('lista'); if (quieto) quieta(); else { empezar(); entra = 0; } rodar();
    let t; new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => { if (mesa.clientWidth === W && mesa.clientHeight + 60 === H) return; medir(); medirLetras(); if (quieto) quieta(); rodar(); if (quieto) pinta(0); }, 80); }).observe(mesa);
    new IntersectionObserver(es => { ve = es[0].isIntersecting; ve ? rodar() : parar(); }).observe(mesa);
    document.addEventListener('visibilitychange', () => { document.hidden ? parar() : rodar(); });
  }).catch(() => mesa.classList.add('sin-tijera'));
  // para las capturas de comprobación
  window.__tij = { poner: (x, ang = 7, m, mudo) => { if (mudo) letras = []; if (m) { modo = m; decir(); } parar(); estado = 'corta'; entra = 1; retro = 0; front = ini = x * W; f = ang * RAD; pinta(1); mirarBoton(); }, estado: () => ({ estado, front, W, retro, modo, dedo, f: f / RAD }) };
})();
