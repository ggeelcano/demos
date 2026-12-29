// El viaje de la portada: de la noche a la primera etiqueta y de etiqueta en etiqueta. Todo depende del desplazamiento; nada se secuestra.
import { T, botella, letras, visor, prepara, encuadra, circulo, cerca, mira, lim, suave, reducido } from './botella.js';
import { dePie } from './util.js';
import { DIB, TINTA } from './etiquetas.js';
import { noche } from './noche.js';
import './franjas.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], V = window.VINOS, N = V.length;
const via = $('.viaje'), esc = $('.escena'), cv = $('#bot'), cie = $('#cielo'), cas = $('.casa'), noc = $('.noche'), nom = $$('.nom'), pan = $$('.pan'), lem = $$('.lema'), cub = $('.cubierta'), qui = $('.quieta'), indice = $('.indice'), ind = $$('.indice [data-i]');
const VIAJE = .74, REPOSO = .32, tinta = V.map(v => new T.Color().setStyle(DIB[v.id].tinta || TINTA, T.LinearSRGBColorSpace));
let W = 1, H = 1, Hs = 1, C = null, K = 1000, s = 0, meta = 0, salto = null, R = null, mundo = null, cam = null, B = [], act = -2, visto = true, sucio = true, arr = null, quieta = 0, imp = 0, antes = 0, tono = '', vuela = false, lejos = false;
const cielo = noche(cie), DEPIE = matchMedia('(max-width:759px),(max-aspect-ratio:21/20)');

// ---------- medidas ----------
function encaje() { // dónde descansa la botella
  return DEPIE.matches ? dePie(W, Hs * .98, Hs - 126) : { alto: H * 1.14, arriba: H * -.115, x: W / 2 };
}
function mide() {
  const r = esc.getBoundingClientRect(); W = r.width; H = r.height; Hs = $('.regla').offsetHeight || H; C = encaje();
  const tejado = cas.offsetTop + cas.offsetHeight * (16 / 515);
  // radio de etiqueta con el que el círculo tapa la pantalla entera
  for (K = 200; ; K *= 1.02) { const a = Math.asin(Math.min(1, W / 2 / K)), y = H / 2 / K; if (W / 2 / K < .78 && a * a + y * y < .8) break; }
  cielo.mide(tejado); if (R) R.mide(W, H); if (qui && act >= 0) foto(act); via.style.height = (1 + (VIAJE + REPOSO) * N) * H + 'px'; sucio = true;
}
const deY = y => { let p = y / H - .04; if (p < 0) return 0; for (let k = 0; k < N; k++) { if (p < VIAJE) return k + p / VIAJE; p -= VIAJE; if (p < REPOSO) return k + 1; p -= REPOSO; } return N; };
const aY = k => k ? (.04 + k * VIAJE + (k - 1) * REPOSO + REPOSO * .45) * H : 0;

// el cuello pasa por el hueco entre dos letras del nombre: `hueco` es ese sitio, contado en letras desde la izquierda
const paso = v => DEPIE.matches ? 0 : (v.hueco - v.n.length / 2) * .6 * letra(v), letra = v => Math.min((W - 56) / (v.n.length * .6), H * .38);

const tema = $('meta[name=theme-color]'), barra = () => { tema.content = !visto ? '#ffffff' : act < 0 ? '#01205c' : V[act].bg; }; // la barra del navegador del móvil, del color del vino

// la foto de la botella hace de suplente hasta que su 3D está listo (o si no hay 3D), en el mismo sitio y al mismo tamaño
function foto(i) { qui.hidden = i < 0 || !!B[i]; if (qui.hidden) return; const u = `img/w/bot-${V[i].id}-f.webp`; if (qui.getAttribute('src') !== u) qui.src = u; qui.style.cssText = `left:${C.x + paso(V[i])}px;top:${C.arriba - C.alto / 108}px;height:${C.alto * 2300 / 2160}px`; }

