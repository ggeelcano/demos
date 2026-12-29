// Limpiar la plata: la luna oscurecida vuelve a brillar al frotarla. Encima de la foto limpia hay dos lienzos,
// uno con la pátina amarilla y otro con la oscura. Cada pasada se lleva más de la oscura, así que primero amarillea y luego brilla.
import { $, $$, quieto } from './pp.js';
const sec = $('.limpia'), zona = $('.l-z', sec), escena = $('.l-e', sec), [foto, osc] = $$('img', escena), dice = $('.l-g', sec), consejo = $('.l-c', sec), boton = $('.l-d button', sec);
const { PI, sin, cos, exp, abs, hypot, atan2, min, max, round, pow } = Math, W = 1024, H = 944, LADO = 16, C = W / LADO, F = H / LADO;
const raton = matchMedia('(hover:hover) and (pointer:fine)').matches, suave = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const azar = k => { const v = sin(k * 127.1) * 43758.5453; return v - Math.floor(v); }, ruido = (x, y) => { const i = x | 0, j = y | 0, u = suave(0, 1, x - i), v = suave(0, 1, y - j), n = (a, b) => azar(a + b * 57.3); return (n(i, j) * (1 - u) + n(i + 1, j) * u) * (1 - v) + (n(i, j + 1) * (1 - u) + n(i + 1, j + 1) * u) * v; };
const lienzo = (w, h, clase, op) => { const c = document.createElement('canvas'); c.width = w; c.height = h; if (clase) { c.className = clase; c.setAttribute('aria-hidden', 'true'); } return c.getContext('2d', op); };
if (raton) { dice.textContent = 'Pasa el paño por la luna'; $('span', consejo).remove(); } dice.parentNode.setAttribute('role', 'status'); // después del cambio, para que no se anuncie al entrar
const INICIO = [dice.textContent, consejo.textContent], FIN = ['Ya está limpia', 'Con tus joyas haz lo mismo: un paño suave y seco, y frotar con delicadeza. No las sumerjas en ningún líquido.'], PARTES = ['Queda un poco en el centro', 'Queda un poco por el borde', 'Te falta la punta de arriba', 'Te falta la punta de abajo'];
// lo que se lleva cada toque de la capa amarilla y de la oscura
const DEDO = [.09, .18], ROCE = [.11, .21], APRETANDO = [.16, .3], SOLA = [.17, .3], CASI = .56;
const amarilla = lienzo(W, H, 'l-k'), oscura = lienzo(W, H, 'l-k'), brocha = lienzo(200, 200), nivel = new Float32Array(C * F), metal = new Float32Array(C * F), parte = new Uint8Array(C * F), tinte = new Image(), base = new Image();
let limpia = false, solo = 0, ult = null, andado = 0, resto = 0, vx = 0, vy = 0, dicho = 0, pa = null, lado = 0; // pa: el paño

