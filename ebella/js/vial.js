// Lo que no es vidrio: la serigrafía blanca, la cápsula de aluminio con su tapa de plástico, el tapón de goma y la caja.
import * as T from './vendor/three.module.min.js';
const V = (x, y) => new T.Vector2(x, y);
export const LOGO = 'M52.7 150.4H135.7A41.5 41.5 0 1 0 135.2 158.5M150 45.2V195.7M192.3 110.5a41.5 41.5 0 1 0 .01 0M246.5 150.4H329.5A41.5 41.5 0 1 0 329 158.5M343.5 45.2V195.7M357.5 45.2V195.7M412.7 110.5a41.5 41.5 0 1 0 .01 0M454.4 151.7V195.7';
export async function fuentes() { await Promise.all([['Source', 'source', '300 700'], ['Poiret', 'poiret', '400']].map(async ([n, f, w]) => { if ([...document.fonts].some(x => x.family.replace(/"/g, '') === n)) return document.fonts.load('400 20px ' + n); const q = new FontFace(n, `url(fuentes/${f}.woff2)`, { weight: w }); document.fonts.add(await q.load()); })); await Promise.all([document.fonts.load('400 40px Source'), document.fonts.load('400 40px Poiret')]); }
export const logo = (x, cx, y, ancho, color, grosor = 3.7) => { const k = ancho / 408; x.save(); x.translate(cx - ancho / 2, y); x.scale(k, k); x.translate(-49, -43.5); x.strokeStyle = color; x.lineWidth = grosor; x.stroke(new Path2D(LOGO)); x.restore(); };
// la zona impresa: 1,92 radianes de vidrio, de y = .18 a y = 1.62
export const ZONA = [.96, .18, 1.62];
export function serigrafia(v, A = 1400) {
  const H = Math.round(A * (ZONA[2] - ZONA[1]) / (ZONA[0] * 2 * .52)), c = document.createElement('canvas'); c.width = A; c.height = H; const x = c.getContext('2d'), Y = y => (ZONA[2] - y) / (ZONA[2] - ZONA[1]) * H, u = A / (ZONA[0] * 2 * .52); x.fillStyle = '#000'; x.fillRect(0, 0, A, H); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  logo(x, A / 2, Y(1.6), .78 * u, '#fff', 4.4); x.font = `400 ${.106 * u}px Poiret`; x.lineWidth = u * .0018; x.strokeStyle = '#fff'; x.letterSpacing = '0px'; x.fillText('Natural Cosmetics', A / 2, Y(1.19)); x.strokeText('Natural Cosmetics', A / 2, Y(1.19));
  const L = v.rotulo, t = Math.min(.118, .82 / Math.max(...L.map(s => s.length)) * 1.62); L.forEach((s, i) => { x.font = `400 ${t * u}px Source`; x.fillText(s, A / 2, Y([.7, .76, .835][Math.min(2, L.length - 1)] - i * t)); }); x.font = `400 ${.088 * u}px Source`; x.fillText(v.ml, A / 2, Y(.265));
  const q = new T.CanvasTexture(c); q.anisotropy = 8; q.generateMipmaps = true; q.minFilter = T.LinearMipmapLinearFilter; return q;
}
export function rotulo(tex) { // la tinta, por delante, siempre nítida
  const m = new T.Mesh(new T.CylinderGeometry(.5222, .5222, ZONA[2] - ZONA[1], 72, 1, true, -ZONA[0], ZONA[0] * 2), new T.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: .34, alphaMap: tex, transparent: true, roughness: .6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.position.y = (ZONA[1] + ZONA[2]) / 2; m.renderOrder = 5; return m;
}
const ruido = (f, w = 512, h = 128) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; };
// cápsula de aluminio, tapa blanca con su lengüeta y tapón gris. La tapa gira sobre su bisagra y se lleva todo detrás
export function capsula() {
  const g = new T.Group(), torno = (p, m, n = 96) => { const q = new T.Mesh(new T.LatheGeometry(p.map(a => V(...a)), n), m); q.castShadow = q.receiveShadow = true; return q; };
  const ra = ruido((x, w, h) => { x.fillStyle = '#7a7a7a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const k = Math.random(); x.fillStyle = k > .5 ? `rgba(255,255,255,${.03 + Math.random() * .06})` : `rgba(0,0,0,${.03 + Math.random() * .07})`; x.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 1.5, 3 + Math.random() * 26); } }); ra.repeat.set(3, 1);
  const al = new T.MeshStandardMaterial({ color: '#d3d5d8', metalness: 1, roughness: .62, roughnessMap: ra, bumpMap: ra, bumpScale: .5, side: T.DoubleSide, envMapIntensity: 1.1 }), pl = new T.MeshPhysicalMaterial({ color: '#f4f3f4', roughness: .34, clearcoat: .35, clearcoatRoughness: .3, sheen: .3, sheenColor: new T.Color('#fff') }), go = new T.MeshStandardMaterial({ color: '#5a5a5e', roughness: .85 });
  g.add(torno([[.356, 2.052], [.392, 2.046], [.425, 2.05], [.45, 2.06], [.464, 2.078], [.4695, 2.1], [.4695, 2.13], [.4695, 2.318], [.466, 2.328], [.455, 2.334], [.2, 2.334]], al)); g.add(torno([[.0005, 1.99], [.255, 1.99], [.275, 2.0], [.2895, 2.02], [.2895, 2.26], [.3, 2.275], [.40, 2.275], [.41, 2.3]], go, 64)); g.add(torno([[.0005, 2.327], [.22, 2.327]], go, 48));
  const ta = new T.Group(); ta.position.set(-.5, 2.337, 0); const t1 = torno([[.0005, 2.338], [.47, 2.338], [.492, 2.34], [.505, 2.348], [.5095, 2.36], [.5105, 2.475], [.508, 2.488], [.5, 2.498], [.486, 2.503], [.42, 2.504], [.414, 2.498], [.0005, 2.497]], pl, 128); t1.position.set(.5, -2.337, 0); ta.add(t1);
  const fo = new T.Shape(); fo.absarc(0, 0, .556, -.2, .2, false); fo.lineTo(Math.cos(.24) * .49, Math.sin(.24) * .49); fo.lineTo(Math.cos(.24) * .49, -Math.sin(.24) * .49); const le = new T.Mesh(new T.ExtrudeGeometry(fo, { depth: .034, bevelEnabled: true, bevelSize: .007, bevelThickness: .007, bevelSegments: 3, curveSegments: 20 }).rotateX(-Math.PI / 2).translate(.5, .035, 0), pl); le.castShadow = true; ta.add(le); g.add(ta); g.userData.tapa = ta; return g;
}
export function suelta(o) { o.traverse(q => { if (q.isMesh) { q.geometry.dispose(); for (const m of [].concat(q.material)) { m.map?.dispose(); m.alphaMap?.dispose(); m.dispose(); } } }); }
