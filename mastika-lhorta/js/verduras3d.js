// Verduras, frutas y despensa en 3D, hechas por código (sin modelos descargados).
// modelo(clave, variante) → { grupo, r, largo, corona, plano }  ·  1 unidad ≈ 10 cm
import * as THREE from 'three';
import { mergeGeometries } from './vendor/addons/utils/BufferGeometryUtils.js';

const C = h => new THREE.Color(h);
const mezcla = (a, b, t) => a.clone().lerp(b, Math.max(0, Math.min(1, t)));
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function azar(seed) { let a = (seed * 2654435761) >>> 0 || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// ruido suave barato
function ru(x, y, z, s = 0) { return (Math.sin(x * 1.7 + y * 2.3 + s) + Math.sin(y * 1.9 - z * 2.1 + s * 1.7) + Math.sin(z * 2.2 + x * 1.3 + s * 2.3)) / 3; }

const movil = matchMedia('(pointer: coarse)').matches;
export const MAT = {
  mate: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .78, metalness: 0 }),
  brillo: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .27 }),
  hoja: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .74, envMapIntensity: .8, side: THREE.DoubleSide }),
  cristal: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .08 }),
};

/* ---------- generadores ---------- */
// cuerpo de revolución: perfil [[radio, y], ...] de abajo arriba
export function torno(perfil, o = {}) {
  const { seg = movil ? 22 : 30, alto = movil ? 22 : 30, ondas = 0, amp = 0, fase = 0, bulto = 0, bf = 2.4, seed = 1, color, doblar = 0, aplastar = 1, modula } = o;
  const curva = new THREE.SplineCurve(perfil.map(p => new THREE.Vector2(p[0], p[1]))).getPoints(alto);
  const y0 = curva[0].y, y1 = curva[alto].y; const pos = [], col = [], idx = [], uv = []; const c = new THREE.Color();
  for (let i = 0; i <= alto; i++) {
    const t = (curva[i].y - y0) / (y1 - y0 || 1);
    for (let j = 0; j <= seg; j++) {
      const a = (j % seg) / seg * Math.PI * 2; let r = Math.max(0, curva[i].x);
      if (ondas) r *= 1 + amp * (modula ? modula(t) : 1) * (Math.abs(Math.cos(a * ondas / 2 + fase)) - .6);
      let x = Math.cos(a) * r, z = Math.sin(a) * r * aplastar, y = curva[i].y;
      if (bulto) { const n = ru(x * bf, y * bf, z * bf, seed * 3.1); const k = 1 + n * bulto; x *= k; z *= k; y += n * bulto * .25 * (i && i < alto ? 1 : 0); }
      if (doblar) { const u = t - .5; x += doblar * (u * u - .08); }
      pos.push(x, y, z); if (o.uv) uv.push(j / seg, t); color(c, t, a, i, x, y, z); col.push(c.r, c.g, c.b);
    }
  }
  const w = seg + 1; for (let i = 0; i < alto; i++) for (let j = 0; j < seg; j++) { const a = i * w + j, b = a + 1, d = a + w, e = d + 1; idx.push(a, d, b, b, d, e); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); if (o.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
  const n = g.attributes.normal; for (let i = 0; i <= alto; i++) { const a = i * w, b = a + seg; const v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); }
  for (let j = 0; j <= seg; j++) { if (curva[0].x < .03) n.setXYZ(j, 0, -1, 0); if (curva[alto].x < .03) n.setXYZ(alto * w + j, 0, 1, 0); }
  return g;
}
// una hoja: nace en el origen hacia +Y y se dobla hacia +Z
export function hoja(o = {}) {
  const { largo = 1, ancho = .5, forma = t => Math.sin(Math.PI * Math.pow(t, .8)), curva = .8, copa = .2, riza = 0, rf = 5, inc = .2, nervio = C('#dfe9b4'), base = null, limbo = C('#4f8f2c'), borde = null, gn = .1, vet = .35, seed = 1, nx = movil ? 8 : 12, ny = movil ? 10 : 15, bulto = 0 } = o;
  const pos = [], col = [], idx = []; let y = 0, z = 0; const R = azar(seed), f = R() * 6, f2 = R() * 6;
  for (let i = 0; i <= ny; i++) {
    const t = i / ny, ang = inc + curva * t * t; if (i) { const d = largo / ny; y += Math.cos(ang) * d; z += Math.sin(ang) * d; }
    const w = Math.max(.004, forma(t) * ancho / 2);
    for (let j = 0; j <= nx; j++) {
      const u = j / nx * 2 - 1, au = Math.abs(u); const rz = riza * au * au * w * (Math.sin(t * rf * 6.28 + f + (u > 0 ? 1.7 : 0)) + .5 * Math.sin(t * rf * 13 + f2));
      const cup = copa * au * au * w * 1.6 + rz + (bulto ? bulto * ru(u * 5, t * 9, seed) : 0);
      pos.push(u * w * (1 + riza * .18 * Math.sin(t * rf * 9 + f)), y + cup * Math.sin(ang), z - cup * Math.cos(ang));
      let k = mezcla(nervio, limbo, ss(gn * .35, gn, au));
      if (vet) { const v = Math.abs(Math.sin((t * 7 - au * 2.2) * 3.1416)); k = mezcla(k, nervio, v > .9 ? vet * .55 * (1 - au) : 0); }
      if (base) k = mezcla(base, k, ss(.0, .42, t));
      if (borde) k = mezcla(k, borde, ss(.45, 1, Math.max(au, t * t)));
      const s = .9 + .16 * ru(u * 3, t * 4, seed * 2); col.push(k.r * s, k.g * s, k.b * s);
    }
  }
  const W = nx + 1; for (let i = 0; i < ny; i++) for (let j = 0; j < nx; j++) { const a = i * W + j; idx.push(a, a + W, a + 1, a + 1, a + W, a + W + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3();
export function coloca(g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) { const k = typeof s === 'number' ? new THREE.Vector3(s, s, s) : s; g.applyMatrix4(M.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), k)); return g; }
export function tubo(pts, r0, r1, col0, col1, lados = 5, pasos = 8) {
  const cu = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))); const pos = [], col = [], idx = [], nor = []; const fr = cu.computeFrenetFrames(pasos, false); const P = new THREE.Vector3();
  for (let i = 0; i <= pasos; i++) { const t = i / pasos; cu.getPoint(t, P); const r = r0 + (r1 - r0) * t, k = mezcla(col0, col1, t); for (let j = 0; j <= lados; j++) { const a = j / lados * 6.2832; const n = fr.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(fr.binormals[i], Math.sin(a)); pos.push(P.x + n.x * r, P.y + n.y * r, P.z + n.z * r); nor.push(n.x, n.y, n.z); col.push(k.r, k.g, k.b); } }
  const w = lados + 1; for (let i = 0; i < pasos; i++) for (let j = 0; j < lados; j++) { const a = i * w + j; idx.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
}
export function bola(r, col, o = {}) { const g = new THREE.SphereGeometry(r, o.s || 14, o.h || 10); g.deleteAttribute('uv'); const p = g.attributes.position, cc = [], c2 = o.col2 || col; for (let i = 0; i < p.count; i++) { const k = mezcla(col, c2, p.getY(i) / r * .5 + .5); cc.push(k.r, k.g, k.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3)); return g; }
export function prisma(w, h, d, col) { const g = new THREE.BoxGeometry(w, h, d); g.deleteAttribute('uv'); const n = g.attributes.position.count, cc = []; for (let i = 0; i < n; i++) cc.push(col.r, col.g, col.b); g.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3)); return g; }
// ramita de hojas finas (zanahoria, hinojo, perejil)
export function penacho(o = {}) {
  const { n = 7, largo = 1.3, abre = .5, verde = C('#4f8a26'), claro = C('#86b94a'), hojas = 22, th = .2, gordo = .022, y = 0, seed = 1 } = o; const R = azar(seed + 7), L = []; const pos = [], col = [], nor = [];
  for (let i = 0; i < n; i++) {
    const a = i / n * 6.283 + R() * .8, ab = abre * (.35 + R() * .9), l = largo * (.75 + R() * .4); const dx = Math.cos(a), dz = Math.sin(a);
    const P = t => [dx * ab * t * t * l, y + l * t * (1 - .22 * ab * t), dz * ab * t * t * l];
    L.push(tubo([P(0), P(.35), P(.7), P(1)], gordo, gordo * .4, claro, verde, 4, 6));
    for (let k = 0; k < hojas; k++) {
      const t = .3 + .7 * Math.pow(k / hojas, .85), p = P(t); const b = R() * 6.283, s = th * (1.25 - t * .75) * (.7 + R() * .6); const e = [Math.cos(b) * s, (R() * .9 - .1) * s, Math.sin(b) * s], q = [-e[2] * .32, s * .25, e[0] * .32]; const c = mezcla(verde, claro, R() * .8);
      for (const v of [[0, 0, 0], [e[0] * .55 + q[0], e[1] * .55 + q[1], e[2] * .55 + q[2]], e, [0, 0, 0], e, [e[0] * .55 - q[0], e[1] * .55 - q[1] * .2, e[2] * .55 - q[2]]]) { pos.push(p[0] + v[0], p[1] + v[1], p[2] + v[2]); col.push(c.r, c.g, c.b); nor.push(dx * .3, .85, dz * .3); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex([...Array(pos.length / 3).keys()]);
  L.push(g); return L;
}
function corona(n, o, pon) { const L = []; for (let i = 0; i < n; i++) { const a = (pon?.giro || 0) + i / n * 6.2832 + ((i * 53) % 10) / 40, r = pon?.r || 0; L.push(coloca(hoja({ ...o, seed: (o.seed || 1) * 31 + i * 7, largo: (o.largo || 1) * (.9 + ((i * 37) % 10) / 50) }), Math.sin(a) * r, pon?.y || 0, Math.cos(a) * r, 0, a)); } return L; }
const liso = (a, b, f = 0, s = 1) => (c, t, an, i, x, y, z) => c.copy(mezcla(a, b, f ? .5 + .5 * ru(x * f, y * f, z * f, s) : t));
const junta = gs => { const l = gs.some(x => !x.index) ? gs.map(x => x.index ? x.toNonIndexed() : x) : gs; return l.length === 1 ? l[0] : mergeGeometries(l, false); };
export const parte = (mat, gs) => ({ mat, g: junta(gs) });
const rabito = (y, l = .14, col = '#5d7a2c', r = .03, ladea = .05) => tubo([[0, y - .04, 0], [ladea * .4, y + l * .5, 0], [ladea, y + l, 0]], r, r * .8, C(col), C('#7a6a3a'), 5, 4);
const calizS = (y, n = 5, l = .26, col = '#4c7a24', r = .05) => corona(n, { largo: l, ancho: l * .42, inc: 1.15, curva: .7, copa: .1, limbo: C(col), nervio: C('#7fa648'), nx: 4, ny: 5, vet: 0 }, { y, r });

/* ---------- recetas ---------- */
const esfera = (r, ah = 1) => Array.from({ length: 11 }, (_, i) => { const a = -Math.PI / 2 + Math.PI * i / 10; return [Math.cos(a) * r, Math.sin(a) * r * ah]; });
const lechuga = (s, o) => { const L = []; for (const [n, l, w, inc, cu, mix, y] of o.anillos) L.push(...corona(n, { largo: l, ancho: w, inc, curva: cu, copa: o.copa ?? .25, riza: o.riza ?? .1, rf: o.rf ?? 4, limbo: mezcla(o.fuera, o.dentro, mix), nervio: o.nervio || C('#cfdf9a'), base: o.base || C('#dfe8b4'), borde: o.borde, gn: o.gn ?? .14, vet: o.vet, bulto: o.bulto ?? .03, forma: o.forma || (t => .25 + .75 * Math.sin(Math.PI * Math.min(1, Math.pow(t, .9) * .92 + .04))), seed: s * 5 + n }, { giro: y * 9 + s, y, r: .04 })); return L; };
const zana = (s, c1, c2) => torno([[.012, -1.05], [.05, -.85], [.11, -.5], [.17, -.1], [.215, .3], [.235, .55], [.2, .68], [.06, .72]], { seed: s, bulto: .03, doblar: (s % 3 - 1) * .12, color: (c, t, a, i, x, y) => { c.copy(mezcla(C(c1), C(c2), .4 + .25 * Math.sin(y * 34 + Math.sin(a * 3) * 1.5))); if (t > .95) c.lerp(C('#8a8a3a'), .6); } });
const rep = (n, f) => { const L = []; for (let i = 0; i < n; i++) L.push(...[].concat(f(i))); return L; };
const manojo = (n, f, radio = .2) => rep(n, i => { const a = i / n * 6.283; return [].concat(f(i)).map(g => coloca(g, Math.cos(a) * radio, 0, Math.sin(a) * radio, Math.sin(a) * .1, i * 1.3, -Math.cos(a) * .1)); });
const repollo = t => Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, t * .86 + .07))), .7);
const tallo = (corte, fino) => t => t < corte ? fino : fino + (1 - fino) * Math.max(0, Math.sin(Math.PI * Math.min(1, (t - corte) / (1.02 - corte))));

