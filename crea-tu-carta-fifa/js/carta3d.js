// Visor 3D de la carta: vinilo que se dobla, PVC de 3 mm o metacrilato de 3 mm con la impresión detrás.
import * as T from './vendor/three.module.min.js';

const AN = 1, AL = 1.6; // la carta mide 1 x 1,6
const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const GROSOR = { P: 3 / 420, M: 3 / 590, G: 3 / 840 }; // 3 mm de verdad según el tamaño elegido

function estudio(r) { // luces de estudio que se reflejan en el laminado brillo
  const s = new T.Scene(), g = new T.SphereGeometry(20, 24, 16);
  s.add(new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color(.1, .1, .11), side: T.BackSide })));
  const foco = (x, y, z, w, h, f) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(f, f, f), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  foco(-11, 3, 8, 1.7, 17, 8); foco(12, 2, 7, .9, 16, 7); foco(0, 14, 4, 13, 4, 2.4); foco(-6, -2, -13, 2.2, 14, 3.4); foco(9, 4, -11, 1.4, 12, 4);
  const p = new T.PMREMGenerator(r), t = p.fromScene(s, .015).texture; p.dispose(); return t;
}
function bombeo() { // una pizca de curva en el reflejo, como el vinilo de verdad
  const n = 64, d = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4, a = (x / (n - 1) - .5) * .2 + Math.sin(y * .21) * .008, b = (y / (n - 1) - .5) * .16; d[i] = 128 + a * 127; d[i + 1] = 128 + b * 127; d[i + 2] = 254; d[i + 3] = 255; }
  const t = new T.DataTexture(d, n, n); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t;
}
function reverso(tipo) { // la parte de atrás: adhesivo de doble cara o papel protector
  const c = document.createElement('canvas'); c.width = 400; c.height = 640; const x = c.getContext('2d');
  x.fillStyle = tipo === 'sticker' ? '#d3cfc4' : '#dfe0de'; x.fillRect(0, 0, 400, 640);
  if (tipo === 'sticker') { x.strokeStyle = 'rgba(110,104,88,.28)'; x.lineWidth = 2; for (let i = -640; i < 400; i += 44) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 640, 640); x.stroke(); } }
  else for (const y of [130, 270, 410]) { x.fillStyle = '#c3bfb2'; x.fillRect(70, y, 260, 34); x.strokeStyle = '#aeaa9c'; x.strokeRect(70, y, 260, 34); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}

