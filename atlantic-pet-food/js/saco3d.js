/* El saco de Atlantic Pet en 3D: frontal y trasera reales, fuelle a los lados y croquetas en el suelo.
   Uso: const s = await crearSaco(caja, { receta, lado }); s.receta('cat-kitten', '#8e3f93') */
import * as T from './vendor/three.module.min.js';

const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const AN = 1, AL = 1.845, FO = .4;                       // ancho, alto y fondo del saco
const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mezcla = (a, b, t) => a + (b - a) * t;

// ruido suave para las arrugas
const azar = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const RT = Array.from({ length: 4096 }, azar);
const ruido = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), f = x - X, g = y - Y, h = (i, j) => RT[(((i * 73 + j * 1259) % 4096) + 4096) % 4096], u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return mezcla(mezcla(h(X, Y), h(X + 1, Y), u), mezcla(h(X, Y + 1), h(X + 1, Y + 1), u), v) - .5; };

// perfil del saco: v = 0 abajo, 1 arriba
const fondoEn = v => FO * mezcla(.03, 1, 1 - suave(.66, .925, v)) * mezcla(.93, 1, suave(0, .05, v));
const anchoEn = v => AN * mezcla(1, .965, suave(.72, .9, v)) * mezcla(.985, 1, suave(0, .03, v));
const yEn = v => v * AL;

function cara(signo) {
  const NU = 44, NV = 76, pos = [], uv = [], idx = [];
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
    const u = i / NU, v = j / NV, d = fondoEn(v), w = anchoEn(v), c = 2 * u - 1;
    const lleno = suave(0, .12, v) * (1 - suave(.7, .93, v));
    const panza = .072 * lleno * (1 - Math.pow(Math.abs(c), 2.6)) + .012 * (1 - c * c) * suave(.9, 1, v) * 0;
    const canto = -.02 * Math.pow(Math.abs(c), 14) * suave(0, .1, v) * (1 - suave(.86, .95, v));
    const arr = ruido(u * 3.1 + (signo > 0 ? 0 : 9), v * 5.2) * .03 * lleno + ruido(u * 8 + 4, v * 9 + (signo > 0 ? 0 : 5)) * .009 * suave(.55, .8, v) * (1 - suave(.92, .97, v));
    // la costura horizontal de arriba y el pliegue de la base
    const pliegue = -.004 * Math.exp(-Math.pow((v - .915) / .014, 2)) * (1 - Math.pow(Math.abs(c), 8)) - .035 * Math.pow(1 - suave(0, .035, v), 2);
    const z = signo * (d / 2 + panza + canto + arr + pliegue) + ruido((signo > 0 ? u : 1 - u) * 5, 3.3) * .016 * suave(.9, 1, v);
    pos.push((u - .5) * w * signo, yEn(v) + (v > .98 ? ruido(u * 6, 1) * .012 : 0), z); uv.push(u, v);
  }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1; idx.push(a, b, d, a, d, c); }
  return malla(pos, uv, idx);
}
function fuelle(lado, frente, tras) {
  // une los dos cantos ya hechos y mete el pliegue hacia dentro cuando el saco se cierra
  const NV = 76, NU = 44, NS = 14, pos = [], uv = [], idx = [], A = frente.attributes.position, B = tras.attributes.position;
  for (let j = 0; j <= NV; j++) {
    const v = j / NV, ia = j * (NU + 1) + (lado > 0 ? NU : 0), ib = j * (NU + 1) + (lado > 0 ? 0 : NU);
    const d = Math.abs(A.getZ(ia) - B.getZ(ib)), mete = Math.sqrt(Math.max(0, FO * FO - d * d)) / 2 * .93 * suave(.45, .7, v);
    for (let i = 0; i <= NS; i++) {
      const s = i / NS, k = 1 - Math.abs(2 * s - 1), x = mezcla(A.getX(ia), B.getX(ib), s), z = mezcla(A.getZ(ia), B.getZ(ib), s);
      const infla = .022 * Math.sin(Math.PI * s) * suave(0, .1, v) * (1 - suave(.5, .7, v)) - .012 * Math.exp(-Math.pow((s - .5) / .05, 2)) * suave(.06, .3, v);
      pos.push(x + lado * (infla - mete * Math.pow(k, .92)), A.getY(ia), z); uv.push(lado > 0 ? s : 1 - s, v);
    }
  }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NS; i++) { const a = j * (NS + 1) + i, b = a + 1, c = a + NS + 1, d = c + 1; lado > 0 ? idx.push(a, b, d, a, d, c) : idx.push(a, d, b, a, c, d); }
  return malla(pos, uv, idx);
}
function malla(pos, uv, idx) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; }

