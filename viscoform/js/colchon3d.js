// Colchón Essential Plus en 3D en la portada, abierto por una esquina para ver el núcleo Evolution por dentro.
// Las dos capas del corte se dibujan con los grosores reales que Viscoform publica en su ficha (js/colchon-perfil.js).
// Gira solo a unos 20°/s; se para al tocarlo o arrastrarlo y vuelve a girar a los 3 s.
import * as THREE from './vendor/three.module.min.js';
import { PASO, VISCO, HR } from './colchon-perfil.js';

const caja = document.querySelector('.hero-3d');
const canvas = caja && caja.querySelector('canvas');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// medidas en metros: colchón de 150 × 200, 20 cm de alto
const W = 1.5, L = 2.0, H = 0.2, BISEL = 0.016, ESQ = 0.05, NUCLEO = 0.19;
const CORTE = 1.05;            // se ve el núcleo desde el cabecero hasta 1,05 m (hombros, cintura y pelvis)
const XC = 0, ZC = L / 2 - CORTE; // el trozo quitado: x > XC y z > ZC (z = +L/2 es el cabecero)

function lienzo(w, h, pintar, repetir) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  // lienzo en CPU: en GPU cada trazo es una orden aparte y miles de ellas congelan la página al arrancar
  pintar(c.getContext('2d', { willReadFrequently: true }), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  if (repetir) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  return t;
}
// azar repetible
let semilla = 7;
const azar = () => ((semilla = (semilla * 16807) % 2147483647) - 1) / 2147483646;

// tejido stretch blanco con canalé en diagonal, como el del Essential
function pintaTejido(g, w, h, relieve) {
  g.fillStyle = relieve ? '#808080' : '#f6f6f3'; g.fillRect(0, 0, w, h);
  const paso = 16;
  g.lineCap = 'round';
  for (let k = -h; k < w + h; k += paso) {
    g.strokeStyle = relieve ? '#d0d0d0' : '#fdfdfb'; g.lineWidth = 8;
    g.beginPath(); g.moveTo(k, 0); g.lineTo(k + h, h); g.stroke();
    g.strokeStyle = relieve ? '#2a2a2a' : '#dcdcd6'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(k + 7, 0); g.lineTo(k + 7 + h, h); g.stroke();
  }
  // punto del tejido
  for (let i = 0; i < w * h / 60; i++) {
    const x = azar() * w, y = azar() * h, v = azar();
    g.fillStyle = relieve ? `rgba(${v > .5 ? 255 : 0},${v > .5 ? 255 : 0},${v > .5 ? 255 : 0},.18)` : `rgba(${v > .5 ? 255 : 150},${v > .5 ? 255 : 150},${v > .5 ? 255 : 145},.22)`;
    g.fillRect(x, y, 1.3, 1.3);
  }
}

// espuma de poro abierto: color base, grano fino y alguna celda más grande.
// Se pinta una tesela de 320 px que empalma por los bordes y se rellena con ella como trama.
const TESELA = 320;
function teselaEspuma(base, oscuro, claro, densidad, celda) {
  const c = document.createElement('canvas'); c.width = c.height = TESELA;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = base; g.fillRect(0, 0, TESELA, TESELA);
  for (let i = 0, n = TESELA * TESELA / densidad; i < n; i++) {
    const px = azar() * TESELA, py = azar() * TESELA, r = (azar() ** 3) * celda + 0.4, v = azar(), rx = r * (0.8 + azar() * 0.6), giro = azar() * 3;
    g.fillStyle = v < .55 ? oscuro : claro;
    for (const dx of [-TESELA, 0, TESELA]) for (const dy of [-TESELA, 0, TESELA]) {
      const cx = px + dx, cy = py + dy;
      if (cx < -6 || cy < -6 || cx > TESELA + 6 || cy > TESELA + 6) continue;
      g.beginPath(); g.ellipse(cx, cy, rx, r, giro, 0, 7); g.fill();
    }
  }
  return c;
}
function espuma(g, x, y, w, h, base, oscuro, claro, densidad, celda) {
  g.fillStyle = g.createPattern(teselaEspuma(base, oscuro, claro, densidad, celda), 'repeat'); g.fillRect(x, y, w, h);
}

