// El símbolo de Fiscalisy en 3D, sin librerías: una f y una i de tubo que se inclinan hasta cruzarse.
// Medidas sacadas de su logo: 100 px = 1 unidad, el suelo es y = 0 y el origen está entre los dos pies.
const R = .79, RP = .825, Z = .75, S2 = Math.SQRT1_2, PI = Math.PI;
const F0 = [-1.935, R], I0 = [1.935, R], ARCO = { c: [3.225, 3.48], r: 1.74 };
const TRAV = [[.525, 5.15], [2.895, 2.77]], PALO_I = [[-1.125, 3.86], I0], PUNTO = [-2.445, 5.15];
export const PIVOTE = .85;

const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
export const rampa = L => { const P = L.map(([k, h]) => [k, hex(h)]); return v => { let i = 0; while (i < P.length - 2 && v > P[i + 1][0]) i++; const [a, x] = P[i], [b, y] = P[i + 1], f = Math.min(1, Math.max(0, (v - a) / (b - a))); return x.map((c, j) => lin(c + (y[j] - c) * f)); }; };
// Degradados leídos punto a punto de su logo (x o y en píxeles del original)
const gF = rampa([[31, '#ec1824'], [140, '#ec164a'], [245, '#ee0a72'], [330, '#ef2f78'], [385, '#f04a72'], [439, '#f26669'], [475, '#f37a5d'], [511, '#fa8e50'], [548, '#f9a241'], [584, '#fbb730'], [627, '#fcc81e']]);
const gT = rampa([[34, '#ee1a26'], [72, '#e91838'], [104, '#ec164a'], [136, '#ec135a'], [168, '#eb0f67'], [200, '#ec0c7c'], [233, '#ef237a'], [265, '#f04275'], [297, '#f25e6c'], [329, '#f57a5b'], [361, '#f7974b'], [393, '#fab035'], [430, '#fcc81d']]);
const gI = rampa([[193, '#3556b2'], [236, '#3c66ba'], [273, '#4271c1'], [311, '#4280c9'], [349, '#468fd3'], [386, '#4c9ddc'], [424, '#50a5ce'], [462, '#52aab8'], [499, '#54aea2'], [537, '#59b38d'], [575, '#5cb875'], [612, '#61bd5a'], [655, '#5dc236']]);
const gP = rampa([[57, '#3a5ab6'], [81, '#407cc4'], [101, '#4694d6'], [120, '#51a8c6'], [140, '#57b09a'], [159, '#5eb96c'], [178, '#65c436'], [222, '#63bb29']]);
const cF = (x, y) => gF(628 - 100 * y), cT = (x, y) => gT(628 - 100 * y), cI = x => gI(383.5 + 100 * x), cP = x => gP(139 + 100 * x);

// ---------- geometría: un tubo con las puntas redondas que sigue un camino plano
export const recta = (a, b, n) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return Array.from({ length: n + 1 }, (_, i) => [a[0] + dx * i / n, a[1] + dy * i / n, dx / l, dy / l]); };
export const arco = (c, r, a0, a1, n) => { const s = Math.sign(a1 - a0); return Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), -Math.sin(a) * s, Math.cos(a) * s]; }); };
export function tubo(cam, r, z, color, lados = 56, tapa = 16) {
  const an = [], p0 = cam[0], p1 = cam.at(-1);
  for (let j = 0; j < tapa; j++) { const a = -PI / 2 + PI / 2 * j / tapa; an.push([...p0, Math.cos(a), Math.sin(a)]); }
  for (const p of cam) an.push([...p, 1, 0]);
  for (let j = 1; j <= tapa; j++) { const a = PI / 2 * j / tapa; an.push([...p1, Math.cos(a), Math.sin(a)]); }
  const V = [], I = [], n = lados + 1;
  for (const [x, y, tx, ty, k, s] of an) for (let i = 0; i <= lados; i++) {
    const a = 2 * PI * i / lados, c = Math.cos(a) * k, b = Math.sin(a) * k, nx = -ty * c + tx * s, ny = tx * c + ty * s, X = x + nx * r, Y = y + ny * r;
    V.push(X, Y, z + b * r, nx, ny, b, ...color(X, Y));
  }
  for (let j = 0; j < an.length - 1; j++) for (let i = 0; i < lados; i++) { const a = j * n + i; I.push(a, a + 1, a + n, a + 1, a + n + 1, a + n); }
  return { V: new Float32Array(V), I: new Uint32Array(I) };
}
const une = (...G) => { const V = [], I = []; for (const g of G) { const b = V.length / 9; for (const v of g.V) V.push(v); for (const i of g.I) I.push(i + b); } return { V: new Float32Array(V), I: new Uint32Array(I) }; };

