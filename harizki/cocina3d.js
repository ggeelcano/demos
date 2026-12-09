// Harizki · diseñador de cocinas en 3D
// Medidas en metros. Cada pared tiene su marco: X a lo largo de la pared, Z hacia dentro de la cocina, Y hacia arriba.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';

const WA = '34637436500';
const $ = (s, r = document) => r.querySelector(s);
const num = (n, d = 2) => n.toFixed(d).replace('.', ',');

/* ---------------- Estado y catálogo ---------------- */
const E = { forma: 'L', a: 3.6, b: 2.6, c: 2.4, isla: 2.0, barra: true, frente: 'gris', altos: 'igual', tirador: 'gola', nicho: false, encimera: 'marmol', barraRoble: true, placa: '80', horno: 'columna', frigo: true, lavavajillas: true, campana: 'roble', grifo: 'negro', led: true, revest: 'frente', pintura: 'blanco', suelo: 'roble' };

const FORMAS = [['lineal', 'Lineal'], ['L', 'En L'], ['U', 'En U'], ['paralela', 'Paralela'], ['isla', 'Con isla']];
const FRENTES = [['blanco', 'Lacado blanco', '#eeede8'], ['gris', 'Lacado gris perla', '#cfcbc3'], ['verde', 'Lacado verde salvia', '#a2b09b'], ['grafito', 'Lacado grafito', '#4a4b4e'], ['roble', 'Madera de roble', null]];
const ALTOS = [['igual', 'Como los bajos'], ['roble', 'En roble'], ['blanco', 'Lacado blanco'], ['estante', 'Estantes de roble'], ['no', 'Sin muebles altos']];
const TIRADORES = [['gola', 'Sin tirador (gola)'], ['unero', 'Uñero'], ['negro', 'Tirador negro'], ['cobre', 'Tirador cobre']];
const ENCIMERAS = [['marmol', 'Porcelánico blanco veteado'], ['piedra', 'Porcelánico gris piedra'], ['solid', 'Solid blanco'], ['negro', 'Porcelánico negro'], ['roble', 'Madera de roble']];
const PLACAS = [['60', 'Inducción 60 cm'], ['80', 'Inducción 80 cm'], ['90', 'Inducción 90 cm']];
const HORNOS = [['columna', 'En columna, con micro'], ['placa', 'Debajo de la placa']];
const CAMPANAS = [['roble', 'Forrada en roble'], ['frente', 'Forrada como los frentes'], ['integrada', 'Integrada en el mueble alto']];
const GRIFOS = [['negro', 'Negro mate'], ['cobre', 'Cobre'], ['inox', 'Acero']];
const REVEST = [['frente', 'Porcelánico en el frente'], ['forrada', 'Toda la pared forrada'], ['pintura', 'Pared pintada']];
const PINTURAS = [['blanco', 'Blanco', '#f1efea'], ['arena', 'Arena', '#e6dccd'], ['verde', 'Verde claro', '#dde2d6'], ['gris', 'Gris claro', '#d9d8d4']];
const SUELOS = [['roble', 'Tarima de roble'], ['gris', 'Porcelánico gris'], ['micro', 'Microcemento']];
const nombre = (lista, k) => (lista.find(x => x[0] === k) || [])[1] || k;

const IDEAS = {
  verde: { n: 'Verde salvia y roble', f: 'Julio de 2026 · encimera y pared de porcelánico', img: 'verde-4', e: { forma: 'L', a: 3.4, b: 2.6, frente: 'verde', altos: 'roble', tirador: 'negro', nicho: false, encimera: 'marmol', placa: '60', horno: 'placa', frigo: true, lavavajillas: true, campana: 'roble', grifo: 'cobre', led: true, revest: 'forrada', pintura: 'blanco', suelo: 'gris' } },
  gris: { n: 'Gris claro con barra de roble', f: 'Diciembre de 2026 · sin tiradores', img: 'gris-isla', e: { forma: 'isla', a: 4.2, isla: 2.0, barra: true, barraRoble: true, frente: 'gris', altos: 'igual', tirador: 'gola', nicho: false, encimera: 'solid', placa: '80', horno: 'columna', frigo: true, lavavajillas: true, campana: 'integrada', grifo: 'negro', led: true, revest: 'frente', pintura: 'blanco', suelo: 'gris' } },
  blanca: { n: 'Blanca con huecos de roble', f: 'Junio de 2026 · para Arira Arkitektura', img: 'blanca-3', e: { forma: 'paralela', a: 4.0, b: 3.0, frente: 'blanco', altos: 'igual', tirador: 'gola', nicho: true, encimera: 'solid', placa: '80', horno: 'columna', frigo: true, lavavajillas: true, campana: 'integrada', grifo: 'inox', led: true, revest: 'frente', pintura: 'blanco', suelo: 'roble' } },
  estante: { n: 'Blanca con estante de roble', f: 'Julio de 2026 · pared forrada', img: 'julio-3', e: { forma: 'lineal', a: 3.6, frente: 'blanco', altos: 'estante', tirador: 'unero', nicho: false, encimera: 'marmol', placa: '60', horno: 'placa', frigo: true, lavavajillas: true, campana: 'roble', grifo: 'negro', led: true, revest: 'forrada', pintura: 'blanco', suelo: 'roble' } },
};
let ideaActiva = null;

/* ---------------- Medidas fijas ---------------- */
const ZOC = 0.1, CARC = 0.87, ENC = 0.03, TOPE = CARC + ENC;   // zócalo, cuerpo y encimera
const UP0 = 1.45, UP1 = 2.2, COL = 2.2, PARED = 2.6;          // altos, columnas y techo
const FB = 0.58, FE = 0.62, FA = 0.33, ESQ = 0.62, G = 0.003;  // fondos, esquina y holgura

