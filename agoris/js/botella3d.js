// Botella 3D del Agoris Viñedos Centenarios en la cabecera de la portada.
// Forma, etiqueta y medallón sacados de su foto de producto (ver _src/3d/hacer.mjs).
// Gira sola a unos 20°/s; se para al tocarla o arrastrarla y vuelve a girar a los 3 s.
import * as THREE from './vendor/three.module.min.js';
import { VIDRIO, CAPSULA, RADIO, FUNDA, CORCHO, CAP_Y, ALTO } from './botella-perfil.js';

const caja = document.querySelector('.hero-3d');
const canvas = caja && caja.querySelector('canvas');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (canvas) {
  try { iniciar(); } catch (e) { console.warn(e); caja.classList.add('sin-3d'); }
}

function lienzo(w, h, pintar) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  pintar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Estudio de foto de producto: sala gris, dos cajas de luz altas (los brillos verticales del vidrio), techo y contraluz
function estudio() {
  const e = new THREE.Scene();
  const geo = new THREE.BoxGeometry();
  const luz = v => { const m = new THREE.MeshBasicMaterial(); m.color.setScalar(v); return m; };
  const pon = (mat, x, y, z, sx, sy, sz, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.y = ry; e.add(m); };
  const sala = new THREE.MeshBasicMaterial({ side: THREE.BackSide }); sala.color.setRGB(0.07, 0.065, 0.06);
  pon(sala, 0, 6, 0, 40, 30, 40);
  const suelo = new THREE.MeshBasicMaterial(); suelo.color.setRGB(0.16, 0.15, 0.14); pon(suelo, 0, -6, 0, 40, 0.2, 40);
  pon(luz(16), -10, 5, 2.5, 0.3, 16, 2.4, 1.3); // caja de luz izquierda: el brillo largo del lado izquierdo, como en su foto
  pon(luz(6), 10, 5, 3, 0.3, 16, 1.1, -1.25);    // caja de luz derecha, más fina
  pon(luz(2.2), 0, 15, 2, 10, 0.3, 10);           // techo
  pon(luz(3), -3, 5, -13, 7, 9, 0.3);           // contraluz
  return e;
}

