// Portada: rollos de césped que se desenrollan sobre la foto del patio. WebGL2, sin librerías.
// La foto de antes y la de después tienen el mismo encuadre; la cámara (CAM) está sacada de la foto.
const CAM = { W: 1600, H: 739, F: 634, alto: 2.3109, N: [0, 0.98435, 0.17622], D: [-0.21674, -0.17203, 0.96095], X: [0.97623, -0.03819, 0.21335] };
const TIRAS = [ // x izquierda, x derecha, z de salida, z de llegada, retraso
  { a: -2.96, b: -.79, z0: 17.6, z1: 2.3, r: .1 }, { a: -.79, b: 1.382, z0: 17.6, z1: 1.9, r: 0 },
  { a: 1.382, b: 3.55, z0: 17.6, z1: 1.4, r: .17 }, { a: 3.55, b: 4.655, z0: 17.6, z1: 1.2, r: .06 }, { a: 4.655, b: 5.7, z0: 17.6, z1: 8.3, r: .02, acaba: true }];
const ARBOL = { x: 860, y: 360, w: 72, h: 256, z: 3.63 }, GRUESO = .021, N_TIRAS = TIRAS.length, MAXR = .17;

const COMUN = `#version 300 es
precision highp float;
uniform vec4 uRec; // recorte: escala xy, desplazamiento xy (de foto a pantalla)
const vec3 N=vec3(${CAM.N.map(x => x.toFixed(5)).join()}),D=vec3(${CAM.D.map(x => x.toFixed(5)).join()}),X=vec3(${CAM.X.map(x => x.toFixed(5)).join()});
const float F=${CAM.F}.,ALTO=${CAM.alto};const vec2 TAM=vec2(${CAM.W}.,${CAM.H}.);
vec2 aPantalla(vec2 f){vec2 q=(f/TAM-uRec.zw)*uRec.xy;return vec2(q.x*2.-1.,1.-q.y*2.);}
`;
const VF = COMUN + `out vec2 vF;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;gl_Position=vec4(p*2.-1.,.9999,1.);vF=(vec2(p.x,1.-p.y)/uRec.xy+uRec.zw)*TAM;}`;
const FF = COMUN + `in vec2 vF;out vec4 o;uniform sampler2D uA,uB;uniform vec4 uT[${N_TIRAS}];uniform float uR[${N_TIRAS}];
void main(){vec2 uv=vF/TAM;vec3 a=texture(uA,uv).rgb,b=texture(uB,uv).rgb;
 vec3 r=vec3((vF-TAM*.5)/F,1.);float d=dot(r,N);float cub=1.,som=1.;float k=ALTO/max(d,.004);float x=k*dot(r,X),z=k*dot(r,D);float fz=max(fwidth(z),.004);
 if(d>.004){if(x<5.72)
  for(int i=0;i<${N_TIRAS};i++){bool en=(i==0?x<uT[i].y:x>=uT[i].x)&&(i==${N_TIRAS - 1}||x<uT[i].y);float zi=uT[i].z,R=uR[i];
   if(en){float w=fz;cub=smoothstep(-w,w,z-zi);som*=mix(1.,mix(.72,1.,smoothstep(0.,.5,z-zi)),cub*step(.001,R));}
   // sombra del rollo: contacto y la que echa el sol hacia delante y a la derecha
   if(R>.001){float dx=max(max(uT[i].x+.02-x,x-uT[i].y-.02),0.);float dz=zi-z;float c=exp(-max(dz,0.)/(R*.55))*smoothstep(-R*1.6,0.,dz);
    float s=smoothstep(R*1.7,R*.5,dz)*smoothstep(-R,0.,dz)*smoothstep(uT[i].x-.02,uT[i].x+.1,x)*smoothstep(uT[i].y+.24,uT[i].y+.06,x);
    som*=1.-.62*c*exp(-dx*dx/(R*R*.5));som*=1.-.42*s;}}}
 vec3 c=mix(a,b,cub);float cambia=clamp(length(a-b)*9.,0.,1.);o=vec4(c*mix(1.,som,max(cambia,d>.004?.55:0.)),1.);}`;
