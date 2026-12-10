// «Monta tu casa»: genera en 3D la casa que describe el dueño (tipo, metros, habitaciones, fachada, extras)
// y la abre para verla por dentro.
import * as THREE from 'three';
import { RoomEnvironment } from './vendor/addons/environments/RoomEnvironment.js';

const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lim = (v, a, b) => Math.min(b, Math.max(a, v)), G = Math.PI / 180, ALT = 2.9;
function azar(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }

/* ---------- materiales dibujados ---------- */
function pintar(px, fn) {
  const c = document.createElement('canvas'); c.width = c.height = px; fn(c.getContext('2d'), px, azar(px * 7 + 11));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
const grano = (x, n, r, cols, k, a = .25) => { for (let i = 0; i < k; i++) { x.globalAlpha = a * r(); x.fillStyle = cols[i % cols.length]; x.fillRect(r() * n, r() * n, 1 + r() * 2.5, 1 + r() * 2.5); } x.globalAlpha = 1; };
const hsl = (h, s, l) => `hsl(${h},${s}%,${l}%)`;
const TX = { // [metros que cubre, dibujo]
  ladrillo: [1.28, (x, n, r) => { x.fillStyle = '#c9b8a4'; x.fillRect(0, 0, n, n); const f = 16, c = 5, a = n / f, w = n / c; for (let j = 0; j < f; j++) for (let i = -1; i <= c; i++) { x.fillStyle = hsl(14 + r() * 8, 44 + r() * 10, 45 + r() * 11); const d = j % 2 ? w / 2 : 0; x.fillRect(i * w + d + 1.5, j * a + 2, w - 3, a - 4); } grano(x, n, r, ['#000', '#fff'], 2600, .12); }],
  blanca: [2.4, (x, n, r) => { x.fillStyle = '#f6f2ea'; x.fillRect(0, 0, n, n); grano(x, n, r, ['#d8d0c2', '#fff'], 3000, .35); }],
  piedra: [1.9, (x, n, r) => { x.fillStyle = '#8f8a82'; x.fillRect(0, 0, n, n); const f = 8, a = n / f; for (let j = 0; j < f; j++) { let k = -r() * 60; while (k < n) { const w = a * (1 + r() * 1.3); x.fillStyle = hsl(34 + r() * 10, 6 + r() * 9, 62 + r() * 17); x.beginPath(); x.roundRect(k + 2, j * a + 2, w - 4, a - 4, 7); x.fill(); k += w; } } grano(x, n, r, ['#4e4a44', '#fff', '#8a7f70'], 5200, .4); }],
  teja: [1.5, (x, n, r) => { x.fillStyle = '#7d3520'; x.fillRect(0, 0, n, n); const c = 7, f = 5, w = n / c, a = n / f; for (let j = 0; j < f; j++) for (let i = 0; i < c; i++) { const l = 43 + r() * 12, h = 13 + r() * 9; const g = x.createLinearGradient(i * w, 0, i * w + w, 0); g.addColorStop(0, hsl(h, 50, l - 20)); g.addColorStop(.4, hsl(h, 56, l + 9)); g.addColorStop(1, hsl(h, 50, l - 22)); x.fillStyle = g; x.fillRect(i * w + .5, j * a, w - 1, a); const s = x.createLinearGradient(0, j * a + a * .8, 0, j * a + a); s.addColorStop(0, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(40,10,0,.6)'); x.fillStyle = s; x.fillRect(i * w, j * a + a * .8, w, a * .2); } }],
  pizarra: [1.6, (x, n, r) => { x.fillStyle = '#33383f'; x.fillRect(0, 0, n, n); const f = 8, c = 6, w = n / c, a = n / f; for (let j = 0; j < f; j++) for (let i = -1; i <= c; i++) { x.fillStyle = hsl(214, 8 + r() * 6, 33 + r() * 11); const d = j % 2 ? w / 2 : 0; x.fillRect(i * w + d + 1, j * a, w - 2, a - 2); } }],
  hierba: [5, (x, n, r) => { x.fillStyle = '#7d9653'; x.fillRect(0, 0, n, n); grano(x, n, r, ['#5f7a3d', '#97ab68', '#708a48', '#526b34'], 9000, .6); }],
  adoquin: [1.8, (x, n, r) => { x.fillStyle = '#b5aa9a'; x.fillRect(0, 0, n, n); const f = 6, a = n / f; for (let j = 0; j < f; j++) for (let i = 0; i < f; i++) { x.fillStyle = hsl(34, 12, 73 + r() * 8); x.fillRect(i * a + 1.5, j * a + 1.5, a - 3, a - 3); } }],
  tarima: [2.2, (x, n, r) => { const f = 8, a = n / f; for (let j = 0; j < f; j++) { x.fillStyle = hsl(30 + r() * 4, 38, 60 + r() * 9); x.fillRect(0, j * a, n, a - 1); const k = r() * n; x.fillStyle = 'rgba(70,40,10,.35)'; x.fillRect(k, j * a, 1.5, a); x.fillRect(0, j * a + a - 1, n, 1); } }],
  gres: [1.2, (x, n) => { x.fillStyle = '#c3c9cf'; x.fillRect(0, 0, n, n); const a = n / 3; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { x.fillStyle = '#e4e8ec'; x.fillRect(i * a + 1.5, j * a + 1.5, a - 3, a - 3); } }],
  seto: [1.4, (x, n, r) => { x.fillStyle = '#5d8a4a'; x.fillRect(0, 0, n, n); grano(x, n, r, ['#426a33', '#7fae66', '#6c9a55'], 7000, .8); }],
};
const LISOS = { // color, rugosidad, metal
  marco: ['#f7f7f5', .5], oscuro: ['#3a3f47', .5], cristal: ['#31465c', .08, .15], persiana: ['#e9e6df', .7], puerta: ['#6b432a', .55], puertaGar: ['#dcdad5', .6],
  int: ['#fbfaf7', .9], corte: ['#16217a', .8], peana: ['#eed5b3', .85], tronco: ['#75563c', .9], hoja: ['#75a052', .95], hoja2: ['#8cb565', .95], pino: ['#58854f', .95],
  agua: ['#36b6dd', .06, .05], borde: ['#f0ebe1', .8], sofa: ['#35509b', .9], cama: ['#f4f1ec', .95], manta: ['#8fbfd6', .95], madera: ['#a9784f', .7], encimera: ['#ece9e4', .35],
  sanit: ['#ffffff', .2], negro: ['#22252b', .4], metal: ['#9aa1aa', .35, .7], solar: ['#15244f', .2, .4], coche: ['#1d2f9c', .28, .35], gomaR: ['#1c1d20', .8], alfombra: ['#e3cfae', 1],
  gPared: ['#f3f1ec', .95], gTejado: ['#e2ded6', .95], gCristal: ['#cdd6de', .4], local: ['#b9c6d2', .3], teja2: ['#8e3f27', .8], chimenea: ['#b5775b', .9],
};
const MATS = {};
const mat = k => MATS[k] || (MATS[k] = TX[k]
  ? new THREE.MeshStandardMaterial({ map: pintar(k === 'hierba' || k === 'seto' ? 256 : 512, TX[k][1]), roughness: .92 })
  : new THREE.MeshStandardMaterial({ color: LISOS[k][0], roughness: LISOS[k][1], metalness: LISOS[k][2] || 0 }));
const metros = k => TX[k] ? TX[k][0] : 1;

/* ---------- obra: junta las piezas por material para que pese poco ---------- */
class Obra {
  constructor() { this.b = new Map(); this.m = new THREE.Matrix4(); }
  saco(k) { let b = this.b.get(k); if (!b) this.b.set(k, b = { p: [], n: [], u: [], i: [] }); return b; }
  // caja apoyada en y, centrada en x,z. c: material por cara {px,nx,py,ny,pz,nz}; null = esa cara no se dibuja
  caja(k, w, h, d, x, y, z, c = {}) {
    const M = new THREE.Matrix4().makeTranslation(x, y + h / 2, z).premultiply(this.m), N = new THREE.Matrix3().setFromMatrix4(M), a = w / 2, b = h / 2, e = d / 2, v = new THREE.Vector3();
    const F = [
      ['px', [1, 0, 0], [[a, -b, e], [a, -b, -e], [a, b, -e], [a, b, e]], d, h], ['nx', [-1, 0, 0], [[-a, -b, -e], [-a, -b, e], [-a, b, e], [-a, b, -e]], d, h],
      ['py', [0, 1, 0], [[-a, b, e], [a, b, e], [a, b, -e], [-a, b, -e]], w, d], ['ny', [0, -1, 0], [[-a, -b, -e], [a, -b, -e], [a, -b, e], [-a, -b, e]], w, d],
      ['pz', [0, 0, 1], [[-a, -b, e], [a, -b, e], [a, b, e], [-a, b, e]], w, h], ['nz', [0, 0, -1], [[a, -b, -e], [-a, -b, -e], [-a, b, -e], [a, b, -e]], w, h],
    ];
    for (const [cara, nn, q, uw, uh] of F) {
      const mk = c[cara] === undefined ? k : c[cara]; if (mk === null) continue;
      const t = this.saco(mk), s = metros(mk), o = t.p.length / 3, nv = v.set(nn[0], nn[1], nn[2]).applyMatrix3(N).normalize().toArray();
      q.forEach((pt, i) => { v.set(pt[0], pt[1], pt[2]).applyMatrix4(M); t.p.push(v.x, v.y, v.z); t.n.push(nv[0], nv[1], nv[2]); t.u.push((i === 1 || i === 2 ? uw : 0) / s, (i > 1 ? uh : 0) / s); });
      t.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
    }
    return this;
  }
  geo(k, g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sc = 1) {
    const S = Array.isArray(sc) ? new THREE.Vector3(...sc) : new THREE.Vector3(sc, sc, sc);
    const M = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), S).premultiply(this.m), N = new THREE.Matrix3().getNormalMatrix(M);
    const t = this.saco(k), o = t.p.length / 3, v = new THREE.Vector3(), P = g.attributes.position, NN = g.attributes.normal, U = g.attributes.uv;
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); t.p.push(v.x, v.y, v.z); v.fromBufferAttribute(NN, i).applyMatrix3(N).normalize(); t.n.push(v.x, v.y, v.z); t.u.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0); }
    if (g.index) for (let i = 0; i < g.index.count; i++) t.i.push(o + g.index.getX(i)); else for (let i = 0; i < P.count; i++) t.i.push(o + i);
    return this;
  }
  tri(k, a, b, c, uvs) {
    const t = this.saco(k), o = t.p.length / 3, [A, B, C] = [a, b, c].map(q => new THREE.Vector3(...q).applyMatrix4(this.m)), n = B.clone().sub(A).cross(C.clone().sub(A)).normalize(), s = metros(k);
    [A, B, C].forEach((q, i) => { t.p.push(q.x, q.y, q.z); t.n.push(n.x, n.y, n.z); t.u.push(uvs[i][0] / s, uvs[i][1] / s); }); t.i.push(o, o + 1, o + 2);
  }
  en(x, y, z, ry, f) { const g = this.m.clone(); this.m.multiply(new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z)); f(); this.m.copy(g); }
  malla(sombra = true) {
    const gr = new THREE.Group();
    for (const [k, b] of this.b) {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2)); g.setIndex(b.i);
      const m = new THREE.Mesh(g, mat(k)); m.castShadow = sombra && k !== 'cristal'; m.receiveShadow = true; gr.add(m);
    }
    return gr;
  }
}
const CIL = new THREE.CylinderGeometry(1, 1, 1, 16), BOLA = new THREE.IcosahedronGeometry(1, 2);