const finA = [ARCO.c[0] - ARCO.r * S2, ARCO.c[1] + ARCO.r * S2], finB = [ARCO.c[0] + ARCO.r * S2, ARCO.c[1] + ARCO.r * S2], finC = [finB[0] + .07, finB[1] - .07];
const camF = [...recta(F0, finA, 60), ...arco(ARCO.c, ARCO.r, PI * .75, PI * .25, 48).slice(1), ...recta(finB, finC, 3).slice(1)];
const esfera = r => tubo([[-.0005, 0, 1, 0], [.0005, 0, 1, 0]], r, 0, cP, 56, 28);

// Los mismos tubos en forma de cápsulas, para calcular sombras, rebotes y reflejos exactos
const pa = a => [ARCO.c[0] + ARCO.r * Math.cos(a), ARCO.c[1] + ARCO.r * Math.sin(a)];
const caps = [
  [F0, finA, -Z, R, 0, cF, 0], [pa(PI * .75), pa(PI * .583), -Z, R, 0, cF, 0], [pa(PI * .583), pa(PI * .417), -Z, R, 0, cF, 0], [pa(PI * .417), finC, -Z, R, 0, cF, 0],
  [...TRAV, Z, R, 1, cT, 0], [...PALO_I, Z, R, 2, cI, 1], [[-.004, 0], [.004, 0], 0, RP, 3, cP, 2]];
const NC = caps.length;

