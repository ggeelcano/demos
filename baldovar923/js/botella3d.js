// Las botellas en 3D. El cristal, la cápsula y el papel llevan la luz medida en las fotos de la bodega: gira la botella y la luz se queda quieta, como en el estudio.
import * as T from './vendor/three.module.min.js';
import P from './perfiles.js';
import { DIB, pinta } from './etiquetas.js';

const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches, ALTO = 3;
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const RAIZ = new URL('../img/3d/', import.meta.url).href;
const TRAS = { arquela: .758, berandia: .962, rascana: .963 };

const VS = `varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const FS = `precision highp float; varying vec3 vP;
uniform sampler2D tLuz,tDel,tTras,tPap,tCinta; uniform vec3 uCam,uFondo; uniform float uR,uVelo,uTras,uCinta,uBrillo,uPap; uniform vec4 uEt; uniform vec2 uCorte;
float caja(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
void main(){
  vec2 r=normalize(vP.xz+1e-6), c=normalize(uCam.xz-vP.xz); float u=clamp(c.y*r.x-c.x*r.y,-.995,.995), v=1.-vP.y/${ALTO.toFixed(1)};
  float vl=v; if(uCorte.x>0.){ float k=smoothstep(-.0012,.0012,v-(uCorte.x-uCorte.y*r.x)); vec3 a=texture2D(tLuz,vec2(u*.5+.5,min(v,.098))).rgb, b=texture2D(tLuz,vec2(u*.5+.5,max(v,.163))).rgb; gl_FragColor.rgb=mix(a,b,k)*(1.-.5*exp(-abs(v-(uCorte.x-uCorte.y*r.x))*900.)); }
  else gl_FragColor.rgb=texture2D(tLuz,vec2(u*.5+.5,vl)).rgb;
  vec3 col=gl_FragColor.rgb; vec4 pp=texture2D(tPap,vec2(u*.5+.5,.5));
  if(uCinta>0.){ vec2 q=vec2(atan(r.x,r.y)/6.28318+.5,(v-.123)/.033); if(q.y>0.&&q.y<1.) col=mix(col,vec3(.9,.92,.95)*(.55+.45*pp.r),texture2D(tCinta,q).r); }
  float hl=(uEt.y-uEt.x)*.5, yc=(v-(uEt.x+uEt.y)*.5);
  // delante
  float s=atan(r.x,r.y)*uR; vec2 b=vec2(uEt.z*uR,hl); float d=caja(vec2(s,yc),b,.0035), e=fwidth(yc)*.8+1e-5;
  col*=1.-.45*exp(-max(d,0.)*260.);
  float m=1.-smoothstep(-e,e,d);
  if(m>0.){ vec2 q=vec2(s/b.x*.5+.5,yc/hl*.5+.5); vec4 a=texture2D(tDel,q); float g=1.-a.a; vec3 p=a.rgb*pp.r*uPap+vec3(pp.g)*g*uBrillo; col=mix(col,p,m); }
  // detrás
  float s2=atan(-r.x,-r.y)*uR; vec2 b2=vec2(uTras*hl,hl); float d2=caja(vec2(s2,yc),b2,.0035); float m2=1.-smoothstep(-e,e,d2);
  if(m2>0.){ vec2 q=vec2(s2/b2.x*.5+.5,yc/hl*.5+.5); vec3 a=texture2D(tTras,q).rgb; col=mix(col,a*(pp.r*.9+.08)+vec3(pp.g)*.09,m2); }
  gl_FragColor=vec4(mix(col,uFondo,uVelo),1.);
}`;
const FSs = `varying vec2 vU; uniform float uA; uniform vec3 uC; void main(){ vec2 p=(vU-.5)*2.; float d=length(p); float a=pow(clamp(1.-d,0.,1.),1.7)*.62+smoothstep(.52,.30,d)*.33; gl_FragColor=vec4(uC,a*uA); }`;

const cargaImg = u => new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => mal(new Error('imagen ' + u)); i.src = u; });
function tex(img, an, mip = true) { const t = new T.Texture(img); t.colorSpace = T.NoColorSpace; t.flipY = false; t.wrapS = t.wrapT = T.ClampToEdgeWrapping; t.generateMipmaps = mip; t.minFilter = mip ? T.LinearMipmapLinearFilter : T.LinearFilter; t.anisotropy = an; t.needsUpdate = true; return t; }
function texDatos(p, osc) { const n = p.pap.length, d = new Uint8Array(n * 4), s = i => { let a = 0, w = 0; for (let k = -6; k <= 6; k++) { const j = Math.max(0, Math.min(n - 1, i + k)), g = Math.exp(-k * k / 9); a += p.pap[j] * g; w += g; } return a / w; }; for (let i = 0; i < n; i++) { d[i * 4] = Math.min(255, (osc ? p.pap[i] : .27 + .74 * s(i)) * 255); d[i * 4 + 1] = P.brillo[i] * 255; } const t = new T.DataTexture(d, n, 1); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t; }
function texEtiqueta(id, an) {
  const w = innerWidth < 700 ? 768 : 1024, h = Math.round(w * .977), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); pinta(x, w, h, id);
  // barniz del círculo: va en el alfa (255 = mate)
  const D = x.getImageData(0, 0, w, h), a = D.data, R = w / 2.6, cx = w / 2, cy = h * .465, r2 = (.92 * R) ** 2, g = DIB[id].brillo ? 0 : 226;
  for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) { const k = (y * w + i) * 4, z = (i - cx) ** 2 + (y - cy) ** 2 < r2, n = ((i * 7919 + y * 104729) % 97) / 97 * 5 - 2.5; a[k] += n; a[k + 1] += n; a[k + 2] += n; a[k + 3] = z ? g : 255; }
  const t = new T.DataTexture(new Uint8Array(a.buffer), w, h); t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = an; t.needsUpdate = true; return t;
}
function texCinta() { // «VIZCOTA» en puntos, como en el cuello de la botella
  const m = document.createElement('canvas'); m.width = 210; m.height = 11; const x = m.getContext('2d'); x.fillStyle = '#fff'; x.font = '700 11px "Courier Prime",monospace'; x.textBaseline = 'alphabetic'; for (let k = 0; k < 3; k++) [...'-VIZCOTA'].forEach((l, i) => x.fillText(l, k * 70 + 3 + i * 8, 9));
  const s = x.getImageData(0, 0, 210, 11).data, c = document.createElement('canvas'); c.width = 1680; c.height = 88; const q = c.getContext('2d'); q.fillStyle = '#000'; q.fillRect(0, 0, 1680, 88); q.fillStyle = '#fff'; for (let j = 0; j < 11; j++) for (let i = 0; i < 210; i++) if (s[(j * 210 + i) * 4 + 3] > 95) { q.beginPath(); q.arc(i * 8 + 4, j * 8 + 4, 3.5, 0, 7); q.fill(); } return c;
}
function grapa() { // los dos lazos de alambre del corcho de Vizcota
  const g = new T.Group(), k = ALTO / 1155, mat = new T.ShaderMaterial({ uniforms: { uFondo: { value: new T.Color() }, uVelo: { value: 0 } }, vertexShader: 'varying vec3 vN; void main(){ vN=normalMatrix*normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 vN; uniform vec3 uFondo; uniform float uVelo; void main(){ vec3 n=normalize(vN); float l=max(dot(n,normalize(vec3(-.7,.35,.6))),0.); vec3 c=vec3(.03,.05,.08)+vec3(.30,.36,.42)*pow(l,3.)+vec3(.5)*pow(l,40.); gl_FragColor=vec4(mix(c,uFondo,uVelo),1.); }' });
  for (const s of [-1, 1]) for (const z of [-1, 1]) { const p = [[34, 18], [55, 24], [63, 42], [65, 78], [74, 118], [75, 134], [66, 138], [57, 122], [52, 100]].map(([x, y], i) => new T.Vector3(s * x * k, ALTO - y * k, z * k * [3, 6, 9, 12, 13, 8, 3, 8, 12][i])); g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p), 48, 2.9 * k, 8), mat)); }
  g.userData.mat = mat; return g;
}

export async function crear(lienzo, { orden, sel = 0, fondos = {}, zona, al, sola = false }) {
  const R = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' }); R.outputColorSpace = T.LinearSRGBColorSpace; R.setClearColor(0, 0);
  const E = new T.Scene(), cam = new T.PerspectiveCamera(16, 1, .1, 100), an = Math.min(8, R.capabilities.getMaxAnisotropy()), N = orden.length;
  await Promise.all(['400 20px "Courier Prime"', '700 20px "Courier Prime"', 'italic 400 20px "Courier Prime"'].map(f => document.fonts.load(f, 'cañada parís')));
  const cinta = tex(orden.includes('vizcota') ? texCinta() : document.createElement('canvas'), an), sg = new T.PlaneGeometry(1, 1);
  const B = await Promise.all(orden.map(async (id, i) => {
    const p = P[id], [luz, tras] = await Promise.all([cargaImg(RAIZ + 'luz-' + id + '.webp'), cargaImg(RAIZ + 'tras-' + id + '.webp')]);
    const pts = [new T.Vector2(1e-4, ALTO)]; p.pr.forEach((r, k) => pts.push(new T.Vector2(r * ALTO, ALTO * (1 - k / (p.pr.length - 1))))); pts.push(new T.Vector2(1e-4, 0)); pts.reverse();
    const g = new T.LatheGeometry(pts, 96), u = { tLuz: { value: tex(luz, an, false) }, tDel: { value: texEtiqueta(id, an) }, tTras: { value: tex(tras, an) }, tPap: { value: texDatos(p, id === 'arquela') }, tCinta: { value: cinta }, uCam: { value: new T.Vector3() }, uFondo: { value: new T.Color('#fff') }, uR: { value: p.r }, uPap: { value: id === 'arquela' ? 2 : 1 }, uVelo: { value: 0 }, uTras: { value: TRAS[id] || .757 }, uCinta: { value: id === 'vizcota' ? 1 : 0 }, uBrillo: { value: id === 'arquela' ? .62 : 1 }, uEt: { value: new T.Vector4(p.ya, p.yb, 1.3, 0) }, uCorte: { value: id === 'arquela' ? new T.Vector2(.1305, .0235) : new T.Vector2() } };
    const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: FS })), o = new T.Group(); o.add(m); let w = null; if (id === 'vizcota') { w = grapa(); m.add(w); }
    const so = new T.Mesh(sg, new T.ShaderMaterial({ uniforms: { uA: { value: .5 }, uC: { value: new T.Color('#0b0d12') } }, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: FSs, transparent: true, depthWrite: false })); so.rotation.x = -Math.PI / 2; so.scale.set(p.r * ALTO * 5.4, p.r * ALTO * 5.4, 1); so.position.y = .002; so.renderOrder = -1; o.add(so);
    E.add(o); return { id, i, o, m, u, so, w, giro: 0 };
  }));
  let pos = sel, meta = sel, W = 1, H = 1, Z = null, quieta = 0, arr = null, vivo = true, visto = true, t0 = performance.now(), impulso = 0, fondo = new T.Color(fondos[orden[sel]] || '#fff'), fMeta = fondo.clone(), sucio = true, nf = 0;
  const cic = d => { if (sola) return d; d = ((d % N) + N) % N; return d > N / 2 ? d - N : d; };
  function talla() {
    const r = lienzo.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height); R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); R.setSize(W, H, false); Z = zona(W, H);
    const v = ALTO / Z.alto * H, D = v / 2 / Math.tan(cam.fov * Math.PI / 360); cam.aspect = W / H; cam.position.set(0, ALTO * .5 + D * .035, D); cam.lookAt(0, ALTO * .5, 0); cam.setViewOffset(W, H, W / 2 - Z.x, H / 2 - Z.y, W, H); cam.updateProjectionMatrix(); sucio = true;
  }
  const iMat = new T.Matrix4();
  function coloca() {
    const gap = Z.gap * ALTO / Z.alto; for (const b of B) {
      const d = cic(b.i - pos), a = Math.abs(d), s = Math.sign(d), k = lim(a); b.o.visible = a < (Z.vec ?? 2) + .5; if (!b.o.visible) continue;
      b.o.position.set(s * (gap * Math.pow(a, .92)) * (1 + .06 * a), 0, -a * 1.15); b.m.rotation.y = b.giro + s * k * -.0; const vec = Z.vec ?? 2, ve = lim(.16 * k + (a > 1 ? .3 * (Math.min(a, vec) - 1) : 0) + (a > vec ? (a - vec) * 2 : 0)); b.u.uVelo.value = ve; b.u.uFondo.value.copy(fondo); b.so.material.uniforms.uA.value = .62 * (1 - ve); if (b.w) { b.w.userData.mat.uniforms.uVelo.value = ve; b.w.userData.mat.uniforms.uFondo.value.copy(fondo); }
      b.o.updateMatrixWorld(true); b.u.uCam.value.copy(cam.position).applyMatrix4(iMat.copy(b.m.matrixWorld).invert());
    }
  }
  function cuadro(t) {
    if (!vivo) return; requestAnimationFrame(cuadro); const dt = Math.min(.05, (t - t0) / 1000); t0 = t; if (!visto || document.hidden) return;
    const d = cic(meta - pos); if (Math.abs(d) > .0005) { pos += d * (1 - Math.exp(-dt * 6.5)); sucio = true; } else pos = meta;
    if (fondo.getHex() !== fMeta.getHex()) { fondo.lerp(fMeta, 1 - Math.exp(-dt * 7)); sucio = true; if (Math.abs(fondo.r - fMeta.r) + Math.abs(fondo.g - fMeta.g) + Math.abs(fondo.b - fMeta.b) < .004) fondo.copy(fMeta); }
    const b = B[meta]; if (!arr && Math.abs(impulso) > .02) { b.giro += impulso * dt; impulso *= Math.exp(-dt * 2.4); sucio = true; }
    if (!reducido && !arr && t > quieta) { const vel = .20 + .30 * (1 - Math.cos(b.giro)) / 2; b.giro += vel * dt; sucio = true; }
    for (const o of B) if (o !== b && o.giro) { const g = Math.atan2(Math.sin(o.giro), Math.cos(o.giro)); o.giro = Math.abs(g) < .004 ? 0 : g * Math.exp(-dt * 4); sucio = true; }
    if (sucio) { coloca(); R.render(E, cam); sucio = false; nf++; }
  }
  const toca = e => { const r = lienzo.getBoundingClientRect(), x = e.clientX - r.left - Z.x; return x; };
  lienzo.addEventListener('pointerdown', e => { if (e.button) return; arr = { x: e.clientX, y: e.clientY, x0: e.clientX, v: 0, t: e.timeStamp, id: e.pointerId, g: B[meta].giro }; impulso = 0; });
  addEventListener('pointermove', e => { if (!arr || e.pointerId !== arr.id) return; const dx = e.clientX - arr.x; if (Math.abs(e.clientX - arr.x0) > 4 && !arr.cap) { arr.cap = 1; lienzo.setPointerCapture?.(e.pointerId); lienzo.classList.add('gira'); } const k = 2.4 / (Z.alto * .26), q = Math.max(1, e.timeStamp - arr.t); B[meta].giro += dx * k; arr.v = arr.v * .6 + dx * k / q * 1000 * .4; arr.x = e.clientX; arr.t = e.timeStamp; sucio = true; });
  const suelta = e => { if (!arr || e.pointerId !== arr.id) return; const q = arr; arr = null; lienzo.classList.remove('gira'); quieta = performance.now() + 3000; if (!q.cap && e.type === 'pointerup') { const x = toca(e), g = Z.gap; if (!sola && Math.abs(x) > g * .5) api.elige((meta + Math.sign(x) * Math.round(lim(Math.abs(x) / g, 1, 2)) + N) % N, true); return; } if (e.timeStamp - q.t < 60) impulso = lim(q.v, -7, 7); };
  addEventListener('pointerup', suelta); addEventListener('pointercancel', suelta);
  const ro = new ResizeObserver(() => { talla(); coloca(); R.render(E, cam); }); ro.observe(lienzo); new IntersectionObserver(l => { visto = l[0].isIntersecting; }).observe(lienzo);
  const api = {
    elige(i, suyo) { if (i === meta) return; meta = i; const b = B[i]; b.giro = reducido ? 0 : -Math.PI * 1.1 * (Math.sign(cic(i - pos)) || 1); impulso = 0; if (!reducido) { const o = b.giro, t1 = performance.now(); quieta = t1 + 1500; (function f(t) { if (meta !== i || arr) return; const k = lim((t - t1) / 1150), e = 1 - Math.pow(1 - k, 3); b.giro = o * (1 - e); sucio = true; if (k < 1) requestAnimationFrame(f); })(t1); } fMeta = new T.Color(fondos[orden[i]] || '#fff'); sucio = true; al?.(orden[i], i, suyo); },
    info: () => ({ sel: meta, id: orden[meta], giro: B[meta].giro, pos, nf }), gira(a) { B[meta].giro = a; quieta = 1e12; sucio = true; }, talla, foto() { coloca(); R.render(E, cam); return lienzo.toDataURL(); }, fin() { vivo = false; ro.disconnect(); R.dispose(); },
  };
  talla(); coloca(); R.render(E, cam); requestAnimationFrame(cuadro); return api;
}