/* ---------- reparto de habitaciones ---------- */
function reparto(c) {
  const P = c.tipo === 'piso' ? 1 : c.plantas, D = c.dorm, B = c.ban, pl = []; let nd = 0, nb = 0;
  const dorm = f => { nd++; return { n: D > 1 ? 'Dormitorio ' + nd : 'Dormitorio', t: nd === 1 ? 'dorm1' : 'dorm', p: nd === 1 ? 1.45 : 1.1, f }; };
  const bano = f => { nb++; return { n: B > 1 ? 'Baño ' + nb : 'Baño', t: 'bano', p: .62, f }; };
  const suma = (l, f) => l.filter(s => s.f === f).reduce((a, s) => a + s.p, 0);
  const meter = (l, d, b) => { for (let i = 0; i < Math.max(d, b); i++) { if (i < d) l.push(dorm(suma(l, 'f') <= suma(l, 'b') ? 'f' : 'b')); if (i < b) l.push(bano(suma(l, 'f') < suma(l, 'b') ? 'f' : 'b')); } };
  if (P === 1) { const l = [{ n: 'Salón', t: 'salon', p: 2.3, f: 'f' }, { n: 'Entrada', t: 'entrada', p: .7, f: 'f' }, { n: 'Cocina', t: 'cocina', p: 1.35, f: 'b' }]; meter(l, D, B); return [{ n: '', s: l }]; }
  const dPB = P === 2 ? (D >= 5 ? 1 : 0) : (D >= 6 ? 1 : 0), bPB = B >= 2 ? 1 : 0, dAt = P === 3 && D - dPB >= 4 ? 1 : 0, bAt = P === 3 && B - bPB >= 3 ? 1 : 0;
  const pb = [{ n: 'Salón', t: 'salon', p: 2.4, f: 'f' }, { n: 'Entrada', t: 'escalera', p: .95, f: 'f' }, { n: 'Cocina', t: 'cocina', p: 1.6, f: 'b' }];
  meter(pb, 0, bPB); if (dPB) { pb.push({ n: 'Dormitorio', t: 'dorm', p: 1.1, f: 'b' }); nd = 0; } if (pb.filter(s => s.f === 'b').length < 3) pb.push({ n: 'Comedor', t: 'comedor', p: 1.2, f: 'b' });
  pl.push({ n: 'Planta baja', s: pb });
  const p1 = [{ n: 'Escalera', t: 'escalera', p: .7, f: 'f' }]; meter(p1, D - dPB - dAt, Math.max(D - dPB > 0 ? Math.min(1, B) : 0, B - bPB - bAt)); if (!p1.some(s => s.f === 'b')) p1.push({ n: 'Estudio', t: 'estudio', p: 1, f: 'b' });
  pl.push({ n: 'Primera planta', s: p1 });
  if (P === 3) { const p2 = [{ n: 'Escalera', t: 'escalera', p: .6, f: 'f' }, { n: 'Buhardilla', t: 'estudio', p: 1.8, f: 'f' }]; meter(p2, dAt, bAt); if (!p2.some(s => s.f === 'b')) p2.push({ n: 'Terraza', t: 'terraza', p: 1, f: 'b' }); pl.push({ n: 'Segunda planta', s: p2 }); }
  return pl;
}
function medidas(c, P) { // ancho y fondo de la casa a partir de los metros
  const A = Math.max(34, c.m2) / P; let W, D;
  if (c.tipo === 'adosado') { W = lim(Math.sqrt(A * .62), 5, 7.6); D = A / W; } else { W = Math.sqrt(A * (c.tipo === 'pareado' ? 1 : 1.32)); D = A / W; }
  return { W: lim(W, 5, 19), D: lim(D, 5.4, 16) };
}
function colocar(salas, W, D) { // dos filas de habitaciones y pasillo en medio
  const g = .25, w = W - g * 2, d = D - g * 2, pas = salas.length >= 5 ? 1.05 : .1, su = f => salas.filter(s => s.f === f).reduce((a, s) => a + s.p, 0);
  const q = lim(su('f') / (su('f') + su('b')), .44, .6), df = (d - pas) * q, db = (d - pas) - df;
  for (const f of ['f', 'b']) {
    const l = salas.filter(s => s.f === f), tot = su(f), dep = f === 'f' ? df : db, cz = f === 'f' ? d / 2 - df / 2 : -d / 2 + db / 2; let x = -w / 2, ws = l.map(s => w * s.p / tot);
    const min = Math.min(1.55, w / l.length * .9); let falta = 0, sobra = 0; ws.forEach(v => { v < min ? falta += min - v : sobra += v - min; }); ws = ws.map(v => v < min ? min : v - falta * (v - min) / (sobra || 1));
    l.forEach((s, i) => { s.w = ws[i]; s.d = dep; s.x = x + ws[i] / 2; s.z = cz; x += ws[i]; });
  }
  return pas;
}

