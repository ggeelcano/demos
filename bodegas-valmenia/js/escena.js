// La botella sobre el canto rodado de la viña, a cualquier hora del día.
// Las piedras vienen calculadas rayo a rayo (una imagen por cada luz) y aquí se mezclan en directo; la botella, el cielo y los reflejos se calculan punto por punto.
const RAIZ = new URL('../img/3d/', import.meta.url).href, G = Math.PI / 180;
export const VINOS = { // etiqueta: ángulos y alturas medidos en sus fotos
  maz: { et: [73.7, 75.5, .3450, .7418], cap: [.026, .085, .40], tin: [.030, .085, .42], claro: 1, corte: .190 },
  cri: { et: [76.4, 76.4, .4603, .7898], cap: [.026, .095, .46], tin: [.035, .100, .47], claro: 1, corte: .187 },
  rob: { et: [73.7, 69.2, .4142, .7381], cap: [.52, .022, .026], tin: [.60, .030, .035], claro: 0, corte: .193 } };
// las horas: soles (fuerza y color), cielo, luna, calor de las piedras
const K = [
  { t: 0, w: [1, 0, 0, 0], az: -42, el: 50, sol: [1.95, 1.80, 1.56], amb: [.30, .38, .52], cen: [.085, .235, .60], hor: [.50, .68, .90], halo: [.10, .10, .09], vin: [.80, .78, .72], rel: [.34, .36, .40], luna: 0, cal: 0, est: 0, exp: 1 },
  { t: .24, w: [0, 1, 0, 0], az: -86, el: 30, sol: [2.25, 1.88, 1.36], amb: [.29, .35, .46], cen: [.095, .225, .54], hor: [.66, .72, .80], halo: [.30, .25, .17], vin: [.95, .82, .60], rel: [.33, .32, .33], luna: 0, cal: 0, est: 0, exp: 1 },
  { t: .42, w: [0, 0, 1, 0], az: -128, el: 15, sol: [2.55, 1.50, .72], amb: [.30, .29, .37], cen: [.13, .20, .42], hor: [1.00, .70, .42], halo: [.75, .42, .17], vin: [.82, .55, .30], rel: [.34, .29, .28], luna: 0, cal: .02, est: 0, exp: 1 },
  { t: .58, w: [0, 0, 0, 1], az: -166, el: 6.2, sol: [3.0, 1.10, .34], amb: [.26, .20, .29], cen: [.12, .13, .32], hor: [1.20, .46, .17], halo: [1.15, .42, .11], vin: [.26, .12, .07], rel: [.30, .22, .24], luna: 0, cal: .12, est: 0, exp: 1 },
  { t: .71, w: [0, 0, 0, .12], az: -172, el: -3, sol: [1.1, .30, .08], amb: [.105, .090, .18], cen: [.030, .036, .125], hor: [.46, .17, .16], halo: [.42, .13, .07], vin: [.045, .034, .055], rel: [.13, .11, .17], luna: .15, cal: .50, est: .25, exp: 1.15 },
  { t: .88, w: [0, 0, 0, 0], az: -176, el: -12, sol: [0, 0, 0], amb: [.022, .029, .062], cen: [.0035, .0065, .022], hor: [.026, .034, .078], halo: [0, 0, 0], vin: [.014, .018, .036], rel: [.070, .070, .098], luna: 1, cal: 1, est: 1, exp: 1.45 },
  { t: 1, w: [0, 0, 0, 0], az: -178, el: -16, sol: [0, 0, 0], amb: [.020, .027, .060], cen: [.0030, .0060, .021], hor: [.022, .031, .074], halo: [0, 0, 0], vin: [.013, .017, .034], rel: [.072, .070, .094], luna: 1, cal: 1.18, est: 1, exp: 1.5 }];
const mez = (a, b, f) => Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * f) : a + (b - a) * f;
export function hora(t) { t = Math.max(0, Math.min(1, t)); let i = 0; while (i < K.length - 2 && t > K[i + 1].t) i++; const a = K[i], b = K[i + 1], f = Math.min(1, (t - a.t) / (b.t - a.t)), o = {}; for (const k in a) o[k] = mez(a[k], b[k], f); const z = o.az * G, e = o.el * G; o.dir = [Math.sin(z) * Math.cos(e), Math.sin(e), Math.cos(z) * Math.cos(e)]; return o; }