/* ---------------- Texturas pintadas a mano en canvas ---------------- */
function lienzo(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function azar(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function vetas(x, w, h, r, horiz, base, claro, oscuro, n) {
  x.fillStyle = base; x.fillRect(0, 0, w, h);
  const L = horiz ? w : h, A = horiz ? h : w;
  for (let i = 0; i < n; i++) {
    const p = r() * A, a = 0.06 + r() * 0.2, lw = 0.6 + r() * 2.6, amp = 1.5 + r() * 5, k = (1 + Math.floor(r() * 3)) * Math.PI * 2 / L, ph = r() * 6;
    x.strokeStyle = r() < 0.55 ? `rgba(${oscuro},${a})` : `rgba(${claro},${a})`; x.lineWidth = lw;
    for (const off of [-A, 0, A]) {
      x.beginPath();
      for (let q = 0; q <= L; q += 6) { const o = p + off + Math.sin(q * k + ph) * amp; if (horiz) { q ? x.lineTo(q, o) : x.moveTo(q, o); } else { q ? x.lineTo(o, q) : x.moveTo(o, q); } }
      x.stroke();
    }
  }
}
function lienzoMadera(horiz) { const [c, x] = lienzo(512, 512); vetas(x, 512, 512, azar(horiz ? 11 : 7), horiz, '#c3a074', '230,206,170', '120,86,52', 240); return c; }
function lienzoMarmol(base = '#f2f0eb', veta = '110,106,100', seed = 3) {
  const [c, x] = lienzo(1024, 1024); const r = azar(seed);
  x.fillStyle = base; x.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2200; i++) { x.fillStyle = `rgba(${veta},${r() * 0.04})`; x.fillRect(r() * 1024, r() * 1024, 2 + r() * 6, 2 + r() * 6); }
  for (let v = 0; v < 6; v++) {
    let px = r() * 1024, py = -60, ang = (r() - 0.5) * 0.9; const pts = [];
    while (py < 1084) { pts.push([px, py]); py += 60 + r() * 50; ang += (r() - 0.5) * 0.5; px += Math.sin(ang) * 70; }
    const fina = 0.7 + r() * 1.3;
    for (const [blur, a, lw] of [[14, 0.07, 18], [3, 0.12, 4], [0.6, 0.26, fina]]) {
      x.filter = `blur(${blur}px)`; x.strokeStyle = `rgba(${veta},${a})`; x.lineWidth = lw; x.lineCap = 'round';
      x.beginPath(); x.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; x.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); }
      x.stroke();
    }
  }
  x.filter = 'none'; return c;
}
function lienzoGrano(base, puntos, seed) {
  const [c, x] = lienzo(512, 512); const r = azar(seed);
  x.fillStyle = base; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) { const p = puntos[Math.floor(r() * puntos.length)]; x.fillStyle = `rgba(${p},${0.15 + r() * 0.35})`; x.fillRect(r() * 512, r() * 512, 1 + r() * 2.2, 1 + r() * 2.2); }
  return c;
}
function lienzoBaldosa() {
  const [c, x] = lienzo(512, 512); const r = azar(5);
  x.fillStyle = '#bdbab4'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 7000; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '90,88,84'},${r() * 0.08})`; x.fillRect(r() * 512, r() * 512, 2 + r() * 5, 2 + r() * 5); }
  x.fillStyle = '#a19e98'; x.fillRect(0, 0, 512, 2); x.fillRect(0, 255, 512, 2); x.fillRect(0, 0, 2, 512); x.fillRect(255, 0, 2, 512);
  return c;
}
function lienzoTarima() {
  const [c, x] = lienzo(512, 512); const r = azar(9);
  const tablas = 6, alto = 512 / tablas;
  for (let i = 0; i < tablas; i++) {
    const [t, tx] = lienzo(512, Math.ceil(alto));
    const tono = ['#c8ab86', '#bfa17b', '#cdb08c', '#b99b75', '#c5a780', '#bea079'][i];
    vetas(tx, 512, Math.ceil(alto), azar(20 + i), true, tono, '236,218,190', '125,96,64', 45);
    x.drawImage(t, 0, i * alto);
    x.fillStyle = 'rgba(70,45,20,.45)'; x.fillRect(0, i * alto, 512, 1.5);
    const corte = (i % 2 ? 0.35 : 0.8) * 512 + r() * 40; x.fillRect(corte, i * alto, 1.5, alto);
  }
  return c;
}
function lienzoMicro() {
  const [c, x] = lienzo(512, 512); const r = azar(13);
  x.fillStyle = '#d3cec6'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 160; i++) { const g = x.createRadialGradient(r() * 512, r() * 512, 0, r() * 512, r() * 512, 40 + r() * 120); const a = r() * 0.07; g.addColorStop(0, r() < 0.5 ? `rgba(255,255,255,${a})` : `rgba(120,112,100,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 512, 512); }
  return c;
}
function lienzoCielo() {
  const [c, x] = lienzo(256, 256);
  const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#b9d6ec'); g.addColorStop(1, '#eef4f8'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  x.fillStyle = '#9db58c'; x.beginPath(); x.moveTo(0, 256); x.lineTo(0, 170); x.bezierCurveTo(60, 120, 120, 150, 170, 140); x.bezierCurveTo(210, 132, 240, 150, 256, 145); x.lineTo(256, 256); x.fill();
  x.fillStyle = '#7f9a70'; x.beginPath(); x.moveTo(0, 256); x.lineTo(0, 205); x.bezierCurveTo(70, 180, 140, 215, 256, 190); x.lineTo(256, 256); x.fill();
  return c;
}
function lienzoPlaca(w) {
  const [c, x] = lienzo(Math.round(w * 400), 208);
  x.fillStyle = '#121214'; x.fillRect(0, 0, c.width, c.height);
  x.strokeStyle = 'rgba(160,160,165,.55)'; x.lineWidth = 2;
  const zonas = w < 0.7 ? [[0.27, 0.3, 36], [0.27, 0.72, 46], [0.73, 0.3, 46], [0.73, 0.72, 36]] : [[0.2, 0.3, 36], [0.2, 0.72, 44], [0.5, 0.5, 56], [0.8, 0.3, 44], [0.8, 0.72, 36]];
  for (const [u, v, rr] of zonas) { x.beginPath(); x.arc(u * c.width, v * c.height, rr, 0, Math.PI * 2); x.stroke(); }
  x.fillStyle = 'rgba(200,200,205,.5)'; x.fillRect(c.width * 0.42, c.height - 18, c.width * 0.16, 4);
  return c;
}
function tex(c, srgb = true) {
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}

/* ---------------- Escena ---------------- */
const contenedor = $('#lienzo');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: false });
} catch (e) {
  $('#cargando').innerHTML = '<p class="sin-3d">Tu navegador no puede mostrar la vista 3D. Puedes elegir igualmente las opciones y mandárnoslas por WhatsApp.</p>';
}
const movil = matchMedia('(max-width: 820px)').matches;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#efece6');
const camera = new THREE.PerspectiveCamera(38, 1, 0.05, 80);
let controls, raiz = new THREE.Group(); scene.add(raiz);
const paredes = {}, etiquetas = [];
let medidas = { W: 3.6, D: 3 }, objetivo = new THREE.Vector3(1.8, 0.9, 1.5), radioEscena = 4;
let girar = !matchMedia('(prefers-reduced-motion: reduce)').matches, reanudar = null;

if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio, movil ? 2 : 1.75));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  contenedor.appendChild(renderer.domElement);
  RectAreaLightUniformsLib.init();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.38;
  scene.add(new THREE.HemisphereLight(0xffffff, 0xcfcac2, 0.6));
  const sol = new THREE.DirectionalLight(0xffffff, 1.9);
  sol.castShadow = true; sol.shadow.mapSize.set(movil ? 1024 : 2048, movil ? 1024 : 2048);
  sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.02; sol.shadow.radius = 4;
  Object.assign(sol.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 30 });
  scene.add(sol, sol.target);
  scene.userData.sol = sol;
  controls = new OrbitControls(camera, renderer.domElement);
  Object.assign(controls, { enableDamping: true, dampingFactor: 0.08, enablePan: false, minPolarAngle: 0.12, maxPolarAngle: 1.42, minDistance: 2, maxDistance: 16, autoRotate: girar, autoRotateSpeed: 2.6 });
  controls.addEventListener('start', () => { controls.autoRotate = false; clearTimeout(reanudar); camera.userData.dest = null; });
  controls.addEventListener('end', () => { clearTimeout(reanudar); reanudar = setTimeout(() => { controls.autoRotate = girar; }, 3000); });
}

/* ---------------- Materiales ---------------- */
const CACHE = {};
const mat = (k, f) => CACHE[k] || (CACHE[k] = f());
const std = (o) => new THREE.MeshStandardMaterial(o);
const T = {};
function texturas() {
  T.maderaV = lienzoMadera(false); T.maderaH = lienzoMadera(true);
  T.marmol = lienzoMarmol(); T.negro = lienzoMarmol('#232326', '190,188,182', 8);
  T.piedra = lienzoGrano('#9b978f', ['70,68,64', '180,176,168', '120,116,110'], 4);
  T.baldosa = lienzoBaldosa(); T.tarima = lienzoTarima(); T.micro = lienzoMicro(); T.cielo = lienzoCielo();
}
texturas();
// material con textura repetida según el tamaño de la pieza (la textura representa «tam» metros)
function conTex(id, lienzoT, w, h, tam, extra = {}) {
  const rx = Math.max(0.05, w / tam), ry = Math.max(0.05, h / tam);
  return mat(`${id}|${rx.toFixed(2)}|${ry.toFixed(2)}`, () => { const t = tex(lienzoT); t.repeat.set(rx, ry); return std({ map: t, ...extra }); });
}
const roble = (w, h, horiz = false) => conTex(horiz ? 'robleH' : 'robleV', horiz ? T.maderaH : T.maderaV, w, h, 0.9, { roughness: 0.62 });
const lacado = hex => mat('lac' + hex, () => std({ color: hex, roughness: 0.48, metalness: 0 }));
function matFrente(clave) { if (clave === 'roble') return (w, h) => roble(w, h); const c = FRENTES.find(f => f[0] === clave)[2]; return () => lacado(c); }
function matEncimera(w, d, clave = E.encimera) {
  if (clave === 'marmol') return conTex('marmol', T.marmol, w, d, 1.6, { roughness: 0.3 });
  if (clave === 'negro') return conTex('negro', T.negro, w, d, 1.6, { roughness: 0.35 });
  if (clave === 'piedra') return conTex('piedra', T.piedra, w, d, 0.8, { roughness: 0.45 });
  if (clave === 'roble') return roble(w, d, true);
  return mat('solid', () => std({ color: '#f4f3ef', roughness: 0.32 }));
}
function matRevest(w, h) { const k = E.encimera === 'roble' ? 'marmol' : E.encimera; return matEncimera(w, h, k); }
const M = {};
function prepararMateriales() {
  M.frente = matFrente(E.frente);
  M.altos = E.altos === 'igual' ? M.frente : E.altos === 'roble' ? matFrente('roble') : matFrente('blanco');
  M.carcasa = mat('carcasa', () => std({ color: '#e9e7e2', roughness: 0.7 }));
  M.zocalo = (w) => M.frente(w, ZOC);
  M.gola = mat('gola', () => std({ color: '#3a3a3b', roughness: 0.45, metalness: 0.5 }));
  M.sombra = mat('sombra', () => std({ color: '#2b2a29', roughness: 0.8 }));
  M.tir = E.tirador === 'cobre' ? mat('cobre', () => std({ color: '#b5795a', roughness: 0.32, metalness: 1 })) : mat('negroMate', () => std({ color: '#1c1c1d', roughness: 0.45, metalness: 0.4 }));
  M.grifo = E.grifo === 'cobre' ? mat('cobre', () => std({ color: '#b5795a', roughness: 0.32, metalness: 1 })) : E.grifo === 'inox' ? mat('acero', () => std({ color: '#cfd1d3', roughness: 0.3, metalness: 1 })) : mat('negroMate', () => std({ color: '#1c1c1d', roughness: 0.45, metalness: 0.4 }));
  M.seno = E.grifo === 'inox' ? mat('seno-inox', () => std({ color: '#a9abad', roughness: 0.35, metalness: 0.9 })) : mat('seno-negro', () => std({ color: '#2a2a2b', roughness: 0.6 }));
  M.acero = mat('acero', () => std({ color: '#cfd1d3', roughness: 0.3, metalness: 1 }));
  M.cristal = mat('cristal', () => std({ color: '#0f0f11', roughness: 0.12, metalness: 0.3 }));
  M.led = mat('led', () => new THREE.MeshBasicMaterial({ color: '#fff1d6' }));
  M.pared = mat('pintura' + E.pintura, () => std({ color: PINTURAS.find(p => p[0] === E.pintura)[2], roughness: 0.95 }));
  M.marco = mat('marco', () => std({ color: '#f4f4f1', roughness: 0.5 }));
  M.cielo = mat('cielo', () => new THREE.MeshBasicMaterial({ map: tex(T.cielo) }));
  M.blancoMaqueta = mat('maqueta', () => std({ color: '#fbfaf8', roughness: 0.9 }));
  M.ceramica = mat('ceramica', () => std({ color: '#f6f5f1', roughness: 0.35 }));
  M.vidrioTarro = mat('tarro', () => std({ color: '#c9d3cf', roughness: 0.1, metalness: 0, transparent: true, opacity: 0.55 }));
  M.planta = mat('planta', () => std({ color: '#5f7d4e', roughness: 0.8 }));
  M.taburete = mat('taburete', () => std({ color: '#b8775a', roughness: 0.6 }));
}

