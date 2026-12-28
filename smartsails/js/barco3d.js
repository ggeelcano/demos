// Velero 3D de la portada: casco, jarcia, mar con reflejo y cuatro juegos de velas con sus colores.
// Unidades en metros. x hacia proa, y arriba, z a estribor. El viento entra por babor (z negativa).
import * as T from './vendor/three.module.min.js';

const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const V3 = (x, y, z) => new T.Vector3(x, y, z);
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mez = (a, b, t) => a + (b - a) * t;
const suave = (a, b, v) => { const t = lim((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const SOL = V3(-.42, .56, -.72).normalize();

// ---------- casco ----------
const X = t => -5.9 + 11.95 * t;
const manga = t => t < .38 ? 1.96 * (1 - .13 * Math.pow((.38 - t) / .38, 2)) : 1.96 * Math.pow(Math.max(0, 1 - Math.pow((t - .38) / .62, 2.15)), .92);
const arrufo = t => 1.14 + .34 * t * t;
const quilla = t => t < .45 ? mez(.1, -.56, suave(0, .45, t)) : mez(-.56, -.3, suave(.45, 1, t));
function seccion(t, u) { // u: 0 quilla, 1 cubierta
  const a = u * Math.PI / 2, p = mez(.66, 1.25, suave(.45, 1, t)), k = quilla(t), s = arrufo(t);
  const z = Math.max(.015, manga(t)) * Math.pow(Math.sin(a), p), y = k + (s - k) * (1 - Math.pow(Math.cos(a), mez(1, 1.12, t)));
  const roda = -.16 * Math.pow(t, 14) * (1 - u); // la roda cae un poco hacia atrás
  return [X(t) + roda + (t < .04 ? -.0 : 0), y, z];
}
function malla(nu, nv, f, { uv = true } = {}) { // rejilla paramétrica
  const p = [], q = [], ix = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { p.push(...f(i / nu, j / nv)); if (uv) q.push(i / nu, j / nv); }
  const w = nu + 1; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * w + i; ix.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); if (uv) g.setAttribute('uv', new T.Float32BufferAttribute(q, 2));
  g.setIndex(ix); g.computeVertexNormals(); return g;
}
const tubo = (pts, r, seg = 24, lados = 7) => new T.TubeGeometry(pts.length > 2 ? new T.CatmullRomCurve3(pts) : new T.LineCurve3(...pts), pts.length > 2 ? seg : 1, r, lados);
function lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; }
function tex(c, an, color = true) { const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = an; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; return t; }

function ruidoTeselado(n, esc, sem) { // altura teselable
  const r = i => { const x = Math.sin(i * 127.1 + sem * 311.7) * 43758.5453; return x - Math.floor(x); }, d = new Float32Array(n * n);
  let amp = 1, tot = 0;
  for (let o = 0, f = esc; o < 5; o++, f *= 2, amp *= .52) { tot += amp; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const fx = x / n * f, fy = y / n * f, ix = Math.floor(fx), iy = Math.floor(fy), a = fx - ix, b = fy - iy, sa = a * a * (3 - 2 * a), sb = b * b * (3 - 2 * b), g = (i, j) => r(((i % f) + f) % f + (((j % f) + f) % f) * 57 + o * 1031); d[y * n + x] += amp * mez(mez(g(ix, iy), g(ix + 1, iy), sa), mez(g(ix, iy + 1), g(ix + 1, iy + 1), sa), sb); } }
  for (let i = 0; i < d.length; i++) d[i] /= tot; return d;
}
function texAgua() { // normal en rg, altura en b
  const n = 256, h = ruidoTeselado(n, 5, 3), d = new Uint8Array(n * n * 4), k = 9;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4, dx = h[y * n + (x + 1) % n] - h[y * n + (x + n - 1) % n], dy = h[((y + 1) % n) * n + x] - h[((y + n - 1) % n) * n + x]; d[i] = lim(128 + dx * k * 127, 0, 255); d[i + 1] = lim(128 + dy * k * 127, 0, 255); d[i + 2] = h[y * n + x] * 255; d[i + 3] = 255; }
  const t = new T.DataTexture(d, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.needsUpdate = true; return t;
}

const CIELO = `
vec3 cielo(vec3 d){
  float h=max(d.y,0.);
  vec3 c=mix(vec3(.56,.74,.87),vec3(.145,.40,.735),pow(smoothstep(0.,.42,h),.60));
  c=mix(c,vec3(.04,.19,.48),smoothstep(.25,1.,h));
  float s=max(dot(d,uSol),0.);
  c+=vec3(1.,.9,.74)*(pow(s,6.)*.10+pow(s,60.)*.22);
  return c;}`;

// ---------- velas ----------
const bez = (p, t) => { const s = 1 - t; return V3(0, 0, 0).addScaledVector(p[0], s * s * s).addScaledVector(p[1], 3 * s * s * t).addScaledVector(p[2], 3 * s * t * t).addScaledVector(p[3], t * t * t); };
const perfil = u => { const a = .8, b = 1.05, m = a / (a + b); return Math.pow(u, a) * Math.pow(1 - u, b) / (Math.pow(m, a) * Math.pow(1 - m, b)); };
function geoVela(def, nu = 44, nv = 72) {
  const g = malla(nu, nv, (u, v) => {
    const L = def.gratil(v), E = def.baluma(v), c = L.distanceTo(E), n = def.normal(v), P = L.clone().lerp(E, u);
    P.addScaledVector(n, perfil(u) * c * def.bolsa(v));
    P.y -= (def.pie || 0) * 4 * u * (1 - u) * Math.pow(1 - v, 5);
    if (def.vuelo) P.addScaledVector(n, def.vuelo * Math.pow(1 - v, 3) * 4 * u * (1 - u));
    return [P.x, P.y, P.z];
  });
  const pl = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const v = j / nv, L = def.gratil(v); pl.push(L.x, L.y, L.z); }
  g.setAttribute('aPleg', new T.Float32BufferAttribute(pl, 3)); return g;
}
const PALO = 1.0, ALTO = 16.9;
function mayor(ang, giro) {
  const E = 4.75, y0 = 3.02, y1 = 16.35;
  const cu = v => E * (1 - v) + 1.05 * Math.pow(v, .75) * Math.pow(1 - v, .62) + .1 * v;
  const dir = v => { const a = (ang + giro * Math.pow(v, .85)) * Math.PI / 180; return V3(-Math.cos(a), 0, Math.sin(a)); };
  const g = v => V3(PALO - .16 - .25 * v * (1 - v), mez(y0, y1, v), 0);
  return { gratil: g, baluma: v => g(v).addScaledVector(dir(v), cu(v)).add(V3(0, -.0, 0)), normal: v => { const d = dir(v); return V3(-d.z * -1, 0, 0).set(d.z, .03, -d.x).normalize(); }, bolsa: v => .1 * (.75 + .5 * v) * (v < .04 ? .6 : 1), pie: .1, cuerda: cu, alto: y1 - y0 };
}
function genova() {
  const A = V3(5.45, 1.86, 0), C = V3(1.2, 15.75, 0), dir = v => { const a = (13 + 13 * v) * Math.PI / 180; return V3(-Math.cos(a), 0, Math.sin(a)); };
  const g = v => A.clone().lerp(C, v).add(V3(-.1, -.05, .16).multiplyScalar(4 * v * (1 - v)));
  const cu = v => 5.15 * Math.pow(1 - v, 1.03) + .04;
  return { gratil: g, baluma: v => g(v).addScaledVector(dir(v), cu(v)).add(V3(0, .5 * (1 - v), 0)), normal: v => { const d = dir(v); return V3(d.z, .04, -d.x).normalize(); }, bolsa: v => .125, pie: .32, cuerda: cu, alto: 13.9 };
}
function asim() {
  const H = V3(1.35, 16.45, .05), A = V3(6.55, 1.95, -.1), P = V3(-.1, 3.55, 3.5);
  const l = [A, V3(8.7, 6.6, -1.5), V3(6.1, 14.1, -1.9), H], e = [P, V3(.9, 7.4, 5.2), V3(1.4, 14.2, 3.9), H];
  return { gratil: v => bez(l, v), baluma: v => bez(e, v), normal: v => V3(.62, .1 + .22 * v, .72).normalize(), bolsa: v => .3 + .07 * v, pie: .75, alto: 14.8, ancho: 7.4 };
}
function sim() {
  const H = V3(1.4, 16.5, 0), A = V3(3.35, 3.5, -3.35), P = V3(3.75, 3.6, 3.45);
  const l = [A, V3(4.7, 7.6, -5.0), V3(3.5, 14.9, -4.3), H], e = [P, V3(4.9, 7.6, 5.0), V3(3.5, 14.9, 4.3), H];
  return { gratil: v => bez(l, v), baluma: v => bez(e, v), normal: v => V3(1, .06 + .42 * v, 0).normalize(), bolsa: v => .37 + .05 * v, pie: 1.0, alto: 13.5, ancho: 8.6 };
}
function code() {
  const H = V3(1.3, 16.2, 0), A = V3(6.5, 1.9, 0), P = V3(-.35, 3.0, 2.75);
  const l = [A, V3(5.15, 6.7, -.28), V3(3.0, 11.6, -.28), H], e = [P, V3(.2, 6.5, 4.0), V3(1.1, 12.6, 2.9), H];
  return { gratil: v => bez(l, v), baluma: v => bez(e, v), normal: v => V3(.5, .06 + .1 * v, .85).normalize(), bolsa: v => .19 + .04 * v, pie: .55, alto: 14.6, ancho: 7.2 };
}
export const MODOS = {
  mayor: { boom: 9, giro: 15, escora: 15, proa: 'genova', bot: 5 },
  asim: { boom: 40, giro: 17, escora: 7.5, proa: 'asim', bot: 6.4 },
  sim: { boom: 66, giro: 13, escora: 2.5, proa: 'sim', bot: 5.6 },
  code: { boom: 26, giro: 16, escora: 10, proa: 'code', bot: 6 },
};

