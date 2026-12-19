// Bote 3D del ERGYPHILUS plus (Nutergia) en la cabecera de la portada.
// Medidas y etiqueta sacadas de su foto de producto (ver _src/3d/hacer.mjs). Diámetro del cuerpo = 1 unidad.
// Gira solo a unos 20°/s; se para al tocarlo o arrastrarlo y vuelve a girar a los 3 s. Con «reducir movimiento», quieto.
import * as THREE from './vendor/three.module.min.js';

const caja = document.querySelector('.hero-3d');
const canvas = caja && caja.querySelector('canvas');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const R = 0.5;                       // radio del cuerpo
const ETQ = { abajo: 0.151, arriba: 1.151 };
const ALTO = 1.491;

// perfil del cuerpo: culo redondeado, recto hasta el hombro y cuello bajo la tapa
function perfilCuerpo() {
  const p = [[0, 0.006], [0.3, 0.002], [0.42, 0]];
  const rf = 0.07; // radio del redondeo del culo
  for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + (i / 8) * Math.PI / 2; p.push([R - rf + rf * Math.cos(a), rf + rf * Math.sin(a)]); }
  for (let y = 0.2; y < 1.2; y += 0.1) p.push([R, y]);
  p.push([R, 1.2]);
  const rh = 0.05; // hombro
  for (let i = 1; i <= 6; i++) { const a = (i / 6) * Math.PI / 2; p.push([R - rh + rh * Math.cos(a), 1.2 + rh * Math.sin(a) * 0.75]); }
  p.push([0.458, 1.262], [0.45, 1.3], [0, 1.3]);
  return p.map(([r, y]) => new THREE.Vector2(r, y));
}
// tapa: falda, reborde de arriba con canto redondeado y disco
const TAPA_FALDA = [[0.4515, 1.268], [0.4585, 1.274], [0.4585, 1.3], [0.4585, 1.4], [0.4585, 1.438]];
const TAPA_BAJO_REBORDE = [[0.4585, 1.4405], [0.469, 1.4405]];
const TAPA_ARRIBA = [[0.469, 1.4405], [0.469, 1.46], [0.469, 1.472], [0.4678, 1.4792], [0.4642, 1.4848], [0.4578, 1.4884], [0.448, 1.4902], [0.3, 1.491], [0.15, 1.4914], [0, 1.4915]];
const v2 = l => l.map(([r, y]) => new THREE.Vector2(r, y));

function lienzo(w, h, pintar) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  pintar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Estudio de foto de producto: sala gris clara, dos cajas de luz verticales, techo y contraluz
function estudio() {
  const e = new THREE.Scene();
  const geo = new THREE.BoxGeometry();
  const luz = v => { const m = new THREE.MeshBasicMaterial(); m.color.setScalar(v); return m; };
  const pon = (mat, x, y, z, sx, sy, sz, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.y = ry; e.add(m); };
  const sala = new THREE.MeshBasicMaterial({ side: THREE.BackSide }); sala.color.setRGB(0.36, 0.38, 0.36);
  pon(sala, 0, 6, 0, 40, 30, 40);
  const suelo = new THREE.MeshBasicMaterial(); suelo.color.setRGB(0.55, 0.58, 0.55); pon(suelo, 0, -0.6, 0, 40, 0.2, 40);
  pon(luz(9), -9, 4, 4, 0.3, 14, 4, 1.1);   // caja de luz grande a la izquierda: el brillo largo
  pon(luz(4.5), 9, 4, 3.5, 0.3, 14, 2, -1.2); // caja de luz más fina a la derecha
  pon(luz(3.2), 0, 14, 1, 12, 0.3, 12);     // techo
  pon(luz(2.4), 0, 4, -12, 10, 10, 0.3);    // fondo
  pon(luz(1.4), 0, 3, 14, 14, 8, 0.3);      // frente suave
  return e;
}

