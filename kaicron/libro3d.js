// Libro en 3D (Three.js) para la portada: la novedad de Holmgren con su portada real.
// Lomo y contraportada se pintan con un trozo del propio cartón kraft de la portada (así la textura es la suya),
// y el canto de las hojas con líneas de papel. Gira solo; si lo tocas se para y vuelve a girar a los 3 s.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const cont = document.querySelector('.libro3d');
const PORTADA = 'img/p2238.webp', LOGO = 'img/logo.webp';
const TEXTO_DETRAS = [
  'David Holmgren define con mayor claridad el potente y aún cambiante concepto de «permacultura» que creó junto con Bill Mollison en los años 70.',
  'Reúne e integra 25 años de pensamiento, exploración y enseñanza para revelar nuevas formas de pensar y actuar guiadas por doce principios de diseño interrelacionados.',
];

const carga = src => new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = src; });
const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// rellena con el kraft de la portada (trozo liso de abajo a la derecha), en espejo para que no se note la junta
function kraft(g, img, W, H) {
  const sx = img.width * 0.64, sy = img.height * 0.70, sw = img.width * 0.30, sh = img.height * 0.24;
  const tw = 300, th = Math.round(300 * sh / sw);
  for (let y = 0, fy = 0; y < H; y += th, fy++) for (let x = 0, fx = 0; x < W; x += tw, fx++) {
    g.save(); g.translate(x + (fx % 2 ? tw : 0), y + (fy % 2 ? th : 0)); g.scale(fx % 2 ? -1 : 1, fy % 2 ? -1 : 1);
    g.drawImage(img, sx, sy, sw, sh, 0, 0, tw, th); g.restore();
  }
}
function parrafos(g, textos, x, y, ancho, alto) {
  for (const t of textos) {
    let linea = '';
    for (const p of t.split(' ')) {
      const prueba = linea ? linea + ' ' + p : p;
      if (g.measureText(prueba).width > ancho) { g.fillText(linea, x, y); y += alto; linea = p; } else linea = prueba;
    }
    g.fillText(linea, x, y); y += alto * 1.6;
  }
  return y;
}
function canto(vertical) {
  // hojas apiladas: líneas finas de distinto tono, más oscuras hacia los bordes
  const N = 512, c = vertical ? lienzo(N, 16) : lienzo(16, N), g = c.getContext('2d');
  for (let i = 0; i < N; i++) {
    const borde = Math.min(i, N - 1 - i) / N, l = 236 - Math.random() * 16 - (borde < .04 ? (0.04 - borde) * 500 : 0);
    g.fillStyle = `rgb(${l},${l - 8},${l - 26})`;
    if (vertical) g.fillRect(i, 0, 1, 16); else g.fillRect(0, i, 16, 1);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

async function iniciar() {
  const [img, logo] = await Promise.all([carga(PORTADA), carga(LOGO)]);
  const W = 900, H = Math.round(900 * img.height / img.width);

  // portada con el pliegue del cartón junto al lomo
  const cf = lienzo(W, H), gf = cf.getContext('2d');
  gf.drawImage(img, 0, 0, W, H);
  const pl = W * 0.035;
  let gr = gf.createLinearGradient(pl - 10, 0, pl + 12, 0);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.45, 'rgba(60,35,10,.22)'); gr.addColorStop(.6, 'rgba(255,245,225,.18)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  gf.fillStyle = gr; gf.fillRect(pl - 10, 0, 22, H);

  // contraportada: kraft + texto de su ficha + logo
  const cb = lienzo(W, H), gb = cb.getContext('2d');
  kraft(gb, img, W, H);
  gb.fillStyle = 'rgba(35,20,12,.92)'; gb.font = '700 46px Georgia, "Times New Roman", serif';
  gb.fillText('Permacultura', 90, 150);
  gb.font = 'italic 30px Georgia, "Times New Roman", serif'; gb.fillText('Principios y senderos más allá de la sostenibilidad', 90, 198);
  gb.font = '27px Georgia, "Times New Roman", serif';
  parrafos(gb, TEXTO_DETRAS, 90, 290, W - 180, 42);
  gb.drawImage(logo, 0, 0, logo.width, logo.width * 1.02, 90, H - 200, 74, 76);
  gb.font = '24px Georgia, serif'; gb.fillText('www.kaicron.es', 186, H - 150);
  gr = gb.createLinearGradient(W - 34, 0, W - 10, 0);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.5, 'rgba(60,35,10,.2)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  gb.fillStyle = gr; gb.fillRect(W - 34, 0, 24, H);

  // lomo: se lee de arriba abajo, como los demás lomos de Kaicron
  const GROSOR = 0.115, SW = Math.round(H * GROSOR), cs = lienzo(SW, H), gs = cs.getContext('2d');
  kraft(gs, img, SW, H);
  gs.drawImage(logo, 0, 0, logo.width, logo.width * 1.02, (SW - 78) / 2, 40, 78, 80);
  gs.save(); gs.translate(SW / 2, 160); gs.rotate(Math.PI / 2); gs.fillStyle = 'rgba(35,20,12,.94)';
  gs.textBaseline = 'middle'; gs.font = '700 56px Georgia, "Times New Roman", serif'; gs.fillText('PERMACULTURA', 10, 0);
  gs.textAlign = 'right'; gs.font = '700 34px Georgia, serif'; gs.fillText('DAVID HOLMGREN', H - 160 - 50, 2);
  gs.restore();

  const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

  // escena
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.NeutralToneMapping ?? THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  cont.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.5;
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);

  const luz = new THREE.DirectionalLight(0xfff3e2, 2.2);
  luz.position.set(0.8, 4.4, 1.7); luz.castShadow = true;
  luz.shadow.mapSize.set(1024, 1024); luz.shadow.radius = 16; luz.shadow.blurSamples = 24; luz.shadow.bias = -0.0005;
  Object.assign(luz.shadow.camera, { left: -1.2, right: 1.2, top: 1.2, bottom: -1.2, near: 0.5, far: 8 });
  scene.add(luz, new THREE.AmbientLight(0xfff6ea, 0.35));

  const alto = 1, ancho = alto * img.width / img.height, ct = 0.006, gros = GROSOR;
  const libro = new THREE.Group();
  const carton = (map, rough = 0.62) => new THREE.MeshStandardMaterial({ map, roughness: rough, metalness: 0 });
  const borde = new THREE.MeshStandardMaterial({ color: 0xc9a77c, roughness: 0.8 });
  const nada = new THREE.MeshStandardMaterial({ color: 0xe8dcc4, roughness: 0.9 });
  // tapas (portada y contraportada) y lomo
  const delante = new THREE.Mesh(new THREE.BoxGeometry(ancho, alto, ct), [borde, borde, borde, borde, carton(tex(cf), 0.5), nada]);
  delante.position.z = gros / 2 - ct / 2;
  const detras = new THREE.Mesh(new THREE.BoxGeometry(ancho, alto, ct), [borde, borde, borde, borde, nada, carton(tex(cb))]);
  detras.position.z = -gros / 2 + ct / 2;
  const lomo = new THREE.Mesh(new THREE.BoxGeometry(ct, alto, gros), [nada, carton(tex(cs)), borde, borde, borde, borde]);
  lomo.position.x = -ancho / 2 + ct / 2;
  // bloque de hojas, un poco metido respecto a las tapas
  const hojasV = canto(true), hojasH = canto(false);
  const papel = (map) => new THREE.MeshStandardMaterial({ map, roughness: 0.92 });
  const bloque = new THREE.Mesh(new THREE.BoxGeometry(ancho - ct - 0.008, alto - 0.012, gros - ct * 2), [papel(hojasV), nada, papel(hojasH), papel(hojasH), nada, nada]);
  bloque.position.x = ct / 2 - 0.004;
  for (const m of [delante, detras, lomo, bloque]) { m.castShadow = true; libro.add(m); }
  libro.position.y = alto / 2;
  scene.add(libro);

  // suelo que solo recoge la sombra, más una mancha suave de contacto
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.ShadowMaterial({ opacity: 0.16 }));
  suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true; scene.add(suelo);
  const cc = lienzo(256, 256), gc = cc.getContext('2d'), rg = gc.createRadialGradient(128, 128, 0, 128, 128, 128);
  rg.addColorStop(0, 'rgba(40,20,5,.55)'); rg.addColorStop(.55, 'rgba(40,20,5,.18)'); rg.addColorStop(1, 'rgba(40,20,5,0)');
  gc.fillStyle = rg; gc.fillRect(0, 0, 256, 256);
  const mancha = new THREE.Mesh(new THREE.PlaneGeometry(ancho * 1.5, gros * 3.2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cc), transparent: true, depthWrite: false }));
  mancha.rotation.x = -Math.PI / 2; mancha.position.y = 0.001; scene.add(mancha);

  // cámara y control: empieza de tres cuartos para que se vea el lomo
  const objetivo = new THREE.Vector3(0, 0.5, 0), r = 3.15, a0 = THREE.MathUtils.degToRad(-28);
  camera.position.set(Math.sin(a0) * r, 0.5 + r * 0.2, Math.cos(a0) * r);
  const ctl = new OrbitControls(camera, renderer.domElement);
  ctl.target.copy(objetivo); ctl.enableZoom = false; ctl.enablePan = false; ctl.enableDamping = true; ctl.dampingFactor = 0.08;
  ctl.minPolarAngle = THREE.MathUtils.degToRad(62); ctl.maxPolarAngle = THREE.MathUtils.degToRad(88);
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  ctl.autoRotate = !reducido; ctl.autoRotateSpeed = 3.4;
  let reanudar;
  ctl.addEventListener('start', () => { ctl.autoRotate = false; clearTimeout(reanudar); cont.classList.add('tocado'); });
  ctl.addEventListener('end', () => { if (!reducido) reanudar = setTimeout(() => { ctl.autoRotate = true; }, 3000); });
  ctl.update();
  renderer.domElement.style.touchAction = 'pan-y'; // en el móvil se puede seguir bajando la página con el dedo encima

  const ajusta = () => {
    const w = cont.clientWidth, h = cont.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.fov = w / h < 0.9 ? 34 : 28; camera.updateProjectionMatrix();
  };
  new ResizeObserver(ajusta).observe(cont); ajusta();

  // solo pinta cuando se ve (y cuando su diapositiva está activa)
  let visible = true;
  new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(cont);
  const slide = cont.closest('.slide');
  if (renderer.compileAsync) await renderer.compileAsync(scene, camera);
  renderer.render(scene, camera);
  cont.classList.add('listo');
  const bucle = () => {
    requestAnimationFrame(bucle);
    if (!visible || document.hidden || (slide && !slide.classList.contains('activo'))) return;
    ctl.update(); renderer.render(scene, camera);
  };
  bucle();
  window.__libro3d = { ctl, camera, renderer };
}

if (cont) iniciar().catch(e => { console.warn('3D no disponible, se queda la portada plana', e); });
