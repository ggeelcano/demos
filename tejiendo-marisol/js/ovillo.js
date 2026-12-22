// Ovillo 3D de la portada: hebras de verdad (cada vuelta es un tubo), sin librerías.
// La hebra suelta queda en el suelo, como en el logo, y al cambiar de color el tinte sube por ella hasta el ovillo.
const lin = c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
const hexLin = h => [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16) / 255));
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const uni = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
const azar = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

const NB = 24;               // tandas de vueltas
const RH = .036;             // grosor de la hebra (el ovillo mide 1)
const LUZ = uni([-.55, .85, .75]);

const COMUN = `
vec3 aSRGB(vec3 c){ c=c/(1.+c*.18)*1.12; return mix(c*12.92, 1.055*pow(max(c,vec3(.0031)),vec3(1./2.4))-.055, step(.0031308,c)); }
float ruido(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); 
  #define H(q) fract(sin(dot(q,vec2(41.3,289.1)))*43758.5453)
  return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y); }
vec3 hebra(vec3 alb, vec3 n, vec3 t, vec3 s, vec3 V, float L, float v, float hueco, float sombra, vec3 nEsf){
  float lejos = smoothstep(.02,.40,dot(nEsf,V));                       // cerca del borde no se distinguen los cabos
  float f = 6.28318*(L/.094) + v*4.1;
  float q = abs(sin(f*.5));                                             // 0 = surco entre dos cabos
  float surco = smoothstep(.0,.42,q);
  float fib = ruido(vec2(f*2.3, L*7.+v*1.5))*.55 + ruido(vec2(f*6.5+3., L*22.+v*5.))*.45;
  float mota = ruido(vec2(L*3.1+7., v*.8));
  float dg = cos(f*.5)*sign(sin(f*.5));
  vec3 nn = normalize(n - lejos*(t*.30+s*.34)*dg*(1.-surco*.55) + (fib-.5)*.42*lejos*(s*.8+t*.35));
  float d = dot(nn, LUZ);
  float dif = clamp((d+.42)/1.42,0.,1.); dif = mix(dif,dif*dif,.45);
  float forma = clamp((dot(nEsf,LUZ)+.62)/1.62,0.,1.); forma = mix(forma,forma*forma,.62);
  float cielo = .5+.5*nn.y;
  float oc = hueco*mix(1.,mix(.60,1.,surco),lejos);
  vec3 tinte = pow(max(alb,vec3(.004)), vec3(1.+.55*(1.-oc*mix(.7,1.,sombra))));   // en lo hondo el color se satura, no se ensucia
  vec3 luz = dif*forma*mix(.42,1.,sombra)*vec3(1.36,1.31,1.24) + mix(vec3(.20,.18,.20),vec3(.44,.45,.49),cielo)*mix(.60,1.,sombra)*mix(.72,1.,forma);
  vec3 c = tinte*luz*mix(.40,1.,oc)*(.90+.20*fib)*(.96+.08*mota);
  float borde = pow(1.-max(dot(nEsf,V),0.), 2.6);
  c += (alb*.75+.07)*borde*.30*(.35+.65*forma);                         // pelusa a contraluz
  return c;
}`;

