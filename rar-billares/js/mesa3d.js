// La mesa M3 Superpower en 3D, copiada de sus fotos de producto. Cambia de paño con los colores de su carta Simonis 860,
// y se puede jugar: tocas el paño y la blanca sale hacia ahí. Gira sola; al tocarla se para y sigue a los 3 segundos.
// Se maneja desde js/portada.js con window.__mesa. Medidas en metros; y = 0 es el paño.
import * as THREE from './vendor/three.module.min.js';

const caja = document.querySelector('.mesa3d'), canvas = caja && caja.querySelector('canvas');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, lim = (v, a, b) => Math.min(b, Math.max(a, v)), suave = t => t * t * (3 - 2 * t);
const HX = 1.27, HZ = .635, CW = .05, RW = .105, OX = HX + CW + RW, OZ = HZ + CW + RW, SUELO = -.78, RB = .0286, ALTO = .04;

function lienzo(w, h, pintar, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; pintar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
// azar con semilla, para que la madera y las bolas salgan siempre igual
const azar = s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };

// el estudio que se refleja: una lámpara perimetral encima de la mesa (como la que venden) y dos ventanas de luz
function estudio() {
  const e = new THREE.Scene(), g = new THREE.BoxGeometry();
  const pon = (v, x, y, z, sx, sy, sz, ry = 0) => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial()); m.material.color.setScalar(v); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.y = ry; e.add(m); };
  const sala = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.BackSide })); sala.material.color.setScalar(.42); sala.scale.set(16, 9, 16); sala.position.y = 3; e.add(sala);
  pon(.5, 0, -1.4, 0, 16, .1, 16);
  pon(30, 0, 2.3, 1.05, 3.6, .1, .22); pon(30, 0, 2.3, -1.05, 3.6, .1, .22); pon(30, 1.8, 2.3, 0, .22, .1, 2.1); pon(30, -1.8, 2.3, 0, .22, .1, 2.1);
  pon(2.2, 0, 7, 0, 7, .1, 7);
  for (let k = 0; k < 4; k++) { // en cada pared, una ventana alta de luz, otra baja más suave y dos franjas negras
    const a = k * Math.PI / 2, X = Math.sin(a) * 7.6, Z = Math.cos(a) * 7.6, sx = k % 2 ? .1 : 1, sz = k % 2 ? 1 : .1, lado = (v, d, y, an, al) => pon(v, X + (k % 2 ? 0 : d), y, Z + (k % 2 ? d : 0), sx === 1 ? an : .1, al, sz === 1 ? an : .1);
    lado(7, -2.6, 3.1, 3.4, 2.2); lado(4.4, 3.4, 2.5, 2.2, 3); lado(.03, .2, 2.4, 1.3, 5); lado(.03, 5.6, 2.4, 1.2, 5); lado(1.5, 0, .1, 13, .7);
  }
  return e;
}

// ---------- piezas ----------
const redondo = (hx, hz, r, n = 12) => { const l = []; for (const [cx, cz, a0] of [[hx - r, hz - r, 0], [-hx + r, hz - r, 1], [-hx + r, -hz + r, 2], [hx - r, -hz + r, 3]]) for (let i = 0; i <= n; i++) { const a = (a0 + i / n) * Math.PI / 2; l.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); } return l; };
// pared que une varios contornos, uno por altura
function pared(anillos, uvLargo = 1) {
  const pos = [], uv = [], ix = [], n = anillos[0].p.length; let L = 0;
  for (const { p, y } of anillos) { L = 0; for (let i = 0; i <= n; i++) { const q = p[i % n]; if (i) L += Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]); pos.push(q[0], y, q[1]); uv.push(L * uvLargo, y * uvLargo); } }
  for (let a = 0; a < anillos.length - 1; a++) for (let i = 0; i < n; i++) { const b = a * (n + 1) + i, c = b + n + 1; ix.push(b, b + 1, c, b + 1, c + 1, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
// losa: contorno en planta con espesor y canto matado
function losa(pts, y0, y1, bisel = .003, hueco) {
  const s = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z))); if (hueco) s.holes.push(new THREE.Path(hueco.map(([x, z]) => new THREE.Vector2(x, -z))));
  const g = new THREE.ExtrudeGeometry(s, { depth: y1 - y0 - 2 * bisel, bevelEnabled: bisel > 0, bevelSize: bisel, bevelThickness: bisel, bevelOffset: -bisel, bevelSegments: 3, curveSegments: 16 });
  g.rotateX(-Math.PI / 2); g.translate(0, y0 + bisel, 0); return g;
}
const arco = (cx, cz, r, a0, a1, n = 26) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; });
// prisma entre dos rectángulos (las patas)
function prisma(a, b) {
  const v = ([cx, cz, w, d, y]) => [[cx - w / 2, y, cz - d / 2], [cx + w / 2, y, cz - d / 2], [cx + w / 2, y, cz + d / 2], [cx - w / 2, y, cz + d / 2]], A = v(a), B = v(b), pos = [], uv = [];
  const cara = (p, q, r, s) => { for (const t of [p, q, r, p, r, s]) { pos.push(...t); uv.push((t[0] + t[2]) * 1.2, t[1] * 1.2); } };
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; cara(A[i], A[j], B[j], B[i]); } cara(A[3], A[2], A[1], A[0]); cara(B[0], B[1], B[2], B[3]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
}
const PC = .028, PR = .06, SR = .055, SC = .06; // troneras: centro y radio (esquina y centro)
const esquinas = [[1, 1], [-1, 1], [-1, -1], [1, -1]];

