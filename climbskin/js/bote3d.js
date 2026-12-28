// El bote de Climbskin Hand Cream en 3D: cuerpo, rosca, tapa de aluminio grabada y crema. Las medidas salen de las fotos de producto.
import * as T from './vendor/three.module.min.js';

const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches, RAIZ = new URL('../img/3d/', import.meta.url).href;
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), suave = t => t * t * (3 - 2 * t), tramo = (p, a, b) => suave(lim((p - a) / (b - a))), mez = (a, b, t) => a + (b - a) * t;
const v2 = (x, y) => new T.Vector2(x, y);

// ---------- estudio de luz: paneles blancos sobre un cuarto gris, como en una foto de producto
function estudio(R) {
  const E = new T.Scene(), luz = (w, h, i, az, el, d = 9, c = '#fff') => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); const a = az * Math.PI / 180, e = el * Math.PI / 180; m.position.set(Math.sin(a) * Math.cos(e) * d, Math.sin(e) * d, Math.cos(a) * Math.cos(e) * d); m.lookAt(0, 0, 0); E.add(m); };
  const cuarto = new T.Mesh(new T.SphereGeometry(20, 48, 24), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 p; void main(){ float y=p.y; float g=mix(.27,.34,smoothstep(-.05,.9,y)); g=mix(g,.56,smoothstep(.02,-.5,y)); g*=mix(.72,1.25,smoothstep(-.9,.9,p.z)); g*=mix(1.15,.58,smoothstep(-.8,.8,p.x)); gl_FragColor=vec4(vec3(g)*vec3(.985,.995,1.02),1.); }' })); E.add(cuarto);
  luz(8.5, 8.5, 6.6, -52, 34); luz(1.1, 9, 2.6, 52, 17); luz(8, 5, 2.2, -10, 78); luz(15, 4.5, 1.15, 180, 23); luz(1.6, 8, 1.8, 125, 12); luz(3.2, 8, .04, -98, 4, 7); luz(3.2, 8, .04, 84, 4, 7);
  const G = new T.PMREMGenerator(R), t = G.fromScene(E, .035).texture; G.dispose(); return t;
}
function grano() { // aluminio arenado
  const n = 256, d = new Uint8Array(n * n * 4); let s = 11; const a = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < n * n; i++) { d[i * 4] = a() * 255; d[i * 4 + 1] = a() * 255; d[i * 4 + 2] = a() * 255; d[i * 4 + 3] = 255; }
  const t = new T.DataTexture(d, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
const conGrano = (m, tx, rep, f) => { m.onBeforeCompile = s => { s.uniforms.tG = { value: tx }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vG;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvG=uv;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vG; uniform sampler2D tG;').replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{ vec3 g=texture2D(tG,vG*vec2(${rep[0].toFixed(1)},${rep[1].toFixed(1)})).rgb-.5; normal=normalize(normal+g*${f.toFixed(3)}); }`); }; m.customProgramCacheKey = () => 'g' + rep + f; return m; };

const tono = (g, f) => { const p = g.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const k = f(p.getY(i), Math.hypot(p.getX(i), p.getZ(i))); c.push(k, k, Math.min(1, k * 1.01)); } g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); return g; };
const torno = (pts, n = 160) => new T.LatheGeometry(pts.map(([x, y]) => v2(x, y)), n);
function lado(pts, y0, y1, n = 160) { // torno con la v proporcional a la altura, para que la serigrafía no se deforme
  const g = torno(pts, n), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setY(i, (p.getY(i) - y0) / (y1 - y0)); return g;
}
function disco(r, y, cup, anillos = 24, n = 160) { // tapa: disco con uv plana
  const P = [], U = [], I = []; for (let j = 0; j <= anillos; j++) for (let i = 0; i <= n; i++) { const q = r * j / anillos, a = i / n * Math.PI * 2, x = Math.sin(a) * q, z = Math.cos(a) * q; P.push(x, y + cup * (1 - (q / r) ** 2), z); U.push(.5 + x / 2, .5 - z / 2); }
  for (let j = 0; j < anillos; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; I.push(a, b, b + 1, a, b + 1, a + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
function rosca(r, y0, y1, a0, a1, sale = .042, alto = .036, n = 90, m = 10) { // un filete de la rosca, afilado en las puntas
  const P = [], I = []; for (let i = 0; i <= n; i++) { const t = i / n, a = mez(a0, a1, t), y = mez(y0, y1, t), k = Math.pow(lim(Math.min(t * 7, (1 - t) * 16)), .6); for (let j = 0; j <= m; j++) { const b = -Math.PI / 2 + j / m * Math.PI, q = r - .012 + Math.cos(b) * sale * k; P.push(Math.sin(a) * q, y + Math.sin(b) * alto * mez(.5, 1, k), Math.cos(a) * q); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
function crema(R) { // superficie con la vuelta de la espátula
  const A = 90, N = 220, P = [], I = [], C = []; const alt = (r, a) => { const q = r / R, f = a / (2 * Math.PI) + q * 2.1 + .12 * Math.sin(a * 2 + q * 5), o = f - Math.floor(f), cr = o < .6 ? suave(o / .6) : 1 - suave((o - .6) / .4); const env = suave(lim(q / .22)) * (1 - .75 * suave(lim((q - .72) / .28))); return .095 * Math.pow(1 - q * q, .7) + .046 * cr * env + .07 * Math.exp(-((q / .15) ** 2)) + .004 * Math.sin(a * 7 + q * 21) * env; };
  for (let j = 0; j <= A; j++) for (let i = 0; i <= N; i++) { const r = R * j / A, a = i / N * Math.PI * 2, y = alt(r, a); P.push(Math.sin(a) * r, y, Math.cos(a) * r); const k = lim(.80 + y * 2.0, .78, 1) * mez(1, .74, suave(lim((r / R - .8) / .2))); C.push(1 * mez(.95, 1, k), k, mez(.62, 1, k)); }
  for (let j = 0; j < A; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; I.push(a, b, b + 1, a, b + 1, a + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const SOMBRA = { vs: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fs: 'varying vec2 u; uniform float uA,uR; void main(){ vec2 p=(u-.5)*2.; float d=length(p); float a=smoothstep(uR+.05,uR-.10,d)*.55+pow(clamp(1.-d,0.,1.),2.)*.62; gl_FragColor=vec4(.10,.11,.13,a*uA); }' };

export async function crear(lienzo, { zona, abierto = true, alCambiar, retardo = 900, elev = 17 } = {}) {
  const R = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' }); R.setClearColor(0, 0); R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1.0;
  const E = new T.Scene(), cam = new T.PerspectiveCamera(20, 1, .1, 200), an = Math.min(8, R.capabilities.getMaxAnisotropy()); E.environment = estudio(R); E.environmentIntensity = 1; lienzo.addEventListener('webglcontextrestored', () => { E.environment = estudio(R); }); // si el móvil suelta la tarjeta gráfica, la luz hay que rehacerla o el bote vuelve negro
  R.shadowMap.enabled = true; R.shadowMap.type = T.VSMShadowMap;
  const sol = new T.DirectionalLight('#fffaf2', .55); sol.position.set(-3.6, 7.2, 4.6); sol.target.position.set(.5, .8, 0); sol.castShadow = true; sol.shadow.mapSize.set(512, 512); Object.assign(sol.shadow.camera, { left: -3.4, right: 3.4, top: 3.4, bottom: -3.4, near: 1, far: 18 }); sol.shadow.radius = 22; sol.shadow.blurSamples = 24; sol.shadow.bias = -.0006; sol.shadow.normalBias = .02; E.add(sol, sol.target);
  const tl = new T.TextureLoader(), [et, tn] = await Promise.all([tl.loadAsync(RAIZ + 'etiqueta.webp'), tl.loadAsync(RAIZ + 'tapa-n.webp')]);
  et.colorSpace = T.SRGBColorSpace; et.wrapS = T.RepeatWrapping; et.offset.x = .5; et.anisotropy = tn.anisotropy = an; const tg = grano();

  // ---- bote
  const bote = new T.Group(), blanco = { color: '#dfe2e6', roughness: .36, clearcoat: .6, clearcoatRoughness: .14, envMapIntensity: 1, vertexColors: true };
  const mCuerpo = new T.MeshPhysicalMaterial({ ...blanco, map: et }), mCuello = new T.MeshPhysicalMaterial({ ...blanco, roughness: .3, side: T.DoubleSide });
  bote.add(new T.Mesh(tono(lado([[.955, .022], [.966, .05], [.971, .09], [.974, .18], [.978, .3], [.986, .6], [.993, .88], [.994, .915], [.990, .938], [.978, .954]], 0, .96), y => mez(.70, 1, suave(lim(y / .34)))), mCuerpo));
  bote.add(new T.Mesh(tono(torno([[0, .004], [.9, .004], [.935, .009], [.955, .022]]), () => .6), new T.MeshPhysicalMaterial(blanco)));
  bote.add(new T.Mesh(tono(torno([[.978, .954], [.965, .961], [.93, .965], [.90, .967], [.890, .975], [.886, .99], [.8855, 1.03], [.885, 1.08], [.885, 1.2], [.884, 1.385], [.880, 1.405], [.870, 1.418], [.856, 1.423], [.842, 1.420], [.832, 1.408], [.828, 1.39], [.824, 1.34], [.824, 1.28], [.822, 1.1]]), (y, r) => r < .86 && y < 1.41 ? mez(.62, .95, lim((y - 1.28) / .12)) : y < 1.08 ? mez(r > .95 ? .96 : .74, 1, suave(lim((y - .965) / .11))) : 1), mCuello));
  for (const g of [rosca(.885, 1.305, 1.275, -2.9, .62), rosca(.885, 1.305, 1.275, .78, 3.25), rosca(.885, 1.185, 1.15, -.75, .62), rosca(.885, 1.185, 1.15, 2.2, 3.25)]) bote.add(new T.Mesh(tono(g, () => 1), mCuello));
  const mCrema = new T.MeshPhysicalMaterial({ color: '#f9c648', emissive: '#f2a81c', emissiveIntensity: .10, vertexColors: true, roughness: .36, clearcoat: .55, clearcoatRoughness: .22, envMapIntensity: .95 }), cr = new T.Mesh(crema(.826), mCrema); cr.position.y = 1.305; cr.userData.sin = 1; bote.add(cr);

  // ---- tapa
  const tapa = new T.Group(), giroT = new T.Group(), alu = { color: '#cfd3d8', metalness: 1, roughness: .42, envMapIntensity: 1.2 };
  const mLado = conGrano(new T.MeshPhysicalMaterial(alu), tg, [30, 2.8], .24), mTop = conGrano(new T.MeshPhysicalMaterial({ ...alu, normalMap: tn, normalScale: v2(.8, .8) }), tg, [8, 8], .26), mDentro = new T.MeshPhysicalMaterial({ ...blanco, vertexColors: false, side: T.DoubleSide });
  giroT.add(new T.Mesh(lado([[.962, 0], [.990, .001], [.998, .008], [1, .02], [1, .52], [.9985, .537], [.993, .551], [.984, .561], [.972, .567]], 0, .57), mLado)); giroT.add(new T.Mesh(disco(.972, .567, .006), mTop));
  giroT.add(new T.Mesh(torno([[.962, 0], [.945, .004], [.94, .02], [.935, .46], [.92, .475], [0, .475]]), mDentro)); tapa.add(giroT); E.add(bote, tapa);
  for (const g of [bote, tapa]) g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = !o.userData.sin; } });
  const suelo = new T.Mesh(new T.PlaneGeometry(16, 16), new T.ShadowMaterial({ color: '#20242a', opacity: .10 })); suelo.rotation.x = -Math.PI / 2; suelo.position.y = -.002; suelo.receiveShadow = true; E.add(suelo);

  // ---- sombras en el suelo
  const sombra = (l, r, a) => { const m = new T.Mesh(new T.PlaneGeometry(l, l), new T.ShaderMaterial({ uniforms: { uA: { value: a }, uR: { value: r } }, vertexShader: SOMBRA.vs, fragmentShader: SOMBRA.fs, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = -1; E.add(m); return m; };
  const s1 = sombra(4.6, .425, .5), s2 = sombra(4.2, .1, 0); s1.position.set(.05, -.004, .02); s2.position.y = -.006;

  let W = 1, H = 1, Z = null, p = reducido && abierto ? 1 : 0, meta = p, giro = 0, quieta = -1e9, arr = null, vel = 0, visto = true, t0 = performance.now(), cont = 0; const nace = t0;
  const LEJOS = 4.5 / (2 * Math.tan(cam.fov * Math.PI / 360)); // misma distancia siempre: la perspectiva no cambia con el tamaño y la foto fija encaja
  function mide() { const r = lienzo.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height); R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.setSize(W, H, false); Z = zona(W, H); cam.aspect = W / H; const d = LEJOS, e = (Z.elev ?? elev) * Math.PI / 180; cam.position.set(0, .7 + Math.sin(e) * d, Math.cos(e) * d); cam.lookAt(0, .7, 0); cam.fov = Math.atan(H / (2 * d * Z.r)) * 360 / Math.PI; cam.setViewOffset(W, H, W / 2 - Z.x, H / 2 - Z.y, W, H); cam.updateProjectionMatrix(); }
  function coloca() {
    const L = Z.tapa, des = tramo(p, 0, .42), sube = tramo(p, .02, .55), va = tramo(p, .30, 1), fl = reducido ? 0 : Math.sin((performance.now() - nace) / 1500) * .022 * va;
    bote.rotation.y = giro; tapa.position.set(mez(0, L.x, va), .985 + sube * .62 + va * (L.y - 1.605) + fl, mez(0, L.z || 0, va)); tapa.rotation.set(va * (L.inc ?? 62) * Math.PI / 180, 0, va * (L.lad ?? -14) * Math.PI / 180, 'ZXY'); giroT.rotation.y = giro * mez(1, .35, va) - des * 4.4 + va * .25;
    mCuello.color.setStyle('#dfe2e6').lerp(new T.Color('#3d4046'), 1 - tramo(p, .04, .4)); s2.position.x = tapa.position.x * .9; s2.position.z = tapa.position.z - .2; s2.material.uniforms.uA.value = 0;
  }
  function pasa(t) {
    const dt = Math.min(.05, (t - t0) / 1000); t0 = t; if (!visto || document.hidden) return;
    if (!reducido && abierto && cont === 0 && t - nace > retardo) { cont = 1; meta = 1; alCambiar?.(true); }
    if (p !== meta) p = reducido ? meta : lim(p + Math.sign(meta - p) * dt / (meta > p ? 2.1 : 1.5)); if (p !== meta || !cont) quieta = Math.max(quieta, t - 1700); // mientras se abre, la etiqueta se queda de frente
    if (!arr) { if (Math.abs(vel) > .02) { giro += vel * dt; vel *= Math.exp(-dt * 3.2); } if (!reducido && t - quieta > 3000) giro += dt * .35 * lim((t - quieta - 3000) / 900); }
    coloca(); R.render(E, cam);
  }
  lienzo.addEventListener('pointerdown', e => { if (e.button || !e.isPrimary) { if (arr) arr.m = 99; return; } arr = { id: e.pointerId, x: e.clientX, y: e.clientY, g: giro, t: performance.now(), u: e.clientX, m: 0 }; vel = 0; quieta = performance.now(); lienzo.setPointerCapture?.(e.pointerId); lienzo.classList.add('cogida'); });
  lienzo.addEventListener('pointermove', e => { if (!arr || e.pointerId !== arr.id) return; const n = performance.now(), d = (e.clientX - arr.x) / Z.r; vel = lim((e.clientX - arr.u) / Z.r / Math.max(.008, (n - arr.t) / 1000), -7, 7) * .6 + vel * .4; arr.m = Math.max(arr.m, Math.hypot(e.clientX - arr.x, e.clientY - arr.y)); arr.u = e.clientX; arr.t = n; giro = arr.g + d; quieta = n; });
  const suelta = e => { if (!arr || e.pointerId !== arr.id) return; const toque = arr.m < 7 && e.type === 'pointerup'; if (performance.now() - arr.t > 90) vel = 0; arr = null; quieta = performance.now(); lienzo.classList.remove('cogida'); if (toque) { vel = 0; api.cambia(); } };
  lienzo.addEventListener('pointerup', suelta); lienzo.addEventListener('pointercancel', suelta);
  const api = { cambia(v = !meta) { meta = v ? 1 : 0; cont = 1; alCambiar?.(!!meta); }, abierta: () => !!meta, empuja: d => { if (!reducido && !arr) giro += d; }, info: () => ({ p, meta, giro, W, H }), pon(o) { if ('p' in o) p = meta = o.p; if ('giro' in o) giro = o.giro; cont = 1; quieta = performance.now() + (o.quieta || 0); coloca(); R.render(E, cam); }, foto() { coloca(); R.render(E, cam); return lienzo.toDataURL('image/png'); }, R };
  let listo = 0; mide(); new ResizeObserver(() => { mide(); if (listo) { coloca(); R.render(E, cam); } }).observe(lienzo); new IntersectionObserver(([x]) => { visto = x.isIntersecting; t0 = performance.now(); }).observe(lienzo); await R.compileAsync?.(E, cam); listo = 1; coloca(); R.render(E, cam); R.setAnimationLoop(pasa); return api;
}
