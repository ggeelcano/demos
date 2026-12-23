// Carro de la compra en 3D que se llena con lo que hay en la cesta.
// Cada envase sale de su foto: se busca la silueta, se le da volumen (redondo, caja o bolsa) y su tamaño real, y se coloca donde quepa.
// Gira solo a unos 20°/s; se para al tocarlo y vuelve a girar a los 3 s. Con «reducir movimiento» se queda quieto.
// Uso: const c = await crearCarro(caja, { fondo:'#ff5f0f' });  c.pon([{ id, o, q }])
import * as THREE from './vendor/three.module.min.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const mezcla = (a, b, t) => a + (b - a) * t;
const S = 1.36; // los envases, un poco más grandes que en la vida real para que se lean
const TOPE = 36; // piezas que se pintan como mucho

// ---------- de la foto al volumen ----------
const fotos = new Map();
function cargaFoto(id) {
  if (!fotos.has(id)) fotos.set(id, new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = `img/p/${id}-1.webp`; }));
  return fotos.get(id);
}
function lienzo(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
// silueta: se quita el fondo blanco entrando desde los bordes y se apunta el principio y el final de cada fila
function silueta(img) {
  const e = Math.min(1, 220 / Math.max(img.width, img.height)), W = Math.max(8, Math.round(img.width * e)), H = Math.max(8, Math.round(img.height * e)), N = W * H;
  const g = lienzo(W, H).getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.drawImage(img, 0, 0, W, H);
  const d = g.getImageData(0, 0, W, H).data, bg = new Uint8Array(N), pila = new Int32Array(N); let k = 0;
  const mete = i => { if (bg[i]) return; const r = d[i * 4], v = d[i * 4 + 1], a = d[i * 4 + 2]; if (Math.min(r, v, a) >= 230 && Math.max(r, v, a) - Math.min(r, v, a) <= 18) { bg[i] = 1; pila[k++] = i; } };
  for (let x = 0; x < W; x++) { mete(x); mete(N - W + x); } for (let y = 0; y < H; y++) { mete(y * W); mete(y * W + W - 1); }
  while (k) { const i = pila[--k], x = i % W; if (x) mete(i - 1); if (x < W - 1) mete(i + 1); if (i >= W) mete(i - W); if (i < N - W) mete(i + W); }
  const f = []; let x0 = W, x1 = -1, y0 = -1, y1 = 0;
  for (let y = 0; y < H; y++) {
    let l = -1, r = -1, n = 0; for (let x = 0; x < W; x++) if (!bg[y * W + x]) { if (l < 0) l = x; r = x; n++; }
    f.push(n > W * 0.03 ? [l, r + 1] : null);
    if (n > W * 0.03) { if (y0 < 0) y0 = y; y1 = y; x0 = Math.min(x0, l); x1 = Math.max(x1, r + 1); }
  }
  if (y0 < 0) return { x: 0, y: 0, w: 1, h: 1, filas: [[0, 1]] };
  const an = x1 - x0, filas = []; let ant = [0, 1];
  for (let y = y0; y <= y1; y++) { if (f[y]) ant = [(f[y][0] - x0) / an, (f[y][1] - x0) / an]; filas.push(ant); }
  return { x: x0 / W, y: y0 / H, w: an / W, h: (y1 - y0 + 1) / H, filas };
}
// foto recortada a la silueta; lo de fuera se rellena con el color del borde, para que no se vea ningún filo blanco
function textura(img, s, nitidez, caja) {
  const w = Math.max(8, Math.round(img.width * s.w)), h = Math.max(8, Math.round(img.height * s.h)), c = lienzo(w, h), g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.drawImage(img, img.width * s.x, img.height * s.y, img.width * s.w, img.height * s.h, 0, 0, w, h);
  const im = g.getImageData(0, 0, w, h), d = im.data, n = s.filas.length;
  for (let y = 0; y < h; y++) {
    const f = s.filas[Math.min(n - 1, Math.floor(y / h * n))], m = Math.max(2, w * 0.016);
    const l = Math.min(w - 1, Math.round(f[0] * w + m)), r = Math.max(l, Math.min(w - 1, Math.round(f[1] * w - m - 1))), b = y * w * 4;
    for (let x = 0; x < l; x++) for (let k = 0; k < 3; k++) d[b + x * 4 + k] = d[b + l * 4 + k];
    for (let x = r + 1; x < w; x++) for (let k = 0; k < 3; k++) d[b + x * 4 + k] = d[b + r * 4 + k];
  }
  if (caja) { // el canto de la foto se difumina a lo largo: es lo que se ve en los lados
    const o = d.slice(), bx = Math.max(2, Math.round(w * 0.022)), by = Math.max(2, Math.round(h * 0.034)), px = Math.max(4, Math.round(w * 0.06)), py = Math.max(4, Math.round(h * 0.06)), rv = Math.round(h * 0.13), rh = Math.round(w * 0.3);
    const tinta = (x0, x1, y0, y1) => { let r = 0, v = 0, a = 0, n = 0; for (let y = Math.max(0, y0); y < Math.min(h, y1); y += 2) for (let x = Math.max(0, x0); x < Math.min(w, x1); x += 2) { const i = (y * w + x) * 4; r += o[i]; v += o[i + 1]; a += o[i + 2]; n++; } return [r / n, v / n, a / n]; };
    const pinta = (x, y, q) => { const i = (y * w + x) * 4; d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; };
    for (let x = 0; x < w; x += 4) { const a = tinta(x - rh, x + rh, by, by + py), b = tinta(x - rh, x + rh, h - by - py, h - by); for (let k = x; k < Math.min(w, x + 4); k++) for (let y = 0; y < by; y++) { pinta(k, y, a); pinta(k, h - 1 - y, b); } }
    for (let y = 0; y < h; y += 4) { const a = tinta(bx, bx + px, y - rv, y + rv), b = tinta(w - bx - px, w - bx, y - rv, y + rv); for (let k = y; k < Math.min(h, y + 4); k++) for (let x = 0; x < bx; x++) { pinta(x, k, a); pinta(w - 1 - x, k, b); } }
  }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = nitidez; return t;
}
// pila de anillos: con e=2 salen redondos y con e alto, cajas de cantos suaves. La foto se proyecta de frente y, por detrás, del derecho
function anillos(filas, e, n, w, h) {
  const m = filas.length, P = [], pos = [], nor = [], uv = [], ind = [], pot = (v, p) => Math.sign(v) * Math.pow(Math.abs(v), p);
  for (const f of filas) { const a = []; for (let k = 0; k < n; k++) { const t = k / n * Math.PI * 2; a.push([f.cx + f.hw * pot(Math.cos(t), 2 / e), f.y, f.hd * pot(Math.sin(t), 2 / e)]); } P.push(a); }
  const normal = (i, k) => { const a = P[i][(k + 1) % n], b = P[i][(k + n - 1) % n], c = P[Math.min(m - 1, i + 1)][k % n], d = P[Math.max(0, i - 1)][k % n];
    const x1 = a[0] - b[0], y1 = a[1] - b[1], z1 = a[2] - b[2], x2 = c[0] - d[0], y2 = c[1] - d[1], z2 = c[2] - d[2];
    let x = y2 * z1 - z2 * y1, y = z2 * x1 - x2 * z1, z = x2 * y1 - y2 * x1; const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
  // dos mitades: delante (z≥0) y detrás
  for (const [ini, fin, cara] of [[0, n / 2, 1], [n / 2, n, -1]]) {
    const b0 = pos.length / 3, q = fin - ini + 1;
    for (let i = 0; i < m; i++) for (let k = ini; k <= fin; k++) { const p = P[i][k % n], u = 0.5 + p[0] / w; pos.push(...p); nor.push(...normal(i, k % n)); uv.push(Math.min(0.995, Math.max(0.005, cara > 0 ? u : 1 - u)), Math.min(0.99, Math.max(0.01, p[1] / h))); }
    for (let i = 0; i < m - 1; i++) for (let k = 0; k < q - 1; k++) { const a = b0 + i * q + k, c = a + q; ind.push(a, c, a + 1, a + 1, c, c + 1); }
  }
  for (const [i, s] of [[0, -1], [m - 1, 1]]) { // tapas
    const b0 = pos.length / 3, y = P[i][0][1], vv = s < 0 ? 0.02 : 0.985; pos.push(filas[i].cx, y, 0); nor.push(0, s, 0); uv.push(0.5 + filas[i].cx / w, vv);
    for (let k = 0; k <= n; k++) { const p = P[i][k % n]; pos.push(...p); nor.push(0, s, 0); uv.push(Math.min(0.99, Math.max(0.01, 0.5 + p[0] / w)), vv); }
    for (let k = 1; k <= n; k++) s > 0 ? ind.push(b0, b0 + k + 1, b0 + k) : ind.push(b0, b0 + k, b0 + k + 1);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ind);
  return g;
}
// lo que no viene en un envase se modela: [piezas, radio en mm, alargada, color]
const GRANEL = { 20968: [7, 29, 1.25, '#7d7040'], 20750: [6, 27, 1.45, '#d8361f'], 20740: [5, 33, 1.35, '#bcb84c'], 20736: [5, 37, 1, '#ee8b48'], 20712: [4, 22, 3.4, '#3f7d35'], 17655: [6, 16, 4.6, '#ee7a22'], 17689: [3, 26, 3.6, '#4d8238'], 17683: [5, 38, 0.95, '#e4cb50'], 17677: [5, 36, 0.92, '#cf944a'], 17675: [4, 36, 1.5, '#3f8f3a'], 17673: [4, 38, 1.35, '#cf2a1f'], 17665: [4, 24, 0.85, '#eee6d8'], 17663: [5, 36, 0.88, '#da3420'], 17661: [5, 38, 0.98, '#f58a14'], 17659: [5, 36, 0.85, '#ef7d22'], 17657: [6, 33, 1.35, '#c39c5e'], 17653: [6, 29, 1.28, '#f5d02f'], 17649: [4, 24, 4, '#3c7a35'], 17647: [6, 31, 0.86, '#f27a14'] };
const AGUA6 = { 21499: '#2b86c9', 19267: '#d2457c', 18963: '#2f7fc0', 18780: '#3a56a8' };
const BARRAS = { 20746: 1, 20744: 1, 20660: 1 }, BANANA = 17651, HUEVOS = 18651;
function une(partes) { // junta varias geometrías pintadas en una sola
  const pos = [], nor = [], col = [], ind = []; let b = 0;
  for (const { g, m, tinte } of partes) { const P = g.attributes.position, N = g.attributes.normal, nm = new THREE.Matrix3().getNormalMatrix(m), v = V(0, 0, 0);
    for (let i = 0; i < P.count; i++) { const t = tinte(v.fromBufferAttribute(P, i), i); col.push(t.r, t.g, t.b); v.fromBufferAttribute(P, i).applyMatrix4(m); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z); }
    for (const i of g.index.array) ind.push(i + b); b += P.count; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(ind);
  g.computeBoundingBox(); const c = g.boundingBox.getCenter(V(0, 0, 0)), t = g.boundingBox.getSize(V(0, 0, 0)); g.translate(-c.x, -c.y, -c.z); return { geo: g, w: t.x, h: t.y, d: t.z };
}
const barniz = (r = 0.45, c = 0.3) => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: r, clearcoat: c, clearcoatRoughness: 0.3, envMapIntensity: 0.55 });
const matriz = (x, y, z, e, sx, sy, sz) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(e), V(sx, sy, sz));
function suelta(id) {
  const [n, rm, al, color] = GRANEL[id], r = rm / 1000 * S, z = azar(id), base = new THREE.Color(color), bola = new THREE.SphereGeometry(1, 20, 14), partes = [], largo = al > 2;
  const sitios = largo ? [[0, 0, -1], [0, 0, 1], [0, 1.7, 0], [0, 0, 3], [0, 1.7, 2], [0, 0, -3]] : [[-1, 0, -1], [1, 0, -1], [-1, 0, 1], [1, 0, 1], [0, 1.45, 0], [2.1, 1.4, 0.2], [-1.6, 1.4, 0.2]];
  for (let i = 0; i < n; i++) { const [x, y, q] = sitios[i], k = 0.92 + z() * 0.16, luz = 0.9 + z() * 0.2;
    partes.push({ g: bola, m: matriz(x * r * Math.max(1, largo ? 0 : al * 0.96) + (z() - 0.5) * r * 0.25, y * r, q * r * 0.98, new THREE.Euler(largo ? 0 : z() * 0.8, largo ? (z() - 0.5) * 0.16 : z() * 6, largo ? 0 : (z() - 0.5) * 0.7), r * al * k, r * k * (al < 1 ? al : 1), r * k), tinte: p => base.clone().multiplyScalar(luz * (0.93 + 0.07 * p.y)) }); }
  return { ...une(partes), mat: barniz(id === 17657 ? 0.85 : 0.42, id === 17657 ? 0 : 0.35), tipo: 'g' };
}
function bananas() {
  const partes = [], am = new THREE.Color('#f3c512'), pu = new THREE.Color('#5a4717'), n = 22, k = 12, R = 0.1 * S;
  for (let q = 0; q < 5; q++) { const pos = [], nor = [], ind = [], ts = [];
    for (let i = 0; i <= n; i++) { const t = i / n, a = -0.95 + t * 1.9, rr = 0.0175 * S * Math.pow(Math.sin(Math.PI * Math.min(0.96, Math.max(0.045, t))), 0.5), cx = Math.sin(a) * R, cy = R - Math.cos(a) * R;
      for (let j = 0; j <= k; j++) { const b = j / k * Math.PI * 2, u = Math.cos(b), w = Math.sin(b); pos.push(cx - Math.sin(a) * u * rr, cy + Math.cos(a) * u * rr, w * rr); nor.push(-Math.sin(a) * u, Math.cos(a) * u, w); ts.push(t); } }
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = i * (k + 1) + j, c = a + k + 1; ind.push(a, a + 1, c, a + 1, c + 1, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(ind);
    partes.push({ g, m: matriz(0, 0.004 * q, (q - 2) * 0.031 * S, new THREE.Euler((q - 2) * 0.13, (q - 2) * 0.06, 0), 1, 1, 1), tinte: (p, i) => { const t = ts[i], f = Math.max(0, Math.abs(t - 0.5) * 2 - 0.86) / 0.14; return am.clone().lerp(pu, Math.min(1, f * 1.1)); } }); }
  return { ...une(partes), mat: barniz(0.5, 0.2), tipo: 'g' };
}
function huevera() {
  const carton = new THREE.Color('#8f8a80'), piel = new THREE.Color('#d39a6c'), z = azar(5), partes = [], P = 0.047 * S;
  partes.push({ g: anillos([{ y: 0, cx: 0, hw: P * 2.95, hd: P * 0.95 }, { y: 0.004, cx: 0, hw: P * 3.02, hd: P * 1.02 }, { y: 0.036 * S, cx: 0, hw: P * 3.14, hd: P * 1.12 }, { y: 0.039 * S, cx: 0, hw: P * 3.14, hd: P * 1.12 }], 9, 48, 1, 1), m: new THREE.Matrix4(), tinte: () => carton });
  const huevo = new THREE.SphereGeometry(1, 16, 12);
  for (let i = 0; i < 6; i++) for (const l of [-0.5, 0.5]) { const luz = 0.92 + z() * 0.16; partes.push({ g: huevo, m: matriz((i - 2.5) * P, 0.046 * S, l * P, new THREE.Euler(0, 0, 0), 0.0215 * S, 0.028 * S, 0.0215 * S), tinte: () => piel.clone().multiplyScalar(luz) }); }
  return { ...une(partes), mat: barniz(0.62, 0.05), tipo: 'g' };
}
function pack(id) { // seis botellas de litro y medio con su etiqueta y su tapón
  const agua = new THREE.Color('#cfe6f4'), marca = new THREE.Color(AGUA6[id]), blanco = new THREE.Color('#ffffff'), r = 0.043 * S, h = 0.315 * S, perfil = [[0, 0.82], [0.015, 1], [0.1, 0.97], [0.16, 1], [0.24, 0.96], [0.3, 1], [0.42, 1], [0.421, 1.01], [0.449, 1.01], [0.451, 1.01], [0.589, 1.01], [0.591, 1.01], [0.62, 1.01], [0.621, 1], [0.7, 1], [0.8, 0.8], [0.88, 0.42], [0.915, 0.33], [0.916, 0.38], [0.985, 0.38], [1, 0.34]];
  const g = anillos(perfil.map(([y, k]) => ({ y: y * h, cx: 0, hw: r * k, hd: r * k })), 2, 24, r * 2, h), partes = [];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) partes.push({ g, m: matriz((i - 1) * r * 2.02, 0, (j - 0.5) * r * 2.02, new THREE.Euler(0, 0, 0), 1, 1, 1), tinte: p => { const t = p.y / h; return t > 0.9155 ? marca : t > 0.4205 && t < 0.6205 ? (t > 0.45 && t < 0.59 ? marca : blanco) : agua; } });
  return { ...une(partes), mat: barniz(0.18, 0.9), tipo: 'c' };
}
function barra(id) {
  const c = lienzo(128, 512), g = c.getContext('2d'), z = azar(id), l = g.createLinearGradient(0, 0, 128, 0); l.addColorStop(0, '#a9652a'); l.addColorStop(0.5, '#d29349'); l.addColorStop(1, '#a9652a'); g.fillStyle = l; g.fillRect(0, 0, 128, 512);
  for (let i = 0; i < 260; i++) { g.fillStyle = z() > 0.5 ? 'rgba(255,225,170,.10)' : 'rgba(95,45,10,.10)'; g.beginPath(); g.ellipse(z() * 128, z() * 512, 2 + z() * 9, 1 + z() * 6, z() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 5; i++) { const y = 70 + i * 90; g.save(); g.translate(64, y); g.rotate(-0.95); g.fillStyle = '#8d4f1d'; g.beginPath(); g.ellipse(0, 0, 56, 14, 0, 0, 7); g.fill(); g.fillStyle = '#efd09a'; g.beginPath(); g.ellipse(0, 2, 52, 9.5, 0, 0, 7); g.fill(); g.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const h = 0.4 * S, r = 0.033 * S, fs = []; for (let i = 0; i <= 26; i++) { const u = i / 26, k = Math.pow(Math.sin(Math.PI * Math.min(0.985, Math.max(0.015, u))), 0.4); fs.push({ y: u * h, cx: 0, hw: r * k, hd: r * 0.86 * k }); }
  const geo = anillos(fs, 2, 24, r * 2, h); geo.translate(0, -h / 2, 0); return { geo, mat: new THREE.MeshStandardMaterial({ map: t, roughness: 0.82, envMapIntensity: 0.6 }), w: r * 2, h, d: r * 2, tipo: 'p' };
}
const moldes = new Map();
function molde(p, nitidez) { // forma + foto de un producto; se hace una vez y se repite
  if (!moldes.has(p.id)) moldes.set(p.id, (async () => {
    if (GRANEL[p.id]) return suelta(p.id); if (p.id === BANANA) return bananas(); if (p.id === HUEVOS) return huevera(); if (AGUA6[p.id]) return pack(p.id); if (BARRAS[p.id]) return barra(p.id);
    const img = await cargaFoto(p.id), s = silueta(img); let tipo = p.o[0]; const [Hm, Dm] = p.o.slice(1).split(',').map(Number);
    const h = Hm / 1000 * S, w = h * (s.w * img.width) / (s.h * img.height), F = s.filas, nF = F.length;
    const en = t => { const x = Math.min(nF - 1, Math.max(0, (1 - t) * (nF - 1))), i = Math.floor(x), j = Math.min(nF - 1, i + 1), f = x - i; return [mezcla(F[i][0], F[j][0], f), mezcla(F[i][1], F[j][1], f)]; };
    const media = t => { let a = 0, b = 0, c = 0; for (let d = -2; d <= 2; d++) { const v = en(Math.min(1, Math.max(0, t + d * 0.008))); a += v[0]; b += v[1]; c++; } return [a / c, b / c]; };
    let geo, d, mat;
    if (tipo === 't' && w > 0.46 * h && Hm > 200 && /detergente|suavizante|lej[ií]a|friegasuelos/i.test(p.n)) { // garrafas con asa: planas, no redondas
      tipo = 'j'; d = w * 0.54; const m = 34, fs = []; let mx = 0; for (let i = 0; i <= m; i++) { const [l, r] = media(i / m); mx = Math.max(mx, r - l); }
      for (let i = 0; i <= m; i++) { const [l, r] = media(i / m), an = r - l, b = i === 0 ? 0.9 : i === m ? 0.94 : 1; fs.push({ y: i / m * h, cx: ((l + r) / 2 - 0.5) * w, hw: Math.max(0.002, an / 2 * w * b), hd: Math.max(0.002, d / 2 * Math.pow(an / mx, 0.8) * b) }); }
      geo = anillos(fs, 3, 36, w, h); mat = new THREE.MeshPhysicalMaterial({ roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.2 });
    } else if (tipo === 't') {
      const m = 40, fs = []; let rm = 0; for (let i = 0; i <= m; i++) { const t = i / m, [l, r] = media(t); rm = Math.max(rm, (r - l) / 2 * w); }
      for (let i = 0; i <= m; i++) { const t = i / m, [l, r] = media(t); let hw = (r - l) / 2 * w; if (i === 0) hw *= 0.86; if (i === m) hw *= 0.93; fs.push({ y: t * h, cx: 0, hw: Math.max(0.002, hw), hd: Math.max(0.002, hw) }); }
      fs.splice(1, 0, { y: h * 0.012, cx: 0, hw: fs[0].hw / 0.86 * 0.97, hd: fs[0].hw / 0.86 * 0.97 });
      geo = anillos(fs, 2, 32, w * 1.0, h); d = rm * 2;
      mat = new THREE.MeshPhysicalMaterial({ roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.14 });
    } else if (tipo === 'c') {
      d = Math.max(0.014, Dm / 1000 * S); const b = Math.min(0.006, d * 0.2, h * 0.05), fs = [];
      for (const [y, k] of [[0, b], [b * 0.35, b * 0.3], [b, 0], [h * 0.5, 0], [h - b, 0], [h - b * 0.35, b * 0.3], [h, b]]) fs.push({ y, cx: 0, hw: w / 2 - k, hd: d / 2 - k });
      geo = anillos(fs, 14, 48, w, h);
      mat = new THREE.MeshPhysicalMaterial({ roughness: 0.48, clearcoat: 0.25, clearcoatRoughness: 0.35 });
    } else {
      d = Math.max(0.02, Dm / 1000 * S); const m = 26, fs = []; let mx = 0; for (let i = 0; i <= m; i++) { const [l, r] = media(i / m); mx = Math.max(mx, r - l); }
      for (let i = 0; i <= m; i++) { const t = i / m, [l, r] = media(t), an = r - l; const g = Math.pow(Math.sin(Math.PI * Math.min(0.985, Math.max(0.015, t))), 0.42) * Math.pow(an / mx, 0.6); fs.push({ y: t * h, cx: ((l + r) / 2 - 0.5) * w, hw: Math.max(0.002, an / 2 * w), hd: Math.max(0.002, d / 2 * g) }); }
      geo = anillos(fs, 2.5, 32, w, h);
      mat = new THREE.MeshPhysicalMaterial({ roughness: 0.4, clearcoat: 0.45, clearcoatRoughness: 0.28 });
    }
    geo.translate(0, -h / 2, 0); mat.map = textura(img, s, nitidez, tipo === 'c'); mat.envMapIntensity = 0.5;
    return { geo, mat, w, h, d, tipo };
  })().catch(() => null));
  return moldes.get(p.id);
}

// ---------- el carro ----------
const yB = 0.5, yT = 0.93, xBf = -0.29, xBb = 0.31, xTf = -0.45, xTb = 0.36, zF = 0.205, zA = 0.255;
function hazCarro(opciones) {
  const cromo = new THREE.MeshStandardMaterial({ color: 0xeceeef, metalness: 1, roughness: 0.17, envMapIntensity: 1.25 });
  const mate = new THREE.MeshStandardMaterial({ color: 0xc9ccd0, metalness: 1, roughness: 0.34 });
  const plast = new THREE.MeshPhysicalMaterial({ color: opciones.asa, roughness: 0.42, clearcoat: 0.4, clearcoatRoughness: 0.35 });
  const goma = new THREE.MeshStandardMaterial({ color: 0x26282b, roughness: 0.82 }), buje = new THREE.MeshStandardMaterial({ color: 0xb8bcc2, roughness: 0.45, metalness: 0.2 });
  const carro = new THREE.Group(), finos = [], gruesos = [], nudos = [], tramo = (l, a, b, r) => l.push([a, b, r]);
  const P = (t, h, lado) => V(mezcla(mezcla(xBf, xBb, t), mezcla(xTf, xTb, t), h), mezcla(yB, yT, h), lado * mezcla(zF, zA, t));
  const lazo = (h, r, l) => { tramo(l, P(0, h, -1), P(1, h, -1), r); tramo(l, P(0, h, 1), P(1, h, 1), r); tramo(l, P(0, h, -1), P(0, h, 1), r); tramo(l, P(1, h, -1), P(1, h, 1), r); };
  for (const h of [0, 0.2, 0.4, 0.6, 0.8]) lazo(h, 0.0031, finos);
  lazo(1, 0.0078, gruesos);
  [[0, -1], [0, 1], [1, -1], [1, 1]].forEach(([t, l]) => { tramo(gruesos, P(t, 0, l), P(t, 1, l), 0.0056); nudos.push([P(t, 1, l), 0.0088]); });
  for (let i = 1; i < 19; i++) for (const l of [-1, 1]) tramo(finos, P(i / 19, 0, l), P(i / 19, 1, l), 0.0026);
  for (const t of [0, 1]) for (let j = 1; j < 11; j++) { const f = j / 11 * 2 - 1, a = P(t, 0, 1), b = P(t, 1, 1); tramo(finos, V(a.x, a.y, a.z * f), V(b.x, b.y, b.z * f), 0.0026); }
  for (let j = 0; j <= 12; j++) { const f = j / 12 * 2 - 1, a = P(0, 0, 1), b = P(1, 0, 1); tramo(finos, V(a.x, yB, a.z * f), V(b.x, yB, b.z * f), 0.003); }
  for (let i = 1; i < 8; i++) tramo(finos, P(i / 8, 0, -1), P(i / 8, 0, 1), 0.003);
  const xM = 0.475, yM = 1.0, zM = 0.25;
  for (const l of [-1, 1]) tramo(gruesos, P(1, 1, l), V(xM, yM, l * zM), 0.0088);
  tramo(gruesos, V(xM, yM, -zM - 0.012), V(xM, yM, zM + 0.012), 0.0095); nudos.push([V(xM, yM, -zM), 0.0108], [V(xM, yM, zM), 0.0108]);
  const yR = 0.115, xRa = 0.33, zRa = 0.23, xRd = -0.41, zRd = 0.17;
  for (const l of [-1, 1]) {
    tramo(gruesos, V(xM - 0.035, yM - 0.035, l * (zM - 0.004)), V(xRa, yR, l * zRa), 0.0112); tramo(gruesos, V(xRa, yR, l * zRa), V(xRd, yR, l * zRd), 0.0112);
    tramo(gruesos, V(xBf + 0.02, yB, l * zF * 0.92), V(xBf + 0.005, yR, l * zRd * 1.03), 0.0078); tramo(gruesos, V(xBb, yB, l * zA * 0.97), V(xBb + 0.06, yB - 0.01, l * zA * 0.97), 0.006);
    nudos.push([V(xRa, yR, l * zRa), 0.013], [V(xRd, yR, l * zRd), 0.013]);
  }
  tramo(gruesos, V(xRd, yR, -zRd), V(xRd, yR, zRd), 0.0112); tramo(gruesos, V(xRa, yR, -zRa), V(xRa, yR, zRa), 0.009);
  const yBa = yR + 0.02; for (let j = 0; j <= 9; j++) { const z = (j / 9 * 2 - 1) * 0.165; tramo(finos, V(xRd + 0.06, yBa, z), V(xRa - 0.06, yBa, z), 0.0028); }
  for (const x of [xRd + 0.06, -0.04, xRa - 0.06]) tramo(finos, V(x, yBa, -0.17), V(x, yBa, 0.17), 0.0035);
  const instancia = (l, rad) => { const m = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, rad, 1, true), cromo, l.length), o = new THREE.Object3D(), Y = V(0, 1, 0);
    l.forEach(([a, b, r], i) => { const d = b.clone().sub(a), L = d.length(); o.position.copy(a).add(b).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(Y, d.normalize()); o.scale.set(r, L, r); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m; };
  carro.add(instancia(finos, 7), instancia(gruesos, 14));
  { const m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), cromo, nudos.length), o = new THREE.Object3D(); nudos.forEach(([p, r], i) => { o.position.copy(p); o.scale.setScalar(r); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.frustumCulled = false; carro.add(m); }
  // asa con el nombre de la tienda
  const c = lienzo(320, 1098), g = c.getContext('2d'); g.fillStyle = opciones.asa; g.fillRect(0, 0, 320, 1098); g.fillStyle = opciones.asaTexto; g.font = '800 66px Rubik, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const [u, giro] of [[0.375, 1], [0.625, -1]]) { g.save(); g.translate(u * 320, 549); g.rotate(giro * Math.PI / 2); g.fillText('MÁS DESCUENTO', 0, 4); g.restore(); }
  const ta = new THREE.CanvasTexture(c); ta.colorSpace = THREE.SRGBColorSpace; ta.anisotropy = 8;
  const asa = new THREE.Mesh(new THREE.CylinderGeometry(0.0205, 0.0205, 0.42, 32, 1, true), plast.clone()); asa.material.map = ta; asa.material.color.set('#fff'); asa.rotation.x = Math.PI / 2; asa.position.set(xM, yM, 0); asa.castShadow = true; carro.add(asa);
  for (const l of [-1, 1]) {
    const t = new THREE.Mesh(new THREE.SphereGeometry(0.0195, 20, 12), plast); t.scale.set(1, 1, 0.55); t.position.set(xM, yM, l * 0.21); carro.add(t);
    const q = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), plast); q.scale.set(0.026, 0.024, 0.018); q.position.set(xTf + 0.004, yT - 0.012, l * zF); q.castShadow = true; carro.add(q);
  }
  // placa con el logo en el frontal
  const placa = new THREE.Group(), an = 0.23, al = 0.2, forma = new THREE.Shape(), rr = 0.022; forma.moveTo(-an / 2 + rr, -al / 2); forma.lineTo(an / 2 - rr, -al / 2); forma.quadraticCurveTo(an / 2, -al / 2, an / 2, -al / 2 + rr); forma.lineTo(an / 2, al / 2 - rr); forma.quadraticCurveTo(an / 2, al / 2, an / 2 - rr, al / 2); forma.lineTo(-an / 2 + rr, al / 2); forma.quadraticCurveTo(-an / 2, al / 2, -an / 2, al / 2 - rr); forma.lineTo(-an / 2, -al / 2 + rr); forma.quadraticCurveTo(-an / 2, -al / 2, -an / 2 + rr, -al / 2);
  const chapa = new THREE.Mesh(new THREE.ExtrudeGeometry(forma, { depth: 0.006, bevelEnabled: true, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 2, curveSegments: 8 }), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.5, emissive: 0xffffff, emissiveIntensity: 0.22, envMapIntensity: 0.5 })); chapa.castShadow = true; placa.add(chapa);
  const lg = new THREE.TextureLoader().load('img/logo.png', () => opciones.refresca?.()); lg.colorSpace = THREE.SRGBColorSpace; lg.anisotropy = 8;
  const cara = new THREE.Mesh(new THREE.PlaneGeometry(0.172, 0.171), new THREE.MeshStandardMaterial({ map: lg, transparent: true, roughness: 0.5 })); cara.position.z = 0.0092; placa.add(cara);
  const inc = Math.atan2(xBf - xTf, yT - yB); placa.position.set(mezcla(xBf, xTf, 0.56) - 0.012, mezcla(yB, yT, 0.56), 0); placa.rotation.order = 'YXZ'; placa.rotation.y = -Math.PI / 2; placa.rotation.x = inc; carro.add(placa);
  // ruedas
  const gR = new THREE.CylinderGeometry(0.048, 0.048, 0.026, 28), gB = new THREE.CylinderGeometry(0.022, 0.022, 0.03, 18), gH = new THREE.BoxGeometry(0.05, 0.07, 0.004), gP = new THREE.BoxGeometry(0.07, 0.008, 0.05), gE = new THREE.CylinderGeometry(0.012, 0.012, 0.03, 12), ruedas = [];
  for (const [x, z] of [[xRa, -zRa], [xRa, zRa], [xRd, -zRd], [xRd, zRd]]) {
    const r = new THREE.Group(); r.position.set(x, 0, z); ruedas.push([x, z]);
    const ru = new THREE.Mesh(gR, goma); ru.rotation.x = Math.PI / 2; ru.position.set(-0.018, 0.048, 0); ru.castShadow = true; const bu = new THREE.Mesh(gB, buje); bu.rotation.x = Math.PI / 2; bu.position.copy(ru.position); r.add(ru, bu);
    for (const s of [-1, 1]) { const h = new THREE.Mesh(gH, mate); h.position.set(-0.012, 0.075, s * 0.017); r.add(h); }
    const pl = new THREE.Mesh(gP, mate); pl.position.set(0, 0.106, 0); const ej = new THREE.Mesh(gE, mate); ej.position.set(0, 0.117, 0); r.add(pl, ej); carro.add(r);
  }
  return { carro, ruedas };
}

