// Carro de la compra 3D en la cabecera de la portada, con productos reales de Más Descuento dentro.
// Los envases salen de sus fotos de producto (silueta y etiqueta, ver _src/3d/hacer.mjs).
// Gira solo a unos 20°/s; se para al tocarlo o arrastrarlo y vuelve a girar a los 3 s. Con «reducir movimiento», quieto.
import * as THREE from './vendor/three.module.min.js';
import { PRODUCTOS } from './carro-productos.js?v=1';

const caja = document.querySelector('.hero-3d');
const canvas = caja && caja.querySelector('canvas');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FONDO = '#eef0f2';
if (canvas) {
  try { iniciar(); } catch (e) { console.warn(e); caja.classList.add('sin-3d'); }
}

function lienzo(w, h, pintar) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  pintar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Estudio de foto: sala clara, ventanal grande a la izquierda, tira de luz a la derecha y techo
function estudio() {
  const e = new THREE.Scene();
  const geo = new THREE.BoxGeometry();
  const luz = v => { const m = new THREE.MeshBasicMaterial(); m.color.setScalar(v); return m; };
  const pon = (mat, x, y, z, sx, sy, sz, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.y = ry; e.add(m); };
  const sala = new THREE.MeshBasicMaterial({ side: THREE.BackSide }); sala.color.setRGB(0.16, 0.165, 0.17);
  pon(sala, 0, 6, 0, 30, 24, 30);
  const suelo = new THREE.MeshBasicMaterial(); suelo.color.setRGB(0.3, 0.3, 0.31); pon(suelo, 0, -0.2, 0, 30, 0.2, 30);
  pon(luz(9), -9, 4, 3, 0.3, 7, 8, 0.2);     // ventanal izquierdo
  pon(luz(5), 9, 4, 2, 0.3, 9, 1.4, -0.3);   // tira de luz derecha
  pon(luz(3.2), 0, 11, 0, 9, 0.3, 9);        // techo
  pon(luz(2), 0, 3, -10, 10, 5, 0.3);        // fondo
  pon(luz(1.4), 0, 3, 11, 10, 5, 0.3);       // frente
  return e;
}