// ——— la joya oscurecida
function ensucia() {
  const a = amarilla, b = oscura, k = base.naturalWidth / 1600, modo = (c, m, al = 1) => { c.globalCompositeOperation = m; c.globalAlpha = al; };
  a.resetTransform(); b.resetTransform(); modo(a, 'source-over'); a.clearRect(0, 0, W, H); a.drawImage(base, 288 * k, 246 * k, W * k, H * k, 0, 0, W, H);
  modo(a, 'multiply'); a.drawImage(tinte, 0, 0, W, H); modo(a, 'source-over', .28); a.drawImage(osc, 0, 0, W, H); modo(a, 'destination-in'); a.drawImage(osc, 0, 0, W, H);
  modo(b, 'source-over'); b.clearRect(0, 0, W, H); b.drawImage(osc, 0, 0, W, H);
  a.globalCompositeOperation = b.globalCompositeOperation = 'destination-out'; nivel.fill(1);
}
const lista = (async () => {
  await new Promise(si => new IntersectionObserver((l, o) => { if (l.at(-1).isIntersecting) { o.disconnect(); si(); } }, { rootMargin: '1000px 0px' }).observe(sec));
  tinte.src = 'img/limpia/luna-ambar.webp'; foto.loading = osc.loading = 'eager'; await Promise.all([foto, osc, tinte].map(i => i.decode()));
  base.src = foto.currentSrc; await base.decode(); // suelta, sin srcset: así sus medidas son las del archivo
  // la cuenta se lleva en casillas de 16 píxeles: cuánto metal hay en cada una y en qué parte de la luna cae
  const m = lienzo(C, F, '', { willReadFrequently: true }); m.drawImage(osc, 0, 0, C, F); const d = m.getImageData(0, 0, C, F).data;
  for (let i = 0; i < C * F; i++) metal[i] = d[i * 4 + 3] / 255;
  for (let j = 0; j < F; j++) for (let i = 0; i < C; i++) { let orilla = 0; for (let v = -2; v < 3; v++) for (let u = -2; u < 3; u++) if (!(metal[(j + v) * C + i + u] > .5) || i + u < 0 || i + u >= C) orilla = 1; parte[j * C + i] = i > 33 && j < 14 ? 2 : i > 49 && j > 31 ? 3 : orilla; }
  // la huella del paño: blanda por fuera y con vetas a lo largo del gesto, como las que deja la tela al frotar
  const h = brocha.createImageData(200, 200); for (let y = 0; y < 200; y++) { const n = .45 * ruido(3.3, y / 12.5) + .35 * ruido(9.7, y / 5.5) + .2 * ruido(5.1, y / 2.5); for (let x = 0; x < 200; x++) h.data[(y * 200 + x) * 4 + 3] = 255 * min(1, suave(1, .3, hypot(x - 99.5, y - 99.5) / (60 + 72 * n)) * (.3 + 1.28 * n)); } brocha.putImageData(h, 0, 0);
  ensucia(); empezada(); escena.append(amarilla.canvas, oscura.canvas); osc.hidden = true;
  oscura.canvas.addEventListener('contextrestored', () => { ensucia(); limpia && ensenaFin(); });
  if (raton || !quieto) pano();
})();
lista.catch(() => { osc.hidden = boton.hidden = true; ensenaFin(); }); // si falta alguna foto, se queda la limpia con su consejo
// al llegar ya hay una pasada dada: se ve que debajo está la plata
function empezada() { for (let v = 0; v < 7; v++) { resto = v * 3; pasa(236 - v * 9, 452 + v * 4, 350, 506 + v * 2, 84, DEDO); pasa(350, 506 + v * 2, 520 + v * 5, 628 - v * 5, 84, DEDO); } resto = 0; }

