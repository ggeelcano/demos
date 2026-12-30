// Camiseta en 3D (Three.js) con las fotos reales: gira sola y se arrastra para girarla.
// La silueta (im/3d/silueta.webp) da el contorno fila a fila. El volumen es redondo hacia las costuras, y el bajo y
// las mangas quedan abiertos con el interior en sombra. Delante y detras comparten el borde: no hay rendijas.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const L = 900, F = 2, W = L / F, H = W + 130;   // la foto mide 900 x 900; el volumen se calcula a la mitad, con sitio por debajo
const RZ = 0.108, DC = 0.215;                   // medio grosor y distancia a la costura a partir de la que ya no engorda
// bocas de las mangas (en la foto) y hacia donde sigue cada manga
const MANGAS = [[[120, 333], [218, 362], [-0.32, 0.95]], [[786, 332], [682, 367], [0.34, 0.94]]];

const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };

// distancia a la costura y grosor, con el bajo y las mangas alargados para que no se cierren en punta
function volumen(sil) {
  const [, g] = lienzo(W, H);
  g.drawImage(sil, 0, 0, W, W); g.fillStyle = '#000'; g.fillRect(229 / F, 840 / F, 437 / F, H);
  for (const [a, b, [dx, dy]] of MANGAS) { const n = 300, m = 14; g.beginPath(); g.moveTo((a[0] - dx * m) / F, (a[1] - dy * m) / F); g.lineTo((b[0] - dx * m) / F, (b[1] - dy * m) / F); g.lineTo((b[0] + dx * n) / F, (b[1] + dy * n) / F); g.lineTo((a[0] + dx * n) / F, (a[1] + dy * n) / F); g.fill(); }
  const a = g.getImageData(0, 0, W, H).data, d = new Float32Array(W * H);
  for (let i = 0; i < d.length; i++) d[i] = a[i * 4 + 3] >= 128 ? 1e9 : 0;
  const at = (x, y) => (x < 0 || y < 0 || x >= W ? 0 : y >= H ? 1e9 : d[y * W + x]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (d[i]) d[i] = Math.min(d[i], at(x - 1, y) + 3, at(x, y - 1) + 3, at(x - 1, y - 1) + 4, at(x + 1, y - 1) + 4); }
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const i = y * W + x; if (d[i]) d[i] = Math.min(d[i], at(x + 1, y) + 3, at(x, y + 1) + 3, at(x + 1, y + 1) + 4, at(x - 1, y + 1) + 4); }
  let h = new Float32Array(W * H), n = new Float32Array(W * H);
  for (let i = 0; i < d.length; i++) { d[i] = d[i] / 3 * F / L; if (d[i] > 0) { const t = 1 - Math.min(d[i], DC) / DC; h[i] = RZ * Math.sqrt(1 - t * t); n[i] = 1; } }
  // suavizado con media movil, contando solo lo que es tela: quita las aristas entre manga, hombro y cuerpo
  const pasa = (o, R) => { const s = new Float32Array(W * H);
    for (let y = 0; y < H; y++) { let q = 0; for (let x = -R; x < W; x++) { if (x + R < W) q += o[y * W + x + R]; if (x - R - 1 >= 0) q -= o[y * W + x - R - 1]; if (x >= 0) s[y * W + x] = q; } }
    const r = new Float32Array(W * H);
    for (let x = 0; x < W; x++) { let q = 0; for (let y = -R; y < H; y++) { if (y + R < H) q += s[(y + R) * W + x]; if (y - R - 1 >= 0) q -= s[(y - R - 1) * W + x]; if (y >= 0) r[y * W + x] = q; } }
    const k = 1 / ((2 * R + 1) * (2 * R + 1)); for (let i = 0; i < r.length; i++) r[i] *= k; return r; };
  for (let k = 0; k < 3; k++) { h = pasa(h, 9); n = pasa(n, 9); }
  for (let i = 0; i < h.length; i++) h[i] = n[i] > 1e-3 ? h[i] / n[i] : 0;
  const lee = (o, x, y) => { x = Math.min(W - 1.001, Math.max(0, x / F)); y = Math.min(H - 1.001, Math.max(0, y / F)); const x0 = x | 0, y0 = y | 0, tx = x - x0, ty = y - y0, i = y0 * W + x0; return (o[i] * (1 - tx) + o[i + 1] * tx) * (1 - ty) + (o[i + W] * (1 - tx) + o[i + W + 1] * tx) * ty; };
  return (x, y) => lee(h, x, y) * Math.sqrt(Math.min(1, Math.max(0, lee(d, x, y) * L - 2.5) / 16));
}

