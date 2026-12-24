// Un trozo de césped artificial a escala real (en milímetros), hecho fibra a fibra. WebGL2, sin librerías.
// Altura, puntadas por m² y peso salen de la ficha de cada modelo; los verdes, de su foto de catálogo.
const LX = 280, LZ = 200, GX = 54, GZ = 40, SEG = 6;
const hex = h => [1, 3, 5].map(i => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2)), tope = (x, a, b) => Math.min(b, Math.max(a, x)), suave = t => (t = tope(t, 0, 1), t * t * (3 - 2 * t));
const azar = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

const DOBLA = `uniform vec4 uCur; // dirección (x,z), dónde empieza a curvarse, radio
uniform vec2 uGiro;uniform mat4 uM;
vec3 aMundo(vec3 q){return vec3(uGiro.x*q.x+uGiro.y*q.z,q.y,-uGiro.y*q.x+uGiro.x*q.z);}
void dobla(vec2 p,out vec3 b,out vec3 td,out vec3 n){vec2 d=uCur.xy;float s=dot(p,d)-uCur.z;vec2 e=p-d*dot(p,d);
 if(s<=0.){b=vec3(p.x,0.,p.y);td=vec3(d.x,0.,d.y);n=vec3(0,1,0);}
 else{float R=uCur.w-s*.012,a=s/R;float l=uCur.z+R*sin(a);b=vec3(e.x+d.x*l,R*(1.-cos(a)),e.y+d.y*l);td=vec3(d.x*cos(a),sin(a),d.y*cos(a));n=vec3(-d.x*sin(a),cos(a),-d.y*sin(a));}}
`;
const VH = `#version 300 es
precision highp float;precision highp sampler2D;
layout(location=0) in vec4 aA; // x, z, altura relativa, ángulo
layout(location=1) in vec4 aB; // inclinación, semilla, tono, tipo (0 fibra, 1 rizo)
${DOBLA}
uniform sampler2D uB;uniform float uH,uT,uFr,uSen,uAn;uniform vec3 uO,uMe,uC,uR1,uR2;
out vec3 vC;out vec3 vN;out vec3 vP;out vec4 vK; // vK: altura en la mata, borde, lado, t
void main(){float t=float(gl_VertexID>>1)/${SEG}.,l=float(gl_VertexID&1)*2.-1.;vec2 p=aA.xy;
 float u=(p.x/${LX}.+.5)*.72+(p.y/${LZ}.+.5)*.22+aB.y*.06;float g=clamp((uFr*1.42-u)/.42,0.,1.);float cre=uSen>0.?smoothstep(.45,1.,g):1.-smoothstep(0.,.5,g);
 if(cre<=.001){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec4 B=texture(uB,p/vec2(${LX}.,${LZ}.)+.5);float rizo=aB.w;float H=uH*aA.z*cre;
 vec2 di=vec2(cos(aA.w),sin(aA.w));vec2 hb=vec2(${LX / 2}.,${LZ / 2}.)-abs(p);vec2 bo=sign(p)*(1.-smoothstep(0.,13.,hb))*(.12+.34*aB.y)*(1.-rizo*.6);vec2 v=di*aB.x+bo+vec2(sin(uT*1.3+p.x*.021+aB.y*3.),cos(uT*1.1+p.y*.027+aB.y*4.))*.028+B.xy*mix(1.35,.5,rizo);
 float an=min(length(v),1.5);vec2 dv=an>.001?v/an:di;float at=max(an*t,.0004);float a=max(an,.0004);
 vec2 o=dv*H*(1.-cos(at))/a;float y=H*sin(at)/a;vec3 tg=vec3(dv.x*sin(at),cos(at),dv.y*sin(at));
 float w=uAn*(rizo>.5?.6:1.)*(1.-.42*t*t);float ps=aA.w+1.5708+aB.y*2.4;vec2 si=vec2(cos(ps),sin(ps));
 if(rizo>.5){float q=t*(7.+5.*aB.y)+aB.y*40.;o+=vec2(sin(q),cos(q*1.17))*uH*.085*smoothstep(0.,.35,t);y+=sin(q*1.6)*uH*.03*t;ps+=t*5.;si=vec2(cos(ps),sin(ps));}
 o+=si*l*w*.5;vec3 sd=vec3(si.x,0.,si.y);vec3 n=normalize(cross(sd,tg)+1e-4);n=normalize(n+sd*l*.75);
 vec3 b,td,nn;dobla(p,b,td,nn);vec2 d=uCur.xy;vec2 e=vec2(-d.y,d.x);vec3 E=vec3(e.x,0.,e.y);
 vec3 P=b+td*dot(o,d)+E*dot(o,e)+nn*y;vec3 Nl=td*dot(n.xz,d)+E*dot(n.xz,e)+nn*n.y;
 vP=aMundo(P);vN=aMundo(Nl);gl_Position=uM*vec4(vP,1.);
 float pre=clamp(length(B.xy),0.,1.);float mata=uH*mix(1.,.5,pre);vec2 bd=vec2(${LX / 2}.,${LZ / 2}.)-abs(p+o*.8);
 vK=vec4(clamp(y/mata,0.,1.15),1.-smoothstep(0.,uH*.42+6.,min(bd.x,bd.y)),l,t);
 float to=aB.z;vec3 c=to<.5?mix(uO,uMe,to*2.):mix(uMe,uC,to*2.-1.);c*=mix(.8,1.12,t);if(rizo>.5)c=mix(uR1,uR2,to);
 vC=c*(.86+.28*aB.y);}`;
