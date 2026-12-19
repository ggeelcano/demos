// Grúa de Desgran en 3D dentro del planificador de maniobra.
// Pintura de su autogrúa (foto de la telescópica en obra): cabina blanca con el logo rojo, cuerpo y
// superestructura azules, primer tramo de pluma azul con «DESGRAN» y tramos interiores grises.
// La pluma sube y se alarga con la distancia y la altura que marca el cliente y deja la carga en su sitio.
// Gira sola a unos 20°/s; se para al tocarla o al mover las barras y vuelve a girar a los 3 s.
import * as THREE from './vendor/three.module.min.js';

const fig = document.querySelector('.plan-fig');
const caja = fig && fig.querySelector('.g3d');
const canvas = caja && caja.querySelector('canvas');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const UP = new THREE.Vector3(0, 1, 0);
const PIE = { x: -1.4, y: 3.4 };            // pie de la pluma, igual que en el plano
const CARGA = { l: 2.4, a: 1.5, f: 2.0 };   // largo, alto y fondo de la carga (m)
const ESL = 2.0, GAN = 0.8;                 // eslingas y gancho
const EL = 0.3;                             // inclinación de la cámara (rad)
const nf = (v, d = 0) => v.toLocaleString('es-ES', { maximumFractionDigits: d });

function lienzo(w, h, pinta) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  pinta(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.userData = { c, g };
  return t;
}
const repinta = (t, pinta) => { const { c, g } = t.userData; g.clearRect(0, 0, c.width, c.height); pinta(g, c.width, c.height); t.needsUpdate = true; };
const rectRedondo = (g, x, y, w, h, r) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); };

