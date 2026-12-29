// El plató: pared con luz de ventana y una lámina de agua que se mueve de verdad (ondas simuladas en la gráfica) y refleja el vial.
import * as T from './vendor/three.module.min.js';
export const ZP = -7, LADO = 5, CX = 1.05, CZ = .95;
export const PARED = /* glsl */`
uniform vec3 uTo; uniform vec2 uVe;
float banda(float s, float a, float b, float w) { return smoothstep(a - w, a + w, s) * (1. - smoothstep(b - w, b + w, s)); }
vec3 pared(vec2 p) {
  vec3 c = uTo * mix(1.04, .7, smoothstep(-.5, 9., p.y)) * (1. - .2 * smoothstep(1.5, 9., abs(p.x + .5)));
  vec2 q = p - uVe; float s = dot(q, vec2(.6, .8)), a = dot(q, vec2(.8, -.6)), f = banda(s, -2.3, -1.15, .26) + banda(s, -.62, .62, .24) + banda(s, 1.2, 2.2, .3); f *= smoothstep(6.6, 1.5, abs(a + .6)) * smoothstep(-.1, 2.6, p.y); c *= 1. + .3 * smoothstep(2.6, -.2, p.y);
  return c * (1. + f * vec3(.47, .45, .43));
}`;
const AGUA = /* glsl */`
precision highp float; precision highp samplerCube; varying vec3 vW; uniform sampler2D tH, tR, tS; uniform samplerCube tEnv; uniform mat4 uPR; uniform vec4 uVi, uTa2; uniform float uT, uMed, uCel; uniform vec3 uSu;
${PARED}
vec3 fondo(vec2 p, float lap) {
  vec2 u = (p - uVi.xy - vec2(${CX}, ${CZ})) / ${LADO}. + .5, e = min(u, 1. - u); float w = smoothstep(0., .08, min(e.x, e.y)) * uVi.z; vec3 s = texture2D(tS, clamp(u, .002, .998)).rgb; s = s * s * 5.; s = mix(vec3(1.), s, w);
  if (uTa2.w > .01) { float d = length(p - uTa2.xy - vec2(.16, .14)); s *= 1. - uTa2.w * .5 * smoothstep(.78, .3, d); } // el tapón, ya en el agua
  float al = 1. - uVi.z; if (al > .01) { vec2 q = (p - uVi.xy - vec2(.35, 1.25) * uVi.w) / vec2(1.5, .62); float k = al * exp(-dot(q, q)); s *= 1. - k * vec3(.26, .42, .52); } // el vial, en el aire
  return uSu * uTo * s * (1. + clamp(-lap * .16, -.4, 1.6));
}
void main() {
  vec2 p = vW.xz, uv = p / (2. * uMed) + .5, ee = min(uv, 1. - uv); float in1 = smoothstep(0., .08, min(ee.x, ee.y)), e = .5 * uCel / uMed;
  float a = texture2D(tH, uv - vec2(e, 0.)).r, b = texture2D(tH, uv + vec2(e, 0.)).r, c = texture2D(tH, uv - vec2(0., e)).r, d = texture2D(tH, uv + vec2(0., e)).r, h = texture2D(tH, uv).r;
  vec2 g = vec2(b - a, d - c) / (2. * uCel) * in1; float lap = (a + b + c + d - 4. * h) / (uCel * uCel) * in1;
  vec3 V = normalize(cameraPosition - vW); float lej = length(cameraPosition - vW), ri = 1. / (1. + lej * lej * .012);
  g += ri * .017 * vec2(sin(p.x * 3.1 + p.y * 1.7 + uT * .9) + sin(p.x * -1.3 + p.y * 4.3 - uT * 1.1), sin(p.x * 2.3 - p.y * 2.9 + uT * .8) + sin(p.x * 4.1 + p.y * 1.1 + uT * 1.3));
  vec2 q = p - uVi.xy; float r = length(q); g -= q / max(r, 1e-3) * exp(-max(0., r - .52) / .034) * .8 * uVi.z; if (uTa2.w > .5) { q = p - uTa2.xy; r = length(q); g -= q / max(r, 1e-3) * exp(-abs(r - uTa2.z) / .03) * .6; } // el agua trepa un poco por el vidrio
  vec3 N = normalize(vec3(-g.x, 1., -g.y)), R = reflect(-V, N); R.y = abs(R.y) + .002; float F = .02 + .98 * pow(1. - max(dot(N, V), 0.), 5.);
  vec3 re = textureLod(tEnv, R, 1.5).rgb; if (R.z < -.03) { vec3 k = vW + R * ((${ZP}. - vW.z) / R.z); re = mix(re, pared(k.xy) * mix(1.06, .5, smoothstep(2., 8.5, k.y)), smoothstep(14., 9., k.y)); }
  vec4 k = uPR * vec4(vW, 1.), ob = texture2D(tR, k.xy / k.w * .5 + .5 - vec2(N.x * .07, N.z * .34)); re = re * (1. - ob.a) + ob.rgb;
  vec3 t = refract(-V, N, .7435); vec3 col = mix(fondo(p + t.xz / max(.25, -t.y) * .1, lap), re, F); col = mix(col, pared(vec2(vW.x, -.25)), smoothstep(${ZP}. + 7., ${ZP}. + .3, vW.z));
  gl_FragColor = vec4(col, 1.);
}`;
const VW = 'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
export const muro = u => new T.Mesh(new T.PlaneGeometry(70, 40).translate(0, 19, ZP), new T.ShaderMaterial({ uniforms: u, vertexShader: VW, fragmentShader: `precision highp float; varying vec3 vW; ${PARED} void main() { gl_FragColor = vec4(pared(vec2(vW.x, max(vW.y, -.25))), 1.); }` }));

