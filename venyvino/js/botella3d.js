// Botella y copa a tamaño real (1 unidad = 10 cm). El vidrio y el vino se tiñen según lo que la luz atraviesa.
import * as T from './vendor/three.module.min.js';
import { frontal, trasera, colgante, azar } from './etiquetas.js';
export const lienzo2d = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const V = (x, y) => new T.Vector2(x, y);
const curva = (f, n = 14) => { const p = new T.Path(); f(p); const q = p.getPoints(n), o = []; for (const v of q) if (!o.length || o.at(-1).distanceTo(v) > .0008) o.push(v); return o; };
const boca = p => { p.lineTo(.146, 2.855); p.lineTo(.158, 2.865); p.quadraticCurveTo(.167, 2.9, .158, 2.935); p.lineTo(.149, 2.942); p.lineTo(.149, 2.975); p.quadraticCurveTo(.148, 3, .125, 3); p.quadraticCurveTo(.1, 3, .098, 2.975); p.lineTo(.096, 2.4); };
const pie = (p, R) => { p.moveTo(.0005, .2); p.quadraticCurveTo(.2, .19, R - .1, .03); p.quadraticCurveTo(R - .07, 0, R - .045, .004); p.quadraticCurveTo(R - .004, .014, R, .075); };
export const FORMAS = {
  bordelesa: { R: .375, cuello: 2.44, etq: [.62, 1.6], cap: 2.36, p: curva(p => { pie(p, .375); p.lineTo(.375, 1.8); p.bezierCurveTo(.375, 2.04, .2, 2.1, .158, 2.34); p.quadraticCurveTo(.146, 2.44, .146, 2.6); boca(p); }) },
  borgona: { R: .41, cuello: 2.5, etq: [.42, 1.32], cap: 2.4, p: curva(p => { pie(p, .41); p.lineTo(.41, 1.38); p.bezierCurveTo(.41, 1.78, .2, 1.95, .163, 2.36); p.quadraticCurveTo(.148, 2.5, .146, 2.62); boca(p); }) },
  espumoso: { R: .44, cuello: 2.4, etq: [.42, 1.28], cap: 1.98, p: curva(p => { pie(p, .44); p.lineTo(.44, 1.3); p.bezierCurveTo(.44, 1.75, .23, 1.9, .168, 2.36); p.quadraticCurveTo(.15, 2.5, .15, 2.62); boca(p); }) },
};
const radioEn = (P, y) => { for (let i = P.length - 1; i > 0; i--) { const a = P[i - 1], b = P[i]; if (a.y <= y && b.y >= y && a.x > .11) return a.x + (b.x - a.x) * (y - a.y) / Math.max(1e-5, b.y - a.y); } return .15; };
const torno = (p, n = 72) => new T.LatheGeometry(p, n);

// Vidrio o líquido: el grosor es la cuerda que recorre el rayo dentro del cilindro
export function medio({ color, dist, grosor, ior = 1.34, rug = .02, env = 1, esp = 1, casco = 0 }) {
  const m = new T.MeshPhysicalMaterial({ color: '#fff', transmission: 1, roughness: rug, ior, thickness: grosor, attenuationColor: new T.Color(color), attenuationDistance: dist, envMapIntensity: env, specularIntensity: esp });
  m.customProgramCacheKey = () => 'medio' + casco;
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <transmission_fragment>', T.ShaderChunk.transmission_fragment.replace('material.thickness = thickness;', 'material.thickness = thickness * mix(.16, 1., pow(clamp(dot(normalize(normal), normalize(vViewPosition)), 0., 1.), .8)) + ' + casco.toFixed(3) + ' / (abs(dot(normalize(normal), normalize(vViewPosition))) + .16);')); };
  return m;
}
export function reflejo(env = 1, rug = .015) { return new T.MeshPhysicalMaterial({ color: '#000', roughness: rug, metalness: 0, ior: 1.52, transparent: true, blending: T.AdditiveBlending, depthWrite: false, envMapIntensity: env }); }
const VIDRIO = { tinto: ['#2c3a14', .16], blanco: ['#b3ab6c', .72], rosado: ['#eca699', .8], espumoso: ['#3d5220', .22], vermut: ['#5a1408', .22] };

