// La casa de bloques de madera de CEASPE: abajo dependencia (verde), en medio salud (coral) y arriba educación (lima). Las piezas caen y se montan solas.
import * as T from './vendor/three.module.min.js';

const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mez = (a, b, t) => a + (b - a) * t, suave = t => t * t * (3 - 2 * t);
const COL = { verde: '#0f6b3c', coral: '#f45f49', lima: '#7fb013', marfil: '#f3ead9', castano: '#5a3a26', cana: '#dcd8d2', azul: '#2f6f8f', roble: '#ffffff' };

function estudio(R) { // luz de ventana grande a la izquierda, como en una foto de juguete
  const E = new T.Scene(), luz = (w, h, i, az, el, d = 9, c = '#fff') => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })), a = az * Math.PI / 180, e = el * Math.PI / 180; m.position.set(Math.sin(a) * Math.cos(e) * d, Math.sin(e) * d, Math.cos(a) * Math.cos(e) * d); m.lookAt(0, 0, 0); E.add(m); };
  E.add(new T.Mesh(new T.SphereGeometry(20, 48, 24), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 p; void main(){ float g=mix(.42,.72,smoothstep(-.6,.9,p.y)); g*=mix(.8,1.15,smoothstep(-.9,.9,p.z)); g*=mix(1.12,.74,smoothstep(-.8,.8,p.x)); gl_FragColor=vec4(vec3(g)*vec3(1.01,1.,.975),1.); }' })));
  luz(8, 8, 4.4, -48, 36); luz(7, 5, 1.8, 0, 80); luz(3, 8, 1.5, 58, 20); luz(12, 4, .8, 180, 24);
  const G = new T.PMREMGenerator(R), t = G.fromScene(E, .035).texture; G.dispose(); return t;
}

// ---------- madera maciza: el dibujo se calcula dentro del bloque, así la veta sigue por los cantos y en la testa salen los anillos
const MADERA = `
varying vec3 vO; uniform vec3 uCol,uOff,uCaja; uniform float uPin,uEje,uK,uLuz;
float h3(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
vec3 madera(vec3 o){ vec3 p=uEje<.5?o.yxz:uEje<1.5?o:o.xzy; p+=uOff; float w=n3(vec3(p.x*.9,p.y*.32,p.z*.9))*1.5+n3(vec3(p.x*2.7,p.y*.7,p.z*2.7))*.32; float r=length(p.xz-vec2(-1.7,-1.3))*4.6+w; float a=fract(r),v=.55+.45*h3(vec3(floor(r),3.,7.)); float an=smoothstep(.12,.84,a)*(1.-smoothstep(.88,1.,a))*v; float f=n3(vec3(p.x*17.,p.y*.8,p.z*17.)),q=n3(vec3(p.x*41.,p.y*2.4,p.z*41.)); return vec3(an,f,q); }`;
function material(color, eje, caja, o = {}) {
  const m = new T.MeshPhysicalMaterial({ color: '#fff', roughness: o.pin ? .46 : .6, clearcoat: o.pin ? .28 : .08, clearcoatRoughness: .38, envMapIntensity: 1 }), c = new T.Color(COL[color]);
  m.userData.u = { uCol: { value: new T.Vector3(c.r, c.g, c.b) }, uOff: { value: new T.Vector3(o.s * 3.17 % 5, o.s * 1.31 % 7, o.s * 2.23 % 4) }, uCaja: { value: new T.Vector3(...caja) }, uPin: { value: o.pin ? 1 : 0 }, uEje: { value: eje }, uK: { value: o.k ?? 1 }, uLuz: { value: 0 } };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, m.userData.u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>' + MADERA).replace('#include <color_fragment>', `
      vec3 g=madera(vO); vec3 nat=mix(vec3(.80,.585,.355),vec3(.585,.36,.18),g.x*.62); nat*=.90+.15*g.y; nat*=1.-.20*smoothstep(.62,.95,g.z);
      vec3 pin=uCol*(.90+.13*g.y-.13*g.x)*(1.-.10*smoothstep(.62,.95,g.z)); vec3 dd=uCaja-abs(vO); float canto=(1.-smoothstep(.0,.05,min(max(dd.x,dd.y),min(max(dd.y,dd.z),max(dd.x,dd.z)))))*smoothstep(.35,.8,g.y); pin=mix(pin,mix(pin,nat,.5),canto*.55);
      diffuseColor.rgb=mix(nat,pin,uPin); float roce=1.-uK*(.46*exp(-max(0.,vO.y+uCaja.y)/.10)+.40*exp(-max(0.,uCaja.y-vO.y)/.085)); diffuseColor.rgb*=mix(vec3(1.),vec3(roce)*vec3(1.,.985,.96)+vec3(0.,.015,.04)*roce,1.); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.16+.035,uLuz);`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor+=(g.y-.5)*.16+g.x*.06;'); };
  m.customProgramCacheKey = () => 'madera'; return m;
}

// ---------- piezas
function bloque(w, h, d, r = .05, K = 4) { // caja de cantos redondeados
  const N = 2 * K + 2, g = new T.BoxGeometry(1, 1, 1, N, N, N), p = g.attributes.position, n = g.attributes.normal, L = [w, h, d], v = [0, 0, 0], q = [0, 0, 0];
  const eje = (t, l) => { const i = Math.round((t + .5) * N); if (i <= K) return -l / 2 + r - r * Math.tan((1 - i / K) * Math.PI / 4); if (i >= N - K) return l / 2 - r + r * Math.tan((1 - (N - i) / K) * Math.PI / 4); return 0; };
  for (let i = 0; i < p.count; i++) { v[0] = eje(p.getX(i), w); v[1] = eje(p.getY(i), h); v[2] = eje(p.getZ(i), d); let s = 0; for (let k = 0; k < 3; k++) { const c = lim(v[k], -L[k] / 2 + r, L[k] / 2 - r); q[k] = v[k] - c; v[k] = c; s += q[k] ** 2; } s = Math.sqrt(s) || 1; p.setXYZ(i, v[0] + q[0] / s * r, v[1] + q[1] / s * r, v[2] + q[2] / s * r); n.setXYZ(i, q[0] / s, q[1] / s, q[2] / s); }
  return g;
}
function alisa(g0, ang = 42) { // normales suaves en los cantos, con el peso de cada cara para que las caras grandes queden planas
  const g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position, M = new Map(), F = [], a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), k = i => Math.round(p.getX(i) * 2e3) + ',' + Math.round(p.getY(i) * 2e3) + ',' + Math.round(p.getZ(i) * 2e3), cs = Math.cos(ang * Math.PI / 180);
  for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); const n = b.clone().cross(c), l = n.length(); F.push({ n: n.clone().divideScalar(l || 1), l }); for (let j = 0; j < 3; j++) { const q = k(i + j); M.has(q) ? M.get(q).push(i / 3) : M.set(q, [i / 3]); } }
  const N = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const f = F[i / 3 | 0], s = new T.Vector3(); for (const j of M.get(k(i))) if (F[j].n.dot(f.n) > cs) s.addScaledVector(F[j].n, F[j].l); s.normalize(); N.set([s.x, s.y, s.z], i * 3); }
  g.setAttribute('normal', new T.BufferAttribute(N, 3)); return g;
}
function extruye(forma, d, b = .045) { const g = new T.ExtrudeGeometry(forma, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 28 }); g.translate(0, 0, -d / 2 + b); return alisa(g); }
function arco(w, h, d, r, pie) { const b = .045, W = w / 2 - b, H = h / 2 - b, R = r + b, y = -h / 2 + pie, s = new T.Shape(); s.moveTo(-W, -H); s.lineTo(-W, H); s.lineTo(W, H); s.lineTo(W, -H); s.lineTo(R, -H); s.lineTo(R, y); s.absarc(0, y, R, 0, Math.PI, false); s.lineTo(-R, -H); s.closePath(); return extruye(s, d, b); }
function tejado(w, h, d, r) { const b = .05, k = h / (w / 2), c = Math.hypot(1, k), e = b * (1 + c) / k, W = w / 2 - e, H = h / 2 - b * c, s = new T.Shape(); s.moveTo(-W, -h / 2 + b); s.lineTo(W, -h / 2 + b); s.lineTo(0, H); s.closePath(); const a = new T.Path(); a.absarc(0, -h / 2 + h * .36, r + b, 0, Math.PI * 2, true); s.holes.push(a); return extruye(s, d, b); }
const torno = (P, n = 72) => new T.LatheGeometry(P.map(([x, y]) => new T.Vector2(x, y)), n);
const rulo = (r, h, b = .05) => { const P = [[0, -h / 2]]; for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI / 2; P.push([r - b + Math.sin(a) * b, -h / 2 + b - Math.cos(a) * b]); } for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI / 2; P.push([r - b + Math.cos(a) * b, h / 2 - b + Math.sin(a) * b]); } P.push([0, h / 2]); return torno(P); };
function cuerpo() { const P = [[0, 0], [.17, 0], [.2, .012], [.214, .04]]; for (let i = 1; i <= 14; i++) { const t = i / 14; P.push([mez(.214, .112, Math.pow(t, 1.25)) + Math.sin(t * Math.PI) * .012, .04 + t * .56]); } P.push([.08, .628], [0, .632]); return torno(P, 48); }

function calca(dibuja, color) { // letra o símbolo pintado en la cara del cubo
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = x.strokeStyle = color; x.lineCap = x.lineJoin = 'round'; dibuja(x); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return new T.MeshPhysicalMaterial({ map: t, transparent: true, roughness: .5, clearcoat: .2, clearcoatRoughness: .4, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false });
}
const letra = l => x => { x.font = '600 214px Rubik, Arial'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillText(l, 128, 203); };
const corazon = x => { x.beginPath(); x.moveTo(128, 214); x.bezierCurveTo(20, 140, 24, 48, 82, 48); x.bezierCurveTo(108, 48, 122, 64, 128, 82); x.bezierCurveTo(134, 64, 148, 48, 174, 48); x.bezierCurveTo(232, 48, 236, 140, 128, 214); x.fill(); };
const habla = x => { x.beginPath(); x.roundRect(30, 48, 196, 128, 34); x.fill(); x.beginPath(); x.moveTo(70, 160); x.lineTo(62, 220); x.lineTo(126, 170); x.fill(); x.globalCompositeOperation = 'destination-out'; for (const i of [82, 128, 174]) { x.beginPath(); x.arc(i, 112, 13, 0, 7); x.fill(); } };

const SUELO = { vs: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fs: 'varying vec2 u; uniform vec2 uT,uL; uniform float uA; void main(){ vec2 p=(u-.5)*uL; vec2 q=abs(p)-uT*.5; float d=length(max(q,0.))+min(max(q.x,q.y),0.); float a=.50*exp(-max(d,0.)/.10)+.26*exp(-max(d,0.)/.55); a*=smoothstep(2.4,1.2,d); gl_FragColor=vec4(.07,.12,.09,a*uA); }' };

export async function crear(lienzo, { zona, alTocar, alPasar, elev = 13, montar = true, inicio = -.42 } = {}) {
  await Promise.race([document.fonts.load('600 40px Rubik', 'ABC'), new Promise(r => setTimeout(r, 1500))]).catch(() => 0);
  const R = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' }); R.setClearColor(0, 0); R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1.02;
  const E = new T.Scene(), cam = new T.PerspectiveCamera(20, 1, .1, 200); E.environment = estudio(R); E.environmentIntensity = .82; R.shadowMap.enabled = true; R.shadowMap.type = T.VSMShadowMap;
  const sol = new T.DirectionalLight('#fff6e6', 1.5); sol.position.set(-5.2, 9.5, 7.4); sol.target.position.set(0, 2, 0); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); Object.assign(sol.shadow.camera, { left: -4.4, right: 4.4, top: 4.4, bottom: -4.4, near: 2, far: 24 }); sol.shadow.radius = 7; sol.shadow.blurSamples = 16; sol.shadow.bias = -.0004; sol.shadow.normalBias = .02; E.add(sol, sol.target);
  const casa = new T.Group(), PZ = []; E.add(casa);
  const pieza = (area, piso, g, color, caja, [x, y, z = 0], eje = 1, o = {}) => { const G = new T.Group(), s = PZ.length + 1, m = new T.Mesh(g, material(color, eje, caja, { pin: color !== 'roble', s, ...o })); m.castShadow = m.receiveShadow = true; G.add(m); G.position.set(x, y + caja[1], z); casa.add(G); const P = { G, m, area, piso, x, y: y + caja[1], z, sx: 0, sy: 0, s }; m.userData.P = P; PZ.push(P); return P; };
  const caja = (area, piso, w, h, d, color, pos, eje) => pieza(area, piso, bloque(w, h, d), color, [w / 2, h / 2, d / 2], pos, eje);
  const pega = (P, mat, l, zc) => { for (const [z, r] of [[zc + .0015, 0], [-zc - .0015, Math.PI]]) { const m = new T.Mesh(new T.PlaneGeometry(l, l), mat); m.position.z = z; m.rotation.y = r; m.receiveShadow = true; P.G.add(m); } };
  caja(null, 0, 4.9, .24, 2.5, 'roble', [0, 0, .42], 0);
  pieza('dependencia', 1, arco(2.02, 1.16, 1.15, .53, .30), 'verde', [1.01, .58, .575], [0, .24], 0);
  for (const s of [-1, 1]) caja('dependencia', 1, .94, 1.16, 1.15, 'verde', [s * 1.5, .24], 1);
  caja(null, 2, 4.36, .18, 1.34, 'roble', [0, 1.4], 0);
  const c1 = caja('salud', 3, .98, .98, 1, 'coral', [-.68, 1.58], 1), c2 = caja('salud', 3, .98, .98, 1, 'coral', [.68, 1.58], 0);
  for (const s of [-1, 1]) pieza('salud', 3, rulo(.36, .98), 'coral', [.36, .49, .36], [s * 1.66, 1.58], 1);
  caja(null, 4, 4.12, .18, 1.28, 'roble', [0, 2.56], 0);
  const L = [-1.24, 0, 1.24].map((x, i) => caja('educacion', 5, .88, .88, .96, 'lima', [x, 2.74], i === 1 ? 0 : 1));
  pieza('educacion', 6, tejado(4.0, 1.42, 1.1, .27), 'lima', [2.0, .71, .55], [0, 3.62], 0);
  L.forEach((P, i) => pega(P, calca(letra('ABC'[i]), '#0b4d2c'), .66, .48)); pega(c1, calca(habla, COL.marfil), .62, .5); pega(c2, calca(corazon, COL.marfil), .62, .5);
  const gente = (x, z, k, ropa, pelo, corto) => { const G = new T.Group(), s = PZ.length + 1, me = (g, c, caja, o, y = 0) => { const m = new T.Mesh(g, material(c, 1, caja, { pin: c !== 'roble', s, ...o })); m.position.y = y; m.castShadow = m.receiveShadow = true; G.add(m); return m; }; me(cuerpo(), ropa, [.3, .6, .3], { k: .25 }); me(new T.SphereGeometry(.188, 48, 32), 'roble', [.3, .3, .3], { k: 0 }, .775); const h = me(new T.SphereGeometry(.198, 48, 28, 0, Math.PI * 2, 0, corto ? 1.32 : 1.62), pelo, [.3, .3, .3], { k: 0 }, .778); h.rotation.x = corto ? -.42 : -.55; G.scale.setScalar(k); G.position.set(x, .24, z); G.rotation.y = -x * .12; casa.add(G); PZ.push({ G, area: null, piso: 7, x, y: .24, z, sx: 0, sy: 0, s }); };
  gente(-1.42, 1.18, 1.16, 'coral', 'castano', 0); gente(-.86, 1.28, .80, 'lima', 'castano', 1); gente(1.36, 1.2, 1.08, 'azul', 'cana', 1);
  const suelo = new T.Mesh(new T.PlaneGeometry(10, 8), new T.ShaderMaterial({ uniforms: { uA: { value: 1 }, uT: { value: new T.Vector2(4.8, 2.4) }, uL: { value: new T.Vector2(10, 8) } }, vertexShader: SUELO.vs, fragmentShader: SUELO.fs, transparent: true, depthWrite: false })); suelo.rotation.x = -Math.PI / 2; suelo.position.set(0, -.003, .42); suelo.renderOrder = -1; casa.add(suelo);
  const cae = new T.Mesh(new T.PlaneGeometry(26, 26), new T.ShadowMaterial({ color: '#14301f', opacity: .13 })); cae.rotation.x = -Math.PI / 2; cae.position.y = -.006; cae.receiveShadow = true; E.add(cae);

  const orden = PZ.map((P, i) => i).sort((a, b) => PZ[a].piso - PZ[b].piso || PZ[a].x - PZ[b].x), PASO = .115, CAE = .46, FIN = .3 + orden.length * PASO + CAE + .5; orden.forEach((k, i) => PZ[k].t = PZ[k].piso === 0 ? -9 : .15 + i * PASO);
  let Z = null, W = 1, H = 1, giro = inicio, quieta = 0, arr = null, vel = 0, visto = true, t0 = performance.now(), reloj = reducido || !montar ? 99 : 0, sel = null, sobre = null;
  const D = 5 / (2 * Math.tan(cam.fov * Math.PI / 360)) * 1.35, CY = 2.35;
  function mide() { const r = lienzo.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height); R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.setSize(W, H, false); Z = zona(W, H); cam.aspect = W / H; const e = elev * Math.PI / 180; cam.position.set(0, CY + Math.sin(e) * D, Math.cos(e) * D); cam.lookAt(0, CY, 0); cam.fov = Math.atan(H / (2 * D * Z.r)) * 360 / Math.PI; cam.setViewOffset(W, H, W / 2 - Z.x, H / 2 - Z.y, W, H); cam.updateProjectionMatrix(); }
  function coloca(dt) {
    casa.rotation.y = giro; const ps = sel ? { dependencia: 1, salud: 3, educacion: 5 }[sel] : 0, k = reducido ? 1 : 1 - Math.exp(-dt * 11);
    for (const P of PZ) {
      const mio = sel && P.area === sel, enc = ps && P.piso > ps && P.piso < 7 && !mio; P.sy += ((enc ? .34 : mio ? (P.piso === 6 ? .5 : .13) : 0) - P.sy) * k; P.sx += ((mio && P.piso < 6 ? P.x * .13 : 0) - P.sx) * k;
      const t = reloj - P.t; let y = 0, rz = 0; if (t < CAE) { const q = lim(t / CAE); y = 6.4 * (1 - q * q); rz = (P.s % 2 ? 1 : -1) * .22 * (1 - q); P.G.visible = t > 0; } else { P.G.visible = true; const b = t - CAE; if (b < .34) { y = Math.sin(b / .34 * Math.PI) * .10 * (1 - b / .34 * .4); rz = (P.s % 2 ? 1 : -1) * .02 * Math.sin(b / .34 * Math.PI); } }
      P.G.position.set(P.x + P.sx, P.y + P.sy + y, P.z); P.G.rotation.z = rz; if (P.m) { const u = P.m.material.userData.u; u.uK.value = P.piso === 0 ? 0 : .9 * lim(1 - Math.max(P.sy * 2.2, y * 3)) * mez(.55, 1, lim((reloj - P.t - .8) / .5)); u.uLuz.value += ((sobre && P.area === sobre ? 1 : 0) - u.uLuz.value) * k; }
    }
  }
  function pasa(t) {
    const dt = Math.min(.05, (t - t0) / 1000); t0 = t; if (!visto || document.hidden) return; if (reloj < 90) reloj += dt;
    if (!arr) { if (Math.abs(vel) > .02) { giro += vel * dt; vel *= Math.exp(-dt * 3.2); } if (!reducido && reloj > FIN && t - quieta > 3000) giro += dt * .35 * lim((t - quieta - 3000) / 900); }
    coloca(dt); R.render(E, cam);
  }
  const rayo = new T.Raycaster(), pt = new T.Vector2(), quien = e => { const r = lienzo.getBoundingClientRect(); pt.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); rayo.setFromCamera(pt, cam); const h = rayo.intersectObjects(PZ.filter(P => P.m && P.G.visible).map(P => P.m), false)[0]; return h ? h.object.userData.P : null; };
  lienzo.addEventListener('pointerdown', e => { if (e.button) return; arr = { x: e.clientX, y: e.clientY, g: giro, t: performance.now(), u: e.clientX, m: 0 }; vel = 0; quieta = performance.now(); lienzo.setPointerCapture?.(e.pointerId); lienzo.classList.add('cogida'); });
  lienzo.addEventListener('pointermove', e => { const n = performance.now(); if (!arr) { if (e.pointerType === 'mouse') { const P = quien(e); if ((P?.area || null) !== sobre) { sobre = P?.area || null; lienzo.style.cursor = sobre ? 'pointer' : ''; alPasar?.(sobre); } if (P) quieta = Math.max(quieta, n - 1500); } return; } const d = (e.clientX - arr.x) / Z.r * .55; vel = lim((e.clientX - arr.u) / Z.r * .55 / Math.max(.008, (n - arr.t) / 1000), -6, 6) * .6 + vel * .4; arr.m = Math.max(arr.m, Math.hypot(e.clientX - arr.x, e.clientY - arr.y)); arr.u = e.clientX; arr.t = n; giro = arr.g + d; quieta = n; });
  const suelta = e => { if (!arr) return; const toque = arr.m < 7 && e.type === 'pointerup'; if (performance.now() - arr.t > 90) vel = 0; arr = null; quieta = performance.now(); lienzo.classList.remove('cogida'); if (toque) { vel = 0; const P = quien(e); alTocar?.(P?.area || null); } };
  lienzo.addEventListener('pointerup', suelta); lienzo.addEventListener('pointercancel', suelta); lienzo.addEventListener('pointerleave', () => { if (sobre) { sobre = null; alPasar?.(null); } });
  const api = { elige(a) { sel = a; quieta = Math.max(quieta, performance.now() - 1200); }, elegida: () => sel, monta() { if (!reducido) { reloj = 0; sel = null; } }, montada: () => reloj > FIN, info: () => ({ giro, sel, sobre, reloj, FIN, W, H, Z }), centro(a) { const P = PZ.filter(P => P.area === a), v = new T.Vector3(); P.forEach(p => v.add(p.G.getWorldPosition(new T.Vector3()))); v.divideScalar(P.length).project(cam); const r = lienzo.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; }, pon(o) { if ('giro' in o) giro = o.giro; if ('reloj' in o) reloj = o.reloj; if ('sel' in o) sel = o.sel; quieta = performance.now() + (o.quieta || 0); for (let i = 0; i < 90; i++) coloca(.05); }, foto() { R.render(E, cam); return lienzo.toDataURL('image/png'); } };
  mide(); new ResizeObserver(() => { mide(); coloca(0); R.render(E, cam); }).observe(lienzo); new IntersectionObserver(([x]) => { visto = x.isIntersecting; t0 = performance.now(); }).observe(lienzo); await R.compileAsync?.(E, cam); quieta = performance.now(); t0 = performance.now(); coloca(0); R.render(E, cam); R.setAnimationLoop(pasa); return api;
}
