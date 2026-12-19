// Vivienda en 3D con escenas de domótica: las luces, los estores, la sala de cine y la piscina responden a la botonera.
import * as THREE from './vendor/three.module.min.js';

const caja = document.querySelector('.escena');
const lienzo = document.getElementById('casa3d');
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const tactil = matchMedia('(pointer: coarse)').matches;
const G = Math.PI / 180;

/* ---------- texturas dibujadas ---------- */
function azar(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function pintar(n, fn, semilla = 7) {
  const c = document.createElement('canvas'); c.width = c.height = n;
  fn(c.getContext('2d'), n, azar(semilla * 977 + 13));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
const motas = (x, n, r, cols, k, a = .3, s = 2) => { for (let i = 0; i < k; i++) { x.globalAlpha = a * r(); x.fillStyle = cols[i % cols.length]; x.fillRect(r() * n, r() * n, .6 + r() * s, .6 + r() * s); } x.globalAlpha = 1; };
const hsl = (h, s, l) => `hsl(${h},${s}%,${l}%)`;
const manchas = (x, n, r, cols, k, a = .05) => { for (let i = 0; i < k; i++) { x.globalAlpha = a; x.fillStyle = cols[i % cols.length]; x.beginPath(); x.arc(r() * n, r() * n, 20 + r() * n * .25, 0, 7); x.fill(); } x.globalAlpha = 1; };

const TX = {
  estuco: [3, pintar(512, (x, n, r) => { x.fillStyle = '#e7e3db'; x.fillRect(0, 0, n, n); manchas(x, n, r, ['#d6d0c4', '#f4f1ea'], 40, .06); motas(x, n, r, ['#c9c2b5', '#ffffff', '#b8b0a2'], 9000, .35, 1.6); }, 1)],
  madera: [1.5, pintar(512, (x, n, r) => {
    const k = 10, w = n / k;
    for (let i = 0; i < k; i++) {
      x.fillStyle = hsl(26 + r() * 5, 28 + r() * 8, 27 + r() * 10); x.fillRect(i * w, 0, w, n);
      for (let j = 0; j < 22; j++) { x.strokeStyle = `rgba(35,18,4,${.08 + r() * .14})`; x.lineWidth = .5 + r() * 1.3; const xx = i * w + r() * w; x.beginPath(); x.moveTo(xx, 0); x.bezierCurveTo(xx + r() * 8 - 4, n * .3, xx + r() * 8 - 4, n * .7, xx + r() * 4 - 2, n); x.stroke(); }
      x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(i * w, 0, 2, n);
    }
  }, 2)],
  trav: [2.4, pintar(512, (x, n, r) => {
    x.fillStyle = '#a99a80'; x.fillRect(0, 0, n, n); const c = 4, f = 2, w = n / c, h = n / f;
    for (let j = 0; j < f; j++) for (let i = 0; i < c; i++) { x.fillStyle = hsl(38 + r() * 5, 12 + r() * 7, 74 + r() * 7); x.fillRect(i * w + 1.5, j * h + 1.5, w - 3, h - 3); }
    for (let i = 0; i < 70; i++) { x.strokeStyle = 'rgba(140,120,90,.13)'; x.lineWidth = 1 + r(); const y = r() * n; x.beginPath(); x.moveTo(0, y); x.lineTo(n, y + r() * 12 - 6); x.stroke(); }
    motas(x, n, r, ['#9c8a6e', '#f5ecdc', '#857559'], 6000, .35, 2.2);
  }, 3)],
  muro: [2, pintar(512, (x, n, r) => {
    x.fillStyle = '#2f2c29'; x.fillRect(0, 0, n, n); let y = 0;
    while (y < n) { const h = Math.min(n - y, 16 + r() * 30); let xx = -r() * 90; while (xx < n) { const w = 70 + r() * 170; x.fillStyle = hsl(28 + r() * 12, 5 + r() * 7, 27 + r() * 17); x.fillRect(xx + 1.5, y + 1.5, w - 3, h - 3); xx += w; } y += h; }
    motas(x, n, r, ['#000', '#fff', '#6b5f52'], 8000, .22, 2);
  }, 4)],
  cesped: [4, pintar(256, (x, n, r) => { x.fillStyle = '#3f5a28'; x.fillRect(0, 0, n, n); manchas(x, n, r, ['#2f4a1f', '#58713a'], 30, .12); motas(x, n, r, ['#2c4319', '#5d7b37', '#4a6a2b', '#6d8a45'], 14000, .7, 2.2); }, 5)],
  tarima: [2.5, pintar(512, (x, n, r) => {
    const f = 8, h = n / f;
    for (let j = 0; j < f; j++) { let xx = -r() * n; while (xx < n) { const w = n * .45 + r() * n * .5; x.fillStyle = hsl(30 + r() * 5, 34, 46 + r() * 10); x.fillRect(xx, j * h, w, h); x.fillStyle = 'rgba(30,15,0,.35)'; x.fillRect(xx, j * h, 1.5, h); xx += w; } x.fillStyle = 'rgba(30,15,0,.45)'; x.fillRect(0, j * h + h - 1.5, n, 1.5); }
    motas(x, n, r, ['#5a3a1c', '#e0c49a'], 3000, .2, 3);
  }, 6)],
  gres: [.5, pintar(256, (x, n, r) => { x.fillStyle = '#dfe9e8'; x.fillRect(0, 0, n, n); const k = 12, w = n / k; for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) { x.fillStyle = hsl(186 + r() * 10, 40 + r() * 18, 52 + r() * 12); x.fillRect(i * w + 1, j * w + 1, w - 2, w - 2); } }, 8)],
  grava: [2, pintar(256, (x, n, r) => { x.fillStyle = '#7e7b77'; x.fillRect(0, 0, n, n); motas(x, n, r, ['#5f5c58', '#9c978f', '#86817a'], 12000, .8, 2.5); }, 9)],
  cipres: [1.6, pintar(256, (x, n, r) => { x.fillStyle = '#1d2c1a'; x.fillRect(0, 0, n, n); for (let i = 0; i < 2600; i++) { x.fillStyle = hsl(95 + r() * 30, 25 + r() * 20, 10 + r() * 16); const xx = r() * n, yy = r() * n; x.fillRect(xx, yy, 1.5 + r() * 3, 4 + r() * 9); } }, 10)],
  seto: [1.2, pintar(256, (x, n, r) => { x.fillStyle = '#34502a'; x.fillRect(0, 0, n, n); motas(x, n, r, ['#22381a', '#55783d', '#678c47', '#3b5a2c'], 16000, .85, 3); }, 11)],
};
// mapa de luz en paredes interiores: abanicos de los focos empotrados
const lavado = pintar(256, (x, n) => {
  x.fillStyle = '#6a6a6a'; x.fillRect(0, 0, n, n);
  const g0 = x.createLinearGradient(0, 0, 0, n); g0.addColorStop(0, 'rgba(255,255,255,.25)'); g0.addColorStop(1, 'rgba(255,255,255,.04)'); x.fillStyle = g0; x.fillRect(0, 0, n, n);
  for (const cx of [n * .25, n * .75]) { const g = x.createRadialGradient(cx, 0, 2, cx, n * .12, n * .62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, n, n); }
}, 12);
const brillo = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.18, 'rgba(255,255,255,.55)'); g.addColorStop(.5, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
function normalAgua() {
  const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), im = x.createImageData(n, n), H = new Float32Array(n * n);
  const W = [[3, 1, 0, 1], [1, 4, 1.3, .8], [5, -2, 2.1, .55], [-2, 7, .7, .4], [8, 3, 2.9, .28], [11, -6, .4, .2], [-13, 9, 1.7, .12]];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let h = 0; for (const [a, b, p, A] of W) h += A * Math.sin(2 * Math.PI * (a * i + b * j) / n + p); H[j * n + i] = h; }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const dx = H[j * n + (i + 1) % n] - H[j * n + (i - 1 + n) % n], dy = H[((j + 1) % n) * n + i] - H[((j - 1 + n) % n) * n + i];
    const nx = -dx, ny = -dy, l = Math.hypot(nx, ny, 1), o = (j * n + i) * 4;
    im.data[o] = (nx / l * .5 + .5) * 255; im.data[o + 1] = (ny / l * .5 + .5) * 255; im.data[o + 2] = (1 / l * .5 + .5) * 255; im.data[o + 3] = 255;
  }
  x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function pelicula() { // fotograma en la pantalla de cine
  const c = document.createElement('canvas'); c.width = 512; c.height = 216; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 216); g.addColorStop(0, '#2f6fb8'); g.addColorStop(.5, '#8fc3ef'); g.addColorStop(.72, '#ffd08a'); g.addColorStop(1, '#6b4a30'); x.fillStyle = g; x.fillRect(0, 0, 512, 216);
  x.fillStyle = '#fff3d6'; x.beginPath(); x.arc(330, 150, 16, 0, 7); x.fill();
  x.fillStyle = '#2a2530'; x.beginPath(); x.moveTo(0, 216); x.lineTo(0, 150); x.lineTo(90, 120); x.lineTo(170, 150); x.lineTo(260, 110); x.lineTo(360, 160); x.lineTo(450, 130); x.lineTo(512, 150); x.lineTo(512, 216); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* ---------- materiales ---------- */