async function iniciar() {
  const logo = new Image(); logo.src = 'img/logo.png';
  await Promise.all([logo.decode(), document.fonts ? document.fonts.ready : null]);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const NIT = renderer.capabilities.getMaxAnisotropy();

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0a0c0e, 60, 160);
  scene.add(new THREE.HemisphereLight(0xdde7f5, 0x2a2622, 1.6));
  const sol = new THREE.DirectionalLight(0xfff1df, 2.5);
  sol.castShadow = true; const lado = canvas.clientWidth < 500 ? 1024 : 2048; sol.shadow.mapSize.set(lado, lado); sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.03;
  scene.add(sol, sol.target);
  const contra = new THREE.DirectionalLight(0xbcd2ff, 0.6); contra.position.set(-40, 25, -30); scene.add(contra);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 600);

  const M = {
    blanco: new THREE.MeshStandardMaterial({ color: 0xeceef0, roughness: 0.42, metalness: 0.08 }),
    azul: new THREE.MeshStandardMaterial({ color: 0x3b7bd4, roughness: 0.38, metalness: 0.15 }),
    azulOsc: new THREE.MeshStandardMaterial({ color: 0x2c5fae, roughness: 0.45, metalness: 0.15 }),
    gris: new THREE.MeshStandardMaterial({ color: 0x8e969e, roughness: 0.4, metalness: 0.35 }),
    oscuro: new THREE.MeshStandardMaterial({ color: 0x2a2f35, roughness: 0.7, metalness: 0.3 }),
    acero: new THREE.MeshStandardMaterial({ color: 0x9aa3ad, roughness: 0.35, metalness: 0.55 }),
    cromo: new THREE.MeshStandardMaterial({ color: 0xe2e6ea, roughness: 0.16, metalness: 0.75 }),
    cristal: new THREE.MeshStandardMaterial({ color: 0x1a2531, roughness: 0.1, metalness: 0.55 }),
    goma: new THREE.MeshStandardMaterial({ color: 0x151719, roughness: 0.95 }),
    llanta: new THREE.MeshStandardMaterial({ color: 0xd3d7dc, roughness: 0.4, metalness: 0.35 }),
    faro: new THREE.MeshStandardMaterial({ color: 0xfff6e0, emissive: 0xfff1cc, emissiveIntensity: 0.6, roughness: 0.2 }),
    amarillo: new THREE.MeshStandardMaterial({ color: 0xf0b000, roughness: 0.5 }),
    rojo: new THREE.MeshStandardMaterial({ color: 0xc8281b, roughness: 0.55, metalness: 0.1 }),
    hormigon: new THREE.MeshStandardMaterial({ color: 0x5f666e, roughness: 0.92 }),
    obs: new THREE.MeshStandardMaterial({ color: 0x4f565e, roughness: 0.9 }),
    madera: new THREE.MeshStandardMaterial({ color: 0x8b6a44, roughness: 0.9 }),
    cable: new THREE.MeshStandardMaterial({ color: 0x33373c, roughness: 0.6, metalness: 0.4 }),
  };
  const sombra = m => { m.castShadow = true; m.receiveShadow = true; return m; };
  const caja3 = (x1, y1, z1, x2, y2, z2, mat, padre) => {
    const m = sombra(new THREE.Mesh(new THREE.BoxGeometry(x2 - x1, y2 - y1, z2 - z1), mat));
    m.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2); padre.add(m); return m;
  };
  const geoCil = new THREE.CylinderGeometry(1, 1, 1, 18);
  const cil = (r, mat, padre) => { const m = sombra(new THREE.Mesh(geoCil, mat)); m.userData.r = r; m.scale.set(r, 1, r); padre.add(m); return m; };
  const entre = (m, a, b) => {
    const d = new THREE.Vector3().subVectors(b, a), l = d.length();
    m.position.copy(a).addScaledVector(d, 0.5);
    m.scale.set(m.userData.r, Math.max(l, 0.001), m.userData.r);
    m.quaternion.setFromUnitVectors(UP, d.normalize());
  };

  // logo: solo la palabra DESGRAN (las primeras 140 filas del png)
  const LH = 140, LW = logo.width;
  const texLogo = lienzo(1024, Math.round(1024 * LH / LW), (g, w, h) => g.drawImage(logo, 0, 0, LW, LH, 0, 0, w, h));
  texLogo.anisotropy = NIT;
  const matLogo = new THREE.MeshStandardMaterial({ map: texLogo, transparent: true, roughness: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const calco = (ancho, padre, x, y, z, ry) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(ancho, ancho * LH / LW), matLogo);
    p.position.set(x, y, z); p.rotation.y = ry; p.receiveShadow = true; padre.add(p); return p;
  };

  // ---------- suelo con rejilla de 5 m ----------
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), new THREE.MeshStandardMaterial({ color: 0x1d2024, roughness: 1 }));
  suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true; scene.add(suelo);
  const rej = new THREE.GridHelper(1400, 280, 0x2b3036, 0x262a2f); rej.position.y = 0.01; scene.add(rej);

  // ---------- autogrúa de 5 ejes ----------
  const grua = new THREE.Group(); scene.add(grua);
  caja3(-9.0, 0.95, -0.65, 2.0, 1.3, 0.65, M.oscuro, grua);                     // bastidor
  const texTrasera = lienzo(256, 64, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#d2281a';
    for (let x = -h; x < w + h; x += 40) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 20, h); g.lineTo(x + 20 + h, 0); g.lineTo(x + h, 0); g.fill(); }
  });
  const matTrasera = new THREE.MeshStandardMaterial({ map: texTrasera, roughness: 0.5 });
  caja3(-9.2, 1.3, -1.275, 2.0, 2.05, 1.275, [M.azul, matTrasera, M.azul, M.oscuro, M.azul, M.azul], grua); // cubierta
  for (const x of [-6.6, -4.0, 0.9]) for (const s of [-1, 1]) caja3(x - 0.03, 1.36, s * 1.277 - 0.004, x + 0.03, 1.99, s * 1.277 + 0.004, M.azulOsc, grua);
  // cabina del conductor (media cabina a un lado, como en las autogrúas)
  const perfil = new THREE.Shape();
  perfil.moveTo(2.0, 0.95); perfil.lineTo(3.75, 0.95); perfil.lineTo(3.75, 2.05); perfil.lineTo(3.48, 3.05); perfil.lineTo(2.0, 3.05); perfil.closePath();
  const geoCab = new THREE.ExtrudeGeometry(perfil, { depth: 1.15, bevelEnabled: false }); geoCab.translate(0, 0, 0.1);
  grua.add(sombra(new THREE.Mesh(geoCab, M.blanco)));
  const luna = caja3(-0.02, -0.46, -0.495, 0.02, 0.46, 0.495, M.cristal, grua);
  luna.position.set(3.63, 2.56, 0.675); luna.rotation.z = THREE.MathUtils.degToRad(15);
  caja3(2.25, 2.12, 1.25, 3.25, 2.86, 1.27, M.cristal, grua);                     // ventanilla
  caja3(2.0, 1.3, -1.275, 3.68, 2.05, 0.1, M.blanco, grua);                       // morro al lado de la cabina
  caja3(3.64, 0.72, -1.24, 3.79, 1.15, 1.24, M.oscuro, grua);                      // paragolpes
  caja3(-9.25, 0.75, -1.2, -9.0, 1.15, 1.2, M.oscuro, grua);                      // paragolpes trasero
  caja3(3.74, 1.22, 0.72, 3.78, 1.38, 1.12, M.faro, grua);
  caja3(3.67, 1.22, -1.12, 3.71, 1.38, -0.72, M.faro, grua);
  calco(0.98, grua, 3.758, 1.62, 0.675, Math.PI / 2);                             // logo en el frontal
  calco(1.25, grua, 2.7, 1.62, 1.258, 0);                                         // logo en la puerta
  // ruedas
  const geoRueda = new THREE.CylinderGeometry(0.68, 0.68, 0.56, 28); geoRueda.rotateX(Math.PI / 2);
  const geoLlanta = new THREE.CylinderGeometry(0.42, 0.42, 0.58, 20); geoLlanta.rotateX(Math.PI / 2);
  const geoBuje = new THREE.CylinderGeometry(0.15, 0.15, 0.6, 12); geoBuje.rotateX(Math.PI / 2);
  for (const x of [2.75, 1.25, -2.2, -5.9, -7.5]) for (const z of [-0.98, 0.98]) {
    for (const [geo, mat] of [[geoRueda, M.goma], [geoLlanta, M.llanta], [geoBuje, M.oscuro]]) { const m = sombra(new THREE.Mesh(geo, mat)); m.position.set(x, 0.74, z); grua.add(m); }
  }
  // estabilizadores desplegados, con gatos, zapatas y tablones
  for (const x of [0.2, -8.6]) for (const s of [-1, 1]) {
    caja3(x - 0.14, 1.05, s > 0 ? 1.2 : -3.55, x + 0.14, 1.3, s > 0 ? 3.55 : -1.2, M.blanco, grua);
    caja3(x - 0.15, 1.04, s > 0 ? 3.3 : -3.6, x + 0.15, 1.31, s > 0 ? 3.6 : -3.3, M.rojo, grua);
    const g1 = cil(0.11, M.cromo, grua); entre(g1, new THREE.Vector3(x, 0.12, s * 3.42), new THREE.Vector3(x, 1.1, s * 3.42));
    const p = sombra(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.08, 20), M.oscuro)); p.position.set(x, 0.1, s * 3.42); grua.add(p);
    caja3(x - 0.55, 0, s * 3.42 - 0.55, x + 0.55, 0.06, s * 3.42 + 0.55, M.madera, grua);
  }
  // superestructura: corona, plataforma, contrapeso, cabina del gruista y caballete
  const corona = sombra(new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.22, 32), M.oscuro)); corona.position.set(-0.6, 2.16, 0); grua.add(corona);
  caja3(-3.7, 2.27, -1.2, 1.1, 2.95, 1.2, M.azul, grua);
  caja3(-5.1, 2.3, -1.25, -3.7, 3.8, 1.25, M.azulOsc, grua);
  for (const y of [2.8, 3.3]) caja3(-5.12, y - 0.015, -1.27, -3.68, y + 0.015, 1.27, M.oscuro, grua);
  caja3(0.05, 2.95, 0.58, 1.7, 3.95, 1.25, M.blanco, grua);
  caja3(1.7, 3.15, 0.66, 1.72, 3.85, 1.18, M.cristal, grua);
  caja3(0.3, 3.2, 1.25, 1.5, 3.8, 1.27, M.cristal, grua);
  for (const z of [-0.6, 0.6]) caja3(-2.3, 2.95, z - 0.06, -0.5, 3.75, z + 0.06, M.azul, grua);

  // ---------- pluma telescópica: primer tramo azul con el logo, el resto gris ----------
  const pluma = new THREE.Group(); pluma.position.set(PIE.x, PIE.y, 0); grua.add(pluma);
  const redondo = (w, h, r) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
  const tramos = [];
  for (let i = 0; i < 5; i++) {
    const w = 1.0 - i * 0.14, h = 1.22 - i * 0.16;
    const geo = new THREE.ExtrudeGeometry(redondo(w, h, Math.min(w, h) * 0.32), { depth: 1, bevelEnabled: false, curveSegments: 5 });
    geo.rotateY(Math.PI / 2);
    const m = sombra(new THREE.Mesh(geo, i ? M.gris : M.azul)); pluma.add(m);
    const collar = i < 4 ? caja3(-0.15, -h / 2 - 0.04, -w / 2 - 0.04, 0.15, h / 2 + 0.04, w / 2 + 0.04, M.blanco, pluma) : null;
    tramos.push({ m, collar });
  }
  for (const s of [1, -1]) calco(3.0, pluma, 4.2, 0.02, s * 0.505, s > 0 ? 0 : Math.PI);
  const cabeza = new THREE.Group(); pluma.add(cabeza);
  caja3(-0.7, -0.5, -0.36, 0.2, 0.42, 0.36, M.blanco, cabeza);
  const geoPolea = new THREE.CylinderGeometry(0.4, 0.4, 0.5, 24); geoPolea.rotateX(Math.PI / 2);
  const polea = sombra(new THREE.Mesh(geoPolea, M.acero)); polea.position.set(0.12, -0.12, 0); cabeza.add(polea);
  const camisa = cil(0.2, M.azulOsc, grua), vastago = cil(0.12, M.cromo, grua);   // cilindro de elevación
  // cable, gancho y eslingas
  const cables = [cil(0.03, M.cable, scene), cil(0.03, M.cable, scene)];
  const gancho = new THREE.Group(); scene.add(gancho);
  caja3(-0.27, -GAN / 2, -0.24, 0.27, GAN / 2, 0.24, M.amarillo, gancho);
  caja3(-0.3, -GAN / 2 + 0.1, -0.26, 0.3, GAN / 2 - 0.1, -0.24, M.oscuro, gancho);
  caja3(-0.3, -GAN / 2 + 0.1, 0.24, 0.3, GAN / 2 - 0.1, 0.26, M.oscuro, gancho);
  const ganchoM = sombra(new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.055, 8, 20, Math.PI * 1.45), M.oscuro));
  ganchoM.position.set(0, -GAN / 2 - 0.2, 0); ganchoM.rotation.z = Math.PI * 0.78; gancho.add(ganchoM);
  const eslingas = [0, 1, 2, 3].map(() => cil(0.035, M.amarillo, scene));

  // ---------- carga, apoyo y obstáculo ----------
  let pesoPintado = '';
  const pintaCarga = (g, w, h) => {
    g.fillStyle = '#c8281b'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
    g.fillStyle = '#fff'; g.font = `700 ${Math.round(h * 0.42)}px Archivo, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(pesoPintado, w / 2, h / 2 + 4);
  };
  const texCarga = lienzo(520, 300, pintaCarga); texCarga.anisotropy = NIT;
  const matCarga = new THREE.MeshStandardMaterial({ map: texCarga, roughness: 0.55, metalness: 0.1 });
  const carga = sombra(new THREE.Mesh(new THREE.BoxGeometry(CARGA.l, CARGA.a, CARGA.f), [M.rojo, M.rojo, M.rojo, M.rojo, matCarga, matCarga]));
  scene.add(carga);
  const cubo = new THREE.BoxGeometry(1, 1, 1); cubo.translate(0, 0.5, 0);
  const aristas = new THREE.EdgesGeometry(cubo);
  // apoyo y obstáculo medio transparentes: al girar nunca tapan la grúa
  const vidrio = color => new THREE.MeshStandardMaterial({ color, roughness: 0.85, transparent: true, opacity: 0.3, depthWrite: false });
  const apoyo = new THREE.Mesh(cubo, vidrio(0x8a939c)); apoyo.receiveShadow = true; apoyo.renderOrder = 1; scene.add(apoyo);
  apoyo.add(new THREE.LineSegments(aristas, new THREE.LineBasicMaterial({ color: 0xc9d0d7 })));
  const obst = new THREE.Mesh(cubo, vidrio(0x4f565e)); obst.receiveShadow = true; obst.renderOrder = 1; scene.add(obst);
  const obstLin = new THREE.LineSegments(aristas, new THREE.LineBasicMaterial({ color: 0x8d959e })); obst.add(obstLin);

  // ---------- cotas y rótulos (los rótulos miden lo mismo en pantalla a cualquier distancia) ----------
  const matCota = new THREE.LineBasicMaterial({ color: 0xe9ecef });
  const linea = () => { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(1, 0, 0)]), matCota); scene.add(l); return l; };
  const ponLinea = (l, a, b) => { l.geometry.setFromPoints([a, b]); };
  const cotaD = [linea(), linea(), linea()], cotaH = [linea(), linea(), linea()];
  const RW = 512, RH = 112;
  const rotulo = () => {
    const t = lienzo(RW, RH, () => {}); t.anisotropy = NIT;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, toneMapped: false, fog: false, sizeAttenuation: false }));
    s.renderOrder = 10; s.userData.texto = null; scene.add(s); return s;
  };
  const escribe = (s, texto) => {
    if (s.userData.texto === texto) return; s.userData.texto = texto;
    repinta(s.material.map, (g, w, h) => {
      g.font = '600 48px Archivo, system-ui, sans-serif';
      const tw = Math.min(w - 8, g.measureText(texto).width + 44), x = (w - tw) / 2;
      s.userData.tw = tw;
      g.fillStyle = 'rgba(10,12,14,.82)'; rectRedondo(g, x, 12, tw, h - 24, 12); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 2; g.stroke();
      g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(texto, w / 2, h / 2 + 2);
    });
  };
  const rD = rotulo(), rH = rotulo(), rP = rotulo();

  // ---------- estado: lo que pide el cliente (obj) y lo que se ve, suavizado (cur) ----------
  const ini = window.ultimaManiobra || { t: 6, r: 14, h: 9, hayObs: false, oh: 7, choca: false };
  const obj = { ...ini }, cur = { r: ini.r, h: ini.h, oh: ini.oh };
  const st = { giro: 0.55, arr: false, toque: -1e9 };
  const vista = { cx: 0, cy: 0, d: 40 };
  let primera = true, hCss = 400;

  function ajustarEscena() {
    const r = cur.r, h = cur.h, oh = cur.oh, hayObs = obj.hayObs;
    const puntaY = h + CARGA.a + ESL + GAN + 2.0;
    const L = Math.hypot(r - PIE.x, puntaY - PIE.y), ang = Math.atan2(puntaY - PIE.y, r - PIE.x);
    pluma.rotation.z = ang;
    // tramos: el primero arranca un poco por detrás del pie; los demás salen repartidos hasta la punta
    const S = Math.min(Math.max(11, L * 0.3), L + 0.8), ini0 = -0.8, paso = Math.max(0, (L - S - ini0) / 4);
    tramos.forEach((tr, i) => {
      const o = ini0 + i * paso; tr.m.position.x = o; tr.m.scale.x = S;
      if (tr.collar) tr.collar.position.x = o + S - 0.15;
    });
    cabeza.position.x = L;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const aPluma = d => new THREE.Vector3(PIE.x + cos * d, PIE.y + sin * d, 0);
    const base = new THREE.Vector3(0.7, 2.95, 0), enganche = aPluma(Math.min(L * 0.3, 9));
    entre(camisa, base, enganche.clone().lerp(base, 0.4));
    entre(vastago, enganche.clone().lerp(base, 0.45), enganche);
    // gancho bajo la punta y carga colgando de las eslingas
    const gTop = puntaY - 2.0, gBot = gTop - GAN;
    cables.forEach((c, i) => entre(c, new THREE.Vector3(r, puntaY - 0.45, i ? 0.12 : -0.12), new THREE.Vector3(r, gTop, i ? 0.12 : -0.12)));
    gancho.position.set(r, gTop - GAN / 2, 0);
    const pg = new THREE.Vector3(r, gBot - 0.38, 0);
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sz], i) => entre(eslingas[i], pg, new THREE.Vector3(r + sx * 0.95, h + CARGA.a, sz * 0.72)));
    carga.position.set(r, h + CARGA.a / 2, 0);
    // apoyo donde se deja la carga
    const sL = Math.max(4.4, r - 2.2), sR = r + 2.2;
    apoyo.visible = h >= 0.5;
    apoyo.position.set((sL + sR) / 2, 0, 0); apoyo.scale.set(sR - sL, Math.max(h, 0.01), 4);
    // lo que hay en medio
    const libreFin = h >= 1 ? sL : r - 1.3, ox = Math.max(3.8 + 1.4, (3.8 + libreFin) / 2);
    obst.visible = hayObs;
    obst.position.set(ox, 0, 0); obst.scale.set(2.8, Math.max(oh, 0.01), 10);
    obst.material.color.set(obj.choca ? 0x8a3328 : 0x5a626b); obstLin.material.color.set(obj.choca ? 0xff6a55 : 0x7d858e);
    // cotas: distancia a ras de suelo por delante y altura junto al apoyo
    const zc = 5.4, y0 = 0.05;
    ponLinea(cotaD[0], new THREE.Vector3(0, y0, zc), new THREE.Vector3(r, y0, zc));
    ponLinea(cotaD[1], new THREE.Vector3(0, y0, zc - 0.5), new THREE.Vector3(0, y0, zc + 0.5));
    ponLinea(cotaD[2], new THREE.Vector3(r, y0, zc - 0.5), new THREE.Vector3(r, y0, zc + 0.5));
    const xh = (h >= 0.5 ? sR : r + 1.3) + 1.2, zh = 4.2;
    cotaH.forEach(l => { l.visible = h >= 0.5; });
    ponLinea(cotaH[0], new THREE.Vector3(xh, 0, zh), new THREE.Vector3(xh, h, zh));
    ponLinea(cotaH[1], new THREE.Vector3(xh - 0.5, 0, zh), new THREE.Vector3(xh + 0.5, 0, zh));
    ponLinea(cotaH[2], new THREE.Vector3(xh - 0.5, h, zh), new THREE.Vector3(xh + 0.5, h, zh));
    escribe(rD, `Distancia ${nf(obj.r)} m`); rD.position.set(r / 2, 0.9, zc);
    escribe(rH, `Altura ${nf(obj.h)} m`); rH.visible = h >= 0.5; rH.position.set(xh, Math.max(h / 2, 1), zh);
    escribe(rP, `Pluma ≈ ${nf(Math.hypot(obj.r - PIE.x, obj.h + CARGA.a + ESL + GAN + 2 - PIE.y))} m`);
    rP.position.copy(aPluma(L * 0.55)).add(new THREE.Vector3(0, 1.6, 0));
    // puntos que tienen que verse siempre: grúa, punta, carga, apoyo, obstáculo y cotas con sus rótulos
    const P = [];
    const bloque = (x1, x2, y1, y2, z) => { for (const x of [x1, x2]) for (const y of [y1, y2]) for (const zz of [-z, z]) P.push([x, y, zz]); };
    bloque(-9.4, 3.9, 0, 4.0, 3.7);
    bloque(r - 0.7, r + 0.7, h, puntaY + 0.7, 1.1);
    if (h >= 0.5) bloque(sL, sR, 0, h, 2);
    if (hayObs) bloque(ox - 1.4, ox + 1.4, 0, oh, 5);
    for (const x of [0, r]) P.push([x, 0, zc + 0.5]);
    if (h >= 0.5) for (const y of [0, h]) P.push([xh, y, zh]);
    let x1 = Infinity, x2 = -Infinity, y2 = 0;
    for (const [x, y] of P) { x1 = Math.min(x1, x); x2 = Math.max(x2, x); y2 = Math.max(y2, y); }
    return { P, x1, x2, y2 };
  }

  // distancia de cámara para que todo quepa en cualquier ángulo de giro (así no hay zoom mientras gira)
  function distancia(b, tx, ty) {
    const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2), tanH = tanV * camera.aspect, m = 0.95;
    const ce = Math.cos(EL), se = Math.sin(EL);
    let d = 0;
    for (let i = 0; i < 24; i++) {
      const a = i * Math.PI / 12, sa = Math.sin(a), ca = Math.cos(a);
      for (const [x, y, z] of b.P) {
        const px = x - tx, py = y - ty, pz = z;
        const zc = px * sa * ce + py * se + pz * ca * ce;
        const xc = px * ca - pz * sa;
        const yc = -px * se * sa + py * ce - pz * se * ca;
        d = Math.max(d, zc + Math.abs(xc) / (tanH * m), zc + Math.abs(yc) / (tanV * m));
      }
    }
    return d;
  }

  let ultCaja = null, claveEnc = '', enc = null;
  function encuadre(b) {
    const clave = [cur.r, cur.h, cur.oh].map(v => v.toFixed(2)).join() + obj.hayObs + camera.aspect.toFixed(3);
    if (clave === claveEnc) return enc;
    const cx = (b.x1 + b.x2) / 2, w = b.x2 - b.x1;
    let mejor = null;
    for (let i = -3; i <= 3; i++) for (let j = 0; j <= 7; j++) {
      const tx = cx + i * w * 0.05, ty = b.y2 * (0.18 + j * 0.05), d = distancia(b, tx, ty);
      if (!mejor || d < mejor.d) mejor = { tx, ty, d };
    }
    claveEnc = clave; enc = mejor; return mejor;
  }
  const tmp = new THREE.Vector3();
  function situaCamara(dt) {
    const b = ultCaja = ajustarEscena();
    const { tx, ty, d: meta } = encuadre(b);
    const k = primera ? 1 : 1 - Math.exp(-dt * 4);
    vista.cx += (tx - vista.cx) * k; vista.cy += (ty - vista.cy) * k; vista.d += (meta - vista.d) * k;
    vista.meta = meta;
    primera = false;
    const a = st.giro, d = vista.d;
    camera.position.set(vista.cx + Math.sin(a) * d * Math.cos(EL), vista.cy + d * Math.sin(EL), Math.cos(a) * d * Math.cos(EL));
    camera.lookAt(vista.cx, vista.cy, 0);
    camera.near = Math.max(0.5, d * 0.05); camera.far = d * 5; camera.updateProjectionMatrix();
    scene.fog.near = d * 1.1; scene.fog.far = d * 3;
    // sol y sombras siguiendo la escena
    const radio = 0.5 * Math.hypot(b.x2 - b.x1, b.y2, 12);
    sol.position.set(vista.cx - radio * 0.9, radio * 1.6, radio * 1.1); sol.target.position.set(vista.cx, 0, 0);
    const sc = sol.shadow.camera, R = radio * 1.2;
    if (Math.abs(sc.right - R) > 0.5) { sc.left = -R; sc.right = R; sc.top = R; sc.bottom = -R; sc.near = 0.5; sc.far = radio * 5; sc.updateProjectionMatrix(); }
    // rótulos con alto fijo en píxeles
    const pxH = hCss < 420 ? 27 : 34, wCss = hCss * camera.aspect;
    const alto = pxH / hCss * 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
    const Wn = 2 * pxH * RW / (RH * wCss), Hn = 2 * pxH / hCss;           // tamaño del rótulo en coordenadas de pantalla
    const lx = 1 - 16 / wCss, abajo = -1 + 16 / hCss, arriba = 1 - 2 * 58 / hCss;
    camera.updateMatrixWorld();
    for (const s of [rD, rH, rP]) {
      s.scale.set(alto * RW / RH, alto, 1);
      const v = tmp.copy(s.position).project(camera);
      const hw = (s.userData.tw || RW) / RW * Wn / 2, hh = (RH - 24) / RH * Hn / 2;
      let ox = 0, oy = 0;
      if (v.x - hw < -lx) ox = -lx - (v.x - hw); else if (v.x + hw > lx) ox = lx - (v.x + hw);
      if (v.y - hh < abajo) oy = abajo - (v.y - hh); else if (v.y + hh > arriba) oy = arriba - (v.y + hh);
      s.center.set(0.5 - ox / Wn, 0.5 - oy / Hn);
    }
  }

  // ---------- arrastrar para girar ----------
  let px = 0;
  canvas.addEventListener('pointerdown', e => { st.arr = true; px = e.clientX; st.toque = performance.now(); caja.classList.add('tocada'); empuja(); });
  addEventListener('pointermove', e => { if (!st.arr) return; st.giro -= (e.clientX - px) * 0.009; px = e.clientX; st.toque = performance.now(); empuja(); });
  const suelta = () => { if (st.arr) st.toque = performance.now(); st.arr = false; empuja(); };
  addEventListener('pointerup', suelta); addEventListener('pointercancel', suelta);

  const describe = () => canvas.setAttribute('aria-label', `Grúa en 3D: carga de ${nf(obj.t, 1)} t a ${nf(obj.r)} m de distancia${obj.h ? ' y ' + nf(obj.h) + ' m de altura' : ' a ras de suelo'}${obj.hayObs ? ', pasando por encima de algo de ' + nf(obj.oh) + ' m' : ''}.`);
  document.addEventListener('maniobra', e => {
    Object.assign(obj, e.detail);
    const p = `${nf(obj.t, 1)} t`;
    if (p !== pesoPintado) { pesoPintado = p; repinta(texCarga, pintaCarga); }
    if (e.detail.usuario) st.toque = performance.now();   // mientras mueve las barras, la grúa no gira
    if (reduce) { cur.r = obj.r; cur.h = obj.h; cur.oh = obj.oh; }
    describe();
    empuja();
  });
  pesoPintado = `${nf(obj.t, 1)} t`; repinta(texCarga, pintaCarga); describe();

  // ---------- tamaño ----------
  function medir() {
    const r = canvas.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    hCss = r.height;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(Math.round(r.width), Math.round(r.height), false);
    camera.aspect = r.width / r.height; camera.updateProjectionMatrix();
    primera = true;
    empuja();
  }
  new ResizeObserver(medir).observe(canvas);

  // ---------- bucle: solo pinta si se ve y si algo se mueve ----------
  let visible = true, andando = false, ult = performance.now(), listo = false;
  new IntersectionObserver(en => { visible = en[0].isIntersecting; if (visible) empuja(); }, { rootMargin: '80px' }).observe(canvas);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) empuja(); });
  const enPlano = () => fig.classList.contains('ver-plano');
  function empuja() { if (listo && !andando && !enPlano()) { andando = true; ult = performance.now(); requestAnimationFrame(cuadro); } }
  function cuadro(now) {
    const dt = Math.min(0.1, Math.max(0, (now - ult) / 1000)); ult = now;
    const quieto = (now - st.toque) > 3000 && !st.arr;
    if (quieto && !reduce) st.giro += dt * 0.35; // unos 20°/s
    const k = 1 - Math.exp(-dt * 5);
    cur.r += (obj.r - cur.r) * k; cur.h += (obj.h - cur.h) * k; cur.oh += (obj.oh - cur.oh) * k;
    situaCamara(dt);
    renderer.render(scene, camera);
    const moviendo = Math.abs(obj.r - cur.r) > 0.01 || Math.abs(obj.h - cur.h) > 0.01 || Math.abs(obj.oh - cur.oh) > 0.01 || Math.abs(vista.d - vista.meta) > 0.05;
    const sigue = visible && !document.hidden && !enPlano() && (st.arr || moviendo || !quieto || !reduce);
    if (sigue) requestAnimationFrame(cuadro); else andando = false;
  }

  // ---------- botones 3D / Plano ----------
  const botones = [...fig.querySelectorAll('.vista button')];
  const verPlano = plano => {
    fig.classList.toggle('ver-plano', plano);
    botones.forEach(x => x.setAttribute('aria-pressed', String((x.dataset.v === 'plano') === plano)));
    if (!plano) empuja();
  };
  botones.forEach(b => b.addEventListener('click', () => verPlano(b.dataset.v === 'plano')));

  medir();
  situaCamara(0);
  try { await renderer.compileAsync(scene, camera); } catch (e) { /* no todos los navegadores lo tienen */ }
  listo = true;
  if (reduce) verPlano(true);   // con las animaciones reducidas se empieza por el plano
  renderer.render(scene, camera);
  fig.classList.add('con-3d');
  window.grua3d = { listo: true, giro: () => st.giro, poner: a => { st.giro = a; st.toque = performance.now(); empuja(); }, estado: () => ({ ...cur, d: vista.d, caja: ultCaja, visible, andando, toque: st.toque, arr: st.arr }) };
  empuja();
}

if (canvas) iniciar().catch(e => { console.warn('Sin 3D:', e); fig.classList.remove('con-3d'); });