// ---------- sombreadores
const COMUN = `#version 300 es
precision highp float;precision highp int;
#define NC ${NC}
uniform vec3 ojo;uniform vec4 A[NC],B[NC];uniform vec3 Ca[NC],Cm[NC],Cb[NC];
const vec3 L=vec3(-.4358,.7845,.4413);
vec3 tinta(int i,float h){return h<.5?mix(Ca[i],Cm[i],h*2.):mix(Cm[i],Cb[i],h*2.-1.);}
float tapaCap(vec3 p,vec3 n,vec3 a,vec3 b,float r,out float h){vec3 ba=b-a,q=p-a;h=clamp(dot(q,ba)/dot(ba,ba),0.,1.);vec3 d=q-h*ba;float l=max(length(d),r);float o=1.-max(0.,dot(-d,n))*r*r/(l*l*l);return sqrt(o*o*o);}
float sombraCap(vec3 o,vec3 d,vec3 a,vec3 b,float r,float k){vec3 ba=b-a,oa=o-a;float od=dot(oa,d),db=dot(d,ba),bb=dot(ba,ba),ob=dot(oa,ba);vec2 t=vec2(-od*bb+db*ob,ob-od*db)/(bb-db*db);t.x=max(t.x,.0001);t.y=clamp(t.y,0.,1.);float e=length(a+ba*t.y-o-d*t.x)-r;float s=clamp(k*e/t.x+.5,0.,1.);return s*s*(3.-2.*s);}
float cortaCap(vec3 ro,vec3 rd,vec3 p,vec3 q,float r){vec3 ba=q-p,oa=ro-p;float bb=dot(ba,ba),bd=dot(ba,rd),bo=dot(ba,oa),dO=dot(rd,oa),oo=dot(oa,oa);float a=bb-bd*bd,b=bb*dO-bo*bd,c=bb*oo-bo*bo-r*r*bb,h=b*b-a*c;if(h>=0.){float t=(-b-sqrt(h))/a,y=bo+t*bd;if(y>0.&&y<bb)return t;vec3 oc=y<=0.?oa:ro-q;b=dot(rd,oc);c=dot(oc,oc)-r*r;h=b*b-c;if(h>0.)return -b-sqrt(h);}return -1.;}
float caja(vec2 p,vec2 b,float s){vec2 q=smoothstep(b+s,b-s,abs(p));return q.x*q.y;}
vec3 estudio(vec3 d,float r){
  vec3 c=mix(vec3(.60,.62,.65),vec3(.26,.27,.30),smoothstep(-.1,.9,d.y));
  c=mix(c,vec3(.74,.75,.77),smoothstep(.06,-.3,d.y));
  c*=mix(1.,.5,smoothstep(-.1,.95,d.z));
  if(d.y>.02){vec2 q=d.xz/d.y;c+=vec3(1.,.99,.965)*12.*caja(q-vec2(-.66,.60),vec2(.66,.44),.11+r);}
  if(d.x<-.02){vec2 q=d.yz/-d.x;c+=vec3(.95,.98,1.)*4.4*caja(q-vec2(.40,.28),vec2(.60,.15),.10+r);}
  if(d.x>.02){vec2 q=d.yz/d.x;c+=vec3(1.)*3.*caja(q-vec2(.5,-.10),vec2(.7,.15),.12+r);}
  return c;}
// choque del rayo con los demás tubos: color ya iluminado del punto que se refleja
bool choca(vec3 o,vec3 d,int yo,out vec3 col,out float t){t=1e5;int g=-1;for(int i=0;i<NC;i++){if(int(B[i].w+.5)==yo)continue;float x=cortaCap(o,d,A[i].xyz,B[i].xyz,A[i].w);if(x>0.&&x<t){t=x;g=i;}}if(g<0)return false;vec3 p=o+d*t,a=A[g].xyz,ba=B[g].xyz-a;float h=clamp(dot(p-a,ba)/dot(ba,ba),0.,1.);vec3 n=normalize(p-a-h*ba);col=tinta(g,h)*(mix(.5,.92,n.y*.5+.5)+.55*max(dot(n,L),0.))+estudio(reflect(d,n),.25)*.05;return true;}
vec3 tono(vec3 c){float x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<.76)return c;float d=.24,q=1.-d*d/(p+d-.76);c*=q/p;return mix(c,vec3(q),1.-1./(.15*(p-q)+1.));}
vec3 srgb(vec3 c){c=max(c,0.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
`;
const VO = `#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec3 c;uniform mat4 M,VP;out vec3 w,N,C,Q;void main(){vec4 q=M*vec4(p,1.);w=q.xyz;N=mat3(M)*n;C=c;Q=p;gl_Position=VP*q;}`;
const FO = COMUN + `in vec3 w,N,C,Q;out vec4 o;uniform int yo;uniform float suelo;
float hs(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float rd(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){
  vec3 n=normalize(N),v=normalize(ojo-w);
  vec3 q=Q*2.6;n=normalize(n+.016*vec3(rd(q)-.5,rd(q+7.3)-.5,rd(q+13.1)-.5));
  float oc=1.,so=1.;vec3 reb=vec3(0.);
  for(int i=0;i<NC;i++){float h;float x=tapaCap(w,n,A[i].xyz,B[i].xyz,A[i].w,h);oc*=x;reb+=(1.-x)*tinta(i,h);if(int(B[i].w+.5)!=yo)so=min(so,sombraCap(w+n*.01,L,A[i].xyz,B[i].xyz,A[i].w,2.2));}
  float cerca=suelo*smoothstep(1.9,0.,w.y)*max(-n.y,0.);
  vec3 luz=mix(vec3(.80,.795,.79),vec3(.80,.81,.83),n.y*.5+.5)*(1.-.5*cerca)*oc;
  luz+=vec3(1.,.985,.96)*.52*max(dot(n,L),0.)*so+reb*.5;float som=clamp(1.-dot(luz,vec3(.333)),0.,1.);vec3 K=pow(max(C,vec3(.0005)),vec3(1.+.30*som));K*=mix(1.,1.16,som);
  float nv=max(dot(n,v),0.),fr=.04+.96*pow(1.-nv,5.);
  vec3 r=reflect(-v,n),e;float t;vec3 g;
  if(choca(w+n*.01,r,yo,g,t))e=g;
  else{e=estudio(r,0.);if(r.y<0.&&suelo>.5){vec3 s=w+r*(w.y/-r.y);float x=1.,h;for(int i=0;i<NC;i++)x*=tapaCap(s,vec3(0,1,0),A[i].xyz,B[i].xyz,A[i].w,h);e*=mix(.35,1.,x);}}
  vec3 c=K*luz*(1.-fr)+e*fr*mix(.55,1.,oc)+estudio(r,.45)*.012*oc;
  o=vec4(srgb(tono(c)),1.);}`;
