// Camiseta en 3D (Three.js), como el cubo de Garpeber: se arrastra para girarla y gira sola.
// El volumen sale de la silueta de su foto (img/tee-mask.webp) «inflada» con la distancia al borde;
// delante y detrás se pintan con lienzos que trae app.js (color, diseño del cliente, sombras de la tela).
// crearCamiseta3D(contenedor, { mascara, delante, detras }) -> { actualizar, vista, girar, foto }
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const RZ = 0.1;     // grosor máximo de media camiseta (la foto mide 1 de ancho)
const DC = 0.22;    // distancia al borde a partir de la cual ya no engorda más (centro del pecho)

// mapa de alturas a partir de la máscara: distancia al borde calculada a 450 px (chaflán 3-4)
// y perfil parabólico (pendiente finita en el canto, así delante y detrás se juntan sin rendija)
function alturas(mascara, N) {
  const R = 450, cv = document.createElement('canvas'); cv.width = cv.height = R;
  const g = cv.getContext('2d', { willReadFrequently: true });
  g.drawImage(mascara, 0, 0, R, R);
  const a = g.getImageData(0, 0, R, R).data;
  const d = new Float32Array(R * R);
  for (let i = 0; i < R * R; i++) d[i] = a[i * 4 + 3] >= 128 ? 1e9 : 0;
  const at = (x, y) => (x < 0 || y < 0 || x >= R || y >= R ? 0 : d[y * R + x]);
  for (let y = 0; y < R; y++) for (let x = 0; x < R; x++) { const i = y * R + x; if (d[i]) d[i] = Math.min(d[i], at(x - 1, y) + 3, at(x, y - 1) + 3, at(x - 1, y - 1) + 4, at(x + 1, y - 1) + 4); }
  for (let y = R - 1; y >= 0; y--) for (let x = R - 1; x >= 0; x--) { const i = y * R + x; if (d[i]) d[i] = Math.min(d[i], at(x + 1, y) + 3, at(x, y + 1) + 3, at(x + 1, y + 1) + 4, at(x - 1, y + 1) + 4); }
  // muestreo bilineal en los vértices de la rejilla (distancia en unidades de foto: ancho = 1)
  const M = N + 1, h = new Float32Array(M * M), dentro = new Uint8Array(M * M);
  const dist = (fx, fy) => { const x0 = Math.min(R - 2, Math.max(0, Math.floor(fx))), y0 = Math.min(R - 2, Math.max(0, Math.floor(fy))), tx = Math.min(1, Math.max(0, fx - x0)), ty = Math.min(1, Math.max(0, fy - y0));
    const v = (xx, yy) => Math.min(d[yy * R + xx], 1e6); return ((v(x0, y0) * (1 - tx) + v(x0 + 1, y0) * tx) * (1 - ty) + (v(x0, y0 + 1) * (1 - tx) + v(x0 + 1, y0 + 1) * tx) * ty) / 3 / R; };
  for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) {
    const i = y * M + x, dd = dist(x / N * (R - 1), y / N * (R - 1));
    if (dd <= 0) continue;
    dentro[i] = 1;
    const t = Math.min(dd, DC) / DC; h[i] = RZ * (1 - (1 - t) * (1 - t));
  }
  // suavizado (dos pasadas) solo dentro
  for (let p = 0; p < 2; p++) {
    const o = new Float32Array(M * M);
    for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) {
      const i = y * M + x; if (!dentro[i]) continue;
      let s = 0, n = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= M || yy >= M) continue; s += h[yy * M + xx]; n++; }
      o[i] = s / n;
    }
    h.set(o);
  }
  // el canto: las dos primeras filas de vértices junto al exterior se quedan en z = 0 (delante y detrás se juntan)
  let fuera = Uint8Array.from(dentro, v => 1 - v);
  for (let anillo = 0; anillo < 2; anillo++) {
    const nuevo = fuera.slice();
    for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) {
      const i = y * M + x; if (fuera[i]) continue;
      let borde = x === 0 || y === 0 || x === M - 1 || y === M - 1;
      for (let dy = -1; dy <= 1 && !borde; dy++) for (let dx = -1; dx <= 1; dx++) if (fuera[(y + dy) * M + x + dx]) { borde = true; break; }
      if (borde) { h[i] = 0; nuevo[i] = 1; }
    }
    fuera = nuevo;
  }
  return { M, h, dentro };
}

function geometria(mascara, N) {
  const { M, h, dentro } = alturas(mascara, N);
  const nV = M * M, pos = new Float32Array(nV * 6), uv = new Float32Array(nV * 4);
  for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) {
    const i = y * M + x, u = x / N, v = y / N, j = nV + i;
    pos[i * 3] = u - 0.5; pos[i * 3 + 1] = 0.5 - v; pos[i * 3 + 2] = h[i];
    uv[i * 2] = u; uv[i * 2 + 1] = 1 - v;
    pos[j * 3] = u - 0.5; pos[j * 3 + 1] = 0.5 - v; pos[j * 3 + 2] = -h[i];
    uv[j * 2] = 1 - u; uv[j * 2 + 1] = 1 - v; // la espalda se ve desde atrás: espejo
  }
  const iF = [], iB = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const a = y * M + x, b = a + 1, c = a + M, e = c + 1;
    if (!(dentro[a] || dentro[b] || dentro[c] || dentro[e])) continue;
    iF.push(a, c, b, b, c, e);
    iB.push(nV + a, nV + b, nV + c, nV + b, nV + e, nV + c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(iF.concat(iB));
  g.addGroup(0, iF.length, 0); g.addGroup(iF.length, iB.length, 1);
  g.computeVertexNormals();
  return g;
}