function corcho() {
  const [c, x] = lienzo2d(512, 256), R = azar(19); x.fillStyle = '#cfa678'; x.fillRect(0, 0, 512, 256); for (let i = 0; i < 1500; i++) { x.fillStyle = ['rgba(120,76,36,.22)', 'rgba(255,232,196,.2)', 'rgba(70,40,16,.35)'][i % 7 ? i % 2 : 2]; x.beginPath(); x.ellipse(R() * 512, R() * 256, .6 + R() * 5, .5 + R() * 1.8, R() * 3, 0, 7); x.fill(); }
  x.fillStyle = 'rgba(70,24,20,.8)'; x.font = '500 40px Bodoni'; x.save(); x.translate(150, 210); x.rotate(-Math.PI / 2); x.fillText('Ven y Vino', 0, 0); x.restore(); const g = x.createLinearGradient(0, 256, 0, 205); g.addColorStop(0, 'rgba(96,12,34,.95)'); g.addColorStop(1, 'rgba(96,12,34,0)'); x.fillStyle = g; x.fillRect(0, 205, 512, 51);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
export function botella(v, logo, { cuelga = false, abrible = false, aniso = 8 } = {}) {
  const f = FORMAS[v.forma], g = new T.Group(), P = f.p, [col, dist] = VIDRIO[v.tipo], add = (geo, mat, y = 0, sombra = true) => { const m = new T.Mesh(geo, mat); m.position.y = y; m.castShadow = sombra; g.add(m); return m; };
  const claro = v.tipo === 'blanco' || v.tipo === 'rosado'; add(torno(P, 96), medio({ color: col, dist, grosor: f.R * 2, rug: .04, env: 1.15, esp: claro ? 0 : 1, ior: claro ? 1.03 : 1.34, casco: v.tipo === 'blanco' ? .2 : claro ? .17 : 0 })); if (claro) { const br = add(torno(P, 96), reflejo(.5, .04), 0, false); br.scale.set(1.0015, 1, 1.0015); br.renderOrder = 2; }
  // papel
  const pap = (lz, ancho, y0, y1, giro) => { const th = ancho / f.R, geo = new T.CylinderGeometry(f.R + .004, f.R + .004, y1 - y0, 48, 1, true, giro - th / 2, th), t = new T.CanvasTexture(lz); t.colorSpace = T.SRGBColorSpace; t.anisotropy = aniso; t.generateMipmaps = true;
    const m = add(geo, new T.MeshStandardMaterial({ map: t, roughness: .78, envMapIntensity: .75 }), (y0 + y1) / 2); m.receiveShadow = true; const d = new T.Mesh(geo, new T.MeshStandardMaterial({ color: '#cfc8ba', roughness: 1, side: T.BackSide })); d.position.y = m.position.y; d.scale.set(.988, 1, .988); g.add(d); return m; };
  const alto = f.etq[1] - f.etq[0]; g.userData.frente = pap(frontal(v, logo), alto * .8667, f.etq[0], f.etq[1], 0); pap(trasera(v, logo), alto * .62, f.etq[0] + .1, f.etq[0] + .1 + alto * .7, Math.PI);
  // cápsula: faldón y tapa por separado, para poder abrirla
  const mc = new T.MeshPhysicalMaterial({ color: v.cap, metalness: .55, roughness: .36, clearcoat: .5, clearcoatRoughness: .3, envMapIntensity: 1.1 }), corte = abrible ? 2.86 : 3.1, q = P.filter(a => a.x > .12 && a.y >= f.cap).map(a => V(a.x + .0065, a.y)); q.unshift(V(radioEn(P, f.cap) + .001, f.cap - .001), V(radioEn(P, f.cap) + .0065, f.cap));
  const falda = q.filter(a => a.y <= corte); if (abrible) falda.push(V(falda.at(-1).x - .012, falda.at(-1).y + .002)); else falda.push(V(.1, 3.0075), V(.0005, 3.0085));
  if (v.forma === 'espumoso') { const s = falda.filter(a => a.y < 2.8); s.push(V(.17, 2.84), V(.185, 2.9), V(.176, 2.97), V(.186, 3.03), V(.196, 3.1), V(.18, 3.17), V(.12, 3.205), V(.0005, 3.21)); add(torno(s, 72), mc); g.userData.alto = 3.21; } else add(torno(falda, 72), mc);
  const aro = new T.MeshStandardMaterial({ color: '#d9c48a', metalness: .9, roughness: .3 }); if (v.forma !== 'espumoso') add(new T.CylinderGeometry(radioEn(P, f.cap + .07) + .0085, radioEn(P, f.cap + .05) + .0085, .014, 64, 1, true), aro, f.cap + .06);
  if (abrible) {
    const tapa = new T.Group(), s = q.filter(a => a.y > corte && a.x > .13); s.unshift(V(.168, corte)); s.push(V(.125, 3.007), V(.0005, 3.008)); const mt = mc.clone(); mt.side = T.DoubleSide; const m = new T.Mesh(torno(s, 64), mt); m.castShadow = true; m.position.y = -2.93; tapa.add(m); tapa.position.y = 2.93; g.add(tapa); g.userData.tapa = tapa;
    const k = new T.Group(), tx = corcho(), mk = new T.MeshStandardMaterial({ map: tx, roughness: .9 }), top = new T.MeshStandardMaterial({ color: '#c39a6b', roughness: .95 }), bajo = new T.MeshStandardMaterial({ color: '#5e1024', roughness: .8 }); const c = new T.Mesh(new T.CylinderGeometry(.094, .094, .44, 40, 1), [mk, top, bajo]); c.castShadow = true; c.position.y = -.22; k.add(c); k.position.y = 2.985; g.add(k); g.userData.corcho = k;
  }
  if (cuelga) { // etiqueta de estraza con el precio
    const tag = new T.Group(), t = new T.CanvasTexture(colgante(v, v.precio)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = aniso; const m = new T.Mesh(new T.PlaneGeometry(.36, .64, 1, 8), new T.MeshStandardMaterial({ map: t, roughness: .95, side: T.DoubleSide, alphaTest: .5 })); const po = m.geometry.attributes.position; for (let i = 0; i < po.count; i++) po.setZ(i, Math.pow((.32 - po.getY(i)) / .64, 2) * .05); m.geometry.computeVertexNormals(); m.position.y = -.27; m.castShadow = true; tag.add(m);
    const cu = new T.MeshStandardMaterial({ color: '#b89766', roughness: 1 }), y0 = 2.3, r0 = radioEn(P, y0) + .012, an = new T.Mesh(new T.TorusGeometry(r0, .0065, 8, 48), cu); an.rotation.x = Math.PI / 2; an.position.y = y0; an.castShadow = true;
    const h1 = new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(-.03, y0, r0), new T.Vector3(0, y0 - .08, r0 + .05), new T.Vector3(0, y0 - .13, r0 + .058)), 10, .0055, 6), cu), h2 = h1.clone(); h2.scale.x = -1; const todo = new T.Group(); tag.position.set(0, y0 - .1, r0 + .06); tag.rotation.x = -.42; todo.add(an, h1, h2, tag); todo.rotation.y = .42; g.add(todo); g.userData.tag = todo;
  }
  g.userData.forma = f; g.userData.alto ??= 3; return g;
}
export function suelta(g) { g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); for (const m of [].concat(o.material)) { m.map?.dispose(); m.dispose(); } } }); }