// mapa de normales del plástico: arrugas finas, más marcadas en los cantos y arriba
function arrugas() {
  const N = 256, h = new Float32Array(N * N), im = new ImageData(N, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N, v = 1 - y / N, c = Math.abs(2 * u - 1), m = .35 + .9 * Math.pow(c, 4) + .8 * suave(.6, .85, v); h[y * N + x] = (ruido(u * 9 + v * 3, v * 14) * .6 + ruido(u * 22 - v * 9, v * 26) * .28 + ruido(u * 50, v * 60 + u * 20) * .1) * m; }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const g = (i, j) => h[Math.min(N - 1, Math.max(0, j)) * N + Math.min(N - 1, Math.max(0, i))], dx = (g(x + 1, y) - g(x - 1, y)) * 3.4, dy = (g(x, y + 1) - g(x, y - 1)) * 3.4, l = Math.hypot(dx, dy, 1), k = (y * N + x) * 4; im.data[k] = (-dx / l * .5 + .5) * 255; im.data[k + 1] = (dy / l * .5 + .5) * 255; im.data[k + 2] = (1 / l * .5 + .5) * 255; im.data[k + 3] = 255; }
  const c = Object.assign(document.createElement('canvas'), { width: N, height: N }); c.getContext('2d').putImageData(im, 0, 0); const t = new T.CanvasTexture(c); t.colorSpace = T.NoColorSpace; return t;
}
// luz de estudio: dos ventanas grandes y una tira, para los brillos del plástico
function estudio(ren) {
  const e = new T.Scene(), caja = new T.Mesh(new T.BoxGeometry(12, 9, 12), new T.MeshBasicMaterial({ color: 0x9aa0a4, side: T.BackSide })); caja.position.y = 3; e.add(caja);
  const panel = (w, h, x, y, z, i) => { const p = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(i, i, i), side: T.DoubleSide })); p.position.set(x, y, z); p.lookAt(0, 1, 0); e.add(p); };
  panel(2.2, 6, -5, 3, 2.6, 9); panel(1.2, 5, 5.4, 2.6, 1, 6); panel(6, 3, 0, 7.2, 0, 4); panel(3, 2, 1, 2, -5.6, 3);
  const pm = new T.PMREMGenerator(ren), t = pm.fromScene(e, .035).texture; pm.dispose(); return t;
}
// croqueta: pastilla redonda, abollada
function croquetaGeo() {
  const g = new T.SphereGeometry(1, 26, 18), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = 1 + ruido(x * 2.2 + 5, z * 2.2 + y) * .26 + ruido(x * 7, z * 7 + y * 6) * .17; p.setXYZ(i, x * r, Math.sign(y) * Math.pow(Math.abs(y), .72) * .5 * r, z * r); }
  g.computeVertexNormals(); return g;
}

