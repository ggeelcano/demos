// Libro en rústica con solapas, construido sobre la sobrecubierta real (contra + lomo + portada + solapa).
import * as T from './vendor/three.module.min.js';

const MM = 0.01;                    // 1 unidad = 100 mm
const GROSOR = 0.34 * MM;           // cartulina
const R_LOMO = 0.9 * MM;            // canto redondeado del lomo
const R_PLIEGUE = 0.42 * MM;        // doblez de la solapa
const PI = Math.PI;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const suave = t => t * t * (3 - 2 * t);
const escalon = (a, b, v) => suave(clamp((v - a) / (b - a), 0, 1));

/* ---------- tira de cartulina: un perfil en planta (x,z) levantado en altura ---------- */
class Tira {
  constructor(n, H, matCara, matDorso, matCanto) {
    this.n = n; this.H = H;
    const g = this.geo = new T.BufferGeometry();
    // cara (2n) + dorso (2n) + canto superior (2n) + canto inferior (2n) + canto final (4)
    const nv = n * 8 + 4;
    this.pos = new Float32Array(nv * 3); this.nor = new Float32Array(nv * 3); this.uv = new Float32Array(nv * 2);
    const idx = []; const quad = (a, b, c, d) => idx.push(a, b, c, a, c, d);
    const o1 = 0, o2 = 2 * n, o3 = 4 * n, o4 = 6 * n, o5 = 8 * n;
    for (let i = 0; i < n - 1; i++) quad(o1 + i * 2, o1 + i * 2 + 2, o1 + i * 2 + 3, o1 + i * 2 + 1);
    const c1 = idx.length;
    for (let i = 0; i < n - 1; i++) quad(o2 + i * 2, o2 + i * 2 + 1, o2 + i * 2 + 3, o2 + i * 2 + 2);
    const c2 = idx.length;
    for (let i = 0; i < n - 1; i++) quad(o3 + i * 2, o3 + i * 2 + 2, o3 + i * 2 + 3, o3 + i * 2 + 1);
    for (let i = 0; i < n - 1; i++) quad(o4 + i * 2, o4 + i * 2 + 1, o4 + i * 2 + 3, o4 + i * 2 + 2);
    quad(o5, o5 + 1, o5 + 2, o5 + 3);
    g.setIndex(idx);
    g.setAttribute('position', new T.BufferAttribute(this.pos, 3).setUsage(T.DynamicDrawUsage));
    g.setAttribute('normal', new T.BufferAttribute(this.nor, 3).setUsage(T.DynamicDrawUsage));
    g.setAttribute('uv', new T.BufferAttribute(this.uv, 2));
    g.addGroup(0, c1, 0); g.addGroup(c1, c2 - c1, 1); g.addGroup(c2, idx.length - c2, 2);
    this.malla = new T.Mesh(g, [matCara, matDorso, matCanto]);
    this.malla.castShadow = this.malla.receiveShadow = true;
    this.malla.frustumCulled = false;
  }
  // pts: [{x,z,a,u,ud}]  a = dirección de avance; normal hacia fuera = a + 90 grados
  poner(pts, t) {
    const { n, H, pos: P, nor: N, uv: U } = this;
    const v = (i, x, y, z, nx, ny, nz, u, w) => { P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; N[i * 3] = nx; N[i * 3 + 1] = ny; N[i * 3 + 2] = nz; U[i * 2] = u; U[i * 2 + 1] = w; };
    for (let i = 0; i < n; i++) {
      const p = pts[i], nx = -Math.sin(p.a), nz = Math.cos(p.a), ga = p.a + (p.g || 0), gx = -Math.sin(ga), gz = Math.cos(ga);
      const xi = p.x - nx * t, zi = p.z - nz * t;
      v(i * 2, p.x, 0, p.z, gx, 0, gz, p.u, 0); v(i * 2 + 1, p.x, H, p.z, gx, 0, gz, p.u, 1);
      v(2 * n + i * 2, xi, 0, zi, -nx, 0, -nz, p.ud, 0); v(2 * n + i * 2 + 1, xi, H, zi, -nx, 0, -nz, p.ud, 1);
      v(4 * n + i * 2, p.x, H, p.z, 0, 1, 0, 0, 0); v(4 * n + i * 2 + 1, xi, H, zi, 0, 1, 0, 0, 1);
      v(6 * n + i * 2, p.x, 0, p.z, 0, -1, 0, 0, 0); v(6 * n + i * 2 + 1, xi, 0, zi, 0, -1, 0, 0, 1);
    }
    const p = pts[n - 1], nx = -Math.sin(p.a), nz = Math.cos(p.a), tx = Math.cos(p.a), tz = Math.sin(p.a), o = 8 * n;
    v(o, p.x, 0, p.z, tx, 0, tz, 0, 0); v(o + 1, p.x - nx * t, 0, p.z - nz * t, tx, 0, tz, 0, 0);
    v(o + 2, p.x - nx * t, H, p.z - nz * t, tx, 0, tz, 0, 0); v(o + 3, p.x, H, p.z, tx, 0, tz, 0, 0);
    for (const k of ['position', 'normal', 'uv']) this.geo.attributes[k].needsUpdate = true;
  }
  soltar() { this.geo.dispose(); }
}