function iniciar() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  const NITIDEZ = renderer.capabilities.getMaxAnisotropy();

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(estudio(), 0.02).texture;
  pm.dispose();
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 100);
  const luzP = new THREE.DirectionalLight(0xfffaf0, 1.1); luzP.position.set(-4, 6, 6); scene.add(luzP);
  const relleno = new THREE.DirectionalLight(0xffffff, 0.35); relleno.position.set(5, 2, 4); scene.add(relleno);
  const contra = new THREE.DirectionalLight(0xffffff, 0.6); contra.position.set(2, 5, -6); scene.add(contra);

  const bote = new THREE.Group(); scene.add(bote);

  // ---------- cuerpo: plástico blanco (PEAD) ----------
  const matCuerpo = new THREE.MeshPhysicalMaterial({ color: 0xf0f0ec, roughness: 0.34, metalness: 0, clearcoat: 0.25, clearcoatRoughness: 0.35, envMapIntensity: 1.0 });
  bote.add(new THREE.Mesh(new THREE.LatheGeometry(perfilCuerpo(), 128), matCuerpo));

  // ---------- tapa: blanca, algo más mate ----------
  const matTapa = new THREE.MeshPhysicalMaterial({ color: 0xf3f3f0, roughness: 0.42, metalness: 0, clearcoat: 0.15, clearcoatRoughness: 0.4, envMapIntensity: 1.0 });
  for (const perfil of [TAPA_FALDA, TAPA_BAJO_REBORDE, TAPA_ARRIBA]) bote.add(new THREE.Mesh(new THREE.LatheGeometry(v2(perfil), 128), matTapa));
  // pestaña del precinto, delante en la tapa (como en la foto)
  const pest = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.008, 0.03), matTapa); pest.position.set(0, 1.4935, 0.395); bote.add(pest);

  // ---------- etiqueta plastificada, desenrollada de su foto ----------
  let cargadas = 0;
  const alCargar = () => { if (++cargadas === 1) arrancar(); };
  const texEtq = new THREE.TextureLoader().load('img/3d/etiqueta.webp?v=1', alCargar, undefined, () => caja.classList.add('sin-3d'));
  texEtq.colorSpace = THREE.SRGBColorSpace; texEtq.anisotropy = NITIDEZ;
  const altoE = ETQ.arriba - ETQ.abajo;
  const geoEtq = new THREE.CylinderGeometry(R + 0.0016, R + 0.0016, altoE, 192, 1, true, -Math.PI, Math.PI * 2);
  const matEtq = new THREE.MeshPhysicalMaterial({ map: texEtq, roughness: 0.4, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.1, envMapIntensity: 0.9 });
  const etq = new THREE.Mesh(geoEtq, matEtq); etq.position.y = ETQ.abajo + altoE / 2;
  bote.add(etq);

  // ---------- reflejo en el suelo: el mismo bote boca abajo, que se desvanece con la profundidad ----------
  const reflejo = new THREE.Group(); reflejo.scale.y = -1; scene.add(reflejo);
  const desvanece = (mat, fuerza) => {
    const m = mat.clone(); m.transparent = true; m.depthWrite = false; m.depthFunc = THREE.LessEqualDepth;
    m.onBeforeCompile = sh => {
      sh.vertexShader = 'varying float vAlto;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vAlto = (modelMatrix * vec4(transformed, 1.0)).y;');
      sh.fragmentShader = 'varying float vAlto;\n' + sh.fragmentShader.replace('#include <dithering_fragment>', `#include <dithering_fragment>\n gl_FragColor.a *= ${fuerza.toFixed(3)} * (1.0 - smoothstep(0.0, 0.62, -vAlto));`);
    };
    return m;
  };
  const soloProfundidad = new THREE.MeshBasicMaterial({ colorWrite: false });
  bote.children.forEach(m => {
    const a = new THREE.Mesh(m.geometry, soloProfundidad); a.position.copy(m.position); a.renderOrder = 1; reflejo.add(a);
    const b = new THREE.Mesh(m.geometry, desvanece(m.material, 0.24)); b.position.copy(m.position); b.renderOrder = 2; reflejo.add(b);
  });

  // ---------- sombra de contacto ----------
  const sombra = (tam, pintar) => {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(tam, tam), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, map: lienzo(256, 256, pintar) }));
    s.rotation.x = -Math.PI / 2; s.position.y = 0.001; s.renderOrder = 3; scene.add(s); return s;
  };
  const radial = (paradas) => (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); paradas.forEach(([o, c]) => r.addColorStop(o, c)); g.fillStyle = r; g.fillRect(0, 0, w, w); };
  sombra(2.2, radial([[0, 'rgba(20,35,25,.30)'], [0.4, 'rgba(20,35,25,.14)'], [1, 'rgba(20,35,25,0)']]));
  sombra(1.12, radial([[0, 'rgba(10,20,14,.45)'], [0.82, 'rgba(10,20,14,.32)'], [0.9, 'rgba(10,20,14,.12)'], [1, 'rgba(10,20,14,0)']]));

  // ---------- arrastre ----------
  const st = { giro: 0, arr: false, toque: -1e9 };
  let px = 0;
  canvas.addEventListener('pointerdown', e => { st.arr = true; px = e.clientX; st.toque = performance.now(); canvas.classList.add('arrastra'); caja.classList.add('tocada'); empuja(); });
  addEventListener('pointermove', e => { if (!st.arr) return; st.giro += (e.clientX - px) * 0.011; px = e.clientX; st.toque = performance.now(); empuja(); });
  const suelta = () => { if (st.arr) st.toque = performance.now(); st.arr = false; canvas.classList.remove('arrastra'); empuja(); };
  addEventListener('pointerup', suelta); addEventListener('pointercancel', suelta);

  // ---------- encuadre: el bote y su reflejo caben enteros ----------
  const ELEV = THREE.MathUtils.degToRad(9);
  function medir() {
    const r = canvas.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, r.width < 600 ? 1.75 : 2));
    renderer.setSize(Math.round(r.width), Math.round(r.height), false);
    camera.aspect = r.width / r.height;
    const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const altoVer = ALTO + 0.62, anchoVer = 1.5; // bote + reflejo; ancho con aire
    const d = Math.max(altoVer / 2 / t, anchoVer / 2 / t / camera.aspect) * 1.04;
    const mira = new THREE.Vector3(0, ALTO / 2 - 0.2, 0);
    camera.position.set(0, mira.y + d * Math.sin(ELEV), d * Math.cos(ELEV));
    camera.lookAt(mira);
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
    bote.rotation.y = st.giro; reflejo.rotation.y = st.giro;
    renderer.render(scene, camera);
    if (visible && !document.hidden && (!reduce || st.arr || !quieto)) requestAnimationFrame(cuadro); else andando = false;
  }

  async function arrancar() {
    medir();
    try { await renderer.compileAsync(scene, camera); } catch (e) { /* algunos navegadores no lo tienen */ }
    listo = true;
    renderer.render(scene, camera);
    caja.classList.add('listo');
    window.bote3d = { listo: true, giro: () => bote.rotation.y, poner: a => { st.giro = a; st.toque = performance.now(); empuja(); } };
    empuja();
  }
}

if (canvas) {
  try { iniciar(); } catch (e) { console.warn(e); caja.classList.add('sin-3d'); }
}
