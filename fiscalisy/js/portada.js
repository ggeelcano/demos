// La portada: entra el símbolo, se queda girando solo, se para al tocarlo y a los 3 s vuelve a girar
import { crea, pose, DURA } from './simbolo.js';
const cv = document.getElementById('sim'), hero = cv.closest('.hero'), hu = hero.querySelector('[data-hueco]');
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches, e = crea(cv);
if (!e) hero.classList.add('sin3d');
else {
  let W = 1, H = 1, z = { x: 0, y: 0, w: 1, h: 1 }, calidad = 1, reloj = quieto ? DURA : 0, giro = quieto ? .3 : -.16, vel = 0, toque = 0, salto = -1, ult = 0, ve = true, id = 0, cuadros = 0, suma = 0;
  const mide = () => { const a = cv.getBoundingClientRect(), b = hu.getBoundingClientRect(); W = a.width; H = a.height; z = { x: b.left - a.left, y: b.top - a.top, w: b.width, h: b.height }; const k = Math.min(2, devicePixelRatio || 1) * calidad; cv.width = Math.round(W * k); cv.height = Math.round(H * k); pinta(); };
  const mez = (a, b, f) => a + (b - a) * f;
  function pinta() {
    const p = pose(reloj);
    if (salto >= 0) { const s = Math.min(1, salto / .72); p.alto += Math.sin(Math.PI * s) * 1.5; p.rueda = 2 * Math.PI * s * s * (3 - 2 * s); }
    const u = Math.min(z.w / mez(9.5, 7.6, p.zoom), z.h / mez(6.9, 10.2, p.zoom));
    e.pinta(p, giro, { x: mez(.98, -.1, p.zoom), y: mez(2.75, 4.65, p.zoom), alto: H / u, ancho: W / u, dx: 1 - (z.x + z.w / 2) / W * 2, dy: (z.y + z.h / 2) / H * 2 - 1 });
  }
  const paso = t => {
    id = 0; if (!ve) return; const dt = Math.min(.05, (t - (ult || t)) / 1000); ult = t; reloj += dt; if (salto >= 0) { salto += dt; if (salto > .72) salto = -1; }
    if (!mano) { // más despacio de frente, para que se lea el logo; más deprisa de canto
      const base = reloj > 2.5 && t - toque > 3000 ? .30 + .34 * Math.sin(giro) ** 2 : 0, gana = Math.min(1, (reloj - 2.5) / 1.2);
      vel += ((base ? base * gana : 0) - vel) * Math.min(1, dt * (base ? 2.2 : 1.6)); giro += vel * dt; }
    pinta();
    if (reloj > DURA && cuadros < 90 && dt) { suma += dt; if (++cuadros === 90 && suma / 90 > .025 && calidad > .5) { calidad *= .72; cuadros = suma = 0; mide(); } }
    pide(); };
  const pide = () => { if (!id && ve && !document.hidden) id = requestAnimationFrame(paso); };
  let mano = null;
  hu.addEventListener('pointerdown', v => { mano = { x: v.clientX, y: v.clientY, g: giro, t: v.timeStamp, ux: v.clientX, m: 0 }; hu.setPointerCapture(v.pointerId); });
  hu.addEventListener('pointermove', v => { if (!mano) return; const d = v.clientX - mano.x, dt = Math.max(1, v.timeStamp - mano.t); mano.m = Math.max(mano.m, Math.abs(d), Math.abs(v.clientY - mano.y)); giro = mano.g + d * .0085; vel = (v.clientX - mano.ux) * .0085 / dt * 1000; mano.ux = v.clientX; mano.t = v.timeStamp; if (quieto) pinta(); });
  const suelta = v => { if (!mano) return; if (mano.m < 6) { vel = 0; if (reloj > DURA && salto < 0 && !quieto) salto = 0; } else toque = performance.now(); vel = Math.max(-9, Math.min(9, vel)); mano = null; };
  for (const n of ['pointerup', 'pointercancel']) hu.addEventListener(n, suelta);
  new ResizeObserver(mide).observe(hero); mide();
  if (!quieto) { new IntersectionObserver(([x]) => { ve = x.isIntersecting; ult = 0; pide(); }).observe(hu); document.addEventListener('visibilitychange', () => { ult = 0; pide(); }); pide(); }
  hero.classList.add('con3d');
  window.SIM = { pon: o => { ve = false; if (o.reloj !== undefined) reloj = o.reloj; if (o.giro !== undefined) giro = o.giro; pinta(); }, sigue: () => { ve = true; ult = 0; pide(); }, ver: () => ({ reloj, giro, vel, calidad, salto, W, H, z }) };
}