/* ---------- piezas ---------- */
function ventana(o, w, h, y, k = {}) { // en el plano z=0 de la pared, mirando a +z
  const mk = k.fantasma ? 'gPared' : k.osc ? 'oscuro' : 'marco', cr = k.fantasma ? 'gCristal' : 'cristal';
  o.caja(mk, w + .16, h + .16, .1, 0, y - .08, .02); o.caja(cr, w, h, .04, 0, y, .075);
  if (!k.fantasma) { const n = w > 1.9 ? 2 : 1; for (let i = 1; i <= n; i++) o.caja(mk, .06, h, .05, -w / 2 + w * i / (n + 1), y, .085); }
  if (!k.puerta) o.caja(k.fantasma ? 'gPared' : 'borde', w + .34, .07, .22, 0, y - .13, .08);
  if (k.pers && !k.fantasma) { o.caja('persiana', w + .06, .2, .1, 0, y + h - .18, .07); for (let i = 0; i < h * k.pers / .09; i++) o.caja('persiana', w, .08, .03, 0, y + h - .2 - (i + 1) * .09, .1); }
}
function puerta(o, w = 1) { o.caja('borde', w + .24, 2.28, .12, 0, 0, .02); o.caja('puerta', w, 2.15, .06, 0, 0, .08); o.caja('metal', .05, .3, .06, w / 2 - .14, .95, .14); o.caja('borde', w + .9, .1, 1, 0, 2.4, .5); o.caja('adoquin', w + 1, .12, 1.3, 0, 0, .65); }
function arbol(o, x, z, h, t) {
  o.geo('tronco', CIL, x, h * .22, z, 0, 0, 0, [.03 * h, h * .45, .03 * h]);
  if (t === 'pino') { o.geo('tronco', CIL, x, h * .4, z, 0, 0, 0, [.1, h * .8, .1]); o.geo('pino', BOLA, x, h * .86, z, 0, 1, 0, [h * .34, h * .19, h * .34]); o.geo('pino', BOLA, x + h * .16, h * .78, z + h * .06, 0, 2, 0, [h * .22, h * .13, h * .22]); }
  else if (t === 'cip') o.geo('pino', BOLA, x, h * .55, z, 0, 0, 0, [h * .13, h * .5, h * .13]);
  else { o.geo('hoja', BOLA, x, h * .68, z, 0, 1, 0, h * .3); o.geo('hoja2', BOLA, x + h * .17, h * .56, z + h * .1, 0, 2, 0, h * .2); o.geo('hoja', BOLA, x - h * .16, h * .58, z - h * .08, 0, 3, 0, h * .21); }
}
const perfil = (pts, anc) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); const g = new THREE.ExtrudeGeometry(s, { depth: anc - .16, bevelEnabled: true, bevelSize: .07, bevelThickness: .08, bevelSegments: 2 }); g.translate(0, 0, -(anc - .16) / 2); return g; };
const COCHE = perfil([[-2, .34], [2.05, .36], [1.95, .78], [1.05, .95], [-1.75, .92], [-2.02, .78]], 1.75), CABINA = perfil([[-1.6, .9], [1, .92], [.25, 1.4], [-1.2, 1.38]], 1.5);
function coche(o, x, z, ry) { o.en(x, 0, z, ry, () => { o.geo('coche', COCHE); o.geo('cristal', CABINA); o.caja('coche', 1.35, .05, 1.3, -.48, 1.44, 0); for (const a of [-1.25, 1.25]) for (const b of [-.8, .8]) { o.geo('gomaR', CIL, a, .33, b, Math.PI / 2, 0, 0, [.33, .2, .33]); o.geo('metal', CIL, a, .33, b * 1.04, Math.PI / 2, 0, 0, [.17, .2, .17]); } }); }
function piscina(o, x, z, w, d) { o.caja('borde', w + .9, .14, d + .9, x, 0, z); o.caja('agua', w, .03, d, x, .13, z); for (const i of [0, 1]) { const tx = x - w / 2 + .9 + i * 1.3, tz = z - d / 2 - 1.5; o.caja('madera', .65, .25, 1.8, tx, 0, tz); o.caja('cama', .6, .08, 1.7, tx, .25, tz); } }
function tejado(o, W, D, tipo, k = {}) { // con la cumbrera a lo largo de x
  const kt = k.fantasma ? 'gTejado' : tipo, kf = k.fantasma ? 'gPared' : k.fachada;
  if (tipo === 'plano') {
    o.caja(k.fantasma ? 'gTejado' : 'adoquin', W, .16, D, 0, 0, 0);
    for (const [w, d, x, z] of [[W + .1, .22, 0, D / 2 - .06], [W + .1, .22, 0, -D / 2 + .06], [.22, D, W / 2 - .06, 0], [.22, D, -W / 2 + .06, 0]]) o.caja(kf, w, .62, d, x, 0, z, k.fantasma ? {} : { py: 'borde' });
    if (!k.fantasma && W > 5) o.caja('persiana', 1, .8, .5, W * .25, .16, -D * .2); return .65;
  }
  const ang = (tipo === 'pizarra' ? 35 : 23) * G, al = .5, med = D / 2 + al, sube = Math.tan(ang) * (D / 2), largo = med / Math.cos(ang), eL = k.junto === true ? 0 : .45, eR = k.junto ? 0 : .45, LT = W + eL + eR, xT = (eR - eL) / 2;
  const kb = k.fantasma ? 'gPared' : 'borde'; o.caja(kb, LT, .12, D + al * 2, xT, -.06, 0);
  const g0 = o.m.clone(), yc = sube - Math.sin(ang) * largo / 2 + .06;
  for (const s of [1, -1]) {
    o.m.copy(g0).multiply(new THREE.Matrix4().makeTranslation(0, yc, s * Math.cos(ang) * largo / 2)).multiply(new THREE.Matrix4().makeRotationX(s * ang)); o.caja(kt, LT, .16, largo, xT, -.02, 0);
    if (s === 1 && k.solar) { const n = lim(Math.floor(W / 2.2), 2, 4); for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const px = (i - (n - 1) / 2) * 1.16, pz = (j - .5) * 1.75; o.caja('metal', 1.12, .05, 1.7, px, .18, pz); o.caja('solar', 1.04, .03, 1.62, px, .22, pz); } }
  }
  o.m.copy(g0); const cum = sube + .2; o.geo(k.fantasma ? 'gTejado' : tipo === 'pizarra' ? 'oscuro' : 'teja2', CIL, xT, cum, 0, 0, 0, Math.PI / 2, [.14, LT, .14]);
  for (const s of [1, -1]) { const X = s * W / 2; o.tri(kf, [X, 0, s * D / 2], [X, 0, -s * D / 2], [X, sube + .05, 0], [[0, 0], [D, 0], [D / 2, sube]]); if (!k.fantasma && (!k.junto || (k.junto === 'der' && s < 0)) && sube > 1.4) o.en(X, 0, 0, s * Math.PI / 2, () => ventana(o, .7, .6, sube * .32)); }
  if (!k.fantasma) { o.caja('chimenea', .75, cum * .75 + .9, .6, W * .27, 0, -D * .16); o.caja('borde', .95, .1, .8, W * .27, cum * .75 + .9, -D * .16); }
  return cum;
}
function muebles(o, s) {
  const e = s.f === 'f' ? 1 : -1, w = s.w - .12, d = s.d - .12, { x, z } = s, zE = z + e * d / 2, zI = z - e * d / 2, xL = x - w / 2, xR = x + w / 2;
  const piso = k => o.caja(k, w, .02, d, x, 0, z, { ny: null, px: null, nx: null, pz: null, nz: null });
  if (s.t === 'salon' || s.t === 'comedor') {
    const com = s.t === 'comedor', conMesa = com || w > 5.2;
    if (!com) {
      const xs = conMesa ? xL + w * .3 : x, a = lim(d * .55, 1.6, 2.4), xt = conMesa ? xL + w * .56 : xR - .3;
      o.caja('alfombra', lim(w * .36, 1.4, 2.6), .03, lim(d * .6, 1.4, 2.4), xs, .02, z); o.caja('sofa', .9, .42, a, xL + .55, 0, z); o.caja('sofa', .25, .8, a, xL + .2, 0, z); for (const q of [1, -1]) o.caja('sofa', .9, .58, .2, xL + .55, 0, z + q * (a / 2 - .1));
      o.caja('madera', .6, .35, 1, xs + .1, 0, z); o.caja('madera', .42, .5, 1.6, xt, 0, z); o.caja('negro', .06, .7, 1.2, xt, .55, z);
    }
    if (conMesa) { const X = com ? x : xR - w * .18; o.caja('madera', .95, .06, Math.min(1.7, d - .8), X, .72, z); o.caja('madera', .3, .72, .3, X, 0, z); if (w > 1.9) for (const a of [-.72, .72]) for (const b of [-.42, .42]) { o.caja('cama', .42, .46, .42, X + a, 0, z + b); o.caja('cama', .07, .9, .42, X + a * 1.26, 0, z + b); } }
  } else if (s.t === 'cocina') {
    piso('gres'); o.caja('encimera', w - .1, .9, .62, x, 0, zE - e * .33); o.caja('negro', .6, .02, .5, x - w * .12, .9, zE - e * .33); o.caja('metal', .55, .02, .42, x + w * .16, .9, zE - e * .33); o.caja('metal', .7, 1.5, .66, xR - .42, 0, zE - e * .38);
    if (w > 2.7 && d > 2.7) { o.caja('madera', Math.min(1.7, w * .5), .9, .8, x - .2, 0, z - e * .25); o.caja('encimera', Math.min(1.8, w * .5 + .1), .05, .9, x - .2, .9, z - e * .25); }
  } else if (s.t === 'dorm' || s.t === 'dorm1') {
    const an = s.t === 'dorm1' ? lim(d * .5, 1.35, 1.6) : w > 2.8 && d > 2.8 ? 1.2 : .95, la = Math.min(2, w - .5), zc = z + e * d * .08;
    o.caja('madera', .1, .95, an + .3, xL + .06, 0, zc); o.caja('madera', la, .28, an, xL + .1 + la / 2, 0, zc); o.caja('cama', la - .05, .22, an - .04, xL + .12 + la / 2, .28, zc); o.caja(s.t === 'dorm1' ? 'sofa' : 'manta', la * .56, .06, an, xL + .1 + la * .7, .48, zc);
    for (const q of an > 1.1 ? [-1, 1] : [0]) o.caja('sanit', .4, .12, an > 1.1 ? an * .38 : .55, xL + .4, .5, zc + q * an * .24); if (d > an + 1) o.caja('madera', .45, .45, .4, xL + .28, 0, zc + e * (an / 2 + .3));
    const ar = lim(w * .55, .9, 2); o.caja('int', ar, 1.15, .55, xR - ar / 2, 0, zI + e * .3);
  } else if (s.t === 'bano') {
    piso('gres'); const l = Math.min(1.6, d * .6); if (w > 1.75 && d > 2) { o.caja('sanit', .72, .52, l, xL + .4, 0, zE - e * l / 2); o.caja('agua', .5, .02, l - .25, xL + .4, .515, zE - e * l / 2); } else o.caja('sanit', w - .1, .08, .85, x, 0, zE - e * .45);
    o.caja('sanit', .38, .4, .55, xR - .3, 0, z + e * d * .16); o.caja('sanit', .4, .75, .18, xR - .3, 0, z + e * (d * .16 + .34)); o.caja('madera', .5, .8, .75, xR - .3, 0, z - e * d * .2); o.caja('sanit', .52, .05, .77, xR - .3, .8, z - e * d * .2);
  } else if (s.t === 'escalera') { const n = 9, a = Math.min(.95, w - .25), l = Math.min(d - .5, 3); for (let i = 0; i < n; i++) o.caja('madera', a, .13 * (i + 1), l / n, xL + a / 2 + .04, 0, z - e * d * .05 + e * (l / 2 - (i + .5) * l / n)); }
  else if (s.t === 'estudio') { o.caja('madera', Math.min(1.5, w - .4), .74, .65, x, 0, zE - e * .45); o.caja('negro', .6, .4, .05, x, .78, zE - e * .3); o.caja('sofa', .5, .5, .5, x, 0, zE - e * 1.1); if (w > 2.6) { o.caja('sofa', .85, .42, Math.min(1.7, d - .6), xL + .5, 0, z - e * .1); o.caja('alfombra', 1.4, .03, 1.4, x + .2, .01, z - e * .3); } }
  else if (s.t === 'terraza') { piso('adoquin'); o.caja('madera', .8, .7, .8, x, 0, z); for (const q of [-.75, .75]) o.caja('cama', .42, .45, .42, x + q, 0, z); }
}
function rotulo(t, sub) {
  const c = document.createElement('canvas'); c.width = 440; c.height = 128; const x = c.getContext('2d'); x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = 12; x.strokeStyle = 'rgba(255,255,255,.95)'; x.fillStyle = '#0a1466';
  x.font = '600 46px "Hanken Grotesk", Arial'; x.strokeText(t, 220, sub ? 52 : 78); x.fillText(t, 220, sub ? 52 : 78); if (sub) { x.font = '500 38px "Hanken Grotesk", Arial'; x.strokeText(sub, 220, 104); x.fillText(sub, 220, 104); }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, depthTest: false, transparent: true, toneMapped: false })); s.scale.set(3.9, 1.135, 1); s.renderOrder = 9; return s;
}

