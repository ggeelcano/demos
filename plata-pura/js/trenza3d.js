// La trenza de Plata Pura en 3D sobre su piedra, al sol. Motor propio en WebGL2, sin librerías.
// La misma trenza es anillo, pulsera y pendientes: solo cambian radio, grosor, vueltas y abertura.
const TAU = Math.PI * 2, { sin, cos, min, max, abs, exp, log, hypot, floor, round, PI } = Math;
const mez = (a, b, t) => a + (b - a) * t, tope = (x, a = 0, b = 1) => min(b, max(a, x)), suav = (a, b, x) => { const t = tope((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const SOL = (() => { const v = [-0.66, 0.50, 0.62], l = hypot(...v); return v.map(a => a / l); })();

// medidas en milímetros. alto = lo que se ve de alto en horizontal; ancho = lo que se ve de ancho en vertical; en/env = dónde cae la joya en la pantalla
export const JOYAS = {
  anillo: { x: 12, z: 17, R: 10.9, r: 1.66, K: 4, arco: TAU * 1.012, oval: 1, dos: 0, alto: 53, ancho: 45, en: [.27, -.30], env: [0, -.03] },
  pulsera: { x: 190, xv: 108, z: 34, R: 28.5, r: 3.3, K: 13 / 3, arco: TAU * .8, oval: 1.08, dos: 0, alto: 108, ancho: 90, en: [.30, -.16], env: [0, .10] },
  pendientes: { x: 250, xv: 163, z: 18, R: 11, r: 1.1, K: 16 / 3, arco: TAU * .85, oval: 1, dos: 1, alto: 54, ancho: 62, en: [.16, -.2], env: [-.4, .06] }
};

const COMUN = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
const float TAU=6.28318531;
uniform vec4 uF; // R, r, K, arco
uniform vec4 uE; // oval, rodado, deslizamiento, grosor ganado (0 forma, 1 acabada)
uniform mat3 uGiro; uniform vec3 uPos; uniform float uHoja; uniform vec4 uFin; // cuánto se funden los extremos, a qué distancia, palillo
float extremo(float u){ return uFin.x*(1.-smoothstep(0.,uFin.y,min(u,1.-u))); }`;
// posición, normal y tangente de un punto de la trenza
const TRENZA = `
vec3 curva(float u,float f,out vec3 n){ float th=TAU*.25+uE.y+uF.w*(u-.5), a=uF.x*uE.x, b=uF.x/uE.x, c=cos(th), s=sin(th); vec2 t=normalize(vec2(-a*s,b*c)); n=vec3(t.y,-t.x,0.); float ta=TAU*uF.z*(u-.5)+f+uE.z; float e=1.-.62*extremo(u); return vec3(a*c,b*s,0.)+n*(.6*uF.y*e*sin(2.*ta))+vec3(0.,0.,1.3*uF.y*e*sin(ta)); }
vec3 centro(float u){ float th=TAU*.25+uE.y+uF.w*(u-.5); return vec3(uF.x*uE.x*cos(th),uF.x/uE.x*sin(th),0.); }
void punto(vec4 q,out vec3 P,out vec3 N,out vec3 T,out float fase){ if(q.z>2.5){ vec3 a=centro(1.), b=centro(0.); T=normalize(b-a); vec3 A=normalize(cross(T,vec3(0.,0.,1.))), B=cross(A,T); float w=abs(q.w)*TAU*.25, k=cos(w), v=q.y*TAU, g=uFin.z*(q.x>.8&&q.x<.9?1.05:.40); P=a+T*(length(b-a)*.66*q.x+sign(q.w)*sin(w)*g)+(A*cos(v)+B*sin(v))*g*k; N=normalize((A*cos(v)+B*sin(v))*k+T*sign(q.w)*sin(w)); fase=.25; P=uGiro*P+uPos; N=uGiro*N; T=uGiro*T; return; } float f=q.z*TAU/3., v=q.y*TAU, d=.0012; vec3 n,m; vec3 a=curva(q.x-d,f,m), b=curva(q.x+d,f,m), c=curva(q.x,f,n); T=normalize(b-a); vec3 N0=normalize(n-T*dot(n,T)), Q=cross(N0,T);
 float w=abs(q.w)*TAU*.25, k=cos(w), sg=sign(q.w); float bulto=1.+.05*sin(q.x*37.+q.z*2.3)+.035*sin(q.x*81.+q.z*4.1)+.02*sin(q.x*173.+q.y*TAU*2.); float ta=TAU*(uF.z*(q.x-.5)+q.z/3.)+uE.z; float r=uF.y*bulto*(1.+uHoja*sin(2.*ta))*mix(.86,1.,uE.w); float ex=extremo(q.x); r*=1.+ex*(.3+.10*sin(q.y*TAU*3.+q.x*400.+q.z*2.)+.06*sin(q.y*TAU*5.+q.z*4.));
 P=c+(Q*cos(v)+N0*sin(v)*.84)*r*k+T*sg*sin(w)*r*.92; N=normalize((Q*cos(v)+N0*sin(v)/.84)*k+T*sg*sin(w)); fase=uF.z*(q.x-.5)+q.z/3.+uE.z/TAU; P=uGiro*P+uPos; N=uGiro*N; T=uGiro*T; }`;
const VS_J = COMUN + TRENZA + `
layout(location=0) in vec4 q; uniform mat4 uVP; out vec3 vP,vN,vT; out vec4 vQ; out float vA; void main(){ float f; punto(q,vP,vN,vT,f); vA=q.z>2.5?1.:max(abs(q.w)*uFin.x,smoothstep(0.,.8,extremo(q.x))); vQ=vec4(f,q.y,q.x,q.z+q.w*.5); gl_Position=uVP*vec4(vP,1.); }`;
const VS_S = COMUN + TRENZA + `
layout(location=0) in vec4 q; uniform mat4 uVP; void main(){ vec3 P,N,T; float f; punto(q,P,N,T,f); gl_Position=uVP*vec4(P,1.); }`;
const FS_S = `#version 300 es
precision highp float; void main(){}`;

// luz compartida: sombra de la joya (más blanda cuanto más lejos), sombras de olivo y piedra
const LUZ = `
uniform sampler2D uHondo; uniform highp sampler2DShadow uSomb; uniform sampler2D uRam,uCieloP,uSolP,uCieloR,uSolR; uniform mat4 uLuz; uniform vec4 uL; // alcance mm, ancho mm, tiempo, ramas
uniform vec3 uSol,uLx,uLy,uRamas; uniform vec2 uJoyaL; uniform vec4 uPared; // x0, ancho, alto, texeles/mm
const vec3 SOLC=vec3(1.,.90,.745)*1.16, CIELOC=vec3(.25,.275,.325), PIEDRA=vec3(.85,.805,.735);
float azar(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
float sombra(vec3 P,float giro){ vec3 c=(uLuz*vec4(P,1.)).xyz*.5+.5; if(c.x<.004||c.y<.004||c.x>.996||c.y>.996) return 1.; float z=c.z-.0016, bs=0., bn=0.; for(int i=0;i<9;i++){ float a=float(i)*2.4+giro, r=sqrt((float(i)+.5)/9.)*.03; float d=texture(uHondo,c.xy+vec2(cos(a),sin(a))*r).r; if(d<z&&d<.9999){ bs+=d; bn+=1.; } } if(bn<.5) return 1.;
 float sep=max(0.,z-bs/bn)*uL.x, pen=clamp(.05+sep*.045,.07,3.2)/uL.y, s=0.; z=min(z,.9999); for(int i=0;i<22;i++){ float a=float(i)*2.4+giro, r=sqrt((float(i)+.5)/22.)*pen; s+=texture(uSomb,vec3(c.xy+vec2(cos(a),sin(a))*r,z)); } return s/22.; }
float olivo(vec3 P,float b){ vec2 q=vec2(dot(P,uLx),dot(P,uLy)); float t=uL.z; vec2 v=vec2(sin(t*.61+q.y*.018)*1.9+sin(t*1.33+q.x*.03)*.7,sin(t*.47+q.x*.02)*1.5); float a=texture(uRam,(q+v+uRamas.xy)/uRamas.z,b).r, c=texture(uRam,(vec2(-q.y,q.x)*.92+v*.55+vec2(11.,52.))/(uRamas.z*1.5),b+2.2).r; float s=mix(1.,a,.8)*mix(1.,c,.42); return mix(1.,mix(1.,s,smoothstep(.5,1.5,length(q-uJoyaL)/max(uL.y*.36,1.))),uL.w); }
vec2 pared(vec2 p,float l){ vec2 u=vec2((p.x-uPared.x)/uPared.y,1.-p.y/uPared.z); return vec2(textureLod(uCieloP,u,l).r/.894,textureLod(uSolP,u,l).r/.588); }
vec2 repisa(vec2 p,float l){ vec2 u=vec2((p.x+31.)/120.,p.y/118.); return vec2(textureLod(uCieloR,u,l).r/.894,textureLod(uSolR,u,l).r/.588); }
vec3 piedra(vec2 t,float s,float ao,vec3 reb){ vec3 c=PIEDRA*(CIELOC*t.x*ao+SOLC*t.y*s+reb*t.x*ao); return c*mix(vec3(1.02,.9,.76),vec3(1.),smoothstep(.25,.95,t.x)); }`;
const TONO = `
uniform float uExp; out vec4 sale; vec3 tono(vec3 c){ c*=uExp; c=1.-exp(-c*1.42); return pow(clamp(c,0.,1.),vec3(1./2.2)); }`;

const VS_P = `#version 300 es
precision highp float; layout(location=0) in vec3 q; uniform mat4 uVP; uniform vec3 uC; out vec3 vP; void main(){ vP=q.z<.5?vec3(uC.x+q.x*900.,q.y*320.,0.):vec3(uC.x+q.x*900.,0.,q.y*260.); gl_Position=uVP*vec4(vP,1.); }`;
const FS_P = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; in vec3 vP; ${LUZ}${TONO}
uniform vec4 uBol[16], uZona; uniform vec2 uTecho; // hasta dónde llega el texto de abajo (x, y) y tamaño del lienzo; y el de arriba
float bajo(vec2 a,vec2 p){ return (1.-smoothstep(a.x*.72,a.x*1.2+1e-4,p.x))*(1.-smoothstep(a.y*.8,a.y*1.25+1e-4,p.y)); }
void main(){ bool r=vP.z>.001; vec2 u=r?vP.xz:vP.xy; vec2 d=vec2(length(dFdx(u)),length(dFdy(u)))*(r?10.5:uPared.w); float l=max(0.,log2(max(1e-4,min(max(d.x,d.y),min(d.x,d.y)*3.))))+(r?-.35:-.1); vec2 t=r?repisa(u,l):pared(u,l); vec2 zp=gl_FragCoord.xy/uZona.zw; float zo=max(bajo(uZona.xy,zp),bajo(uTecho,vec2(zp.x,1.-zp.y))); if(zo>.001) t=mix(t,mix(r?repisa(u,l+4.):pared(u,l+4.),vec2(1.),.35),zo*.9);
 float oc=0.; for(int i=0;i<16;i++){ vec3 a=uBol[i].xyz-vP; float h=max(0.,r?a.y:a.z), q=dot(a,a); oc+=uBol[i].w*uBol[i].w*h/(q*sqrt(q)+.4); } float ao=exp(-oc*1.05);
 float e=r?vP.z:vP.y; ao*=mix(.62,1.,1.-exp(-e/11.)); vec3 reb=PIEDRA*SOLC*.17*exp(-e/26.); float g=azar(gl_FragCoord.xy)*6.283; float s=sombra(vP,g)*mix(olivo(vP,0.),1.,zo*.45); sale=vec4(tono(piedra(t,s,ao,reb))+(azar(gl_FragCoord.xy+7.)-.5)/255.,1.); }`;

// destellos: cada trocito de plata al sol manda su luz a la piedra
const VS_D = COMUN + TRENZA + `
layout(location=0) in vec4 q; uniform mat4 uVP,uLuz; uniform vec3 uSol; uniform sampler2D uHondo,uSurco; uniform vec4 uD; out float vI; // px por mm, tamaño mm, fuerza, avance de la plata
void main(){ vec3 P,N,T; float f; punto(q,P,N,T,f); float nl=dot(N,uSol), ao=textureLod(uSurco,vec2(f,q.y),0.).r; vec3 c=(uLuz*vec4(P,1.)).xyz*.5+.5; float luz=step(c.z-.004,textureLod(uHondo,c.xy,0.).r)*smoothstep(.45,.8,ao)*step(0.,nl); vec3 D=reflect(-uSol,N); float a=D.y<0.?P.y/-D.y:1e6, b=D.z<0.?P.z/-D.z:1e6, t=min(a,b); vec3 H=P+D*t; if(luz<.01||t>150.||H.y<-.01||H.z<-.01){ gl_Position=vec4(2.,2.,2.,1.); gl_PointSize=1.; vI=0.; return; } H+=a<b?vec3(0.,.03,0.):vec3(0.,0.,.03);
 gl_Position=uVP*vec4(H,1.); float rad=uD.y*(1.+t*.012); vI=uD.z*nl*(a<b?-D.y:-D.z)*luz/(rad*rad)*exp(-t/95.); gl_PointSize=clamp(2.*rad*uD.x,1.,96.); }`;
const FS_D = `#version 300 es
precision highp float; in float vI; out vec4 sale; void main(){ vec2 p=gl_PointCoord*2.-1.; float k=max(0.,1.-dot(p,p)); sale=vec4(vec3(1.,.9,.74)*vI*k*k,0.); }`;

const FS_J = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; in vec3 vP,vN,vT; in vec4 vQ; in float vA; ${LUZ}${TONO}
uniform sampler2D uSurco,uReb,uPatio,uRui; uniform vec3 uOjo; uniform vec2 uOx; uniform float uBand,uPied,uAlto; uniform vec4 uM; // plata depositada 0-1, pulido 0-1, oxidado en los surcos, K
vec3 octa(vec2 e){ vec3 v=vec3(e,1.-abs(e.x)-abs(e.y)); if(v.z<0.) v.xy=(1.-abs(v.yx))*vec2(v.x<0.?-1.:1.,v.y<0.?-1.:1.); return normalize(v); }
vec3 nivel(vec2 o,vec2 z,float n){ vec2 p=z+2.+(o*.5+.5)*(n-4.); vec3 c=textureLod(uPatio,p/vec2(512.,256.),0.).rgb; return c*c*4.; }
vec3 patio(vec3 d,float g){ d/=abs(d.x)+abs(d.y)+abs(d.z); vec2 o=d.y>=0.?d.xz:(1.-abs(d.zx))*vec2(d.x<0.?-1.:1.,d.z<0.?-1.:1.); vec3 a=nivel(o,vec2(0.),256.), b=nivel(o,vec2(256.,0.),128.), c=nivel(o,vec2(384.,0.),128.), e=nivel(o,vec2(256.,128.),128.); return g<.2?mix(a,b,clamp((g-.07)/.13,0.,1.)):g<.38?mix(b,c,(g-.2)/.18):mix(c,e,clamp((g-.38)/.42,0.,1.)); }
// lo que ve un reflejo: la repisa y la pared de verdad (con su logo, su sombra y sus ramas) y, si no, el patio
vec3 mira(vec3 P,vec3 D,float g){ float a=D.y<-.001?P.y/-D.y:1e5, b=D.z<-.001?P.z/-D.z:1e5; vec3 E=patio(D,g); if(a>400.&&b>400.) return E; bool r=a<b; float ho=smoothstep(.0,.10+g*.9,r?-D.y:-D.z); float t=min(a,b); vec3 H=P+D*t; float l=log2(1.+t*(g*g*2.6+.03)*(r?10.5:uPared.w)); vec2 x=r?repisa(H.xz,l):pared(H.xy,l); vec3 c=(uLuz*vec4(H,1.)).xyz*.5+.5; float s=1.; if(c.x>.01&&c.y>.01&&c.x<.99&&c.y<.99){ s=0.; for(int i=0;i<4;i++){ float w=float(i)*1.571+.6; s+=texture(uSomb,vec3(c.xy+vec2(cos(w),sin(w))*(.35+t*g*.35)/uL.y,min(c.z-.003,.9999))); } s*=.25; }
 s*=olivo(H,1.5+l*.4); float ap=mix(.55,1.,1.-exp(-t/(uL.y*.10))); vec3 q=piedra(x,s,ap,PIEDRA*SOLC*.1); q*=uPied; return mix(E,q,ho*(r?1.-smoothstep(60.,150.,H.z):1.-smoothstep(90.,200.,H.y))); }
vec3 rebota(vec3 r,vec2 tv,out float luz,out float ocl){ r.z=max(r.z,.02); vec3 h=r/(abs(r.x)+abs(r.y)+r.z); vec2 o=clamp((vec2(h.x+h.y,h.x-h.y)*.5+.5)*16.,.5,15.5), g=tv*vec2(48.,32.)-.5, i=floor(g), f=g-i; vec3 d=vec3(0.); luz=0.; for(int k=0;k<4;k++){ vec2 e=vec2(k&1,k>>1), w2=mix(1.-f,f,e); float w=w2.x*w2.y; vec3 s=textureLod(uReb,(mod(i+e,vec2(48.,32.))*16.+o)/vec2(768.,512.),0.).rgb; d+=octa(s.xy*2.-1.)*w*(s.z+.03); luz+=s.z*w; } ocl=1.-smoothstep(.78,.97,luz); return normalize(d); }
float ggx(float nh,float a){ float a2=a*a, d=nh*nh*(a2-1.)+1.; return a2/(3.14159*d*d); }
void main(){ vec3 V=normalize(uOjo-vP), N=normalize(vN); vec2 tv=vQ.xy; vec2 nu=vec2(vQ.z*uM.w*.8+vQ.w*.37,vQ.y); vec4 g1=texture(uRui,nu), g2=texture(uRui,nu*vec2(3.,3.)+.31), g3=texture(uRui,nu*vec2(9.,8.)+.7);
 float al=mix(g1.r*.55+g3.r*.45,clamp(vP.y/(uAlto*1.02),0.,1.),.62), cu=smoothstep(al-.05,al+.02,uM.x*1.14-.07), pu=smoothstep(g1.a-.12,g1.a+.12,uM.y*1.3-.15), filo=cu*(1.-smoothstep(0.,.10,uM.x*1.14-.07-al))*step(uM.x,.999);
 float ao=mix(texture(uSurco,tv).r,1.,vA*.92), ox=(1.-smoothstep(uOx.x,uOx.y,ao+(g2.r-.5)*.24+(g1.r-.5)*.14))*uM.z; ox=max(ox,smoothstep(.735,.80,g2.a*.55+g3.a*.45)*.75*uM.z);
 vec3 T=normalize(vT-N*dot(vT,N)), Q=cross(N,T); vec2 ab=(g1.gb-.5)*.17+(g2.gb-.5)*.11+(g3.gb-.5)*mix(.5,.045,pu); ab+=(g1.gb-.5)*filo*1.6; N=normalize(N+(T*ab.x+Q*ab.y)); float nv=dot(N,V); if(nv<.04){ N=normalize(N+V*(.04-nv)); nv=.04; }
 vec3 R=reflect(-V,N); vec3 n0=normalize(cross(T,Q)); vec3 rl=vec3(dot(R,T),dot(R,Q),dot(R,normalize(vN))); float luz,ocl; vec3 d=rebota(rl,tv,luz,ocl); luz=mix(luz,1.,vA*.9); ocl*=1.-vA; vec3 Tn=T,Qn=Q,Nn=normalize(vN); vec3 D=normalize(mix(R,Tn*d.x+Qn*d.y+Nn*d.z,ocl));
 float ru=mix(mix(.5,.215,pu),.5,ox); vec3 F0=vec3(.965,.955,.94), F=F0+(1.-F0)*pow(1.-nv,5.);
 float gi=azar(gl_FragCoord.xy)*6.283; float so=sombra(vP+normalize(vN)*.07,gi)*olivo(vP,0.); vec3 L=uSol,H=normalize(L+V); float nl=max(0.,dot(N,L)), nh=max(0.,dot(N,H)), nLg=smoothstep(-.02,.12,dot(normalize(vN),L)); vec3 brillo=SOLC*so*nLg*nl*(ggx(nh,ru*ru*.5)*.34+ggx(nh,.16)*.13)/max(.12,nl*.5+nv*.5);
 float ba=1.-uBand*smoothstep(.05,.75,pow(1.-nv,1.6)); vec3 amb=patio(N,.9)*.9*ao; vec3 ve=mira(vP,D,mix(.62,mix(ru+ocl*.05,.5,ox),cu)); ve=mix(vec3(dot(ve,vec3(.3,.6,.1)))*vec3(1.,.995,.985),ve,.34)*1.12; vec3 plata=F*(ve*ba*luz*mix(.78,1.,smoothstep(.35,.9,ao))+brillo); plata=.6*pow(max(plata,0.)/.6,vec3(1.32)); plata=mix(plata,plata*.62+.42*vec3(.93,.915,.885)*(amb+SOLC*nl*so*.9),(1.-pu)*(1.-ox));
 vec3 negro=vec3(.036,.034,.033)*(amb+SOLC*nl*so)+.05*ve*luz+SOLC*so*nl*ggx(nh,.3)*.012; vec3 c=mix(plata,negro,ox);
 vec3 forma=vec3(.082,.07,.06)*(amb*1.1+SOLC*nl*so)+(.035+.35*pow(1.-nv,5.))*ve*ao+SOLC*so*nl*ggx(nh,.24)*.03; c=mix(forma,c,cu); c+=filo*vec3(1.,.95,.86)*.35*(amb+SOLC*nl*so); sale=vec4(tono(c),1.); }`;

// ——— matrices, por columnas
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nor = v => { const l = hypot(...v) || 1; return v.map(x => x / l); }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const vista = (o, m, arr = [0, 1, 0]) => { const z = nor([o[0] - m[0], o[1] - m[1], o[2] - m[2]]), x = nor(cruz(arr, z)), y = cruz(z, x); return { m: new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, o), -dot(y, o), -dot(z, o), 1]), x, y, z }; };
const LX = nor(cruz([0, 1, 0], SOL)), LY = cruz(SOL, LX);

function azulejo() { // ruido que empalma: R mancha, G y B inclinación, A grano
  const N = 256, val = (p, s) => { const t = new Float32Array(p * p); let q = s; for (let i = 0; i < t.length; i++) { q = (q * 1664525 + 1013904223) >>> 0; t[i] = q / 4294967296; } return (x, y) => { const X = x * p, Y = y * p, i = floor(X), j = floor(Y); let u = X - i, v = Y - j; u = u * u * u * (u * (u * 6 - 15) + 10); v = v * v * v * (v * (v * 6 - 15) + 10); const a = t[(j % p) * p + i % p], b = t[(j % p) * p + (i + 1) % p], c = t[((j + 1) % p) * p + i % p], d = t[((j + 1) % p) * p + (i + 1) % p]; return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }; };
  const capas = [[5, .5], [11, .25], [23, .14], [47, .07], [90, .04]].map(([p, w], k) => [val(p, 77 + k * 13), w]), gr = [[19, .5], [41, .3], [83, .2]].map(([p, w], k) => [val(p, 907 + k * 31), w]), h = new Float32Array(N * N), o = new Uint8Array(N * N * 4); let lo = 9, hi = -9;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let s = 0; for (const [f, w] of capas) s += f(x / N, y / N) * w; h[y * N + x] = s; lo = min(lo, s); hi = max(hi, s); }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, k = i * 4; let s = 0; for (const [f, w] of gr) s += f(x / N, y / N) * w; const dx = h[y * N + (x + 1) % N] - h[y * N + (x + N - 1) % N], dy = h[((y + 1) % N) * N + x] - h[((y + N - 1) % N) * N + x]; o[k] = 255 * (h[i] - lo) / (hi - lo); o[k + 1] = tope(128 - dx * 1500, 0, 255); o[k + 2] = tope(128 - dy * 1500, 0, 255); o[k + 3] = 255 * s; } return { N, o };
}

export async function plato(lienzo, { base = 'img/3d/', quieto = false, intro = true, toque = lienzo, zona, zonav, hueco = 0, esVertical, alEmpezar } = {}) {
  const gl = lienzo.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('sin WebGL2');
  const vertical = esVertical || (() => lienzo.clientWidth / max(1, lienzo.clientHeight) < .82); let enVertical = vertical();
  const trae = async (f, op) => { const r = await fetch(base + f); if (!r.ok) throw new Error(f + ' ' + r.status); return createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none', ...op }); };
  const pide = Promise.all(['repisa.webp', enVertical ? 'pared-m.webp' : 'pared-d.webp', 'patio.webp', 'ramas.webp', 'surco.png', 'rebote.webp'].map(f => trae(f)));
  // geometría: tres cabos con sus puntas redondas
  const NU = 230, NV = 26, CAP = 7, V = [], I = []; for (let s = 0; s < 3; s++) { const b = V.length / 4, fil = []; for (let k = CAP; k > 0; k--) fil.push([0, -k / CAP]); for (let k = 0; k <= NU; k++) fil.push([k / NU, 0]); for (let k = 1; k <= CAP; k++) fil.push([1, k / CAP]); for (const [u, c] of fil) for (let j = 0; j <= NV; j++) V.push(u, j / NV, s, c); for (let i = 0; i < fil.length - 1; i++) for (let j = 0; j < NV; j++) { const a = b + i * (NV + 1) + j, c = a + NV + 1; I.push(a, a + 1, c, a + 1, c + 1, c); } }
  { const b = V.length / 4, fil = [[0, -1], [0, 0], [.8, 0], [.801, 0], [.899, 0], [.9, 0], [1, 0], [1, .5], [1, 1]]; for (const [u, k] of fil) for (let j = 0; j <= 14; j++) V.push(u, j / 14, 3, k); for (let i = 0; i < fil.length - 1; i++) for (let j = 0; j < 14; j++) { const a = b + i * 15 + j, d = a + 15; I.push(a, a + 1, d, a + 1, d + 1, d); } }
  const nV = V.length / 4, nI = I.length;
  let pr, tex, vao, vaoP, somb, hondoTx, mapa = 1024, muestraSombra; const img = await pide;
  const compila = lista => { // en paralelo si el navegador puede, para no congelar
    const o = {}; for (const [n, v, f] of lista) { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); } gl.bindAttribLocation(p, 0, 'q'); gl.linkProgram(p); o[n] = { p, u: {} }; } return o; };
  const listos = async () => { const ext = gl.getExtension('KHR_parallel_shader_compile'); if (ext) for (let k = 0; k < 600; k++) { if (Object.values(pr).every(x => gl.getProgramParameter(x.p, ext.COMPLETION_STATUS_KHR))) break; await new Promise(r => setTimeout(r, 12)); } for (const [n, x] of Object.entries(pr)) { if (!gl.getProgramParameter(x.p, gl.LINK_STATUS)) throw new Error(n + ': ' + (gl.getProgramInfoLog(x.p) || '') + gl.getAttachedShaders(x.p).map(s => gl.getShaderInfoLog(s) || '').join(' ')); const c = gl.getProgramParameter(x.p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < c; i++) { const a = gl.getActiveUniform(x.p, i), m = a.name.replace('[0]', ''); x.u[m] = gl.getUniformLocation(x.p, a.name); } } };
  const textura = (f, { mips = true, rep = gl.CLAMP_TO_EDGE, repT = rep, int = gl.RGBA8, fmt = gl.RGBA } = {}) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); f.o ? gl.texImage2D(gl.TEXTURE_2D, 0, int, f.N, f.N, 0, fmt, gl.UNSIGNED_BYTE, f.o) : gl.texImage2D(gl.TEXTURE_2D, 0, int, fmt, gl.UNSIGNED_BYTE, f); if (mips) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, rep); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, repT); return t; };
  const mitades = async b => Promise.all([createImageBitmap(b, 0, 0, b.width, b.height / 2), createImageBitmap(b, 0, b.height / 2, b.width, b.height / 2)]);
  const [rA, rB] = await mitades(img[0]); let [pA, pB] = await mitades(img[1]); const rui = azulejo(); let paredH = pA.height, paredW = pA.width;
  async function monta() {
    pr = compila([['s', VS_S, FS_S], ['p', VS_P, FS_P], ['d', VS_D, FS_D], ['j', VS_J, FS_J]]);
    const gris = { int: gl.R8, fmt: gl.RED, rep: gl.REPEAT, repT: gl.MIRRORED_REPEAT }; tex = { uCieloR: textura(rA, gris), uSolR: textura(rB, gris), uCieloP: textura(pA, gris), uSolP: textura(pB, gris), uPatio: textura(img[2], { mips: false }), uRam: textura(img[3], { int: gl.R8, fmt: gl.RED, rep: gl.REPEAT }), uSurco: textura(img[4], { int: gl.R8, fmt: gl.RED, rep: gl.REPEAT }), uReb: textura(img[5], { mips: false, int: gl.RGB8, fmt: gl.RGB }), uRui: textura(rui, { rep: gl.REPEAT }) };
    const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) for (const k of ['uCieloR', 'uSolR']) { gl.bindTexture(gl.TEXTURE_2D, tex[k]); gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4); }
    vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW);
    vaoP = gl.createVertexArray(); gl.bindVertexArray(vaoP); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0, -1, 0, 1, 1, 0, 1, -1, 1, 1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
    hondoTx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, hondoTx); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, mapa, mapa); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    muestraSombra = gl.createSampler(); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.samplerParameteri(muestraSombra, a, b);
    somb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, somb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, hondoTx, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null); await listos();
  }
  await monta();

  // ——— estado
  const E = { p: 0, meta: 0, giro: -.55, vel: 0, plata: intro && !quieto ? 0 : 1, pulido: intro && !quieto ? 0 : 1, t: 0, escala: 1, manda: null, foto: false, exp: 1, ramas: [-20, 60, 100], ox: [.66, .95], band: .66, pied: .6, hoja: .1, zona: [0, 0], zonav: [0, 0], techo: [0, 0], hueco: 0, des: [.5, .5] }; E.hueco = hueco; if (zona) E.zona = zona; if (zonav) E.zonav = zonav; const NOM = ['anillo', 'pulsera', 'pendientes'];
  function forma(p) { // mezcla de joyas según el avance; la trenza rueda por la repisa de un sitio al siguiente
    p = tope(p, 0, 2); const k = min(1, floor(p)), f = p - k, e = suav(.06, .94, f), a = JOYAS[NOM[k]], b = JOYAS[NOM[k + 1]], m = c => mez(a[c], b[c], e), g = c => exp(mez(log(a[c]), log(b[c]), e)); const X = q => enVertical && q.xv || q.x, o = { x: mez(X(a), X(b), e), z: m('z'), fin: k ? 1 : suav(.35, .8, e), R: g('R'), r: g('r'), K: m('K'), arco: mez(a.arco, b.arco, suav(.3, 1, e)), oval: m('oval'), dos: k ? suav(.62, 1, e) : 0, alto: g('alto'), ancho: g('ancho'), en: [mez(a.en[0], b.en[0], e), mez(a.en[1], b.en[1], e)], env: [mez(a.env[0], b.env[0], e), mez(a.env[1], b.env[1], e)], viaje: sin(PI * e) };
    o.rueda = -(k ? TAU + e * PI * 3 : e * TAU); return o; }
  const apoyo = o => { let m = 0; const a = o.R * o.oval, b = o.R / o.oval, x = (.6 + .84) * o.r; for (let i = 0; i <= 90; i++) { const th = PI / 2 + o.rueda + o.arco * (i / 90 - .5), y = b * sin(th), n = y / b * a, q = cos(th) * b, l = hypot(n, q); m = min(m, y + x * n / l); } return -m; };
  const mat3 = y => { const c = cos(y), s = sin(y); return new Float32Array([c, 0, -s, 0, 1, 0, s, 0, c]); };
  let ancho = 1, altoPx = 1;
  function mide() { const v = vertical(); const dpr = min(devicePixelRatio || 1, 2) * E.escala, w = max(1, round(lienzo.clientWidth * dpr)), h = max(1, round(lienzo.clientHeight * dpr)); if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; } ancho = w; altoPx = h;
    if (v !== enVertical) { enVertical = v; trae(v ? 'pared-m.webp' : 'pared-d.webp').then(mitades).then(([a, b]) => { pA = a; pB = b; paredH = a.height; paredW = a.width; const gris = { int: gl.R8, fmt: gl.RED, rep: gl.REPEAT, repT: gl.MIRRORED_REPEAT }; tex.uCieloP = textura(pA, gris); tex.uSolP = textura(pB, gris); pinta(); }).catch(() => { }); } }
  const UNI = { 1: (l, v) => gl.uniform1f(l, v), 2: (l, v) => gl.uniform2fv(l, v), 3: (l, v) => gl.uniform3fv(l, v), 4: (l, v) => gl.uniform4fv(l, v), 9: (l, v) => gl.uniformMatrix3fv(l, false, v), 16: (l, v) => gl.uniformMatrix4fv(l, false, v), 64: (l, v) => gl.uniform4fv(l, v) };
  const usa = (n, d) => { const x = pr[n]; gl.useProgram(x.p); for (const k in d) if (x.u[k]) UNI[d[k].length || 1](x.u[k], d[k]); return x; }; const ORDEN = ['uHondo', 'uSomb', 'uRam', 'uCieloP', 'uSolP', 'uCieloR', 'uSolR', 'uSurco', 'uReb', 'uPatio', 'uRui'];
  const enchufa = n => { const x = pr[n]; ORDEN.forEach((k, i) => { if (!x.u[k]) return; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, k === 'uSomb' || k === 'uHondo' ? hondoTx : tex[k]); gl.bindSampler(i, k === 'uSomb' ? muestraSombra : null); gl.uniform1i(x.u[k], i); }); };
  function pinta() {
    if (gl.isContextLost()) return; const o = E.manda ? { ...forma(0), ...E.manda } : forma(E.p), y = apoyo(o), asp = ancho / altoPx, tan = Math.tan(10 * PI / 180), caben = E.hueco && enVertical ? max(o.ancho, (y + o.R / o.oval + 1.44 * o.r) * asp / (.68 * E.hueco)) : o.ancho, altoMm = enVertical ? caben / asp : max(o.alto, o.alto * 1.5 / asp), dis = altoMm / 2 / tan, el = 21 * PI / 180, cx = enVertical ? o.env[0] : o.en[0] * min(1, asp / 1.5), cy = enVertical ? (E.hueco ? 1 - 2 * (E.hueco - .035 - .05 * tope((o.R - 11) / 17.5) - y * .9 / altoMm) : o.env[1]) : o.en[1];
    const mira = [o.x, y * .96, o.z], ojo = [mira[0], mira[1] + dis * sin(el), mira[2] + dis * cos(el)], v = vista(ojo, mira), n = max(4, dis - 260), l = dis + 520, P = new Float32Array([1 / (tan * asp), 0, 0, 0, 0, 1 / tan, 0, 0, -cx, -cy, -(l + n) / (l - n), -1, 0, 0, -2 * l * n / (l - n), 0]), VP = mul(P, v.m);
    const par = o.dos * (enVertical ? 25 : 29), piezas = [{ pos: [o.x, y, o.z], g: mat3(E.giro) }]; if (o.dos > .001) piezas.push({ pos: [o.x + par, y, o.z + 2 * o.dos], g: mat3(E.giro + 1.15 * o.dos) });
    const ro = (o.R * max(o.oval, 1 / o.oval) + 2.6 * o.r) * 1.04, cen = [o.x + par / 2, y, o.z], W = ro + par / 2, lv = vista([cen[0] + SOL[0] * 200, cen[1] + SOL[1] * 200, cen[2] + SOL[2] * 200], cen), n2 = 200 - W * 1.1, f2 = 200 + W * 1.1, OR = new Float32Array([1 / W, 0, 0, 0, 0, 1 / W, 0, 0, 0, 0, -2 / (f2 - n2), 0, 0, 0, -(f2 + n2) / (f2 - n2), 1]), LVP = mul(OR, lv.m);
    const bol = new Float32Array(64); for (let i = 0; i < 16; i++) { const z = piezas[piezas.length > 1 && i > 7 ? 1 : 0], m = piezas.length > 1 ? 8 : 16, th = PI / 2 + o.rueda + o.arco * (((i % m) + .5) / m - .5), a = o.R * o.oval * cos(th), b = o.R / o.oval * sin(th); bol.set([z.pos[0] + a * z.g[0], z.pos[1] + b, z.pos[2] + a * z.g[2], o.r * (piezas.length > 1 ? 2.5 : 2)], i * 4); }
    const uF = [o.R, o.r, o.K, o.arco], uE = [o.oval, o.rueda, 0, E.plata], pieza = z => ({ uF, uE, uGiro: z.g, uPos: z.pos, uHoja: E.hoja, uFin: [o.fin, .05, o.dos, 0] });
    gl.bindFramebuffer(gl.FRAMEBUFFER, somb); gl.viewport(0, 0, mapa, mapa); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND); gl.clear(gl.DEPTH_BUFFER_BIT); gl.bindVertexArray(vao); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2); for (const z of piezas) { usa('s', { ...pieza(z), uVP: LVP }); gl.drawElements(gl.TRIANGLES, nI, gl.UNSIGNED_SHORT, 0); } gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, ancho, altoPx); gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT); const pw = enVertical ? [-20, 235, 110, paredW / 235] : [-50, 360, 104, paredW / 360];
    const luz = { uLuz: LVP, uL: [f2 - n2, 2 * W, E.t, 1], uRamas: E.ramas, uSol: SOL, uLx: LX, uLy: LY, uJoyaL: [dot(cen, LX), dot(cen, LY)], uPared: pw, uExp: E.exp };
    usa('p', { ...luz, uVP: VP, uC: [o.x, 0, 0], uBol: bol, uZona: [...(enVertical ? E.zonav : E.zona), ancho, altoPx], uTecho: E.techo }); enchufa('p'); gl.bindVertexArray(vaoP); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.drawArrays(gl.TRIANGLE_STRIP, 4, 4);
    gl.bindVertexArray(vao); if (E.pulido > .02) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); const area = 3 * o.R * o.arco * 1.15 * o.r * 5.7 / nV; for (const z of piezas) { usa('d', { ...pieza(z), uVP: VP, uLuz: LVP, uSol: SOL, uD: [altoPx / altoMm, o.r * E.des[0], area * E.des[1] * E.pulido, 1] }); enchufa('d'); gl.drawArrays(gl.POINTS, 0, nV); } gl.disable(gl.BLEND); gl.depthMask(true); }
    for (const z of piezas) { usa('j', { ...pieza(z), ...luz, uVP: VP, uOjo: ojo, uM: [E.plata, E.pulido, 1, o.K], uOx: E.ox, uBand: E.band, uPied: E.pied, uAlto: 2 * y }); enchufa('j'); gl.drawElements(gl.TRIANGLES, nI, gl.UNSIGNED_SHORT, 0); }
    ORDEN.forEach((_, i) => gl.bindSampler(i, null)); gl.bindVertexArray(null);
  }
  // ——— movimiento
  let previo = 0, visible = true, toca = false, px = 0, pausa = 0, lentos = 0, cuadros = 0, arr = 0, acaba;
  function paso(t) {
    requestAnimationFrame(paso); const dt = min(.05, (t - previo) / 1000 || 0), bruto = t - previo; previo = t; if (!visible || document.hidden || E.foto) return; if (!quieto && !E.parada) E.t += dt;
    if (arr && E.plata < 1) { E.plata = min(1, E.plata + dt / 2.3); } else if (arr && E.pulido < 1) { E.pulido = min(1, E.pulido + dt / 1.25); if (E.pulido === 1) acaba?.(); }
    const d = E.meta - E.p; E.p = abs(d) < .0004 ? E.meta : E.p + d * (1 - exp(-dt * 9)); const f = E.p % 1, w = E.p >= 2 || E.p <= 0 ? 0 : suav(.03, .2, f) * (1 - suav(.86, .985, f));
    if (toca) { } else { if (abs(E.vel) > .02) { E.giro += E.vel * dt; E.vel *= Math.pow(.06, dt); } if (w > .001) { const b = round(E.giro / TAU) * TAU; E.giro += (b - E.giro) * (1 - exp(-dt * 9 * w)); } else if (t > pausa && !quieto && !E.parada) E.giro += .40 * dt; }
    pinta(); if (bruto > 0 && bruto < 400) { cuadros++; if (bruto > 25) lentos++; if (cuadros >= 50) { if (lentos > 24 && E.escala > .55) { E.escala = max(.55, E.escala * .82); mide(); } cuadros = lentos = 0; } }
  }
  mide(); new ResizeObserver(() => { mide(); if (quieto || E.foto) pinta(); }).observe(lienzo); new IntersectionObserver(l => { visible = l.at(-1).isIntersecting; }).observe(lienzo);
  toque.style.touchAction = 'pan-y'; toque.addEventListener('pointerdown', e => { if (e.button || e.target.closest?.('a,button,input,select,label')) return; toca = true; px = e.clientX; E.vel = 0; try { toque.setPointerCapture(e.pointerId); } catch { } toque.classList.add('agarra'); });
  toque.addEventListener('pointermove', e => { if (!toca) return; const d = (e.clientX - px) * .0105; E.giro += d; E.vel = d * 45; px = e.clientX; }); const fin = () => { if (!toca) return; toca = false; pausa = performance.now() + 3000; toque.classList.remove('agarra'); }; toque.addEventListener('pointerup', fin); toque.addEventListener('pointercancel', fin); toque.addEventListener('lostpointercapture', fin);
  toque.addEventListener('keydown', e => { if (e.target !== toque || !/^Arrow(Left|Right)$/.test(e.key)) return; e.preventDefault(); E.giro += e.key === 'ArrowLeft' ? -.2 : .2; pausa = performance.now() + 3000; });
  lienzo.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; }); lienzo.addEventListener('webglcontextrestored', async () => { try { await monta(); visible = true; pinta(); } catch { } });
  pinta(); requestAnimationFrame(t => { previo = t; requestAnimationFrame(paso); });
  return {
    E, pinta, mide, progreso(p) { E.meta = tope(p, 0, 2); if (quieto) { E.p = E.meta; pinta(); } }, salta(p) { E.p = E.meta = tope(p, 0, 2); pinta(); }, manda(o) { E.manda = o; },
    arranca() { arr = 1; alEmpezar?.(); return new Promise(r => { if (E.pulido >= 1) return r(); acaba = r; }); }, repite() { if (quieto) return; E.plata = E.pulido = 0; arr = 1; }, crece(a, b) { arr = 0; E.plata = a; E.pulido = b; if (quieto) pinta(); },
    foto(o = {}) { E.foto = true; Object.assign(E, o); pinta(); }, sigue() { E.foto = false; }, joya: () => NOM[round(E.p)], gl
  };
}