function iniciar() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  const NITIDEZ = renderer.capabilities.getMaxAnisotropy();

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(estudio(), 0.03).texture;
  pm.dispose();
  const camera = new THREE.PerspectiveCamera(22, 1, 0.1, 100);
  const luzP = new THREE.DirectionalLight(0xfff1dc, 1.6); luzP.position.set(-4, 5, 7); scene.add(luzP);
  const relleno = new THREE.DirectionalLight(0xffffff, 0.45); relleno.position.set(5, 2, 4); scene.add(relleno);
  const contra = new THREE.DirectionalLight(0xffffff, 1.0); contra.position.set(3, 4, -6); scene.add(contra);

  const botella = new THREE.Group(); scene.add(botella);

  // ---------- vidrio: casi negro (vino dentro), corcho visto a través del cuello ----------
  const geoVidrio = new THREE.LatheGeometry(VIDRIO.map(([r, y]) => new THREE.Vector2(r, y)), 96);
  {
    const TONOS = [[0, '#060203'], [1.9, '#080304'], [2.35, '#0d0405'], [CORCHO.abajo - 0.012, '#120607'], [CORCHO.abajo + 0.01, '#4a2c08'],
      [CORCHO.arriba - 0.01, '#5a370a'], [CORCHO.arriba + 0.012, '#1c0707'], [CAP_Y, '#230808'], [9, '#230808']];
    const pos = geoVidrio.attributes.position, col = new Float32Array(pos.count * 3), a = new THREE.Color(), b = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i); let k = 0; while (k < TONOS.length - 2 && y > TONOS[k + 1][0]) k++;
      a.set(TONOS[k][1]); b.set(TONOS[k + 1][1]);
      a.lerp(b, Math.min(1, Math.max(0, (y - TONOS[k][0]) / (TONOS[k + 1][0] - TONOS[k][0]))));
      col[i * 3] = a.r; col[i * 3 + 1] = a.g; col[i * 3 + 2] = a.b;
    }
    geoVidrio.setAttribute('color', new THREE.BufferAttribute(col, 3));
  }
  const matVidrio = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.035, metalness: 0, envMapIntensity: 1.35, ior: 1.52 });
  botella.add(new THREE.Mesh(geoVidrio, matVidrio));

  // ---------- cápsula roja ----------
  const geoCap = new THREE.LatheGeometry(CAPSULA.map(([r, y]) => new THREE.Vector2(r, y)), 96);
  const matCap = new THREE.MeshPhysicalMaterial({ color: 0x8e1219, roughness: 0.36, metalness: 0, clearcoat: 0.55, clearcoatRoughness: 0.22, envMapIntensity: 0.9 });
  botella.add(new THREE.Mesh(geoCap, matCap));

  // ---------- etiqueta y medallón: funda abierta sobre el cuerpo ----------
  let cargadas = 0;
  const alCargar = () => { if (++cargadas === 1) arrancar(); };
  const texEtq = new THREE.TextureLoader().load('img/3d/etiqueta.webp?v=1', alCargar, undefined, () => caja.classList.add('sin-3d'));
  texEtq.colorSpace = THREE.SRGBColorSpace; texEtq.anisotropy = NITIDEZ;
  const alto = FUNDA.arriba - FUNDA.abajo;
  const geoEtq = new THREE.CylinderGeometry(RADIO + 0.0022, RADIO + 0.0022, alto, 160, 1, true, -FUNDA.angulo, FUNDA.angulo * 2);
  const matEtq = new THREE.MeshStandardMaterial({ map: texEtq, transparent: true, alphaTest: 0.02, roughness: 0.7, metalness: 0, envMapIntensity: 1.25,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const etq = new THREE.Mesh(geoEtq, matEtq); etq.position.y = FUNDA.abajo + alto / 2; etq.renderOrder = 1;
  botella.add(etq);

  // ---------- sombra de contacto ----------
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false,
    map: lienzo(256, 256, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(0,0,0,.55)'); r.addColorStop(0.42, 'rgba(0,0,0,.25)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); }) }));
  sombra.rotation.x = -Math.PI / 2; sombra.position.y = 0.002; sombra.renderOrder = -1; scene.add(sombra);

  // ---------- arrastre ----------
  const st = { giro: 0, arr: false, toque: -1e9 };
  let px = 0;
  canvas.addEventListener('pointerdown', e => { st.arr = true; px = e.clientX; st.toque = performance.now(); canvas.classList.add('arrastra'); caja.classList.add('tocada'); empuja(); });
  addEventListener('pointermove', e => { if (!st.arr) return; st.giro += (e.clientX - px) * 0.011; px = e.clientX; st.toque = performance.now(); empuja(); });
  const suelta = () => { if (st.arr) st.toque = performance.now(); st.arr = false; canvas.classList.remove('arrastra'); empuja(); };
  addEventListener('pointerup', suelta); addEventListener('pointercancel', suelta);

  // ---------- tamaño: la botella ocupa el 90 % del alto del lienzo ----------
  function medir() {
    const r = canvas.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(Math.round(r.width), Math.round(r.height), false);
    camera.aspect = r.width / r.height;
    const h = ALTO * 1.12, d = Math.max(h / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), (RADIO * 2.6) / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / camera.aspect);
    camera.position.set(0, ALTO * 0.5 + d * 0.1, d);
    camera.lookAt(0, ALTO * 0.5 - 0.02, 0);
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
    const quieta = (now - st.toque) > 3000 && !st.arr;
    if (quieta && !reduce) st.giro += dt * 0.35; // ≈ 20°/s
    botella.rotation.y = st.giro;
    renderer.render(scene, camera);
    if (visible && !document.hidden && (!reduce || st.arr || !quieta)) requestAnimationFrame(cuadro); else andando = false;
  }

  async function arrancar() {
    medir();
    try { await renderer.compileAsync(scene, camera); } catch (e) { /* algunos navegadores no lo tienen */ }
    listo = true;
    renderer.render(scene, camera);
    caja.classList.add('listo');
    window.botella3d = { listo: true, giro: () => botella.rotation.y, poner: a => { st.giro = a; st.toque = performance.now(); empuja(); } };
    empuja();
  }
}
