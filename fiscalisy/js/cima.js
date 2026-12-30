// Cabeceras interiores: el símbolo en primer plano se mece solo y se puede girar. La primera imagen coincide con la foto que sustituye
import { crea, pose } from './simbolo.js';
const img = document.querySelector('img.macro'), cima = img && img.closest('.cima');
const cv = document.createElement('canvas'), e = img && !matchMedia('(prefers-reduced-motion:reduce)').matches ? crea(cv) : null;
if (e) {
  const [G, X, Y, ancho, alza] = img.dataset.cam.split(',').map(Number), p = pose(9), alto = ancho * 760 / 1200, VUELTA = 2 * Math.PI;
  let marco, calidad = 1, t = 0, vivo = 0, extra = 0, vel = 0, toque = -1e9, mano = null, ve = true, id = 0, ult = 0, n = 0, suma = 0;
  const pinta = () => e.pinta(p, G + .55 * Math.sin(t * .4) + extra, { x: X, y: Y, ancho, alto, marco }, alza);
  const mide = () => { const b = img.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1) * calidad; if (!b.width) return; cv.width = Math.round(b.width * k); cv.height = Math.round(b.height * k); const s = Math.max(cv.width / 1200, cv.height / 760), w = 1200 * s, h = 760 * s; marco = [Math.round((cv.width - w) / 2), Math.round((cv.height - h) / 2), Math.round(w), Math.round(h)]; pinta(); };
  const paso = ms => {
    id = 0; if (!ve) return; const dt = Math.min(.05, (ms - (ult || ms)) / 1000); ult = ms;
    if (!mano) { if (ms - toque > 3000) { vivo += dt; t += dt * Math.min(1, vivo / 1.6); extra += (Math.round(extra / VUELTA) * VUELTA - extra) * Math.min(1, dt * .9); } extra += vel * dt; vel *= Math.exp(-dt * 1.7); }
    pinta(); if (dt && n < 90) { suma += dt; if (++n === 90 && suma / 90 > .025 && calidad > .5) { calidad *= .72; n = suma = 0; mide(); } }
    pide(); };
  const pide = () => { if (!id && ve && !document.hidden) id = requestAnimationFrame(paso); };
  cima.addEventListener('pointerdown', v => { if (v.target.closest('h1,p,a,button')) return; mano = { x: v.clientX, y: v.timeStamp }; vel = 0; cima.setPointerCapture(v.pointerId); });
  cima.addEventListener('pointermove', v => { if (!mano) return; const d = (v.clientX - mano.x) * .0085; extra += d; vel = Math.max(-7, Math.min(7, d / Math.max(1, v.timeStamp - mano.y) * 1000)); mano = { x: v.clientX, y: v.timeStamp }; });
  for (const q of ['pointerup', 'pointercancel']) cima.addEventListener(q, () => { if (!mano) return; mano = null; toque = performance.now(); vivo = 0; });
  cv.className = 'macro'; cv.setAttribute('aria-hidden', 'true');
  const entra = () => { mide(); img.after(cv); img.style.visibility = 'hidden'; cima.classList.add('viva'); new ResizeObserver(mide).observe(cima); new IntersectionObserver(([x]) => { ve = x.isIntersecting; ult = 0; pide(); }).observe(cima); document.addEventListener('visibilitychange', () => { ult = 0; pide(); }); };
  img.complete ? entra() : img.addEventListener('load', entra, { once: true });
  window.CIMA = { ver: () => ({ giro: G + .55 * Math.sin(t * .4) + extra, t, calidad, ancho: cv.width, alto: cv.height }), pon: s => { ve = false; t = s; pinta(); } };
}