// bandas: [punta, punta] de la nariz y del fondo, a lo largo de cada lado
const BOCA = .081, ATRAS = .029, BL = .0635, BLA = .0545;
const BANDAS = [];
for (const s of [1, -1]) { for (const m of [1, -1]) BANDAS.push({ eje: 'x', lado: s, n: [m * BL, m * (HX - BOCA)], f: [m * BLA, m * (HX - ATRAS)] }); BANDAS.push({ eje: 'z', lado: s, n: [-(HZ - BOCA), HZ - BOCA], f: [-(HZ - ATRAS), HZ - ATRAS] }); }
const PERFIL = [[CW, .0385], [.012, .0392], [.004, .0382], [.0008, .0362], [0, .0342], [.0012, .0318], [.0045, .0295], [.024, 0]];
function banda(b) {
  const pos = [], uv = [], ix = [], P = (d, y, k) => { const t = d / CW, s = b.n[k] + (b.f[k] - b.n[k]) * t, o = (b.eje === 'x' ? HZ : HX) + d; return b.eje === 'x' ? [s, y, o * b.lado] : [o * b.lado, y, s]; };
  const dobla = (b.eje === 'x' ? 1 : -1) * b.lado * Math.sign(b.n[1] - b.n[0]) < 0;
  PERFIL.forEach(([d, y]) => { for (const k of [0, 1]) { const q = P(d, y, k); pos.push(...q); uv.push(q[0], q[2] + y); } });
  for (let i = 0; i < PERFIL.length - 1; i++) { const a = i * 2; dobla ? ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3) : ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  for (const k of [0, 1]) { const b0 = pos.length / 3; PERFIL.forEach(([d, y]) => { const q = P(d, y, k); pos.push(...q); uv.push(q[0], q[2] + y); }); const q = P(CW, 0, k); pos.push(...q); uv.push(q[0], q[2]); for (let i = 1; i < PERFIL.length; i++) (k === 0) !== dobla ? ix.push(b0, b0 + i, b0 + i + 1) : ix.push(b0, b0 + i + 1, b0 + i); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}

// ---------- bolas ----------
const COL = ['', '#f3b50a', '#17399b', '#cf1f28', '#4a2a80', '#ef6a18', '#0d6a3a', '#7c1b28', '#0d0d0f'];
function pielBola(n) {
  return lienzo(512, 256, (c, w, h) => {
    const crema = '#f4ecd8';
    if (!n) { c.fillStyle = crema; c.fillRect(0, 0, w, h); c.fillStyle = '#d3202a'; for (const x of [0, .25, .5, .75, 1]) { c.beginPath(); c.arc(x * w, h / 2, 11, 0, 7); c.fill(); } c.fillRect(0, 0, w, 8); c.fillRect(0, h - 8, w, 8); return; }
    const k = n > 8 ? n - 8 : n; c.fillStyle = n > 8 ? crema : COL[k]; c.fillRect(0, 0, w, h); if (n > 8) { c.fillStyle = COL[k]; c.fillRect(0, h * .235, w, h * .53); }
    for (const x of [.25, .75]) { c.fillStyle = '#fbf7ec'; c.beginPath(); c.arc(x * w, h / 2, 37, 0, 7); c.fill(); c.fillStyle = '#111'; c.font = `700 ${n > 9 ? 40 : 48}px Arial, Helvetica, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, x * w, h / 2 + 3); if (n === 6 || n === 9) c.fillRect(x * w - 12, h / 2 + 22, 24, 4); }
  });
}

function arranca() {
  let R; try { R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { caja.classList.add('sin3d'); return; }
  let dpr = Math.min(devicePixelRatio || 1, 2); R.setPixelRatio(dpr); R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = true;
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(27, 1, .5, 30), pm = new THREE.PMREMGenerator(R); S.environment = pm.fromScene(estudio(), .012).texture; S.environmentIntensity = .5; pm.dispose();
  const sol = new THREE.DirectionalLight(0xfffaf2, 1.5); sol.position.set(.55, 4, .7); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -1.75, right: 1.75, top: 1.3, bottom: -1.3, near: 1, far: 6 }); sol.shadow.radius = 5; sol.shadow.bias = -.0004; sol.shadow.normalBias = .004; S.add(sol);

  // materiales. La madera gris es la del acabado gris de la M3: veta fina a lo largo
  const veta = lienzo(1024, 512, (c, w, h) => { const r = azar(77); c.fillStyle = '#66605b'; c.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const y = r() * h, l = 60 + r() * 420, x = r() * w - 100, o = r() > .5; c.strokeStyle = o ? `rgba(38,33,30,${.05 + r() * .2})` : `rgba(170,160,152,${.04 + r() * .14})`; c.lineWidth = .6 + r() * 1.7; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y + (r() - .5) * 3, x + l, y); c.stroke(); } });
  veta.wrapS = veta.wrapT = THREE.RepeatWrapping;
  const M = {
    cuerpo: new THREE.MeshPhysicalMaterial({ color: '#17181a', roughness: .42, clearcoat: .5, clearcoatRoughness: .22, envMapIntensity: 1.9 }),
    riel: new THREE.MeshPhysicalMaterial({ color: '#131416', roughness: .3, clearcoat: .8, clearcoatRoughness: .1, envMapIntensity: 1.5 }),
    cromo: new THREE.MeshStandardMaterial({ color: '#e6e7e8', metalness: 1, roughness: .16, envMapIntensity: 2.3 }), alu: new THREE.MeshStandardMaterial({ color: '#d9dbdc', metalness: 1, roughness: .28, envMapIntensity: 2.1 }),
    goma: new THREE.MeshStandardMaterial({ color: '#111213', roughness: .72, side: THREE.DoubleSide }), hondo: new THREE.MeshBasicMaterial({ color: '#050506' }), nacar: new THREE.MeshStandardMaterial({ color: '#f1efe8', roughness: .3 }),
  };
  // el paño: tejido fino y dos colores con una línea que avanza de un extremo al otro
  const trama = lienzo(128, 128, (c, w, h) => { const d = c.createImageData(w, h), r = azar(9); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = 232 + ((x + y) % 4 < 2 ? 12 : -8) + (r() - .5) * 26, i = (y * w + x) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } c.putImageData(d, 0, 0); }, false);
  trama.wrapS = trama.wrapT = THREE.RepeatWrapping; trama.repeat.set(26, 26);
  const U = { cA: { value: new THREE.Color('#0569a4') }, cB: { value: new THREE.Color('#0569a4') }, corte: { value: -9 } };
  M.pano = new THREE.MeshStandardMaterial({ color: '#fff', roughness: .96, map: trama });
  M.pano.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; uniform vec3 cA, cB; uniform float corte;')
      .replace('#include <map_fragment>', '#include <map_fragment>\nfloat q = step(corte, vP.x); diffuseColor.rgb *= mix(cB, cA, q); float lam = length(vec2(max(0., abs(vP.x) - .55) / .95, max(0., abs(vP.z) - .15) / .75)); diffuseColor.rgb *= .62 - .22 * smoothstep(0., 1., lam); float na = min(1.27 - abs(vP.x), .635 - abs(vP.z)); if (vP.y < .004) diffuseColor.rgb *= mix(.5, 1., smoothstep(-.012, .05, na)); else diffuseColor.rgb *= vP.y > .0365 ? 1.2 : .8;')
      // pelusilla: el paño se aclara un poco al mirarlo de lado
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat bo = pow(1. - abs(dot(normalize(vViewPosition), normal)), 3.); totalEmissiveRadiance += diffuseColor.rgb * bo * .22;');
  };

  const mesa = new THREE.Group(); S.add(mesa);
  const pon = (g, m, sombra = true) => { const o = new THREE.Mesh(g, m); o.castShadow = sombra; o.receiveShadow = true; mesa.add(o); return o; };
  // paño y bandas
  const tela = new THREE.PlaneGeometry(2 * (HX + CW), 2 * (HZ + CW)); tela.rotateX(-Math.PI / 2); { const p = tela.attributes.position, u = tela.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i), p.getZ(i)); }
  const plano = pon(tela, M.pano, false); { const b = new THREE.PlaneGeometry(2 * OX - .1, 2 * OZ - .1); b.rotateX(-Math.PI / 2); b.translate(0, -.004, 0); pon(b, M.hondo, false); } BANDAS.forEach(b => pon(banda(b), M.pano));
  // barandas
  const g0 = .0012;
  for (const s of [1, -1]) {
    for (const m of [1, -1]) pon(losa([[m * (.078 + g0), s * (HZ + CW)], [m * (HX - .07 - g0), s * (HZ + CW)], [m * (HX - .07 - g0), s * (OZ - .002)], [m * (.078 + g0), s * (OZ - .002)]], .008, ALTO), M.riel);
    pon(losa([[s * (HX + CW), -(HZ - .07 - g0)], [s * (OX - .002), -(HZ - .07 - g0)], [s * (OX - .002), HZ - .07 - g0], [s * (HX + CW), HZ - .07 - g0]], .008, ALTO), M.riel);
  }
  // cantoneras cromadas, con el hueco de la tronera
  const RE = .085;
  for (const [sx, sz] of esquinas) {
    const loc = ([x, z]) => [sx * (HX + x), sz * (HZ + z)], a = Math.atan2(-.0278 - PC, CW - PC), W = CW + RW;
    pon(losa([[CW, -.07], ...arco(PC, PC, PR, a, Math.PI / 2 - a), [-.07, CW], [-.07, W], ...arco(W - RE, W - RE, RE, Math.PI / 2, 0, 14), [W, -.07]].map(loc), .006, ALTO + .0016, .0035), M.cromo);
    const cx = sx * (HX + PC), cz = sz * (HZ + PC), dir = Math.atan2(sx, sz), ab = 1.98;
    const w = new THREE.CylinderGeometry(PR - .001, PR - .012, .15, 40, 1, true, dir - ab, ab * 2); w.translate(cx, ALTO - .076, cz); pon(w, M.goma, false);
    const t = new THREE.TorusGeometry(PR - .002, .0055, 10, 40, ab * 2); t.rotateX(Math.PI / 2); t.rotateY(dir - ab - Math.PI / 2 + Math.PI * 0 + 2 * ab); t.translate(cx, ALTO + .001, cz); pon(t, M.goma, false);
    const d = new THREE.CircleGeometry(PR - .002, 40); d.rotateX(-Math.PI / 2); d.translate(cx, .0011, cz); pon(d, M.hondo, false);
  }
  for (const s of [1, -1]) {
    const a = Math.asin((CW - SC) / SR), pts = [[.078, CW], ...arco(0, SC, SR, a, Math.PI - a), [-.078, CW], [-.078, CW + RW], [.078, CW + RW]].map(([x, z]) => [x, s * (HZ + z)]);
    pon(losa(pts, .006, ALTO + .0016, .0035), M.cromo);
    const cz = s * (HZ + SC), dir = s > 0 ? 0 : Math.PI, ab = 1.75, w = new THREE.CylinderGeometry(SR - .001, SR - .01, .15, 36, 1, true, dir - ab, ab * 2); w.translate(0, ALTO - .076, cz); pon(w, M.goma, false);
    const t = new THREE.TorusGeometry(SR - .002, .005, 10, 36, ab * 2); t.rotateX(Math.PI / 2); t.rotateY(dir - ab - Math.PI / 2 + 2 * ab); t.translate(0, ALTO + .001, cz); pon(t, M.goma, false);
    const d = new THREE.CircleGeometry(SR - .002, 36); d.rotateX(-Math.PI / 2); d.translate(0, .0011, cz); pon(d, M.hondo, false);
  }
  // puntos de nácar en las barandas
  const pt = new THREE.CylinderGeometry(.0062, .0062, .001, 20), nac = new THREE.InstancedMesh(pt, M.nacar, 18), mt = new THREE.Matrix4(); let ni = 0;
  for (const s of [1, -1]) { for (const k of [1, 2, 3]) for (const m of [1, -1]) nac.setMatrixAt(ni++, mt.makeTranslation(m * k * HX / 4, ALTO + .0004, s * (HZ + CW + RW * .52))); for (const k of [-1, 0, 1]) nac.setMatrixAt(ni++, mt.makeTranslation(s * (HX + CW + RW * .52), ALTO + .0004, k * HZ / 2)); } mesa.add(nac);
  // perfil de aluminio, faldón, viga y patas
  const an = (o, r, y) => ({ p: redondo(OX + o, OZ + o, r), y });
  pon(pared([an(.0005, .087, .036), an(.004, .09, .034), an(.004, .09, .018), an(.0005, .087, .016)]), M.alu);
  const faldon = pon(pared([an(-.001, .086, .017), an(-.001, .086, -.02), an(-.006, .084, -.1), an(-.016, .08, -.166), an(-.022, .077, -.17)], 1.1), M.cuerpo);
  const fondo = losa(redondo(OX - .024, OZ - .024, .075), -.17, -.15, 0); pon(fondo, M.cuerpo);
  const patas = [], pies = [];
  for (const [sx, sz] of esquinas) { patas.push(pon(prisma([sx * .87, sz * .535, .3, .2, -.165], [sx * 1.105, sz * .56, .125, .12, SUELO + .075]), M.cuerpo)); pies.push(pon(prisma([sx * 1.108, sz * .56, .134, .128, SUELO + .075], [sx * 1.122, sz * .56, .128, .122, SUELO]), M.cromo)); }
  for (const s of [1, -1]) { const v = new THREE.BoxGeometry(1.75, .125, .035); v.translate(0, -.285, s * .5); pon(v, M.cuerpo); const l = new THREE.BoxGeometry(1.78, .012, .039); l.translate(0, -.349, s * .5); pon(l, M.alu); }

  const rot = lienzo(512, 96, (x, w, h) => { x.fillStyle = '#e9ebec'; x.font = 'italic 800 58px Arial, Helvetica, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('SUPER POWER', w / 2, h / 2, w - 24); });
  for (const s of [1, -1]) { const g = new THREE.PlaneGeometry(.36, .0675); if (s < 0) g.rotateY(Math.PI); g.translate(0, -.066, s * (OZ + .0004)); const o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: rot, transparent: true, metalness: .6, roughness: .35, envMapIntensity: 2, polygonOffset: true, polygonOffsetFactor: -2 })); mesa.add(o); }

  // sombra en el suelo, calculada una vez (la mesa no se mueve; se mueve la cámara)
  const LX = 2.7, LZ = 2, somb = lienzo(270, 200, (c, w, h) => { const d = c.createImageData(w, h), f = (v, a, s) => 1 / (1 + Math.exp((Math.abs(v) - a) / s)); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = (i / w * 2 - 1) * LX, z = (j / h * 2 - 1) * LZ; let v = .5 * f(x, 1.22, .17) * f(z, .6, .15); for (const [sx, sz] of esquinas) v += .5 * Math.exp(-(((x - sx * 1.115) / .12) ** 2 + ((z - sz * .56) / .11) ** 2) * .8); const b = Math.min(1, (LX - Math.abs(x)) / .7, (LZ - Math.abs(z)) / .6); d.data[(j * w + i) * 4 + 3] = 255 * Math.min(.86, v) * b; } c.putImageData(d, 0, 0); });
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(2 * LX, 2 * LZ), new THREE.MeshBasicMaterial({ map: somb, transparent: true, depthWrite: false, color: '#10151a' })); suelo.rotation.x = -Math.PI / 2; suelo.position.y = SUELO - .001; suelo.renderOrder = -1; mesa.add(suelo);

  // ---------- bolas ----------
  const gb = new THREE.SphereGeometry(RB, 40, 28), bolas = [], juego = new THREE.Group(); mesa.add(juego);
  const mancha = lienzo(64, 64, c => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.72)'); g.addColorStop(.35, 'rgba(0,0,0,.42)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }), gm = new THREE.PlaneGeometry(RB * 3.1, RB * 3.1); gm.rotateX(-Math.PI / 2);
  for (let n = 0; n < 16; n++) {
    const m = new THREE.Mesh(gb, new THREE.MeshPhysicalMaterial({ map: pielBola(n), roughness: .16, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.15 })); m.castShadow = true; m.receiveShadow = true;
    const s = new THREE.Mesh(gm, new THREE.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false })); s.position.y = .0016; juego.add(m); mesa.add(s); bolas.push({ n, m, s, x: 0, z: 0, vx: 0, vz: 0, y: 0, fuera: 0 });
  }
  const ORDEN = [1, 9, 2, 10, 8, 3, 11, 7, 14, 4, 5, 13, 15, 6, 12], eu = new THREE.Euler();
  let movidas = false;
  function colocar() {
    const r = azar(4242 + (Math.random() * 1e6 | 0)); let k = 0; const p = RB * 2 + .00012;
    const pon = (b, x, z) => Object.assign(b, { x, z, vx: 0, vz: 0, y: 0, fuera: 0, cae: 0 });
    pon(bolas[0], -HX / 2 - .06, .03); bolas[0].m.quaternion.setFromEuler(eu.set(.3, .4, .2));
    for (let f = 0; f < 5; f++) for (let i = 0; i <= f; i++) { const b = bolas[ORDEN[k++]]; pon(b, HX / 2 + f * p * .8662 + (r() - .5) * .0001, (i - f / 2) * p + (r() - .5) * .0001); b.m.quaternion.setFromEuler(eu.set((r() - .5) * 1.5, r() * 6.28, Math.PI / 2 * (r() > .5 ? 1 : -1) + (r() - .5) * 1.1)); }
    movidas = false; metidas = 0; sombras();
  }
  let metidas = 0;
  const sombras = () => { R.shadowMap.needsUpdate = true; pend = true; };

  // ---------- física: choques, bandas y troneras ----------
  const MUROS = []; for (const b of BANDAS) { const P = (d, s) => { const o = ((b.eje === 'x' ? HZ : HX) + d) * b.lado; return b.eje === 'x' ? [s, o] : [o, s]; }; const a = P(0, b.n[0]), c = P(0, b.n[1]); MUROS.push([...a, ...c], [...a, ...P(CW, b.f[0])], [...c, ...P(CW, b.f[1])]); }
  const TRON = [...esquinas.map(([x, z]) => [x * (HX + PC), z * (HZ + PC), .053]), [0, HZ + SC, .047], [0, -HZ - SC, .047]];
  const q1 = new THREE.Quaternion(), eje = new THREE.Vector3();
  function paso(dt) {
    let vivo = false;
    for (const b of bolas) {
      if (b.fuera) continue; const v = Math.hypot(b.vx, b.vz); if (!v) continue; vivo = true;
      const nv = Math.max(0, v - (.2 + v * .32) * dt), k = nv < .008 ? 0 : nv / v; b.vx *= k; b.vz *= k; const dx = b.vx * dt, dz = b.vz * dt; b.x += dx; b.z += dz;
      const d = Math.hypot(dx, dz); if (d) { eje.set(dz / d, 0, -dx / d); q1.setFromAxisAngle(eje, d / RB); b.m.quaternion.premultiply(q1); }
      for (const [tx, tz, tr] of TRON) if (Math.hypot(b.x - tx, b.z - tz) < tr) { b.fuera = 1; b.cae = 0; b.tx = tx; b.tz = tz; if (b.n) metidas++; }
      if (b.fuera) continue; if (Math.abs(b.x) > HX + .09 || Math.abs(b.z) > HZ + .09) { b.fuera = 1; b.cae = 0; b.tx = b.x; b.tz = b.z; if (b.n) metidas++; continue; }
      if (Math.abs(b.x) > HX - RB - .002 || Math.abs(b.z) > HZ - RB - .002) for (const [ax, az, cx, cz] of MUROS) {
        const ex = cx - ax, ez = cz - az, t = lim(((b.x - ax) * ex + (b.z - az) * ez) / (ex * ex + ez * ez), 0, 1), nx = b.x - ax - ex * t, nz = b.z - az - ez * t, D = Math.hypot(nx, nz); if (D >= RB || !D) continue;
        const ux = nx / D, uz = nz / D, vn = b.vx * ux + b.vz * uz; b.x += ux * (RB - D); b.z += uz * (RB - D); if (vn < 0) { b.vx -= 1.76 * vn * ux; b.vz -= 1.76 * vn * uz; }
      }
    }
    for (let i = 0; i < 16; i++) { const a = bolas[i]; if (a.fuera) continue; for (let j = i + 1; j < 16; j++) { const b = bolas[j]; if (b.fuera) continue; const dx = b.x - a.x, dz = b.z - a.z, d2 = dx * dx + dz * dz; if (d2 >= 4 * RB * RB || !d2) continue; const d = Math.sqrt(d2), ux = dx / d, uz = dz / d, h = (2 * RB - d) / 2; a.x -= ux * h; a.z -= uz * h; b.x += ux * h; b.z += uz * h; const vr = (a.vx - b.vx) * ux + (a.vz - b.vz) * uz; if (vr > 0) { const p = vr * .972; a.vx -= p * ux; a.vz -= p * uz; b.vx += p * ux; b.vz += p * uz; vivo = true; } } }
    return vivo;
  }
  let rodando = false;
  function jugar(dt) {
    if (!rodando) return; let vm = .5; for (const b of bolas) if (!b.fuera) vm = Math.max(vm, Math.hypot(b.vx, b.vz)); const n = Math.min(60, Math.ceil(vm * dt / .004)); let v = false; for (let i = 0; i < n; i++) v = paso(dt / n) || v;
    for (const b of bolas) if (b.fuera === 1) { b.cae += dt; b.x += (b.tx - b.x) * Math.min(1, dt * 14); b.z += (b.tz - b.z) * Math.min(1, dt * 14); b.y = -4.9 * b.cae * b.cae - .1 * b.cae; if (b.y < -.13) b.fuera = 2; else v = true; }
    sombras(); if (v) return; rodando = false; sigue = performance.now() + 3000;
    if (bolas[0].fuera) { const b = bolas[0]; let x = -HX / 2; while (bolas.some(o => o.n && !o.fuera && Math.hypot(o.x - x, o.z) < RB * 2.2)) x -= RB; Object.assign(b, { x, z: 0, y: 0, vx: 0, vz: 0, fuera: 0 }); }
    if (metidas >= 15) setTimeout(() => { colocar(); avisa(); }, 900); avisa();
  }
  const avisa = () => caja.dispatchEvent(new CustomEvent('juego', { detail: { metidas, movidas, rodando } }));

  // ---------- el taco ----------
  const taco = new THREE.Group(), tubo = (r0, r1, x0, x1, m) => { const g = new THREE.CylinderGeometry(r1, r0, x0 - x1, 24); g.rotateZ(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, 0); g.scale(1, 1, 1); const o = new THREE.Mesh(g, m); o.castShadow = true; taco.add(o); };
  const arce = new THREE.MeshPhysicalMaterial({ color: '#e2c08c', roughness: .35, clearcoat: .6 }), maza = new THREE.MeshPhysicalMaterial({ color: '#15161a', roughness: .3, clearcoat: .9 });
  tubo(.0062, .0062, 0, -.007, new THREE.MeshStandardMaterial({ color: '#2f6fb5', roughness: .9 })); tubo(.0063, .0063, -.007, -.03, M.nacar); tubo(.0106, .0064, -.03, -.74, arce); tubo(.0108, .0108, -.74, -.752, M.cromo); tubo(.0145, .0108, -.752, -1.45, maza); tubo(.0147, .0147, -1.45, -1.47, M.goma); taco.visible = false; mesa.add(taco);
  let golpe = null;
  function tirar(dx, dz, v) { if (rodando || golpe || tendido) return false; const d = Math.hypot(dx, dz); if (!d) return false; golpe = { t: 0, ux: dx / d, uz: dz / d, v }; linea.visible = punto.visible = false; pend = true; return true; }
  function animaTaco(dt) {
    if (!golpe) return; const g = golpe, b = bolas[0]; g.t += dt; const atras = g.t < .5 ? .02 + .17 * suave(g.t / .5) : g.t < .6 ? .19 * (1 - ((g.t - .5) / .1) ** 2) : 0;
    taco.visible = true; const d = RB + atras - (g.t > .6 ? Math.min(.05, (g.t - .6) * .5) : 0), inc = .1; if (!g.x0 && g.x0 !== 0) { g.x0 = b.x; g.z0 = b.z; } taco.position.set(g.x0 - g.ux * d, RB + .002 + Math.sin(inc) * d, g.z0 - g.uz * d); taco.rotation.set(0, Math.atan2(-g.uz, g.ux), -inc, 'YXZ');
    if (g.t >= .6 && !g.dado) { g.dado = true; b.vx = g.ux * g.v; b.vz = g.uz * g.v; rodando = movidas = true; avisa(); } if (g.t > .95) { golpe = null; taco.visible = false; } sombras();
  }
  const romper = () => { if (rodando || golpe || tendido) return false; if (movidas) colocar(); alzaMeta = .62; const b = bolas[0]; return tirar(HX / 2 - b.x, -b.z + (Math.random() - .5) * .006, 8.6); };

  // línea de tiro, solo con ratón
  const linea = new THREE.Mesh(new THREE.PlaneGeometry(1, .0045).rotateX(-Math.PI / 2).translate(.5, .003, 0), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .75, depthWrite: false })), punto = new THREE.Mesh(new THREE.RingGeometry(RB - .003, RB, 36).rotateX(-Math.PI / 2), linea.material); linea.visible = punto.visible = false; mesa.add(linea, punto);
  function apunta(x, z) { const b = bolas[0], dx = x - b.x, dz = z - b.z, d = Math.hypot(dx, dz); if (d < RB * 1.5) { linea.visible = punto.visible = false; return; } const ux = dx / d, uz = dz / d; let t = 9; if (ux) t = Math.min(t, ((ux > 0 ? HX - RB : RB - HX) - b.x) / ux); if (uz) t = Math.min(t, ((uz > 0 ? HZ - RB : RB - HZ) - b.z) / uz); for (const o of bolas) { if (!o.n || o.fuera) continue; const ox = o.x - b.x, oz = o.z - b.z, p = ox * ux + oz * uz, h2 = ox * ox + oz * oz - p * p; if (p > 0 && h2 < 4 * RB * RB) t = Math.min(t, p - Math.sqrt(4 * RB * RB - h2)); }
    linea.visible = punto.visible = t > RB; linea.position.set(b.x + ux * RB, 0, b.z + uz * RB); linea.rotation.y = Math.atan2(-uz, ux); linea.scale.x = Math.max(.001, t - RB); punto.position.set(b.x + ux * t, .0032, b.z + uz * t); }

  // ---------- cambio de paño: se levantan las bolas y el rollo nuevo pasa por debajo ----------
  const rollo = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 2 * (HZ + CW) - .02, 36).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ roughness: .95, map: trama })); rollo.castShadow = true; rollo.visible = false; mesa.add(rollo);
  let tendido = null, enCola = null, alzaBolas = 0;
  function pano(hex, ya) {
    if (ya || reduce || !listo) { U.cA.value.set(hex); U.cB.value.set(hex); U.corte.value = -9; tendido = enCola = null; pend = true; return; }
    if (tendido || rodando || golpe) { enCola = hex; return; } U.cB.value.set(hex); if (U.cB.value.equals(U.cA.value)) return; rollo.material.color.set(hex); tendido = { t: 0 }; linea.visible = punto.visible = false;
  }
  function animaPano(dt) {
    if (!tendido) { if (enCola && !rodando && !golpe) { const h = enCola; enCola = null; pano(h); } return; }
    const T = tendido; T.t += dt; const L = HX + CW, a = lim(T.t / .32, 0, 1), k = lim((T.t - .22) / 1.05, 0, 1), s = lim((T.t - 1.2) / .42, 0, 1); // sube, pasa el rollo, baja
    const x = -L + 2 * L * suave(k); U.corte.value = k > 0 ? x : -9; rollo.visible = k > 0 && k < 1; const r = .062 - .036 * k; rollo.scale.set(r, r, 1); rollo.position.set(x, ALTO + r * .9, 0); rollo.rotation.z = -x / r;
    const bota = s < .62 ? 1 - (s / .62) ** 2 : .09 * Math.sin((s - .62) / .38 * Math.PI); alzaBolas = .24 * (s > 0 ? bota : suave(a)); if (T.t >= 1.62) { alzaBolas = 0; U.cA.value.copy(U.cB.value); U.corte.value = -9; rollo.visible = false; tendido = null; } sombras();
  }
  function acabado(k) { const gris = k === 'gris'; for (const m of [M.cuerpo, M.riel]) { m.map = gris ? veta : null; m.color.set(gris ? '#ffffff' : m === M.riel ? '#131416' : '#17181a'); m.roughness = gris ? .5 : m === M.riel ? .3 : .42; m.clearcoat = gris ? .25 : m === M.riel ? .7 : .35; m.needsUpdate = true; } pend = true; }

  // ---------- cámara y dedo ----------
  let giro = -.62, alza = .4, alzaMeta = null, sigue = 0, dedo = null, pend = true, vis = true, listo = false, encima = false, w = 0, h = 0;
  const mira = new THREE.Vector3(), ray = new THREE.Raycaster(), pn = new THREE.Vector2(), hit = new THREE.Vector3(), plan = new THREE.Plane(new THREE.Vector3(0, 1, 0), -RB);
  function encuadra() { const r = canvas.getBoundingClientRect(); if (!r.width || (r.width === w && r.height === h)) return; w = r.width; h = r.height; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); pend = true; }
  function coloca() { const tv = Math.tan(cam.fov * Math.PI / 360), se = Math.sqrt(Math.sin(giro) ** 2 + .01), co = Math.sqrt(Math.cos(giro) ** 2 + .01), an = OX * co + OZ * se, fo = OX * se + OZ * co, ca = Math.cos(alza), sa = Math.sin(alza);
    const d = 1.03 * Math.max(an / (tv * cam.aspect) + fo * ca * .72, (.42 * ca + fo * sa) / tv + fo * ca * .55); mira.set(0, -.37 + .32 * sa, 0); cam.position.set(Math.sin(giro) * Math.cos(alza) * d, mira.y + Math.sin(alza) * d, Math.cos(giro) * Math.cos(alza) * d); cam.lookAt(mira); }
  function enPano(e) { const r = canvas.getBoundingClientRect(); pn.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(pn, cam); if (!ray.ray.intersectPlane(plan, hit)) return null; return Math.abs(hit.x) < HX && Math.abs(hit.z) < HZ ? hit : null; }
  canvas.addEventListener('pointerdown', e => { dedo = { x: e.clientX, y: e.clientY, g: giro, a: alza, m: 0 }; canvas.setPointerCapture(e.pointerId); caja.classList.add('tocada'); });
  canvas.addEventListener('pointermove', e => {
    if (dedo) { const dx = e.clientX - dedo.x, dy = e.clientY - dedo.y; dedo.m = Math.max(dedo.m, Math.hypot(dx, dy)); if (dedo.m < 6) return; linea.visible = punto.visible = false; giro = dedo.g - dx * .008; if (e.pointerType === 'mouse') { alza = lim(dedo.a + dy * .005, .12, 1.35); alzaMeta = null; } pend = true; return; }
    if (e.pointerType !== 'mouse') return; const p = enPano(e); encima = !!p; canvas.style.cursor = p && !rodando ? 'crosshair' : 'grab'; if (p && !rodando && !golpe && !tendido) apunta(p.x, p.z); else linea.visible = punto.visible = false; pend = true;
  });
  canvas.addEventListener('pointerleave', () => { encima = false; linea.visible = punto.visible = false; pend = true; });
  canvas.addEventListener('pointerup', e => { if (dedo && dedo.m < 6) { const p = enPano(e); if (p) { const b = bolas[0], dx = p.x - b.x, dz = p.z - b.z; if (Math.hypot(dx, dz) > RB * 1.5) tirar(dx, dz, movidas ? lim(1.4 + Math.hypot(dx, dz) * 2.1, 1.6, 5.2) : 7.6); } } dedo = null; sigue = performance.now() + 3000; });
  canvas.addEventListener('pointercancel', () => { dedo = null; sigue = performance.now() + 3000; });
  canvas.addEventListener('keydown', e => { const d = { ArrowLeft: -.16, ArrowRight: .16 }[e.key], u = { ArrowUp: .1, ArrowDown: -.1 }[e.key]; if (d) giro += d; else if (u) alza = lim(alza + u, .12, 1.35); else if (e.key === 'Enter' || e.key === ' ') romper(); else return; e.preventDefault(); alzaMeta = null; sigue = performance.now() + 3000; pend = true; });
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; pend = true; }).observe(canvas); new ResizeObserver(encuadra).observe(canvas);

  // ---------- cada fotograma ----------
  let antes = performance.now(), lentos = 0;
  function cuadro(t) {
    requestAnimationFrame(cuadro); const real = (t - antes) / 1000, dt = Math.min(.04, Math.max(0, real)); antes = t; if (!vis || document.hidden) return;
    animaPano(dt); animaTaco(dt); jugar(dt);
    if (alzaMeta !== null) { alza += (alzaMeta - alza) * Math.min(1, dt * 3); if (Math.abs(alza - alzaMeta) < .003) alzaMeta = null; pend = true; }
    if (!reduce && !dedo && !rodando && !golpe && !encima && t > sigue) { giro += dt * .3; pend = true; }
    if (!pend) return; pend = false; coloca();
    for (const b of bolas) { const v = b.fuera !== 2; b.m.visible = v; b.s.visible = v && !b.fuera; b.m.position.set(b.x, RB + b.y + (b.fuera ? 0 : alzaBolas), b.z); b.s.position.set(b.x, .0016, b.z); b.s.material.opacity = Math.max(0, 1 - alzaBolas * 7); }
    R.render(S, cam);
    if (!listo) { listo = true; caja.classList.add('listo'); }
    if (real > .034 && real < .2) { if (++lentos > 40 && dpr > 1) { dpr = Math.max(1, dpr * .78); R.setPixelRatio(dpr); w = 0; encuadra(); lentos = 0; } } else lentos = Math.max(0, lentos - 1);
  }
  colocar(); encuadra(); requestAnimationFrame(cuadro);
  window.__mesa = { pano, acabado, romper, reduce, colocar: () => { if (golpe || tendido) return; rodando = false; colocar(); avisa(); sigue = performance.now() + 1500; alzaMeta = .4; }, ver: (g, a) => { giro = g; if (a !== undefined) alza = a; alzaMeta = null; sigue = Infinity; pend = true; }, sigue: () => { sigue = 0; },
    estado: () => ({ giro, alza, metidas, movidas, rodando, dpr, tendido: !!tendido, paño: '#' + U.cA.value.getHexString(), bolas: bolas.map(b => [b.n, +b.x.toFixed(3), +b.z.toFixed(3), b.fuera]), llamadas: R.info.render.calls, tri: R.info.render.triangles }),
    pantalla: (x, z) => { const v = new THREE.Vector3(x, RB, z).project(cam), r = canvas.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; } };
  dispatchEvent(new Event('mesa'));
}
if (canvas) arranca();