function geometria(sil) {
  const z = volumen(sil), [, g] = lienzo(L, L); g.drawImage(sil, 0, 0, L, L);
  const a = g.getImageData(0, 0, L, L).data, iz = [], de = [], dentro = (x, y) => a[(y * L + x) * 4 + 3] >= 128;
  let y0 = -1, y1 = 0;
  for (let y = 0; y < L; y++) { let p = -1, u = -1, n = 0; for (let x = 0; x < L; x++) if (dentro(x, y)) { if (p < 0) p = x; u = x; n++; } iz[y] = p; de[y] = u + 1; if (n && n === u - p + 1 && y0 < 0) y0 = y; if (n > 425) y1 = y; }
  const liso = o => o.map((v, y) => { const R = y > 316 && y < 378 ? 1 : 4; let s = 0, n = 0; for (let k = -R; k <= R; k++) if (y + k >= y0 && y + k <= y1) { s += o[y + k]; n++; } return n ? s / n : v; });
  const xi = liso(iz), xd = liso(de), filas = [];
  for (let y = y0; y <= y1;) { filas.push(y); y += y < y0 + 30 || (y > 318 && y < 376) ? 1 : Math.min(6, Math.max(1, y1 - y)); }
  const N = 84, C = N + 1, R = filas.length, pos = [], uv = [], iF = [], iB = [], iP = [];
  for (const lado of [1, -1]) for (const y of filas) for (let k = 0; k < C; k++) {
    const s = .5 - .5 * Math.cos(Math.PI * k / N), x = xi[y] + (xd[y] - xi[y]) * s;
    pos.push(x / L - .5, .5 - y / L, lado * z(x, y)); uv.push(lado > 0 ? x / L : 1 - x / L, 1 - y / L);
  }
  const B = R * C;
  for (let j = 0; j < R - 1; j++) for (let k = 0; k < N; k++) { const p = j * C + k, q = p + 1, r = p + C, t = r + 1; iF.push(p, r, q, q, r, t); iB.push(B + p, B + q, B + r, B + q, B + t, B + r); }
  // el interior en sombra: une delante y detras en el bajo y en las bocas de las mangas (en las costuras no mide nada)
  const M = pos.length / 3; for (let i = 0; i < M; i++) { pos.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); uv.push(0, 0); }
  const une = (p, q) => iP.push(M + p, M + q, M + B + p, M + q, M + B + q, M + B + p);
  for (let j = 0; j < R - 1; j++) { une(j * C, (j + 1) * C); une(j * C + N, (j + 1) * C + N); }
  for (let k = 0; k < N; k++) une((R - 1) * C + k, (R - 1) * C + k + 1);
  const o = new THREE.BufferGeometry();
  o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  o.setIndex([...iF, ...iB, ...iP]); o.addGroup(0, iF.length, 0); o.addGroup(iF.length, iB.length, 1); o.addGroup(iF.length + iB.length, iP.length, 2);
  o.computeVertexNormals();
  return o;
}