const VS = `#version 300 es
layout(location=0)in vec3 p;uniform mat4 VP;out vec3 w;void main(){w=p;gl_Position=VP*vec4(p,1.);}`;
const FS = COMUN + `in vec3 w;out vec4 o;uniform float reflejo,piso;
void main(){
  float oc=1.,so=1.;vec3 reb=vec3(0.),up=vec3(0,1,0);
  for(int i=0;i<NC;i++){float h;float x=tapaCap(w,up,A[i].xyz,B[i].xyz,A[i].w,h);oc*=x;reb+=(1.-x)*tinta(i,h);so=min(so,sombraCap(w+up*.002,L,A[i].xyz,B[i].xyz,A[i].w,.78));}
  float d=length((w.xz-vec2(${PIVOTE},0.))*vec2(1.,1.15)),borde=1.-smoothstep(4.5,9.5,d);
  float os=(1.-oc*mix(1.,so,.38*piso))*borde;
  vec3 c=vec3(.10,.115,.145)*os*.92+reb*.085*borde;float a=clamp(os*.92,0.,1.);
  vec3 v=normalize(w-ojo),r=vec3(v.x,-v.y,v.z),g;float t;
  if(choca(w,r,-1,g,t)){float f=(.05+.95*pow(1.-r.y,5.))*reflejo*exp(-t*.42)*borde;c=mix(c,g,f);a=mix(a,1.,f);}
  o=vec4(srgb(c/max(a,.001))*a,a);}`;

// ---------- matrices (por columnas)
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const mueve = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
const giraY = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); };
const giraZ = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };
const punto = (m, x, y, z) => [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]];
const persp = (fov, asp, n, f) => { const t = 1 / Math.tan(fov / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); };
const mira = (e, c) => { const n = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, z = n([e[0] - c[0], e[1] - c[1], e[2] - c[2]]), x = n([z[2], 0, -z[0]]), y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]], d = v => v[0] * e[0] + v[1] * e[1] + v[2] * e[2]; return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -d(x), -d(y), -d(z), 1]); };

// ---------- la entrada, como función del tiempo (segundos)
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), suave = t => t * t * (3 - 2 * t), tramo = (t, a, b) => lim((t - a) / (b - a));
const G = 46; // gravedad en unidades/s²
const cae = (t, h, reb, n) => { // altura de algo que cae desde h y rebota n veces
  if (t < 0) return h; let tf = Math.sqrt(2 * h / G); if (t < tf) return h - G * t * t / 2; t -= tf; let v = G * tf * reb;
  for (let i = 0; i < n; i++) { const d = 2 * v / G; if (t < d) return v * t - G * t * t / 2; t -= d; v *= reb; } return 0; };
export const DURA = 3.1;
export function pose(t) {
  const yf = cae(t, 9, .16, 1), yi = cae(t - .14, 9, .16, 1), q = tramo(t, 1.52, 2.16), an = q * q * (1.7 - .7 * q);
  // al llegar a los 45° chocan y tiemblan un poco
  const gol = t > 2.16 ? Math.exp(-(t - 2.16) * 9) * Math.sin((t - 2.16) * 38) * .035 : 0, inc = PI / 4 * (1 - an) + gol;
  const zi = 1.9 * suave(tramo(t, 1.45, 1.75)) * (1 - tramo(t, 1.98, 2.17) ** 2);
  const alto = cae(t - .5, 8, .46, 4), pasa = t > 1.6 && t < 2.7 ? Math.sin(PI * tramo(t, 1.6, 2.7)) : 0;
  return { yf, yi, inc, zi, alto: alto + pasa * .55, rueda: 2 * PI * suave(tramo(t, 1.6, 2.7)), zoom: 1 - suave(tramo(t, 1.62, 2.95)), piso: 1 - lim(Math.min(yf, yi) / 2.5) };
}