const CALIDO = new THREE.Color('#ffc98f');
const std = o => new THREE.MeshStandardMaterial(o);
const MATS = {
  estuco: std({ map: TX.estuco[1], roughness: .92 }),
  madera: std({ map: TX.madera[1], roughness: .72 }),
  trav: std({ map: TX.trav[1], roughness: .8 }),
  muro: std({ map: TX.muro[1], roughness: .9 }),
  cesped: std({ map: TX.cesped[1], roughness: 1 }),
  grava: std({ map: TX.grava[1], roughness: 1 }),
  cipres: std({ map: TX.cipres[1], roughness: 1 }),
  seto: std({ map: TX.seto[1], roughness: 1 }),
  perfil: std({ color: '#1b1d20', roughness: .38, metalness: .7 }),
  puerta: std({ color: '#5a3a22', roughness: .55 }),
  blanco: std({ color: '#efece6', roughness: .6 }),
  sofa: std({ color: '#7d7973', roughness: .95, envMapIntensity: .3 }),
  cama: std({ color: '#e9e4da', roughness: .95, envMapIntensity: .3 }),
  alfombra: std({ color: '#b9ad99', roughness: 1, envMapIntensity: .3 }),
  oscuro: std({ color: '#2a2622', roughness: .6, envMapIntensity: .3 }),
  tele: std({ color: '#050506', roughness: .15, metalness: .3 }),
  butaca: std({ color: '#7a1414', roughness: .85, envMapIntensity: .25 }),
  maderaIn: std({ map: TX.madera[1], roughness: .7, envMapIntensity: .3 }),
};
const METROS = { estuco: 3, madera: 1.5, maderaIn: 1.5, trav: 2.4, muro: 2, cesped: 4, grava: 2, seto: 1.2, gres: .5 };
// cristal: más opaco y reflectante cuanto más rasante se mira (Fresnel)
const cristal = std({ color: '#1d272d', roughness: .03, metalness: .2, transparent: true, opacity: .16, envMapIntensity: 1.6, depthWrite: false, side: THREE.DoubleSide });
cristal.onBeforeCompile = s => {
  s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float nvC = clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0);
  diffuseColor.a = mix(diffuseColor.a, 0.9, pow(1.0 - nvC, 4.0));
  #include <opaque_fragment>`);
};
MATS.cristal = cristal;