// Copa: pie, tallo y cáliz de 22 cm
const PC = curva(p => { p.moveTo(.0005, 0); p.lineTo(.36, 0); p.quadraticCurveTo(.372, .006, .36, .014); p.bezierCurveTo(.2, .035, .06, .05, .042, .16); p.bezierCurveTo(.03, .4, .032, .7, .04, .84); p.quadraticCurveTo(.05, .9, .075, .915); }, 18);
const CAL = curva(p => { p.moveTo(.0005, .905); p.bezierCurveTo(.2, .9, .46, 1.08, .462, 1.42); p.bezierCurveTo(.464, 1.72, .36, 1.95, .335, 2.2); }, 40);
export const dentro = y => { for (let i = 1; i < CAL.length; i++) if (CAL[i].y >= y && CAL[i].y > CAL[i - 1].y) { const a = CAL[i - 1], b = CAL[i]; return Math.max(.001, a.x + (b.x - a.x) * (y - a.y) / (b.y - a.y) - .013); } return .32; };
export const FONDO = .925;
export function copa(env = 1) {
  const g = new T.Group(); const tallo = new T.Mesh(torno(PC, 72), medio({ color: '#f4f8f6', dist: 8, grosor: .05, ior: 1.42, rug: .0, env: env * 1.25 })); tallo.castShadow = true; g.add(tallo);
  const cal = torno(CAL, 96), at = new T.Mesh(cal, reflejo(env * .55)); at.material.side = T.BackSide; at.renderOrder = 4; const de = new T.Mesh(cal, reflejo(env)); de.renderOrder = 7; g.add(at, de);
  const canto = new T.Mesh(cal, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.FrontSide, vertexShader: 'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec3 n,v;void main(){float k=pow(1.-abs(dot(normalize(n),normalize(v))),3.2);gl_FragColor=vec4(vec3(.055,.045,.04),k*.62);}' })); canto.renderOrder = 6; g.add(canto);
  const aro = new T.Mesh(new T.TorusGeometry(.335, .0052, 10, 96), new T.MeshPhysicalMaterial({ color: '#dfe6e4', roughness: .05, metalness: .1, envMapIntensity: env * 1.5, transparent: true, opacity: .62 })); aro.rotation.x = Math.PI / 2; aro.position.y = 2.2; aro.renderOrder = 8; g.add(aro); return g;
}
export const VINO3D = { tinto: ['#a30f33', .3], blanco: ['#f3d56a', 1.2], rosado: ['#f58a86', 1.1], espumoso: ['#ecd27a', 1.4], vermut: ['#8c2408', .3] };
export function vino(tipo) { // el líquido de la copa: se rehace según el nivel
  const N = 34, M = 72, g = new T.Group(), geo = new T.LatheGeometry(Array.from({ length: N }, (_, i) => V(.01 + i * .001, i * .01)), M), pos = geo.attributes.position, nor = geo.attributes.normal, mat = medio({ color: '#fff', dist: 1, grosor: .84, ior: 1.33, rug: .0, env: .5 }), cuerpo = new T.Mesh(geo, mat); cuerpo.castShadow = true; cuerpo.frustumCulled = false; g.add(cuerpo);
  const ms = medio({ color: '#fff', dist: 1, grosor: .55, ior: 1.33, rug: .02, env: .5 }), uo = { value: 0 }, ut = { value: 0 }, base = ms.onBeforeCompile; ms.customProgramCacheKey = () => 'superficie'; ms.onBeforeCompile = s => { base(s); s.uniforms.uo = uo; s.uniforms.ut = ut; s.vertexShader = 'varying vec2 vq;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vq=position.xz*vec2(2.4,-2.4);'); s.fragmentShader = 'varying vec2 vq;uniform float uo,ut;\n' + s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n {vec2 c=vq-vec2(-.05,0.);float d=length(c);float w=cos(d*34.-ut*24.)*exp(-d*4.)+.3*cos(vq.x*17.+vq.y*9.-ut*17.);normal=normalize(normal+vec3(c/(d+.05)*w,0.)*uo*.13);}'); };
  const AN = 7, sg = new T.BufferGeometry(), sp = new Float32Array((AN + 1) * (M + 1) * 3), sn = new Float32Array(sp.length), si = []; for (let a = 0; a < AN; a++) for (let i = 0; i < M; i++) { const p = a * (M + 1) + i, q = p + M + 1; si.push(p, q, p + 1, q, q + 1, p + 1); } sg.setIndex(si); sg.setAttribute('position', new T.BufferAttribute(sp, 3)); sg.setAttribute('normal', new T.BufferAttribute(sn, 3)); const sup = new T.Mesh(sg, ms); sup.frustumCulled = false; g.add(sup);
  let nivel = -1, itx = 9, itz = 9; const api = { g, uo, ut, sup, get nivel() { return nivel; },
    tipo(t) { const [c, d] = VINO3D[t]; for (const m of [mat, ms]) { m.attenuationColor.set(c); m.attenuationDistance = d; m.emissive.set(c); m.emissiveIntensity = { tinto: .035, blanco: .2, rosado: .3 }[t] ?? .1; } }, pon(y, tx = 0, tz = 0) {
      if (Math.abs(y - nivel) < 1e-5 && Math.abs(tx - itx) < 1e-4 && Math.abs(tz - itz) < 1e-4) return; nivel = y; itx = tx; itz = tz; g.visible = y > FONDO + .012; if (!g.visible) return; const a = FONDO;
      const r = [], h = []; for (let j = 0; j < N; j++) { const k = j / (N - 1), yy = a + (y - a) * k * k * (1.6 - .6 * k); h[j] = j === N - 1 ? y : yy; r[j] = j ? dentro(h[j]) : .001; }
      const ry = r[N - 1]; for (let i = 0; i <= M; i++) { const f = i / M * Math.PI * 2, s = Math.sin(f), c = Math.cos(f), inc = tx * s + tz * c; if (tx || tz) { const yi = Math.min(2.1, Math.max(a + .03, y + ry * inc)); for (let j = 1; j < N; j++) { const k = j / (N - 1); h[j] = j === N - 1 ? yi : a + (yi - a) * k * k * (1.6 - .6 * k); r[j] = dentro(h[j]); } } for (let k = 0; k <= AN; k++) { const m = (k * (M + 1) + i) * 3, e = k / AN, rr = r[N - 1] * e; sp[m] = rr * s; sp[m + 1] = y + (h[N - 1] - y) * e; sp[m + 2] = rr * c; const l = Math.hypot(tx, 1, tz); sn[m] = -tx / l; sn[m + 1] = 1 / l; sn[m + 2] = -tz / l; } for (let j = 0; j < N; j++) { const n = i * N + j, q = Math.max(0, j - 1), z = Math.min(N - 1, j + 1), dr = r[z] - r[q], dh = h[z] - h[q], l = Math.hypot(dr, dh) || 1; pos.setXYZ(n, r[j] * s, h[j], r[j] * c); nor.setXYZ(n, dh / l * s, -dr / l, dh / l * c); } }
      pos.needsUpdate = nor.needsUpdate = sg.attributes.position.needsUpdate = sg.attributes.normal.needsUpdate = true;
    } }; api.tipo(tipo); return api;
}
export function sacacorchos() {
  const g = new T.Group(), ac = new T.MeshStandardMaterial({ color: '#d5d6d8', metalness: 1, roughness: .2 }), [c, x] = lienzo2d(512, 128), R = azar(77); x.fillStyle = '#7c4a26'; x.fillRect(0, 0, 512, 128); for (let i = 0; i < 160; i++) { x.strokeStyle = i % 3 ? 'rgba(40,18,6,.22)' : 'rgba(214,150,92,.2)'; x.lineWidth = .5 + R() * 1.8; const y = R() * 128; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(170, y + R() * 12 - 6, 340, y + R() * 12 - 6, 512, y); x.stroke(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.rotation = Math.PI / 2; const mm = new T.MeshPhysicalMaterial({ map: t, roughness: .42, clearcoat: .5, clearcoatRoughness: .25 });
  const L = .54, mg = torno(curva(p => { p.moveTo(.0005, -L); p.quadraticCurveTo(.07, -L, .088, -L + .06); p.bezierCurveTo(.118, -.3, .07, -.14, .084, 0); p.bezierCurveTo(.07, .14, .118, .3, .088, L - .06); p.quadraticCurveTo(.07, L, .0005, L); }, 16), 40), m = new T.Mesh(mg, mm); m.rotation.z = Math.PI / 2; m.position.y = 1.0; m.castShadow = true; g.add(m);
  const col = new T.Mesh(new T.CylinderGeometry(.092, .092, .07, 32), ac); col.rotation.z = Math.PI / 2; col.position.y = 1; g.add(col); const e = new T.Mesh(new T.CylinderGeometry(.026, .022, .42, 20), ac); e.position.y = .73; e.castShadow = true; g.add(e);
  class H extends T.Curve { getPoint(k) { const a = k * Math.PI * 2 * 5.2, r = .042 * Math.min(1, k * 7) * Math.min(1, (1 - k) * 9 + .02); return new T.Vector3(Math.cos(a) * r, k * .54, -Math.sin(a) * r); } } const h = new T.Mesh(new T.TubeGeometry(new H, 170, .0135, 8), ac); h.castShadow = true; g.add(h); return g; // la punta en y = 0
}
export function entorno(r, tipo = 'bar') {
  const s = new T.Scene(), estudio = tipo === 'estudio'; s.add(new T.Mesh(new T.SphereGeometry(20, 24, 16), new T.MeshBasicMaterial({ color: estudio ? new T.Color(.72, .72, .73) : new T.Color(.16, .115, .09), side: T.BackSide })));
  const luz = (x, y, z, w, h, c) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(...c), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  if (estudio) { luz(-13, 3, 6, 3, 15, [5, 5, 5]); luz(12, 3, 7, 1.4, 14, [3.6, 3.6, 3.6]); luz(0, 15, 2, 14, 6, [2.6, 2.6, 2.6]); luz(0, -14, 0, 20, 20, [.9, .9, .9]); luz(-4, 2, -14, 5, 10, [1.6, 1.6, 1.6]); luz(5, 1, 15, 5, 12, [.18, .18, .19]); }
  else { for (const x of [-1.15, 1.15]) for (const y of [-.2, 5.2]) luz(-12.5 + x * .7, y, 7 + x * 1.7, 1.9, 4.9, [7.4, 7.6, 8]); luz(13, 4, 3, .9, 13, [4.6, 3.3, 2.1]); luz(0, 14, 0, 9, 3, [3.2, 2.5, 1.7]); for (const [x, y, z] of [[7, 8, 11], [10, 9, 6], [3, 10, 12], [-3, 9, -13], [6, 8, -13]]) luz(x, y, z, .8, .8, [34, 22, 11]); luz(0, -12, 4, 26, 18, [.34, .21, .12]); luz(4, 3, -15, 14, 6, [.7, .5, .36]); }
  const p = new T.PMREMGenerator(r), t = p.fromScene(s, .008).texture; p.dispose(); return t;
}
export { T };