const COMUN = `#version 300 es
precision highp float; precision highp sampler2D;
uniform sampler2D tCol,tL1,tL2,tL3,tVin; uniform vec4 uW; uniform vec3 uSol,uDir,uAmb,uCen,uHor,uHalo,uVin,uM1,uM2; uniform vec2 uLC; uniform float uEst,uExp,uAnc,uT;
const float F=3.1666667; const vec3 LUNA=vec3(.085,.125,.235), CAL=vec3(1.62,.53,.135), DL=vec3(.6375,.5878,-.4981);
float rui(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
vec3 cielo(vec3 d){ float e=max(d.y,0.), k=1.-exp(-e*6.5); vec3 c=mix(uHor,uCen,k); float a=acos(clamp(dot(d,uDir),-1.,1.)); c+=uHalo*(exp(-a*4.2)*1.1+exp(-a*15.)*1.9); c+=uSol*(1.-smoothstep(.0118,.0140,a))*9.*step(.01,uSol.r); return c; }
vec3 vina(vec2 q,float lod,out float al){ vec2 u=vec2(q.x/2.7+.607,(q.y+.351)/.656); u.x=abs(mod(u.x+1.,2.)-1.); u.x=mix(.004,.996,u.x); vec4 v=textureLod(tVin,vec2(u.x,clamp(u.y,.01,.99)),lod); al=v.a*step(0.,u.y+.2); vec3 a=pow(v.rgb,vec3(2.2)); a=mix(vec3(dot(a,vec3(.35,.5,.15))),a,.78); vec3 d=normalize(vec3(q.x,-q.y,-F)); float s=acos(clamp(dot(d,uDir),-1.,1.)); return a*uVin*1.5+uSol*a*exp(-s*6.)*.55+uSol*al*(1.-al)*exp(-s*5.)*.55*(1.-smoothstep(.10,.30,uDir.y)); }
vec3 suelo(vec2 q,float lod){ vec2 u=vec2(q.x/uAnc+.5,q.y/.955); u.x=1.-abs(1.-mod(u.x+8.,2.)); u.y=1.-abs(1.-clamp(u.y,0.,1.98)); u=clamp(u,.0015,.9985);
  vec3 a=textureLod(tCol,u,lod).rgb, l1=textureLod(tL1,u,lod).rgb, l2=textureLod(tL2,u,lod).rgb; float s=textureLod(tL3,u,lod).r; a=a*a*.82; l1=l1*l1*uM1; l2=l2*l2*uM2; s*=s*1.3;
  return a*(uSol*(l1.r*uW.x+l1.g*uW.y+l1.b*uW.z+l2.r*uW.w)+uAmb*s*1.55+LUNA*l2.g*uLC.x+CAL*l2.b*uLC.y); }
vec3 revela(vec3 c){ c*=uExp; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); return pow(clamp(c,0.,1.),vec3(1./2.2)); }
`;
const VF = `#version 300 es
in vec2 a; void main(){ gl_Position=vec4(a,0.,1.); }`;
const FF = COMUN + `uniform vec3 uE; uniform vec2 uRes; out vec4 o;
void main(){ vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y), q=(p-uE.xy)/uE.z; vec3 d=normalize(vec3(q.x,-q.y,-F)), c=vec3(0.); float hs=smoothstep(.035,.125,q.y);
  if(hs<1.){ c=cielo(d);
    if(uEst>0.){ vec2 g=vec2(q.x,q.y)*34., i=floor(g), f=fract(g)-.5; float r=rui(i), b=step(.72,r)*pow(rui(i+7.),7.); vec2 w=(vec2(rui(i+3.),rui(i+5.))-.5)*.7; float l=length((f-w)*uE.z/34.); c+=uEst*(b*1.5+step(.72,r)*.05)*exp(-l*l*1.1/max(1.,uRes.y/900.))*(.75+.25*sin(uT*1.7+r*90.))*vec3(.80,.90,1.15); float m=exp(-pow(dot(q-vec2(.5,-.55),normalize(vec2(.55,1.))),2.)*9.); c+=uEst*m*vec3(.008,.009,.015)*(.7+.6*rui(floor(q*9.))*.0+.3); }
    float al; vec3 v=vina(q,0.,al); c=mix(c,v,al); }
  if(hs>0.) c=mix(c,suelo(q,0.),hs);
  float sd=acos(clamp(dot(d,uDir),-1.,1.)); c+=uHalo*exp(-sd*5.)*exp(-abs(q.y)*5.)*.22;
  o=vec4(revela(c)+(rui(gl_FragCoord.xy*.01+.3)-.5)/190.,1.); }`;