/* ---------------- Utilidades de geometría ---------------- */
const geoCaja = new THREE.BoxGeometry(1, 1, 1);
function caja(g, x, y, z, w, h, d, m, sombra = true) {
  if (w <= 0.0005 || h <= 0.0005 || d <= 0.0005) return null;
  const me = new THREE.Mesh(geoCaja, m);
  me.scale.set(w, h, d); me.position.set(x + w / 2, y + h / 2, z + d / 2);
  me.castShadow = sombra; me.receiveShadow = true; g.add(me); return me;
}
function cilindro(g, x, y, z, r, h, m, seg = 20) {
  const me = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m); me.position.set(x, y + h / 2, z); me.castShadow = true; me.receiveShadow = true; g.add(me); return me;
}
function tronco(wb, db, wt, dt, h) { // campana: trasera vertical, frente inclinado
  const geo = new THREE.BoxGeometry(1, 1, 1); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const arriba = p.getY(i) > 0; const w = arriba ? wt : wb, d = arriba ? dt : db; p.setXYZ(i, p.getX(i) * w, (p.getY(i) + 0.5) * h, (p.getZ(i) + 0.5) * d); }
  geo.computeVertexNormals(); return geo;
}
function marco(pared, padre) {
  const { W, D } = medidas;
  const F = { A: [0, 0, 0], B: [0, D, Math.PI / 2], C: [W, 0, -Math.PI / 2], F: [W, D, Math.PI] }[pared];
  const g = new THREE.Group(); g.position.set(F[0], 0, F[1]); g.rotation.y = F[2]; padre.add(g); return g;
}

/* ---------------- Planificación de los muebles ---------------- */
let quitados = new Set(), hornoBajo = false, avisos = [];
function dimensiones() {
  if (E.forma === 'L') return { W: E.a, D: Math.max(E.b + 0.7, 2.8) };
  if (E.forma === 'U') return { W: E.a, D: Math.max(Math.max(E.b, E.c) + 0.9, 2.9) };
  if (E.forma === 'paralela') return { W: 2.5, D: Math.max(E.a, E.b) + 0.3 };
  if (E.forma === 'isla') return { W: E.a, D: 2.32 + (E.barra ? 0.34 : 0.04) + 0.95 };
  return { W: E.a, D: 2.7 };
}
function planificar() {
  const { W, D } = medidas;
  const placaW = { 60: 0.6, 80: 0.8, 90: 0.9 }[E.placa];
  const F = { t: 'fill' }, fr = { t: 'fregadero', w: 0.8 }, lv = E.lavavajillas ? { t: 'lavavajillas', w: 0.6 } : null, pl = { t: 'placa', w: placaW };
  const cols = [E.frigo && { t: 'col-frigo', w: 0.6 }, E.horno === 'columna' && { t: 'col-horno', w: 0.6 }, E.nicho && { t: 'col-nicho', w: 0.6 }].filter(Boolean);
  switch (E.forma) {
    case 'L': return [
      { pared: 'A', s0: 0, len: W, bi: true, seq: [F, pl, F, ...cols], altos: [0, W], rev: [0, W] },
      { pared: 'B', s0: D - E.b, len: E.b - ESQ, libreIni: true, seq: [F, fr, lv, F], ventana: true, altos: [D - E.b, D - FA - 0.02], rev: [D - E.b, D] }];
    case 'U': return [
      { pared: 'A', s0: 0, len: W, bi: true, bf: true, seq: [F, fr, lv, F], ventana: true, altos: [0, W], rev: [0, W] },
      { pared: 'B', s0: D - E.b, len: E.b - ESQ, libreIni: true, seq: [F, pl, F], altos: [D - E.b, D - FA - 0.02], rev: [D - E.b, D] },
      { pared: 'C', s0: ESQ, len: E.c - ESQ, libreFin: true, seq: [F, ...cols], altos: [FA + 0.02, E.c], rev: [0, E.c] }];
    case 'paralela': return [
      { pared: 'B', s0: D - E.a, len: E.a, libreIni: true, seq: [F, pl, F, fr, lv, F], altos: [D - E.a, D], rev: [D - E.a, D], etq: E.a },
      { pared: 'C', s0: 0, len: E.b, libreFin: true, seq: [...cols, F], altos: [0, E.b], rev: [0, E.b], etq: E.b }];
    case 'isla': return [
      { pared: 'A', s0: 0, len: W, seq: [...cols, F, fr, lv, F, pl, F], ventana: true, altos: [0, W], rev: [0, W] }];
    default: return [
      { pared: 'A', s0: 0, len: W, seq: [...cols, F, fr, lv, F, pl, F], ventana: true, altos: [0, W], rev: [0, W] }];
  }
}
function trocear(f) {
  if (f < 0.01) return [];
  if (f < 0.15) return [{ t: 'relleno', w: f }];
  if (f < 0.3) return [{ t: 'puerta', w: f }];
  const n = Math.max(1, Math.round(f / 0.6)), w = f / n;
  return Array.from({ length: n }, () => ({ t: 'cajonero', w }));
}
function resolver(r) {
  const disp = r.len - (r.bi ? ESQ : 0) - (r.bf ? ESQ : 0);
  const seq = r.seq.filter(Boolean);
  const fijo = () => seq.reduce((a, x) => a + (x.t === 'fill' ? 0 : x.w), 0);
  for (const t of ['lavavajillas', 'col-nicho', 'col-horno', 'col-frigo', 'placa', 'fregadero']) {
    if (fijo() <= disp + 1e-6) break;
    const i = seq.findIndex(x => x.t === t); if (i >= 0) { seq.splice(i, 1); quitados.add(t); }
  }
  const nf = seq.filter(x => x.t === 'fill').length, libre = Math.max(0, disp - fijo());
  const items = []; let s = r.s0;
  if (r.bi) { items.push({ t: 'ciego', s, w: ESQ }); s += ESQ; }
  for (const x of seq) {
    if (x.t === 'fill') { for (const m of trocear(nf ? libre / nf : 0)) { items.push({ ...m, s }); s += m.w; } }
    else { items.push({ ...x, s }); s += x.w; }
  }
  if (r.bf) items.push({ t: 'ciego', s, w: ESQ });
  r.items = items;
}

