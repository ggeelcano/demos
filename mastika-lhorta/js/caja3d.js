// La caja de madera y la física de lo que cae dentro.
import * as THREE from 'three';
import { RoomEnvironment } from './vendor/addons/environments/RoomEnvironment.js';
import { modelo, azar } from './verduras3d.js';

export const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const fino = matchMedia('(pointer: fine)').matches;

/* ---------- lienzo común: luces, arrastre y giro solo ---------- */
export function lienzo(cont, { fov = 26, sombras = fino, yaw = 0 } = {}) {
  const ren = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  ren.toneMapping = THREE.NeutralToneMapping; ren.toneMappingExposure = 1.06;
  if (sombras) { ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap; }
  const cv = ren.domElement; cv.className = 'lienzo3d'; cv.setAttribute('aria-hidden', 'true'); cont.appendChild(cv);
  const esc = new THREE.Scene(); const pm = new THREE.PMREMGenerator(ren); esc.environment = pm.fromScene(new RoomEnvironment(), .04).texture; esc.environmentIntensity = .62;
  const sol = new THREE.DirectionalLight('#fff0d4', 2.7); sol.position.set(5, 10, 7); esc.add(sol); esc.add(sol.target);
  if (sombras) { sol.castShadow = true; sol.shadow.mapSize.set(1536, 1536); const c = sol.shadow.camera; c.left = -9; c.right = 9; c.top = 9; c.bottom = -7; c.near = 1; c.far = 34; sol.shadow.bias = -.0008; sol.shadow.normalBias = .03; sol.shadow.radius = 4; }
  const cielo = new THREE.HemisphereLight('#eaf4ff', '#8a6a48', .55); esc.add(cielo);
  const contra = new THREE.DirectionalLight('#dfeeff', .9); contra.position.set(-6, 5, -7); esc.add(contra);
  const mesa = new THREE.Group(); esc.add(mesa);
  const cam = new THREE.PerspectiveCamera(fov, 1, .5, 120);
  const est = { yaw, vel: 0, meta: null, tocado: -9999, arrastra: false, girar: 1, balanceo: 0 };
  const vista = { x: 0, y: 0, z: 0, ancho: 10, alto: 6, inc: .3 }; let util = null; let W = 0, H = 0;
  function medir() { const w = cont.clientWidth, h = cont.clientHeight; if (!w || !h) return; W = w; H = h; ren.setPixelRatio(calidad ? 1 : Math.min(devicePixelRatio || 1, fino ? 2 : 1.75)); ren.setSize(w, h, false); }
  function camara() {
    const u = util ? util(W, H) : { w: W, h: H, dx: 0, dy: 0 }; cam.aspect = W / H; const t = Math.tan(THREE.MathUtils.degToRad(fov / 2));
    const d = Math.max(vista.alto / 2 / t * (H / u.h), vista.ancho / 2 / (t * cam.aspect) * (W / u.w));
    cam.position.set(vista.x, vista.y + Math.sin(vista.inc) * d, vista.z + Math.cos(vista.inc) * d); cam.lookAt(vista.x, vista.y, vista.z); cam.setViewOffset(W, H, -u.dx, -u.dy, W, H); cam.updateProjectionMatrix();
  }
  let px = 0; cv.style.touchAction = 'pan-y';
  cv.addEventListener('pointerdown', e => { est.arrastra = true; est.meta = null; est.vel = 0; px = e.clientX; est.tocado = performance.now(); try { cv.setPointerCapture(e.pointerId); } catch {} cv.classList.add('agarrado'); });
  cv.addEventListener('pointermove', e => { if (!est.arrastra) return; const dx = e.clientX - px; px = e.clientX; est.yaw += dx * .008; est.vel = dx * .008; est.tocado = performance.now(); pedir(); });
  const soltar = () => { if (!est.arrastra) return; est.arrastra = false; est.tocado = performance.now(); cv.classList.remove('agarrado'); };
  cv.addEventListener('pointerup', soltar); cv.addEventListener('pointercancel', soltar);
  let calidad = 0, lentos = 0, vistos = 0; // 0 normal, 1 sin sombras y a resolución 1
  function aligera() { calidad = 1; ren.setPixelRatio(1); if (ren.shadowMap.enabled) { ren.shadowMap.enabled = false; sol.castShadow = false; esc.traverse(o => { if (o.material) for (const m of [].concat(o.material)) m.needsUpdate = true; }); } ren.setSize(W, H, false); }
  let visible = false, raf = 0, ult = 0, t0 = 0; let primera; const alFrame = [];
  function pedir() { if (visible && !raf && !document.hidden) raf = requestAnimationFrame(paso); }
  const dos = Math.PI * 2;
  function paso(t) {
    raf = 0; const real = ult ? t - ult : 0; if (real && !calidad) { vistos++; if (real > 42) lentos++; if (vistos >= 50) { if (lentos > 30) aligera(); vistos = lentos = 0; } } const dt = Math.min(.05, ult ? (t - ult) / 1000 : .016); ult = t; t0 += dt; const ahora = performance.now();
    if (!est.arrastra && Math.abs(est.vel) > .0006) { est.yaw += est.vel; est.vel *= Math.pow(.02, dt); }
    const libre = !est.arrastra && ahora - est.tocado > 3000;
    if (est.meta !== null && !est.arrastra && (libre || est.tocado < 0)) { let d = (est.meta + Math.sin(t0 * .6) * est.balanceo - est.yaw) % dos; if (d > Math.PI) d -= dos; if (d < -Math.PI) d += dos; est.yaw += d * Math.min(1, dt * 2.6); }
    else if (est.girar && libre && !quieto) est.yaw += dt * .35 * est.girar; // ≈ 20° por segundo
    for (const f of alFrame) f(dt, t0);
    mesa.rotation.y = est.yaw; camara(); ren.render(esc, cam);
    if (primera) { const p = primera; primera = null; p(); }
    pedir();
  }
  new IntersectionObserver(es => { visible = es[0].isIntersecting; ult = 0; pedir(); }, { rootMargin: '60px' }).observe(cont);
  document.addEventListener('visibilitychange', () => { ult = 0; pedir(); });
  new ResizeObserver(() => { medir(); pedir(); }).observe(cont); medir();
  const v = new THREE.Vector3();
  return { ren, esc, cam, mesa, cv, est, vista, sol, cielo, pedir, medir, alFrame, lista: new Promise(r => { primera = r; }), set util(f) { util = f; }, get W() { return W; }, get H() { return H; }, punto(p, obj = mesa) { v.copy(p).applyMatrix4(obj.matrixWorld).project(cam); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, z: v.z }; } };
}

