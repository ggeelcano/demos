// El taller: el mando hace crecer la plata sobre la forma del anillo. Sin WebGL2 quedan su foto y los cuatro textos seguidos.
import { $, $$, quieto } from './pp.js';
const sec = $('.proc'), esc = $('.esc', sec), lien = $('canvas', sec), regla = $('.regla', sec), man = $('#mando'), mom = $$('.mom li', sec), hit = $$('.hit button', sec), pau = $('.para', sec);
const tramo = (a, b, x) => Math.min(1, Math.max(0, (x - a) / (b - a))), suave = t => t * t * (3 - 2 * t);
let S, v = 0, n = -1, parado = false;
// de 0 a .62 sube la plata y de .7 al final se pule; el texto cambia cuando cambia lo que se ve
function pon(x) {
  v = tramo(0, 1, x); const a = tramo(0, .62, v), u = tramo(.7, .98, v), k = v < .07 ? 0 : v < .56 ? 1 : v < .74 ? 2 : 3;
  regla.style.setProperty('--v', v.toFixed(4)); man.value = v * 100;
  man.setAttribute('aria-valuetext', [`La forma diseñada, sin plata`, `La plata se deposita, va por el ${Math.round(a * 100)} %`, 'La capa de plata ya es sólida', u < 1 ? `Acabado a mano, al ${Math.round(u * 100)} %` : 'Anillo terminado'][k]);
  if (k !== n) { n = k; mom.forEach((e, i) => e.classList.toggle('on', i === n)); hit.forEach((e, i) => i === n ? e.setAttribute('aria-current', 'step') : e.removeAttribute('aria-current')); }
  if (S) { S.crece(a, u); if (parado) S.pinta(); }
}
// ——— movimiento propio: una pasada al llegar (que ya no arranca si has tocado algo antes) y los botones de cada momento
const PASADA = [[0, 0], [1.3, 0], [6.4, .6], [8, .66], [11, 1]]; let guion = null, reloj = 0, antes = 0, cerca = true, corre = false, tocado = false;
const donde = (g, t) => { for (let i = 1; i < g.length; i++) if (t < g[i][0]) return g[i - 1][1] + (g[i][1] - g[i - 1][1]) * suave((t - g[i - 1][0]) / (g[i][0] - g[i - 1][0])); return g.at(-1)[1]; };
function paso(t) { const dt = Math.min(.05, Math.max(0, t - antes) / 1000); antes = t; if (guion && cerca && !document.hidden) { reloj += dt; pon(donde(guion, reloj)); if (reloj >= guion.at(-1)[0]) guion = null; } corre = !!guion; if (corre) requestAnimationFrame(paso); }
const anda = g => { guion = g; reloj = 0; if (!corre) { corre = true; antes = performance.now(); requestAnimationFrame(paso); } }, para = () => { guion = null; tocado = true; };
hit.forEach((b, i) => b.addEventListener('click', () => { para(); if (quieto) pon(i / 3); else anda([[0, v], [Math.max(.5, Math.abs(i / 3 - v) * 3), i / 3]]); }));
// ——— el mando. Las flechas avanzan de 4 en 4 y en el móvil vale arrastrar o tocar en cualquier punto de la regla.
// Si el dedo empieza en la regla pero va hacia arriba, la página baja y el mando se queda donde estaba
let toque = null;
sec.addEventListener('pointerdown', para, true); man.addEventListener('focus', para);
man.addEventListener('input', () => { para(); if (toque && !toque.va) man.value = v * 100; else pon(man.value / 100); });
man.addEventListener('keydown', e => { const d = { ArrowRight: 4, ArrowUp: 4, ArrowLeft: -4, ArrowDown: -4, PageUp: 12, PageDown: -12 }[e.key]; if (!d) return; e.preventDefault(); para(); pon(v + d / 100); });
const dedo = e => { const r = man.getBoundingClientRect(), t = r.height; return (e.clientX - r.left - t / 2) / (r.width - t); };
man.addEventListener('pointerdown', e => { toque = e.pointerType === 'mouse' ? null : { x: e.clientX, y: e.clientY }; });
man.addEventListener('pointermove', e => { if (!toque) return; const dx = Math.abs(e.clientX - toque.x); if (dx > 4 && dx > Math.abs(e.clientY - toque.y)) toque.va = true; if (toque.va) pon(dedo(e)); });
man.addEventListener('pointerup', e => { if (toque && !toque.va) pon(dedo(e)); toque = null; }); man.addEventListener('pointercancel', () => { toque = null; });
// ——— parar el giro (y volver a ponerlo en marcha)
const DIB = ['M9 6v12M15 6v12', 'M8 5.5l10 6.5-10 6.5z'], pintaPara = () => { pau.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${DIB[+parado]}"/></svg>`; pau.setAttribute('aria-label', parado ? 'Volver a girar el anillo' : 'Parar el anillo'); };
pau.addEventListener('click', () => { parado = !parado; if (parado) S.foto(); else S.sigue(); pintaPara(); });
esc.addEventListener('pointermove', e => { if (parado && e.buttons) S.pinta(); });
// ——— arranque
pon(quieto ? 1 / 3 : 0);
try {
  const { plato } = await import('./trenza3d.js'); S = window.S = await plato(lien, { intro: false, quieto, toque: esc });
  const encuadra = () => { const r = lien.clientWidth / Math.max(1, lien.clientHeight); // en móviles altos crece igual que la imagen de carga, para que no salte al cambiar
    S.manda(r < .82 ? { x: 70, env: [0, .01], ancho: r < .7 ? Math.max(37, 50 * r / .75) : 50 } : { x: 164, en: [.36, -.09], alto: 39 }); S.E.ramas = [lien.clientWidth < 761 ? -50 : -20, 60, 100]; 
    // la piedra se alisa debajo del texto para que se lea
    const m = $('.mom', sec).getBoundingClientRect(), L = lien.getBoundingClientRect(), al = (L.bottom - m.top) / L.height + .02; S.E.zona = [(m.right - L.left) / L.width + .03, al]; S.E.zonav = [1.6, al]; S.E.techo = lien.clientWidth < 761 ? [1.6, ($('label', sec).getBoundingClientRect().bottom - L.top) / L.height] : [0, 0]; if (quieto || parado) S.pinta(); };
  S.salta(0); encuadra(); new ResizeObserver(encuadra).observe(lien); pon(v); sec.classList.add('vivo');
  esc.tabIndex = 0; esc.setAttribute('role', 'group'); esc.setAttribute('aria-label', 'Anillo Trenzado en 3D. Se gira arrastrando o con las flechas izquierda y derecha');
  if (!quieto) { pau.hidden = false; pintaPara(); new IntersectionObserver(l => { cerca = l.at(-1).isIntersecting; }, { threshold: .3 }).observe(esc); setTimeout(() => { if (!tocado && !man.matches(':focus')) anda(PASADA); }, 500); }
  window.LISTO = 1;
} catch (e) { document.documentElement.classList.remove('tres'); lien.remove(); regla.remove(); pau.remove(); $('label', sec).remove(); window.LISTO = 2; }
