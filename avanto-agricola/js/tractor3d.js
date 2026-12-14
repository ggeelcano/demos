// Tractor CLAAS (tipo Arion, como los de la nave de Zafra) en 3D para la portada. Todo hecho por código:
// capó verde con el frontal negro y los faros LED, cabina de cristal con asiento y volante, guardabarros,
// neumáticos con tacos en espiga y llantas rojas, sobre un suelo de hormigón.
// Gira solo y sin parar; se para al tocarlo (se puede arrastrar) y vuelve a girar a los 3 s.
import * as THREE from 'three';
import { RoomEnvironment } from './vendor/addons/environments/RoomEnvironment.js';

const caja = document.getElementById('tractor3d');
const portada = document.querySelector('.portada');
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esMovil = () => innerWidth < 900;
const D = Math.PI / 180;

/* ---------- ruido para las texturas ---------- */
const fr = x => x - Math.floor(x);
const mix = (a, b, t) => a + (b - a) * t;
const h2 = (x, y) => fr(Math.sin(x * 127.1 + y * 311.7) * 43758.5453);
const n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  return mix(mix(h2(i, j), h2(i + 1, j), u), mix(h2(i, j + 1), h2(i + 1, j + 1), u), v); };
const fbm = (x, y) => n2(x, y) * 0.5 + n2(x * 2.1, y * 2.1) * 0.25 + n2(x * 4.3, y * 4.3) * 0.15 + n2(x * 8.7, y * 8.7) * 0.1;

/* ---------- geometrías ---------- */
// caja con todas las aristas redondeadas (como RoundedBoxGeometry)
function rbox(w, h, d, r = 0.03, s = 3) {
  r = Math.min(r, w / 2, h / 2, d / 2) * 0.999;
  const n = s * 2 + 1, g = new THREE.BoxGeometry(1, 1, 1, n, n, n).toNonIndexed();
  const P = g.attributes.position.array, N = g.attributes.normal.array, hs = 0.5 / n, v = new THREE.Vector3();
  const bx = w / 2 - r, by = h / 2 - r, bz = d / 2 - r;
  for (let i = 0; i < P.length; i += 3) {
    const px = P[i], py = P[i + 1], pz = P[i + 2];
    v.set(px - Math.sign(px) * hs, py - Math.sign(py) * hs, pz - Math.sign(pz) * hs).normalize();
    P[i] = bx * Math.sign(px) + v.x * r; P[i + 1] = by * Math.sign(py) + v.y * r; P[i + 2] = bz * Math.sign(pz) + v.z * r;
    N[i] = v.x; N[i + 1] = v.y; N[i + 2] = v.z;
  }
  return g;
}
// sección de capó: rectángulo con las esquinas de arriba redondeadas, en el plano z-y
function seccion(w, yb, yt, r, nArc = 10) {
  const p = [], hw = w / 2;
  p.push([-hw, yb], [hw, yb]);
  for (let i = 0; i <= nArc; i++) { const a = i / nArc * Math.PI / 2; p.push([hw - r + r * Math.cos(a), yt - r + r * Math.sin(a)]); }
  for (let i = 0; i <= nArc; i++) { const a = Math.PI / 2 + i / nArc * Math.PI / 2; p.push([-hw + r + r * Math.cos(a), yt - r + r * Math.sin(a)]); }
  return p;
}
// une secciones (misma cantidad de puntos) a lo largo de x, con tapas
function loft(secs) {
  const m = secs[0].pts.length, pos = [], idx = [];
  for (const s of secs) for (const [z, y] of s.pts) pos.push(s.x, y, z);
  for (let k = 0; k < secs.length - 1; k++) for (let i = 0; i < m; i++) {
    const a = k * m + i, b = k * m + (i + 1) % m, c = (k + 1) * m + (i + 1) % m, d = (k + 1) * m + i;
    idx.push(a, d, b, b, d, c);
  }
  const tapa = (k, inv) => {                       // abanico desde el centro
    const s = secs[k]; let cz = 0, cy = 0; for (const [z, y] of s.pts) { cz += z; cy += y; }
    const c = pos.length / 3; pos.push(s.x, cy / m, cz / m);
    for (let i = 0; i < m; i++) { const a = k * m + i, b = k * m + (i + 1) % m; inv ? idx.push(c, b, a) : idx.push(c, a, b); }
  };
  tapa(0, false); tapa(secs.length - 1, true);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const plana = g.toNonIndexed(); plana.computeVertexNormals();
  return suavizar(plana, 40);
}
// normales suaves salvo en las aristas de más de «ang» grados
function suavizar(g, ang) {
  const P = g.attributes.position.array, N = g.attributes.normal.array, mapa = new Map(), cosA = Math.cos(ang * D);
  const clave = i => `${P[i].toFixed(4)},${P[i + 1].toFixed(4)},${P[i + 2].toFixed(4)}`;
  for (let i = 0; i < P.length; i += 3) { const k = clave(i); if (!mapa.has(k)) mapa.set(k, []); mapa.get(k).push(i); }
  const out = new Float32Array(N.length);
  for (const lista of mapa.values()) for (const i of lista) {
    let x = 0, y = 0, z = 0;
    for (const j of lista) if (N[i] * N[j] + N[i + 1] * N[j + 1] + N[i + 2] * N[j + 2] > cosA) { x += N[j]; y += N[j + 1]; z += N[j + 2]; }
    const l = Math.hypot(x, y, z) || 1; out[i] = x / l; out[i + 1] = y / l; out[i + 2] = z / l;
  }
  g.setAttribute('normal', new THREE.BufferAttribute(out, 3));
  return g;
}
// trozo de cilindro hueco con el eje en z (guardabarros). «desde» y «hasta» en grados: 0 = adelante, 90 = arriba
function arco(r, ancho, desde, hasta, seg = 48) {
  const g = new THREE.CylinderGeometry(r, r, ancho, seg, 1, true, (desde + 90) * D, (hasta - desde) * D);
  g.rotateX(Math.PI / 2);
  return g;
}

