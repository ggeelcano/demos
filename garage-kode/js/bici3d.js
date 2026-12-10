// Fatbike 3D calcada de las fotos de perfil de la tienda. Unidades: 1 = 10 % del ancho de la foto.
// +x delante, +y arriba, +z lado derecho (el de la cadena).
import * as THREE from 'three';
import { mergeGeometries } from './vendor/addons/utils/BufferGeometryUtils.js';

const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const px = (x, y, z = 0) => V((x - 50) / 10, (79 - y) / 10, z);
const EJE_T = px(18.8, 63.1), EJE_D = px(81.5, 63.1);
const DIR = V(0.447, -0.894).normalize(); // dirección de la horquilla, hacia abajo
const NOR = V(0.894, 0.447).normalize();  // hacia delante, perpendicular a la horquilla

/* ---------- utilidades de geometría ---------- */
function redondear(pts, f) {
  const cp = new THREE.CurvePath(); let prev = pts[0];
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i], A = pts[i - 1].clone().sub(p), B = pts[i + 1].clone().sub(p);
    const a = p.clone().add(A.clone().setLength(Math.min(f, A.length() * .48)));
    const b = p.clone().add(B.clone().setLength(Math.min(f, B.length() * .48)));
    cp.add(new THREE.LineCurve3(prev, a)); cp.add(new THREE.QuadraticBezierCurve3(a, p, b)); prev = b;
  }
  cp.add(new THREE.LineCurve3(prev, pts[pts.length - 1])); return cp;
}
const tubo = (pts, r, { f = .3, seg = 40, rad = 14 } = {}) => new THREE.TubeGeometry(pts.length > 2 ? redondear(pts, f) : new THREE.LineCurve3(pts[0], pts[1]), seg, r, rad);
const cable = (pts, r) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, r, 6);
const Y = V(0, 1, 0);
function cil(a, b, r1, r2 = r1, seg = 18) {
  const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r2, r1, d.length(), seg);
  return g.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(Y, d.normalize()), V(1, 1, 1)));
}
function caja(w, h, d, pos, rz = 0) { const g = new THREE.BoxGeometry(w, h, d); if (rz) g.rotateZ(rz); return g.translate(pos.x, pos.y, pos.z); }
function formaSuave(pts, r) { // polígono con esquinas redondeadas
  const s = new THREE.Shape(), n = pts.length;
  for (let i = 0; i < n; i++) {
    const p = pts[i], a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const ra = Math.min(r, la * .48), rb = Math.min(r, lb * .48);
    const A = [p[0] + (a[0] - p[0]) / la * ra, p[1] + (a[1] - p[1]) / la * ra], B = [p[0] + (b[0] - p[0]) / lb * rb, p[1] + (b[1] - p[1]) / lb * rb];
    if (i) s.lineTo(A[0], A[1]); else s.moveTo(A[0], A[1]);
    s.quadraticCurveTo(p[0], p[1], B[0], B[1]);
  }
  s.closePath(); return s;
}
const P2 = (...a) => a.map(([x, y]) => [(x - 50) / 10, (79 - y) / 10]);
function extr(sh, prof, z, { b = 0, bs = 2 } = {}) {
  const g = new THREE.ExtrudeGeometry(sh, { depth: prof - 2 * b, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: bs, curveSegments: 8 });
  return g.translate(0, 0, z - prof / 2 + b);
}
// base local (X = -z, Y = -DIR, Z = NOR) → mundo
const marcoFrontal = (o) => new THREE.Matrix4().makeBasis(V(0, 0, -1), DIR.clone().negate(), NOR).setPosition(o);

class Pieza {
  constructor(nombre, padre) { this.g = new THREE.Group(); this.g.name = nombre; this.c = new Map(); if (padre) padre.add(this.g); }
  add(m, geo) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!this.c.has(m)) this.c.set(m, []);
    this.c.get(m).push(g); return this;
  }
  cerrar(M) {
    for (const [m, gs] of this.c) {
      const g = mergeGeometries(gs, false); gs.forEach(x => x.dispose());
      const o = new THREE.Mesh(g, M[m]); o.name = m; o.castShadow = m !== 'cristal'; o.receiveShadow = true; this.g.add(o);
    }
    this.c.clear(); return this.g;
  }
}

/* ---------- texturas hechas al vuelo ---------- */
function lienzo(w, h, f, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t;
}
function texGoma() {
  const t = lienzo(128, 512, (x, w, h) => {
    x.fillStyle = '#777'; x.fillRect(0, 0, w, h);
    for (let j = 0; j < 32; j++) { const y = h * .27 + j * (h * .46 / 32); for (let i = 0; i < 4; i++) { const X = (i + (j % 2) * .5) * w / 4 + 8; x.fillStyle = '#c9c9c9'; x.beginPath(); x.ellipse(X, y, 13, 5.4, 0, 0, 7); x.fill(); } }
    x.fillStyle = '#4b4b4b'; for (const v of [.07, .93, .2, .8]) x.fillRect(0, h * v, w, 3);
  }, [52, 1]); t.colorSpace = THREE.NoColorSpace; return t;
}
const texTexto = (txt, color, { w = 1024, h = 160, font = 'italic 900 118px "Arial Black", Archivo, Arial, sans-serif' } = {}) => lienzo(w, h, (x) => {
  x.clearRect(0, 0, w, h); x.fillStyle = color; x.font = font; x.textBaseline = 'middle'; x.textAlign = 'center';
  const k = Math.min(1, (w - 20) / x.measureText(txt).width); x.translate(w / 2, h / 2 + 6); x.scale(k, 1); x.fillText(txt, 0, 0);
});
const texFlanco = () => lienzo(2048, 96, (x, w, h) => {
  x.clearRect(0, 0, w, h); x.textBaseline = 'middle';
  for (const o of [0, w / 2]) { x.fillStyle = '#d9dde0'; x.font = 'italic 900 46px "Arial Black", Arial, sans-serif'; x.fillText('THE GARAGE KODE', o + 60, h / 2 + 3); x.font = '700 25px Arial'; x.fillStyle = '#8d9397'; x.fillText('20 x 4.5   ELCHE', o + 620, h / 2 + 2); }
});

