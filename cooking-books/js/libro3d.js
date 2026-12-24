// «Gastronomía de la A a la Z» en tapa dura: gira solo, se abre por la mitad y pasa una hoja real.
import * as T from './vendor/three.module.min.js';

const MM = .01, W = 170 * MM, H = 240 * MM, TB = 3 * MM, TP = 38 * MM;   // tapa 17 x 24, cartón 3 mm, 792 páginas
const WP = W - 5 * MM, HP = H - 7 * MM, PI = Math.PI;
const fija = (v, a, b) => Math.min(b, Math.max(a, v)), suave = t => t * t * (3 - 2 * t), mez = (a, b, t) => a + (b - a) * t;

/* lámina: tira de puntos en planta (x, z) levantada en altura; sirve para hojas, lomo y cortes */
class Lamina {
  constructor(n, y0, y1, mat, doble, inv) {
    this.n = n; this.s = inv ? -1 : 1; this.y0 = y0; this.y1 = y1; const g = this.geo = new T.BufferGeometry();
    this.p = new Float32Array(n * 6); this.u = new Float32Array(n * 4); const ix = [];
    for (let i = 0; i < n - 1; i++) { const a = i * 2; inv ? ix.push(a, a + 3, a + 2, a, a + 1, a + 3) : ix.push(a, a + 2, a + 3, a, a + 3, a + 1); }
    g.setIndex(ix); g.setAttribute('position', new T.BufferAttribute(this.p, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('uv', new T.BufferAttribute(this.u, 2)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n * 6), 3).setUsage(T.DynamicDrawUsage));
    this.malla = new T.Mesh(g, mat); this.malla.castShadow = this.malla.receiveShadow = true; this.malla.frustumCulled = false; if (doble) this.malla.renderOrder = 1;
  }
  poner(pts, uv) { // pts: [x, z]; uv(i, t) devuelve u
    const { n, p, u, y0, y1 } = this, N = this.geo.attributes.normal.array;
    for (let i = 0; i < n; i++) {
      const [x, z] = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; let tx = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(tx, tz) || 1; tx *= this.s / l; tz *= this.s / l;
      p.set([x, y0, z, x, y1, z], i * 6); N.set([-tz, 0, tx, -tz, 0, tx], i * 6); const q = uv(i / (n - 1), i); u.set([q, 0, q, 1], i * 4);
    }
    for (const k of ['position', 'normal', 'uv']) this.geo.attributes[k].needsUpdate = true;
  }
}
/* tapa superior o inferior del bloque de páginas: relleno entre dos curvas */
class Corte {
  constructor(n, y, arriba, mat) {
    this.n = n; this.y = y; const g = this.geo = new T.BufferGeometry(); this.p = new Float32Array(n * 6); this.u = new Float32Array(n * 4); const nor = new Float32Array(n * 6), ix = [];
    for (let i = 0; i < n * 2; i++) nor[i * 3 + 1] = arriba ? 1 : -1;
    for (let i = 0; i < n - 1; i++) { const a = i * 2; ix.push(a, a + 2, a + 3, a, a + 3, a + 1); }
    g.setIndex(ix); g.setAttribute('position', new T.BufferAttribute(this.p, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('uv', new T.BufferAttribute(this.u, 2)); g.setAttribute('normal', new T.BufferAttribute(nor, 3));
    this.malla = new T.Mesh(g, mat); this.malla.receiveShadow = this.malla.castShadow = true; this.malla.frustumCulled = false;
  }
  poner(a, b) { for (let i = 0; i < this.n; i++) { this.p.set([a[i][0], this.y, a[i][1], b[i][0], this.y, b[i][1]], i * 6); this.u.set([0, i / this.n * 2, 1, i / this.n * 2], i * 4); } this.geo.attributes.position.needsUpdate = this.geo.attributes.uv.needsUpdate = true; }
}
const azar = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
function texCanto() { // cantos de las hojas: líneas finas a lo largo de u
  const c = document.createElement('canvas'); c.width = 512; c.height = 32; const x = c.getContext('2d'), r = azar(7);
  for (let i = 0; i < 512; i++) { const v = r() < .2 ? 196 + r() * 24 : 230 + r() * 22; x.fillStyle = `rgb(${v | 0},${v * .985 | 0},${v * .955 | 0})`; x.fillRect(i, 0, 1, 32); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; return t;
}
function texSombra() { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 10, 128, 128, 126); g.addColorStop(0, 'rgba(0,0,0,.62)'); g.addColorStop(.45, 'rgba(0,0,0,.3)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); return new T.CanvasTexture(c); }
function estudio(r) {
  const s = new T.Scene(); s.background = new T.Color(0x77777a);
  const pan = (w, h, x, y, z, i) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(0xffffff).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  pan(4, 8, -7, 3, 4, 4.2); pan(2.2, 7, 7, 2, 3, 3); pan(9, 4, 0, 8, 1, 3.2); pan(30, 30, 0, -7, 0, .5);
  const g = new T.PMREMGenerator(r), e = g.fromScene(s, .04).texture; g.dispose(); return e;
}
export const hayWebGL = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } };

export function crearLibro(lienzo, { base, quieto = false, alCambiar = () => {} }) {
  const movil = matchMedia('(max-width:760px)').matches, caja = lienzo.parentElement;
  const R = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, movil ? 1.6 : 2)); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1.1;
  const ani = R.capabilities.getMaxAnisotropy(), esc = new T.Scene(); esc.environment = estudio(R); esc.environmentIntensity = .7;
  const cam = new T.PerspectiveCamera(21, 1, 1, 40);
  // luz de ventana: varias luces muy juntas, para que la sombra se difumine con la distancia
  const focos = movil ? [[0, 0], [.62, .2], [-.5, .5], [.1, -.62]] : [[0, 0], [.72, .1], [.22, .68], [-.58, .42], [-.58, -.42], [.22, -.68], [.42, .42]];
  for (const [a, b] of focos) { const l = new T.DirectionalLight(0xffffff, 2.35 / focos.length); l.position.set(-3.1 + a * 1.1, 5.4 + b * .5, 5 + b * .9 - a * .4); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -.0006; l.shadow.normalBias = .012; Object.assign(l.shadow.camera, { left: -3.4, right: 3.4, top: 3.4, bottom: -2.4, near: 1, far: 16 }); esc.add(l); }
  esc.add(new T.HemisphereLight(0xffffff, 0xcfcfd2, .5));
  const mSuelo = new T.ShadowMaterial({ color: 0x0c0a10, opacity: .34 });
  mSuelo.onBeforeCompile = q => { q.vertexShader = q.vertexShader.replace('void main() {', 'varying vec2 vSu;\nvoid main() {\n vSu = position.xy;');
    const m = T.ShaderChunk.shadowmask_pars_fragment.replace('float shadow = 1.0;', 'float shadow = 0.0;').replace('shadow *= receiveShadow ? getShadow( directionalShadowMap', 'shadow += receiveShadow ? getShadow( directionalShadowMap').replace('return shadow;', 'return shadow / float( NUM_DIR_LIGHT_SHADOWS );');
    q.fragmentShader = 'varying vec2 vSu;\n' + q.fragmentShader.replace('#include <shadowmask_pars_fragment>', m).replace('( 1.0 - getShadowMask() )', 'pow( 1.0 - getShadowMask(), 1.15 ) * ( 1.0 - smoothstep( .5, 2.7, length( vSu ) ) )'); };
  const suelo = new T.Mesh(new T.PlaneGeometry(16, 16), mSuelo); suelo.rotation.x = -PI / 2; suelo.receiveShadow = true; esc.add(suelo);

