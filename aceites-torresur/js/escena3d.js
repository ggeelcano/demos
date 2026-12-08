// Portada 3D de la muestra de Aceites Torresur.
// La botella negra de 500 ml (con su etiqueta, sacada de la foto de su web) gira sola.
// Al bajar, el pedido se mete en la caja, la caja se cierra, se le pega la etiqueta y queda lista para salir.
// El avance lo marca el scroll: de 0 (portada) a 3 (caja lista).
import * as THREE from 'three';

const raiz = document.documentElement;
const pista = document.getElementById('escena');
const fija = pista && pista.querySelector('.escena__fija');
const canvas = document.getElementById('escena3d');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a, b, f) => a + (b - a) * f;
const PASOS = 3;

if (pista && fija && canvas) {
  try { iniciar(); } catch (e) { console.warn(e); raiz.classList.remove('con-3d'); }
}

function lienzo(w, h, pintar) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  pintar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

// Estudio de foto de producto: sala gris con dos cajas de luz altas (brillos verticales en el vidrio), techo y contraluz
function estudio() {
  const e = new THREE.Scene();
  const caja = new THREE.BoxGeometry();
  const luz = v => { const m = new THREE.MeshBasicMaterial(); m.color.setScalar(v); return m; };
  const pon = (mat, x, y, z, sx, sy, sz, ry = 0) => { const m = new THREE.Mesh(caja, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.y = ry; e.add(m); };
  const sala = new THREE.MeshBasicMaterial({ side: THREE.BackSide }); sala.color.setRGB(0.42, 0.41, 0.39);
  pon(sala, 0, 6, 0, 40, 30, 40);
  const suelo = new THREE.MeshBasicMaterial(); suelo.color.setRGB(0.85, 0.82, 0.76); pon(suelo, 0, -6, 0, 40, 0.2, 40);
  pon(luz(16), -9, 5, 7, 0.3, 13, 3.4, 0.9);   // caja de luz izquierda, delante
  pon(luz(11), 10, 5, 4, 0.3, 13, 1.7, -1.15); // caja de luz derecha, más fina
  pon(luz(5), 0, 15, 2, 10, 0.3, 10);          // techo
  pon(luz(7), -3, 5, -13, 7, 9, 0.3);          // contraluz
  return e;
}

// ---------- Botella negra de 500 ml (medidas tomadas de su foto de producto) ----------
// Devuelve una función que crea botellas; todas comparten geometría y materiales.
function fabricaBotella(nitidez, alCargar) {
  const PERFIL = [[0, 0], [0.30, 0], [0.385, 0.004], [0.408, 0.02], [0.417, 0.055], [0.41, 0.3], [0.385, 1.0], [0.372, 1.30],
    [0.366, 1.345], [0.345, 1.40], [0.30, 1.455], [0.24, 1.505], [0.195, 1.545], [0.176, 1.585], [0.172, 1.62], [0.178, 1.66], [0.178, 1.70], [0.17, 1.72]];
  const TONOS = [[0, '#050504'], [0.05, '#0f0f06'], [0.3, '#131207'], [0.7, '#0a0905'], [1.05, '#0f0d06'], [1.3, '#1c1707'], [1.45, '#3d2e0a'], [1.6, '#5c440e'], [1.75, '#4d390c']];
  const geoVidrio = new THREE.LatheGeometry(PERFIL.map(([r, y]) => new THREE.Vector2(r, y)), 56);
  {
    const pos = geoVidrio.attributes.position, col = new Float32Array(pos.count * 3), a = new THREE.Color(), b = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i); let k = 0; while (k < TONOS.length - 2 && y > TONOS[k + 1][0]) k++;
      a.set(TONOS[k][1]); b.set(TONOS[k + 1][1]);
      a.lerp(b, Math.min(1, Math.max(0, (y - TONOS[k][0]) / (TONOS[k + 1][0] - TONOS[k][0]))));
      col[i * 3] = a.r; col[i * 3 + 1] = a.g; col[i * 3 + 2] = a.b;
    }
    geoVidrio.setAttribute('color', new THREE.BufferAttribute(col, 3));
  }
  const matVidrio = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.05, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.15, ior: 1.52 });
  const matCapsula = new THREE.MeshStandardMaterial({ color: 0x0b0b0b, roughness: 0.26, envMapIntensity: 1.1 });
  const texEstrias = lienzo(256, 8, (g, w, h) => { for (let x = 0; x < w; x += 8) { g.fillStyle = '#fff'; g.fillRect(x, 0, 4, h); g.fillStyle = '#000'; g.fillRect(x + 4, 0, 4, h); } });
  texEstrias.colorSpace = THREE.NoColorSpace; texEstrias.wrapS = THREE.RepeatWrapping; texEstrias.repeat.set(3, 1);
  const matTapon = new THREE.MeshStandardMaterial({ color: 0x121212, roughness: 0.55, bumpMap: texEstrias, bumpScale: 1.2 });
  const matTapa = new THREE.MeshStandardMaterial({ color: 0x121212, roughness: 0.5 });
  const geoCapsula = new THREE.CylinderGeometry(0.176, 0.181, 0.30, 48);
  const geoAro = new THREE.CylinderGeometry(0.187, 0.187, 0.03, 48);
  const geoTapon = new THREE.CylinderGeometry(0.185, 0.185, 0.19, 48, 1, true);
  const geoTapa = new THREE.CylinderGeometry(0.176, 0.185, 0.012, 48);

  // Etiqueta redonda: la foto se proyecta de frente sobre el cuerpo, tal como se hizo la foto
  const MEDIO = 0.878; // semiángulo que ocupa la etiqueta (50,3°)
  const geoEtq = new THREE.CylinderGeometry(0.3833 + 0.0025, 0.4096 + 0.0025, 0.73, 40, 1, true, -MEDIO, MEDIO * 2);
  {
    const p = geoEtq.attributes.position, uv = geoEtq.attributes.uv;
    for (let i = 0; i < p.count; i++) { const fi = Math.atan2(p.getX(i), p.getZ(i)); uv.setX(i, (Math.sin(fi) / Math.sin(MEDIO) + 1) / 2); }
    uv.needsUpdate = true;
  }
  const texEtq = new THREE.TextureLoader().load('img/etiqueta-500.webp', alCargar);
  texEtq.colorSpace = THREE.SRGBColorSpace; texEtq.anisotropy = nitidez;
  const matEtq = new THREE.MeshStandardMaterial({ map: texEtq, transparent: true, alphaTest: 0.04, roughness: 0.5, envMapIntensity: 0.55, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });

  function crearBotella() {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(geoVidrio, matVidrio));
    const cap = new THREE.Mesh(geoCapsula, matCapsula); cap.position.y = 1.86; g.add(cap);
    const aro = new THREE.Mesh(geoAro, matCapsula); aro.position.y = 2.0; g.add(aro);
    const tap = new THREE.Mesh(geoTapon, matTapon); tap.position.y = 2.105; g.add(tap);
    const tapa = new THREE.Mesh(geoTapa, matTapa); tapa.position.y = 2.2; g.add(tapa);
    const etq = new THREE.Mesh(geoEtq, matEtq); etq.position.y = 0.675; g.add(etq);
    return g;
  }
  return crearBotella;
}