function iniciar() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  const NITIDEZ = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(estudio(), 0.02).texture;
  pm.dispose();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 50);
  const luzP = new THREE.DirectionalLight(0xfff4e6, 1.5); luzP.position.set(-3, 6, 4); scene.add(luzP);
  const relleno = new THREE.DirectionalLight(0xffffff, 0.5); relleno.position.set(4, 2, 3); scene.add(relleno);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8c90, 0.35));

  // ---------- materiales ----------
  const cromo = new THREE.MeshStandardMaterial({ color: 0xe6e8ea, metalness: 1, roughness: 0.2, envMapIntensity: 1.15 });
  const cromoMate = new THREE.MeshStandardMaterial({ color: 0xc9ccd0, metalness: 1, roughness: 0.34, envMapIntensity: 1 });
  const naranja = new THREE.MeshPhysicalMaterial({ color: 0xf25a00, roughness: 0.42, metalness: 0, clearcoat: 0.35, clearcoatRoughness: 0.4 });
  const goma = new THREE.MeshStandardMaterial({ color: 0x26282b, roughness: 0.82, metalness: 0 });
  const buje = new THREE.MeshStandardMaterial({ color: 0xb8bcc2, roughness: 0.45, metalness: 0.2 });

  const carro = new THREE.Group();

  // ---------- alambres: todos los tramos rectos van en dos mallas instanciadas ----------
  const finos = [], gruesos = [], nudos = [];
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const tramo = (lista, a, b, r) => lista.push([a, b, r]);
  // cesta: trapecio abierto por arriba, más larga arriba que abajo y más estrecha delante
  const yB = 0.5, yT = 0.93, xBf = -0.29, xBb = 0.31, xTf = -0.45, xTb = 0.36, zF = 0.195, zA = 0.25;
  const P = (t, h, lado) => { const x = THREE.MathUtils.lerp(THREE.MathUtils.lerp(xBf, xBb, t), THREE.MathUtils.lerp(xTf, xTb, t), h); return V(x, THREE.MathUtils.lerp(yB, yT, h), lado * THREE.MathUtils.lerp(zF, zA, t)); };
  const lazo = (h, r, lista) => {
    tramo(lista, P(0, h, -1), P(1, h, -1), r); tramo(lista, P(0, h, 1), P(1, h, 1), r);
    tramo(lista, P(0, h, -1), P(0, h, 1), r); tramo(lista, P(1, h, -1), P(1, h, 1), r);
  };
  for (const h of [0, 0.17, 0.34, 0.51, 0.68, 0.85]) lazo(h, 0.0032, finos);
  lazo(1, 0.0075, gruesos);
  [[0, -1], [0, 1], [1, -1], [1, 1]].forEach(([t, l]) => { tramo(gruesos, P(t, 0, l), P(t, 1, l), 0.0055); nudos.push([P(t, 1, l), 0.0085]); });
  const NL = 24; // varillas a lo largo de los costados
  for (let i = 1; i < NL; i++) { const t = i / NL; for (const l of [-1, 1]) tramo(finos, P(t, 0, l), P(t, 1, l), 0.0028); }
  const NA = 13; // varillas del frontal y de la puerta de atrás
  for (const t of [0, 1]) for (let j = 1; j < NA; j++) { const f = j / NA * 2 - 1; const a = P(t, 0, 1), b = P(t, 1, 1); tramo(finos, V(a.x, a.y, a.z * f), V(b.x, b.y, b.z * f), 0.0028); }
  // suelo de la cesta
  for (let j = 0; j <= NA; j++) { const f = j / NA * 2 - 1; const a = P(0, 0, 1), b = P(1, 0, 1); tramo(finos, V(a.x, yB, a.z * f), V(b.x, yB, b.z * f), 0.003); }
  for (let i = 1; i < 8; i++) tramo(finos, P(i / 8, 0, -1), P(i / 8, 0, 1), 0.003);
  // empuñadura y brazos
  const xM = 0.475, yM = 1.0, zM = 0.245;
  tramo(gruesos, P(1, 1, -1), V(xM, yM, -zM), 0.0085); tramo(gruesos, P(1, 1, 1), V(xM, yM, zM), 0.0085);
  tramo(gruesos, V(xM, yM, -zM - 0.012), V(xM, yM, zM + 0.012), 0.0095);
  nudos.push([V(xM, yM, -zM), 0.0105], [V(xM, yM, zM), 0.0105]);
  // bastidor: patas traseras desde el mango hasta las ruedas, largueros y travesaños
  const yR = 0.115, xRa = 0.33, zRa = 0.225, xRd = -0.41, zRd = 0.165;
  for (const l of [-1, 1]) {
    tramo(gruesos, V(xM - 0.035, yM - 0.035, l * (zM - 0.004)), V(xRa, yR, l * zRa), 0.011);
    tramo(gruesos, V(xRa, yR, l * zRa), V(xRd, yR, l * zRd), 0.011);
    tramo(gruesos, V(xBf + 0.02, yB, l * zF * 0.92), V(xBf + 0.005, yR, l * zRd * 1.03), 0.0075); // pata delantera de la cesta
    tramo(gruesos, V(xBb, yB, l * zA * 0.97), V(xBb + 0.06, yB - 0.01, l * zA * 0.97), 0.006);    // anclaje trasero
    nudos.push([V(xRa, yR, l * zRa), 0.013], [V(xRd, yR, l * zRd), 0.013]);
  }
  tramo(gruesos, V(xRd, yR, -zRd), V(xRd, yR, zRd), 0.011);
  tramo(gruesos, V(xRa, yR, -zRa), V(xRa, yR, zRa), 0.009);
  // bandeja de abajo
  const yBa = yR + 0.02;
  for (let j = 0; j <= 9; j++) { const z = (j / 9 * 2 - 1) * 0.16; tramo(finos, V(xRd + 0.06, yBa, z), V(xRa - 0.06, yBa, z), 0.0028); }
  for (const x of [xRd + 0.06, -0.04, xRa - 0.06]) tramo(finos, V(x, yBa, -0.165), V(x, yBa, 0.165), 0.0035);

  const instanciar = (lista, rad, mat) => {
    const geo = new THREE.CylinderGeometry(1, 1, 1, rad, 1, true);
    const m = new THREE.InstancedMesh(geo, mat, lista.length);
    const o = new THREE.Object3D(), Y = V(0, 1, 0);
    lista.forEach(([a, b, r], i) => {
      const d = b.clone().sub(a), L = d.length();
      o.position.copy(a).add(b).multiplyScalar(0.5);
      o.quaternion.setFromUnitVectors(Y, d.normalize());
      o.scale.set(r, L, r); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    });
    return m;
  };
  carro.add(instanciar(finos, 7, cromo));
  carro.add(instanciar(gruesos, 14, cromo));
  {
    const geo = new THREE.SphereGeometry(1, 14, 10), m = new THREE.InstancedMesh(geo, cromo, nudos.length), o = new THREE.Object3D();
    nudos.forEach(([p, r], i) => { o.position.copy(p); o.scale.setScalar(r); o.quaternion.identity(); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    carro.add(m);
  }
  // asa de plástico naranja (el color de su logo) y topes de las esquinas
  const asa = new THREE.Mesh(new THREE.CylinderGeometry(0.0185, 0.0185, 0.41, 28), naranja);
  asa.rotation.x = Math.PI / 2; asa.position.set(xM, yM, 0); carro.add(asa);
  for (const l of [-1, 1]) {
    const tope = new THREE.Mesh(new THREE.SphereGeometry(0.019, 20, 12), naranja); tope.scale.set(1, 1, 0.55); tope.position.set(xM, yM, l * 0.205); carro.add(tope);
    const parach = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), naranja); parach.scale.set(0.026, 0.024, 0.018); parach.position.set(xTf + 0.004, yT - 0.012, l * zF); carro.add(parach);
  }

  // ---------- ruedas giratorias ----------
  const gRueda = new THREE.CylinderGeometry(0.048, 0.048, 0.026, 28), gBuje = new THREE.CylinderGeometry(0.022, 0.022, 0.03, 18);
  const gHorq = new THREE.BoxGeometry(0.05, 0.07, 0.004), gPlaca = new THREE.BoxGeometry(0.07, 0.008, 0.05), gEje = new THREE.CylinderGeometry(0.012, 0.012, 0.03, 12);
  for (const [x, z] of [[xRa, -zRa], [xRa, zRa], [xRd, -zRd], [xRd, zRd]]) {
    const r = new THREE.Group(); r.position.set(x, 0, z);
    const ru = new THREE.Mesh(gRueda, goma); ru.rotation.x = Math.PI / 2; ru.position.set(-0.018, 0.048, 0); r.add(ru);
    const bu = new THREE.Mesh(gBuje, buje); bu.rotation.x = Math.PI / 2; bu.position.copy(ru.position); r.add(bu);
    for (const s of [-1, 1]) { const h = new THREE.Mesh(gHorq, cromoMate); h.position.set(-0.012, 0.075, s * 0.017); r.add(h); }
    const pl = new THREE.Mesh(gPlaca, cromoMate); pl.position.set(0, 0.106, 0); r.add(pl);
    const ej = new THREE.Mesh(gEje, cromoMate); ej.position.set(0, 0.105 + 0.012, 0); r.add(ej);
    carro.add(r);
  }

  // ---------- productos de Más Descuento, con sus fotos ----------
  const S = 1.3; // un poco más grandes que en la vida real, para que se lean
  const carga = new THREE.LoadingManager();
  const tl = new THREE.TextureLoader(carga);
  const tex = id => { const t = tl.load(`img/3d/${id}.webp?v=1`); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = NITIDEZ; return t; };
  const porId = Object.fromEntries(PRODUCTOS.map(p => [p.id, p]));
  function torno(p) {
    const g = new THREE.Group(), t = tex(p.id), pts = p.perfil.map(([r, y]) => new THREE.Vector2(r, y));
    const mat = new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.3, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.12 });
    for (const [ini, signo] of [[-Math.PI / 2, 1], [Math.PI / 2, -1]]) {
      const geo = new THREE.LatheGeometry(pts, 40, ini, Math.PI);
      const pos = geo.attributes.position, uv = geo.attributes.uv;
      for (let i = 0; i < pos.count; i++) uv.setXY(i, 0.5 + signo * 0.5 * pos.getX(i) / p.rmax, pos.getY(i) / p.alto);
      g.add(new THREE.Mesh(geo, mat));
    }
    g.scale.setScalar(S);
    return g;
  }
  function paquete(p) {
    const geo = new THREE.BoxGeometry(p.ancho, p.alto, p.fondo), uv = geo.attributes.uv;
    // caras: +x, -x, +y, -y, +z (frente), -z (detrás); los laterales cogen el borde de la foto
    const tira = (cara, fu, fv) => { for (let k = 0; k < 4; k++) { const i = cara * 4 + k; uv.setXY(i, fu(uv.getX(i), uv.getY(i)), fv(uv.getX(i), uv.getY(i))); } };
    tira(0, () => 0.975, (u, v) => v * 0.9 + 0.05); tira(1, () => 0.025, (u, v) => v * 0.9 + 0.05);
    tira(2, u => u * 0.9 + 0.05, () => 0.975); tira(3, u => u * 0.9 + 0.05, () => 0.025);
    const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map: tex(p.id), roughness: 0.5, metalness: 0, clearcoat: 0.25, clearcoatRoughness: 0.35 }));
    const g = new THREE.Group(); g.add(m); g.scale.setScalar(S);
    return g;
  }
  const hacer = p => p.tipo === 'torno' ? torno(p) : paquete(p);
  const suelo = yB + 0.004;
  const pon = (id, x, y, z, rx = 0, ry = 0, rz = 0) => { const p = porId[id]; if (!p) return; const o = hacer(p); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); carro.add(o); };
  const H = Math.PI / 2;
  // las cajas van por su centro; botellas y bote, por la base
  pon(18019, -0.055, suelo + 0.095 * S / 2, -0.105, -H, 0, H);          // pan de molde ifa, tumbado en el fondo
  pon(18193, -0.085, suelo + 0.095 * S + 0.065 * S / 2, -0.085, -H, 0, 0.28); // galletas María ifa, encima del pan
  pon(19705, -0.175, suelo + 0.195 * S / 2, 0.1, 0, 0.3, 0);           // leche Clesa, de pie delante
  pon(20317, 0.0, suelo, 0.105, 0, -0.5, 0);                            // ColaCao, de pie
  pon(20564, 0.165, suelo, 0.095, 0, -0.35, -0.3);                      // Coca-Cola 2 L, apoyada en la puerta de atrás
  pon(18684, 0.17, suelo, -0.105, 0.06, 0.45, -0.27);                   // aceite La Masía, también apoyado atrás

  // el carro, centrado sobre el eje de giro
  const raiz = new THREE.Group(); raiz.add(carro); carro.position.x = -0.01; scene.add(raiz);

  // ---------- reflejo en el suelo: el mismo carro dado la vuelta, tapado por un suelo semitransparente ----------
  const espejo = new THREE.Group(); espejo.scale.y = -1; const copia = carro.clone(); espejo.add(copia); raiz.add(espejo);
  const sueloRefl = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false,
    map: lienzo(512, 512, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      r.addColorStop(0, 'rgba(238,240,242,.6)'); r.addColorStop(0.08, 'rgba(238,240,242,.74)'); r.addColorStop(0.16, 'rgba(238,240,242,1)'); r.addColorStop(1, 'rgba(238,240,242,1)'); g.fillStyle = r; g.fillRect(0, 0, w, w); }) }));
  sueloRefl.rotation.x = -Math.PI / 2; sueloRefl.renderOrder = 1; scene.add(sueloRefl);
  // sombra de contacto: huella suave del carro y manchas más oscuras bajo las ruedas
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false,
    map: lienzo(256, 256, (g, w) => {
      const e = w / 1.6, cx = w / 2, cy = w / 2;
      g.filter = 'blur(14px)'; g.fillStyle = 'rgba(0,0,0,.20)'; g.beginPath(); g.ellipse(cx, cy, 0.48 * e, 0.27 * e, 0, 0, Math.PI * 2); g.fill();
      g.filter = 'blur(5px)'; g.fillStyle = 'rgba(0,0,0,.42)';
      for (const [x, z] of [[xRa, -zRa], [xRa, zRa], [xRd, -zRd], [xRd, zRd]]) { g.beginPath(); g.ellipse(cx + x * e, cy + z * e, 0.04 * e, 0.022 * e, 0, 0, Math.PI * 2); g.fill(); }
    }) }));
  sombra.rotation.x = -Math.PI / 2; sombra.position.y = 0.001; sombra.renderOrder = 2;
  const sombraG = new THREE.Group(); sombraG.add(sombra); raiz.add(sombraG);

  // ---------- arrastre ----------
  const st = { giro: 0.55, arr: false, toque: -1e9 };
  let px = 0;
  canvas.addEventListener('pointerdown', e => { st.arr = true; px = e.clientX; st.toque = performance.now(); canvas.classList.add('arrastra'); caja.classList.add('tocada'); empuja(); });
  addEventListener('pointermove', e => { if (!st.arr) return; st.giro += (e.clientX - px) * 0.011; px = e.clientX; st.toque = performance.now(); empuja(); });
  const suelta = () => { if (st.arr) st.toque = performance.now(); st.arr = false; canvas.classList.remove('arrastra'); empuja(); };
  addEventListener('pointerup', suelta); addEventListener('pointercancel', suelta);

  // ---------- tamaño: el carro entero cabe con un poco de aire ----------
  const CENTRO = V(0, 0.47, 0), RADIO = 0.66;
  function medir() {
    const r = canvas.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(Math.round(r.width), Math.round(r.height), false);
    camera.aspect = r.width / r.height;
    const vf = THREE.MathUtils.degToRad(camera.fov / 2), hf = Math.atan(Math.tan(vf) * camera.aspect);
    const d = RADIO / Math.sin(Math.min(vf, hf)) * 0.98;
    const el = THREE.MathUtils.degToRad(19);
    camera.position.set(0, CENTRO.y + Math.sin(el) * d, Math.cos(el) * d);
    camera.lookAt(CENTRO.x, CENTRO.y - 0.03, CENTRO.z);
    camera.updateProjectionMatrix();
    empuja();
  }
  new ResizeObserver(medir).observe(canvas);

  // ---------- bucle: solo pinta si se ve y si algo se mueve ----------
  let visible = true, andando = false, ult = performance.now(), listo = false;
  new IntersectionObserver(en => { visible = en[0].isIntersecting; if (visible) empuja(); }, { rootMargin: '80px' }).observe(canvas);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) empuja(); });
  function empuja() { if (listo && !andando) { andando = true; ult = performance.now(); requestAnimationFrame(cuadro); } }

  function cuadro(now) {
    const dt = Math.min(0.1, Math.max(0, (now - ult) / 1000)); ult = now;
    const quieto = (now - st.toque) > 3000 && !st.arr;
    if (quieto && !reduce) st.giro += dt * 0.35; // ≈ 20°/s
    carro.rotation.y = st.giro; copia.rotation.y = st.giro; sombraG.rotation.y = st.giro;
    renderer.render(scene, camera);
    if (visible && !document.hidden && (!reduce || st.arr || !quieto)) requestAnimationFrame(cuadro); else andando = false;
  }

  carga.onLoad = arrancar;
  carga.onError = () => caja.classList.add('sin-3d');
  async function arrancar() {
    medir();
    try { await renderer.compileAsync(scene, camera); } catch (e) { /* algunos navegadores no lo tienen */ }
    listo = true;
    renderer.render(scene, camera);
    caja.classList.add('listo');
    window.carro3d = { listo: true, giro: () => carro.rotation.y, info: () => ({ llamadas: renderer.info.render.calls, triangulos: renderer.info.render.triangles }), poner: a => { st.giro = a; st.toque = performance.now(); empuja(); } };
    empuja();
  }
}
