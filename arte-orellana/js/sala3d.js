// Un cuadro enmarcado, en metros de verdad: gira en el aire y, al bajar, se cuelga en la pared de la sala.
import * as T from './vendor/three.module.min.js';
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lienzo2d = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };
const azar = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const suave = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const mez = (a, b, k) => a + (b - a) * k;

function entorno(r) { // lo que se refleja en el cristal: un escaparate alto, el techo y una puerta al fondo
  const s = new T.Scene(); s.add(new T.Mesh(new T.SphereGeometry(20, 24, 16), new T.MeshBasicMaterial({ color: new T.Color(.62, .61, .6), side: T.BackSide })));
  const luz = (x, y, z, w, h, f) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(f, f, f * .98), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  luz(-12, 3, 8, 1.5, 13, 3.4); luz(-9.9, 3, 10.4, 1.5, 13, 3.4); luz(0, 15, 3, 14, 3, 3); luz(11, 1, 9, 2, 9, 2.2); luz(4, 3, -14, 6, 9, 1.6);
  const p = new T.PMREMGenerator(r), t = p.fromScene(s, .02).texture; p.dispose(); return t;
}
function veta(base, oscuro, n = 512, m = 64, semilla = 7) { // madera: vetas largas con poro fino
  const [c, x] = lienzo2d(n, m), R = azar(semilla); x.fillStyle = base; x.fillRect(0, 0, n, m);
  for (let i = 0; i < 90; i++) { const y = R() * m, a = 1 + R() * 3, f = R() * 6; x.strokeStyle = oscuro; x.globalAlpha = .03 + R() * .12; x.lineWidth = .4 + R() * 1.4; x.beginPath(); for (let k = 0; k <= n; k += 16) x.lineTo(k, y + Math.sin(k / n * Math.PI * 2 + f) * a); x.stroke(); }
  x.globalAlpha = .22; x.fillStyle = oscuro; for (let i = 0; i < 260; i++) x.fillRect(R() * n, R() * m, 4 + R() * 14, .6); x.globalAlpha = 1; return c;
}
function suelo() { // tarima de roble de tabla larga
  const [c, x] = lienzo2d(1024, 1024), R = azar(31), filas = 8, h = 1024 / filas;
  for (let f = 0; f < filas; f++) { let X = -R() * 600; while (X < 1024) { const w = 420 + R() * 380, t = R(), v = veta(`hsl(${31 + t * 5} ${26 + t * 10}% ${57 + t * 9}%)`, '#5b4126', 512, 64, 11 + ((f * 37 + X * 3) | 0) % 900 + 900); x.drawImage(v, X, f * h, w, h); x.fillStyle = 'rgba(48,32,16,.55)'; x.fillRect(X, f * h, 1.6, h); X += w; } x.fillStyle = 'rgba(48,32,16,.5)'; x.fillRect(0, f * h, 1024, 1.6); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(5, 3); t.anisotropy = 8; return t;
}
function yeso() { // relieve muy leve del enlucido
  const n = 128, R = azar(5), a = new Float32Array(n * n); for (const [p, q] of [[8, 1], [16, .6], [32, .35], [64, .25]]) { const g = Array.from({ length: p * p }, R); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n * p, v = y / n * p, i = u | 0, j = v | 0, s = k => k * k * (3 - 2 * k), fu = s(u - i), fv = s(v - j), G = (X, Y) => g[(Y % p) * p + X % p]; a[y * n + x] += q * ((G(i, j) * (1 - fu) + G(i + 1, j) * fu) * (1 - fv) + (G(i, j + 1) * (1 - fu) + G(i + 1, j + 1) * fu) * fv); } }
  const d = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4, A = a[y * n + x], dx = a[y * n + (x + 1) % n] - A, dy = a[((y + 1) % n) * n + x] - A; d[i] = 128 - dx * 150; d[i + 1] = 128 - dy * 150; d[i + 2] = 255; d[i + 3] = 255; }
  const t = new T.DataTexture(d, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(16, 6); t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
const MARCOS = { roble: ['#c79c66', '#7a4f22', .55], negro: ['#1d1c1b', '#000', .42], blanco: ['#f2f0ec', '#cfcac2', .5], nogal: ['#6b4528', '#2c1808', .5] };

export function sala(lienzo, op = {}) {
  const r = new T.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' });
  r.toneMapping = T.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.VSMShadowMap;
  const s = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 40), env = entorno(r); s.environment = env; s.environmentIntensity = .3;
  // sala
  const mp = new T.MeshStandardMaterial({ color: '#f4f3f0', roughness: .94, normalMap: yeso(), normalScale: new T.Vector2(.1, .1) }), pared = new T.Mesh(new T.PlaneGeometry(16, 6), mp); pared.position.y = 3; pared.receiveShadow = true; s.add(pared);
  const ps = new T.Mesh(new T.PlaneGeometry(16, 9), new T.MeshStandardMaterial({ map: suelo(), roughness: .5, envMapIntensity: .8 })); ps.rotation.x = -Math.PI / 2; ps.position.z = 4.5; ps.receiveShadow = true; s.add(ps);
  const rod = new T.Mesh(new T.BoxGeometry(16, .1, .016), new T.MeshStandardMaterial({ color: '#f1efeb', roughness: .5 })); rod.position.set(0, .05, .008); rod.receiveShadow = rod.castShadow = true; s.add(rod);
  const [ca, xa] = lienzo2d(4, 128), gr = xa.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(30,24,18,0)'); gr.addColorStop(1, 'rgba(30,24,18,.42)'); xa.fillStyle = gr; xa.fillRect(0, 0, 4, 128); const ta = new T.CanvasTexture(ca);
  const rin = new T.Mesh(new T.PlaneGeometry(16, .5), new T.MeshBasicMaterial({ map: ta, transparent: true, depthWrite: false })); rin.rotation.x = -Math.PI / 2; rin.rotation.z = Math.PI; rin.rotation.set(-Math.PI / 2, 0, Math.PI); rin.position.set(0, .002, .266); s.add(rin);
  // banco de sala: 160 x 40 x 45 cm
  const banco = new T.Group(), tr = new T.CanvasTexture(veta('#c49a67', '#6d4720', 1024, 128, 77)); tr.colorSpace = T.SRGBColorSpace; tr.anisotropy = 8;
  const mr = new T.MeshStandardMaterial({ map: tr, roughness: .5 }), mh = new T.MeshStandardMaterial({ color: '#191919', roughness: .45, metalness: .5 }), caja = (w, h, d, x, y, z, m) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; banco.add(o); };
  caja(1.6, .055, .4, 0, .4225, 0, mr); for (const x of [-.62, .62]) { caja(.05, .012, .36, x, .389, 0, mh); caja(.05, .012, .36, x, .006, 0, mh); caja(.05, .383, .012, x, .1975, .174, mh); caja(.05, .383, .012, x, .1975, -.174, mh); }
  banco.position.set(0, 0, .82); s.add(banco);
  // sombra de contacto del banco
  const [cb, xb] = lienzo2d(128, 64); xb.filter = 'blur(9px)'; xb.fillStyle = 'rgba(25,16,8,.55)'; xb.fillRect(18, 16, 92, 32); const cont = new T.Mesh(new T.PlaneGeometry(2.1, .8), new T.MeshBasicMaterial({ map: new T.CanvasTexture(cb), transparent: true, depthWrite: false })); cont.rotation.x = -Math.PI / 2; cont.position.set(0, .003, .82); s.add(cont);
  // luces: foco de carril y luz general
  s.add(new T.HemisphereLight(0xffffff, 0xeae3d8, 1.04));
  const foco = new T.SpotLight(0xfffaf4, 5, 14, .7, 1, 1); foco.position.set(-1.1, 4.1, 3.1); foco.target.position.set(0, 1.35, 0); foco.castShadow = true; foco.shadow.mapSize.set(1024, 1024); foco.shadow.radius = 9; foco.shadow.blurSamples = 14; foco.shadow.bias = -.0005; foco.shadow.normalBias = .01; foco.shadow.camera.near = 1; foco.shadow.camera.far = 8; s.add(foco, foco.target);
  // cuadro
  const cuadro = new T.Group(), piezas = new T.Group(); cuadro.add(piezas); s.add(cuadro);
  const uT = { value: 1 }, uM = { value: null }, uS = { value: 0 };
  const mo = new T.MeshStandardMaterial({ roughness: .92, envMapIntensity: .9 });
  mo.onBeforeCompile = h => { h.uniforms.uT = uT; h.uniforms.uM = uM; h.uniforms.uS = uS; h.fragmentShader = 'uniform float uT,uS; uniform sampler2D uM;\n' + h.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n if(uS>.5){ float k=texture2D(uM,vMapUv).r; diffuseColor.rgb=mix(vec3(.975,.972,.965),diffuseColor.rgb,smoothstep(k-.004,k+.02,uT*1.03)); }'); };
  const est = { marco: 'roble', w: 1, h: .7, obra: null, z: .035 }; let texObra = null, texTras = null;
  const mm = {}; const matMarco = k => mm[k] || (mm[k] = (() => { const [b, o, ro] = MARCOS[k], t = new T.CanvasTexture(veta(b, o, 512, 64, 3)); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; return new T.MeshStandardMaterial({ map: t, roughness: ro, envMapIntensity: k === 'negro' ? 1.6 : 1 }); })());
  function liston(L, A, D) { // un lado del marco, cortado a inglete y con las aristas matadas
    const c = .0016, P = [[0, 0], [0, D - c], [c, D], [A - c, D], [A, D - c], [A, 0], [0, 0]], pos = [], uv = []; let u = 0;
    for (let i = 0; i < P.length - 1; i++) { const [a0, d0] = P[i], [a1, d1] = P[i + 1], l = Math.hypot(a1 - a0, d1 - d0), q = (a, d, k) => [k * (L / 2 - a), -a, d], V = [q(a0, d0, -1), q(a0, d0, 1), q(a1, d1, 1), q(a1, d1, -1)], W = [[-L / 2 + a0, u], [L / 2 - a0, u], [L / 2 - a1, u + l], [-L / 2 + a1, u + l]]; for (const j of [0, 2, 1, 0, 3, 2]) { pos.push(...V[j]); uv.push(W[j][0] * 1.4, W[j][1] * 9); } u += l; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
  }
  function trasera(o, W, H) { // por detrás: tablero, precinto y la etiqueta de la galería
    const k = 1024 / Math.max(W, H), w = Math.round(W * k), h = Math.round(H * k), [c, x] = lienzo2d(w, h), R = azar(9); x.fillStyle = '#b99c74'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { x.fillStyle = R() > .5 ? 'rgba(80,55,25,.13)' : 'rgba(255,238,205,.13)'; x.fillRect(R() * w, R() * h, 1 + R() * 5, 1); }
    x.fillStyle = 'rgba(214,190,150,.9)'; const b = .035 * k; x.fillRect(0, 0, w, b); x.fillRect(0, h - b, w, b); x.fillRect(0, 0, b, h); x.fillRect(w - b, 0, b, h);
    const ew = Math.min(w * .62, .34 * k), eh = ew * .62, ex = (w - ew) / 2, ey = (h - eh) / 2; x.fillStyle = 'rgba(60,40,15,.25)'; x.fillRect(ex + 3, ey + 4, ew, eh); x.fillStyle = '#fbfaf6'; x.fillRect(ex, ey, ew, eh);
    const f = ew / 340; if (est.logo) { const lw = 150 * f; x.drawImage(est.logo, ex + 20 * f, ey + 18 * f, lw, lw * est.logo.height / est.logo.width); }
    x.fillStyle = '#1b1b1b'; x.textBaseline = 'top'; const L = (t, y, z, n = 400) => { x.font = `${n} ${z * f}px Jost, sans-serif`; x.fillText(t, ex + 20 * f, ey + y * f, ew - 40 * f); };
    L(o.artista, 78, 21, 500); L(`${o.titulo}${o.ano ? ', ' + o.ano : ''}`, 106, 17); L(o.papel + ' cm', 130, 15); L(o.edicion, 150, 15); L('Ref. ' + o.ref, 176, 15); x.fillStyle = '#b3201b'; x.fillRect(ex + ew - 34 * f, ey + eh - 34 * f, 16 * f, 16 * f);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  function monta() {
    piezas.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); piezas.clear(); const o = est.obra; if (!o) return;
    const w = est.w, h = est.h, aire = est.marco === 'nada' ? 0 : Math.max(.018, Math.min(.035, Math.max(w, h) * .035)), am = est.marco === 'nada' ? 0 : Math.max(.013, Math.min(.022, Math.max(w, h) * .02)), W = w + 2 * (aire + am), H = h + 2 * (aire + am), D = est.z; est.W = W; est.H = H;
    const add = (g, m, z = 0, cs = true) => { const q = new T.Mesh(g, m); q.position.z = z; q.castShadow = cs; q.receiveShadow = true; piezas.add(q); return q; };
    if (est.marco !== 'nada') {
      const m = matMarco(est.marco); for (const [L, x, y, a] of [[W, 0, H / 2, 0], [W, 0, -H / 2, Math.PI], [H, -W / 2, 0, Math.PI / 2], [H, W / 2, 0, -Math.PI / 2]]) { const q = add(liston(L, am, D), m); q.position.set(x, y, 0); q.rotation.z = a; }
      add(new T.PlaneGeometry(W - am, H - am), new T.MeshStandardMaterial({ color: '#f4f2ed', roughness: .95 }), D - .017);
      const v = add(new T.PlaneGeometry(W - 2 * am, H - 2 * am), new T.MeshStandardMaterial({ color: '#000', roughness: .04, transparent: true, blending: T.AdditiveBlending, depthWrite: false, envMapIntensity: 1.1 }), D - .004, false); v.receiveShadow = false; v.renderOrder = 3;
    }
    const zp = est.marco === 'nada' ? .004 : D - .012; add(new T.PlaneGeometry(w, h), mo, zp);
    if (est.marco !== 'nada') { // sombra fina del papel sobre el fondo
      const [c, x] = lienzo2d(256, 256); x.filter = 'blur(5px)'; x.fillStyle = 'rgba(40,34,26,.5)'; x.fillRect(12, 12, 232, 232); const q = add(new T.PlaneGeometry(w * 1.045, h * 1.055), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false }), D - .0165, false); q.receiveShadow = false; q.position.y = -.0025; }
    texTras?.dispose(); texTras = trasera(o, W, H); const b = add(new T.PlaneGeometry(W - .004, H - .004), new T.MeshStandardMaterial({ map: texTras, roughness: .9 }), .001); b.rotation.y = Math.PI; sucio = true;
  }
  // sombra pegada a la pared cuando está colgado
  const [ch, xh] = lienzo2d(256, 256); xh.filter = 'blur(10px)'; xh.fillStyle = 'rgba(0,0,0,.42)'; xh.fillRect(30, 30, 196, 196); const halo = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: new T.CanvasTexture(ch), transparent: true, depthWrite: false, opacity: 0 })); halo.position.z = .001; s.add(halo);
  // movimiento
  let p = 0, pv = 0, giro = quieto ? -.32 : -.75, cab = .03, v = 0, toca = false, pausa = 0, px = 0, py = 0, pinta0 = -1, cambio = null, visible = true, sucio = true, lista = false, previo = performance.now(), rx = 0, ry = 0, mx = 0, my = 0, bal = 0, colgado = false, modo = op.modo || 'portada';
  const delante = a => { const c = Math.cos(a); return c > .2 ? 1 : 1 + 1.9 * (.2 - c); };
  const toque = op.toque || lienzo; toque.style.touchAction = 'pan-y';
  toque.addEventListener('pointerdown', e => { if (e.target.closest('a,button,input,select')) return; if (pv > .25 && modo === 'portada') return; toca = true; px = e.clientX; py = e.clientY; v = 0; toque.setPointerCapture(e.pointerId); toque.classList.add('agarra'); });
  toque.addEventListener('pointermove', e => { const q = lienzo.getBoundingClientRect(); mx = (e.clientX - q.left) / q.width - .5; my = (e.clientY - q.top) / q.height - .5; if (!toca) return; const dx = e.clientX - px; giro += dx * .009; v = dx * .009 * 60; cab = Math.max(-.4, Math.min(.4, cab + (e.clientY - py) * .004)); px = e.clientX; py = e.clientY; });
  const suelta = () => { if (toca) { toca = false; pausa = performance.now() + 3000; toque.classList.remove('agarra'); } }; toque.addEventListener('pointerup', suelta); toque.addEventListener('pointercancel', suelta);
  const blanca = new T.Color('#f4f3f0'), tinte = blanca.clone(); let vw = 1, vh = 1;
  function mide() { const w = lienzo.clientWidth, h = lienzo.clientHeight; if (!w || !h) return; vw = w; vh = h; r.setPixelRatio(Math.min(devicePixelRatio || 1, w < 800 ? 2 : 1.6)); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); sucio = true; }
  new ResizeObserver(mide).observe(lienzo); mide(); new IntersectionObserver(e => { visible = e.at(-1).isIntersecting; sucio = true; }).observe(lienzo);
  const Y = 1.52;
  function coloca(t, dt) {
    const est1 = vw < 820, tb = est1 && op.hueco ? op.hueco() / vh : .4, tan = Math.tan(cam.fov * Math.PI / 360), W = est.W || 1.1, H = est.H || .8, diag = Math.hypot(W, .1);
    // A: el cuadro en el aire. B: colgado, con sala alrededor
    const ka = op.centro ? .7 : est1 ? .8 : .44, dA = Math.max(W / (2 * tan * cam.aspect * ka), H / (2 * tan * (op.centro ? .66 : est1 ? Math.max(.2, 1 - tb - .1) : .6))), zA = .55;
    const altoB = Math.max(est1 && !op.centro ? 2.3 : 2.75, H * 1.7), dB = Math.max(altoB / (2 * tan * (est1 && !op.centro ? .6 : 1)), (Math.max(W, 1.7) * 1.12) / (2 * tan * cam.aspect * (est1 || op.centro ? 1 : .62)));
    const k = suave(.04, .72, pv), g = suave(.03, .42, pv), c = suave(.3, .72, pv), d = mez(dA + zA, dB, k);
    const fx = op.centro ? 0 : mez(est1 ? 0 : .215, est1 ? 0 : .17, k), fy = op.centro ? mez(.02, .17, k) : mez(est1 ? .5 - (tb + 1) / 2 + .012 : -.03, est1 ? .31 : .17, k); // sitio del cuadro en la pantalla
    const zc = mez(zA, .002, c), anchoV = 2 * tan * (d - zc) * cam.aspect, altoV = 2 * tan * (d - zc);
    rx += (mx - rx) * Math.min(1, dt * 3); ry += (my - ry) * Math.min(1, dt * 3);
    const X = -fx * anchoV; cam.position.set(X + rx * .2 * (1 - k * .4), Y - fy * altoV - ry * .1, d); cam.lookAt(X, Y - fy * altoV, zc);
    const z = zc, n = Math.round(giro / (Math.PI * 2)) * Math.PI * 2; 
    if (pv > .72 && !colgado) { colgado = true; bal = quieto ? 0 : .035; } if (pv < .6) colgado = false; bal *= Math.pow(.18, dt);
    let ex = 0; if (cambio) { const q = Math.min(1, (t - cambio.t0) / cambio.ms), e = q < .5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2; ex = e * Math.PI * 2; if (!cambio.hecho && e >= .5) { cambio.hecho = true; cambio.fn(); } if (q >= 1) cambio = null; }
    cuadro.position.set(0, Y + (quieto ? 0 : Math.sin(t / 1300) * .008 * (1 - c)), z + Math.sin(ex / 2) * .62 * c);
    halo.position.set(.012, Y - .022, .001); halo.scale.set(W * 1.32, H * 1.34, 1); cuadro.rotation.set(mez(cab, 0, g), mez(giro, n, g) + ex, Math.sin(t / 190) * bal);
    mp.color.lerpColors(blanca, tinte, op.centro ? k : suave(.25, .6, pv)); foco.angle = .72; halo.material.opacity = c;
  }
  function paso(t) {
    requestAnimationFrame(paso); const dt = Math.min(.05, (t - previo) / 1000); previo = t; if (!visible || !lista || document.hidden) return;
    const antes = pv; pv += (p - pv) * Math.min(1, dt * (quieto ? 60 : 7)); if (Math.abs(p - pv) < .0004) pv = p;
    if (!toca && pv < .42 && modo === 'portada') { if (Math.abs(v) > .02 && t < pausa) { giro += v * dt; v *= Math.pow(.05, dt); } else if (t > pausa && !quieto) { giro += .36 * delante(giro) * dt; cab += (.03 - cab) * dt; } }
    if (pinta0 >= 0) { const q = (t - pinta0) / 5200; uT.value = q >= 1 ? 1 : 1 - Math.pow(1 - Math.max(0, q), 1.25); if (q >= 1) pinta0 = -1; sucio = true; }
    const vivo = pv < .75 || antes !== pv || cambio || bal > .0006 || toca || Math.abs(mx - rx) > .002 || Math.abs(my - ry) > .002;
    if (!vivo && !sucio) return; sucio = false; coloca(t, dt); r.render(s, cam); op.alPintar?.(api);
  }
  requestAnimationFrame(paso);
  const lee = u => new Promise((ok, no) => new T.TextureLoader().load(u, ok, undefined, no));
  async function carga(u) { // el servidor de la galería a veces da el permiso a la segunda: se reintenta
    if (!/^http/.test(u)) return lee(u);
    for (let i = 0; ; i++) try { const q = await fetch(u, { mode: 'cors', cache: i ? 'reload' : 'default' }); if (!q.ok) throw Error(q.status); const b = URL.createObjectURL(await q.blob()), x = await lee(b); URL.revokeObjectURL(b); return x; } catch (e) { if (i > 3) throw e; await new Promise(r => setTimeout(r, 250 * (i + 1))); }
  }
  let turno = 0;
  const api = {
    est, get p() { return pv; },
    async obra(o, { gira = true } = {}) {
      const n = ++turno, [a, b] = await Promise.all([carga(o.img), o.mapa ? carga(o.mapa) : null]); if (n !== turno) return; a.colorSpace = T.SRGBColorSpace; a.anisotropy = 8; if (b) { b.colorSpace = T.NoColorSpace; b.generateMipmaps = false; b.minFilter = T.LinearFilter; }
      if (!est.logo && o.logo) { est.logo = new Image(); est.logo.src = o.logo; await est.logo.decode().catch(() => est.logo = null); try { await document.fonts.load('500 20px Jost'); } catch {} }
      const pon = () => { texObra?.dispose(); texObra = a; mo.map = a; uM.value = b; uS.value = b && !quieto ? 1 : 0; est.obra = o; est.w = o.w; est.h = o.h; mo.needsUpdate = true; monta(); if (b && !quieto) { uT.value = 0; pinta0 = performance.now() + (lista ? 0 : 500); } };
      if (!lista) { pon(); coloca(performance.now(), .016); await r.compileAsync(s, cam); lista = true; previo = performance.now(); r.render(s, cam); op.alCargar?.(); } else if (quieto || !gira) pon(); else { if (cambio && !cambio.hecho) cambio.fn = pon; else cambio = { t0: performance.now(), ms: 1100, fn: pon, hecho: false }; }
    },
    marco(k) { est.marco = k; monta(); }, pared(c) { tinte.set(c); sucio = true; },
    progreso(x) { p = Math.max(0, Math.min(1, x)); }, salta(x) { p = pv = x; sucio = true; }, repinta() { if (uM.value) { uT.value = 0; pinta0 = performance.now(); } },
    caja() { const v3 = (x, y) => { const q = new T.Vector3(x, y, .03).add(new T.Vector3(0, Y, 0)).project(cam); return [(q.x + 1) / 2 * vw, (1 - q.y) / 2 * vh]; }, a = v3(-est.w / 2, est.h / 2), b = v3(est.w / 2, -est.h / 2), m = v3(-est.W / 2, est.H / 2), n = v3(est.W / 2, -est.H / 2); return { x: a[0], y: a[1], w: b[0] - a[0], h: b[1] - a[1], X: m[0], Y: m[1], W: n[0] - m[0], H: n[1] - m[1] }; },
    pose(o) { giro = o.giro ?? giro; cab = o.cab ?? cab; pausa = 1e12; uT.value = o.t ?? 1; pinta0 = -1; p = pv = o.p ?? pv; sucio = true; coloca(performance.now(), 0); r.render(s, cam); }, _: { r, s, cam, foco }
  };
  return api;
}
