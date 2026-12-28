// Los envases en 3D. El plástico y el cristal llevan la luz de su propia foto, que se queda quieta; lo que gira es la etiqueta.
import * as T from './vendor/three.module.min.js';
import E from './envases.js?v=1798482817';

const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, TAU = Math.PI * 2, RAIZ = new URL('../img/3d/', import.meta.url).href;
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), DC = 4.4, HC = .92;
// alto en la escena, color del escenario y mancha de luz que deja el cristal
export const TIPOS = {
  verde: { alto: 1, fondo: '#d2deb4', luz: '#9fc21f', vidrio: .58, tinta: 1 },
  azul: { alto: .67, fondo: '#c6d0e9', luz: '#3f55d8', vidrio: .62, tinta: 1 },
  roja: { alto: .67, fondo: '#f2c9cf', luz: '#ef4f74', vidrio: .62, tinta: 1 },
  karicia: { alto: 1, fondo: '#dfd0dc', tinta: 0 },
  dulka: { alto: 1.05, fondo: '#dedabf', tinta: 0 },
};

const PALMA = `uniform sampler2D tPalma; uniform vec2 uRes; uniform vec4 uHoja; uniform float uT;
float palma(vec2 px){ // px desde arriba a la izquierda
  vec2 p=(px-uHoja.xy)/uHoja.z; float g=.05*sin(uT*.42)+.028*sin(uT*.97+1.3); float c=cos(g), s=sin(g); p=vec2(c*p.x-s*p.y,s*p.x+c*p.y); p.y+=.006*sin(uT*1.7+p.x*9.);
  vec2 q=vec2(1.+p.x,p.y); if(q.x<0.||q.y>1.) return 1.; q=clamp(q,vec2(.002),vec2(.998)); return mix(1.,texture2D(tPalma,q).r,smoothstep(0.,.12,q.x)); }`;
const VS = 'varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
const FS = `precision highp float; varying vec3 vP; uniform sampler2D tEnv,tEt; uniform vec4 uF; uniform vec2 uCam,uEt; uniform vec3 uOjo,uFondo; uniform float uGiro,uVelo,uAlfa,uTinta,uDpr; ${PALMA}
void main(){
  float s=uCam.x/(uCam.x-vP.z); vec2 uv=vec2(uF.x+vP.x*s,uF.y-uCam.y-(vP.y-uCam.y)*s)/uF.zw; vec3 col=texture2D(tEnv,uv).rgb;
  vec2 n=normalize(vP.xz+1e-5), v=normalize(uOjo.xz-vP.xz); float f=dot(n,v), a=atan(vP.x,vP.z)+uGiro, y=(uEt.y-vP.y)/(uEt.y-uEt.x);
  if(y>0.&&y<1.){ vec4 t=texture2D(tEt,vec2(a/${TAU.toFixed(6)}+.5,y)); vec3 k=t.rgb/max(t.a,.004); float l=smoothstep(-.02,.30,f); if(uTinta>.5) k*=mix(.74,1.,smoothstep(.0,.7,f)); col=mix(col,k,t.a*l); }
  col*=mix(1.,palma(vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uDpr),.13);
  gl_FragColor=vec4(mix(col,uFondo,uVelo),uAlfa);
}`;
// pared y suelo del estudio, con la luz de la ventana y la sombra de palma
const FSF = `precision highp float; uniform vec3 uC; uniform float uHor,uDpr; uniform vec2 uFoco; ${PALMA}
void main(){ vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uDpr, r=uRes/uDpr; float d=length((px-uFoco)/r.y*vec2(.8,1.)); vec3 c=uC*(1.045-.12*smoothstep(.1,1.15,d));
  float s=smoothstep(uHor-34.,uHor+46.,px.y); c=mix(c,mix(uC,vec3(1.),.36)*(1.-.07*smoothstep(uHor,r.y,px.y)),s); float k=palma(px); c*=mix(vec3(1.),mix(uC*.80,vec3(1.),.10),(1.-k)*mix(.50,.26,s));
  float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453); gl_FragColor=vec4(c+(g-.5)*.006,1.); }`;
