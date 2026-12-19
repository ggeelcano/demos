// Estufa de leña en fundición Mod. B14 en 3D, en la cabecera de la portada.
// Copiada de su foto de producto (img/3d/b14.webp) y de su plano: 728 mm de ancho, cristal frontal grande,
// cristales laterales, patas de fundición abiertas, encimera moldurada y tubo de humos de 150 mm.
// Fuego encendido dentro (llamas con sombreador, brasas y troncos), luz naranja que ilumina el suelo, sombra y reflejo.
// Gira sola a unos 20°/s; se para al tocarla o arrastrarla y vuelve a girar a los 3 s. Con reduced-motion, quieta.
import * as THREE from './vendor/three.module.min.js';

const caja = document.querySelector('.hero-3d');
const canvas = caja && caja.querySelector('canvas');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

function lienzo(w, h, pintar, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  pintar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
// ruido de valor con semilla fija (mismo resultado en cada carga)
function azar(s) { return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

// Estudio oscuro: cajas de luz que dan los brillos largos del hierro y del cristal
function estudio() {
  const e = new THREE.Scene();
  const geo = new THREE.BoxGeometry();
  const luz = v => { const m = new THREE.MeshBasicMaterial(); m.color.setScalar(v); return m; };
  const pon = (mat, x, y, z, sx, sy, sz, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.y = ry; e.add(m); };
  const sala = new THREE.MeshBasicMaterial({ side: THREE.BackSide }); sala.color.setRGB(0.05, 0.04, 0.035);
  pon(sala, 0, 6, 0, 40, 30, 40);
  const suelo = new THREE.MeshBasicMaterial(); suelo.color.setRGB(0.12, 0.07, 0.04); pon(suelo, 0, -6, 0, 40, 0.2, 40);
  pon(luz(9), -9, 4, 4, 0.3, 12, 3, 1.2);
  pon(luz(4), 9, 4, 3, 0.3, 12, 1.5, -1.2);
  pon(luz(2.2), 0, 14, 0, 12, 0.3, 12);
  const naranja = new THREE.MeshBasicMaterial(); naranja.color.setRGB(3, 1.2, 0.35); pon(naranja, 0, -2, 7, 8, 2, 0.3);
  return e;
}

// Forma de rectángulo con esquinas redondeadas (centrado)
function rrect(w, h, r, x0 = -w / 2, y0 = -h / 2) {
  const s = new THREE.Shape();
  s.moveTo(x0 + r, y0); s.lineTo(x0 + w - r, y0); s.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r);
  s.lineTo(x0 + w, y0 + h - r); s.quadraticCurveTo(x0 + w, y0 + h, x0 + w - r, y0 + h);
  s.lineTo(x0 + r, y0 + h); s.quadraticCurveTo(x0, y0 + h, x0, y0 + h - r); s.lineTo(x0, y0 + r); s.quadraticCurveTo(x0, y0, x0 + r, y0);
  return s;
}
function hueco(w, h, r, cx = 0, cy = 0) { const p = new THREE.Path(); const s = rrect(w, h, r, cx - w / 2, cy - h / 2); p.curves = s.curves; return p; }
function placa(shape, grosor, bisel) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: grosor, bevelEnabled: true, bevelThickness: bisel, bevelSize: bisel, bevelSegments: 3, curveSegments: 8 });
  g.translate(0, 0, -grosor / 2); g.computeVertexNormals(); return g;
}

