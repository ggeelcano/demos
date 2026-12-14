// Vieira de peregrino en 3D (portada). Concha hecha por código: costillas, borde ondulado, orejetas,
// grosor, interior brillante, líneas de crecimiento y la cruz de Santiago pintada. Cuelga de un cordón
// y gira sola; se para al tocarla y vuelve a girar a los 3 s.
import * as THREE from 'three';
import { RoomEnvironment } from './vendor/addons/environments/RoomEnvironment.js';

const caja = document.getElementById('vieira3d');
const hero = document.querySelector('.hero');
const movil = matchMedia('(max-width: 979px)').matches;
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- utilidades ---------- */
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const fr = x => x - Math.floor(x);
const h1 = n => fr(Math.sin(n * 127.1 + 311.7) * 43758.5453);
const n1 = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return mix(h1(i), h1(i + 1), u); };
const h2 = (x, y) => fr(Math.sin(x * 127.1 + y * 311.7) * 43758.5453);
const n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  return mix(mix(h2(i, j), h2(i + 1, j), u), mix(h2(i, j + 1), h2(i + 1, j + 1), u), v); };
const D = Math.PI / 180;

/* ---------- forma de la concha (bisagra en el origen, abre hacia +y, convexa hacia +z) ---------- */
const N = 16, ABRE = 52;                 // costillas y medio ángulo que ocupan
const H = 0.2, GROSOR = 0.024;           // abombado y grosor
function costilla(aDeg) {                // 0 en el surco, 1 en lo alto de la costilla
  const f = (aDeg + ABRE) / (2 * ABRE) * N; if (f < 0 || f > N) return 0;
  return Math.pow(Math.sin(Math.PI * fr(f)), 0.5);
}
const mascara = a => 1 - ss(48, 62, a);  // sin costillas grandes en las orejetas
function radio(th) {
  const a = Math.abs(th) / D;
  const cuerpo = 1 - 0.2 * Math.pow(Math.min(a, 90) / 50, 2.5);
  let r = mix(cuerpo, 0.34, ss(46, 70, a));
  const muesca = ss(0.82, 0.97, n1(th * 38 + 5)) * 0.022 + ss(0.9, 0.99, n1(th * 90 + 2)) * 0.012;   // desgaste del borde
  return r * (1 + 0.028 * (costilla(th / D) - 0.5) * mascara(a)) * (1 - muesca * mascara(a));
}
function alto(u, th, interior) {
  const a = Math.abs(th) / D;
  const dome = Math.pow(Math.sin(Math.PI * Math.pow(u, 0.8)), 0.9);
  const lado = Math.pow(Math.cos(Math.min(a, 82) * 0.95 * D), 1.3) * (1 - 0.6 * ss(55, 72, a));
  const rib = costilla(th / D) * mascara(a) * 0.072 * Math.pow(u, 0.85) + (1 - mascara(a)) * 0.006 * u * Math.pow(Math.abs(Math.sin(th * 60)), 0.6);
  if (interior) return H * dome * lado + rib * 0.55 - GROSOR * (0.6 + 0.4 * u);
  const lineas = 0.0003 * Math.sin(u * 2 * Math.PI * 34 + 3 * n1(th * 6)) * u;   // escalones de crecimiento
  return H * dome * lado + rib + lineas;
}
const plano = (u, th) => { const r = u * radio(th); return [r * Math.sin(th), r * Math.cos(th)]; };
// mapeo plano de la textura: x en [-0.72,0.72], y en [-0.2,1.24]; x invertida porque luego se gira 180°
const uvDe = (x, y) => [0.5 - x / 1.44, (y + 0.2) / 1.44];