// interiores: un juego de materiales por estancia para encender cada una por separado
const ESTANCIAS = ['salon', 'cine', 'hall', 'd1', 'd2'];
const LUZ = {};
for (const e of ESTANCIAS) {
  const pared = e === 'cine' ? '#3a3431' : '#d8d1c6';
  MATS[`${e}_suelo`] = std({ map: TX.tarima[1], roughness: .55, envMapIntensity: .25, emissive: CALIDO, emissiveIntensity: 0 });
  MATS[`${e}_pared`] = std({ color: pared, roughness: .95, envMapIntensity: .2, emissive: CALIDO, emissiveMap: lavado, emissiveIntensity: 0 });
  MATS[`${e}_techo`] = std({ color: '#e8e3da', roughness: .95, envMapIntensity: .15, emissive: CALIDO, emissiveIntensity: 0 });
  MATS[`${e}_foco`] = new THREE.MeshBasicMaterial({ color: '#222' });
  METROS[`${e}_suelo`] = 2.5; METROS[`${e}_pared`] = e === 'd1' || e === 'd2' ? 3.1 : 3.2;
  LUZ[e] = { brillos: [] };
}
MATS.ledCine = new THREE.MeshBasicMaterial({ color: '#111' });
MATS.ledJardin = new THREE.MeshBasicMaterial({ color: '#111' });
MATS.gres = std({ map: TX.gres[1], roughness: .3, emissive: '#3fd0ff', emissiveIntensity: 0 });

