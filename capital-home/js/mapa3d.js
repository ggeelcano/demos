// Mapa en relieve del oeste y la sierra de Madrid: foto aérea del IGN sobre las alturas reales,
// con las oficinas y las casas en venta puestas en su sitio.
import * as THREE from 'three';

const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const EX = 2.7, TAU = Math.PI * 2;
const $n = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };

export async function crearMapa(cont, { base = '', alElegir = () => {}, alTocarCasa = () => {}, casas = CH.casas } = {}) {
  const M = CH.mapa, [AN, LA] = M.km, NX = M.NX, NY = M.NY;
  const movil = innerWidth < 760;
  const buf = await (await fetch(base + 'img/mapa/relieve.bin')).arrayBuffer();
  const alturas = new Uint16Array(buf);
  const mx = lon => (lon + 180) / 360, my = lat => { const s = Math.sin(lat * Math.PI / 180); return .5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI); };
  const uvDe = (la, lo) => [(mx(lo) - M.R.x0) / (M.R.x1 - M.R.x0), (my(la) - M.R.y0) / (M.R.y1 - M.R.y0)];
  const h = (i, j) => (alturas[j * NX + i] / 10 - 440) / 1000 * EX;
  const altura = (u, v) => { const fx = Math.min(NX - 1.001, Math.max(0, u * (NX - 1))), fy = Math.min(NY - 1.001, Math.max(0, v * (NY - 1))), i = fx | 0, j = fy | 0, a = fx - i, b = fy - j; return h(i, j) * (1 - a) * (1 - b) + h(i + 1, j) * a * (1 - b) + h(i, j + 1) * (1 - a) * b + h(i + 1, j + 1) * a * b; };
  const punto = (la, lo) => { const [u, v] = uvDe(la, lo); return { x: (u - .5) * AN, z: (v - .5) * LA, y: altura(u, v), dentro: u > .005 && u < .995 && v > .005 && v < .995 }; };

  const ren = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  ren.outputColorSpace = THREE.SRGBColorSpace; ren.toneMapping = THREE.NoToneMapping;
  const cv = ren.domElement; cv.className = 'mapa__lienzo'; cv.setAttribute('aria-hidden', 'true'); cont.appendChild(cv);
  const capa = $n('div', 'mapa__capa'); cont.appendChild(capa);
  const esc = new THREE.Scene();
  const sol = new THREE.DirectionalLight('#fff3e2', 3.3); sol.position.set(-60, 46, 34); esc.add(sol);
  esc.add(new THREE.HemisphereLight('#e8efff', '#6b5a48', 1.75));

  // ---------- terreno ----------
  const paso = movil ? 2 : 1, cols = Math.floor((NX - 1) / paso) + 1, rows = Math.floor((NY - 1) / paso) + 1;
  const pos = new Float32Array(cols * rows * 3), uv = new Float32Array(cols * rows * 2); const ix = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const k = j * cols + i, u = i / (cols - 1), v = j / (rows - 1); pos[k * 3] = (u - .5) * AN; pos[k * 3 + 1] = altura(u, v); pos[k * 3 + 2] = (v - .5) * LA; uv[k * 2] = u; uv[k * 2 + 1] = 1 - v; if (i < cols - 1 && j < rows - 1) ix.push(k, k + cols, k + 1, k + 1, k + cols, k + cols + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(ix); geo.computeVertexNormals();
  const cargar = u => new Promise((ok, no) => new THREE.TextureLoader().load(u, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, ren.capabilities.getMaxAnisotropy()); ok(t); }, undefined, no));
  const aerea = await cargar(base + 'img/mapa/' + (movil ? 'aerea-s.webp' : 'aerea.webp'));
  const negro = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); negro.needsUpdate = true;
  const uni = { tDet: { value: negro }, rDet: { value: new THREE.Vector4(0, 0, 1, 1) }, mDet: { value: 0 } };
  const mat = new THREE.MeshLambertMaterial({ map: aerea });
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, uni);
    s.fragmentShader = 'uniform sampler2D tDet; uniform vec4 rDet; uniform float mDet;\n' + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      vec2 dd = (vMapUv - rDet.xy) / (rDet.zw - rDet.xy);
      float bb = smoothstep(0.0, 0.1, dd.x) * smoothstep(1.0, 0.9, dd.x) * smoothstep(0.0, 0.1, dd.y) * smoothstep(1.0, 0.9, dd.y);
      diffuseColor.rgb = mix(diffuseColor.rgb, texture2D(tDet, clamp(dd, 0.0, 1.0)).rgb, bb * mDet);`);
  };
  const suelo = new THREE.Mesh(geo, mat); esc.add(suelo);

  // ---------- peana ----------
  {
    const FON = -1.7, borde = []; const pt = (i, j) => [pos[(j * cols + i) * 3], pos[(j * cols + i) * 3 + 1], pos[(j * cols + i) * 3 + 2]];
    for (let i = 0; i < cols - 1; i++) borde.push(pt(i, rows - 1)); for (let j = rows - 1; j > 0; j--) borde.push(pt(cols - 1, j)); for (let i = cols - 1; i > 0; i--) borde.push(pt(i, 0)); for (let j = 0; j < rows - 1; j++) borde.push(pt(0, j));
    const p = [], c = [], x = []; const tierra = new THREE.Color('#a9835c'), roca = new THREE.Color('#5d4636');
    borde.forEach(([a, b, d]) => { p.push(a, b, d, a, FON, d); c.push(tierra.r, tierra.g, tierra.b, roca.r, roca.g, roca.b); });
    const n = borde.length; for (let i = 0; i < n; i++) { const k = (i + 1) % n; x.push(i * 2, i * 2 + 1, k * 2, k * 2, i * 2 + 1, k * 2 + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(x); g.computeVertexNormals();
    esc.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })));
    const pe = new THREE.Mesh(new THREE.BoxGeometry(AN + 2.4, 1.1, LA + 2.4), new THREE.MeshLambertMaterial({ color: '#eed5b3' })); pe.position.y = FON - .5; esc.add(pe);
  }

  // ---------- casitas ----------
  const geoCasa = (() => {
    const g = new THREE.BufferGeometry(), p = [], c = []; const gris = new THREE.Color('#d5dbe8'), par = new THREE.Color('#ffffff'), tej = new THREE.Color('#f0642a'), tej2 = new THREE.Color('#c9481a'), tri = (a, b, d, col) => { p.push(...a, ...b, ...d); for (let i = 0; i < 3; i++) c.push(col.r, col.g, col.b); }, cua = (a, b, d, e, col) => { tri(a, b, d, col); tri(a, d, e, col); };
    const x = .5, z = .42, y = .52, t = .95, s = .08, yb = -.35;
    cua([-x, yb, z], [x, yb, z], [x, y, z], [-x, y, z], par); cua([x, yb, -z], [-x, yb, -z], [-x, y, -z], [x, y, -z], par); cua([x, yb, z], [x, yb, -z], [x, y, -z], [x, y, z], gris); cua([-x, yb, -z], [-x, yb, z], [-x, y, z], [-x, y, -z], gris);
    tri([x, y, z], [x, y, -z], [x, t, 0], gris); tri([-x, y, -z], [-x, y, z], [-x, t, 0], gris);
    const e = y - .07; cua([-x - s, e, z + s], [x + s, e, z + s], [x + s, t + .03, 0], [-x - s, t + .03, 0], tej); cua([x + s, e, -z - s], [-x - s, e, -z - s], [-x - s, t + .03, 0], [x + s, t + .03, 0], tej2);
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g;
  })();
  const enMapa = []; const usados = new Map();
  for (const c of casas) {
    if (!c.la) continue; const q = punto(c.la, c.lo); if (!q.dentro) continue;
    let x = q.x, z = q.z; const clave = Math.round(x * 12) + ',' + Math.round(z * 12); const n = usados.get(clave) || 0; usados.set(clave, n + 1);
    if (n) { const a = n * 2.4, r = .09 * Math.sqrt(n) + .03; x += Math.cos(a) * r; z += Math.sin(a) * r; }
    enMapa.push({ c, x, z, y: altura(x / AN + .5, z / LA + .5), giro: (c.lo * 7919 % 1) * 1.2 });
  }
  const casitas = new THREE.InstancedMesh(geoCasa, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), Math.max(1, enMapa.length)); casitas.frustumCulled = false; esc.add(casitas);
  const o3 = new THREE.Object3D(); let escCasa = 0, sobre = -1, filtro = null;
  function ponerCasitas(s) { enMapa.forEach((m, i) => { const v = !filtro || filtro.has(m.c.id); o3.position.set(m.x, m.y, m.z); o3.rotation.set(0, m.giro, 0); o3.scale.setScalar(v ? s * (i === sobre ? 1.5 : 1) : .0001); o3.updateMatrix(); casitas.setMatrixAt(i, o3.matrix); }); casitas.instanceMatrix.needsUpdate = true; casitas.computeBoundingSphere(); escCasa = s; }
  const blanco = new THREE.Color('#ffffff'), azul = new THREE.Color('#9fdcf5'); enMapa.forEach((m, i) => casitas.setColorAt(i, m.c.r ? azul : blanco));

  // ---------- rótulos ----------
  const cuenta = k => casas.filter(c => c.of === k).length;
  const ofis = CH.ofi.map(o => {
    const q = punto(o.la, o.lo); const d = $n('div', 'mk'); const n = cuenta(o.k);
    const b = $n('button', 'mk__b', `<b>${o.n}</b>${n ? `<span>${n} ${n === 1 ? 'casa' : 'casas'}</span>` : ''}`); b.type = 'button'; b.setAttribute('aria-label', `Oficina de ${o.n}${n ? ', ' + n + ' casas en venta' : ''}`);
    const l = $n('i', 'mk__l'); d.append(l, b); capa.appendChild(d); b.addEventListener('click', () => elegir(o.k));
    return { o, q, d, b, l, w: 0, sx: 0, sy: 0, off: 0 };
  });
  const SITIOS = [['Madrid', 40.4167, -3.7036, 1], ['La Maliciosa, 2.227 m', 40.7517, -3.9717, 1], ['Siete Picos', 40.783, -4.043, 0], ['Embalse de Valmayor', 40.548, -4.041, 0], ['El Escorial', 40.589, -4.147, 0], ['Las Rozas', 40.4929, -3.8737, 0]].filter(s => !movil || s[3]).map(([t, la, lo]) => { const d = $n('div', 'mk-sitio', t); capa.appendChild(d); return { d, q: punto(la, lo) }; });
  const precios = enMapa.map(m => { const b = $n('button', 'mk-precio', m.c.p >= 1e6 ? (m.c.p / 1e6).toLocaleString('es-ES', { maximumFractionDigits: 2 }) + ' M€' : Math.round(m.c.p / 1000) + ' mil €'); b.type = 'button'; b.tabIndex = -1; b.hidden = true; b.addEventListener('click', () => alTocarCasa(m.c)); capa.appendChild(b); return b; });
  const ficha = $n('div', 'mk-ficha'); ficha.hidden = true; capa.appendChild(ficha);

  // ---------- cámara ----------
  const cam = new THREE.PerspectiveCamera(30, 1, .05, 400);
  const st = { az: 0, inc: .62, tx: 0, ty: 0, tz: 0, d: 130, vel: 0, arr: false, toque: -1e9, sel: null };
  const meta = { tx: 0, ty: 0, tz: 0, inc: .62, d: 130 };
  let W = 0, H = 0, hueco = { x: 0, y: 0, w: 0, h: 0 };
  // distancia justa para que la maqueta entera quepa en el hueco, se mire desde donde se mire
  const ESQ = []; for (const x of [-1, 1]) for (const z of [-1, 1]) for (const y of [-2.75, z < 0 ? 4.4 : 1.2]) ESQ.push([x * (AN / 2 + 1.2), y, z * (LA / 2 + 1.2)]);
  function general() {
    const t = Math.tan(THREE.MathUtils.degToRad(15)), inc = movil ? .8 : st.incLibre ? meta.inc : .55 + .22 * Math.sin(st.az) ** 2, sa = Math.sin(st.az), ca = Math.cos(st.az), si = Math.sin(inc), co = Math.cos(inc);
    const tw = t * (hueco.w || W) / H * (movil ? 1.1 : .97), th = t * ((hueco.h || H) - 46) / H; let ty = meta.tyG || 0, d = 90;
    for (let n = 0; n < 4; n++) {
      d = 0; let arr = -9, aba = 9; const L = ESQ.map(([x, y0, z]) => { const y = y0 - ty, rx = x * ca - z * sa, fz = x * sa + z * ca; return { x: rx, y: y * co - fz * si, f: -(fz * co + y * si) }; });
      for (const p of L) d = Math.max(d, Math.abs(p.x) / tw - p.f, Math.abs(p.y) / th - p.f);
      for (const p of L) { const q = p.y / (d + p.f); arr = Math.max(arr, q); aba = Math.min(aba, q); } ty += (arr + aba) / 2 * d / co * .9;
    }
    meta.tyG = ty; meta.inc = inc; meta.d = d; meta.tx = 0; meta.tz = 0; meta.ty = ty;
  }
  function enfocar(k) { const q = ofis.find(o => o.o.k === k).q; meta.tx = q.x; meta.ty = q.y; meta.tz = q.z; meta.inc = movil ? .74 : .64; meta.d = movil ? 11.5 : 9.2; }
  function medir() {
    const w = cont.clientWidth, hh = cont.clientHeight; if (!w || !hh) return; W = w; H = hh;
    ren.setPixelRatio(Math.min(devicePixelRatio || 1, movil ? 2 : 1.75)); ren.setSize(W, H, false);
    hueco = api.hueco ? api.hueco(W, H) : { x: 0, y: 0, w: W, h: H }; cam.aspect = W / H; pedir();
  }
  let cargaDet = 0; const dets = {};
  async function detalle(k) {
    const n = ++cargaDet; if (!dets[k]) dets[k] = cargar(base + 'img/mapa/d-' + k + '.webp');
    try { const t = await dets[k]; if (n !== cargaDet) return; const r = M.det[k]; uni.tDet.value = t; uni.rDet.value.set(r[0], 1 - r[3], r[2], 1 - r[1]); uni.mDet.value = 0; mDetMeta = 1; pedir(); } catch { delete dets[k]; }
  }
  let mDetMeta = 0;
  function elegir(k) {
    if (st.sel === k) return; st.sel = k; cont.classList.toggle('con-sel', !!k); cerrarFicha();
    ofis.forEach(o => o.d.classList.toggle('on', o.o.k === k));
    if (k) { uni.mDet.value = 0; mDetMeta = 0; enfocar(k); detalle(k); } else { mDetMeta = 0; cargaDet++; general(); }
    st.toque = performance.now() - 2000; alElegir(k ? CH.ofi.find(o => o.k === k) : null); pedir();
  }

  // ---------- ratón y dedo ----------
  const rayo = new THREE.Raycaster(), m2 = new THREE.Vector2();
  const casaEn = e => { const r = cv.getBoundingClientRect(); m2.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); rayo.setFromCamera(m2, cam); const x = rayo.intersectObject(casitas)[0]; return x && (!filtro || filtro.has(enMapa[x.instanceId].c.id)) ? x.instanceId : -1; };
  let px = 0, py = 0, x0 = 0, y0 = 0, t0 = 0, ult = 0;
  cv.addEventListener('pointerdown', e => { st.arr = true; px = x0 = e.clientX; py = y0 = e.clientY; t0 = performance.now(); st.toque = t0; st.vel = 0; cv.classList.add('agarra'); if (e.pointerType === 'mouse') try { cv.setPointerCapture(e.pointerId); } catch {} });
  cv.addEventListener('pointermove', e => {
    if (st.arr) { const dx = e.clientX - px; px = e.clientX; st.vel = -dx * .0055; st.az += st.vel; if (e.pointerType === 'mouse') { meta.inc = THREE.MathUtils.clamp(meta.inc + (e.clientY - py) * .003, .28, 1.2); py = e.clientY; } st.toque = performance.now(); pedir(); return; }
    if (e.pointerType !== 'mouse') return; const n = performance.now(); if (n - ult < 50) return; ult = n; const i = casaEn(e); if (i !== sobre) { sobre = i; ponerCasitas(escCasa); cv.classList.toggle('sobre', i >= 0); i >= 0 ? abrirFicha(i) : cerrarFicha(); pedir(); }
  });
  const soltar = () => { if (st.arr) { st.arr = false; st.toque = performance.now(); cv.classList.remove('agarra'); } };
  addEventListener('pointerup', soltar); addEventListener('pointercancel', soltar);
  cv.addEventListener('pointerleave', () => { if (sobre >= 0 && !st.arr) { sobre = -1; ponerCasitas(escCasa); cerrarFicha(); pedir(); } });
  cv.addEventListener('click', e => { if (Math.hypot(e.clientX - x0, e.clientY - y0) > 8 || performance.now() - t0 > 500) return; const i = casaEn(e); if (i >= 0) alTocarCasa(enMapa[i].c); });
  let iFicha = -1;
  function abrirFicha(i) { iFicha = i; const c = enMapa[i].c; ficha.innerHTML = `<img src="${base}img/casas/${c.id}.webp" alt="" width="200" height="133"><b>${c.p.toLocaleString('es-ES')} €</b><span>${c.cat} en ${c.pob}${c.m2 ? ', ' + c.m2.toLocaleString('es-ES') + ' m²' : ''}</span>`; ficha.hidden = false; }
  function cerrarFicha() { iFicha = -1; ficha.hidden = true; }

  // ---------- bucle ----------
  let visible = false, raf = 0, tAnt = 0; const v = new THREE.Vector3();
  const pedir = () => { if (visible && !raf && !document.hidden) raf = requestAnimationFrame(marco); };
  const proy = (x, y, z) => { v.set(x, y, z).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H, v.z]; };
  const suave = (a, b, k) => a + (b - a) * k;
  function marco(t) {
    raf = 0; const dt = Math.min(.05, tAnt ? (t - tAnt) / 1000 : .016); tAnt = t; const ya = performance.now();
    if (!st.arr) { if (Math.abs(st.vel) > .0004) { st.az += st.vel; st.vel *= Math.pow(.03, dt); } if (!quieto && ya - st.toque > 3000) st.az += dt * (st.sel ? .1 : .13); }
    if (!st.sel) general();
    const k = 1 - Math.pow(st.sel ? .06 : .04, dt); for (const c of ['tx', 'ty', 'tz', 'inc']) st[c] = suave(st[c], meta[c], k); st.d = Math.exp(suave(Math.log(st.d), Math.log(meta.d), k));
    const ci = Math.cos(st.inc) * st.d; cam.position.set(st.tx + Math.sin(st.az) * ci, st.ty + Math.sin(st.inc) * st.d, st.tz + Math.cos(st.az) * ci); cam.lookAt(st.tx, st.ty, st.tz);
    cam.near = Math.max(.05, st.d * .02); cam.far = st.d + 140; cam.setViewOffset(W, H, W / 2 - (hueco.x + hueco.w / 2), H / 2 - (hueco.y + hueco.h / 2), W, H); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    uni.mDet.value = suave(uni.mDet.value, mDetMeta, 1 - Math.pow(.05, dt));
    const s = Math.min(.95, Math.max(.11, st.d * .0085)); if (Math.abs(s - escCasa) > escCasa * .03) ponerCasitas(s);
    ren.render(esc, cam); rotular(); pedir();
  }
  let nR = 0;
  function rotular() {
    const cerca = st.d < 30; nR++;
    for (const o of ofis) { if (!o.w) { o.w = o.b.offsetWidth; o.h = o.b.offsetHeight; } const p = proy(o.q.x, o.q.y + .1, o.q.z); o.sx = p[0]; o.sy = p[1]; o.z = p[2]; }
    const ord = [...ofis].sort((a, b) => b.sy - a.sy), puestos = [];
    for (const o of ord) {
      let off = cerca ? 34 : movil ? 16 : 30; const hw = o.w / 2 + 3;
      for (let g = 0; g < 9; g++) { const y1 = o.sy - off - o.h, y2 = o.sy - off; const c = puestos.find(q => Math.abs(q.sx - o.sx) < q.w / 2 + hw && y1 < q.y2 + 3 && y2 > q.y1 - 3); if (!c) break; off = o.sy - c.y1 + 4; }
      o.off = o.off ? suave(o.off, off, .16) : off; puestos.push({ sx: o.sx, w: o.w, y1: o.sy - off - o.h, y2: o.sy - off });
      const fuera = o.z > 1 || o.sx < (hueco.x > 50 ? hueco.x + 40 : -60) || o.sx > W + 60 || o.sy < -40 || o.sy > H + 120; o.d.style.display = fuera ? 'none' : '';
      if (!fuera) { o.l.style.height = o.off.toFixed(1) + 'px'; o.l.style.transform = `translate(${o.sx.toFixed(1)}px,${(o.sy - o.off).toFixed(1)}px)`; o.b.style.transform = `translate(${(o.sx - o.w / 2).toFixed(1)}px,${(o.sy - o.off - o.h).toFixed(1)}px)`; }
    }
    for (const s of SITIOS) { const p = proy(s.q.x, s.q.y + .15, s.q.z); const w = s.w || (s.w = s.d.offsetWidth); s.d.style.display = cerca || p[2] > 1 || puestos.some(q => Math.abs(q.sx - p[0]) < (q.w + w) / 2 + 4 && p[1] > q.y1 - 4 && p[1] - 20 < q.y2 + 4) ? 'none' : ''; s.d.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px) translate(-50%,-100%)`; }
    if (cerca && st.sel) {
      const ocup = ofis.filter(o => o.d.style.display !== 'none').map(o => ({ x: o.sx, y: o.sy - o.off - o.h / 2, w: o.w, h: o.h }));
      enMapa.forEach((m, i) => { const b = precios[i]; if (filtro && !filtro.has(m.c.id)) { b.hidden = true; return; } const p = proy(m.x, m.y + escCasa * 1.15, m.z); const x = p[0], y = p[1] - 13; if (p[2] > 1 || x < hueco.x + 30 || x > W - 30 || y < 20 || y > H - 20 || (api.tapado && api.tapado(x, y))) { b.hidden = true; return; } const ch = ocup.some(q => Math.abs(q.x - x) < (q.w + 66) / 2 && Math.abs(q.y - y) < (q.h + 24) / 2); b.hidden = ch; if (!ch) { ocup.push({ x, y, w: 66, h: 24 }); b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; } });
    } else if (nR % 10 === 0) precios.forEach(b => { b.hidden = true; });
    if (iFicha >= 0) { const m = enMapa[iFicha], p = proy(m.x, m.y + escCasa * 1.2, m.z); ficha.style.transform = `translate(${Math.min(W - 112, Math.max(112, p[0])).toFixed(1)}px,${Math.max(230, p[1] - 10).toFixed(1)}px) translate(-50%,-100%)`; }
  }
  cv.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') st.incLibre = true; });
  const api = {
    elegir, st, medir,
    filtrar(ids) { filtro = ids; ponerCasitas(escCasa || .5); pedir(); },
    get seleccion() { return st.sel; }, hueco: null, tapado: null,
    foto() { ren.render(esc, cam); return cv.toDataURL('image/jpeg', .9); },
  };
  ponerCasitas(.5); st.az = -.35;
  new ResizeObserver(() => { ofis.forEach(o => { o.w = 0; }); medir(); if (!st.sel) general(); }).observe(cont);
  new IntersectionObserver(e => { visible = e[0].isIntersecting; tAnt = 0; pedir(); }, { rootMargin: '60px' }).observe(cont);
  document.addEventListener('visibilitychange', () => { tAnt = 0; pedir(); });
  api.arrancar = () => { medir(); general(); Object.assign(st, { d: meta.d * 1.35, inc: .95, ty: meta.ty }); cont.classList.add('listo'); pedir(); };
  return api;
}