const FH = `#version 300 es
precision highp float;in vec3 vC;in vec3 vN;in vec3 vP;in vec4 vK;out vec4 o;uniform vec3 uOjo,uL;uniform float uLuz;
vec3 tono(vec3 c){c*=uLuz;c=c*(1.+c*.12)/(1.+c*.62);return pow(c,vec3(1./2.2));}
void main(){vec3 V=normalize(uOjo-vP),N=normalize(vN);if(dot(N,V)<0.)N=-N;float k=vK.x;
 float ao=mix(.035,1.,smoothstep(.12,1.02,k*k*.7+k*.3));ao=max(ao,vK.y*mix(.22,.7,smoothstep(0.,.8,k)));
 float d=dot(N,uL);float dif=max(d,0.)*.78+.22*abs(d);float tra=pow(max(dot(-V,uL),0.),2.)*.5+max(-d,0.)*.42;
 vec3 am=mix(vec3(.30,.31,.27),vec3(.60,.66,.72),.5+.5*N.y);
 vec3 c=vC*(am*.92+vec3(2.25,2.12,1.80)*dif*mix(.22,1.,k*k))*ao+vC*vec3(1.35,1.30,.42)*tra*k*ao*1.5;
 vec3 Hh=normalize(V+uL);float e=pow(max(dot(N,Hh),0.),34.)*.20+pow(max(dot(N,Hh),0.),7.)*.045;c+=vec3(1.,1.,.94)*e*ao*k;
 o=vec4(tono(c),1.);}`;
const VB = `#version 300 es
precision highp float;layout(location=0) in vec4 aQ;layout(location=1) in vec3 aN;${DOBLA}out vec3 vP;out vec3 vN;out vec3 vQ;
void main(){vec3 b,td,n;dobla(aQ.xz,b,td,n);vec2 d=uCur.xy,e=vec2(-d.y,d.x);vec3 P=b+n*aQ.y;vec3 Nl=td*dot(aN.xz,d)+vec3(e.x,0.,e.y)*dot(aN.xz,e)+n*aN.y;vP=aMundo(P);vN=aMundo(Nl);vQ=aQ.xyz;gl_Position=uM*vec4(vP,1.);}`;
const FB = `#version 300 es
precision highp float;in vec3 vP;in vec3 vN;in vec3 vQ;out vec4 o;uniform vec3 uOjo,uL;
void main(){vec3 V=normalize(uOjo-vP),N=normalize(vN);float z=vQ.z/9.525;float hil=vQ.y<-1.?smoothstep(.34,.12,abs(fract(z)-.5))*(.55+.45*smoothstep(.2,.5,abs(fract(vQ.x/5.5)-.5))):0.;
 vec3 c=vec3(.012,.0125,.013)+vec3(.05,.052,.055)*hil;c*=.6+1.5*max(dot(N,uL),0.)+.5*(.5+.5*N.y);c+=pow(max(dot(N,normalize(V+uL)),0.),26.)*.035;o=vec4(pow(c,vec3(1./2.2)),1.);}`;
