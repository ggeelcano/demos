// Portada 3D de Fone Expert: un móvil que gira solo.
// Al bajar: 1) se raja la pantalla, 2) se abre por capas en el taller (pantalla, chasis, placa y batería, tapa),
// 3) entra la pantalla nueva, se cierra y se enciende con el aviso de «listo».
// El avance lo marca el scroll: de 0 (portada) a 3 (reparado).
import * as THREE from 'three';
import { RoomEnvironment } from './vendor/addons/environments/RoomEnvironment.js';

const raiz = document.documentElement;
const pista = document.getElementById('escena');
const fija = pista && pista.querySelector('.escena__fija');
const canvas = document.getElementById('movil3d');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a, b, f) => a + (b - a) * f;
const PASOS = 3;
const W = 7.15, H = 14.7, D = 0.78, R = 1.05; // medidas del móvil (1 unidad = 1 cm)

if (pista && fija && canvas) {
  iniciar().catch(e => { console.warn(e); raiz.classList.remove('con-3d'); });
}

// ---------- Formas ----------
function rrPath(P, w, h, r) {
  const x = w / 2, y = h / 2;
  P.moveTo(-x + r, -y); P.lineTo(x - r, -y); P.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
  P.lineTo(x, y - r); P.absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  P.lineTo(-x + r, y); P.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  P.lineTo(-x, -y + r); P.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  return P;
}
const rr = (w, h, r) => rrPath(new THREE.Shape(), w, h, r);
// placa redondeada de grosor d, de z=0 a z=d
function losa(w, h, r, d, b = 0) {
  const g = new THREE.ExtrudeGeometry(rr(w - 2 * b, h - 2 * b, Math.max(0.01, r - b)), { depth: Math.max(0.002, d - 2 * b), bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelSegments: 4, curveSegments: 28 });
  g.translate(0, 0, b); return g;
}
// plano redondeado con UV de 0 a 1
function plano(w, h, r) {
  const g = new THREE.ShapeGeometry(rr(w, h, r), 28), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return g;
}
function lienzo(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function textura(c, nitidez) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = nitidez; return t; }
function redondo(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

// ---------- Lo que se ve en la pantalla ----------
const SW = 600, SH = Math.round(600 * (H - 0.34) / (W - 0.34)); // proporción de la pantalla
const FUENTE = 'Archivo, "Segoe UI", Roboto, Arial, sans-serif';
function hora() { return new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Madrid' }); }
function fecha() { const s = new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Madrid' }); return s.charAt(0).toUpperCase() + s.slice(1); }

function pintarBloqueo(g, { aviso = false, rota = false, emblema = null } = {}) {
  const w = SW, h = SH;
  const f = g.createLinearGradient(0, 0, w * 0.4, h);
  f.addColorStop(0, '#7a0d14'); f.addColorStop(0.5, '#2a0609'); f.addColorStop(1, '#060203');
  g.fillStyle = f; g.fillRect(0, 0, w, h);
  const halo = (x, y, r, c) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); };
  halo(w * 0.15, h * 0.72, w * 0.9, 'rgba(225,30,40,.45)');
  halo(w * 0.95, h * 0.18, w * 0.7, 'rgba(255,90,80,.22)');
  // barra de estado
  g.fillStyle = '#fff'; g.textBaseline = 'middle';
  g.font = `600 26px ${FUENTE}`; g.textAlign = 'left'; g.fillText(hora(), 44, 52);
  for (let i = 0; i < 4; i++) g.fillRect(w - 150 + i * 11, 62 - (i + 1) * 6, 7, (i + 1) * 6);
  g.strokeStyle = '#fff'; g.lineWidth = 2.5; redondo(g, w - 92, 40, 46, 24, 6); g.stroke(); g.fillRect(w - 88, 44, 32, 16); g.fillRect(w - 44, 47, 4, 10);
  // cámara frontal
  g.fillStyle = '#000'; g.beginPath(); g.arc(w / 2, 50, 17, 0, Math.PI * 2); g.fill();
  // fecha y hora
  g.textAlign = 'center';
  g.font = `600 30px ${FUENTE}`; g.fillStyle = 'rgba(255,255,255,.92)'; g.fillText(fecha(), w / 2, h * 0.14);
  g.font = `700 170px ${FUENTE}`; g.fillStyle = '#fff'; g.fillText(hora(), w / 2, h * 0.235);
  if (aviso) {
    const x = 30, y = h * 0.345, cw = w - 60, ch = 214;
    g.fillStyle = 'rgba(255,255,255,.93)'; redondo(g, x, y, cw, ch, 34); g.fill();
    if (emblema) g.drawImage(emblema, x + 22, y + 26, 76, 76);
    else { g.fillStyle = '#d7262e'; g.beginPath(); g.arc(x + 60, y + 64, 38, 0, Math.PI * 2); g.fill(); }
    g.textAlign = 'left'; g.fillStyle = '#6b6b70'; g.font = `700 24px ${FUENTE}`; g.fillText('FONE EXPERT', x + 116, y + 44);
    g.textAlign = 'right'; g.font = `400 24px ${FUENTE}`; g.fillText('ahora', x + cw - 24, y + 44);
    g.textAlign = 'left'; g.fillStyle = '#111'; g.font = `700 36px ${FUENTE}`; g.fillText('Tu móvil ya está listo', x + 116, y + 92);
    g.fillStyle = '#2b2b2e'; g.font = `400 30px ${FUENTE}`;
    g.fillText('Pantalla nueva y 6 meses', x + 116, y + 140); g.fillText('de garantía.', x + 116, y + 178);
  }
  // linterna y cámara abajo, y la barra de inicio
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.beginPath(); g.arc(90, h - 120, 40, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(w - 90, h - 120, 40, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = 3;
  redondo(g, 80, h - 140, 20, 36, 4); g.stroke();
  redondo(g, w - 110, h - 132, 40, 28, 6); g.stroke(); g.beginPath(); g.arc(w - 90, h - 118, 8, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#fff'; redondo(g, w / 2 - 80, h - 34, 160, 8, 4); g.fill();
  if (rota) {
    // mancha de tinta y rayas de color: la pantalla ya no funciona bien
    const cx = w * 0.66, cy = h * 0.7;
    const q = g.createRadialGradient(cx, cy, 0, cx, cy, w * 0.42); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(0.55, 'rgba(0,0,0,.92)'); q.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = q; g.fillRect(0, 0, w, h);
    const rayas = [[0.18, '#19ff6a', 3], [0.31, '#ff2bd6', 2], [0.44, '#ffffff', 2], [0.52, '#24c8ff', 4], [0.83, '#19ff6a', 2]];
    rayas.forEach(([px, c, a]) => { g.fillStyle = c; g.globalAlpha = 0.8; g.fillRect(w * px, 0, a, h); });
    g.globalAlpha = 1;
  }
}

// ---------- Grietas ----------
function crearGrietas() {
  let s = 7; const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  const w = 640, h = Math.round(640 * (H - 0.12) / (W - 0.12));
  const cx = w * 0.66, cy = h * 0.7, maxR = Math.hypot(w, h) * 0.75;
  const segs = []; // [x1,y1,x2,y2,d,ancho]
  const radios = [];
  const N = 19;
  for (let k = 0; k < N; k++) {
    let a = (k / N) * Math.PI * 2 + (rnd() - 0.5) * 0.3, x = cx, y = cy, d = 0;
    const largo = maxR * (0.35 + rnd() * 0.75), pts = [[x, y, 0]];
    while (d < largo) {
      const paso = 10 + rnd() * 18; a += (rnd() - 0.5) * 0.34;
      const nx = x + Math.cos(a) * paso, ny = y + Math.sin(a) * paso;
      segs.push([x, y, nx, ny, d, d < 60 ? 2.2 : 1.5]); x = nx; y = ny; d += paso; pts.push([x, y, d]);
      if (rnd() < 0.07 && d > 40) { // rama
        let b = a + (rnd() < 0.5 ? 1 : -1) * (0.4 + rnd() * 0.5), bx = x, by = y, bd = d;
        const bl = d + 30 + rnd() * 120;
        while (bd < bl) { const p2 = 8 + rnd() * 14; b += (rnd() - 0.5) * 0.4; const ex = bx + Math.cos(b) * p2, ey = by + Math.sin(b) * p2; segs.push([bx, by, ex, ey, bd, 1.1]); bx = ex; by = ey; bd += p2; }
      }
    }
    radios.push(pts);
  }
  // anillos de tela de araña alrededor del golpe
  [22, 46, 80, 130].forEach((r, ri) => {
    for (let k = 0; k < N; k++) {
      if (ri > 1 && rnd() < 0.45) continue;
      const p = radios[k], q = radios[(k + 1) % N];
      const pa = p.find(v => v[2] >= r), qa = q.find(v => v[2] >= r);
      if (pa && qa) segs.push([pa[0], pa[1], qa[0], qa[1], r, 1.2]);
    }
  });
  const c = lienzo(w, h), g = c.getContext('2d');
  let ultimo = -1;
  function pintar(p) {
    const lim = p * maxR;
    if (Math.abs(lim - ultimo) < 0.5) return false; ultimo = lim;
    g.clearRect(0, 0, w, h);
    if (p <= 0) return true;
    const halo = g.createRadialGradient(cx, cy, 0, cx, cy, 34 * Math.min(1, p * 4));
    halo.addColorStop(0, 'rgba(255,255,255,.55)'); halo.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = halo; g.fillRect(cx - 40, cy - 40, 80, 80);
    g.lineCap = 'round';
    for (const pasada of [0, 1]) {
      g.strokeStyle = pasada ? 'rgba(255,255,255,.82)' : 'rgba(0,0,0,.45)';
      for (const [x1, y1, x2, y2, d, a] of segs) {
        if (d > lim) continue;
        g.lineWidth = a; g.beginPath(); g.moveTo(x1 + (pasada ? 0 : 1), y1 + (pasada ? 0 : 1)); g.lineTo(x2 + (pasada ? 0 : 1), y2 + (pasada ? 0 : 1)); g.stroke();
      }
    }
    return true;
  }
  return { c, pintar };
}

async function iniciar() {
  try { await Promise.race([document.fonts.load(`700 100px Archivo`), new Promise(r => setTimeout(r, 1500))]); } catch (e) { /* sin fuente propia */ }
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  const NIT = renderer.capabilities.getMaxAnisotropy();

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  pm.dispose();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 300);
  const luz = new THREE.DirectionalLight(0xffffff, 1.1); luz.position.set(6, 10, 14); scene.add(luz);

  // ---------- Materiales ----------
  const matMarco = new THREE.MeshPhysicalMaterial({ color: 0xb81820, metalness: 1, roughness: 0.3, clearcoat: 0.5, clearcoatRoughness: 0.15 });
  const matTapa = new THREE.MeshPhysicalMaterial({ color: 0xd51d27, metalness: 0, roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.05 });
  const matTapaDentro = new THREE.MeshStandardMaterial({ color: 0x8e1118, roughness: 0.7 });
  const matNegro = new THREE.MeshStandardMaterial({ color: 0x060606, roughness: 0.45 });
  const matAlu = new THREE.MeshStandardMaterial({ color: 0xa4a8ad, metalness: 0.9, roughness: 0.45 });
  const matPCB = new THREE.MeshStandardMaterial({ color: 0x18293b, roughness: 0.55, metalness: 0.15 });
  const matChapa = new THREE.MeshStandardMaterial({ color: 0xd2d5d8, metalness: 1, roughness: 0.26 });
  const matChip = new THREE.MeshStandardMaterial({ color: 0x121212, roughness: 0.32 });
  const matOro = new THREE.MeshStandardMaterial({ color: 0xd8a64a, metalness: 1, roughness: 0.3 });
  const matFlex = new THREE.MeshStandardMaterial({ color: 0xbf7a2c, roughness: 0.45, metalness: 0.3, side: THREE.DoubleSide });
  const matLente = new THREE.MeshPhysicalMaterial({ color: 0x07080b, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.02, metalness: 0.3 });
  const matAro = new THREE.MeshStandardMaterial({ color: 0xc9ccd1, metalness: 1, roughness: 0.2 });
  const matFlash = new THREE.MeshStandardMaterial({ color: 0xf3e9c8, roughness: 0.3, emissive: 0x332a10 });
  const caja = new THREE.BoxGeometry(1, 1, 1);
  const bloque = (mat, w, h, d, x, y, z) => { const m = new THREE.Mesh(caja, mat); m.scale.set(w, h, d); m.position.set(x, y, z); return m; };

  const telefono = new THREE.Group(); scene.add(telefono);

  // ---------- Marco (chasis) ----------
  const marco = new THREE.Group(); telefono.add(marco);
  {
    const b = 0.16, t = 0.17;
    const forma = rr(W - 2 * b, H - 2 * b, R - b);
    forma.holes.push(rrPath(new THREE.Path(), W - 2 * t, H - 2 * t, R - t));
    const geo = new THREE.ExtrudeGeometry(forma, { depth: D - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 5, curveSegments: 32 });
    geo.translate(0, 0, -D / 2 + b);
    marco.add(new THREE.Mesh(geo, matMarco));
    marco.add(bloque(matMarco, 0.14, 1.7, 0.34, W / 2 + 0.02, 2.7, 0));      // encendido
    marco.add(bloque(matMarco, 0.14, 1.1, 0.34, -W / 2 - 0.02, 3.9, 0));     // volumen +
    marco.add(bloque(matMarco, 0.14, 1.1, 0.34, -W / 2 - 0.02, 2.5, 0));     // volumen -
    marco.add(bloque(matNegro, 1.0, 0.04, 0.3, 0, -H / 2 - 0.005, 0));      // conector USB-C
    for (let i = 0; i < 5; i++) marco.add(bloque(matNegro, 0.12, 0.04, 0.12, 1.25 + i * 0.28, -H / 2 - 0.005, 0)); // altavoz
    for (let i = 0; i < 3; i++) marco.add(bloque(matNegro, 0.12, 0.04, 0.12, -1.25 - i * 0.28, -H / 2 - 0.005, 0));
  }

  // ---------- Interior: placa base, batería, conector de carga ----------
  const interior = new THREE.Group(); telefono.add(interior);
  const texBat = (() => {
    const c = lienzo(560, 760), g = c.getContext('2d');
    g.fillStyle = '#26282c'; g.fillRect(0, 0, 560, 760);
    g.fillStyle = '#34373c'; g.fillRect(0, 0, 560, 90);
    g.fillStyle = '#e9e9e9'; g.textAlign = 'left'; g.textBaseline = 'top';
    g.font = `700 44px ${FUENTE}`; g.fillText('Li-ion Polymer', 44, 150);
    g.font = `400 30px ${FUENTE}`; g.fillStyle = '#c4c6ca';
    ['3,87 V  ·  4.300 mAh', '16,6 Wh', 'Batería recargable'].forEach((s, i) => g.fillText(s, 44, 220 + i * 46));
    g.strokeStyle = '#c4c6ca'; g.lineWidth = 3;
    for (let i = 0; i < 4; i++) { g.strokeRect(44 + i * 92, 620, 70, 70); }
    g.font = `700 26px ${FUENTE}`; g.fillStyle = '#c4c6ca'; ['CE', 'Li', '♻', '!'].forEach((s, i) => { g.textAlign = 'center'; g.fillText(s, 79 + i * 92, 642); });
    return textura(c, NIT);
  })();
  {
    const z0 = -0.36;
    const bat = new THREE.Mesh(losa(5.5, 7.4, 0.35, 0.3), new THREE.MeshStandardMaterial({ color: 0x26282c, roughness: 0.6 })); bat.position.set(0, -2.15, z0); interior.add(bat);
    const etq = new THREE.Mesh(plano(5.5, 7.4, 0.35), new THREE.MeshStandardMaterial({ map: texBat, roughness: 0.6 })); etq.position.set(0, -2.15, z0 + 0.302); interior.add(etq);
    const pcb = new THREE.Mesh(losa(6.4, 4.6, 0.6, 0.07), matPCB); pcb.position.set(0, 4.55, z0); interior.add(pcb);
    interior.add(bloque(matChapa, 2.3, 1.7, 0.14, -0.2, 4.95, z0 + 0.14));
    interior.add(bloque(matChapa, 1.6, 1.2, 0.12, 2.1, 3.65, z0 + 0.13));
    interior.add(bloque(matChip, 1.1, 1.1, 0.07, 1.95, 5.55, z0 + 0.1));
    interior.add(bloque(matChip, 0.7, 0.5, 0.06, 0.6, 3.25, z0 + 0.1));
    for (let i = 0; i < 6; i++) interior.add(bloque(matOro, 0.16, 0.42, 0.03, -2.6 + i * 0.25, 2.65, z0 + 0.085));
    [[-2.55, 6.35], [-2.55, 5.05], [-1.35, 5.7]].forEach(([x, y]) => interior.add(bloque(matChip, 0.95, 0.95, 0.3, x, y, z0 + 0.15)));
    const pcb2 = new THREE.Mesh(losa(6.0, 1.6, 0.35, 0.07), matPCB); pcb2.position.set(0, -6.45, z0); interior.add(pcb2);
    interior.add(bloque(matChapa, 1.05, 0.5, 0.3, 0, -7.0, z0 + 0.15));   // conector de carga
    interior.add(bloque(matChip, 1.8, 0.9, 0.26, 1.95, -6.45, z0 + 0.13));  // altavoz
    const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.26, 24), matChapa); motor.rotation.x = Math.PI / 2; motor.position.set(-1.95, -6.45, z0 + 0.13); interior.add(motor);
    const flex = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 8.6), matFlex); flex.position.set(3.0, -1.2, z0 + 0.08); interior.add(flex);
    const flex2 = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.5), matFlex); flex2.position.set(2.5, 2.2, z0 + 0.08); interior.add(flex2);
  }

  // ---------- Tapa trasera con las cámaras ----------
  const tapa = new THREE.Group(); telefono.add(tapa);
  {
    const vidrio = new THREE.Mesh(losa(W - 0.1, H - 0.1, R - 0.05, 0.06), [matTapa, matTapa]);
    vidrio.position.z = -D / 2 + 0.02; tapa.add(vidrio);
    const dentro = new THREE.Mesh(plano(W - 0.12, H - 0.12, R - 0.06), matTapaDentro); dentro.position.z = -D / 2 + 0.083; tapa.add(dentro);
    const bump = new THREE.Mesh(losa(2.85, 2.85, 0.78, 0.12, 0.04), matTapa); bump.position.set(-1.925, 5.7, -D / 2 - 0.1); tapa.add(bump);
    [[-2.55, 6.35], [-2.55, 5.05], [-1.33, 5.7]].forEach(([x, y]) => {
      const aro = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.52, 0.18, 40), matAro); aro.rotation.x = Math.PI / 2; aro.position.set(x, y, -D / 2 - 0.19); tapa.add(aro);
      const lente = new THREE.Mesh(new THREE.CircleGeometry(0.39, 40), matLente); lente.rotation.y = Math.PI; lente.position.set(x, y, -D / 2 - 0.282); tapa.add(lente);
    });
    const flash = new THREE.Mesh(new THREE.CircleGeometry(0.17, 24), matFlash); flash.rotation.y = Math.PI; flash.position.set(-1.12, 6.62, -D / 2 - 0.105); tapa.add(flash);
  }

  // ---------- Pantallas: la rota y la nueva ----------
  const emblema = await new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = 'img/emblema.png'; });
  const cBloq = lienzo(SW, SH), cRota = lienzo(SW, SH), cLista = lienzo(SW, SH);
  pintarBloqueo(cBloq.getContext('2d'));
  pintarBloqueo(cRota.getContext('2d'), { rota: true });
  pintarBloqueo(cLista.getContext('2d'), { aviso: true, emblema });
  const texBloq = textura(cBloq, NIT), texRota = textura(cRota, NIT), texLista = textura(cLista, NIT);
  const grietas = crearGrietas();
  const texGrieta = textura(grietas.c, NIT);

  function hacerPantalla(tex, conGrietas) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(losa(W - 0.12, H - 0.12, R - 0.06, 0.07), matNegro));
    const mp = new THREE.MeshPhysicalMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 1.25, roughness: 0.08, clearcoat: 0.45, clearcoatRoughness: 0.04, envMapIntensity: 0.18 });
    const scr = new THREE.Mesh(plano(W - 0.34, H - 0.34, R - 0.2), mp); scr.position.z = 0.0715; g.add(scr);
    let grieta = null;
    if (conGrietas) {
      grieta = new THREE.Mesh(plano(W - 0.12, H - 0.12, R - 0.06), new THREE.MeshBasicMaterial({ map: texGrieta, transparent: true, depthWrite: false, toneMapped: false }));
      grieta.position.z = 0.073; grieta.renderOrder = 2; g.add(grieta);
    }
    telefono.add(g);
    return { g, mp, grieta };
  }
  const vieja = hacerPantalla(texBloq, true);
  const nueva = hacerPantalla(texRota, false);
  nueva.mp.emissiveIntensity = 0;
  const Z_PANT = D / 2 - 0.068;

  // sombra en el suelo
  const sombra = (() => {
    const c = lienzo(256, 128), g = c.getContext('2d');
    const q = g.createRadialGradient(128, 64, 0, 128, 64, 128); q.addColorStop(0, 'rgba(40,10,10,.38)'); q.addColorStop(0.5, 'rgba(40,10,10,.14)'); q.addColorStop(1, 'rgba(40,10,10,0)');
    g.fillStyle = q; g.fillRect(0, 0, 256, 128);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(13, 5), new THREE.MeshBasicMaterial({ map: textura(c, 1), transparent: true, depthWrite: false, toneMapped: false }));
    m.rotation.x = -Math.PI / 2; m.position.y = -H / 2 - 1.3; scene.add(m); return m;
  })();

  // ---------- Etiquetas con el precio de cada pieza ----------
  const etiquetas = [...pista.querySelectorAll('[data-etq]')].map(el => {
    const k = el.dataset.etq;
    const def = { pantalla: [vieja.g, new THREE.Vector3(0, H / 2 - 0.05, 0.08)], bateria: [interior, new THREE.Vector3(0, 1.4, -0.06)], conector: [interior, new THREE.Vector3(0, -7.25, -0.21)], tapa: [tapa, new THREE.Vector3(0, H / 2 - 0.1, -D / 2 + 0.09)] }[k];
    return def ? { el, obj: def[0], p: def[1], v: new THREE.Vector3() } : null;
  }).filter(Boolean);

  // ---------- Estado, arrastre y tamaño ----------
  const st = { auto: 0, giro: 0, arr: false, toque: -1e9 };
  let px = 0;
  canvas.addEventListener('pointerdown', e => { st.arr = true; px = e.clientX; st.toque = performance.now(); canvas.classList.add('arrastra'); empuja(); });
  addEventListener('pointermove', e => { if (!st.arr) return; st.giro += (e.clientX - px) * 0.009; px = e.clientX; st.toque = performance.now(); empuja(); });
  const suelta = () => { if (st.arr) st.toque = performance.now(); st.arr = false; canvas.classList.remove('arrastra'); };
  addEventListener('pointerup', suelta); addEventListener('pointercancel', suelta);

  let ancho = 1, alto = 1, desplaza = 0;
  function medir() {
    const cab = document.querySelector('.cab');
    if (cab) raiz.style.setProperty('--cab-h', cab.offsetHeight + 'px');
    const r = canvas.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    ancho = Math.round(r.width); alto = Math.round(r.height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, ancho < 700 ? 1.75 : 2));
    renderer.setSize(ancho, alto, false);
    camera.aspect = ancho / alto;
    desplaza = ancho > 900 ? -ancho * 0.21 : 0; // en escritorio el texto va a la izquierda y el móvil a la derecha
    if (desplaza) camera.setViewOffset(ancho, alto, desplaza, 0, ancho, alto); else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    empuja();
  }
  addEventListener('resize', medir);

  function avance() {
    if (typeof window.feT === 'number') return window.feT;
    const r = pista.getBoundingClientRect(), tope = parseFloat(getComputedStyle(fija).top) || 0;
    const recorrido = r.height - fija.offsetHeight;
    if (recorrido <= 0) return 0;
    return Math.min(1, Math.max(0, (tope - r.top) / recorrido)) * PASOS;
  }

  // ---------- Textos de cada paso ----------
  const tarjetas = [...pista.querySelectorAll('.e-paso')];
  const puntos = [...pista.querySelectorAll('.e-prog [data-ir-paso]')];
  let pasoAct = -1;
  function ponerPaso(n) {
    if (n === pasoAct) return; pasoAct = n;
    pista.dataset.paso = n;
    tarjetas.forEach(t => { const on = +t.dataset.paso === n; t.classList.toggle('activo', on); t.setAttribute('aria-hidden', String(!on)); t.inert = !on; });
    puntos.forEach(p => { const on = +p.dataset.irPaso === n; p.classList.toggle('activo', on); if (on) p.setAttribute('aria-current', 'step'); else p.removeAttribute('aria-current'); });
  }
  function irAPaso(n) {
    const r = pista.getBoundingClientRect(), tope = parseFloat(getComputedStyle(fija).top) || 0;
    const y = window.scrollY + r.top - tope + (r.height - fija.offsetHeight) * (n / PASOS);
    window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  }
  pista.addEventListener('click', e => { const b = e.target.closest('[data-ir-paso]'); if (b) { e.preventDefault(); irAPaso(+b.dataset.irPaso); } });

  // ---------- Bucle ----------
  const POSES = [
    { az: 0.0, el: 0.06, d: 40, ty: 0.2 },   // 0 portada
    { az: 0.22, el: 0.1, d: 36, ty: -0.4 },  // 1 pantalla rota
    { az: 0.98, el: 0.26, d: 60, ty: -0.2 }, // 2 abierto por capas
    { az: 0.0, el: 0.06, d: 40, ty: 0.2 },   // 3 reparado
  ];
  const envuelve = a => { a = (a + Math.PI) % (Math.PI * 2); if (a < 0) a += Math.PI * 2; return a - Math.PI; };
  let visible = true, andando = false, ult = performance.now(), tS = 0, primera = true, fuente = '';
  new IntersectionObserver(en => { visible = en[0].isIntersecting; if (visible) empuja(); }, { rootMargin: '120px' }).observe(fija);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) empuja(); });
  addEventListener('scroll', empuja, { passive: true });
  function empuja() { if (!andando) { andando = true; ult = performance.now(); requestAnimationFrame(cuadro); } }
  // la hora de la pantalla se repinta cada minuto
  setInterval(() => { pintarBloqueo(cBloq.getContext('2d')); texBloq.needsUpdate = true; pintarBloqueo(cLista.getContext('2d'), { aviso: true, emblema }); texLista.needsUpdate = true; empuja(); }, 30000);

  function cuadro(now) {
    const dt = Math.min(0.25, Math.max(0, (now - ult) / 1000)); ult = now;
    const obj = avance();
    tS = (primera || reduce || typeof window.feT === 'number') ? obj : tS + (obj - tS) * (1 - Math.exp(-dt * 6));
    primera = false;
    const t = tS;
    ponerPaso(Math.min(PASOS, Math.max(0, Math.round(obj))));
    pista.style.setProperty('--k', sm(0.05, 0.6, t).toFixed(3));

    // 1) la pantalla se raja y deja de verse bien
    const kG = sm(0.18, 0.85, t);
    if (grietas.pintar(kG)) texGrieta.needsUpdate = true;
    const dañada = kG > 0.32;
    const tex = dañada ? texRota : texBloq;
    if (vieja.mp.emissiveMap !== tex) { vieja.mp.emissiveMap = tex; vieja.mp.needsUpdate = true; }
    vieja.mp.emissiveIntensity = 1.25 * (1 - sm(0.55, 1.35, t) * 0.92);

    // 2) se abre por capas
    const kA = sm(1.08, 1.85, t) * (1 - sm(2.45, 2.92, t));
    marco.position.set(0, 0.35 * kA, 2.7 * kA);
    interior.position.set(0, -0.35 * kA, -2.1 * kA);
    tapa.position.set(0, -1.0 * kA, -7.1 * kA);
    // 3) sale la pantalla rota y entra la nueva
    const kS = sm(2.0, 2.4, t);
    const ZP = Z_PANT + 7.6 * kA;
    vieja.g.position.set(kS * 13, 1.0 * kA + kS * 4, ZP);
    vieja.g.rotation.z = -kS * 0.35;
    vieja.g.visible = kS < 0.999;
    nueva.g.position.set(-(1 - sm(2.1, 2.5, t)) * 13, 1.0 * kA - (1 - sm(2.1, 2.5, t)) * 4, ZP);
    nueva.g.rotation.z = (1 - sm(2.1, 2.5, t)) * 0.35;
    nueva.g.visible = t > 2.1;
    const kOn = sm(2.78, 2.98, t);
    const texN = kOn > 0.01 ? texLista : texRota;
    if (nueva.mp.emissiveMap !== texN) { nueva.mp.emissiveMap = texN; nueva.mp.needsUpdate = true; }
    nueva.mp.emissiveIntensity = 1.25 * kOn;
    sombra.material.opacity = 1 - kA * 0.6;

    // giro: solo y sin parar en la portada y al final; se para al tocarlo y vuelve a los 3 s
    const autoW = reduce ? 0 : Math.max(1 - sm(0.04, 0.22, t), sm(2.92, 3, t));
    const quieto = (now - st.toque) > 3000 && !st.arr;
    if (quieto && autoW > 0) st.auto += dt * 0.35 * autoW; // ≈20°/s
    const fijo = 1 - autoW;
    if (fijo > 0 && !st.arr) {
      st.auto = envuelve(st.auto); st.giro = envuelve(st.giro);
      const f = Math.exp(-dt * 3.4 * fijo); st.auto *= f; st.giro *= f;
    }
    telefono.rotation.y = st.auto + st.giro;
    telefono.rotation.x = 0;

    // cámara
    const i = Math.min(PASOS - 1, Math.floor(t)), f = sm(0, 1, t - i), a = POSES[i], b = POSES[i + 1];
    const asp = ancho / alto;
    const lejos = asp < 0.62 ? 1.32 : asp < 0.85 ? 1.16 : 1; // pantallas estrechas: alejar un poco
    const az = lerp(a.az, b.az, f), el = lerp(a.el, b.el, f), d = lerp(a.d, b.d, f) * lejos, ty = lerp(a.ty, b.ty, f);
    camera.position.set(Math.sin(az) * Math.cos(el) * d, ty + Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d);
    camera.lookAt(0, ty, 0);
    camera.updateMatrixWorld();

    renderer.render(scene, camera);

    // etiquetas de precio en la vista abierta
    const kE = sm(1.62, 1.9, t) * (1 - sm(2.05, 2.25, t));
    pista.style.setProperty('--etq', kE.toFixed(3));
    if (kE > 0.001) {
      telefono.updateMatrixWorld();
      const r = canvas.getBoundingClientRect(), rf = fija.getBoundingClientRect();
      for (const e of etiquetas) {
        e.v.copy(e.p).applyMatrix4(e.obj.matrixWorld).project(camera);
        const x = r.left - rf.left + (e.v.x * 0.5 + 0.5) * r.width, y = r.top - rf.top + (-e.v.y * 0.5 + 0.5) * r.height;
        e.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
      }
    }

    if (!window.fe3d) { window.fe3d = { listo: true, giro: () => telefono.rotation.y, t: () => tS }; raiz.classList.add('listo-3d'); }
    const moviendo = Math.abs(obj - tS) > 0.0004 || (autoW > 0 && quieto) || st.arr || !quieto || (fijo > 0 && (Math.abs(st.auto) > 1e-4 || Math.abs(st.giro) > 1e-4));
    if (visible && !document.hidden && moviendo) requestAnimationFrame(cuadro); else andando = false;
  }

  medir();
  empuja();
}
