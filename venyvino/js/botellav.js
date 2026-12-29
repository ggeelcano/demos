// La botella: vidrio y vino trazados rayo a rayo, etiqueta de papel con tinta en relieve y cápsula de estaño satinada.
import { T, Q, vidrio, materia, radioQ } from './vidrio.js';
import { frontal, trasera, azar } from './etiquetas.js';
import { relieve } from './cosas.js';
const lz = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };
export const CUERPO = { bordelesa: { q: 'bor', R: .375, etq: [.62, 1.6], cap: 2.36 }, borgona: { q: 'bgo', R: .41, etq: [.42, 1.32], cap: 2.4 }, espumoso: { q: 'esp', R: .44, etq: [.42, 1.28], cap: 1.98 } };
// absorción por unidad (10 cm) del vidrio y de lo que lleva dentro
const VID = { tinto: [38, 27, 74], blanco: [3.9, 2.6, 9.6], rosado: [1., .6, 1.1], espumoso: [42, 26, 82], vermut: [9, 24, 62] }, LIQ = { tinto: [3.2, 31, 23], blanco: [.1, .28, 1.25], rosado: [.16, 1.5, 1.2], espumoso: [.1, .24, 1.2], vermut: [2.4, 9, 24] };

const tex = (c, a = 8) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = a; return t; };
// cápsula: estaño mate con el emblema, un filo y las arruguitas de cuando la calan
function capsula(v, logo) {
  const W = 1024, H = 512, [c, x] = lz(W, H), [n, y] = lz(W, H), R = azar(v.sem + 31); x.fillStyle = v.cap; x.fillRect(0, 0, W, H); for (let i = 0; i < 700; i++) { x.fillStyle = R() > .5 ? 'rgba(255,255,255,.018)' : 'rgba(0,0,0,.03)'; x.fillRect(R() * W, 0, 1 + R() * 3, H); }
  const k = new T.Color(v.cap), cl = .3 * k.r + .59 * k.g + .11 * k.b > .22, tin = cl ? 'rgba(40,30,24,.78)' : '#e2cd94'; x.fillStyle = tin; x.fillRect(0, H - 46, W, 5); x.fillRect(0, H - 34, W, 2);
  if (logo) { const e = 132, hh = e * logo.height / logo.width, [q, z] = lz(e, Math.round(hh)); z.drawImage(logo, 0, 0, e, hh); z.globalCompositeOperation = 'source-in'; z.fillStyle = tin; z.fillRect(0, 0, e, hh); x.drawImage(q, 0, 0, e, hh * .72, W / 2 - e / 2, H * .5, e, hh * .72); x.drawImage(q, 0, 0, e, hh * .72, -e / 2, H * .5, e, hh * .72); x.drawImage(q, 0, 0, e, hh * .72, W - e / 2, H * .5, e, hh * .72); }
  y.fillStyle = '#808080'; y.fillRect(0, 0, W, H); y.filter = 'blur(3px)'; for (let i = 0; i < 26; i++) { const X = R() * W, l = 40 + R() * 150; y.strokeStyle = R() > .5 ? 'rgba(255,255,255,.2)' : 'rgba(0,0,0,.22)'; y.lineWidth = 2 + R() * 5; y.beginPath(); y.moveTo(X, H + 6); y.quadraticCurveTo(X + (R() - .5) * 26, H - l * .5, X + (R() - .5) * 34, H - l); y.stroke(); } y.filter = 'none'; for (let i = 0; i < 2600; i++) { y.fillStyle = R() > .5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.035)'; y.fillRect(R() * W, R() * H, 1 + R() * 2, 2 + R() * 22); }
  const b = new T.CanvasTexture(n); b.anisotropy = 8; return [tex(c), b];
}
const V = (x, y) => new T.Vector2(x, y);
export function cuerpo(v, comun, abrible) { // solo el vidrio con su vino
  const f = CUERPO[v.forma], P = ['O', 'PO', 'I', 'PI'].map(k => Q[f.q + k]), O = P[0], pts = []; for (let k = 0; k <= 170; k++) { const y = .002 + 2.6 * (k < 40 ? k / 40 * .06 : .06 + (k - 40) / 130 * .94); pts.push(V(radioQ(O, y), y)); } for (const [r, y] of [[.1465, 2.8], [.1465, 2.855], [.156, 2.862], [.163, 2.876], [.166, 2.9], [.163, 2.924], [.156, 2.936], [.15, 2.944], [.149, 2.965], [.146, 2.984], [.138, 2.996], [.124, 3], [.111, 2.996], [.102, 2.985], [.098, 2.965], [.096, 2.6]]) pts.push(V(r, y));
  const u = vidrio(comun, P, { uSg: VID[v.tipo], uSl: LIQ[v.tipo], uPl: [0, 1, 0, 2.42], uCap: f.cap, uCa2: abrible ? 2.856 : 9, uPap: [.3, .275, .225], uYt: 2.62, uY0: .002, uOnd: .02, uLA: 1.6, uNP: ['tinto', 'espumoso', 'vermut'].includes(v.tipo) ? 6 : 13 });
  const m = new T.Mesh(new T.LatheGeometry(pts, 128), materia(u)); m.userData.u = u; return m;
}
export function visteVidrio(v, logo, comun, { abrible = false } = {}) {
  const f = CUERPO[v.forma], g = new T.Group(), O = Q[f.q + 'O'], b = cuerpo(v, comun, abrible), u = b.userData.u; g.add(b); g.userData = { cuerpo: b, u, f, alto: 3 };
  const pap = (cv, ancho, y0, y1, giro, U) => { const th = ancho / f.R, geo = new T.CylinderGeometry(f.R + .0025, f.R + .0025, y1 - y0, 64, 1, true, giro - th / 2, th), [nm, rm] = relieve(cv, v.papel), t = tex(cv), m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: t, normalMap: nm, normalScale: new T.Vector2(.55, .55), roughnessMap: rm, roughness: 1, metalness: 0 })); m.position.y = (y0 + y1) / 2; m.castShadow = m.receiveShadow = true; g.add(m); U.set(giro, th / 2, y0, y1); return m; };
  const alto = f.etq[1] - f.etq[0]; g.userData.frente = pap(frontal(v, logo), alto * .8667, f.etq[0], f.etq[1], 0, u.uE1.value); pap(trasera(v, logo), alto * .62, f.etq[0] + .1, f.etq[0] + .1 + alto * .7, Math.PI, u.uE2.value);
  const [ct, cb] = capsula(v, logo), mc = new T.MeshStandardMaterial({ map: ct, bumpMap: cb, bumpScale: 1.2, metalness: .62, roughness: .4, envMapIntensity: 1.15 }), e = .0062, corte = abrible ? 2.862 : 9, s = [];
  const y0 = f.cap; s.push(V(radioQ(O, y0) + .0008, y0 - .0006), V(radioQ(O, y0) + e, y0)); const cum = v.forma === 'espumoso'; for (let y = y0 + .02; y < 2.84; y += .025) s.push(V(radioQ(O, y) + e, y));
  const lab = [[.153, 2.85], [.164, 2.862], [.1695, 2.878], [.1725, 2.9], [.1695, 2.924], [.163, 2.938], [.1565, 2.948], [.155, 2.968], [.152, 2.988], [.143, 3.002], [.128, 3.0065]].map(a => V(...a));
  if (cum) { while (s.at(-1).y > 2.78) s.pop(); s.push(...[[.165, 2.82], [.186, 2.88], [.18, 2.95], [.176, 2.985], [.188, 3.03], [.197, 3.09], [.19, 3.15], [.165, 3.19], [.12, 3.206], [.0005, 3.21]].map(a => V(...a))); g.userData.alto = 3.21; }
  const cuerpoCap = cum ? s : abrible ? [...s, V(.1535, 2.856), V(.148, 2.858)] : [...s, ...lab, V(.0005, 3.007)]; const mk = (p, mat) => { const G = new T.LatheGeometry(p, 96, -Math.PI, Math.PI * 2), P = G.attributes.position, U = G.attributes.uv; for (let i = 0; i < U.count; i++) U.setY(i, 1 - Math.min(1, Math.max(0, (3.01 - P.getY(i)) / (3.01 - y0)))); const m = new T.Mesh(G, mat); m.castShadow = m.receiveShadow = true; return m; }; g.add(mk(cuerpoCap, mc));
  if (abrible) { const t = new T.Group(), m = mk([V(.0005, 2.999), V(.125, 2.998), V(.146, 2.986), V(.1535, 2.93), V(.166, 2.9), V(.1635, 2.878), V(.152, 2.86), V(.1545, 2.858), ...lab.slice(1), V(.0005, 3.007)], mc); m.position.y = -2.93; t.add(m); t.position.y = 2.93; g.add(t); g.userData.tapa = t; }
  return g;
}
// pone al día lo que el sombreador necesita cuando la botella se mueve; el vino queda siempre horizontal
const M3 = new T.Matrix4(), v3 = new T.Vector3();
export function alDia(g, cam, nivel) { const { cuerpo: b, u } = g.userData; b.updateWorldMatrix(true, false); u.uM.value.copy(b.matrixWorld); M3.copy(b.matrixWorld).invert(); u.uCL.value.copy(cam.position).applyMatrix4(M3); const e = b.matrixWorld.elements, s = Math.hypot(e[0], e[1], e[2]); v3.set(e[1] / s, e[5] / s, e[9] / s); u.uPl.value.set(v3.x, v3.y, v3.z, (nivel - e[13]) / s); }