/* ---------- una planta completa ---------- */
function hacerPlanta(c, pl, W, D, i, total, lados, k) {
  const gr = new THREE.Group(), r = azar(37 + i * 91), F = c.fachada, g = .25, ext = new Obra(), vent = new Obra(), mue = new Obra(), sue = new Obra(), can = new Obra(), pas = colocar(pl.s, W, D), C = { py: 'corte', ny: null };
  sue.caja('borde', W, .2, D, 0, -.2, 0, { py: 'tarima' });
  ext.caja(F, W, ALT - .2, g, 0, 0, D / 2 - g / 2, { ...C, nz: 'int' }); ext.caja(F, W, ALT - .2, g, 0, 0, -D / 2 + g / 2, { ...C, pz: 'int' });
  ext.caja(F, g, ALT - .2, D - .02, W / 2 - g / 2, 0, 0, { ...C, nx: 'int' }); ext.caja(F, g, ALT - .2, D - .02, -W / 2 + g / 2, 0, 0, { ...C, px: 'int' });
  can.caja('borde', W + .04, .2, D + .04, 0, ALT - .2, 0);
  for (const f of ['f', 'b']) { // tabiques, con su paso al pasillo
    const l = pl.s.filter(s => s.f === f);
    l.forEach((s, j) => {
      if (j < l.length - 1) ext.caja('int', .1, ALT - .22, s.d, s.x + s.w / 2, 0, s.z, C);
      const z = s.z + (f === 'f' ? -1 : 1) * s.d / 2, ancho = ['salon', 'comedor', 'escalera', 'entrada'].includes(s.t), hu = ancho ? Math.min(1.7, s.w * .6) : .85, q = (s.w - hu) / 2;
      if (pas > .5 || f === 'f') for (const a of [-1, 1]) ext.caja('int', q, ALT - .22, .1, s.x + a * (hu / 2 + q / 2), 0, z, C);
    });
  }
  for (const s of pl.s) { // huecos a la calle
    const d = s.f === 'f' ? 1 : -1;
    vent.en(s.x, 0, d * D / 2, d > 0 ? 0 : Math.PI, () => {
      if (i === 0 && s.f === 'f' && (s.t === 'entrada' || s.t === 'escalera') && c.tipo !== 'piso') return puerta(vent, lim(s.w * .7, .9, 1.1));
      if (s.t === 'bano') return ventana(vent, .6, .7, 1.45, { osc: k.osc }); if (s.t === 'escalera' || s.t === 'entrada') return ventana(vent, .7, 1.4, .85, { osc: k.osc });
      if (s.t === 'salon' || (s.t === 'comedor' && i === 0) || s.t === 'terraza') { const b = i === 0 && c.tipo !== 'piso' || c.extras.terraza; return ventana(vent, lim(s.w * .55, 1.5, 3), b ? 2.15 : 1.4, b ? .08 : .9, { puerta: b, pers: .12 + r() * .1, osc: k.osc }); }
      ventana(vent, lim(s.w * .46, .8, 1.7), 1.3, .92, { pers: .08 + r() * .38, osc: k.osc });
    });
  }
  for (const la of lados) vent.en(la * W / 2, 0, 0, la * Math.PI / 2, () => { for (const z of [-.26, .2]) vent.en(z * D, 0, 0, 0, () => ventana(vent, .95, 1.2, 1, { pers: .1 + r() * .3, osc: k.osc })); });
  for (const s of pl.s) muebles(mue, s);
  const rot = new THREE.Group(), er = lim((Math.hypot(W * total + 2.6 * (total - 1), D) / 2) / 13, .6, 1.15) * (innerWidth < 760 ? 1.4 : 1), mt = pl.s.reduce((a, s) => a + s.w * s.d, 0) + pas * W;
  for (const s of pl.s) { if (s.t === 'escalera' && i > 0) continue; const q = rotulo(s.n, Math.max(2, Math.round(s.w * s.d / mt * c.m2 / total)) + ' m²'); q.scale.multiplyScalar(er); q.position.set(s.x, 1.5, s.z); rot.add(q); }
  if (pl.n) { const q = rotulo(pl.n); q.scale.set(6, 1.745, 1); q.position.set(0, .4, D / 2 + 1.6); rot.add(q); }
  const muros = ext.malla(), gv = vent.malla(), gi = mue.malla(), canto = can.malla(); gr.add(muros, gv, gi, sue.malla(), canto, rot);
  return { gr, muros, vent: gv, mue: gi, canto, rot };
}
function fantasma(o, W, D, N, y0, lados) { // vecinos y resto del edificio, en blanco
  o.caja('gPared', W, N * ALT, D, 0, y0, 0);
  for (let i = 0; i < N; i++) {
    for (const s of [1, -1]) o.en(0, y0 + i * ALT, s * D / 2, s > 0 ? 0 : Math.PI, () => { const n = Math.max(2, Math.round(W / 2.8)); for (let j = 0; j < n; j++) o.en((j + .5 - n / 2) * W / n, 0, 0, 0, () => ventana(o, 1.2, 1.3, .9, { fantasma: 1 })); });
    for (const l of lados) o.en(l * W / 2, y0 + i * ALT, 0, l * Math.PI / 2, () => { for (const z of [-.25, .25]) o.en(z * D, 0, 0, 0, () => ventana(o, .95, 1.2, 1, { fantasma: 1 })); });
  }
}
function loseta(w, d, r = 1.2, h = .6) {
  const s = new THREE.Shape(), a = w / 2, b = d / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b);
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 10 }); g.rotateX(-Math.PI / 2); g.translate(0, -h, 0); return g;
}

