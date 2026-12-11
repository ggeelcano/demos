// La caja de madera y la física de lo que cae dentro.
import * as THREE from 'three';
import { RoomEnvironment } from './vendor/addons/environments/RoomEnvironment.js';
import { modelo, azar } from './verduras3d.js';
import { MADERA, tabla as tablaMadera, FONDO } from './foto3d.js';
export { FONDO };

export const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const fino = matchMedia('(pointer: fine)').matches;

/* ---------- lienzo común: luces, arrastre y giro solo ---------- */
export function lienzo(cont, { fov = 26, sombras = true, yaw = 0 } = {}) {
  const ren = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  ren.toneMapping = THREE.NeutralToneMapping; ren.toneMappingExposure = 1.06;
  if (sombras) { ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap; }
  const cv = ren.domElement; cv.className = 'lienzo3d'; cv.setAttribute('aria-hidden', 'true'); cont.appendChild(cv);
  const esc = new THREE.Scene(); const pm = new THREE.PMREMGenerator(ren); esc.environment = pm.fromScene(new RoomEnvironment(), .04).texture; esc.environmentIntensity = .62;
  const sol = new THREE.DirectionalLight('#fff0d4', 2.7); sol.position.set(5, 10, 7); esc.add(sol); esc.add(sol.target);
  if (sombras) { sol.castShadow = true; sol.shadow.mapSize.set(fino ? 2048 : 1024, fino ? 2048 : 1024); const c = sol.shadow.camera; c.left = -9; c.right = 9; c.top = 9; c.bottom = -7; c.near = 1; c.far = 34; sol.shadow.bias = -.0008; sol.shadow.normalBias = .03; sol.shadow.radius = 5; }
  const cielo = new THREE.HemisphereLight('#eaf4ff', '#8a6a48', .55); esc.add(cielo);
  const contra = new THREE.DirectionalLight('#dfeeff', .9); contra.position.set(-6, 5, -7); esc.add(contra);
  const mesa = new THREE.Group(); esc.add(mesa);
  // cielo: textura calculada a mano (el degradado de canvas lleva un tramado que al ampliarlo se nota)
  const N = 40, df = new Uint8Array(N * N * 4), tf = new THREE.DataTexture(df, N, N); tf.colorSpace = THREE.SRGBColorSpace; tf.minFilter = tf.magFilter = THREE.LinearFilter; esc.background = tf;
  const rgb = c => Array.isArray(c) ? c : [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const fondo = (c1, c2, radial) => { const A = rgb(c1), B = rgb(c2); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = radial ? Math.min(1, Math.hypot(x / N - .5, y / N - .6) / .8) : 1 - y / (N - 1), o = (y * N + x) * 4; for (let j = 0; j < 3; j++) df[o + j] = Math.round(A[j] + (B[j] - A[j]) * k); df[o + 3] = 255; } tf.needsUpdate = true; }; fondo('#fdeee0', '#e9f0d8');
  const cam = new THREE.PerspectiveCamera(fov, 1, .5, 120);
  const est = { yaw, vel: 0, meta: null, tocado: -9999, arrastra: false, girar: 1, balanceo: 0 };
  const vista = { x: 0, y: 0, z: 0, ancho: 10, alto: 6, inc: .3 }; let util = null; let W = 0, H = 0;
  function medir() { const w = cont.clientWidth, h = cont.clientHeight; if (!w || !h) return; W = w; H = h; ren.setPixelRatio(Math.min(Math.max(fino ? 1.5 : 1, devicePixelRatio || 1), calidad ? 1.1 : fino ? 2 : 1.75)); ren.setSize(w, h, false); }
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
  // las sombras se recalculan cada pocos cuadros; si aun así va justo, primero menos resolución y luego sin sombras
  let calidad = 0, lentos = 0, vistos = 0, cada = fino ? 2 : 3, cuadro = 0, preparado = false; ren.shadowMap.autoUpdate = false; ren.shadowMap.needsUpdate = true;
  function aligera() { calidad++; if (calidad === 1) { cada = 6; medir(); } else if (ren.shadowMap.enabled) { ren.shadowMap.enabled = false; sol.castShadow = false; esc.traverse(o => { if (o.material) for (const m of [].concat(o.material)) m.needsUpdate = true; }); } }
  let visible = false, raf = 0, ult = 0, t0 = 0; let primera; const alFrame = [];
  function pedir() { if (preparado && visible && !raf && !document.hidden) raf = requestAnimationFrame(paso); }
  const dos = Math.PI * 2;
  function paso(t) {
    raf = 0; const real = ult ? t - ult : 0; if (real && calidad < 2) { vistos++; if (real > 36 && real < 400) lentos++; if (vistos >= 60) { if (lentos > 34) aligera(); vistos = lentos = 0; } } const dt = Math.min(.05, ult ? (t - ult) / 1000 : .016); ult = t; t0 += dt; const ahora = performance.now();
    if (!est.arrastra && Math.abs(est.vel) > .0006) { est.yaw += est.vel; est.vel *= Math.pow(.02, dt); }
    const libre = !est.arrastra && ahora - est.tocado > 3000;
    if (est.meta !== null && !est.arrastra && (libre || est.tocado < 0)) { let d = (est.meta + Math.sin(t0 * .6) * est.balanceo - est.yaw) % dos; if (d > Math.PI) d -= dos; if (d < -Math.PI) d += dos; est.yaw += d * Math.min(1, dt * 2.6); }
    else if (est.girar && libre && !quieto) est.yaw += dt * .35 * est.girar; // ≈ 20° por segundo
    for (const f of alFrame) f(dt, t0);
    mesa.rotation.y = est.yaw; camara(); if (cuadro++ % cada === 0) ren.shadowMap.needsUpdate = true; ren.render(esc, cam);
    if (primera) { const p = primera; primera = null; p(); }
    pedir();
  }
  new IntersectionObserver(es => { visible = es[0].isIntersecting; ult = 0; pedir(); }, { rootMargin: '60px' }).observe(cont);
  document.addEventListener('visibilitychange', () => { ult = 0; pedir(); });
  new ResizeObserver(() => { medir(); pedir(); }).observe(cont); medir();
  const v = new THREE.Vector3();
  return { fondo, async arranca() { camara(); try { await ren.compileAsync(esc, cam); } catch (e) { console.warn(e); } preparado = true; pedir(); }, ren, esc, cam, mesa, cv, est, vista, sol, cielo, pedir, medir, alFrame, lista: new Promise(r => { primera = r; }), set util(f) { util = f; }, get W() { return W; }, get H() { return H; }, punto(p, obj = mesa) { v.copy(p).applyMatrix4(obj.matrixWorld).project(cam); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, z: v.z }; } };
}

