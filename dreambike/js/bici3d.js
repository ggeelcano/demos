// La bici en 3D. Las piezas orgánicas (cuadro, basculante, horquilla, motor…) vienen de bici.bin,
// que se genera con _src/hornear.mjs; el resto (ruedas, cassette, cadena, cables) se construye aquí.
// 1 unidad = 100 píxeles de la foto de referencia (28,8 cm).
import * as THREE from 'three';

const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
// de píxeles de la foto a unidades
const X = px => (px - 400) / 100, Y = py => (624 - py) / 100, P = (x, y, z = 0) => V(X(x), Y(y), z / 100);
const TAU = Math.PI * 2;

async function cargarMallas(url) {
  const buf = await (await fetch(url)).arrayBuffer();
  const n = new DataView(buf).getUint32(0, true);
  const cab = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n)));
  const base = 4 + n, out = {};
  for (const [nom, m] of Object.entries(cab)) {
    const g = new THREE.BufferGeometry();
    const p = new Int16Array(buf, base + m.p, m.n * 3), f = new Float32Array(p.length);
    for (let i = 0; i < p.length; i++) f[i] = p[i] / 5000;
    g.setAttribute('position', new THREE.BufferAttribute(f, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(buf, base + m.q, m.n * 3), 3, true));
    if (m.u !== undefined) g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(buf, base + m.u, m.n * 2), 2, true));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, base + m.i, m.t), 1));
    out[nom] = g;
  }
  return out;
}

// ---------- pintura del cuadro ----------
function pintarCuadro(naranja) {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024;
  const x = c.getContext('2d');
  x.fillStyle = naranja; x.fillRect(0, 0, 2048, 1024);
  for (const izq of [false, true]) {
    x.save();
    x.beginPath(); x.rect(izq ? 1024 : 0, 0, 1024, 1024); x.clip();
    if (izq) x.setTransform(-4, 0, 0, 4, 2048 + 290 * 4, -276 * 4); else x.setTransform(4, 0, 0, 4, -290 * 4, -276 * 4);
    const pol = (col, pts) => { x.fillStyle = col; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fill(); };
    // zona baja en negro, cortada en diagonal
    pol('#141517', [[280, 418], [345, 418], [430, 472], [412, 540], [280, 540]]);
    pol('#ffffff', [[280, 413.6], [346.2, 413.6], [432, 468], [431, 470.2], [345.4, 416], [280, 416]]);
    // franja negra del tubo horizontal
    pol('#141517', [[322, 388], [352, 378.5], [400, 353.5], [474, 316], [474, 312.6], [400, 347.5], [352, 372], [322, 380]]);
    // cierre del tubo de dirección
    pol('#141517', [[512, 280], [540, 280], [540, 345], [531, 322]]);
    x.restore();
    // rótulo a lo largo del tubo diagonal
    x.save();
    x.beginPath(); x.rect(izq ? 1024 : 0, 0, 1024, 1024); x.clip();
    const cx = 441.5, cy = 415.5;
    const ax = izq ? 2048 - (cx - 290) * 4 : (cx - 290) * 4, ay = (cy - 276) * 4;
    x.translate(ax, ay); x.rotate((izq ? 1 : -1) * 54.6 * Math.PI / 180);
    x.font = 'italic 800 74px Archivo, "Arial Black", sans-serif'; x.textBaseline = 'middle';
    if ('fontStretch' in x) x.fontStretch = 'expanded';
    const a = 'DREAM', b = 'BIKE', wa = x.measureText(a).width, wb = x.measureText(b).width, hueco = 14;
    const esc = Math.min(1, 420 / (wa + wb + hueco)); x.scale(esc, esc);
    let ini = -(wa + wb + hueco) / 2;
    x.fillStyle = '#141517'; x.fillText(a, ini, 0); x.fillStyle = '#ffffff'; x.fillText(b, ini + wa + hueco, 0);
    x.restore();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

// ---------- utilidades de geometría ----------
function dientes(n, rExt, rInt, agujero, huecos = []) {
  const s = new THREE.Shape();
  for (let i = 0; i < n; i++) for (const [f, r] of [[-0.3, rInt], [-0.13, rExt], [0.13, rExt], [0.3, rInt]]) { const a = (i + f) / n * TAU; const x = Math.cos(a) * r, y = Math.sin(a) * r; (i === 0 && f === -0.3) ? s.moveTo(x, y) : s.lineTo(x, y); }
  s.closePath();
  if (agujero) { const h = new THREE.Path(); h.absarc(0, 0, agujero, 0, TAU, true); s.holes.push(h); }
  huecos.forEach(h => s.holes.push(h));
  return s;
}
const extr = (s, d, cs = 6) => { const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: cs }); g.translate(0, 0, -d / 2); return g; };
// perfil [radio, z] que gira alrededor del eje z
const torno = (pts, seg = 72) => { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg); g.rotateX(Math.PI / 2); return g; };
const cil = (a, b, r, seg = 12, r2 = r) => { const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r2, r, d.length(), seg); g.translate(0, d.length() / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); g.translate(a.x, a.y, a.z); return g; };
const manguera = (pts, r, seg = 40) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, 7, false);