/* ---------- texturas generadas: canto de las páginas ---------- */
function texturaCanto() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 64; const x = c.getContext('2d');
  x.fillStyle = '#f1ece1'; x.fillRect(0, 0, 512, 64);
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 512; i++) {
    const k = r(), l = k < .16 ? 182 + r() * 26 : 226 + r() * 26;
    x.fillStyle = `rgb(${l | 0},${(l * .972) | 0},${(l * .915) | 0})`; x.fillRect(i, 0, 1, 64);
  }
  x.globalAlpha = .05; for (let j = 0; j < 64; j++) { x.fillStyle = r() < .5 ? '#000' : '#fff'; x.fillRect(0, j, 512, 1); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; return t;
}
function texturaPapel() { // grano muy leve para la cartulina y la página
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const d = x.createImageData(128, 128);
  let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < d.data.length; i += 4) { const v = 118 + r() * 20; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  x.putImageData(d, 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; return t;
}
function texturaSombra() { // sombra de contacto: rectángulo difuminado
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d');
  x.filter = 'blur(20px)'; x.fillStyle = '#000'; x.fillRect(72, 92, 368, 72); x.filter = 'blur(7px)'; x.globalAlpha = .75; x.fillRect(76, 108, 360, 40);
  return new T.CanvasTexture(c);
}

/* ---------- estudio: paneles de luz para los reflejos ---------- */
function estudio(renderer) {
  const s = new T.Scene(); s.background = new T.Color(0x8d8a86);
  const panel = (w, h, x, y, z, i, col = 0xffffff) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(col).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  panel(5, 7, -6, 3.5, 5, 5.2, 0xfff7ec); panel(3, 7, 7, 2.5, 3, 2.6, 0xf1f5ff); panel(9, 5, 0, 8, 0, 3.4); panel(4, 6, 2, 3, -8, 1.8); panel(30, 30, 0, -7, 0, .55);
  const g = new T.PMREMGenerator(renderer); const e = g.fromScene(s, .035).texture; g.dispose(); return e;
}

export function hayWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2')); } catch { return false; }
}