// ---------- colocar la compra: un mapa de alturas y, para cada envase, el hueco más bajo donde asiente ----------
const CEL = 0.02;
function hueco(x0, x1, z0, z1, suelo, tope) { const nx = Math.round((x1 - x0) / CEL), nz = Math.round((z1 - z0) / CEL); return { x0, z0, nx, nz, suelo, tope, a: new Float32Array(nx * nz) }; }
function azar(n) { let s = (n * 9301 + 49297) % 233280; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }
function posturas(m) { // [ancho en x, alto, fondo en z, giro, castigo]
  const { w, h, d, tipo } = m, H = Math.PI / 2, alto = h > 1.55 * Math.max(w, d), r = [];
  if (tipo === 'g') return [[w, h, d, [0, 0, 0], 0], [d, h, w, [0, H, 0], 0]];
  if (tipo === 'p') return [[w * 1.5, h, d, [0, 0, -0.13], 0]];
  if (tipo === 'j') return [[w, h, d, [0, 0, 0], 0], [d, h, w, [0, H, 0], 0], [w, d, h, [-H, 0, 0], 0.06], [h, d, w, [-H, 0, H], 0.06]];
  if (tipo === 't') { r.push([w, h, d, [0, 0, 0], 0]); if (alto && h < 0.36) r.push([h, w, d, [0, 0, H], 0.05], [w, d, h, [-H, 0, 0], 0.05]); return r; }
  if (d < 0.4 * Math.min(w, h) || (tipo === 'b' && alto)) r.push([w, d, h, [-H, 0, 0], 0], [h, d, w, [-H, 0, H], 0.004]); // tumbado, con la foto hacia arriba
  else if (w * h * d > 0.0092) r.push([w, d, h, [-H, 0, 0], 0.03], [h, d, w, [-H, 0, H], 0.03]);
  if (tipo === 'c' || !alto) r.push([w, h, d, [0, 0, 0], d < 0.3 * h ? 0.1 : 0.01], [d, h, w, [0, H, 0], d < 0.3 * h ? 0.1 : 0.015]); // de pie
  return r;
}
function coloca(b, m, id, orden) {
  let mejor = null;
  for (const [ax, ay, az, giro, castigo] of posturas(m)) {
    const nx = Math.max(1, Math.ceil(ax / CEL - 0.25)), nz = Math.max(1, Math.ceil(az / CEL - 0.25)); if (nx > b.nx || nz > b.nz) continue;
    for (let i = 0; i <= b.nx - nx; i++) for (let j = 0; j <= b.nz - nz; j++) {
      let mx = 0, su = 0; for (let x = i; x < i + nx; x++) for (let z = j; z < j + nz; z++) { const v = b.a[x * b.nz + z]; if (v > mx) mx = v; su += v; }
      const top = mx + ay; if (top > b.tope) continue;
      const vacio = mx - su / (nx * nz), borde = Math.min(j, b.nz - nz - j) * 0.0015, coste = top + vacio * 1.7 + castigo + borde - i * 0.0004;
      if (!mejor || coste < mejor.coste) mejor = { coste, i, j, nx, nz, mx, ay, giro, ax, az };
    }
  }
  if (!mejor) return null;
  const { i, j, nx, nz, mx, ay, giro } = mejor, r = azar(id * 7 + orden * 131);
  for (let x = i; x < i + nx; x++) for (let z = j; z < j + nz; z++) b.a[x * b.nz + z] = mx + ay * (m.tipo === 'b' ? 0.86 : 0.98);
  const e = new THREE.Euler(giro[0], giro[1], giro[2], 'YXZ'), q = new THREE.Quaternion().setFromEuler(e), y = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), (r() - 0.5) * 0.26);
  return { pos: V(b.x0 + (i + nx / 2) * CEL, b.suelo + mx + ay / 2, b.z0 + (j + nz / 2) * CEL), q: y.multiply(q) };
}