/* ---------- obra: junta las piezas por material para que pese poco ---------- */
const PIEZAS = new Map();
function poner(k, g) {
  const P = g.attributes.position, m = METROS[k] || 1, uv = g.attributes.uv;
  if (uv && g.userData.mundo !== false) for (let i = 0; i < P.count; i++) {
    const f = Math.floor(i / 4), x = P.getX(i), y = P.getY(i), z = P.getZ(i);
    if (f < 2) uv.setXY(i, z / m, y / m); else if (f < 4) uv.setXY(i, x / m, z / m); else uv.setXY(i, x / m, y / m);
  }
  if (!PIEZAS.has(k)) PIEZAS.set(k, []); PIEZAS.get(k).push(g.index ? g.toNonIndexed() : g);
}
// caja por límites
function B(k, x0, x1, y0, y1, z0, z1) { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); poner(k, g); }
function juntar(lista) {
  let n = 0; for (const g of lista) n += g.attributes.position.count;
  const p = new Float32Array(n * 3), no = new Float32Array(n * 3), uv = new Float32Array(n * 2); let o = 0;
  for (const g of lista) { p.set(g.attributes.position.array, o * 3); no.set(g.attributes.normal.array, o * 3); if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2); o += g.attributes.position.count; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(no, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
}
function foco(e, x, y, z, glow = true) { // foco empotrado en el techo
  const g = new THREE.CircleGeometry(.07, 12); g.rotateX(Math.PI / 2); g.translate(x, y, z); g.userData.mundo = false; poner(`${e}_foco`, g);
  if (glow) LUZ[e].brillos.push(x, y - .05, z);
}

/* ---------- la casa ---------- */
function construir() {
  // terreno, terraza de travertino y piscina (x -9..3, z 7..10.5)
  B('cesped', -400, 400, -.5, -.35, -400, 400);
  B('trav', -12, 10, -.35, 0, -6.2, 7); B('trav', -12, -9, -.35, 0, 7, 10.5); B('trav', 3, 10, -.35, 0, 7, 10.5); B('trav', -12, 10, -.35, 0, 10.5, 13);
  B('gres', -9, 3, -1.6, -1.5, 7, 10.5); B('gres', -9, 3, -1.5, 0, 6.95, 7); B('gres', -9, 3, -1.5, 0, 10.5, 10.55); B('gres', -9.05, -9, -1.5, 0, 7, 10.5); B('gres', 3, 3.05, -1.5, 0, 7, 10.5);

  // planta baja: salón (x -10..-1), cine (-1..4.5), entrada (4.5..8)
  B('estuco', -10, 8.3, 0, 3.2, -4.85, -4.5);                 // muro trasero
  B('muro', 8, 8.3, 0, 3.2, -4.85, 4.5);                       // lateral derecho de piedra
  B('estuco', -10.5, 8.7, 3.2, 3.5, -5.15, 5.05);              // forjado con vuelo
  // fachada de la entrada, piedra con puerta y rendija de cristal
  B('muro', 4.5, 5.0, 0, 3.2, 4.2, 4.5); B('muro', 5.6, 6.2, 0, 3.2, 4.2, 4.5); B('muro', 7.4, 8.3, 0, 3.2, 4.2, 4.5); B('muro', 6.2, 7.4, 2.85, 3.2, 4.2, 4.5);
  B('puerta', 6.2, 7.4, 0, 2.85, 4.18, 4.26); B('perfil', 7.2, 7.25, 1.0, 1.7, 4.26, 4.33);
  B('cristal', 5.0, 5.6, 0, 3.2, 4.3, 4.34); B('perfil', 4.95, 5.0, 0, 3.2, 4.25, 4.5); B('perfil', 5.6, 5.65, 0, 3.2, 4.25, 4.5);
  // carpintería y cristal del salón y el cine
  B('cristal', -10, 4.5, .04, 3.15, 4.42, 4.46); B('cristal', -10.04, -10, .04, 3.15, -4.5, 4.46);
  B('perfil', -10.06, 4.5, 3.1, 3.2, 4.38, 4.52); B('perfil', -10.06, 4.5, 0, .05, 4.38, 4.52);
  for (const x of [-7, -4, 1.75]) B('perfil', x - .03, x + .03, 0, 3.2, 4.38, 4.5);
  B('perfil', -1.12, -.88, 0, 3.2, 4.36, 4.52); B('perfil', 4.35, 4.6, 0, 3.2, 4.36, 4.52); B('perfil', -10.12, -9.92, 0, 3.2, 4.36, 4.52);
  for (const z of [-1.5, 1.5]) B('perfil', -10.08, -9.96, 0, 3.2, z - .03, z + .03);
  B('perfil', -10.08, -9.96, 3.1, 3.2, -4.5, 4.5); B('perfil', -10.08, -9.96, 0, .05, -4.5, 4.5);

  // interiores de planta baja
  const sala = (e, x0, x1, z0, z1) => { B(`${e}_suelo`, x0, x1, 0, .03, z0, z1); B(`${e}_techo`, x0, x1, 3.17, 3.2, z0, z1); B(`${e}_pared`, x0, x1, 0, 3.2, z0, z0 + .05); };
  sala('salon', -10, -1, -4.5, 4.4); sala('cine', -.95, 4.45, -4.5, 4.4); sala('hall', 4.6, 8, -4.5, 4.2);
  B('salon_pared', -1.05, -1, 0, 3.2, -4.5, 4.4); B('cine_pared', -1, -.95, 0, 3.2, -4.5, 4.4); B('cine_pared', 4.45, 4.5, 0, 3.2, -4.5, 4.4); B('hall_pared', 4.5, 4.6, 0, 3.2, -4.5, 4.2);
  B('hall_pared', 7.95, 8, 0, 3.2, -4.5, 4.2);
  // salón: pared de madera con televisión, sofá, alfombra y mesa de comedor
  B('maderaIn', -8.6, -4.0, 0, 3.17, -4.45, -4.38); B('tele', -7.35, -5.25, 1.05, 2.25, -4.38, -4.34);
  B('oscuro', -8.2, -4.4, .03, .45, -4.38, -3.9);
  B('alfombra', -8.6, -4.2, .03, .05, -3, 1.4);
  B('sofa', -8.3, -4.6, .05, .44, .2, 1.2); B('sofa', -8.3, -4.6, .05, .85, 1.0, 1.25); B('sofa', -8.6, -8.3, .05, .62, .2, 1.25); B('sofa', -4.6, -4.3, .05, .62, .2, 1.25);
  B('sofa', -8.6, -7.6, .05, .44, -1.8, .2); B('sofa', -8.85, -8.6, .05, .85, -1.8, 1.25);
  B('oscuro', -7, -5.6, .05, .38, -1.6, -.6);
  B('maderaIn', -3.6, -1.6, .72, .77, -1.2, .6); B('oscuro', -3.4, -3.3, .03, .72, -.4, -.2); B('oscuro', -1.9, -1.8, .03, .72, -.4, -.2);
  for (const x of [-3.0, -2.6, -2.2]) { B('oscuro', x - .01, x + .01, 2.0, 3.17, -.31, -.29); }
  // lámparas colgantes del comedor (encienden con el salón)
  for (const x of [-3.0, -2.6, -2.2]) { const g = new THREE.CylinderGeometry(.09, .13, .2, 14); g.translate(x, 1.95, -.3); g.userData.mundo = false; poner('salon_foco', g); LUZ.salon.brillos.push(x, 1.85, -.3); }
  for (let x = -9; x <= -1.6; x += 2.3) for (const z of [-3, -.5, 2.2, 3.7]) foco('salon', x, 3.16, z, z > 3);
  // cine: pantalla, dos filas de butacas rojas sobre tarima, tiras de led
  B('cine_pared', -.95, 4.45, 0, 3.2, -4.45, -4.4);
  B('cine_suelo', -.95, 4.45, .03, .38, 1.2, 4.4); B('ledCine', -.95, 4.45, .36, .39, 1.18, 1.21);
  B('ledCine', -.9, 4.4, 3.0, 3.04, -4.4, -4.32); B('ledCine', -.9, 4.4, 3.0, 3.04, 4.32, 4.4);
  for (const [z, y] of [[-.6, .03], [2.4, .38]]) for (const x of [.35, 1.75, 3.15]) {
    B('butaca', x - .45, x + .45, y, y + .46, z - .5, z + .45); B('butaca', x - .45, x + .45, y, y + 1.05, z + .3, z + .55);
    B('oscuro', x - .52, x - .44, y, y + .66, z - .5, z + .55); B('oscuro', x + .44, x + .52, y, y + .66, z - .5, z + .55);
  }
  for (let x = -.2; x <= 4; x += 1.4) for (const z of [-2.5, 1, 3.6]) foco('cine', x, 3.16, z, z > 3);
  for (const z of [-2, 1.5]) foco('hall', 6.3, 3.16, z, false); foco('hall', 5.3, 3.16, 3.7);

  // planta alta: caja blanca volada (x -4..9, z -5.5..3.5)
  B('estuco', -4, 9, 3.5, 6.6, -5.5, -5.2);
  B('estuco', -4, -3.7, 3.5, 6.6, -5.5, -.8); B('estuco', -4, -3.7, 3.5, 6.6, 1.6, 3.5); B('estuco', -4, -3.7, 3.5, 3.8, -.8, 1.6); B('estuco', -4, -3.7, 6.25, 6.6, -.8, 1.6);
  B('cristal', -3.9, -3.86, 3.8, 6.25, -.8, 1.6);
  B('madera', 8.7, 9, 3.5, 6.6, -5.5, 3.5);
  B('estuco', -4, 9, 6.25, 6.6, 2.95, 3.5); B('estuco', -4, 9, 3.5, 3.55, 2.95, 3.5);
  B('estuco', -4, -3.4, 3.5, 6.6, 2.95, 3.5); B('estuco', 2.3, 2.7, 3.5, 6.6, 2.95, 3.5); B('estuco', 8.4, 9, 3.5, 6.6, 2.95, 3.5);
  B('estuco', -4.4, 9.4, 6.6, 6.9, -5.9, 3.9); B('grava', -4.2, 9.2, 6.9, 6.93, -5.7, 3.7);
  B('cristal', -3.4, 8.4, 3.55, 6.25, 3.0, 3.04);
  for (const x of [-.55, 5.55]) B('perfil', x - .03, x + .03, 3.55, 6.25, 2.98, 3.06);
  B('perfil', -3.4, 8.4, 6.2, 6.25, 2.97, 3.07); B('perfil', -3.4, 8.4, 3.55, 3.6, 2.97, 3.07);
  for (let x = 5.7; x < 8.4; x += .17) B('madera', x, x + .05, 3.55, 6.25, 3.15, 3.28);  // lamas
  B('perfil', 5.6, 8.4, 6.17, 6.25, 3.12, 3.3);
  // dormitorios
  const dorm = (e, x0, x1) => { B(`${e}_suelo`, x0, x1, 3.5, 3.53, -5.2, 2.95); B(`${e}_techo`, x0, x1, 6.57, 6.6, -5.2, 2.95); B(`${e}_pared`, x0, x1, 3.5, 6.6, -5.2, -5.15); };
  dorm('d1', -3.7, 2.3); dorm('d2', 2.7, 8.7);
  B('d1_pared', 2.25, 2.3, 3.5, 6.6, -5.2, 2.95); B('d2_pared', 2.7, 2.75, 3.5, 6.6, -5.2, 2.95); B('d1_pared', -3.7, -3.65, 3.5, 6.6, -5.2, -.8); B('d1_pared', -3.7, -3.65, 3.5, 6.6, 1.6, 2.95); B('d1_pared', -3.7, -3.65, 3.5, 3.8, -.8, 1.6); B('d1_pared', -3.7, -3.65, 6.25, 6.6, -.8, 1.6); B('d2_pared', 8.65, 8.7, 3.5, 6.6, -5.2, 2.95);
  for (const [x0, x1] of [[-1.6, .6], [4.6, 6.8]]) {
    B('cama', x0, x1, 3.53, 3.98, -5.1, -2.9); B('maderaIn', x0 - .3, x1 + .3, 3.53, 4.7, -5.15, -5.02);
    B('oscuro', x0 - .75, x0 - .2, 3.53, 4.0, -5.1, -4.6); B('oscuro', x1 + .2, x1 + .75, 3.53, 4.0, -5.1, -4.6);
  }
  for (const [e, xs] of [['d1', [-2.8, -.5, 1.6]], ['d2', [3.4, 5.7, 7.9]]]) for (const x of xs) for (const z of [-3.5, 2.2]) foco(e, x, 6.56, z, z > 2);
  LUZ.d1.brillos.push(-1.85, 4.25, -4.85, .85, 4.25, -4.85); LUZ.d2.brillos.push(4.35, 4.25, -4.85, 7.05, 4.25, -4.85);
  // terraza sobre el salón con barandilla de vidrio
  B('trav', -10.3, -4, 3.5, 3.52, -4.95, 4.85);
  B('cristal', -10.4, -4, 3.52, 4.55, 4.86, 4.9); B('cristal', -10.45, -10.41, 3.52, 4.55, -5, 4.9);
  B('perfil', -10.45, -4, 3.5, 3.56, 4.84, 4.92);

  // luces led bajo los vuelos y balizas del jardín
  B('ledJardin', -10.3, 8.5, 3.18, 3.2, 4.85, 4.98); B('ledJardin', -4.3, 9.3, 6.58, 6.6, 3.72, 3.86);
  const balizas = [];
  for (const [x, z] of [[-11.5, 12.6], [-6, 12.6], [-.5, 12.6], [5, 12.6], [9.6, 12.6], [9.6, 6], [5.4, 5.2], [8.8, 5.2], [-11.6, 6.5], [-11.6, 0]]) {
    B('perfil', x - .07, x + .07, 0, .62, z - .07, z + .07); B('ledJardin', x - .075, x + .075, .5, .56, z - .075, z + .075); balizas.push(x, .55, z);
  }
  // tumbonas
  for (const x of [4.6, 6.2]) {
    B('blanco', x, x + .7, .18, .32, 8.0, 9.9); B('perfil', x + .05, x + .1, 0, .2, 8.1, 9.8); B('perfil', x + .6, x + .65, 0, .2, 8.1, 9.8);
    const g = new THREE.BoxGeometry(.7, .12, .8); g.rotateX(-.65); g.translate(x + .35, .52, 8.1); poner('blanco', g);
  }
  // jardineras con arbusto junto a la puerta
  for (const x of [5.4, 8.6]) { B('perfil', x - .4, x + .4, 0, .7, 5.6, 6.4); const g = new THREE.IcosahedronGeometry(.62, 2); g.scale(1, .85, 1); g.translate(x, 1.1, 6); g.userData.mundo = false; poner('seto', g); }
  // setos y cipreses
  B('seto', -13.2, -12.4, -.35, 1.3, -9, 13); B('seto', 10.4, 11.2, -.35, 1.3, -9, 13); B('seto', -13.2, 11.2, -.35, 1.3, -9.8, -9);
  const perfilC = [[0, 0], [.42, .15], [.6, 1.4], [.62, 3.2], [.5, 5], [.28, 6.4], [.05, 7.2], [0, 7.3]].map(([r, y]) => new THREE.Vector2(r, y));
  const r = azar(77);
  for (const [x, z] of [[-11.6, -7.6], [-9.4, -8.2], [-7.1, -7.8], [3.5, -8.1], [6.2, -7.6], [8.9, -8.2], [11.8, -6.6], [-14.2, 1.8], [-14.4, 5.6], [12.6, 2.6]]) {
    const g = new THREE.LatheGeometry(perfilC, 9); const s = .8 + r() * .4; g.scale(s, .85 + r() * .35, s); g.rotateY(r() * 6); g.translate(x, -.35, z); g.userData.mundo = false; poner('cipres', g);
  }

  // mallas
  const grupo = new THREE.Group(), sinSombra = new Set(['cristal', 'cesped', 'ledCine', 'ledJardin', 'gres']);
  for (const [k, lista] of PIEZAS) {
    const m = new THREE.Mesh(juntar(lista), MATS[k]);
    const interior = /_(suelo|pared|techo|foco)$/.test(k) || ['sofa', 'cama', 'alfombra', 'tele', 'butaca', 'maderaIn'].includes(k);
    m.castShadow = !sinSombra.has(k) && !interior && !k.endsWith('_foco'); m.receiveShadow = k !== 'cristal' && !k.endsWith('_foco');
    if (k === 'cipres') MATS.cipres.map.repeat.set(4, 3);
    grupo.add(m);
  }
  // agua de la piscina
  const agua = new THREE.Mesh(new THREE.PlaneGeometry(12, 3.5), std({
    color: '#0d4a5a', roughness: .05, metalness: .1, normalMap: normalAgua(), normalScale: new THREE.Vector2(.35, .35), transparent: true, opacity: .9, envMapIntensity: 1.5, emissive: '#2fc6ee', emissiveIntensity: 0,
  }));
  agua.material.normalMap.repeat.set(3, 1); agua.rotation.x = -Math.PI / 2; agua.position.set(-3, -.12, 8.75); agua.receiveShadow = true; grupo.add(agua);
  // pantalla del cine
  const pantalla = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.94), new THREE.MeshBasicMaterial({ map: pelicula(), color: '#000' }));
  pantalla.position.set(1.75, 1.85, -4.38); grupo.add(pantalla);
  // led de la alarma junto a la puerta
  const alarma = new THREE.Mesh(new THREE.BoxGeometry(.1, .14, .03), new THREE.MeshBasicMaterial({ color: '#1f8f4a' }));
  alarma.position.set(7.8, 1.35, 4.52); grupo.add(alarma);
  return { grupo, agua, pantalla, alarma, balizas };
}