export async function crearBici({ url = 'js/bici.bin' } = {}) {
  const G = await cargarMallas(url);
  if (document.fonts && document.fonts.load) { try { await document.fonts.load('800 20px Archivo'); } catch (e) {} }

  // ---------- materiales ----------
  const mats = []; // los que se vuelven transparentes en el paso del motor
  const M = (o, fisico) => { const m = fisico ? new THREE.MeshPhysicalMaterial(o) : new THREE.MeshStandardMaterial(o); mats.push(m); return m; };
  const texto = pintarCuadro('#f55200');
  const mPintura = M({ map: texto, roughness: 0.36, metalness: 0.42, clearcoat: 0.3, clearcoatRoughness: 0.2, envMapIntensity: 0.95 }, true);
  const mNegro = M({ color: '#1b1c1f', roughness: 0.46, metalness: 0.25 });
  const mMate = M({ color: '#202124', roughness: 0.72, metalness: 0.1 });
  const mGoma = M({ color: '#191919', roughness: 0.96, metalness: 0 });
  const mAcero = M({ color: '#cfd3d8', roughness: 0.26, metalness: 1 });
  const mOscuro = M({ color: '#6b6f76', roughness: 0.34, metalness: 1 });
  const mNaranja = M({ color: '#f55200', roughness: 0.5, metalness: 0.3 });
  const mBarra = M({ color: '#101113', roughness: 0.12, metalness: 0.65 });
  const mRadio = M({ color: '#3a3c40', roughness: 0.4, metalness: 0.8 });
  const mMotor = new THREE.MeshStandardMaterial({ color: '#2b2d31', roughness: 0.55, metalness: 0.35 });
  const mBat = new THREE.MeshStandardMaterial({ color: '#232427', roughness: 0.6, metalness: 0.15 });
  const malla = (g, m) => new THREE.Mesh(g, m);

  const grupo = new THREE.Group();
  const nuevo = (padre = grupo) => { const g = new THREE.Group(); padre.add(g); return g; };
  const p = {};

  // ---------- cuadro ----------
  p.cuadro = nuevo(); p.cuadro.add(malla(G.cuadro, mPintura));
  // abrazadera de la tija y tornillos de los ejes
  p.cuadro.add(malla(cil(P(310.2, 362), P(308, 353), 0.085, 22), mNegro));
  const tornillo = (x, y, z, r = 0.045) => { const g = new THREE.Group(); for (const s of [1, -1]) { const m = malla(new THREE.CylinderGeometry(r, r * 1.1, 0.03, 18), mOscuro); m.rotation.x = Math.PI / 2; m.position.set(X(x), Y(y), s * z / 100); g.add(m); } return g; };
  p.cuadro.add(tornillo(405, 360.5, 3.8, 0.036));
  // cazoletas de dirección
  p.cuadro.add(malla(cil(P(504.2, 287), P(506, 291), 0.085, 24), mNegro));

  // ---------- ruedas ----------
  const tacoG = new THREE.BoxGeometry(0.058, 0.058, 0.05);
  const radioG = new THREE.CylinderGeometry(0.0046, 0.0046, 1, 5);
  const perfilNeum = []; for (let i = 0; i <= 18; i++) { const a = -2.5 + i / 18 * 5; perfilNeum.push([1.125 + Math.cos(a) * 0.105, Math.sin(a) * 0.107]); }
  const neumG = torno(perfilNeum, 80);
  const llantaG = torno([[0.985, 0], [1.0, -0.045], [1.04, -0.062], [1.075, -0.06], [1.075, 0.06], [1.04, 0.062], [1.0, 0.045], [0.985, 0]], 80);
  // rótulo del flanco
  const flanco = (() => {
    const c = document.createElement('canvas'); c.width = 2048; c.height = 64; const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.textAlign = 'center';
    for (const cx of [512, 1536]) { x.font = '800 46px Archivo, sans-serif'; if ('letterSpacing' in x) x.letterSpacing = '5px'; x.fillText('DREAM BIKE', cx, 34); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  })();
  const mFlanco = M({ map: flanco, transparent: true, roughness: 0.8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  mFlanco.userData.siempre = true;
  const banda = lado => { // tira en el flanco, entre dos ángulos de la sección
    const n = 160, pos = [], uv = [], ix = [];
    for (let i = 0; i <= n; i++) { const a = i / n * TAU; for (const [k, ang] of [[0, 1.86], [1, 1.22]]) { const r = 1.125 + Math.cos(ang) * 0.1065, z = Math.sin(ang) * 0.109 * lado; pos.push(Math.cos(a) * r, Math.sin(a) * r, z); uv.push(lado > 0 ? 1 - i / n : i / n, k); } }
    for (let i = 0; i < n; i++) { const a = i * 2; lado > 0 ? ix.push(a, a + 1, a + 3, a, a + 3, a + 2) : ix.push(a, a + 3, a + 1, a, a + 2, a + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
  };
  const o3 = new THREE.Object3D();
  function rueda(ancho) {
    const r = new THREE.Group();
    r.add(malla(neumG, mGoma), malla(llantaG, mNegro), malla(banda(1), mFlanco), malla(banda(-1), mFlanco));
    // tacos
    const N = 56, im = new THREE.InstancedMesh(tacoG, mGoma, N * 4); let k = 0;
    for (let i = 0; i < N; i++) for (const [fa, ang, e] of [[0, 0.16, 1], [0.5, -0.16, 1], [0.25, 0.98, 1.1], [0.75, -0.98, 1.1]]) {
      const a = (i + fa) / N * TAU, rr = 1.125 + Math.cos(ang) * 0.118, z = Math.sin(ang) * 0.118;
      o3.position.set(Math.cos(a) * rr, Math.sin(a) * rr, z); o3.rotation.set(0, 0, a - Math.PI / 2); o3.rotateX(ang); o3.scale.set(e, 0.8, Math.abs(ang) < 0.5 ? 1.05 : 1.25); o3.updateMatrix(); im.setMatrixAt(k++, o3.matrix);
    }
    r.add(im);
    // radios cruzados
    const R = 32, ir = new THREE.InstancedMesh(radioG, mRadio, R);
    for (let i = 0; i < R; i++) { const a = i / R * TAU, lado = i % 2 ? 1 : -1, cruce = (i % 4 < 2 ? 1 : -1) * 1.15; const A = V(Math.cos(a + cruce) * 0.1, Math.sin(a + cruce) * 0.1, lado * ancho), B = V(Math.cos(a) * 1.0, Math.sin(a) * 1.0, lado * 0.012); const d = B.clone().sub(A); o3.position.copy(A).addScaledVector(d, 0.5); o3.scale.set(1, d.length(), 1); o3.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); o3.updateMatrix(); ir.setMatrixAt(i, o3.matrix); }
    o3.scale.set(1, 1, 1); o3.quaternion.identity();
    r.add(ir);
    // buje
    r.add(malla(torno([[0.02, -ancho - 0.07], [0.055, -ancho - 0.05], [0.06, -ancho - 0.015], [0.115, -ancho - 0.012], [0.115, -ancho + 0.014], [0.062, -ancho + 0.03], [0.052, 0], [0.062, ancho - 0.03], [0.115, ancho - 0.014], [0.115, ancho + 0.012], [0.06, ancho + 0.015], [0.055, ancho + 0.05], [0.02, ancho + 0.07]], 28), mNegro));
    // válvula
    r.add(malla(cil(V(0, -0.99, 0), V(0, -0.88, 0), 0.011, 8), mOscuro));
    return r;
  }
  const ejeT = V(X(187), Y(495)), ejeD = V(X(614), Y(495));

  // ---------- discos ----------
  function disco() {
    const h = []; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; for (const [r0, r1, d] of [[0.262, 0.284, 0.1], [0.236, 0.252, 0.02]]) { const q = new THREE.Path(); q.absarc(0, 0, r1, a + d - 0.11, a + d + 0.11, false); q.absarc(0, 0, r0, a + d + 0.11, a + d - 0.11, true); q.closePath(); h.push(q); } }
    const s = new THREE.Shape(); for (let i = 0; i <= 96; i++) { const a = i / 96 * TAU, r = 0.306 + Math.sin(i / 96 * TAU * 12) * 0.006; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(r, 0); }
    const c = new THREE.Path(); c.absarc(0, 0, 0.218, 0, TAU, true); s.holes.push(c, ...h);
    const g = new THREE.Group(); g.add(malla(extr(s, 0.012, 10), mAcero));
    // araña
    const a = new THREE.Shape(); for (let i = 0; i < 6; i++) { const t = i / 6 * TAU; const m = new THREE.Shape(); }
    for (let i = 0; i < 6; i++) { const t = i / 6 * TAU; const b = malla(new THREE.BoxGeometry(0.15, 0.03, 0.012), mNegro); b.position.set(Math.cos(t) * 0.15, Math.sin(t) * 0.15, 0); b.rotation.z = t + 0.45; g.add(b); }
    g.add(malla(torno([[0.04, -0.02], [0.095, -0.016], [0.095, 0.016], [0.04, 0.02]], 24), mNegro));
    return g;
  }

  // ---------- tren trasero (gira alrededor del eje del basculante) ----------
  const piv = V(X(328), Y(491));
  p.bascul = nuevo(); p.bascul.position.copy(piv);
  p.basculante = nuevo(p.bascul); p.basculante.add(malla(G.basculante, mNegro));
  { const t = tornillo(328, 491, 16, 0.06); t.position.copy(piv).multiplyScalar(-1); p.basculante.add(t); const t2 = tornillo(185, 496, 28.4, 0.05); t2.position.copy(t.position); p.basculante.add(t2); }
  p.ruedaT = nuevo(p.bascul); p.ruedaT.position.copy(ejeT).sub(piv);
  p.giraT = nuevo(p.ruedaT); p.giraT.add(rueda(0.1));
  // cassette de 12
  const mCas = M({ color: '#b4b8bd', roughness: 0.34, metalness: 1 }), mCas2 = M({ color: '#80858b', roughness: 0.4, metalness: 1 });
  const COR = [51, 45, 39, 33, 28, 24, 21, 18, 16, 14, 12, 10];
  p.cassette = nuevo(p.giraT);
  COR.forEach((t, i) => { const r = t * 0.00702, ag = Math.max(0.045, (COR[i + 1] || 8) * 0.00702 - 0.045); const c = malla(extr(dientes(t, r + 0.007, r - 0.012, ag), 0.0075, 10), i % 2 ? mCas : mCas2); c.position.z = 0.205 - (11 - i) * 0.0118; p.cassette.add(c); });
  p.cassette.add(malla(torno([[0.02, 0.06], [0.07, 0.07], [0.06, 0.21], [0.02, 0.215]], 20), mNegro));
  p.frenoT = nuevo(p.bascul); p.frenoT.position.copy(ejeT).sub(piv);
  { const d = disco(); d.position.z = -0.185; p.giraDT = d; p.frenoT.add(d); const c = malla(G.pinza, mNegro); c.position.set(0.2, 0.22, -0.185); c.rotation.z = -0.85; p.frenoT.add(c); }
  p.cambio = nuevo(p.bascul); p.cambio.add(malla(G.cambio, mNegro));
  for (const [x, y] of [[184, 537], [181, 569]]) { const c = malla(extr(dientes(12, 0.062, 0.046, 0.02), 0.018), mMate); c.position.set(X(x), Y(y), 0.164).sub(piv); p.cambio.add(c); }

  // cadena
  p.cadena = nuevo(p.bascul);
  {
    const C = [[342, 508, 23.6, 1], [187, 495, 12.6, 1], [184, 537, 6, -1], [181, 569, 6, 1]].map(([x, y, r, s]) => ({ c: new THREE.Vector2(X(x), Y(y)), r: r / 100, s }));
    const tan = []; // tangente entre cada rueda y la siguiente
    for (let i = 0; i < C.length; i++) { const a = C[i], b = C[(i + 1) % C.length], d = b.c.clone().sub(a.c), D = d.length(), m = b.s * b.r - a.s * a.r, tn = d.angle() + Math.acos(m / D); const n = new THREE.Vector2(Math.cos(tn), Math.sin(tn)); tan.push({ de: a.c.clone().addScaledVector(n, -a.s * a.r), a: b.c.clone().addScaledVector(n, -b.s * b.r) }); }
    const pts = [];
    for (let i = 0; i < C.length; i++) { const ant = tan[(i + C.length - 1) % C.length].a, sig = tan[i].de, c = C[i]; let a0 = ant.clone().sub(c.c).angle(), a1 = sig.clone().sub(c.c).angle(); if (c.s > 0) { while (a1 < a0) a1 += TAU; } else { while (a1 > a0) a1 -= TAU; } const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 0.12)); for (let k = 0; k <= n; k++) { const a = a0 + (a1 - a0) * k / n; pts.push(new THREE.Vector2(c.c.x + Math.cos(a) * c.r, c.c.y + Math.sin(a) * c.r)); } }
    pts.push(pts[0].clone());
    const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + pts[i].distanceTo(pts[i - 1]));
    const total = L[L.length - 1], n = Math.round(total / 0.0441 / 2) * 2, paso = total / n;
    const en = d => { d = ((d % total) + total) % total; let i = 1; while (L[i] < d) i++; return pts[i - 1].clone().lerp(pts[i], (d - L[i - 1]) / (L[i] - L[i - 1] || 1)); };
    const esl = new THREE.Shape(), q = paso / 2, r = 0.0155; esl.absarc(q, 0, r, -Math.PI / 2, Math.PI / 2, false); esl.quadraticCurveTo(0, 0.008, -q, r); esl.absarc(-q, 0, r, Math.PI / 2, Math.PI * 1.5, false); esl.quadraticCurveTo(0, -0.008, q, -r);
    const g = extr(esl, 0.005, 5); const im = new THREE.InstancedMesh(g, mOscuro, n * 2);
    for (let i = 0; i < n; i++) { const a = en(i * paso), b = en((i + 1) * paso); const ang = Math.atan2(b.y - a.y, b.x - a.x); for (const s of [0, 1]) { o3.position.set((a.x + b.x) / 2 - piv.x, (a.y + b.y) / 2 - piv.y, 0.164 + (s ? 1 : -1) * (i % 2 ? 0.0165 : 0.0105)); o3.rotation.set(0, 0, ang); o3.updateMatrix(); im.setMatrixAt(i * 2 + s, o3.matrix); } }
    o3.rotation.set(0, 0, 0); p.cadena.add(im);
  }

  // ---------- horquilla ----------
  p.horquilla = nuevo(); p.horquilla.add(malla(G.corona, mNegro));
  for (const s of [1, -1]) p.horquilla.add(malla(cil(P(528, 331, 22 * s), P(570, 427, 22 * s), 0.054, 22), mBarra));
  p.horquilla.add(malla(cil(P(499, 274), P(528, 330), 0.05, 16), mOscuro)); // tubo de dirección
  for (const s of [1, -1]) p.horquilla.add(malla(cil(P(526, 325.2, 22 * s), P(524.6, 322, 22 * s), 0.05, 18), s > 0 ? mNaranja : mOscuro));
  p.botellas = nuevo(); p.botellas.add(malla(G.botellas, mNegro));
  p.ruedaD = nuevo(p.botellas); p.ruedaD.position.copy(ejeD); p.giraD = nuevo(p.ruedaD); p.giraD.add(rueda(0.085));
  p.frenoD = nuevo(p.botellas); p.frenoD.position.copy(ejeD);
  { const d = disco(); d.position.z = -0.15; p.giraDD = d; p.frenoD.add(d); const c = malla(G.pinza, mNegro); c.position.set(-0.25, 0.15, -0.15); c.rotation.z = 1.05; p.frenoD.add(c); }
  p.botellas.add(malla(cil(V(ejeD.x, ejeD.y, -0.25), V(ejeD.x, ejeD.y, 0.25), 0.026, 14), mOscuro));
  // franjas naranjas de las botellas
  { const eje = V(0.4, -0.908).normalize(); for (const s of [1, -1]) { const a = P(569.6, 427, 22 * s); p.botellas.add(malla(cil(a, a.clone().addScaledVector(eje, 0.085), 0.073, 24), mNaranja)); } }

  // ---------- motor, batería ----------
  p.motor = nuevo(); p.motor.add(malla(G.motor, mMotor));
  { const a = malla(torno([[0.1, 0.143], [0.165, 0.143], [0.165, 0.149], [0.1, 0.149]], 40), mMotor); a.position.set(X(342), Y(508), 0); p.motor.add(a); const b = a.clone(); b.rotation.y = Math.PI; p.motor.add(b); }
  p.bateria = nuevo(); p.bateria.add(malla(G.bateria, mBat));
  { // etiqueta de la batería
    const c = document.createElement('canvas'); c.width = 512; c.height = 96; const x = c.getContext('2d'); x.fillStyle = '#17181a'; x.fillRect(0, 0, 512, 96); x.fillStyle = '#fff'; x.font = '800 52px Archivo, sans-serif'; x.textBaseline = 'middle'; x.textAlign = 'center'; x.fillText('BATERÍA', 256, 52);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -1 });
    const n = V(-0.817, 0.577), a = P(465.5, 373.6), b = P(407, 456.3), med = a.clone().lerp(b, 0.5).addScaledVector(n, 0.056);
    for (const s of [1, -1]) { const q = malla(new THREE.PlaneGeometry(0.62, 0.1), m); q.position.copy(med); q.position.z = s * 0.0795; const ang = Math.atan2(a.y - b.y, a.x - b.x); if (s > 0) q.rotation.z = ang; else { q.rotation.order = 'ZYX'; q.rotation.y = Math.PI; q.rotation.z = ang - Math.PI; q.rotation.set(0, Math.PI, 0); q.rotateZ(Math.PI - ang + Math.PI); } p.bateria.add(q); }
  }

  // ---------- bielas, plato y pedales ----------
  p.bielas = nuevo(); p.bielas.position.copy(P(342, 508)); p.bielas.rotation.z = -0.81; // como en la foto
  p.bielaD = nuevo(p.bielas); p.bielaI = nuevo(p.bielas);
  { const c = malla(G.biela, mNegro); c.position.z = 0.215; p.bielaD.add(c); const d = malla(G.biela, mNegro); d.rotation.y = Math.PI; d.position.z = -0.215; p.bielaI.add(d);
    const pe = (g, x, z) => { const q = new THREE.Group(); q.position.set(x, 0, z); const m = malla(G.pedal, mNegro); m.rotation.z = 0.81; q.add(m); q.add(malla(cil(V(0, 0, z > 0 ? -0.19 : 0.19), V(0, 0, 0), 0.026, 10), mOscuro)); g.add(q); };
    pe(p.bielaD, 0.59, 0.44); pe(p.bielaI, -0.59, -0.44);
    // plato de 34 con cinco brazos
    const hu = []; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, d = 0.46; const h = new THREE.Path(); h.absarc(0, 0, 0.196, a - d, a + d, false); h.absarc(0, 0, 0.115, a + d * 0.72, a - d * 0.72, true); h.closePath(); hu.push(h); }
    const pl = malla(extr(dientes(34, 0.246, 0.222, 0.04, hu), 0.016, 10), mNegro); pl.position.z = 0.164; p.bielaD.add(pl);
    const ar = malla(torno([[0.205, -0.006], [0.2285, -0.006], [0.2285, 0.006], [0.205, 0.006], [0.205, -0.006]], 60), mOscuro); ar.position.z = 0.172; p.bielaD.add(ar);
    p.bielaD.add(malla(cil(V(0, 0, 0), V(0, 0, 0.26), 0.045, 18), mOscuro)); p.bielaI.add(malla(cil(V(0, 0, 0), V(0, 0, -0.26), 0.045, 18), mOscuro));
  }

  // ---------- tija y sillín ----------
  p.sillin = nuevo();
  p.sillin.add(malla(G.sillin, mMate), malla(cil(P(312.2, 366), P(295, 290), 0.046, 20), mBarra), malla(cil(P(309, 352.5), P(305.5, 337.5), 0.06, 22), mNegro), malla(cil(P(295.2, 291), P(292.4, 278), 0.052, 18), mNegro));
  { const b = malla(new THREE.BoxGeometry(0.15, 0.05, 0.15), mNegro); b.position.copy(P(291.5, 276.5)); b.rotation.z = -0.1; p.sillin.add(b); for (const s of [1, -1]) p.sillin.add(malla(manguera([P(258, 264, 9 * s), P(270, 273, 7 * s), P(282, 276.6, 7 * s), P(304, 276.6, 7 * s), P(316, 272, 5 * s), P(324, 268, 3 * s)], 0.018, 24), mOscuro)); }

  // ---------- manillar ----------
  p.manillar = nuevo(); p.manillar.add(malla(G.potencia, mNegro), malla(G.manetas, mNegro), malla(G.mando, mMate));
  p.manillar.add(malla(cil(P(501.5, 283), P(504.6, 290), 0.08, 22), mNegro));
  p.manillar.add(malla(manguera([P(510.3, 264.6, -135), P(512.5, 264.8, -95), P(515, 267.5, -45), P(516, 269, -16), P(516, 269, 16), P(515, 267.5, 45), P(512.5, 264.8, 95), P(510.3, 264.6, 135)], 0.041, 60), mNegro));
  p.manillar.add(malla(cil(P(516, 269, -12), P(516, 269, 12), 0.056, 20), mNegro));
  for (const s of [1, -1]) { p.manillar.add(malla(cil(P(512.2, 264.75, 96 * s), P(510.3, 264.6, 137 * s), 0.056, 20), mNaranja)); p.manillar.add(malla(cil(P(512.3, 264.75, 93.5 * s), P(512.2, 264.75, 96 * s), 0.062, 20), mNegro)); p.manillar.add(malla(cil(P(510.3, 264.6, 137 * s), P(510.25, 264.6, 138.5 * s), 0.05, 20), mNegro)); }
  { // pantalla
    const b = malla(new THREE.BoxGeometry(0.17, 0.035, 0.17), mNegro); b.position.copy(P(510, 258, 0)); b.rotation.z = 0.35; p.manillar.add(b);
    const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#0b0f14'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#fff'; x.font = '800 54px Archivo, sans-serif'; x.textAlign = 'center'; x.fillText('25', 64, 62); x.font = '600 20px Archivo, sans-serif'; x.fillText('km/h', 64, 86); x.fillStyle = '#f2600c'; x.fillRect(16, 100, 96, 12);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const q = malla(new THREE.PlaneGeometry(0.15, 0.15), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); mats.push(q.material); q.position.copy(P(509.4, 256.1, 0)); q.rotation.set(-Math.PI / 2, 0.35, Math.PI / 2, 'ZYX'); q.rotation.order = 'XYZ'; q.rotation.set(0, 0, 0); q.rotateZ(0.35); q.rotateX(-Math.PI / 2); q.rotateZ(Math.PI / 2 * -1); p.manillar.add(q);
  }

  // ---------- amortiguador: dos mitades que se meten una en otra ----------
  p.amort = nuevo();
  const ojoA0 = P(345.5, 397), ojoB = P(405, 360.5);
  p.amA = nuevo(p.amort); p.amB = nuevo(p.amort); // A = cuerpo (abajo), B = vástago (arriba); a lo largo de +x
  p.amA.add(malla(cil(V(0.03, 0, 0), V(0.11, 0, 0), 0.05, 18), mOscuro), malla(cil(V(0.09, 0, 0), V(0.42, 0, 0), 0.078, 26), mNegro), malla(cil(V(0.2, 0, 0), V(0.25, 0, 0), 0.0795, 26), mNaranja), malla(cil(V(0.42, 0, 0), V(0.44, 0, 0), 0.066, 24), mOscuro), malla(cil(V(0.1, -0.085, 0), V(0.3, -0.085, 0), 0.044, 18), mNegro));
  p.amB.add(malla(cil(V(-0.38, 0, 0), V(-0.04, 0, 0), 0.05, 20), mAcero));
  for (const g of [p.amA, p.amB]) { const e = malla(new THREE.CylinderGeometry(0.052, 0.052, 0.09, 20), mNegro); e.rotation.x = Math.PI / 2; g.add(e); }

  // ---------- cables (se esconden al desmontar) ----------
  p.cables = nuevo();
  const mCable = M({ color: '#141416', roughness: 0.7 }); mCable.userData.siempre = true; mCable.transparent = true;
  const mCadena = p.cadena.children[0].material = M({ color: '#85898f', roughness: 0.34, metalness: 1 });
  mCadena.userData.siempre = true; mCadena.transparent = true;
  for (const pts of [
    [P(523, 268, -72), P(548, 254, -50), P(556, 268, -20), P(543, 300, -14), P(551, 340, -24), P(557, 372, -29), P(566, 420, -29), P(580, 468, -25)],
    [P(523, 268, 72), P(545, 252, 46), P(548, 264, 16), P(530, 284, 4), P(514, 303, 9)],
    [P(521, 275, 77), P(538, 275, 46), P(538, 284, 14), P(523, 296, 4), P(510, 305, 9)],
    [P(523, 268, -72), P(540, 262, -40), P(536, 280, -14), P(512, 303, -9)],
  ]) p.cables.add(malla(manguera(pts, 0.0125, 48), mCable));

  // ---------- identificar cada pieza para poder tocarla ----------
  const ZONAS = { cuadro: 'cuadro', basculante: 'cuadro', ruedaT: 'ruedas', ruedaD: 'ruedas', cambio: 'transmision', cadena: 'transmision', bielas: 'transmision', frenoT: 'frenos', frenoD: 'frenos', horquilla: 'suspension', botellas: 'suspension', amort: 'suspension', motor: 'bateria', bateria: 'bateria', sillin: 'sillin', manillar: 'manillar', cables: 'manillar' };
  for (const [k, z] of Object.entries(ZONAS)) p[k].traverse(o => { if (o.isMesh && !o.userData.zona) o.userData.zona = z; });
  for (const k of ['ruedaD', 'ruedaT', 'frenoD', 'frenoT', 'cambio', 'cadena']) p[k].traverse(o => { if (o.isMesh) o.userData.zona = ZONAS[k]; });
  p.cassette.traverse(o => { if (o.isMesh) o.userData.zona = 'transmision'; });
  p.bielas.traverse(o => { if (o.isMesh && o.geometry === G.pedal) o.userData.zona = 'pedales'; });

  // ---------- despiece ----------
  // cuánto se aparta cada pieza cuando la bici está desmontada
  const DES = { horquilla: [0.5, -0.1, 0], botellas: [0.5, -0.1, 0], ruedaD: [0.72, 0, 0], frenoD: [0.2, 0, -0.75], bascul: [-0.5, 0, 0], ruedaT: [-0.72, 0, 0], frenoT: [-0.1, 0, -0.75], cambio: [-0.1, -0.02, 0.5], motor: [0.02, -0.66, 0], bateria: [-0.29, 0.205, 0], bielaD: [0, 0, 0.55], bielaI: [0, 0, -0.55], sillin: [-0.17, 0.62, 0], manillar: [-0.27, 0.62, 0], amort: [-0.05, 0.84, 0] };
  const base = {}; for (const k in DES) base[k] = p[k].position.clone();

  const ejeH = V(-0.4, 0.9165); // hacia dónde se comprime la horquilla
  const A = V(), B = V(), dir = V();
  const opac = { f: -1 }, cMotor = mMotor.color.clone(), cBat = mBat.color.clone(), cNar = new THREE.Color('#f25a00');
  // e: despiece 0..1 · bat: batería fuera 0..1 · ghost: resto transparente 0..1 · rt/rd: recorrido de cada rueda · rod: giro de las ruedas
  function poner({ e = 0, bat = 0, fant: ghost = 0, rt = 0, rd = 0, rod = 0, ex = 1 }) {
    for (const k in DES) { const d = DES[k]; p[k].position.set(base[k].x + d[0] * e * ex, base[k].y + d[1] * e, base[k].z + d[2] * e); }
    p.bateria.position.x += -0.817 * 0.3 * bat; p.bateria.position.y += 0.577 * 0.3 * bat;
    // suspensión
    const th = -Math.atan2(rt, 1.41); p.bascul.rotation.z = th;
    const d = rd / 0.9165; p.botellas.position.x += ejeH.x * d; p.botellas.position.y += ejeH.y * d;
    p.giraT.rotation.z = p.giraD.rotation.z = p.giraDT.rotation.z = p.giraDD.rotation.z = -rod;
    // amortiguador entre sus dos ojos
    A.copy(ojoA0).sub(piv).applyAxisAngle(V(0, 0, 1), th).add(piv); B.copy(ojoB); dir.copy(B).sub(A);
    const ang = Math.atan2(dir.y, dir.x); p.amA.position.copy(A); p.amB.position.copy(B); p.amA.rotation.z = p.amB.rotation.z = ang;
    // cables y cadena
    mCable.opacity = Math.max(0, 1 - e * 3); p.cables.visible = mCable.opacity > 0.01 && ghost < 0.5;
    p.cadena.visible = mCadena.opacity > 0.01;
    if (Math.abs(ghost - opac.f) > 0.004) {
      opac.f = ghost; const o = 1 - ghost * 0.87, tr = o < 0.995;
      for (const m of mats) { if (m.userData.siempre) continue; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = o; m.depthWrite = !tr; }
      mFlanco.opacity = o;
    }
    mCadena.opacity = Math.max(0, 1 - e * 3) * (1 - ghost * 0.87);
    mMotor.color.copy(cMotor).lerp(cNar, ghost * 0.92); mBat.color.copy(cBat).lerp(cNar, ghost * 0.92);
  }
  poner({});
  return { grupo, p, poner, mats, P };
}

// sombra suave en el suelo
export function sombraBici() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d');
  const mancha = (cx, cy, rx, ry, a) => { x.save(); x.translate(cx, cy); x.scale(rx, ry); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(0.55, `rgba(0,0,0,${a * 0.42})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore(); };
  mancha(256, 128, 240, 84, 0.3); mancha(116, 128, 82, 26, 0.6); mancha(396, 128, 82, 26, 0.6); mancha(236, 128, 66, 46, 0.26);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(7.85, 3.4), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.004; m.renderOrder = -1;
  return m;
}