function iniciar() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(estudio(), 0.03).texture;
  pm.dispose();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  const luz = new THREE.DirectionalLight(0xfff3df, 1.5); luz.position.set(4, 7, 6); scene.add(luz);
  const contra = new THREE.DirectionalLight(0xffffff, 1.2); contra.position.set(-5, 4, -6); scene.add(contra);
  const mundo = new THREE.Group(); scene.add(mundo);
  const NITIDEZ = renderer.capabilities.getMaxAnisotropy();

  const crearBotella = fabricaBotella(NITIDEZ, () => empuja());
  // 6 huecos de la caja (3 × 2). La botella de la portada va al hueco del centro, delante.
  const HUECOS = [[0, 0.45], [-0.9, 0.45], [0.9, 0.45], [-0.9, -0.45], [0, -0.45], [0.9, -0.45]];
  const botellas = HUECOS.map(() => { const b = crearBotella(); mundo.add(b); return b; });

  // ---------- Caja de cartón ----------
  const W = 2.84, D = 1.92, H = 2.34, T = 0.035, SUELO = T, VUELO = 3.3, ABIERTA = 2.3;
  const pintaCarton = (g, w, h) => {
    g.fillStyle = '#b88a56'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '255,235,200' : '70,45,20'},${Math.random() * 0.06})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1); }
    for (let y = 0; y < h; y += 7) { g.fillStyle = 'rgba(80,50,20,0.035)'; g.fillRect(0, y, w, 1); }
  };
  const texCarton = lienzo(512, 512, pintaCarton);
  const matCarton = new THREE.MeshStandardMaterial({ map: texCarton, roughness: 0.93 });
  const matDentro = new THREE.MeshStandardMaterial({ map: texCarton, color: 0xd9c7ad, roughness: 0.95 });
  // cara delantera con su logo impreso
  const cvFrente = document.createElement('canvas'); cvFrente.width = 1024; cvFrente.height = 844;
  const gF = cvFrente.getContext('2d'); pintaCarton(gF, 1024, 844);
  const texFrente = new THREE.CanvasTexture(cvFrente); texFrente.colorSpace = THREE.SRGBColorSpace; texFrente.anisotropy = NITIDEZ;
  const matFrente = new THREE.MeshStandardMaterial({ map: texFrente, roughness: 0.93 });
  const logo = new Image();
  logo.onload = () => {
    const lw = 700, lh = lw * logo.naturalHeight / logo.naturalWidth;
    gF.globalCompositeOperation = 'multiply'; gF.globalAlpha = 0.92;
    gF.drawImage(logo, (1024 - lw) / 2, (844 - lh) / 2 - 10, lw, lh);
    gF.globalCompositeOperation = 'source-over'; gF.globalAlpha = 1;
    texFrente.needsUpdate = true; empuja();
  };
  logo.src = 'img/logo.jpg';

  const caja = new THREE.Group(); mundo.add(caja);
  const matBorde = new THREE.LineBasicMaterial({ color: 0x7a5a32, transparent: true, opacity: 0.4 });
  const pieza = (w, h, d, x, y, z, mat, borde) => { const geo = new THREE.BoxGeometry(w, h, d); const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (borde) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), matBorde)); return m; };
  caja.add(pieza(W, T, D, 0, T / 2, 0, matDentro));
  caja.add(pieza(W, H, T, 0, H / 2, D / 2 - T / 2, [matCarton, matCarton, matCarton, matCarton, matFrente, matDentro], true));
  caja.add(pieza(W, H, T, 0, H / 2, -D / 2 + T / 2, [matCarton, matCarton, matCarton, matCarton, matDentro, matCarton], true));
  caja.add(pieza(T, H, D - 2 * T, -W / 2 + T / 2, H / 2, 0, [matDentro, matCarton, matCarton, matCarton, matCarton, matCarton], true));
  caja.add(pieza(T, H, D - 2 * T, W / 2 - T / 2, H / 2, 0, [matCarton, matDentro, matCarton, matCarton, matCarton, matCarton], true));
  const solapa = (w, d, px, py, pz, ox, oz) => { const p = new THREE.Group(); p.position.set(px, py, pz); p.add(pieza(w, T * 0.8, d, ox, 0, oz, [matCarton, matCarton, matCarton, matDentro, matCarton, matCarton], true)); caja.add(p); return p; };
  const solIzq = solapa(D / 2, D - 0.05, -W / 2, H - 0.03, 0, D / 4, 0);
  const solDer = solapa(D / 2, D - 0.05, W / 2, H - 0.03, 0, -D / 4, 0);
  const solDel = solapa(W, D / 2, 0, H, D / 2, 0, -D / 4);
  const solTras = solapa(W, D / 2, 0, H, -D / 2, 0, D / 4);
  // precinto
  const matPrecinto = new THREE.MeshStandardMaterial({ color: 0xa67e48, roughness: 0.14, transparent: true, opacity: 0.86 });
  const precinto = new THREE.Group(); precinto.position.y = H; caja.add(precinto);
  precinto.add(pieza(W + 0.012, 0.006, 0.3, 0, T * 0.4 + 0.006, 0, matPrecinto));
  precinto.add(pieza(0.006, 0.36, 0.3, -W / 2 - 0.004, -0.17, 0, matPrecinto));
  precinto.add(pieza(0.006, 0.36, 0.3, W / 2 + 0.004, -0.17, 0, matPrecinto));
  // etiqueta de la agencia (los mismos datos que la etiqueta del panel)
  const texEnvio = lienzo(900, 600, (g, w, h) => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#111'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
    const raya = y => { g.fillStyle = '#111'; g.fillRect(0, y, w, 6); };
    g.fillStyle = '#111'; g.textBaseline = 'top';
    g.font = 'bold 22px Arial'; g.fillText('REMITENTE', 28, 22);
    g.font = '30px Arial'; g.fillText('Aceites Torresur, S.L. · 14650 Bujalance (Córdoba)', 28, 52);
    raya(104);
    g.font = 'bold 22px Arial'; g.fillText('DESTINATARIO', 28, 124);
    g.font = 'bold 66px Arial'; g.fillText('Carmen Ruiz López', 28, 154);
    g.font = 'bold 40px Arial'; g.fillText('Calle de Alcalá 120, 3.º B', 28, 236); g.fillText('28009 Madrid', 28, 288);
    raya(352);
    g.font = 'bold 22px Arial'; g.fillText('PEDIDO 1053 · 1 BULTO', 28, 370);
    let x = 28; const anchos = [5, 2, 3, 6, 2, 4, 2, 7, 3, 2, 5, 3, 2, 6, 4, 2, 3, 5, 2, 7, 2, 3, 4, 6, 2, 3, 5, 2, 4, 3, 6, 2, 5, 3, 2, 7, 3, 4, 2, 5, 6, 2, 3, 4, 2, 6, 3, 5, 2, 4, 7, 2, 3, 5, 2, 4, 6, 3, 2, 5, 3, 6, 2, 4, 5, 2, 7, 3, 2, 4];
    anchos.forEach((a, i) => { if (i % 2 === 0) g.fillRect(x, 404, a * 2.6, 106); x += a * 2.6 + 3.2; });
    g.font = 'bold 50px Arial'; g.textAlign = 'center'; g.fillText('0828 1053 8707', w / 2, 528);
  });
  texEnvio.anisotropy = NITIDEZ;
  const matEnvio = new THREE.MeshStandardMaterial({ map: texEnvio, roughness: 1, envMapIntensity: 0.5, transparent: true });
  const envio = new THREE.Mesh(new THREE.PlaneGeometry(1.44, 0.96), matEnvio);
  envio.rotation.x = -Math.PI / 2; caja.add(envio);
  const cartones = [matCarton, matDentro, matFrente];

  // ---------- Sombras de contacto ----------
  const texSombraR = lienzo(256, 256, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(0,0,0,.5)'); r.addColorStop(0.45, 'rgba(0,0,0,.22)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  const texSombraC = lienzo(512, 384, (g, w, h) => { g.clearRect(0, 0, w, h); g.shadowColor = 'rgba(30,20,5,.5)'; g.shadowBlur = 54; g.shadowOffsetX = w; g.fillStyle = '#000'; g.fillRect(-w + 118, 104, w - 236, h - 208); });
  const sombra = (tex, w, d) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.003; m.renderOrder = -1; mundo.add(m); return m; };
  const sombraBot = sombra(texSombraR, 1.9, 1.9);
  const sombraCaja = sombra(texSombraC, W + 2.6, D + 2.4);

  // ---------- Estado, arrastre y tamaño ----------
  const st = { auto: 0, giro: 0, arr: false, toque: -1e9 };
  let px = 0;
  canvas.addEventListener('pointerdown', e => { st.arr = true; px = e.clientX; st.toque = performance.now(); canvas.classList.add('arrastra'); empuja(); });
  addEventListener('pointermove', e => { if (!st.arr) return; st.giro += (e.clientX - px) * 0.009; px = e.clientX; st.toque = performance.now(); empuja(); });
  const suelta = () => { if (st.arr) st.toque = performance.now(); st.arr = false; canvas.classList.remove('arrastra'); };
  addEventListener('pointerup', suelta); addEventListener('pointercancel', suelta);

  let ancho = 1, alto = 1;
  function medir() {
    const cab = document.querySelector('.cab');
    if (cab) raiz.style.setProperty('--cab-h', cab.offsetHeight + 'px');
    const r = canvas.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    ancho = Math.round(r.width); alto = Math.round(r.height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, ancho < 700 ? 1.75 : 2));
    renderer.setSize(ancho, alto, false);
    camera.aspect = ancho / alto;
    // en escritorio el texto va a la izquierda y la escena a la derecha
    if (ancho > 900) camera.setViewOffset(ancho, alto, -ancho * 0.2, 0, ancho, alto); else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    empuja();
  }
  addEventListener('resize', medir);
  addEventListener('hashchange', () => setTimeout(medir, 60));

  function avance() {
    if (typeof window.tsrT === 'number') return window.tsrT;
    const r = pista.getBoundingClientRect(), tope = parseFloat(getComputedStyle(fija).top) || 0;
    const recorrido = r.height - fija.offsetHeight;
    if (recorrido <= 0) return 0;
    return Math.min(1, Math.max(0, (tope - r.top) / recorrido)) * PASOS;
  }

  // ---------- Textos de cada paso ----------
  const tarjetas = [...pista.querySelectorAll('.e-paso')];
  const puntos = [...pista.querySelectorAll('.e-prog [data-ir-paso]')];
  let pasoAct = -1;
  function ponerPaso(n) {
    if (n === pasoAct) return; pasoAct = n;
    pista.dataset.paso = n;
    tarjetas.forEach(t => { const on = +t.dataset.paso === n; t.classList.toggle('activo', on); t.setAttribute('aria-hidden', String(!on)); t.inert = !on; });
    puntos.forEach(p => p.classList.toggle('activo', +p.dataset.irPaso === n));
  }
  function irAPaso(n) {
    const r = pista.getBoundingClientRect(), tope = parseFloat(getComputedStyle(fija).top) || 0;
    const y = window.scrollY + r.top - tope + (r.height - fija.offsetHeight) * (n / PASOS);
    window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  }
  pista.addEventListener('click', e => { const b = e.target.closest('[data-ir-paso]'); if (b) { e.preventDefault(); irAPaso(+b.dataset.irPaso); } });

  // ---------- Bucle ----------
  const POSES = [
    { az: 0, el: 0.05, d: 6.5, tx: 0, ty: 1.07 },    // 0 portada: la botella sola
    { az: 0.5, el: 0.56, d: 15.5, tx: 0.5, ty: 2.1 }, // 1 las botellas entran en la caja
    { az: 0.3, el: 0.8, d: 11.6, tx: -0.1, ty: 1.3 }, // 2 caja cerrada y etiquetada
    { az: 0.5, el: 0.34, d: 12.4, tx: 0, ty: 1.2 },  // 3 lista para salir
  ];
  const envuelve = a => { a = (a + Math.PI) % (Math.PI * 2); if (a < 0) a += Math.PI * 2; return a - Math.PI; };
  let visible = true, andando = false, ult = performance.now(), tS = 0, primera = true;
  new IntersectionObserver(en => { visible = en[0].isIntersecting; if (visible) empuja(); }, { rootMargin: '120px' }).observe(fija);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) empuja(); });
  addEventListener('scroll', empuja, { passive: true });
  function empuja() { if (!andando) { andando = true; ult = performance.now(); requestAnimationFrame(cuadro); } }

  function cuadro(now) {
    const dt = Math.min(0.25, Math.max(0, (now - ult) / 1000)); ult = now;
    const obj = avance();
    tS = (primera || reduce || typeof window.tsrT === 'number') ? obj : tS + (obj - tS) * (1 - Math.exp(-dt * 6.5));
    primera = false;
    const t = tS;
    ponerPaso(Math.min(PASOS, Math.max(0, Math.round(obj))));
    pista.style.setProperty('--k', sm(0.04, 0.6, t).toFixed(3));

    // caja
    const kc = sm(0.14, 0.44, t);
    caja.visible = kc > 0.002;
    caja.position.y = lerp(-0.7, 0, kc);
    cartones.forEach(m => { const tr = kc < 0.999; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = kc; });
    matBorde.opacity = kc * 0.4;
    sombraCaja.material.opacity = kc; sombraCaja.visible = kc > 0.002;
    sombraBot.material.opacity = 1 - sm(0.05, 0.26, t); sombraBot.visible = t < 0.27;

    // botellas
    const cerrada = t > 1.72;
    botellas.forEach((b, i) => {
      const [hx, hz] = HUECOS[i];
      if (i === 0) {
        const sube = sm(0.05, 0.3, t), mueve = sm(0.14, 0.46, t), baja = sm(0.5, 0.76, t);
        b.position.set(lerp(0, hx, mueve), lerp(0, VUELO, sube) - (VUELO - SUELO) * baja, lerp(0, hz, mueve));
        b.visible = !cerrada;
      } else {
        const a = 0.2 + 0.055 * i, llega = sm(a, a + 0.24, t), baja = sm(a + 0.2, a + 0.44, t);
        b.position.set(hx + (1 - llega) * 9, VUELO - (VUELO - SUELO) * baja, hz);
        b.visible = !cerrada && llega > 0.001;
      }
    });

    // solapas, precinto y etiqueta
    const kMen = sm(1.04, 1.38, t), kDel = sm(1.3, 1.6, t), kTras = sm(1.38, 1.68, t);
    solIzq.rotation.z = lerp(ABIERTA, 0, kMen); solDer.rotation.z = lerp(-ABIERTA, 0, kMen);
    solDel.rotation.x = lerp(ABIERTA, 0, kDel); solTras.rotation.x = lerp(-ABIERTA, 0, kTras);
    const kP = sm(1.64, 1.84, t);
    precinto.visible = kP > 0.001; precinto.scale.x = Math.max(0.001, kP);
    const kE = sm(1.76, 1.98, t);
    envio.visible = kE > 0.001;
    envio.position.set(-0.6, lerp(H + 1.5, H + 0.032, kE), 0.46);
    envio.rotation.set(-Math.PI / 2 - (1 - kE) * 0.5, 0, 0.035);
    matEnvio.opacity = sm(0, 0.3, kE);

    // giro: solo, sin parar, en la portada y al final; se para al tocar y vuelve a los 3 s
    const autoW = reduce ? 0 : Math.max(1 - sm(0.03, 0.2, t), sm(2.4, 2.85, t));
    const quieta = (now - st.toque) > 3000 && !st.arr;
    if (quieta && autoW > 0) st.auto += dt * 0.35 * autoW; // ≈20°/s
    const fijo = 1 - Math.max(1 - sm(0.03, 0.2, t), sm(2.4, 2.85, t));
    if (fijo > 0 && !st.arr) {
      st.auto = envuelve(st.auto); st.giro = envuelve(st.giro);
      const f = Math.exp(-dt * 3.2 * fijo); st.auto *= f; st.giro *= f;
    }
    mundo.rotation.y = st.auto + st.giro;

    // cámara
    const i = Math.min(PASOS - 1, Math.floor(t)), f = i === 0 ? sm(0.02, 0.5, t) : sm(0, 1, t - i), a = POSES[i], b = POSES[i + 1];
    const estrecho = ancho / alto < 0.82 ? 1.18 : 1;
    const az = lerp(a.az, b.az, f), el = lerp(a.el, b.el, f), d = lerp(a.d, b.d, f) * estrecho, tx = lerp(a.tx, b.tx, f), ty = lerp(a.ty, b.ty, f);
    camera.position.set(tx + Math.sin(az) * Math.cos(el) * d, ty + Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d);
    camera.lookAt(tx, ty, 0);

    renderer.render(scene, camera);
    if (!window.tsr3d) { window.tsr3d = { listo: true, giro: () => mundo.rotation.y, t: () => tS }; raiz.classList.add('listo-3d'); }

    const moviendo = Math.abs(obj - tS) > 0.0004 || (autoW > 0 && quieta) || st.arr || (!quieta && autoW > 0) || Math.abs(st.auto) > 1e-4 && fijo > 0 || Math.abs(st.giro) > 1e-4 && fijo > 0;
    if (visible && !document.hidden && moviendo) requestAnimationFrame(cuadro); else andando = false;
  }

  medir();
  empuja();
}

