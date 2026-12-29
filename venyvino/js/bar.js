// El bar: lo que se ve detrás, lo que se refleja en el vidrio, la barra de madera y el revelado de la imagen.
import * as T from './vendor/three.module.min.js';
const lz = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const foto = (u, op = {}) => new T.TextureLoader().loadAsync(u).then(t => { t.colorSpace = T.SRGBColorSpace; Object.assign(t, op); return t; });

// La foto del fondo guarda raíz(c/4): así las bombillas conservan su brillo de verdad
const FOTO = { vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform sampler2D t;uniform float g;void main(){vec2 S=vec2(textureSize(t,0)),p=v*S-.5,i=floor(p),f=p-i,f2=f*f,f3=f2*f,w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=(4.-6.*f2+3.*f3)/6.,w3=f3/6.,w2=1.-w0-w1-w3,a=w0+w1,b=w2+w3,h0=(i-.5+w1/a)/S,h1=(i+1.5+w3/b)/S;vec3 c=a.y*(a.x*texture2D(t,h0).rgb+b.x*texture2D(t,vec2(h1.x,h0.y)).rgb)+b.y*(a.x*texture2D(t,vec2(h0.x,h1.y)).rgb+b.x*texture2D(t,h1).rgb);c*=c*4.;gl_FragColor=vec4(c*g,1.);}' };
const mFoto = (t, g, m = {}) => new T.ShaderMaterial({ ...FOTO, ...m, uniforms: { t: { value: t }, g: { value: g } } });
export const ZF = -30, AF = 40; // la pared del fondo: a tres metros, cuatro de ancho
export function planoFondo(tf, g = 1) { return new T.Mesh(new T.PlaneGeometry(AF, AF * tf.image.height / tf.image.width), mFoto(tf, g, { depthWrite: false })); }

// ——— Lo que rodea a la botella y se refleja en ella: su pared, su estantería, el escaparate a la izquierda y las bombillas del techo
export function entornoBar(r, tf, te, tm, xf = 0) {
  const s = new T.Scene(), pl = (w, h, m, x, y, z, ry = 0, rx = 0) => { const q = new T.Mesh(new T.PlaneGeometry(w, h), m); q.position.set(x, y, z); q.rotation.set(rx, ry, 0); s.add(q); return q; }, luz = (...k) => new T.MeshBasicMaterial({ color: new T.Color(...k), side: T.DoubleSide }), D = { side: T.DoubleSide };
  s.add(new T.Mesh(new T.SphereGeometry(70, 24, 16), new T.MeshBasicMaterial({ color: new T.Color(.05, .036, .027), side: T.BackSide })));
  const hf = AF * tf.image.height / tf.image.width; pl(AF, hf, mFoto(tf, 1, D), xf, 5.4, ZF); pl(44, 25.5, mFoto(tf, .5, D), 23, 6.5, 0, -Math.PI / 2);
  pl(46, 30.6, new T.MeshBasicMaterial({ map: te, color: new T.Color(.66, .6, .53), side: T.DoubleSide }), 0, 7, 24, Math.PI);
  // escaparate: claridad de la calle, con su carpintería y los edificios de enfrente
  const [c, x] = lz(512, 640), g = x.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, '#f2f7ff'); g.addColorStop(.4, '#e6eef8'); g.addColorStop(.6, '#b9bfc6'); g.addColorStop(1, '#8d8a86'); x.fillStyle = g; x.fillRect(0, 0, 512, 640); x.filter = 'blur(8px)'; for (const [X, Y, W, H, k] of [[20, 120, 90, 300, '#c7b6a4'], [130, 80, 80, 340, '#dccfbf'], [300, 110, 110, 300, '#b8a99a'], [430, 60, 90, 360, '#d8c9ba'], [60, 400, 120, 70, '#4a4f59'], [260, 410, 130, 64, '#7b3a36'], [420, 400, 90, 80, '#e6e6e4']]) { x.fillStyle = k; x.fillRect(X, Y, W, H); } x.filter = 'none'; x.fillStyle = '#120e0b'; for (const X of [0, 330, 498]) x.fillRect(X, 0, 14, 640); x.fillRect(0, 0, 512, 14); x.fillRect(0, 128, 512, 10); x.fillRect(0, 610, 512, 30);
  const tv = new T.CanvasTexture(c); tv.colorSpace = T.SRGBColorSpace; pl(9.4, 17, new T.MeshBasicMaterial({ map: tv, color: new T.Color(10.5, 11, 11.8), side: T.DoubleSide }), -14, 2.6, -.4, Math.PI / 2);
  // a la derecha, una puerta estrecha al fondo y un aplique cálido
  pl(2.6, 17, luz(6.4, 5, 3.4), 15, 2.6, -9.6, -Math.PI / 2); pl(1.1, 2.4, luz(26, 17, 8.5), 14.5, 7.5, 6, -Math.PI / 2);
  // techo oscuro con dos hileras de bombillas; y un foco sobre la barra
  pl(50, 58, new T.MeshBasicMaterial({ color: new T.Color(.05, .042, .036), side: T.DoubleSide }), 0, 13, -2, 0, Math.PI / 2); const gb = new T.SphereGeometry(.17, 10, 8), mbo = new T.MeshBasicMaterial({ color: new T.Color(120, 78, 38) }); for (let i = 0; i < 9; i++) for (const [X, Y] of [[-3.4, 9.2], [6, 9.8]]) { const m = new T.Mesh(gb, mbo); m.position.set(X + Math.sin(i * 2.1) * .3, Y - Math.sin(i / 8 * 3.14) * .8, -9 + i * 2.7); s.add(m); }
  pl(1.5, 1.5, luz(46, 36, 25), 2.4, 8.2, 1.6, 0, Math.PI / 2);
  const mm = tm.clone(); mm.repeat.set(5.6, 4.6); mm.needsUpdate = true; pl(22, 12, new T.MeshBasicMaterial({ map: mm, color: new T.Color(.62, .5, .38), side: T.DoubleSide }), 0, 0, 3.2, 0, -Math.PI / 2);
  const rt = new T.WebGLCubeRenderTarget(512, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), cc = new T.CubeCamera(.02, 120, rt); cc.position.set(0, 1.3, .3); cc.update(r, s); const pm = new T.PMREMGenerator(r), pr = pm.fromCubemap(rt.texture).texture; pm.dispose(); s.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); return { cubo: rt.texture, pmrem: pr };
}