export function crea(cv, op = {}) {
  const gl = cv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!op.foto });
  if (!gl) return null;
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); } return p; };
  const po = prog(VO, FO), ps = prog(VS, FS); gl.linkProgram(po); gl.linkProgram(ps);
  for (const p of [po, ps]) if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(p) || gl.getAttachedShaders(p).map(s => gl.getShaderInfoLog(s)).join('\n')); return null; }
  const u = p => { const m = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i).name.replace('[0]', ''); m[a] = gl.getUniformLocation(p, a); } return m; }, uo = u(po), us = u(ps);
  const malla = g => { const a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, g.V, gl.STATIC_DRAW); for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 36, i * 12); } gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.I, gl.STATIC_DRAW); return { a, n: g.I.length }; };
  const mF = malla(tubo(camF, R, -Z, cF)), mT = malla(tubo(recta(...TRAV, 60), R, Z, cT)), mI = malla(tubo(recta(...PALO_I, 60), R, Z, cI)), mP = malla(esfera(RP));
  const sue = gl.createVertexArray(); gl.bindVertexArray(sue); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-10, 0, -9, 12, 0, -9, -10, 0, 9, 12, 0, 9]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
  const A = new Float32Array(NC * 4), B = new Float32Array(NC * 4), Ca = [], Cm = [], Cb = [];
  for (const [a, b, , , , c] of caps) { Ca.push(...c(...a)); Cm.push(...c((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)); Cb.push(...c(...b)); }
  for (const [p, m] of [[po, uo], [ps, us]]) { gl.useProgram(p); gl.uniform3fv(m.Ca, Ca); gl.uniform3fv(m.Cm, Cm); gl.uniform3fv(m.Cb, Cb); }
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
  // cam: { x, y } centro de lo que se ve, ancho y alto que tienen que caber (en unidades); marco = encuadre mayor que el lienzo, para recortar
  function pinta(p, giro, cam, alza = .1) {
    const [vx, vy, W, H] = cam.marco || [0, 0, cv.width, cv.height], asp = W / H, fov = 24 * PI / 180, tn = Math.tan(fov / 2);
    const dist = Math.max(cam.alto / 2 / tn, cam.ancho / 2 / tn / asp), c = [cam.x, cam.y, 0], ojo = [cam.x, cam.y + dist * Math.sin(alza), dist * Math.cos(alza)];
    const pr = persp(fov, asp, 1, 90); pr[8] = cam.dx || 0; pr[9] = cam.dy || 0;
    const VP = mul(pr, mira(ojo, c)), raiz = mul(mueve(PIVOTE, 0, 0), mul(giraY(giro), mueve(-PIVOTE, 0, 0)));
    const eje = (o, a, y, z) => mul(raiz, mul(mueve(o[0], o[1] + y, z), mul(giraZ(a), mueve(-o[0], -o[1], 0)))), MF = eje(F0, p.inc, p.yf, 0), MI = eje(I0, -p.inc, p.yi, p.zi);
    // el punto va siempre en la prolongación de la i, más la altura de sus botes
    const d = [PUNTO[0] - I0[0], PUNTO[1] - I0[1]], ca = Math.cos(-p.inc), sa = Math.sin(-p.inc), px = I0[0] + d[0] * ca - d[1] * sa, py = I0[1] + d[0] * sa + d[1] * ca, MP = mul(raiz, mul(mueve(px, py + p.alto, Z + p.zi), giraZ(p.rueda || 0)));
    const Ms = [MF, MI, MP];
    caps.forEach(([a, b, z, r, q, , g], i) => { A.set([...punto(Ms[g], a[0], a[1], z), r], i * 4); B.set([...punto(Ms[g], b[0], b[1], z), q], i * 4); });
    gl.viewport(vx, vy, W, H); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(po); gl.uniformMatrix4fv(uo.VP, false, VP); gl.uniform3fv(uo.ojo, ojo); gl.uniform4fv(uo.A, A); gl.uniform4fv(uo.B, B); gl.uniform1f(uo.suelo, 1); gl.disable(gl.BLEND);
    for (const [m, M, q] of [[mI, MI, 2], [mT, MF, 1], [mF, MF, 0], [mP, MP, 3]]) { gl.uniformMatrix4fv(uo.M, false, M); gl.uniform1i(uo.yo, q); gl.bindVertexArray(m.a); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_INT, 0); }
    if (cam.sinSuelo) return;
    gl.useProgram(ps); gl.uniformMatrix4fv(us.VP, false, VP); gl.uniform3fv(us.ojo, ojo); gl.uniform4fv(us.A, A); gl.uniform4fv(us.B, B); gl.uniform1f(us.reflejo, .55); gl.uniform1f(us.piso, p.piso ?? 1); gl.enable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.bindVertexArray(sue); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.enable(gl.CULL_FACE);
  }
  return { gl, pinta, malla, po, uo, NC };
}