// ——— frotar
function pasa(x0, y0, x1, y1, r, [ka, kb]) {
  const largo = hypot(x1 - x0, y1 - y0), paso = r / 4; let t = resto; if (!largo) return; vx = vx * .6 + x1 - x0; vy = vy * .6 + y1 - y0; const g = atan2(vy, vx), c = cos(g) * r / 100, s = sin(g) * r / 100;
  for (; t <= largo; t += paso) {
    const x = x0 + (x1 - x0) * t / largo, y = y0 + (y1 - y0) * t / largo; for (const [l, q] of [[amarilla, ka], [oscura, kb]]) { l.globalAlpha = q; l.setTransform(c, s, -s, c, x, y); l.drawImage(brocha.canvas, -100, -100); }
    for (let j = max(0, (y - r) / LADO | 0); j < min(F, (y + r) / LADO); j++) for (let i = max(0, (x - r) / LADO | 0); i < min(C, (x + r) / LADO); i++) nivel[j * C + i] *= 1 - ka * suave(1, .35, hypot((i + .5) * LADO - x, (j + .5) * LADO - y) / r);
  } resto = t - largo;
}
function cuenta() {
  let todo = 0, hecho = 0; const falta = [0, 0, 0, 0], hay = [0, 0, 0, 0]; for (let i = 0; i < C * F; i++) { const m = metal[i], p = parte[i]; todo += m; hay[p] += m; if (nivel[i] < CASI) hecho += m; else falta[p] += m; }
  const p = hecho / todo; if (p > .9) return termina(); if (p < .12 || performance.now() - dicho < 900) return;
  const punta = falta[2] / hay[2] > falta[3] / hay[3] ? 2 : 3, t = p < .34 ? 'Ya asoma la plata' : p < .6 ? 'Va saliendo el brillo' : falta[punta] / hay[punta] > .5 ? PARTES[punta] : PARTES[+(falta[1] > falta[0])];
  if (t !== dice.textContent) { dice.textContent = t; dicho = performance.now(); }
}
const ensenaFin = () => { zona.classList.add('ya'); zona.classList.remove('va', 'solo'); pa?.classList.remove('ve'); [dice.textContent, consejo.textContent] = FIN; boton.textContent = 'Oscurecerla otra vez'; };
function termina() { limpia = true; solo = 0; ult = null; ensenaFin(); }
const sitio = () => { const r = oscura.canvas.getBoundingClientRect(); return { r, k: W / r.width }; };
zona.addEventListener('pointerdown', e => { if (!e.isPrimary) return; ult = [e.clientX, e.clientY]; andado = vx = vy = 0; if (e.pointerType === 'mouse') pa?.classList.add('ap'); });
zona.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { ult = [e.clientX, e.clientY]; muevePano(e.clientX, e.clientY); } });
zona.addEventListener('pointermove', e => {
  if (!e.isPrimary) return; const deRaton = e.pointerType === 'mouse'; if (deRaton) muevePano(e.clientX, e.clientY); if (limpia || !ult || !osc.hidden) return;
  const { r, k } = sitio(), L = e.getCoalescedEvents?.() || [], R = deRaton ? W * .108 : 30 * k, f = !deRaton ? DEDO : e.buttons ? APRETANDO : ROCE;
  for (const p of L.length ? L : [e]) { pasa((ult[0] - r.left) * k, (ult[1] - r.top) * k, (p.clientX - r.left) * k, (p.clientY - r.top) * k, R, f); andado += hypot(p.clientX - ult[0], p.clientY - ult[1]); ult = [p.clientX, p.clientY]; } cuenta();
});
// un toque sin arrastrar también deja su huella, para que se note que responde
zona.addEventListener('pointerup', e => { if (e.pointerType === 'mouse') { pa?.classList.remove('ap'); return; } if (ult && andado < 6 && !limpia && osc.hidden) { const { r, k } = sitio(), x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k; resto = vx = vy = 0; for (let v = 0; v < 3; v++) pasa(x - 26, y, x + 26, y, 30 * k, DEDO); cuenta(); } ult = null; });
zona.addEventListener('pointercancel', () => { ult = null; });
zona.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { ult = null; if (!solo) pa?.classList.remove('ve', 'ap'); } });

// ——— el botón: la limpia sola, o la oscurece otra vez
boton.addEventListener('click', async () => {
  await lista; if (limpia) { limpia = false; ensucia(); void zona.offsetWidth; zona.classList.remove('ya'); [dice.textContent, consejo.textContent] = INICIO; boton.textContent = 'Limpiarla'; return; }
  if (quieto || solo) return termina(); solo = 1; zona.classList.add('solo'); zona.classList.remove('va'); dice.textContent = 'Va saliendo el brillo'; await pano(); if (solo) sola();
});
// el recorrido: de una punta a la otra por el centro de la luna, de lado a lado. x, y y medio ancho
const RUTA = [[706, 118, 34], [600, 106, 56], [476, 116, 92], [356, 156, 128], [266, 226, 156], [206, 326, 172], [188, 436, 186], [208, 546, 178], [268, 646, 166], [356, 726, 152], [476, 786, 132], [596, 806, 116], [716, 786, 104], [826, 736, 86], [916, 666, 66], [966, 580, 40]];
function sola() {
  const T0 = performance.now(), dura = 3800, n = RUTA.length - 1; let s0 = 0, an = null;
  const en = s => { const f = min(n - 1e-4, s * n), i = f | 0, u = f - i, a = RUTA[i], b = RUTA[i + 1], m = q => a[q] + (b[q] - a[q]) * u, l = hypot(b[0] - a[0], b[1] - a[1]), v = sin(s * 2 * PI * 10) * m(2); return [m(0) - (b[1] - a[1]) / l * v, m(1) + (b[0] - a[0]) / l * v]; };
  requestAnimationFrame(function paso(t) {
    if (!solo) return; const s = min(1, max(0, t - T0) / dura); for (let i = 1; i <= 8; i++) { const p = en(s0 + (s - s0) * i / 8); if (an) pasa(...an, ...p, W * .13, SOLA); an = p; } s0 = s;
    const { r, k } = sitio(); muevePano(r.left + an[0] / k, r.top + an[1] / k, 9 * cos(s * 2 * PI * 10)); s < 1 ? requestAnimationFrame(paso) : termina();
  });
}