const VS = `#version 300 es
precision highp float;layout(location=0) in vec2 aQ;uniform mat4 uM;uniform vec2 uGiro;out vec2 vQ;void main(){vQ=aQ;gl_Position=uM*vec4(uGiro.x*aQ.x+uGiro.y*aQ.y,-2.4,-uGiro.y*aQ.x+uGiro.x*aQ.y,1.);}`;
const FS = `#version 300 es
precision highp float;in vec2 vQ;out vec4 o;uniform vec4 uCaja;uniform vec2 uLs;uniform float uAlto;
float er(float x){return 1./(1.+exp(-1.7*x));}float caja(vec2 p,vec4 b,float s){return (er((p.x-b.x)/s)-er((p.x-b.y)/s))*(er((p.y-b.z)/s)-er((p.y-b.w)/s));}
void main(){float a=caja(vQ,uCaja,5.)*.42+caja(vQ-uLs*uAlto*.55,uCaja,uAlto*.3+6.)*.34+caja(vQ-uLs*uAlto*.4,uCaja,46.)*.2;o=vec4(vec3(.02,.035,.025)*a,a);}`;
const VG = `#version 300 es
precision highp float;layout(location=0) in vec4 aQ;uniform mat4 uM;uniform vec2 uGiro;out vec2 vU;out vec3 vN;void main(){vU=aQ.zw;vec3 q=vec3(${-LX / 2 + 26}.+aQ.x,aQ.y,${LZ / 2 + 2.4});vN=vec3(uGiro.y,0.,uGiro.x);gl_Position=uM*vec4(uGiro.x*q.x+uGiro.y*q.z,q.y,-uGiro.y*q.x+uGiro.x*q.z,1.);}`;
const FG = `#version 300 es
precision highp float;in vec2 vU;in vec3 vN;out vec4 o;uniform sampler2D uT;void main(){vec4 c=texture(uT,vU);float b=.93+.12*smoothstep(.0,.5,vU.x+vN.x*.4)-.10*smoothstep(.45,1.,vU.x-vN.x*.3);vec3 k=gl_FrontFacing?c.rgb*b:vec3(.60,.625,.63)*(.9+.2*smoothstep(0.,1.,vU.x));o=vec4(k,1.)*c.a;}`;

export function mata(m, chico) { // fibras de un modelo: filas y puntadas reales
  const r = azar(m.p + m.h * 7), gal = m.p > 30000 ? 3.969 : m.p > 22000 ? 4.7625 : 9.525, paso = 1e6 / (m.p * gal), den = m.g / m.p / (2 * m.h) * 1000; // g por metro de hilo de cada puntada
  const nf = tope(Math.round(den * 7.6), 7, 24), nr = m.kids ? 10 : gal < 9 ? 6 : 12, k = chico ? .72 : 1, A = [], B = []; const f = Math.floor(LZ / gal), c = Math.floor(LX / paso);
  for (let j = 0; j < f; j++) for (let i = 0; i < c; i++) { const x = (i + .5 + (j % 2) * .5 - .25) * paso - c * paso / 2 + (r() - .5) * 1.1, z = (j + .5) * gal - f * gal / 2 + (r() - .5) * 1.3, inc = r() * 6.283, li = .05 + r() * .36, tm = r(), br = .8 + r() * .34;
    for (let q = 0; q < nf; q++) { if (chico && r() > k) continue; const a = (q + r() * .8) / nf * 6.283, h = m.capas ? [.74, .88, 1][q % 3] * (.95 + r() * .09) : .9 + r() * .13; const lx = Math.cos(a) * (.10 + r() * r() * .62) + Math.cos(inc) * li, lz = Math.sin(a) * (.10 + r() * r() * .62) + Math.sin(inc) * li; A.push(x + Math.cos(a) * 1.3, z + Math.sin(a) * 1.3, h, Math.atan2(lz, lx)); B.push(Math.hypot(lx, lz), r(), tope((r() < .2 ? .8 + r() * .2 : tm * .42 + r() * .52) * br, 0, 1), 0); }
    for (let q = 0; q < nr; q++) { if (chico && r() > k) continue; const a = r() * 6.283; A.push(x + Math.cos(a) * 1.6, z + Math.sin(a) * 1.6, (m.kids ? .62 : .5) * (.65 + r() * .55), a); B.push(.35 + r() * .5, r(), r(), 1); } }
  return { A: new Float32Array(A), B: new Float32Array(B), n: A.length / 4 };
}