// corte del núcleo: columnas = posición a lo largo (mm desde el cabecero), filas = alto (de arriba abajo)
function pintaCorte(g, w, h, mmDesde, mmHasta, fijo) {
  const px = h / (H * 1000); // píxeles por mm en vertical
  const funda = ((H - NUCLEO) * 1000 / 2) * px;
  const grosor = mm => {
    if (fijo != null) mm = fijo;
    const i = Math.max(0, Math.min(VISCO.length - 1, mm / PASO)), a = Math.floor(i), b = Math.min(VISCO.length - 1, a + 1), t = i - a;
    const v = VISCO[a] * (1 - t) + VISCO[b] * t, r = HR[a] * (1 - t) + HR[b] * t;
    return v / (v + r) * NUCLEO * 1000; // la visco, escalada a los 190 mm del núcleo
  };
  const yVisco = c => funda + grosor(mmDesde + (mmHasta - mmDesde) * c / w) * px;
  // HR soja (gris) de fondo
  espuma(g, 0, 0, w, h, '#a9adb4', 'rgba(70,74,82,.55)', 'rgba(205,208,214,.6)', 18, 2.4);
  // visco soja (crema) por encima de la línea de perfil
  g.save(); g.beginPath(); g.moveTo(0, 0);
  for (let c = 0; c <= w; c += 2) g.lineTo(c, yVisco(c));
  g.lineTo(w, 0); g.closePath(); g.clip();
  espuma(g, 0, 0, w, h, '#ead9b0', 'rgba(160,132,84,.45)', 'rgba(255,246,222,.65)', 24, 1.7);
  g.restore();
  // la junta entre capas, en tostado como en sus dibujos
  g.strokeStyle = '#b88e55'; g.lineWidth = 2.6 * px; g.beginPath();
  for (let c = 0; c <= w; c += 2) c ? g.lineTo(c, yVisco(c)) : g.moveTo(c, yVisco(c));
  g.stroke();
  // funda arriba y abajo
  g.fillStyle = '#f7f7f4'; g.fillRect(0, 0, w, funda); g.fillRect(0, h - funda, w, funda);
  g.fillStyle = 'rgba(0,0,0,.07)'; g.fillRect(0, funda - 1.2, w, 1.2); g.fillRect(0, h - funda, w, 1.2);
  // un poco de sombra en los bordes del corte, que es lo que más vende el volumen
  const grad = g.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, 'rgba(0,0,0,.10)'); grad.addColorStop(0.12, 'rgba(0,0,0,0)'); grad.addColorStop(0.88, 'rgba(0,0,0,0)'); grad.addColorStop(1, 'rgba(0,0,0,.16)');
  g.fillStyle = grad; g.fillRect(0, 0, w, h);
}

// planta del colchón (rectángulo de esquinas redondeadas), en el plano (x, -z)
function planta(w, l, r) {
  const s = new THREE.Shape(), x0 = -w / 2, x1 = w / 2, y0 = -l / 2, y1 = l / 2;
  s.moveTo(x0 + r, y0); s.lineTo(x1 - r, y0); s.quadraticCurveTo(x1, y0, x1, y0 + r);
  s.lineTo(x1, y1 - r); s.quadraticCurveTo(x1, y1, x1 - r, y1); s.lineTo(x0 + r, y1);
  s.quadraticCurveTo(x0, y1, x0, y1 - r); s.lineTo(x0, y0 + r); s.quadraticCurveTo(x0, y0, x0 + r, y0);
  return s;
}