const VS_OV = `#version 300 es
precision highp float;
in vec2 uv; in vec4 eje; in vec4 dat;   // eje.xyz + distancia al centro; capa, fase, ancho, grosor
uniform mat4 VP; uniform mat3 G; uniform vec3 C, OJO; uniform float NCAP;
out vec3 vN,vT,vS,vE,vP,vEl; out float vL,vV; flat out float vK;
void main(){
  vec3 a=eje.xyz; float k=dat.x, u=uv.x, v=uv.y;
  float d=eje.w + .009*sin(u*3.+dat.y) + .004*sin(u*7.+dat.y*3.7+eje.w*40.);
  float ro=sqrt(max(1.-d*d,0.));
  vec3 b=normalize(abs(a.y)<.9?cross(a,vec3(0,1,0)):cross(a,vec3(1,0,0))), c=cross(a,b);
  vec3 n0=a*d+(cos(u)*b+sin(u)*c)*ro, t=-sin(u)*b+cos(u)*c, s=cross(t,n0);
  float r=dat.w;
  float R=.965+.0016*k; R*=1.+.016*sin(2.3*n0.x+1.1)+.014*sin(3.1*n0.y+n0.z*1.7)+.012*sin(2.7*n0.z-.6);
  vec3 pl=n0*R + r*(cos(v)*n0+sin(v)*s);
  vec3 P=C+G*pl; vEl=n0; vE=G*n0; vT=G*t; vS=G*s; vN=G*(cos(v)*n0+sin(v)*s); vP=P; vL=u*ro+dat.y; vV=v; vK=k;
  vec4 q=VP*vec4(P,1.);
  float cara=dot(vE,normalize(OJO-P));
  // la vuelta de encima siempre tapa a la de debajo; la cara de atrás no se pinta
  float z = cara<-.42 ? 1.5 : cara<0. ? .93-cara*.12 : (NCAP-k)/NCAP*.9 - cos(v)*.007 - cara*.12;
  q.z=z*q.w; gl_Position=q;
}`;
const FS_OV = `#version 300 es
precision highp float;
in vec3 vN,vT,vS,vE,vP,vEl; in float vL,vV; flat in float vK; out vec4 o;
uniform vec3 OJO,LUZ,CA,CB; uniform float FR; uniform vec4 BD[${NB}]; uniform float OF[${NB}];
${COMUN}
void main(){
  vec3 nE=normalize(vE), V=normalize(OJO-vP), nl=normalize(vEl);
  float som=1.;
  for(int m=0;m<${NB};m++){ if(float(m)<=vK) continue; float x=abs(dot(nl,BD[m].xyz)-OF[m])-BD[m].w; if(x>-.02) som*=1.-.70*exp(-max(x,0.)/.045); }
  vec3 n=normalize(vN);
  float hueco=smoothstep(-.05,.78,dot(n,nE));
  float s=vP.y+1.+ruido(vEl.xz*7.)*.22;
  float m=smoothstep(FR-.10,FR+.06,s+1.2);
  vec3 alb=mix(CB,CA,m); alb*=1.-.28*smoothstep(.16,0.,abs(s+1.2-FR));
  float suelo=smoothstep(-1.02,-.35,vP.y);
  vec3 c=hebra(alb,n,normalize(vT),normalize(vS),V,vL,vV,hueco,som*mix(.5,1.,suelo),nE);
  o=vec4(aSRGB(c*mix(.70,1.,suelo)),1.);
}`;
const VS_H = `#version 300 es
precision highp float;
in vec3 p; in vec3 n; in vec3 t; in vec2 lv; uniform mat4 VP; uniform float PLANO; out vec3 vN,vT,vP; out float vL,vV;
void main(){ vec3 q=p; if(PLANO>0.){ float h=p.y+1.034; q=vec3(p.x+h*.30+n.x*PLANO, -1.034, p.z-h*.25+n.z*PLANO+.02); }
  vN=n;vT=t;vP=q;vL=lv.x;vV=lv.y; gl_Position=VP*vec4(q,1.); if(PLANO>0.) gl_Position.z=.5*gl_Position.w; }`;