export function visor(lienzo, contornos, { alCargar } = {}) {
  const r = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true });
  r.toneMapping = T.NoToneMapping;
  const s = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, .1, 30), nm = bombeo();
  s.environment = estudio(r); s.add(new T.AmbientLight(0xffffff, 2.1)); // la luz general no se refleja: los oscuros quedan limpios
  const grupo = new T.Group(), piezas = new T.Group(); s.add(grupo); grupo.add(piezas);

  // sombra en el suelo
  const cs = document.createElement('canvas'); cs.width = cs.height = 128; const xs = cs.getContext('2d'), gr = xs.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, 'rgba(0,0,0,.5)'); gr.addColorStop(.5, 'rgba(0,0,0,.2)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); xs.fillStyle = gr; xs.fillRect(0, 0, 128, 128);
  const sombra = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: new T.CanvasTexture(cs), transparent: true, depthWrite: false }));
  sombra.rotation.x = -Math.PI / 2; sombra.position.y = -.93; s.add(sombra);

  const tex = new T.CanvasTexture(document.createElement('canvas')); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = Math.min(8, r.capabilities.getMaxAnisotropy());
  const brillo = { normalMap: nm, normalScale: new T.Vector2(1, 1), clearcoat: 1, clearcoatRoughness: .05, clearcoatNormalMap: nm, roughness: .55, metalness: 0, envMapIntensity: 1 };
  const est = { mat: 'pvc', tam: 'P', cont: 'B', lista: false };

  const cara = (pts, z, atras) => { // tapa plana recortada con el contorno
    const f = new T.Shape(pts.map(([u, v]) => new T.Vector2((u - .5) * AN, (.5 - v) * AL))), g = new T.ShapeGeometry(f), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / AN + .5, p.getY(i) / AL + .5);
    if (atras) { g.rotateY(Math.PI); } g.translate(0, 0, z); return g;
  };
  const canto = (pts, z0, z1) => {
    const pos = [], nor = [], n = pts.length, q = pts.map(([u, v]) => [(u - .5) * AN, (.5 - v) * AL]);
    let area = 0; q.forEach((a, i) => { const b = q[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }); const sg = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) { const a = q[i], b = q[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = sg * dy / l, ny = -sg * dx / l;
      for (const [c, z] of [[a, z0], [b, z0], [b, z1], [a, z0], [b, z1], [a, z1]]) { pos.push(c[0], c[1], z); nor.push(nx, ny, 0); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); return g;
  };
  let hoja = null, pelado = 0;
  function dobla(k) { // el vinilo se comba y se despega por una esquina
    if (!hoja) return; const p = hoja.attributes.position, b = hoja.userData.base, dx = .75, dy = -.66, R = .26;
    for (let i = 0; i < p.count; i++) { const x = b[i * 3], y = b[i * 3 + 1]; let z = .03 * Math.sin(y * 2.3 + .5) * k + .02 * Math.sin(x * 3) * k, X = x, Y = y; const d = x * dx + y * dy, t = d - (.74 - .36 * k);
      if (t > 0) { const a = t / R, c = R * Math.sin(a) - t; X += dx * c; Y += dy * c; z += R * (1 - Math.cos(a)); } p.setXYZ(i, X, Y, z); }
    p.needsUpdate = true; hoja.computeVertexNormals();
  }
  function monta() {
    piezas.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); piezas.clear(); hoja = null;
    const pts = contornos[est.cont], d = GROSOR[est.tam] * AL, add = (g, m, orden = 0) => { const o = new T.Mesh(g, m); o.renderOrder = orden; piezas.add(o); return o; };
    if (est.mat === 'sticker') {
      hoja = new T.PlaneGeometry(AN, AL, 48, 76); hoja.userData.base = hoja.attributes.position.array.slice(); pelado = reducido ? 1 : 0; dobla(pelado);
      add(hoja, new T.MeshPhysicalMaterial({ ...brillo, map: tex, color: new T.Color(1.12, 1.12, 1.12), alphaTest: .5, alphaToCoverage: true, clearcoatRoughness: .09 }));
      const b = new T.MeshStandardMaterial({ map: reverso('sticker'), alphaMap: null, roughness: .8, side: T.BackSide, alphaTest: .5, alphaToCoverage: true });
      b.onBeforeCompile = h => { h.uniforms.uA = { value: tex }; h.fragmentShader = 'uniform sampler2D uA;\n' + h.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.a = texture2D(uA, vMapUv).a;'); };
      add(hoja, b);
    } else if (est.mat === 'pvc') {
      add(cara(pts, d / 2), new T.MeshPhysicalMaterial({ ...brillo, map: tex, color: new T.Color(1.12, 1.12, 1.12) }));
      add(cara(pts, -d / 2, true), new T.MeshStandardMaterial({ map: reverso('pvc'), roughness: .7 }));
      add(canto(pts, -d / 2, d / 2), new T.MeshStandardMaterial({ color: '#ffffff', roughness: .6, side: T.DoubleSide }));
    } else { // metacrilato: se imprime por detrás y delante queda el cristal
      add(cara(pts, -d / 2 + .0006), new T.MeshStandardMaterial({ map: tex, roughness: .5, envMapIntensity: 1.02 }));
      add(cara(pts, -d / 2, true), new T.MeshStandardMaterial({ map: reverso('premium'), roughness: .7 }));
      add(canto(pts, -d / 2, d / 2), new T.MeshPhysicalMaterial({ color: '#c9fff6', emissive: '#5fd6c4', emissiveIntensity: .55, roughness: .08, clearcoat: 1, transparent: true, opacity: .78, side: T.DoubleSide, depthWrite: false, envMapIntensity: 1.5 }), 1);
      add(cara(pts, d / 2), new T.MeshPhysicalMaterial({ color: '#000000', roughness: .02, clearcoat: 1, clearcoatRoughness: 0, normalMap: nm, normalScale: new T.Vector2(.35, .35), clearcoatNormalMap: nm, clearcoatNormalScale: new T.Vector2(.35, .35), transparent: true, blending: T.AdditiveBlending, depthWrite: false, envMapIntensity: .7 }), 2);
    }
  }

  // movimiento: gira solo y sin parar; se para al tocarlo y vuelve a los 3 s
  let giro = -.45, cab = .04, v = 0, tocando = false, pausa = 0, frente = 0, vuelta = null, zoom = 1, pose = null, visible = true, previo = performance.now(), px = 0, py = 0;
  const caraDelante = a => { const c = Math.cos(a); return c > 0 ? 1 : 1 + 2.4 * -c; };
  lienzo.style.touchAction = 'pan-y';
  lienzo.addEventListener('pointerdown', e => { tocando = true; px = e.clientX; py = e.clientY; v = 0; frente = 0; lienzo.setPointerCapture(e.pointerId); });
  lienzo.addEventListener('pointermove', e => { if (!tocando) return; const dx = e.clientX - px, dy = e.clientY - py; px = e.clientX; py = e.clientY; giro += dx * .011; v = dx * .011 * 60; cab = Math.max(-.5, Math.min(.5, cab + dy * .006)); });
  const suelta = () => { if (tocando) { tocando = false; pausa = performance.now() + 3000; } };
  lienzo.addEventListener('pointerup', suelta); lienzo.addEventListener('pointercancel', suelta);

  function mide() { const w = lienzo.clientWidth, h = lienzo.clientHeight; if (!w || !h) return; r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(w, h, false); cam.aspect = w / h; const t = Math.tan(cam.fov * Math.PI / 360), alto = 2.06, ancho = 1.3; cam.position.set(0, .06, Math.max(alto / 2 / t, ancho / 2 / t / cam.aspect) / zoom); cam.lookAt(0, -.05, 0); cam.updateProjectionMatrix(); }
  new ResizeObserver(mide).observe(lienzo); mide();
  new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(lienzo);

  function paso(t) {
    requestAnimationFrame(paso); const dt = Math.min(.05, (t - previo) / 1000); previo = t; if (!visible || !est.lista || document.hidden) return;
    if (hoja && pelado < 1) { pelado = Math.min(1, pelado + dt * 1.6); dobla(1 - Math.pow(1 - pelado, 3)); }
    let extra = 0;
    if (vuelta) { const k = Math.min(1, (t - vuelta.t0) / 1000), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; extra = e * Math.PI * 2; if (!vuelta.hecho && e >= .5) { vuelta.hecho = true; vuelta.fn(); } if (k >= 1) { vuelta = null; extra = 0; } }
    if (!tocando) {
      if (Math.abs(v) > .02 && t < pausa) { giro += v * dt; v *= Math.pow(.05, dt); }
      else if (t < frente) { const o = Math.round(giro / (Math.PI * 2)) * Math.PI * 2 + (reducido ? -.16 : Math.sin(t / 900) * .2); giro += (o - giro) * Math.min(1, dt * 5); cab += (.03 - cab) * dt * 3; }
      else if (t > pausa && !reducido) { giro += .35 * caraDelante(giro) * dt; cab += (.05 - cab) * dt; }
    }
    pinta(extra, reducido ? 0 : Math.sin(t / 1100) * .012);
  }
  function pinta(extra = 0, flota = 0) {
    if (pose) { grupo.rotation.set(pose.cab, pose.giro, pose.rol || 0); piezas.position.set(pose.x || 0, pose.y || 0, 0); sombra.visible = false; }
    else { grupo.rotation.set(cab, giro + extra, 0); piezas.position.set(0, flota, 0); const c = Math.abs(Math.cos(giro + extra)); sombra.rotation.z = 0; sombra.scale.set(.35 + 1.05 * c, .22 + .4 * (1 - c), 1); }
    r.render(s, cam);
  }
  requestAnimationFrame(paso);

  return {
    est,
    textura(c) { if (tex.image !== c) { tex.dispose(); tex.image = c; } tex.needsUpdate = true; if (!est.lista) { est.lista = true; monta(); pinta(); alCargar && alCargar(); } },
    pon(o) { let k = false; for (const n of ['mat', 'tam', 'cont']) if (o[n] && est[n] !== o[n]) { est[n] = o[n]; k = true; } if (k && est.lista) monta(); },
    vuelta(fn) { if (reducido) return fn(); if (vuelta && !vuelta.hecho) vuelta.fn(); vuelta = { t0: performance.now(), fn, hecho: false }; },
    frente(ms = 3000) { const t = performance.now(); frente = t + ms; pausa = Math.max(pausa, frente); },
    pose(p, z = 1) { pose = p; zoom = z; mide(); pinta(); },
    giro: () => giro
  };
}
