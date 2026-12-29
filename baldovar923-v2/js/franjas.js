// Las siete franjas: un solo lienzo por encima y una botella recortada en cada una. En reposo los círculos se ven como fases de luna; al entrar en una franja, se abre y la botella sigue al ratón.
import { T, botella, letras, visor, prepara, encuadra, circulo, mira, lim, suave, reducido } from './botella.js';

const sec = document.querySelector('.franjas'), regla = document.querySelector('.regla'), cv = sec.querySelector('canvas'), li = [...sec.querySelectorAll('.fra')], N = li.length, ID = li.map(e => e.dataset.id);
const o = li.map(() => 0), B = [], movil = () => innerWidth < 760, CERRADA = 64;
let R = null, cam, mundo, W = 1, H = 1, ab = -1, visto = false, sucio = true, antes = 0, raton = null, t0 = 0, media = 1, toca = 0;

function mide() { media = movil() ? Math.round(Math.min((regla?.offsetHeight || innerHeight) * .62, innerWidth * 1.3)) : 1; if (movil() && ab < 0) { ab = 0; o.fill(0); o[0] = 1; } if (!movil() && !raton) { ab = -1; } coloca(); W = cv.clientWidth; H = cv.clientHeight; R?.mide(W, H); sucio = true; }
function coloca() { li.forEach((e, i) => { if (movil()) { e.style.flexGrow = ''; e.style.height = CERRADA + (media - CERRADA) * o[i] + 'px'; } else { e.style.height = ''; e.style.flexGrow = 1 + 1.9 * o[i]; } e.classList.toggle('ab', i === ab); }); }
function abre(i) { if (i === ab) return; ab = i; sucio = true; li.forEach((e, k) => e.classList.toggle('ab', k === i)); }

function pinta(ahora) {
  const base = cv.getBoundingClientRect(); R.setScissorTest(false); R.clear(); R.setScissorTest(true); const m = movil();
  li.forEach((e, i) => {
    const b = B[i]; if (!b) return; const r = e.getBoundingClientRect(), x = r.left - base.left, y = r.top - base.top, w = r.width, h = r.height; if (h < CERRADA + 14 || w < 4) return;
    const c = circulo(ID[i]), a = o[i], q = suave(0, 1, a); let alto, arriba, eje, giro = 0;
    if (m) { const hueco = media - CERRADA - 76; alto = Math.min(w * 1.75, hueco * 1.5); arriba = CERRADA + hueco - 14 - alto; eje = w / 2; } // de los hombros a la base, apoyada en el suelo: que se vea que es una botella
    else { // cerrada: la etiqueta grande y desplazada, de creciente a menguante; abierta: la botella entera
      const w0 = W / N, g = Math.min(h * 1.42, w0 * 7.6), s = Math.min(h * .8, w * 2.3), f = (i - (N - 1) / 2) / ((N - 1) / 2);
      alto = g + (s - g) * q; arriba = (h * .475 - c.y * g) * (1 - q) + (h * .05) * q; eje = w / 2 - f * g * c.ancho * .62 * (1 - q);
    }
    if (t0) giro = -2.6 * Math.pow(1 - lim((ahora - t0 - i * 90) / 1200), 3) * (reducido ? 0 : 1);
    if (raton && !m) giro += lim((raton.x - (r.left + w / 2)) / (w * .5 + (1 - q) * W * .5), -1, 1) * (.3 + 1.5 * q);
    if (m && a > .5 && !reducido) giro += Math.sin((ahora - toca) / 1900) * .5 * suave(.5, 1, a);
    b.m.rotation.y = giro; for (const k of B) if (k) k.m.visible = k === b;
    const X = Math.max(0, x), pie = m ? Math.min(76, h - CERRADA) * (1 - q) : 0; // al abrirse, la sombra sigue por debajo del botón
    R.setViewport(x, H - y - h, w, h); R.setScissor(X, H - y - h + pie, Math.min(w, W - X), Math.max(1, h - pie - (m ? CERRADA : 0)));
    encuadra(cam, w, h, { alto, arriba, x: eje }); mira(b, cam); R.render(mundo, cam);
  });
}
function vuelta(ahora) {
  requestAnimationFrame(vuelta); const dt = Math.min(.05, (ahora - antes) / 1000); antes = ahora; if (!visto || document.hidden) return; let mueve = false;
  o.forEach((v, i) => { const d = (i === ab ? 1 : 0) - v; if (Math.abs(d) > .001) { o[i] = reducido ? v + d : v + d * (1 - Math.exp(-dt * 8.5)); mueve = true; } else o[i] = v + d; });
  if (mueve) { coloca(); sucio = true; } if (t0 && ahora - t0 < 2000) sucio = true; if (movil() && !reducido) sucio = true;
  if (sucio && R) { pinta(ahora); sucio = false; }
}
li.forEach((e, i) => {
  e.addEventListener('pointerenter', v => { if (v.pointerType === 'mouse' && !movil()) abre(i); });
  e.addEventListener('focusin', v => { if (v.target.matches(':focus-visible')) abre(i); });
  e.querySelector('.ir').addEventListener('click', v => { if (i !== ab) { v.preventDefault(); toca = performance.now(); abre(i); } });
});
sec.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; raton = { x: e.clientX }; sucio = true; });
sec.addEventListener('pointerleave', e => { if (e.pointerType !== 'mouse' || movil()) return; raton = null; ab = -1; li.forEach(k => k.classList.remove('ab')); sucio = true; });

let lejos = false; new IntersectionObserver(l => { lejos = !l[0].isIntersecting; if (R) { R.duerme(lejos); if (!lejos) pinta(performance.now()); } }, { rootMargin: '60% 0px' }).observe(sec); // lejos de la pantalla, el lienzo suelta su memoria
new IntersectionObserver(l => { visto = l[0].isIntersecting; if (visto) sucio = true; if (visto && !t0 && B.length) t0 = performance.now(); }, { threshold: .15 }).observe(sec);
const carga = new IntersectionObserver(async l => {
  if (!l[0].isIntersecting) return; carga.disconnect(); await letras();
  try {
    R = visor(cv); R.autoClear = false; R.alVolver = () => { sucio = true; }; R.duerme(lejos); cam = new T.PerspectiveCamera(16, 1, .1, 400); mundo = new T.Scene(); const an = Math.min(8, R.capabilities.getMaxAnisotropy()); mide();
    await Promise.all(ID.map(async (id, i) => { const b = await botella(id, an); mundo.add(b.m); await prepara(R, mundo, cam, b); b.m.visible = false; B[i] = b; })); sec.classList.add('con3d'); if (visto) t0 = performance.now(); sucio = true;
  } catch (e) { console.warn('Sin 3D:', e.message); R = null; }
}, { rootMargin: '150% 0px' }); carga.observe(sec);
mide(); addEventListener('resize', mide); requestAnimationFrame(vuelta); window.FRANJAS = { abre, info: () => ({ ab, o: [...o], listas: B.filter(Boolean).length }) };