/* ---------- estores: uno por paño, bajan desde arriba ---------- */
function estores(grupo) {
  const lista = [];
  const tela = e => std({ color: '#d6cfc3', roughness: 1, side: THREE.DoubleSide, emissive: CALIDO, emissiveIntensity: 0, envMapIntensity: .4 });
  const T = {}; for (const e of ['salon', 'cine', 'd1', 'd2']) T[e] = tela(e);
  const poner1 = (e, x, z, ancho, alto, top, rotY = 0) => {
    const g = new THREE.PlaneGeometry(ancho, alto); g.translate(0, -alto / 2, 0);
    const m = new THREE.Mesh(g, T[e]); m.position.set(x, top, z); m.rotation.y = rotY; grupo.add(m); lista.push({ e, m });
  };
  for (const [a, b] of [[-10, -7], [-7, -4], [-4, -1.1]]) poner1('salon', (a + b) / 2, 4.3, b - a - .06, 3.08, 3.12);
  for (const [a, b] of [[-4.5, -1.5], [-1.5, 1.5], [1.5, 4.4]]) poner1('salon', -9.88, (a + b) / 2, b - a - .06, 3.08, 3.12, Math.PI / 2);
  for (const [a, b] of [[-.88, 1.72], [1.78, 4.35]]) poner1('cine', (a + b) / 2, 4.3, b - a - .04, 3.08, 3.12);
  for (const [a, b] of [[-3.4, -.58], [-.52, 2.3]]) poner1('d1', (a + b) / 2, 2.9, b - a - .04, 2.62, 6.18);
  poner1('d1', -3.8, .4, 2.4, 2.4, 6.22, Math.PI / 2);
  for (const [a, b] of [[2.7, 5.52], [5.58, 8.4]]) poner1('d2', (a + b) / 2, 2.9, b - a - .04, 2.62, 6.18);
  return { lista, T };
}

