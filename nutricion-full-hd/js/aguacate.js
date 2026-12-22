// Aguacate de la portada: gira solo, se arrastra con ratón o dedo y se abre o se cierra al tocarlo.
import * as THREE from './vendor/three.module.min.js';
import { perfil, HUESO, CARA } from './forma.js';

const PI = Math.PI;
const suave = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
const tramo = (a, b, t) => suave((t - a) / (b - a));

/* ---------- mallas ---------- */
function ruido(x, y, z) { return Math.sin(x * 2.1 + 1.3) * Math.sin(y * 2.7 + .4) * Math.sin(z * 2.3 + 2.1) + .5 * Math.sin(x * 4.3 + z * 3.1) * Math.sin(y * 4.9 + 1.7); }

function mallaPiel(nu = 96, nv = 150) {
  const p = [], uv = [], ix = [];
  for (let j = 0; j <= nv; j++) {
    const t = j / nv * PI, [x, r] = perfil(t);
    for (let i = 0; i <= nu; i++) {
      const f = i / nu * PI, borde = Math.sin(f);
      const k = 1 + .016 * ruido(x * 2, -r * Math.sin(f) * 2, r * Math.cos(f) * 2) * Math.min(1, borde * 2.2);
      p.push(x, -r * Math.sin(f) * k - .004, r * Math.cos(f) * (borde > .05 ? k : 1)); uv.push(i / nu, t / PI);
    }
  }
  const w = nu + 1;
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * w + i; ix.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); }
  return geo(p, uv, ix);
}
function geo(p, uv, ix) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
function contorno() { const P = []; for (let i = 0; i <= 240; i++) P.push(perfil(i / 240 * PI)); for (let i = 239; i > 0; i--) { const [x, r] = perfil(i / 240 * PI); P.push([x, -r]); } return P; }
function alBorde(P, dx, dz) { // distancia desde el centro del hueso hasta la piel en esa dirección
  let m = 9; for (let k = 0, l = P.length - 1; k < P.length; l = k++) {
    const ax = P[l][0] - HUESO.x, az = P[l][1], ex = P[k][0] - P[l][0], ez = P[k][1] - P[l][1], det = dx * -ez + ex * dz; if (Math.abs(det) < 1e-9) continue;
    const s = (ax * -ez + ex * az) / det, u = (dx * az - dz * ax) / det; if (s > 0 && u >= -1e-6 && u <= 1 + 1e-6 && s < m) m = s;
  } return m;
}
function mallaCara(na = 220, hueco = 30, carne = 34) {
  const P = contorno(), p = [], uv = [], ix = [], R = HUESO.r, n = hueco + carne;
  for (let j = 0; j <= n; j++) for (let i = 0; i <= na; i++) {
    const a = i / na * 2 * PI, cx = Math.cos(a) * HUESO.largo, cz = Math.sin(a); let k, y;
    if (j <= hueco) { const q = j / hueco, ro = Math.sin(q * PI / 2); k = R * ro; y = -Math.sqrt(Math.max(0, 1 - ro * ro)) * R * .97 - .010; }
    else {
      const q = (j - hueco) / carne, fin = alBorde(P, cx, cz) - .002; k = R + (fin - R) * Math.pow(q, 1.25); const d = k - R, e = fin - k;
      y = -.010 * Math.exp(-d / .012) - .007 * Math.exp(-e / .006) + .006 * Math.sin((HUESO.x + cx * k) * 3.1 + 1) * Math.min(1, e * 5) - .004;
    }
    const x = HUESO.x + cx * k, z = cz * k; p.push(x, y, z); uv.push(x / CARA.ancho + .5, .5 - z / CARA.alto);
  }
  const w = na + 1; for (let j = 0; j < n; j++) for (let i = 0; i < na; i++) { const a = j * w + i; ix.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); }
  return geo(p, uv, ix);
}
function mallaHueso(nt = 90, nf = 120) {
  const p = [], uv = [], ix = [], R = HUESO.r - .016;
  for (let j = 0; j <= nt; j++) for (let i = 0; i <= nf; i++) {
    const t = j / nt * PI, f = i / nf * 2 * PI, k = 1 + .010 * ruido(Math.cos(t) * 3, Math.sin(t) * Math.sin(f) * 3, Math.sin(t) * Math.cos(f) * 3);
    p.push(R * HUESO.largo * Math.cos(t) * (1 + .035 * Math.pow(Math.max(0, -Math.cos(t)), 5)) * k, R * Math.sin(t) * Math.sin(f) * k, R * Math.sin(t) * Math.cos(f) * k); uv.push(i / nf, 1 - t / PI);
  }
  const w = nf + 1; for (let j = 0; j < nt; j++) for (let i = 0; i < nf; i++) { const a = j * w + i; ix.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); }
  return geo(p, uv, ix);
}
function mallaRabillo() {
  const pts = [[0, .034], [.030, .036], [.047, .030], [.054, .012], [.050, -.012], [.062, -.030], [.075, -.05]].map(([r, y]) => new THREE.Vector2(r, y));
  const g = new THREE.LatheGeometry(pts, 26, 0, PI); g.rotateZ(PI / 2); g.rotateX(PI); g.translate(-1.222, -.004, 0); return g;
}