/* ---------- las ocho SUPER73 de la tienda que comparten cuadro ---------- */
export const MODELOS = {
  'zx-bandit': { pintura: '#1a1b1d', asiento: '#1b1b1c', acento: '#b08f5f', llanta: '#a98c62', rotulo: '#c2a375', horq: 'aire', serie: 'ZX' },
  'zx-palladium': { pintura: '#54575c', asiento: '#8b4a25', rotulo: '#dfe2e4', horq: 'aire', serie: 'ZX' },
  'zx-panthro': { pintura: '#456484', asiento: '#1b1b1c', rotulo: '#15181b', horq: 'fija', serie: 'ZX' },
  'miami-orange': { pintura: '#ee6000', asiento: '#1b1b1c', rotulo: '#16181a', horq: 'aire', serie: 'ZM' },
  'miami-bandit': { pintura: '#1a1b1d', asiento: '#1b1b1c', acento: '#b08f5f', rotulo: '#c2a375', horq: 'aire', serie: 'ZM' },
  'adv-sand': { pintura: '#1c1d1f', delante: '#978a78', asiento: '#1b1b1c', rotulo: '#16181a', horq: 'usd', serie: 'ZA' },
  'adv-palladium': { pintura: '#54575c', asiento: '#8b4a25', rotulo: '#dfe2e4', horq: 'usd', serie: 'ZA' },
  'adv-bandit': { pintura: '#1a1b1d', asiento: '#1b1b1c', acento: '#b08f5f', llanta: '#a98c62', rotulo: '#c2a375', horq: 'usd', serie: 'ZA' },
};