/* ---------------- Dibujo de muebles ---------------- */
function tirador(g, fx, wd, yb, top, zf, clase, lado, esAlto) {
  if (E.tirador === 'gola') return;
  if (E.tirador === 'unero') { caja(g, fx + G, esAlto ? yb + G : top - G - 0.012, zf, wd - 2 * G, 0.012, 0.002, M.sombra, false); return; }
  if (clase === 'cajon') {
    const L = Math.min(0.4, Math.max(0.12, wd * 0.45)), cx = fx + wd / 2, y = top - 0.05;
    caja(g, cx - L / 2, y - 0.006, zf + 0.022, L, 0.012, 0.012, M.tir);
    caja(g, cx - L / 2 + 0.012, y - 0.004, zf, 0.008, 0.008, 0.024, M.tir); caja(g, cx + L / 2 - 0.02, y - 0.004, zf, 0.008, 0.008, 0.024, M.tir);
  } else {
    const x = lado === 'der' ? fx + wd - 0.055 : fx + 0.043, L = 0.2, y = esAlto ? yb + 0.04 : top - 0.04 - L;
    caja(g, x, y, zf + 0.022, 0.012, L, 0.012, M.tir);
    caja(g, x + 0.002, y + 0.012, zf, 0.008, 0.008, 0.024, M.tir); caja(g, x + 0.002, y + L - 0.02, zf, 0.008, 0.008, 0.024, M.tir);
  }
}
function fila(g, x, w, yb, yt, clase, n = 1, matF = M.frente, z0 = FB, esAlto = false, conGola = true) {
  let top = yt;
  if (E.tirador === 'gola' && conGola && clase !== 'liso' && !esAlto) { caja(g, x + 0.0005, yt - 0.035, z0 + 0.001, w - 0.001, 0.035, 0.014, M.gola, false); top = yt - 0.035; }
  const wd = w / n;
  for (let i = 0; i < n; i++) {
    const fx = x + i * wd;
    caja(g, fx + G, yb + G, z0, wd - 2 * G, top - yb - 2 * G, 0.02, matF(wd, top - yb));
    if (clase !== 'liso') tirador(g, fx, wd, yb, top, z0 + 0.02, clase, n === 1 ? 'der' : (i === 0 ? 'der' : 'izq'), esAlto);
  }
}
function aparato(g, x, w, yb, yt, tipo) {
  const z0 = FB;
  caja(g, x + 0.008, yb + 0.004, z0, w - 0.016, yt - yb - 0.008, 0.02, M.cristal);
  if (tipo === 'horno') {
    caja(g, x + 0.008, yt - 0.075, z0 + 0.02, w - 0.016, 0.065, 0.004, M.acero);
    caja(g, x + 0.07, yt - 0.11, z0 + 0.04, w - 0.14, 0.014, 0.014, M.acero);
    caja(g, x + 0.07, yt - 0.108, z0 + 0.02, 0.012, 0.01, 0.024, M.acero); caja(g, x + w - 0.082, yt - 0.108, z0 + 0.02, 0.012, 0.01, 0.024, M.acero);
  } else {
    caja(g, x + w - 0.13, yb + 0.012, z0 + 0.02, 0.12, yt - yb - 0.024, 0.004, M.acero);
  }
}
function zocalo(g, x, w) { caja(g, x, 0, 0.06, w, ZOC, FB - 0.08, M.zocalo(w), false); }
function cuerpoBajo(g, x, w) { caja(g, x + 0.001, ZOC, 0.01, w - 0.002, CARC - ZOC, FB - 0.01, M.carcasa); zocalo(g, x, w); }
function grifo(g, cx, t) {
  cilindro(g, cx, TOPE, t, 0.024, 0.06, M.grifo);
  const curva = new THREE.CatmullRomCurve3([[0, 0.05, 0], [0, 0.24, 0], [0, 0.32, 0.06], [0, 0.3, 0.15], [0, 0.24, 0.18]].map(([a, b, c]) => new THREE.Vector3(cx + a, TOPE + b, t + c)));
  const me = new THREE.Mesh(new THREE.TubeGeometry(curva, 28, 0.012, 10), M.grifo); me.castShadow = true; g.add(me);
  caja(g, cx + 0.02, TOPE + 0.07, t - 0.006, 0.07, 0.012, 0.012, M.grifo);
}
function dibujarBase(g, it) {
  const { s: x, w, t } = it;
  if (t.startsWith('col')) return columna(g, it);
  if (t === 'relleno') { zocalo(g, x, w); caja(g, x + G, ZOC, FB, w - 2 * G, CARC - ZOC - G, 0.02, M.frente(w, CARC - ZOC)); return; }
  cuerpoBajo(g, x, w);
  const H = CARC - ZOC;
  if (t === 'ciego') { fila(g, x, w, ZOC, CARC, 'liso'); return; }
  if (t === 'cajonero') { const a = ZOC + H * 0.4, b = ZOC + H * 0.78; fila(g, x, w, ZOC, a, 'cajon'); fila(g, x, w, a, b, 'cajon'); fila(g, x, w, b, CARC, 'cajon'); return; }
  if (t === 'puerta') { fila(g, x, w, ZOC, CARC, 'puerta', w > 0.65 ? 2 : 1); return; }
  if (t === 'lavavajillas') { fila(g, x, w, ZOC, CARC, 'cajon'); return; }
  if (t === 'fregadero') {
    fila(g, x, w, ZOC, CARC, 'puerta', 2);
    const bw = Math.min(0.68, w - 0.12), cx = x + w / 2;
    caja(g, cx - bw / 2, TOPE, 0.1, bw, 0.0015, 0.4, M.seno, false);
    cilindro(g, cx, TOPE, 0.42, 0.03, 0.002, M.acero);
    grifo(g, cx, 0.06);
    return;
  }
  if (t === 'placa') {
    if (hornoBajo) { const ho = Math.min(0.6, w); const hx = x + (w - ho) / 2; fila(g, x, w, CARC - 0.17, CARC, 'cajon'); aparato(g, hx, ho, ZOC + 0.01, CARC - 0.17 - 0.01, 'horno'); if (w - ho > 0.01) { caja(g, x + G, ZOC, FB, hx - x - 2 * G, CARC - 0.17 - ZOC, 0.02, M.frente(0.1, 0.6)); caja(g, hx + ho + G, ZOC, FB, x + w - hx - ho - 2 * G, CARC - 0.17 - ZOC, 0.02, M.frente(0.1, 0.6)); } }
    else { const a = ZOC + H * 0.4; fila(g, x, w, ZOC, a, 'cajon'); fila(g, x, w, a, CARC, 'cajon'); }
    const pw = w - 0.04;
    const placa = new THREE.Mesh(geoCaja, mat('placa' + w, () => std({ map: tex(lienzoPlaca(pw)), roughness: 0.12, metalness: 0.2 })));
    placa.scale.set(pw, 0.006, 0.52); placa.position.set(x + w / 2, TOPE + 0.003, 0.06 + 0.26); g.add(placa);
  }
}
function columna(g, it) {
  const { s: x, w, t } = it;
  caja(g, x + 0.001, ZOC, 0.01, w - 0.002, COL - ZOC, FB - 0.01, M.carcasa);
  zocalo(g, x, w);
  if (t === 'col-frigo') { fila(g, x, w, ZOC, 0.87, 'puerta'); fila(g, x, w, 0.87, COL, 'puerta', 1, M.frente, FB, false, false); }
  if (t === 'col-horno') {
    fila(g, x, w, ZOC, 0.485, 'cajon'); fila(g, x, w, 0.485, 0.87, 'cajon');
    aparato(g, x, w, 0.87, 1.47, 'horno'); aparato(g, x, w, 1.47, 1.85, 'micro');
    fila(g, x, w, 1.85, COL, 'puerta', 1, M.frente, FB, true, false);
  }
  if (t === 'col-nicho') {
    fila(g, x, w, ZOC, 0.87, 'puerta');
    const r0 = 0.87, r1 = 1.75, rb = (a, b) => roble(a, b);
    caja(g, x + 0.018, r0, 0.012, w - 0.036, r1 - r0, 0.012, rb(w, r1 - r0));
    caja(g, x, r0, 0.01, 0.018, r1 - r0, FB + 0.01, rb(0.6, 0.9)); caja(g, x + w - 0.018, r0, 0.01, 0.018, r1 - r0, FB + 0.01, rb(0.6, 0.9));
    caja(g, x, r0, 0.01, w, 0.02, FB + 0.01, roble(w, 0.6, true)); caja(g, x, r1 - 0.02, 0.01, w, 0.02, FB + 0.01, roble(w, 0.6, true));
    caja(g, x + 0.018, 1.3, 0.02, w - 0.036, 0.02, FB - 0.02, roble(w, 0.6, true));
    caja(g, x + 0.03, r1 - 0.028, 0.3, w - 0.06, 0.006, 0.02, M.led, false);
    cilindro(g, x + 0.17, 0.89, 0.3, 0.05, 0.14, M.ceramica); cilindro(g, x + 0.33, 0.89, 0.3, 0.045, 0.1, M.ceramica);
    cilindro(g, x + 0.2, 1.32, 0.28, 0.035, 0.16, M.vidrioTarro); cilindro(g, x + 0.32, 1.32, 0.28, 0.035, 0.12, M.vidrioTarro); cilindro(g, x + 0.44, 1.32, 0.28, 0.035, 0.18, M.vidrioTarro);
    fila(g, x, w, r1, COL, 'puerta', 1, M.frente, FB, true, false);
  }
}
function altoModulo(g, x, w, y0 = UP0) {
  caja(g, x + 0.001, y0, 0.01, w - 0.002, UP1 - y0, FA - 0.01, M.carcasa);
  fila(g, x, w, y0, UP1, 'puerta', w > 0.65 ? 2 : 1, M.altos, FA, true);
}
function restar([a, b], bloq) {
  let segs = [[a, b]];
  for (const [p, q] of bloq) segs = segs.flatMap(([x, y]) => (q <= x || p >= y) ? [[x, y]] : [[x, Math.min(p, y)], [Math.max(q, x), y]].filter(([m, n]) => n - m > 0.001));
  return segs.filter(([m, n]) => n - m > 0.04);
}
const luces = [];
function led(g, a, b, y, t) {
  caja(g, a + 0.01, y - 0.007, t, b - a - 0.02, 0.006, 0.016, M.led, false);
  const l = new THREE.RectAreaLight(0xffe3bd, 9, b - a, 0.06);
  l.position.set((a + b) / 2, y - 0.012, t + 0.04); l.rotation.x = -Math.PI / 2; g.add(l); luces.push(l);
}
function campana(g, cx, wh, conAltos) {
  if (E.campana === 'integrada') {
    if (conAltos && E.altos !== 'estante') {
      caja(g, cx - wh / 2 + 0.002, UP0, 0.01, wh - 0.004, UP1 - UP0, FA - 0.01, M.carcasa);
      caja(g, cx - wh / 2 + 0.006, UP0, 0.02, wh - 0.012, 0.1, FA - 0.01, M.acero);
      fila(g, cx - wh / 2, wh, UP0 + 0.1, UP1, 'puerta', wh > 0.65 ? 2 : 1, M.altos, FA, true);
    } else {
      caja(g, cx - wh / 2, 1.58, 0, wh, 0.07, 0.5, M.acero); caja(g, cx - 0.15, 1.65, 0, 0.3, PARED - 1.65, 0.26, M.acero);
    }
    return;
  }
  const m = E.campana === 'roble' ? roble(wh, 0.8) : M.frente(wh, 0.8);
  const me = new THREE.Mesh(tronco(wh, 0.52, wh * 0.62, 0.32, UP1 - 1.5), m);
  me.position.set(cx, 1.5, 0); me.castShadow = true; me.receiveShadow = true; g.add(me);
  caja(g, cx - wh / 2 + 0.03, 1.495, 0.03, wh - 0.06, 0.006, 0.45, M.cristal, false);
}
function estantes(g, a, b) {
  for (const y of [1.5, 1.9]) caja(g, a, y, 0, b - a, 0.04, 0.26, roble(b - a, 0.26, true));
  const r = azar(Math.round(a * 100) + 3);
  for (let x = a + 0.12; x < b - 0.12; x += 0.22 + r() * 0.25) {
    const k = r();
    if (k < 0.35) cilindro(g, x, 1.94, 0.13, 0.05, 0.08 + r() * 0.06, M.ceramica);
    else if (k < 0.7) cilindro(g, x, 1.94, 0.13, 0.04, 0.12 + r() * 0.08, M.vidrioTarro);
    else { cilindro(g, x, 1.54, 0.12, 0.07, 0.02, M.ceramica); cilindro(g, x, 1.56, 0.12, 0.07, 0.02, M.ceramica); }
  }
}
function panel(g, s1, s2, y1, y2, hueco) {
  const piezas = hueco ? [[s1, s2, y1, hueco[2]], [s1, s2, hueco[3], y2], [s1, hueco[0], hueco[2], hueco[3]], [hueco[1], s2, hueco[2], hueco[3]]] : [[s1, s2, y1, y2]];
  for (const [a, b, c, d] of piezas) if (b - a > 0.01 && d - c > 0.01) caja(g, a, c, 0, b - a, d - c, 0.008, matRevest(b - a, d - c), false);
}
function ventana(g, cx) {
  const w = 1.0, y0 = 1.02, y1 = 2.15, x0 = cx - w / 2;
  caja(g, x0 + 0.04, y0 + 0.04, 0.0015, w - 0.08, y1 - y0 - 0.08, 0.002, M.cielo, false);
  caja(g, x0, y0, 0, 0.045, y1 - y0, 0.05, M.marco); caja(g, x0 + w - 0.045, y0, 0, 0.045, y1 - y0, 0.05, M.marco);
  caja(g, x0, y1 - 0.045, 0, w, 0.045, 0.05, M.marco); caja(g, x0, y0, 0, w, 0.045, 0.06, M.marco);
  caja(g, cx - 0.02, y0, 0, 0.04, y1 - y0, 0.045, M.marco);
  return [x0 - 0.03, x0 + w + 0.03, y0 - 0.01, y1 + 0.01];
}
function dibujarRun(r) {
  const g = marco(r.pared, raiz);
  const gp = paredes[r.pared].local;
  for (const it of r.items) dibujarBase(g, it);
  // encimeras (cortadas en las columnas)
  let seg = null; const segs = [];
  for (const it of r.items) { if (it.t.startsWith('col')) { if (seg) segs.push(seg); seg = null; } else if (!seg) seg = [it.s, it.s + it.w]; else seg[1] = it.s + it.w; }
  if (seg) segs.push(seg);
  // costados en los extremos que no tocan pared, del color de los frentes
  const ini = r.items[0], fin = r.items[r.items.length - 1];
  if (r.libreIni && ini) { const h = ini.t.startsWith('col') ? COL : CARC; caja(g, ini.s - 0.02, 0, 0.005, 0.02, h, FB + 0.015, M.frente(0.6, h)); if (segs[0] && Math.abs(segs[0][0] - ini.s) < 1e-6) segs[0][0] -= 0.02; }
  if (r.libreFin && fin) { const h = fin.t.startsWith('col') ? COL : CARC, e = fin.s + fin.w; caja(g, e, 0, 0.005, 0.02, h, FB + 0.015, M.frente(0.6, h)); const u = segs[segs.length - 1]; if (u && Math.abs(u[1] - e) < 1e-6) u[1] += 0.02; }
  for (const [a, b] of segs) caja(g, a, CARC, 0, b - a, ENC, FE, matEncimera(b - a, FE));
  r.encimera = segs.reduce((m, [a, b]) => m + b - a, 0);
  // ventana sobre el fregadero
  const frg = r.items.find(i => i.t === 'fregadero');
  let hueco = null, bloq = r.items.filter(i => i.t.startsWith('col')).map(i => [i.s - 0.002, i.s + i.w + 0.002]);
  if (r.ventana && frg) { const cx = frg.s + frg.w / 2; hueco = ventana(gp, cx); bloq.push([cx - 0.56, cx + 0.56]); }
  const pl = r.items.find(i => i.t === 'placa');
  const conAltos = ['igual', 'roble', 'blanco'].includes(E.altos);
  if (pl) {
    const cx = pl.s + pl.w / 2, wh = Math.min(Math.max(pl.w + (E.campana === 'integrada' ? 0 : 0.2), 0.6), 1.0);
    campana(g, cx, wh, conAltos); if (E.altos !== 'no' || E.campana !== 'integrada') bloq.push([cx - wh / 2, cx + wh / 2]);
    r.campana = true;
  }
  // altos, estantes y luz
  r.altos = 0;
  if (E.altos !== 'no') {
    for (const [a, b] of restar(r.altos_r, bloq)) {
      if (E.altos === 'estante') { estantes(g, a, b); if (E.led) led(g, a, b, 1.5, 0.12); continue; }
      const L = b - a;
      if (L < 0.25) continue;
      const n = Math.max(1, Math.round(L / 0.6)), w = L / n;
      for (let i = 0; i < n; i++) altoModulo(g, a + i * w, w);
      r.altos += n;
      if (E.led) led(g, a, b, UP0, 0.22);
    }
  }
  // revestimiento de la pared
  if (E.revest !== 'pintura') {
    const [s1, s2] = r.rev, y2 = E.revest === 'forrada' ? PARED : (E.altos === 'no' ? 1.5 : UP0 + 0.02);
    panel(gp, s1, s2, TOPE, y2, hueco && hueco[2] < y2 ? [hueco[0], hueco[1], hueco[2], Math.min(hueco[3], y2)] : null);
  }
}
function dibujarIsla() {
  const { W } = medidas, L = E.isla, zB = ESQ + 1.1 + FB + 0.02;
  const g = new THREE.Group(); g.position.set(W / 2 + L / 2, 0, zB); g.rotation.y = Math.PI; raiz.add(g);
  const items = []; let s = 0; for (const m of trocear(L)) { items.push({ ...m, s }); s += m.w; }
  for (const it of items) dibujarBase(g, it);
  caja(g, 0, ZOC, -0.02, L, CARC - ZOC, 0.03, M.frente(L, 0.77));
  caja(g, -0.02, 0, 0.0, 0.02, CARC, FB + 0.02, M.frente(0.6, 0.87)); caja(g, L, 0, 0.0, 0.02, CARC, FB + 0.02, M.frente(0.6, 0.87));
  caja(g, -0.03, CARC, -0.05, L + 0.06, ENC, FE + 0.05, matEncimera(L, FE));
  let enc = L;
  if (E.barra) {
    if (E.barraRoble) caja(g, -0.03, CARC, -0.36, L + 0.06, 0.04, 0.31, roble(L, 0.31, true));
    else caja(g, -0.03, CARC, -0.36, L + 0.06, ENC, 0.31, matEncimera(L, 0.31));
    const n = Math.max(2, Math.floor(L / 0.58));
    for (let i = 0; i < n; i++) taburete(g, (i + 0.5) * L / n, -0.6);
  }
  // lámparas colgantes
  const n = L > 1.6 ? 2 : 1;
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * L / n;
    cilindro(g, x, 1.78, 0.25, 0.003, PARED - 1.78, M.gola, 6);
    const pant = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.14, 0.16, 28, 1, true), mat('pantalla', () => std({ color: '#1f1f20', roughness: 0.5, metalness: 0.3, side: THREE.DoubleSide })));
    pant.position.set(x, 1.7, 0.25); pant.castShadow = true; g.add(pant);
    const bombilla = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 10), mat('bombilla', () => new THREE.MeshBasicMaterial({ color: '#ffe7c2' }))); bombilla.position.set(x, 1.64, 0.25); g.add(bombilla);
  }
  return { enc, taburetes: E.barra ? Math.max(2, Math.floor(L / 0.58)) : 0 };
}
function taburete(g, x, t) {
  const y = 0.64; cilindro(g, x, y, t, 0.17, 0.05, M.taburete, 28);
  for (const [dx, dz] of [[0.1, 0.1], [-0.1, 0.1], [0.1, -0.1], [-0.1, -0.1]]) cilindro(g, x + dx, 0, t + dz, 0.011, y, M.gola, 8);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.008, 6, 24), M.gola); aro.rotation.x = Math.PI / 2; aro.position.set(x, 0.24, t); g.add(aro);
}
function etiqueta(texto) {
  const [c, x] = lienzo(256, 72);
  x.fillStyle = 'rgba(255,255,255,.94)'; x.beginPath(); x.roundRect(4, 8, 248, 56, 28); x.fill();
  x.strokeStyle = 'rgba(0,0,0,.12)'; x.lineWidth = 2; x.stroke();
  x.fillStyle = '#1f1e1c'; x.font = '600 30px Archivo, system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(texto, 128, 37);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(c), depthTest: false, transparent: true }));
  sp.scale.set(0.62, 0.175, 1); sp.renderOrder = 10; return sp;
}

