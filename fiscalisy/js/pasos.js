// Los cuatro pasos: el punto de la i rueda por el tubo al bajar y va dejando el color detrás
const caja = document.querySelector('[data-pasos]'), quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
if (caja && !quieto) {
  const riel = caja.querySelector('.riel'), bola = caja.querySelector('canvas'), ctx = bola.getContext('2d'), pasos = [...caja.querySelectorAll('li')], movil = matchMedia('(max-width:899px)');
  const lin = [[0, 58, 90, 182], [.15, 64, 124, 196], [.27, 70, 148, 214], [.38, 81, 168, 198], [.5, 87, 176, 154], [.62, 94, 185, 108], [.73, 101, 196, 54], [1, 99, 187, 41]];
  const LUT = Array.from({ length: 129 }, (_, i) => { const v = i / 128; let k = 0; while (k < lin.length - 2 && v > lin[k + 1][0]) k++; const a = lin[k], b = lin[k + 1], f = (v - a[0]) / (b[0] - a[0]); return [1, 2, 3].map(j => (a[j] + (b[j] - a[j]) * f) / 255); });
  const via = n => { const s = caja.querySelector('svg.' + n), p = s.querySelector('path[data-via]'), L = p.getTotalLength(), T = []; for (let l = 0; l <= L; l += 4) { const q = p.getPointAtLength(l); T.push([q.x, q.y]); } const vb = s.viewBox.baseVal; return { s, L, T, w: vb.width, h: vb.height, tapa: s.querySelector('[data-tapa]'), est: s.dataset.est.split(' ').map(Number), r: +s.dataset.r }; };
  const V = { ancho: via('ancho'), alto: via('alto') }; for (const v of Object.values(V)) { v.tapa.style.strokeDasharray = v.L; v.tapa.style.strokeDashoffset = v.L; }
  let v, esc = 1, D = 0, px = 0, mapa = null, luz = null, eje = [1, 0, 0], l = 0, meta = 0, id = 0, ult = 0;
  const img = new Image(); img.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 220; const x = c.getContext('2d'); x.drawImage(img, 0, 0); mapa = x.getImageData(0, 0, 220, 220).data; mide(); }; img.src = 'img/bola.webp';
  function mide() {
    v = movil.matches ? V.alto : V.ancho; const b = v.s.getBoundingClientRect(); esc = b.width / v.w; D = Math.round(v.r * 2 * 1.2 * esc); px = Math.round(D * Math.min(2, devicePixelRatio || 1)); bola.width = bola.height = px; bola.style.width = bola.style.height = D + 'px';
    if (mapa) { luz = new Float32Array(px * px * 5); for (let y = 0; y < px; y++) for (let x = 0; x < px; x++) { const nx = (x + .5) / px * 2 - 1, ny = 1 - (y + .5) / px * 2, q = nx * nx + ny * ny, i = (y * px + x) * 5, f = Math.min(1, .95 / Math.sqrt(q || 1e-6)), m = (((1 - ny * f) * 110 | 0) * 220 + ((nx * f + 1) * 110 | 0)) * 4; luz[i] = nx; luz[i + 1] = ny; luz[i + 2] = Math.sqrt(Math.max(0, 1 - q)); luz[i + 3] = mapa[m] / 236; luz[i + 4] = mapa[m + 1] / 255; } }
    l = Math.min(l, v.L); calcula(); pinta(); pide(); }
  const en = d => { const i = Math.min(v.T.length - 2, Math.max(0, d / 4)), k = Math.floor(i), f = i - k, a = v.T[k], b = v.T[k + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; };
  const suave = t => t * t * (3 - 2 * t);
  function calcula() {
    const b = caja.getBoundingClientRect(), H = innerHeight;
    if (v === V.alto) { const s = v.s.getBoundingClientRect(), y = (H * .6 - s.top) / esc; let k = 0; while (k < v.T.length - 1 && v.T[k][1] < y) k++; meta = Math.min(v.L - 8, k * 4); }
    else { const p = Math.min(1, Math.max(0, -b.top / Math.max(1, b.height - H))), [a, c, d, e] = v.est, K = [[0, 70], [.10, a], [.20, a], [.34, c], [.43, c], [.57, d], [.66, d], [.80, e], [.89, e], [1, v.L]]; let i = 0; while (i < K.length - 2 && p > K[i + 1][0]) i++; const f = Math.min(1, (p - K[i][0]) / (K[i + 1][0] - K[i][0])); meta = K[i][1] + (K[i + 1][1] - K[i][1]) * suave(f); }
  }
  function rueda(de, a) { const n = Math.max(1, Math.ceil(Math.abs(a - de) / 6)), r = v.r * 1.2; for (let i = 0; i < n; i++) { const p = en(de + (a - de) * i / n), q = en(de + (a - de) * (i + 1) / n), dx = q[0] - p[0], dy = p[1] - q[1], s = Math.hypot(dx, dy); if (s < 1e-4) continue; const k = [-dy / s, dx / s, 0], c = Math.cos(s / r), z = Math.sin(s / r), [x, y, w] = eje, o = (k[0] * x + k[1] * y) * (1 - c); eje = [x * c + k[1] * w * z + k[0] * o, y * c - k[0] * w * z + k[1] * o, w * c + (k[0] * y - k[1] * x) * z]; } }
  function pinta() {
    const [x, y] = en(l), o = riel.getBoundingClientRect(), s = v.s.getBoundingClientRect(); bola.style.transform = `translate(${s.left - o.left + x * esc - D / 2}px,${s.top - o.top + y * esc - D / 2}px)`; v.tapa.style.strokeDashoffset = v.L - l;
    pasos.forEach((p, i) => p.classList.toggle('ya', l > v.est[i] - 26));
    if (!luz || !px) return; const I = ctx.createImageData(px, px), d = I.data;
    for (let i = 0, j = 0; i < luz.length; i += 5, j += 4) { const q = luz[i] * luz[i] + luz[i + 1] * luz[i + 1]; if (q > 1.03) continue; const c = LUT[Math.max(0, Math.min(128, Math.round((luz[i] * eje[0] + luz[i + 1] * eje[1] + luz[i + 2] * eje[2]) * 64 + 64)))], L = luz[i + 3], e = 1 - luz[i + 4]; for (let k = 0; k < 3; k++) d[j + k] = 255 * (1 - (1 - Math.min(1, c[k] * L)) * e); d[j + 3] = 255 * Math.min(1, Math.max(0, (1 - Math.sqrt(q)) * px / 2 + .5)); }
    ctx.putImageData(I, 0, 0); }
  const paso = t => { id = 0; const dt = Math.min(.25, (t - (ult || t - 16)) / 1000); ult = t; const n = l + (meta - l) * (1 - Math.exp(-dt * 7)); rueda(l, n); l = Math.abs(meta - n) < .3 ? meta : n; pinta(); if (l !== meta) pide(); else ult = 0; };
  const pide = () => { if (!id) id = requestAnimationFrame(paso); };
  addEventListener('scroll', () => { const b = caja.getBoundingClientRect(); if (b.bottom > -200 && b.top < innerHeight + 200) { calcula(); pide(); } }, { passive: true });
  caja.classList.add('vivo'); new ResizeObserver(mide).observe(riel); mide(); window.PASOS = { ver: () => ({ l, meta, eje }) };
}