/* ---------- la caja ---------- */
export const CAJA = { L: 4.9, D: 3.1, H: 1.4 };
export function crearCaja(base = '') {
  const g = new THREE.Group(), { L, D, H } = CAJA; let k = 0; const R = azar(17);
  const pon = (w, h, d, x, y, z, sombra, giro) => { const m = new THREE.Mesh(tablaMadera(w, h, d, sombra), MADERA[k++ % 4]); m.position.set(x, y, z); if (giro) m.rotation.set(...giro); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const hondo = y => .42 + .58 * Math.max(0, Math.min(1, y / H)); // por dentro, más oscuro abajo
  for (let i = 0; i < 5; i++) pon(L + .1, .07, D / 5 - .05, 0, -.035, (i - 2) * D / 5, (x, y) => y > 0 ? .5 + .12 * Math.abs(x) / L : .8); // fondo
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) { const y = H / 3 * (i + .5); pon(L + .26 + R() * .03, H / 3 - .07, .075, (R() - .5) * .02, y, s * (D / 2 + .04), (x, yy, z) => z * s < 0 ? hondo(y + yy) : 1, [0, 0, (R() - .5) * .008]); } // largos
    const alto = H + .16; for (let i = 0; i < 2; i++) { const y = alto / 2 * (i + .5); pon(.1, alto / 2 - .04, D, s * (L / 2 + .05), y, 0, (x, yy) => x * s < 0 ? hondo(y + yy) : 1); } // testeros
    for (const z of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(.34, 0); sh.lineTo(0, .34); sh.closePath(); const ge = new THREE.ExtrudeGeometry(sh, { depth: H + .16, bevelEnabled: false }).rotateX(-Math.PI / 2); const uv = [], col = [], p = ge.attributes.position; for (let i = 0; i < p.count; i++) { uv.push(p.getY(i) / 3.2 + .3 * (z + 1), (p.getX(i) + p.getZ(i)) / 2.2); const c = hondo(p.getY(i)); col.push(c, c, c); } ge.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); ge.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); const m = new THREE.Mesh(ge, CANTON); m.scale.set(-s, 1, z); m.position.set(s * L / 2, 0, z * D / 2); m.castShadow = m.receiveShadow = true; g.add(m); }
    // grapas en las puntas de las tablas
    for (const x of [-1, 1]) for (let i = 0; i < 3; i++) for (const q of [-.09, .09]) { const m = new THREE.Mesh(GRAPA, METAL); m.position.set(x * (L / 2 - .05), H / 3 * (i + .5) + q, s * (D / 2 + .08)); m.rotation.z = (R() - .5) * .5; g.add(m); }
  }
  const cargado = new Promise(r => new THREE.TextureLoader().load(base + 'img/t/logo-fuego.webp', tx => { tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; const a = tx.image.width / tx.image.height; const mat = new THREE.MeshStandardMaterial({ map: tx, transparent: true, roughness: .95, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false });
    const h = .38; for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(h * a, h), mat); m.position.set(0, H * .5 - .01, s * (D / 2 + .0805)); if (s < 0) m.rotation.y = Math.PI; m.receiveShadow = true; g.add(m); const n = new THREE.Mesh(new THREE.PlaneGeometry(h * a, h), mat); n.position.set(s * (L / 2 + .1015), (H + .16) * .75, 0); n.rotation.y = s * Math.PI / 2; n.receiveShadow = true; g.add(n); } r(); }, undefined, r));
  return g;
}
const CANTON = MADERA[1]; const METAL = new THREE.MeshStandardMaterial({ color: '#8d8f92', metalness: .85, roughness: .4 }), GRAPA = new THREE.BoxGeometry(.13, .012, .012);

const COPA = { zanahoriaManojo: 1.9, zanahoriaMorada: 1.9, zanahoriaPlanta: 2, remolacha: 1.35, rabano: 1.4, cebollaTierna: 1.5, espinaca: 1.35, hinojo: 1.2, acelga: 1.35, acelgaRoja: 1.35, kale: 1.3, puerro: 1.4, apio: 1.2 };
/* ---------- física sencilla: cada pieza es una bola o una fila de bolas ---------- */
const CENTRO = { zanahoriaManojo: .45, zanahoriaMorada: .45, cebollaTierna: .25, remolacha: .55, rabano: .3, zanahoriaPlanta: .4, hinojo: .4, colirrabano: .3, puerro: .1, nabo: .1 };
// largo que ocupa con sus hojas, para que no asomen por las tablas
const LARGO = { zanahoriaManojo: 2.3, zanahoriaMorada: 2.3, zanahoriaPlanta: 2.2, remolacha: 1.5, rabano: 1, cebollaTierna: 2.2, hinojo: 1.4, colirrabano: .7, huevos: .6, huevos12: 1.3, pera: .42, aguacate: .3 };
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