// ——— el paño
let tela = null, antes = 0, para = 0; const pano = () => tela ||= hazPano();
function muevePano(x, y, giro) {
  if (!pa || limpia || (solo && giro === undefined)) return; const r = zona.getBoundingClientRect(), leyendo = !solo && y > dice.getBoundingClientRect().top - 14; // encima del texto, el cursor de siempre
  pa.classList.toggle('ve', !leyendo); zona.classList.toggle('va', !solo && !leyendo); pa.style.translate = `${(x - r.left - lado / 2).toFixed(1)}px ${(y - r.top - lado / 2).toFixed(1)}px`; if (quieto) return;
  pa.style.rotate = (giro ?? min(13, max(-13, (x - antes) * .5))).toFixed(1) + 'deg'; antes = x; clearTimeout(para); para = setTimeout(() => { pa.style.rotate = '0deg'; }, 90);
}
// Un cuadrado de tela con el borde cortado en picos y una esquina doblada. Se calcula la altura de cada punto (pliegues que
// nacen alrededor de los dedos y arrugas sueltas) y de ahí salen la luz y la sombra. Va por trozos para no parar la página
async function hazPano() {
  const css = round(min(250, max(112, oscura.canvas.getBoundingClientRect().width * .36))), T = round(css * min(2, devicePixelRatio || 1)), V = 2 * PI, R = T * .37, cx = T * .525, cy = T * .475, nx = cos(-.72), ny = sin(-.72), sem = 17, az = k => azar(k + sem * 74.7 / 127.1);
  const Z = new Float32Array(T * T), A = new Float32Array(T * T), B = new Float32Array(T * T), c = lienzo(T, T, 'l-p'), I = c.createImageData(T, T), P = I.data;
  let reloj = performance.now(); const respira = async () => { if (performance.now() - reloj > 6) { await new Promise(s => setTimeout(s)); reloj = performance.now(); } };
  const pliegues = Array.from({ length: 11 }, (_, k) => [(k + .85 * az(k + 1)) / 11 * V, .07 + .13 * az(k + 31), .3 * (.2 + az(k + 61)), (az(k + 91) - .5) * 1.3, .22 + .4 * az(k + 121), az(k + 151) > .5 ? 1.9 : .52]);
  const arrugas = Array.from({ length: 4 }, (_, k) => [(az(k + 221) - .5) * .7, (az(k + 231) - .5) * .7, cos(az(k + 201) * V), sin(az(k + 201) * V), .22 + .2 * az(k + 211), .05 + .05 * az(k + 241), .09 + .07 * az(k + 251)]);
  const N = 720, borde = [], largo = [0]; for (let i = 0; i <= N; i++) { const a = i / N * V; borde.push(pow(pow(abs(cos(a)), 12) + pow(abs(sin(a)), 12), -1 / 12) * (.9 + .02 * sin(a * 2 + sem) + .03 * sin(a * 3 + sem * 2.1) + .024 * sin(a * 5 + sem * 3) + .012 * sin(a * 9 + sem))); if (i) largo.push(largo[i - 1] + hypot(borde[i] - borde[i - 1], borde[i] * V / N)); }
  const picos = round(largo[N] * R / (T * .021)), saca = (t, a) => { const f = a / V * N, i = min(N - 1, f | 0); return t[i] + (t[i + 1] - t[i]) * (f - i); }, ang = (u, v) => ((atan2(v, u) + .3) % V + V) % V;
  const dentro = (u, v) => { const a = ang(u, v); return saca(borde, a) + (abs(saca(largo, a) / largo[N] * picos % 1 - .5) * 2 - .5) * .036 - hypot(u, v); }; // cuánto entra en la tela
  for (let y = 0; y < T; y++) { await respira(); for (let x = 0; x < T; x++) {
    const i = y * T + x, u = (x - cx) / R, v = (y - cy) / R, r = hypot(u, v), s = nx * u + ny * v - .66, us = u + .1, vs = v - .13; // s: a qué lado del doblez cae
    P[i * 4] = 40; P[i * 4 + 1] = 35; P[i * 4 + 2] = 30; P[i * 4 + 3] = 92 * suave(.26, -.12, max(hypot(us, vs) - saca(borde, ang(us, vs)), nx * us + ny * vs - .66));
    const d = min(dentro(u, v), -s), t = s < 0 ? 2 * s : s; if (d < -.12) continue; A[i] = min(1, max(0, d * R + .5)); if (s > -.7) B[i] = min(1, max(0, dentro(u - t * nx, v - t * ny) * R + .5)); // B: la punta doblada, que cae encima
    const a = ang(u, v), b = saca(borde, a); let h = .3 * exp(-r * r * 2.4);
    for (const [f, w, al, g, ini, sk] of pliegues) { let q = a - f - g * r; q -= round(q / V) * V; const e = q / (w * (1.25 - .45 * r)) * (q > 0 ? sk : 1); if (abs(e) < 2.6) h += al * exp(-e * e) * suave(ini - .1, ini + .45, r) * (1 - .4 * suave(.8, 1.05, r / b)); }
    for (const [x0, y0, m, n, l, w, al] of arrugas) { const p = (u - x0) * m + (v - y0) * n, q = (v - y0) * m - (u - x0) * n + p * p * .5, e = (q / (q > 0 ? w * 1.8 : w)) ** 2 + (p / l) ** 2; if (e < 7) h += al * exp(-e); }
    h += .04 * suave(.05, .6, r) * (sin(u * 4.9 + v * 2.3 + sem) * .5 + sin(v * 6.4 - u * 3.2 + 2 + sem) * .45 + sin(u * 9.2 + v * 7.3 + 4) * .3 + sin(u * 13 - v * 11 + sem) * .17);
    if (r < .8) for (const [dx, dy] of [[-.26, .02], [.02, -.16], [.24, .06]]) h -= .13 * exp(-((u - dx) ** 2 + (v - dy) ** 2) / .035);
    Z[i] = B[i] ? h * .55 + .05 + .16 * suave(0, -.16, s) * suave(-.5, -.1, s) + .012 * sin(u * 9 - v * 7) : h;
  } }
  const k = T * .15, ox = round(-.05 * R), oy = round(.075 * R), rr = max(2, round(.05 * R)), TONOS = [[82, 88, 68], [134, 143, 113], [181, 189, 157], [217, 221, 201]];
  for (let y = 1; y < T - 1; y++) { await respira(); for (let x = 1; x < T - 1; x++) {
    const i = y * T + x, q = A[i]; if (!q) continue; const gx = max(-2, min(2, (Z[i + 1] - Z[i - 1]) * k)), gy = max(-2, min(2, (Z[i + T] - Z[i - T]) * k)), curva = (Z[i - 1] + Z[i + 1] + Z[i - T] + Z[i + T] - 4 * Z[i]) * T * T / 900;
    let bajo = 0; if (B[i] < 1 && nx * (x - cx) + ny * (y - cy) > -.2 * R) { let n = 0; for (let g = -rr; g <= rr; g += 2) for (let f = -rr; f <= rr; f += 2) { bajo += B[(y - oy + g) * T + x - ox + f] || 0; n++; } bajo /= n; } // sombra de la punta doblada
    const l = min(2.999, max(0, .92 + 1.75 * (gx * -.5 + gy * .62 + .6) / hypot(gx, gy, 1) - min(.45, max(-.16, curva * 1.3)) + .15 * (az(i % 4099 + y) - .5) + .1 * sin((x + y) * 576 / T) * sin((x - y) * 288 / T) + B[i] * .22 - (1 - B[i]) * bajo * .95)), j = l | 0, s = P[i * 4 + 3] / 255 * (1 - q), o = q + s;
    for (let n = 0; n < 3; n++) P[i * 4 + n] = ((TONOS[j][n] + (TONOS[j + 1][n] - TONOS[j][n]) * (l - j)) * q + P[i * 4 + n] * s) / o; P[i * 4 + 3] = 255 * o;
  } }
  c.putImageData(I, 0, 0); pa?.remove(); pa = c.canvas; lado = css; pa.style.width = pa.style.height = css + 'px'; zona.append(pa); await new Promise(s => requestAnimationFrame(s));
}
let mide = 0; addEventListener('resize', () => { clearTimeout(mide); mide = setTimeout(() => { if (pa && !solo && abs(oscura.canvas.getBoundingClientRect().width * .36 - lado) > 30) { tela = null; pano(); } }, 400); });
