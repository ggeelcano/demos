// Portada «De l'horta a casa»: un trozo de huerta → se recolecta → cae en la caja → a la puerta.
import * as THREE from 'three';
import { lienzo, crearCaja, Pila, CAJA, quieto, fino } from './caja3d.js';
import { modelo, azar, MAT, parte, prisma, tubo, bola, hoja, coloca } from './verduras3d.js';

const C = h => new THREE.Color(h); const mz = (a, b, t) => a.clone().lerp(b, Math.max(0, Math.min(1, t)));
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const ru = (x, y, s = 0) => (Math.sin(x * 1.7 + y * 2.3 + s) + Math.sin(y * 3.1 - x * 1.1 + s * 1.7) + Math.sin(x * 4.3 + y * 1.3 + s * 2.3)) / 3;

/* ---------- el trozo de huerta ---------- */
const IW = 9.4, ID = 5.8, PROF = 2.35, PASO = 1.86, VE = .86;
const llano = (x, z) => ss(.3, 1.1, x) * ss(-.35, -.95, z); // zona de la barraca
function altura(x, z) { const h = .25 * Math.cos(x / PASO * Math.PI * 2) + .05 * ru(x * 1.6, z * 1.6) + .03 * ru(x * 6, z * 6, 2); return h * (1 - llano(x, z)) + .1 * llano(x, z); }
function grano() { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'), R = azar(8); x.fillStyle = '#e9e5e0'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 5200; i++) { const r = Math.pow(R(), 3) * 7 + .7, v = R(); x.fillStyle = v > .5 ? `rgba(255,250,240,${.1 + R() * .32})` : `rgba(58,36,18,${.06 + R() * .2})`; const px = R() * 512, py = R() * 512; for (const ox of [0, px > 480 ? -512 : 512]) { x.beginPath(); x.ellipse(px + ox, py, r, r * (.6 + R() * .4), R() * 3, 0, 7); x.fill(); } } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }
function tierra() {
  const nx = fino ? 120 : 84, nz = fino ? 70 : 48, pos = [], col = [], idx = []; const c1 = C('#7a5535'), c2 = C('#4a301d'), c3 = C('#8a8a4a');
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = (i / nx - .5) * IW, z = (j / nz - .5) * ID, y = altura(x, z); pos.push(x, y, z); const ll = llano(x, z); let c = mz(c2, c1, (y + .28) / .5 + .25 * ru(x * 9, z * 9, 4)); c = mz(c, c3, ll * (.35 + .3 * ru(x * 4, z * 4, 1))); col.push(c.r, c.g, c.b); }
  const w = nx + 1; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * w + i; idx.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); }
  const top = new THREE.BufferGeometry(); { const uv = []; for (let k = 0; k < pos.length; k += 3) uv.push(pos[k] / 2.4, pos[k + 2] / 2.4); top.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); } top.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); top.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); top.setIndex(idx); top.computeVertexNormals();
  // costados: el corte de la tierra
  const capas = [[0, '#3a2516'], [.16, '#4d3320'], [.34, '#6f4a2b'], [.58, '#8a5f38'], [.8, '#a0744a'], [1, '#8b6340']].map(([t, h]) => [t, C(h)]);
  const tono = t => { for (let i = 1; i < capas.length; i++) if (t <= capas[i][0]) return mz(capas[i - 1][1], capas[i][1], (t - capas[i - 1][0]) / (capas[i][0] - capas[i - 1][0])); return capas.at(-1)[1]; };
  const sp = [], sc = [], si = [], suv = []; const filas = 18; const caras = [[u => [(u - .5) * IW, ID / 2], IW, 0, 1], [u => [(.5 - u) * IW, -ID / 2], IW, 0, -1], [u => [IW / 2, (.5 - u) * ID], ID, 1, 0], [u => [-IW / 2, (u - .5) * ID], ID, -1, 0]];
  for (const [f, an, ox, oz] of caras) { const n = Math.round(an * (fino ? 11 : 8)), b0 = sp.length / 3; for (let i = 0; i <= n; i++) for (let k = 0; k <= filas; k++) { const u = i / n, [x, z] = f(u), t = k / filas; const yt = altura(x, z), yb = -PROF + .16 * ru(x * 1.4, z * 1.4, 7) + .05 * ru(x * 5, z * 5); const y = yt + (yb - yt) * t; const borde = Math.min(u, 1 - u) * an; const e = (.05 * ru((x + z) * 4, y * 4, 3) + .02 * ru((x + z) * 11, y * 11)) * Math.min(1, borde * 6) * (k ? 1 : 0) - .1 * t * t; sp.push(x + ox * e, y, z + oz * e); suv.push(u * an / 2.4, y / 2.4); const c = mz(tono(Math.min(1, Math.max(0, t + .05 * ru(x * 2 + z * 2, 0, 5)))), C('#2e1d10'), .18 * Math.max(0, ru((x + z) * 8, y * 8, 1))); sc.push(c.r, c.g, c.b); }
    const w2 = filas + 1; for (let i = 0; i < n; i++) for (let k = 0; k < filas; k++) { const a = b0 + i * w2 + k; si.push(a, a + 1, a + w2, a + 1, a + w2 + 1, a + w2); } }
  const lado = new THREE.BufferGeometry(); lado.setAttribute('uv', new THREE.Float32BufferAttribute(suv, 2)); lado.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); lado.setAttribute('color', new THREE.Float32BufferAttribute(sc, 3)); lado.setIndex(si); lado.computeVertexNormals();
  const gr = grano(); const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .97, map: gr, bumpMap: gr, bumpScale: 1.2 }); const g = new THREE.Group(); const t = new THREE.Mesh(top, mat), l = new THREE.Mesh(lado, mat); t.receiveShadow = l.receiveShadow = true; t.castShadow = true; g.add(t, l);
  // piedras y raicillas en el corte
  const R = azar(3), pd = []; for (let i = 0; i < 34; i++) { const frente = i % 2 ? 1 : -1; const lat = i % 5 === 0; const r = .05 + R() * .12; const b = bola(r, C('#b8a58a'), { col2: C('#d4c4a8'), s: 7, h: 5 }); coloca(b, 0, 0, 0, R() * 3, R() * 3, 0, new THREE.Vector3(1.3, .8, 1)); if (lat) b.translate(frente * (IW / 2 - .02), -.8 - R() * 1.2, (R() - .5) * (ID - 1)); else b.translate((R() - .5) * (IW - .8), -.9 - R() * 1.2, frente * (ID / 2 - .04)); pd.push(b); }
  const p = parte(MAT.mate, pd); g.add(new THREE.Mesh(p.g, p.mat));
  // lombriz, que es buena señal
  const lo = parte(MAT.brillo, [tubo([[-.35, 0, 0], [-.15, .1, .05], [.08, -.06, .06], [.3, .06, .02], [.46, 0, -.02]], .045, .035, C('#c9807a'), C('#b06a66'), 8, 22)]); const lom = new THREE.Mesh(lo.g, lo.mat); lom.position.set(-.9, -1.55, ID / 2 + .03); g.add(lom);
  // agua de riego en dos surcos
  const ag = new THREE.MeshPhysicalMaterial({ color: '#8fb9c4', roughness: .06, metalness: .1, transparent: true, opacity: .86, clearcoat: 1 }); for (const x of [-PASO * .5, -PASO * 1.5]) { const a = new THREE.Mesh(new THREE.PlaneGeometry(.78, ID - .04, 4, 30).rotateX(-Math.PI / 2), ag); a.position.set(x, -.13, 0); a.userData.agua = 1; g.add(a); }
  return g;
}
function barraca() {
  const g = [], cal = C('#f6f1e6'), som = C('#e6dfce'); g.push(prisma(1.7, 1, 2.1, cal).translate(0, .5, 0)); g.push(prisma(1.76, .16, 2.16, C('#7fa3b5')).translate(0, .08, 0));
  // cubierta de paja, muy empinada
  const pos = [], col = [], idx = []; const n = 22, m = 12, A = 1.95, an = 1.15, la = 2.46; const R = azar(9);
  for (const s of [-1, 1]) { const b0 = pos.length / 3; for (let j = 0; j <= n; j++) for (let i = 0; i <= m; i++) { const t = i / m, z = (j / n - .5) * la; const cur = Math.sin(t * Math.PI) * .07; const x = s * (an * (1 - t) + cur), y = .82 + A * t; pos.push(x + (R() - .5) * .03, y + (R() - .5) * .03, z + (i === 0 ? (R() - .5) * .05 : 0)); const c = mz(C('#a8874b'), C('#d0b172'), .5 + .5 * Math.sin(j * 5.1 + R() * 2)); c.multiplyScalar(.8 + .25 * t + (Math.floor(t * 5 + R() * .4) % 2 ? .06 : 0)); col.push(c.r, c.g, c.b); } const w = m + 1; for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = b0 + j * w + i; s > 0 ? idx.push(a, a + 1, a + w, a + 1, a + w + 1, a + w) : idx.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); } }
  const te = new THREE.BufferGeometry(); te.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); te.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); te.setIndex(idx); te.computeVertexNormals();
  for (const s of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(-.86, 0); sh.lineTo(.86, 0); sh.lineTo(0, 1.6); sh.closePath(); const x = new THREE.ShapeGeometry(sh); x.deleteAttribute('uv'); const cc = []; for (let i = 0; i < x.attributes.position.count; i++) cc.push(cal.r, cal.g, cal.b); x.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3)); coloca(x, 0, .98, s * 1.05, 0, s < 0 ? Math.PI : 0); g.push(x); }
  g.push(prisma(.5, .78, .05, C('#2f6f7f')).translate(0, .39, 1.06), prisma(.03, .78, .06, C('#235663')).translate(0, .39, 1.065), prisma(.28, .28, .05, C('#2f6f7f')).translate(0, 1.55, 1.06), prisma(.36, .05, .07, som).translate(0, 1.39, 1.07), prisma(.05, .3, .06, C('#5a4326')).translate(0, 2.92, 1.1), prisma(.18, .05, .06, C('#5a4326')).translate(0, 2.96, 1.1), prisma(.12, .12, 2.5, C('#b7955a')).translate(0, 2.74, 0));
  const G = new THREE.Group(); const a = parte(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, side: THREE.DoubleSide }), [...g, te]); const me = new THREE.Mesh(a.g, a.mat); me.castShadow = me.receiveShadow = true; G.add(me); return G;
}
function naranjo() {
  const R = azar(21), v = [], o = []; const G = new THREE.Group(); v.push(tubo([[0, -.1, 0], [.04, .4, .02], [-.03, .85, 0]], .1, .06, C('#6a4c30'), C('#5c4028'), 7, 5));
  for (let i = 0; i < 20; i++) { const a = i * 2.4, ny = 1 - (i + .5) / 10, rr = .46 * Math.sqrt(1 - ny * ny), y = 1.4 + ny * .42; const b = bola(.28, C('#2c5a24'), { col2: C('#5c9440'), s: 12, h: 9 }); const p = b.attributes.position; for (let k = 0; k < p.count; k++) { const f = 1 + .13 * ru(p.getX(k) * 9, p.getY(k) * 9 + p.getZ(k) * 7, i); p.setXYZ(k, p.getX(k) * f, p.getY(k) * f, p.getZ(k) * f); } b.computeVertexNormals(); v.push(b.translate(Math.cos(a) * rr, y, Math.sin(a) * rr)); }
  for (let i = 0; i < 22; i++) { const a = i * 2.39, y = .95 + R() * .95, rr = Math.sqrt(Math.max(.05, .5 - Math.pow((y - 1.4) * 1.05, 2))); o.push(bola(.085, C('#e8720f'), { col2: C('#f59a2c'), s: 9, h: 7 }).translate(Math.cos(a) * rr, y, Math.sin(a) * rr)); }
  for (const x of [parte(MAT.mate, v), parte(MAT.brillo, o)]) { const m = new THREE.Mesh(x.g, x.mat); m.castShadow = true; G.add(m); } return G;
}
/* ---------- la puerta de casa ---------- */
function azulejo() { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#f7f3e8'; x.fillRect(0, 0, 128, 128); x.strokeStyle = '#d8d0bd'; x.lineWidth = 3; x.strokeRect(0, 0, 128, 128); x.translate(64, 64); for (let i = 0; i < 4; i++) { x.rotate(Math.PI / 2); x.fillStyle = '#2f6b9a'; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(26, -16, 44, 0); x.quadraticCurveTo(26, 16, 0, 0); x.fill(); x.fillStyle = '#71ac47'; x.beginPath(); x.arc(46, 46, 13, 0, 7); x.fill(); } x.fillStyle = '#e8a13a'; x.beginPath(); x.arc(0, 0, 10, 0, 7); x.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
function puerta() {
  const G = new THREE.Group(); const mat = (c, r = .85) => new THREE.MeshStandardMaterial({ color: c, roughness: r }); const ca = (w, h, d, x, y, z, m) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); k.position.set(x, y, z); k.castShadow = k.receiveShadow = true; G.add(k); return k; };
  const pared = mat('#f4ecdb', .95), marco = mat('#e2d6bd'), hojaP = mat('#2f6052', .55), hojaC = mat('#3a7262', .5), laton = new THREE.MeshStandardMaterial({ color: '#c9a04a', metalness: .9, roughness: .3 });
  const az = azulejo(); const azm = (u, v) => { const t = az.clone(); t.repeat.set(u, v); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, roughness: .25 }); };
  ca(2.6, 8.4, .5, -3.4, 4.2, -2.35, pared); ca(2.6, 8.4, .5, 3.4, 4.2, -2.35, pared); ca(4.2, 1.5, .5, 0, 7.65, -2.35, pared);
  ca(2.6, 1.7, .04, -3.4, .85, -2.08, azm(4, 2.6)); ca(2.6, 1.7, .04, 3.4, .85, -2.08, azm(4, 2.6));
  ca(.3, 7, .62, -2.0, 3.5, -2.3, marco); ca(.3, 7, .62, 2.0, 3.5, -2.3, marco); ca(4.3, .34, .62, 0, 6.95, -2.3, marco);
  for (const s of [-1, 1]) { ca(1.82, 6.7, .14, s * .93, 3.4, -2.42, hojaP); for (const [y, h] of [[1.3, 1.7], [3.4, 1.7], [5.45, 1.6]]) { ca(1.24, h, .1, s * .93, y, -2.34, hojaC); ca(.94, h - .34, .08, s * .93, y, -2.28, hojaP); } }
  ca(4, 6.9, .1, 0, 3.45, -2.56, mat('#234a40'));
  const pomo = new THREE.Mesh(new THREE.SphereGeometry(.13, 18, 14), laton); pomo.position.set(.24, 3.3, -2.22); G.add(pomo); const ald = new THREE.Mesh(new THREE.TorusGeometry(.2, .045, 10, 26), laton); ald.position.set(-.5, 4.5, -2.16); G.add(ald);
  ca(10.4, .22, 6.6, 0, -.13, .6, new THREE.MeshStandardMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#b5714b'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = ['#b9744d', '#ad6944', '#c07d55', '#b06e49'][(i * 3 + j * 5) % 4]; x.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2); return t; })(), roughness: .9 }));
  ca(6.2, .06, 4.2, 0, .01, .6, mat('#9a7a4c', 1)); ca(5.8, .062, 3.8, 0, .012, .6, mat('#b08d58', 1));
  // macetas con romero
  for (const s of [-1, 1]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(.55, .4, .85, 24), mat('#b5633c', .8)); t.position.set(s * 4, .42, -.6); t.castShadow = true; G.add(t); const ro = modelo(s > 0 ? 'romero' : 'hierba', 2).grupo; ro.position.set(s * 4, 1.5, -.6); ro.scale.setScalar(1.25); G.add(ro); }
  return G;
}