export const BARRA = /* glsl */`
// luz que cae en la barra: foco cálido encima y claridad fría del escaparate por la izquierda
vec3 luz(vec2 p) { vec2 q = (p - vec2(.35, .75)) * vec2(.2, .27); return vec3(1., .86, .68) * (.17 + 1.02 * exp(-dot(q, q))) + vec3(.6, .74, .92) * .34 * exp(-max(0., p.x + 3.4) * .2) * exp(-max(0., 1. - p.y) * .12); }`;
const FM = /* glsl */`
precision highp float; precision highp samplerCube; varying vec3 vW; uniform sampler2D tM, tS; uniform vec2 uTi; uniform samplerCube tEnv; uniform vec4 uSb, uTa; uniform vec3 uSg, uLi, uTb; uniform float uGi; uniform vec2 uEs;
${BARRA}
vec3 celda(float i, float fila, vec2 u) { vec2 b = min(u, 1. - u); float w = smoothstep(.0, .16, min(b.x, b.y)); vec3 s = textureLod(tS, (vec2(i, fila) + clamp(u, .004, .996)) / vec2(4., 2.), 0.).rgb; s = s * s * 6.; s = min(s, vec3(1.)) + max(s - 1., vec3(0.)) * .5; return mix(vec3(1.), s, w); }
float caja(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
void main() {
  vec2 p = vW.xz, u = p / vec2(3.9, 2.6) + vec2(.31, .17); vec3 V = normalize(cameraPosition - vW); float z = p.y, co = 1. + 5.5 * smoothstep(.5, 3.2, abs(z - .15)); vec3 al = textureGrad(tM, u, dFdx(u) * co, dFdy(u) * co).rgb, a2 = textureGrad(tM, u + vec2(0., .0016), dFdx(u) * co, dFdy(u) * co).rgb; float lu = dot(al, vec3(.3, .59, .11)), l2 = dot(a2, vec3(.3, .59, .11)); al = mix(vec3(lu), al, .84) * vec3(.985, 1.03, .985);
  vec3 S = vec3(1.); S *= mix(vec3(1.), celda(uTi.x, 1., (p - uSb.xy) / 4.4 + .5), uSb.z); { vec2 q = (p - uSg.xy) / 3.2 + .5; S *= mix(celda(0., 0., q), celda(1. + uTi.y, 0., q), uSg.z); }
  if (uTa.w > .001) { vec2 q = p - uTa.xy; S *= 1. - uTa.w * .86 * smoothstep(1.07, .66, length(q)); S *= 1. - uTa.w * .3 * smoothstep(1.32, .8, length(q - vec2(.24, -.05))); }
  if (uTb.z > .001) { float d = length((p - uTb.xy) * vec2(1., 1.2)); S *= 1. - uTb.z * .8 * smoothstep(.3, .1, d); }
  vec3 N = normalize(vec3(0., 1., (lu - l2) * -.9)), R = reflect(-V, N); float f = pow(1. - max(0., V.y), 5.), F = (.035 + .5 * f) * (.55 + .75 * smoothstep(.05, .32, lu)); R.y = max(R.y, .02);
  vec3 sp = textureLod(tEnv, R, 4.2).rgb * .6 + textureLod(tEnv, R, 2.6).rgb * .4;
  // reflejo de la botella en el barniz: nítido al pie y cada vez más borroso
  if (uSb.z > .01) { vec2 o = p - uSb.xy; float a = dot(R.xz, R.xz), b = dot(o, R.xz) / a, c = length(o + R.xz * -b), t = max(0., -b); float hy = R.y * t, w = .02 + .16 * hy + .05 * t, r = hy < 1.8 ? .375 : mix(.375, .16, smoothstep(1.8, 2.4, hy)); float k = smoothstep(r + w, r - w, c) * step(b, 0.) * uSb.z, et = smoothstep(uEs.x - .22, uEs.x + .16, hy) * smoothstep(uEs.y + .3, uEs.y - .2, hy) * smoothstep(-.1, .75, cos(uGi)); sp = mix(sp, mix(vec3(.02, .016, .012), vec3(.62, .56, .47), et), k * .92); }
  vec3 col = al * luz(p) * S * uLi + sp * F * mix(vec3(1.), min(S, vec3(1.)), .75);
  gl_FragColor = vec4(col, 1. - smoothstep(-2.05, -2.62, z)); }`;