/* ---------- texturas pintadas ---------- */
function lienzo(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function texHormigon(S) {
  const c = lienzo(S, S), x = c.getContext('2d'), im = x.createImageData(S, S);
  for (let py = 0; py < S; py++) for (let px = 0; px < S; px++) {
    const k = (py * S + px) * 4, u = px / S, v = py / S;
    let g = 150 + 30 * (fbm(u * 6, v * 6) - 0.5) + 9 * (n2(px * 0.9, py * 0.9) - 0.5) + 6 * (h2(px, py) - 0.5);
    g -= 14 * Math.max(0, fbm(u * 2.5 + 7, v * 2.5 + 3) - 0.58) * 4;                  // manchas
    // rodadas suaves, como en el patio de la nave
    for (const [cx, cy, R] of [[0.15, 1.3, 0.95], [0.9, -0.25, 0.85], [0.45, 1.55, 1.2]]) {
      const dd = Math.abs(Math.hypot(u - cx, v - cy) - R);
      g -= 10 * Math.max(0, 1 - dd / 0.012) * (0.6 + 0.4 * n2(u * 40, v * 40));
      g -= 10 * Math.max(0, 1 - Math.abs(dd - 0.05) / 0.012) * (0.6 + 0.4 * n2(u * 40 + 3, v * 40));
    }
    im.data[k] = g * 0.99; im.data[k + 1] = g; im.data[k + 2] = g * 0.97; im.data[k + 3] = 255;
  }
  x.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return t;
}
function texDifuminado(S, interior, exterior) {         // alfa radial para que el suelo se funda con el fondo
  const c = lienzo(S, S), x = c.getContext('2d');
  const gr = x.createRadialGradient(S / 2, S / 2, S / 2 * interior, S / 2, S / 2, S / 2 * exterior);
  gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#000'); x.fillStyle = gr; x.fillRect(0, 0, S, S);
  return new THREE.CanvasTexture(c);
}
function texSombraContacto() {                          // sombra suave pegada al suelo, con la forma del tractor
  const W = 512, H = 256, c = lienzo(W, H), x = c.getContext('2d');
  x.filter = 'blur(18px)'; x.fillStyle = 'rgba(0,0,0,0.75)';
  x.beginPath(); x.roundRect(60, 70, W - 120, H - 140, 40); x.fill();
  x.filter = 'blur(6px)'; x.fillStyle = 'rgba(0,0,0,0.55)';
  for (const [cx, w] of [[126, 120], [372, 90]]) { x.fillRect(cx - w / 2, 38, w, 30); x.fillRect(cx - w / 2, H - 68, w, 30); }   // bajo las ruedas
  const t = new THREE.CanvasTexture(c); return t;
}
function texLogo() {                                    // «CLAAS» en blanco para el frontal
  const c = lienzo(512, 128), x = c.getContext('2d');
  x.fillStyle = '#f2f2f2'; x.font = 'italic 900 92px Arial Black, Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.save(); x.translate(256, 66); x.scale(1.1, 0.82); x.fillText('CLAAS', 0, 0); x.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function texRotulo() {                                 // «ARION 660» en el costado del capó
  const c = lienzo(512, 86), x = c.getContext('2d');
  x.fillStyle = '#16181a'; x.font = '700 70px Arial, sans-serif'; x.textBaseline = 'middle';
  x.fillText('ARION', 6, 46); x.font = '400 70px Arial, sans-serif'; x.fillText('660', 270, 46);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function texRejilla() {                                  // rejilla del frontal (malla en rombos) con alfa
  const W = 256, H = 256, c = lienzo(W, H), x = c.getContext('2d');
  x.fillStyle = '#0c0d0e'; x.fillRect(0, 0, W, H);
  x.strokeStyle = '#3a3d40'; x.lineWidth = 3;
  for (let i = -H; i < W + H; i += 18) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + H * 0.6, H); x.stroke(); x.beginPath(); x.moveTo(i, 0); x.lineTo(i - H * 0.6, H); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function texVentanas() {                              // 8 huecos ovalados en el disco de la llanta (u = vuelta, v = perfil)
  const W = 1024, H = 256, c = lienzo(W, H), x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.fillStyle = '#000';
  for (let i = 0; i < 8; i++) { x.beginPath(); x.ellipse((i + 0.5) / 8 * W, 0.63 * H, 0.026 * W, 0.1 * H, 0, 0, Math.PI * 2); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.flipY = false; return t;
}
function texGoma() {                                     // relieve fino de la goma
  const S = 256, c = lienzo(S, S), x = c.getContext('2d'), im = x.createImageData(S, S);
  for (let i = 0; i < S * S; i++) { const v = 128 + 60 * (n2((i % S) * 0.35, Math.floor(i / S) * 0.35) - 0.5) + 30 * (h2(i % S, i / S | 0) - 0.5); im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; }
  x.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(12, 1); return t;
}

/* ---------- materiales ---------- */
function materiales() {
  const goma = texGoma();
  return {
    verde: new THREE.MeshPhysicalMaterial({ color: 0x93aa19, roughness: 0.3, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.1 }),
    verdeD: new THREE.MeshPhysicalMaterial({ color: 0x93aa19, roughness: 0.3, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.1, side: THREE.DoubleSide }),
    negro: new THREE.MeshStandardMaterial({ color: 0x141618, roughness: 0.38, metalness: 0.15 }),
    negroD: new THREE.MeshStandardMaterial({ color: 0x141618, roughness: 0.5, metalness: 0.1, side: THREE.DoubleSide }),
    mate: new THREE.MeshStandardMaterial({ color: 0x1d1f21, roughness: 0.85, metalness: 0.05 }),
    gris: new THREE.MeshStandardMaterial({ color: 0x55595d, roughness: 0.55, metalness: 0.45 }),
    lastre: new THREE.MeshStandardMaterial({ color: 0x8d9195, roughness: 0.45, metalness: 0.35 }),
    techo: new THREE.MeshStandardMaterial({ color: 0x9da3a8, roughness: 0.35, metalness: 0.1 }),
    rojo: new THREE.MeshPhysicalMaterial({ color: 0xbd2620, roughness: 0.32, metalness: 0.05, clearcoat: 0.7, clearcoatRoughness: 0.15, side: THREE.DoubleSide }),
    disco: new THREE.MeshPhysicalMaterial({ color: 0xbd2620, roughness: 0.32, metalness: 0.05, clearcoat: 0.7, clearcoatRoughness: 0.15, side: THREE.DoubleSide, alphaMap: texVentanas(), alphaTest: 0.5 }),
    goma: new THREE.MeshStandardMaterial({ color: 0x1e1f20, roughness: 0.92, metalness: 0, bumpMap: goma, bumpScale: 0.6 }),
    taco: new THREE.MeshStandardMaterial({ color: 0x232425, roughness: 0.88, metalness: 0 }),
    cristal: new THREE.MeshStandardMaterial({ color: 0x1e2c30, roughness: 0.03, metalness: 0.2, transparent: true, opacity: 0.34, envMapIntensity: 2.2, depthWrite: false, side: THREE.DoubleSide }),
    led: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xf4f8ff, emissiveIntensity: 2.2, roughness: 0.15 }),
    ambar: new THREE.MeshStandardMaterial({ color: 0xff8a1c, emissive: 0xff7a10, emissiveIntensity: 0.9, roughness: 0.25 }),
    piloto: new THREE.MeshStandardMaterial({ color: 0xb3120f, emissive: 0x7a0604, emissiveIntensity: 0.5, roughness: 0.2 }),
    asiento: new THREE.MeshStandardMaterial({ color: 0x2a2c2f, roughness: 0.9 }),
    rejilla: new THREE.MeshStandardMaterial({ map: texRejilla(), roughness: 0.6, metalness: 0.2 }),
    rotulo: new THREE.MeshStandardMaterial({ map: texRotulo(), transparent: true, roughness: 0.35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }),
    logo: new THREE.MeshStandardMaterial({ map: texLogo(), transparent: true, roughness: 0.3, metalness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }),
  };
}

/* ---------- rueda: goma con tacos en espiga + llanta roja ---------- */
function rueda(M, R, W, rLlanta, nTacos, altoTaco) {
  const g = new THREE.Group();
  const Rb = R - altoTaco;                      // radio de la banda sin tacos
  const pf = [[rLlanta - 0.005, -W * 0.40], [rLlanta + 0.04, -W * 0.46], [mix(rLlanta, Rb, 0.5), -W * 0.5], [Rb - 0.07, -W * 0.49],
    [Rb - 0.02, -W * 0.44], [Rb, -W * 0.33], [Rb + 0.004, 0], [Rb, W * 0.33], [Rb - 0.02, W * 0.44], [Rb - 0.07, W * 0.49],
    [mix(rLlanta, Rb, 0.5), W * 0.5], [rLlanta + 0.04, W * 0.46], [rLlanta - 0.005, W * 0.40]].map(([r, h]) => new THREE.Vector2(r, h));
  const cub = new THREE.LatheGeometry(pf, 96); cub.rotateX(Math.PI / 2);
  const cubierta = new THREE.Mesh(cub, M.goma); g.add(cubierta);
  // tacos: barras inclinadas que forman una V (cada mitad desfasada medio paso)
  const L = W * 0.6, A = 52 * D, ancho = Math.max(0.06, R * 0.1);
  const geo = rbox(L, altoTaco + 0.012, ancho, 0.012, 2);
  const inst = new THREE.InstancedMesh(geo, M.taco, nTacos * 2);
  const m4 = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), P = new THREE.Vector3(), ax = new THREE.Vector3(0, 0, 1);
  let k = 0;
  for (const s of [-1, 1]) for (let i = 0; i < nTacos; i++) {
    const f = (i + (s > 0 ? 0 : 0.5)) / nTacos * Math.PI * 2;
    const n = new THREE.Vector3(Math.cos(f), Math.sin(f), 0), t = new THREE.Vector3(-Math.sin(f), Math.cos(f), 0);
    X.copy(ax).multiplyScalar(s * Math.cos(A)).addScaledVector(t, Math.sin(A)).normalize();
    Y.copy(n); Z.crossVectors(X, Y).normalize(); Y.crossVectors(Z, X).normalize();
    P.copy(n).multiplyScalar(Rb + altoTaco / 2 - 0.006).addScaledVector(ax, s * W * 0.27);
    m4.makeBasis(X, Y, Z).setPosition(P); inst.setMatrixAt(k++, m4);
  }
  g.add(inst);
  // llanta: aro, pestañas, disco con ventanas y buje
  const aro = new THREE.Mesh(new THREE.CylinderGeometry(rLlanta, rLlanta, W * 0.82, 64, 1, true).rotateX(Math.PI / 2), M.rojo); g.add(aro);
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.TorusGeometry(rLlanta + 0.004, 0.018, 8, 64), M.rojo); p.position.z = s * W * 0.41; g.add(p); }
  const zDisco = W * 0.08;
  const disco = new THREE.Mesh(new THREE.LatheGeometry([[0.0, 0.05], [rLlanta * 0.3, 0.05], [rLlanta * 0.42, 0.0], [rLlanta * 0.8, -0.04], [rLlanta, -0.05]].map(([r, h]) => new THREE.Vector2(r, h)), 96).rotateX(Math.PI / 2), M.disco);
  disco.position.z = zDisco; g.add(disco);
  const buje = new THREE.Mesh(new THREE.CylinderGeometry(rLlanta * 0.24, rLlanta * 0.27, 0.16, 32).rotateX(Math.PI / 2), M.gris); buje.position.z = zDisco + 0.1; g.add(buje);
  const tapa = new THREE.Mesh(new THREE.CylinderGeometry(rLlanta * 0.12, rLlanta * 0.14, 0.07, 24).rotateX(Math.PI / 2), M.gris); tapa.position.z = zDisco + 0.2; g.add(tapa);
  const tuerca = new THREE.CylinderGeometry(0.016, 0.016, 0.04, 6).rotateX(Math.PI / 2);
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, t = new THREE.Mesh(tuerca, M.gris); t.position.set(Math.cos(a) * rLlanta * 0.2, Math.sin(a) * rLlanta * 0.2, zDisco + 0.185); g.add(t); }
  return g;
}