/* ---------- luz de estudio ---------- */
function estudio(renderer) {
  const s = new THREE.Scene(), panel = (w, h, x, y, z, i, c = 0xffffff) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  const caja = new THREE.Mesh(new THREE.BoxGeometry(24, 24, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(.50, .52, .46), side: THREE.BackSide })); s.add(caja);
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(.42, .46, .26) })); suelo.rotation.x = -PI / 2; suelo.position.y = -4; s.add(suelo);
  panel(7, 5, -6, 8, 2, 7.5, 0xfffaf0); panel(3, 7, 9, 4, 3, 2.6, 0xfff4e4); panel(9, 2.2, 0, 5, -9, 3.6); panel(2, 6, -9, 2, -5, 2.2, 0xf2f8ff);
  const g = new THREE.PMREMGenerator(renderer), t = g.fromScene(s, .035).texture; g.dispose(); return t;
}

export function montar(caja, op = {}) {
  const quieto = op.quieto ?? matchMedia('(prefers-reduced-motion: reduce)').matches;
  const chico = matchMedia('(max-width: 760px)').matches;
  const lienzo = document.createElement('canvas'); lienzo.setAttribute('aria-hidden', 'true');
  const renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!op.captura });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, chico ? 1.5 : 2));
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
  const escena = new THREE.Scene(); escena.environment = estudio(renderer); escena.environmentIntensity = .62;
  const camara = new THREE.PerspectiveCamera(24, 1, .1, 60);

  const sol = new THREE.DirectionalLight(0xfff3df, 2.1); sol.position.set(-4.2, 7.5, 3.4); sol.castShadow = true;
  Object.assign(sol.shadow.camera, { left: -4.2, right: 4.2, top: 4.2, bottom: -4.2, near: 1, far: 18 }); sol.shadow.mapSize.setScalar(chico ? 512 : 1024); sol.shadow.radius = 13; sol.shadow.blurSamples = 22; sol.shadow.bias = -.0006; sol.shadow.normalBias = .03; escena.add(sol);

  const carga = new THREE.TextureLoader(), ruta = op.ruta || 'img/3d/';
  const tex = (n, color) => new Promise((ok, mal) => carga.load(ruta + n + '.webp', t => { if (color) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; ok(t); }, undefined, mal));
  const plato = new THREE.Group(); escena.add(plato);
  let A, B, sombraA, sombraB;

  const listo = Promise.all([tex('piel', 1), tex('piel-n'), tex('piel-r'), tex('cara', 1), tex('cara-n'), tex('cara-r'), tex('hueso', 1), tex('hueso-n'), tex('hueso-r')]).then(([p, pn, pr, c, cn, cr, h, hn, hr]) => {
    const mPiel = new THREE.MeshPhysicalMaterial({ map: p, normalMap: pn, roughnessMap: pr, roughness: 1, normalScale: new THREE.Vector2(1.15, 1.15), clearcoat: .22, clearcoatRoughness: .42, clearcoatNormalMap: pn, side: THREE.DoubleSide, envMapIntensity: 1.15 });
    const mCara = new THREE.MeshPhysicalMaterial({ map: c, normalMap: cn, roughnessMap: cr, roughness: 1.05, normalScale: new THREE.Vector2(.55, .55), clearcoat: .30, clearcoatRoughness: .34, clearcoatNormalMap: cn, clearcoatNormalScale: new THREE.Vector2(.7, .7), emissive: 0xffffff, emissiveMap: c, emissiveIntensity: .055, sheen: .15, sheenColor: new THREE.Color('#eef0b8'), sheenRoughness: .6 });
    const mHueso = new THREE.MeshPhysicalMaterial({ map: h, normalMap: hn, roughnessMap: hr, roughness: .95, normalScale: new THREE.Vector2(.6, .6), clearcoat: .28, clearcoatRoughness: .34, clearcoatNormalMap: hn, clearcoatNormalScale: new THREE.Vector2(.35, .35) });
    const mRab = new THREE.MeshStandardMaterial({ color: 0x5a4527, roughness: .85, side: THREE.DoubleSide });
    const gp = mallaPiel(), gc = mallaCara(), gr = mallaRabillo();
    const media = () => { const g = new THREE.Group(); for (const [ge, m] of [[gp, mPiel], [gc, mCara], [gr, mRab]]) { const o = new THREE.Mesh(ge, m); o.castShadow = o.receiveShadow = true; g.add(o); } return g; };
    A = media(); B = media(); const hu = new THREE.Mesh(mallaHueso(), mHueso); hu.position.set(HUESO.x, -.004, 0); hu.rotation.set(.5, 0, .06); hu.castShadow = hu.receiveShadow = true; A.add(hu); plato.add(A, B);
    // sombra de contacto
    const cs = document.createElement('canvas'); cs.width = cs.height = 256; const x = cs.getContext('2d'), gd = x.createRadialGradient(128, 128, 4, 128, 128, 126);
    [[0, .95], [.28, .72], [.5, .36], [.75, .10], [1, 0]].forEach(([k, a]) => gd.addColorStop(k, `rgba(26,34,6,${a})`)); x.fillStyle = gd; x.fillRect(0, 0, 256, 256); const st = new THREE.CanvasTexture(cs); st.colorSpace = THREE.SRGBColorSpace;
    const blob = () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.75), new THREE.MeshBasicMaterial({ map: st, transparent: true, depthWrite: false, toneMapped: false })); m.rotation.x = -PI / 2; m.position.y = .002; const g = new THREE.Group(); g.add(m); g.m = m; plato.add(g); return g; };
    sombraA = blob(); sombraB = blob();
    const suelo = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ color: 0x1a2206, opacity: .26 })); suelo.rotation.x = -PI / 2; suelo.receiveShadow = true; escena.add(suelo);
  });

  /* ---------- posturas: 0 abierto, 1 cerrado ---------- */
  const e = new THREE.Euler(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), giroX = new THREE.Quaternion();
  const RY = .848; let cierre = 0, meta = 0, mano = 0, subida = 0; // mano: lo que pide quien toca. meta: eso o lo que marca el scroll
  function postura(k) {
    const mov = tramo(0, .55, k), vuelo = tramo(.10, .66, k), baja = tramo(.66, 1, k); subida = tramo(0, .38, k) * (1 - baja);
    // mitad con hueso
    A.position.set(-.66 * (1 - mov), RY, .74 * (1 - mov)); q1.setFromEuler(e.set(.20 * 1, .16, .055, 'YXZ')); q2.setFromEuler(e.set(0, 0, .02, 'YXZ')); A.quaternion.slerpQuaternions(q1, q2, mov);
    // mitad vacía: sube, da la vuelta y cae encima
    const alto = 1.28 * subida, h = vuelo;
    B.position.set(.52 * (1 - h), RY + alto + .004 * h, -.98 * (1 - h));
    q1.setFromEuler(e.set(-.10, -.52, .06, 'YXZ')); q2.setFromEuler(e.set(0, 0, .02, 'YXZ')); B.quaternion.slerpQuaternions(q1, q2, h); giroX.setFromAxisAngle(new THREE.Vector3(1, 0, 0), PI * h); B.quaternion.multiply(giroX);
    sombraA.position.set(A.position.x + .12, 0, A.position.z); sombraA.rotation.y = .16 * (1 - mov); sombraA.m.material.opacity = 1;
    sombraB.position.set(B.position.x + .12, 0, B.position.z); sombraB.rotation.y = -.52 * (1 - h); sombraB.m.material.opacity = Math.max(0, 1 - vuelo * 1.7);
  }

  let ang = op.angulo ?? -.12, cab = 0, vel = 0, arrastra = false, ultimo = -1e9, visible = true, ancho = 0, alto = 0, vivo = true;
  function medir() {
    const r = caja.getBoundingClientRect(); if (!r.width || (r.width === ancho && r.height === alto)) return; ancho = r.width; alto = r.height; renderer.setSize(ancho, alto, false);
    camara.aspect = ancho / alto; const d = 1.86 / Math.tan(camara.fov * PI / 360) * Math.max(1, 1.3 / camara.aspect); camara.userData.d = d; camara.updateProjectionMatrix();
  }
  function pintar() {
    const el = (op.elevacion ?? .80) + cab, d = camara.userData.d * (1 - .12 * tramo(.7, 1, cierre) + .20 * subida), my = .34 + .66 * subida; plato.rotation.y = ang;
    camara.position.set(0, Math.sin(el) * d + .30, Math.cos(el) * d); camara.lookAt(0, my, .05); renderer.render(escena, camara);
  }
  let antes = 0;
  function bucle(ahora) {
    if (!vivo) return; requestAnimationFrame(bucle); if (!visible || document.hidden || !A) { antes = ahora; return; }
    const dt = Math.min(.05, (ahora - antes) / 1000 || 0); antes = ahora; let cambia = false;
    meta = Math.max(mano, op.alBajar && !quieto ? op.alBajar() : 0);
    if (cierre !== meta) { const paso = dt / (quieto ? .001 : 1.9); cierre = meta > cierre ? Math.min(meta, cierre + paso) : Math.max(meta, cierre - paso); postura(cierre); cambia = true; }
    if (!arrastra) {
      if (Math.abs(vel) > .0004) { ang += vel; vel *= Math.pow(.04, dt); cambia = true; }
      if (!quieto) { const k = Math.min(1, Math.max(0, (ahora - ultimo - 3000) / 1200)); if (k > 0) { ang += dt * .26 * suave(k); cambia = true; } }
      if (Math.abs(cab) > .001 && ahora - ultimo > 3000) { cab *= Math.pow(.2, dt); cambia = true; }
    } else cambia = true;
    if (cambia || bucle.forzar) { bucle.forzar = false; pintar(); }
  }
  const api = {
    lienzo, listo, alternar() { mano = mano ? 0 : 1; ultimo = performance.now(); op.alCambiar?.(!!mano); },
    fijar(a, k) { ang = a; cierre = meta = k; postura(k); medir(); pintar(); }, parar() { vivo = false; renderer.dispose(); }, soloHueso() { B.visible = false; sombraB.visible = false; }, cam(el) { op.elevacion = el; }
  };
  /* ---------- mano ---------- */
  let px = 0, py = 0, x0 = 0, y0 = 0, t0 = 0, id = null;
  lienzo.addEventListener('pointerdown', ev => { if (ev.button) return; id = ev.pointerId; px = x0 = ev.clientX; py = y0 = ev.clientY; t0 = performance.now(); arrastra = true; vel = 0; ultimo = t0; caja.classList.add('agarrado'); try { lienzo.setPointerCapture(id); } catch { } });
  lienzo.addEventListener('pointermove', ev => { if (!arrastra || ev.pointerId !== id) return; const dx = ev.clientX - px, dy = ev.clientY - py; px = ev.clientX; py = ev.clientY; vel = dx * .0075; ang += vel; if (ev.pointerType === 'mouse') cab = Math.max(-.42, Math.min(.42, cab + dy * .004)); ultimo = performance.now(); });
  const soltar = ev => { if (!arrastra || ev.pointerId !== id) return; arrastra = false; caja.classList.remove('agarrado'); ultimo = performance.now(); if (ev.type === 'pointerup' && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 7 && ultimo - t0 < 450) { vel = 0; api.alternar(); } if (ev.type === 'pointercancel') vel = 0; };
  lienzo.addEventListener('pointerup', soltar); lienzo.addEventListener('pointercancel', soltar);

  caja.appendChild(lienzo); medir();
  listo.then(() => { postura(0); medir(); pintar(); ultimo = performance.now() - 2100; op.alListo?.(); if (!op.captura) { new IntersectionObserver(([x]) => { visible = x.isIntersecting; bucle.forzar = true; }, { rootMargin: '80px' }).observe(caja); new ResizeObserver(() => { medir(); bucle.forzar = true; }).observe(caja); requestAnimationFrame(bucle); } }).catch(err => op.alFallar?.(err));
  return api;
}