// ---------- pintar un instante ----------
function pon(i) { // vino i en primer plano (-1: la noche)
  if (i === act) return; act = i; barra();
  nom.forEach((e, k) => e.classList.toggle('on', k === i)); pan.forEach((e, k) => { e.classList.toggle('on', k === i); e.inert = k !== i; }); ind.forEach((e, k) => e.setAttribute('aria-current', k === i));
  esc.style.backgroundColor = esc.dataset.sube = i < 0 ? '#01205c' : V[i].bg; noc.style.visibility = i < 0 ? '' : 'hidden'; cv.style.visibility = i < 0 ? 'hidden' : ''; indice.style.visibility = i < 0 ? 'hidden' : ''; if (qui) foto(i);
}
function tinte(t) { if (t !== tono) { tono = t; esc.dataset.tono = t; document.dispatchEvent(new CustomEvent('tono')); } }
function cuadro(A, Z1, t, ahora) { // de A a Z1 (índices de vino, -1 = noche)
  const ida = t < .5, z = lim((ida ? t : 1 - t) / .46), i = ida ? A : Z1, vu = z > .1 && z < .86; const lema = suave(.35, .43, t) * (1 - suave(.57, .65, t)); if (vu !== vuela) { vuela = vu; document.documentElement.toggleAttribute('data-vuela', vu); }
  pon(i); lem.forEach((e, k) => { const o = k === Z1 ? lema : 0; e.style.opacity = o; e.style.visibility = o > .01 ? 'visible' : 'hidden'; });
  if (i < 0) { // noche
    cielo.pinta(z, ahora, K, lema); cas.style.transform = `translate3d(-50%,${Math.pow(z, 1.15) * H * .95}px,0) scale(${1 + Math.pow(z, 1.4) * 1.9})`; cub.style.opacity = 1 - suave(.02, .22, z); cub.style.visibility = z > .25 ? 'hidden' : ''; tinte('osc'); return;
  }
  const v = V[i], c = circulo(v.id), pe = cerca(H, C.alto, c.R), dx = C.x + paso(v), dy = C.arriba + (.5 + (c.y - .5) * pe) * C.alto, zMax = K / (c.R * C.alto * pe), Z = Math.exp(Math.log(zMax) * Math.pow(z, 1.45)), q = suave(0, .8, z), cx = dx + (W / 2 - dx) * q, cy = dy + (H / 2 - dy) * q;
  const fuera = suave(.03, .2, z), n = nom[i], p = pan[i];
  p.style.opacity = 1 - fuera; p.style.visibility = fuera > .98 ? 'hidden' : ''; n.style.opacity = 1 - suave(.12, .42, z); n.style.transform = z ? `scale(${1 + (Z - 1) * .3})` : ''; n.style.transformOrigin = `${dx}px ${dy}px`;
  indice.style.opacity = 1 - fuera; indice.style.visibility = fuera > .98 ? 'hidden' : ''; { const k = c.R * C.alto * Z, a = Math.abs(cx - 70) / k, y = (cy - 32) / k; tinte(v.osc || (a < .795 && Math.asin(a) ** 2 + y * y < .846) ? 'osc' : 'cla'); }
  const b = B[i]; if (!R || !b) { if (qui) qui.style.opacity = 1 - fuera; return; } for (const o of B) if (o) o.m.visible = o === b;
  const ent = Math.round(b.giro / 6.28318) * 6.28318, fr = suave(0, .16, z); b.m.rotation.y = b.giro + (ent - b.giro) * fr; if (z > .16) b.giro = 0;
  encuadra(cam, W, H, { ...C, x: dx, z: Z, dx, dy, cx, cy }); b.u.uCubre.value = suave(.55, .95, z); b.u.uLin.value = 1 - .62 * lema;
  if (A >= 0 && A !== Z1) b.u.uTinta.value.lerpColors(tinta[A], tinta[Z1], suave(.43, .57, t)); else b.u.uTinta.value.copy(tinta[i]);
  mira(b, cam); R.render(mundo, cam);
}

