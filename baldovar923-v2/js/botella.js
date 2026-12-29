// Las botellas en 3D. El cristal, la cápsula y el papel llevan la luz medida en las fotos de la bodega; el dibujo de la etiqueta se calcula, así que no pierde nitidez por mucho que se acerque la cámara.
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

const VS = `varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const FS = `precision highp float; varying vec3 vP;
uniform sampler2D tLuz,tTras,tPap,tCinta,tTxt; uniform vec3 uCam,uTinta,uLinea,uPapel,uLetra; uniform float uR,uTras,uCinta,uBrillo,uPap,uBarniz,uRad,uUne,uGrueso,uLin,uCubre; uniform vec4 uEt; uniform vec2 uCorte; uniform vec3 uAros[12]; uniform int uNa;
float caja(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
float trazo(float d,float w,float px){ float q=min(w,px*2.6), a=max(q,px); return clamp((a*.5-abs(d))/px+.5,0.,1.)*min(1.,q/px); }
float paso(vec2 v,vec2 f){ vec2 n=abs(v)/max(length(v),1e-4); return dot(n,f); }
void main(){
  vec2 r=normalize(vP.xz+1e-6), c=normalize(uCam.xz-vP.xz); float u=clamp(c.y*r.x-c.x*r.y,-.995,.995), v=1.-vP.y/${ALTO.toFixed(1)}; vec3 col;
  if(uCorte.x>0.){ float k=smoothstep(-.0012,.0012,v-(uCorte.x-uCorte.y*r.x)); vec3 a=texture2D(tLuz,vec2(u*.5+.5,min(v,.098))).rgb, b=texture2D(tLuz,vec2(u*.5+.5,max(v,.163))).rgb; col=mix(a,b,k)*(1.-.5*exp(-abs(v-(uCorte.x-uCorte.y*r.x))*900.)); }
  else col=texture2D(tLuz,vec2(u*.5+.5,v)).rgb;
  vec4 pp=texture2D(tPap,vec2(u*.5+.5,.5));
  if(uCinta>0.){ vec2 q=vec2(atan(r.x,r.y)/6.28318+.5,(v-.123)/.033); if(q.y>0.&&q.y<1.) col=mix(col,vec3(.9,.92,.95)*(.55+.45*pp.r),texture2D(tCinta,q).r); }
  float hl=(uEt.y-uEt.x)*.5, yc=(v-(uEt.x+uEt.y)*.5);
  // delante: papel, círculo, líneas y renglón
  float ang=atan(r.x,r.y), s=ang*uR; vec2 b=vec2(uEt.z*uR,hl); float d=caja(vec2(s,yc),b,.0035), e=fwidth(yc)*.8+1e-5;
  col*=1.-.45*exp(-max(d,0.)*260.);
  float m=1.-smoothstep(-e,e,d); vec2 p=vec2(ang,yc/hl*1.27+.0889), f=fwidth(p)+1e-6; // las derivadas, fuera de los bucles
  if(m>0.){
    vec2 q=vec2(s/b.x*.5+.5,yc/hl*.5+.5); float dd=length(p)-.92, pd=paso(p,f), disco=1.-smoothstep(-pd*.7,pd*.7,dd), lin=0.;
    if(uUne>.5){ float n=9., g=1.; for(int i=0;i<12;i++){ if(i<uNa){ vec2 w=p-uAros[i].xy; float k=length(w)-uAros[i].z; if(k<n){ n=k; g=paso(w,f); } } } lin=trazo(n,uGrueso*2.,g); }
    else for(int i=0;i<12;i++){ if(i<uNa){ vec2 w=p-uAros[i].xy; lin=max(lin,trazo(length(w)-uAros[i].z,uGrueso,paso(w,f))); } }
    if(uRad>.5){ float k=3.14159265/uRad, a=uRad<1.5?asin(clamp(p.y/max(length(p),1e-4),-1.,1.)):mod(atan(p.y,p.x)+k*.5,k)-k*.5; lin=max(lin,trazo(sin(a)*length(p),uGrueso,max(f.x,f.y))); }
    float t=(q.y>${FRANJA[0]}&&q.y<${FRANJA[1]})?texture2D(tTxt,vec2(q.x,(q.y-${FRANJA[0]})/${(FRANJA[1] - FRANJA[0]).toFixed(2)})).r:0.;
    vec3 a=mix(uPapel,mix(uTinta,uLinea,lin*uLin),disco); a=mix(a,uLetra,t); float g=disco*uBarniz;
    col=mix(col,mix(a*pp.r*uPap+vec3(pp.g)*g*uBrillo,a,uCubre),m); }
  // detrás: su contraetiqueta
  float s2=atan(-r.x,-r.y)*uR; vec2 b2=vec2(uTras*hl,hl); float d2=caja(vec2(s2,yc),b2,.0035), m2=1.-smoothstep(-e,e,d2);
  if(m2>0.){ vec2 q=vec2(s2/b2.x*.5+.5,yc/hl*.5+.5); vec3 a=texture2D(tTras,q).rgb; col=mix(col,a*(pp.r*.9+.08)+vec3(pp.g)*.09,m2); }
  gl_FragColor=vec4(col,1.);
}`;
const cargaImg = u => new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => mal(new Error('imagen ' + u)); i.src = u; });
export function tex(img, an, mip = true) { const t = new T.Texture(img); t.colorSpace = T.NoColorSpace; t.flipY = false; t.wrapS = t.wrapT = T.ClampToEdgeWrapping; t.generateMipmaps = mip; t.minFilter = mip ? T.LinearMipmapLinearFilter : T.LinearFilter; t.anisotropy = an; t.needsUpdate = true; return t; }
function texDatos(p, osc) { const n = p.pap.length, d = new Uint8Array(n * 4), s = i => { let a = 0, w = 0; for (let k = -6; k <= 6; k++) { const j = Math.max(0, Math.min(n - 1, i + k)), g = Math.exp(-k * k / 9); a += p.pap[j] * g; w += g; } return a / w; }; for (let i = 0; i < n; i++) { d[i * 4] = Math.min(255, (osc ? p.pap[i] : .27 + .74 * s(i)) * 255); d[i * 4 + 1] = P.brillo[i] * 255; } const t = new T.DataTexture(d, n, 1); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t; }
function texCinta() { // «VIZCOTA» en puntos, como en el cuello de la botella
  const m = document.createElement('canvas'); m.width = 210; m.height = 11; const x = m.getContext('2d'); x.fillStyle = '#fff'; x.font = '700 11px "Courier Prime",monospace'; x.textBaseline = 'alphabetic'; for (let k = 0; k < 3; k++) [...'-VIZCOTA'].forEach((l, i) => x.fillText(l, k * 70 + 3 + i * 8, 9));
  const s = x.getImageData(0, 0, 210, 11).data, c = document.createElement('canvas'); c.width = 1680; c.height = 88; const q = c.getContext('2d'); q.fillStyle = '#000'; q.fillRect(0, 0, 1680, 88); q.fillStyle = '#fff'; for (let j = 0; j < 11; j++) for (let i = 0; i < 210; i++) if (s[(j * 210 + i) * 4 + 3] > 95) { q.beginPath(); q.arc(i * 8 + 4, j * 8 + 4, 3.5, 0, 7); q.fill(); } return c;
}
function grapa() { // los dos lazos de alambre del corcho de Vizcota
  const g = new T.Group(), k = ALTO / 1155, mat = new T.ShaderMaterial({ vertexShader: 'varying vec3 vN; void main(){ vN=normalMatrix*normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 vN; void main(){ vec3 n=normalize(vN); float l=max(dot(n,normalize(vec3(-.7,.35,.6))),0.); gl_FragColor=vec4(vec3(.03,.05,.08)+vec3(.30,.36,.42)*pow(l,3.)+vec3(.5)*pow(l,40.),1.); }' });
  for (const s of [-1, 1]) for (const z of [-1, 1]) { const p = [[34, 18], [55, 24], [63, 42], [65, 78], [74, 118], [75, 134], [66, 138], [57, 122], [52, 100]].map(([x, y], i) => new T.Vector3(s * x * k, ALTO - y * k, z * k * [3, 6, 9, 12, 13, 8, 3, 8, 12][i])); g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p), 48, 2.9 * k, 8), mat)); }
  return g;
}
const col = h => new T.Color().setStyle(h, T.LinearSRGBColorSpace);

export async function letras() { await Promise.all(['400 20px "Courier Prime"', '700 20px "Courier Prime"', 'italic 400 20px "Courier Prime"'].map(f => document.fonts.load(f, 'cañada parís'))); }
/** Una botella lista para poner en escena: { id, m (malla), u (uniformes) } */
export async function botella(id, an) {
  const p = P[id], d = DIB[id], [luz, tras] = await Promise.all([cargaImg(RAIZ + 'luz-' + id + '.webp'), cargaImg(RAIZ + 'tras-' + id + '.webp')]), viz = id === 'vizcota', arq = id === 'arquela';
  const pts = [new T.Vector2(1e-4, ALTO)]; p.pr.forEach((r, k) => pts.push(new T.Vector2(r * ALTO, ALTO * (1 - k / (p.pr.length - 1))))); pts.push(new T.Vector2(1e-4, 0)); pts.reverse();
  const L = d.aros || (d.gotas || []).flat(), aros = Array.from({ length: 12 }, (_, i) => L[i] ? new T.Vector3(L[i].x, L[i].y, L[i].r) : new T.Vector3());
  const u = {
    tLuz: { value: tex(luz, an, false) }, tTras: { value: tex(tras, an) }, tPap: { value: texDatos(p, arq) }, tCinta: { value: viz ? tex(texCinta(), an) : null }, tTxt: { value: tex(escribe(tira(), id), an) },
    uCam: { value: new T.Vector3() }, uTinta: { value: col(d.tinta || TINTA) }, uLinea: { value: col(d.linea || LINEA) }, uPapel: { value: col(d.papel || '#ffffff') }, uLetra: { value: col(d.letra || '#1b1b1b') },
    uR: { value: p.r }, uPap: { value: arq ? 2 : 1 }, uTras: { value: TRAS[id] || .757 }, uCinta: { value: viz ? 1 : 0 }, uBrillo: { value: arq ? .62 : 1 }, uBarniz: { value: d.brillo ? 1 : .114 }, uEt: { value: new T.Vector4(p.ya, p.yb, 1.3, 0) }, uCorte: { value: arq ? new T.Vector2(.1305, .0235) : new T.Vector2() },
    uRad: { value: d.radios || 0 }, uUne: { value: d.gotas ? 1 : 0 }, uGrueso: { value: .0125 }, uLin: { value: 1 }, uCubre: { value: 0 }, uAros: { value: aros }, uNa: { value: L.length },
  };
  const m = new T.Mesh(new T.LatheGeometry(pts, 144), new T.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: FS })); if (viz) m.add(grapa());
  return { id, m, u, giro: 0 };
}
/** Cuánto agranda la perspectiva lo que está en la cara de delante de la botella respecto a su eje */
export const cerca = (H, alto, R, fov = 16) => 1 / (1 - R * alto * 2 * Math.tan(fov * Math.PI / 360) / H);
const iMat = new T.Matrix4();
export function mira(b, cam) { b.m.updateMatrixWorld(true); b.u.uCam.value.copy(cam.position).applyMatrix4(iMat.copy(b.m.matrixWorld).invert()); }
export function visor(lienzo, dprMax = 2) { const R = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' }); R.outputColorSpace = T.LinearSRGBColorSpace; R.setClearColor(0, 0); R.setPixelRatio(Math.min(dprMax, devicePixelRatio || 1)); return R; }
/** Coloca la cámara: la botella mide `alto` px, su boca queda en `arriba` px y su eje en `x`; `z` acerca hacia el punto (dx,dy) y lo lleva a (cx,cy) */
export function encuadra(cam, W, H, { alto, arriba, x, z = 1, dx = x, dy = 0, cx = dx, cy = dy }) {
  const v = ALTO / alto * H, D = v / 2 / Math.tan(cam.fov * Math.PI / 360); cam.aspect = W / H; cam.position.set(0, ALTO * .5, D); cam.lookAt(0, ALTO * .5, 0); const ox0 = W / 2 - x, oy0 = H / 2 - (arriba + alto / 2);
  cam.setViewOffset(W, H, ox0 + dx - cx / z, oy0 + dy - cy / z, W / z, H / z); cam.updateProjectionMatrix();
}
