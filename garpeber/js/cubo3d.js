// Cubo de plástico con tapa, asa y etiqueta IML en 3D (Three.js).
// crearCubo(contenedor, opciones) -> API { setColor, setTam, setDecor, setImagen, setEscala, foto, girar }
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const COLORES = { blanco: '#eef0ee', amarillo: '#f7d900', azul: '#1d4fd8', rojo: '#e0261a' };
// medidas aproximadas en cm: radio arriba, radio abajo, altura del cuerpo. k = escala de los detalles
const MEDIDAS = { 15: { rT: 14.6, rB: 12.6, H: 31 }, 4: { rT: 9.6, rB: 8.2, H: 20.5 } };
const kDe = m => m.rT / 14.6;

function perfilCuerpo(m) {
  const { rT, rB, H } = m, k = kDe(m), p = (x, y) => new THREE.Vector2(x, y);
  return [p(0, 0.35 * k), p(rB - 0.6 * k, 0.35 * k), p(rB - 0.25 * k, 0.08 * k), p(rB - 0.02, 0.5 * k), p(rB, 0.62 * k),
    p(rT, H - 4.6 * k), p(rT + 0.02, H - 4.45 * k), p(rT + 0.5 * k, H - 4.1 * k), p(rT + 0.52 * k, H - 3.95 * k),
    p(rT + 0.52 * k, H - 0.5 * k), p(rT + 0.3 * k, H - 0.05 * k), p(rT - 0.2 * k, H), p(0, H)];
}
function perfilTapa(m) {
  const { rT, H } = m, k = kDe(m), rL = rT + 1.05 * k, p = (x, y) => new THREE.Vector2(x, y);
  return [p(rL - 0.45 * k, H - 2.7 * k), p(rL - 0.02, H - 2.55 * k), p(rL, H - 2.4 * k), p(rL, H + 1.25 * k), p(rL - 0.08 * k, H + 1.55 * k),
    p(rL - 0.4 * k, H + 1.72 * k), p(rL - 1.5 * k, H + 1.78 * k), p(rL - 1.8 * k, H + 2.25 * k), p(rL - 2.5 * k, H + 2.3 * k), p(rL - 2.8 * k, H + 1.9 * k),
    p(rL - 3.4 * k, H + 1.82 * k), p(0, H + 1.9 * k)];
}
// zona de la etiqueta IML (altura inicial, final y radio a cada altura)
const zonaEtiqueta = m => { const { rT, rB, H } = m, k = kDe(m), y0 = 1.3 * k, y1 = H - 5.1 * k; return { y0, y1, r: y => rB + (rT - rB) * (y - 0.62 * k) / (H - 4.6 * k - 0.62 * k) }; };

