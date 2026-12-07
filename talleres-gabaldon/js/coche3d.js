// Coche 3D en tiempo real: golpe -> chapa -> aparejo -> pintura -> pulido -> listo.
// Todo el efecto va en el shader de la carrocería; el avance lo marca el scroll (window.gbT, de 0 a 5).
import * as THREE from 'three';
import { GLTFLoader } from './vendor/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from './vendor/addons/loaders/DRACOLoader.js';
import { RoomEnvironment } from './vendor/addons/environments/RoomEnvironment.js';

const canvas = document.getElementById('coche');
const stage = canvas && canvas.closest('.stage');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

function fallo() { document.documentElement.classList.add('sin-3d'); }

if (canvas) {
  try { init(); } catch (e) { console.warn(e); fallo(); }
}

function init() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;
  const movil = matchMedia('(max-width: 760px)').matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, movil ? 1.6 : 1.75));

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);

  // ---------- Uniforms del efecto de reparación ----------
  const U = {
    uC: { value: new THREE.Vector3() },      // centro del golpe (espacio local de la carrocería)
    uR: { value: 1 },                        // radio del golpe (local)
    uAL: { value: new THREE.Vector3(0, 0, 1) }, // eje largo del coche (local)
    uAU: { value: new THREE.Vector3(0, 1, 0) }, // eje vertical (local)
    uDepth: { value: 0.05 },                 // profundidad de la abolladura (local)
    uLmin: { value: 0 }, uLmax: { value: 1 },// extremos del coche en el eje largo (local)
    uDent: { value: 0 },    // abolladura
    uScr: { value: 0 },     // arañazos y rozaduras
    uSand: { value: 0 },    // lijado (chapa al aire)
    uPrimer: { value: 0 },  // aparejo gris
    uPaint: { value: 0 },   // barrido de pintura
    uShine: { value: 0 },   // brillo del pulido
    uColA: { value: new THREE.Color('#b5121b') },
    uColB: { value: new THREE.Color('#b5121b') },
    uSweep: { value: -1 },  // barrido del cambio de color (0..1)
    uDepthW: { value: 0.05 },
  };

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, metalness: 0.55, roughness: 0.38, clearcoat: 1.0, clearcoatRoughness: 0.04,
  });
  bodyMat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        uniform vec3 uC; uniform float uR; uniform float uDent; uniform float uDepth; uniform vec3 uAL; uniform vec3 uAU;
        varying vec3 vLoc;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vLoc = position;
        {
          vec3 q = (position - uC) / uR;
          float l = dot(q, uAL), u = dot(q, uAU);
          float d = length(vec2(l * 1.0, u * 1.45));
          float bowl = 1.0 - smoothstep(0.0, 1.0, d);
          transformed -= objectNormal * uDent * uDepth * bowl * bowl;
        }`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform vec3 uC; uniform float uR; uniform vec3 uAL; uniform vec3 uAU;
        uniform float uLmin; uniform float uLmax; uniform float uDepthW;
        uniform float uDent; uniform float uScr; uniform float uSand; uniform float uPrimer; uniform float uPaint; uniform float uShine;
        uniform vec3 uColA; uniform vec3 uColB; uniform float uSweep;
        varying vec3 vLoc;
        float gbHash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
        float gbNoise(vec3 x){ vec3 i = floor(x); vec3 f = fract(x); f = f*f*(3.0-2.0*f);
          return mix(mix(mix(gbHash(i+vec3(0,0,0)),gbHash(i+vec3(1,0,0)),f.x), mix(gbHash(i+vec3(0,1,0)),gbHash(i+vec3(1,1,0)),f.x),f.y),
                     mix(mix(gbHash(i+vec3(0,0,1)),gbHash(i+vec3(1,0,1)),f.x), mix(gbHash(i+vec3(0,1,1)),gbHash(i+vec3(1,1,1)),f.x),f.y), f.z); }
        vec3 gbPerturb(vec3 n, vec2 dh, float fd){
          vec3 sp = -vViewPosition; vec3 sx = dFdx(sp); vec3 sy = dFdy(sp);
          vec3 r1 = cross(sy, n); vec3 r2 = cross(n, sx);
          float det = dot(sx, r1) * fd;
          vec3 g = sign(det) * (dh.x * r1 + dh.y * r2);
          return normalize(abs(det) * n - g);
        }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 gq = (vLoc - uC) / uR;
        float gl = dot(gq, uAL), gu = dot(gq, uAU);
        float gn = gbNoise(gq * 2.3);
        float gn2 = gbNoise(gq * 7.0);
        // zonas
        float gDentD = length(vec2(gl * 1.0, gu * 1.45));
        float gDmg = 1.0 - smoothstep(0.72, 1.05, length(vec2(gl * 0.8, gu * 1.35)) + (gn - 0.5) * 0.35);
        float gZone = 1.0 - smoothstep(0.96, 1.04, length(vec2(gl * 0.66, gu * 1.05)) + (gn - 0.5) * 0.10);
        // color base (con barrido de cambio de color de delante a atrás)
        float gL = clamp((dot(vLoc, uAL) - uLmin) / max(uLmax - uLmin, 1e-4), 0.0, 1.0);
        float gSw = smoothstep(uSweep - 0.05, uSweep + 0.05, 1.0 - gL + (gn2 - 0.5) * 0.04);
        vec3 gBase = mix(uColA, uColB, gSw);
        vec3 gCol = gBase;
        float gMet = 0.55, gRou = 0.38, gCC = 1.0;
        // 1) golpe: pintura apagada, rozaduras y arañazos
        float gV = gu * 34.0 + gl * 5.0 + gn * 2.2;
        float gId = floor(gV);
        float gLine = 1.0 - smoothstep(0.06, 0.2, abs(fract(gV) - 0.5));
        float gSeg = smoothstep(0.42, 0.68, gbNoise(vec3(gl * 3.0, gId * 1.7, 2.0)));
        float gScrL = step(0.55, gbHash(vec3(gId, 3.0, 7.0))) * gLine * gSeg;
        float gScuff = smoothstep(0.5, 0.85, gbNoise(vec3(gl * 1.6, gu * 7.0, 3.0))) * gDmg;
        float gChip = smoothstep(0.66, 0.74, gbNoise(gq * 11.0)) * (1.0 - smoothstep(0.25, 0.8, gDentD));
        float gHit = uScr * gDmg;
        gCol = mix(gCol, gCol * 0.72, gHit * 0.6);
        gCol = mix(gCol, vec3(0.07, 0.07, 0.075), gScuff * uScr * 0.8);
        gCol = mix(gCol, vec3(0.86, 0.86, 0.84), gScrL * gHit);
        gCol = mix(gCol, vec3(0.32, 0.33, 0.35), gChip * gHit);
        float gMark = max(gScrL, max(gScuff, gChip)) * gHit;
        gCC = mix(gCC, 0.15, gMark);
        gCC = mix(gCC, 0.75, gHit * 0.4);
        gRou = mix(gRou, 0.65, gMark);
        // 2) lijado: chapa al aire y borde de pintura lijada
        float gSand = uSand * gZone;
        float gBrush = gbNoise(gq * vec3(40.0, 2.0, 40.0)) * 0.12;
        float gRing = smoothstep(0.72, 0.95, length(vec2(gl * 0.66, gu * 1.05)));
        vec3 gMetal = vec3(0.5, 0.51, 0.53) + gBrush;
        gCol = mix(gCol, mix(gMetal, gBase * 0.75 + 0.12, gRing), gSand);
        gMet = mix(gMet, mix(0.95, 0.2, gRing), gSand);
        gRou = mix(gRou, 0.48, gSand);
        gCC = mix(gCC, 0.0, gSand);
        // 3) aparejo gris
        float gPr = uPrimer * gZone;
        gCol = mix(gCol, vec3(0.25, 0.26, 0.275) + (gn2 - 0.5) * 0.025, gPr);
        gMet = mix(gMet, 0.0, gPr);
        gRou = mix(gRou, 0.78, gPr);
        // 4) pintura: barrido con niebla de pulverizado en el frente
        float gSc = (gl + 1.6) / 3.2;
        float gFront = uPaint * 1.25 - 0.1;
        float gPainted = 1.0 - smoothstep(gFront - 0.06, gFront, gSc + (gn - 0.5) * 0.08);
        float gMist = (1.0 - smoothstep(0.0, 0.14, abs(gSc - gFront - 0.05))) * step(0.001, uPaint) * (1.0 - step(0.999, uPaint));
        float gDots = step(0.72, gbHash(floor(vLoc / uR * 90.0))) * gMist;
        float gP = gPainted * step(0.001, uPaint) * gZone;
        gCol = mix(gCol, gBase, max(gP, gDots * gZone * 0.8));
        gMet = mix(gMet, 0.55, gP); gRou = mix(gRou, 0.38, gP); gCC = mix(gCC, 1.0, gP);
        diffuseColor.rgb = gCol;
        // altura para el relieve (abolladura + pliegues), en unidades de mundo
        float gBowl = 1.0 - smoothstep(0.0, 1.0, gDentD);
        float gCrease = exp(-pow((gu - gl * 0.35) * 7.0, 2.0)) * (1.0 - smoothstep(0.25, 1.0, gDentD));
        float gH = -uDent * uDepthW * (gBowl * gBowl * 0.9 + gCrease * 0.35 + (gn2 - 0.5) * gBowl * 0.3);
        gH += uScr * gDmg * gScrL * -0.0008 * (1.0 - uSand);
        vec2 gDH = vec2(dFdx(gH), dFdy(gH)) * 2.6;
        // sombra dentro de la abolladura y brillo en el pliegue
        diffuseColor.rgb *= 1.0 - 0.5 * gBowl * uDent * (1.0 - uSand);
        diffuseColor.rgb += vec3(0.18) * gCrease * uDent * (1.0 - uSand) * smoothstep(0.4, 0.9, gn2);`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = gRou;`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
        metalnessFactor = gMet;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        normal = gbPerturb(normal, gDH, faceDirection);`)
      .replace('#include <clearcoat_normal_fragment_begin>', `#include <clearcoat_normal_fragment_begin>
        clearcoatNormal = gbPerturb(clearcoatNormal, gDH, faceDirection);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        {
          float pos = mix(-0.25, 1.25, uShine);
          float band = exp(-pow((gL - pos + gu * 0.06) * 26.0, 2.0));
          totalEmissiveRadiance += vec3(1.0, 0.97, 0.93) * band * sin(uShine * 3.14159) * 0.42;
        }`)
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
        material.clearcoat *= gCC;`);
  };

  const detailsMat = new THREE.MeshStandardMaterial({ color: 0xd9dce0, metalness: 1.0, roughness: 0.28 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x0a0c0f, metalness: 0.0, roughness: 0.04, transparent: true, opacity: 0.72, envMapIntensity: 1.1, clearcoat: 1 });

  // Sombra de contacto: textura radial hecha con canvas (sin descargas)
  function sombra() {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128);
    gr.addColorStop(0, 'rgba(0,0,0,0.85)'); gr.addColorStop(0.55, 'rgba(0,0,0,0.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }));
    m.rotation.x = -Math.PI / 2; return m;
  }

  // ---------- Estado de cámara ----------
  const st = { az: 0, el: 0.13, dist: 10, tx: 0, ty: 0.55, tz: 0, auto: 0, drag: 0, dragging: false, lastTouch: -1e9 };
  let car = null, body = null, wheels = [], LEN = 4.5, hitW = new THREE.Vector3(), sideSign = 1, frontSign = 1;
  let poses = [];

  const loader = new GLTFLoader();
  const draco = new DRACOLoader();
  draco.setDecoderPath(new URL('./vendor/draco/', import.meta.url).href);
  draco.setDecoderConfig({ type: 'wasm' });
  loader.setDRACOLoader(draco);

  loader.load(new URL('../modelo/coche.glb', import.meta.url).href, (gltf) => {
    car = gltf.scene;
    // fuera distintivos de marca
    ['yellow_trim', 'blue'].forEach(n => { const o = car.getObjectByName(n); if (o) o.visible = false; });
    body = car.getObjectByName('body');
    body.material = bodyMat;
    ['rim_fl', 'rim_fr', 'rim_rr', 'rim_rl', 'trim'].forEach(n => { const o = car.getObjectByName(n); if (o) o.material = detailsMat; });
    const glass = car.getObjectByName('glass'); if (glass) glass.material = glassMat;
    car.traverse(o => { if (o.isMesh && o.material && o.material.name === 'Ferrari_Yellow') o.material = new THREE.MeshStandardMaterial({ color: 0x1a1c20, metalness: 0.6, roughness: 0.35 }); });
    wheels = ['wheel_fl', 'wheel_fr', 'wheel_rl', 'wheel_rr'].map(n => car.getObjectByName(n)).filter(Boolean);

    // normalizar tamaño y posición
    const box = new THREE.Box3().setFromObject(car);
    const size = box.getSize(new THREE.Vector3());
    const longAxisZ = size.z >= size.x;
    LEN = Math.max(size.x, size.z);
    const s = 4.5 / LEN;
    car.scale.setScalar(s);
    car.updateMatrixWorld(true);
    const box2 = new THREE.Box3().setFromObject(car);
    const c2 = box2.getCenter(new THREE.Vector3());
    car.position.set(-c2.x, -box2.min.y, -c2.z);
    car.updateMatrixWorld(true);
    LEN = 4.5;
    scene.add(car);
    const sh = sombra(); sh.scale.set(longAxisZ ? 2.6 : 5.6, longAxisZ ? 5.6 : 2.6, 1); sh.position.y = 0.005; scene.add(sh);

    // ejes: delante e izquierda a partir de la rueda delantera izquierda
    const fl = car.getObjectByName('wheel_fl') || car.getObjectByName('rim_fl');
    const pfl = fl ? fl.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(1, 0, 1);
    const L = longAxisZ ? new THREE.Vector3(0, 0, Math.sign(pfl.z) || 1) : new THREE.Vector3(Math.sign(pfl.x) || 1, 0, 0);
    const S = longAxisZ ? new THREE.Vector3(Math.sign(pfl.x) || 1, 0, 0) : new THREE.Vector3(0, 0, Math.sign(pfl.z) || 1);
    // punto del golpe: aleta/puerta delantera del lado izquierdo, buscado con un rayo contra la carrocería
    const bb = new THREE.Box3().setFromObject(body);
    const h = bb.max.y - bb.min.y;
    const origin = new THREE.Vector3().addScaledVector(L, 0.62).addScaledVector(S, 6); origin.y = bb.min.y + h * 0.42;
    const ray = new THREE.Raycaster(origin, S.clone().negate(), 0, 20);
    const hits = ray.intersectObject(body, false);
    hitW = hits.length ? hits[0].point.clone() : new THREE.Vector3().addScaledVector(L, 0.62).addScaledVector(S, 0.9).setY(origin.y);

    // pasar a espacio local de la carrocería
    const inv = new THREE.Matrix4().copy(body.matrixWorld).invert();
    const nm = new THREE.Matrix3().getNormalMatrix(inv);
    const ws = new THREE.Vector3(); body.matrixWorld.decompose(new THREE.Vector3(), new THREE.Quaternion(), ws);
    const k = ws.x || 1;
    U.uC.value.copy(hitW).applyMatrix4(inv);
    U.uR.value = 0.42 / k;
    U.uDepth.value = 0.055 / k;
    U.uDepthW.value = 0.09;
    U.uAL.value.copy(L).applyMatrix3(nm).normalize();
    U.uAU.value.set(0, 1, 0).applyMatrix3(nm).normalize();
    // extremos en el eje largo (local)
    const pos = body.geometry.attributes.position; let mn = 1e9, mx = -1e9; const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i += 7) { v.fromBufferAttribute(pos, i); const d = v.dot(U.uAL.value); if (d < mn) mn = d; if (d > mx) mx = d; }
    U.uLmin.value = mn; U.uLmax.value = mx;

    sideSign = 1; frontSign = 1;
    // ángulo (azimut) que mira de frente al lado del golpe y al morro
    const azOf = (vx, vz) => Math.atan2(vx, vz);
    const azSide = azOf(S.x, S.z);
    const azFront = azOf(L.x, L.z);
    const mid = (a, b, f) => a + (((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * f; // interpolación por el camino corto
    const az34 = mid(azSide, azFront, 0.42);
    const tgt = hitW.clone();
    poses = [
      { az: az34, el: 0.16, dist: 9.6, tx: 0, ty: 0.6, tz: 0 },                                     // 0 inicio
      { az: mid(azSide, azFront, 0.3), el: 0.2, dist: 7.8, tx: tgt.x * 0.4, ty: 0.6, tz: tgt.z * 0.4 }, // 1 golpe
      { az: mid(azSide, azFront, 0.14), el: 0.12, dist: 7.0, tx: tgt.x * 0.45, ty: 0.58, tz: tgt.z * 0.45 },  // 2 chapa
      { az: mid(azSide, azFront, 0.36), el: 0.24, dist: 7.8, tx: tgt.x * 0.4, ty: 0.6, tz: tgt.z * 0.4 }, // 3 pintura
      { az: azSide, el: 0.06, dist: 9.8, tx: 0, ty: 0.55, tz: 0 },                                    // 4 pulido
      { az: az34 + 0.25, el: 0.18, dist: 9.8, tx: 0, ty: 0.6, tz: 0 },                                // 5 listo
    ];
    st.az = poses[0].az;
    resize();
    frame(performance.now(), true);
    requestAnimationFrame(() => document.documentElement.classList.add('con-3d'));
    window.gbCoche = { ready: true, color, snapshot };
  }, undefined, (e) => { console.warn(e); fallo(); });

  // ---------- Color del cliente ----------
  let sweepT0 = -1;
  function color(hex) {
    if (sweepT0 >= 0) { U.uColA.value.copy(U.uColB.value); }
    U.uColB.value.set(hex);
    sweepT0 = performance.now();
    U.uSweep.value = -0.1;
    st.lastTouch = performance.now() - 2000;
    kick();
  }
  function snapshot(type = 'image/webp', q = 0.8) { renderer.render(scene, camera); return canvas.toDataURL(type, q); }

  // ---------- Arrastrar para girar ----------
  let px = 0;
  canvas.addEventListener('pointerdown', (e) => { st.dragging = true; px = e.clientX; st.lastTouch = performance.now(); kick(); });
  addEventListener('pointermove', (e) => { if (!st.dragging) return; st.drag += (e.clientX - px) * 0.008; px = e.clientX; st.lastTouch = performance.now(); kick(); });
  addEventListener('pointerup', () => { st.dragging = false; st.lastTouch = performance.now(); });
  addEventListener('pointercancel', () => { st.dragging = false; });

  // ---------- Tamaño y encuadre ----------
  let W = 1, H = 1;
  function resize() {
    const r = stage.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    // En escritorio el coche va a la derecha (texto a la izquierda); en móvil, arriba (texto abajo)
    if (W > 900) camera.setViewOffset(W, H, -W * 0.17, 0, W, H);
    else camera.setViewOffset(W, H, 0, H * 0.17, W, H);
    camera.fov = W / H < 0.8 ? 42 : 30;
    camera.updateProjectionMatrix();
    kick();
  }
  addEventListener('resize', resize);

  // ---------- Bucle ----------
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const lerp = (a, b, f) => a + (b - a) * f;
  const lerpAng = (a, b, f) => a + (((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * f;
  let visible = true, running = false, last = performance.now(), tS = 0;
  const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) kick(); }, { rootMargin: '100px' });
  io.observe(stage);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
  function kick() { if (!running && car) { running = true; last = performance.now(); requestAnimationFrame(frame); } }

  function frame(now, once) {
    if (!car) { running = false; return; }
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const tRaw = Math.max(0, Math.min(5, window.gbT || 0));
    // suavizado del avance del scroll para que no vaya a saltos
    tS = once === true ? tRaw : tS + (tRaw - tS) * (1 - Math.exp(-dt * 7));
    const t = tS;

    // efecto de reparación según el paso
    U.uScr.value = sm(0.25, 0.95, t) * (1 - sm(1.45, 1.9, t));
    U.uDent.value = sm(0.3, 1.0, t) * (1 - sm(1.15, 1.75, t));
    U.uSand.value = sm(1.25, 1.75, t);
    U.uPrimer.value = sm(1.8, 2.3, t);
    U.uPaint.value = sm(2.45, 3.25, t);
    U.uShine.value = sm(3.45, 4.35, t);
    if (t < 1.25) { U.uSand.value = 0; }
    // tras pintar ya no se ven las fases anteriores
    if (U.uPaint.value >= 0.999) { U.uSand.value = 0; U.uPrimer.value = 0; }

    // barrido de color elegido
    if (sweepT0 >= 0) {
      const k = (now - sweepT0) / 1400;
      U.uSweep.value = lerp(-0.1, 1.1, Math.min(1, k));
      if (k >= 1) { U.uColA.value.copy(U.uColB.value); U.uSweep.value = -1; sweepT0 = -1; }
    }

    // cámara: mezcla de poses por paso
    const i = Math.min(4, Math.floor(t)), f = sm(0, 1, t - i);
    const a = poses[i], b = poses[i + 1];
    const autoW = reduce ? 0 : Math.max(1 - sm(0.05, 0.6, t), sm(4.35, 4.9, t));
    const idle = (now - st.lastTouch) > 3000 && !st.dragging;
    if (idle && autoW > 0) st.auto += dt * 0.32 * autoW; // ≈18°/s
    if (!idle || autoW === 0) { /* parado mientras lo tocan */ }
    // el giro manual y automático se recogen poco a poco cuando la escena pide un encuadre fijo
    const fixedPull = 1 - autoW;
    if (fixedPull > 0 && !st.dragging) { st.auto *= Math.exp(-dt * 2.2 * fixedPull); st.drag *= Math.exp(-dt * 2.2 * fixedPull); }
    const az = lerpAng(a.az, b.az, f) + st.auto + st.drag;
    const el = lerp(a.el, b.el, f);
    const pd = (p) => p.dist * (W / H < 0.8 ? (p.dist < 9 ? 1.12 : 1.45) : 1);
    const dist = lerp(pd(a), pd(b), f);
    const tx = lerp(a.tx, b.tx, f), ty = lerp(a.ty, b.ty, f), tz = lerp(a.tz, b.tz, f);
    camera.position.set(tx + Math.sin(az) * Math.cos(el) * dist, ty + Math.sin(el) * dist, tz + Math.cos(az) * Math.cos(el) * dist);
    camera.lookAt(tx, ty, tz);

    // ruedas: giran un poco al llegar al final
    const spin = sm(4.6, 5, t);
    if (spin > 0 && !reduce) wheels.forEach(w => { w.rotation.x -= dt * 2.2 * spin * (1 - sm(4.95, 5, t) * 0.0); });

    renderer.render(scene, camera);

    // etiqueta anclada al golpe
    const lab = document.querySelector('.callout');
    if (lab) {
      const p = hitW.clone().project(camera);
      const show = t > 0.55 && t < 3.55;
      lab.style.transform = `translate(${((p.x + 1) / 2 * W).toFixed(1)}px, ${((1 - p.y) / 2 * H).toFixed(1)}px)`;
      lab.classList.toggle('on', show && p.z < 1);
      const txt = t < 1.25 ? 'Golpe en aleta y puerta' : t < 1.85 ? 'Chapa enderezada' : t < 2.45 ? 'Aparejo' : 'Pintura al horno';
      if (lab.dataset.t !== txt) { lab.dataset.t = txt; lab.querySelector('b').textContent = txt; }
    }

    const moving = Math.abs(tRaw - tS) > 0.0005 || (autoW > 0 && !reduce) || sweepT0 >= 0 || st.dragging || spin > 0 || Math.abs(st.auto) > 1e-4 || Math.abs(st.drag) > 1e-4;
    if (once === true) { running = false; return; }
    if (visible && !document.hidden && moving) requestAnimationFrame(frame); else running = false;
  }
  addEventListener('scroll', kick, { passive: true });
  addEventListener('gb-scroll', kick);
}
