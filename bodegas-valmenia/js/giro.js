// El giro de la botella: da vueltas sola (más despacio cuando enseña la etiqueta), se para al tocarla y sigue a los 3 segundos.
export const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
export function giro(el, est) {
  let v = 0, mano = false, x0 = 0, ult = -1e9, cambio = null, tx = 0;
  el.addEventListener('pointerdown', e => { if (e.button) return; mano = true; x0 = e.clientX; tx = performance.now(); v = 0; el.setPointerCapture(e.pointerId); el.classList.add('cogida'); });
  el.addEventListener('pointermove', e => { if (!mano) return; const d = (e.clientX - x0) * .0105, t = performance.now(); est.giro += d; v = d / Math.max(.008, (t - tx) / 1000) * .6; x0 = e.clientX; tx = t; });
  const suelta = () => { if (!mano) return; mano = false; ult = performance.now(); if (ult - tx > 80) v = 0; el.classList.remove('cogida'); }; el.addEventListener('pointerup', suelta); el.addEventListener('pointercancel', suelta); el.addEventListener('lostpointercapture', suelta);
  return {
    /** cambia de vino dando una vuelta rápida: la etiqueta nueva entra cuando la vieja está detrás */
    cambia(vino) { if (vino === est.vino && !cambio) return; if (quieto) { est.vino = vino; est.giro = -.1; return; } const a = est.giro, n = Math.round(a / (2 * Math.PI)) * 2 * Math.PI; cambio = { t: 0, a, b: n + 2 * Math.PI - .1, vino }; },
    /** avanza dt segundos; true si se ha movido */
    paso(dt) { if (cambio) { cambio.t = Math.min(1, cambio.t + dt / .95); const t = cambio.t, e = t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2; est.giro = cambio.a + (cambio.b - cambio.a) * e; if (e > .5) est.vino = cambio.vino; if (t >= 1) cambio = null; return true; }
      if (mano) return true; if (Math.abs(v) > .02) { est.giro += v * dt; v *= Math.exp(-dt * 3.2); ult = performance.now(); return true; } if (quieto || performance.now() - ult < 3000) return false; const c = Math.cos(est.giro); est.giro += dt * (.20 + .62 * (.5 - .5 * c) ** .8); return true; } };
}
/** bucle: pinta solo cuando se ve y cuando algo cambia; baja la nitidez si el aparato va justo */
export function bucle(el, E, paso) {
  let ve = false, id = 0, an = 0, n = 0, s = 0, sucio = true, lento = 0; const f = t => { id = 0; if (!ve) return; const dt = Math.min(.05, Math.max(0, (t - an) / 1000)); if (an && t - an < 200) { s += t - an; if (++n === 50) { if (s / n > 25 && E.est.tope > 1 && lento < 3) { lento++; E.est.tope = Math.max(1, E.est.px * .8); E.mide(); sucio = true; } n = s = 0; } } an = t; E.est.t += dt; if (paso(dt) || sucio) { sucio = false; E.pinta(); } id = requestAnimationFrame(f); };
  const va = () => { if (ve && !id && !document.hidden) { an = 0; id = requestAnimationFrame(f); } }; new IntersectionObserver(([e]) => { ve = e.isIntersecting; va(); }).observe(el); document.addEventListener('visibilitychange', va); let W = 0, H = 0; new ResizeObserver(() => { const r = el.getBoundingClientRect(); if (Math.abs(r.width - W) < 1 && Math.abs(r.height - H) < 1) return; W = r.width; H = r.height; E.mide(); E.pinta(); sucio = true; }).observe(el); return () => { sucio = true; };
}