const VB = `#version 300 es
in vec3 p; in vec3 n; uniform vec3 uE; uniform vec2 uRes; out vec3 P,N; void main(){ P=p; N=n; float z=95.-p.z; vec2 s=uE.xy+uE.z*3.1666667*vec2(p.x,17.-p.y)/z; gl_Position=vec4(s.x/uRes.x*2.-1.,1.-s.y/uRes.y*2.,(z-60.)/80.,1.); gl_Position.xyz*=1.; }`;
const FB = COMUN + `in vec3 P,N; uniform vec3 uE,uCap,uTin,uRel; uniform vec2 uRes; uniform vec4 uEt; uniform float uRot,uClaro,uCorte; float uNit; uniform sampler2D tEt,tMe,tTr,tCa; out vec4 o;
float fres(float c){ c=1.-clamp(c,0.,1.); return .042+.958*c*c*c*c*c; }
vec3 mundo(vec3 p,vec3 d,float ro){ vec3 c; float e=d.y; // lo que se refleja: cielo, viña y piedras
  vec2 q=vec2(atan(d.x,abs(d.z)+.25)*1.9,-e*F*.62); float al; vec3 v=vina(q,4.2+ro*2.5,al); c=mix(cielo(normalize(vec3(d.xy,d.z))),v,al*(1.-ro*.3)*smoothstep(.17,.01,e));
  if(e<.06){ float t=(1.6-p.y)/min(e,-.012); vec3 h=p+d*max(t,0.); float z=max(95.-h.z,60.); vec2 g=F*vec2(h.x,17.-h.y)/z; g.y=clamp(g.y,.10,.90); vec3 s=suelo(g,clamp(ro*7.+uNit,0.,8.)); c=mix(s,c,smoothstep(-.05,.06,e)); }
  return c; }
void main(){ float v=1.-P.y/30.; vec3 n=normalize(N), V=normalize(vec3(0.,17.,95.)-P); float th=atan(P.x,P.z)-uRot; th-=6.2831853*floor(th/6.2831853+.5); float tb=th-3.14159265; tb-=6.2831853*floor(tb/6.2831853+.5);
  vec2 dx=dFdx(P.xy), dy=dFdy(P.xy); float av=fwidth(v), u=clamp(dot(normalize(vec2(V.z,-V.x)),normalize(P.xz)),-1.,1.); // u: -1..1 de lado a lado
  float S=max(dot(n,uDir),0.), sube=clamp((P.y+.5)/5.,0.,1.);
  vec3 luz=uSol*S+uAmb*(.80+.30*n.y)+uRel*(.45+.55*max(dot(n,V),0.))+uSol*max(uDir.y,0.)*vec3(.20,.155,.12)+CAL*uLC.y*exp(-P.y/8.5)*.62*(.65+.35*n.z)+LUNA*uLC.x*max(dot(n,DL),0.)*2.2; luz*=mix(.45,1.,sube);
  vec3 R=reflect(-V,n), c; float F0=fres(dot(n,V)); { float t=(1.6-P.y)/min(R.y,-.012); vec3 h=P+R*max(t,0.); vec2 g=F*vec2(h.x,17.-h.y)/max(95.-h.z,60.); vec2 w=fwidth(g)*900.; uNit=clamp(log2(max(max(w.x,w.y),1.))+.6,1.2,7.); }
  // vidrio con vino dentro
  float g=2.*max(P.y>20.?length(P.xz):3.44,.1)*sqrt(max(0.,1.-u*u)), lleno=smoothstep(.208,.212,v); vec3 ab=mix(vec3(.55,.80,1.6),vec3(.95,1.9,2.2),lleno); vec3 tr=mundo(P,normalize(-V+n*.55*vec3(1.,.2,1.)),.35)*exp(-ab*g)*.55;
  c=vec3(.0035,.003,.003)*luz+tr+F0*mundo(P,R,0.); float sr=max(dot(R,uDir),0.); c+=uSol*F0*(pow(sr,2600.)*46.+pow(sr,160.)*.9)+LUNA*uLC.x*(pow(max(dot(R,DL),0.),420.)*5.+pow(max(dot(R,DL),0.),40.)*.25)*(F0+.05);
  // cápsula metálica
  float cap=1.-smoothstep(uCorte-av*.7,uCorte+av*.7,v); c*=1.-.6*exp(-max(v-uCorte,0.)*420.)*(1.-cap);
  if(cap>0.){ vec2 cq=vec2(th/2.1+.5,(v-.052)/.130); float m=(cq.x>0.&&cq.x<1.&&cq.y>0.&&cq.y<1.)?texture(tCa,cq).r:0.; vec3 nn=normalize(n+vec3(0.,(rui(vec2(floor(v*2600.),3.))-.5)*.05,0.)); vec3 RR=reflect(-V,nn); vec2 h=normalize(uDir.xz+V.xz*1.0001), hl=normalize(DL.xz+V.xz); float ch=max(dot(normalize(n.xz),h),0.), cl=max(dot(normalize(n.xz),hl),0.); vec3 re=mundo(P,RR,.75)*.95+mundo(P,normalize(RR+vec3(0.,.35,0.)),.9)*.35+uSol*(pow(ch,46.)*.95+pow(ch,8.)*.20)*(.35+.65*smoothstep(-.1,.5,1.-abs(uDir.y)))+uRel*.42+LUNA*uLC.x*pow(cl,14.)*3.6;
    vec3 b=mix(uCap,uClaro>.5?vec3(.80,.82,.86):vec3(.060,.045,.050),m); vec3 k=b*(re*.86+luz*.16)+fres(dot(n,V))*.35*mundo(P,RR,.5); k*=1.-.30*exp(-abs(v-.0505)*900.)-.22*exp(-abs(v-.0215)*900.); k+=.18*b*luz*exp(-abs(v-uCorte+.0011)*1500.); c=mix(c,k,cap); }
  // etiquetas
  vec2 e=vec2((th*57.29578+uEt.x)/(uEt.x+uEt.y),(v-uEt.z)/(uEt.w-uEt.z)); float ea=.0035;
  vec2 tg=vec2(57.29578/(uEt.x+uEt.y)/3.44,1./30./(uEt.w-uEt.z)); float cz=max(.18,abs(P.z)/3.44); vec2 gx=vec2(length(vec2(dx.x))/cz,0.)*tg.x, gy=vec2(0.,length(vec2(dy.y))*tg.y);
  if(e.x>-.02&&e.x<1.02&&e.y>-.02&&e.y<1.02){ vec4 t=textureGrad(tEt,e,gx,gy); vec3 m=textureGrad(tMe,e,gx,gy).rgb; float fx=fwidth(e.y)*.8+1e-4, a=t.a*smoothstep(-fx,fx,e.y)*smoothstep(-fx,fx,1.-e.y)*smoothstep(0.,.004,e.x)*smoothstep(0.,.004,1.-e.x);
    vec3 pa=pow(t.rgb,vec3(2.2))*vec3(1.,.985,.955); vec3 k=pa*luz*.86+F0*.10*mundo(P,R,.9);
    float gr=rui(floor(e*vec2(420.,410.)))-.5; vec3 nf=normalize(n+vec3(n.z,0.,-n.x)*gr*.10+vec3(0.,gr*.14,0.)); vec3 rf=reflect(-V,nf); vec3 me=mundo(P,rf,.45)*1.25+mundo(P,normalize(rf+vec3(0.,.5,0.)),.8)*.6+uSol*(pow(max(dot(rf,uDir),0.),26.)*3.2+pow(max(dot(normalize(nf.xz),normalize(uDir.xz+V.xz)),0.),60.)*.9)+LUNA*uLC.x*pow(max(dot(rf,DL),0.),8.)*4.+uRel*.5;
    k=mix(k,uTin*(me*.80+luz*.16),m.r); k=mix(k,vec3(.80,.81,.84)*(me*.70+luz*.30)*mix(1.,pa.g/.86,.55),m.g*.85); c=mix(c*(1.-.5*a),k,a); }
  vec2 e2=vec2(tb/1.50+.5,(v-.470)/.290); if(e2.x>0.&&e2.x<1.&&e2.y>0.&&e2.y<1.){ vec2 g2=vec2(1./1.5/3.44,1./30./.290); float fx=fwidth(e2.y)*.8+1e-4, a=smoothstep(0.,fx*2.,e2.y)*smoothstep(0.,fx*2.,1.-e2.y)*smoothstep(0.,.005,e2.x)*smoothstep(0.,.005,1.-e2.x); vec3 t=textureGrad(tTr,e2,vec2(length(dx.x)/cz,0.)*g2.x,vec2(0.,length(dy.y)*g2.y)).rgb; c=mix(c,pow(t,vec3(2.2))*luz*.86+F0*.10*mundo(P,R,.9),a); }
  c*=mix(.35,1.,smoothstep(-.4,2.6,P.y));
  vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y), q=(p-uE.xy)/uE.z; float ta=texture(tL3,clamp(vec2(q.x/uAnc+.5,q.y/.955),.001,.999)).g*step(0.,q.y); o=vec4(revela(c)+(rui(gl_FragCoord.xy*.01+.7)-.5)/190.,1.-ta); }`;