export async function crear(canvas, op = {}) {
  const movil = innerWidth < 800;
  const r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!op.foto });
  r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.1;
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  const an = Math.min(8, r.capabilities.getMaxAnisotropy());
  const emb = await new Promise(s => { const i = new Image(); i.onload = () => s(i); i.onerror = () => s(null); i.src = op.emblema || 'img/emblema.png'; });
  const uSol = { value: SOL }, uT = { value: 0 };

  const esc = new T.Scene(); const camara = new T.PerspectiveCamera(30, 1, .5, 3000);
  // cielo y costa
  const cielo = new T.Mesh(new T.SphereGeometry(1800, 48, 32), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { uSol, uR: { value: null }, uT }, vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform vec3 uSol;uniform sampler2D uR;uniform float uT;varying vec3 vD;${CIELO}
  float costa(float a,float s,float e){float h=texture2D(uR,vec2(a*.6366*2.,s)).b;float g=texture2D(uR,vec2(a*.6366*9.,s+.3)).b;return e*(.35+h*1.5+g*.22)*smoothstep(-.1,.5,sin(a+s*6.3));}
  void main(){vec3 d=normalize(vD);vec3 c=cielo(d);
   vec2 q=d.xz/(d.y+.22);float n=texture2D(uR,q*.10+uT*.0006).b*.6+texture2D(uR,q*.27+vec2(.3,.1)).b*.3+texture2D(uR,q*.9).b*.1;
   float nb=smoothstep(.535,.74,n)*smoothstep(.02,.18,d.y);c=mix(c,vec3(.97,.98,1.)-.12*smoothstep(.62,.8,n),nb*.86);
   float a=atan(d.z,d.x);float h1=costa(a,.13,.040),h2=costa(a+1.1,.57,.022);
   vec3 m1=mix(vec3(.33,.50,.66),vec3(.42,.58,.72),smoothstep(0.,h1,d.y));m1=mix(m1,m1*.92,texture2D(uR,vec2(a*14.,d.y*30.)).b);
   c=mix(c,m1,smoothstep(.0012,-.0004,d.y-h1)*.62);
   vec3 m2=mix(vec3(.20,.36,.44),vec3(.36,.47,.47),texture2D(uR,vec2(a*20.,d.y*46.)).b);
   c=mix(c,m2,smoothstep(.0012,-.0004,d.y-h2)*.72);
   gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }` }));
  const agTex = texAgua(); cielo.material.uniforms.uR.value = agTex; esc.add(cielo);
  { // luz ambiente a partir del cielo y del mar
    const s = new T.Scene(); s.add(new T.Mesh(new T.SphereGeometry(50, 32, 24), new T.ShaderMaterial({ side: T.BackSide, uniforms: { uSol }, vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform vec3 uSol;varying vec3 vD;${CIELO} void main(){vec3 d=normalize(vD);vec3 c=d.y>0.?cielo(d)+vec3(9.,8.,6.5)*pow(max(dot(d,uSol),0.),700.):mix(vec3(.42,.56,.64),vec3(.05,.16,.22),smoothstep(0.,-.35,d.y));gl_FragColor=vec4(c,1.);}` })));
    const p = new T.PMREMGenerator(r); esc.environment = p.fromScene(s, .01).texture; esc.environmentIntensity = .68; p.dispose();
  }
  const sol = new T.DirectionalLight(0xfff1dc, 2.75); sol.position.copy(SOL).multiplyScalar(40).add(V3(1, 8, 0)); sol.target.position.set(1, 7, 0); sol.castShadow = true;
  const sm = movil ? 1536 : 2560; sol.shadow.mapSize.set(sm, sm); Object.assign(sol.shadow.camera, { left: -12, right: 12, top: 12, bottom: -11, near: 10, far: 75 }); sol.shadow.bias = -.0012; sol.shadow.normalBias = .02; sol.shadow.radius = 2.4; esc.add(sol, sol.target);

  // ---------- materiales ----------
  const M = {
    acero: new T.MeshStandardMaterial({ color: 0xc9ced3, metalness: 1, roughness: .24 }), alu: new T.MeshStandardMaterial({ color: 0xb9bfc4, metalness: .85, roughness: .42 }),
    negro: new T.MeshStandardMaterial({ color: 0x15181b, roughness: .5 }), gel: new T.MeshPhysicalMaterial({ color: 0xf1f1ee, roughness: .32, clearcoat: .5, clearcoatRoughness: .14 }),
    cristal: new T.MeshPhysicalMaterial({ color: 0x0c1418, roughness: .07, metalness: .1, clearcoat: 1 }), lona: new T.MeshStandardMaterial({ color: 0x1b3a55, roughness: .92, side: T.DoubleSide }),
    cabo: new T.MeshStandardMaterial({ color: 0xdfe3e4, roughness: .9 }), caboAzul: new T.MeshStandardMaterial({ color: 0x1c5a86, roughness: .9 }),
  };
  const barco = new T.Group(), giro = new T.Group(); giro.add(barco); esc.add(giro);
  const pon = (g, m, p = barco, sombra = true) => { const o = new T.Mesh(g, m); o.castShadow = sombra; o.receiveShadow = true; p.add(o); return o; };

  // casco: una sola pieza de babor a estribor
  const gc = malla(150, 72, (t, w) => { const s = w * 2 - 1, [x, y, z] = seccion(t, Math.abs(s)); return [x, y, z * Math.sign(s || 1)]; });
  { const p = gc.attributes.position, a = new Float32Array(p.count); for (let i = 0; i < p.count; i++) a[i] = arrufo(lim((p.getX(i) + 5.9) / 11.95)) - p.getY(i); gc.setAttribute('aS', new T.BufferAttribute(a, 1)); }
  const mCasco = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: .2, clearcoat: 1, clearcoatRoughness: .05, side: T.DoubleSide });
  mCasco.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aS;varying vec3 vO;varying float vS;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;vS=aS;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vO;varying float vS;float vent;
      float caja(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
      float fr(float d){float w=fwidth(d)+1e-4;return 1.-smoothstep(-w,w,d);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec3 blanco=vec3(.90,.905,.90),marino=vec3(.012,.075,.14);
      diffuseColor.rgb=blanco;
      diffuseColor.rgb=mix(diffuseColor.rgb,marino,fr(abs(vS-.20)-.045));
      diffuseColor.rgb=mix(diffuseColor.rgb,marino,fr(abs(vS-.275)-.010));
      diffuseColor.rgb=mix(diffuseColor.rgb,marino,fr(vO.y-.155));
      diffuseColor.rgb=mix(diffuseColor.rgb,blanco*.94,fr(abs(vO.y-.075)-.018));
      vent=0.;
      vent=max(vent,fr(caja(vec2(vO.x-1.1,vS-.50),vec2(.95,.085),.08)));
      vent=max(vent,fr(caja(vec2(vO.x+1.55,vS-.50),vec2(.55,.085),.08)));
      vent=max(vent,fr(caja(vec2(vO.x-3.35,vS-.50),vec2(.32,.075),.07)));
      vent*=step(.35,abs(vO.z));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.008,.012,.016),vent);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.06,vent);');
  };
  pon(gc, mCasco);
  // espejo de popa
  { const n = 24, p = [], q = []; for (let i = 0; i <= n; i++) { const [x, y, z] = seccion(0, i / n); p.push([x, y, z]); } const pos = [], ix = []; for (const [x, y, z] of p) { pos.push(x, y, -z, x, y, z); } for (let i = 0; i < n; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); const m = M.gel.clone(); m.side = T.DoubleSide; pon(g, m);
    const ct = lienzo(1024, 384, (c, w, h) => { c.fillStyle = '#eeeeeb'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(30,40,50,.55)'; c.lineWidth = 4; c.beginPath(); c.roundRect(150, 26, w - 300, h - 52, 26); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2; c.beginPath(); c.roundRect(154, 30, w - 308, h - 60, 24); c.stroke(); c.fillStyle = '#0b3f61'; c.textAlign = 'center'; c.font = '600 92px Figtree, Arial'; c.fillText('SMART SAILS', w / 2, 190); c.font = '500 44px Figtree, Arial'; c.fillText('VALENCIA', w / 2, 262); });
    const tp = new T.Mesh(new T.PlaneGeometry(2.62, .92), new T.MeshPhysicalMaterial({ map: tex(ct, an), roughness: .3, clearcoat: .6 })); tp.position.set(-5.915, .70, 0); tp.rotation.y = -Math.PI / 2; tp.receiveShadow = true; barco.add(tp); for (const s of [-1, 1]) { const b = pon(new T.BoxGeometry(.03, .05, .16), M.acero); b.position.set(-5.93, 1.1, s * .62); } }

  // cubierta con bañera hundida
  const BA = { x0: -5.72, x1: -1.45, z: 1.02 }, enCub = x => lim((x + 5.9) / 11.95);
  const yCub = (x, z) => { const t = enCub(x), b = Math.max(.05, manga(t)); return arrufo(t) - .035 + .075 * (1 - Math.pow(lim(Math.abs(z) / b), 2)); };
  const cCub = lienzo(2048, 720, (c, w, h) => { // vista desde arriba
    const px = x => (x + 6) / 12.2 * w, pz = z => (z + 2.1) / 4.2 * h; c.fillStyle = '#ecebe6'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 26000; i++) { c.fillStyle = Math.random() < .5 ? 'rgba(120,120,115,.10)' : 'rgba(255,255,255,.22)'; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    // teca en los pasillos
    c.save(); c.beginPath(); for (const s of [-1, 1]) { for (let i = 0; i <= 60; i++) { const x = mez(-5.7, 5.2, i / 60), b = manga(enCub(x)) - .1; c[i ? 'lineTo' : 'moveTo'](px(x), pz(s * b)); } for (let i = 60; i >= 0; i--) { const x = mez(-5.7, 5.2, i / 60); c.lineTo(px(x), pz(s * Math.max(0, x > 3.2 ? 0 : 1.05 - .0 * x))); } c.closePath(); } c.clip();
    c.fillStyle = '#b8905f'; c.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(${Math.random() < .5 ? '90,60,30' : '225,190,140'},.10)`; c.fillRect(Math.random() * w, Math.random() * h, 40 + Math.random() * 160, 1.5); }
    c.strokeStyle = '#2b2620'; c.lineWidth = 1.5; for (const s of [-1, 1]) for (let k = 1; k < 34; k++) { c.beginPath(); for (let i = 0; i <= 60; i++) { const x = mez(-5.8, 5.3, i / 60); c.lineTo(px(x), pz(s * (manga(enCub(x)) - .1 - k * .062))); } c.stroke(); } c.restore();
  });
  const tCub = tex(cCub, an), mCub = new T.MeshStandardMaterial({ map: tCub, roughness: .72, side: T.DoubleSide });
  { const xs = []; for (let i = 0; i <= 96; i++) xs.push(mez(-5.9, 6.04, i / 96)); for (const e of [BA.x0, BA.x1]) { let b = 0; xs.forEach((x, i) => { if (Math.abs(x - e) < Math.abs(xs[b] - e)) b = i; }); xs[b] = e; }
    const zs = x => { const b = Math.max(.02, manga(enCub(x)) - .012), c = Math.min(BA.z, b * .6); return [-b, mez(-b, -c, .5), -c, -c / 2, 0, c / 2, c, mez(c, b, .5), b]; }, pos = [], uv = [], ix = [];
    xs.forEach(x => zs(x).forEach(z => { pos.push(x, yCub(x, z), z); uv.push((x + 6) / 12.2, 1 - (z + 2.1) / 4.2); }));
    for (let i = 0; i < 96; i++) for (let j = 0; j < 8; j++) { const m = (xs[i] + xs[i + 1]) / 2; if (m > BA.x0 && m < BA.x1 && j >= 2 && j < 6) continue; const a = i * 9 + j; ix.push(a, a + 1, a + 9, a + 1, a + 10, a + 9); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); pon(g, mCub); }
  const cTeca = lienzo(512, 256, (c, w, h) => { c.fillStyle = '#b48b5a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { c.fillStyle = `rgba(${Math.random() < .5 ? '86,58,30' : '228,194,146'},.12)`; c.fillRect(Math.random() * w, Math.random() * h, 30 + Math.random() * 120, 1.4); } c.fillStyle = '#2a251f'; for (let y = 0; y < h; y += 21.33) c.fillRect(0, y, w, 1.8); });
  const teca = (rx, ry) => { const t = tex(cTeca, an); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return new T.MeshStandardMaterial({ map: t, roughness: .68 }); };
  const caja = (w, h, d, m, x, y, z) => { const o = pon(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); return o; };
  { const L = BA.x1 - BA.x0, cx = (BA.x0 + BA.x1) / 2, piso = .70, lados = arrufo(.15) + .01;
    caja(L, .04, BA.z * 2, teca(4, 3), cx, piso, 0);
    for (const s of [-1, 1]) { caja(L, lados - piso, .03, M.gel, cx, (lados + piso) / 2, s * BA.z); caja(2.35, .36, .52, M.gel, -2.68, piso + .19, s * (BA.z - .27)); caja(2.3, .03, .47, teca(2.2, .9), -2.68, piso + .385, s * (BA.z - .28)); caja(1.0, .36, .5, M.gel, -5.15, piso + .19, s * (BA.z - .27)); caja(3.6, .13, .14, M.gel, -3.35, lados + .1, s * (BA.z + .1)); }
    caja(.03, lados - piso + .5, BA.z * 2, M.gel, BA.x1, (lados + piso) / 2 + .2, 0); caja(.05, .78, .62, M.cristal, BA.x1 - .03, 1.42, 0);
    caja(1.5, .06, .3, teca(1.4, .8), -2.75, 1.42, 0); caja(1.4, .7, .1, M.gel, -2.75, 1.06, 0); // mesa
    for (const s of [-1, 1]) { const z = s * .62; caja(.26, .72, .3, M.gel, -4.32, piso + .36, z); const w = new T.Group(); w.position.set(-4.53, 1.52, z); w.rotation.set(0, Math.PI / 2, 0); w.rotation.z = 0; barco.add(w); pon(new T.TorusGeometry(.4, .016, 8, 44), M.acero, w); for (let k = 0; k < 5; k++) { const e = pon(new T.CylinderGeometry(.009, .009, .4, 6), M.acero, w); const a = k / 5 * 6.283 + .3; e.position.set(Math.cos(a) * .2, Math.sin(a) * .2, 0); e.rotation.z = a - Math.PI / 2; } }
    for (const s of [-1, 1]) for (const [x, rr] of [[-1.95, .085], [-3.2, .1]]) { const g = pon(new T.CylinderGeometry(rr * .78, rr, .17, 20), M.acero); g.position.set(x, lados + .25, s * (BA.z + .1)); } }

  // caseta
  { const x0 = -1.5, x1 = 3.35, an2 = t => mez(1.2, .5, Math.pow(t, 1.6)) * (1 - .55 * Math.pow(t, 9)), al = t => mez(.46, .16, Math.pow(t, 1.25)) * Math.pow(1 - Math.pow(t, 12), .5);
    const g = malla(70, 40, (t, w) => { const x = mez(x0, x1, t), a = w * Math.PI, c = Math.cos(a), s = Math.sin(a), n = .36, b = an2(t), z = -Math.sign(c) * Math.pow(Math.abs(c), n) * b * (1 - .13 * Math.pow(s, 1.6)), y = Math.pow(s, .5) * (al(t) + .05); return [x + .0, yCub(x, z) - .03 + y, z]; });
    { const p = g.attributes.uv, h = new Float32Array(p.count); for (let i = 0; i < p.count; i++) h[i] = Math.pow(Math.sin(p.getY(i) * Math.PI), .5); g.setAttribute('aH', new T.BufferAttribute(h, 1)); }
    const m = new T.MeshPhysicalMaterial({ color: 0xf0f0ed, roughness: .3, clearcoat: .5, clearcoatRoughness: .15, side: T.DoubleSide });
    m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aH;varying float vH;varying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvH=aH;vO=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vH;varying vec3 vO;float cr;').replace('#include <color_fragment>', `#include <color_fragment>
      cr=smoothstep(.40,.42,vH)*(1.-smoothstep(.80,.82,vH))*smoothstep(-1.15,-1.1,vO.x)*(1.-smoothstep(2.35,2.55,vO.x+vH*.3))*step(.34,abs(vO.z));cr*=1.-smoothstep(.02,.015,abs(vO.x-.55));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.01,.015,.02),cr);`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.05,cr);'); };
    pon(g, m); const yT = t => { const x = mez(x0, x1, t); return yCub(x, 0) + al(t) + .02; };
    for (const [x, w, d] of [[-.15, .5, .5], [1.9, .5, .5], [2.75, .34, .34]]) { const o = caja(w, .05, d, M.cristal, x, yT((x - x0) / (x1 - x0)) + .02, 0); o.rotation.z = -.05; }
    caja(.55, .045, .55, M.cristal, 4.15, yCub(4.15, 0) + .03, 0).rotation.z = .02;
    for (const s of [-1, 1]) pon(tubo([V3(-1.0, yT(.1) - .02, s * .84), V3(-.9, yT(.12) + .06, s * .83), V3(.3, yT(.36) + .06, s * .75), V3(1.7, yT(.66) + .06, s * .62), V3(1.8, yT(.68) - .02, s * .61)], .014, 40), M.acero); }
  // capota
  { const f = (t, w) => { const a = w * Math.PI, b = mez(.95, 1.12, t), y = Math.pow(Math.sin(a), .55); return [mez(-.55, -1.95, t) + (1 - Math.sin(a)) * .1 * t, 1.62 + y * mez(.12, .78, Math.pow(t, .55)), -Math.cos(a) * b * (1 - .1 * y)]; }; pon(malla(20, 36, f), M.lona); const f2 = (t, w) => { const p = f(mez(.12, .62, t), mez(.3, .7, w)); return [p[0], p[1] + .012, p[2]]; }; pon(malla(10, 20, f2), M.cristal); for (const t of [.55, 1]) { const p = []; for (let i = 0; i <= 16; i++) { const q = f(t, i / 16); p.push(V3(q[0], q[1] - .01, q[2])); } pon(tubo(p, .015, 40), M.acero); } }

  // candeleros, guardamancebos, púlpitos y regala
  const borde = (x, d = .07) => Math.max(.02, manga(enCub(x)) - d), sob = x => arrufo(enCub(x)) - .02;
  for (const s of [-1, 1]) {
    const xs = [-4.9, -3.3, -1.7, -.1, 1.5, 3.1, 4.5]; const hi = [], lo = [];
    for (const x of xs) { pon(tubo([V3(x, sob(x), s * borde(x)), V3(x, sob(x) + .64, s * (borde(x) + .02))], .0135, 1, 7), M.acero); hi.push(V3(x, sob(x) + .63, s * (borde(x) + .02))); lo.push(V3(x, sob(x) + .33, s * (borde(x) + .01))); }
    for (let i = 0; i < hi.length - 1; i++) { pon(tubo([hi[i], hi[i + 1]], .0055, 1, 5), M.acero); pon(tubo([lo[i], lo[i + 1]], .0045, 1, 5), M.acero); }
    pon(tubo([hi[6], V3(5.35, sob(5.35) + .68, s * (borde(5.35) + .08)), V3(5.95, sob(5.95) + .72, s * .22), V3(6.02, sob(6) + .72, s * .12)], .0145, 24), M.acero); for (const x of [5.2, 5.75]) pon(tubo([V3(x, sob(x), s * borde(x)), V3(x + .06, sob(x) + .69, s * (borde(x) + .06))], .0135, 1, 7), M.acero);
    pon(tubo([hi[0], V3(-5.6, sob(-5.6) + .66, s * borde(-5.6)), V3(-5.82, sob(-5.8) + .66, s * 1.5), V3(-5.84, sob(-5.8) + .66, s * .75)], .0145, 24), M.acero); for (const [x, z] of [[-5.55, borde(-5.55)], [-5.8, 1.45], [-5.8, .78]]) pon(tubo([V3(x, sob(x), s * z), V3(x, sob(x) + .66, s * z)], .0135, 1, 7), M.acero);
    const rg = []; for (let i = 0; i <= 60; i++) { const x = mez(-5.88, 5.98, i / 60); rg.push(V3(x, arrufo(enCub(x)) + .012, s * Math.max(.02, manga(enCub(x)) - .02))); } pon(tubo(rg, .021, 120, 6), M.alu);
  }
  // botalón y ancla
  pon(tubo([V3(5.2, 1.5, -.12), V3(6.62, 1.72, -.02)], .042, 1, 10), M.negro); { const a = caja(.42, .05, .1, M.acero, 6.05, 1.4, .13); a.rotation.z = .5; }

  // palo, crucetas, jarcia
  { const f = (t, w) => { const y = mez(1.55, ALTO, t), a = w * 6.2832, k = t > .72 ? mez(1, .72, (t - .72) / .28) : 1; return [PALO + Math.cos(a) * .115 * k, y, Math.sin(a) * .07 * k]; }; const m = M.alu.clone(); m.side = T.DoubleSide; pon(malla(40, 20, f), m);
    const cru = [[6.6, 1.12, .34], [11.3, .84, .28]], pie = s => V3(.62, 1.28, s * 1.74), tope = V3(PALO - .02, 16.6, 0);
    for (const s of [-1, 1]) { const pts = [pie(s)]; for (const [y, l, r2] of cru) { const e = V3(PALO - r2, y + .08, s * l); pts.push(e); const o = pon(tubo([V3(PALO, y, 0), e], .034, 1, 8), M.alu); o.scale.y = 1; } pts.push(tope); for (let i = 0; i < 3; i++) pon(tubo([pts[i], pts[i + 1]], .0062, 1, 5), M.acero); pon(tubo([V3(.55, 1.28, s * 1.7), V3(PALO, 6.55, 0)], .0055, 1, 5), M.acero); pon(tubo([pts[1], V3(PALO, 11.25, 0)], .0045, 1, 5), M.acero); }
    pon(tubo([tope, V3(-4.6, 5.0, 0)], .006, 1, 5), M.acero); for (const s of [-1, 1]) pon(tubo([V3(-4.6, 5.0, 0), V3(-5.75, 1.25, s * 1.3)], .006, 1, 5), M.acero);
    pon(tubo([V3(PALO, ALTO, 0), V3(PALO - .1, ALTO + .85, 0)], .006, 1, 5), M.negro); pon(tubo([V3(PALO, ALTO + .05, 0), V3(PALO + .42, ALTO + .22, 0)], .007, 1, 5), M.negro); { const v = caja(.3, .1, .01, M.negro, PALO + .36, ALTO + .32, 0); v.rotation.y = .8; } }
  const estay = new T.Group(); barco.add(estay); pon(tubo([V3(5.6, 1.55, 0), V3(1.12, 16.1, 0)], .012, 1, 6), M.acero, estay); { const d = pon(new T.CylinderGeometry(.13, .13, .16, 20), M.negro, estay); d.position.set(5.55, 1.72, 0); d.rotation.z = .3; }
  const enrollada = new T.Group(); barco.add(enrollada); { const a = V3(5.45, 1.95, 0), b = V3(1.25, 15.6, 0), p = []; for (let i = 0; i <= 14; i++) p.push(a.clone().lerp(b, i / 14)); const g = new T.TubeGeometry(new T.CatmullRomCurve3(p), 60, .075, 10); pon(g, M.lona, enrollada); }
  const botavara = new T.Group(); botavara.position.set(PALO - .14, 2.78, 0); barco.add(botavara); { const o = pon(new T.CapsuleGeometry(.085, 4.85, 6, 14), M.alu, botavara); o.rotation.z = Math.PI / 2; o.position.x = -2.48; o.scale.set(1.35, 1, .8); const v = pon(tubo([V3(-1.35, -.06, 0), V3(-.02, -.95, 0)], .028, 1, 8), M.alu, botavara); }
  const escotaM = new T.Group(), escotasP = new T.Group(), tangon = new T.Group(); barco.add(escotaM, escotasP, tangon);

  // ---------- telas ----------
  const uPleg = {}, telas = {};
  function matVela(k, trans, rug) {
    const m = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: rug, side: T.DoubleSide, sheen: k === 'spi' ? .35 : .1, sheenRoughness: .5, envMapIntensity: .9 });
    m.onBeforeCompile = s => {
      s.uniforms.uK = m.userData.k; s.uniforms.uT = uT; s.uniforms.uA = { value: k === 'spi' ? .05 : .012 };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aPleg;uniform float uK,uT,uA;').replace('#include <begin_vertex>', `vec3 transformed=mix(aPleg,position,uK);
        float bd=pow(abs(uv.x*2.-1.),5.)*.9+.35;transformed+=normal*uA*bd*uv.x*(1.05-uv.y)*sin(uv.x*9.+uv.y*5.-uT*4.2)*uK;
        transformed+=normal*uA*.6*(1.-uv.y)*sin(uT*1.3+uv.y*4.)*4.*uv.x*(1.-uv.x)*uK;`);
      s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', T.ShaderChunk.lights_physical_pars_fragment.replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );', `reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor )*${(1 - trans * .35).toFixed(2)};
        float atr=saturate(dot(-geometryNormal,directLight.direction));reflectedLight.directDiffuse += atr*directLight.color*BRDF_Lambert(material.diffuseColor*material.diffuseColor*.55+material.diffuseColor*.45)*${trans.toFixed(2)};`));
    };
    m.userData.k = { value: 1 }; m.customProgramCacheKey = () => k + trans; return m;
  }
  const dMat = () => { const m = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide }); return m; };
  function hazVela(k, tr, rug) { const m = matVela(k, tr, rug), o = new T.Mesh(new T.BufferGeometry(), m); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; const d = dMat(); d.onBeforeCompile = s => { s.uniforms.uK = m.userData.k; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aPleg;uniform float uK;').replace('#include <begin_vertex>', 'vec3 transformed=mix(aPleg,position,uK);'); }; o.customDepthMaterial = d; barco.add(o); return o; }
  const vMayor = hazVela('dac', .5, .62), vProa = hazVela('dac2', .5, .62), vSpi = hazVela('spi', .74, .46);

  function costura(c, b, pts, an2 = 2) { // línea cosida: tela doblada + dos hilos
    const tr = (x, l, col) => { x.strokeStyle = col; x.lineWidth = l; x.beginPath(); pts.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p[0], p[1])); x.stroke(); };
    tr(c, an2 * 3.2, 'rgba(60,66,72,.10)'); tr(c, an2 * .8, 'rgba(50,56,64,.26)'); tr(b, an2 * 3.2, 'rgba(255,255,255,.38)'); tr(b, an2 * .8, 'rgba(0,0,0,.6)');
  }
  function arrugas(b, w, h, pun, n, alfa) { for (const [x, y] of pun) for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, l = (.08 + Math.random() * .22) * h; b.strokeStyle = `rgba(${Math.random() < .5 ? 0 : 255},${Math.random() < .5 ? 0 : 255},0,${alfa * Math.random()})`; b.strokeStyle = Math.random() < .5 ? `rgba(0,0,0,${alfa * Math.random()})` : `rgba(255,255,255,${alfa * Math.random()})`; b.lineWidth = 2 + Math.random() * 9; b.beginPath(); b.moveTo(x, y); b.quadraticCurveTo(x + Math.cos(a) * l * .5 + (Math.random() - .5) * 40, y + Math.sin(a) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); b.stroke(); } }
  function pintaDacron(def, tipo) {
    const W = 1024, H = 2048, bc = document.createElement('canvas'); bc.width = W; bc.height = H; const b = bc.getContext('2d'); b.fillStyle = '#808080'; b.fillRect(0, 0, W, H);
    const c = lienzo(W, H, c => {
      c.fillStyle = '#f3f2ec'; c.fillRect(0, 0, W, H); const Y = v => (1 - v) * H, esc2 = v => W / Math.max(.25, def.cuerda(v)), ey = H / def.alto; // px por metro
      const N = tipo === 'mayor' ? 17 : 15; for (let i = 0; i < N; i++) { c.fillStyle = i % 2 ? 'rgba(210,206,190,.13)' : 'rgba(255,255,255,.2)'; c.fillRect(0, Y((i + 1) / N), W, H / N); }
      for (let i = 1; i < N; i++) { const y = Y(i / N), p = []; for (let k = 0; k <= 20; k++) p.push([k / 20 * W, y + Math.sin(k / 20 * Math.PI) * 10 - k * .9]); costura(c, b, p, 2); }
      // refuerzos radiales en los puños
      const puno = (u, v, R, a0, a1) => { for (const k of [1, .74, .5]) { const p = []; for (let i = 0; i <= 18; i++) { const a = mez(a0, a1, i / 18); p.push([u * W + Math.cos(a) * R * k * esc2(v), Y(v) - Math.sin(a) * R * k * ey]); } c.beginPath(); c.moveTo(u * W, Y(v)); p.forEach(q => c.lineTo(...q)); c.closePath(); c.fillStyle = 'rgba(214,208,190,.30)'; c.fill(); costura(c, b, p, 1.4); } for (let i = 1; i < 6; i++) { const a = mez(a0, a1, i / 6); costura(c, b, [[u * W, Y(v)], [u * W + Math.cos(a) * R * esc2(v), Y(v) - Math.sin(a) * R * ey]], 1.1); } };
      puno(0, 0, 1.15, 0, Math.PI / 2); puno(1, 0, 1.5, Math.PI / 2, Math.PI);
      { const p = [[0, 0], [0, 1.25 * ey], [W, 1.05 * ey], [W, 0]]; c.fillStyle = 'rgba(214,208,190,.4)'; c.beginPath(); p.forEach(q => c.lineTo(...q)); c.fill(); costura(c, b, [p[1], p[2]], 2); }
      // calados
      c.fillStyle = 'rgba(28,66,98,.85)'; for (const v of [.27, .5, .73]) { const y = Y(v); c.beginPath(); c.moveTo(W * .06, y); c.quadraticCurveTo(W * .5, y + 16, W * .94, y - 6); c.quadraticCurveTo(W * .5, y + 21, W * .06, y + 4); c.fill(); }
      if (tipo === 'mayor') { // sables y rizos
        for (const [v, l] of [[.2, 1], [.4, 1], [.6, 1], [.79, 1]]) { const y0 = Y(v), y1 = Y(v) - 34, q = l ? 0 : W * .55; c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(q, y0 - 11); c.lineTo(W, y1 - 11); c.lineTo(W, y1 + 11); c.lineTo(q, y0 + 11); c.fill(); for (const d of [-11, 11]) costura(c, b, [[q, y0 + d], [W, y1 + d]], 1.5); b.fillStyle = 'rgba(255,255,255,.3)'; b.beginPath(); b.moveTo(q, y0 - 9); b.lineTo(W, y1 - 9); b.lineTo(W, y1 + 9); b.lineTo(q, y0 + 9); b.fill(); }
        for (const v of [.135, .275]) { for (const u of [0, 1]) puno(u, v, .5, u ? Math.PI / 2 : -Math.PI / 2, u ? Math.PI * 1.5 : Math.PI / 2); for (let i = 1; i < 7; i++) { const x = i / 7 * W, y = Y(v); c.fillStyle = 'rgba(200,196,182,.7)'; c.beginPath(); c.ellipse(x, y, 13, 9, 0, 0, 7); c.fill(); c.fillStyle = '#6b737a'; c.beginPath(); c.ellipse(x, y, 4.5, 3.4, 0, 0, 7); c.fill(); } }
        for (let v = .03; v < .97; v += .055) { c.fillStyle = 'rgba(40,46,52,.75)'; c.fillRect(0, Y(v) - 4, 16, 9); }
      } else { c.fillStyle = '#1b4666'; const g = (u0, u1) => c.fillRect(u0 * W, 0, (u1 - u0) * W, H); c.beginPath(); c.moveTo(W * .925, H); c.lineTo(W, H); c.lineTo(W, 0); c.lineTo(W * .45, 0); c.lineTo(W * .86, H * .22); c.fill(); c.fillRect(0, H - .3 * ey, W, .3 * ey); costura(c, b, [[W * .925, H], [W * .86, H * .22], [W * .45, 0]], 2); costura(c, b, [[0, H - .3 * ey], [W, H - .3 * ey]], 2); }
      if (emb) { const pon2 = (u, v, m) => { const h = m * ey, w = m * emb.width / emb.height * esc2(v); c.drawImage(emb, u * W - w / 2, Y(v) - h / 2, w, h); }; if (tipo === 'mayor') pon2(.45, .69, 1.75); pon2(tipo === 'mayor' ? .16 : .13, tipo === 'mayor' ? .07 : .10, .5); }
      arrugas(b, W, H, [[0, H], [W, H], [W * .4, 0]], 26, .16);
      c.fillStyle = 'rgba(120,115,100,.06)'; for (let i = 0; i < 1500; i++) c.fillRect(Math.random() * W, Math.random() * H, 60, 1);
    });
    return [tex(c, an), tex(bc, an, false)];
  }
  // spi: el color lo elige el cliente
  const cs = document.createElement('canvas'), bs = document.createElement('canvas'); cs.width = cs.height = bs.width = bs.height = movil ? 1024 : 2048; const tS = tex(cs, an), tB = tex(bs, an, false);
  function pintaSpi(def, dis, col) {
    const W = cs.width, k = W / 2048, c = cs.getContext('2d'), b = bs.getContext('2d'), [A, B, C] = col, S = 2048; c.setTransform(k, 0, 0, k, 0, 0); b.setTransform(k, 0, 0, k, 0, 0); b.fillStyle = '#808080'; b.fillRect(0, 0, S, S);
    const poli = (p, f) => { c.fillStyle = f; c.beginPath(); p.forEach(q => c.lineTo(q[0] * S, (1 - q[1]) * S)); c.closePath(); c.fill(); c.strokeStyle = f; c.lineWidth = 1.5; c.stroke(); };
    const cos = (p, l = 2) => costura(c, b, p.map(q => [q[0] * S, (1 - q[1]) * S]), l);
    c.fillStyle = C; c.fillRect(0, 0, S, S); const v1 = .37, v2 = .60, comba = u => .035 * 4 * u * (1 - u);
    if (dis === 'triradial') {
      const G = 7; for (let i = 0; i < G; i++) { const p = [[i / G, 1.01]]; for (let j = 0; j <= 6; j++) { const u = (i + j / 6) / G; p.push([u, v2 + comba(u)]); } p.push([(i + 1) / G, 1.01]); poli(p, i % 2 ? B : A); }
      const F = 5; for (const s of [0, 1]) for (let i = 0; i < F; i++) { const q = i / F, w = (i + 1) / F, bd = t => t < .62 ? [mez(0, .5, t / .62), v1 + comba(mez(0, .5, t / .62))] : [.5, mez(v1 + .035, -.01, (t - .62) / .38)], p = [[0, -.0]]; for (let j = 0; j <= 8; j++) p.push(bd(mez(q, w, j / 8))); poli(p.map(([u, v]) => [s ? 1 - u : u, v]), i % 2 ? A : B); }
      for (let i = 1; i < G; i++) cos([[i / G, 1], [i / G, v2 + comba(i / G)]]); for (const vv of [v1, mez(v1, v2, .34), mez(v1, v2, .67), v2]) { const p = []; for (let j = 0; j <= 20; j++) p.push([j / 20, vv + comba(j / 20)]); cos(p, vv === v1 || vv === v2 ? 3 : 2); }
      for (const s of [0, 1]) for (let i = 1; i < F; i++) { const t = i / F, q = t < .62 ? [mez(0, .5, t / .62), v1 + comba(mez(0, .5, t / .62))] : [.5, mez(v1 + .035, 0, (t - .62) / .38)]; cos([[s, 0], [s ? 1 - q[0] : q[0], q[1]]]); } cos([[.5, 0], [.5, v1 + .035]]);
    } else if (dis === 'franjas') {
      const L = [A, B, C, A, B, C, A]; const n = L.length; L.forEach((f, i) => { const y0 = i / n, y1 = (i + 1) / n, p = []; for (let j = 0; j <= 16; j++) p.push([j / 16, y0 + (i ? comba(j / 16) : -.01)]); for (let j = 16; j >= 0; j--) p.push([j / 16, y1 + comba(j / 16)]); poli(p, f); }); for (let i = 1; i < n * 2; i++) { const p = []; for (let j = 0; j <= 20; j++) p.push([j / 20, i / n / 2 + comba(j / 20)]); cos(p, i % 2 ? 1.6 : 2.6); }
    } else { poli([[0, 0], [1, 0], [1, 1], [0, 1]], A); for (let i = 1; i < 12; i++) { const p = []; for (let j = 0; j <= 20; j++) p.push([j / 20, i / 12 + comba(j / 20)]); cos(p, 2); } }
    // refuerzos y cintas de borde
    for (const [x, y] of [[0, S], [S, S], [S / 2, 0]]) for (const R of [210, 150, 95]) { c.fillStyle = 'rgba(255,255,255,.10)'; c.beginPath(); c.arc(x, y, y ? R : R * 1.6, 0, 7); c.fill(); b.strokeStyle = 'rgba(0,0,0,.5)'; b.lineWidth = 3; b.beginPath(); b.arc(x, y, y ? R : R * 1.6, 0, 7); b.stroke(); }
    c.fillStyle = 'rgba(20,30,45,.55)'; c.fillRect(0, 0, 13, S); c.fillRect(S - 13, 0, 13, S); c.fillRect(0, S - 13, S, 13);
    // emblema en la franja central, blanco o azul según el fondo
    if (emb) { const v = .487, h = 1.95 / def.alto * S, w = 1.95 * emb.width / emb.height / def.ancho * S * .95, t = lienzo(256, 403, (q, a, z) => { q.drawImage(emb, 0, 0, a, z); const f = dis === 'triradial' ? C : dis === 'liso' ? A : A, n = parseInt(f.slice(1), 16), lu = (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11; q.globalCompositeOperation = 'source-in'; q.fillStyle = lu > 150 ? '#0b3f61' : '#ffffff'; q.fillRect(0, 0, a, z); }); c.drawImage(t, S / 2 - w / 2, (1 - v - .012) * S - h / 2, w, h); }
    arrugas(b, S, S, [[0, S], [S, S], [S / 2, 0]], 46, .2); for (let i = 0; i < 60; i++) { b.strokeStyle = `rgba(${i % 2 ? 255 : 0},${i % 2 ? 255 : 0},${i % 2 ? 255 : 0},.06)`; b.lineWidth = 20 + Math.random() * 50; const x = Math.random() * S; b.beginPath(); b.moveTo(x, 0); b.bezierCurveTo(x + 100, S * .3, x - 160, S * .6, x + (Math.random() - .5) * 500, S); b.stroke(); }
    tS.needsUpdate = tB.needsUpdate = true;
  }
  vSpi.material.map = tS; vSpi.material.bumpMap = tB; vSpi.material.bumpScale = 4.2;

  let modo = op.modo || 'asim', diseno = op.diseno || 'triradial', colores = op.colores || ['#0f5f8f', '#ffffff', '#ffc72c'];
  const cacheTela = {}; const vieja = g => g.geometry.dispose();
  let objetivo = 0, escora = 0;
  function cuerdas(def, m) {
    for (const g of [escotaM, escotasP, tangon]) while (g.children.length) { g.children[0].geometry.dispose(); g.remove(g.children[0]); }
    const a = m.boom * Math.PI / 180, fb = V3(PALO - .14 - Math.cos(a) * 3.1, 2.68, Math.sin(a) * 3.1);
    for (const z of [-.1, .1]) pon(tubo([fb, V3(-1.05, 2.12, .15 + z)], .009, 1, 5), M.caboAzul, escotaM);
    const P = def.baluma(0), A = def.gratil(0);
    if (m.proa === 'genova') { pon(tubo([P, V3(-.9, 1.42, 1.5), V3(-1.95, 1.62, 1.15)], .009, 30, 5), M.caboAzul, escotasP); }
    else { pon(tubo([P, P.clone().lerp(V3(-5.3, 1.3, 1.62), .5).add(V3(0, -.18, .1)), V3(-5.3, 1.3, 1.62), V3(-3.2, 1.5, 1.14)], .009, 40, 5), M.caboAzul, escotasP); }
    if (m.proa === 'sim') { pon(tubo([V3(PALO + .12, 3.35, 0), A], .05, 1, 12), M.alu, tangon); const c = V3(PALO, 3.35, 0).lerp(A, .5); pon(tubo([c, V3(PALO, 6.3, 0)], .006, 1, 5), M.cabo, tangon); pon(tubo([A, V3(-4.6, 1.35, -1.75)], .009, 1, 5), M.caboAzul, tangon); pon(tubo([A, V3(5.2, 1.5, -.3)], .007, 1, 5), M.cabo, tangon); }
    else if (m.proa !== 'genova') pon(tubo([A, V3(6.55, 1.72, -.02)], .012, 1, 5), M.cabo, tangon);
  }
  const DEF = { genova, asim, sim, code };
  let anim = null;
  function monta() {
    const m = MODOS[modo], dm = mayor(m.boom, m.giro), dp = DEF[m.proa](); vieja(vMayor); vMayor.geometry = geoVela(dm);
    if (!cacheTela.mayor) { const [a, b] = pintaDacron(dm, 'mayor'); Object.assign(vMayor.material, { map: a, bumpMap: b, bumpScale: 2.6 }); vMayor.material.needsUpdate = true; cacheTela.mayor = 1; }
    const gen = m.proa === 'genova'; vProa.visible = gen; vSpi.visible = !gen; enrollada.visible = !gen;
    if (gen) { vieja(vProa); vProa.geometry = geoVela(dp); if (!cacheTela.proa) { const [a, b] = pintaDacron(dp, 'genova'); Object.assign(vProa.material, { map: a, bumpMap: b, bumpScale: 2.6 }); vProa.material.needsUpdate = true; cacheTela.proa = 1; } }
    else { vieja(vSpi); vSpi.geometry = geoVela(dp, 56, 80); pintaSpi(dp, diseno, colores); }
    botavara.rotation.y = m.boom * Math.PI / 180; cuerdas(dp, m); objetivo = m.escora * Math.PI / 180;
  }

  // ---------- mar ----------
  const espejo = new T.WebGLRenderTarget(512, 512, { type: T.HalfFloatType, samples: 0 }), camE = new T.PerspectiveCamera(), matE = new T.Matrix4();
  const mar = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ uniforms: { uSol, uT, uE: { value: espejo.texture }, uM: { value: matE }, uR: { value: agTex }, uEsc: { value: 0 }, uV: { value: 1 } }, vertexShader: `uniform mat4 uM;varying vec3 vP;varying vec4 vE;void main(){vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;vE=uM*p;gl_Position=projectionMatrix*viewMatrix*p;}`, fragmentShader: `
    uniform vec3 uSol;uniform float uT,uEsc;uniform sampler2D uE,uR;varying vec3 vP;varying vec4 vE;${CIELO}
    vec3 n4(vec2 p){float t=uT;vec2 f=vec2(t*2.3,0.);vec3 a=texture2D(uR,(p+f)*.021+vec2(t*.004,t*.007)).rgb,b=texture2D(uR,((p+f)*mat2(.8,.6,-.6,.8))*.057+vec2(-t*.011,t*.009)).rgb,c=texture2D(uR,((p+f)*mat2(.3,-.95,.95,.3))*.17+vec2(t*.02,-t*.013)).rgb,d=texture2D(uR,((p+f)*mat2(.6,.8,-.8,.6))*.52+vec2(t*.04,t*.03)).rgb;return vec3((a.rg-.502)*.50+(b.rg-.502)*.82+(c.rg-.502)*.86+(d.rg-.502)*.50,a.b*.35+b.b*.4+c.b*.25);}
    float mang(float x){float t=clamp((x+5.9)/11.95,0.,1.);return t<.38?1.86*(1.-.16*pow((.38-t)/.38,2.)):1.86*pow(max(0.,1.-pow((t-.38)/.6,2.)),1.05);}
    void main(){
      vec3 V=cameraPosition-vP;float dist=length(V);V/=dist;vec3 q=n4(vP.xz);float at=1./(1.+dist*.0065);
      vec3 N=normalize(vec3(-q.x*1.15*at,1.,-q.y*1.15*at));
      float F=.02+.98*pow(1.-max(dot(N,V),0.),5.);F=mix(F,min(F,.62),smoothstep(40.,500.,dist));
      vec3 R=reflect(-V,N);R.y=abs(R.y);vec3 rc=cielo(normalize(R));
      vec2 e=vE.xy/vE.w;vec2 ds2=N.xz*vec2(.30,.62)*.21;vec4 es=vec4(0.);for(int i=0;i<5;i++){float k=float(i)*.28+.35;es+=texture2D(uE,clamp(e+ds2*k+vec2(0.,(float(i)-2.)*.0035),.002,.998));}es*=.2;
      float bor=smoothstep(0.,.04,e.x)*smoothstep(1.,.96,e.x)*smoothstep(1.,.96,e.y);rc=mix(rc,es.rgb/max(es.a,.02),es.a*bor*.92);
      vec3 hondo=vec3(.006,.074,.150),claro=vec3(.012,.225,.315);
      float cres=smoothstep(.38,.72,q.z);vec3 ag=mix(hondo,claro,cres*.42+.16*max(dot(N,uSol),0.));ag+=claro*.34*pow(max(dot(-V,normalize(uSol*vec3(1,.0,1))),0.),3.)*cres;
      vec3 c=mix(ag,rc,F);
      vec3 H=normalize(uSol+V);float br=pow(max(dot(N,H),0.),420.)*3.4+pow(max(dot(N,H),0.),70.)*.10;c+=vec3(1.,.93,.8)*br*(1.-smoothstep(150.,900.,dist)*.7);
      // espuma: amurada, bigotes de proa y estela
      vec2 p=vP.xz;p.y-=uEsc;vec2 fl=vec2(uT*3.1,0.);float e1=texture2D(uR,(p+fl)*.24).b,e2=texture2D(uR,(p+fl*1.05)*.71+.3).b,e3=texture2D(uR,(p+fl*.9)*.075+.6).b;float gr=e1*.5+e2*.34+e3*.36;
      float az=abs(p.y),m=mang(p.x);float esp=0.;
      float cerca=az-m;float enX=smoothstep(-6.4,-5.6,p.x)*smoothstep(6.0,5.2,p.x);
      esp+=enX*smoothstep(.62,.0,cerca)*step(-.6,cerca)*mix(.95,.55,smoothstep(4.,-2.,p.x));
      float dp=5.7-p.x;float bw=.12+dp*.27;esp+=smoothstep(.0,.5,dp)*exp(-dp*.105)*smoothstep(.34+dp*.045,0.,abs(az-bw-.15))*1.05;
      float ds=-5.3-p.x;float an=1.35+ds*.055;esp+=smoothstep(-.4,.5,ds)*exp(-ds*.040)*smoothstep(an+.5,an-.7,az)*(.62+.5*smoothstep(an-1.1,an-.1,az));
      float fo=smoothstep(1.02-esp*.78,1.24-esp*.62,gr+esp*.36);fo=clamp(fo,0.,1.);
      c=mix(c,claro*1.5+.05,clamp(esp,0.,1.)*.34);c=mix(c,vec3(.93,.96,.97)*(.62+.38*max(dot(normalize(vec3(-q.x*2.5,1.,-q.y*2.5)),uSol),0.)*1.35),fo*.9);
      float bl=smoothstep(.655,.70,texture2D(uR,(vP.xz*vec2(.6,1.)+vec2(uT*1.4,0.))*.031).b)*smoothstep(.56,.66,e2*.6+q.z*.4)*smoothstep(700.,60.,dist);c=mix(c,vec3(.88,.93,.95),bl*.75);
      vec3 hz=cielo(normalize(vec3(-V.x,.004,-V.z)));c=mix(c,hz,smoothstep(200.,1650.,dist)*.60);
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }));
  mar.rotation.x = -Math.PI / 2; mar.scale.set(3400, 3400, 1); mar.renderOrder = -1; esc.add(mar);
  const planoC = [new T.Plane(V3(0, 1, 0), .02)], vacio = new T.Color(0, 0, 0);
  function reflejo() {
    camara.updateMatrixWorld(); const p = camara.position; camE.projectionMatrix.copy(camara.projectionMatrix); camE.projectionMatrixInverse.copy(camara.projectionMatrixInverse);
    const d = new T.Vector3(); camara.getWorldDirection(d); camE.position.set(p.x, -p.y, p.z); camE.up.set(0, 1, 0); camE.lookAt(p.x + d.x, -p.y - d.y, p.z + d.z); camE.updateMatrixWorld(); camE.matrixWorldInverse.copy(camE.matrixWorld).invert();
    matE.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(camE.projectionMatrix).multiply(camE.matrixWorldInverse);
    mar.visible = cielo.visible = false; const tm = r.toneMapping, au = r.shadowMap.autoUpdate; r.toneMapping = T.NoToneMapping; r.shadowMap.autoUpdate = false; r.clippingPlanes = planoC; r.setRenderTarget(espejo); r.setClearColor(vacio, 0); r.clear(); r.render(esc, camE); r.setRenderTarget(null); r.clippingPlanes = []; r.toneMapping = tm; r.shadowMap.autoUpdate = au; mar.visible = cielo.visible = true;
  }

  // ---------- cámara ----------
  let yaw = op.yaw ?? .62, alt = .115, vel = 0, quieto = 0, arr = null, W = 0, H = 0, desvio = op.desvio || (() => [0, 0]);
  function medir() {
    const b = canvas.getBoundingClientRect(); if (!b.width) return; W = b.width; H = b.height; const dpr = Math.min(devicePixelRatio || 1, op.dpr || (movil ? 1.8 : 1.5)); r.setPixelRatio(dpr); r.setSize(W, H, false);
    camara.aspect = W / H; const [dx, dy] = desvio(W, H); camara.setViewOffset(W, H, -dx, -dy, W, H); camara.updateProjectionMatrix(); const q = Math.min(1, dpr * .5); espejo.setSize(Math.round(W * q), Math.round(H * q));
  }
  function pos() { const libre = op.ancho ? op.ancho(W, H) : W, porAlto = 10.4 / Math.tan(15 * Math.PI / 180), porAncho = 8.7 / (Math.tan(15 * Math.PI / 180) * (libre / H)); const D = Math.max(porAlto, porAncho) * (op.zoom || 1); camara.position.set(1.6 + Math.cos(yaw) * D * Math.cos(alt), Math.max(1.7, 7.6 + D * (Math.sin(alt) - .10)), Math.sin(yaw) * D * Math.cos(alt)); camara.lookAt(1.6, 7.75, 0); }
  canvas.style.touchAction = 'pan-y';
  canvas.addEventListener('pointerdown', e => { arr = [e.clientX, e.clientY]; vel = 0; quieto = 1e9; canvas.setPointerCapture?.(e.pointerId); canvas.style.cursor = 'grabbing'; });
  canvas.addEventListener('pointermove', e => { if (!arr) return; const dx = e.clientX - arr[0], dy = e.clientY - arr[1]; arr = [e.clientX, e.clientY]; yaw += dx * .0068; vel = dx * .0068 * 60; if (e.pointerType === 'mouse') alt = lim(alt + dy * .003, .07, .62); });
  const fin = () => { if (!arr) return; arr = null; quieto = 3; canvas.style.cursor = 'grab'; }; canvas.addEventListener('pointerup', fin); canvas.addEventListener('pointercancel', fin); canvas.style.cursor = 'grab';

  let visto = true, ant = 0, t = 0, vivo = true; new IntersectionObserver(e => { visto = e[0].isIntersecting; }).observe(canvas); new ResizeObserver(medir).observe(canvas); medir(); monta(); escora = objetivo;
  const GIRO = .19; // rad por segundo, unos 11 grados
  function cuadro(ms, forzar) {
    const dt = Math.min(.05, (ms - ant) / 1000 || .016); ant = ms; if (!W) medir(); if (!W) return; t += dt; uT.value = reducido ? 2 : t;
    if (!arr) { if (quieto > 0) { quieto -= dt; yaw += vel * dt; vel *= Math.exp(-dt * 3); } else if (!reducido && !op.fijo) yaw += GIRO * dt; }
    if (anim) { anim.t += dt; const m = anim.v.material.userData.k, k = lim(anim.t / 1.15); m.value = 1 - Math.pow(1 - k, 3) * (1 - .0) - Math.sin(k * 9) * .03 * (1 - k); vMayor.material.userData.k.value = mez(.86, 1, suave(0, 1, k)); if (k >= 1) { m.value = 1; vMayor.material.userData.k.value = 1; anim = null; } }
    escora += (objetivo - escora) * (1 - Math.exp(-dt * 1.8)); const s = reducido ? 0 : 1; giro.rotation.x = escora + s * Math.sin(t * .83) * .013; giro.rotation.z = s * Math.sin(t * .67 + 1) * .011 + .006; giro.position.y = s * Math.sin(t * .95) * .055 - .02; mar.material.uniforms.uEsc.value = Math.sin(escora) * .12;
    pos(); if (reducido && !forzar && !arr && quieto <= 0 && cuadro.hecho > 3 && !anim && Math.abs(objetivo - escora) < .002) return; cuadro.hecho = (cuadro.hecho || 0) + 1; r.shadowMap.needsUpdate = true; r.shadowMap.autoUpdate = true; r.render(esc, camara, null); }
  // el reflejo va antes que la imagen final; una sola pasada de sombras por fotograma
  function pinta(ms, f) { pos(); if (W) { r.shadowMap.autoUpdate = false; reflejo(); } cuadro(ms, f); }
  function bucle(ms) { if (!vivo) return; requestAnimationFrame(bucle); if (visto && !document.hidden) pinta(ms); else ant = ms; }
  pinta(0, true); if (!op.parado) requestAnimationFrame(bucle);

  return {
    modo(m) { if (!MODOS[m] || m === modo) return; modo = m; monta(); cuadro.hecho = 0; if (!reducido) { const v = MODOS[m].proa === 'genova' ? vProa : vSpi; v.material.userData.k.value = 0; anim = { v, t: 0 }; } },
    color(c, d) { colores = c.slice(); if (d) diseno = d; cuadro.hecho = 0; if (MODOS[modo].proa !== 'genova') pintaSpi(DEF[MODOS[modo].proa](), diseno, colores); },
    yaw(v) { yaw = v; quieto = 0; }, alt(v) { alt = v; }, foto(tt = 2) { t = tt; escora = objetivo; anim = null; for (let i = 0; i < 3; i++) pinta(ant, true); }, medir, info: () => ({ modo, yaw, calls: r.info.render.calls, tri: r.info.render.triangles }), para() { vivo = false; r.dispose(); },
  };
}