/* ---------- casa entera ---------- */
function construir(c) {
  const raiz = new THREE.Group(), pisos = [], pl = reparto(c), P = pl.length, { W, D } = medidas(c, P), ex = c.extras, lados = c.tipo === 'adosado' ? [] : c.tipo === 'pareado' ? [-1] : [-1, 1], k = { osc: c.tejado !== 'teja' };
  const ent = new Obra(), vec = new Obra(), techo = new THREE.Group(); let base, alto, px, pz, cx = 0, cz = 0;
  if (c.tipo === 'piso') {
    const A = c.altura, N = Math.max(4, A + (A >= 5 ? 1 : 2)), na = N - A - 1; base = A * ALT;
    const f = hacerPlanta(c, pl[0], W, D, 0, 1, lados, k); f.y0 = base; f.gr.position.y = base; pisos.push(f); raiz.add(f.gr);
    if (A > 0) { vec.caja('gPared', W, ALT, D, 0, 0, 0); if (A > 1) fantasma(vec, W, D, A - 1, ALT, [-1, 1]); vec.en(0, 0, D / 2, 0, () => { for (let j = 0; j < 3; j++) vec.caja(j === 1 ? 'gCristal' : 'local', W * .26, 2.3, .08, (j - 1) * W * .31, .1, .02); vec.caja('gTejado', W + .2, .25, .9, 0, ALT - .35, .4); }); }
    const ab = new Obra(); if (na > 0) fantasma(ab, W, D, na, 0, [-1, 1]); ab.en(0, na * ALT, 0, 0, () => { tejado(ab, W, D, 'plano', { fantasma: na > 0, fachada: c.fachada }); ab.caja(na > 0 ? 'gPared' : 'borde', W * .28, 1.6, D * .3, -W * .15, .1, -D * .1); });
    techo.add(ab.malla()); techo.position.y = base + ALT; alto = N * ALT + 2;
    if (ex.terraza) {
      const s = pl[0].s.find(q => q.t === 'salon'), b = new Obra(), z = D / 2; b.caja('borde', s.w, .16, 1.6, s.x, -.16, z + .8); for (const q of [[s.w, .05, 0, 1.58], [.05, 1.6, -s.w / 2, .8], [.05, 1.6, s.w / 2, .8]]) b.caja('metal', q[0], .06, q[1], s.x + q[2], 1, z + q[3]);
      const n = Math.round(s.w / .16); for (let j = 0; j <= n; j++) b.caja('metal', .025, 1, .025, s.x - s.w / 2 + j * s.w / n, .02, z + 1.58); for (const q of [-1, 1]) for (let j = 1; j < 10; j++) b.caja('metal', .025, 1, .025, s.x + q * s.w / 2, .02, z + j * .16);
      b.caja('madera', .7, .7, .7, s.x, 0, z + .8); for (const a of [-.65, .65]) b.caja('cama', .4, .45, .4, s.x + a, 0, z + .8); f.vent.add(b.malla());
    }
    px = W + 14; pz = D + 14; if (ex.piscina) piscina(ent, W / 2 + 4, D / 2 + .5, 3.6, 6); if (ex.garaje) coche(ent, -W / 4 - 1, D / 2 + 5, 0); ent.caja('adoquin', 2, .04, 6.5, 0, 0, D / 2 + 3.25);
  } else {
    pl.forEach((q, i) => { const f = hacerPlanta(c, q, W, D, i, P, lados, k); f.y0 = i * ALT + .15; f.gr.position.y = f.y0; pisos.push(f); raiz.add(f.gr); }); base = P * ALT + .15;
    const t = new Obra(), kt = c.tejado, ta = tejado(t, W, D, kt, { fachada: c.fachada, solar: ex.solar, junto: c.tipo === 'adosado' ? true : c.tipo === 'pareado' ? 'der' : false });
    if (ex.solar && kt === 'plano') for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 1.2; t.caja('metal', .06, .45, .06, x, .16, D * .12); t.caja('solar', 1.1, .06, 1.7, x, .6, D * .12); }
    techo.add(t.malla()); techo.position.y = base; alto = base + ta;
    const adel = c.tipo === 'adosado' ? 6 : 7, atr = c.tipo === 'adosado' ? 6.5 : 7, izq = c.tipo === 'adosado' ? W + .6 : 5.6, der = c.tipo === 'chalet' ? 8 : W + .6;
    px = W + izq + der; pz = D + adel + atr; cx = (der - izq) / 2; cz = (adel - atr) / 2;
    const vecino = x => vec.en(x, 0, 0, 0, () => { fantasma(vec, W, D, P, .15, []); vec.en(0, base, 0, 0, () => tejado(vec, W, D, kt, { fantasma: 1, junto: true })); }); if (c.tipo !== 'chalet') vecino(W); if (c.tipo === 'adosado') vecino(-W);
    const xE = pl[0].s.find(s => s.f === 'f' && (s.t === 'entrada' || s.t === 'escalera')).x; ent.caja('adoquin', 1.5, .05, adel - .5, xE, 0, D / 2 + adel / 2 - .2);
    // verja
    const x1 = -W / 2 - (c.tipo === 'adosado' ? 0 : izq - .5), x2 = c.tipo === 'chalet' ? W / 2 + der - .5 : W / 2, zF = D / 2 + adel - .5, zT = -D / 2 - atr + .5;
    const tramo = (a, b) => { if (b - a < .3) return; ent.caja(c.fachada, b - a, .7, .25, (a + b) / 2, 0, zF, { py: 'borde' }); const n = Math.round((b - a) / .28); for (let i = 0; i < n; i++) ent.caja('oscuro', .04, .75, .04, a + (i + .5) * (b - a) / n, .7, zF); ent.caja('oscuro', b - a, .05, .05, (a + b) / 2, 1.42, zF); };
    const huecos = [[xE - .8, xE + .8]]; let gx = 0; if (ex.garaje) { gx = c.tipo === 'adosado' ? (xE > 0 ? -W / 2 + 1.6 : W / 2 - 1.6) : -W / 2 - 1.85; huecos.push([gx - 1.5, gx + 1.5]); }
    huecos.sort((a, b) => a[0] - b[0]); let a = x1; for (const [u, v] of huecos) { tramo(a, u); a = Math.max(a, v); } tramo(a, x2);
    if (ex.garaje) {
      if (c.tipo === 'adosado') { ent.caja('adoquin', 2.8, .05, adel - .4, gx, 0, D / 2 + adel / 2 - .2); coche(ent, gx, D / 2 + adel / 2, Math.PI / 2); }
      else {
        const gd = Math.min(5.8, D - .6), gz = D / 2 - 1 - gd / 2; ent.caja('adoquin', 2.8, .05, adel + .5, gx, 0, D / 2 + adel / 2 - .75); ent.caja(c.fachada, 3.7, 2.7, gd, gx, 0, gz); ent.en(gx, 2.7, gz, 0, () => tejado(ent, 3.7, gd, 'plano', { fachada: c.fachada }));
        ent.en(gx, 0, gz + gd / 2, 0, () => { ent.caja('borde', 3, 2.4, .08, 0, 0, .02); for (let i = 0; i < 6; i++) ent.caja('puertaGar', 2.8, .35, .06, 0, .03 + i * .38, .07); }); coche(ent, gx, D / 2 + 3, Math.PI / 2);
      }
    }
    if (ex.terraza) { // porche
      const s = pl[0].s.find(q => q.t === 'salon'), w = Math.min(s.w, 4.6), h = 2.7, d = 2.8, z = D / 2; ent.caja('adoquin', w + .4, .1, d + .3, s.x, 0, z + d / 2); for (const q of [-1, 1]) ent.caja('madera', .18, h, .18, s.x + q * (w / 2 - .1), 0, z + d - .15);
      for (let i = 0; i < 9; i++) ent.caja('madera', .1, .16, d + .3, s.x - w / 2 + .1 + i * (w - .2) / 8, h + .14, z + d / 2); for (const q of [.1, d - .15]) ent.caja('madera', w + .2, .16, .16, s.x, h, z + q);
      ent.caja('madera', 1.3, .06, .9, s.x, .75, z + d / 2); ent.caja('madera', .12, .7, .12, s.x, .1, z + d / 2); for (const q of [-.95, .95]) ent.caja('cama', .5, .5, .5, s.x + q, .1, z + d / 2);
    }
    if (ex.piscina) c.tipo === 'chalet' ? piscina(ent, W / 2 + 4.1, .8, 3.6, Math.min(7, D - 1)) : piscina(ent, c.tipo === 'pareado' ? -1 : 0, -D / 2 - 3, Math.min(5, W - 1.4), 2.4);
    if (ex.jardin) { const seto = (w, d, x, z) => ent.caja('seto', w, 1.5, d, x, 0, z); seto(x2 - x1, .6, (x1 + x2) / 2, zT); if (c.tipo !== 'adosado') seto(.6, pz - 1.6, x1 + .1, cz); if (c.tipo === 'chalet') seto(.6, pz - 1.6, x2 - .1, cz); }
  }
  if (ex.jardin) {
    const X = px / 2, Z = pz / 2, r = azar(71);
    const L = c.tipo === 'piso' ? [[-X + 2, Z - 2.2, 4.4], [-X + 2.4, -Z + 2, 6, 'pino'], [X - 2.2, -Z + 2.4, 5], [-X + 1.8, -1, 4, 'cip'], [-X + 1.8, 1.2, 3.6, 'cip'], [X - 2, Z - 2, 3.6]]
      : c.tipo === 'chalet' ? [[cx - X + 2.4, cz - Z + 2.6, 6.8, 'pino'], [cx + X - 2.4, cz - Z + 2.4, 5], [cx + X - 2.6, cz + Z - 2.6, 4.2], [cx + X - 5.6, cz - Z + 2, 4.6, 'cip'], [cx, cz - Z + 2.4, 4.4]]
        : c.tipo === 'pareado' ? [[cx - X + 2, cz - Z + 2.2, 5.6, 'pino'], [cx - X + 2.2, -1, 4, 'cip'], [cx - X + 2.2, 1, 3.6, 'cip'], [W / 2 - 1, cz + Z - 1.8, 2.8]] : [[W / 2 - .9, cz - Z + 1.6, 3.6], [-W / 2 + .9, cz - Z + 1.6, 3, 'cip']];
    for (const [x, z, h, t] of L) arbol(ent, x, z, h * (.92 + r() * .16), t); for (let i = 0; i < 6; i++) if (r() > .35) ent.geo(i % 2 ? 'hoja' : 'hoja2', BOLA, -W / 2 + .6 + i * (W - 1.2) / 5, .25, -D / 2 - .5, 0, i, 0, [.42, .36, .4]);
  }
  const suelo = new Obra(); suelo.geo('peana', loseta(px, pz)); const gs = suelo.malla(false); gs.position.set(cx, -.03, cz);
  const ks = ex.jardin || c.tipo === 'piso' ? 'hierba' : 'adoquin', ver = new THREE.Mesh(loseta(px - .7, pz - .7, .95, .02), mat(ks));
  { const u = ver.geometry.attributes.uv, p = ver.geometry.attributes.position, s = metros(ks); for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) / s, p.getZ(i) / s); } ver.receiveShadow = true; ver.position.set(cx, 0, cz);
  const entG = ent.malla(), vecG = vec.malla(); raiz.add(gs, ver, entG, vecG, techo);
  return { raiz, pisos, techo, ent: entG, vec: vecG, suelo: [gs, ver], W, D, P, base, alto, cx, cz, r: Math.hypot(px, pz) / 2, piso: c.tipo === 'piso' };
}

