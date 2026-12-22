// La revista de Tu Salud Integral en 3D: las hojas se doblan, se pasan solas y se pasan con el dedo.
import * as THREE from './vendor/three.module.min.js';

const W = 1, H = 1.5, NX = 36, NY = 8, GRUESO = .0055, PI = Math.PI;
const lim = (v, a, b) => Math.min(b, Math.max(a, v));
const suave = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export function revista3d(host, { paginas, alCambiar, quieta = false, margen = 1.12 } = {}) {
  const N = paginas.length / 2;
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  const lienzo = r.domElement;
  lienzo.setAttribute('aria-hidden', 'true');
  host.appendChild(lienzo);

  const escena = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(24, 1, 1, 14);
  const mundo = new THREE.Group(), revista = new THREE.Group();
  mundo.add(revista); escena.add(mundo);
  const GIRO = { x: -.5, y: -.07, z: -.045 };

  escena.add(new THREE.AmbientLight(0xffffff, 1.95));
  const sol = new THREE.DirectionalLight(0xffffff, 1.75);
  sol.position.set(-1.7, 2.3, 3.6);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -1.9, right: 1.9, top: 1.7, bottom: -1.7, near: .5, far: 9 });
  sol.shadow.bias = -.0005; sol.shadow.normalBias = .012; sol.shadow.radius = 5;
  mundo.add(sol, sol.target);

  // sombra proyectada y sombra de contacto, ancha y difusa
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(7, 5), new THREE.ShadowMaterial({ opacity: .3 }));
  suelo.position.z = -.012; suelo.receiveShadow = true; mundo.add(suelo);
  const c2 = document.createElement('canvas'); c2.width = c2.height = 256;
  const g2 = c2.getContext('2d'); g2.filter = 'blur(22px)'; g2.fillStyle = '#000'; g2.fillRect(52, 52, 152, 152);
  const manchaMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c2), transparent: true, opacity: .34, depthWrite: false });
  const mancha = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), manchaMat);
  mancha.position.set(.05, -.07, -.02); revista.add(mancha);

  // ---------- hojas ----------
  const carga = new THREE.TextureLoader();
  const aniso = Math.min(8, r.capabilities.getMaxAnisotropy());
  const pedida = new Set();
  let sucia = true;
  const hojas = Array.from({ length: N }, (_, i) => {
    const geo = new THREE.PlaneGeometry(W, H, NX, NY);
    const mat = lado => new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: .5, metalness: 0, side: lado });
    const mf = mat(THREE.FrontSide), mb = mat(THREE.BackSide);
    const f = new THREE.Mesh(geo, mf), b = new THREE.Mesh(geo, mb);
    for (const m of [f, b]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; revista.add(m); }
    b.castShadow = false;
    return { i, geo, mf, mb, t: 0, de: 0, a: 0, ini: 0, dur: 0, va: false };
  });
  function pedir(n) {
    if (n < 0 || n >= paginas.length || pedida.has(n)) return;
    pedida.add(n);
    carga.load(paginas[n], tx => {
      tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = aniso;
      const h = hojas[n >> 1], m = n % 2 ? h.mb : h.mf;
      if (n % 2) { tx.wrapS = THREE.RepeatWrapping; tx.repeat.x = -1; tx.offset.x = 1; }
      m.map = tx; m.color.set(0xffffff); m.needsUpdate = true; sucia = true;
    });
  }

  function doblar(h) {
    const p = h.geo.attributes.position, ds = W / NX;
    const zd = (N - 1 - h.i) * GRUESO, zi = h.i * GRUESO;
    for (let j = 0; j <= NY; j++) {
      const v = .5 - j / NY;                                   // arriba +.5, abajo -.5
      const t = lim(h.t - .16 * v * Math.sin(PI * h.t), 0, 1); // la esquina de abajo va por delante
      const guia = .78 * Math.sin(2 * PI * t);
      let x = 0, z = zd + (zi - zd) * t;
      for (let k = 0; k <= NX; k++) {
        if (k) {
          const s = (k - .5) / NX;
          const reposo = .6 * Math.exp(-s * 10) - .055 * s;
          const fi = lim(reposo + (PI - 2 * reposo) * t + guia * (s - .42) * 1.5, -.055, PI + .055);
          x += Math.cos(fi) * ds; z += Math.sin(fi) * ds;
        }
        p.setXYZ(j * (NX + 1) + k, x, v * H, Math.max(z, 0));
      }
    }
    p.needsUpdate = true; h.geo.computeVertexNormals(); h.geo.computeBoundingSphere();
  }
  function colocar() {
    const a = hojas[0].t, z = hojas[N - 1].t;
    revista.position.x = -.5 * (1 - a) + .5 * z;
    mancha.scale.set(1.75 + 1.65 * Math.min(a, 1 - z), 2.5, 1);
    mancha.position.x = .5 * (1 - a) - .5 * z + .04;
  }
  hojas.forEach(doblar); colocar();

  // ---------- movimiento ----------
  let k = 0;                                                    // hojas pasadas
  const mover = (h, a, dur, espera = 0) => { h.de = h.t; h.a = a; h.dur = dur; h.ini = performance.now() + espera; h.va = true; };
  function ir(n, { dur = 1250, paso = 95 } = {}) {
    n = lim(n, 0, N); if (n === k) return;
    const d = Math.sign(n - k), cuantas = Math.abs(n - k);
    for (let c = 0; c < cuantas; c++) {
      const h = hojas[d > 0 ? k + c : k - 1 - c];
      mover(h, d > 0 ? 1 : 0, cuantas > 1 ? dur * .72 : dur, c * paso);
    }
    k = n;
    for (let q = -1; q < 5; q++) pedir(2 * k + q);
    alCambiar?.(k);
  }

  let solo = !quieta, prox = performance.now() + 900, vuelta;
  const pausa = ms => { prox = performance.now() + ms; };
  function guion(ahora) {
    if (!solo || ahora < prox || tira) return;
    if (k < N - 1) { ir(k + 1); prox = ahora + (k === 1 ? 3600 : 3000); }
    else { ir(1, { dur: 1150, paso: 120 }); prox = ahora + 4200; }
  }

  // ---------- dedo y ratón ----------
  let tira = null;
  const caja = () => lienzo.getBoundingClientRect();
  lienzo.addEventListener('pointerdown', e => {
    const b = caja(), der = e.clientX > b.left + b.width / 2;
    const van = hojas.filter(x => x.va);
    if (van.length > 1) return;                                 // está volviendo al principio
    const h = van[0] || (der ? hojas[k] : hojas[k - 1]);         // si una hoja se está pasando, se coge esa
    if (!h) return;
    const suelta = !van.length; h.va = false;
    tira = { h, der, suelta, x: e.clientX, y: e.clientY, t0: h.t, anc: b.width * .72, mv: 0, ult: e.clientX, vel: 0 };
    lienzo.setPointerCapture(e.pointerId);
  });
  lienzo.addEventListener('pointermove', e => {
    if (!tira) return;
    const dx = e.clientX - tira.x;
    tira.mv = Math.max(tira.mv, Math.abs(dx)); tira.vel = e.clientX - tira.ult; tira.ult = e.clientX;
    if (tira.mv > 6) { tira.h.t = lim(tira.t0 - dx / tira.anc, 0, 1); doblar(tira.h); colocar(); sucia = true; }
  });
  const soltar = () => {
    if (!tira) return;
    const { h, der, suelta, mv, vel } = tira; tira = null; pausa(6500);
    if (mv <= 6 && !suelta) { mover(h, k > h.i ? 1 : 0, 520); return; }   // solo la ha parado un momento: que termine
    if (mv <= 6) { ir(der ? k + 1 : k - 1); return; }
    const pasa = Math.abs(vel) > 4 ? vel < 0 : h.t > .5;
    const n = h.i + (pasa ? 1 : 0);
    mover(h, pasa ? 1 : 0, 520);
    if (n !== k) { k = n; for (let q = -1; q < 5; q++) pedir(2 * k + q); alCambiar?.(k); }
  };
  lienzo.addEventListener('pointerup', soltar);
  lienzo.addEventListener('pointercancel', soltar);

  const mira = { x: 0, y: 0, tx: 0, ty: 0 };
  if (matchMedia('(hover:hover) and (pointer:fine)').matches && !quieta) addEventListener('pointermove', e => {
    mira.tx = (e.clientX / innerWidth - .5) * 2; mira.ty = (e.clientY / innerHeight - .5) * 2;
  }, { passive: true });

  // ---------- pintar ----------
  function medir() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false);
    cam.aspect = w / h;
    const tan = Math.tan(cam.fov * PI / 360);
    cam.position.set(0, 0, Math.max((1.5 * margen) / 2 / tan, (2.12 * margen) / 2 / tan / cam.aspect) + .35);
    cam.updateProjectionMatrix(); sucia = true;
  }
  new ResizeObserver(medir).observe(host); medir();

  let visible = false, marco = 0;
  function pinta(ahora) {
    marco = requestAnimationFrame(pinta);
    guion(ahora);
    for (const h of hojas) if (h.va && ahora >= h.ini) {
      const q = lim((ahora - h.ini) / h.dur, 0, 1);
      h.t = h.de + (h.a - h.de) * suave(q); if (q === 1) { h.va = false; h.t = h.a; }
      doblar(h); colocar(); sucia = true;
    }
    mira.x += (mira.tx - mira.x) * .06; mira.y += (mira.ty - mira.y) * .06;
    if (Math.abs(mira.tx - mira.x) + Math.abs(mira.ty - mira.y) > .002) sucia = true;
    if (!sucia) return;
    mundo.rotation.set(GIRO.x + mira.y * .05, GIRO.y + mira.x * .09, GIRO.z);
    r.render(escena, cam); sucia = false;
  }
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !visible) { visible = true; pausa(k ? 1600 : 900); marco = requestAnimationFrame(pinta); }
    else if (!e.isIntersecting && visible) { visible = false; cancelAnimationFrame(marco); }
  }, { rootMargin: '80px' }).observe(host);

  for (let n = 0; n < 5; n++) pedir(n);
  if (quieta) { hojas[0].t = 1; k = 1; doblar(hojas[0]); colocar(); }
  // para las pruebas y las capturas
  return { ir: n => { pausa(6500); ir(n); }, get k() { return k; }, get enMarcha() { return hojas.some(h => h.va); }, fijar(ts) { solo = false; ts.forEach((t, i) => { hojas[i].va = false; hojas[i].t = t; doblar(hojas[i]); }); k = ts.filter(t => t > .5).length; for (let n = 0; n < paginas.length; n++) pedir(n); colocar(); sucia = true; }, lienzo };
}