/* ---------- la caja ---------- */
export const CAJA = { L: 4.9, D: 3.1, H: 1.4 };
let maderaTx;
function madera() {
  if (maderaTx) return maderaTx; const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d'); const R = azar(5);
  x.fillStyle = '#e3c593'; x.fillRect(0, 0, 512, 128);
  for (let i = 0; i < 90; i++) { x.strokeStyle = `rgba(${150 + R() * 40},${100 + R() * 30},${55 + R() * 20},${.06 + R() * .16})`; x.lineWidth = .6 + R() * 1.8; x.beginPath(); const y = R() * 128, a = R() * 5, f = .004 + R() * .01; for (let k = 0; k <= 512; k += 16) x.lineTo(k, y + Math.sin(k * f + a) * 5); x.stroke(); }
  for (let i = 0; i < 4; i++) { const kx = R() * 512, ky = R() * 128; const g = x.createRadialGradient(kx, ky, 1, kx, ky, 9); g.addColorStop(0, 'rgba(90,52,24,.75)'); g.addColorStop(.5, 'rgba(120,76,38,.4)'); g.addColorStop(1, 'rgba(150,100,55,0)'); x.fillStyle = g; x.beginPath(); x.ellipse(kx, ky, 11, 8, 0, 0, 7); x.fill(); }
  maderaTx = new THREE.CanvasTexture(c); maderaTx.colorSpace = THREE.SRGBColorSpace; maderaTx.wrapS = maderaTx.wrapT = THREE.RepeatWrapping; maderaTx.anisotropy = 4; return maderaTx;
}
export function crearCaja(base = '') {
  const g = new THREE.Group(), { L, D, H } = CAJA; const tonos = ['#ffffff', '#f4e6cf', '#fdf2e0', '#eddcc0'].map(c => new THREE.MeshStandardMaterial({ map: madera(), color: c, roughness: .82 })); let k = 0;
  const tabla = (w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), tonos[k++ % 4]); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  for (let i = 0; i < 5; i++) tabla(L + .1, .07, D / 5 - .06, 0, -.035, (i - 2) * D / 5); // fondo
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) tabla(L + .26, H / 3 - .07, .08, 0, H / 3 * (i + .5), s * (D / 2 + .04)); // largos
    const alto = H + .16; for (let i = 0; i < 2; i++) tabla(.1, alto / 2 - .04, D, s * (L / 2 + .05), alto / 2 * (i + .5), 0); // testeros
    for (const z of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(.34, 0); sh.lineTo(0, .34); sh.closePath(); const p = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: H + .16, bevelEnabled: false }).rotateX(-Math.PI / 2), tonos[1]); p.scale.set(-s, 1, z); p.position.set(s * L / 2, 0, z * D / 2); p.castShadow = true; p.material = tonos[1].clone(); p.material.side = THREE.DoubleSide; g.add(p); }
  }
  new THREE.TextureLoader().load(base + 'img/logo-oscuro.png', tx => { tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; const a = tx.image.width / tx.image.height; const mat = new THREE.MeshStandardMaterial({ map: tx, transparent: true, roughness: .9, polygonOffset: true, polygonOffsetFactor: -2 });
    const h = .42; for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(h * a, h), mat); m.position.set(0, H * .5, s * (D / 2 + .084)); if (s < 0) m.rotation.y = Math.PI; g.add(m); const n = new THREE.Mesh(new THREE.PlaneGeometry(h * a, h), mat); n.position.set(s * (L / 2 + .104), (H + .16) * .75, 0); n.rotation.y = s * Math.PI / 2; n.scale.setScalar(.95); g.add(n); } });
  return g;
}

