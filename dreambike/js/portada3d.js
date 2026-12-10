// Portada 3D: la bici gira sola. Al bajar: 1) se desmonta y cada pieza lleva a su sección de la tienda,
// 2) se ven el motor y la batería, 3) rueda por un camino con baches y trabaja la suspensión, 4) vuelve a girar.
import * as THREE from 'three';
import { RoomEnvironment } from './vendor/addons/environments/RoomEnvironment.js';
import { crearBici, sombraBici } from './bici3d.js';

const raiz = document.documentElement;
const pista = document.getElementById('escena');
const fija = pista && pista.querySelector('.escena__fija');
const canvas = document.getElementById('bici3d');
const capa = document.getElementById('e-capa');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a, b, f) => a + (b - a) * f;
const TAU = Math.PI * 2;
const PASOS = 4;

// piezas que se pueden tocar: [texto, sección, pieza, punto, hacia dónde va el rótulo]
const PIEZAS = [
  ['Sillín y tija', 'comp:sillin', 'sillin', [-1.06, 3.62, 0], 'arr'],
  ['Manillar y puños', 'comp:manillar', 'manillar', [1.14, 3.6, 0], 'arr'],
  ['Suspensión', 'comp:suspension', 'amort', [-0.25, 2.5, 0], 'arr'],
  ['Cuadro', 'comp:cuadro', 'cuadro', [0.52, 2.02, 0.13], 'der'],
  ['Motor y batería', 'comp:bateria', 'motor', [-0.5, 0.98, 0], 'aba'],
  ['Pedales y bielas', 'comp:pedales', 'bielaD', [0, 0, 0.2], 'izq'],
  ['Transmisión', 'comp:transmision', 'ruedaT', [0, 0, 0.2], 'arr'],
  ['Frenos', 'comp:frenos', 'frenoD', [0.1, 0.2, -0.15], 'arr'],
  ['Ruedas y cubiertas', 'comp:ruedas', 'ruedaD', [0.55, -1.1, 0], 'aba'],
];
const IR = dest => window.dbTienda && window.dbTienda.irA(dest);

const lista = document.getElementById('e-piezas');
if (lista) lista.innerHTML = PIEZAS.filter(p => p[0] !== 'Cuadro').map(p => `<li><button type="button" data-ir="${p[1]}">${p[0].split(' y ')[0]}</button></li>`).join('');

if (pista && fija && canvas && raiz.classList.contains('con-3d')) {
  iniciar().catch(e => { console.warn(e); raiz.classList.remove('con-3d'); });
}

