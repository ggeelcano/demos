// La pieza de espuma en 3D: cambia con las medidas, la forma y la firmeza del formulario, con sus cotas.
// Gira sola a unos 20°/s, se para al tocarla y vuelve a girar a los 3 s. Sin WebGL se ve la foto de las planchas.
import * as THREE from './vendor/three.module.min.js';

const caja = document.querySelector('[data-visor]');
const canvas = caja && caja.querySelector('canvas');
const svg = caja && caja.querySelector('.cotas');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

let semilla = 11;
const azar = () => ((semilla = (semilla * 16807) % 2147483647) - 1) / 2147483646;

// tesela de poro abierto que empalma por los bordes; en gris, para teñirla con el color de cada espuma
const T = 384;
function tesela(relieve) {
  const c = document.createElement('canvas'); c.width = c.height = T;
  const g = c.getContext('2d', { willReadFrequently: true });
  semilla = 11; g.fillStyle = relieve ? '#9a9a9a' : '#f4f4f4'; g.fillRect(0, 0, T, T);
  for (let i = 0; i < 21000; i++) {
    const x = azar() * T, y = azar() * T, r = azar() ** 3 * 2.3 + .45, v = azar(), rx = r * (.75 + azar() * .6), giro = azar() * 3;
    g.fillStyle = relieve ? (v < .62 ? 'rgba(40,40,40,.4)' : 'rgba(255,255,255,.4)') : (v < .56 ? `rgba(120,96,96,${.07 + azar() * .2})` : 'rgba(255,255,255,.62)');
    for (const dx of [-T, 0, T]) for (const dy of [-T, 0, T]) {
      const a = x + dx, b = y + dy; if (a < -6 || b < -6 || a > T + 6 || b > T + 6) continue;
      g.beginPath(); g.ellipse(a, b, rx, r, giro, 0, 7); g.fill();
    }
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (!relieve) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// contorno en planta (cm), con la esquina cortada a un tercio del lado corto
function contorno(forma, l, a, m) {
  const s = new THREE.Shape(), x = l / 2 - m, y = a / 2 - m;
  if (forma === 'redonda') { s.absarc(0, 0, x, 0, Math.PI * 2); return s; }
  if (forma === 'esquina') { const k = Math.min(l, a) * .34; s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y - k); s.lineTo(x - k, y); s.lineTo(-x, y); }
  else { s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x, y); }
  s.closePath(); return s;
}

const COLOR = { '': 0xffa27e, blanda: 0xf77fa6, media: 0xe6ea3a, firme: 0x2b7f73 };