const FUEGO_VS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const FUEGO_FS = `
uniform float uT; uniform float uSeed; uniform float uAlto; varying vec2 vUv;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float v=0.0, a=0.5; for(int i=0;i<4;i++){ v+=a*n(p); p=p*2.03+vec2(1.7,9.2); a*=0.5; } return v; }
void main(){
  vec2 uv = vUv; float x = uv.x, y = uv.y;
  float t = uT * 1.35 + uSeed * 7.0;
  float lenguas = fbm(vec2(x * 3.2 + uSeed * 5.0, t * 0.32));
  float alt = uAlto * (0.5 + 0.65 * lenguas);
  float tu = fbm(vec2(x * 3.8 + uSeed, y * 2.6 - t * 1.25));
  float tu2 = fbm(vec2(x * 8.5 - uSeed * 3.0, y * 5.5 - t * 2.3));
  float xd = x + (tu - 0.5) * 0.3 * y + (tu2 - 0.5) * 0.08;
  float borde = smoothstep(0.02, 0.24, xd) * smoothstep(0.98, 0.76, xd);
  float hv = 1.0 - y / alt + (tu - 0.5) * 0.55 + (tu2 - 0.5) * 0.3;
  float f = clamp(hv * 1.5, 0.0, 1.0) * borde * smoothstep(0.0, 0.07, y);
  f *= smoothstep(0.2, 0.5, tu2 + 0.4 * (1.0 - y));
  vec3 c = mix(vec3(0.5, 0.05, 0.0), vec3(1.0, 0.36, 0.03), smoothstep(0.05, 0.4, f));
  c = mix(c, vec3(1.0, 0.68, 0.18), smoothstep(0.4, 0.75, f));
  c = mix(c, vec3(1.0, 0.86, 0.5), smoothstep(0.8, 1.0, f));
  gl_FragColor = vec4(c * f * 0.88, f);
}`;