export function crearLibro(lienzo, { datos, base, inicial, alCambiar = () => {}, alMover = () => {}, quieto = false }) {
  const movil = matchMedia('(max-width: 760px)').matches;
  const renderer = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, movil ? 1.5 : 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.toneMapping = T.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
  const aniso = renderer.capabilities.getMaxAnisotropy();

  const esc = new T.Scene(); esc.environment = estudio(renderer); esc.environmentIntensity = .62;
  const cam = new T.PerspectiveCamera(22, 1, 1, 30);

  // luz principal: varias luces muy juntas hacen de ventana grande y la sombra se difumina con la distancia
  const focos = movil ? [[0, 0], [.62, .2], [-.5, .5], [.1, -.62]] : [[0, 0], [.72, .1], [.22, .68], [-.58, .42], [-.58, -.42], [.22, -.68], [.42, .42]];
  for (const [a, b] of focos) {
    const sol = new T.DirectionalLight(0xfff8ee, 2.0 / focos.length); sol.position.set(-2.9 + a * .95, 5.6 + b * .5, 4.9 + b * .8 - a * .4); sol.castShadow = true;
    sol.shadow.mapSize.set(1024, 1024); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.008;
    Object.assign(sol.shadow.camera, { left: -3.4, right: 3.4, top: 3.2, bottom: -3.2, near: 1, far: 16 }); sol.target.position.set(.4, .7, -.4); esc.add(sol, sol.target);
  }
  const relleno = new T.HemisphereLight(0xffffff, 0xf8b045, .55); esc.add(relleno);

  const mSuelo = new T.ShadowMaterial({ color: 0x1b0f05, opacity: .36 });
  // la sombra se promedia entre luces (penumbra) y se apaga con la distancia
  mSuelo.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec2 vSu;\nvoid main() {\n vSu = position.xy;');
    const mascara = T.ShaderChunk.shadowmask_pars_fragment.replace('float shadow = 1.0;', 'float shadow = 0.0;').replace('shadow *= receiveShadow ? getShadow( directionalShadowMap', 'shadow += receiveShadow ? getShadow( directionalShadowMap').replace('return shadow;', 'return shadow / float( NUM_DIR_LIGHT_SHADOWS );');
    s.fragmentShader = 'varying vec2 vSu;\n' + s.fragmentShader.replace('#include <shadowmask_pars_fragment>', mascara).replace('( 1.0 - getShadowMask() )', 'pow( 1.0 - getShadowMask(), 1.15 ) * ( 1.0 - smoothstep( .35, 2.5, length( vSu - vec2( .1, .1 ) ) ) )');
  };
  const suelo = new T.Mesh(new T.PlaneGeometry(14, 14), mSuelo); suelo.rotation.x = -PI / 2; suelo.receiveShadow = true; esc.add(suelo);

  const grano = texturaPapel(), canto = texturaCanto(); canto.anisotropy = aniso;
  const mTapa = new T.MeshPhysicalMaterial({ roughness: .5, metalness: 0, clearcoat: .32, clearcoatRoughness: .36, bumpMap: grano, bumpScale: .12 });
  const mDorso = new T.MeshStandardMaterial({ color: 0xf6f3ec, roughness: .93 });
  const mCantoTapa = new T.MeshStandardMaterial({ color: 0xe9e3d6, roughness: .95 });
  const papel = 0xfffdf8;
  const mPag = () => new T.MeshStandardMaterial({ color: papel, roughness: .95 });
  const mHojaA = mPag(), mHojaB = mPag(), mPag2 = mPag();
  const mCanto = new T.MeshStandardMaterial({ map: canto, roughness: .96, bumpMap: canto, bumpScale: .5 });
  const mCantoAlto = mCanto.clone(); // cabeza y pie: las líneas van a lo largo

  const giro = new T.Group(); esc.add(giro);           // gira sobre la vertical
  const libro = new T.Group(); giro.add(libro);         // se descentra para que gire por el medio
  const contacto = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: texturaSombra(), transparent: true, opacity: .55, depthWrite: false })); contacto.rotation.x = -PI / 2; contacto.position.y = .002; giro.add(contacto);

  let d, tapa, hoja, bloque, pts = [], ptsH = [];
  const NB = 4, NC = 8, NF = 46, ND = 9, NS = 18, NT = NB + NC + NC + NF + ND + NS, NH = 40;
  for (let i = 0; i < NT; i++) pts.push({ x: 0, z: 0, a: 0, u: 0, ud: 0 }); for (let i = 0; i < NH; i++) ptsH.push({ x: 0, z: 0, a: 0, u: 0, ud: 0 });

  function montar(k) {
    d = datos[k]; const W = d.W * MM, H = d.H * MM, E = d.T * MM;
    for (const t of [tapa, hoja]) if (t) { libro.remove(t.malla); t.soltar(); }
    if (bloque) { libro.remove(bloque); bloque.geometry.dispose(); }
    tapa = new Tira(NT, H, mTapa, mDorso, mCantoTapa); hoja = new Tira(NH, H - .2 * MM, mHojaA, mHojaB, mCantoTapa);
    hoja.malla.position.y = .1 * MM;
    const fondo = E - 1.75 * MM, g = new T.BoxGeometry(W - .6 * MM, H - .3 * MM, fondo);
    // +x corte delantero, -x lomo, +y cabeza, -y pie, +z primera página, -z última
    const uv = g.attributes.uv; const k2 = 1.0;
    for (let i = 0; i < 4; i++) { const u = uv.getX(i), v = uv.getY(i); uv.setXY(i, u * k2, v * 6); }
    for (const c of [2, 3]) for (let i = 0; i < 4; i++) { const j = c * 4 + i, u = uv.getX(j), v = uv.getY(j); uv.setXY(j, v * k2, u * 5); }
    bloque = new T.Mesh(g, [mCanto, mCanto, mCantoAlto, mCantoAlto, mPag2, mDorso]); bloque.castShadow = bloque.receiveShadow = true;
    bloque.position.set((W - .6 * MM) / 2 + .3 * MM, H / 2, (-E / 2 + .45 * MM) + fondo / 2);
    libro.add(tapa.malla, hoja.malla, bloque); d.zPag = -E / 2 + .45 * MM + fondo;
    contacto.scale.set(W * 1.42, E * 6.2, 1);
    perfil();
  }

  // estado animable
  const est = { abre: 0, hoja: 0, zoom: 0 }; let meta = { abre: 0, hoja: 0 };
  function perfil() {
    const W = d.W * MM, E = d.T * MM, Z = E / 2, [ub, us, uf, u1] = d.u; let i = 0;
    const p = (x, z, a, u) => { const q = pts[i++]; q.x = x; q.z = z; q.a = a; q.u = u; q.ud = u; };
    for (let k = 0; k < NB; k++) { const t = k / (NB - 1); p(W - t * (W - R_LOMO), -Z, PI, ub + (us - ub) * t); }
    for (let k = 0; k < NC; k++) { const t = (k + 1) / NC, a = PI - t * PI / 2; p(R_LOMO - Math.sin(t * PI / 2) * R_LOMO, -Z + R_LOMO - Math.cos(t * PI / 2) * R_LOMO, a, us + (uf - us) * .03 * t); }
    for (let k = 0; k < NC; k++) { const t = k / (NC - 1), a = PI / 2 - t * PI / 2; p(R_LOMO - Math.cos(t * PI / 2) * R_LOMO, Z - R_LOMO + Math.sin(t * PI / 2) * R_LOMO, a, us + (uf - us) * (.97 + .03 * t)); }
    // portada: avanza integrando el ángulo; el doblez está a 6 mm del lomo
    const A = est.abre * 2.96, comba = est.abre * .16 * (1 - est.abre * .3) + .012; let x = R_LOMO, z = Z, L = W - R_LOMO - R_PLIEGUE, sAnt = 0;
    const ang = s => { const m = s / MM; return A * escalon(3.6, 8.6, m) - comba * escalon(8, d.W, m) * (est.abre > .02 ? 1 : .6) + (m > 5.2 && m < 6.8 ? 0 : 0); };
    for (let k = 1; k <= NF; k++) {
      const t = k / NF, s = L * (t < .4 ? t * .25 : .1 + (t - .4) * 1.5); // más puntos junto al lomo
      const sub = 4; for (let q = 1; q <= sub; q++) { const s0 = sAnt + (s - sAnt) * (q - .5) / sub, ds = (s - sAnt) / sub, a = ang(s0); x += Math.cos(a) * ds; z += Math.sin(a) * ds; }
      sAnt = s; const gr = (s / MM - 5.8) / .75; p(x, z, ang(s), uf + (u1 - uf) * (s / L)); pts[i - 1].g = -.5 * gr * Math.exp(-gr * gr) * (1 - est.abre); // hendido de la portada
    }
    let a = ang(L); const solto = .012 + est.abre * .085, giroP = PI - solto; // la solapa se separa un poco al abrir
    for (let k = 1; k <= ND; k++) { const am = a - giroP * (k - .5) / ND; const ds = giroP * R_PLIEGUE / ND; x += Math.cos(am) * ds; z += Math.sin(am) * ds; p(x, z, a - giroP * k / ND, u1); }
    a -= giroP; const LS = (1 - u1) / (u1 - uf) * W * .985;
    for (let k = 1; k <= NS; k++) { const ds = LS / NS, am = a + solto * 1.5 * (k / NS); x += Math.cos(am) * ds; z += Math.sin(am) * ds; p(x, z, am, u1 + (1 - u1) * (k / NS) * .985); }
    tapa.poner(pts, GROSOR);

    // primera hoja
    const h = est.hoja, Ah = est.abre * .05 + h * 2.3, pan = Math.sin(PI * clamp(h, 0, 1)); x = .5 * MM; z = d.zPag + .1 * MM; const LH = W - 1.4 * MM; let sa = 0;
    const angH = s => { const m = s / LH; return Ah * escalon(.012, .1, m) + h * h * .5 * escalon(.06, .62, m) - pan * .95 * escalon(.1, 1, m) + pan * .25 * escalon(.6, 1, m); };
    for (let k = 0; k < NH; k++) { const t = k / (NH - 1), s = LH * (t < .3 ? t * .5 : .15 + (t - .3) * 1.2143); const ds = s - sa; if (ds > 0) { const aa = angH(sa + ds / 2); x += Math.cos(aa) * ds; z += Math.sin(aa) * ds; } sa = s; const q = ptsH[k]; q.x = x; q.z = z; q.a = angH(s); q.u = s / LH; q.ud = 1 - s / LH; }
    hoja.poner(ptsH, .12 * MM);
    // eje de giro: del centro del libro al lomo según se abre
    libro.position.x = -W / 2 * (1 - est.abre * .93); libro.position.z = est.abre * -.12;
    contacto.position.x = est.abre * W * .46; contacto.position.z = libro.position.z; contacto.material.opacity = .55 - est.abre * .12;
  }

  /* ---------- texturas ---------- */
  const carga = new T.TextureLoader(), memo = {};
  const tex = f => memo[f] ||= new Promise((ok, no) => carga.load(base + f, t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = aniso; t.generateMipmaps = true; ok(t); }, undefined, no));
  async function precargar(k, paginas) { const r = [tex(k + '.webp')]; if (paginas) for (let i = 0; i < datos[k].pag; i++) r.push(tex(`${k}-p${i}.webp`)); return Promise.all(r); }
  let actual = null;
  function vestir(k, t) { mTapa.map = t; mTapa.needsUpdate = true; for (const m of [mHojaA, mHojaB, mPag2]) { m.map = null; m.needsUpdate = true; } actual = k; montar(k); }
  async function vestirPaginas(k) { if (!datos[k].pag) return; const [, a, b, c] = await precargar(k, true); if (k !== actual) return; mHojaA.map = a; mHojaB.map = b; mPag2.map = c; for (const m of [mHojaA, mHojaB, mPag2]) m.needsUpdate = true; pintar(); }

  /* ---------- cámara ---------- */
  let an = 1, al = 1;
  function medir() { const r = lienzo.parentElement.getBoundingClientRect(); an = Math.max(1, r.width); al = Math.max(1, r.height); renderer.setSize(an, al, false); cam.aspect = an / al; encuadrar(); }
  function encuadrar() {
    const o = est.zoom, W = 1.5, alto = T.MathUtils.lerp(2.86, 2.72, o), ancho = T.MathUtils.lerp(2.05, 3.3, o);
    const t = Math.tan(cam.fov * PI / 360), dist = Math.max(alto / 2 / t, ancho / 2 / t / cam.aspect) * (1 + .34 * Math.sin(PI * clamp(est.abre, 0, 1)) + .16 * Math.sin(PI * clamp(est.hoja, 0, 1)));
    const inc = T.MathUtils.lerp(.2, .13, o), y = T.MathUtils.lerp(1.1, 1.12, o);
    cam.position.set(0, y + Math.sin(inc) * dist, Math.cos(inc) * dist); cam.lookAt(0, y, 0); cam.updateProjectionMatrix();
  }

  /* ---------- movimiento ---------- */
  let yaw = .5, vel = 0, cabeceo = 0, tocando = false, ultimo = -9e9, visible = true, vivo = true, anim = null, raf = 0, antes = 0, sucio = true;
  const norma = a => { a %= 2 * PI; return a > PI ? a - 2 * PI : a < -PI ? a + 2 * PI : a; };
  function pintar() { sucio = true; if (quieto) { giro.rotation.y = yaw; renderer.render(esc, cam); } pedir(); }
  function pedir() { if (!raf && vivo && visible) raf = requestAnimationFrame(paso); }
  function paso(t) {
    raf = 0; const dt = Math.min(.05, (t - antes) / 1000 || .016); antes = t; let sigue = false;
    if (anim) { anim(t); sigue = true; }
    for (const [k, v] of [['abre', 5.2], ['hoja', 4.2]]) if (Math.abs(meta[k] - est[k]) > .0004) { est[k] = acerca(est[k], meta[k], v * dt); perfil(); encuadrar(); sigue = true; }
    const mz = meta.abre; if (Math.abs(mz - est.zoom) > .0005) { est.zoom += (mz - est.zoom) * Math.min(1, dt * 3.4); encuadrar(); sigue = true; }
    if (!tocando && !anim) {
      if (Math.abs(vel) > .002) { yaw += vel * dt; vel *= Math.exp(-3.2 * dt); sigue = true; }
      const libre = t - ultimo > 3000;
      if (meta.abre > .5) { // abierto: se queda de frente con un vaivén leve
        if (libre) { const obj = quieto ? -.06 : -.06 + Math.sin(t / 2600) * .16; const dif = norma(obj - yaw); yaw += dif * Math.min(1, dt * 1.6); sigue ||= !quieto || Math.abs(dif) > .002; }
      } else if (libre && !quieto) { const f = norma(yaw - .32); yaw += dt * (.2 + .5 * (1 - Math.exp(-(f * f) / .55))); sigue = true; }
      cabeceo += (0 - cabeceo) * Math.min(1, dt * 2);
    }
    giro.rotation.y = yaw; giro.rotation.x = 0; libro.rotation.x = 0;
    if (sigue || sucio || tocando) { renderer.render(esc, cam); alMover(yaw); sucio = false; }
    if (sigue || tocando || (!quieto && visible)) pedir();
  }
  const acerca = (v, m, k) => { const dif = m - v; const p = Math.sign(dif) * Math.min(Math.abs(dif), Math.max(Math.abs(dif) * k * .62, k * .035)); return v + p; };

  /* ---------- gestos ---------- */
  let x0 = 0, y0 = 0, xa = 0, ta = 0, movido = 0, idp = null;
  const abajo = e => { if (e.button) return; idp = e.pointerId; tocando = true; x0 = xa = e.clientX; y0 = e.clientY; ta = e.timeStamp; movido = 0; vel = 0; ultimo = performance.now(); try { lienzo.setPointerCapture(idp); } catch {} pedir(); };
  const mueve = e => { if (!tocando || e.pointerId !== idp) return; const dx = e.clientX - xa; movido += Math.abs(dx) + Math.abs(e.clientY - y0) * .0; xa = e.clientX; const g = dx * 2.6 / Math.min(an, 620); yaw += g; const dt = Math.max(8, e.timeStamp - ta) / 1000; vel = clamp(g / dt, -6, 6) * .5; ta = e.timeStamp; ultimo = performance.now(); };
  const arriba = e => { if (!tocando || e.pointerId !== idp) return; tocando = false; ultimo = performance.now(); if (e.type === 'pointerup' && movido < 6 && Math.abs(e.clientY - y0) < 8) { vel = 0; api.siguiente(); } pedir(); };
  lienzo.addEventListener('pointerdown', abajo); lienzo.addEventListener('pointermove', mueve); lienzo.addEventListener('pointerup', arriba); lienzo.addEventListener('pointercancel', arriba);
  lienzo.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { yaw += e.key === 'ArrowLeft' ? -.25 : .25; ultimo = performance.now(); e.preventDefault(); pintar(); } if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); api.siguiente(); } });

  function girarA(obj, ms, alMedio) {
    return new Promise(ok => {
      const y1 = yaw, dif = obj - y1; let t0 = 0, hecho = !alMedio;
      anim = t => { t0 ||= t; const k = clamp((t - t0) / ms, 0, 1), e = suave(k); yaw = y1 + dif * e; if (!hecho && k >= .5) { hecho = true; alMedio(); } if (k >= 1) { anim = null; ultimo = performance.now() - 1500; ok(); } };
      pedir();
    });
  }
  const api = {
    get estado() { return meta.abre < .5 ? 'cerrado' : meta.hoja < .5 ? 'abierto' : 'pasado'; },
    get tienePaginas() { return !!datos[actual]?.pag; },
    siguiente() { const e = api.estado; if (e === 'cerrado') api.abrir(); else if (e === 'abierto' && api.tienePaginas) api.pasar(); else api.cerrar(); },
    abrir() { meta.abre = 1; meta.hoja = 0; vestirPaginas(actual); ultimo = performance.now(); const b = yaw - norma(yaw); if (quieto) { yaw = -.06; est.abre = 1; est.zoom = 1; est.hoja = 0; perfil(); encuadrar(); pintar(); } else girarA(b + -.06 + (norma(yaw) > 1.9 ? 2 * PI : 0), 900); alCambiar(api.estado); pedir(); },
    pasar() { meta.hoja = 1; ultimo = performance.now(); if (quieto) { est.hoja = 1; perfil(); pintar(); } alCambiar(api.estado); pedir(); },
    cerrar() { meta.abre = 0; meta.hoja = 0; ultimo = performance.now() - 2000; if (quieto) { est.abre = est.hoja = est.zoom = 0; yaw = .45; perfil(); encuadrar(); pintar(); } alCambiar(api.estado); pedir(); },
    async cambiar(k, fondo) {
      if (k === actual) return; const t = await tex(k + '.webp');
      if (meta.abre) { meta.abre = meta.hoja = 0; alCambiar('cerrado'); }
      const poner = () => { est.abre = est.hoja = 0; vestir(k, t[0] || t); if (fondo) relleno.groundColor.set(fondo); };
      if (quieto) { poner(); pintar(); return; }
      // da media vuelta y el cambio ocurre cuando las tapas quedan de canto
      const n = norma(yaw), b = yaw - n; let obj = b + .5; if (obj < yaw + 1.6) obj += 2 * PI;
      const canto = b + (n < PI / 2 ? PI / 2 : PI / 2 + 2 * PI);
      vel = 0; await girarA(b + (n < -PI / 2 ? -PI / 2 : n < PI / 2 - .1 ? PI / 2 : 3 * PI / 2), 420); poner(); await girarA(yaw - norma(yaw) + .42 + (norma(yaw) > .42 ? 2 * PI : 0), 1050);
    },
    pausa(v) { visible = !v; if (visible) { antes = performance.now(); pedir(); } else { cancelAnimationFrame(raf); raf = 0; } },
    precargar, fijar(o) { Object.assign(est, o); if (o.yaw != null) yaw = o.yaw; meta = { abre: est.abre, hoja: est.hoja }; est.zoom = est.abre; perfil(); encuadrar(); ultimo = performance.now() + 1e9; renderer.render(esc, cam); pintar(); },
    foto() { renderer.render(esc, cam); return lienzo.toDataURL('image/webp', .92); }, paginas: k => vestirPaginas(k),
    fin() { vivo = false; cancelAnimationFrame(raf); renderer.dispose(); },
  };
  api.listo = tex(inicial + '.webp').then(t => { vestir(inicial, t); medir(); new ResizeObserver(() => { medir(); giro.rotation.y = yaw; renderer.render(esc, cam); }).observe(lienzo.parentElement); antes = performance.now(); pintar(); return api; });
  return api;
}