function iniciar() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(26, 1, 1, 5000);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb9b2aa, 2.1));
  const sol = new THREE.DirectionalLight(0xfff6ea, 1.9); sol.position.set(-2, 4, 2.4); scene.add(sol);
  const contra = new THREE.DirectionalLight(0xe6efff, .35); contra.position.set(3, 1, -2); scene.add(contra);

  const color = tesela(false), poro = tesela(true), NIT = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  color.anisotropy = poro.anisotropy = NIT;
  const mat = new THREE.MeshStandardMaterial({ map: color, bumpMap: poro, bumpScale: .8, roughness: 1, metalness: 0, color: COLOR[''] });
  const grupo = new THREE.Group(); scene.add(grupo);
  const pieza = new THREE.Mesh(new THREE.BufferGeometry(), mat); grupo.add(pieza);

  // sombra de contacto, dibujada con el mismo contorno
  const cs = document.createElement('canvas'); cs.width = cs.height = 256; const gs = cs.getContext('2d', { willReadFrequently: true });
  const texS = new THREE.CanvasTexture(cs);
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: texS, transparent: true, depthWrite: false }));
  sombra.rotation.x = -Math.PI / 2; sombra.renderOrder = -1; grupo.add(sombra);

  const meta = { forma: 'rectangular', largo: 120, ancho: 80, grosor: 12, firmeza: '' }, ver = { largo: 120, ancho: 80, grosor: 12 };
  const tinte = new THREE.Color(COLOR['']);
  let forma = '';

  function construir() {
    const l = ver.largo, a = meta.forma === 'redonda' ? l : ver.ancho, h = ver.grosor, b = Math.min(.5, h * .12);
    const geo = new THREE.ExtrudeGeometry(contorno(meta.forma, l, a, b), { depth: h - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 48 });
    geo.rotateX(-Math.PI / 2); geo.translate(0, b, 0);
    pieza.geometry.dispose(); pieza.geometry = geo;
    // el poro, a escala de la pieza para que se vea tanto en un cojín como en un colchón
    const paso = Math.min(46, Math.max(11, Math.max(l, a) * .24)); color.repeat.set(1 / paso, 1 / paso); poro.repeat.copy(color.repeat);
    const lado = Math.max(l, a) * 1.5, k = 256 / lado;
    gs.clearRect(0, 0, 256, 256); gs.save(); gs.shadowColor = 'rgba(48,36,22,.62)'; gs.shadowBlur = 15; gs.shadowOffsetX = 1000; gs.fillStyle = '#000'; gs.translate(128 - 1000, 128); gs.beginPath();
    contorno(meta.forma, l, a, 0).getPoints(24).forEach((p, i) => i ? gs.lineTo(p.x * k, -p.y * k) : gs.moveTo(p.x * k, -p.y * k)); gs.closePath(); gs.fill(); gs.restore();
    texS.needsUpdate = true; sombra.scale.set(lado, lado, 1); sombra.position.y = .02;
    forma = meta.forma;
  }

  // ---------- cotas: líneas y números en SVG sobre el lienzo ----------
  const NS = 'http://www.w3.org/2000/svg';
  const cota = () => { const g = document.createElementNS(NS, 'g'), ls = [0, 1, 2].map(() => g.appendChild(document.createElementNS(NS, 'line'))), t = g.appendChild(document.createElementNS(NS, 'text')); svg.append(g); return { g, ls, t }; };
  const C = { largo: cota(), ancho: cota(), grosor: cota() };
  let An = 1, Al = 1;
  const v3 = new THREE.Vector3(), cam = new THREE.Vector3();
  const pant = (x, y, z) => { v3.set(x, y, z).applyMatrix4(grupo.matrixWorld).project(camera); return [(v3.x + 1) / 2 * An, (1 - v3.y) / 2 * Al]; };
  function ponCota(c, p, q, txt, fuera, op) {
    const dx = q[0] - p[0], dy = q[1] - p[1], n = Math.hypot(dx, dy) || 1, ux = -dy / n * 6, uy = dx / n * 6;
    const L = (e, a, b) => { e.setAttribute('x1', a[0]); e.setAttribute('y1', a[1]); e.setAttribute('x2', b[0]); e.setAttribute('y2', b[1]); };
    L(c.ls[0], p, q); L(c.ls[1], [p[0] - ux, p[1] - uy], [p[0] + ux, p[1] + uy]); L(c.ls[2], [q[0] - ux, q[1] - uy], [q[0] + ux, q[1] + uy]);
    const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
    if (!fuera) { const o = pant(0, 0, 0), ex = mx - o[0], ey = my - o[1], m = Math.hypot(ex, ey) || 1; fuera = [ex / m * 36, ey / m * 22]; } // hacia fuera de la pieza
    c.t.setAttribute('x', Math.min(An - 34, Math.max(30, mx + fuera[0]))); c.t.setAttribute('y', Math.min(Al - 40, my + fuera[1])); c.t.textContent = txt; c.g.style.opacity = op;
  }
  const cm = v => `${String(Math.round(v * 10) / 10).replace('.', ',')} cm`;
  function cotas() {
    const l = ver.largo, a = meta.forma === 'redonda' ? l : ver.ancho, h = ver.grosor, d = Math.max(l, a) * .06;
    cam.copy(camera.position); grupo.worldToLocal(cam);
    const sz = cam.z >= 0 ? 1 : -1, sx = cam.x >= 0 ? 1 : -1, r = Math.hypot(cam.x, cam.z) || 1;
    const vis = k => Math.min(1, Math.max(0, (Math.abs(k) / r - .16) / .16));
    const z = sz * (a / 2 + d), x = sx * (l / 2 + d);
    if (meta.forma === 'redonda') { // el diámetro, siempre de frente a quien mira
      const ux = cam.x / r, uz = cam.z / r, R = l / 2, D = R + d;
      ponCota(C.largo, pant(ux * D + uz * R, 0, uz * D - ux * R), pant(ux * D - uz * R, 0, uz * D + ux * R), cm(meta.largo), [0, 22], 1);
    } else ponCota(C.largo, pant(-l / 2, 0, z), pant(l / 2, 0, z), cm(meta.largo), null, vis(cam.z));
    ponCota(C.ancho, pant(x, 0, -a / 2), pant(x, 0, a / 2), cm(meta.ancho), null, meta.forma === 'redonda' ? 0 : vis(cam.x));
    // el grosor, en la esquina que quede más a la izquierda y a la vista
    let mejor = null;
    const pts = meta.forma === 'redonda' ? [0] : [[1, 1], [1, -1], [-1, 1], [-1, -1]];
    if (meta.forma === 'redonda') { const ang = Math.atan2(cam.z, cam.x) + Math.PI / 2, R = l / 2 + d * .6; mejor = { p: pant(Math.cos(ang) * R, 0, Math.sin(ang) * R), q: pant(Math.cos(ang) * R, h, Math.sin(ang) * R) }; }
    else for (const [i, j] of pts) { const X = i * (l / 2 + d * .55), Z = j * (a / 2 + d * .55), p = pant(X, 0, Z); if (!mejor || p[0] < mejor.p[0]) mejor = { p, q: pant(X, h, Z) }; }
    ponCota(C.grosor, mejor.p, mejor.q, cm(meta.grosor), [-44, 0], 1);
  }

  // ---------- cámara: la pieza entera cabe gire como gire ----------
  function encuadrar() {
    const l = ver.largo, a = meta.forma === 'redonda' ? l : ver.ancho, radio = Math.hypot(l, a) / 2 * 1.04 + ver.grosor * .2;
    const fv = THREE.MathUtils.degToRad(camera.fov), fh = 2 * Math.atan(Math.tan(fv / 2) * camera.aspect), margen = Math.max(.66, 1 - 130 / An);
    const dist = Math.max(radio * .8 / Math.tan(fv / 2), radio / margen / Math.tan(fh / 2)) + radio * .06, alt = .5;
    camera.position.set(0, dist * Math.sin(alt) + ver.grosor / 2, dist * Math.cos(alt)); camera.lookAt(0, ver.grosor / 2 - radio * .04, 0); camera.updateMatrixWorld();
  }
  function medir() {
    const r = canvas.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return;
    An = r.width; Al = r.height; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(Math.round(An), Math.round(Al), false);
    svg.setAttribute('viewBox', `0 0 ${An} ${Al}`); camera.aspect = An / Al; camera.updateProjectionMatrix(); empuja();
  }

  // ---------- arrastre ----------
  const st = { giro: -.62, arr: false, toque: -1e9 }; let px = 0;
  canvas.addEventListener('pointerdown', e => { st.arr = true; px = e.clientX; st.toque = performance.now(); canvas.classList.add('arrastra'); empuja(); });
  addEventListener('pointermove', e => { if (!st.arr) return; st.giro += (e.clientX - px) * .011; px = e.clientX; st.toque = performance.now(); empuja(); });
  const suelta = () => { if (st.arr) st.toque = performance.now(); st.arr = false; canvas.classList.remove('arrastra'); empuja(); };
  addEventListener('pointerup', suelta); addEventListener('pointercancel', suelta);

  // ---------- bucle: solo pinta si se ve y si algo se mueve ----------
  let visible = true, andando = false, ult = 0, listo = false;
  function empuja() { if (listo && !andando) { andando = true; ult = performance.now(); requestAnimationFrame(cuadro); } }
  function cuadro(ahora) {
    const dt = Math.min(.1, Math.max(0, (ahora - ult) / 1000)); ult = ahora;
    const quieto = ahora - st.toque > 3000 && !st.arr; if (quieto && !reduce) st.giro += dt * .35;
    let mueve = false; const k = reduce ? 1 : 1 - Math.exp(-dt * 11);
    for (const c of ['largo', 'ancho', 'grosor']) { const d = meta[c] - ver[c]; if (Math.abs(d) > .02) { ver[c] += d * k; mueve = true; } else if (d) { ver[c] = meta[c]; mueve = true; } }
    if (mueve || forma !== meta.forma) construir();
    mat.color.lerp(tinte, k); if (Math.abs(mat.color.r - tinte.r) + Math.abs(mat.color.g - tinte.g) + Math.abs(mat.color.b - tinte.b) > .004) mueve = true;
    grupo.rotation.y = st.giro; grupo.updateMatrixWorld(true); encuadrar(); renderer.render(scene, camera); cotas();
    if (visible && !document.hidden && (!reduce || st.arr || mueve)) requestAnimationFrame(cuadro); else andando = false;
  }
  addEventListener('espuma', e => { Object.assign(meta, e.detail); if (meta.forma === 'redonda') meta.ancho = meta.largo; tinte.set(COLOR[meta.firmeza]); empuja(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) empuja(); });

  const arrancar = async () => {
    if (window.__espuma) { Object.assign(meta, window.__espuma); Object.assign(ver, { largo: meta.largo, ancho: meta.ancho, grosor: meta.grosor }); tinte.set(COLOR[meta.firmeza]); }
    construir(); medir(); try { await renderer.compileAsync(scene, camera); } catch { /* no todos lo tienen */ }
    new ResizeObserver(medir).observe(canvas);
    new IntersectionObserver(en => { visible = en[0].isIntersecting; if (visible) empuja(); }, { rootMargin: '80px' }).observe(canvas);
    listo = true; caja.classList.add('listo'); empuja();
    window.espuma3d = { giro: () => st.giro, poner: a => { st.giro = a; st.toque = performance.now(); empuja(); }, medidas: () => ({ ...ver }) };
  };
  arrancar();
}

if (canvas) { try { iniciar(); } catch (e) { console.warn(e); caja.classList.add('sin-3d'); } }