function iniciar() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(estudio(), 0.04).texture;
  pm.dispose();
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 50);

  const clave = new THREE.DirectionalLight(0xffe9d6, 1.5); clave.position.set(-3, 4, 4); scene.add(clave);
  const relleno = new THREE.DirectionalLight(0xbfd0ff, 0.35); relleno.position.set(4, 2, 3); scene.add(relleno);
  const contra = new THREE.DirectionalLight(0xffffff, 1.1); contra.position.set(1, 3, -5); scene.add(contra);
  scene.add(new THREE.AmbientLight(0x2a1a12, 0.6));

  // ---------- medidas (metros, de su plano: 728 de ancho, 460 de fondo) ----------
  const W = 0.728, D = 0.50, PATA = 0.16, CUERPO = 0.50, ENC = 0.035;
  const Y0 = PATA, Y1 = PATA + CUERPO;
  const G = 0.024;                 // grosor de las placas de fundición
  const PIVOTE = new THREE.Vector3(0, 0, -0.02);

  // ---------- materiales ----------
  const rnd = azar(14);
  const grano = lienzo(256, 256, (c, w, h) => {
    const img = c.createImageData(w, h);
    for (let i = 0; i < w * h; i++) { const v = 128 + (rnd() - 0.5) * 40; img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255; }
    c.putImageData(img, 0, 0);
  }, false);
  grano.wrapS = grano.wrapT = THREE.RepeatWrapping; grano.repeat.set(3, 3);
  const hierro = new THREE.MeshStandardMaterial({ color: 0x252628, metalness: 0.5, roughness: 0.55, roughnessMap: grano, bumpMap: grano, bumpScale: 0.06, envMapIntensity: 0.9 });
  const hierroOsc = new THREE.MeshStandardMaterial({ color: 0x1d1e20, metalness: 0.5, roughness: 0.66, roughnessMap: grano, bumpMap: grano, bumpScale: 0.05, envMapIntensity: 0.7 });
  const tuboMat = new THREE.MeshStandardMaterial({ color: 0x2a2b2d, metalness: 0.6, roughness: 0.45, envMapIntensity: 0.9, transparent: true,
    alphaMap: lienzo(4, 256, (c, w, h) => { const g = c.createLinearGradient(0, h, 0, 0); g.addColorStop(0, '#fff'); g.addColorStop(0.12, '#fff'); g.addColorStop(0.7, '#000'); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(0, 0, w, h); }, false) });

  const estufa = new THREE.Group();
  const giro = new THREE.Group(); giro.position.copy(PIVOTE); scene.add(giro);
  giro.add(estufa); estufa.position.set(-PIVOTE.x, 0, -PIVOTE.z);
  const pon = (geo, mat, x = 0, y = 0, z = 0, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; estufa.add(m); return m; };

  // ---------- base con patas abiertas (faldón de fundición con arco entre pata y pata) ----------
  function faldon(largo) {
    const s = new THREE.Shape(), L = largo / 2, ab = 0.028, pie = 0.075, alto = PATA;
    s.moveTo(-L - ab, 0); s.lineTo(-L + pie - 0.01, 0);
    s.quadraticCurveTo(-L + pie + 0.005, alto * 0.62, -L + pie + 0.06, alto - 0.055);
    s.lineTo(L - pie - 0.06, alto - 0.055);
    s.quadraticCurveTo(L - pie - 0.005, alto * 0.62, L - pie + 0.01, 0);
    s.lineTo(L + ab, 0); s.quadraticCurveTo(L + 0.004, alto * 0.45, L, alto); s.lineTo(-L, alto); s.quadraticCurveTo(-L - 0.004, alto * 0.45, -L - ab, 0);
    return placa(s, 0.018, 0.005);
  }
  const fF = faldon(W - 0.01); pon(fF, hierro, 0, 0, D / 2 - 0.03); pon(fF, hierro, 0, 0, -D / 2 + 0.03);
  const fL = faldon(D - 0.06); pon(fL, hierro, W / 2 - 0.02, 0, 0, Math.PI / 2); pon(fL, hierro, -W / 2 + 0.02, 0, 0, Math.PI / 2);
  pon(new THREE.BoxGeometry(W - 0.03, 0.02, D - 0.05), hierroOsc, 0, PATA - 0.01, 0);
  // listón entre base y cuerpo (la línea de la foto, debajo de la puerta)
  pon(placa(rrect(W + 0.006, 0.03, 0.008), D - 0.004, 0.004), hierro, 0, Y0 + 0.012, 0).rotation.set(0, 0, 0);

  // ---------- cuerpo: frente con puerta, laterales con cristal, trasera ----------
  const VENT = { w: 0.50, h: 0.30, cy: Y0 + 0.285 };    // cristal frontal
  const LAT = { w: 0.30, h: 0.30, cy: VENT.cy };          // cristales laterales
  // frente: marco con el hueco de la puerta
  const frente = rrect(W, CUERPO - 0.03, 0.01, -W / 2, Y0 + 0.03);
  frente.holes.push(hueco(W - 0.07, CUERPO - 0.075, 0.008, 0, Y0 + 0.03 + (CUERPO - 0.03) / 2 + 0.006));
  pon(placa(frente, G, 0.005), hierro, 0, 0, D / 2 - G / 2);
  // puerta (un poco salida) con el hueco del cristal
  const puerta = rrect(W - 0.078, CUERPO - 0.083, 0.008, -(W - 0.078) / 2, Y0 + 0.0485);
  puerta.holes.push(hueco(VENT.w, VENT.h, 0.012, -0.022, VENT.cy));
  pon(placa(puerta, 0.02, 0.006), hierro, 0, 0, D / 2 + 0.004);
  // moldura del cristal (filete de la foto alrededor del vidrio)
  const mold = rrect(VENT.w + 0.03, VENT.h + 0.03, 0.016, -0.022 - (VENT.w + 0.03) / 2, VENT.cy - (VENT.h + 0.03) / 2);
  mold.holes.push(hueco(VENT.w, VENT.h, 0.012, -0.022, VENT.cy));
  pon(placa(mold, 0.006, 0.004), hierro, 0, 0, D / 2 + 0.018);
  // laterales
  const lado = rrect(D - 0.004, CUERPO - 0.03, 0.01, -(D - 0.004) / 2, Y0 + 0.03);
  lado.holes.push(hueco(LAT.w, LAT.h, 0.014, 0, LAT.cy));
  const gLado = placa(lado, G, 0.005);
  pon(gLado, hierro, W / 2 - G / 2, 0, 0, Math.PI / 2);
  pon(gLado, hierro, -W / 2 + G / 2, 0, 0, -Math.PI / 2);
  const mL = rrect(LAT.w + 0.026, LAT.h + 0.026, 0.016, -(LAT.w + 0.026) / 2, LAT.cy - (LAT.h + 0.026) / 2); mL.holes.push(hueco(LAT.w, LAT.h, 0.014, 0, LAT.cy));
  const gML = placa(mL, 0.005, 0.003);
  pon(gML, hierro, W / 2 + 0.006, 0, 0, Math.PI / 2); pon(gML, hierro, -W / 2 - 0.006, 0, 0, -Math.PI / 2);
  // trasera
  pon(new THREE.BoxGeometry(W - 0.01, CUERPO - 0.03, G), hierroOsc, 0, Y0 + 0.03 + (CUERPO - 0.03) / 2, -D / 2 + G / 2);

  // encimera moldurada en dos escalones, más ancha que el cuerpo
  const enc1 = placa(rrect(W + 0.03, D + 0.02, 0.025), 0.012, 0.006); enc1.rotateX(-Math.PI / 2);
  pon(enc1, hierro, 0, Y1 + 0.01, 0.004);
  const enc2 = placa(rrect(W + 0.006, D - 0.004, 0.02), 0.014, 0.006); enc2.rotateX(-Math.PI / 2);
  pon(enc2, hierro, 0, Y1 + 0.03, 0.002);
  pon(new THREE.BoxGeometry(W - 0.01, 0.03, D - 0.02), hierroOsc, 0, Y1 - 0.004, 0);

  // tubo de humos de 150 mm con su collarín; se pierde en lo oscuro hacia arriba
  pon(new THREE.CylinderGeometry(0.092, 0.096, 0.02, 48), hierro, 0, Y1 + 0.047, -0.02);
  const tubo = pon(new THREE.CylinderGeometry(0.075, 0.075, 0.5, 48, 1, true), tuboMat, 0, Y1 + 0.05 + 0.25, -0.02);
  tubo.renderOrder = 2;

  // tirador vertical a la derecha del cristal y bisagra arriba
  const tir = new THREE.Group(); estufa.add(tir);
  const tm = new THREE.Mesh(new THREE.CapsuleGeometry(0.009, 0.085, 6, 12), hierro); tm.position.set(0, -0.01, 0.028); tir.add(tm);
  const tb = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.03, 0.03), hierro); tb.position.set(0, 0.04, 0.014); tir.add(tb);
  tir.position.set(W / 2 - 0.075, VENT.cy - 0.03, D / 2 + 0.012);
  pon(new THREE.BoxGeometry(0.05, 0.008, 0.01), hierro, -0.012, Y1 - 0.045, D / 2 + 0.017);

  // ---------- hogar: interior oscuro, brasas, troncos y llamas ----------
  const hogarTex = lienzo(256, 256, (c, w, h) => {
    c.fillStyle = '#0c0807'; c.fillRect(0, 0, w, h);
    const g = c.createRadialGradient(w / 2, h, 10, w / 2, h, h * 0.95); g.addColorStop(0, 'rgba(255,120,40,.55)'); g.addColorStop(0.45, 'rgba(120,40,10,.25)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    const r = azar(5); for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(0,0,0,${r() * 0.18})`; c.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); }
  });
  const hogarMat = new THREE.MeshStandardMaterial({ map: hogarTex, emissiveMap: hogarTex, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.95, metalness: 0, side: THREE.BackSide });
  const HW = W - 0.07, HD = D - 0.07, HH = CUERPO - 0.07;
  pon(new THREE.BoxGeometry(HW, HH, HD), hogarMat, 0, Y0 + 0.035 + HH / 2, -0.005);

  const brasasTex = lienzo(256, 128, (c, w, h) => {
    c.fillStyle = '#1a0702'; c.fillRect(0, 0, w, h);
    const r = azar(21);
    for (let i = 0; i < 520; i++) { const x = r() * w, y = r() * h, s = 2 + r() * 7, k = r(); c.fillStyle = k > 0.8 ? '#ffd27a' : k > 0.45 ? '#ff7a1c' : k > 0.2 ? '#b53208' : '#2a0d05'; c.beginPath(); c.arc(x, y, s, 0, 7); c.fill(); }
    const g = c.createRadialGradient(w / 2, h / 2, 5, w / 2, h / 2, w * 0.55); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,3,0,.85)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  });
  const brasasMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: brasasTex, emissiveIntensity: 1.6, roughness: 1 });
  const brasas = pon(new THREE.PlaneGeometry(HW - 0.02, HD - 0.04), brasasMat, 0, Y0 + 0.045, 0); brasas.rotation.x = -Math.PI / 2;

  // troncos con corteza oscura y grietas encendidas
  const tronco = lienzo(256, 64, (c, w, h) => {
    c.fillStyle = '#26170f'; c.fillRect(0, 0, w, h);
    const r = azar(9); for (let i = 0; i < 60; i++) { c.strokeStyle = `rgba(0,0,0,${0.3 + r() * 0.5})`; c.lineWidth = 1 + r() * 3; c.beginPath(); const y = r() * h; c.moveTo(0, y); for (let x = 0; x <= w; x += 16) c.lineTo(x, y + (r() - 0.5) * 6); c.stroke(); }
  });
  const grietas = lienzo(256, 64, (c, w, h) => {
    c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
    const r = azar(33); for (let i = 0; i < 40; i++) { c.strokeStyle = r() > 0.5 ? '#ff6a10' : '#ffb347'; c.lineWidth = 0.8 + r() * 2.2; c.beginPath(); const y = h * (0.45 + r() * 0.55); const x0 = r() * w; c.moveTo(x0, y); c.lineTo(x0 + 10 + r() * 40, y + (r() - 0.5) * 8); c.stroke(); }
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(0,0,0,.9)'); g.addColorStop(0.5, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  });
  const troncoMat = new THREE.MeshStandardMaterial({ map: tronco, emissive: 0xffffff, emissiveMap: grietas, emissiveIntensity: 1.3, roughness: 0.95 });
  const gT = new THREE.CylinderGeometry(0.032, 0.036, 0.4, 14);
  const t1 = pon(gT, troncoMat, -0.02, Y0 + 0.075, 0.02); t1.rotation.set(0.12, 0.25, Math.PI / 2);
  const t2 = pon(gT, troncoMat, 0.04, Y0 + 0.085, -0.07); t2.rotation.set(-0.1, -0.35, Math.PI / 2);
  const t3 = pon(new THREE.CylinderGeometry(0.026, 0.03, 0.3, 12), troncoMat, 0.0, Y0 + 0.13, -0.02); t3.rotation.set(0.5, 1.35, Math.PI / 2);
  // morillo delante de los troncos (la barra baja de la foto)
  pon(new THREE.BoxGeometry(HW - 0.04, 0.035, 0.012), hierroOsc, 0, Y0 + 0.06, HD / 2 - 0.035);

  const llamas = [];
  const uT = { value: 0 };
  const hacerLlama = (x, z, w, h, ry, seed, alto = 0.92) => {
    const m = new THREE.ShaderMaterial({ vertexShader: FUEGO_VS, fragmentShader: FUEGO_FS, uniforms: { uT, uSeed: { value: seed }, uAlto: { value: alto } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const p = pon(new THREE.PlaneGeometry(w, h), m, x, Y0 + 0.07 + h / 2, z, ry); p.renderOrder = 3; llamas.push(p); return p;
  };
  hacerLlama(0.0, 0.0, 0.46, 0.50, 0, 0.1);
  hacerLlama(-0.09, -0.03, 0.3, 0.45, 0.9, 0.37, 0.85);
  hacerLlama(0.1, -0.01, 0.3, 0.42, -0.8, 0.71, 0.8);
  hacerLlama(0.03, 0.05, 0.34, 0.47, Math.PI / 2, 0.53, 0.9);
  hacerLlama(-0.05, -0.08, 0.4, 0.40, 0.3, 0.91, 0.8);
  hacerLlama(0.14, -0.08, 0.18, 0.24, 1.4, 0.23, 0.75);
  hacerLlama(-0.12, 0.02, 0.3, 0.47, -0.15, 0.64, 0.9);
  hacerLlama(0.08, 0.06, 0.28, 0.42, 0.2, 0.18, 0.85);

  // luz del fuego: dentro del hogar y delante del cristal (ilumina suelo y patas)
  const luzFuego = new THREE.PointLight(0xff7a2a, 1.2, 1.4, 2); luzFuego.position.set(0, Y0 + 0.17, 0); estufa.add(luzFuego);
  const luzSuelo = new THREE.PointLight(0xff8a3a, 1.0, 2.4, 2); luzSuelo.position.set(0, Y0 + 0.12, D / 2 + 0.3); estufa.add(luzSuelo);
  const luzLado = new THREE.PointLight(0xff8a3a, 0.4, 1.6, 2); luzLado.position.set(W / 2 + 0.25, Y0 + 0.12, 0); estufa.add(luzLado);
  const luzLado2 = luzLado.clone(); luzLado2.position.x = -W / 2 - 0.25; estufa.add(luzLado2);

  // ---------- cristales: casi transparentes, con el reflejo del estudio y un brillo en diagonal ----------
  const vidrio = new THREE.MeshStandardMaterial({ color: 0x1a1410, metalness: 0.0, roughness: 0.04, transparent: true, opacity: 0.16, envMapIntensity: 2.2, depthWrite: false });
  const brilloTex = lienzo(256, 256, (c, w, h) => {
    c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
    c.save(); c.translate(w * 0.28, h / 2); c.rotate(-0.35);
    let g = c.createLinearGradient(-50, 0, 50, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(-50, -h, 100, h * 2);
    g = c.createLinearGradient(70, 0, 100, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,.3)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(70, -h, 30, h * 2); c.restore();
  });
  const brillo = new THREE.MeshBasicMaterial({ map: brilloTex, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false });
  const cristal = (w, h, x, y, z, ry) => { const g = new THREE.PlaneGeometry(w, h); const a = pon(g, vidrio, x, y, z, ry); a.renderOrder = 4; const b = pon(g, brillo, x, y, z, ry); b.renderOrder = 5; };
  cristal(VENT.w + 0.01, VENT.h + 0.01, -0.022, VENT.cy, D / 2 + 0.0, 0);
  cristal(LAT.w + 0.01, LAT.h + 0.01, W / 2 - 0.004, LAT.cy, 0, Math.PI / 2);
  cristal(LAT.w + 0.01, LAT.h + 0.01, -W / 2 + 0.004, LAT.cy, 0, -Math.PI / 2);

  // halo cálido delante del cristal (lo que hace la cámara con el fuego)
  const haloTex = lienzo(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(255,140,50,.55)'); g.addColorStop(0.4, 'rgba(255,100,30,.18)'); g.addColorStop(1, 'rgba(255,80,20,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  const haloMat = new THREE.MeshBasicMaterial({ map: haloTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.5 });
  const halo = pon(new THREE.PlaneGeometry(0.9, 0.6), haloMat, -0.02, VENT.cy - 0.03, D / 2 + 0.03); halo.renderOrder = 6;

  // ---------- suelo: sombra de contacto, resplandor del fuego y reflejo ----------
  const sombraTex = lienzo(256, 256, (c, w, h) => { c.filter = 'blur(16px)'; c.fillStyle = 'rgba(0,0,0,.95)'; c.fillRect(40, 52, 176, 152); c.filter = 'blur(5px)'; c.fillStyle = 'rgba(0,0,0,.9)'; [[44, 56], [196, 56], [44, 186], [196, 186]].forEach(([x, y]) => { c.fillRect(x, y, 16, 14); }); });
  const sombra = pon(new THREE.PlaneGeometry(W + 0.32, D + 0.36), new THREE.MeshBasicMaterial({ map: sombraTex, transparent: true, depthWrite: false, opacity: 0.85 }), 0, 0.002, 0);
  sombra.rotation.x = -Math.PI / 2; sombra.renderOrder = 1; sombra.userData.sinReflejo = true;
  const resplTex = lienzo(256, 256, (c, w, h) => { const g = c.createRadialGradient(w / 2, h * 0.22, 4, w / 2, h * 0.32, w * 0.62); g.addColorStop(0, 'rgba(255,130,50,.9)'); g.addColorStop(0.35, 'rgba(230,90,30,.35)'); g.addColorStop(1, 'rgba(160,50,10,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  const resplMat = new THREE.MeshBasicMaterial({ map: resplTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.4 });
  const resplandor = pon(new THREE.PlaneGeometry(1.5, 1.1), resplMat, -0.02, 0.003, D / 2 + 0.5); resplandor.rotation.x = -Math.PI / 2; resplandor.renderOrder = 2; resplandor.userData.sinReflejo = true;

  // reflejo: la misma estufa dada la vuelta bajo un suelo pulido semitransparente que se funde con el fondo
  const reflejo = estufa.clone(); reflejo.scale.y = -1; giro.add(reflejo);
  const fuera = []; reflejo.traverse(o => { if (o.isLight || o.userData.sinReflejo) fuera.push(o); else if (o.renderOrder) o.renderOrder = -1; }); fuera.forEach(o => o.parent.remove(o));
  const sueloTex = lienzo(256, 256, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,.9)'); g.addColorStop(0.8, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }, false);
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), new THREE.MeshLambertMaterial({ color: 0x1a120d, transparent: true, opacity: 0.8, alphaMap: sueloTex, depthWrite: false }));
  suelo.rotation.x = -Math.PI / 2; suelo.position.y = -0.0005; scene.add(suelo); suelo.renderOrder = 0;
  // el suelo lo ilumina también la luz del fuego (va con la estufa, así que se mueve al girar)

  // ---------- tamaño y cámara ----------
  const ALTO_VISTO = 1.18;              // de un poco bajo el suelo hasta el tubo
  function encuadre() {
    const w = canvas.clientWidth || 400, h = canvas.clientHeight || 500;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 500 ? 2 : 1.75));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const vf = THREE.MathUtils.degToRad(camera.fov);
    const necesitaAlto = ALTO_VISTO, necesitaAncho = 1.1;
    const dist = Math.max(necesitaAlto / 2 / Math.tan(vf / 2), necesitaAncho / 2 / (Math.tan(vf / 2) * camera.aspect));
    const mira = new THREE.Vector3(0, 0.44, 0);
    camera.position.set(0, mira.y + dist * 0.2, dist).add(new THREE.Vector3(0, 0, 0));
    camera.lookAt(mira);
    camera.updateProjectionMatrix();
  }
  encuadre();
  new ResizeObserver(() => { encuadre(); empuja(true); }).observe(canvas);

  // ---------- giro: solo, ≈20°/s; se para al tocar y vuelve a los 3 s ----------
  const st = { giro: -0.55, arr: false, toque: -1e9, vel: 0 };
  let px = 0, py = 0, horiz = null;
  canvas.addEventListener('pointerdown', e => { st.arr = true; horiz = e.pointerType === 'mouse' ? true : null; px = e.clientX; py = e.clientY; st.toque = performance.now(); st.vel = 0; canvas.classList.add('arrastra'); caja.classList.add('tocada'); empuja(); });
  addEventListener('pointermove', e => {
    if (!st.arr) return;
    const dx = e.clientX - px, dy = e.clientY - py;
    if (horiz === null && Math.abs(dx) + Math.abs(dy) > 6) horiz = Math.abs(dx) > Math.abs(dy);
    if (horiz) st.giro += dx * 0.011;
    px = e.clientX; py = e.clientY; st.toque = performance.now(); empuja();
  });
  const suelta = () => { if (!st.arr) return; st.arr = false; st.toque = performance.now(); canvas.classList.remove('arrastra'); empuja(); };
  addEventListener('pointerup', suelta); addEventListener('pointercancel', suelta);
  canvas.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { st.giro += e.key === 'ArrowLeft' ? -0.3 : 0.3; st.toque = performance.now(); empuja(); } });
  canvas.tabIndex = 0;

  let visible = true, andando = false, ult = performance.now(), listo = false, t = 7.3;
  new IntersectionObserver(en => { visible = en[0].isIntersecting; if (visible) empuja(); }, { rootMargin: '60px' }).observe(canvas);
  document.addEventListener('visibilitychange', () => empuja());
  function empuja(forzar) { if (!listo) return; if (!andando) { andando = true; ult = performance.now(); requestAnimationFrame(cuadro); } else if (forzar) pinta(); }

  function pinta() {
    giro.rotation.y = st.giro;
    uT.value = t;
    const fl = 0.82 + 0.1 * Math.sin(t * 9.1) + 0.06 * Math.sin(t * 23.7 + 1.3) + 0.05 * Math.sin(t * 5.3);
    luzFuego.intensity = 1.5 * fl; luzSuelo.intensity = 1.6 * fl; luzLado.intensity = luzLado2.intensity = 0.4 * fl;
    resplMat.opacity = 0.6 * fl; haloMat.opacity = 0.42 * fl; brasasMat.emissiveIntensity = 1.5 + 0.25 * Math.sin(t * 3.1);
    renderer.render(scene, camera);
  }
  function cuadro(now) {
    const dt = Math.min(0.05, (now - ult) / 1000); ult = now;
    const quieta = (now - st.toque) > 3000 && !st.arr;
    if (!reduce) t += dt;
    if (quieta && !reduce) st.giro += dt * 0.349; // 20°/s
    pinta();
    const sigue = visible && !document.hidden && (!reduce || st.arr);
    if (sigue) requestAnimationFrame(cuadro); else andando = false;
  }

  pinta();
  listo = true;
  requestAnimationFrame(() => { caja.classList.add('listo'); empuja(); });
  window.estufa3d = { listo: true, giro: () => giro.rotation.y, poner: a => { st.giro = a; st.toque = performance.now(); empuja(true); }, tiempo: v => { t = v; pinta(); } };
}

if (canvas) {
  try { iniciar(); } catch (e) { console.warn(e); caja.classList.add('sin-3d'); }
}