const VR = COMUN + `layout(location=0) in vec3 aP; // u a lo ancho, vuelta, radio (1 = cara de fuera; <1 = tapas)
uniform vec4 uTi;uniform float uRa,uGiro;out vec3 vP;out vec3 vN;out vec2 vF;flat out float vTapa;out float vAng;
void main(){float t=aP.y*6.2831853,R=uRa*aP.z;float x=mix(uTi.x+.012,uTi.y-.012,clamp(aP.x,0.,1.));vec3 p=vec3(x,uRa+R*cos(t),uTi.z+R*sin(t));
 vTapa=aP.x<0.?-1.:aP.x>1.?1.:0.;vN=vTapa==0.?vec3(0.,cos(t),sin(t)):vec3(vTapa,0.,0.);vP=vec3(x,R,0.);vAng=t+uGiro;
 vec3 c=X*p.x+D*p.z+N*(ALTO-p.y);vF=TAM*.5+F*c.xy/c.z;vec2 q=aPantalla(vF);gl_Position=vec4(q*c.z,(c.z*.02-.02)*c.z,c.z);}`;
const FR = COMUN + `in vec3 vP;in vec3 vN;in vec2 vF;flat in float vTapa;in float vAng;out vec4 o;uniform sampler2D uS;uniform float uRa;uniform vec4 uTi;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 nn=normalize(vN);float s=vAng*uRa,px=max(fwidth(vP.x),fwidth(vAng)*uRa);vec3 L=normalize(vec3(-.36,.88,.28));float dif=max(dot(nn,L),0.);float cielo=.5+.5*nn.y;vec3 c;
 if(vTapa==0.){
  float hil=smoothstep(.35,.5,abs(fract(vP.x/.095)-.5))*(1.-smoothstep(.012,.05,px));
  float bor=smoothstep(.05,.0,min(vP.x-uTi.x,uTi.y-vP.x));
  float ru=n(vec2(vP.x*3.,s*7.))*.6+n(vec2(vP.x*22.,s*26.))*.4;
  vec3 lat=vec3(.105,.108,.112)*(.72+.6*ru)+.03*hil;
  c=lat*(cielo*vec3(.9,1.,1.15)+dif*vec3(2.35,2.2,1.95));c+=pow(max(dot(nn,normalize(L+vec3(0.,.35,-.93))),0.),18.)*.05*(.6+ru);
  float bl=n(vec2(s*60.,vP.x*8.));c=mix(c,vec3(.24,.42,.07)*(.35+cielo*.5+dif*1.1)*(.6+.8*bl),bor*step(.35,bl+bor*.45));
 }else{float r=vP.y;float g=${GRUESO};float f=fract((r+g*vAng/6.2831853)/g);float an=smoothstep(.0,.05,f)*(1.-smoothstep(.2,.27,f));
  float bl=n(vec2(vAng*r*170.,r*260.));vec3 ver=mix(vec3(.13,.26,.03),vec3(.42,.62,.12),bl)*(.45+.75*smoothstep(.2,1.,f));
  c=mix(ver,vec3(.05),an);c=mix(vec3(.02),c,smoothstep(.03,.045,r));c*=(.62+.35*cielo+dif*1.5);}
 float m=texture(uS,vF/TAM).r;o=vec4(c,1.)*m;}`;
const VA = COMUN + `out vec2 vU;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1);vU=p;vec2 q=aPantalla(vec2(${ARBOL.x}.,${ARBOL.y}.)+p*vec2(${ARBOL.w}.,${ARBOL.h}.));float z=${(ARBOL.z + .02).toFixed(3)};gl_Position=vec4(q*z,(z*.02-.02)*z,z);}`;
const FA = `#version 300 es
precision mediump float;in vec2 vU;out vec4 o;uniform sampler2D uT;void main(){o=texture(uT,vU);if(o.a<.02)discard;}`;

const suave = t => t * t * (3 - 2 * t), tope = (x, a, b) => Math.min(b, Math.max(a, x));
const carga = src => new Promise((ok, mal) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = mal; i.src = src; });

