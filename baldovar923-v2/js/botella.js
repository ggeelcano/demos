// Las botellas en 3D. Lo que se ve a través del vidrio y del vino viene calculado rayo a rayo (img/3d/luz-*.webp, hecho en _src/taller); aquí se le suman los reflejos del estudio,
// el papel, la tinta, el lacre y la sombra, que se calculan punto por punto: así la botella sale igual de nítida en cualquier pantalla y el móvil no se fatiga.
import * as T from './vendor/three.module.min.js';
import P from './perfiles.js';
import { DIB, TINTA, LINEA, FRANJA, tira, escribe } from './etiquetas.js';

export { T };
import { lim, suave, reducido } from './util.js';
export { lim, suave, reducido };
export const ALTO = 3;
const RAIZ = new URL('../img/3d/', import.meta.url).href, TRAS = { arquela: .758, berandia: .962, rascana: .963 };
/** Centro del círculo de la etiqueta y su radio, en fracción del alto de la botella */
export const circulo = id => { const p = P[id], h = p.yb - p.ya; return { y: p.ya + h * .465, r: .92 * p.r, ancho: Math.sin(.92) * p.r, ya: p.ya, yb: p.yb, R: p.r }; };

const VS = `varying vec3 vP,vN; void main(){ vP=position; vN=normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const FS = `precision highp float; varying vec3 vP,vN;
uniform sampler2D tLuz,tTras,tCinta,tTxt,tGra,tRel; uniform vec3 uCam,uTinta,uLinea,uPapel,uLetra,uBg,uDen,uLc[2],uLu[2],uLv[2],uLn[2],uLr[2]; uniform vec4 uLf[2],uEt; uniform vec3 uAros[12]; uniform int uNa;
uniform float uR,uTras,uMax,uBarniz,uRad,uUne,uGrueso,uLin,uCubre,uTapa,uTipo,uNiv;
float caja(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
float trazo(float d,float w,float px){ float q=min(w,px*2.6), a=max(q,px); return clamp((a*.5-abs(d))/px+.5,0.,1.)*min(1.,q/px); }
float paso(vec2 v,vec2 f){ vec2 n=abs(v)/max(length(v),1e-4); return dot(n,f); }
float fres(float c){ float k=1.-clamp(c,0.,1.), q=k*k; return .043+.957*q*q*k; }
float vuelta(float a){ return a-6.2831853*floor(a/6.2831853+.5); }
// las dos ventanas de luz del estudio, vistas desde p en la dirección d; ro = lo mate que es la superficie
vec3 luces(vec3 p,vec3 d,float ro){ vec3 s=vec3(0.); for(int i=0;i<2;i++){ float k=dot(d,uLn[i]); k=abs(k)<1e-4?1e-4:k; float t=dot(uLc[i]-p,uLn[i])/k; if(t>0.){ vec3 q=p+d*t-uLc[i]; float a=dot(q,uLu[i]),b=dot(q,uLv[i]), sue=smoothstep(-.10,.30,p.y+d.y*t);
  s+=sue*uLr[i]*(1.-smoothstep(1.-uLf[i].x-ro,1.+ro,abs(a)))*(1.-smoothstep(1.-uLf[i].y-ro,1.+ro,abs(b)))*max(0.,1.+uLf[i].z*a+uLf[i].w*b); } } return s/(1.+ro*.9); }
void main(){
  vec2 r=normalize(vP.xz+1e-6), c=normalize(uCam.xz-vP.xz); float u=clamp(c.y*r.x-c.x*r.y,-.998,.998), v=1.-vP.y/${ALTO.toFixed(1)}, ang=atan(r.x,r.y), cu=sqrt(1.-u*u), av=fwidth(v);
  vec3 V=normalize(uCam-vP), N=normalize(vN), Ta=vec3(r.y,0.,-r.x), Up=vec3(0.,1.,0.); vec2 gu=vec2(ang*.15915494,v*1.24), gx=dFdx(gu), gy=dFdy(gu); float au=fwidth(u); // las derivadas, todas aquí arriba: dentro de un «if» hay gráficas de móvil que las calculan mal
  vec4 g=texture2D(tGra,gu*5.)-.5, gf=texture2D(tGra,gu*31.)-.5;
  // luz que recibe una superficie mate según hacia dónde mira: más por la izquierda, un filo por la derecha
  float ki=.5+.5*(cu*.2675-u*.9636), kd=.5+.5*(cu*.1700+u*.9854); kd*=kd; kd*=kd; float E=(.655+.345*pow(ki,2.1)+.10*kd*kd)*(1.03-.10*smoothstep(.55,1.,v)); vec3 Lz=vec3(1.,.992,.975);
  vec3 col=vec3(0.); float hl=(uEt.y-uEt.x)*.5, yc=v-(uEt.x+uEt.y)*.5, s=ang*uR; vec2 b=vec2(uEt.z*uR,hl), b2=vec2(uTras*hl,hl); float d=caja(vec2(s,yc),b,.0035), s2=vuelta(ang+3.14159265)*uR, d2=caja(vec2(s2,yc),b2,.0035), e=av*.8+1e-5, dm=min(d,d2);
  float m=1.-smoothstep(-e,e,d), m2=1.-smoothstep(-e,e,d2), lim0=uTapa; if(uTipo>.5&&uTipo<1.5)lim0=.1305-.0235*r.x+.0005*sin(ang*5.+1.); float dt=v-lim0, tap=1.-smoothstep(-av*.7,av*.7,dt);
  if(tap<1.&&max(m,m2)<1.){ float hr=0.; // vidrio
    vec3 nr=N+Ta*(g.x*.030+gf.x*.010)+Up*(g.y*.022+gf.y*.008); if(v>.945){ vec2 q=vec2(ang*.15915494+.5,(v-.9475)/.0235); if(q.y>0.&&q.y<1.){ vec2 h=textureGrad(tRel,q,gx*vec2(1.,34.317),gy*vec2(1.,34.317)).rg-.5; nr+=(Ta*h.x+Up*h.y)*.9; hr=h.y-h.x*.6; } nr+=Ta*.10*sin(ang*88.)*smoothstep(.986,.992,v); }
    nr=normalize(nr); float cn=dot(nr,V); vec3 R=reflect(-V,nr); vec3 tl=texture2D(tLuz,vec2(u*.5+.5,v)).rgb; tl*=tl*uMax*(1.+g.z*.05); tl=tl*(1.+hr*1.6)+max(hr,0.)*.02; { float w=(v-uNiv)/.00115; tl*=1.-.62*exp(-w*w)*smoothstep(1.,.80,abs(u)); w=(v-uNiv+.0026)/.0010; tl*=1.+.30*exp(-w*w); }
    if(v>.5){ // las etiquetas vistas por dentro, a través del vino: el líquido hace de lente
      float st=u/1.345, ch=2.*uR*sqrt(1.-st*st), ax=ang+3.14159265-2.*asin(st), yr=yc, q=au*1.4*uR+2e-4; float k=min(caja(vec2(vuelta(ax)*uR,yr),b,.0035),caja(vec2(vuelta(ax-3.14159265)*uR,yr),b2,.0035)); tl=mix(tl,uDen*(.75+.35*cu),1.-smoothstep(-q,q,k)); }
    float som=exp(-max(dm,0.)*230.); tl*=1.-.72*som; if(uTipo<.5)tl*=1.-.55*exp(-max(dt,0.)*260.);
    float bo=dot(R,-V); vec3 ent=uBg*(.55*smoothstep(.86,1.,bo)+.012)+vec3(.010); col=tl+fres(cn)*(luces(vP,R,.012)*(1.-.35*som)+ent); }
  if(tap>0.){ vec3 k; // cápsula, lacre o tapón
    if(uTipo<.5){ float ar=1.-smoothstep(.0,.022,v), pf=1.-smoothstep(.0004,.0012,abs(v-.1285)); vec3 n=normalize(N+Ta*(gf.z*.10+g.x*.05+ar*(g.z*.9+gf.x*.35))+Up*(gf.w*.08+ar*g.w*.5)); vec3 R=reflect(-V,n);
      k=vec3(.0205,.0192,.0212)*E*(1.+gf.z*.25)+(fres(dot(n,V))*.52+.008)*luces(vP,R,.40); k*=1.-.30*exp(-abs(v-.0590)*900.); k*=1.-.25*pf*step(.45,fract(ang*28.)); k+=.055*E*exp(-abs(dt+.0006)*2600.); }
    else if(uTipo<1.5){ float bo=exp(-max(-dt,0.)*420.); vec3 n=normalize(N+Ta*(g.x*.07+g.z*.03)+Up*(g.y*.06-bo*.95)); vec3 R=reflect(-V,n); k=vec3(.030,.0298,.0305)*E+fres(dot(n,V))*luces(vP,R,.20)*.95; k+=.050*E*exp(-abs(dt+.0020)*1500.); k*=1.-.60*exp(-max(-dt,0.)*2600.); }
    else { float co=1.-smoothstep(.0485-av,.0485+av,v); vec3 n=normalize(N+co*(Ta*(gf.z*1.1+gf.x*.7)+Up*(gf.w*1.1+gf.y*.7))+(1.-co)*(Ta*g.x*.05+Up*g.y*.04)); vec3 R=reflect(-V,n); float F=fres(dot(n,V));
      k=mix(vec3(.0025,.0035,.0055)+F*(luces(vP,R,.03)+uBg*.25*smoothstep(.86,1.,dot(R,-V))),vec3(.0085,.0125,.0185)*E+(F*.75+.006)*luces(vP,R,.75),co); k*=1.-.55*exp(-abs(v-.0515)*420.);
      float cin=smoothstep(.1175-av,.1175+av,v); if(cin>0.){ vec2 q=vec2(ang*.15915494+.5,(v-.1225)/.0330); float on=.1585+.0022*sin(ang*9.)+.0016*sin(ang*17.+2.), pa=smoothstep(on-av,on+av,v); vec3 n2=normalize(N+Ta*(g.x*.08+gf.z*.05)); vec3 R2=reflect(-V,n2); vec3 z=vec3(.013,.022,.034)*E+(fres(dot(n2,V))*.8+.008)*luces(vP,R2,.30); if(q.y>0.&&q.y<1.)z=mix(z,vec3(.80,.84,.88)*E,textureGrad(tCinta,q,gx*vec2(1.,24.438),gy*vec2(1.,24.438)).r*(1.-pa)); z=mix(z,vec3(.060,.060,.062)*E*(1.+gf.z*.4),pa); k=mix(k,z,cin); } }
    if(uTipo>.5){ float so=exp(-max(dt,0.)*300.); col*=1.-.6*so; } col=mix(col,k,tap); }
  vec3 plano=vec3(0.); float mp=0.;
  if(m>0.){ // etiqueta: papel, círculo, líneas y renglón
    vec2 p=vec2(ang,yc/hl*1.27+.0889), f=vec2(au/max(cu,.12),av/hl*1.27)+1e-6, q=vec2(s/b.x*.5+.5,yc/hl*.5+.5); float dd=length(p)-.92, pd=paso(p,f), disco=1.-smoothstep(-pd*.7,pd*.7,dd), lin=0.;
    if(uUne>.5){ float n=9., w0=1.; for(int i=0;i<12;i++){ if(i<uNa){ vec2 w=p-uAros[i].xy; float k=length(w)-uAros[i].z; if(k<n){ n=k; w0=paso(w,f); } } } lin=trazo(n,uGrueso*2.,w0); }
    else for(int i=0;i<12;i++){ if(i<uNa){ vec2 w=p-uAros[i].xy; lin=max(lin,trazo(length(w)-uAros[i].z,uGrueso,paso(w,f))); } }
    if(uRad>.5){ float k=3.14159265/uRad, a=uRad<1.5?asin(clamp(p.y/max(length(p),1e-4),-1.,1.)):mod(atan(p.y,p.x)+k*.5,k)-k*.5; lin=max(lin,trazo(sin(a)*length(p),uGrueso,max(f.x,f.y))); }
    float t=(q.y>${FRANJA[0]}&&q.y<${FRANJA[1]})?textureGrad(tTxt,vec2(q.x,(q.y-${FRANJA[0]})/${(FRANJA[1] - FRANJA[0]).toFixed(2)}),gx*vec2(3.14159265*uR/b.x,.403226/hl/${(FRANJA[1] - FRANJA[0]).toFixed(2)}),gy*vec2(3.14159265*uR/b.x,.403226/hl/${(FRANJA[1] - FRANJA[0]).toFixed(2)})).r:0.;
    vec3 a=mix(uPapel,mix(uTinta,uLinea,lin*uLin),disco); a=mix(a,uLetra,t); plano=a; mp=m;
    vec4 h=textureGrad(tGra,gu*47.,gx*47.,gy*47.)-.5; float gr=(h.z*.6+gf.w*.5+gf.z*.4); vec3 n=normalize(N+Ta*(h.x*.05+gf.z*.05)+Up*(h.y*.05+gf.w*.05)); float ln=(1.-disco*.55*(1.-lin));
    vec3 k=pow(a,vec3(2.2))*E*Lz*(1.+gr*mix(.16,.055,ln)); // el papel tiene grano; la tinta, algo más
    vec3 n3=normalize(N+Ta*(gf.x*.012+h.x*.026)+Up*(gf.y*.012+h.y*.026)); vec3 R=reflect(-V,mix(n,n3,uBarniz)); float F=fres(dot(n,V)); k+=(1.-lin)*disco*mix(F*.36+.003,F*.21,uBarniz)*luces(vP,R,mix(.62,.24,uBarniz)); k+=(1.-disco)*uBarniz*.012*luces(vP,R,.7);
    float bi=exp(min(d,0.)*620.); k*=1.+bi*(yc<0.?.05:-.16); col=mix(col,k,m); }
  if(m2>0.){ vec2 q=vec2(s2/b2.x*.5+.5,yc/hl*.5+.5); vec3 a=pow(textureGrad(tTras,q,gx*vec2(3.14159265*uR/b2.x,.403226/hl),gy*vec2(3.14159265*uR/b2.x,.403226/hl)).rgb,vec3(2.2)); float bi=exp(min(d2,0.)*620.); col=mix(col,a*E*Lz*1.04*(1.+gf.w*.05)*(1.+bi*(yc<0.?.05:-.16)),m2); }
  vec3 x=max(col-.80,0.); col=min(col,.80)+.20*(1.-exp(-x*5.)); col=pow(max(col,0.),vec3(1./2.2)); col=mix(col,plano,mp*uCubre);
  float dz=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); gl_FragColor=vec4(col+(dz-.5)/255.*1.4,1.);
}`;
const cargaImg = u => new Promise((ok, mal) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => { }) : Promise.resolve()).then(() => ok(i)); i.onerror = () => mal(new Error('imagen ' + u)); i.src = u; });
export function tex(img, an, mip = true) { const t = new T.Texture(img); t.colorSpace = T.NoColorSpace; t.flipY = false; t.wrapS = t.wrapT = T.ClampToEdgeWrapping; t.generateMipmaps = mip; t.minFilter = mip ? T.LinearMipmapLinearFilter : T.LinearFilter; t.anisotropy = an; t.needsUpdate = true; return t; }
let gra = null, rel = null, sombraM = null;
function grano() { // ruido continuo por los cuatro lados: ondas suaves (dos canales) y grano fino (los otros dos)
  if (gra) return gra; let s = 7; const az = () => (s = (s * 16807) % 2147483647) / 2147483647, n = 256, d = new Uint8Array(n * n * 4), capa = k => { const L = Float32Array.from({ length: k * k }, az), o = new Float32Array(n * n); for (let y = 0; y < n; y++) { const fy = y / n * k, j = fy | 0, v = fy - j, tv = v * v * (3 - 2 * v), j1 = (j + 1) % k; for (let x = 0; x < n; x++) { const fx = x / n * k, i = fx | 0, u = fx - i, tu = u * u * (3 - 2 * u), i1 = (i + 1) % k, a = L[j * k + i], b = L[j * k + i1], c = L[j1 * k + i], e = L[j1 * k + i1]; o[y * n + x] = a + (b - a) * tu + (c - a + (a - b - c + e) * tu) * tv; } } return o; };
  const C = [[9, 21], [8, 19], [34, 85], [31, 79]].map(([a, b]) => { const p = capa(a), q = capa(b); return p.map((x, i) => (x - .5) * .66 + (q[i] - .5) * .46 + .5); }); for (let i = 0; i < n * n; i++) for (let c = 0; c < 4; c++) d[i * 4 + c] = Math.max(0, Math.min(255, C[c][i] * 255));
  gra = new T.DataTexture(d, n, n); gra.wrapS = gra.wrapT = T.RepeatWrapping; gra.minFilter = T.LinearMipmapLinearFilter; gra.magFilter = T.LinearFilter; gra.generateMipmaps = true; gra.anisotropy = 4; gra.needsUpdate = true; return gra;
}
function relieve() { // el relieve que lleva el vidrio junto a la base
  if (rel) return rel; const w = 1024, h = 32, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '600 24px "Host Grotesk",sans-serif'; x.textBaseline = 'middle'; [['75cl', 470], ['332', 590], ['70mm', 690], ['75cl', 20], ['3', 150]].forEach(([t, p]) => { let q = p; for (const l of t) { x.fillText(l, q, h / 2 + 1); q += x.measureText(l).width + 5; } });
  const s = x.getImageData(0, 0, w, h).data, a = new Float32Array(w * h); for (let i = 0; i < w * h; i++) a[i] = s[i * 4] / 255; for (let k = 0; k < 3; k++) { const o = a.slice(); for (let j = 1; j < h - 1; j++) for (let i = 0; i < w; i++) { const L = j * w; a[L + i] = (o[L + i] * 2 + o[L + (i + 1) % w] + o[L + (i + w - 1) % w] + o[L - w + i] + o[L + w + i]) / 6; } }
  const d = new Uint8Array(w * h * 4); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const L = j * w, gx = a[L + (i + 1) % w] - a[L + (i + w - 1) % w], gy = a[Math.max(0, j - 1) * w + i] - a[Math.min(h - 1, j + 1) * w + i]; d[(L + i) * 4] = 127.5 - gx * 120; d[(L + i) * 4 + 1] = 127.5 - gy * 120; d[(L + i) * 4 + 3] = 255; }
  rel = new T.DataTexture(d, w, h); rel.wrapS = T.RepeatWrapping; rel.minFilter = T.LinearMipmapLinearFilter; rel.magFilter = T.LinearFilter; rel.generateMipmaps = true; rel.needsUpdate = true; return rel;
}
function texCinta() { // «VIZCOTA» en puntos, como en el cuello de la botella
  const m = document.createElement('canvas'); m.width = 210; m.height = 11; const x = m.getContext('2d'); x.fillStyle = '#fff'; x.font = '700 11px "Courier Prime",monospace'; x.textBaseline = 'alphabetic'; for (let k = 0; k < 3; k++) [...'-VIZCOTA'].forEach((l, i) => x.fillText(l, k * 70 + 3 + i * 8, 9));
  const s = x.getImageData(0, 0, 210, 11).data, c = document.createElement('canvas'); c.width = 1680; c.height = 88; const q = c.getContext('2d'); q.fillStyle = '#000'; q.fillRect(0, 0, 1680, 88); q.fillStyle = '#fff'; for (let j = 0; j < 11; j++) for (let i = 0; i < 210; i++) if (s[(j * 210 + i) * 4 + 3] > 95) { q.beginPath(); q.arc(i * 8 + 4, j * 8 + 4, 3.5, 0, 7); q.fill(); } return c;
}
function grapa() { // los dos lazos de alambre del corcho de Vizcota
  const g = new T.Group(), k = ALTO / 1155, mat = new T.ShaderMaterial({ vertexShader: 'varying vec3 vN; void main(){ vN=normalMatrix*normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 vN; void main(){ vec3 n=normalize(vN); float l=max(dot(n,normalize(vec3(-.75,.30,.58))),0.), r=max(dot(n,normalize(vec3(.92,.1,.38))),0.); gl_FragColor=vec4(vec3(.035,.05,.075)+vec3(.26,.31,.36)*pow(l,2.5)+vec3(.55,.58,.60)*pow(l,34.)+vec3(.30,.33,.36)*pow(r,22.),1.); }' });
  for (const s of [-1, 1]) for (const z of [-1, 1]) { const p = [[34, 18], [55, 24], [63, 42], [65, 78], [74, 118], [75, 134], [66, 138], [57, 122], [52, 100]].map(([x, y], i) => new T.Vector3(s * x * k, ALTO - y * k, z * k * [3, 6, 9, 12, 13, 8, 3, 8, 12][i])); g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p), 64, 2.9 * k, 10), mat)); }
  return g;
}
const col = h => new T.Color().setStyle(h, T.LinearSRGBColorSpace), lineal = h => { const c = new T.Color().setStyle(h, T.LinearSRGBColorSpace); return new T.Vector3(c.r ** 2.2, c.g ** 2.2, c.b ** 2.2); };
// las ventanas de luz: centro, medio ancho, medio alto, color y borde. Las mismas con las que se calculó el vidrio (_src/taller/luces.mjs)
const ventana = (a, d, y, an, al, r, f) => { const k = a * Math.PI / 180, s = Math.sin(k), c = Math.cos(k); return { c: new T.Vector3(s * d, y, c * d), u: new T.Vector3(c / an, 0, -s / an), v: new T.Vector3(0, 1 / al, 0), n: new T.Vector3(s, 0, c), r: new T.Vector3(...r), f: new T.Vector4(...f) }; };
const LUZ = [ventana(-101, 3.6, 1.75, 2.35, 3.1, [3.3, 3.22, 3.06], [.10, .35, -.56, 0]), ventana(124, 3.6, 1.7, .62, 3.0, [2.5, 2.55, 2.65], [.25, .35, 0, 0])];
const mallas = {}; const malla = p => mallas[p.t] ||= forma(p); // cinco vinos comparten botella: una sola malla para todos
function forma(p) { // la forma, con las normales calculadas sobre la curva: la luz resbala sin escalones
  const L = P.formas[p.t].pf, n = 128, m = L.length, pos = [], nor = [], idx = []; const N = L.map(([v, r], i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(m - 1, i + 1)], dy = -(b[0] - a[0]), dr = b[1] - a[1], k = Math.hypot(dy, dr) || 1; return i === 0 ? [0, 1] : [-dy / k, dr / k]; });
  L.forEach(([v, r], i) => { for (let j = 0; j <= n; j++) { const a = j / n * 2 * Math.PI - Math.PI, s = Math.sin(a), c = Math.cos(a); pos.push(s * r * ALTO, (1 - v) * ALTO, c * r * ALTO); nor.push(s * N[i][0], N[i][1], c * N[i][0]); if (i && j) { const A = (i - 1) * (n + 1) + j - 1, B = A + 1, C = i * (n + 1) + j - 1, D = C + 1; idx.push(A, C, B, B, C, D); } } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
}
function sombra(p) { // la sombra en el suelo, teñida por el vino
  const k = Math.exp(-p.sl[0] * .5), t = new T.Vector3(.30 * k, .30 * Math.exp(-p.sl[1] * .3), .26 * Math.exp(-p.sl[2] * .3)).multiplyScalar(.55), m = new T.Mesh(new T.PlaneGeometry(3.4, 3.4).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, premultipliedAlpha: true, uniforms: { uR: { value: p.r * ALTO }, uT: { value: t }, uF: { value: 1 }, uG: { value: 1 } }, vertexShader: 'varying vec2 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xz; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: 'precision highp float; varying vec2 vW; uniform float uR,uF,uG; uniform vec3 uT; void main(){ float a=.80*exp(-max(0.,length(vW)-uR*.86)/.045)+.30*exp(-max(0.,length(vW-vec2(.10,.04))-uR*.88)/.17)+.10*exp(-max(0.,length((vW-vec2(.30,.06))*vec2(.8,1.))-uR)/.42); a*=1.-smoothstep(1.0,1.66,length(vW)); a=min(a,.92)*uF; float dz=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); a+=(dz-.5)/255.*step(.002,a)*uG; vec3 c=pow(uT*smoothstep(.95,.1,a),vec3(1./2.2)); gl_FragColor=vec4(c*a,a); }' })); m.renderOrder = -1; return m;
}

export async function letras() { await Promise.all(['400 20px "Courier Prime"', '700 20px "Courier Prime"', 'italic 400 20px "Courier Prime"', '600 20px "Host Grotesk"'].map(f => document.fonts.load(f, 'cañada parís'))); }
/** Una botella lista para poner en escena: { id, m (grupo con la malla y su sombra), u (uniformes) } */
export async function botella(id, an) {
  const p = P[id], F = P.formas[p.t], d = DIB[id], [luz, tras] = await Promise.all([cargaImg(RAIZ + 'luz-' + id + '.webp'), cargaImg(RAIZ + 'tras-' + id + '.webp')]), viz = id === 'vizcota', arq = id === 'arquela';
  const L = d.aros || (d.gotas || []).flat(), aros = Array.from({ length: 12 }, (_, i) => L[i] ? new T.Vector3(L[i].x, L[i].y, L[i].r) : new T.Vector3()), pa = lineal(d.papel || '#ffffff'), ch = 2 * p.r * ALTO * .93, V3 = () => new T.Vector3();
  const u = {
    tLuz: { value: tex(luz, 1, false) }, tTras: { value: tex(tras, an) }, tCinta: { value: viz ? tex(texCinta(), an) : null }, tTxt: { value: tex(escribe(tira(), id), an) }, tGra: { value: grano() }, tRel: { value: relieve() },
    uCam: { value: V3() }, uTinta: { value: col(d.tinta || TINTA) }, uLinea: { value: col(d.linea || LINEA) }, uPapel: { value: col(d.papel || '#f7f5f1') }, uLetra: { value: col(d.letra || '#1b1b1b') }, uBg: { value: lineal(p.bg) }, uDen: { value: new T.Vector3(pa.x * .215 * Math.exp(-p.sl[0] * ch), pa.y * .140 * Math.exp(-p.sl[1] * ch), pa.z * .030 * Math.exp(-p.sl[2] * ch)).addScalar(.0016) },
    uR: { value: p.r }, uMax: { value: p.max }, uTras: { value: TRAS[id] || .757 }, uBarniz: { value: arq ? 1 : 0 }, uEt: { value: new T.Vector4(p.ya, p.yb, 1.3, 0) }, uTapa: { value: F.tapa }, uNiv: { value: F.niv }, uTipo: { value: arq ? 1 : viz ? 2 : 0 },
    uRad: { value: d.radios || 0 }, uUne: { value: d.gotas ? 1 : 0 }, uGrueso: { value: .0125 }, uLin: { value: 1 }, uCubre: { value: 0 }, uAros: { value: aros }, uNa: { value: L.length },
    uLc: { value: LUZ.map(V3) }, uLu: { value: LUZ.map(V3) }, uLv: { value: LUZ.map(l => l.v) }, uLn: { value: LUZ.map(V3) }, uLr: { value: LUZ.map(l => l.r) }, uLf: { value: LUZ.map(l => l.f) },
  };
  const b = new T.Mesh(malla(p), new T.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: FS })), m = new T.Group(), so = sombra(p); if (viz) b.add(grapa()); m.add(b, so);
  return { id, m, u, so, giro: 0 };
}
/** Deja lista una botella en la tarjeta gráfica sin parar la página: prepara el programa aparte y sube las imágenes de una en una */
export async function prepara(R, mundo, cam, b) {
  await R.compileAsync(b.m, cam, mundo); const ya = R.subidas ||= new Set(); for (const { value: t } of Object.values(b.u)) if (t?.isTexture && !ya.has(t)) { ya.add(t); R.initTexture(t); await new Promise(f => { const k = setTimeout(f, 60); requestAnimationFrame(() => { clearTimeout(k); f(); }); }); }
}
/** Cuánto agranda la perspectiva lo que está en la cara de delante de la botella respecto a su eje */
export const cerca = (H, alto, R, fov = 16) => 1 / (1 - R * alto * 2 * Math.tan(fov * Math.PI / 360) / H);
const iMat = new T.Matrix4(), gLuz = new T.Matrix4();
/** Antes de pintar: dónde quedan la cámara y las luces vistas desde la botella. Las luces la acompañan un poco al girar, como si el que se moviera fuera quien mira */
export function mira(b, cam) { b.m.updateMatrixWorld(true); iMat.copy(b.m.matrixWorld).invert(); b.u.uCam.value.copy(cam.position).applyMatrix4(iMat); gLuz.makeRotationY(Math.sin(b.m.rotation.y) * .13).premultiply(iMat); LUZ.forEach((l, i) => { b.u.uLc.value[i].copy(l.c).applyMatrix4(gLuz); b.u.uLu.value[i].copy(l.u).transformDirection(gLuz).multiplyScalar(l.u.length()); b.u.uLn.value[i].copy(l.n).transformDirection(gLuz); }); }
/** El pintor: tan nítido como la pantalla (hasta 3 puntos por píxel). `mide` le da el tamaño, `late` vigila la fluidez y `duerme` suelta la memoria del lienzo que no se ve */
export function visor(lienzo, tope = 3) {
  const R = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' }), ini = performance.now(); R.outputColorSpace = T.LinearSRGBColorSpace; R.setClearColor(0, 0);
  let W = 1, H = 1, px = Math.min(tope, devicePixelRatio || 1), suma = 0, n = 0, antes = 0, ref = 0, fijo = false, dor = false; const pon = () => { R.setPixelRatio(dor ? 1 : Math.max(1, Math.min(px, Math.sqrt(5.2e6 / (W * H))))); R.setSize(dor ? 2 : W, dor ? 2 : H, false); };
  R.mide = (w, h) => { W = Math.max(1, w); H = Math.max(1, h); pon(); }; R.duerme = d => { if (d !== dor) { dor = d; pon(); } }; R.nitidez = () => R.getPixelRatio(); lienzo.addEventListener('webglcontextrestored', () => setTimeout(() => R.alVolver?.(), 0));
  R.late = dt => { // devuelve true si ha cambiado la nitidez y hay que repintar. Si bajar no mejora (ahorro de batería a 30 imágenes), vuelve a lo de antes
    if (fijo || dor || dt > .12 || dt <= 0 || performance.now() - ini < 2500) return false; suma += dt; if (++n < 45) return false; const m = suma / n; suma = n = 0; if (ref) { const mal = m > ref * .86; ref = 0; if (mal) { px = antes; fijo = true; pon(); return true; } }
    if (m > .0245 && px > 1.5) { antes = px; ref = m; px = Math.max(1.5, px - .75); pon(); return true; } return false; };
  return R;
}
/** Coloca la cámara: la botella mide `alto` px, su boca queda en `arriba` px y su eje en `x`; `z` acerca hacia el punto (dx,dy) y lo lleva a (cx,cy) */
export function encuadra(cam, W, H, { alto, arriba, x, z = 1, dx = x, dy = 0, cx = dx, cy = dy }) {
  const v = ALTO / alto * H, D = v / 2 / Math.tan(cam.fov * Math.PI / 360); cam.aspect = W / H; cam.position.set(0, ALTO * .5, D); cam.lookAt(0, ALTO * .5, 0); const ox0 = W / 2 - x, oy0 = H / 2 - (arriba + alto / 2);
  cam.setViewOffset(W, H, ox0 + dx - cx / z, oy0 + dy - cy / z, W / z, H / z); cam.updateProjectionMatrix();
}