function superficie(nT, nU, interior) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= nT; i++) {
    const th = -Math.PI / 2 + Math.PI * i / nT;
    for (let j = 0; j <= nU; j++) {
      const u = Math.pow(j / nU, 0.85);
      const [x, y] = plano(u, th);
      pos.push(x, y, alto(u, th, interior)); uv.push(...uvDe(x, y));
    }
  }
  const w = nU + 1;
  for (let i = 0; i < nT; i++) for (let j = 0; j < nU; j++) {
    const a = i * w + j, b = (i + 1) * w + j, c = b + 1, d = a + 1;
    if (interior) idx.push(a, d, b, d, c, b); else idx.push(a, b, d, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
function canto(nT, nU) {                 // une el borde de fuera con el de dentro
  const lazo = [];
  for (let j = 0; j <= nU; j++) lazo.push([0, j]);
  for (let i = 1; i <= nT; i++) lazo.push([i, nU]);
  for (let j = nU - 1; j >= 0; j--) lazo.push([nT, j]);
  const pos = [], idx = [];
  for (const [i, j] of lazo) {
    const th = -Math.PI / 2 + Math.PI * i / nT, u = Math.pow(j / nU, 0.85), [x, y] = plano(u, th);
    pos.push(x, y, alto(u, th, false), x, y, alto(u, th, true));
  }
  for (let k = 0; k < lazo.length - 1; k++) { const a = 2 * k, b = a + 2; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const plana = g.toNonIndexed(); plana.computeVertexNormals();   // canto con normales planas: sin destellos raros
  return plana;
}

/* ---------- cruz de Santiago (máscara) ---------- */
function flor(c) {                       // flor de lis apuntando hacia -y
  c.beginPath(); c.moveTo(-0.075, 0.06); c.bezierCurveTo(-0.11, -0.12, -0.03, -0.24, 0, -0.34); c.bezierCurveTo(0.03, -0.24, 0.11, -0.12, 0.075, 0.06); c.closePath(); c.fill();
  for (const s of [-1, 1]) {
    c.beginPath(); c.moveTo(s * 0.04, 0.02);
    c.bezierCurveTo(s * 0.16, 0.04, s * 0.3, -0.02, s * 0.27, -0.17);
    c.bezierCurveTo(s * 0.25, -0.25, s * 0.15, -0.24, s * 0.15, -0.16);
    c.bezierCurveTo(s * 0.2, -0.17, s * 0.21, -0.1, s * 0.15, -0.07);
    c.bezierCurveTo(s * 0.1, -0.05, s * 0.06, -0.06, s * 0.04, -0.04); c.closePath(); c.fill();
  }
  c.fillRect(-0.12, 0.03, 0.24, 0.07);
}
function mascaraCruz(S) {
  const cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d');
  const px = x => (0.5 - x / 1.44) * S, py = y => (y + 0.2) / 1.44 * S;
  const esc = 0.29 / 1.44 * S;
  c.translate(px(0), py(0.43)); c.scale(esc, esc); c.fillStyle = '#fff';
  c.beginPath(); c.moveTo(-0.085, 0.06); c.lineTo(0.085, 0.06); c.lineTo(0.055, 1.02); c.lineTo(0, 1.38); c.lineTo(-0.055, 1.02); c.closePath(); c.fill();
  c.fillRect(-0.085, -0.4, 0.17, 0.48); c.fillRect(-0.52, -0.075, 1.04, 0.15);
  c.beginPath(); c.arc(0, 0, 0.13, 0, 7); c.fill();
  c.save(); c.translate(0, -0.4); flor(c); c.restore();
  c.save(); c.translate(-0.52, 0); c.rotate(-Math.PI / 2); flor(c); c.restore();
  c.save(); c.translate(0.52, 0); c.rotate(Math.PI / 2); flor(c); c.restore();
  return c.getImageData(0, 0, S, S).data;
}

/* ---------- texturas pintadas píxel a píxel ---------- */
function texturas(S) {
  const cruz = mascaraCruz(S);
  const mk = () => { const cv = document.createElement('canvas'); cv.width = cv.height = S; return cv; };
  const cFuera = mk(), cDentro = mk(), cBump = mk(), cRug = mk();
  const dF = cFuera.getContext('2d').createImageData(S, S), dD = cDentro.getContext('2d').createImageData(S, S),
        dB = cBump.getContext('2d').createImageData(S, S), dR = cRug.getContext('2d').createImageData(S, S);
  const CREMA = [236, 226, 208], ROSA = [196, 136, 112], TOST = [208, 158, 108], OSCURO = [140, 88, 62], PINTURA = [172, 22, 30];
  for (let py = 0; py < S; py++) for (let px = 0; px < S; px++) {
    const k = (py * S + px) * 4;
    const x = (0.5 - px / S) * 1.44, y = py / S * 1.44 - 0.2;
    const th = Math.atan2(x, y), a = Math.abs(th) / D, r = Math.hypot(x, y);
    const u = Math.min(1.05, r / Math.max(0.05, radio(th)));
    const rib = costilla(th / D) * mascara(a);
    // franjas de color concéntricas, irregulares
    const banda = ss(0.35, 0.75, n1(u * 9 + 1.7 * n1(th * 2.2 + 4)) * 0.75 + n1(u * 23 + th * 1.3) * 0.25);
    const tono = n1(th * 1.4 + u * 2 + 9);
    let fuerza = banda * (0.26 + 0.5 * u) * (0.75 + 0.25 * (1 - rib));
    fuerza *= 1 - ss(0.0, 0.22, 0.22 - u) * 0.8;                       // umbo gastado y claro
    let R = mix(CREMA[0], mix(ROSA[0], TOST[0], tono), fuerza), G = mix(CREMA[1], mix(ROSA[1], TOST[1], tono), fuerza), B = mix(CREMA[2], mix(ROSA[2], TOST[2], tono), fuerza);
    const borde = ss(0.9, 1.0, u) * 0.38 * (0.5 + n1(th * 12));
    R = mix(R, OSCURO[0], borde); G = mix(G, OSCURO[1], borde); B = mix(B, OSCURO[2], borde);
    // líneas de crecimiento
    const g = fr(u * 19 + 1.6 * n1(u * 7 + 3) + 0.5 * n1(th * 4 + u * 3));
    const linea = ss(0, 0.06, g) * (1 - ss(0.06, 0.2, g));
    const fina = 0.5 + 0.5 * Math.sin(u * 210 + 4 * n1(th * 9));
    let sombra = (0.72 + 0.28 * rib) * (0.975 + 0.025 * Math.sin(th * 900 + n1(u * 30) * 3)) * (1 - 0.07 * linea * (0.4 + u)) * (0.99 + 0.01 * fina) * (0.95 + 0.07 * n2(px * 0.08, py * 0.08));
    if (a > 58) { sombra *= 0.93 + 0.07 * Math.sin(th * 120); const o = ss(56, 70, a) * 0.35; R = mix(R, ROSA[0], o); G = mix(G, ROSA[1], o); B = mix(B, ROSA[2], o); }             // estrías finas de las orejetas
    // agujero del cordón
    const dh = Math.hypot(x, y - 0.13), hueco = 1 - ss(0.016, 0.024, dh);
    sombra *= 1 - 0.85 * hueco;
    // cruz pintada, gastada en lo alto de las costillas
    const m = cruz[k + 3] / 255;
    const gasto = 1 - ss(0.55, 0.95, rib * (0.6 + 0.6 * n2(px * 0.05, py * 0.05))) * 0.55;
    const p = m * 0.94 * gasto * (0.9 + 0.1 * n2(px * 0.3, py * 0.3));
    dF.data[k] = mix(R * sombra, PINTURA[0] * (0.92 + 0.08 * rib), p);
    dF.data[k + 1] = mix(G * sombra, PINTURA[1], p);
    dF.data[k + 2] = mix(B * sombra, PINTURA[2], p);
    dF.data[k + 3] = 255;
    // relieve fino (líneas de crecimiento) y brillo (la pintura brilla más)
    const bump = 165 + 34 * (1 - linea) + 6 * fina + 20 * n2(px * 0.12, py * 0.12) - 90 * hueco;
    dB.data[k] = dB.data[k + 1] = dB.data[k + 2] = bump; dB.data[k + 3] = 255;
    const rug = mix(175, 95, p) + 20 * n2(px * 0.04, py * 0.04);
    dR.data[k] = dR.data[k + 1] = dR.data[k + 2] = rug; dR.data[k + 3] = 255;
    // interior: blanco nacarado con el borde rosado y la cicatriz del músculo
    const cic = 1 - ss(0.1, 0.16, Math.hypot(x * 1.15, y - 0.5));
    const filo = ss(0.62, 1, u) * (0.75 + 0.25 * n1(th * 7));
    let ri = mix(236, 192, filo) - 22 * cic, gi = mix(229, 132, filo) - 18 * cic, bi = mix(218, 108, filo) - 12 * cic;
    const s2 = (0.86 + 0.14 * rib) * (1 - 0.85 * hueco) * (0.97 + 0.03 * n2(px * 0.06, py * 0.06));
    dD.data[k] = ri * s2; dD.data[k + 1] = gi * s2; dD.data[k + 2] = bi * s2; dD.data[k + 3] = 255;
  }
  cFuera.getContext('2d').putImageData(dF, 0, 0); cDentro.getContext('2d').putImageData(dD, 0, 0);
  cBump.getContext('2d').putImageData(dB, 0, 0); cRug.getContext('2d').putImageData(dR, 0, 0);
  const tx = (cv, color) => { const t = new THREE.CanvasTexture(cv); t.flipY = false; t.anisotropy = 8; if (color) t.colorSpace = THREE.SRGBColorSpace; return t; };
  return { fuera: tx(cFuera, true), dentro: tx(cDentro, true), bump: tx(cBump), rug: tx(cRug) };
}

function texturaCordon() {
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 256; const c = cv.getContext('2d');
  c.fillStyle = '#7d6040'; c.fillRect(0, 0, 64, 256);
  for (let i = -8; i < 40; i++) { c.strokeStyle = i % 2 ? 'rgba(60,40,20,.45)' : 'rgba(255,235,200,.25)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, i * 8); c.lineTo(64, i * 8 + 22); c.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 30); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* ---------- escena ---------- */
function arrancar() {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch (e) { hero.classList.add('no3d'); return; }
  if (!renderer.getContext()) { hero.classList.add('no3d'); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, movil ? 2 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  caja.appendChild(renderer.domElement);

  const escena = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  escena.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; escena.environmentIntensity = 0.4;
  escena.add(new THREE.HemisphereLight(0xfff3df, 0x2d3512, 0.5));
  const sol = new THREE.DirectionalLight(0xffe2bc, 2.9); sol.position.set(-3.4, 2.6, 1.9); escena.add(sol);
  const contra = new THREE.DirectionalLight(0xcfe0ff, 1.1); contra.position.set(2.8, 1.2, -2.5); escena.add(contra);
  const relleno = new THREE.DirectionalLight(0xfff0e0, 0.6); relleno.position.set(2.5, -1, 2.5); escena.add(relleno);

  const S = movil ? 768 : 1024, T = texturas(S);
  const nT = movil ? 240 : 340, nU = movil ? 56 : 76;
  const matF = new THREE.MeshStandardMaterial({ map: T.fuera, bumpMap: T.bump, bumpScale: 0.9, roughnessMap: T.rug, roughness: 1, metalness: 0 });
  const matD = new THREE.MeshStandardMaterial({ map: T.dentro, bumpMap: T.bump, bumpScale: 0.6, roughness: 0.3, metalness: 0, envMapIntensity: 1.2 });
  const matC = new THREE.MeshStandardMaterial({ color: 0xc9b298, roughness: 0.85, side: THREE.DoubleSide, envMapIntensity: 0.4 });
  const concha = new THREE.Group();
  for (const [g, m] of [[superficie(nT, nU, false), matF], [superficie(nT, nU, true), matD], [canto(nT, nU), matC]]) {
    g.rotateZ(Math.PI); g.translate(0, 0.5, 0); concha.add(new THREE.Mesh(g, m));
  }
  // cordón: baja por delante, pasa por el agujero y sube por detrás
  const pts = [[-0.03, 3.2, 0.05], [-0.02, 1.3, 0.11], [-0.004, 0.6, 0.15], [0, 0.42, 0.145], [0, 0.375, 0.1], [0, 0.37, 0.04],
    [0, 0.41, 0.0], [0, 0.5, -0.05], [0.006, 0.7, -0.05], [0.02, 1.3, 0.0], [0.03, 3.2, 0.04]].map(p => new THREE.Vector3(...p));
  const cordon = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.3), 260, 0.0085, 10, false),
    new THREE.MeshStandardMaterial({ map: texturaCordon(), roughness: 0.92 }));
  const colgante = new THREE.Group(); colgante.add(concha, cordon); escena.add(colgante);

  const cam = new THREE.PerspectiveCamera(24, 1, 0.1, 50);
  function encuadre() {
    const w = caja.clientWidth, h = caja.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h;
    const fracConcha = movil ? 0.6 : 0.44, centro = movil ? 0.63 : 0.56;   // tamaño y altura de la concha en el lienzo
    let altoVista = 1.06 / fracConcha; altoVista = Math.max(altoVista, 1.5 / cam.aspect);
    const dist = altoVista / 2 / Math.tan(cam.fov / 2 * D);
    const mira = (centro - 0.5) * altoVista;
    cam.position.set(0, mira + 0.05, dist); cam.lookAt(0, mira, 0); cam.updateProjectionMatrix();
  }
  encuadre(); addEventListener('resize', encuadre);

  /* ---------- giro: solo y continuo; al tocarla se para y vuelve a los 3 s ---------- */
  const VEL = 0.35;                       // rad/s ≈ 20°/s
  let giro = -0.5, vel = quieto ? 0 : VEL, arrastrando = false, ultimoX = 0, ultimoToque = -1e9, t0 = performance.now();
  const lienzo = renderer.domElement;
  lienzo.addEventListener('pointerdown', e => { arrastrando = true; ultimoX = e.clientX; vel = 0; ultimoToque = performance.now(); lienzo.setPointerCapture(e.pointerId); });
  lienzo.addEventListener('pointermove', e => { if (!arrastrando) return; const dx = e.clientX - ultimoX; ultimoX = e.clientX; giro += dx * 0.012; vel = dx * 0.012 * 60; ultimoToque = performance.now(); });
  const soltar = () => { arrastrando = false; ultimoToque = performance.now(); };
  lienzo.addEventListener('pointerup', soltar); lienzo.addEventListener('pointercancel', soltar);

  let visible = true, ant = performance.now();
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(hero);
  renderer.compile(escena, cam);
  function cuadro(ahora) {
    requestAnimationFrame(cuadro);
    const dt = Math.min(0.25, (ahora - ant) / 1000); ant = ahora;
    if (!visible || document.hidden) return;
    if (!arrastrando) {
      const quietoDesde = (ahora - ultimoToque) / 1000;
      const meta = quieto ? 0 : (quietoDesde > 3 ? VEL : 0);
      vel += (meta - vel) * Math.min(1, dt * (quietoDesde > 3 ? 1.2 : 3));   // inercia al soltar y arranque suave
      giro += vel * dt;
    }
    const t = (ahora - t0) / 1000;
    colgante.rotation.set(quieto ? 0 : 0.03 * Math.sin(t * 0.9), giro, quieto ? 0 : 0.025 * Math.sin(t * 1.3));
    renderer.render(escena, cam);
  }
  requestAnimationFrame(cuadro);
  caja.classList.add('listo');
  window.__vieira = { escena, cam, renderer, get giro() { return giro; }, set giro(v) { giro = v; } };
}

if (caja) { try { arrancar(); } catch (e) { console.error(e); hero && hero.classList.add('no3d'); } }