export async function rollo(lienzo, { base = 'img/', foco = .56, focoMovil = .5 } = {}) {
  const gl = lienzo.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }); if (!gl) return null;
  const chico = Math.max(lienzo.clientWidth, lienzo.clientHeight * 2.16) * Math.min(2, devicePixelRatio || 1) < 1150, s = chico ? '-m' : '';
  const [a, b, t, m] = await Promise.all(['portada-antes' + s + '.webp', 'portada-despues' + s + '.webp', 'portada-arbol.webp', 'portada-seto.png'].map(f => carga(base + f)));
  const prog = (v, f) => { const p = gl.createProgram(); for (const [ti, c] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const q = gl.createShader(ti); gl.shaderSource(q, c); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(q)); gl.attachShader(p, q); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const x = gl.getActiveUniform(p, i).name; u[x.replace('[0]', '')] = gl.getUniformLocation(p, x); } return { p, u }; };
  const P = { f: prog(VF, FF), r: prog(VR, FR), a: prog(VA, FA) };
  const tex = (im, i, mip) => { const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, i === 2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (mip) gl.generateMipmap(gl.TEXTURE_2D); };
  tex(a, 0, 1); tex(b, 1, 1); tex(t, 2, 1); tex(m, 3, 0);
  // malla del rollo: cara de fuera y dos tapas
  const v = [], SEG = 56; for (let i = 0; i < SEG; i++) { const p = i / SEG, q = (i + 1) / SEG; v.push(0, p, 1, 1, p, 1, 0, q, 1, 0, q, 1, 1, p, 1, 1, q, 1); for (const u of [-1, 2]) v.push(u, p, 1, u, q, 1, u, p, 0); }
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); const nada = gl.createVertexArray();
  let rec = [1, 1, 0, 0];
  const mide = () => { const d = Math.min(2, devicePixelRatio || 1), w = Math.round(lienzo.clientWidth * d), h = Math.round(lienzo.clientHeight * d); if (!w || !h) return false; if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; }
    const k = Math.max(w / CAM.W, h / CAM.H), vw = w / k / CAM.W, vh = h / k / CAM.H, fx = lienzo.clientWidth < 760 ? focoMovil : foco; rec = [1 / vw, 1 / vh, tope(fx - vw / 2, 0, 1 - vw), 1 - vh]; return true; };
  const pinta = p => { if (!mide()) return; gl.viewport(0, 0, lienzo.width, lienzo.height); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
    const T = TIRAS.map(t => { const q = p >= 1 ? 1 : tope((p * .86 - t.r * (1 - MAXR)) / (1 - MAXR) * (t.acaba ? 1.3 : 1), 0, 1), e = .55 * q + .45 * suave(q), z = 1 / (1 / t.z0 + (1 / t.z1 - 1 / t.z0) * e), fal = t.acaba ? z - t.z1 : z - .2, R = Math.sqrt(Math.max(0, .055 ** 2 * (t.acaba ? tope(fal / .5, 0, 1) : 1) + fal * GRUESO / Math.PI)); return { ...t, z, R: t.acaba && fal < .02 ? 0 : R }; });
    gl.useProgram(P.f.p); gl.bindVertexArray(nada); gl.uniform4fv(P.f.u.uRec, rec); gl.uniform1i(P.f.u.uA, 0); gl.uniform1i(P.f.u.uB, 1); gl.uniform4fv(P.f.u.uT, T.flatMap(t => [t.a, t.b, t.z, 0])); gl.uniform1fv(P.f.u.uR, T.map(t => p >= 1 ? 0 : t.R)); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (p >= 1) return; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(P.r.p); gl.bindVertexArray(vao); gl.uniform4fv(P.r.u.uRec, rec); gl.uniform1i(P.r.u.uS, 3);
    for (const t of [...T].sort((x, y) => y.z - x.z)) if (t.R > .001 && t.z > .9) { gl.uniform4f(P.r.u.uTi, t.a, t.b, t.z, 0); gl.uniform1f(P.r.u.uRa, t.R); gl.uniform1f(P.r.u.uGiro, (t.z0 - t.z) / Math.max(.09, t.R)); gl.drawArrays(gl.TRIANGLES, 0, v.length / 3); }
    gl.depthMask(false); gl.useProgram(P.a.p); gl.bindVertexArray(nada); gl.uniform4fv(P.a.u.uRec, rec); gl.uniform1i(P.a.u.uT, 2); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthMask(true); };
  return { pinta, gl };
}