/* ---------- visor ---------- */
export function crearCasa(cont, cfg) {
  const movil = innerWidth < 760;
  const ren = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  ren.outputColorSpace = THREE.SRGBColorSpace; ren.toneMapping = THREE.NeutralToneMapping; ren.toneMappingExposure = .98; ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap; ren.shadowMap.autoUpdate = false;
  const cv = ren.domElement; cv.className = 'casa__lienzo'; cv.setAttribute('aria-hidden', 'true'); cont.appendChild(cv);
  const E = new THREE.Scene(), pm = new THREE.PMREMGenerator(ren); E.environment = pm.fromScene(new RoomEnvironment(), .04).texture; E.environmentIntensity = .48;
  const sol = new THREE.DirectionalLight('#fff1dc', 2.55); sol.castShadow = true; sol.shadow.mapSize.set(movil ? 1024 : 2048, movil ? 1024 : 2048); sol.shadow.bias = -.0005; sol.shadow.normalBias = .04; E.add(sol, sol.target); E.add(new THREE.HemisphereLight('#eaf1ff', '#b09f82', .95));
  const cam = new THREE.PerspectiveCamera(28, 1, .5, 400);
  let obra = null, W = 0, H = 0, ab = 0, abMeta = 0, pop = 1, sucio = true; const st = { az: .62, vel: 0, arr: false, toque: -1e9, inc: 0, incMeta: 0, d: 0, y: 0 };
  const suav = t => t * t * (3 - 2 * t);
  function poner(c, salto = true) {
    if (obra) { E.remove(obra.raiz); obra.raiz.traverse(o => { if (o.isMesh) o.geometry.dispose(); if (o.isSprite) { o.material.map.dispose(); o.material.dispose(); } }); }
    obra = construir(c); E.add(obra.raiz); pop = salto && !quieto ? 0 : 1;
    const R = obra.r + 2; sol.position.set(-R * .9, R * 1.25 + obra.alto * .6, R * .95); const s = sol.shadow.camera; s.left = s.bottom = -R * 1.12; s.right = s.top = R * 1.12; s.near = 1; s.far = R * 4.5; s.updateProjectionMatrix(); abrirA(ab); sucio = true; pedir();
  }
  function abrirA(p) { // 0 = cerrada, 1 = plantas extendidas como un plano con muebles
    const o = obra, f1 = suav(lim(p / .5, 0, 1)), f2 = suav(lim((p - .35) / .65, 0, 1));
    o.techo.position.y = o.base + (o.piso ? ALT : 0) + f1 * 7; o.techo.scale.setScalar(Math.max(.001, 1 - f1)); o.techo.visible = f1 < .99;
    for (const g of [o.ent, o.vec, ...o.suelo]) { g.scale.y = Math.max(.001, 1 - f1); g.visible = f1 < .99; }
    const paso = o.W + 2.6; o.pisos.forEach((q, i) => {
      q.gr.position.set((i - (o.P - 1) / 2) * paso * f2, q.y0 * (1 - f2) + Math.sin(f2 * Math.PI) * i * 1.2, 0);
      q.muros.scale.y = 1 - .6 * f2; q.vent.visible = f2 < .25; q.canto.visible = f1 < .15; q.mue.visible = p > .02; q.rot.visible = p > .9;
    });
    sucio = true;
  }
  function medir() { const w = cont.clientWidth, h = cont.clientHeight; if (!w || !h) return; W = w; H = h; ren.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); ren.setSize(W, H, false); cam.aspect = W / H; st.d = 0; pedir(); }
  function camara(k) {
    const o = obra, t = Math.tan(14 * G), e = suav(ab), i0 = (o.piso ? 16 : 21) * G, inc = i0 + (52 * G - i0) * e + st.inc;
    const rA = Math.hypot(o.W * o.P + 2.6 * (o.P - 1), o.D) / 2 + .6, R = o.r * (1 - e) + rA * e, alt = o.alto * (1 - e) + 1.5 * e;
    const dw = R * ((cam.aspect < 1.05 ? .93 : .87) + .13 * e) / (t * cam.aspect), dh = (R * Math.sin(inc) + alt * .5 * Math.cos(inc)) * 1.02 / t, d = Math.max(dw, dh) + R * .32, y = alt * .3 * (1 - e) + .4 * e;
    if (!st.d) { st.d = d; st.y = y; } st.d += (d - st.d) * k; st.y += (y - st.y) * k; const cx = o.cx * (1 - e), cz = o.cz * (1 - e);
    cam.position.set(cx + Math.sin(st.az) * Math.cos(inc) * st.d, st.y + Math.sin(inc) * st.d, cz + Math.cos(st.az) * Math.cos(inc) * st.d); cam.lookAt(cx, st.y, cz); cam.updateProjectionMatrix();
  }
  let px = 0, py = 0;
  cv.addEventListener('pointerdown', e => { st.arr = true; st.vel = 0; px = e.clientX; py = e.clientY; st.toque = performance.now(); cv.classList.add('agarra'); if (e.pointerType === 'mouse') try { cv.setPointerCapture(e.pointerId); } catch { } });
  cv.addEventListener('pointermove', e => { if (!st.arr) return; st.vel = -(e.clientX - px) * .008; st.az += st.vel; px = e.clientX; if (e.pointerType === 'mouse') { st.incMeta = lim(st.incMeta + (e.clientY - py) * .004, -.2, .6); py = e.clientY; } st.toque = performance.now(); pedir(); });
  const soltar = () => { if (st.arr) { st.arr = false; st.toque = performance.now(); cv.classList.remove('agarra'); } }; addEventListener('pointerup', soltar); addEventListener('pointercancel', soltar);
  let vis = false, raf = 0, ta = 0; const pedir = () => { if (vis && !raf && !document.hidden) raf = requestAnimationFrame(marco); };
  function marco(t) {
    raf = 0; const dt = Math.min(.05, ta ? (t - ta) / 1000 : .016); ta = t; if (!obra || !W) return pedir();
    if (!st.arr) { if (Math.abs(st.vel) > .0005) { st.az += st.vel; st.vel *= Math.pow(.03, dt); } if (!quieto && performance.now() - st.toque > 3000) st.az += dt * .3; }
    st.inc += (st.incMeta - st.inc) * Math.min(1, dt * 7);
    if (ab !== abMeta) { ab = quieto ? abMeta : ab < abMeta ? Math.min(abMeta, ab + dt / 1.5) : Math.max(abMeta, ab - dt / 1.5); abrirA(ab); }
    if (pop < 1) { pop = Math.min(1, pop + dt / .42); obra.raiz.scale.y = Math.max(.2, 1 + 2.2 * Math.pow(pop - 1, 3) + 1.2 * Math.pow(pop - 1, 2)); sucio = true; } else if (obra.raiz.scale.y !== 1) { obra.raiz.scale.y = 1; sucio = true; }
    camara(1 - Math.pow(.02, dt)); if (sucio) { ren.shadowMap.needsUpdate = true; sucio = false; } ren.render(E, cam); pedir();
  }
  new ResizeObserver(medir).observe(cont); new IntersectionObserver(e => { vis = e[0].isIntersecting; ta = 0; pedir(); }, { rootMargin: '60px' }).observe(cont); document.addEventListener('visibilitychange', () => { ta = 0; pedir(); });
  poner(cfg, false); medir();
  return { poner, abrir(b) { abMeta = b ? 1 : 0; st.incMeta = 0; pedir(); }, get abierta() { return abMeta === 1; }, st, foto() { ren.shadowMap.needsUpdate = true; ren.render(E, cam); return cv.toDataURL('image/jpeg', .9); } };
}