export function cesped3d(lienzo, modelo, op = {}) {
  const gl = lienzo.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!op.foto }); if (!gl) return null;
  const chico = op.chico ?? matchMedia('(max-width:760px)').matches, quieto = op.quieto ?? matchMedia('(prefers-reduced-motion:reduce)').matches;
  const prog = (v, f) => { const p = gl.createProgram(); for (const [ti, c] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const q = gl.createShader(ti); gl.shaderSource(q, c); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(q)); gl.attachShader(p, q); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const x = gl.getActiveUniform(p, i).name; u[x] = gl.getUniformLocation(p, x); } return { p, u }; };
  const PH = prog(VH, FH), PB = prog(VB, FB), PS = prog(VS, FS), PG = prog(VG, FG);
  const buf = (d, i, n, inst, off = 0, st = 0) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, st, off); if (inst) gl.vertexAttribDivisor(i, 1); return b; };
  const hace = m => { const d = mata(m, chico), v = gl.createVertexArray(); gl.bindVertexArray(v); const a = buf(d.A, 0, 4, 1), b = buf(d.B, 1, 4, 1); gl.bindVertexArray(null); const T = m.col.map(q => hex(q).map((v, i) => v * (m.tin ? m.tin[i] : 1))), mz = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k); return { m, v, n: d.n, tira: () => { gl.deleteVertexArray(v); gl.deleteBuffer(a); gl.deleteBuffer(b); }, o: mz(T[0], T[1], .5), me: mz(T[1], T[2], .16), c: mz(T[1], T[2], .92), r1: m.kids ? mz(T[0], T[1], .7) : hex(m.rizo === 'marron' ? '#7d5d33' : '#5f7a22'), r2: m.kids ? T[2] : hex(m.rizo === 'marron' ? '#b89a63' : '#c3ae72') }; };
  // base de látex: cara de arriba, de abajo y cantos
  const Q = [], NN = [], nx = 44, nz = 30; const pon = (a, b, c, d, n) => { for (const v of [a, b, c, c, b, d]) { Q.push(...v, 0); NN.push(...n); } };
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = i => i / nx * LX - LX / 2, z = j => j / nz * LZ - LZ / 2; pon([x(i), 0, z(j)], [x(i + 1), 0, z(j)], [x(i), 0, z(j + 1)], [x(i + 1), 0, z(j + 1)], [0, 1, 0]); pon([x(i), -2.2, z(j)], [x(i + 1), -2.2, z(j)], [x(i), -2.2, z(j + 1)], [x(i + 1), -2.2, z(j + 1)], [0, -1, 0]); if (!j) pon([x(i), -2.2, z(0)], [x(i + 1), -2.2, z(0)], [x(i), 0, z(0)], [x(i + 1), 0, z(0)], [0, 0, -1]); if (j === nz - 1) pon([x(i), -2.2, z(nz)], [x(i + 1), -2.2, z(nz)], [x(i), 0, z(nz)], [x(i + 1), 0, z(nz)], [0, 0, 1]); if (!i) pon([x(0), -2.2, z(j)], [x(0), -2.2, z(j + 1)], [x(0), 0, z(j)], [x(0), 0, z(j + 1)], [-1, 0, 0]); if (i === nx - 1) pon([x(nx), -2.2, z(j)], [x(nx), -2.2, z(j + 1)], [x(nx), 0, z(j)], [x(nx), 0, z(j + 1)], [1, 0, 0]); }
  const vb = gl.createVertexArray(); gl.bindVertexArray(vb); buf(new Float32Array(Q), 0, 4); buf(new Float32Array(NN), 1, 3); const nb = Q.length / 4;
  const vs = gl.createVertexArray(); gl.bindVertexArray(vs); buf(new Float32Array([-400, -340, 400, -340, -400, 340, 400, 340]), 0, 2);
  const ra = 15, rh = 62, vg = gl.createVertexArray(); gl.bindVertexArray(vg); buf(new Float32Array([-ra / 2, -2, 0, 1, ra / 2, -2, 1, 1, -ra / 2, rh, 0, 0, ra / 2, rh, 1, 0]), 0, 4); gl.bindVertexArray(null);
  // regla de acero con la marca de la altura
  const cr = document.createElement('canvas'); cr.width = 240; cr.height = 1024; const xr = cr.getContext('2d'), tr = gl.createTexture();
  const regla = h => { const k = 1024 / (rh + 2), Y = mm => (rh - mm) * k, g = xr.createLinearGradient(0, 0, 240, 0); g.addColorStop(0, '#c3c7c8'); g.addColorStop(.35, '#eef0f0'); g.addColorStop(.7, '#d3d7d8'); g.addColorStop(1, '#aeb3b5'); xr.clearRect(0, 0, 240, 1024); xr.fillStyle = g; xr.beginPath(); xr.roundRect(0, 0, 240, 1040, 22); xr.fill(); xr.fillStyle = '#b4bc03'; xr.fillRect(0, Y(h), 240, 9); xr.fillRect(0, Y(h), 26, 1024); xr.fillStyle = '#1b2420'; for (let mm = 0; mm < rh; mm++) { const l = mm % 10 === 0 ? 110 : mm % 5 === 0 ? 78 : 50; xr.fillRect(240 - l, Y(mm) - 2, l, mm % 10 === 0 ? 5 : 3); if (mm % 10 === 0 && mm) { xr.font = '600 62px Rubik, Arial'; xr.textAlign = 'right'; xr.textBaseline = 'middle'; xr.fillText(mm, 122, Y(mm) + 3); } } gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tr); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cr); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); };
  // campo que tumba las fibras: muelle amortiguado por celdas
  const bx = new Float32Array(GX * GZ), bz = bx.slice(), vx = bx.slice(), vz = bx.slice(), dt4 = new Float32Array(GX * GZ * 4), tb = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tb); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
  const peina = (x0, z0, x1, z1, r = 30, fz = 1) => { const dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz); if (l < .01) return; const ux = dx / l, uz = dz / l; for (let j = 0; j < GZ; j++) for (let i = 0; i < GX; i++) { const x = (i + .5) / GX * LX - LX / 2, z = (j + .5) / GZ * LZ - LZ / 2, q = tope(((x - x0) * ux + (z - z0) * uz) / l, 0, 1), ex = x - x0 - dx * q, ez = z - z0 - dz * q, d = Math.hypot(ex, ez); if (d > r) continue; const f = (1 - (d / r) ** 2) ** 1.5 * fz, k = j * GX + i, e = f * Math.min(1, l / 9); const ox = d > .1 ? ex / d : 0, oz = d > .1 ? ez / d : 0; bx[k] += ((ux * 1.02 + ox * .3) - bx[k]) * e; bz[k] += ((uz * 1.02 + oz * .3) - bz[k]) * e; vx[k] *= 1 - e; vz[k] *= 1 - e; } };
  const muelle = (dt, mem) => { const w = 2 * Math.PI / [3.4, 2.7, 2, 1.45][tope(mem, 1, 4) - 1], k = w * w, a = 2 * .5 * w; for (let i = 0; i < GX * GZ; i++) { vx[i] += (-k * bx[i] - a * vx[i]) * dt; vz[i] += (-k * bz[i] - a * vz[i]) * dt; bx[i] += vx[i] * dt; bz[i] += vz[i] * dt; dt4[i * 4] = bx[i]; dt4[i * 4 + 1] = bz[i]; } gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tb); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, GX, GZ, 0, gl.RGBA, gl.FLOAT, dt4); };
  // cámara
  let act = hace(modelo), sale = null, fr = 1, giro = op.giro ?? -.62, elev = op.elev ?? .56, t0 = 0, reloj = 0, toque = -9, raton = null, arr = null, vivo = false, esc = 1, lento = 0, cuadros = 0, entra = quieto || op.sinEntrada ? 1 : 0, M = new Float32Array(16), ojo = [0, 0, 0], base = null, mano = 0; regla(modelo.h);
  const mul = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) o[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k]; return o; };
  const camara = () => { const w = lienzo.width, h = lienzo.height, as = w / h, fov = .42, nec = Math.max(1, 1.62 / as), dist = (op.dist ?? 640) * nec, cy = op.cy ?? 14; ojo = [0, cy + dist * Math.sin(elev), dist * Math.cos(elev)]; const f = [0, -Math.sin(elev), -Math.cos(elev)], r = [1, 0, 0], u = [0, Math.cos(elev), -Math.sin(elev)], V = new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -(r[0] * ojo[0] + r[1] * ojo[1] + r[2] * ojo[2]), -(u[0] * ojo[0] + u[1] * ojo[1] + u[2] * ojo[2]), f[0] * ojo[0] + f[1] * ojo[1] + f[2] * ojo[2], 1]), c = 1 / Math.tan(fov / 2), n = dist * .4, z = dist * 2.2, Pm = new Float32Array([c / as, 0, 0, 0, 0, c, 0, 0, 0, 0, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0]); M = mul(Pm, V); base = { f, r, u, c, as }; };
  const donde = (cx, cy) => { const b = lienzo.getBoundingClientRect(), x = ((cx - b.left) / b.width * 2 - 1) * base.as / base.c, y = (1 - (cy - b.top) / b.height * 2) / base.c, d = [0, 1, 2].map(i => base.f[i] + base.r[i] * x + base.u[i] * y), k = (act.m.h * .7 - ojo[1]) / d[1], X = ojo[0] + d[0] * k, Z = ojo[2] + d[2] * k, co = Math.cos(giro), s = Math.sin(giro); return [co * X - s * Z, s * X + co * Z]; };
  const dibuja = () => { const w = Math.round(lienzo.clientWidth * esc * Math.min(2, devicePixelRatio || 1)), h = Math.round(lienzo.clientHeight * esc * Math.min(2, devicePixelRatio || 1)); if (!w || !h) return; const lim = Math.min(1, Math.sqrt((op.pix ?? 1.9e6) / (w * h))), W = Math.round(w * lim), H = Math.round(h * lim); if (lienzo.width !== W || lienzo.height !== H) { lienzo.width = W; lienzo.height = H; }
    camara(); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); const co = Math.cos(giro), s = Math.sin(giro), hh = act.m.h, L = [-.46, .80, .39];
    // al entrar se desenrolla a lo largo; al final se levanta una esquina, como en las muestras
    const e = suave(entra / .82), cur = entra < .82 ? [1, 0, -LX / 2 + 6 + (LX + 14) * e, hh + 24] : (() => { const k = suave((entra - .82) / .18), g = op.esquina ?? .55, d = [-.80, -.60]; return [...d, 172 - 172 * k * g, 150]; })(), xb = entra < .82 ? Math.min(LX / 2, cur[2] + cur[3] * .8) : LX / 2;
    const comun = p => { gl.useProgram(p.p); gl.uniformMatrix4fv(p.u.uM, false, M); gl.uniform2f(p.u.uGiro, co, s); if (p.u.uCur) gl.uniform4fv(p.u.uCur, cur); if (p.u.uL) gl.uniform3fv(p.u.uL, L); if (p.u.uOjo) gl.uniform3fv(p.u.uOjo, ojo); };
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST); if (!op.sinSombra) { comun(PS); gl.uniform4f(PS.u.uCaja, -LX / 2 + 3, xb - 3, -LZ / 2 + 3, LZ / 2 - 3); gl.uniform2f(PS.u.uLs, co * .5 - s * -.42, s * .5 + co * -.42); gl.uniform1f(PS.u.uAlto, hh); gl.bindVertexArray(vs); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); comun(PB); gl.bindVertexArray(vb); gl.drawArrays(gl.TRIANGLES, 0, nb);
    comun(PH); gl.uniform1i(PH.u.uB, 0); gl.uniform1f(PH.u.uT, reloj); gl.uniform1f(PH.u.uFr, fr);
    for (const [q, sen] of [[sale, 0], [act, 1]]) if (q) { gl.uniform1f(PH.u.uSen, sen); gl.uniform1f(PH.u.uH, q.m.h); gl.uniform1f(PH.u.uAn, (q.m.fino ?? 1.8) * (chico ? 1.28 : 1)); gl.uniform1f(PH.u.uLuz, q.m.luz ?? 1.55); for (const [k, v] of [['uO', q.o], ['uMe', q.me], ['uC', q.c], ['uR1', q.r1], ['uR2', q.r2]]) gl.uniform3fv(PH.u[k], v); gl.bindVertexArray(q.v); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (SEG + 1) * 2, q.n); }
    if (!op.sinRegla && entra > .8) { gl.enable(gl.BLEND); comun(PG); gl.uniform1i(PG.u.uT, 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tr); gl.bindVertexArray(vg); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.BLEND); } gl.bindVertexArray(null); };
  const paso = ts => { if (!vivo) return; const dt = Math.min(.05, (ts - (t0 || ts)) / 1000); t0 = ts; reloj += dt; if (entra < 1) entra = Math.min(1, entra + dt / 2.3); if (fr < 1) { fr = Math.min(1, fr + dt / 1.15); if (fr >= 1 && sale) { sale.tira(); sale = null; } }
    const libre = reloj - toque > 3; if (!quieto && libre && entra >= 1 && !arr) giro += dt * .30;
    // cuando nadie lo toca, una mano invisible lo peina de vez en cuando
    if (!quieto && libre && entra >= 1 && fr >= 1) { const a = mano; mano += dt; const c = 3.6, q = mano % c / 1.05, qa = a % c / 1.05, v = Math.floor(mano / c) % 3, r = q => [(-.62 + 1.24 * q) * LX * (v === 1 ? -1 : 1), (v === 2 ? .3 : -.12) * LZ + Math.sin(q * 3.1 + v) * 46]; if (q < 1 && qa < q) peina(...r(qa), ...r(q), 34, .9); }
    for (let i = 0; i < 2; i++) muelle(dt / 2, act.m.mem); dibuja(); if (++cuadros > 40 && dt > 0) { lento = lento * .94 + dt * .06; if (cuadros % 30 === 0 && lento > .027 && esc > .6) { esc *= .85; lento = .018; } } requestAnimationFrame(paso); };
  const api = { cambia: m => { if (sale) sale.tira(); sale = quieto ? (act.tira(), null) : act; act = hace(m); fr = quieto ? 1 : 0; regla(m.h); if (!vivo) { muelle(0, 3); dibuja(); } }, anda: () => { if (!vivo) { vivo = true; t0 = 0; requestAnimationFrame(paso); } }, para: () => { vivo = false; }, dibuja, peina, pasos: (n, dt = 1 / 60) => { for (let i = 0; i < n; i++) muelle(dt, act.m.mem); dibuja(); gl.finish(); }, pon: o => { if ('giro' in o) giro = o.giro; if ('elev' in o) elev = o.elev; if ('entra' in o) entra = o.entra; if ('fr' in o) fr = o.fr; muelle(0, 3); dibuja(); gl.finish(); }, estado: () => ({ giro, elev, esc, entra, fr, ms: lento * 1000, n: act.n, cuadros }), gl };
  if (!op.foto) { lienzo.addEventListener('pointerdown', e => { toque = reloj; if (e.pointerType === 'mouse') { arr = [e.clientX, e.clientY]; lienzo.setPointerCapture(e.pointerId); lienzo.classList.add('gira'); } else raton = donde(e.clientX, e.clientY); });
    lienzo.addEventListener('pointermove', e => { if (!base) return; toque = reloj; if (arr) { giro += (e.clientX - arr[0]) * .0085; elev = tope(elev + (e.clientY - arr[1]) * .005, .3, 1.15); arr = [e.clientX, e.clientY]; return; } const p = donde(e.clientX, e.clientY); if (raton) peina(...raton, ...p); raton = p; });
    const fin = () => { arr = null; raton = null; lienzo.classList.remove('gira'); }; for (const n of ['pointerup', 'pointercancel', 'pointerleave']) lienzo.addEventListener(n, fin); }
  muelle(0, 3); return api;
}