/* ---------- el tractor (x = hacia delante, y = arriba, z = a la derecha; suelo en y = 0) ---------- */
function tractor(M) {
  const T = new THREE.Group();
  const pon = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); T.add(m); return m; };

  // ruedas
  const RT = { x: -1.12, R: 0.98, W: 0.6, z: 0.97 }, RD = { x: 1.72, R: 0.72, W: 0.48, z: 0.9 };
  for (const s of [-1, 1]) {
    const tr = rueda(M, RT.R, RT.W, 0.54, 27, 0.05); tr.position.set(RT.x, RT.R, s * RT.z); if (s < 0) tr.scale.z = -1; T.add(tr);
    const de = rueda(M, RD.R, RD.W, 0.39, 23, 0.04); de.position.set(RD.x, RD.R, s * RD.z); if (s < 0) de.scale.z = -1; T.add(de);
  }

  // bajos: motor, transmisión, ejes
  pon(rbox(2.3, 0.55, 0.7, 0.05), M.gris, 1.15, 0.88, 0);                  // bloque motor
  pon(rbox(1.95, 0.8, 0.84, 0.08), M.gris, -0.75, 1.02, 0);                  // transmisión
  pon(new THREE.CylinderGeometry(0.15, 0.17, 1.4, 24).rotateX(Math.PI / 2), M.gris, RT.x, RT.R, 0);   // trompetas eje trasero
  pon(new THREE.CylinderGeometry(0.1, 0.1, 1.55, 20).rotateX(Math.PI / 2), M.gris, RD.x, RD.R, 0);    // eje delantero
  pon(rbox(0.5, 0.28, 0.5, 0.05), M.gris, RD.x, RD.R + 0.12, 0);

  // capó: arriba verde; delante baja en dos «mejillas» verdes que abrazan el frontal negro
  const secs = [
    { x: -0.02, w: 0.98, yb: 1.34, yt: 1.88, r: 0.2 }, { x: 1.2, w: 0.97, yb: 1.34, yt: 1.87, r: 0.2 },
    { x: 2.0, w: 0.95, yb: 1.34, yt: 1.84, r: 0.22 }, { x: 2.22, w: 0.94, yb: 1.0, yt: 1.82, r: 0.23 },
    { x: 2.47, w: 0.91, yb: 0.98, yt: 1.78, r: 0.25 }, { x: 2.54, w: 0.88, yb: 1.0, yt: 1.74, r: 0.24 },
  ].map(s => ({ x: s.x, pts: seccion(s.w, s.yb, s.yt, s.r) }));
  pon(loft(secs), M.verde, 0, 0, 0);
  // costado bajo del capó en negro, con rejillas de ventilación
  pon(rbox(2.15, 0.4, 0.9, 0.03), M.negro, 1.07, 1.16, 0);
  for (const s of [-1, 1]) pon(new THREE.PlaneGeometry(1.4, 0.22), M.rejilla, 1.15, 1.16, s * 0.452, 0, s > 0 ? 0 : Math.PI, 0);
  // frontal negro en forma de escudo, que baja más que el verde
  const esc = new THREE.Shape();
  esc.moveTo(-0.25, 1.66); esc.lineTo(0.25, 1.66); esc.lineTo(0.3, 1.3); esc.lineTo(0.14, 0.9); esc.lineTo(-0.14, 0.9); esc.lineTo(-0.3, 1.3); esc.closePath();
  const geoEsc = new THREE.ExtrudeGeometry(esc, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3 });
  geoEsc.rotateY(Math.PI / 2);
  pon(geoEsc, M.negro, 2.48, 0, 0);                  // de x = 2,46 a 2,60
  const rejF = new THREE.Shape();                    // rejilla dentro del escudo
  rejF.moveTo(-0.24, 1.48); rejF.lineTo(0.24, 1.48); rejF.lineTo(0.255, 1.3); rejF.lineTo(0.12, 0.97); rejF.lineTo(-0.12, 0.97); rejF.lineTo(-0.255, 1.3); rejF.closePath();
  const gRej = new THREE.ShapeGeometry(rejF); gRej.rotateY(Math.PI / 2);
  const uvR = gRej.attributes.uv; for (let i = 0; i < uvR.count; i++) uvR.setXY(i, uvR.getX(i) * 3, uvR.getY(i) * 3);
  pon(gRej, M.rejilla, 2.603, 0, 0);
  const logo = pon(new THREE.PlaneGeometry(0.34, 0.085), M.logo, 2.604, 1.585, 0, 0, Math.PI / 2, 0);
  logo.renderOrder = 2;
  for (const s of [-1, 1]) {
    pon(rbox(0.02, 0.022, 0.16, 0.008), M.led, 2.606, 1.525, s * 0.13);       // tiras LED bajo el logo
    // faros en las mejillas verdes: marco negro con 3 LED
    pon(rbox(0.04, 0.24, 0.11, 0.025), M.negro, 2.548, 1.5, s * 0.37);
    for (let i = 0; i < 3; i++) pon(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 20).rotateZ(Math.PI / 2), M.led, 2.57, 1.42 + i * 0.075, s * 0.37);
  }
  for (const s of [-1, 1]) pon(new THREE.PlaneGeometry(0.42, 0.07), M.rotulo, 1.95, 1.55, s * 0.476, 0, s > 0 ? 0 : Math.PI, 0).renderOrder = 2;
  // soporte negro y lastre delantero gris (placas)
  pon(rbox(0.42, 0.22, 0.6, 0.03), M.negro, 2.48, 0.78, 0);
  for (let i = 0; i < 4; i++) pon(rbox(0.082, 0.42, 0.86, 0.025), M.lastre, 2.69 + i * 0.09, 0.86, 0);
  pon(rbox(0.36, 0.3, 0.5, 0.03), M.gris, 2.82, 0.86, 0);

  // depósito y escalera (lado izquierdo), caja de baterías (derecha)
  pon(rbox(0.8, 0.5, 0.26, 0.06), M.negro, 0.55, 0.88, -0.52);
  pon(rbox(0.7, 0.4, 0.22, 0.05), M.negro, 0.42, 0.9, 0.5);
  for (let i = 0; i < 4; i++) pon(rbox(0.36, 0.035, 0.14, 0.012), M.negro, 0.0, 0.58 + i * 0.3, -0.67);
  for (const x of [-0.2, 0.2]) pon(rbox(0.035, 1.1, 0.035, 0.012), M.negro, x, 1.05, -0.7);

  // cabina
  const C = { x0: -1.66, x1: -0.1, y0: 1.56, y1: 2.84, z: 0.62 };
  const cx = (C.x0 + C.x1) / 2, lx = C.x1 - C.x0, hy = C.y1 - C.y0, cy = (C.y0 + C.y1) / 2;
  pon(rbox(lx + 0.06, 0.16, C.z * 2 + 0.06, 0.04), M.negro, cx, C.y0 - 0.04, 0);            // marco bajo
  for (const [x, z] of [[C.x0, -C.z], [C.x0, C.z], [C.x1, -C.z], [C.x1, C.z]]) pon(rbox(0.085, hy, 0.085, 0.03), M.negro, x, cy, z);
  pon(rbox(0.07, hy, 0.07, 0.025), M.negro, -0.62, cy, -C.z);                                // marco de la puerta
  pon(new THREE.PlaneGeometry(lx, hy), M.cristal, cx, cy, C.z, 0, 0, 0);
  pon(new THREE.PlaneGeometry(lx, hy), M.cristal, cx, cy, -C.z, 0, 0, 0);
  pon(new THREE.PlaneGeometry(C.z * 2, hy), M.cristal, C.x1 + 0.01, cy, 0, 0, Math.PI / 2, 0);
  pon(new THREE.PlaneGeometry(C.z * 2, hy), M.cristal, C.x0, cy, 0, 0, Math.PI / 2, 0);
  // techo negro con tapa clara, focos de trabajo y rotativo
  pon(rbox(lx + 0.26, 0.2, C.z * 2 + 0.2, 0.07), M.negro, cx + 0.02, C.y1 + 0.08, 0);
  pon(rbox(lx + 0.04, 0.07, C.z * 2 - 0.02, 0.03), M.techo, cx, C.y1 + 0.2, 0);
  for (const z of [-0.5, -0.2, 0.2, 0.5]) pon(rbox(0.04, 0.06, 0.14, 0.012), M.led, C.x1 + 0.16, C.y1 + 0.08, z);
  pon(new THREE.CylinderGeometry(0.055, 0.065, 0.12, 20), M.ambar, C.x0 + 0.2, C.y1 + 0.3, -0.48);
  // retrovisores
  for (const s of [-1, 1]) {
    pon(new THREE.CylinderGeometry(0.014, 0.014, 0.5, 8).rotateX(Math.PI / 2), M.negro, C.x1 - 0.02, C.y1 - 0.12, s * (C.z + 0.25));
    pon(rbox(0.05, 0.3, 0.18, 0.02), M.negro, C.x1 - 0.04, C.y1 - 0.24, s * (C.z + 0.52));
  }
  // dentro: asiento, volante y salpicadero
  pon(rbox(0.5, 0.14, 0.5, 0.05), M.asiento, -1.05, 1.82, 0.02);
  pon(rbox(0.13, 0.62, 0.48, 0.05), M.asiento, -1.32, 2.16, 0.02, 0, 0, 0.12);
  pon(rbox(0.3, 0.5, 0.5, 0.05), M.asiento, -0.32, 1.85, 0);
  pon(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 10), M.negro, -0.48, 2.0, 0, 0, 0, 0.5);
  pon(new THREE.TorusGeometry(0.18, 0.022, 10, 36), M.negro, -0.58, 2.2, 0, 0, Math.PI / 2, 0).rotation.set(0, Math.PI / 2, 0.5);
  pon(rbox(0.36, 0.4, 0.16, 0.04), M.asiento, -0.85, 1.85, 0.46);                     // consola derecha

  // escape vertical (esquina delantera derecha de la cabina)
  pon(new THREE.CylinderGeometry(0.055, 0.055, 1.5, 18), M.negro, 0.11, 2.38, 0.5);
  pon(new THREE.CylinderGeometry(0.062, 0.062, 0.1, 18), M.gris, 0.11, 3.15, 0.5, 0, 0, 0.25);

  // guardabarros traseros verdes (con su faldón negro) y pilotos
  for (const s of [-1, 1]) {
    const zc = s * RT.z;
    pon(arco(1.06, 0.66, 18, 158), M.verdeD, RT.x, RT.R, zc);
    pon(arco(1.075, 0.05, 18, 158), M.negroD, RT.x, RT.R, zc + s * 0.335);
    const pared = new THREE.RingGeometry(0.6, 1.06, 40, 1, 18 * D, 140 * D);
    pon(pared, M.verdeD, RT.x, RT.R, zc - s * 0.35);
    const a = 150 * D;
    pon(rbox(0.06, 0.16, 0.12, 0.02), M.piloto, RT.x + Math.cos(a) * 1.1 - 0.02, RT.R + Math.sin(a) * 1.1, zc + s * 0.25);
    pon(rbox(0.06, 0.08, 0.12, 0.02), M.ambar, RT.x + Math.cos(a) * 1.1 - 0.02, RT.R + Math.sin(a) * 1.1 + 0.13, zc + s * 0.25);
  }
  // guardabarros delanteros negros
  for (const s of [-1, 1]) pon(arco(0.8, 0.46, 30, 150), M.negroD, RD.x, RD.R, s * RD.z);

  // enganche trasero (brazos, tercer punto, toma de fuerza)
  for (const s of [-1, 1]) pon(rbox(0.75, 0.08, 0.07, 0.025), M.negro, -2.0, 0.62, s * 0.4, 0, 0, 0.18);
  pon(rbox(0.6, 0.07, 0.07, 0.025), M.gris, -2.0, 1.22, 0, 0, 0, -0.15);
  pon(rbox(0.25, 0.5, 0.8, 0.05), M.gris, -1.72, 0.95, 0);
  pon(new THREE.CylinderGeometry(0.045, 0.045, 0.2, 12).rotateZ(Math.PI / 2), M.gris, -1.88, 0.72, 0);

  T.traverse(o => { if (o.isMesh) { o.castShadow = o.material !== M.cristal && o.material !== M.logo; o.receiveShadow = true; } });
  return T;
}