const FS_H = `#version 300 es
precision highp float;
in vec3 vN,vT,vP; in float vL,vV; out vec4 o;
uniform vec3 OJO,LUZ,CA,CB; uniform float FR,PLANO,LT,CX;
${COMUN}
void main(){
  if(vL>CX) discard;
  float s=(1.-vL/LT)*1.2; // el tinte entra por la punta suelta
  if(PLANO>0.){ float a=.075; o=vec4(vec3(.16,.09,.20)*a,a); return; }
  float ff=(vL/LT); float m=smoothstep(FR-.05,FR+.03,ff*1.2);
  vec3 alb=mix(CB,CA,m); vec3 V=normalize(OJO-vP), n=normalize(vN),t=normalize(vT);
  vec3 c=hebra(alb,n,t,normalize(cross(t,n)),V,vL,vV,mix(.5,1.,smoothstep(-1.,.4,n.y)),1.,normalize(mix(vec3(0,1,0),n,.35)));
  o=vec4(aSRGB(c),1.);
}`;
const VS_S = `#version 300 es
in vec2 p; uniform mat4 VP; uniform vec3 C; out vec2 q; void main(){ q=p; gl_Position=VP*vec4(C.x+.16+p.x*1.75,-1.035,C.z-.10+p.y*1.45,1.); }`;
const FS_S = `#version 300 es
precision highp float; in vec2 q; out vec4 o; uniform vec3 CB; void main(){ float d=length(q); float a=.55*exp(-d*d*7.)+.30*exp(-d*d*2.6); a*=smoothstep(1.,.6,d); vec3 c=mix(vec3(.10,.05,.13),CB*.35,.35); o=vec4(c*a,a); }`;
const VS_N = `#version 300 es
precision highp float; in vec3 p; uniform mat4 VP; uniform vec3 C; out vec3 n; void main(){ n=p; gl_Position=VP*vec4(C+p*.95,1.); }`;
const FS_N = `#version 300 es
precision highp float; in vec3 n; out vec4 o; uniform vec3 CB; ${COMUN} void main(){ vec3 a=pow(max(CB,vec3(.004)),vec3(1.5)); o=vec4(aSRGB(a*(.16+.30*clamp(dot(normalize(n),LUZ)*.5+.5,0.,1.))),1.); }`;
const VS_P = `#version 300 es
precision highp float; in vec3 p; in vec2 e; uniform mat4 VP; uniform mat3 G; uniform vec3 C,OJO; out float a; out float y;
void main(){ vec3 n=G*normalize(p); vec3 P=C+G*p; vec3 V=normalize(OJO-P); float c=dot(n,V); a=e.x*smoothstep(-.30,-.02,c)*mix(1.,.20,smoothstep(.0,.55,c)); y=n.y; gl_Position=VP*vec4(P,1.); }`;
const FS_P = `#version 300 es
precision highp float; in float a; in float y; out vec4 o; uniform vec3 CB; ${COMUN} void main(){ vec3 c=aSRGB(CB*(.74+.46*y)+.03); float k=a*.42; o=vec4(c*k,k); }`;