  const carga = new T.TextureLoader(), tex = f => new Promise((ok, no) => carga.load(base + f, t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; ok(t); }, undefined, no));
  const canto = texCanto(); canto.anisotropy = ani;
  const mt = o => new T.MeshPhysicalMaterial({ roughness: .46, clearcoat: .25, clearcoatRoughness: .4, ...o }), pp = o => new T.MeshStandardMaterial({ color: 0xfdfcfa, roughness: .92, ...o });
  const mNegro = mt({ color: 0x050505 }), mTapa = mt({}), mContra = mt({}), mLomo = mt({ side: T.DoubleSide }), mGuarda = pp({ color: 0x8c0526, roughness: .8 }), mCanto = pp({ map: canto, side: T.DoubleSide });
  const mIzq = pp({ side: T.DoubleSide }), mDer = pp({ side: T.DoubleSide }), mHojaA = pp({ side: T.FrontSide }), mHojaB = pp({ side: T.BackSide });

  const giro = new T.Group(); esc.add(giro); const libro = new T.Group(); giro.add(libro); libro.position.y = .01;
  const contacto = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: texSombra(), transparent: true, depthWrite: false, opacity: .8 })); contacto.rotation.x = -PI / 2; contacto.position.y = .003; giro.add(contacto);

  // tapas: caja con la cubierta fuera y la guarda granate dentro
  const cajaTapa = (fuera, dentro) => { const m = new T.Mesh(new T.BoxGeometry(W, H, TB), [mNegro, mNegro, mNegro, mNegro, fuera, dentro]); m.castShadow = m.receiveShadow = true; return m; };
  const detras = cajaTapa(mGuarda, mContra); detras.position.set(W / 2, H / 2, -TP / 2 - TB / 2); libro.add(detras);
  const eje = new T.Group(); libro.add(eje); // lo que gira al abrir: portada y media obra
  const delante = cajaTapa(mTapa, mGuarda); delante.position.set(W / 2, H / 2, TP / 2 + TB / 2); eje.add(delante);
  const NL = 25, lomo = new Lamina(NL, 0, H, mLomo); libro.add(lomo.malla);
  const y0 = 3.5 * MM, y1 = y0 + HP, N = 40;
  const lado = (padre, mPag, inv) => { const o = { pag: new Lamina(N, y0, y1, mPag, false, inv), can: new Lamina(8, y0, y1, mCanto), alt: new Corte(N, y1, true, mCanto), baj: new Corte(N, y0, false, mCanto) }; for (const k in o) padre.add(o[k].malla); for (const k of ['alt', 'baj']) o[k].malla.material = mCanto.clone(); for (const k of ['alt', 'baj']) o[k].malla.material.side = T.DoubleSide; return o; };
  const der = lado(libro, mDer), izq = lado(eje, mIzq, true);
  const hojaA = new Lamina(N, y0, y1, mHojaA, true), hojaB = new Lamina(N, y0, y1, mHojaB, true); libro.add(hojaA.malla, hojaB.malla);

  const est = { abre: 0, hoja: 0 }, meta = { abre: 0, hoja: 0 };
  // superficie de la página derecha: baja hacia el pliegue cuando el libro está abierto
  const curva = (o, signo) => { const c = [], h = TP / 2, hueco = o * h * .62; let x = 0, z0 = null, s = 0; for (let i = 0; i < N; i++) { const t = i / (N - 1), sx = WP * t * t * .35 + WP * t * .65, zz = -hueco * Math.exp(-sx / (.17 * W)) + o * .012 * Math.sin(PI * Math.min(1, sx / WP)); c.push([sx, zz * signo]); } return c; };
  function forma() {
    const o = suave(fija(est.abre, 0, 1)), ang = -o * PI; eje.rotation.y = ang;
    const h = TP / 2, sesgo = o * 7 * MM; // al abrir, el corte delantero se inclina
    const pon = (l, sg) => { const s = curva(o, 1).map(([x, z]) => [x, sg * z * 1]); const fondo = s.map(([x]) => [x * (1 - o * .03) + o * .004, -sg * h * .995]);
      const arr = s.map(([x, z]) => [x, z]); l.pag.poner(arr, t => { const i = Math.round(t * (N - 1)), u = arr[i][0] / WP; return sg > 0 ? u : 1 - u; });
      const a = arr[N - 1], b = [fondo[N - 1][0] - sesgo * 0, fondo[N - 1][1]]; l.can.poner(Array.from({ length: 8 }, (_, i) => [mez(a[0], b[0], i / 7) + Math.sin(i / 7 * PI) * -.012 * (1 - o), mez(a[1], b[1], i / 7)]), t => t);
      l.alt.poner(arr, fondo); l.baj.poner(arr, fondo); };
    pon(der, 1); pon(izq, -1);
    // lomo: arco entre los dos cartones; cerrado es casi plano y abierto queda detrás
    const ca = Math.cos(ang), sa = Math.sin(ang), zf = h + TB, P1 = [zf * sa, zf * ca], P0 = [0, -h - TB]; const pts = [];
    for (let i = 0; i < NL; i++) { const t = i / (NL - 1), c = Math.sin(PI * t), b = mez(5.5 * MM, 15 * MM, o); pts.push([mez(P0[0], P1[0], t) - c * b * (1 - o * .75), mez(P0[1], P1[1], t) - c * b * o]); }
    lomo.poner(pts, t => t);
    // hoja que pasa
    const v = est.abre > .9 && est.hoja < .999; if (paginas?.t) { const m = paginas.t[est.hoja >= .999 ? 2 : 0]; if (mIzq.map !== m) { mIzq.map = m; mIzq.needsUpdate = true; } } hojaA.malla.visible = hojaB.malla.visible = v && est.hoja > .002;
    if (hojaA.malla.visible) { const f = est.hoja, R0 = curva(o, 1), al = i => { const a = R0[Math.max(0, i - 1)], b = R0[Math.min(N - 1, i + 1)]; return Math.atan2(b[1] - a[1], b[0] - a[0]); }; const p = []; let x = 0, z = R0[0][1] + .002; const cu = Math.sin(PI * f);
      for (let i = 0; i < N; i++) { let a; const ds = i ? Math.hypot(R0[i][0] - R0[i - 1][0], R0[i][1] - R0[i - 1][1]) : 0, t = i / (N - 1); a = mez(al(i), PI - al(i), suave(fija(f * 1.25 - (1 - f) * t * .25, 0, 1))) - cu * .5 * (t - .4); a = fija(a, al(i), PI - al(i)); x += Math.cos(a) * ds; z += Math.sin(a) * ds; p.push([x, z + .003]); }
      hojaA.poner(p, t => { const i = Math.round(t * (N - 1)); return R0[i][0] / WP; }); hojaB.poner(p, t => { const i = Math.round(t * (N - 1)); return 1 - R0[i][0] / WP; }); }
    libro.position.x = -W / 2 * (1 - o); contacto.scale.set(mez(2.2, 4.4, o), mez(1.25, 1.3, o), 1);
  }

  let an = 1, al = 1;
  function encuadra() { const o = suave(est.abre), t = Math.tan(cam.fov * PI / 360), alto = mez(2.86, 2.8, o), ancho = mez(2.15, 3.75, o), d = Math.max(alto / 2 / t, ancho / 2 / t / cam.aspect) * (1 + .3 * Math.sin(PI * est.abre)), inc = mez(.17, .3, o); cam.position.set(0, 1.2 + Math.sin(inc) * d, Math.cos(inc) * d); cam.lookAt(0, mez(1.17, 1.14, o), 0); cam.updateProjectionMatrix(); }
  function mide() { const r = caja.getBoundingClientRect(); an = Math.max(1, r.width); al = Math.max(1, r.height); R.setSize(an, al, false); cam.aspect = an / al; encuadra(); }

  let yaw = -.5, vel = 0, toca = false, ult = -1e9, ver = true, raf = 0, antes = 0, listo = false, abriendo = false;
  const norma = a => { a %= 2 * PI; return a > PI ? a - 2 * PI : a < -PI ? a + 2 * PI : a; };
  const pide = () => { if (!raf && ver && listo) raf = requestAnimationFrame(paso); };
  function paso(t) {
    raf = 0; const real = Math.min(.5, (t - antes) / 1000 || .016), dt = Math.min(.05, real); antes = t; let mov = false;
    for (const [k, v] of [['abre', 1.15], ['hoja', .95]]) { const d = meta[k] - est[k]; if (Math.abs(d) > .0005) { est[k] += Math.sign(d) * Math.min(Math.abs(d), v * dt); mov = true; } }
    if (mov) { forma(); encuadra(); }
    if (!toca) {
      if (Math.abs(vel) > .003) { yaw += vel * dt; vel *= Math.exp(-4 * real); mov = true; }
      const libre = t - ult > 3000;
      if (meta.abre) { const n = norma(yaw), ob = quieto || !libre && !abriendo ? null : Math.sin(t / 2700) * .1; if (abriendo || libre) { yaw = n + ((ob ?? 0) - n) * Math.min(1, dt * 3.2); mov = true; if (Math.abs(n) < .08) abriendo = false; } yaw = fija(norma(yaw), abriendo ? -PI : -.75, abriendo ? PI : .75); }
      else if (libre && !quieto) { yaw += dt * .38; mov = true; } // da la vuelta entera en unos 16 segundos
    }
    giro.rotation.y = yaw; R.render(esc, cam); if (mov || toca || !quieto) pide();
  }
  let xa = 0, x0 = 0, y00 = 0, ta = 0, id = null, rec = 0;
  lienzo.addEventListener('pointerdown', e => { if (e.button) return; id = e.pointerId; toca = true; abriendo = false; xa = x0 = e.clientX; y00 = e.clientY; ta = e.timeStamp; rec = 0; vel = 0; ult = performance.now(); try { lienzo.setPointerCapture(id); } catch {} pide(); });
  lienzo.addEventListener('pointermove', e => { if (!toca || e.pointerId !== id) return; const dx = e.clientX - xa; xa = e.clientX; rec += Math.abs(dx); const g = dx * 3 / Math.min(an, 620); yaw += g; if (meta.abre) yaw = fija(norma(yaw), -.75, .75); vel = fija(g / (Math.max(8, e.timeStamp - ta) / 1000), -5, 5) * .5; ta = e.timeStamp; ult = performance.now(); pide(); });
  const suelta = e => { if (!toca || e.pointerId !== id) return; toca = false; ult = performance.now(); if (e.type === 'pointerup' && rec < 6 && Math.abs(e.clientY - y00) < 8) { vel = 0; api.siguiente(); } pide(); };
  lienzo.addEventListener('pointerup', suelta); lienzo.addEventListener('pointercancel', suelta);

  let paginas = null; const visteP = () => paginas ||= Promise.all(['p1', 'p2', 'p3', 'p4'].map(k => tex(k + '.webp'))).then(([a, b, c, d]) => { mIzq.map = a; mHojaA.map = b; mHojaB.map = c; mDer.map = b; paginas.t = [a, b, c, d]; for (const m of [mIzq, mDer, mHojaA, mHojaB]) m.needsUpdate = true; pide(); });
  const pon = (a, h) => { meta.abre = a; meta.hoja = h; if (quieto) { est.abre = a; est.hoja = h; yaw = a ? 0 : -.5; forma(); encuadra(); } };
  const api = {
    get estado() { return !meta.abre ? 'cerrado' : meta.hoja ? 'pasado' : 'abierto'; },
    async siguiente() { const e = api.estado; if (e === 'pasado') return api.cerrar(); await visteP(); if (e === 'cerrado') { mDer.map = paginas.t[1]; pon(1, 0); yaw = norma(yaw); abriendo = !quieto; } else { mDer.map = paginas.t[3]; pon(1, 1); } mDer.needsUpdate = true; ult = performance.now(); vel = 0; alCambiar(api.estado); pide(); },
    cerrar() { pon(0, 0); ult = performance.now() - 1800; alCambiar('cerrado'); if (paginas?.t) { mDer.map = paginas.t[1]; } pide(); },
    pausa(p) { ver = !p; if (ver) { antes = performance.now(); pide(); } else { cancelAnimationFrame(raf); raf = 0; } },
    async fijar(o) { if (o.abre) { await visteP(); if (o.hoja) { mDer.map = paginas.t[3]; mDer.needsUpdate = true; } } Object.assign(est, { abre: 0, hoja: 0 }, o); meta.abre = est.abre; meta.hoja = est.hoja; yaw = o.yaw ?? yaw; ult = performance.now() + 1e9; forma(); encuadra(); giro.rotation.y = yaw; R.render(esc, cam); },
    foto() { R.render(esc, cam); return lienzo.toDataURL('image/png'); }, precarga: visteP,
  };
  api.listo = Promise.all(['tapa', 'contra', 'lomo'].map(k => tex(k + '.webp'))).then(([a, b, c]) => { mTapa.map = a; mContra.map = b; mLomo.map = c; for (const m of [mTapa, mContra, mLomo]) m.needsUpdate = true; forma(); mide(); listo = true; new ResizeObserver(() => { mide(); giro.rotation.y = yaw; R.render(esc, cam); }).observe(caja); antes = performance.now(); pide(); return api; });
  return api;
}