const VSU = 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
// sombra alargada: la silueta del envase, más blanda cuanto más lejos
const FSL = `precision highp float; varying vec2 vU; uniform sampler2D tPer; uniform float uA,uR,uV; uniform vec3 uC,uL; void main(){ float h=vU.y, x=abs(vU.x-.5)*2.*uR*1.5, b=.012+.075*h; float r=texture2D(tPer,vec2(clamp(h,.0,1.),.5)).r*uR; float a=1.-smoothstep(r-b,r+b,x); a*=(1.-smoothstep(1.-b*1.2,1.,h))*(1.-.62*h); float g=uV>0.?1.-smoothstep(uV-.05,uV+.05,h):0.; gl_FragColor=vec4(mix(uC,uL,g*.62),a*uA*(1.+g*.25)); }`;
const FSP = `precision highp float; varying vec2 vU; uniform float uA; uniform vec3 uC; void main(){ float d=length((vU-.5)*2.); gl_FragColor=vec4(uC,(.62*exp(-max(d*1.9-.97,0.)*7.)+.30*exp(-max(d*1.9-.97,0.)*2.6))*(1.-smoothstep(.75,1.,d))*uA); }`;
const FSM = `precision highp float; varying vec2 vU; uniform float uA; uniform vec3 uC; void main(){ vec2 p=vec2(vU.x*1.15-.15,(vU.y-.5)*2.); float d=length(vec2(max(p.x,0.),p.y)), a=pow(clamp(1.-d,0.,1.),1.5)*(1.+.35*sin(p.x*17.+p.y*5.)*(1.-d)); gl_FragColor=vec4(uC,a*uA); }`;

const imagen = u => new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => mal(new Error('imagen ' + u)); i.src = u; });
function tex(i, an, rep) { const t = new T.Texture(i); t.colorSpace = T.NoColorSpace; t.flipY = false; t.premultiplyAlpha = true; t.wrapS = rep ? T.RepeatWrapping : T.ClampToEdgeWrapping; t.wrapT = T.ClampToEdgeWrapping; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = an; t.needsUpdate = true; return t; }
const color = c => new T.Color().setStyle(c, T.LinearSRGBColorSpace);