export async function crearCamiseta3D(cont, op) {
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ancho = () => cont.clientWidth || 1, alto = () => cont.clientHeight || 1;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(ancho(), alto());
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  cont.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const entorno = () => { const p = new THREE.PMREMGenerator(renderer); scene.environment = p.fromScene(new RoomEnvironment(), 0.04).texture; p.dispose(); };
  entorno(); scene.environmentIntensity = 0.52;
  const camera = new THREE.PerspectiveCamera(24, ancho() / alto(), 0.1, 50);
  const luz = new THREE.DirectionalLight(0xffffff, 0.93); luz.position.set(1.1, 1.5, 2.6); camera.add(luz); scene.add(camera);

  const textura = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t; };
  const texF = textura(op.delante), texB = textura(op.detras);
  const tela = t => new THREE.MeshPhysicalMaterial({ map: t, roughness: 1, metalness: 0, specularIntensity: 0 });   // sin brillo: el algodon no refleja y los colores oscuros no se lavan
  const malla = new THREE.Mesh(geometria(op.mascara), [tela(texF), tela(texB), new THREE.MeshBasicMaterial({ color: new THREE.Color(op.color || '#777').multiplyScalar(0.3), side: THREE.DoubleSide })]);
  scene.add(malla);

  // sombra en el suelo
  const [cs, cg] = lienzo(128, 128), gr = cg.createRadialGradient(64, 64, 4, 64, 64, 64);
  gr.addColorStop(0, 'rgba(0,0,0,.26)'); gr.addColorStop(.6, 'rgba(0,0,0,.08)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  cg.fillStyle = gr; cg.fillRect(0, 0, 128, 128);
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cs), transparent: true, depthWrite: false }));
  sombra.rotation.x = -Math.PI / 2; sombra.position.y = -0.515; sombra.scale.set(0.8, 0.44, 1); scene.add(sombra);

  let dist = 3;
  const encuadrar = () => {
    const v = THREE.MathUtils.degToRad(camera.fov), asp = ancho() / alto();
    dist = Math.max(1.14 / (2 * Math.tan(v / 2)), 0.92 / (2 * Math.tan(v / 2) * asp));
    camera.aspect = asp; camera.updateProjectionMatrix();
  };
  encuadrar();
  camera.position.set(0, 0.11 * dist, dist);
  camera.lookAt(0, 0, 0);

  const ctl = new OrbitControls(camera, renderer.domElement);
  ctl.enablePan = false; ctl.enableZoom = false; ctl.enableDamping = true; ctl.dampingFactor = 0.08; ctl.rotateSpeed = 0.9;
  ctl.minPolarAngle = Math.PI * 0.34; ctl.maxPolarAngle = Math.PI * 0.62;
  ctl.target.set(0, 0, 0);
  renderer.domElement.style.touchAction = 'pan-y';
  let giroPedido = !reducido, reanudar = null, anim = null, pendiente = true;
  ctl.autoRotate = giroPedido; ctl.autoRotateSpeed = 3.4;
  ctl.addEventListener('change', () => { pendiente = true; });
  ctl.addEventListener('start', () => { anim = null; ctl.autoRotate = false; clearTimeout(reanudar); });
  ctl.addEventListener('end', () => { if (giroPedido) reanudar = setTimeout(() => { ctl.autoRotate = true; }, 3000); });
  ctl.update();

  // giro suave a delante / detras
  const azimut = () => Math.atan2(camera.position.x, camera.position.z);
  function irA(theta) {
    const a0 = azimut(), d = Math.atan2(Math.sin(theta - a0), Math.cos(theta - a0));
    anim = { t0: performance.now(), dur: reducido ? 0 : 750, a0, a1: a0 + d };
    ctl.autoRotate = false; clearTimeout(reanudar); pendiente = true;
  }

  let visible = true, viva = true;
  function bucle() {
    if (!viva) return;
    requestAnimationFrame(bucle);
    if (!visible || !cont.isConnected || cont.offsetParent === null) return;
    let cambio = pendiente;
    if (anim) {
      const k = anim.dur ? Math.min(1, (performance.now() - anim.t0) / anim.dur) : 1, e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      const a = anim.a0 + (anim.a1 - anim.a0) * e, r = Math.hypot(camera.position.x, camera.position.z);
      camera.position.x = Math.sin(a) * r; camera.position.z = Math.cos(a) * r; camera.lookAt(ctl.target);
      cambio = true;
      if (k >= 1) { anim = null; if (giroPedido) reanudar = setTimeout(() => { ctl.autoRotate = true; }, 4000); }
    }
    if (ctl.update() || ctl.autoRotate) cambio = true;
    if (cambio) { scene.environmentRotation.y = azimut(); renderer.render(scene, camera); pendiente = false; }
  }
  requestAnimationFrame(bucle);
  const vista = new IntersectionObserver(e => { visible = e[e.length - 1].isIntersecting; pendiente = true; }); vista.observe(cont);
  const medida = new ResizeObserver(() => { if (!cont.clientWidth || !cont.clientHeight) return; renderer.setSize(ancho(), alto()); const r = camera.position.length(); encuadrar(); camera.position.multiplyScalar(dist * 1.006 / r); pendiente = true; }); medida.observe(cont);
  renderer.domElement.addEventListener('webglcontextlost', e => e.preventDefault());
  renderer.domElement.addEventListener('webglcontextrestored', () => { entorno(); texF.needsUpdate = true; texB.needsUpdate = true; pendiente = true; });
  renderer.render(scene, camera);

  return {
    // al cerrar se suelta la tarjeta grafica: los navegadores solo dejan unas pocas escenas a la vez
    quitar() { viva = false; clearTimeout(reanudar); vista.disconnect(); medida.disconnect(); ctl.dispose(); malla.geometry.dispose(); [texF, texB].forEach(t => t.dispose()); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove(); },
    vista(lado) { irA(lado === 'b' ? Math.PI : lado === 'l' ? 1.01 : 0); },
    // de lado son 58 grados: a 90 solo se ve la costura
    // acerca o aleja sin pasar de los topes; devuelve si aun se puede seguir
    zoom(f) { const r = camera.position.length(), n = Math.min(dist * 1.006, Math.max(dist * 0.42, r / f)); camera.position.multiplyScalar(n / r); ctl.update(); pendiente = true; return { mas: n > dist * 0.43, menos: n < dist * 0.99 }; },
    angulo(grados, subir = 0.11) { anim = null; ctl.autoRotate = false; giroPedido = false; clearTimeout(reanudar); const a = THREE.MathUtils.degToRad(grados); camera.position.set(Math.sin(a) * dist, subir * dist, Math.cos(a) * dist); camera.lookAt(ctl.target); ctl.update(); scene.environmentRotation.y = azimut(); renderer.render(scene, camera); },
  };
}