// ---------- Visor de la botella para la ficha de la caja de 500 ml (botella negra) ----------
// Gira sola a 20°/s, se para al tocarla y vuelve a los 3 s. Devuelve { parar() }.
function montarVisor(lienzoFicha) {
  const renderer = new THREE.WebGLRenderer({ canvas: lienzoFicha, antialias: true, alpha: true });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(estudio(), 0.03).texture; pm.dispose();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  const l1 = new THREE.DirectionalLight(0xfff3df, 1.5); l1.position.set(4, 7, 6); scene.add(l1);
  const l2 = new THREE.DirectionalLight(0xffffff, 1.2); l2.position.set(-5, 4, -6); scene.add(l2);
  let vivo = true, andando = false, ult = performance.now(), giro = 0, arr = false, toque = -1e9, px = 0, visible = true;
  const empuja = () => { if (vivo && !andando) { andando = true; ult = performance.now(); requestAnimationFrame(cuadro); } };
  const botella = fabricaBotella(renderer.capabilities.getMaxAnisotropy(), empuja)();
  scene.add(botella);
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false,
    map: lienzo(256, 256, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(0,0,0,.42)'); r.addColorStop(0.45, 'rgba(0,0,0,.18)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); }) }));
  sombra.rotation.x = -Math.PI / 2; sombra.position.y = 0.003; scene.add(sombra);
  camera.position.set(0, 1.32, 5.7); camera.lookAt(0, 1.08, 0);
  function medir() {
    const r = lienzoFicha.getBoundingClientRect(); if (r.width < 2) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.setSize(Math.round(r.width), Math.round(r.height), false);
    camera.aspect = r.width / r.height; camera.updateProjectionMatrix(); empuja();
  }
  const baja = e => { arr = true; px = e.clientX; toque = performance.now(); lienzoFicha.classList.add('arrastra'); empuja(); };
  const mueve = e => { if (!arr) return; giro += (e.clientX - px) * 0.011; px = e.clientX; toque = performance.now(); empuja(); };
  const sube = () => { if (arr) toque = performance.now(); arr = false; lienzoFicha.classList.remove('arrastra'); };
  lienzoFicha.addEventListener('pointerdown', baja); addEventListener('pointermove', mueve); addEventListener('pointerup', sube); addEventListener('pointercancel', sube);
  addEventListener('resize', medir);
  const io = new IntersectionObserver(en => { visible = en[0].isIntersecting; if (visible) empuja(); }); io.observe(lienzoFicha);
  function cuadro(now) {
    if (!vivo) return;
    const dt = Math.min(0.25, Math.max(0, (now - ult) / 1000)); ult = now;
    const quieta = (now - toque) > 3000 && !arr;
    if (quieta && !reduce) giro += dt * 0.35;
    botella.rotation.y = giro;
    renderer.render(scene, camera);
    lienzoFicha.classList.add('listo');
    if (visible && !document.hidden && (!reduce || arr || !quieta)) requestAnimationFrame(cuadro); else andando = false;
  }
  medir(); empuja();
  return { giro: () => giro, parar() { vivo = false; io.disconnect(); lienzoFicha.removeEventListener('pointerdown', baja); removeEventListener('pointermove', mueve); removeEventListener('pointerup', sube); removeEventListener('pointercancel', sube); removeEventListener('resize', medir); renderer.dispose(); } };
}
window.tsrBotella = { montar(c) { try { return montarVisor(c); } catch (e) { console.warn(e); return null; } } };
window.dispatchEvent(new Event('tsr-botella-lista'));