export async function crear(lienzo, { orden, sel = 0, zona, al, sola = false }) {
  T.ColorManagement.enabled = false;
  const R = new T.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' }); R.outputColorSpace = T.LinearSRGBColorSpace; R.sortObjects = true;
  const S = new T.Scene(), cam = new T.PerspectiveCamera(20, 1, .1, 60), an = Math.min(8, R.capabilities.getMaxAnisotropy()), N = orden.length, com = { tPalma: { value: null }, uRes: { value: new T.Vector2() }, uHoja: { value: new T.Vector4() }, uT: { value: 0 }, uDpr: { value: 1 } };
  const fondo = color(TIPOS[orden[sel]].fondo), meta = fondo.clone(), oscuro = new T.Color();
  const mF = new T.ShaderMaterial({ uniforms: { ...com, uC: { value: fondo }, uHor: { value: 0 }, uFoco: { value: new T.Vector2() } }, vertexShader: 'void main(){ gl_Position=vec4(position.xy,1.,1.); }', fragmentShader: FSF, depthTest: false, depthWrite: false }), q = new T.Mesh(new T.PlaneGeometry(2, 2), mF); q.frustumCulled = false; q.renderOrder = -9; S.add(q);
  const plano = new T.PlaneGeometry(1, 1);
  const sprite = (fs, un) => new T.ShaderMaterial({ uniforms: un, vertexShader: VSU, fragmentShader: fs, transparent: true, depthWrite: false });
  let W = 1, H = 1, Z = null, pos = sel, act = sel, quieta = 0, arr = null, vivo = true, visto = true, t0 = performance.now(), imp = 0, sucio = true, nf = 0, giroSel = null, mx = 0, my = 0, px = 0, py = 0;
  const B = new Array(N);
  async function monta(i) {
    const id = orden[i], e = E[id], t = TIPOS[id], k = t.alto / e.alto, [env, et] = await Promise.all([imagen(RAIZ + id + '.webp'), imagen(RAIZ + 'et-' + id + '.webp')]);
    const pts = e.p.map(([r, h]) => new T.Vector2(Math.max(r, .01), h)); pts.push(new T.Vector2(.01, 0)); pts.reverse(); // de abajo arriba
    const fino = []; for (let j = 0; j < pts.length - 1; j++) { const a = pts[j], b = pts[j + 1], n = Math.max(1, Math.ceil(a.distanceTo(b) / (e.alto / 40))); for (let m = 0; m < n; m++) fino.push(a.clone().lerp(b, m / n)); } fino.push(pts.at(-1));
    const u = { ...com, tEnv: { value: tex(env, an) }, tEt: { value: tex(et, an, true) }, uF: { value: new T.Vector4(e.cx, e.yb, e.W, e.H) }, uCam: { value: new T.Vector2(e.D, e.Hc) }, uEt: { value: new T.Vector2(...e.et) }, uOjo: { value: new T.Vector3() }, uFondo: { value: fondo }, uGiro: { value: 0 }, uVelo: { value: 0 }, uAlfa: { value: 1 }, uTinta: { value: t.tinta } };
    const o = new T.Group(), m = new T.Mesh(new T.LatheGeometry(fino, 112), new T.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: FS, transparent: true })); m.scale.setScalar(k); o.add(m);
    const rm = Math.max(...e.p.map(p => p[0])), rb = e.p.at(-1)[0] * k, d = new Uint8Array(128 * 4); for (let j = 0; j < 128; j++) { const h = j / 127 * e.alto; let r = 0; for (let n = 1; n < e.p.length; n++) if (h >= e.p[n][1]) { const [r0, h0] = e.p[n - 1], [r1, h1] = e.p[n]; r = r1 + (r0 - r1) * lim((h - h1) / Math.max(.001, h0 - h1)); break; } d[j * 4] = r / rm * 255; }
    // la silueta se ablanda también a lo alto: si no, el salto del cuerpo al cuello deja un borde recto en la sombra
    const g = new Uint8Array(d.length); for (let j = 0; j < 128; j++) { const s = 1.6 + 7 * j / 127, m = Math.ceil(s * 2.6); let a = 0, w = 0; for (let n = -m; n <= m; n++) { const q = Math.exp(-n * n / (2 * s * s)), z = j + n; a += q * (z > 127 ? 0 : d[Math.max(0, z) * 4]); w += q; } g[j * 4] = a / w; }
    const per = new T.DataTexture(g, 128, 1); per.minFilter = per.magFilter = T.LinearFilter; per.needsUpdate = true;
    const larga = new T.Mesh(new T.PlaneGeometry(1, 1, 1, 10), sprite(FSL, { tPer: { value: per }, uA: { value: .3 }, uR: { value: rm * k }, uC: { value: oscuro }, uV: { value: t.vidrio || 0 }, uL: { value: color(t.luz || '#000') } })); { const P = larga.geometry.attributes.position; for (let j = 0; j < P.count; j++) { const x = P.getX(j) * 2 * rm * k * 1.5, h = (P.getY(j) + .5) * t.alto; P.setXYZ(j, x + h * .46, h * .86 + .002, -.03 - h * .42); } } larga.renderOrder = -4; o.add(larga);
    const pie = new T.Mesh(plano, sprite(FSP, { uA: { value: .6 }, uC: { value: oscuro } })); pie.rotation.x = -Math.PI / 2; pie.position.set(rb * .10, .003, 0); pie.scale.set(rb * 3.8, rb * 3.8, 1); pie.renderOrder = -3; o.add(pie);
    let man = null; if (t.luz) { man = new T.Mesh(plano, sprite(FSM, { uA: { value: .6 }, uC: { value: color(t.luz) } })); man.rotation.x = -Math.PI / 2; man.position.set(rm * k * 1.75, .004, -rm * k * .1); man.scale.set(rm * k * 2.9, rm * k * 2.1, 1); man.renderOrder = -2; o.add(man); }
    S.add(o); B[i] = { id, o, m, u, larga, pie, man, giro: 0, k }; sucio = true;
  }
  const cic = d => ((d % N) + N + .5) % N - .5;
  function talla() {
    const r = lienzo.getBoundingClientRect(); W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height)); const dpr = Math.min(2, Math.max(1.5, devicePixelRatio || 1)); R.setPixelRatio(dpr); R.setSize(W, H, false); Z = zona(W, H);
    cam.fov = 2 * Math.atan(H / Z.alto / 2 / DC) * 180 / Math.PI; cam.aspect = W / H; cam.setViewOffset(W, H, W / 2 - Z.x, H / 2 - (Z.y - HC * Z.alto), W, H); cam.updateProjectionMatrix();
    com.uRes.value.set(W * dpr, H * dpr); com.uDpr.value = dpr; const L = Z.hoja || Math.min(H * 1.12, W * .8); com.uHoja.value.set(Z.hojaX ?? W + 6, -8, L, 0); mF.uniforms.uHor.value = Z.y - Z.alto * (Z.hor ?? .34); mF.uniforms.uFoco.value.set(Z.x - Z.alto * .25, Z.y - Z.alto * .75); sucio = true;
  }
  const M4 = new T.Matrix4(), pasos = [[0, 0], [.70, -.95], [1.22, -2.05], [1.62, -3.2], [1.95, -4.4], [2.2, -5.5]];
  function coloca() {
    const f = Z.fila ?? 1; cam.position.set(mx * .30, HC + my * .10, DC); cam.rotation.set(0, 0, 0); cam.lookAt(0, cam.position.y - my * .06, 0); cam.updateMatrixWorld();
    oscuro.copy(fondo).multiplyScalar(.36);
    for (let i = 0; i < N; i++) {
      const b = B[i]; if (!b) continue; const d = sola ? 0 : cic(i - pos); let x, z, al = 1; if (d < 0) { x = d * 2.5; z = -d * .9; al = lim(1 + d * 2.3); } else { const j = Math.min(4, Math.floor(d)), t = d - j; x = (pasos[j][0] + (pasos[j + 1][0] - pasos[j][0]) * t) * f; z = pasos[j][1] + (pasos[j + 1][1] - pasos[j][1]) * t; al = lim((N - .5 - d) * 2.2); }
      if (Z.tope !== undefined && d > Z.tope) al *= lim(1 - (d - Z.tope) * 3);
      b.o.visible = al > .004; if (!b.o.visible) continue; b.o.position.set(x, 0, z); b.o.updateMatrixWorld(true); const ve = lim(.13 * Math.max(0, d), 0, .5); b.u.uVelo.value = ve; b.u.uAlfa.value = al; b.u.uGiro.value = b.giro; b.larga.material.uniforms.uA.value = .34 * (1 - ve * 1.3) * al; b.pie.material.uniforms.uA.value = .66 * (1 - ve) * al; if (b.man) b.man.material.uniforms.uA.value = .72 * (1 - ve * 1.4) * al;
      b.m.renderOrder = 10 - Math.round(d * 2) / 2; b.u.uOjo.value.copy(cam.position).applyMatrix4(M4.copy(b.m.matrixWorld).invert());
    }
  }
  const pinta = () => { coloca(); R.render(S, cam); nf++; };
  function cuadro(t) {
    if (!vivo) return; requestAnimationFrame(cuadro); const dt = Math.min(.05, (t - t0) / 1000); t0 = t; if (!visto || document.hidden) return;
    let d = act - pos; if (!sola) { d = ((d % N) + N) % N; if (d > N / 2) d -= N; } if (Math.abs(d) > .0006) { pos += d * (1 - Math.exp(-dt * 4.6)); sucio = true; } else if (pos !== act) { pos = act; sucio = true; }
    if (Math.abs(fondo.r - meta.r) + Math.abs(fondo.g - meta.g) + Math.abs(fondo.b - meta.b) > .002) { fondo.lerp(meta, 1 - Math.exp(-dt * 5)); sucio = true; }
    const b = B[act]; if (b) {
      if (giroSel) { const k = lim((t - giroSel.t) / 1500), e = 1 - Math.pow(1 - k, 3); b.giro = giroSel.de * (1 - e); sucio = true; if (k >= 1) { giroSel = null; quieta = t + 1100; } }
      else if (!arr && Math.abs(imp) > .02) { b.giro += imp * dt; imp *= Math.exp(-dt * 2.2); sucio = true; }
      else if (!quieto && !arr && t > quieta) { const v = .30 + .42 * (1 - Math.cos(b.giro)) / 2 * (Math.cos(b.giro) < -.55 ? .35 : 1); b.giro -= v * dt * lim((t - quieta) / 700); sucio = true; }
    }
    for (const o of B) if (o && o !== b && Math.abs(o.giro) > .001) { const g = Math.atan2(Math.sin(o.giro), Math.cos(o.giro)); o.giro = Math.abs(g) < .004 ? 0 : g * Math.exp(-dt * 4); sucio = true; }
    if (!quieto) { com.uT.value += dt; mx += (px - mx) * (1 - Math.exp(-dt * 3)); my += (py - my) * (1 - Math.exp(-dt * 3)); sucio = true; }
    if (sucio) { sucio = false; pinta(); }
  }
  lienzo.addEventListener('pointerdown', e => { if (e.button) return; arr = { x: e.clientX, x0: e.clientX, y0: e.clientY, v: 0, t: e.timeStamp, id: e.pointerId }; imp = 0; giroSel = null; });
  addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') { const r = lienzo.getBoundingClientRect(); if (e.clientY < r.bottom) { px = lim((e.clientX - r.left) / r.width * 2 - 1, -1, 1); py = -lim((e.clientY - r.top) / r.height * 2 - 1, -1, 1); } }
    if (!arr || e.pointerId !== arr.id) return; const dx = e.clientX - arr.x; if (Math.abs(e.clientX - arr.x0) > 5 && !arr.cap) { arr.cap = 1; lienzo.setPointerCapture?.(e.pointerId); lienzo.classList.add('gira'); } const b = B[act]; if (!b || !arr.cap) { arr.x = e.clientX; return; }
    const k = 1 / (Math.max(...E[b.id].p.map(p => p[0])) * b.k * Z.alto) * .9, w = Math.max(1, e.timeStamp - arr.t); b.giro -= dx * k; arr.v = arr.v * .6 - dx * k / w * 400; arr.x = e.clientX; arr.t = e.timeStamp; sucio = true;
  });
  const suelta = e => { if (!arr || e.pointerId !== arr.id) return; const a = arr; arr = null; lienzo.classList.remove('gira'); quieta = performance.now() + 3000;
    if (!a.cap) { if (e.type === 'pointerup' && !sola) { const i = quien(e.clientX, e.clientY); if (i >= 0 && i !== act) api.elige(i, true); } return; } if (e.timeStamp - a.t < 70) imp = lim(a.v, -7, 7); };
  addEventListener('pointerup', suelta); addEventListener('pointercancel', suelta);
  const v3 = new T.Vector3(); function caja(i) { const b = B[i]; if (!b || !b.o.visible) return null; const r = lienzo.getBoundingClientRect(), t = TIPOS[b.id], rm = Math.max(...E[b.id].p.map(p => p[0])) * b.k, p = (x, y) => { v3.set(b.o.position.x + x, y, b.o.position.z).project(cam); return [r.left + (v3.x + 1) / 2 * r.width, r.top + (1 - v3.y) / 2 * r.height]; }, [x0, y1] = p(-rm, 0), [x1, y0] = p(rm, t.alto); return { x0, x1, y0, y1 }; }
  function quien(x, y) { let m = -1, z = -99; for (let i = 0; i < N; i++) { const c = caja(i); if (c && x > c.x0 - 6 && x < c.x1 + 6 && y > c.y0 - 6 && y < c.y1 + 6 && B[i].o.position.z > z) { m = i; z = B[i].o.position.z; } } return m; }
  lienzo.addEventListener('pointermove', e => { if (!arr && e.pointerType === 'mouse' && !sola) { const i = quien(e.clientX, e.clientY); lienzo.style.cursor = i >= 0 && i !== act ? 'pointer' : ''; } });
  const ro = new ResizeObserver(() => { talla(); pinta(); }); new IntersectionObserver(l => { visto = l[0].isIntersecting; }).observe(lienzo);
  const api = {
    elige(i, suyo) { i = (i + N) % N; if (i === act) return; const b = B[i]; let d = i - act; d = ((d % N) + N) % N; if (d > N / 2) d -= N; act = i; imp = 0; meta.copy(color(TIPOS[orden[i]].fondo)); if (quieto) { pos = i; fondo.copy(meta); } else if (b) giroSel = { t: performance.now(), de: Math.PI * 1.5 * Math.sign(d) }; sucio = true; al?.(orden[i], i, !!suyo); },
    paso(n) { api.elige(act + n, true); }, empuja(a) { const b = B[act]; if (b) { giroSel = null; imp = 0; b.giro += a; quieta = performance.now() + 3000; sucio = true; } },
    roza(a) { const b = B[act]; if (b && !arr && !giroSel) { b.giro -= a; sucio = true; } },
    info: () => ({ act, id: orden[act], giro: B[act]?.giro, pos, nf, W, H, cargados: B.filter(Boolean).length }), caja, pon(a) { B[act].giro = a; giroSel = null; quieta = 1e12; sucio = true; pinta(); }, foto() { pinta(); return lienzo.toDataURL('image/png'); }, talla: () => { talla(); pinta(); }, fin() { vivo = false; ro.disconnect(); R.dispose(); },
  };
  talla(); const [pal] = await Promise.all([imagen(RAIZ + 'palma.webp'), monta(sel)]); com.tPalma.value = tex(pal, 1); pinta(); ro.observe(lienzo); requestAnimationFrame(cuadro);
  // los demás, de uno en uno, para que el primero salga cuanto antes
  api.todos = (async () => { for (let k = 1; k < N; k++) { await monta((sel + k) % N); pinta(); } })();
  return api;
}