/* ---------------- Construcción completa ---------------- */
let datos = {};
function limpiar() {
  raiz.traverse(o => { if (o.geometry && o.geometry !== geoCaja) o.geometry.dispose(); if (o.isSprite) { o.material.map.dispose(); o.material.dispose(); } });
  scene.remove(raiz); raiz = new THREE.Group(); scene.add(raiz);
  luces.length = 0; etiquetas.length = 0;
}
function construir() {
  if (!renderer) { datos = calcularSinDibujo(); pintarResumen(); return; }
  limpiar();
  medidas = dimensiones();
  const { W, D } = medidas;
  quitados = new Set(); avisos = [];
  prepararMateriales();
  // suelo tipo maqueta
  const suelo = E.suelo === 'roble' ? conTex('tarima', T.tarima, W + 0.2, D + 0.2, 1.2, { roughness: 0.55 }) : E.suelo === 'gris' ? conTex('baldosa', T.baldosa, W + 0.2, D + 0.2, 1.2, { roughness: 0.35 }) : conTex('micro', T.micro, W + 0.2, D + 0.2, 2, { roughness: 0.6 });
  const base = new THREE.Mesh(geoCaja, [M.blancoMaqueta, M.blancoMaqueta, suelo, M.blancoMaqueta, M.blancoMaqueta, M.blancoMaqueta]);
  base.scale.set(W + 0.2, 0.12, D + 0.2); base.position.set(W / 2, -0.06, D / 2); base.receiveShadow = true; raiz.add(base);
  // paredes
  for (const [k, n, c, len, ext] of [['A', [0, 0, 1], [W / 2, 0], W, true], ['B', [1, 0, 0], [0, D / 2], D, false], ['C', [-1, 0, 0], [W, D / 2], D, false], ['F', [0, 0, -1], [W / 2, D], W, true]]) {
    const grp = new THREE.Group(); raiz.add(grp);
    const local = marco(k, grp);
    caja(local, ext ? -0.1 : 0, 0, -0.1, len + (ext ? 0.2 : 0), PARED, 0.1, M.pared);
    const viejo = paredes[k];
    paredes[k] = { grp, local, n: new THREE.Vector3(...n), c: new THREE.Vector3(c[0], 1.3, c[1]), esc: viejo ? viejo.esc : 1 };
    grp.scale.y = paredes[k].esc;
  }
  // muebles
  const runs = planificar();
  for (const r of runs) { r.altos_r = r.altos; resolver(r); }
  hornoBajo = E.horno === 'placa' || quitados.has('col-horno');
  for (const r of runs) dibujarRun(r);
  let isla = null; if (E.forma === 'isla') isla = dibujarIsla();
  if (E.forma === 'paralela') ventana(paredes.A.local, W / 2);
  // detalle: planta en la encimera del primer tramo
  const r0 = runs[0], ultimo = r0.items[r0.items.length - 1];
  if (ultimo && !ultimo.t.startsWith('col') && ultimo.t !== 'placa') { const g = marco(r0.pared, raiz); const x = ultimo.s + ultimo.w - 0.18; cilindro(g, x, TOPE, 0.3, 0.07, 0.14, M.ceramica); const p = new THREE.Mesh(new THREE.IcosahedronGeometry(0.12, 1), M.planta); p.position.set(x, TOPE + 0.24, 0.3); p.scale.y = 1.15; p.castShadow = true; g.add(p); }
  // etiquetas de medidas
  const lab = { A: E.a, B: E.b, C: E.c };
  for (const r of runs) {
    const sp = etiqueta(num(r.etq ?? lab[r.pared]) + ' m');
    const [s1, s2] = r.rev, gl = marco(r.pared, raiz);
    gl.add(sp); sp.position.set((s1 + s2) / 2, PARED + 0.2, -0.05);
    etiquetas.push({ sp, pared: r.pared });
  }
  // sol y cámara
  const sol = scene.userData.sol; sol.position.set(W / 2 - 3, 7, D + 5); sol.target.position.set(W / 2, 0, D / 2);
  objetivo.set(W / 2, 0.95, D * 0.44);
  radioEscena = 0.5 * Math.hypot(W + 0.4, D + 0.4, PARED);
  // datos para el resumen
  const cuenta = t => runs.reduce((m, r) => m + r.items.filter(i => i.t === t).length, 0);
  const bajos = runs.reduce((m, r) => m + r.items.filter(i => !i.t.startsWith('col') && i.t !== 'relleno' && i.t !== 'ciego').length, 0) + (isla ? trocear(E.isla).filter(i => i.t !== 'relleno').length : 0);
  datos = { runs, bajos, altos: runs.reduce((m, r) => m + r.altos, 0), columnas: runs.reduce((m, r) => m + r.items.filter(i => i.t.startsWith('col')).length, 0), encimera: runs.reduce((m, r) => m + r.encimera, 0) + (isla ? isla.enc : 0), isla, tiene: t => cuenta(t) > 0 };
  const AV = { lavavajillas: 'No cabe el lavavajillas: alarga la pared.', 'col-nicho': 'No cabe el hueco de roble en columna.', 'col-horno': 'No cabe la columna del horno: lo ponemos debajo de la placa.', 'col-frigo': 'No cabe la columna del frigorífico.', placa: 'No cabe la placa: alarga la pared.', fregadero: 'No cabe el fregadero: alarga la pared.' };
  avisos = [...quitados].map(q => AV[q]);
  $('#avisos').innerHTML = avisos.map(a => `<li>${a}</li>`).join('');
  $('#medidas').textContent = textoForma();
  pintarResumen();
}
function calcularSinDibujo() { return { runs: [], bajos: 0, altos: 0, columnas: 0, encimera: 0, isla: E.forma === 'isla' ? { taburetes: 0 } : null, tiene: () => false }; }
function textoForma() {
  const f = { lineal: `Lineal de ${num(E.a)} m`, L: `En L: ${num(E.a)} m y ${num(E.b)} m`, U: `En U: ${num(E.b)} m, ${num(E.a)} m y ${num(E.c)} m`, paralela: `En paralelo: ${num(E.a)} m y ${num(E.b)} m`, isla: `Lineal de ${num(E.a)} m con isla de ${num(E.isla)} m` }[E.forma];
  return f;
}