// ---------- escena ----------
export async function crearCarro(caja, op = {}) {
  const o = { fondo: '#ff5f0f', asa: '#ffe100', asaTexto: '#d24400', alza: 25, ...op };
  const canvas = caja.querySelector('canvas'), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1.02; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  const nitidez = Math.min(8, R.capabilities.getMaxAnisotropy()), escena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, 0.1, 50);
  { // plató: paredes del color de la portada y luces grandes, que son las que se reflejan en el cromado
    const e = new THREE.Scene(), g = new THREE.BoxGeometry(), pon = (m, x, y, z, sx, sy, sz, ry = 0) => { const k = new THREE.Mesh(g, m); k.position.set(x, y, z); k.scale.set(sx, sy, sz); k.rotation.y = ry; e.add(k); };
    const luz = v => { const m = new THREE.MeshBasicMaterial(); m.color.setScalar(v); return m; }, c = new THREE.Color(o.fondo), pared = new THREE.MeshBasicMaterial({ side: THREE.BackSide }); pared.color.copy(c).lerp(new THREE.Color('#ffffff'), 0.62).multiplyScalar(0.62);
    pon(pared, 0, 6, 0, 30, 24, 30); const su = new THREE.MeshBasicMaterial(); su.color.copy(c).lerp(new THREE.Color('#ffffff'), 0.12).multiplyScalar(0.5); pon(su, 0, -0.2, 0, 30, 0.2, 30);
    pon(luz(8), -9, 5, 3, 0.3, 7, 8, 0.2); pon(luz(5), 9, 4, 2, 0.3, 9, 1.6, -0.3); pon(luz(4.2), 0, 11, 0, 10, 0.3, 10); pon(luz(1.6), 0, 3, -10, 10, 5, 0.3); pon(luz(2.2), 0, 4, 11, 12, 5, 0.3);
    const pm = new THREE.PMREMGenerator(R); escena.environment = pm.fromScene(e, 0.02).texture; pm.dispose();
  }
  const sol = new THREE.DirectionalLight(0xfffaf2, 1.7); sol.position.set(-1.25, 3.5, 1.7); sol.target.position.set(0, 0.45, 0); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); sol.shadow.radius = 4; sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.006;
  Object.assign(sol.shadow.camera, { left: -0.95, right: 0.95, top: 1.05, bottom: -0.95, near: 1, far: 7 }); escena.add(sol, sol.target, new THREE.HemisphereLight(0xffffff, 0xe6dcd4, 0.95));
  const { carro, ruedas } = hazCarro({ ...o, refresca: () => empuja() });
  const raiz = new THREE.Group(), vaiven = new THREE.Group(); vaiven.add(carro); raiz.add(vaiven); escena.add(raiz);
  // sombra en el suelo: la del sol y una mancha suave debajo
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.ShadowMaterial({ opacity: 0.2, color: 0x5a1c00 })); suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true; escena.add(suelo);
  { const c = lienzo(256, 256), g = c.getContext('2d'), e = 256 / 1.6; g.filter = 'blur(13px)'; g.fillStyle = 'rgba(70,20,0,.34)'; g.beginPath(); g.ellipse(128, 128, 0.46 * e, 0.25 * e, 0, 0, 7); g.fill(); g.filter = 'blur(4px)'; g.fillStyle = 'rgba(50,14,0,.55)'; for (const [x, z] of ruedas) { g.beginPath(); g.ellipse(128 + x * e, 128 + z * e, 0.04 * e, 0.022 * e, 0, 0, 7); g.fill(); }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, map: new THREE.CanvasTexture(c) })); m.rotation.x = -Math.PI / 2; m.position.y = 0.0015; raiz.add(m); }

  // ---------- piezas ----------
  let piezas = [], cola = Promise.resolve(), turno = 0;
  const golpe = { y: 0, v: 0, a: 0, w: 0 };
  const recoloca = () => { // vuelve a hacer todo el reparto en orden; lo que ya estaba no se mueve si no hace falta
    const cesta = hueco(-0.28, 0.3, -0.2, 0.2, yB + 0.004, 0.64), abajo = hueco(-0.35, 0.27, -0.18, 0.18, 0.139, 0.345);
    piezas.forEach((p, k) => { const grande = !/[gp]/.test(p.m.tipo) && p.m.w * p.m.h * p.m.d > 0.0092; const sa = grande && coloca(abajo, p.m, p.p.id, k), s = sa || coloca(cesta, p.m, p.p.id, k); p.abajo = !!sa; p.cabe = !!s; if (s) { p.pos = s.pos; p.q = s.q; } });
  };
  function saca(p) { carro.remove(p.malla); }
  async function pon(lineas, { rapido = false, ritmo = 130, toca = null } = {}) {
    const yo = ++turno, quiero = []; for (const l of lineas) for (let k = 0; k < Math.min(l.q, 8); k++) quiero.push([l.id + '#' + k, l]);
    const lista = quiero.slice(0, TOPE), claves = new Set(lista.map(x => x[0]));
    const fuera = piezas.filter(p => !claves.has(p.k)); if (fuera.length) { fuera.forEach(p => { p.sale = performance.now(); }); piezas = piezas.filter(p => claves.has(p.k)); }
    const tengo = new Set(piezas.map(p => p.k)), nuevas = lista.filter(x => !tengo.has(x[0]));
    fuera.forEach(p => idas.push(p));
    const ms = await Promise.all(nuevas.map(([, l]) => molde(l, nitidez))); if (yo !== turno) return;
    const t0 = performance.now(); let n = 0;
    nuevas.forEach(([k, l], i) => { const m = ms[i]; if (!m) return; const malla = new THREE.Mesh(m.geo, m.mat); malla.castShadow = malla.receiveShadow = true; malla.visible = false; const r = azar(l.id + i * 17); piezas.push({ k, p: l, m, malla, nace: t0 + (rapido ? 0 : n * ritmo), cae: 0, asienta: rapido || reduce, alTocar: toca, giro0: new THREE.Quaternion().setFromEuler(new THREE.Euler((r() - 0.5) * 2.4, (r() - 0.5) * 3, (r() - 0.5) * 2.4)) }); n++; });
    recoloca();
    for (const p of piezas) if (!p.cabe && p.alTocar && !p.dicho) { p.dicho = true; setTimeout(() => p.alTocar(p.p), Math.max(0, p.nace - performance.now() + 400)); }
    piezas.forEach(p => { if (p.cabe && !p.malla.parent) carro.add(p.malla); if (!p.cabe) saca(p); if (p.asienta && p.cabe && !p.vista) { p.malla.position.copy(p.pos); p.malla.quaternion.copy(p.q); p.malla.visible = true; p.vista = true; } });
    empuja(true); return piezas.filter(p => p.cabe).length;
  }
  const idas = [];
  const G = 7.2, ALTO = 1.05, tCae = Math.sqrt(2 * ALTO / G);
  function mueve(now, dt) {
    let vivo = false;
    for (const p of piezas) { if (!p.cabe) continue;
      if (!p.vista) { if (now < p.nace) { vivo = true; continue; } p.vista = true; p.malla.visible = true; }
      if (!p.asienta && p.abajo) { vivo = true; const u = Math.min(1, (now - p.nace) / 620), k = 1 - Math.pow(1 - u, 3); p.malla.quaternion.copy(p.q); p.malla.position.set(p.pos.x - 0.95 * (1 - k), p.pos.y + 0.012 * (1 - k), p.pos.z); p.malla.scale.setScalar(Math.min(1, 0.2 + u * 3)); if (u >= 1) { p.asienta = true; p.toca = 1; p.alTocar?.(p.p); golpe.w += 0.03; } }
      else if (!p.asienta) { vivo = true; const t = (now - p.nace) / 1000; let y;
        if (t < tCae) { y = ALTO - G * t * t / 2; p.malla.quaternion.slerpQuaternions(p.giro0, p.q, Math.min(1, t / tCae)); }
        else { if (!p.toca) { p.toca = 1; p.alTocar?.(p.p); golpe.v -= 0.05; golpe.w += (p.pos.x > 0 ? -1 : 1) * 0.05; } const b = t - tCae, vb = 0.62, d = 2 * vb / G; y = b < d ? vb * b - G * b * b / 2 : 0; p.malla.quaternion.copy(p.q); if (b >= d) { p.asienta = true; y = 0; } }
        p.malla.position.set(p.pos.x, p.pos.y + Math.max(0, y), p.pos.z); }
      else { const k = 1 - Math.exp(-dt * 11); if (p.malla.position.distanceToSquared(p.pos) > 1e-7) { p.malla.position.lerp(p.pos, k); vivo = true; } p.malla.quaternion.slerp(p.q, k); }
    }
    for (let i = idas.length - 1; i >= 0; i--) { const p = idas[i], t = (now - p.sale) / 260; if (t >= 1 || reduce) { saca(p); idas.splice(i, 1); } else { p.malla.position.y += dt * 1.6; p.malla.scale.setScalar(Math.max(0.01, 1 - t * t)); } vivo = true; }
    // el carro acusa cada golpe
    golpe.v += (-golpe.y * 420 - golpe.v * 17) * dt; golpe.y += golpe.v * dt; golpe.w += (-golpe.a * 380 - golpe.w * 15) * dt; golpe.a += golpe.w * dt;
    vaiven.position.y = golpe.y * 0.55; vaiven.rotation.z = golpe.a * 0.5; if (Math.abs(golpe.y) + Math.abs(golpe.a) > 1e-4) vivo = true;
    return vivo;
  }

  // ---------- girar con el dedo o el ratón ----------
  const st = { giro: o.giro ?? 0.62, arr: false, toque: -1e9, vel: 0 }; let px = 0;
  canvas.addEventListener('pointerdown', e => { st.arr = true; px = e.clientX; st.toque = performance.now(); caja.classList.add('tocada'); empuja(true); });
  addEventListener('pointermove', e => { if (!st.arr) return; const d = (e.clientX - px) * 0.0105; st.giro += d; st.vel = d; px = e.clientX; st.toque = performance.now(); empuja(true); });
  const suelta = () => { if (st.arr) st.toque = performance.now(); st.arr = false; }; addEventListener('pointerup', suelta); addEventListener('pointercancel', suelta);

  const PUNTOS = []; for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); PUNTOS.push(V(c * 0.53, 0, s * 0.53), V(c * 0.54, 1.02, s * 0.54), V(c * 0.24, 1.13, s * 0.24)); }
  function medir() {
    const r = canvas.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return;
    R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); R.setSize(Math.round(r.width), Math.round(r.height), false); cam.aspect = r.width / r.height;
    const aire = 2 * (parseFloat(getComputedStyle(canvas).getPropertyValue('--aire')) || 0) / r.height, el = THREE.MathUtils.degToRad(o.alza), v = V(0, 0, 0); let ty = 0.5, d = 3; cam.updateProjectionMatrix();
    for (let i = 0; i < 14; i++) { cam.position.set(0, ty + Math.sin(el) * d, Math.cos(el) * d); cam.lookAt(0, ty, 0); cam.updateMatrixWorld(); let a = 9, b = -9, x = 0; for (const p of PUNTOS) { v.copy(p).project(cam); a = Math.min(a, v.y); b = Math.max(b, v.y); x = Math.max(x, Math.abs(v.x)); }
      ty += ((a + b) / 2 + aire / 2) * d * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)); d *= mezcla(1, Math.max((b - a) / (1.95 - aire), x / 0.98), 0.85); }
    empuja(true);
  }
  let visible = true, andando = false, ult = performance.now(), sucio = true;
  new ResizeObserver(medir).observe(canvas);
  new IntersectionObserver(en => { visible = en[en.length - 1].isIntersecting; if (visible) empuja(); }, { rootMargin: '60px' }).observe(canvas);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) empuja(); });
  function empuja(s) { if (s) sucio = true; if (!andando) { andando = true; ult = performance.now(); requestAnimationFrame(cuadro); } }
  function cuadro(now) {
    const dt = Math.min(0.05, Math.max(0, (now - ult) / 1000)); ult = now;
    const solo = !reduce && !st.arr && now - st.toque > 3000; if (solo) st.giro += dt * 0.35; else if (!st.arr && Math.abs(st.vel) > 1e-4) { st.giro += st.vel; st.vel *= 0.93; }
    const vivo = mueve(now, dt); raiz.rotation.y = st.giro; R.render(escena, cam); sucio = false;
    if (visible && !document.hidden && (solo || vivo || st.arr || !reduce || sucio)) requestAnimationFrame(cuadro); else andando = false;
  }
  medir(); caja.classList.add('listo'); empuja(true);
  return { pon, gira: a => { st.giro = a; st.toque = performance.now() + 1e9; empuja(true); }, suelta: () => { st.toque = -1e9; }, foto: () => { R.render(escena, cam); return canvas.toDataURL('image/webp', 0.9); }, info: () => ({ piezas: piezas.length, caben: piezas.filter(p => p.cabe).length, quietas: piezas.every(p => !p.cabe || p.asienta), llamadas: R.info.render.calls, triangulos: R.info.render.triangles }), piezas: () => piezas.map(p => ({ id: p.p.id, cabe: p.cabe, m: [p.m.w, p.m.h, p.m.d].map(x => +x.toFixed(3)), pos: p.pos?.toArray().map(x => +x.toFixed(3)) })) };
}
