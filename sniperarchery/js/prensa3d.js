// La prensa Sniperarchery 5.1 en 3D, copiada de sus fotos de producto. Cada accesorio es una pieza aparte:
// se monta y se desmonta desde el panel de la portada (js/monta.js) con window.__prensa.
// Gira sola; al tocarla se para y sigue a los 3 segundos. Con reduced-motion se queda quieta.
import * as THREE from './vendor/three.module.min.js';

const caja = document.querySelector('.m3d'), canvas = caja && caja.querySelector('canvas');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

function lienzo(w, h, pintar, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; pintar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
// estudio de foto blanco: paneles de luz para los brillos largos de la pintura y del acero
function estudio() {
  const e = new THREE.Scene(), g = new THREE.BoxGeometry();
  const pon = (v, x, y, z, sx, sy, sz, ry = 0) => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial()); m.material.color.setScalar(v); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.y = ry; e.add(m); };
  const sala = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.BackSide })); sala.material.color.setScalar(.36); sala.scale.set(40, 26, 40); sala.position.y = 6; e.add(sala);
  pon(.5, 0, -6.6, 0, 40, .2, 40);
  pon(16, 0, 17, 4, 18, .3, 3.4); pon(22, -15, 6, 8, .3, 11, 2.2, .5); pon(18, 15, 5, 6, .3, 12, 1.4, -.4); pon(13, 1, 4.6, 18, 13, .9, .3); pon(5, -3, -2.2, 18, 9, .6, .3); pon(3, 0, 8, -18, 16, 3, .3);
  pon(.04, -7, 3, 18, 2.2, 14, .3); pon(.04, 8, 3, 18, 2.2, 14, .3); pon(.05, 0, 4, -18, 14, 5, .3);
  return e;
}
const rrect = (w, h, r) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
const redondo = (r, x = 0, y = 0) => { const p = new THREE.Path(); p.absarc(x, y, r, 0, Math.PI * 2, true); return p; };
const poli = ps => { const s = new THREE.Shape(); ps.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s; };
function chapa(shape, grosor, b = .012, cs = 10) { const g = new THREE.ExtrudeGeometry(shape, { depth: Math.max(.001, grosor - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 3, curveSegments: cs }); g.translate(0, 0, -(grosor - 2 * b) / 2); return g; }
const geoCaja = (w, h, d, r = .03) => chapa(rrect(w, h, r), d, Math.min(.02, r * .7), 5);
// torneado con cantos vivos: los puntos repetidos separan las normales
function torno(ps, seg = 36) { const q = []; ps.forEach((p, i) => { q.push(new THREE.Vector2(p[0], p[1])); if (i && i < ps.length - 1 && p[2] !== 1) q.push(new THREE.Vector2(p[0], p[1])); }); return new THREE.LatheGeometry(q, seg); }
const geoCil = (r, h, c = .012, seg = 32) => torno([[0, -h / 2], [r - c, -h / 2], [r, -h / 2 + c], [r, h / 2 - c], [r - c, h / 2], [0, h / 2]], seg);

function iniciar() {
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1.02;
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
  const S = new THREE.Scene(), pm = new THREE.PMREMGenerator(R); S.environment = pm.fromScene(estudio(), .03).texture; S.environmentIntensity = .8; pm.dispose();
  const cam = new THREE.PerspectiveCamera(20, 1, 1, 200);
  const sol = new THREE.DirectionalLight(0xffffff, 1.5); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); sol.shadow.bias = -.0012; sol.shadow.normalBias = .035; sol.shadow.radius = 4.5;
  Object.assign(sol.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 50 }); sol.position.set(-4, 18, 9); S.add(sol, sol.target);
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: .1 })); suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true; S.add(suelo);

  // ---------- materiales ----------
  let s0 = 7; const azar = () => (s0 = (s0 * 16807) % 2147483647) / 2147483647;
  const piel = lienzo(256, 256, (c, w, h) => { // la piel de naranja fina de la pintura al horno
    const a = new Float32Array(w * h); for (let k = 0; k < 2600; k++) { const x = azar() * w, y = azar() * h, r = 2 + azar() * 4, v = azar() - .5; for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) { const d = (i * i + j * j) / (r * r); if (d < 4) a[((y + j + h) % h | 0) * w + ((x + i + w) % w | 0)] += v * Math.exp(-d); } }
    const im = c.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, dx = a[y * w + (x + 1) % w] - a[i], dy = a[((y + 1) % h) * w + x] - a[i]; im.data.set([128 + dx * 150, 128 + dy * 150, 255, 255], i * 4); } c.putImageData(im, 0, 0);
  }, false); piel.wrapS = piel.wrapT = THREE.RepeatWrapping; piel.repeat.set(1.3, 1.3);
  const M = {
    rojo: new THREE.MeshPhysicalMaterial({ color: 0xc40408, roughness: .46, clearcoat: .9, clearcoatRoughness: .16, normalMap: piel, normalScale: new THREE.Vector2(.16, .16), clearcoatNormalMap: piel, clearcoatNormalScale: new THREE.Vector2(.1, .1) }),
    negro: new THREE.MeshPhysicalMaterial({ color: 0x0d0d0e, roughness: .5, clearcoat: .25, clearcoatRoughness: .4, normalMap: piel, normalScale: new THREE.Vector2(.2, .2) }),
    goma: new THREE.MeshStandardMaterial({ color: 0x101011, roughness: .62 }), tela: new THREE.MeshStandardMaterial({ color: 0x0c0c0d, roughness: .95 }),
    acero: new THREE.MeshStandardMaterial({ color: 0xd2d5d8, metalness: 1, roughness: .22 }), nailon: new THREE.MeshStandardMaterial({ color: 0xf2f2ee, roughness: .5 }),
    hondo: new THREE.MeshStandardMaterial({ color: 0x030303, roughness: 1 }), amarillo: new THREE.MeshStandardMaterial({ color: 0xf0e000, roughness: .5 }), hilo: new THREE.MeshStandardMaterial({ color: 0x141416, roughness: .7 }),
  };
  const mall = (g, m, x = 0, y = 0, z = 0, p) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; if (p) p.add(o); return o; };
  const grupo = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); if (p) p.add(g); return g; };
  const G = { tor: geoCil(.095, .07, .02), hex: new THREE.CylinderGeometry(.046, .046, .02, 6), tuerca: new THREE.CylinderGeometry(.12, .12, .14, 6) };
  // tornillo negro de cabeza Allen mirando a +z (o a -z)
  const tornillo = (p, x, y, z, d = 1, e = 1) => { const g = grupo(p, x, y, z); g.rotation.x = d * Math.PI / 2; g.scale.setScalar(e); mall(G.tor, M.negro, 0, .035, 0, g); mall(G.hex, M.hondo, 0, .066, 0, g); return g; };
  const cil = (p, r, h, m, x, y, z, eje = 'y', c) => { const o = mall(geoCil(r, h, c), m, x, y, z, p); if (eje === 'x') o.rotation.z = -Math.PI / 2; if (eje === 'z') o.rotation.x = Math.PI / 2; return o; };
  const caj = (p, w, h, d, m, x, y, z, r) => mall(geoCaja(w, h, d, r), m, x, y, z, p);
  const tubo = (p, ps, r, m, cerrado = false, seg = 40) => mall(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ps, cerrado, 'centripetal'), seg, r, 12, cerrado), m, 0, 0, 0, p);

  // letreros: su logotipo y el nombre del modelo, impresos en negro sobre la pintura
  const cal = t => new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .55, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: false });
  const tLogo = new THREE.TextureLoader().load('img/3d/marca.png', pide); tLogo.colorSpace = THREE.SRGBColorSpace; tLogo.anisotropy = 8; const mLogo = cal(tLogo);
  const RL = 0.1280; const letrero = (p, m, w, h, x, y, z, ry = 0) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.y = ry; p.add(o); return o; };
  const texto = t => cal(lienzo(512, 112, (c, w, h) => { c.fillStyle = '#0a0a0a'; c.font = 'italic 800 74px Archivo, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, w / 2, h / 2 - 6); c.fillRect(w * .16, h - 16, w * .68, 6); }));

  // palanca negra de apriete con tapón rojo
  function palanca(p, x, y, z, giro = 0, e = 1) {
    const g = grupo(p, x, y, z); g.rotation.y = giro; g.scale.setScalar(e);
    cil(g, .07, .16, M.acero, 0, .06, 0); mall(torno([[0, 0], [.12, 0], [.155, .05], [.15, .3], [.12, .36], [0, .36]]), M.goma, 0, .12, 0, g); cil(g, .1, .05, M.rojo, 0, .5, 0);
    const c = new THREE.CatmullRomCurve3([V(.05, .33, 0), V(.32, .43, 0), V(.75, .46, 0), V(1.06, .38, 0), V(1.12, .3, 0)]); const b = mall(new THREE.TubeGeometry(c, 26, .075, 12), M.goma, 0, 0, 0, g); b.scale.z = 1.25; return g;
  }
  const pomo = (p, x, y, z) => { const g = grupo(p, x, y, z), s = new THREE.Shape(); for (let i = 0; i <= 90; i++) { const a = i / 90 * Math.PI * 2, r = .19 + .035 * Math.cos(a * 6); i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(r, 0); } const o = mall(chapa(s, .15, .04), M.goma, 0, .17, 0, g); o.rotation.x = Math.PI / 2; cil(g, .05, .24, M.acero, 0, 0, 0); return g; };

  // ---------- la máquina ----------
  const mesa = grupo(S), maq = grupo(mesa), movil = grupo(maq); maq.position.x = -.3; // movil = el extremo que entra y sale con el volante
  caj(maq, 8.7, .5, .5, M.rojo, .65, 0, 0, .05);
  caj(movil, 3.4, .405, .405, M.rojo, -3.75, 0, 0, .04);
  caj(movil, 1.25, .54, .54, M.rojo, -4.75, 0, 0, .05); caj(movil, .05, .42, .42, M.goma, -5.39, 0, 0, .04);
  for (const [p, x] of [[movil, -4.75], [maq, -2.98], [maq, 2.25]]) for (const d of [1, -1]) { caj(p, 1.08, .4, .08, M.rojo, x, 0, d * (x === -4.75 ? .3 : .28), .04); tornillo(p, x - .36, 0, d * (x === -4.75 ? .34 : .32), d); tornillo(p, x + .36, 0, d * (x === -4.75 ? .34 : .32), d); }
  cil(maq, .05, .18, M.acero, -2.35, .33, 0); cil(maq, .085, .05, M.nailon, -2.35, .42, 0); cil(maq, .05, .16, M.nailon, -2.1, -.31, 0);
  for (const d of [1, -1]) letrero(maq, mLogo, 2.6, 2.6 * RL, .15, 0, d * .2515, d < 0 ? Math.PI : 0);
  const rot = { pro: grupo(maq), basic: grupo(maq) };
  for (const [k, t] of [['pro', 'S.A PRO'], ['basic', '5.1 BASIC']]) for (const d of [1, -1]) letrero(rot[k], texto(t), .86, .188, 4.34, 0, d * .2515, d < 0 ? Math.PI : 0);

  // volante
  const brida = caj(maq, .14, .66, .66, M.rojo, 5.02, 0, 0, .08); brida.rotation.set(0, 0, 0);
  for (const [y, z] of [[.24, .24], [-.24, .24], [.24, -.24], [-.24, -.24]]) { const t = cil(maq, .055, .07, M.goma, 5.12, y, z, 'x'); t.scale.setScalar(1); }
  cil(maq, .2, .26, M.goma, 5.2, 0, 0, 'x'); 
  const vol = grupo(maq, 5.5); { const g = grupo(vol); g.rotation.z = -Math.PI / 2;
    mall(torno([[.7, -.07], [.82, -.085, 1], [.87, 0, 1], [.82, .085, 1], [.7, .07], [.67, 0, 1], [.7, -.07]], 72), M.negro, 0, 0, 0, g); mall(torno([[0, -.13], [.2, -.13], [.22, -.1], [.2, .13], [0, .13]]), M.negro, 0, 0, 0, g);
    for (let i = 0; i < 3; i++) { const a = grupo(g); a.rotation.y = i / 3 * Math.PI * 2 + .5; caj(a, .56, .09, .19, M.negro, .44, 0, 0, .035); }
    mall(G.tuerca, M.acero, 0, .2, 0, g); cil(g, .045, .3, M.acero, .77, .2, 0); const m = []; for (let i = 0; i <= 24; i++) m.push([.105 + (i % 2) * .008, i / 24 * .78 - .39]); mall(torno([[0, -.39], ...m, [0, .39]], 28), M.goma, .77, .72, 0, g); }

  // eje de giro: el Pro lleva encima el segundo eje, el Basic va directo
  { const g = rot.pro; const c = mall(torno([[.17, -.74], [.27, -.74], [.29, -.71], [.29, .71], [.27, .74], [.17, .74]]), M.rojo, .1, .52, 0, g); c.rotation.z = -Math.PI / 2; cil(g, .2, 1.56, M.acero, .1, .52, 0, 'x'); caj(g, 1.5, .3, .46, M.rojo, .1, .36, 0, .04);
    const p = palanca(g, -.72, .52, .02, Math.PI, .8); p.rotation.z = .45; cil(g, .2, .5, M.rojo, .1, .52, -.45, 'z'); cil(g, .165, .4, M.acero, .1, .52, -.8, 'z'); }
  { const g = rot.basic; cil(g, .2, .34, M.rojo, .1, 0, -.4, 'z'); cil(g, .165, .5, M.acero, .1, 0, -.72, 'z'); }
  // soporte de mesa o pared
  const pared = grupo(mesa, -.3); { const g = pared; mall(torno([[.17, -.6], [.24, -.6], [.255, -.58], [.255, .6], [.17, .6]]), M.rojo, .1, 0, -1.5, g).rotation.x = Math.PI / 2; cil(g, .165, .9, M.acero, .1, 0, -1.3, 'z'); palanca(g, .1, .24, -1.35, .25, .95);
    const s = rrect(1.35, 1.05, .08); s.holes.push(redondo(.08, -.46, .22), redondo(.08, .46, .22), redondo(.08, -.46, -.3), redondo(.08, .46, -.3)); mall(chapa(s, .1), M.rojo, .1, 0, -2.12, g); }

  // ---------- accesorios ----------
  const PZ = {}; const pieza = (k, desde, giro) => PZ[k] = { gs: [], desde, giro, t: 0, on: false };
  // garras estándar
  pieza('garras', V(0, -1.5, 0), .5); {
    const una = (p, x, s) => { const g = grupo(p, x, 0, 0); PZ.garras.gs.push(g); g.scale.x = s; // s = hacia qué lado se inclina
      for (const d of [1, -1]) { const h = poli([[-.42, .2], [.3, .24], [.36, -.2], [.16, -.62], [-.3, -.6], [-.46, -.2]]); h.holes.push(redondo(.045, -.3, -.02), redondo(.045, -.29, -.14), redondo(.045, -.26, -.26)); mall(chapa(h, .08, .016), M.rojo, 0, 0, d * .38, g); tornillo(g, .12, .04, d * .42, d, .9); }
      caj(g, .5, .34, .7, M.rojo, -.06, -.48, 0, .04); const b = grupo(g, .02, -.5, 0); b.rotation.z = .5;
      for (const d of [1, -1]) { caj(b, .3, 1.02, .15, M.rojo, 0, -.52, d * .2, .04); // dedos con la funda de goma y su gancho
        const u = new THREE.Shape(); u.moveTo(-.18, .1); u.lineTo(.18, .1); u.lineTo(.17, -.24); u.quadraticCurveTo(.15, -.4, .27, -.46); u.quadraticCurveTo(.4, -.52, .37, -.62); u.quadraticCurveTo(.3, -.7, .12, -.64); u.quadraticCurveTo(-.12, -.56, -.15, -.3); u.closePath(); mall(chapa(u, .23, .045), M.goma, 0, -1.0, d * .2, b); }
      cil(b, .055, .78, M.acero, 0, -.16, 0, 'z'); for (const d of [1, -1]) cil(b, .1, .06, M.acero, 0, -.16, d * .36, 'z'); const q = pomo(b, -.24, -.3, 0); q.rotation.z = Math.PI / 2; };
    una(movil, -4.1, 1); una(maq, 3.35, -1); }
  // synchro: tambor con manivela a la izquierda y apoyos a la derecha
  pieza('synchro', V(0, 0, 2.2), -.35); {
    const g = grupo(movil, -4.98, 0, 0); PZ.synchro.gs.push(g); caj(g, .5, .5, .5, M.rojo, .02, -.05, .5, .05);
    for (const z of [.72, 1.02]) { mall(chapa(poli([[-.36, -.5], [.3, -.5], [.4, -.36], [.4, .5], [.3, .62], [-.26, .62], [-.42, .44], [-.42, -.36]]), .09, .02), M.rojo, 0, .12, z, g); }
    for (const [x, y] of [[-.28, -.24], [.27, -.24], [-.26, .56], [.27, .56]]) tornillo(g, x, y, 1.065, 1, .85); cil(g, .3, .2, M.tela, 0, .12, .87, 'z'); cil(g, .065, .42, M.goma, -.18, .86, .87);
    const br = grupo(g, 0, .06, 1.17); br.rotation.z = -.55; const s = new THREE.Shape(); s.absarc(0, 0, .25, Math.PI / 2, Math.PI * 1.5); s.lineTo(1.62, -.15); s.absarc(1.62, 0, .15, -Math.PI / 2, Math.PI / 2); s.closePath(); mall(chapa(s, .1, .02, 16), M.rojo, 0, 0, 0, br); letrero(br, mLogo, 1.4, 1.4 * RL, .74, 0, .0515); PZ.synchro.brazo = br;
    cil(br, .05, .2, M.acero, 1.6, 0, .1, 'z'); const m = []; for (let i = 0; i <= 18; i++) m.push([.115 + (i % 2) * .007, i / 18 * .62 - .31]); mall(torno([[0, -.31], ...m, [0, .31]], 28), M.goma, 1.6, 0, .42, br).rotation.x = Math.PI / 2;
    caj(g, .05, 1.35, .17, M.tela, .3, -.68, .87, .02); // cinta y mosquetón
    const k = grupo(g, .3, -1.36, .87); const c = []; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; c.push(V(Math.cos(a) * (.13 + .03 * Math.sin(a)), Math.sin(a) * .29 - .2, 0)); } tubo(k, c, .028, M.acero, true, 60); cil(k, .042, .12, M.acero, .13, -.16, 0);
    const h = grupo(maq, 2.75, 0, 0); PZ.synchro.gs.push(h); caj(h, 1.35, .3, .09, M.rojo, .15, .02, .4, .05); tornillo(h, .35, .02, .445, 1, .9);
    mall(torno([[0, .1], [.2, .1], [.22, .13], [.13, .26, 1], [.12, .33, 1], [.13, .4, 1], [.22, .53], [.2, .56], [0, .56]]), M.goma, -.3, .02, .4, h).rotation.x = Math.PI / 2; cil(h, .115, .5, M.rojo, -.3, .02, 1.2, 'z'); cil(h, .15, .05, M.acero, -.3, .02, 1.47, 'z'); cil(h, .09, .08, M.goma, -.3, .02, 1.53, 'z');
    const l = grupo(h, .68, .02, .5); caj(l, .3, 1.15, .09, M.rojo, 0, -.46, 0, .05); tornillo(l, 0, 0, .045, 1, .9); cil(l, .045, .75, M.acero, 0, -.9, .35, 'z'); mall(torno([[0, -.17], [.2, -.17], [.21, -.12], [.13, -.09], [.13, .09], [.21, .12], [.2, .17], [0, .17]]), M.goma, 0, -.9, .42, l).rotation.x = Math.PI / 2; }
  // disparador, colgado del mosquetón
  pieza('disparador', V(0, -1.2, 1), -.55); { const g = grupo(movil, -4.68, -1.98, .87); PZ.disparador.gs.push(g); mall(new THREE.TorusGeometry(.2, .062, 14, 40), M.rojo, 0, -.02, 0, g).scale.z = 1.5; cil(g, .08, .1, M.goma, 0, -.28, 0); cil(g, .066, .62, M.negro, 0, -.62, 0);
    const s = new THREE.Shape(); s.moveTo(-.1, .3); s.lineTo(.1, .3); s.lineTo(.14, .1); s.lineTo(.13, -.3); s.lineTo(.05, -.36); s.lineTo(.03, -.2); s.lineTo(-.03, -.2); s.lineTo(-.05, -.36); s.lineTo(-.13, -.3); s.lineTo(-.14, .1); s.closePath(); mall(chapa(s, .16, .02), M.negro, 0, -1.15, 0, g); tubo(g, [V(.1, -.92, 0), V(.25, -.95, 0), V(.33, -.86, 0)], .032, M.negro, false, 14); const y = cil(g, .075, .02, M.amarillo, 0, -1.13, .085, 'z'); y.castShadow = false; }
  // bastidor de cuerdas: dos placas, cuatro postes y la cuerda tensada
  pieza('bastidor', V(0, 2.2, 0), .25); const PY = 1.72; {
    const una = (p, x) => { const g = grupo(p, x, .27, 0); PZ.bastidor.gs.push(g); const s = poli([[-1.18, -.16], [1.18, -.16], [1.2, .06], [.55, .5], [-.55, .5], [-1.2, .06]]); s.holes.push(redondo(.06, -.6, .1), redondo(.06, .6, .1)); const o = mall(chapa(s, .09, .018), M.negro, 0, .05, 0, g); o.rotation.x = Math.PI / 2; for (const q of [-.3, .3]) { const t = tornillo(g, q, .095, .02, 0); t.rotation.x = 0; }
      for (const q of [-1.03, 1.03]) mall(torno([[0, 0], [.1, 0], [.112, .02], [.112, 1.0], [.055, 1.12], [.055, 1.5], [.085, 1.52], [.085, 1.6], [.07, 1.62], [0, 1.62]], 28), M.rojo, q, .09, 0, g); };
    una(movil, -4.95); una(maq, 3.68);
    PZ.bastidor.hilos = [.062, -.062].map(z => { const o = mall(new THREE.CylinderGeometry(.018, .018, 1, 8), M.hilo, 0, PY, z); o.rotation.z = Math.PI / 2; const g = grupo(maq); g.add(o); PZ.bastidor.gs.push(g); const f = mall(new THREE.CylinderGeometry(.03, .03, 1.5, 10), M.hilo, -.6, PY, z, g); f.rotation.z = Math.PI / 2; return o; }); }
  // rodillo de seguridad
  pieza('rodillo', V(0, 1.8, 1), .2); { const g = grupo(maq, -1.72, 0, .46); PZ.rodillo.gs.push(g); caj(g, .42, 1.75, .36, M.rojo, 0, .12, .02, .04); caj(g, .34, .5, .28, M.rojo, 0, -.95, .02, .03); for (const y of [.3, -.3]) caj(g, .42, .07, 1.05, M.rojo, 0, y, -.5, .03); cil(g, .05, .85, M.goma, 0, 0, -.92); palanca(g, 0, 1.0, .02, -.25, .9);
    cil(g, .07, .75, M.rojo, 0, -.95, .45, 'z'); mall(torno([[0, -.17], [.45, -.17], [.47, -.13], [.36, -.09], [.36, .09], [.47, .13], [.45, .17], [0, .17]], 56), M.negro, 0, -.95, .72, g).rotation.x = Math.PI / 2; cil(g, .11, .06, M.acero, 0, -.95, .92, 'z'); }
  // bípode
  pieza('bipode', V(0, -2.5, 0), .55); { const g = grupo(mesa, -.2, 0, 0); PZ.bipode.gs.push(g); mall(torno([[.17, -.55], [.24, -.55], [.255, -.53], [.255, .55], [.17, .55]]), M.rojo, 0, 0, -1.35, g).rotation.x = Math.PI / 2; cil(g, .165, .8, M.acero, 0, 0, -1.2, 'z'); palanca(g, 0, .24, -1.2, .25, .95); cil(g, .25, 1.35, M.rojo, 0, -.45, -2.0); caj(g, 1.3, .1, .7, M.rojo, 0, -1.15, -2.0, .03); caj(g, 1.3, .1, .7, M.rojo, 0, -1.27, -2.0, .03); for (const x of [-.5, .5]) for (const z of [-2.22, -1.78]) cil(g, .08, .06, M.acero, x, -1.07, z);
    for (const d of [1, -1]) { const l = grupo(g, d * .38, -1.3, -2.0); l.rotation.z = d * .42; caj(l, .34, 7.6, .34, M.rojo, 0, -3.8, 0, .03); const f = grupo(g, d * 3.5, -8.35, -2.0); caj(f, .36, .36, 4.6, M.rojo, 0, 0, 0, .03); for (const z of [2.32, -2.32]) caj(f, .34, .34, .06, M.goma, 0, 0, z, .03); caj(f, .7, .06, .5, M.rojo, -d * .1, .2, 0, .03); tornillo(f, d * .14, .22, 0, 0).rotation.x = 0; }
    caj(g, 2.5, .06, 1.5, M.rojo, 0, -3.1, -1.75, .03); for (const z of [-2.5, -1.0]) caj(g, 2.5, .24, .05, M.rojo, 0, -3.0, z, .02); for (const x of [-1.25, 1.25]) caj(g, .05, .24, 1.5, M.rojo, x, -3.0, -1.75, .02); }

  // ---------- estado y movimiento ----------
  const suave = x => 1 - Math.pow(1 - x, 3), lim = (x, a, b) => Math.min(b, Math.max(a, x));
  let modelo = 'pro', giro = -.42, alza = .2, meta = null, dedo = null, sigue = 0, vueltas = 0, vmeta = 0, enc = 0, listo = false, vis = true, pend = true, ult = 0, ancho = 0, alto = 0;
  const DESL = .115; // lo que avanza el extremo por vuelta de volante
  function pide() { pend = true; }
  function colocar() {
    for (const k in PZ) { const p = PZ[k], e = suave(p.t); for (const g of p.gs) { g.visible = p.t > .002; if (!g.userData.o) g.userData.o = g.position.clone(); g.position.copy(g.userData.o).addScaledVector(p.desde, 1 - e); const c = .7 + .3 * e; g.scale.set(Math.sign(g.scale.x) * c, c, c); } }
    const s = vueltas * DESL; movil.position.x = s; vol.rotation.x = -vueltas * Math.PI * 2; if (PZ.synchro.brazo) PZ.synchro.brazo.rotation.z = -.55;
    const x0 = -4.95 - 1.03 + s, x1 = 3.68 + 1.03; for (const h of PZ.bastidor.hilos) { h.scale.y = x1 - x0; h.position.x = (x0 + x1) / 2; }
    const b = PZ.bipode.t; pared.visible = b < .02; const y = modelo === 'pro' ? .52 : 0; pared.position.y = y; PZ.bipode.gs[0].position.y += y; rot.pro.visible = modelo === 'pro'; rot.basic.visible = modelo !== 'pro';
  }
  function encuadre() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; if (w !== ancho || h !== alto) { ancho = w; alto = h; R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); R.setSize(w, h, false); cam.aspect = w / h; }
    const b = suave(enc), cy = -.62 - 3.03 * b, mh = 2.85 + 3.2 * b, mw = 6.45, t = Math.tan(cam.fov * Math.PI / 360), d = Math.max(mh / t, mw / (t * cam.aspect)) + 1.9;
    cam.position.set(0, cy + Math.sin(alza) * d, Math.cos(alza) * d); cam.lookAt(0, cy, 0); cam.updateProjectionMatrix();
    suelo.position.y = -3.05 - 5.0 * b + (modelo === 'pro' ? .52 : 0) * b - .5 * b; sol.target.position.y = cy; sol.position.y = cy + 18; const q = 8 + 2.5 * b, sc = sol.shadow.camera; if (sc.right !== q) { sc.left = -q; sc.right = q; sc.top = q; sc.bottom = -q; sc.updateProjectionMatrix(); }
  }
  function paso(dt, ahora) {
    let mueve = false; for (const k in PZ) { const p = PZ[k], m = p.on ? 1 : 0; if (p.t !== m) { p.t = reduce ? m : p.on ? Math.min(1, p.t + dt / .75) : Math.max(0, p.t - dt / .4); mueve = true; } }
    const em = PZ.bipode.on ? 1 : 0; if (enc !== em) { enc = reduce ? em : em ? Math.min(1, enc + dt / .9) : Math.max(0, enc - dt / .9); mueve = true; }
    if (Math.abs(vmeta - vueltas) > .002) { vueltas += lim(vmeta - vueltas, -dt * 1.1, dt * 1.1); mueve = true; }
    if (meta !== null) { const d = Math.atan2(Math.sin(meta - giro), Math.cos(meta - giro)); giro += d * Math.min(1, dt * 4.5); if (Math.abs(d) < .01) meta = null; mueve = true; }
    else if (!dedo && !reduce && ahora > sigue) { giro += dt * .3; mueve = true; }
    return mueve;
  }
  function cuadro(ahora) {
    requestAnimationFrame(cuadro); const dt = Math.min(.05, (ahora - ult) / 1000); ult = ahora; if (!vis || document.hidden) return;
    if (canvas.clientWidth !== ancho || canvas.clientHeight !== alto) pend = true;
    if (!paso(dt, ahora) && !pend && !dedo) return; pend = false; mesa.rotation.y = giro; colocar(); encuadre(); R.render(S, cam);
    if (!listo) { listo = true; caja.classList.add('listo'); }
  }
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; pend = true; }).observe(canvas);
  canvas.addEventListener('pointerdown', e => { dedo = { x: e.clientX, y: e.clientY, g: giro, a: alza }; meta = null; canvas.setPointerCapture(e.pointerId); caja.classList.add('tocada'); });
  canvas.addEventListener('pointermove', e => { if (!dedo) return; giro = dedo.g + (e.clientX - dedo.x) * .0085; if (e.pointerType === 'mouse') alza = lim(dedo.a + (e.clientY - dedo.y) * .005, -.1, 1.1); pend = true; });
  const suelta = () => { if (dedo) { dedo = null; sigue = performance.now() + 3000; } }; canvas.addEventListener('pointerup', suelta); canvas.addEventListener('pointercancel', suelta);
  canvas.addEventListener('keydown', e => { const d = { ArrowLeft: -.2, ArrowRight: .2 }[e.key]; if (d) { e.preventDefault(); giro += d; meta = null; sigue = performance.now() + 3000; pend = true; } });
  document.fonts?.ready.then(pide);

  const pon = (k, v, mira = true) => { const p = PZ[k]; if (!p || p.on === v) return; p.on = v; pend = true; if (v && mira) { meta = p.giro; sigue = performance.now() + 3000; if (k === 'garras' || k === 'bastidor') vmeta = vmeta > 1 ? 0 : 3; } };
  window.__prensa = { pon, modelo: m => { if (m !== modelo) { modelo = m; pend = true; meta = -.3; sigue = performance.now() + 3000; } }, ver: (g, a) => { giro = g; if (a !== undefined) alza = a; meta = null; sigue = Infinity; pend = true; }, reduce, estado: () => ({ giro, vueltas, llamadas: R.info.render.calls, tri: R.info.render.triangles }) };
  window.dispatchEvent(new Event('prensa')); requestAnimationFrame(cuadro);
}
if (canvas) { try { iniciar(); } catch (e) { console.warn('sin 3D:', e.message); caja.classList.add('sin-3d'); } }