/* ---------- qué hay plantado ---------- */
const f = ID / 2; // plano del corte
const X = i => (i - 2) * PASO;
// [modelo, x, z, modo, rotZ]   modo 'p' plantada, 'c' enterrada en el corte (y fija)
const COSECHA = [
  ['zanahoriaPlanta', X(0) - .28, f - .03, 'p'], ['zanahoriaPlanta', X(0) + .34, f - .06, 'p'], ['zanahoriaPlanta', X(0) - .2, 1.7, 'p'], ['zanahoriaPlanta', X(0) + .25, 1.05, 'p'],
  ['boniato', X(1) - .42, f - .02, 'c', -.78, .5], ['boniato', X(1) + .3, f - .02, 'c', -.98, -.7], ['boniato', X(1) - .1, f - .04, 'c', -1.5, 1.2],
  ['remolacha', X(2) - .42, f - .02, 'p'], ['remolacha', X(2) + .42, f - .05, 'p'], ['remolacha', X(2), 1.75, 'p'],
  ['cebolla', X(4) - .5, f - .05, 'p'], ['cebolla', X(4) + .12, f - .02, 'p'], ['cebolla', X(4) - .25, 2.1, 'p'], ['cebolla', X(4) + .42, 1.95, 'p'],
  ['cebollaTierna', X(4) - .2, 1.1, 'p'], ['espinaca', X(2), .75, 'p'], ['lechugaRomana', X(1), 1.85, 'p'], ['colRizada', X(3), 1.65, 'p'],
];
const RESTO = [
  ['zanahoriaPlanta', X(0) - .2, .2, 'p'], ['zanahoriaPlanta', X(0) + .25, -.6, 'p'], ['zanahoriaPlanta', X(0) - .2, -1.4, 'p'], ['zanahoriaPlanta', X(0) + .2, -f + .05, 'p'], ['zanahoriaPlanta', X(0) - .4, -f + .04, 'p'],
  ['lechugaRoble', X(1), .55, 'p'], ['lechugaRomana', X(1), -.75, 'p'], ['lechugaRoble', X(1), -2.0, 'p'],
  ['espinaca', X(2) - .1, -.25, 'p'], ['acelga', X(2), -1.3, 'p'], ['acelgaRoja', X(2) - .2, -2.3, 'p'], ['remolacha', X(2) - .5, -f + .04, 'p'],
  ['colRizada', X(3), .15, 'p'], ['cebollaTierna', X(4) + .2, .3, 'p'],
];
const ORDEN = ['boniato', 'cebolla', 'remolacha', 'zanahoriaPlanta', 'cebollaTierna', 'espinaca', 'colRizada', 'lechugaRomana'];
export const ETIQUETAS = [ // id del producto, dónde se engancha, y hacia dónde sale
  { id: 1410, p: [X(0) + .34, -.55, f + .1], d: 'b' }, { id: 1319, p: [X(1) + .3, -1.0, f + .1], d: 'b' }, { id: 1405, p: [X(2) + .42, -.1, f + .2], d: 'b' }, { id: 1345, p: [X(4) + .12, 0, f + .2], d: 'b' },
  { id: 1384, p: [X(1), 1.25, 1.85], d: 'a' }, { id: 1363, p: [X(3), .95, 1.65], d: 'a' }, { id: 1347, p: [X(4) - .2, 1.6, 1.1], d: 'a' },
];