// cara del corte con las esquinas de fuera redondeadas como el bisel de la funda
function caraCorte(ancho, lado) {
  const s = new THREE.Shape(), r = BISEL;
  if (lado === 'der') { s.moveTo(0, 0); s.lineTo(ancho - r, 0); s.quadraticCurveTo(ancho, 0, ancho, r); s.lineTo(ancho, H - r); s.quadraticCurveTo(ancho, H, ancho - r, H); s.lineTo(0, H); }
  else { s.moveTo(r, 0); s.lineTo(ancho, 0); s.lineTo(ancho, H); s.lineTo(r, H); s.quadraticCurveTo(0, H, 0, H - r); s.lineTo(0, r); s.quadraticCurveTo(0, 0, r, 0); }
  s.closePath();
  const geo = new THREE.ShapeGeometry(s, 8);
  const p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / ancho, p.getY(i) / H);
  return geo;
}

// banda «evolution» que cruza el colchón cerca de los pies
function banda(z, ancho) {
  const r = BISEL + 0.0015, w = W / 2 + 0.0015, h = H + 0.0015;
  // contorno del corte transversal: sube por un lado, cruza por arriba y baja por el otro
  const c = [];
  const cuarto = (cx, cy, desde) => { for (let k = 0; k <= 6; k++) { const a = desde - k / 6 * Math.PI / 2; c.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
  cuarto(-w + r, -0.0015 + r, Math.PI * 1.5); // abajo a la izquierda
  cuarto(-w + r, h - r, Math.PI);         // arriba a la izquierda
  cuarto(w - r, h - r, Math.PI / 2);      // arriba a la derecha
  cuarto(w - r, -0.0015 + r, 0);          // abajo a la derecha
  c.push(c[0].slice());
  let total = 0; const dist = [0];
  for (let i = 1; i < c.length; i++) { total += Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]); dist.push(total); }
  const pos = [], nor = [], uv = [], idx = [];
  c.forEach(([x, y], i) => {
    const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)];
    let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const ln = Math.hypot(nx, ny) || 1; nx /= ln; ny /= ln;
    for (const k of [0, 1]) { pos.push(x, y, z + (k - 0.5) * ancho); nor.push(nx, ny, 0); uv.push(dist[i] / total, k); }
  });
  for (let i = 0; i < c.length - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  return { geo, total };
}

