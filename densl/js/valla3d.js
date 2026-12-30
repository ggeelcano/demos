// La MOVIT 2000 en 3D: gira sola, cambia de color, lleva el logo impreso y se engancha en fila.
import * as T from './vendor/three.module.min.js';

export const COLORES = [
  { id: 'rojo', n: 'Rojo', c: '#c8102e', tinta: '#ffffff' },
  { id: 'azul', n: 'Azul', c: '#0a5ccc', tinta: '#ffffff' },
  { id: 'amarillo', n: 'Amarillo', c: '#f5c400', tinta: '#15181b' },
  { id: 'verde', n: 'Verde', c: '#0d6b45', tinta: '#ffffff' },
  { id: 'naranja', n: 'Naranja', c: '#ea5414', tinta: '#15181b' },
  { id: 'blanco', n: 'Blanco', c: '#eef0ee', tinta: '#15181b' },
  { id: 'negro', n: 'Negro', c: '#23292b', tinta: '#ffffff' },
];
const MAX = 64;                                  // tope de vallas dibujadas
const RAIZ = new URL('../3d/', import.meta.url);

async function lee(f) {
  const r = await fetch(new URL(f, RAIZ)); if (!r.ok) throw new Error(f + ' ' + r.status);
  const b = await r.arrayBuffer(), h = new DataView(b), nV = h.getUint32(0, true), nI = h.getUint32(4, true);
  const p = new Int16Array(b, 8, nV * 3), q = new Uint8Array(b, 8 + nV * 6, nV * 4), s = new Int8Array(b, 8 + nV * 6, nV * 4);
  const pos = new Float32Array(nV * 3), nor = new Float32Array(nV * 3), ao = new Float32Array(nV);
  for (let i = 0; i < nV * 3; i++) pos[i] = p[i] / 32767 * 1.05;
  for (let i = 0; i < nV; i++) { nor[i * 3] = s[i * 4] / 127; nor[i * 3 + 1] = s[i * 4 + 1] / 127; nor[i * 3 + 2] = s[i * 4 + 2] / 127; ao[i] = q[i * 4 + 3] / 255; }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('ao', new T.BufferAttribute(ao, 1));
  g.setIndex(new T.BufferAttribute(new Uint16Array(b.slice(8 + nV * 10, 8 + nV * 10 + nI * 2)), 1)); return g;
}

// plató: paredes claras, un techo de luz grande y dos pantallas a los lados
function plato(renderer) {
  const s = new T.Scene(), caja = (w, h, d, x, y, z, i, c = 0xffffff) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i) })); m.position.set(x, y, z); s.add(m); return m; };
  const sala = caja(12, 7, 12, 0, 2.6, 0, .46, 0xe9eef3); sala.material.side = T.BackSide;
  caja(12, .1, 12, 0, -.85, 0, .5, 0xe3e6e8);
  caja(6, .1, 2.4, .4, 5.6, 1.4, 11); caja(.1, 3.4, 3.4, -5.6, 2.6, 1.6, 6.5, 0xf3f8ff); caja(.1, 3.8, 1, 5.6, 2.4, 2.8, 8.5, 0xfff6ea); caja(3.2, 1.1, .1, -1.6, 3.3, 5.7, 3.6);
  caja(2.6, 4, .1, 3.6, 1.6, -5.7, .16, 0x5c6b78); caja(2.2, 4, .1, -4.2, 1.6, -5.7, .2, 0x5c6b78);
  const g = new T.PMREMGenerator(renderer), t = g.fromScene(s, .025).texture; g.dispose(); return t;
}