export async function crearSaco(caja, op) {
  const lienzo = caja.querySelector('canvas'), ren = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' });
  ren.outputColorSpace = T.SRGBColorSpace; ren.toneMapping = T.NoToneMapping; ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFShadowMap;
  const esc = new T.Scene(), cam = new T.PerspectiveCamera(23, 1, .1, 40); esc.environment = estudio(ren); esc.environmentIntensity = .74;
  const sol = new T.DirectionalLight(0xffffff, 2.05); sol.position.set(-1.35, 5.6, 2.4); sol.castShadow = true; sol.shadow.mapSize.set(320, 320); Object.assign(sol.shadow.camera, { left: -2.6, right: 2.6, top: 2.8, bottom: -1.6, near: .5, far: 12 }); sol.shadow.radius = 3.2; sol.shadow.bias = -.0006; sol.shadow.normalBias = .02; esc.add(sol);
  esc.add(new T.HemisphereLight(0xffffff, 0xb9b4aa, .55));
  const suelo = new T.Mesh(new T.PlaneGeometry(14, 14), new T.ShadowMaterial({ opacity: .2 }));
  // la sombra se apaga al alejarse del saco
  suelo.material.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec2 vP; void main() { vP = position.xy;'); s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec2 vP; void main() {').replace('#include <tonemapping_fragment>', 'gl_FragColor.a *= 1.0 - smoothstep(.45, 1.25, length(vP * vec2(1.0, 1.15)));\n#include <tonemapping_fragment>'); }; suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true; esc.add(suelo);
  // sombra de contacto
  const cs = Object.assign(document.createElement('canvas'), { width: 256, height: 128 }), cx = cs.getContext('2d'); cx.filter = 'blur(9px)'; cx.fillStyle = 'rgba(0,0,0,.85)'; cx.fillRect(46, 40, 164, 48);
  const contacto = new T.Mesh(new T.PlaneGeometry(1.62, 1.07), new T.MeshBasicMaterial({ map: new T.CanvasTexture(cs), transparent: true, opacity: .62, depthWrite: false })); contacto.rotation.x = -Math.PI / 2; contacto.position.y = .002; esc.add(contacto);

  // ---------- el saco ----------
  const saco = new T.Group(), giro = new T.Group(); giro.add(saco); esc.add(giro);
  const gF = cara(1), gT = cara(-1), gD = fuelle(1, gF, gT), gI = fuelle(-1, gF, gT), nm = arrugas();
  const plast = (x = {}) => new T.MeshPhysicalMaterial({ roughness: .44, metalness: 0, clearcoat: .42, clearcoatRoughness: .3, normalMap: nm, normalScale: new T.Vector2(.5, .5), ...x });
  const mF = plast(), mT = plast(), mL = plast({ side: T.DoubleSide, roughness: .5 });
  const partes = [[gF, mF], [gT, mT], [gD, mL], [gI, mL]].map(([g, m]) => { const o = new T.Mesh(g, m); o.castShadow = true; saco.add(o); return o; });
  const base = new T.Mesh(new T.BoxGeometry(AN * .97, .012, FO * .8), new T.MeshStandardMaterial({ color: 0x0c0d0e, roughness: .6 })); base.position.y = .008; saco.add(base);

  // ---------- texturas ----------
  const car = new T.TextureLoader(), memo = new Map(), ani = Math.min(8, ren.capabilities.getMaxAnisotropy());
  const baja = u => new Promise((ok, no) => car.load(u, t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; ok(t); }, undefined, no));
  const logo = await new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = (op.base || '') + 'img/logo-claro.png'; });
  function lateral(r) { // el fuelle: su color, el logo y el nombre de la receta, como en el saco de verdad
    const c = Object.assign(document.createElement('canvas'), { width: 256, height: 1180 }), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 1180); g.addColorStop(0, r.lado2); g.addColorStop(.3, r.lado); g.addColorStop(.85, r.lado); g.addColorStop(1, r.lado2); x.fillStyle = g; x.fillRect(0, 0, 256, 1180);
    if (logo) x.drawImage(logo, 38, 372, 180, 180 * logo.height / logo.width);
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '600 25px Archivo, Arial, sans-serif'; r.nombre.split('\n').forEach((l, i) => x.fillText(l, 128, 494 + i * 30));
    x.fillStyle = 'rgba(255,255,255,.86)'; x.fillRect(64, 1010, 128, 76); x.fillStyle = '#111'; for (let k = 0, p = 72; p < 184; k++) { const w = 1 + (k * 7 % 4); x.fillRect(p, 1018, w, 52); p += w + 1 + (k * 5 % 3); }
    x.fillStyle = 'rgba(255,255,255,.55)'; for (let k = 0; k < 24; k++) x.fillRect(40, 600 + k * 15, 176 - (k * 37 % 60), 3);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = ani; return t;
  }
  const trae = r => { if (!memo.has(r.s)) memo.set(r.s, Promise.all([baja(`${op.base || ''}img/saco/${r.s}-f.webp`), baja(`${op.base || ''}img/saco/${r.s}-t.webp`)]).then(([f, t]) => ({ f, t, l: lateral(r) }))); return memo.get(r.s); };
  const viste = t => { mF.map = t.f; mT.map = t.t; mL.map = t.l; mF.needsUpdate = mT.needsUpdate = mL.needsUpdate = true; };

  // ---------- croquetas ----------
  const NC = op.croquetas ?? 34, cro = new T.InstancedMesh(croquetaGeo(), new T.MeshStandardMaterial({ roughness: 1, envMapIntensity: .55 }), Math.max(1, NC)), C = [], tono = new T.Color(), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), S = new T.Vector3();
  cro.castShadow = true; cro.frustumCulled = false;
  for (let i = 0; i < NC; i++) { const a = .1 + azar() * (Math.PI - .2) + (i % 7 === 0 ? Math.PI : 0), r = .74 + Math.pow(azar(), 1.5) * .62, k = .034 + azar() * .009; C.push({ x: Math.cos(a) * r * 1.05, z: Math.sin(a) * r * .7, y: k * .5, r: k, rx: 0, ry: azar() * 6, rz: 0, vx: 0, vy: 0, vz: 0, wx: 0, wz: 0 }); cro.setColorAt(i, tono.setHSL(.058 + azar() * .014, .44 + azar() * .1, .085 + azar() * .045)); }
  if (NC) esc.add(cro); const ponCro = () => { C.forEach((c, i) => { M.compose(P.set(c.x, c.y, c.z), Q.setFromEuler(E.set(c.rx, c.ry, c.rz)), S.setScalar(c.r)); cro.setMatrixAt(i, M); }); cro.instanceMatrix.needsUpdate = true; }; ponCro();
  const botan = f => C.forEach(c => { const d = Math.hypot(c.x, c.z) || 1, q = f * (1.35 - Math.min(1, (d - .7) * .9)); c.vy = q * (1.1 + azar() * .9); c.vx = c.x / d * q * .16 * (azar() - .2); c.vz = c.z / d * q * .16 * (azar() - .2); c.wx = (azar() - .5) * 16; c.wz = (azar() - .5) * 16; });

  // ---------- movimiento ----------
  let ang = op.angulo ?? -.42, vel = quieto ? 0 : 1, tira = null, espera = 0, inercia = 0, salto = null, vis = true, viva = true, act = null, t0 = performance.now(), pinta = true;
  const pone = async (r, ya) => {
    const tex = await trae(r); if (act === null || ya || quieto) { act = r.s; viste(tex); pinta = true; return; }
    if (act === r.s) return; act = r.s; salto = { t: 0, tex, a0: ang, a1: Math.round((ang + Math.PI * 2 + .42) / (Math.PI * 2)) * Math.PI * 2 - .42, cambiado: false }; if (salto.a1 - salto.a0 < Math.PI * 1.3) salto.a1 += Math.PI * 2;
  };
  function paso(dt) {
    if (salto) {
      salto.t = Math.min(1, salto.t + dt / 1.05); const t = salto.t, e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; ang = mezcla(salto.a0, salto.a1, e);
      const sube = Math.sin(Math.min(1, t / .82) * Math.PI); saco.position.y = t < .82 ? sube * .27 : 0; const ap = t > .82 ? Math.sin((t - .82) / .18 * Math.PI) * .028 : 0; saco.scale.set(1 + ap * .6, 1 - ap, 1 + ap * .6);
      contacto.material.opacity = .62 * (1 - .62 * (saco.position.y / .27)); if (!salto.cambiado && t > .4) { salto.cambiado = true; viste(salto.tex); } if (!salto.golpe && t >= .82) { salto.golpe = true; botan(.62); }
      if (t >= 1) { salto = null; saco.scale.set(1, 1, 1); espera = 1.6; } pinta = true;
    } else if (!tira) { if (espera > 0) espera -= dt; const obj = espera > 0 || quieto ? 0 : 1; vel = mezcla(vel, obj, Math.min(1, dt * 2)); if (vel > .002 && !quieto) { ang += vel * .35 * dt; pinta = true; } if (Math.abs(inercia) > .01) { ang += inercia * dt; inercia *= Math.exp(-dt * 3.2); pinta = true; } }
    let mueve = false; for (const c of C) { if (c.vy === 0 && c.y <= c.r * .5 + .0001) continue; mueve = true; c.vy -= 6.4 * dt; c.x += c.vx * dt; c.z += c.vz * dt; c.y += c.vy * dt; c.rx += c.wx * dt; c.rz += c.wz * dt; if (c.y <= c.r * .5) { c.y = c.r * .5; if (c.vy < -.5) { c.vy *= -.32; c.wx *= .5; c.wz *= .5; } else { c.vy = 0; c.wx = c.wz = c.vx = c.vz = 0; c.rx = Math.round(c.rx / Math.PI) * Math.PI; c.rz = Math.round(c.rz / Math.PI) * Math.PI; } } } if (mueve) { ponCro(); pinta = true; }
  }
  function cuadro(t) { if (!viva) return; requestAnimationFrame(cuadro); if (!vis || document.hidden) { t0 = t; return; } const dt = Math.min(.04, (t - t0) / 1000); t0 = t; paso(dt); if (pinta && mF.map) { pinta = false; giro.rotation.y = ang; contacto.rotation.z = ang; ren.render(esc, cam); } }
  function encuadra() { const w = caja.clientWidth, h = caja.clientHeight; if (!w || !h) return; ren.setPixelRatio(Math.min(devicePixelRatio, 2)); ren.setSize(w, h, false); cam.aspect = w / h; const alto = 2.3, d = Math.max(alto / 2 / Math.tan(cam.fov * Math.PI / 360), 1.62 / 2 / Math.tan(cam.fov * Math.PI / 360) / cam.aspect) * (op.zoom || 1); cam.position.set(0, 1.28 + d * .075, d); cam.lookAt(0, op.mira ?? .81, 0); cam.updateProjectionMatrix(); pinta = true; }
  new ResizeObserver(encuadra).observe(caja); new IntersectionObserver(([e]) => { vis = e.isIntersecting; pinta = true; }).observe(caja); encuadra();

  // ---------- arrastrar para girar ----------
  lienzo.addEventListener('pointerdown', e => { if (salto) return; tira = { x: e.clientX, a: ang, t: performance.now(), u: e.clientX }; inercia = 0; lienzo.setPointerCapture(e.pointerId); });
  lienzo.addEventListener('pointermove', e => { if (!tira) return; const n = performance.now(), dx = e.clientX - tira.x; ang = tira.a + dx / caja.clientWidth * 4.6; inercia = mezcla(inercia, (e.clientX - tira.u) / caja.clientWidth * 4.6 / Math.max(.008, (n - tira.t) / 1000), .4); tira.u = e.clientX; tira.t = n; pinta = true; caja.classList.add('tocado'); });
  const suelta = () => { if (!tira) return; if (performance.now() - tira.t > 90) inercia = 0; tira = null; espera = 3; vel = 0; }; lienzo.addEventListener('pointerup', suelta); lienzo.addEventListener('pointercancel', suelta);
  lienzo.addEventListener('keydown', e => { const k = { ArrowLeft: -.3, ArrowRight: .3 }[e.key]; if (!k) return; e.preventDefault(); ang += k; espera = 3; vel = 0; pinta = true; });
  lienzo.addEventListener('webglcontextlost', e => { e.preventDefault(); viva = false; caja.classList.remove('listo'); caja.classList.add('sin3d'); });

  await pone(op.receta, true); if (ren.compileAsync) await ren.compileAsync(esc, cam); giro.rotation.y = ang; ren.render(esc, cam); caja.classList.add('listo'); requestAnimationFrame(t => { t0 = t; cuadro(t); });
  return { receta: pone, trae, ver: a => { ang = a; espera = 99; vel = 0; inercia = 0; pinta = true; }, estado: () => ({ ang, act, salto: !!salto, llamadas: ren.info.render.calls, tri: ren.info.render.triangles }) };
}