export function barraMadera(tm, cubo) {
  tm.wrapS = tm.wrapT = T.MirroredRepeatWrapping; tm.anisotropy = 12; const u = { tM: { value: tm }, tEnv: { value: cubo }, tS: { value: null }, uTi: { value: new T.Vector2() }, uSb: { value: new T.Vector4(0, 0, 1, 0) }, uSg: { value: new T.Vector3() }, uTa: { value: new T.Vector4() }, uTb: { value: new T.Vector3() }, uLi: { value: new T.Vector3(1, 1, 1) }, uGi: { value: 0 }, uEs: { value: new T.Vector2(.62, 1.6) } };
  const m = new T.Mesh(new T.PlaneGeometry(26, 11.8).rotateX(-Math.PI / 2).translate(0, 0, 3.2), new T.ShaderMaterial({ uniforms: u, transparent: true, vertexShader: 'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: FM })); m.renderOrder = -1; m.userData.u = u; return m;
}

// ——— Revelado. Capas: 0 el bar, 1 vidrio de la botella y chorro, 2 vidrio de la copa, 3 lo opaco de la botella y su copia, 4 la copia de la copa.
// En movimiento: bar → botella → bar con botella → copa → imagen. Quieto: solo se afina el vidrio, muestra a muestra, y luego ya ni eso.
export function revelado(r, uB, uC, claro = null) { // claro: color del fondo del estudio
  const F = { type: T.HalfFloatType, magFilter: T.LinearFilter }, mip = { ...F, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }, lis = { ...F, minFilter: T.LinearFilter }, A0 = new T.WebGLRenderTarget(4, 4, mip), A1 = new T.WebGLRenderTarget(4, 4, mip), TR = new T.WebGLRenderTarget(4, 4, lis), AC = new T.WebGLRenderTarget(4, 4, { ...lis, depthBuffer: false }), M = new T.WebGLRenderTarget(4, 4, { ...lis, samples: 4 }), H = new T.WebGLRenderTarget(4, 4, { ...mip, depthBuffer: false });
  const cp = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), VQ = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', hoja = (u, f, m = {}) => { const s = new T.Scene(), q = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: VQ, fragmentShader: f, ...m })); q.frustumCulled = false; s.add(q); return s; };
  const u = { t: { value: M.texture }, h: { value: H.texture }, uE: { value: 1.98 }, uS: { value: 0 }, uV: { value: .16 } }, um = { t: { value: TR.texture }, w: { value: 1 } }, uh = { t: { value: M.texture }, p: { value: new T.Vector2() } };
  const mezcla = hoja(um, 'varying vec2 v;uniform sampler2D t;uniform float w;void main(){gl_FragColor=texture2D(t,v);}', { transparent: true, blending: T.CustomBlending, blendSrc: T.ConstantAlphaFactor, blendDst: T.OneMinusConstantAlphaFactor, blendSrcAlpha: T.ConstantAlphaFactor, blendDstAlpha: T.OneMinusConstantAlphaFactor });
  const chico = hoja(uh, 'varying vec2 v;uniform sampler2D t;uniform vec2 p;void main(){vec3 c=texture2D(t,v+p).rgb+texture2D(t,v-p).rgb+texture2D(t,v+vec2(p.x,-p.y)).rgb+texture2D(t,v+vec2(-p.x,p.y)).rgb;gl_FragColor=vec4(min(c*.25,vec3(14.)),1.);}');
  const final = hoja(u, claro ? 'varying vec2 v;uniform sampler2D t;uniform float uE;void main(){vec4 m=texture2D(t,v);vec3 c=m.rgb/max(m.a,1e-4)*uE;float l=max(c.r,max(c.g,c.b)),k=.88;if(l>k)c=mix(c*((k+(1.-k)*(1.-exp(-(l-k)/(1.-k))))/l),vec3(1.),smoothstep(1.,6.,l));c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(c*m.a,m.a);}' : /* glsl */`varying vec2 v;uniform sampler2D t,h;uniform float uE,uS,uV;
vec3 suave(float l){vec2 p=exp2(l)/vec2(textureSize(h,0))*.75;return .25*(textureLod(h,v+p,l).rgb+textureLod(h,v-p,l).rgb+textureLod(h,v+vec2(p.x,-p.y),l).rgb+textureLod(h,v+vec2(-p.x,p.y),l).rgb);}
// curva de película: hombro suave en las luces y negros con cuerpo
vec3 curva(vec3 x){const mat3 a=mat3(.842479,.0423282,.0423756,.0784336,.8784686,.0784336,.0792237,.0791661,.8791430),b=mat3(1.19687900,-.05289685,-.05297163,-.09802088,1.15190313,-.09804345,-.09902974,-.09896117,1.15107367);x=a*x;x=clamp((log2(max(x,1e-10))+12.47393)/16.5,0.,1.);vec3 q=x*x,w=q*q;x=15.5*w*q-40.14*w*x+31.96*w-6.868*q*x+.4298*q+.1191*x-.00232;float l=dot(x,vec3(.2126,.7152,.0722));x=pow(max(x,0.),vec3(1.24));x=mix(vec3(l),x,1.2);return pow(max(b*x,0.),vec3(2.2));}
void main(){vec3 c=texture2D(t,v).rgb,b=suave(1.)*.32+suave(2.5)*.28+suave(4.)*.24+suave(5.5)*.16;c=mix(c,b,.055)+max(b-.9,0.)*.10;vec2 q=v-.5;c*=1.-uV*dot(q,q)*2.;c=curva(c*uE);c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));float n=fract(sin(dot(gl_FragCoord.xy+uS,vec2(12.9898,78.233)))*43758.5453)-.5;c+=n*.016*(1.-.5*dot(c,vec3(.33)));gl_FragColor=vec4(c,1.);}`);
  let W = 0, HH = 0, n = 0; const NQ = 20, halton = (i, b) => { let f = 1, x = 0; while (i > 0) { f /= b; x += f * (i % b); i = Math.floor(i / b); } return x; };
  const capas = (cam, ...l) => { cam.layers.mask = 0; for (const x of l) cam.layers.enable(x); }, a = (rt, s, cam, limpia = true, k = 1) => { rt.viewport.set(0, 0, Math.round(rt.width * k), Math.round(rt.height * k)); r.setRenderTarget(rt); r.autoClear = false; if (limpia) r.clear(); r.render(s, cam); };
  const com = f => { f(uB); if (uC) f(uC); };
  return { A0, A1, TR, AC, M, H, u, ks: .8, mu: 1, get n() { return n; }, get afinado() { return n > NQ; },
    tam(w, h) { if (w === W && h === HH) return; W = w; HH = h; const e = (t, k) => t.setSize(Math.max(8, Math.round(w * k)), Math.max(8, Math.round(h * k))); e(A0, .45); e(A1, .5); e(TR, 1); e(AC, 1); e(M, 1); e(H, .25); uh.p.value.set(1 / w, 1 / h); n = 0; },
    // modo: 'todo' (algo se mueve), 'botella' (solo gira una botella clara) o 'afina' (quieto)
    pinta(s, cam, modo = 'todo', sombras = true) {
      cam.updateMatrixWorld(); const t0 = r.getRenderTarget(), ac = r.autoClear; com(c => { c.uCam.value.copy(cam.position); c.uPV.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); }); r.setClearColor(0, 0);
      const traza = (k, l, limpia) => { com(c => c.uPx.value.set(3 / (W * k), 3 / (HH * k))); capas(cam, ...l); a(TR, s, cam, limpia, k); };
      if (modo !== 'afina') {
        const k = this.ks; n = 0; com(c => { c.uMu.value = this.mu; c.uJ.value.set(0, 0); c.tC.value = TR.texture; c.uKs.value = k; }); if (modo === 'todo') { capas(cam, 0); if (claro) r.setClearColor(claro, 1); a(A0, s, cam); r.setClearColor(0, 0); } uB.tA.value = A0.texture; traza(k, [1], modo === 'todo');
        if (modo === 'todo' && uC) { capas(cam, 0, 3); com(c => c.uTa.value.set(A1.width, A1.height)); a(A1, s, cam); uC.tA.value = A1.texture; traza(k, [2], false); }
      } else if (n <= NQ) { // quieto: una muestra más, en otro punto del píxel, y a la media
        n++; com(c => { c.uMu.value = 1; c.uJ.value.set(halton(n, 2) - .5, halton(n, 3) - .5); c.uKs.value = 1; }); traza(1, [1, 2], true); r.setRenderTarget(AC); r.autoClear = false; mezcla.children[0].material.blendAlpha = 1 / n; r.render(mezcla, cp); com(c => c.tC.value = AC.texture); }
      com(c => c.uTa.value.set(W, HH)); capas(cam, 0, 3, 4); a(M, s, cam); if (!claro) { r.setRenderTarget(H); r.render(chico, cp); } r.setRenderTarget(t0); r.render(final, cp); capas(cam, 0, 1, 2, 3, 4); r.autoClear = ac; } };
}
// lo que tarda de verdad la gráfica en hacer una imagen. Las primeras salen lentas porque arranca en frío: se queda con la mejor de unas cuantas
export function tarda(r, f, max = 650, vale = 24) { const gl = r.getContext(), px = new Uint8Array(4), t0 = performance.now(); let m = 1e9; for (let i = 0; i < 12 && m > vale; i++) { const t = performance.now(); f(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); m = Math.min(m, performance.now() - t); if (i > 1 && performance.now() - t0 > max) break; } return m; }
export const comun = (cubo, zf) => ({ tEnv: { value: cubo }, tA: { value: null }, uPV: { value: new T.Matrix4() }, uZF: { value: zf }, uBo: { value: new T.Vector4() }, uCam: { value: new T.Vector3() }, uMu: { value: 1 }, uJ: { value: new T.Vector2() }, uPx: { value: new T.Vector2() }, tC: { value: null }, uTa: { value: new T.Vector2(1, 1) }, uKs: { value: 1 } });
export { foto, T };