export async function crea(lienzo, op = {}) {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const movil = matchMedia('(pointer: coarse)').matches || innerWidth < 760;
  const renderer = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.toneMapping = T.NeutralToneMapping; renderer.toneMappingExposure = 1.0; renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  const escena = new T.Scene(); escena.environment = plato(renderer); escena.environmentIntensity = .95;
  const cam = new T.PerspectiveCamera(26, 4 / 3, .1, 220);
  const sol = new T.DirectionalLight(0xfffaf2, 1.75); sol.castShadow = true; sol.shadow.mapSize.setScalar(movil ? 1024 : 2048); sol.shadow.bias = -.0004; sol.shadow.normalBias = .006; escena.add(sol, sol.target);

  const [geo, tex] = await Promise.all([lee('valla.bin'), new T.TextureLoader().loadAsync(new URL('suelo.webp', RAIZ).href)]);
  tex.colorSpace = T.SRGBColorSpace;

  const U = { uNuevo: { value: new T.Color(COLORES[0].c) }, uViejo: { value: new T.Color(COLORES[0].c) }, uCorte: { value: 2 } };
  function material() {
    const m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .34, metalness: 0 });
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float ao;varying float vAo;varying vec3 vLoc;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAo=ao;vLoc=position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAo;varying vec3 vLoc;uniform vec3 uNuevo,uViejo;uniform float uCorte;')
        // el color nuevo entra por las patas y sube, como el plástico en el molde
        .replace('#include <color_fragment>', 'float fr=uCorte+.012*sin(vLoc.x*21.)+.008*sin(vLoc.x*47.+vLoc.z*30.);float k=1.-smoothstep(fr-.004,fr+.004,vLoc.y);diffuseColor.rgb=mix(uViejo,uNuevo,k);float filo=(1.-smoothstep(.0,.035,abs(vLoc.y-fr)))*step(uCorte,1.05);')
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nvec3 gr=floor(vLoc*900.);roughnessFactor+=.05*(fract(sin(dot(gr,vec3(12.9898,78.233,37.719)))*43758.5453)-.5);roughnessFactor=mix(roughnessFactor,.14,filo);')
        .replace('#include <aomap_fragment>', `float oc=vAo;vec3 al=diffuseColor.rgb;vec3 a1=2.0404*al-.3324,b1=-4.7951*al+.6417,c1=2.7552*al+.6903;vec3 mb=max(vec3(oc),((oc*a1+b1)*oc+c1)*oc);
          reflectedLight.indirectDiffuse*=mb;reflectedLight.directDiffuse*=mix(vec3(1.),mb,.4);
          reflectedLight.indirectSpecular*=clamp(pow(clamp(dot(geometryNormal,geometryViewDir),0.,1.)+oc,exp2(-16.*material.roughness-1.))-1.+oc,0.,1.);`)
        .replace('#include <opaque_fragment>', 'outgoingLight+=uNuevo*filo*.35;\n#include <opaque_fragment>');
    }; return m;
  }
  const mat = material();
  const prin = new T.Group(); escena.add(prin);                          // la valla protagonista
  const malla = new T.Mesh(geo, mat); malla.castShadow = malla.receiveShadow = true; prin.add(malla);
  const matSuelo = new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: .95, toneMapped: false });
  const geoSuelo = new T.PlaneGeometry(2.6, 1.2).rotateX(-Math.PI / 2); const roce = new T.Mesh(geoSuelo, matSuelo); roce.position.y = .002; prin.add(roce);
  const piso = new T.Mesh(new T.PlaneGeometry(240, 240).rotateX(-Math.PI / 2), new T.ShadowMaterial({ opacity: .2, color: 0x0c1722 })); piso.receiveShadow = true; escena.add(piso);

  /* logo impreso a las dos caras del cuadro de 30 x 30 */
  const lz = document.createElement('canvas'); lz.width = lz.height = 768; const tl = new T.CanvasTexture(lz); tl.colorSpace = T.SRGBColorSpace; tl.anisotropy = 8;
  const ml = new T.MeshStandardMaterial({ map: tl, transparent: true, roughness: .5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const gl = new T.PlaneGeometry(.30, .30); const cara = new T.Mesh(gl, ml), cruz = new T.Mesh(gl, ml); cara.position.set(0, .766, .0129); cruz.position.set(0, .766, -.0129); cruz.rotation.y = Math.PI; prin.add(cara, cruz);

  /* fila: cada valla mete su espiga en la anilla de la anterior */
  let lejos = null, cerca = null, suelos = null, caras = null, pies = null, geoPie = null, conPies = false;
  const d = new T.Object3D(), M = new T.Matrix4(), M2 = new T.Matrix4(); const vivo = new Float32Array(MAX); let n = 1, visto = 1, abre = 0;
  const ang = k => -(1.25 - .795 * Math.cos(k * .335)), sitio = [];
  for (let k = 0, x = 0, z = 0; k < MAX; k++) { if (k) { const a = ang(k - 1), b = ang(k); x -= .975 * Math.cos(a) + .962 * Math.cos(b); z += .975 * Math.sin(a) + .962 * Math.sin(b); } sitio.push({ x, z, a: ang(k) }); }
  let cargando = null;
  const preparaFila = () => cargando ||= (async () => {
    const g2 = await lee('valla-lejos.bin'), m2 = material(); const inst = (g, m, s) => { const i = new T.InstancedMesh(g, m, MAX); i.count = 0; i.frustumCulled = false; i.castShadow = i.receiveShadow = !!s; escena.add(i); return i; };
    cerca = inst(geo, m2, true); lejos = inst(g2, m2, true); suelos = inst(geoSuelo, matSuelo); caras = inst(gl, ml);
  })();
  const conAo = m => { m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float ao;varying float vAo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAo=ao;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAo;').replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse*=vAo;reflectedLight.indirectSpecular*=vAo;'); }; return m; };
  const preparaPies = async () => { if (geoPie) return; geoPie = await lee('pie.bin'); pies = new T.InstancedMesh(geoPie, conAo(new T.MeshStandardMaterial({ color: 0x2a2e31, roughness: .8 })), MAX * 2); pies.count = 0; pies.frustumCulled = false; pies.castShadow = true; escena.add(pies); };

  /* estado */
  let giro = op.angulo ?? -.62, vel = 0, tocado = -1e9, arrastra = false, px = 0, ultimo = 0, corre = false, visible = true, suben = null, idColor = 0, auto = !quieto, tAuto = 0, entra = 0, fps = [], dpr = Math.min(devicePixelRatio || 1, movil ? 1.75 : 2);
  const VEL = 24 * Math.PI / 180;
  const elast = t => t >= 1 ? 1 : 1 - Math.pow(1 - t, 3) * (1 - 1.9 * t);
  function tam() { const r = lienzo.parentElement.getBoundingClientRect(); if (!r.width) return; renderer.setPixelRatio(dpr); renderer.setSize(r.width, r.height, false); cam.aspect = r.width / r.height; cam.updateProjectionMatrix(); pinta(); }

  function camara() { // de una valla sola a la fila que se pierde al fondo
    const f = abre, as = cam.aspect, tg = Math.tan(cam.fov * Math.PI / 360);
    const d1 = Math.max(1.13 / (tg * as) + .22, .66 / tg);
    const k = Math.min(1, Math.max(0, Math.log2(Math.max(1, visto)) - 1) / 1.35), z = Math.max(1, 1.3 / as), mz = (a, b) => a.map((v, i) => v + (b[i] - v) * k);
    const T1 = [0, .46, 0], P1 = [0, 1.18, d1], P2 = mz([.5, 1.35, 5.4 * z], [.92, 3.0, 8.9 * z]), T2 = mz([-.55, .42, 0], [-2.64, .44, -4.25]);
    cam.position.set(...P1.map((v, i) => v + (P2[i] - v) * f)); cam.lookAt(...T1.map((v, i) => v + (T2[i] - v) * f));
    const ex = 1.35 + f * (2.4 + 13 * k), c = sol.shadow.camera; if (Math.abs(c.right - ex) > .02) { c.left = -ex; c.right = ex; c.top = ex; c.bottom = -ex; c.near = .5; c.far = 14 + 40 * f; c.updateProjectionMatrix(); }
    const cx = -f * (1.2 + 8 * k), cz = -f * (.8 + 6 * k), e = 1 + 3 * f; sol.target.position.set(cx, .4, cz); sol.position.set(cx + 1.7 * e, .4 + 3.6 * e, cz + 2.6 * e);
  }
  function fila(dt) {
    let nc = 0, nl = 0, ns = 0, nf = 0, np = 0; const tope = Math.min(MAX, n);
    for (let k = 1; k < MAX; k++) { const v0 = vivo[k]; if (k < tope) { if (v0 < 1 && (k === 1 || vivo[k - 1] > .22)) vivo[k] = Math.min(1, v0 + dt * (3.2 + tope * .12)); } else if (v0 > 0) vivo[k] = Math.max(0, v0 - dt * 7); }
    if (cerca) {
      for (let k = 1; k < MAX; k++) {
        const v = vivo[k]; if (v <= 0) continue; const s = sitio[k], e = elast(v); d.rotation.order = 'YXZ';
        d.position.set(s.x, (1 - e) * .62, s.z); d.rotation.set((1 - e) * -.22, s.a, 0); d.scale.setScalar(Math.min(1, .3 + v * 2)); d.updateMatrix();
        if (k < (movil ? 3 : 6)) cerca.setMatrixAt(nc++, d.matrix); else lejos.setMatrixAt(nl++, d.matrix);
        if (k < 14) { M.makeTranslation(0, .766, .0129); caras.setMatrixAt(nf++, M2.multiplyMatrices(d.matrix, M)); }
        if (conPies && pies && v > .9) for (const x of [-.655, .655]) { M.makeTranslation(x, 0, 0); pies.setMatrixAt(np++, M2.multiplyMatrices(d.matrix, M)); }
        if (v > .5) { d.position.y = .003; d.rotation.x = 0; d.updateMatrix(); suelos.setMatrixAt(ns++, d.matrix); }
      }
      cerca.count = nc; lejos.count = nl; suelos.count = ns; caras.count = nf; for (const i of [cerca, lejos, suelos, caras]) i.instanceMatrix.needsUpdate = true;
    }
    if (pies) { if (conPies) { prin.rotation.y = giro; prin.updateMatrix(); for (const x of [-.655, .655]) { M.makeTranslation(x, 0, 0); pies.setMatrixAt(np++, M2.multiplyMatrices(prin.matrix, M)); } } pies.count = np; pies.instanceMatrix.needsUpdate = true; }
  }
  function pinta() { prin.rotation.y = giro; prin.updateMatrixWorld(); camara(); renderer.render(escena, cam); }
  function cuadro(t) {
    if (!corre) return; requestAnimationFrame(cuadro);
    const dt = Math.min(.2, Math.max(0, t - ultimo) / 1000 || .016); ultimo = t;
    if (fps && t > entra + 900) { fps.push(dt); if (fps.length > 45) { fps.sort((a, b) => a - b); if (fps[22] > .03 && dpr > 1) { dpr = Math.max(1, dpr * .72); fps = []; tam(); } else fps = null; } }
    const juntas = n > 1 ? 1 : 0; abre += (juntas - abre) * (1 - Math.exp(-dt * 4.2)); if (Math.abs(juntas - abre) < .001) abre = juntas;
    visto += (Math.min(MAX, n) - visto) * (1 - Math.exp(-dt * 3.4));
    if (juntas) { // al enganchar, la valla se coloca en su sitio de la fila
      let df = (sitio[0].a - giro) % (Math.PI * 2); if (df > Math.PI) df -= 2 * Math.PI; if (df < -Math.PI) df += 2 * Math.PI; giro += df * (1 - Math.exp(-dt * 5)); vel = 0;
    } else if (!arrastra) {
      const suelta = t - tocado > 3000, meta = quieto || !suelta ? 0 : VEL; vel += (meta - vel) * (1 - Math.exp(-dt * (suelta ? 2 : 3.2))); giro += vel * dt;
    }
    if (suben) { suben.t += dt / .95; const x = Math.min(1, suben.t), e = x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; U.uCorte.value = -.05 + 1.12 * e; if (x >= 1) { U.uCorte.value = 2; U.uViejo.value.copy(U.uNuevo.value); suben = null; } }
    if (auto && !arrastra && n === 1) { tAuto += dt; if (tAuto > 4.6) { tAuto = 0; ponColor((idColor + 1) % COLORES.length, true); } }
    fila(dt); pinta();
  }
  const anda = () => { const v = visible && !document.hidden; if (v && !corre) { corre = true; ultimo = performance.now(); entra ||= ultimo; requestAnimationFrame(cuadro); } else if (!v) corre = false; };
  new IntersectionObserver(e => { visible = e[e.length - 1].isIntersecting; anda(); }, { rootMargin: '80px' }).observe(lienzo); document.addEventListener('visibilitychange', anda);

  const claro = h => { const c = new T.Color(h); return .2126 * c.r + .7152 * c.g + .0722 * c.b > .22; };
  function ponColor(i, solo = false) {
    if (!solo) auto = false; let info;
    if (typeof i === 'number') { info = COLORES[i]; idColor = i; } else info = { id: 'propio', n: 'Tu color', c: i, tinta: claro(i) ? '#15181b' : '#ffffff' };
    if (suben) U.uViejo.value.lerp(U.uNuevo.value, suben.t > .5 ? 1 : 0); else U.uViejo.value.copy(U.uNuevo.value);
    U.uNuevo.value.set(info.c); if (quieto) { U.uViejo.value.set(info.c); U.uCorte.value = 2; } else { suben = { t: 0 }; U.uCorte.value = -.05; }
    op.alColor?.(info, solo); if (!corre) pinta();
  }

  // dedo o ratón: gira en horizontal; el desplazamiento vertical de la página sigue funcionando
  lienzo.style.touchAction = 'pan-y';
  lienzo.addEventListener('pointerdown', e => { if (n > 1) return; arrastra = true; px = e.clientX; tocado = performance.now(); lienzo.setPointerCapture(e.pointerId); lienzo.classList.add('cogida'); });
  lienzo.addEventListener('pointermove', e => { if (!arrastra) return; const g = (e.clientX - px) * 5.2 / lienzo.clientWidth; px = e.clientX; giro += g; vel = g * 26; tocado = performance.now(); if (!corre) pinta(); });
  const suelta = () => { if (!arrastra) return; arrastra = false; tocado = performance.now(); vel = Math.max(-5, Math.min(5, vel)); lienzo.classList.remove('cogida'); };
  lienzo.addEventListener('pointerup', suelta); lienzo.addEventListener('pointercancel', suelta);
  lienzo.addEventListener('keydown', e => { const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!s || n > 1) return; e.preventDefault(); giro += s * .22; vel = 0; tocado = performance.now(); if (!corre) pinta(); });
  new ResizeObserver(tam).observe(lienzo.parentElement); tam(); await renderer.compileAsync(escena, cam); pinta(); anda();

  return {
    COLORES, ponColor,
    paraAuto() { auto = false; },
    ponLogo(dibuja) { const g = lz.getContext('2d'); g.clearRect(0, 0, 768, 768); dibuja?.(g, 768); tl.needsUpdate = true; if (!corre) pinta(); },
    async ponUnidades(u) {
      n = Math.max(1, Math.round(u)); if (n > 1) { auto = false; await preparaFila(); }
      if (quieto) { for (let k = 1; k < MAX; k++) vivo[k] = k < Math.min(MAX, n) ? 1 : 0; abre = n > 1 ? 1 : 0; visto = Math.min(MAX, n); if (n > 1) giro = sitio[0].a; }
      if (!corre) { fila(.016); pinta(); }
    },
    async ponPies(v) { conPies = v; if (v) await preparaPies(); if (!corre) { fila(.001); pinta(); } },
    foto(tipo = 'image/webp', q = .9) { fila(0); pinta(); return lienzo.toDataURL(tipo, q); },
    estado: () => ({ n, giro: +giro.toFixed(3), corre, dpr, idColor, tri: renderer.info.render.triangles, vivas: vivo.reduce((a, b) => a + (b > 0 ? 1 : 0), 1) }),
    ponGiro(a) { giro = a; vel = 0; tocado = performance.now() + 1e9; pinta(); },
  };
}