export function agua(r, tS, cubo, tono) {
  const N = 256, MED = 4.6, op = { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false }; let A = new T.WebGLRenderTarget(N, N, op), B = A.clone(); const G = Array.from({ length: 8 }, () => new T.Vector4()), us = { t: { value: null }, uG: { value: G }, uV: { value: new T.Vector3(0, 0, 0) } };
  const sim = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: us, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `precision highp float;varying vec2 v;uniform sampler2D t;uniform vec4 uG[8];uniform vec3 uV;
void main(){const float e=1./${N}.;vec4 c=texture2D(t,v);float s=(texture2D(t,v+vec2(e,0.)).r+texture2D(t,v-vec2(e,0.)).r+texture2D(t,v+vec2(0.,e)).r+texture2D(t,v-vec2(0.,e)).r)*.25,h=c.r,w=c.g;w+=(s-h)*1.45;w*=.9935;h+=w;h=mix(h,s,.045)*.9985;
vec2 p=(v-.5)*${2 * MED};for(int i=0;i<8;i++){vec2 q=p-uG[i].xy;h+=uG[i].z*exp(-dot(q,q)/(uG[i].w*uG[i].w));}if(uV.z>.5){float m=1.-smoothstep(.4,.52,length(p-uV.xy));h*=1.-.3*m;w*=1.-.5*m;}h=clamp(h,-.16,.16);w=clamp(w,-.05,.05);vec2 b=min(v,1.-v);float k=smoothstep(0.,.1,min(b.x,b.y));gl_FragColor=vec4(h*mix(.9,1.,k),w*mix(.9,1.,k),0.,1.);}` })), es = new T.Scene(), ca = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); sim.frustumCulled = false; es.add(sim);
  const u = { ...tono, tH: { value: A.texture }, tR: { value: null }, tS: { value: tS }, tEnv: { value: cubo }, uPR: { value: new T.Matrix4() }, uVi: { value: new T.Vector4(0, 0, 1, 0) }, uTa2: { value: new T.Vector4(0, 0, .47, 0) }, uT: { value: 0 }, uMed: { value: MED }, uCel: { value: 2 * MED / N }, uSu: { value: new T.Vector3(1.2, 1.2, 1.2) } };
  const m = new T.Mesh(new T.PlaneGeometry(70, 40).rotateX(-Math.PI / 2).translate(0, 0, ZP + 20), new T.ShaderMaterial({ uniforms: u, vertexShader: VW, fragmentShader: AGUA })); let cola = [], resto = 0, viva = 0;
  for (const t of [A, B]) { r.setRenderTarget(t); r.setClearColor(0, 0); r.clear(); } r.setRenderTarget(null);
  return { m, u, get viva() { return viva > 0; }, calma() { cola = []; viva = resto = 0; const a = r.getRenderTarget(); for (const t of [A, B]) { r.setRenderTarget(t); r.setClearColor(0, 0); r.clear(); } r.setRenderTarget(a); }, gota(x, z, f, w = .12) { if (Math.abs(x) < MED && Math.abs(z) < MED && cola.length < 24) { cola.push([x, z, f, w]); viva = 7; } },
    anda(dt, vx, vz, dentro) { resto = Math.min(resto + dt, .05); viva -= dt; if (viva <= 0 && !cola.length) { resto = 0; return; } const a = r.getRenderTarget(); us.uV.value.set(vx, vz, dentro ? 1 : 0); while (resto > 1 / 120) { resto -= 1 / 120; for (let i = 0; i < 8; i++) { const g = cola.shift(); g ? G[i].set(...g) : G[i].set(0, 0, 0, 1); } us.t.value = A.texture; r.setRenderTarget(B); r.render(es, ca); [A, B] = [B, A]; } u.tH.value = A.texture; r.setRenderTarget(a); } };
}
// lo que rodea al vial y se refleja en el vidrio y en el aluminio: pantallas de luz y zonas en penumbra
export function entorno(r, tono) {
  const s = new T.Scene(), pl = (x, y, z, w, h, k) => { const q = new T.Mesh(new T.PlaneGeometry(w, h), new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, uniforms: { k: { value: new T.Vector3(...k) }, t: { value: new T.Vector2(w, h) } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform vec3 k;uniform vec2 t;void main(){vec2 e=min(v,1.-v)*t;float b=min(t.x,t.y)*.2;float a=smoothstep(0.,b,e.x)*smoothstep(0.,b*1.6,e.y);gl_FragColor=vec4(k*(.8+.2*v.y),a);}' })); q.position.set(x, y, z); q.lookAt(0, Math.abs(y) > 7 ? 0 : y, 0); s.add(q); return q; };
  const bo = new T.MeshBasicMaterial({ side: T.BackSide }), pi = new T.MeshBasicMaterial(), tinta = () => { const t = tono.uTo.value; bo.color.setRGB(t.x * .4 + .13, t.y * .4 + .125, t.z * .4 + .12, T.LinearSRGBColorSpace); pi.color.setRGB(t.x * 1.17, t.y * 1.19, t.z * 1.12, T.LinearSRGBColorSpace); }; tinta(); s.add(new T.Mesh(new T.SphereGeometry(40, 24, 16), bo)); s.add(muro(tono)); const su = new T.Mesh(new T.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), pi); s.add(su);
  pl(-8.5, 3.2, 3.4, 3, 9, [6.4, 6.3, 6.3]); pl(9, 3, 2.2, 1.2, 9, [4.6, 4.4, 4.5]); pl(-1, 12, 1, 10, 6, [2.6, 2.55, 2.6]); pl(-6.4, 7.6, -4.6, 5, 5, [5, 4.8, 4.6]); pl(3.4, 2.4, 13, 9, 6, [.1, .09, .11]); pl(-4, 2, 13, 4, 7, [.62, .58, .62]);
  const rt = new T.WebGLCubeRenderTarget(512, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), cc = new T.CubeCamera(.02, 90, rt); cc.position.set(0, 1.25, 0); cc.update(r, s); const pm = new T.PMREMGenerator(r), pr = pm.fromCubemap(rt.texture); return { cubo: rt.texture, pmrem: pr.texture, hace() { const a = r.getRenderTarget(); tinta(); cc.update(r, s); pm.fromCubemap(rt.texture, pr); r.setRenderTarget(a); } };
}