const PIM = [[0, -.48], [.2, -.5], [.36, -.4], [.42, 0], [.46, .34], [.34, .5], [.12, .42], [0, .4]];
const RECETA = {
  patata: s => ({ r: .36, p: [parte(MAT.mate, [torno([[0, -.46], [.22, -.42], [.36, -.2], [.38, .05], [.3, .32], [.14, .45], [0, .47]], { seed: s, bulto: .12, aplastar: .84, color: (c, t, a, i, x, y, z) => { c.copy(mezcla(C('#d2ad70'), C('#b88d52'), .5 + .5 * ru(x * 4, y * 4, z * 4))); if (ru(x * 14, y * 14, z * 14, s) > .62) c.lerp(C('#7d5a33'), .55); } })])] }),
  boniato: s => ({ r: .34, largo: 1.2, p: [parte(MAT.mate, [torno([[0, -.85], [.08, -.74], [.28, -.4], [.36, 0], [.3, .38], [.12, .68], [.03, .82], [0, .84]], { seed: s, bulto: .13, bf: 1.7, color: (c, t, a, i, x, y, z) => c.copy(mezcla(C('#9c4a34'), C('#7c3227'), .5 + .5 * ru(x * 5, y * 7, z * 5, s))) })])] }),
  zanahoria: s => ({ r: .2, largo: 1.45, corona: .62, p: [parte(MAT.mate, [zana(s, '#f2821f', '#dd6410')])] }),
  zanahoriaManojo: s => ({ r: .26, largo: 2.2, corona: .62, p: [parte(MAT.mate, manojo(4, i => zana(s + i, '#f2821f', '#dd6410'))), parte(MAT.hoja, penacho({ n: 13, largo: 1.45, abre: .4, hojas: movil ? 14 : 20, y: .6, seed: s }))] }),
  zanahoriaPlanta: s => ({ r: .22, largo: 1.9, corona: .62, p: [parte(MAT.mate, [zana(s, '#f2821f', '#dd6410')]), parte(MAT.hoja, penacho({ n: 6, largo: 1.35, abre: .42, hojas: movil ? 16 : 24, y: .68, seed: s }))] }),
  zanahoriaMorada: s => ({ r: .26, largo: 2.2, corona: .62, p: [parte(MAT.mate, manojo(4, i => zana(s + i, '#6b2c58', '#472045'))), parte(MAT.hoja, penacho({ n: 12, largo: 1.4, abre: .4, hojas: 18, y: .6, seed: s }))] }),
  chirivia: s => ({ r: .2, largo: 1.45, p: [parte(MAT.mate, [zana(s, '#f0e2c0', '#dcc796')])] }),
  remolacha: s => ({ r: .36, largo: 1.1, corona: .3, p: [parte(MAT.mate, [torno([[.01, -.85], [.03, -.62], [.14, -.42], [.36, -.16], [.4, .04], [.3, .24], [.12, .32], [.07, .36]], { seed: s, bulto: .05, color: (c, t, a, i, x, y) => c.copy(mezcla(C('#7a2046'), C('#541330'), .5 + .5 * Math.sin(y * 18))) })]), parte(MAT.hoja, corona(6, { largo: 1.6, ancho: .48, inc: .12, curva: .55, copa: .15, riza: .14, rf: 2, forma: tallo(.4, .13), limbo: C('#3f7a2a'), nervio: C('#a3214c'), base: C('#a3214c'), gn: .16, seed: s }, { y: .3, r: .05 }))] }),
  nabo: s => ({ r: .36, p: [parte(MAT.mate, [torno([[.01, -.8], [.03, -.6], [.2, -.38], [.4, -.1], [.4, .1], [.26, .3], [.1, .36], [0, .37]], { seed: s, color: (c, t) => c.copy(mezcla(C('#f4efe2'), C('#a5629a'), ss(.7, .9, t))) })]), parte(MAT.hoja, corona(4, { largo: .5, ancho: .2, inc: .2, curva: .5, seed: s, limbo: C('#5b9434') }, { y: .33 }))] }),
  rabano: s => ({ r: .34, largo: .9, corona: .18, p: [parte(MAT.brillo, manojo(6, () => torno([[.005, -.5], [.02, -.34], [.15, -.18], [.2, 0], [.16, .13], [.05, .19], [0, .2]], { seg: 16, alto: 16, color: (c, t) => c.copy(mezcla(C('#f5d9dc'), C('#c21f43'), ss(.12, .4, t))) }), .24)), parte(MAT.hoja, corona(9, { largo: 1.15, ancho: .34, inc: .25, curva: .5, riza: .1, seed: s, limbo: C('#4f8b2c'), base: C('#c7d79a') }, { y: .16, r: .12 }))] }),
  cebolla: s => ({ r: .38, p: [parte(MAT.brillo, [torno([[.02, -.4], [.12, -.38], [.36, -.2], [.43, .0], [.36, .2], [.14, .36], [.05, .5], [.06, .6], [0, .62]], { seed: s, seg: 36, bulto: .03, color: (c, t, a) => { const v = Math.abs(Math.sin(a * 9 + Math.sin(t * 4) * .6)); c.copy(mezcla(C('#c98431'), C('#9d5a1f'), v > .75 ? .75 : .15)); if (t > .86) c.lerp(C('#8a6a3a'), .6); } })]), parte(MAT.mate, rep(5, i => tubo([[0, -.36, 0], [Math.cos(i * 1.26) * .07, -.44, Math.sin(i * 1.26) * .07], [Math.cos(i * 1.26) * .12, -.5, Math.sin(i * 1.26) * .12]], .012, .006, C('#b59a6a'), C('#b59a6a'), 3, 3)))] }),
  cebollaTierna: s => ({ r: .28, largo: 2.2, corona: .18, p: [parte(MAT.brillo, manojo(4, () => torno([[.02, -.34], [.14, -.3], [.24, -.12], [.22, .08], [.12, .25], [.09, .5], [.085, .8]], { seg: 16, alto: 20, color: (c, t) => c.copy(mezcla(C('#f7f5e9'), C('#9dc25e'), ss(.66, 1, t))) }), .2).map(g => g.translate(0, -.75, 0))), parte(MAT.hoja, rep(12, i => { const a = i * 2.4, ab = .08 + (i % 4) * .09; return tubo([[Math.cos(a) * .2, -.03, Math.sin(a) * .2], [Math.cos(a) * (.2 + ab), .65, Math.sin(a) * (.2 + ab)], [Math.cos(a) * (.2 + ab * 3), 1.45 + (i % 3) * .2, Math.sin(a) * (.2 + ab * 3)]], .06, .012, C('#9cc45c'), C('#3f7d2a'), 6, 6); }))] }),
  puerro: s => ({ r: .26, largo: 2.2, p: [parte(MAT.brillo, manojo(3, () => torno([[.06, -.72], [.15, -.68], [.15, -.3], [.14, .3], [.15, .8]], { seg: 14, alto: 14, color: (c, t) => c.copy(mezcla(C('#f5f4e6'), C('#86b152'), ss(.6, 1, t))) }), .15).map(g => g.translate(0, -.6, 0))), parte(MAT.hoja, rep(12, i => { const a = i * 2.2; return coloca(hoja({ largo: 1.5, ancho: .3, inc: .1, curva: .7, copa: -.2, limbo: C('#487f3c'), nervio: C('#79a35a'), vet: 0, seed: i, forma: t => 1 - t * t * .9 }), Math.sin(a) * .14, .1, Math.cos(a) * .14, 0, a); }))] }),
  ajo: s => ({ r: .28, p: [parte(MAT.mate, rep(3, k => coloca(torno([[.01, -.24], [.16, -.22], [.28, -.06], [.24, .12], [.09, .3], [.05, .5], [0, .52]], { ondas: 8, amp: .16, seed: s + k, modula: t => t < .7 ? 1 : 0, color: (c, t, a) => c.copy(mezcla(C('#f3ece2'), C('#c9a9bd'), Math.abs(Math.sin(a * 11)) > .82 ? .6 : .05)) }), [0, .34, -.3][k], 0, [.2, -.2, -.15][k], .3 * k, k, 0, .85)))] }),
  colirrabano: s => ({ r: .42, p: [parte(MAT.mate, [torno(esfera(.42, .85), { seed: s, bulto: .03, color: liso(C('#a9c77a'), C('#c3d99a'), 3, s) })]), parte(MAT.hoja, corona(6, { largo: 1.1, ancho: .4, inc: .35, curva: .5, forma: tallo(.45, .12), limbo: C('#5f9240'), nervio: C('#c6dc9c'), seed: s }, { y: .28, r: .12 }))] }),
  tomate: s => ({ r: .42, p: [parte(MAT.brillo, [torno([[0, -.36], [.2, -.36], [.44, -.16], [.47, .04], [.36, .28], [.14, .34], [0, .29]], { seed: s, ondas: 7, amp: .1, modula: t => .4 + t * .9, color: (c, t, a, i, x, y, z) => { c.copy(mezcla(C('#c9200f'), C('#e23a1c'), .5 + .5 * ru(x * 3, y * 3, z * 3, s))); if (t > .9) c.lerp(C('#c56a1c'), .4); } })]), parte(MAT.hoja, [...calizS(.3, 5, .3), rabito(.3, .14)])] }),
  cherry: s => ({ r: .34, p: [parte(MAT.brillo, rep(7, i => { const a = i * 2.4; return bola(.19, C('#bf1a10'), { col2: C('#e0361c') }).translate(Math.cos(a) * .27 * (i ? 1 : 0), (i % 2) * .26 - .14, Math.sin(a) * .27 * (i ? 1 : 0)); })), parte(MAT.hoja, [tubo([[-.3, .28, 0], [0, .4, .05], [.4, .3, 0]], .025, .02, C('#4c7a24'), C('#4c7a24'))])] }),
  pimientoRojo: s => ({ r: .42, p: [parte(MAT.brillo, [torno(PIM, { ondas: 4, amp: .2, seed: s, bulto: .05, color: liso(C('#b5130f'), C('#d1261a'), 3, s) })]), parte(MAT.hoja, [rabito(.42, .3, '#4f7d26', .05, .08), ...calizS(.43, 5, .16)])] }),
  pimientoVerde: s => ({ r: .42, p: [parte(MAT.brillo, [torno(PIM, { ondas: 4, amp: .2, seed: s, bulto: .05, color: liso(C('#2f6d22'), C('#4c8d2c'), 3, s) })]), parte(MAT.hoja, [rabito(.42, .3, '#5d8a2c', .05, .08)])] }),
  pimientoItaliano: s => ({ r: .19, largo: 1.5, p: [parte(MAT.brillo, [torno([[0, -.95], [.07, -.85], [.16, -.4], [.2, .2], [.22, .55], [.16, .7], [0, .68]], { ondas: 3, amp: .16, seed: s, bulto: .07, doblar: .3, color: liso(C('#5f9c2c'), C('#82b83a'), 3, s) })]), parte(MAT.hoja, [rabito(.68, .26, '#5d8a2c', .04, .1)])] }),
  berenjena: s => ({ r: .36, largo: 1.2, p: [parte(MAT.brillo, [torno([[0, -.8], [.2, -.76], [.38, -.5], [.4, -.15], [.3, .3], [.2, .62], [.15, .74]], { seed: s, doblar: .14, color: liso(C('#25102b'), C('#3a1740'), 2, s) })]), parte(MAT.hoja, [...calizS(.7, 6, .4, '#5b7f33', .12), rabito(.74, .3, '#5b7f33', .06, .1)])] }),
  berenjenaRayada: s => ({ r: .38, largo: 1, p: [parte(MAT.brillo, [torno([[0, -.7], [.2, -.67], [.42, -.4], [.43, -.1], [.32, .3], [.2, .52], [.15, .62]], { seed: s, seg: 36, color: (c, t, a) => c.copy(mezcla(C('#8d3f86'), C('#efe3ea'), Math.abs(Math.sin(a * 5 + Math.sin(t * 7 + a * 2) * .7)) > .72 ? .85 : .08)) })]), parte(MAT.hoja, [...calizS(.58, 6, .38, '#5b7f33', .12), rabito(.6, .26, '#5b7f33', .06, .1)])] }),
  berenjenaBlanca: s => ({ r: .36, largo: 1, p: [parte(MAT.brillo, [torno([[0, -.75], [.2, -.72], [.38, -.45], [.4, -.12], [.3, .3], [.2, .58], [.15, .68]], { seed: s, color: liso(C('#f3eee0'), C('#e6dcc2'), 2, s) })]), parte(MAT.hoja, [...calizS(.64, 6, .38, '#6d9440', .12), rabito(.66, .26, '#6d9440', .06, .1)])] }),
  pepino: s => ({ r: .2, largo: 1.6, p: [parte(MAT.brillo, [torno([[0, -.95], [.12, -.9], [.19, -.7], [.21, 0], [.2, .6], [.14, .88], [0, .94]], { seed: s, ondas: 10, amp: .05, doblar: .16, bulto: .03, color: (c, t, a) => c.copy(mezcla(C('#2d5a1f'), C('#6c9a45'), Math.abs(Math.sin(a * 5)) > .85 ? .6 : ss(.1, 0, t) * .6)) })])] }),
  calabacin: s => ({ r: .23, largo: 1.6, p: [parte(MAT.brillo, [torno([[0, -.95], [.16, -.92], [.25, -.72], [.24, -.1], [.21, .5], [.16, .82], [.1, .92]], { seed: s, seg: 36, color: (c, t, a) => c.copy(mezcla(C('#3a6b25'), C('#8cb35a'), Math.abs(Math.sin(a * 9 + t * 2)) > .8 ? .4 : .08)) })]), parte(MAT.mate, [rabito(.92, .16, '#7f9c50', .09, .02)])] }),
  calabazaCacahuete: s => ({ r: .5, largo: 1.1, p: [parte(MAT.mate, [torno([[0, -.92], [.2, -.92], [.5, -.68], [.55, -.4], [.4, -.05], [.31, .35], [.34, .72], [.22, .88], [0, .88]], { seed: s, bulto: .02, color: liso(C('#dcab62'), C('#c98f47'), 3, s) }), rabito(.86, .2, '#8a7a4a', .07, .03)])] }),
  calabazaRedonda: s => ({ r: .78, p: [parte(MAT.mate, [torno([[.05, -.5], [.4, -.52], [.8, -.28], [.88, .02], [.74, .34], [.36, .5], [.08, .4], [0, .38]], { seed: s, seg: 48, ondas: 10, amp: .13, color: (c, t, a) => c.copy(mezcla(C('#d9701f'), C('#a8531a'), 1 - Math.abs(Math.cos(a * 5)))) }), rabito(.4, .34, '#6f7a3a', .1, .14)])] }),
  manzana: s => ({ r: .4, p: [parte(MAT.brillo, [torno([[.04, -.3], [.18, -.36], [.36, -.18], [.43, .08], [.36, .3], [.18, .36], [.05, .26], [0, .24]], { seed: s, ondas: 5, amp: .03, seg: 36, color: (c, t, a) => { const v = .5 + .5 * Math.sin(a * 17 + t * 3); c.copy(mezcla(C('#b01f1c'), C('#dba23a'), v * .28 + ss(.5, 1, .5 + .5 * Math.sin(a + s)) * .35 * t)); if (t > .93) c.lerp(C('#a9a04a'), .6); } })]), parte(MAT.mate, [rabito(.24, .24, '#5a4326', .02, .06)])] }),
  naranja: s => ({ r: .42, p: [parte(MAT.mate, [torno(esfera(.42, .96), { seed: s, bulto: .015, bf: 18, color: liso(C('#f0841a'), C('#e87510'), 3, s) }), coloca(bola(.04, C('#6d8a3a'), { s: 8, h: 6 }), 0, .39, 0)])] }),
  mandarina: s => ({ r: .34, p: [parte(MAT.mate, [torno(esfera(.35, .82), { seed: s, ondas: 9, amp: .03, bulto: .015, bf: 18, color: liso(C('#f58d1d'), C('#ea7411'), 3, s) })]), parte(MAT.hoja, s % 2 ? [coloca(hoja({ largo: .5, ancho: .2, inc: .8, curva: .5, limbo: C('#2f6a22'), nervio: C('#6b9a3c'), nx: 4, ny: 6 }), 0, .26, 0, 0, s)] : [coloca(bola(.04, C('#5d7a2c'), { s: 8, h: 6 }), 0, .27, 0)])] }),
  pomelo: s => ({ r: .5, p: [parte(MAT.mate, [torno(esfera(.5, .9), { seed: s, bulto: .015, bf: 14, color: liso(C('#f0b845'), C('#e98f4e'), 2, s) })])] }),
  limon: s => ({ r: .3, p: [parte(MAT.mate, [torno([[0, -.46], [.06, -.42], [.2, -.3], [.3, 0], [.22, .3], [.08, .4], [0, .42]], { seed: s, bulto: .02, bf: 14, color: liso(C('#d8c93a'), C('#a9bb3a'), 2, s) })])] }),
  caqui: s => ({ r: .4, p: [parte(MAT.brillo, [torno([[0, -.34], [.2, -.33], [.42, -.1], [.44, .12], [.3, .3], [.1, .28], [0, .26]], { seed: s, ondas: 4, amp: .06, color: liso(C('#ef7b1c'), C('#e2640f'), 2, s) })]), parte(MAT.hoja, calizS(.27, 4, .3, '#7f8a44', .04))] }),
  pera: s => ({ r: .36, p: [parte(MAT.mate, [torno([[.03, -.46], [.2, -.5], [.38, -.28], [.38, -.06], [.24, .22], [.15, .45], [.06, .54], [0, .54]], { seed: s, bulto: .03, color: (c, t, a, i, x, y, z) => { c.copy(mezcla(C('#c3bf4a'), C('#a5a838'), .5 + .5 * ru(x * 3, y * 3, z * 3, s))); if (ru(x * 22, y * 22, z * 22, s) > .62) c.lerp(C('#8a6f30'), .5); } }), rabito(.52, .24, '#5a4326', .02, .07)])] }),
  platano: s => ({ r: .42, largo: .9, p: [parte(MAT.mate, rep(5, i => coloca(torno([[.03, -.95], [.08, -.85], [.16, -.5], [.18, 0], [.16, .5], [.08, .8], [.06, 1]], { seg: 15, alto: 18, ondas: 5, amp: .12, doblar: -.95, color: (c, t) => { c.copy(C('#eec62c')); if (t < .05) c.copy(C('#4a3a20')); else if (t > .86) c.lerp(C('#8a9a3a'), .7); } }), .1, 0, (i - 2) * .2, 0, (i - 2) * .36)))] }),
  uva: s => ({ r: .42, largo: .8, p: [parte(MAT.brillo, rep(movil ? 26 : 34, i => { const R = azar(i + s * 50), t = i / 34, y = .55 - t * 1.25, rr = .36 * (1 - t * .75) + .03, a = i * 2.39996; return bola(.13 + R() * .02, C('#a9bb4a'), { col2: C('#cdd878'), s: 10, h: 8 }).translate(Math.cos(a) * rr, y, Math.sin(a) * rr); })), parte(MAT.mate, [tubo([[0, -.2, 0], [0, .5, 0], [.1, .85, 0]], .03, .03, C('#7a6a3a'), C('#7a6a3a'))])] }),
  aguacate: s => ({ r: .36, p: [parte(MAT.mate, [torno([[0, -.5], [.2, -.48], [.38, -.22], [.36, .05], [.22, .36], [.1, .5], [0, .52]], { seed: s, bulto: .06, bf: 12, color: liso(C('#2f4420'), C('#4a6330'), 8, s) })])] }),
  kiwi: s => ({ r: .28, p: [parte(MAT.mate, [torno(esfera(.28, 1.25), { seed: s, bulto: .04, bf: 10, color: liso(C('#7a5c34'), C('#8f7146'), 10, s) })])] }),
  granada: s => ({ r: .44, p: [parte(MAT.brillo, [torno([[0, -.42], [.2, -.4], [.43, -.15], [.45, .1], [.3, .34], [.14, .42], [.14, .58], [.18, .64]], { seed: s, ondas: 6, amp: .06, color: (c, t, a, i, x, y, z) => c.copy(mezcla(C('#a92a22'), C('#d98a4a'), .25 + .3 * ru(x * 3, y * 3, z * 3, s))) })])] }),
  lechugaRomana: s => ({ r: .64, largo: 1, corona: -.8, p: [parte(MAT.hoja, lechuga(s, { fuera: C('#5d9a2c'), dentro: C('#b9d36a'), riza: .2, rf: 2.2, copa: .5, gn: .2, anillos: [[6, 1.9, .92, .34, .32, 0, 0], [6, 1.85, .84, .2, .22, .3, .06], [5, 1.7, .7, .1, .1, .6, .1], [3, 1.45, .5, .04, -.05, .95, .14]] }).map(g => g.translate(0, -.85, 0)))] }),
  lechugaRoble: s => ({ r: .74, corona: -.4, p: [parte(MAT.hoja, lechuga(s, { fuera: C('#6f9c34'), dentro: C('#a9c45a'), borde: C('#6b2436'), riza: .55, rf: 3, copa: .2, anillos: [[8, 1.25, .75, .75, .55, 0, 0], [7, 1.15, .7, .5, .45, .3, .06], [6, .95, .6, .28, .3, .6, .12], [4, .75, .45, .1, .1, 1, .16]] }).map(g => g.translate(0, -.42, 0)))] }),
  escarola: s => ({ r: .74, corona: -.4, p: [parte(MAT.hoja, lechuga(s, { fuera: C('#5f9a2f'), dentro: C('#e6e79a'), riza: .75, rf: 4, copa: .1, anillos: [[9, 1.25, .6, .85, .5, 0, 0], [8, 1.1, .55, .6, .4, .4, .05], [7, .9, .5, .35, .3, .75, .1], [5, .7, .4, .12, .15, 1, .14]] }).map(g => g.translate(0, -.4, 0)))] }),
  colRizada: s => ({ r: .9, corona: -.6, p: [parte(MAT.mate, [torno(esfera(.66, .92), { seed: s, bulto: .05, bf: 6, color: liso(C('#8fb85a'), C('#b5d07c'), 4, s) })]), parte(MAT.hoja, lechuga(s, { fuera: C('#3f7a3a'), dentro: C('#84b452'), riza: .24, rf: 4, copa: .62, gn: .09, vet: .6, bulto: .07, nervio: C('#a9c878'), base: C('#b9d08a'), forma: repollo, anillos: [[7, 1.7, 1.35, 1.05, -.35, 0, 0], [6, 1.66, 1.35, .86, -.95, .3, .0], [6, 1.6, 1.25, .66, -1.35, .62, .0]] }).map(g => g.translate(0, -.72, 0)))] }),
  colLisa: s => ({ r: .82, corona: -.6, p: [parte(MAT.mate, [torno(esfera(.68, .9), { seed: s, bulto: .02, color: liso(C('#b9d38c'), C('#d2e2ad'), 2, s) })]), parte(MAT.hoja, lechuga(s, { fuera: C('#7fae58'), dentro: C('#b4d189'), riza: .08, copa: .6, gn: .08, bulto: .01, nervio: C('#e4edc6'), forma: repollo, anillos: [[5, 1.7, 1.45, .9, -.45, 0, 0], [5, 1.6, 1.35, .75, -.95, .6, 0]] }).map(g => g.translate(0, -.7, 0)))] }),
  colLombarda: s => ({ r: .7, p: [parte(MAT.mate, [torno(esfera(.66, .92), { seed: s, bulto: .02, color: liso(C('#5d2a5c'), C('#7a3f78'), 2, s) })]), parte(MAT.hoja, lechuga(s, { fuera: C('#5a3560'), dentro: C('#77457a'), riza: .08, copa: .6, gn: .06, bulto: .01, nervio: C('#c9a7c9'), base: C('#b98db8'), forma: repollo, anillos: [[5, 1.62, 1.4, .82, -.8, 0, 0], [4, 1.5, 1.3, .68, -1.1, .6, 0]] }).map(g => g.translate(0, -.7, 0)))] }),
  colChina: s => ({ r: .52, largo: 1.2, p: [parte(MAT.hoja, lechuga(s, { fuera: C('#86b545'), dentro: C('#dfe9a6'), riza: .22, rf: 3, copa: .7, gn: .34, nervio: C('#f3f5e2'), base: C('#f6f6ea'), forma: t => .7 + .3 * Math.sin(Math.PI * t) - .4 * ss(.8, 1, t), anillos: [[5, 2, .9, .16, .05, 0, 0], [5, 1.95, .8, .1, -.06, .4, .03], [4, 1.8, .7, .04, -.12, .8, .06]] }).map(g => g.translate(0, -.95, 0)))] }),
  pakChoi: s => ({ r: .42, largo: 1, p: [parte(MAT.hoja, lechuga(s, { fuera: C('#3f7d2c'), dentro: C('#7fb23c'), riza: .1, copa: .9, gn: .3, nervio: C('#eef3dc'), base: C('#f3f6e6'), forma: t => t < .5 ? .5 + .2 * (1 - t) : .5 + .5 * Math.sin(Math.PI * (t - .5) / .5), anillos: [[5, 1.5, .62, .18, .35, 0, 0], [4, 1.35, .5, .08, .15, .5, .05]] }).map(g => g.translate(0, -.75, 0)))] }),
  acelga: s => ({ r: .36, largo: 2, corona: -1, p: [parte(MAT.hoja, rep(6, i => coloca(hoja({ largo: 2.4, ancho: .85, inc: .06, curva: .35, copa: .4, riza: .28, rf: 2.4, gn: .26, limbo: C('#2f6b25'), nervio: C('#f2f3e4'), base: C('#f5f5ea'), bulto: .04, seed: s * 9 + i, forma: tallo(.36, .24) }), Math.sin(i * 1.05) * .13, -1.1, Math.cos(i * 1.05) * .13, .03, i * 1.05)))] }),
  acelgaRoja: s => ({ r: .36, largo: 2, p: [parte(MAT.hoja, rep(6, i => coloca(hoja({ largo: 2.4, ancho: .8, inc: .06, curva: .35, copa: .4, riza: .28, rf: 2.4, gn: .2, limbo: C('#2f5e2b'), nervio: C('#c4193f'), base: C('#c81c44'), bulto: .04, seed: s * 9 + i, forma: tallo(.36, .2) }), Math.sin(i * 1.05) * .13, -1.1, Math.cos(i * 1.05) * .13, .03, i * 1.05)))] }),
  espinaca: s => ({ r: .4, largo: 1, corona: -.55, p: [parte(MAT.hoja, rep(14, i => coloca(hoja({ largo: 1.25 + (i % 3) * .12, ancho: .55, inc: .12 + (i % 4) * .1, curva: .6, copa: .25, riza: .12, rf: 2, limbo: C('#2c6422'), nervio: C('#7fae4c'), base: C('#a7c76a'), bulto: .02, seed: s * 9 + i, nx: 6, ny: 8, forma: tallo(.35, .12) }), Math.sin(i * 2.4) * .06, -.6, Math.cos(i * 2.4) * .06, 0, i * 2.4)))] }),
  kale: s => ({ r: .42, largo: 1.6, p: [parte(MAT.hoja, rep(8, i => coloca(hoja({ largo: 2, ancho: .6, inc: .1 + (i % 3) * .06, curva: .4, copa: .2, riza: 1.1, rf: 5, gn: .12, limbo: C('#33603a'), nervio: C('#a9c48a'), base: C('#b9d09a'), seed: s * 9 + i, ny: 16, forma: t => t < .25 ? .12 : .12 + .88 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, (t - .25) / .78))), .6) }), Math.sin(i * .8) * .1, -.95, Math.cos(i * .8) * .1, 0, i * .8)))] }),
  apio: s => ({ r: .34, largo: 2, p: [parte(MAT.hoja, [...rep(9, i => { const a = i * .7, r = .16 + (i % 3) * .05; return tubo([[Math.cos(a) * r * .7, -1.1, Math.sin(a) * r * .7], [Math.cos(a) * r, 0, Math.sin(a) * r], [Math.cos(a) * r * 1.9, 1, Math.sin(a) * r * 1.9]], .11, .05, C('#cfe0a0'), C('#7fae4c'), 6, 6); }), ...rep(9, i => { const a = i * .7, r = .16 + (i % 3) * .05; return corona(4, { largo: .42, ancho: .32, inc: .5, curva: .4, riza: .25, limbo: C('#4f8f2c'), nx: 4, ny: 5, seed: i }, {}).map(g => g.translate(Math.cos(a) * r * 1.9, .9, Math.sin(a) * r * 1.9)); })])] }),
  cardo: s => ({ r: .36, largo: 2, p: [parte(MAT.hoja, rep(7, i => { const a = i * .9; return coloca(hoja({ largo: 2.3, ancho: .42, inc: .06, curva: .3, copa: .7, riza: .3, gn: .5, limbo: C('#7d9a74'), nervio: C('#dfe6cf'), base: C('#eef0e2'), seed: i + s, forma: t => .5 + .4 * t - .6 * ss(.8, 1, t) }), Math.sin(a) * .14, -1.1, Math.cos(a) * .14, .02, a); }))] }),
  hinojo: s => ({ r: .42, largo: 1.2, p: [parte(MAT.brillo, [torno([[.05, -.6], [.28, -.58], [.44, -.3], [.4, 0], [.24, .3], [.16, .5]], { ondas: 6, amp: .1, aplastar: .72, seed: s, color: (c, t, a) => c.copy(mezcla(C('#f4f6e8'), C('#b8d58c'), ss(.4, 1, t) + (Math.abs(Math.sin(a * 8)) > .9 ? .25 : 0))) })]), parte(MAT.hoja, [...rep(5, i => { const a = i * 1.257; return tubo([[Math.cos(a) * .12, .4, Math.sin(a) * .09], [Math.cos(a) * .24, .8, Math.sin(a) * .16], [Math.cos(a) * .36, 1.2, Math.sin(a) * .24]], .08, .03, C('#b8d58c'), C('#6fa23c'), 6, 4); }), ...penacho({ n: 8, largo: .9, abre: .5, hojas: 18, th: .24, y: .9, seed: s, verde: C('#5f9a34'), claro: C('#9cc45c') })])] }),
  brocoli: s => ({ r: .56, p: [parte(MAT.mate, [torno([[.0, -.75], [.17, -.75], [.17, -.35], [.26, 0], [.4, .15]], { color: liso(C('#a9c57a'), C('#7fa352')) }), ...rep(40, i => { const t = i / 40, a = i * 2.39996, rr = Math.sqrt(t) * .56; return bola(.17, C('#2f5e2b'), { col2: C('#5d8f48'), s: 9, h: 7 }).translate(Math.cos(a) * rr, .34 - rr * rr * .8, Math.sin(a) * rr); }), ...rep(60, i => { const t = i / 60, a = i * 2.39996 + 1, rr = Math.sqrt(t) * .6; return bola(.07, C('#3a6b33'), { col2: C('#6f9f52'), s: 6, h: 5 }).translate(Math.cos(a) * rr, .47 - rr * rr * .78, Math.sin(a) * rr); })])] }),
  hierba: s => ({ r: .34, largo: 1.2, p: [parte(MAT.hoja, penacho({ n: 12, largo: 1.4, abre: .45, hojas: 16, th: .3, verde: C('#3f7a2a'), claro: C('#78ad42'), seed: s }).map(g => g.translate(0, -.7, 0)))] }),
  romero: s => ({ r: .3, largo: 1.2, p: [parte(MAT.hoja, penacho({ n: 10, largo: 1.4, abre: .3, hojas: 30, th: .14, verde: C('#4a6b4a'), claro: C('#7f9a78'), seed: s }).map(g => g.translate(0, -.7, 0)))] }),
  laurel: s => ({ r: .34, largo: 1.2, p: [parte(MAT.hoja, rep(18, i => coloca(hoja({ largo: .65, ancho: .24, inc: .5, curva: .3, limbo: C('#4c6f2c'), nervio: C('#93ab5a'), nx: 4, ny: 6, seed: i }), 0, -.6 + i * .07, 0, 0, i * 2.4)))] }),
  huevos: s => ({ r: .5, plano: 1, p: cartonHuevos(6) }),
  huevos12: s => ({ r: .62, plano: 1, p: cartonHuevos(10) }),
  botella: s => ({ r: .34, largo: 1.9, p: [parte(MAT.cristal, [torno([[0, -1.25], [.32, -1.24], [.34, -1.1], [.34, .2], [.28, .5], [.12, .8], [.11, 1.2], [.13, 1.22], [.13, 1.32], [0, 1.33]], { alto: 40, color: (c, t, a, i, x, y) => { c.copy(C('#1d2a16')); if (y > -.75 && y < -.05) c.copy(C('#f1ead8')); if (y > -.45 && y < -.36) c.copy(C('#5f8f3a')); if (y > .85) c.copy(C('#5a1622')); } })])] }),
  aceite: s => ({ r: .42, largo: 1.5, p: [parte(MAT.cristal, [torno([[0, -1.15], [.4, -1.14], [.43, -1], [.43, .35], [.36, .6], [.16, .8], [.15, 1], [.17, 1.02], [.17, 1.18], [0, 1.2]], { alto: 40, color: (c, t, a, i, x, y) => { c.copy(C('#9a8a1c')); if (y > -.7 && y < .1) c.copy(C('#f3eddc')); if (y > -.2 && y < -.1) c.copy(C('#5f8f3a')); if (y > .86) c.copy(C('#30503f')); } })])] }),
  tarro: s => ({ r: .4, p: [parte(MAT.cristal, [torno([[0, -.5], [.36, -.5], [.4, -.4], [.4, .28], [.34, .38], [.36, .4], [.36, .56], [0, .57]], { alto: 36, color: (c, t, a, i, x, y) => { c.copy(C('#b8660f')); if (y > -.3 && y < .16) c.copy(C('#f3eddc')); if (y > .39) c.copy(C('#c9a53a')); } })])] }),
  pan: s => ({ r: .5, largo: 1.2, p: [parte(MAT.mate, [torno([[0, -.95], [.25, -.9], [.46, -.6], [.5, 0], [.46, .6], [.25, .9], [0, .95]], { seed: s, aplastar: .8, bulto: .03, color: (c, t, a, i, x, y, z) => { c.copy(mezcla(C('#9a5a26'), C('#c98f4e'), .5 + .5 * ru(x * 6, y * 6, z * 6, s))); if (Math.abs(Math.sin(y * 5.2)) < .14 && x > .05) c.copy(C('#e6cf9e')); } })])] }),
  bolsa: s => ({ r: .42, p: [parte(MAT.mate, [torno([[0, -.55], [.4, -.54], [.46, -.2], [.42, .3], [.2, .5], [.26, .72], [0, .6]], { seed: s, bulto: .07, ondas: 7, amp: .06, color: (c, t, a, i, x, y) => { c.copy(C('#cdb083')); if (y > .42 && y < .54) c.copy(C('#5f8f3a')); } })])] }),
  racion: s => ({ r: .5, plano: 1, p: [parte(MAT.mate, [torno([[0, -.2], [.46, -.2], [.56, .14], [.58, .18], [.52, .16], [0, .14]], { alto: 30, color: (c, t, a, i, x, y) => { c.copy(C('#efe9dc')); if (t > .9 && i > 24) c.copy(mezcla(C('#d99a2e'), C('#b5651c'), .5 + .5 * ru(x * 9, y, a * 3, s))); } })])] }),
};
function cartonHuevos(n) {
  const cols = n / 2, L = cols * .36; const c = C('#8fae8a'); const g = [prisma(L + .14, .34, .9, c).translate(0, -.12, 0)];
  for (let i = 0; i < cols; i++) for (const z of [-.2, .2]) g.push(coloca(bola(.165, C('#dca77a'), { col2: C('#e9bd93'), s: 12, h: 9 }), (i - (cols - 1) / 2) * .36, .14, z, 0, 0, 0, new THREE.Vector3(1, 1.22, 1)));
  return [parte(MAT.mate, g)];
}

