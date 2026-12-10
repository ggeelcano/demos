// Escena común para la portada y el configurador: plataforma giratoria con aro verde, luces y arrastre.
import * as THREE from 'three';
import { RoomEnvironment } from './vendor/addons/environments/RoomEnvironment.js';
import { crearBici } from './bici3d.js';

const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fino = matchMedia('(pointer: fine)').matches;

function degradado(tam, paradas) {
  const c = document.createElement('canvas'); c.width = c.height = tam; const x = c.getContext('2d');
  const g = x.createRadialGradient(tam / 2, tam / 2, 0, tam / 2, tam / 2, tam / 2); paradas.forEach(([p, col]) => g.addColorStop(p, col)); x.fillStyle = g; x.fillRect(0, 0, tam, tam);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function suelo() {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'); x.translate(512, 512);
  const g = x.createRadialGradient(0, 0, 40, 0, 0, 512); g.addColorStop(0, '#2b312e'); g.addColorStop(.75, '#191e1b'); g.addColorStop(1, '#0e1210'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 512, 0, 7); x.fill();
  x.strokeStyle = 'rgba(255,255,255,.05)'; for (const r of [300, 380, 470]) { x.lineWidth = 2; x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); }
  for (let i = 0; i < 90; i++) { const a = i / 90 * Math.PI * 2, l = i % 5 ? 478 : 462; x.strokeStyle = i % 5 ? 'rgba(255,255,255,.12)' : 'rgba(0,220,120,.55)'; x.lineWidth = i % 5 ? 2 : 4; x.beginPath(); x.moveTo(Math.cos(a) * l, Math.sin(a) * l); x.lineTo(Math.cos(a) * 492, Math.sin(a) * 492); x.stroke(); }
  x.fillStyle = 'rgba(255,255,255,.2)'; x.font = '46px "Bebas Neue", Arial Narrow, sans-serif'; x.textAlign = 'center';
  const t = 'THE GARAGE KODE  ·  ELCHE  ·  '; const vueltas = 3, n = t.length * vueltas; for (let i = 0; i < n; i++) { x.save(); x.rotate(-i / n * Math.PI * 2); x.fillText(t[i % t.length], 0, 440); x.restore(); }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return tx;
}
function sombraContacto() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const x = c.getContext('2d');
  const m = (cx, cy, rx, ry, a) => { x.save(); x.translate(cx, cy); x.scale(rx, ry); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(.5, `rgba(0,0,0,${a * .5})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 1, 0, 7); x.fill(); x.restore(); };
  m(512, 128, 430, 70, .55); m(200, 128, 120, 46, .9); m(824, 128, 120, 46, .9);
  return new THREE.CanvasTexture(c);
}

export function crearEscena(cont, { base = '', yaw = -.62, auto = true, encuadre = {} } = {}) {
  const ren = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  ren.toneMapping = THREE.NeutralToneMapping; ren.toneMappingExposure = 1.02;
  if (fino) { ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap; }
  const cv = ren.domElement; cv.className = 'lienzo3d'; cv.setAttribute('aria-hidden', 'true'); cont.appendChild(cv);

  const esc = new THREE.Scene(); const pm = new THREE.PMREMGenerator(ren); const entorno = new RoomEnvironment(); esc.environment = pm.fromScene(entorno, .03).texture; esc.environmentIntensity = .82;
  const key = new THREE.DirectionalLight('#fff6ea', 2.1); key.position.set(3.5, 9, 7); esc.add(key);
  if (fino) { key.castShadow = true; key.shadow.mapSize.set(1024, 1024); const s = key.shadow.camera; s.left = -6; s.right = 6; s.top = 7; s.bottom = -3; s.near = 1; s.far = 24; key.shadow.bias = -.0012; key.shadow.normalBias = .02; key.shadow.radius = 5; }
  const verde = new THREE.DirectionalLight('#35ffa6', 1.5); verde.position.set(-7, 3.2, -6); esc.add(verde);
  const relleno = new THREE.DirectionalLight('#ffffff', .9); relleno.position.set(-5, 3, 8); esc.add(relleno);
  const contra = new THREE.DirectionalLight('#dff2ff', 2.6); contra.position.set(6, 5, -6); esc.add(contra);

  const mesa = new THREE.Group(); esc.add(mesa); // gira con la bici
  const R = 5.35;
  const plato = new THREE.Mesh(new THREE.CylinderGeometry(R, R, .14, 120), [new THREE.MeshStandardMaterial({ color: '#0c0f0e', roughness: .5 }), new THREE.MeshStandardMaterial({ color: '#0c0f0e' }), new THREE.MeshBasicMaterial({ color: '#000' })]); plato.position.y = -.08; mesa.add(plato);
  const tapa = new THREE.Mesh(new THREE.CircleGeometry(R, 120).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: suelo(), roughness: .62, metalness: .25, envMapIntensity: .5 })); tapa.receiveShadow = true; mesa.add(tapa);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(R + .03, .035, 8, 160).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#19f08b', toneMapped: false })); aro.position.y = -.04; esc.add(aro);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(20, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: degradado(256, [[0, 'rgba(0,191,99,0)'], [.5, 'rgba(0,210,110,0)'], [.545, 'rgba(0,220,120,.55)'], [.7, 'rgba(0,191,99,.16)'], [1, 'rgba(0,191,99,0)']]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); halo.position.y = -.16; esc.add(halo);
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(10.4, 2.5).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: sombraContacto(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 })); sc.position.y = .004; mesa.add(sc);

  const bici = crearBici({ base }); mesa.add(bici.raiz);
  const cam = new THREE.PerspectiveCamera(24, 1, .5, 80);
  const enc = { x: 0, y: 2.45, inc: .11, ancho: 10.6, alto: 6.6, dx: 0, dy: 0, zoom: 1, ...encuadre };

  let W = 0, H = 0;
  function medir() {
    const w = cont.clientWidth, h = cont.clientHeight; if (!w || !h) return; W = w; H = h;
    ren.setPixelRatio(Math.min(devicePixelRatio || 1, fino ? 2 : 1.75)); ren.setSize(w, h, false); colocar();
  }
  const est = { yaw, vel: 0, inc: 0, meta: null, incMeta: 0, tocado: 0, arrastra: false, zoom: 1, zoomMeta: 1 };
  function colocar() {
    if (!W) return; const util = enc.util ? enc.util(W, H) : { w: W, h: H, dx: 0, dy: 0 };
    cam.aspect = W / H; cam.fov = 24; const tv = Math.tan(THREE.MathUtils.degToRad(12));
    const dH = enc.alto / 2 / tv * (H / util.h), dW = enc.ancho / 2 / (tv * cam.aspect) * (W / util.w);
    const d = Math.max(dH, dW) / est.zoom, inc = enc.inc + est.inc;
    cam.position.set(0, enc.y + Math.sin(inc) * d, Math.cos(inc) * d); cam.lookAt(0, enc.y, 0);
    cam.setViewOffset(W, H, -util.dx, -util.dy, W, H); cam.updateProjectionMatrix();
  }

  /* arrastre */
  let px0 = 0, py0 = 0;
  cv.style.touchAction = 'pan-y';
  cv.addEventListener('pointerdown', e => { est.arrastra = true; est.meta = null; est.vel = 0; px0 = e.clientX; py0 = e.clientY; est.tocado = performance.now(); try { cv.setPointerCapture(e.pointerId); } catch {} cv.classList.add('agarrado'); });
  cv.addEventListener('pointermove', e => { if (!est.arrastra) return; const dx = e.clientX - px0, dy = e.clientY - py0; px0 = e.clientX; py0 = e.clientY; est.yaw += dx * .0085; est.vel = dx * .0085; if (e.pointerType === 'mouse') est.incMeta = THREE.MathUtils.clamp(est.incMeta + dy * .003, -.1, .45); est.tocado = performance.now(); pedir(); });
  const soltar = () => { if (!est.arrastra) return; est.arrastra = false; est.tocado = performance.now(); cv.classList.remove('agarrado'); };
  cv.addEventListener('pointerup', soltar); cv.addEventListener('pointercancel', soltar);

  /* bucle: solo si se ve */
  let visible = false, raf = 0, ult = 0, primera = null; const alFrame = [];
  function pedir() { if (visible && !raf && !document.hidden) raf = requestAnimationFrame(paso); }
  function paso(t) {
    raf = 0; const dt = Math.min(.05, ult ? (t - ult) / 1000 : .016); ult = t;
    const ahora = performance.now(); let sigue = false;
    if (est.meta !== null) { const d = est.meta - est.yaw; est.yaw += d * Math.min(1, dt * 5); if (Math.abs(d) < .004) { est.yaw = est.meta; est.meta = null; est.tocado = ahora; } sigue = true; }
    else if (!est.arrastra && Math.abs(est.vel) > .0006) { est.yaw += est.vel; est.vel *= Math.pow(.02, dt); sigue = true; }
    if (auto && !quieto && !est.arrastra && est.meta === null && ahora - est.tocado > 3000) { est.yaw += dt * .35 * (api.ritmo ?? 1); sigue = true; }
    const di = est.incMeta - est.inc; if (Math.abs(di) > .001) { est.inc += di * Math.min(1, dt * 6); sigue = true; }
    const dz = est.zoomMeta - est.zoom; if (Math.abs(dz) > .001) { est.zoom += dz * Math.min(1, dt * 4); sigue = true; }
    for (const f of alFrame) if (f(dt, t)) sigue = true;
    mesa.rotation.y = est.yaw; colocar(); ren.render(esc, cam);
    if (primera) { const p = primera; primera = null; p(); }
    if (sigue || auto) pedir();
  }
  new IntersectionObserver(es => { visible = es[0].isIntersecting; ult = 0; if (visible) pedir(); }, { rootMargin: '80px' }).observe(cont);
  document.addEventListener('visibilitychange', () => { ult = 0; pedir(); });
  new ResizeObserver(() => { medir(); pedir(); }).observe(cont);
  bici.alPintar(pedir); medir();

  const v = new THREE.Vector3();
  const api = {
    bici, cv, est, enc, ritmo: 1,
    lista: new Promise(r => { primera = r; }),
    alFrame(f) { alFrame.push(f); pedir(); },
    pedir, medir,
    mirar(y, inc = 0) { // gira por el camino corto hasta el ángulo y
      const dos = Math.PI * 2; let d = (y - est.yaw) % dos; if (d > Math.PI) d -= dos; if (d < -Math.PI) d += dos; est.meta = est.yaw + d; est.incMeta = inc; est.vel = 0; est.tocado = performance.now() + 2500; pedir();
    },
    zoom(z) { est.zoomMeta = z; pedir(); },
    punto(p) { v.copy(p).applyMatrix4(mesa.matrixWorld).project(cam); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, z: v.z }; },
    foto() { mesa.rotation.y = est.yaw; colocar(); ren.render(esc, cam); return cv.toDataURL('image/png'); },
    ocultarPlato(o) { tapa.visible = plato.visible = aro.visible = halo.visible = !o; },
  };
  pedir();
  return api;
}