const COPA = { zanahoriaManojo: 1.9, zanahoriaMorada: 1.9, zanahoriaPlanta: 2, remolacha: 1.35, rabano: 1.4, cebollaTierna: 1.5, espinaca: 1.35, hinojo: 1.2, acelga: 1.35, acelgaRoja: 1.35, kale: 1.3, puerro: 1.4, apio: 1.2 };
/* ---------- física sencilla: cada pieza es una bola o una fila de bolas ---------- */
const CENTRO = { zanahoriaManojo: .45, zanahoriaMorada: .45, cebollaTierna: .25, remolacha: .55, rabano: .3, zanahoriaPlanta: .4, hinojo: .4, colirrabano: .3, puerro: .1, nabo: .1 };
// largo que ocupa con sus hojas, para que no asomen por las tablas
const LARGO = { zanahoriaManojo: 2.3, zanahoriaMorada: 2.3, zanahoriaPlanta: 2.2, remolacha: 1.5, rabano: 1, cebollaTierna: 2.2, hinojo: 1.4, colirrabano: .7, huevos: .6, huevos12: 1.3 };
const UP = new THREE.Vector3(0, 1, 0), EX = new THREE.Vector3(1, 0, 0), T1 = new THREE.Vector3(), T2 = new THREE.Vector3(), Q1 = new THREE.Quaternion();
export class Pila {
  constructor({ alto = 4.2 } = {}) { this.raiz = new THREE.Group(); this.b = []; this.cola = []; this.reloj = 0; this.quieto = 0; this.R = azar(11); this.alto = alto; this.n = 0; }
  poner(clave, id, variante) { this.cola.push({ clave, id, variante: variante ?? 1 + (this.n++ % 3) }); this.quieto = 0; }
  _crear({ clave, id, variante }) {
    const m = modelo(clave, variante), R = this.R; const plano = m.plano, largo = plano ? (LARGO[clave] ?? m.r * .8) : (LARGO[clave] ?? m.largo); const r = plano ? .36 : m.r; const k = largo ? Math.min(4, Math.max(2, Math.round(largo / (r * 1.4)) + 1)) : 1;
    const eje = plano ? T1.set(Math.cos(R() * .5 - .25), 0, Math.sin(R() * .5 - .25)) : T1.set(R() * 2 - 1, (R() - .5) * .5, (R() - .5) * 1.1).normalize();
    const mx = Math.max(.2, CAJA.L / 2 - .7 - largo * .3), mz = Math.max(.1, CAJA.D / 2 - .7 - largo * .15); const cx = (R() * 2 - 1) * mx, cz = (R() * 2 - 1) * mz;
    const p = [], v = [], off = []; for (let i = 0; i < k; i++) { const o = k > 1 ? (i / (k - 1) - .5) * largo : 0; off.push(o); p.push(new THREE.Vector3(cx + eje.x * o, this.alto + eje.y * o, cz + eje.z * o)); v.push(new THREE.Vector3(0, -2, 0)); }
    const q = k > 1 ? new THREE.Quaternion().setFromUnitVectors(plano ? EX : UP, eje) : new THREE.Quaternion().setFromEuler(new THREE.Euler((R() - .5) * 1.4, R() * 6.28, (R() - .5) * 1.4)); if (k > 1 && !plano) q.multiply(Q1.setFromAxisAngle(UP, R() * 6.28));
    const o = new THREE.Group(); m.grupo.position.y = -(CENTRO[clave] || 0); o.add(m.grupo); this.raiz.add(o);
    this.b.push({ id, clave, o, p, v, pr: p.map(x => x.clone()), off, r, rs: off.map(o => o > .01 ? r * (COPA[clave] || 1) : r), k, eje: eje.clone(), q, masa: r * r * r * (k > 1 ? k * .6 : 1) * 10 + .2, dist: k > 1 ? largo / (k - 1) : 0, largo, plano, e: 1 });
  }
  quitar(id) { // quita una pieza de ese producto (la última que entró)
    const c = this.cola.findLastIndex(x => x.id === id); if (c >= 0) { this.cola.splice(c, 1); return; }
    for (let i = this.b.length - 1; i >= 0; i--) if (this.b[i].id === id && !this.b[i].fuera) { this.b[i].fuera = true; this.quieto = 0; return; }
  }
  vaciar() { this.cola.length = 0; for (const b of this.b) b.fuera = true; this.quieto = 0; }
  sacudir() { for (const b of this.b) for (const v of b.v) { v.x += (this.R() - .5) * 7; v.y += 3 + this.R() * 3; v.z += (this.R() - .5) * 5; } this.quieto = 0; }
  paso(dt, ritmo = .09) {
    this.reloj += dt; if (this.cola.length) { this.quieto = 0; if (this.reloj > ritmo) { this.reloj = 0; this._crear(this.cola.shift()); } }
    for (let i = this.b.length - 1; i >= 0; i--) { const b = this.b[i]; if (b.fuera) { b.e -= dt * 5; if (b.e <= 0) { this.raiz.remove(b.o); this.b.splice(i, 1); } else b.o.scale.setScalar(b.e); } }
    if (this.quieto > 1.2) return false;
    const n = 4, h = Math.min(dt, .033) / n; let vmax = 0; for (let s = 0; s < n; s++) vmax = this._sub(h);
    if (vmax < .35 && !this.cola.length) this.quieto += dt; else this.quieto = 0;
    for (const b of this.b) this._pintar(b); return true;
  }
  _sub(h) {
    const B = this.b, G = -16, lx = CAJA.L / 2, lz = CAJA.D / 2; let vmax = 0;
    for (const b of B) for (let i = 0; i < b.k; i++) { const v = b.v[i], p = b.p[i]; v.y += G * h; b.pr[i].copy(p); p.addScaledVector(v, h); }
    for (let it = 0; it < 3; it++) {
      for (const b of B) { for (let i = 0; i + 1 < b.k; i++) this._dist(b.p[i], b.p[i + 1], b.dist); if (b.k > 2) this._dist(b.p[0], b.p[b.k - 1], b.largo); }
      for (let a = 0; a < B.length; a++) { const A = B[a]; if (A.fuera) continue; for (let c = a + 1; c < B.length; c++) { const Z = B[c]; if (Z.fuera) continue; const wA = Z.masa / (A.masa + Z.masa), wZ = 1 - wA;
        for (let i = 0; i < A.k; i++) for (let j = 0; j < Z.k; j++) { const P = A.p[i], Q = Z.p[j], rr = (A.rs[i] + Z.rs[j]) * .9; const dx = Q.x - P.x, dy = Q.y - P.y, dz = Q.z - P.z, d2 = dx * dx + dy * dy + dz * dz; if (d2 < rr * rr && d2 > 1e-8) { const d = Math.sqrt(d2), f = (rr - d) / d * .9; P.x -= dx * f * wA; P.y -= dy * f * wA; P.z -= dz * f * wA; Q.x += dx * f * wZ; Q.y += dy * f * wZ; Q.z += dz * f * wZ; A.toca = Z.toca = 1; } } } }
      for (const b of B) for (let i = 0; i < b.k; i++) { const p = b.p[i], r = b.rs[i], ab = Math.max(0, p.y - CAJA.H) * .16; if (p.y < r) { p.y = r; b.toca = 1; } const mx = lx - r + ab, mz = lz - r + ab; if (p.x > mx) p.x = mx; else if (p.x < -mx) p.x = -mx; if (p.z > mz) p.z = mz; else if (p.z < -mz) p.z = -mz; }
    }
    for (const b of B) {
      const roz = b.toca ? .965 : .999; b.toca = 0;
      for (let i = 0; i < b.k; i++) { const v = b.v[i]; v.subVectors(b.p[i], b.pr[i]).divideScalar(h); v.x *= roz; v.z *= roz; v.y *= roz > .99 ? 1 : .97; const l = v.length(); if (l > 11) v.multiplyScalar(11 / l); if (l > vmax) vmax = l; }
      if (b.k === 1) { const v = b.v[0], l = Math.hypot(v.x, v.z); if (l > .04) { Q1.setFromAxisAngle(T2.set(v.z / l, 0, -v.x / l), l * h / b.r * .8); b.q.premultiply(Q1); } }
      else { T1.subVectors(b.p[b.k - 1], b.p[0]).normalize(); if (T1.dot(b.eje) < .99999) { Q1.setFromUnitVectors(b.eje, T1); b.q.premultiply(Q1).normalize(); b.eje.copy(T1); } }
    }
    return vmax;
  }
  _dist(a, b, d) { const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, f = (l - d) / l * .5; a.x += dx * f; a.y += dy * f; a.z += dz * f; b.x -= dx * f; b.y -= dy * f; b.z -= dz * f; }
  _pintar(b) { if (b.k === 1) b.o.position.copy(b.p[0]); else b.o.position.addVectors(b.p[0], b.p[b.k - 1]).multiplyScalar(.5); b.o.quaternion.copy(b.q); }
  simular(seg = 6) { for (let t = 0; t < seg; t += 1 / 60) { this.paso(1 / 60, .05); if (!this.cola.length && this.quieto > .4) break; } for (const b of this.b) this._pintar(b); }
}