/* ---------- qué modelo lleva cada producto y cuántas piezas por unidad o kilo ---------- */
export const DE = { 1306: ['acelgaRoja'], 1304: ['acelga'], 1412: ['aguacate', 4], 1309: ['ajo', 4], 4690: ['hierba'], 1312: ['apio'], 9200: ['berenjenaBlanca', 2], 1314: ['berenjena', 2], 1316: ['berenjenaRayada', 2], 1319: ['boniato', 3], 1320: ['brocoli'], 1329: ['calabacin', 3], 11591: ['calabazaCacahuete'], 11595: ['calabazaRedonda'], 1340: ['puerro'], 1420: ['caqui', 4], 1341: ['cardo'], 1345: ['cebolla', 4], 1347: ['cebollaTierna'], 1349: ['chirivia', 4], 5861: ['hierba'], 6407: ['colChina'], 1355: ['kale'], 1361: ['colLisa'], 1356: ['colLombarda'], 1363: ['colRizada'], 1353: ['colirrabano'], 1366: ['escarola'], 1368: ['espinaca'], 1370: ['bolsa'], 1418: ['granada', 3], 1374: ['hinojo'], 1462: ['huevos12'], 11531: ['huevos'], 1421: ['kiwi', 6], 1493: ['laurel'], 1381: ['lechugaRoble'], 1384: ['lechugaRomana'], 1690: ['bolsa'], 1422: ['limon', 5], 1423: ['mandarina', 6], 1424: ['manzana', 5], 1454: ['tarro'], 1386: ['nabo', 3], 1389: ['nabo', 2], 1430: ['naranja', 4], 6410: ['pakChoi'], 1471: ['pan'], 1472: ['pan'], 1473: ['pan'], 3570: ['patata', 5], 1388: ['patata', 6], 1392: ['pepino', 3], 1434: ['pera', 5], 1495: ['hierba'], 1394: ['pimientoRojo', 3], 1396: ['pimientoVerde', 3], 1399: ['pimientoItaliano', 5], 1435: ['platano'], 1436: ['pomelo', 3], 1401: ['puerro'], 1403: ['rabano'], 1405: ['remolacha', 3], 1496: ['romero'], 1678: ['botella'], 1676: ['botella'], 1407: ['cherry'], 1406: ['tomate', 5], 1453: ['bolsa'], 1442: ['uva', 2], 1411: ['zanahoria', 5], 1410: ['zanahoriaManojo'], 1367: ['zanahoriaMorada'], 1443: ['aceite'], 15050: ['racion'], 15013: ['racion'], 15165: ['racion'], 15058: ['racion'], 15055: ['racion'] };

const guardado = new Map();
export const registra = r => Object.assign(RECETA, r); // foto3d.js mete aquí las recetas con textura de foto
export function modelo(clave, variante = 1) {
  const k = clave + '·' + variante; let d = guardado.get(k);
  if (!d) { d = (RECETA[clave] || RECETA.bolsa)(variante); guardado.set(k, d); }
  const grupo = new THREE.Group(); for (const { mat, g } of d.p) { const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; grupo.add(m); }
  return { grupo, r: d.r, largo: d.largo || 0, corona: d.corona ?? 0, plano: d.plano, clave };
}
export const CLAVES = Object.keys(RECETA);