export function crearBici({ base = '' } = {}) {
  const S = (o) => new THREE.MeshStandardMaterial(o);
  const M = {
    pintura: S({ color: '#f2661a', metalness: .25, roughness: .36 }),
    delante: S({ color: '#f2661a', metalness: .25, roughness: .36 }),
    negro: S({ color: '#1b1c1e', metalness: .45, roughness: .46 }),
    mate: S({ color: '#161718', metalness: .1, roughness: .72 }),
    plast: S({ color: '#222426', metalness: .05, roughness: .55 }),
    goma: S({ color: '#1d1e20', metalness: 0, roughness: .88, bumpMap: texGoma(), bumpScale: 1.6 }),
    tacos: S({ color: '#1a1b1c', metalness: 0, roughness: .92 }),
    asiento: S({ color: '#1b1b1c', metalness: .02, roughness: .52 }),
    metal: S({ color: '#c3c8cd', metalness: 1, roughness: .28 }),
    acero: S({ color: '#83898f', metalness: .95, roughness: .38 }),
    llanta: S({ color: '#202225', metalness: .5, roughness: .42, side: THREE.DoubleSide }),
    llanta2: S({ color: '#202225', metalness: .5, roughness: .42, side: THREE.DoubleSide }),
    radio: S({ color: '#2b2d30', metalness: .7, roughness: .4 }),
    cristal: S({ color: '#ffffff', metalness: 0, roughness: .05, transparent: true, opacity: .2 }),
    optica: S({ color: '#e9eef2', metalness: .9, roughness: .12 }),
    luz: S({ color: '#ffffff', emissive: '#eaf6ff', emissiveIntensity: 2.4 }),
    rojo: S({ color: '#7a0f12', emissive: '#ff1a1f', emissiveIntensity: .9, roughness: .3 }),
    ambar: S({ color: '#d4701b', roughness: .4 }),
    tapon: S({ color: '#c81e24', metalness: .8, roughness: .3 }),
    led: S({ color: '#00bf63', emissive: '#00ff88', emissiveIntensity: 2 }),
    guarda: S({ color: '#191a1b', metalness: .15, roughness: .55, side: THREE.DoubleSide }),
    chapa: S({ color: '#232527', metalness: .35, roughness: .62, side: THREE.DoubleSide }),
  };
  const raiz = new THREE.Group(), G = {};
  const pieza = (n) => { const p = new Pieza(n, raiz); G[n] = p.g; return p; };
  const dec = (tex, w, h, pos, rot, padre, op = 1) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, transparent: true, opacity: op, roughness: .5, metalness: .1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    m.position.copy(pos); m.rotation.set(...rot); padre.add(m); return m;
  };
  const eh = (t, z) => px(67.2, 34.2, z).add(DIR.clone().multiplyScalar(t)); // punto a lo largo de la horquilla

  /* ===== CUADRO ===== */
  const c = pieza('cuadro');
  for (const s of [1, -1]) {
    c.add('pintura', tubo([px(66, 38.5, s * .13), px(57, 39.0, s * .22), px(36.2, 39.9, s * .35), px(33.6, 42.2, s * .37), px(22.4, 61.8, s * .5)], .088, { f: .26, seg: 90 }));
    c.add('pintura', tubo([px(21.5, 63.3, s * .5), px(30, 63.6, s * .46), px(45, 64.6, s * .22), px(53.6, 65, s * .13)], .088, { seg: 40 }));
    c.add('pintura', extr(formaSuave(P2([16.6, 61.6], [23, 60.2], [25.2, 62.4], [24.6, 64.6], [19.4, 65.2], [16.8, 64.4]), .08), .07, s * .5, { b: .012 }));
    c.add('metal', cil(px(18.8, 63.1, s * .53), px(18.8, 63.1, s * .66), .075)); c.add('negro', cil(px(18.8, 63.1, s * .52), px(18.8, 63.1, s * .58), .12));
    c.add('pintura', extr(formaSuave(P2([20.2, 38.6], [24.5, 40.3], [33.4, 42.6], [28.3, 50.6], [27.9, 47.2], [26.2, 44.8], [22.2, 40.9]), .07), .035, s * .385, { b: .008 }));
    for (const p of [[20.6, 37.8], [27.2, 40.4], [30.2, 42.6]]) c.add('negro', cil(px(p[0], p[1], s * .37), px(p[0], p[1], s * .43), .035, .035, 10));
  }
  c.add('pintura', tubo([px(33.4, 41.9, .36), px(21, 37.4, .37), px(16.4, 35.7, .34), px(16.1, 35.5, 0), px(16.4, 35.7, -.34), px(21, 37.4, -.37), px(33.4, 41.9, -.36)], .075, { f: .34, seg: 110 }));
  for (const p of [[30, 48.2, .4], [44, 64.5, .24]]) c.add('pintura', cil(px(p[0], p[1], -p[2]), px(p[0], p[1], p[2]), .06));
  c.add('negro', extr(formaSuave(P2([29.5, 44.2], [36, 43.8], [36, 45.6], [30, 46.4]), .05), .5, 0));
  c.add('delante', cil(px(65.9, 35.9), px(68.9, 42.9), .155)); c.add('negro', cil(px(65.6, 35.2), px(66, 36.2), .175)); c.add('negro', cil(px(68.8, 42.6), px(69.2, 43.5), .175));
  for (const s of [1, -1]) c.add('delante', tubo([px(67.6, 41.6, s * .075), px(54.6, 63.6, s * .085)], .095, { seg: 4 }));
  c.add('delante', extr(formaSuave(P2([66.2, 37.3], [67.9, 41], [66.6, 43.4], [63, 39.8], [63, 38]), .1), .16, 0, { b: .03 }));
  c.add('delante', tubo([px(55.6, 61.9), px(54.2, 64.3), px(49.3, 65.1)], .13, { f: .2, seg: 16 })); c.add('negro', cil(px(49.3, 65.1, -.3), px(49.3, 65.1, .3), .16));
  { // chapa delantera del tubo diagonal
    const sh = formaSuave([[-.2, -.72], [.2, -.72], [.25, -.5], [.25, .5], [.2, .72], [-.2, .72], [-.25, .5], [-.25, -.5]], .06);
    const d = px(64, 48).sub(px(56.5, 61)).normalize(), n = V(d.y, -d.x), o = px(59.6, 55.2).add(n.clone().multiplyScalar(.085));
    c.add('chapa', new THREE.ExtrudeGeometry(sh, { depth: .035, bevelEnabled: false }).applyMatrix4(new THREE.Matrix4().makeBasis(V(0, 0, -1), d, n).setPosition(o)));
  }
  c.add('plast', caja(.12, .2, .16, px(21, 39.4)));
  { const o = px(20, 39.9); c.add('rojo', extr(formaSuave([[-.06, -.09], [.05, -.1], [.05, .1], [-.06, .09]], .03), .5, 0, { b: .02 }).translate(o.x, o.y, 0)); }
  c.cerrar(M);
  const rot = [], texS = texTexto('SUPER73', '#ffffff');
  for (const s of [1, -1]) {
    rot.push(dec(texS, .92, .15, px(60, 38.75, s * .285), [0, (s > 0 ? 0 : Math.PI) + s * .1, 0], G.cuadro));
    rot.push(dec(texS, .8, .12, px(30.6, 63.9, s * .55), [0, s > 0 ? .03 : Math.PI - .03, 0], G.cuadro));
  }
  const n73 = texTexto('73', '#ffffff', { w: 256, h: 192, font: 'italic 900 165px "Arial Black", Arial, sans-serif' }), car73 = [];
  for (const s of [1, -1]) car73.push(dec(n73, .36, .24, px(29, 43.1, s * .412), [0, s > 0 ? 0 : Math.PI, 0], G.cuadro));

  /* ===== ASIENTO ===== */
  const a = pieza('asiento');
  {
    const est = [[20.05, 37.4, 38.6, .2], [20.3, 35.2, 38.75, .27], [21.2, 34.15, 39.05, .3], [23, 33.9, 39.7, .32], [25.5, 34.35, 40.5, .33], [28, 35.2, 41.15, .33], [31, 36.1, 41.2, .33], [34, 36.5, 39.9, .33], [38, 36.55, 39.35, .33], [43, 36.45, 39.15, .325], [48, 36.3, 38.95, .31], [51, 36.5, 38.75, .29], [53, 37.0, 38.5, .24], [54, 37.7, 38.35, .14]];
    const curva = (k) => new THREE.CatmullRomCurve3(est.map(e => V(e[0], e[k], 0)));
    const cT = curva(1), cB = curva(2), cW = curva(3), N = 70, K = 30, pos = [], idx = [], uv = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, T = cT.getPoint(t), yt = (79 - T.y) / 10, yb = (79 - cB.getPoint(t).y) / 10, W = cW.getPoint(t).y, x = (T.x - 50) / 10, h = (yt - yb) / 2;
      for (let k = 0; k <= K; k++) {
        const an = k / K * Math.PI * 2, co = Math.cos(an), si = Math.sin(an), e = .42;
        const u = Math.sign(co) * Math.pow(Math.abs(co), e), v = Math.sign(si) * Math.pow(Math.abs(si), e);
        pos.push(x, yb + h + v * h - (v > 0 ? Math.pow(Math.abs(u), 4) * .055 : 0), u * W); uv.push(t, k / K);
      }
    }
    for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) { const p = i * (K + 1) + k, q = p + K + 1; idx.push(p, p + 1, q, q, p + 1, q + 1); }
    for (const fin of [0, N]) {
      const p0 = fin * (K + 1), cx = [0, 0, 0]; for (let k = 0; k < K; k++) for (let j = 0; j < 3; j++) cx[j] += pos[(p0 + k) * 3 + j] / K;
      const ci = pos.length / 3; pos.push(...cx); uv.push(0, 0);
      for (let k = 0; k < K; k++) if (fin) idx.push(ci, p0 + k + 1, p0 + k); else idx.push(ci, p0 + k, p0 + k + 1);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    if (g.attributes.normal.getY(35 * (K + 1) + Math.round(K / 4)) < 0) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } g.computeVertexNormals(); }
    a.add('asiento', g);
  }
  a.cerrar(M);

  /* ===== BATERÍA ===== */
  const b = pieza('bateria');
  b.add('plast', extr(formaSuave(P2([35.0, 41.1], [52.4, 40.5], [53.8, 43.2], [52.6, 44.9], [48.6, 46.9], [44, 47.8], [39, 48], [36.6, 46.6], [35.1, 44.4]), .12), .62, 0, { b: .09, bs: 5 }));
  b.add('mate', caja(1.5, .1, .3, px(44, 40.5)));
  for (const s of [1, -1]) {
    b.add('mate', extr(formaSuave(P2([36.1, 41.9], [49, 41.5], [50, 43.3], [48.4, 45.5], [44, 46.8], [39.3, 47], [37.2, 45.6], [36.1, 44.2]), .1), .03, s * .31, { b: .008 }));
    b.add('negro', cil(px(51.7, 41.9, s * .28), px(51.7, 41.9, s * .33), .085)); b.add('metal', cil(px(51.7, 41.9, s * .32), px(51.7, 41.9, s * .345), .045));
  }
  b.cerrar(M);
  const texBat = texTexto('73', '#ffffff', { w: 512, h: 256, font: 'italic 900 240px "Arial Black", Arial, sans-serif' }), bat73 = [];
  for (const s of [1, -1]) bat73.push(dec(texBat, .92, .46, px(42.4, 44, s * .332), [0, s > 0 ? 0 : Math.PI, 0], G.bateria, .42));

  /* ===== HORQUILLA ===== */
  const h = pieza('horquilla');
  for (const s of [1, -1]) {
    const z = s * .47;
    h.add('negro', cil(eh(.02, z), eh(1.75, z), .105, .105, 22)); h.add('metal', cil(eh(1.6, z), eh(1.95, z), .085)); h.add('negro', cil(eh(1.8, z), eh(3.02, z), .12, .105, 22));
    h.add('negro', cil(eh(-.02, z), eh(.06, z), .12)); h.add('negro', cil(eh(.02, z), eh(.2, z), .135)); h.add('negro', cil(eh(.84, z), eh(1.04, z), .135));
    h.add('negro', caja(.22, .34, .1, EJE_D.clone().add(V(-.02, .02, z)), .46)); h.add('negro', cil(EJE_D.clone().setZ(z - s * .04), EJE_D.clone().setZ(z + s * .1), .1));
    h.add('metal', cil(EJE_D.clone().setZ(z + s * .1), EJE_D.clone().setZ(z + s * .14), .05));
  }
  const tijera = (t) => {
    const g = new THREE.ExtrudeGeometry(formaSuave([[-.6, -.13], [-.2, -.25], [.2, -.25], [.6, -.13], [.6, .13], [-.6, .13]], .12), { depth: .14, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 2 });
    const o = eh(t, 0); return g.applyMatrix4(new THREE.Matrix4().makeBasis(V(0, 0, 1), NOR, DIR)).translate(o.x - NOR.x * .02, o.y - NOR.y * .02, 0);
  };
  h.add('negro', tijera(.03)); h.add('negro', tijera(.88)); h.cerrar(M);
  const hp = pieza('puente'); {
    const o = eh(1.82, 0).add(NOR.clone().multiplyScalar(.17)), up = DIR.clone().multiplyScalar(-.34), n12 = NOR.clone().multiplyScalar(.12);
    const L = (z, k) => o.clone().add(up.clone().multiplyScalar(k)).setZ(z);
    hp.add('negro', tubo([L(-.48, -.5).sub(n12), L(-.47, .2), L(-.36, 1), L(.36, 1), L(.47, .2), L(.48, -.5).sub(n12)], .1, { seg: 50 }));
  } hp.cerrar(M);
  const horqTxt = [1, -1].map(s => dec(texS, .75, .11, eh(2.3, s * .592), [0, s > 0 ? 0 : Math.PI, s > 0 ? -1.107 : 1.107], G.horquilla));

  /* ===== MANILLAR ===== */
  const m = pieza('manillar'), B = px;
  m.add('negro', caja(.34, .34, .3, px(66.5, 33.1), -.12)); m.add('negro', caja(.3, .2, .42, px(66.8, 31.3), -.1)); m.add('negro', cil(px(64.2, 34.9, .1), px(64.2, 34.9, -.1), .09)); m.add('negro', caja(.4, .1, .24, px(65, 34.5), .25));
  m.add('negro', tubo([B(63.9, 23.4, 1.86), B(65.2, 23.6, 1.05), B(66.6, 24.6, .72), B(66.9, 29, .5), B(66.8, 31.3, .28), B(66.8, 31.3, -.28), B(66.9, 29, -.5), B(66.6, 24.6, -.72), B(65.2, 23.6, -1.05), B(63.9, 23.4, -1.86)], .07, { f: .36, seg: 150, rad: 12 }));
  m.add('negro', cil(B(66.75, 26.6, .62), B(66.75, 26.6, -.62), .055));
  for (const s of [1, -1]) {
    const p = B(63.85, 23.39, s * 1.9), q = B(64.75, 23.52, s * 1.3); m.add('mate', cil(p, q, .105, .105, 16));
    for (let i = 0; i < 9; i++) { const k = p.clone().lerp(q, .08 + i * .1); m.add('mate', cil(k, k.clone().lerp(q, .04), .114, .114, 16)); }
    m.add('negro', cil(q, q.clone().lerp(p, -.05), .13, .13, 16)); m.add('negro', cil(p, p.clone().lerp(q, .04), .125, .125, 16));
    m.add('negro', caja(.2, .13, .26, B(66.2, 23.9, s * 1.02), -.2)); m.add('negro', cil(B(67.4, 24.2, s * 1.04), B(67.8, 24.8, s * 1.3), .042)); m.add('negro', cil(B(67.8, 24.8, s * 1.3), B(67.2, 25, s * 1.78), .04, .026)); m.add('negro', cil(B(67.2, 25, s * 1.78), B(67.1, 25, s * 1.82), .038));
    m.add('mate', cable([B(67, 24.1, s * .95), B(70.4, 24.6, s * .6), B(71.6, 28, s * .22), B(70.2, 33, s * .08), B(69.6, 35.8, s * .05)], .018)); m.add('mate', cable([B(67, 24.3, s * .9), B(69.4, 25.6, s * .5), B(70.2, 29, s * .14), B(69.2, 33, s * .12), B(69.4, 36.5, s * .1)], .016));
  }
  m.add('plast', caja(.16, .06, .3, B(65.4, 22.7, .9), .2)); m.add('mate', caja(.12, .02, .24, B(65.4, 22.4, .9), .2));
  m.cerrar(M);

  /* ===== FAROS ===== */
  const f = pieza('faroSerie'); {
    const o = px(71.6, 37.7), en = (d) => o.clone().add(V(d, 0, 0));
    f.add('negro', cil(en(-.16), en(.12), .24, .275, 28)); f.add('plast', cil(en(.1), en(.16), .285, .285, 28)); f.add('optica', cil(en(.13), en(.165), .24, .24, 28)); f.add('luz', caja(.04, .1, .12, en(.18)));
    f.add('cristal', new THREE.SphereGeometry(.25, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, .35, 1).rotateZ(-Math.PI / 2).translate(o.x + .165, o.y, 0));
    f.add('negro', caja(.5, .05, .5, px(70.8, 34.7), -.06)); f.add('negro', caja(.06, .3, .34, px(72.8, 34.95), .5)); for (const s of [1, -1]) f.add('negro', caja(.12, .42, .05, px(70.9, 36.3, s * .3)));
  } f.cerrar(M);
  const placa = (nombre, ledW, ledH) => {
    const p = pieza(nombre), mt = marcoFrontal(eh(.5, 0).add(NOR.clone().multiplyScalar(.2))), en = (g) => g.applyMatrix4(mt);
    p.add('chapa', en(new THREE.ExtrudeGeometry(formaSuave([[-.3, -.62], [.3, -.62], [.4, -.2], [.4, .34], [.28, .58], [-.28, .58], [-.4, .34], [-.4, -.2]], .06), { depth: .03, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 1 })));
    for (const x of [.32, -.32]) for (const y of [.3, -.2]) p.add('metal', en(new THREE.CylinderGeometry(.022, .022, .03, 8).rotateX(Math.PI / 2).translate(x, y, .045)));
    p.add('negro', en(new THREE.BoxGeometry(ledW + .1, ledH + .1, .14).translate(0, -.02, .1))); p.add('negro', en(new THREE.BoxGeometry(ledW + .12, .03, .22).translate(0, ledH / 2 + .05, .14)));
    const n = Math.max(1, Math.round(ledW / .1)); p.add('optica', en(new THREE.BoxGeometry(ledW, ledH, .02).translate(0, -.02, .165)));
    for (let i = 0; i < n; i++) p.add('luz', en(new THREE.BoxGeometry(ledW / n * .62, ledH * .6, .02).translate(-ledW / 2 + (i + .5) * ledW / n, -.02, .178)));
    p.cerrar(M);
  };
  placa('faroBarra', .52, .1); placa('faroCuadrado', .2, .2);
  const f2 = pieza('faroForty'); {
    const o = px(72, 37.9), ax = (d) => o.clone().add(V(d, d * .05, 0)); f2.add('negro', cil(ax(-.24), ax(.1), .2, .33, 32)); f2.add('negro', cil(ax(.1), ax(.2), .37, .37, 36)); f2.add('metal', new THREE.TorusGeometry(.355, .022, 10, 40).rotateY(Math.PI / 2).translate(ax(.2).x, ax(.2).y, 0)); f2.add('optica', cil(ax(.12), ax(.2), .33, .33, 32));
    f2.add('luz', new THREE.BoxGeometry(.03, .05, .52).translate(ax(.215).x, ax(.215).y, 0)); for (const s of [1, -1]) f2.add('luz', new THREE.TorusGeometry(.2, .018, 6, 24, Math.PI * .8).rotateZ(s > 0 ? Math.PI * .1 : Math.PI * 1.1).rotateY(Math.PI / 2).translate(ax(.21).x, ax(.21).y, 0));
    f2.add('cristal', new THREE.SphereGeometry(.34, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, .3, 1).rotateZ(-Math.PI / 2).translate(ax(.2).x, ax(.2).y, 0)); for (const s of [1, -1]) f2.add('negro', caja(.4, .07, .06, px(70.2, 37.2, s * .38), -.1));
  } f2.cerrar(M);

  /* ===== RUEDAS ===== */
  const v2 = (l) => l.map(p => new THREE.Vector2(...p));
  const perfil = new THREE.SplineCurve(v2([[1.07, -.2], [1.15, -.275], [1.27, -.318], [1.4, -.302], [1.5, -.245], [1.565, -.14], [1.59, 0], [1.565, .14], [1.5, .245], [1.4, .302], [1.27, .318], [1.15, .275], [1.07, .2]])).getPoints(44);
  const gGoma = new THREE.LatheGeometry(perfil, 96).rotateX(Math.PI / 2);
  const gFlanco = (s) => new THREE.LatheGeometry(perfil.filter(p => p.y * s > 0 && p.x > 1.2 && p.x < 1.43).sort((p, q) => p.x - q.x).map(p => new THREE.Vector2(p.x, p.y + s * .004)), 96).rotateX(Math.PI / 2);
  const tFl = texFlanco(), tFl2 = tFl.clone(); tFl2.wrapS = THREE.RepeatWrapping; tFl2.repeat.x = -1; tFl2.needsUpdate = true;
  const llantaPerf = v2([[1.15, -.235], [1.1, -.235], [1.06, -.215], [1.0, -.13], [.985, 0], [1.0, .13], [1.06, .215], [1.1, .235], [1.15, .235]]);
  const tacosGeo = (() => {
    const gs = [], N = 46;
    for (let i = 0; i < N; i++) for (const [z, r, w, l, d] of [[-.25, 1.5, .13, .13, 0], [-.09, 1.585, .12, .12, .5], [.09, 1.585, .12, .12, 0], [.25, 1.5, .13, .13, .5]]) {
      const g = new THREE.BoxGeometry(.11, l, w).rotateY(z * 2).translate(r, 0, z).rotateZ((i + d) / N * Math.PI * 2); gs.push(g.toNonIndexed());
    }
    const g = mergeGeometries(gs); gs.forEach(x => x.dispose()); return g;
  })();
  const disco = (r) => {
    const s = new THREE.Shape(); s.absarc(0, 0, r, 0, Math.PI * 2); const q = new THREE.Path(); q.absarc(0, 0, r - .12, 0, Math.PI * 2, true); s.holes.push(q);
    for (let i = 0; i < 26; i++) { const an = i / 26 * Math.PI * 2, rr = r - .04 - (i % 2) * .038, p = new THREE.Path(); p.absarc(Math.cos(an) * rr, Math.sin(an) * rr, .016, 0, Math.PI * 2, true); s.holes.push(p); }
    return new THREE.ExtrudeGeometry(s, { depth: .018, bevelEnabled: false, curveSegments: 10 });
  };
  const ruedas = [];
  function rueda(nombre, eje, tras) {
    const w = pieza(nombre); w.g.position.copy(eje);
    w.add('goma', gGoma.clone());
    const b0 = tras ? Math.PI * .5 : Math.PI * 1.05;
    w.add('llanta', new THREE.LatheGeometry(llantaPerf, 60, b0 + Math.PI, Math.PI).rotateX(Math.PI / 2)); w.add('llanta2', new THREE.LatheGeometry(llantaPerf, 60, b0, Math.PI).rotateX(Math.PI / 2));
    for (let i = 0; i < 32; i++) w.add('mate', new THREE.SphereGeometry(1, 10, 6).scale(.012, .062, .095).translate(.99, 0, 0).rotateZ((i + .5) / 32 * Math.PI * 2));
    const rb = tras ? .4 : .2, zb = tras ? .15 : .2;
    for (let i = 0; i < 36; i++) { const s = i % 2 ? 1 : -1, an = i / 36 * Math.PI * 2, of = (i % 4 < 2 ? 1 : -1) * (tras ? .32 : .5); w.add('radio', cil(V(Math.cos(an + of) * rb, Math.sin(an + of) * rb, s * zb), V(Math.cos(an), Math.sin(an), s * .03), .0105, .0105, 5)); }
    if (tras) {
      w.add('negro', new THREE.LatheGeometry(v2([[0, -.2], [.38, -.2], [.45, -.17], [.465, -.12], [.465, .12], [.45, .17], [.38, .2], [.26, .23], [0, .23]]), 48).rotateX(Math.PI / 2));
      for (let i = 0; i < 24; i++) { const an = i / 24 * Math.PI * 2; w.add('negro', caja(.06, .07, .16, V(Math.cos(an) * .475, Math.sin(an) * .475, 0), an)); w.add('acero', cil(V(Math.cos(an) * .41, Math.sin(an) * .41, .18), V(Math.cos(an) * .41, Math.sin(an) * .41, .205), .018, .018, 6)); }
      w.add('acero', cil(V(0, 0, .22), V(0, 0, .46), .05)); for (let i = 0; i < 5; i++) w.add('acero', cil(V(0, 0, .27 + i * .028), V(0, 0, .282 + i * .028), .2 - i * .018, .2 - i * .018, 24));
    } else {
      w.add('negro', cil(V(0, 0, -.43), V(0, 0, .43), .075)); for (const s of [1, -1]) w.add('negro', cil(V(0, 0, s * .17), V(0, 0, s * .22), .215, .215, 24)); w.add('negro', cil(V(0, 0, -.2), V(0, 0, .2), .12));
    }
    w.add('acero', disco(.46).translate(0, 0, -.33)); for (let i = 0; i < 5; i++) { const an = i / 5 * Math.PI * 2; w.add('acero', cil(V(Math.cos(an) * .12, Math.sin(an) * .12, -.32), V(Math.cos(an + .35) * .36, Math.sin(an + .35) * .36, -.32), .018, .018, 6)); } w.add('negro', cil(V(0, 0, -.2), V(0, 0, -.34), .13));
    w.cerrar(M);
    const tk = new THREE.Mesh(tacosGeo, M.tacos); tk.visible = false; w.g.add(tk);
    const fl = [1, -1].map(s => { const me = new THREE.Mesh(gFlanco(s), new THREE.MeshStandardMaterial({ map: s > 0 ? tFl2 : tFl, transparent: true, roughness: .8, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); w.g.add(me); return me; });
    ruedas.push({ g: w.g, tk, fl });
  }
  rueda('ruedaT', EJE_T, true); rueda('ruedaD', EJE_D, false);
  const pz = pieza('pinzas'); pz.add('negro', caja(.28, .2, .14, px(21.3, 58.6, -.36), -.6)); pz.add('negro', caja(.26, .18, .14, px(78.2, 60.6, -.4), -.4)); pz.cerrar(M);

  /* ===== TRANSMISIÓN ===== */
  const t = pieza('transmision'); {
    const o = px(49.3, 65.1);
    t.add('negro', new THREE.TorusGeometry(.33, .022, 8, 44).translate(o.x, o.y, .34));
    for (let i = 0; i < 40; i++) { const an = i / 40 * Math.PI * 2; t.add('acero', caja(.035, .035, .03, V(o.x + Math.cos(an) * .355, o.y + Math.sin(an) * .355, .34), an)); }
    for (let i = 0; i < 5; i++) { const an = i / 5 * Math.PI * 2 + .3; t.add('negro', cil(V(o.x, o.y, .35), V(o.x + Math.cos(an) * .33, o.y + Math.sin(an) * .33, .34), .045, .03, 8)); }
    for (const s of [1, -1]) {
      const p = V(o.x + s * .68, o.y - s * .03, s * .52); t.add('negro', cil(V(o.x, o.y, s * .25), V(o.x, o.y, s * .5), .09)); t.add('negro', cil(V(o.x, o.y, s * .45), p, .07, .05, 10)); t.add('negro', caja(.46, .07, .34, p.clone().add(V(0, 0, s * .26))));
      for (const k of [-1, 1]) { t.add('negro', caja(.46, .13, .05, p.clone().add(V(0, 0, s * (.26 + k * .15))))); t.add('ambar', caja(.03, .06, .16, p.clone().add(V(k * .235, 0, s * .26)))); }
    }
    const ch = new THREE.CatmullRomCurve3([px(18.8, 61.2, .31), px(30, 61.4, .32), px(45, 61.6, .34), px(49.3, 61.65, .34), px(52.2, 63.2, .34), px(52.6, 66, .34), px(50.6, 68.4, .34), px(47, 68.6, .34), px(36, 67, .33), px(26, 65.6, .31), px(19.6, 65, .3), px(17.2, 64, .3), px(17, 62.4, .3)], true);
    for (let i = 0; i < 150; i++) { const p = ch.getPointAt(i / 150), d = ch.getTangentAt(i / 150); t.add('acero', caja(.06, .04, i % 2 ? .045 : .03, p, Math.atan2(d.y, d.x))); }
  } t.cerrar(M);
  const cg = pieza('cubrecadena'); cg.add('mate', extr(formaSuave(P2([23.6, 60.4], [50.5, 60.3], [53, 61.6], [54, 64.2], [53.4, 64.4], [51.4, 62.8], [48, 62.6], [46.2, 63.8], [45, 65.2], [42.6, 65], [40.8, 63.4], [36, 62.9], [24, 62.8]), .12), .05, .43, { b: .012 })); cg.cerrar(M);

  /* ===== ACCESORIOS ===== */
  const pGu = v2([[1.69, -.36], [1.74, -.335], [1.775, -.25], [1.79, -.12], [1.793, 0], [1.79, .12], [1.775, .25], [1.74, .335], [1.69, .36]]);
  const gt = pieza('guardaT'); gt.add('guarda', new THREE.LatheGeometry(pGu, 60, 2.5, 2.62).rotateX(Math.PI / 2).translate(EJE_T.x, EJE_T.y, 0));
  for (const s of [1, -1]) gt.add('acero', cil(EJE_T.clone().add(V(-.1, .1, s * .56)), EJE_T.clone().add(V(-1.42, 1.02, s * .37)), .018, .018, 6));
  gt.add('metal', cil(EJE_T.clone().add(V(-1.42, 1.02, -.39)), EJE_T.clone().add(V(-1.42, 1.02, .39)), .02, .02, 6)); gt.cerrar(M);
  const gd = pieza('guardaD'); gd.add('guarda', new THREE.LatheGeometry(pGu, 50, 2.42, 1.62).rotateX(Math.PI / 2).translate(EJE_D.x, EJE_D.y, 0));
  for (const s of [1, -1]) { gd.add('negro', cil(eh(2.0, s * .47), EJE_D.clone().add(V(-.45, 1.66, s * .34)), .028, .028, 8)); gd.add('negro', cil(eh(2.2, s * .47), EJE_D.clone().add(V(-1.02, 1.36, s * .34)), .028, .028, 8)); } gd.cerrar(M);
  const pk = pieza('pico'); {
    const g = new THREE.ExtrudeGeometry(formaSuave([[-.35, -.3], [.35, -.3], [.95, -.14], [1.02, 0], [.95, .14], [.35, .3], [-.35, .3]], .16), { depth: .035, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2, curveSegments: 8 }).rotateX(-Math.PI / 2);
    const q = g.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i); q.setY(i, q.getY(i) - z * z * .7 - Math.pow(Math.max(0, x), 2) * .12); }
    g.computeVertexNormals(); g.rotateZ(.1); const o = eh(1.18, 0); pk.add('guarda', g.translate(o.x + .34, o.y, 0)); pk.add('negro', caja(.4, .1, .4, V(o.x + .1, o.y - .03, 0)));
  } pk.cerrar(M);
  const ce = pieza('cesta'); {
    const L = [[1.32, 3.32], [.3, 1.82], [-.98, 1.92], [-1.28, 2.72]];
    const q = (u, v) => [0, 1].map(k => { const ab = L[3][k] + (L[0][k] - L[3][k]) * u, cd = L[2][k] + (L[1][k] - L[2][k]) * u; return ab + (cd - ab) * v; });
    const lat = () => {
      const s = formaSuave(L, .1), nu = 6, nv = 3;
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
        const a0 = .07 + i * .87 / nu + .012, a1 = .07 + (i + 1) * .87 / nu - .012, b0 = .1 + j * .78 / nv + .03, b1 = .1 + (j + 1) * .78 / nv - .03, hh = new THREE.Path();
        formaSuave([q(a0, b0), q(a0, b1), q(a1, b1), q(a1, b0)], .04).getPoints(4).reverse().forEach((p, k) => k ? hh.lineTo(p.x, p.y) : hh.moveTo(p.x, p.y)); hh.closePath(); s.holes.push(hh);
      }
      return s;
    };
    for (const s of [1, -1]) ce.add('chapa', new THREE.ExtrudeGeometry(lat(), { depth: .028, bevelEnabled: false }).translate(0, 0, s * .36 - .014));
    const pl = (p, r) => { const A = V(...p), R = V(...r), d = R.clone().sub(A); return caja(d.length(), .028, .72, A.clone().add(R).multiplyScalar(.5), Math.atan2(d.y, d.x)); };
    ce.add('chapa', pl(L[1], L[2])); ce.add('chapa', pl(L[2], L[3])); ce.add('chapa', pl(L[0], L[1]));
  } ce.cerrar(M);
  const es = pieza('estriberas'); for (const s of [1, -1]) {
    const p = px(27.5, 64.6, s * .5), z = (d) => p.clone().add(V(0, 0, s * d)); es.add('negro', caja(.16, .2, .12, z(.06))); es.add('negro', cil(z(.1), z(.66), .085, .085, 18));
    for (let i = 0; i < 7; i++) es.add('mate', cil(z(.16 + i * .065), z(.19 + i * .065), .092, .092, 18)); es.add('tapon', cil(z(.66), z(.73), .092, .08, 18));
  } es.cerrar(M);
  const bj = pieza('bandeja'); {
    const o = eh(.95, 0).add(NOR.clone().multiplyScalar(.35)), sh = formaSuave([[0, -.42], [.75, -.42], [.9, -.3], [.9, .3], [.75, .42], [0, .42]], .06);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { const hh = new THREE.Path(), x = .14 + i * .24, y = -.34 + j * .175; hh.moveTo(x, y); hh.lineTo(x, y + .13); hh.lineTo(x + .18, y + .13); hh.lineTo(x + .18, y); hh.closePath(); sh.holes.push(hh); }
    bj.add('chapa', new THREE.ExtrudeGeometry(sh, { depth: .025, bevelEnabled: false }).rotateX(-Math.PI / 2).rotateZ(.06).translate(o.x, o.y, 0));
    for (const s of [1, -1]) bj.add('chapa', extr(formaSuave([[0, 0], [.8, .05], [.8, .12], [0, .34]], .02), .025, s * .42).translate(o.x, o.y - .02, 0));
  } bj.cerrar(M);
  const gp = pieza('gps'); { const p = px(57.6, 40.75); gp.add('plast', caja(.42, .2, .12, p)); for (const s of [1, -1]) gp.add('led', new THREE.SphereGeometry(.032, 10, 8).translate(p.x - .1, p.y, s * .065)); } gp.cerrar(M);
  // Disco aero de la rueda trasera: dos tapas con la foto del diseño
  const discoMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .55, metalness: .05, side: THREE.DoubleSide });
  const RE = 1.085, RI = .515;
  const tapa = (s) => { const g = new THREE.RingGeometry(RI, RE, 80, 4), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), r = Math.hypot(x, y); u.setXY(i, .5 + s * x / RE / 2 * .99, .5 + y / RE / 2 * .99); p.setZ(i, s * (.235 + (RE - r) * .1)); } g.computeVertexNormals(); return new THREE.Mesh(g, discoMat); };
  const discos = new THREE.Group(); discos.add(tapa(1), tapa(-1)); discos.visible = false; G.ruedaT.add(discos); G.disco = discos;

  /* ---------- estado ---------- */
  const est = { modelo: 'miami-orange', disco: null, guardaT: false, guardaD: false, cesta: false, luces: 'serie', estriberas: null, bandeja: false, gps: false };
  const cargador = new THREE.TextureLoader(), cache = new Map(); let avisar = () => {};
  function pinta() {
    const mo = MODELOS[est.modelo], adv = mo.horq === 'usd';
    M.pintura.color.set(mo.pintura); M.delante.color.set(mo.delante || mo.pintura); M.asiento.color.set(mo.asiento); M.llanta2.color.set(mo.llanta || '#202225');
    rot.forEach(r => r.material.color.set(mo.rotulo)); horqTxt.forEach(r => r.material.color.set(mo.acento || '#8b9095')); bat73.forEach(r => r.material.color.set('#b9c0c6')); car73.forEach(r => { r.visible = mo.serie !== 'ZM'; });
    G.puente.visible = mo.horq === 'aire'; G.pico.visible = adv; ruedas.forEach(r => { r.tk.visible = adv; r.fl.forEach(x => { x.visible = !adv; }); });
    G.faroSerie.visible = est.luces === 'serie' && !adv; G.faroCuadrado.visible = est.luces === 'serie' && adv; G.faroForty.visible = est.luces === 'faro'; G.faroBarra.visible = est.luces === 'barra';
    G.guardaT.visible = est.guardaT; G.guardaD.visible = est.guardaD; G.cesta.visible = est.cesta; G.bandeja.visible = est.bandeja && adv; G.gps.visible = est.gps; G.estriberas.visible = !!est.estriberas; G.cubrecadena.visible = !adv;
    if (est.estriberas) M.tapon.color.set({ plateado: '#d5d9dd', rojo: '#d3222a', negro: '#2a2c2f', azul: '#2f7fd6' }[est.estriberas] || '#d3222a');
  }
  function setDisco(slug) {
    est.disco = slug; if (!slug) { discos.visible = false; return avisar(); }
    const pon = (tx) => { if (est.disco !== slug) return; discoMat.map = tx; discoMat.needsUpdate = true; discos.visible = true; avisar(); };
    if (cache.has(slug)) return pon(cache.get(slug));
    cargador.load(base + 'img/discos/' + slug + '.webp', (tx) => { tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; cache.set(slug, tx); pon(tx); });
  }
  const api = {
    raiz, G, M, est, alPintar(fn) { avisar = fn; },
    set(o) { const antes = est.disco; Object.assign(est, o); pinta(); if ('disco' in o && o.disco !== antes) setDisco(o.disco); avisar(); },
    girarRuedas(v) { G.ruedaT.rotation.z = v; G.ruedaD.rotation.z = v; },
    despiece(k) {
      const mv = (g, x, y, z) => g.position.set(x * k, y * k, z * k);
      mv(G.bateria, -.1, -.72, .9); mv(G.asiento, -.35, 1.0, 0); mv(G.manillar, .1, .95, 0); mv(G.transmision, .25, -.25, 1.0); mv(G.cubrecadena, .1, -.1, 1.5);
      for (const n of ['faroSerie', 'faroForty', 'faroBarra', 'faroCuadrado']) mv(G[n], 1.1, .35, 0);
      mv(G.horquilla, .5, .1, 0); mv(G.puente, .62, .3, 0); mv(G.pico, 1, .25, 0); mv(G.pinzas, 0, 0, -.3);
      G.ruedaT.position.set(EJE_T.x - .75 * k, EJE_T.y, 0); G.ruedaD.position.set(EJE_D.x + k, EJE_D.y, 0);
    },
    anclas: { bateria: px(43, 46, .3), motor: EJE_T.clone().add(V(0, 0, .3)), rueda: EJE_D.clone().add(V(.2, 1.3, .3)), faro: px(73, 37.7), asiento: px(28, 35) },
  };
  api.set({ modelo: 'miami-orange' });
  return api;
}