// perfil medido en la foto: [altura desde la boca, radio] en fracción del alto
const PF = [[0, .0], [.0004, .0300], [.0022, .0352], [.006, .0375], [.0105, .0396], [.017, .0398], [.0215, .0392], [.0232, .0418], [.030, .0428], [.047, .0430], [.0505, .0418], [.055, .0405], [.08, .0406], [.12, .0414], [.16, .0424], [.1885, .0431], [.20, .0436], [.22, .0450], [.24, .0476], [.255, .0528], [.27, .0615], [.285, .0745], [.30, .0890], [.315, .0998], [.33, .1068], [.345, .1113], [.36, .1139], [.38, .1149], [.40, .1150], [.60, .1149], [.90, .1149], [.950, .1149], [.972, .1142], [.984, .1108], [.993, .1040], [1, .0900]];
function malla() { const f = []; for (let i = 0; i < PF.length - 1; i++) { const p0 = PF[Math.max(0, i - 1)], p1 = PF[i], p2 = PF[i + 1], p3 = PF[Math.min(PF.length - 1, i + 2)], h = p2[0] - p1[0], s = h > .01 ? 5 : 2, d0 = (a, b) => (b[1] - a[1]) / Math.max(1e-6, b[0] - a[0]), m = (a, b) => a * b <= 0 ? 0 : 2 * a * b / (a + b), m1 = i ? m(d0(p0, p1), d0(p1, p2)) : d0(p1, p2), m2 = m(d0(p1, p2), d0(p2, p3)); for (let j = 0; j < s; j++) { const t = j / s, t2 = t * t, t3 = t2 * t; f.push([p1[0] + h * t, (2 * t3 - 3 * t2 + 1) * p1[1] + (t3 - 2 * t2 + t) * h * m1 + (-2 * t3 + 3 * t2) * p2[1] + (t3 - t2) * h * m2]); } } f.push(PF[PF.length - 1]);
  const n = 128, d = [], ix = []; f.forEach(([v, r], i) => { const a = f[Math.max(0, i - 1)], b = f[Math.min(f.length - 1, i + 1)], dv = b[0] - a[0], dr = b[1] - a[1], k = Math.hypot(dv, dr) || 1, nr = dv / k, ny = dr / k; for (let j = 0; j <= n; j++) { const q = j / n * 2 * Math.PI, s = Math.sin(q), c = Math.cos(q); d.push(s * r * 30, (1 - v) * 30, c * r * 30, s * nr, ny, c * nr); if (i && j) { const A = (i - 1) * (n + 1) + j - 1, C = i * (n + 1) + j - 1; ix.push(A, C, A + 1, A + 1, C, C + 1); } } }); return { d: new Float32Array(d), i: new Uint16Array(ix) }; }