// ---------- bucle ----------
function vuelta(ahora) {
  requestAnimationFrame(vuelta); const dt = Math.min(.05, (ahora - antes) / 1000); antes = ahora; if (document.hidden || (!visto && !sucio)) return; if (R && act >= 0 && R.late(dt)) sucio = true;
  if (salto) { const t = lim((ahora - salto.t0) / 1250), e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; cuadro(salto.a, salto.b, e, ahora); if (t >= 1) { s = meta = salto.b + 1; salto = null; sucio = true; } return; }
  meta = deY(Math.max(0, -via.getBoundingClientRect().top)); const d = meta - s;
  if (Math.abs(d) > .0004) { s = reducido ? Math.round(meta) : Math.abs(d) > 1.6 ? meta : s + d * (1 - Math.exp(-dt * 11)); sucio = true; } else s = meta;
  const k = Math.min(N, Math.floor(s + 1e-6)), t = s - k, b = B[k - 1];
  if (b && t < .02) { // en reposo la botella gira sola, despacio, y se entretiene en la etiqueta
    if (!arr && Math.abs(imp) > .02) { b.giro += imp * dt; imp *= Math.exp(-dt * 2.4); sucio = true; }
    if (!reducido && !arr && ahora > quieta) { b.giro += (.16 + .34 * (1 - Math.cos(b.giro)) / 2) * dt; sucio = true; }
  }
  if (sucio || k === 0) { cuadro(k - 1, Math.min(N - 1, k), t < 1e-4 ? 0 : t, ahora); sucio = false; }
}
function ve(i) { // ir a un vino desde el índice: un solo viaje, aunque haya otros en medio
  const k = Math.round(s) - 1; if (i === k) return; const y = scrollY + via.getBoundingClientRect().top + aY(i + 1);
  if (!reducido) salto = { a: k, b: i, t0: performance.now() }; if (B[i]) B[i].giro = 0; scrollTo({ top: y, behavior: 'instant' }); sucio = true;
}
ind.forEach(b => b.addEventListener('click', () => ve(+b.dataset.i)));

// ---------- girar la botella con el dedo o el ratón ----------
esc.addEventListener('pointerdown', e => { if (e.button || act < 0 || e.target.closest('a,button')) return; arr = { x: e.clientX, x0: e.clientX, v: 0, t: e.timeStamp, id: e.pointerId }; imp = 0; });
addEventListener('pointermove', e => {
  if (!arr || e.pointerId !== arr.id || !B[act]) return; const dx = e.clientX - arr.x, k = 2.4 / (C.alto * .26), q = Math.max(1, e.timeStamp - arr.t);
  if (Math.abs(e.clientX - arr.x0) > 4) esc.classList.add('gira'); B[act].giro += dx * k; arr.v = arr.v * .6 + dx * k / q * 400; arr.x = e.clientX; arr.t = e.timeStamp; sucio = true;
});
const suelta = e => { if (!arr || e.pointerId !== arr.id) return; if (e.timeStamp - arr.t < 60) imp = lim(arr.v, -7, 7); arr = null; esc.classList.remove('gira'); quieta = performance.now() + 3000; };
addEventListener('pointerup', suelta); addEventListener('pointercancel', suelta);

new IntersectionObserver(l => { visto = l[0].isIntersecting; barra(); if (visto) sucio = true; else { vuela = false; document.documentElement.removeAttribute('data-vuela'); } }).observe(via); new ResizeObserver(() => mide()).observe(esc);
new IntersectionObserver(l => { lejos = !l[0].isIntersecting; if (R) { R.duerme(lejos); sucio = true; } }, { rootMargin: '60% 0px' }).observe(via); // lejos de la pantalla, el lienzo suelta su memoria
(async () => {
  await letras(); mide(); pon(-1); $('.titulo').classList.add('pintado'); requestAnimationFrame(vuelta);
  try {
    R = visor(cv); R.alVolver = () => { sucio = true; }; R.duerme(lejos); mundo = new T.Scene(); cam = new T.PerspectiveCamera(16, 1, .1, 400); const an = Math.min(8, R.capabilities.getMaxAnisotropy()); mide();
    await Promise.all(V.map(async (v, i) => { const b = await botella(v.id, an); mundo.add(b.m); await prepara(R, mundo, cam, b); b.m.visible = false; B[i] = b; if (act === i) foto(i); sucio = true; })); esc.classList.add('con3d');
    for (const b of B) { if (act >= 0) break; for (const o of B) o.m.visible = o === b; encuadra(cam, W, H, { ...C }); mira(b, cam); R.render(mundo, cam); await new Promise(requestAnimationFrame); } // cada botella se estrena mientras se ve la noche, para que luego no haya tirones
  } catch (e) { console.warn('Sin 3D:', e.message); R = null; esc.classList.add('sin3d'); act = -2; }
  sucio = true;
  window.VIAJE = { aY, ve, info: () => ({ s, act, giro: B[act]?.giro, K, listo: B.filter(Boolean).length }), gira(a) { if (B[act]) B[act].giro = a; quieta = 1e12; sucio = true; } };
})();