export async function crearCubo(cont, op = {}) {
  const ancho = () => cont.clientWidth, alto = () => cont.clientHeight;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: !!op.foto });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(ancho(), alto());
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  cont.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const sol = new THREE.DirectionalLight(0xffffff, 1.1); sol.position.set(22, 38, 6); // luz que acompaña a la cámara
  const rel = new THREE.DirectionalLight(0xffffff, 0.25); rel.position.set(-50, 20, -20); scene.add(rel);

  const camera = new THREE.PerspectiveCamera(28, ancho() / alto(), 1, 1000);
  camera.add(sol); scene.add(camera);
  const grupo = new THREE.Group(); scene.add(grupo);

  const matPlastico = new THREE.MeshPhysicalMaterial({ color: COLORES.blanco, roughness: 0.34, clearcoat: 0.35, clearcoatRoughness: 0.25 });
  const matEtiqueta = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.15 });
  const matMetal = new THREE.MeshStandardMaterial({ color: 0xc4c8cc, metalness: 1, roughness: 0.28 });
  const matAgarre = new THREE.MeshPhysicalMaterial({ color: 0xe9eaea, roughness: 0.45 });

  // sombra de contacto falsa
  const cs = document.createElement('canvas'); cs.width = cs.height = 256;
  const cg = cs.getContext('2d'), gr = cg.createRadialGradient(128, 128, 10, 128, 128, 128);
  gr.addColorStop(0, 'rgba(20,30,40,.42)'); gr.addColorStop(.55, 'rgba(20,30,40,.16)'); gr.addColorStop(1, 'rgba(20,30,40,0)');
  cg.fillStyle = gr; cg.fillRect(0, 0, 256, 256);
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cs), transparent: true, depthWrite: false }));
  sombra.rotation.x = -Math.PI / 2; sombra.position.y = 0.02; scene.add(sombra);

  // lienzo de la etiqueta
  const lienzo = document.createElement('canvas');
  const tex = new THREE.CanvasTexture(lienzo); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  matEtiqueta.map = tex;

  const estado = { tam: op.tam || 15, color: op.color || 'blanco', decor: op.decor || 'logo', img: null, escala: op.escala || 0.5, colorActual: new THREE.Color(COLORES[op.color || 'blanco']) };
  let etiqueta = null, fitDist = 100, fitY = 15;

  function pintarEtiqueta() {
    const m = MEDIDAS[estado.tam], { y0, y1 } = zonaEtiqueta(m);
    const circ = 2 * Math.PI * (m.rB + m.rT) / 2, W = 2048, Hc = Math.round(W * (y1 - y0) / circ);
    if (lienzo.width !== W || lienzo.height !== Hc) { lienzo.width = W; lienzo.height = Hc; tex.dispose(); } // nueva textura si cambia el tamaño
    const g = lienzo.getContext('2d');
    g.fillStyle = '#' + estado.colorActual.getHexString(THREE.SRGBColorSpace); g.fillRect(0, 0, W, Hc);
    const im = estado.img;
    if (im && estado.decor === 'envolvente') {
      const s = Math.max(W / im.width, Hc / im.height), w = im.width * s, h = im.height * s;
      g.drawImage(im, (W - w) / 2, (Hc - h) / 2, w, h);
    } else if (im && estado.decor === 'logo') {
      const maxH = Hc * estado.escala, maxW = W * 0.34 * estado.escala / 0.62;
      const s = Math.min(maxH / im.height, maxW / im.width), w = im.width * s, h = im.height * s;
      for (const cx of [W / 2, 0, W]) g.drawImage(im, cx - w / 2, (Hc - h) / 2, w, h); // delante y detrás
    }
    tex.needsUpdate = true;
  }

  function construir() {
    for (const c of [...grupo.children]) { grupo.remove(c); c.geometry && c.geometry.dispose(); c.traverse && c.traverse(o => o.geometry && o.geometry.dispose()); }
    const m = MEDIDAS[estado.tam], { rT, H } = m, k = kDe(m);
    grupo.add(new THREE.Mesh(new THREE.LatheGeometry(perfilCuerpo(m), 160), matPlastico));
    grupo.add(new THREE.Mesh(new THREE.LatheGeometry(perfilTapa(m), 160), matPlastico));
    // ventanas del precinto en el faldón de la tapa
    const rL = rT + 1.05 * k;
    for (let i = 0; i < 8; i++) {
      const a = (i + 0.5) / 8 * Math.PI * 2, b = new THREE.Mesh(new THREE.BoxGeometry(2.4 * k, 1.6 * k, 0.3 * k), matPlastico);
      b.position.set(Math.sin(a) * (rL + 0.08 * k), H - 0.5 * k, Math.cos(a) * (rL + 0.08 * k)); b.rotation.y = a; grupo.add(b);
    }
    // etiqueta IML (tronco de cono, costura detrás)
    const { y0, y1, r } = zonaEtiqueta(m);
    etiqueta = new THREE.Mesh(new THREE.CylinderGeometry(r(y1) + 0.035, r(y0) + 0.035, y1 - y0, 192, 1, true, Math.PI, Math.PI * 2), matEtiqueta);
    etiqueta.position.y = (y0 + y1) / 2; etiqueta.visible = estado.decor !== 'liso'; grupo.add(etiqueta);
    // orejetas y asa plegada hacia atrás
    const yE = H - 6.2 * k, xE = rT + 0.55 * k;
    for (const s of [-1, 1]) {
      const o = new THREE.Mesh(new THREE.CylinderGeometry(1.15 * k, 1.15 * k, 1.1 * k, 32), matPlastico);
      o.rotation.z = Math.PI / 2; o.position.set(s * (xE + 0.3 * k), yE, 0); grupo.add(o);
    }
    const asa = new THREE.Group(), rE = xE + 0.9 * k, sube = rT * 1.2, pts = [];
    for (let i = 0; i <= 48; i++) { const t = Math.PI * i / 48; pts.push(new THREE.Vector3(-Math.cos(t) * rE, Math.sin(t) * sube, 0)); }
    asa.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 96, 0.2 * Math.max(0.75, k), 10), matMetal));
    const agarre = new THREE.Mesh(new THREE.CylinderGeometry(0.62 * k, 0.62 * k, rT * 0.62, 24), matAgarre);
    agarre.rotation.z = Math.PI / 2; agarre.position.set(0, sube, 0); asa.add(agarre);
    asa.position.set(0, yE, 0); asa.rotation.x = -1.78; grupo.add(asa);
    sombra.scale.set(rT * 3.1, rT * 3.1, 1);
    pintarEtiqueta();
    // encuadre
    const alturaTotal = H + 2.3 * k;
    fitY = alturaTotal * 0.45;
    const v = THREE.MathUtils.degToRad(camera.fov), aspect = ancho() / alto();
    const dV = (alturaTotal * 1.62) / (2 * Math.tan(v / 2)), dH = (rT * 3.3) / (2 * Math.tan(v / 2) * aspect);
    if (colocada) leerVista(); // conserva el ángulo y el zoom al cambiar de tamaño
    fitDist = Math.max(dV, dH) * (op.zoom || 1);
    aplicarVista(); colocada = true;
  }

  // Cámara en coordenadas esféricas alrededor del cubo: theta = giro (0 = frente), phi = desde arriba, ratio = zoom
  const el0 = THREE.MathUtils.degToRad(op.elev ?? 14);
  let vistaEstado = { theta: 0, phi: Math.PI / 2 - el0, ratio: 1 }, colocada = false;
  const ZOOM = [0.5, 1.45];
  function aplicarVista() {
    const off = new THREE.Vector3().setFromSpherical(new THREE.Spherical(fitDist * vistaEstado.ratio, vistaEstado.phi, vistaEstado.theta));
    camera.position.set(0, fitY, 0).add(off);
    camera.lookAt(0, fitY, 0);
    if (controles) {
      controles.target.set(0, fitY, 0);
      if (controles.enableZoom) { controles.minDistance = fitDist * ZOOM[0]; controles.maxDistance = fitDist * ZOOM[1]; }
      controles.update();
    }
  }
  function leerVista() {
    const s = new THREE.Spherical().setFromVector3(camera.position.clone().sub(new THREE.Vector3(0, fitY, 0)));
    vistaEstado = { theta: s.theta, phi: s.phi, ratio: s.radius / fitDist };
  }

  // Controles: 'giro' (portada: solo girar, sin atrapar el scroll vertical en el móvil) o 'completo' (configurador: girar y acercar)
  let controles = null, pendiente = true, reanudar = null;
  const pedir = () => { pendiente = true; };
  const completo = op.controles === 'completo' || op.controles === true;
  if (op.controles) {
    controles = new OrbitControls(camera, renderer.domElement);
    controles.enablePan = false; controles.enableDamping = true; controles.dampingFactor = 0.08; controles.rotateSpeed = 0.8;
    controles.enableZoom = op.conZoom ?? completo; controles.zoomSpeed = 0.6;
    const pol = op.polar || (completo ? [0.06, 0.6] : [0.26, 0.56]);
    controles.minPolarAngle = Math.PI * pol[0]; controles.maxPolarAngle = Math.PI * pol[1];
    if (!completo) renderer.domElement.style.touchAction = 'pan-y';
    controles.addEventListener('change', () => pedir());
    controles.addEventListener('start', () => { anim = null; controles.enableDamping = true; if (op.girar) { girando = false; clearTimeout(reanudar); } });
    controles.addEventListener('end', () => { if (op.girar && !reducido && !pausado) reanudar = setTimeout(() => { girando = true; }, 2500); });
  }

  // Transiciones suaves de cámara (botones de vista y zoom)
  let anim = null, pausado = false;
  const VISTAS = { frente: { theta: 0, phi: Math.PI * 0.44 }, lado: { theta: Math.PI / 2, phi: Math.PI * 0.44 }, detras: { theta: Math.PI, phi: Math.PI * 0.44 }, arriba: { phi: Math.PI * 0.22 } };
  function irA(to, volverAlFrente) {
    leerVista();
    const from = { ...vistaEstado, rot: grupo.rotation.y };
    const theta = to.theta ?? from.theta;
    const dTh = Math.atan2(Math.sin(theta - from.theta), Math.cos(theta - from.theta));
    const vuelta = Math.PI * 2, rot = volverAlFrente ? Math.round(grupo.rotation.y / vuelta) * vuelta : grupo.rotation.y;
    anim = { t0: performance.now(), dur: reducido ? 0 : 700, from, to: { theta: from.theta + dTh, phi: to.phi ?? from.phi, ratio: to.ratio ?? from.ratio, rot } };
    if (controles) controles.enableDamping = false;
    pedir();
  }

  construir();

  // bucle: solo cuando se ve y hace falta
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let girando = !!op.girar && !reducido, visible = true, ultimo = performance.now(), objetivoColor = null;
  function bucle(t) {
    requestAnimationFrame(bucle);
    const dt = Math.min(0.05, (t - ultimo) / 1000); ultimo = t;
    if (!visible) return;
    let cambio = pendiente;
    if (anim) {
      const k = anim.dur ? Math.min(1, (performance.now() - anim.t0) / anim.dur) : 1, e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      const L = (a, b) => a + (b - a) * e;
      vistaEstado = { theta: L(anim.from.theta, anim.to.theta), phi: L(anim.from.phi, anim.to.phi), ratio: L(anim.from.ratio, anim.to.ratio) };
      grupo.rotation.y = L(anim.from.rot, anim.to.rot);
      aplicarVista(); cambio = true;
      if (k >= 1) { anim = null; if (controles) controles.enableDamping = true; }
    }
    if (girando && !anim) { grupo.rotation.y += dt * 0.42; cambio = true; }
    if (objetivoColor) {
      estado.colorActual.lerp(objetivoColor, Math.min(1, dt * 11));
      matPlastico.color.copy(estado.colorActual);
      if (estado.colorActual.equals(objetivoColor) || Math.abs(estado.colorActual.r - objetivoColor.r) + Math.abs(estado.colorActual.g - objetivoColor.g) + Math.abs(estado.colorActual.b - objetivoColor.b) < 0.004) { estado.colorActual.copy(objetivoColor); matPlastico.color.copy(objetivoColor); objetivoColor = null; }
      pintarEtiqueta(); cambio = true;
    }
    if (controles) { controles.update(); }
    if (cambio) { renderer.render(scene, camera); pendiente = false; }
  }
  matPlastico.color.copy(estado.colorActual);
  requestAnimationFrame(bucle);
  new IntersectionObserver(e => { visible = e[0].isIntersecting; pedir(); }).observe(cont);
  new ResizeObserver(() => { renderer.setSize(ancho(), alto()); camera.aspect = ancho() / alto(); camera.updateProjectionMatrix(); construir(); pedir(); }).observe(cont);

  const cargarImg = src => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = src; });
  if (op.imagen) { try { estado.img = await cargarImg(op.imagen); pintarEtiqueta(); } catch (e) { } }
  renderer.render(scene, camera);
  cont.classList.add('listo');

  return {
    setColor(c) { estado.color = c; objetivoColor = new THREE.Color(COLORES[c]); pedir(); },
    setTam(t) { estado.tam = +t; construir(); pedir(); },
    setDecor(d) { estado.decor = d; etiqueta.visible = d !== 'liso'; pintarEtiqueta(); pedir(); },
    async setImagen(src) { estado.img = await cargarImg(src); pintarEtiqueta(); pedir(); },
    setEscala(s) { estado.escala = s; pintarEtiqueta(); pedir(); },
    girar(v) { pausado = !v; clearTimeout(reanudar); girando = v && !reducido; pedir(); },
    vista(nombre) { pausado = true; girando = false; clearTimeout(reanudar); irA(VISTAS[nombre] || VISTAS.frente, true); },
    zoom(f) { leerVista(); irA({ ratio: Math.min(ZOOM[1], Math.max(ZOOM[0], vistaEstado.ratio * f)) }, false); },
    foto() { renderer.render(scene, camera); return renderer.domElement.toDataURL('image/png'); },
    estado,
  };
}