/* ---------------- Bucle ---------------- */
const tmp = new THREE.Vector3(), reloj = new THREE.Clock();
function encuadrar(inmediato) {
  const vf = THREE.MathUtils.degToRad(camera.fov), hf = 2 * Math.atan(Math.tan(vf / 2) * camera.aspect);
  const dist = radioEscena / Math.sin(Math.min(vf, hf) / 2) * (movil ? 0.74 : 0.8);
  controls.maxDistance = dist * 1.8;
  if (inmediato) {
    controls.target.copy(objetivo);
    camera.position.copy(objetivo).add(new THREE.Vector3().setFromSphericalCoords(dist, 0.98, ['U', 'paralela'].includes(E.forma) ? 0.0 : 0.5));
  } else {
    const off = camera.position.clone().sub(controls.target); off.setLength(dist);
    camera.userData.dest = { target: objetivo.clone(), off };
  }
}
function vista(tipo) {
  const vf = THREE.MathUtils.degToRad(camera.fov), hf = 2 * Math.atan(Math.tan(vf / 2) * camera.aspect);
  const dist = radioEscena / Math.sin(Math.min(vf, hf) / 2) * (movil ? 0.74 : 0.8);
  const off = tipo === 'arriba' ? new THREE.Vector3().setFromSphericalCoords(dist * 1.02, 0.14, 0.0) : new THREE.Vector3().setFromSphericalCoords(dist, 1.12, 0.0);
  camera.userData.dest = { target: objetivo.clone(), off };
  controls.autoRotate = false; clearTimeout(reanudar);
  if (girar) reanudar = setTimeout(() => { controls.autoRotate = girar; }, 5000);
}
function redimensionar() {
  const w = contenedor.clientWidth, h = contenedor.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
function bucle() {
  requestAnimationFrame(bucle);
  const d = camera.userData.dest;
  if (d) {
    controls.target.lerp(d.target, 0.12);
    tmp.copy(controls.target).add(d.off); camera.position.lerp(tmp, 0.12);
    if (camera.position.distanceTo(tmp) < 0.01) camera.userData.dest = null;
  }
  controls.update(Math.min(reloj.getDelta(), 0.1));
  for (const k in paredes) {
    const p = paredes[k]; tmp.copy(camera.position).sub(p.c);
    const fuera = tmp.dot(p.n) < 0.05;
    p.esc += ((fuera ? 0.03 : 1) - p.esc) * 0.18; p.grp.scale.y = p.esc;
  }
  for (const e of etiquetas) e.sp.position.y = PARED * paredes[e.pared].esc + 0.2;
  renderer.render(scene, camera);
}

/* ---------------- Panel ---------------- */
const PEST = [['ideas', 'Ideas'], ['forma', 'Forma y medidas'], ['muebles', 'Muebles'], ['encimera', 'Encimera'], ['electro', 'Electrodomésticos'], ['pared', 'Pared y suelo'], ['resumen', 'Resumen']];
let pestana = 'ideas';
const ICONOS = {
  lineal: '<rect x="4" y="6" width="34" height="7" />',
  L: '<path d="M4 6h34v7H11v15H4z"/>',
  U: '<path d="M4 6h34v22h-7V13H11v15H4z"/>',
  paralela: '<rect x="4" y="5" width="34" height="7"/><rect x="4" y="22" width="34" height="7"/>',
  isla: '<rect x="4" y="5" width="34" height="7"/><rect x="12" y="20" width="18" height="8"/>',
};
const muestra = {
  frente: k => { const f = FRENTES.find(x => x[0] === k); return f[2] ? `background:${f[2]}` : `background-image:url(${T.maderaV.toDataURL('image/jpeg', 0.7)})`; },
  encimera: k => k === 'solid' ? 'background:#f4f3ef' : `background-image:url(${({ marmol: T.marmol, piedra: T.piedra, negro: T.negro, roble: T.maderaH })[k].toDataURL('image/jpeg', 0.7)});background-size:${k === 'piedra' ? '120%' : '260%'}`,
  pintura: k => `background:${PINTURAS.find(p => p[0] === k)[2]}`,
  suelo: k => `background-image:url(${({ roble: T.tarima, gris: T.baldosa, micro: T.micro })[k].toDataURL('image/jpeg', 0.7)})`,
};
const cacheMuestras = {};
const estiloMuestra = (tipo, k) => cacheMuestras[tipo + k] || (cacheMuestras[tipo + k] = muestra[tipo](k));
function grupoOpciones(k, titulo, lista) { return `<div class="grupo"><h3>${titulo}</h3><div class="opciones">${lista.map(([v, t]) => `<button data-k="${k}" data-v="${v}" class="${E[k] === v ? 'activo' : ''}">${t}</button>`).join('')}</div></div>`; }
function grupoMuestras(k, titulo, lista, tipo = k) { return `<div class="grupo"><h3>${titulo}</h3><div class="muestras">${lista.map(([v, t]) => `<button data-k="${k}" data-v="${v}" class="${E[k] === v ? 'activo' : ''}"><span class="m" style="${estiloMuestra(tipo, v)}"></span>${t}</button>`).join('')}</div></div>`; }
function grupoRango(k, titulo, min, max, nota = '') { return `<div class="grupo"><h3>${titulo}<output id="o-${k}">${num(E[k])} m</output></h3><input class="rango" type="range" data-k="${k}" min="${min}" max="${max}" step="0.05" value="${E[k]}"><div class="rango-lim"><span>${num(min, 1)} m</span><span>${num(max, 1)} m</span></div>${nota ? `<p class="nota">${nota}</p>` : ''}</div>`; }
function interruptor(k, texto) { return `<label class="interruptor">${texto}<input type="checkbox" data-k="${k}" ${E[k] ? 'checked' : ''}></label>`; }
function seccion(id) {
  switch (id) {
    case 'ideas': return `<p class="intro">Empieza por una de nuestras cocinas y cámbiale lo que quieras.</p><div class="ideas">${Object.entries(IDEAS).map(([k, i]) => `<button class="idea ${ideaActiva === k ? 'activo' : ''}" data-idea="${k}"><img src="img/${i.img}-s.webp" alt=""><span><b>${i.n}</b><span>${i.f}</span><em>Cargar esta cocina</em></span></button>`).join('')}</div>`;
    case 'forma': return `<div class="grupo"><h3>Forma de la cocina</h3><div class="formas">${FORMAS.map(([v, t]) => `<button data-k="forma" data-v="${v}" class="${E.forma === v ? 'activo' : ''}"><svg viewBox="0 0 42 34" fill="#cbb79f" stroke="#6f4825" stroke-width="1.2">${ICONOS[v]}</svg>${t}</button>`).join('')}</div></div>`
      + grupoRango('a', 'Pared principal', 2.4, 6, 'La pared del fondo, de esquina a esquina.')
      + (['L', 'U'].includes(E.forma) ? grupoRango('b', 'Pared izquierda', 1.6, 4.0) : '')
      + (E.forma === 'U' ? grupoRango('c', 'Pared derecha', 1.6, 4.0) : '')
      + (E.forma === 'paralela' ? grupoRango('b', 'Pared de enfrente', 1.2, 6.0, 'Las dos paredes de un pasillo, una frente a otra.') : '')
      + (E.forma === 'isla' ? grupoRango('isla', 'Largo de la isla', 1.2, 3.0) + `<div class="grupo">${interruptor('barra', 'Barra con taburetes')}</div>` : '');
    case 'muebles': return grupoMuestras('frente', 'Frentes', FRENTES.map(f => [f[0], f[1]]))
      + grupoOpciones('altos', 'Muebles altos', ALTOS) + grupoOpciones('tirador', 'Tiradores', TIRADORES)
      + `<div class="grupo">${interruptor('nicho', 'Hueco de roble iluminado en las columnas')}</div>`;
    case 'encimera': return grupoMuestras('encimera', 'Encimera', ENCIMERAS)
      + (E.forma === 'isla' && E.barra ? `<div class="grupo">${interruptor('barraRoble', 'Barra de la isla en madera de roble')}</div>` : '')
      + `<p class="nota">Medimos la encimera en obra y la colocamos con nuestro equipo.</p>`;
    case 'electro': return grupoOpciones('placa', 'Placa', PLACAS) + grupoOpciones('horno', 'Horno', HORNOS)
      + `<div class="grupo">${interruptor('frigo', 'Frigorífico integrado en columna')}${interruptor('lavavajillas', 'Lavavajillas integrado')}</div>`
      + grupoOpciones('campana', 'Campana', CAMPANAS) + grupoOpciones('grifo', 'Grifo', GRIFOS)
      + `<div class="grupo">${interruptor('led', 'Luz LED bajo los muebles altos')}</div>`;
    case 'pared': return grupoOpciones('revest', 'Pared de la cocina', REVEST) + grupoMuestras('pintura', 'Color de la pintura', PINTURAS.map(p => [p[0], p[1]])) + grupoMuestras('suelo', 'Suelo', SUELOS);
    case 'resumen': return `<p class="intro">Esto es lo que le llega a Alicia. Te contesta con el presupuesto y, si quieres, vamos a medir.</p><ul class="resumen">${lineas().map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ul><div class="datos-cliente"><label>Tu nombre<input id="c-nombre" autocomplete="name" value="${cliente.nombre}"></label><label>Tu pueblo<input id="c-pueblo" autocomplete="address-level2" value="${cliente.pueblo}"></label></div>`;
  }
}
const cliente = { nombre: '', pueblo: '' };
function pintarPestanas() { $('#pestanas').innerHTML = PEST.map(([k, t]) => `<button role="tab" data-p="${k}" class="${pestana === k ? 'activo' : ''}" aria-selected="${pestana === k}">${t}</button>`).join(''); }
function pintarSeccion() { $('#contenido').innerHTML = seccion(pestana); }
function pintarResumen() { if (pestana === 'resumen') pintarSeccion(); }
function lineas() {
  const d = datos, el = [];
  el.push(['Forma', textoForma()]);
  el.push(['Frentes', nombre(FRENTES, E.frente) + (E.altos === 'igual' ? '' : ' · altos: ' + nombre(ALTOS, E.altos).toLowerCase())]);
  el.push(['Tiradores', nombre(TIRADORES, E.tirador)]);
  el.push(['Encimera', nombre(ENCIMERAS, E.encimera) + (d.encimera ? ` (${num(d.encimera, 1)} m)` : '')]);
  if (d.isla) el.push(['Isla', `${num(E.isla)} m` + (E.barra ? ` con barra${E.barraRoble ? ' de roble' : ''} y ${d.isla.taburetes} taburetes` : '')]);
  const ele = [`placa de ${nombre(PLACAS, E.placa).toLowerCase()}`, hornoBajo ? 'horno bajo la placa' : 'horno y micro en columna'];
  if (E.frigo && !quitados.has('col-frigo')) ele.push('frigorífico integrado'); if (E.lavavajillas && !quitados.has('lavavajillas')) ele.push('lavavajillas integrado');
  el.push(['Electrodomésticos', ele.join(', ')]);
  el.push(['Campana', nombre(CAMPANAS, E.campana)]);
  el.push(['Grifo', nombre(GRIFOS, E.grifo) + (E.led ? ' · luz LED' : '')]);
  el.push(['Pared', nombre(REVEST, E.revest) + (E.revest !== 'forrada' ? ' · pintada en ' + nombre(PINTURAS, E.pintura).toLowerCase() : '')]);
  el.push(['Suelo', nombre(SUELOS, E.suelo)]);
  if (E.nicho && !quitados.has('col-nicho')) el.push(['Extras', 'Hueco de roble iluminado en columna']);
  el.push(['Módulos', `${d.bajos} bajos, ${d.altos} altos, ${d.columnas} columnas`]);
  return el;
}
function mensaje() {
  const quien = cliente.nombre.trim() ? `Soy ${cliente.nombre.trim()}${cliente.pueblo.trim() ? ', de ' + cliente.pueblo.trim() : ''}. ` : '';
  return `Hola Alicia, he diseñado mi cocina en vuestra web:\n\n${lineas().map(([a, b]) => `- ${a}: ${b}`).join('\n')}\n\n${quien}¿Me podéis preparar un presupuesto?`;
}

let pendiente = false;
function cambiar(k, v, repintar = true) {
  E[k] = v; ideaActiva = null;
    if (!pendiente) { pendiente = true; requestAnimationFrame(() => { pendiente = false; construir(); if (renderer) encuadrar(false); }); }
  if (repintar) pintarSeccion();
}
function cargarIdea(k) {
  Object.assign(E, IDEAS[k].e); ideaActiva = k;
  construir(); if (renderer) encuadrar(false); pintarSeccion();
}

$('#pestanas').addEventListener('click', e => { const b = e.target.closest('button[data-p]'); if (!b) return; pestana = b.dataset.p; pintarPestanas(); pintarSeccion(); $('#contenido').scrollTop = 0; b.scrollIntoView({ inline: 'nearest', block: 'nearest' }); });
$('#contenido').addEventListener('click', e => {
  const i = e.target.closest('[data-idea]'); if (i) return cargarIdea(i.dataset.idea);
  const b = e.target.closest('button[data-k]'); if (b) cambiar(b.dataset.k, b.dataset.v);
});
$('#contenido').addEventListener('input', e => {
  const t = e.target;
  if (t.matches('input[type=range]')) { const v = Math.round(+t.value * 100) / 100; $('#o-' + t.dataset.k).textContent = num(v) + ' m'; cambiar(t.dataset.k, v, false); }
  if (t.id === 'c-nombre') cliente.nombre = t.value;
  if (t.id === 'c-pueblo') cliente.pueblo = t.value;
});
$('#contenido').addEventListener('change', e => { const t = e.target; if (t.matches('input[type=checkbox][data-k]')) cambiar(t.dataset.k, t.checked); });
$('#enviar').addEventListener('click', () => { window.open(`https://wa.me/${WA}?text=${encodeURIComponent(mensaje())}`, '_blank', 'noopener'); });
$('#guardar').addEventListener('click', () => {
  if (!renderer) return;
  renderer.render(scene, camera);
  const a = document.createElement('a'); a.href = renderer.domElement.toDataURL('image/jpeg', 0.92); a.download = 'mi-cocina-harizki.jpg'; a.click();
});
document.querySelectorAll('.vistas button').forEach(b => b.addEventListener('click', () => {
  if (!controls) return;
  if (b.dataset.vista === 'girar') { girar = !girar; b.classList.toggle('activo', girar); controls.autoRotate = girar; return; }
  vista(b.dataset.vista);
}));
if (!girar) $('.vistas [data-vista=girar]').classList.remove('activo');

/* ---------------- Arranque ---------------- */
const ideaHash = (location.hash.match(/idea=(\w+)/) || [])[1];
if (ideaHash && IDEAS[ideaHash]) { Object.assign(E, IDEAS[ideaHash].e); ideaActiva = ideaHash; }
pintarPestanas(); pintarSeccion();
construir();
if (renderer) {
  new ResizeObserver(() => { redimensionar(); }).observe(contenedor);
  redimensionar(); encuadrar(true);
  bucle();
  requestAnimationFrame(() => $('#cargando').classList.add('fuera'));
}
window.__cocina = { E, datos: () => datos, avisos: () => avisos, escena: () => scene, camara: camera, controles: () => controls, renderer };