export function crear(lienzo, { color = '#8b3fc4', quieto = false } = {}) {
  const gl = lienzo.getContext('webgl2', { alpha: true, antialias: true, stencil: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl) return null;
  const movil = matchMedia('(max-width: 760px)').matches;
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const U = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); U[a.name.replace('[0]', '')] = gl.getUniformLocation(p, a.name); } return { p, U }; };
  const pre = s => s.replace('uniform vec3 OJO,LUZ,CA,CB;', `uniform vec3 OJO,CA,CB; const vec3 LUZ=vec3(${LUZ.map(x => x.toFixed(5)).join(',')});`);
  const conLuz = s => s.includes('const vec3 LUZ') ? s : s.replace('precision highp float;', `precision highp float; const vec3 LUZ=vec3(${LUZ.map(x => x.toFixed(5)).join(',')});`);
  const pO = prog(VS_OV, pre(FS_OV)), pH = prog(VS_H, pre(FS_H)), pS = prog(VS_S, FS_S), pP = prog(VS_P, conLuz(FS_P)), pN = prog(VS_N, conLuz(FS_N));
  const buf = (d, t = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); return b; };
  const at = (pr, n, sz, st, of, div = 0) => { const l = gl.getAttribLocation(pr.p, n); if (l < 0) return; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, sz, gl.FLOAT, false, st * 4, of * 4); gl.vertexAttribDivisor(l, div); };

  // --- vueltas del ovillo
  const rnd = azar(20), inst = [], bd = new Float32Array(NB * 4);
  let ant = [0, 0, 1];
  for (let k = 0; k < NB; k++) {
    let a; do { a = uni([rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1]); } while (Math.abs(a[0] * ant[0] + a[1] * ant[1] + a[2] * ant[2]) > .72);
    ant = a; const n = k > NB - 5 ? 5 + (rnd() * 3 | 0) : k > NB - 11 ? 7 + (rnd() * 3 | 0) : 11, paso = RH * 1.80, off = (rnd() - .5) * (k > NB - 9 ? .5 : .15), fase = rnd() * 6.28;
    // cada tanda va centrada en «off»: la sombra usa la banda equivalente alrededor del eje
    for (let j = 0; j < n; j++) { const ej = uni(a.map(x => x + (rnd() - .5) * .055)); inst.push([...ej, off + (j - (n - 1) / 2) * paso + (rnd() - .5) * RH * .35, k + j / n * .8, fase + j * .21, 0, RH * (.93 + rnd() * .13)]); }
    bd.set([...a, n / 2 * paso], k * 4); bd[k * 4 + 3] = n / 2 * paso; inst._o = inst._o || []; inst._o.push(off);
  }
  inst.sort((x, y) => y[4] - x[4]);              // de fuera a dentro: lo tapado no se calcula
  const NU = movil ? 104 : 150, NV = movil ? 5 : 7, uv = [], ix = [];
  for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) uv.push(i / NU * Math.PI * 2, (j / NV * 2 - 1) * 1.75);
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
  const vO = gl.createVertexArray(); gl.bindVertexArray(vO); buf(new Float32Array(uv)); at(pO, 'uv', 2, 2, 0); buf(new Float32Array(inst.flat())); at(pO, 'eje', 4, 8, 0, 1); at(pO, 'dat', 4, 8, 4, 1); buf(new Uint16Array(ix), gl.ELEMENT_ARRAY_BUFFER);

  // --- hebra suelta por el suelo (Catmull-Rom)
  let vH, nH = 0, LT = 1, camino = [];
  function hebraSuelta(pts) {
    const cr = (a, b, c, d, t) => a.map((_, i) => .5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t * t * t));
    const P = []; for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < 34; j++) P.push(cr(pts[Math.max(i - 1, 0)], pts[i], pts[i + 1], pts[Math.min(i + 2, pts.length - 1)], j / 34)); P.push(pts.at(-1));
    const M = 9, v = [], id = []; let L = 0;
    P.forEach((p, i) => { const t = uni([0, 1, 2].map(k => P[Math.min(i + 1, P.length - 1)][k] - P[Math.max(i - 1, 0)][k])); const s = uni(cruz(t, [0, 1, 0])), n = cruz(s, t); if (i) L += Math.hypot(...[0, 1, 2].map(k => p[k] - P[i - 1][k]));
      for (let j = 0; j <= M; j++) { const a = j / M * 6.2832, nn = [0, 1, 2].map(k => Math.cos(a) * n[k] + Math.sin(a) * s[k]); v.push(...p.map((x, k) => x + nn[k] * RH), ...nn, ...t, L, a); } });
    for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; id.push(a, a + 1, b, b, a + 1, b + 1); }
    vH = gl.createVertexArray(); gl.bindVertexArray(vH); buf(new Float32Array(v)); at(pH, 'p', 3, 11, 0); at(pH, 'n', 3, 11, 3); at(pH, 't', 3, 11, 6); at(pH, 'lv', 2, 11, 9); buf(new Uint16Array(id), gl.ELEMENT_ARRAY_BUFFER); nH = id.length; LT = L; let l = 0; camino = P.map((p, i) => { if (i) l += Math.hypot(...[0, 1, 2].map(k => p[k] - P[i - 1][k])); return [l, p[0], p[2]]; });
  }
  // --- pelusa
  const pel = []; { const r = azar(7), N = movil ? 1100 : 2400; for (let i = 0; i < N; i++) { let n = uni([r() * 2 - 1, r() * 2 - 1, r() * 2 - 1]), p = n.map(x => x * 1.0), d = uni([r() * 2 - 1, r() * 2 - 1, r() * 2 - 1]), l = .018 + r() * r() * .05; for (let j = 0; j < 3; j++) { const q = p.map((x, k) => x + (d[k] * .75 + n[k] * .55) * l * .6); pel.push(...p, 1 - j / 3, 0, ...q, 1 - (j + 1) / 3, 0); p = q; d = uni(d.map(x => x + (r() - .5) * 1.1)); } } }
  const vP = gl.createVertexArray(); gl.bindVertexArray(vP); buf(new Float32Array(pel)); at(pP, 'p', 3, 5, 0); at(pP, 'e', 2, 5, 3);
  const vS = gl.createVertexArray(); gl.bindVertexArray(vS); buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])); at(pS, 'p', 2, 2, 0);

  const esf = [], ie = []; for (let i = 0; i <= 24; i++) for (let j = 0; j <= 36; j++) { const a = i / 24 * Math.PI, b = j / 36 * Math.PI * 2; esf.push(Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)); if (i < 24 && j < 36) { const q = i * 37 + j; ie.push(q, q + 37, q + 1, q + 1, q + 37, q + 38); } }
  const vN = gl.createVertexArray(); gl.bindVertexArray(vN); buf(new Float32Array(esf)); at(pN, 'p', 3, 3, 0); buf(new Uint16Array(ie), gl.ELEMENT_ARRAY_BUFFER);

  // --- estado
  let CA = hexLin(color), CB = CA, FR = 9, W = 0, H = 0, VP, ojo, C = [0, 0, 0], giro = .4, inc = .16, vel = .35, toca = false, tSuelta = -9e9, vivo = true, roto = false, parado = false;
  let entrada = quieto ? 1 : 0, tE = 0;
  function medir() {
    const r = lienzo.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, movil ? 2 : 1.75); W = Math.max(2, r.width * dpr | 0); H = Math.max(2, r.height * dpr | 0); if (lienzo.width !== W || lienzo.height !== H) { lienzo.width = W; lienzo.height = H; }
    const st = getComputedStyle(lienzo), px = parseFloat(st.getPropertyValue('--ov-x')) || .5, tam = parseFloat(st.getPropertyValue('--ov-r')) || .4, py = parseFloat(st.getPropertyValue('--ov-y')) || .5; // centro (fracción) y radio (fracción del alto)
    const fov = .42, f = 1 / Math.tan(fov / 2), asp = W / H, dist = f / (tam * 2);
    const al = .20; ojo = [0, Math.sin(al) * dist, Math.cos(al) * dist];
    const z = uni(ojo), x = uni(cruz([0, 1, 0], z)), y = cruz(z, x), dt = a => -(a[0] * ojo[0] + a[1] * ojo[1] + a[2] * ojo[2]);
    const V = new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, dt(x), dt(y), dt(z), 1]);
    const n = dist - 3 > .1 ? dist - 3 : .1, fa = dist + 9;
    const Pm = new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, -(px * 2 - 1), -(1 - py * 2), -(fa + n) / (fa - n), -1, 0, 0, -2 * fa * n / (fa - n), 0]);
    VP = mul(Pm, V); 
    const s = -1.034 + RH, est = +st.getPropertyValue('--ov-est') === 1 || W / H < 1.15, sx = px * 2 - 1, sy = 1 - py * 2;
    const suelo = ([fx, fy, alto = 0]) => { const X = (fx * 2 - 1 - sx) * asp / f, Y = (1 - fy * 2 - sy) / f, d = [0, 1, 2].map(k => x[k] * X + y[k] * Y - z[k]), q = (s + alto - ojo[1]) / d[1]; return [0, 1, 2].map(k => ojo[k] + d[k] * q); };
    const pts = (est
      ? [[-.06, .925], [.07, .965], [.19, .915], [.30, .885], [.40, .925], [.47, .93]]
      : [[-.03, .865], [.05, .905], [.13, .90], [.205, .845], [.235, .79], [.20, .765], [.165, .80], [.18, .87, .085], [.25, .925], [.35, .915], [.44, .86], [.52, .845], [.60, .885], [px - .055, .90]]).map(suelo);
    pts.push([-.12, s + .01, .30], [.05, s + .03, .06]);
    hebraSuelta(pts);
  }
  // centro del ovillo cuando ha soltado «l» de hebra: media del camino alrededor, para que no dé tirones en el bucle
  const centro = l => { let x = 0, z = 0, w = 0; for (const [q, a, b] of camino) { const g = Math.exp(-(((q - l) / 1.5) ** 2)); x += a * g; z += b * g; w += g; } const f = Math.min(Math.max((l - LT + 2.2) / 2.2, 0), 1), k = 1 - f * f * (3 - 2 * f); return [x / w * k, 0, (z / w - .1) * k]; };
  let hechos = 1e9;
  const eul = () => { const cy = Math.cos(giro), sy = Math.sin(giro), cx = Math.cos(inc), sx = Math.sin(inc); let G = [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy]; if (entrada < 1) { const a = -C[0], c = Math.cos(a), s = Math.sin(a); const R = [c, s, 0, -s, c, 0, 0, 0, 1], o = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) o.push(R[i] * G[j * 3] + R[3 + i] * G[j * 3 + 1] + R[6 + i] * G[j * 3 + 2]); G = o; } return new Float32Array(G); };
  function pinta() {
    gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const G = eul(), usa = q => { gl.useProgram(q.p); const U = q.U; U.VP && gl.uniformMatrix4fv(U.VP, false, VP); U.G && gl.uniformMatrix3fv(U.G, false, G); U.C && gl.uniform3fv(U.C, C); U.OJO && gl.uniform3fv(U.OJO, ojo); U.CA && gl.uniform3fv(U.CA, CA); U.CB && gl.uniform3fv(U.CB, CB); U.FR && gl.uniform1f(U.FR, FR); return U; };
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST);
    usa(pS); gl.bindVertexArray(vS); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    let U = usa(pH); gl.uniform1f(U.LT, LT); gl.uniform1f(U.CX, hechos); gl.bindVertexArray(vH); gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); for (const w of [.010, .020, .032, .046, .062]) { gl.clear(gl.STENCIL_BUFFER_BIT); gl.uniform1f(U.PLANO, w); gl.drawElements(gl.TRIANGLES, nH, gl.UNSIGNED_SHORT, 0); } gl.disable(gl.STENCIL_TEST);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.uniform1f(U.PLANO, 0); gl.drawElements(gl.TRIANGLES, nH, gl.UNSIGNED_SHORT, 0);
    gl.clear(gl.DEPTH_BUFFER_BIT); usa(pN); gl.bindVertexArray(vN); gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT); gl.drawElements(gl.TRIANGLES, ie.length, gl.UNSIGNED_SHORT, 0); gl.disable(gl.CULL_FACE); gl.clear(gl.DEPTH_BUFFER_BIT); U = usa(pO); gl.uniform1f(U.NCAP, NB + 1); gl.uniform4fv(U.BD, bd); gl.uniform1fv(U.OF, inst._o); gl.bindVertexArray(vO); gl.drawElementsInstanced(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0, inst.length);
    gl.disable(gl.DEPTH_TEST); usa(pP); gl.bindVertexArray(vP); gl.drawArrays(gl.LINES, 0, pel.length / 5);
  }
  let ult = 0, pend = 0;
  function paso(t) {
    pend = 0; if (!vivo || roto) return; const dt = Math.min((t - ult) / 1000, .05); ult = t; let sigue = !quieto;
    if (entrada < 1) { tE += dt; const k = Math.min(tE / 2.1, 1); entrada = k; const e = 1 - (1 - k) ** 2.6; hechos = LT * e; C = centro(hechos); if (k === 1) { hechos = 1e9; C = [0, 0, 0]; } }
    else if (!toca) { const auto = quieto || parado || t - tSuelta < 3000 ? 0 : .35; if (parado && Math.abs(vel) < .004) sigue = false; vel += (auto - vel) * Math.min(dt * (parado ? 8 : 2.2), 1); giro += vel * dt; }
    if (FR < 4) { FR += dt * 3.1; sigue = true; if (FR >= 4) { CA = CB; } }
    pinta(); if (sigue) pide();
  }
  const pide = () => { if (!pend && vivo) pend = requestAnimationFrame(t => { if (t - ult > 200) ult = t - 16; paso(t); }); };
  if (quieto) C = [0, 0, 0]; else C = [-9, 0, 0];
  medir(); pide();
  new ResizeObserver(() => { medir(); if (entrada < 1) return pide(); pinta(); }).observe(lienzo);
  new IntersectionObserver(e => { vivo = e[0].isIntersecting; pide(); }).observe(lienzo);
  lienzo.addEventListener('webglcontextlost', e => { e.preventDefault(); roto = true; lienzo.dispatchEvent(new CustomEvent('ovillo-fuera')); });
  // --- girarlo con el dedo o el ratón (solo en horizontal, para no robar el desplazamiento de la página)
  let xa = 0, ya = 0;
  const zona = lienzo.parentElement.querySelector('.ov-tacto') || lienzo;
  zona.addEventListener('pointerdown', e => { toca = true; xa = e.clientX; ya = e.clientY; vel = 0; pide(); zona.setPointerCapture(e.pointerId); });
  zona.addEventListener('pointermove', e => { if (!toca) return; const r = zona.clientHeight / 2; const dx = (e.clientX - xa) / r; giro += dx; inc = Math.max(-.5, Math.min(.8, inc + (e.clientY - ya) / r * .6)); vel = dx * 30; xa = e.clientX; ya = e.clientY; quieto ? pinta() : pide(); });
  const suelta = () => { if (toca) { toca = false; tSuelta = performance.now(); vel = Math.max(-4, Math.min(4, vel)); } };
  zona.addEventListener('pointerup', suelta); zona.addEventListener('pointercancel', suelta);
  return { tinte(hex) { const n = hexLin(hex); if (FR < 4) CA = CA.map((x, i) => x + (CB[i] - x) * Math.min(FR / 3.4, 1)); else CA = CB; CB = n; if (quieto) { CA = n; FR = 9; pinta(); } else { FR = -.1; pide(); } }, parar(v) { parado = v; pide(); }, gl };
}
