// Paso de peatones inteligente: el detector ve al peatón en la acera, la señal BlueLed destella y las losetas se encienden.
// La calle y cada luz están calculadas aparte (img/cruce); aquí solo se suman, como en una foto de larga exposición.
import { $ } from './web.js';
const W = 1800, H = 856, K = 900 / .62, ZP = 8.6;
const sx = (x, z) => 900 + x / z * K, sy = (y, z) => 428 - ((y - 1.42) / z - .045) * K;
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
const baja = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'img/cruce/' + u + '.webp'; });

export async function cruce(sec) {
  const c = $('canvas', sec), g = c.getContext('2d'); if (!g) return;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [calle, l1, l2, l3, l4, on, off, pn, pl] = await Promise.all(['calle', 'luz1', 'luz2', 'luz3', 'luz4', 'senal-on', 'senal-off', 'peaton', 'peaton-luz'].map(baja));
  let w = 0, h = 0, s = 1, dpr = 1, ox = 0, oy = 0;
  const tam = () => { const r = c.getBoundingClientRect(); if (!r.width) return; dpr = Math.min(devicePixelRatio || 1, 1.6); w = r.width; h = r.height; c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); s = Math.max(w / W, h / H); oy = (h - H * s) * .7; pinta(); };
  let x = -5.9, meta = -5.9, vel = 1.45, fase = 0, dir = 1, activo = 0, mano = 0, esp = 0, ruta = 0, ambar = 0, t = 0, dentro = false, corre = false, gris = 0, anda01 = 0, mira = 1, giro = 0; const niv = new Float32Array(6);

  /* el peatón: 24 posturas andando, 1 parado y 5 dándose la vuelta, de noche (pn) y con las losetas encendidas (pl). 200 píxeles por metro */
  const PW = 220, PH = 396, PS = 382;
  const postura = (i, X, Y, e, a, luz) => { for (const [im, b] of [[pn, a], [pl, a * luz]]) if (b > .01) { g.globalAlpha = Math.min(1, b); g.drawImage(im, i % 6 * PW, (i / 6 | 0) * PH, PW, PH, -PW / 2 * e, -PS * e, PW * e, PH * e); } };
  function peaton(X, Y, luz) {
    const e = K / ZP / 200; g.save(); g.translate(X, Y); g.save(); g.scale(52, 7.5); const d = g.createRadialGradient(0, 0, .15, 0, 0, 1); d.addColorStop(0, 'rgba(4,6,12,.72)'); d.addColorStop(1, 'rgba(4,6,12,0)'); g.fillStyle = d; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore();
    g.scale(mira, 1); if (giro > 0) postura(25 + Math.min(4, giro * 5 | 0), X, Y, e, 1, luz); else { const i = Math.floor(fase / (2 * Math.PI) * 24 % 24); if (anda01 > .01) postura(i, X, Y, e, 1, luz); if (anda01 < .99) postura(24, X, Y, e, 1 - anda01, luz); }
    g.restore(); g.globalAlpha = 1;
  }

  function pinta() {
    if (!w) return; const an = W * s, px = sx(x, ZP) * s; if (an > w + 2) { const q = lim(px - w * .5, 0, an - w); ox += (-q - ox) * (t ? .07 : 1); } else ox = (w - an) / 2;
    g.setTransform(dpr * s, 0, 0, dpr * s, dpr * ox, dpr * oy); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.drawImage(calle, 0, 0, W, H);
    g.globalCompositeOperation = 'lighter'; const L = [l1, l2, l3]; let media = 0;
    for (let i = 0; i < 6; i++) { if (niv[i] < .01) continue; media += niv[i] / 6; g.globalAlpha = Math.min(1, niv[i]); if (i < 3) g.drawImage(L[i], 0, 0, W, H); else { g.save(); g.translate(W, 0); g.scale(-1, 1); g.drawImage(L[5 - i], 0, 0, W, H); g.restore(); } }
    if (ambar > .02) { g.globalAlpha = ambar; g.drawImage(l4, 0, 0, W, H); g.save(); g.translate(W, 0); g.scale(-1, 1); g.drawImage(l4, 0, 0, W, H); g.restore(); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    // peatón con su sombra
    if (Math.abs(x) < 5.7) peaton(sx(x, ZP), sy(Math.abs(x) > 3 ? .13 : 0, ZP), media);
    // las dos señales, con el encendido de verdad
    const an2 = .6 / 6.36 * K, al = .9 / 6.36 * K, ys = sy(2.98, 6.36);
    for (const q of [-1, 1]) { const X = sx(q * 3.45, 6.36) - an2 / 2; g.globalAlpha = 1; g.drawImage(off, X, ys, an2, al); g.fillStyle = `rgba(12,17,30,${.44 - .3 * gris})`; g.beginPath(); g.roundRect(X, ys, an2, al, 5); g.fill(); if (gris > .02) { g.globalAlpha = gris * (.62 + .38 * ambar); g.drawImage(on, X, ys, an2, al); if (ambar < .98) { g.globalAlpha = gris * (1 - ambar); g.drawImage(off, 0, 0, 360, 185, X, ys, an2, al * .345); } g.globalAlpha = 1; }
      if (ambar > .02) { g.globalCompositeOperation = 'lighter'; for (const k of [.205, .80]) { const cx = X + an2 * k, cy = ys + al * .193, r = 92, d = g.createRadialGradient(cx, cy, 0, cx, cy, r); d.addColorStop(0, `rgba(255,214,120,${.95 * ambar})`); d.addColorStop(.12, `rgba(255,178,40,${.62 * ambar})`); d.addColorStop(.4, `rgba(255,140,10,${.16 * ambar})`); d.addColorStop(1, 'rgba(255,120,0,0)'); g.fillStyle = d; g.fillRect(cx - r, cy - r, r * 2, r * 2); } g.globalCompositeOperation = 'source-over'; } }
    g.globalAlpha = 1;
  }
  function mueve(now, dt) {
    if (now - mano > 4200) { // sin nadie al mando cruza solo: espera en la acera, cruza y se va
      vel = 1.45; const R = [[-3.75, 900], [3.75, 300], [5.9, 3600], [3.75, 900], [-3.75, 300], [-5.9, 3600]]; const [m, p] = R[ruta]; meta = m; if (Math.abs(x - m) < .03) { esp += dt * 1000; if (esp > p) { esp = 0; ruta = (ruta + 1) % R.length; } }
    }
    const d = meta - x, va = Math.abs(d) > .02; if (va) dir = Math.sign(d); if (dir !== mira) { giro += dt / .3; if (giro >= 1) { giro = 0; mira = dir; } } else if (va) { const pa = Math.min(Math.abs(d), vel * dt); x += dir * pa; fase += pa * 4; }
    if (va && !giro) { if (!anda01) fase = 0; anda01 = Math.min(1, anda01 + dt / .08); }   // arranca con los pies juntos
    else if (anda01) { const r = fase % Math.PI; if (r > .3 && r < Math.PI - .15) fase += dt * 9; else anda01 = Math.max(0, anda01 - dt / .08); }   // y antes de pararse acaba el paso
    const visto = Math.abs(x) < 4.35; if (visto) activo = now + 2600; const enc = now < activo;
    gris += ((enc ? 1 : 0) - gris) * Math.min(1, dt * 9);
    for (let i = 0; i < 6; i++) { const X = -2.5 + i, q = enc ? .72 + .42 * Math.exp(-Math.pow((x - X) / .85, 2)) : 0, cer = Math.max(0, 1 - Math.abs(x - X) / 9); niv[i] += (q - niv[i]) * Math.min(1, dt * (enc ? 2.2 + 7 * cer * cer : 3.4)); }
    const u = now % 1000, fl = enc && (quieto || (u < 95 || (u > 190 && u < 285) || (u > 380 && u < 475))) ? 1 : 0; ambar += (fl - ambar) * Math.min(1, dt * (fl ? 45 : 22));
  }
  function paso(now) { if (!dentro || document.hidden) { corre = false; return; } requestAnimationFrame(paso); const dt = Math.min(.05, (now - t) / 1000 || .016); t = now; mueve(now, dt); pinta(); }
  const anda = () => { if (dentro && !document.hidden && !corre) { corre = true; t = performance.now(); requestAnimationFrame(paso); } };
  const lleva = e => { const r = c.getBoundingClientRect(); meta = lim(((e.clientX - r.left - ox) / s - 900) * ZP / K, -5, 5); vel = 2; mano = performance.now(); };
  c.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.buttons) lleva(e); }); c.addEventListener('pointerdown', lleva);
  $('.cruza', sec)?.addEventListener('click', () => { mano = 0; esp = 0; ruta = x > 0 ? 4 : 1; if (Math.abs(x) > 3.8) ruta = x > 0 ? 3 : 0; });
  new ResizeObserver(tam).observe(c); tam();
  if (quieto) { x = meta = -1.1; for (let i = 0; i < 6; i++) niv[i] = .8; gris = 1; ambar = 1; mano = 1e15; activo = 1e15; }
  new IntersectionObserver(e => { dentro = e[e.length - 1].isIntersecting; anda(); }, { rootMargin: '60px' }).observe(c); document.addEventListener('visibilitychange', anda);
  c.pon = (px, a = 1) => { x = meta = px; anda01 = 0; mano = performance.now() + 1e9; activo = a ? performance.now() + 1e9 : 0; for (let i = 0; i < 6; i++) niv[i] = a ? .72 + .42 * Math.exp(-Math.pow((x + 2.5 - i) / .85, 2)) : 0; gris = a; };
}