/* ---------- cielo de atardecer para los reflejos ---------- */
const SOL = new THREE.Vector3(-30, 10, 12);
function cielo() {
  const s = new THREE.Scene();
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: { sol: { value: SOL.clone().normalize() } },
    vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 v;uniform vec3 sol;void main(){float y=v.y;vec3 hor=vec3(.95,.7,.5),mid=vec3(.55,.6,.72),zen=vec3(.16,.24,.42),tie=vec3(.09,.08,.07);
      vec3 c=y>0.?mix(hor,mix(mid,zen,smoothstep(.12,.7,y)),smoothstep(0.,.2,y)):mix(hor*.45,tie,smoothstep(0.,-.12,y));
      float d=max(dot(v,sol),0.);c+=vec3(1.,.72,.42)*pow(d,90.)*10.+vec3(1.,.55,.3)*pow(d,5.)*.5;gl_FragColor=vec4(c,1.);}`,
  });
  s.add(new THREE.Mesh(new THREE.SphereGeometry(50, 48, 24), m)); return s;
}

/* ---------- escenas ---------- */
export const ESCENAS = {
  llegar: { luz: { salon: 1, cine: .35, hall: 1, d1: .45, d2: 0 }, estor: { salon: 0, cine: 0, d1: 0, d2: 0 }, pantalla: 0, jardin: 1, piscina: 1, sol: 1, alarma: 0,
    txt: 'Salón y entrada encendidos, estores arriba, jardín y piscina iluminados.' },
  cine: { luz: { salon: .08, cine: 0, hall: .2, d1: 0, d2: 0 }, estor: { salon: 1, cine: 0, d1: 0, d2: 0 }, pantalla: 1, jardin: .45, piscina: .35, sol: null, alarma: 0,
    txt: 'Salón al 10 %, estores del salón abajo y sala de cine en modo proyección.' },
  noche: { luz: { salon: 0, cine: 0, hall: .18, d1: .3, d2: 0 }, estor: { salon: 0, cine: 1, d1: 1, d2: 1 }, pantalla: 0, jardin: .55, piscina: .6, sol: 0, alarma: 0,
    txt: 'Planta baja apagada, dormitorio al 30 %, estores de los dormitorios abajo y luces de paso en el jardín.' },
  salgo: { luz: { salon: 0, cine: 0, hall: 0, d1: 0, d2: 0 }, estor: { salon: 1, cine: 1, d1: 1, d2: 1 }, pantalla: 0, jardin: .18, piscina: 0, sol: null, alarma: 1,
    txt: 'Todo apagado, estores abajo y alarma conectada.' },
};

function iniciar() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' });
    if (!renderer.getContext()) throw new Error('sin webgl');
  } catch (e) { caja.classList.add('sin-3d'); return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, tactil ? 1.5 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;

  const HAZE_D = new THREE.Color(.56, .4, .28), HAZE_N = new THREE.Color(.012, .016, .03);
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(HAZE_D.clone(), 42, 88);
  const fondoU = { S: { value: 1 }, sol: { value: SOL.clone().normalize() } };
  const fondo = new THREE.Mesh(new THREE.SphereGeometry(600, 40, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: fondoU,
    vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 v;uniform float S;uniform vec3 sol;
      void main(){float y=v.y;vec3 haze=mix(vec3(.012,.016,.03),vec3(.56,.4,.28),S),mid=mix(vec3(.006,.009,.02),vec3(.36,.36,.44),S),zen=mix(vec3(.002,.003,.008),vec3(.09,.14,.3),S);
      vec3 c=y>0.?mix(haze,mix(mid,zen,smoothstep(.1,.6,y)),smoothstep(0.,.16,y)):haze;
      float d=max(dot(v,sol),0.);c+=vec3(1.,.7,.4)*(pow(d,7.)*.5+pow(d,300.)*4.)*S;
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      }` }));
  fondo.renderOrder = -1; fondo.frustumCulled = false; scene.add(fondo);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(cielo(), .02).texture; pm.dispose();

  const sol = new THREE.DirectionalLight('#ffbb73', 4.2); sol.position.copy(SOL); sol.target.position.set(-1, 0, 3);
  sol.castShadow = true; sol.shadow.mapSize.set(tactil ? 1024 : 2048, tactil ? 1024 : 2048);
  Object.assign(sol.shadow.camera, { left: -19, right: 19, top: 17, bottom: -15, near: 5, far: 80 }); sol.shadow.bias = -.0004; sol.shadow.normalBias = .035;
  scene.add(sol, sol.target);
  const cieloLuz = new THREE.HemisphereLight('#8fa8e0', '#3b3026', .45); scene.add(cieloLuz);

  const { grupo, agua, pantalla, alarma, balizas } = construir(); scene.add(grupo);
  const { lista: listaEstores, T: telas } = estores(grupo);

  // luces puntuales (siempre presentes para no recompilar; solo cambia la intensidad)
  const PL = {
    salon: [-5.5, 2.6, 3.4], cine: [1.75, 2.4, 2.5], hall: [6.4, 2.6, 2.5], d1: [-.5, 5.8, 1.5], d2: [5.7, 5.8, 1.5],
  };
  const puntos = {};
  for (const [e, p] of Object.entries(PL)) { const l = new THREE.PointLight(CALIDO, 0, 13, 2); l.position.set(...p); scene.add(l); puntos[e] = l; }
  const luzPisc = new THREE.PointLight('#41d2ff', 0, 9, 2); luzPisc.position.set(-3, .3, 8.75); scene.add(luzPisc);

  // halos de luz (un objeto por estancia)
  const halo = (arr, color, tam) => {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
    const m = new THREE.PointsMaterial({ map: brillo, color, size: tam, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: true });
    const p = new THREE.Points(g, m); scene.add(p); return m;
  };
  const halos = {}; for (const e of ESTANCIAS) halos[e] = halo(LUZ[e].brillos, '#ffcf96', .95);
  const haloJardin = halo(balizas, '#ffd9a8', 1.2);

  const cam = new THREE.PerspectiveCamera(26, 1, .5, 900);
  const objetivo = new THREE.Vector3(-1, 2.3, 2.6);
  let dist = 40, zf = 1;
  function medir() {
    const w = lienzo.clientWidth || 1, h = lienzo.clientHeight || 1; renderer.setSize(w, h, false);
    const ancho = w > 700, fw = ancho ? w * 1.16 : w, fh = ancho ? h * 1.1 : h; cam.aspect = fw / fh;
    const vf = cam.fov * G, hf = 2 * Math.atan(Math.tan(vf / 2) * cam.aspect);
    dist = Math.max((cam.aspect < 1.1 ? 13.8 : 17.5) / Math.tan(hf / 2), 10 / Math.tan(vf / 2)); scene.fog.near = dist + 4; scene.fog.far = dist + 70;
    if (ancho) cam.setViewOffset(fw, fh, 0, fh - h, w, h); else cam.clearViewOffset();
    cam.updateProjectionMatrix();
  }
  medir(); new ResizeObserver(medir).observe(lienzo);

  // estado actual y objetivo
  const ahora = { luz: { ...ESCENAS.llegar.luz }, estor: { ...ESCENAS.llegar.estor }, pantalla: 0, jardin: 1, piscina: 1, sol: 1, alarma: 0 };
  const meta = JSON.parse(JSON.stringify(ahora));
  let actual = 'llegar';
  function escena(n) {
    const s = ESCENAS[n]; if (!s) return; actual = n;
    Object.assign(meta.luz, s.luz); Object.assign(meta.estor, s.estor);
    for (const k of ['pantalla', 'jardin', 'piscina', 'alarma']) meta[k] = s[k];
    if (s.sol !== null) meta.sol = s.sol;
    if (quieto) { Object.assign(ahora.luz, meta.luz); Object.assign(ahora.estor, meta.estor); for (const k of ['pantalla', 'jardin', 'piscina', 'alarma', 'sol']) ahora[k] = meta[k]; }
    pedir();
  }

  const C = new THREE.Color(), OFF = new THREE.Color('#1c1b19'), LUNA = new THREE.Color('#7f96c9'), SOLC = new THREE.Color('#ffbb73');
  const CIELO_D = new THREE.Color('#8fa8e0'), CIELO_N = new THREE.Color('#33436e'), AZUL = new THREE.Color('#6aa7ff'), AMBAR = new THREE.Color('#ff9d4d');
  function aplicar() {
    const S = ahora.sol;
    sol.intensity = .45 + 3.75 * S; sol.color.copy(LUNA).lerp(SOLC, S);
    cieloLuz.intensity = .15 + .3 * S; cieloLuz.color.copy(CIELO_N).lerp(CIELO_D, S);
    scene.environmentIntensity = .08 + .5 * S;
    fondoU.S.value = S; scene.fog.color.copy(HAZE_N).lerp(HAZE_D, S);
    for (const e of ESTANCIAS) {
      const L = ahora.luz[e];
      MATS[`${e}_pared`].emissiveIntensity = L * (e === 'cine' ? 1.2 : 3.2);
      MATS[`${e}_suelo`].emissiveIntensity = L * .85;
      MATS[`${e}_techo`].emissiveIntensity = L * .7;
      MATS[`${e}_foco`].color.copy(OFF).lerp(C.set('#fff1dc').multiplyScalar(4), Math.min(1, L * 1.6));
      halos[e].opacity = Math.min(1, L * 1.3);
      puntos[e].intensity = L * (e === 'salon' ? 26 : 16);
    }
    const P = ahora.pantalla;
    pantalla.material.color.setScalar(.02 + P * 3.4);
    MATS.cine_pared.emissive.copy(CALIDO).lerp(AZUL, P); MATS.cine_pared.emissiveIntensity += P * .55; MATS.cine_suelo.emissive.copy(CALIDO).lerp(AZUL, P * .7); MATS.cine_suelo.emissiveIntensity += P * .25;
    puntos.cine.color.copy(CALIDO).lerp(AZUL, P); puntos.cine.intensity += P * 14;
    MATS.ledCine.color.copy(OFF).lerp(C.copy(AMBAR).multiplyScalar(2.4), Math.min(1, Math.max(P * .85, ahora.luz.cine)));
    for (const { e, m } of listaEstores) { const v = ahora.estor[e]; m.visible = v > .004; m.scale.y = Math.max(.004, v); }
    for (const e in telas) telas[e].emissiveIntensity = ahora.luz[e] * .55 + (e === 'cine' ? P * .25 : 0);
    const J = ahora.jardin;
    MATS.ledJardin.color.copy(OFF).lerp(C.set('#ffe2b8').multiplyScalar(3), J); haloJardin.opacity = J * (1.1 - S * .45);
    const W = ahora.piscina;
    agua.material.emissiveIntensity = W * .85; MATS.gres.emissiveIntensity = W * 1.1; luzPisc.intensity = W * 9;
    alarma.material.color.set(ahora.alarma > .5 ? '#ff2a2a' : '#1f8f4a').multiplyScalar(1.6);
  }

  // giro: solo, ~20°/s; se para al tocar y vuelve a los 3 s
  let az = -28 * G, el = 16 * G, auto = !quieto, reanudar = 0, arrastre = null;
  lienzo.addEventListener('pointerdown', e => { arrastre = { x: e.clientX, y: e.clientY, id: e.pointerId }; auto = false; clearTimeout(reanudar); try { lienzo.setPointerCapture(e.pointerId); } catch (_) {} pedir(); });
  lienzo.addEventListener('pointermove', e => {
    if (!arrastre || e.pointerId !== arrastre.id) return;
    const dx = e.clientX - arrastre.x, dy = e.clientY - arrastre.y; arrastre.x = e.clientX; arrastre.y = e.clientY;
    az -= dx * .0075; if (e.pointerType === 'mouse') el = Math.min(36 * G, Math.max(5 * G, el + dy * .004)); pedir();
  });
  const soltar = () => { if (!arrastre) return; arrastre = null; clearTimeout(reanudar); if (!quieto) reanudar = setTimeout(() => { auto = true; pedir(); }, 3000); };
  lienzo.addEventListener('pointerup', soltar); lienzo.addEventListener('pointercancel', soltar); lienzo.addEventListener('lostpointercapture', soltar);

  let visible = true, corriendo = false, t0 = 0, frames = 0, sombra = false;
  const acerca = (a, b, k) => a + (b - a) * k;
  function paso(t) {
    if (!visible || document.hidden) { corriendo = false; return; }
    const dt = t0 ? Math.min(.05, (t - t0) / 1000) : .016; t0 = t;
    if (auto) az += 20 * G * dt;
    const k = 1 - Math.exp(-dt * 2.4), kE = 1 - Math.exp(-dt * 1.3), kS = 1 - Math.exp(-dt * 1.5);
    let mueve = auto || !!arrastre;
    for (const e of ESTANCIAS) { const d = meta.luz[e] - ahora.luz[e]; if (Math.abs(d) > .002) { ahora.luz[e] = acerca(ahora.luz[e], meta.luz[e], k); mueve = true; } else ahora.luz[e] = meta.luz[e]; }
    for (const e in meta.estor) { const d = meta.estor[e] - ahora.estor[e]; if (Math.abs(d) > .002) { ahora.estor[e] += Math.sign(d) * Math.min(Math.abs(d), dt * .45 + Math.abs(d) * kE * .3); mueve = true; } else ahora.estor[e] = meta.estor[e]; }
    for (const q of ['pantalla', 'jardin', 'piscina', 'alarma']) { if (Math.abs(meta[q] - ahora[q]) > .002) { ahora[q] = acerca(ahora[q], meta[q], k); mueve = true; } else ahora[q] = meta[q]; }
    if (Math.abs(meta.sol - ahora.sol) > .002) { ahora.sol = acerca(ahora.sol, meta.sol, kS); mueve = true; } else ahora.sol = meta.sol;
    aplicar();
    if (!quieto) { agua.material.normalMap.offset.x = t * .00002; agua.material.normalMap.offset.y = t * .000013; mueve = true; }
    cam.position.set(objetivo.x + Math.sin(az) * Math.cos(el) * dist * zf, objetivo.y + Math.sin(el) * dist * zf, objetivo.z + Math.cos(az) * Math.cos(el) * dist * zf);
    cam.lookAt(objetivo); fondo.position.copy(cam.position);
    if (!sombra) { renderer.shadowMap.needsUpdate = true; sombra = true; }
    renderer.render(scene, cam); frames++;
    if (mueve) requestAnimationFrame(paso); else corriendo = false;
  }
  function pedir() { if (!corriendo && visible && !document.hidden) { corriendo = true; t0 = 0; requestAnimationFrame(paso); } }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) pedir(); }).observe(caja);
  document.addEventListener('visibilitychange', pedir);
  aplicar(); pedir();
  caja.classList.add('lista'); if (tactil) { const p = caja.querySelector('.pista'); if (p) p.textContent = 'Deslice para girar la casa'; }
  return { escena, ver(a, e, z) { az = a * G; if (e != null) el = e * G; if (z) zf = z; auto = false; pedir(); }, get az() { return az / G; }, get frames() { return frames; }, get actual() { return actual; }, get auto() { return auto; }, ahora };
}

const api = iniciar();
window.casa3d = api;

// botonera
const panel = document.querySelector('.panel');
if (panel) {
  const estado = panel.querySelector('.panel-estado');
  panel.addEventListener('click', e => {
    const b = e.target.closest('button[data-escena]'); if (!b) return;
    for (const o of panel.querySelectorAll('button[data-escena]')) o.setAttribute('aria-pressed', o === b ? 'true' : 'false');
    if (estado) estado.textContent = ESCENAS[b.dataset.escena].txt;
    if (api) api.escena(b.dataset.escena);
  });
}