// estudio de foto de producto para los reflejos: sala clara, caja de luz grande arriba a la izquierda
function iniciar() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.localClippingEnabled = true;
  const NIT = renderer.capabilities.getMaxAnisotropy();

  const scene = new THREE.Scene();
  // luz de cielo en vez de un entorno PMREM: casi igual de bonito y casi un segundo antes en portátiles normales
  scene.add(new THREE.HemisphereLight(0xffffff, 0xcdc8c0, 1.85));
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 50);
  const sol = new THREE.DirectionalLight(0xfff4e6, 2.1); sol.position.set(-1.5, 5, 1.2); scene.add(sol);
  const relleno = new THREE.DirectionalLight(0xe8f0ff, 0.35); relleno.position.set(3, 1.2, 3); scene.add(relleno);

  const colchon = new THREE.Group(); scene.add(colchon);

  // ---------- funda: tejido blanco en todo el colchón, recortado por el trozo que falta ----------
  const tela = lienzo(512, 512, (g, w, h) => pintaTejido(g, w, h, false), true);
  const relieve = lienzo(512, 512, (g, w, h) => { semilla = 7; pintaTejido(g, w, h, true); }, true);
  [tela, relieve].forEach(t => { t.repeat.set(1 / 0.42, 1 / 0.42); t.anisotropy = NIT; });
  relieve.colorSpace = THREE.NoColorSpace;
  const base = [new THREE.Plane(new THREE.Vector3(-1, 0, 0), XC), new THREE.Plane(new THREE.Vector3(0, 0, -1), ZC)];
  const corte = base.map(p => p.clone());
  const situarCorte = () => { colchon.updateMatrixWorld(true); corte.forEach((p, i) => p.copy(base[i]).applyMatrix4(colchon.matrixWorld)); };
  const matFunda = new THREE.MeshPhysicalMaterial({ map: tela, bumpMap: relieve, bumpScale: 1.4, roughness: 0.9, metalness: 0, sheen: 0.7, sheenRoughness: 0.75, sheenColor: new THREE.Color(0xffffff), envMapIntensity: 0.75, clippingPlanes: corte, clipIntersection: true });
  const geoFunda = new THREE.ExtrudeGeometry(planta(W - 2 * BISEL, L - 2 * BISEL, ESQ), { depth: H - 2 * BISEL, bevelEnabled: true, bevelThickness: BISEL, bevelSize: BISEL, bevelSegments: 6, curveSegments: 10 });
  geoFunda.rotateX(-Math.PI / 2); geoFunda.translate(0, BISEL, 0);
  colchon.add(new THREE.Mesh(geoFunda, matFunda));

  // ---------- el núcleo, visto por el corte ----------
  const PXMM = 1.6;
  const largoMm = CORTE * 1000, anchoMm = (W / 2 - XC) * 1000;
  const texLargo = lienzo(Math.round(largoMm * PXMM), Math.round(H * 1000 * PXMM * 2), (g, w, h) => { semilla = 11; pintaCorte(g, w, h, 0, largoMm); });
  const texAncho = lienzo(Math.round(anchoMm * PXMM), Math.round(H * 1000 * PXMM * 2), (g, w, h) => { semilla = 23; pintaCorte(g, w, h, 0, anchoMm, largoMm); });
  [texLargo, texAncho].forEach(t => { t.anisotropy = NIT; });
  const matCorte = t => new THREE.MeshStandardMaterial({ map: t, roughness: 0.97, metalness: 0, side: THREE.DoubleSide });
  // a lo largo: plano x = XC, del cabecero (izquierda de la textura) hacia los pies
  const gLargo = caraCorte(CORTE, 'izq');
  const cLargo = new THREE.Mesh(gLargo, matCorte(texLargo));
  cLargo.rotation.y = Math.PI / 2; cLargo.position.set(XC, 0, L / 2); // x local = distancia desde el cabecero, hacia -z
  colchon.add(cLargo);
  // a lo ancho: plano z = ZC, desde x = XC hacia el lado
  const gAncho = caraCorte(W / 2 - XC, 'der');
  const cAncho = new THREE.Mesh(gAncho, matCorte(texAncho));
  cAncho.position.set(XC, 0, ZC);
  colchon.add(cAncho);

  
  // ---------- banda «evolution» cerca de los pies ----------
  const { geo: geoBanda, total } = banda(-L / 2 + 0.34, 0.075);
  const texBanda = lienzo(2048, 64, (g, w, h) => {
    g.fillStyle = '#ebebe7'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(0,0,0,.05)'; g.fillRect(0, 0, w, 3); g.fillRect(0, h - 3, w, 3);
    g.font = '500 30px "Funnel Sans", system-ui, sans-serif'; g.textBaseline = 'middle';
    const paso = 2048 / (total / 0.32);
    for (let x = 40; x < w; x += paso) {
      g.fillStyle = 'rgba(255,255,255,.9)'; g.fillText('evolution', x + 1, h / 2 + 1);
      g.fillStyle = '#c4c4be'; g.fillText('evolution', x, h / 2);
      g.beginPath(); g.moveTo(x + 168, h / 2 - 9); g.lineTo(x + 178, h / 2 + 8); g.lineTo(x + 196, h / 2 + 8); g.lineTo(x + 182, h / 2 - 9); g.closePath(); g.fill();
    }
  });
  texBanda.anisotropy = NIT;
  const mBanda = new THREE.Mesh(geoBanda, new THREE.MeshStandardMaterial({ map: texBanda, roughness: 0.8, metalness: 0, clippingPlanes: corte, clipIntersection: true }));
  colchon.add(mBanda);

  // ---------- sombra de contacto ----------
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.32, L + 0.32), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false,
    map: lienzo(364, 464, (g, w, h) => {
      // en L, como el colchón: donde falta el trozo no hay sombra
      const sx = w / (W + 0.32), sy = h / (L + 0.32), X = x => (x + (W + 0.32) / 2) * sx, Z = z => (z + (L + 0.32) / 2) * sy;
      g.filter = 'blur(11px)'; g.fillStyle = 'rgba(20,28,50,.36)'; g.beginPath();
      const m = 0.03;
      g.moveTo(X(-W / 2 + m), Z(-L / 2 + m)); g.lineTo(X(W / 2 - m), Z(-L / 2 + m)); g.lineTo(X(W / 2 - m), Z(ZC - m)); g.lineTo(X(XC - m), Z(ZC - m));
      g.lineTo(X(XC - m), Z(L / 2 - m)); g.lineTo(X(-W / 2 + m), Z(L / 2 - m)); g.closePath(); g.fill(); }) }));
  sombra.rotation.x = -Math.PI / 2; sombra.position.y = 0.001; sombra.renderOrder = -1;
  colchon.add(sombra);

  colchon.position.y = -H / 2;

  // ---------- arrastre ----------
  const GIRO0 = -0.8;
  const st = { giro: GIRO0, arr: false, toque: -1e9 };
  let px = 0;
  canvas.addEventListener('pointerdown', e => { st.arr = true; px = e.clientX; st.toque = performance.now(); canvas.classList.add('arrastra'); caja.classList.add('tocada'); empuja(); });
  addEventListener('pointermove', e => { if (!st.arr) return; st.giro += (e.clientX - px) * 0.011; px = e.clientX; st.toque = performance.now(); empuja(); });
  const suelta = () => { if (st.arr) st.toque = performance.now(); st.arr = false; canvas.classList.remove('arrastra'); empuja(); };
  addEventListener('pointerup', suelta); addEventListener('pointercancel', suelta);

  // ---------- tamaño: el colchón llena el lienzo gire como gire ----------
  function medir() {
    const r = canvas.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(Math.round(r.width), Math.round(r.height), false);
    camera.aspect = r.width / r.height;
    const radio = Math.hypot(W, L) / 2 * 1.1;
    const fovV = THREE.MathUtils.degToRad(camera.fov), fovH = 2 * Math.atan(Math.tan(fovV / 2) * camera.aspect);
    const d = Math.max(radio * 0.62 / Math.tan(fovV / 2), radio / Math.tan(fovH / 2));
    const alt = 0.42; // cámara algo alta para ver la cara de arriba y el corte
    camera.position.set(0, d * Math.sin(alt), d * Math.cos(alt));
    camera.lookAt(0, -0.03, 0);
    camera.updateProjectionMatrix();
    empuja();
  }
  new ResizeObserver(medir).observe(canvas);

  // ---------- bucle: solo pinta si se ve y si algo se mueve ----------
  let visible = true, andando = false, ult = performance.now(), listo = false;
  new IntersectionObserver(en => { visible = en[0].isIntersecting; if (visible) empuja(); }, { rootMargin: '80px' }).observe(canvas);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) empuja(); });
  function empuja() { if (listo && !andando) { andando = true; ult = performance.now(); requestAnimationFrame(cuadro); } }
  function cuadro(now) {
    const dt = Math.min(0.1, Math.max(0, (now - ult) / 1000)); ult = now;
    const quieto = (now - st.toque) > 3000 && !st.arr;
    if (quieto && !reduce) st.giro += dt * 0.35; // ≈ 20°/s
    colchon.rotation.y = st.giro; situarCorte();
    renderer.render(scene, camera);
    if (visible && !document.hidden && (!reduce || st.arr || !quieto)) requestAnimationFrame(cuadro); else andando = false;
  }
  (async () => {
    medir();
    try { await renderer.compileAsync(scene, camera); } catch (e) { /* no todos lo tienen */ }
    listo = true;
    colchon.rotation.y = st.giro; situarCorte();
    renderer.render(scene, camera);
    caja.classList.add('listo');
    window.colchon3d = { listo: true, giro: () => colchon.rotation.y, poner: a => { st.giro = a; st.toque = performance.now(); empuja(); } };
    empuja();
  })();
}

if (canvas) {
  try { iniciar(); } catch (e) { console.warn(e); caja.classList.add('sin-3d'); }
}