/* ---------- escena ---------- */
function arrancar() {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch (e) { portada.classList.add('no3d'); return; }
  if (!renderer.getContext()) { portada.classList.add('no3d'); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, esMovil() ? 2 : 1.75));
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 0.85;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  caja.appendChild(renderer.domElement);

  const escena = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  escena.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; escena.environmentIntensity = 1.0;
  escena.add(new THREE.HemisphereLight(0xf4f7ff, 0x6a6a62, 0.25));
  const sol = new THREE.DirectionalLight(0xfff0d8, 3.0); sol.position.set(-3.5, 9, 5);
  sol.castShadow = true; const tam = esMovil() ? 1024 : 2048; sol.shadow.mapSize.set(tam, tam);
  Object.assign(sol.shadow.camera, { left: -5.5, right: 5.5, top: 5.5, bottom: -5.5, near: 1, far: 25 });
  sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.025; sol.shadow.radius = 4;
  escena.add(sol, sol.target);
  const contra = new THREE.DirectionalLight(0xe2ecff, 0.9); contra.position.set(-5, 4, -4); escena.add(contra);

  // suelo de hormigón que se funde con el fondo
  const hor = texHormigon(1024); hor.repeat.set(3, 3);
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshStandardMaterial({ map: hor, alphaMap: texDifuminado(512, 0.22, 0.72), transparent: true, roughness: 0.88, metalness: 0, envMapIntensity: 0.4 }));
  suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true; escena.add(suelo);

  const M = materiales();
  const giratorio = new THREE.Group(); escena.add(giratorio);
  const tr = tractor(M); tr.position.x = -0.38; giratorio.add(tr);
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(5.9, 3.3), new THREE.MeshBasicMaterial({ map: texSombraContacto(), transparent: true, depthWrite: false, opacity: 0.75 }));
  sc.rotation.x = -Math.PI / 2; sc.position.set(0, 0.004, 0); sc.renderOrder = 1; giratorio.add(sc);

  const cam = new THREE.PerspectiveCamera(22, 1, 0.1, 120);
  const R = 2.75;                                   // radio que barre el tractor al girar
  function encuadre() {
    const w = caja.clientWidth, h = caja.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false);
    const movil = esMovil();
    const centroX = movil ? 0.5 : (w < 1180 ? 0.7 : 0.68);      // dónde cae el tractor en el lienzo
    const ocupa = movil ? 0.86 : (w < 1180 ? 0.5 : 0.47);       // ancho del lienzo que ocupa
    const fullW = centroX > 0.5 ? 2 * centroX * w : w;
    cam.aspect = fullW / h;
    let altoVista = (2 * R) / (ocupa * w / h);
    altoVista = Math.max(altoVista, 3.25 / (movil ? 0.8 : 0.66));
    const dist = altoVista / 2 / Math.tan(cam.fov / 2 * D);
    const elev = (movil ? 9 : 10) * D, miraY = movil ? 1.32 : 1.42;
    cam.position.set(0, miraY + Math.sin(elev) * dist, Math.cos(elev) * dist);
    cam.lookAt(0, miraY, 0);
    if (centroX > 0.5) cam.setViewOffset(fullW, h, 0, 0, w, h); else cam.clearViewOffset();
    cam.updateProjectionMatrix();
  }
  encuadre(); addEventListener('resize', encuadre);

  /* ---------- giro: solo y continuo; al tocarlo se para y vuelve a los 3 s ---------- */
  const VEL = 0.35;                                 // rad/s ≈ 20°/s
  let giro = -1.15, vel = quieto ? 0 : VEL, arrastrando = false, ultimoX = 0, ultimoToque = -1e9, tocado = false;
  const lien = renderer.domElement;
  lien.addEventListener('pointerdown', e => { arrastrando = true; ultimoX = e.clientX; vel = 0; ultimoToque = performance.now(); if (!tocado) { tocado = true; portada.classList.add('tocado'); } try { lien.setPointerCapture(e.pointerId); } catch {} });
  lien.addEventListener('pointermove', e => { if (!arrastrando) return; const dx = e.clientX - ultimoX; ultimoX = e.clientX; giro += dx * 0.011; vel = dx * 0.011 * 60; ultimoToque = performance.now(); });
  const soltar = () => { arrastrando = false; ultimoToque = performance.now(); };
  lien.addEventListener('pointerup', soltar); lien.addEventListener('pointercancel', soltar);

  let visible = true, ant = performance.now();
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(portada);
  function cuadro(ahora) {
    requestAnimationFrame(cuadro);
    const dt = Math.min(0.25, (ahora - ant) / 1000); ant = ahora;
    if (!visible || document.hidden) return;
    if (!arrastrando) {
      const quietoDesde = (ahora - ultimoToque) / 1000;
      const meta = quieto ? 0 : (quietoDesde > 3 ? VEL : 0);
      vel += (meta - vel) * Math.min(1, dt * (quietoDesde > 3 ? 1.2 : 3));    // inercia al soltar y arranque suave
      giro += vel * dt;
    }
    giratorio.rotation.y = giro;
    renderer.render(escena, cam);
  }
  const empezar = () => { requestAnimationFrame(cuadro); requestAnimationFrame(() => caja.classList.add('listo')); };
  (renderer.compileAsync ? renderer.compileAsync(escena, cam) : Promise.resolve()).then(empezar, empezar);
  window.__tractor = { escena, cam, renderer, get giro() { return giro; }, set giro(v) { giro = v; }, encuadre };
}

if (caja && portada) { try { arrancar(); } catch (e) { console.error(e); portada.classList.add('no3d'); } }