export function crearPortada(cont, { base = '', estrecho = () => innerWidth < 900 } = {}) {
  const L = lienzo(cont, { fov: 24, yaw: -.5 }); const { mesa, vista, est } = L;
  const isla = new THREE.Group(); mesa.add(isla); const suelo = tierra(); isla.add(suelo);
  const bar = barraca(); bar.position.set(2.95, .08, -1.62); bar.scale.setScalar(.96); bar.rotation.y = -.12; isla.add(bar); const nar = naranjo(); nar.position.set(1.28, .05, -2.0); isla.add(nar); const nar2 = naranjo(); nar2.position.set(4.25, .05, -2.35); nar2.scale.setScalar(.75); nar2.rotation.y = 2; isla.add(nar2);
  const plantar = ([clave, x, z, modo, y, rz], i, padre) => { const m = modelo(clave, 1 + i % 3); const G = new THREE.Group(); G.add(m.grupo); G.scale.setScalar(VE); if (modo === 'c') { G.position.set(x, y, z); G.rotation.set(0, i, rz); } else { const hunde = { cebolla: .12, zanahoriaPlanta: -.1, remolacha: -.12, lechugaRomana: 0, lechugaRoble: 0, colRizada: 0, cebollaTierna: -.35 }[clave] ?? 0; const cor = { cebolla: -.05 }[clave] ?? m.corona; G.position.set(x, altura(x, z) - cor * VE - hunde * VE, z); G.rotation.set(.06 * Math.sin(i * 3), i * 1.9, .06 * Math.cos(i * 5)); } padre.add(G); return G; };
  RESTO.forEach((p, i) => plantar(p, i + 3, isla));
  const caja = new THREE.Group(); caja.scale.setScalar(VE); mesa.add(caja); caja.add(crearCaja(base));
  // dónde acaba cada cosa dentro de la caja: se calcula con la física antes de empezar
  const pila = new Pila(); const items = COSECHA.map((p, i) => ({ clave: p[0], o: plantar(p, i, mesa) }));
  for (let i = 0; i < 5; i++) { const m = modelo('patata', 1 + i % 3), G = new THREE.Group(); G.add(m.grupo); G.scale.setScalar(VE); G.position.set(-9 - i * .6, 5 + (i % 2), 1 + i * .4); mesa.add(G); items.push({ clave: 'patata', o: G, lejos: 1 }); }
  items.sort((a, b) => (a.lejos ? -1 : ORDEN.indexOf(a.clave)) - (b.lejos ? -1 : ORDEN.indexOf(b.clave))); items.forEach((it, i) => pila.poner(it.clave, i, 1)); pila.simular(8);
  const dy = { zanahoriaPlanta: .4, cebollaTierna: .25, remolacha: .55 };
  items.forEach((it, i) => { const b = pila.b[i]; it.q1 = b.o.quaternion.clone(); it.p1 = b.o.position.clone().addScaledVector(new THREE.Vector3(0, 1, 0).applyQuaternion(it.q1), -(dy[it.clave] || 0)); it.p0 = it.o.position.clone(); it.q0 = it.o.quaternion.clone(); it.t = 1.12 + i / items.length * .5; });
  const pu = puerta(); mesa.add(pu);
  // sombra suave en el suelo para la caja y la isla
  const sc = document.createElement('canvas'); sc.width = sc.height = 256; { const x = sc.getContext('2d'), g = x.createRadialGradient(128, 128, 10, 128, 128, 128); g.addColorStop(0, 'rgba(40,30,15,.5)'); g.addColorStop(.55, 'rgba(40,30,15,.2)'); g.addColorStop(1, 'rgba(40,30,15,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); }
  const som = new THREE.Mesh(new THREE.PlaneGeometry(14, 9.5).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false })); mesa.add(som);

  const VISTAS = [ // x, y, z, ancho, alto, inclinación
    [0, -.15, 0, 11.4, 7.4, .4], [0, -.25, 2.2, 10.2, 5.6, .2], [0, .75, 0, 6.5, 4.6, .6], [0, 2.6, -.3, 10.4, 8.6, .22]];
  let s = 0, sm = 0; const tmp = new THREE.Vector3(), pos = new THREE.Vector3(); const alPaso = [];
  L.alFrame.push((dt, t) => {
    sm += (s - sm) * Math.min(1, dt * 6); if (Math.abs(s - sm) < .0005) sm = s; const i = Math.min(2, Math.floor(sm)), k = ss(.08, .92, sm - i);
    const a = VISTAS[i], b = VISTAS[i + 1], m = j => a[j] + (b[j] - a[j]) * k; vista.x = m(0); vista.y = m(1); vista.z = m(2); vista.ancho = m(3); vista.alto = m(4); vista.inc = m(5);
    // giro: suelto en la huerta y en la caja; de frente cuando hay que leer rótulos o ver la puerta
    if (sm < .3) { est.meta = null; est.girar = 1; } else if (sm < 1.75) { est.meta = 0; est.balanceo = .07; } else if (sm < 2.35) { est.meta = null; est.girar = 1; } else { est.meta = -.32; est.balanceo = .14; }
    const hund = ss(1.62, 1.98, sm); isla.position.y = -hund * 11 + (sm < 1 ? Math.sin(t * .8) * .05 * (1 - ss(.3, .9, sm)) : 0); isla.visible = hund < .995;
    const baja = ss(1.0, 1.22, sm); caja.position.set(0, 10 * (1 - baja) + 2.15 * baja * (1 - ss(1.62, 2, sm)), .6 * (1 - ss(1.62, 2, sm)) + .55 * ss(2.2, 2.9, sm)); caja.visible = sm > .98;
    const ll = ss(2.2, 2.85, sm); pu.position.y = -12 * (1 - ll); pu.visible = sm > 2.15; caja.position.y += .05 * ll + Math.sin(Math.PI * ss(2.2, 2.9, sm)) * .9;
    for (const it of items) {
      const e = ss(0, .26, sm - it.t), bote = caja.position; it.o.visible = !it.lejos || sm > 1.05;
      if (e <= 0) { it.o.position.copy(it.p0); it.o.position.y += isla.position.y * (it.lejos ? 0 : 1); it.o.quaternion.copy(it.q0); continue; }
      tmp.copy(it.p1).multiplyScalar(VE).add(bote); pos.lerpVectors(it.p0, tmp, e); pos.y += Math.sin(Math.PI * e) * 2.2; it.o.position.copy(pos); it.o.quaternion.slerpQuaternions(it.q0, it.q1, e);
    }
    som.position.y = sm < 1.6 ? -PROF - .35 : -.03; som.material.opacity = (sm < 1.6 ? 1 - ss(1.4, 1.6, sm) : ss(1.8, 2, sm) * (1 - ss(2.2, 2.5, sm))) * .9; som.scale.setScalar(sm < 1.6 ? 1 : .62);
    for (const f of alPaso) f(sm, t);
  });
  L.util = (W, H) => estrecho() ? { w: W, h: H * .56, dx: 0, dy: -H * .215 } : { w: W * .58, h: H * .88, dx: W * .2, dy: H * .01 };
  return Object.assign(L, { ir(x) { s = x; }, alPaso, isla, get s() { return sm; }, saltar(x) { s = sm = x; } });
}