async function iniciar() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.96;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const sol = new THREE.DirectionalLight('#ffffff', 1.5); sol.position.set(4, 8, 7); scene.add(sol);
  const contra = new THREE.DirectionalLight('#ffffff', 0.9); contra.position.set(-6, 4, -5); scene.add(contra);
  scene.add(new THREE.HemisphereLight('#ffffff', '#c8c4bd', 0.5));

  const bici = await crearBici();
  const pivote = new THREE.Group(); pivote.add(bici.grupo); scene.add(pivote);
  const sb = sombraBici(); pivote.add(sb);
  const camara = new THREE.PerspectiveCamera(28, 1, 0.5, 80);

  // ---------- camino con baches ----------
  const LARGO = 13, NX = 220, PER = 5.2;
  const bache = u => 0.3 * Math.exp(-((u - 1.2) ** 2) / 0.16) + 0.17 * Math.exp(-((u - 3.1) ** 2) / 0.07) + 0.1 * Math.exp(-((u - 4.2) ** 2) / 0.05);
  const alturaSuelo = x => { const u = ((x % PER) + PER) % PER; return bache(u) + bache(u + PER) + bache(u - PER); };
  // corte de terreno: cara de arriba y pared delantera que se desvanece hacia abajo y hacia los lados
  const geoCam = new THREE.BufferGeometry();
  {
    const pos = [], uv = [], col = [], ix = [], filas = [[-0.75, 0, 1, 1], [0.75, 0, 1, 1], [0.75, 0, 0.62, 1], [0.75, -0.5, 0.45, 0]]; // z, y, tono, alfa
    for (const [z, , tono, alfa] of filas) for (let i = 0; i <= NX; i++) { const u = i / NX; pos.push((u - 0.5) * LARGO, 0, z); uv.push(u, (z + 0.75) / 1.5 + (alfa ? 0 : 0.35)); col.push(tono, tono, tono, alfa * sm(0, 0.22, u) * sm(0, 0.22, 1 - u)); }
    for (const f of [0, 2]) for (let i = 0; i < NX; i++) { const a = f * (NX + 1) + i, c = a + NX + 1; ix.push(a, c, a + 1, a + 1, c, c + 1); }
    geoCam.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geoCam.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geoCam.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); geoCam.setIndex(ix);
  }
  const texCam = (() => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#8f7d69'; x.fillRect(0, 0, 512, 128);
    let s = 7; const az = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 1500; i++) { const r = az() * 2.6 + 0.4; x.fillStyle = ['#7a6a57', '#a08e79', '#5f5345', '#b0a08c'][Math.floor(az() * 4)]; x.globalAlpha = 0.55; x.beginPath(); x.ellipse(az() * 512, az() * 128, r * 1.5, r, az() * 3, 0, TAU); x.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.x = 3; t.anisotropy = 4; return t;
  })();
  const matCam = new THREE.MeshStandardMaterial({ map: texCam, roughness: 1, transparent: true, vertexColors: true, side: THREE.DoubleSide, opacity: 0 });
  const camino = new THREE.Mesh(geoCam, matCam); camino.visible = false; camino.renderOrder = -2; pivote.add(camino);
  const pc = geoCam.attributes.position;
  let fase = 0, cuerpo = 0, cabeceo = 0, rod = 0;
  const alturaRueda = x => { let m = -9; for (let i = -5; i <= 5; i++) { const d = i * 0.12; m = Math.max(m, alturaSuelo(x + d + fase) + Math.sqrt(1.29 * 1.29 - d * d) - 1.29); } return m; };

  // ---------- rótulos de las piezas ----------
  const v = new THREE.Vector3();
  const SUELTAS = ['bielaD', 'ruedaT', 'frenoD', 'ruedaD']; // sus puntos ya van en coordenadas de la pieza
  const rotulos = PIEZAS.map(([tx, dest, pieza, pt, pos]) => {
    const d = document.createElement('div'); d.className = 'e-pz ' + pos;
    const b = document.createElement('button'); b.type = 'button'; b.textContent = tx; b.dataset.ir = dest; b.tabIndex = -1; d.appendChild(b); capa.appendChild(d);
    const g = bici.p[pieza], local = new THREE.Vector3(...pt);
    if (!SUELTAS.includes(pieza)) local.sub(g.position);
    return { d, b, g, local };
  });

  // ---------- giro: solo; se para al tocar y vuelve a los 3 s ----------
  const st = { giro: -0.5, arr: false, toque: -1e9, fijo: null };
  let px = 0, x0 = 0, y0 = 0, t0p = 0;
  canvas.addEventListener('pointerdown', e => { st.arr = true; px = x0 = e.clientX; y0 = e.clientY; t0p = performance.now(); st.toque = performance.now(); canvas.classList.add('arrastra'); });
  addEventListener('pointermove', e => { if (!st.arr) return; const d = (e.clientX - px) * 0.009; st.giro += d; if (st.fijo != null) st.fijo += d; px = e.clientX; st.toque = performance.now(); });
  const suelta = () => { if (st.arr) st.toque = performance.now(); st.arr = false; canvas.classList.remove('arrastra'); };
  addEventListener('pointerup', suelta); addEventListener('pointercancel', suelta);

  // tocar una pieza cuando la bici está desmontada
  const rayo = new THREE.Raycaster(), m2 = new THREE.Vector2();
  const piezaEn = e => { const r = canvas.getBoundingClientRect(); m2.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); rayo.setFromCamera(m2, camara); const h = rayo.intersectObject(bici.grupo, true).find(i => i.object.visible && i.object.userData.zona); return h ? h.object.userData.zona : null; };
  let desmontada = false;
  canvas.addEventListener('click', e => { if (!desmontada || Math.hypot(e.clientX - x0, e.clientY - y0) > 8 || performance.now() - t0p > 600) return; const z = piezaEn(e); if (z) IR('comp:' + z); });
  let ultHover = 0;
  canvas.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || st.arr) return; const n = performance.now(); if (n - ultHover < 70) return; ultHover = n; canvas.classList.toggle('sobre', desmontada && !!piezaEn(e)); });

  // ---------- tamaño ----------
  let ancho = 1, alto = 1, movil = false;
  function medir() {
    const cab = document.querySelector('.cab'); if (cab) raiz.style.setProperty('--cab-h', cab.offsetHeight + 'px');
    const r = canvas.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return;
    ancho = Math.round(r.width); alto = Math.round(r.height); movil = innerWidth < 900;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(ancho, alto, false);
    camara.aspect = ancho / alto;
    if (!movil) camara.setViewOffset(ancho, alto, -ancho * 0.16, 0, ancho, alto); else camara.clearViewOffset();
    camara.updateProjectionMatrix();
  }
  addEventListener('resize', medir);

  function avance() {
    if (typeof window.dbT === 'number') return window.dbT; // para las pruebas
    const r = pista.getBoundingClientRect(), tope = parseFloat(getComputedStyle(fija).top) || 0, rec = r.height - fija.offsetHeight;
    return rec <= 0 ? 0 : Math.min(1, Math.max(0, (tope - r.top) / rec)) * PASOS;
  }

  // ---------- textos ----------
  const tarjetas = [...pista.querySelectorAll('.e-paso')], puntos = [...pista.querySelectorAll('.e-prog [data-ir-paso]')];
  let pasoAct = -1;
  function ponerPaso(n) {
    if (n === pasoAct) return; pasoAct = n; pista.dataset.paso = n;
    tarjetas.forEach(t => { const on = +t.dataset.paso === n; t.classList.toggle('activo', on); t.setAttribute('aria-hidden', String(!on)); t.inert = !on; });
    puntos.forEach(p => { const on = +p.dataset.irPaso === n; p.classList.toggle('activo', on); if (on) p.setAttribute('aria-current', 'step'); else p.removeAttribute('aria-current'); });
  }
  pista.querySelectorAll('[data-ir-paso]').forEach(b => b.addEventListener('click', () => {
    const n = +b.dataset.irPaso, r = pista.getBoundingClientRect(), tope = parseFloat(getComputedStyle(fija).top) || 0, rec = r.height - fija.offsetHeight;
    scrollTo({ top: scrollY + r.top - tope + rec * (n / PASOS) + (n ? 2 : 0), behavior: reduce ? 'auto' : 'smooth' });
  }));

  // ---------- bucle ----------
  let visible = true;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { rootMargin: '80px' }).observe(pista);
  medir();
  let kS = avance(), tAnt = performance.now(); const t0 = tAnt;
  const VISTA = [-0.42, -0.42, -0.2, -0.34, -0.42];
  const vistaEn = k => { const i = Math.min(3, Math.floor(k)), f = sm(0.25, 0.85, k - i); return lerp(VISTA[i], VISTA[i + 1], f); };

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - tAnt) / 1000); tAnt = now;
    if (!visible) return;
    const kT = avance();
    kS = reduce ? kT : kS + (kT - kS) * (1 - Math.exp(-dt * 7));
    const k = kS;
    ponerPaso(Math.min(PASOS, Math.floor(kT + 0.45)));

    const e = sm(0.12, 0.88, k) - sm(1.16, 1.72, k);
    const fant = sm(1.62, 2, k) - sm(2.3, 2.66, k);
    const bat = sm(1.75, 2.1, k) - sm(2.28, 2.6, k);
    const susp = sm(2.62, 2.95, k) - sm(3.3, 3.7, k);
    desmontada = k > 0.6 && k < 1.35;

    // giro
    const w = sm(0.1, 0.75, k) - sm(3.4, 3.95, k);
    const parado = st.arr || now - st.toque < 3000;
    if (!parado && !reduce) st.giro += dt * 0.36 * (1 - w);
    if (w > 0.001) { if (st.fijo == null) st.fijo = Math.round((st.giro + 0.42) / TAU) * TAU; } else st.fijo = null;
    const mece = reduce ? 0 : Math.sin((now - t0) / 1000 * 0.45) * 0.1;
    pivote.rotation.y = st.fijo == null ? st.giro : lerp(st.giro, st.fijo + vistaEn(k) + mece, w);

    // camino y suspensión
    let rt = 0, rd = 0;
    camino.visible = susp > 0.01;
    if (susp > 0.01) {
      if (!reduce) { fase += dt * 2.7 * susp; rod += dt * 2.7 * susp / 1.29; }
      for (let i = 0; i <= NX; i++) { const y = alturaSuelo(pc.getX(i) + fase) * susp - 0.005; for (let f = 0; f < 3; f++) pc.setY(f * (NX + 1) + i, y); pc.setY(3 * (NX + 1) + i, y - 0.5); }
      pc.needsUpdate = true; geoCam.computeVertexNormals();
      texCam.offset.x = fase * 3 / LARGO; matCam.opacity = susp;
      const ht = alturaRueda(-2.13) * susp, hd = alturaRueda(2.14) * susp;
      cuerpo += ((ht + hd) * 0.28 - cuerpo) * (1 - Math.exp(-dt * 5)); cabeceo += ((hd - ht) / 4.27 * 0.35 - cabeceo) * (1 - Math.exp(-dt * 5));
      if (reduce) { cuerpo = 0; cabeceo = 0; }
      rt = Math.max(-0.1, Math.min(0.42, ht - cuerpo + cabeceo * 2.13)); rd = Math.max(-0.1, Math.min(0.42, hd - cuerpo - cabeceo * 2.14));
    } else { cuerpo *= Math.exp(-dt * 6); cabeceo *= Math.exp(-dt * 6); }
    bici.grupo.position.y = cuerpo; bici.grupo.rotation.z = cabeceo;

    bici.poner({ e, ex: movil ? 0.8 : 1, fant, bat, rt, rd, rod });
    sb.material.opacity = (1 - e * 0.85) * (1 - fant * 0.6) * (1 - susp);

    // cámara
    const tg = Math.tan(camara.fov * Math.PI / 360) * 2;
    const anchoU = lerp(7.2, movil ? 9.1 : 10, e), altoU = lerp(4.5, 5.6, e);
    let dist = Math.max(anchoU / ((movil ? 0.95 : 0.62) * camara.aspect * tg), altoU / ((movil ? 0.9 : 0.84) * tg));
    dist *= lerp(1, movil ? 0.86 : 0.93, fant);
    const ty = lerp(lerp(1.68, 1.86, e), 1.55, fant), tx = movil ? 0 : lerp(0, -0.1, fant);
    const el = lerp(0.12, 0.16, e);
    camara.position.set(tx, ty + Math.sin(el) * dist, Math.cos(el) * dist); camara.lookAt(tx, ty, 0);
    renderer.render(scene, camara);

    // rótulos
    const op = sm(0.7, 0.95, k) * (1 - sm(1.12, 1.3, k));
    for (const r of rotulos) {
      const on = op > 0.02;
      r.d.style.visibility = on ? 'visible' : 'hidden'; r.d.style.opacity = op.toFixed(3);
      r.b.style.pointerEvents = op > 0.5 ? 'auto' : 'none'; r.b.tabIndex = op > 0.5 && !movil ? 0 : -1;
      if (!on) continue;
      v.copy(r.local); r.g.localToWorld(v); v.project(camara);
      r.d.style.transform = `translate(${((v.x * 0.5 + 0.5) * ancho).toFixed(1)}px,${((-v.y * 0.5 + 0.5) * alto).toFixed(1)}px)`;
    }
    if (!raiz.classList.contains('listo-3d')) raiz.classList.add('listo-3d');
  }
  requestAnimationFrame(frame);
  window.dbPortada = { bici, renderer, camara };
}