async function imagen(u) { const r = await fetch(u); if (!r.ok) throw new Error('falta ' + u); return createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); }

/** monta(lienzo, { vino, hora, encuadre(W,H) -> {cx, hy, A}, gira }) */
export async function monta(lienzo, op) {
  const gl = lienzo.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!op.foto }); if (!gl) throw new Error('sin WebGL2');
  const par = gl.getExtension('KHR_parallel_shader_compile'), prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); } gl.bindAttribLocation(p, 0, v === VF ? 'a' : 'p'); gl.linkProgram(p); return p; };
  const pf = prog(VF, FF), pb = prog(VB, FB), gr = op.grande ?? (innerWidth / innerHeight > .85), T = {};
  const tex = (img, k, mip = true) => { const t = T[k] || (T[k] = gl.createTexture()); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); if (mip) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an && /^et|^tr/.test(k)) gl.texParameteri(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); img.close?.(); return t; };
  const s = gr ? 'g' : 'm', datos = await (await fetch(RAIZ + 'luz.json')).json(), lista = { col: `suelo-${s}.avif`, l1: `luz1-${s}.avif`, l2: `luz2-${s}.avif`, l3: `luz3-${s}.avif`, vin: 'vina.webp', cap: 'cap.webp' }; for (const v of op.vinos || [op.vino]) Object.assign(lista, { ['et' + v]: `et-${v}.webp`, ['me' + v]: `me-${v}.webp`, ['tr' + v]: `tr-${v}.webp` });
  const ims = await Promise.all(Object.entries(lista).map(async ([k, u]) => [k, await imagen(RAIZ + u).catch(() => imagen(RAIZ + u.replace('.avif', '.webp')))])); for (const [k, i] of ims) { tex(i, k); if (!op.foto) await new Promise(r => setTimeout(r, 0)); }
  if (par && !op.foto) for (let i = 0; i < 400 && !(gl.getProgramParameter(pf, par.COMPLETION_STATUS_KHR) && gl.getProgramParameter(pb, par.COMPLETION_STATUS_KHR)); i++) await new Promise(r => setTimeout(r, 16));
  for (const p of [pf, pb]) if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('sombreador: ' + gl.getProgramInfoLog(p) + gl.getAttachedShaders(p).map(h => gl.getShaderInfoLog(h)).join(' '));
  const U = p => { const o = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); o[a.name] = gl.getUniformLocation(p, a.name); } return o; }, uf = U(pf), ub = U(pb);
  const va = gl.createVertexArray(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const M = malla(), vb = gl.createVertexArray(); gl.bindVertexArray(vb); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, M.d, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); const ln = gl.getAttribLocation(pb, 'n'); gl.enableVertexAttribArray(ln); gl.vertexAttribPointer(ln, 3, gl.FLOAT, false, 24, 12); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, M.i, gl.STATIC_DRAW); gl.bindVertexArray(null);
  const est = { vino: op.vino, hora: op.hora || 0, giro: op.giro ?? -.30, W: 1, H: 1, px: 1, tope: op.tope || 2 }; let enc = { cx: 0, hy: 0, A: 1 };
  function mide() { const r = lienzo.getBoundingClientRect(); est.W = Math.max(1, r.width); est.H = Math.max(1, r.height); est.px = op.px || Math.max(.75, Math.min(devicePixelRatio || 1, est.tope, Math.sqrt(4.6e6 / (est.W * est.H)))); lienzo.width = Math.round(est.W * est.px); lienzo.height = Math.round(est.H * est.px); enc = op.encuadre(est.W, est.H); }
  const pon = (u, h) => { const V = VINOS[est.vino]; const liga = (n, k, i) => { if (u[n] === undefined) return; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, T[k]); gl.uniform1i(u[n], i); }; liga('tCol', 'col', 0); liga('tL1', 'l1', 1); liga('tL2', 'l2', 2); liga('tL3', 'l3', 3); liga('tVin', 'vin', 4); liga('tEt', 'et' + est.vino, 6); liga('tMe', 'me' + est.vino, 7); liga('tTr', 'tr' + est.vino, 8); liga('tCa', 'cap', 9);
    const f = (n, ...v) => u[n] !== undefined && u[n] !== null && gl['uniform' + v.length + 'f'](u[n], ...v); f('uW', ...h.w); f('uSol', ...h.sol); f('uDir', ...h.dir); f('uAmb', ...h.amb); f('uCen', ...h.cen); f('uHor', ...h.hor); f('uHalo', ...h.halo); f('uVin', ...h.vin); f('uRel', ...h.rel); f('uM1', ...datos.m1); f('uM2', ...datos.m2); f('uLC', h.luna, h.cal * (1 + .035 * Math.sin(est.t * .9) + .02 * Math.sin(est.t * 2.3))); f('uEst', h.est); f('uExp', h.exp); f('uAnc', gr ? 3.2 : 1.6); f('uT', est.t); const p = est.px; f('uE', enc.cx * p, enc.hy * p, enc.A * p); f('uRes', lienzo.width, lienzo.height);
    f('uCap', ...V.cap); f('uTin', ...V.tin); f('uClaro', V.claro); f('uCorte', V.corte); f('uEt', ...V.et); f('uRot', est.giro); };
  est.t = 0; function pinta() { const h = hora(est.hora); gl.viewport(0, 0, lienzo.width, lienzo.height); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.useProgram(pf); pon(uf, h); gl.bindVertexArray(va); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.useProgram(pb); pon(ub, h); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.frontFace(gl.CCW); gl.bindVertexArray(vb); gl.drawElements(gl.TRIANGLES, M.i.length, gl.UNSIGNED_SHORT, 0); gl.bindVertexArray(null); }
  return { est, mide, pinta, gl, get enc() { return enc; } };
}