export async function crearCamiseta3D(cont, op) {
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ancho = () => cont.clientWidth || 1, alto = () => cont.clientHeight || 1;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(ancho(), alto());
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  cont.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const entorno = () => { const p = new THREE.PMREMGenerator(renderer); scene.environment = p.fromScene(new RoomEnvironment(), 0.04).texture; p.dispose(); };
  entorno();
  const camera = new THREE.PerspectiveCamera(24, ancho() / alto(), 0.1, 50);
  const luz = new THREE.DirectionalLight(0xffffff, 0.85); luz.position.set(1.2, 1.6, 2.5); camera.add(luz); scene.add(camera);

  const textura = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t; };
  const texF = textura(op.delante), texB = textura(op.detras);
  const tela = t => new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, alphaToCoverage: true, roughness: 0.96, metalness: 0 });
  const malla = new THREE.Mesh(geometria(op.mascara, op.detalle || 150), [tela(texF), tela(texB)]);
  scene.add(malla);
  const canto = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ map: texF, alphaTest: 0.4, roughness: 1, side: THREE.DoubleSide, color: 0xc8c8c8, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2 }));
  scene.add(canto);

  // sombra de contacto
  const cs = document.createElement('canvas'); cs.width = cs.height = 128;
  const cg = cs.getContext('2d'), gr = cg.createRadialGradient(64, 64, 4, 64, 64, 64);
  gr.addColorStop(0, 'rgba(0,0,0,.32)'); gr.addColorStop(.6, 'rgba(0,0,0,.1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  cg.fillStyle = gr; cg.fillRect(0, 0, 128, 128);
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cs), transparent: true, depthWrite: false }));
  sombra.rotation.x = -Math.PI / 2; sombra.position.y = -0.47; sombra.scale.set(0.95, 0.42, 1); scene.add(sombra);

  // encuadre: la foto mide 1 × 1 y la camiseta ocupa ~0,9 × 0,88
  let dist = 3;
  const encuadrar = () => {
    const v = THREE.MathUtils.degToRad(camera.fov), asp = ancho() / alto();
    dist = Math.max(1.0 / (2 * Math.tan(v / 2)), 1.0 / (2 * Math.tan(v / 2) * asp));
    camera.aspect = asp; camera.updateProjectionMatrix();
  };
  encuadrar();
  camera.position.set(0, 0.08 * dist / 3, dist);
  camera.lookAt(0, 0, 0);

  const ctl = new OrbitControls(camera, renderer.domElement);
  ctl.enablePan = false; ctl.enableZoom = false; ctl.enableDamping = true; ctl.dampingFactor = 0.08; ctl.rotateSpeed = 0.9;
  ctl.minPolarAngle = Math.PI * 0.34; ctl.maxPolarAngle = Math.PI * 0.62;
  ctl.target.set(0, 0, 0);
  renderer.domElement.style.touchAction = 'pan-y';
  let giroPedido = !reducido, reanudar = null, anim = null, pendiente = true;
  ctl.autoRotate = giroPedido; ctl.autoRotateSpeed = 3.4;
  ctl.addEventListener('change', () => { pendiente = true; });
  ctl.addEventListener('start', () => { anim = null; ctl.autoRotate = false; clearTimeout(reanudar); cont.dispatchEvent(new CustomEvent('girado')); });
  ctl.addEventListener('end', () => { if (giroPedido) reanudar = setTimeout(() => { ctl.autoRotate = true; }, 3000); });
  ctl.update();

  // giro suave a delante / detrás
  const azimut = () => Math.atan2(camera.position.x, camera.position.z);
  function irA(theta) {
    const a0 = azimut(), d = Math.atan2(Math.sin(theta - a0), Math.cos(theta - a0));
    anim = { t0: performance.now(), dur: reducido ? 0 : 750, a0, a1: a0 + d };
    ctl.autoRotate = false; clearTimeout(reanudar); pendiente = true;
  }

  let visible = true;
  function bucle() {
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
    if (cambio && scene.environmentRotation) scene.environmentRotation.y = azimut();
    if (cambio) { renderer.render(scene, camera); pendiente = false; }
  }
  requestAnimationFrame(bucle);
  new IntersectionObserver(e => { visible = e[e.length - 1].isIntersecting; pendiente = true; }).observe(cont);
  new ResizeObserver(() => { if (!cont.clientWidth || !cont.clientHeight) return; renderer.setSize(ancho(), alto()); const r = Math.hypot(camera.position.x, camera.position.y, camera.position.z); encuadrar(); camera.position.multiplyScalar(dist / r); pendiente = true; }).observe(cont);
  renderer.domElement.addEventListener('webglcontextlost', e => e.preventDefault());
  renderer.domElement.addEventListener('webglcontextrestored', () => { entorno(); texF.needsUpdate = true; texB.needsUpdate = true; pendiente = true; });
  renderer.render(scene, camera);

  return {
    actualizar(delante, detras) { if (delante) { texF.image = delante; texF.needsUpdate = true; } if (detras) { texB.image = detras; texB.needsUpdate = true; } pendiente = true; },
    vista(lado) { irA(lado === 'b' ? Math.PI : 0); },
    girar(on) { giroPedido = !!on && !reducido; ctl.autoRotate = giroPedido; clearTimeout(reanudar); pendiente = true; },
    angulo(grados) { anim = null; ctl.autoRotate = false; giroPedido = false; const r = Math.hypot(camera.position.x, camera.position.z), a = THREE.MathUtils.degToRad(grados); camera.position.x = Math.sin(a) * r; camera.position.z = Math.cos(a) * r; camera.lookAt(ctl.target); ctl.update(); if (scene.environmentRotation) scene.environmentRotation.y = azimut(); renderer.render(scene, camera); },
  };
}
