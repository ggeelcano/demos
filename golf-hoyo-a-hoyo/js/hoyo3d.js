// Hoyo de golf en 3D para la portada de Golf Hoyo a Hoyo.
// Todo procedural: terreno pintado en un canvas (franjas de corte, green, búnkeres, lago),
// relieve a partir de un mapa de alturas, pinos piñoneros instanciados, luz de atardecer con sombras.
import * as THREE from './three.module.min.js';

const host = document.getElementById('hoyo3d');
if (host) { const go = () => { const t = performance.now(); start(host); host.dataset.ms = Math.round(performance.now() - t); }; if (document.readyState === 'complete') setTimeout(go, 30); else addEventListener('load', () => setTimeout(go, 30)); }

function start(host) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = matchMedia('(max-width: 760px)').matches || /Android|iPhone|iPad/i.test(navigator.userAgent);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  } catch (e) { host.classList.add('sin-3d'); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.5 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  host.appendChild(canvas);

  const scene = new THREE.Scene();
  const HAZE = new THREE.Color('#e3cdb2');
  scene.fog = new THREE.Fog(HAZE, 170, 640);
  const camera = new THREE.PerspectiveCamera(32, 2, 1, 2600);

  // ---------- utilidades ----------
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
  const smooth = t => t * t * (3 - 2 * t);
  function vnoise(x, y, z) {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
    const xf = smooth(x - xi), yf = smooth(y - yi), zf = smooth(z - zi);
    const l = (a, b, t) => a + (b - a) * t;
    const c = (i, j, k) => hash(xi + i, yi + j, zi + k);
    return l(l(l(c(0,0,0), c(1,0,0), xf), l(c(0,1,0), c(1,1,0), xf), yf),
             l(l(c(0,0,1), c(1,0,1), xf), l(c(0,1,1), c(1,1,1), xf), yf), zf);
  }
  const fbm = (x, y, z) => vnoise(x, y, z) * 0.55 + vnoise(x * 2.1, y * 2.1, z * 2.1) * 0.3 + vnoise(x * 4.3, y * 4.3, z * 4.3) * 0.15;

  // ---------- diseño del hoyo (metros) ----------
  const S = 340, H = S / 2;                     // lado del terreno
  const tee = { x: -7, z: 74, w: 13, d: 8, r: -0.12 };
  const fair = [[-6, 60, 22], [-8, 38, 27], [-6, 14, 30], [0, -10, 29], [6, -30, 24], [8, -42, 19]];
  const green = { x: 10, z: -58, rx: 16, rz: 12, r: 0.35 };
  const pin = { x: 13.5, z: -60.5 };
  const bunkers = [
    { x: -6.5, z: -56, rx: 7.5, rz: 4.2, r: 1.2, s: 3 },
    { x: 25.5, z: -65, rx: 6.5, rz: 3.6, r: 0.5, s: 5 },
    { x: 22, z: -46, rx: 5.6, rz: 3.4, r: -0.6, s: 8 },
    { x: 17, z: 4, rx: 9.5, rz: 4.4, r: 1.35, s: 11 },
    { x: -21, z: 22, rx: 6, rz: 3.3, r: 1.5, s: 13 },
  ];
  const pond = { x: -24, z: -30, rx: 17, rz: 11, r: 0.5, s: 17 };
  const path = [[9, 80], [17, 62], [23, 36], [28, 8], [33, -22], [36, -48], [32, -70]];

  const blob = (b, grow = 0, n = 48) => {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2;
      const k = 1 + 0.13 * Math.sin(a * 2 + b.s) + 0.08 * Math.sin(a * 3 + b.s * 2.3) + 0.05 * Math.sin(a * 5 + b.s);
      const lx = Math.cos(a) * (b.rx * k + grow), lz = Math.sin(a) * (b.rz * k + grow);
      const c = Math.cos(b.r), s = Math.sin(b.r);
      pts.push([b.x + lx * c - lz * s, b.z + lx * s + lz * c]);
    }
    return pts;
  };

  // ---------- árboles (posiciones primero: sirven para pintar sombras de ambiente) ----------
  const trees = [];
  const distSeg = (px, pz, ax, az, bx, bz) => {
    const dx = bx - ax, dz = bz - az; const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz)));
    return Math.hypot(px - ax - dx * t, pz - az - dz * t);
  };
  const distPoly = (x, z, poly) => { let d = 1e9; for (let i = 0; i < poly.length - 1; i++) d = Math.min(d, distSeg(x, z, poly[i][0], poly[i][1], poly[i + 1][0], poly[i + 1][1])); return d; };
  const libre = (x, z, m) => {
    if (distPoly(x, z, fair) < 22 + m) return false;
    if (Math.hypot((x - green.x) / (green.rx + 12 + m), (z - green.z) / (green.rz + 12 + m)) < 1) return false;
    if (Math.hypot((x - pond.x) / (pond.rx + 4 + m), (z - pond.z) / (pond.rz + 4 + m)) < 1) return false;
    if (distPoly(x, z, path) < 5 + m * 0.3) return false;
    if (Math.hypot(x - tee.x, z - tee.z) < 15) return false;
    for (const t of trees) if (Math.hypot(t.x - x, t.z - z) < t.r * 0.8 + 3) return false;
    return true;
  };
  const plantarEn = (x, z, tipo) => { const r = tipo === 0 ? 5 : tipo === 2 ? 1.6 : 3.8; if (!libre(x, z, r * 0.5)) return false; trees.push({ x, z, r, tipo }); return true; };
  const grupos = [];
  for (let i = 0; i < fair.length - 1; i++) {
    const [ax, az, aw] = fair[i], [bx, bz, bw] = fair[i + 1];
    const len = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / len, nz = (bx - ax) / len;
    for (let s2 = rnd() * 8; s2 < len; s2 += 12 + rnd() * 9) {
      const t = s2 / len, cx = ax + (bx - ax) * t, cz = az + (bz - az) * t, w = aw + (bw - aw) * t;
      for (const lado of [-1, 1]) { if (rnd() < 0.3) continue; const off = w / 2 + 14 + rnd() * 12; grupos.push([cx + nx * off * lado, cz + nz * off * lado, 2 + (rnd() * 3 | 0), 6 + rnd() * 5]); }
    }
  }
  grupos.push([green.x + 6, green.z - 32, 8, 16], [green.x + 34, green.z - 14, 5, 11], [green.x - 26, green.z - 26, 5, 12], [tee.x - 24, tee.z + 6, 5, 11], [tee.x + 22, tee.z + 16, 4, 10]);
  for (let i = 0; i < 9; i++) { const a = rnd() * 6.283, rr = 100 + rnd() * 55; grupos.push([Math.cos(a) * rr * 0.9, Math.sin(a) * rr, 5 + (rnd() * 6 | 0), 14 + rnd() * 10]); }
  const maxT = mobile ? 90 : 125;
  for (const [gx, gz, n, rad] of grupos) {
    const base = rnd() < 0.4 ? 0 : (rnd() < 0.72 ? 1 : 3);
    for (let k = 0, puestos = 0; k < n * 5 && puestos < n && trees.length < maxT; k++) {
      const a = rnd() * 6.283, d = Math.sqrt(rnd()) * rad;
      const tipo = rnd() < 0.08 ? 2 : (rnd() < 0.8 ? base : (base === 0 ? 1 : 0));
      if (plantarEn(gx + Math.cos(a) * d, gz + Math.sin(a) * d, tipo)) puestos++;
    }
  }

  // ---------- textura del césped ----------
  const TX = mobile ? 2048 : 4096, K = TX / S;
  const cv = document.createElement('canvas'); cv.width = cv.height = TX;
  const g = cv.getContext('2d');
  const X = v => (v + H) * K;
  const noiseCanvas = (n, a, b) => { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); const d = x.createImageData(n, n); for (let i = 0; i < n * n; i++) { const v = a + Math.random() * (b - a); d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v; d.data[i * 4 + 3] = 255; } x.putImageData(d, 0, 0); return c; };
  const grain = noiseCanvas(256, 70, 190);

  // rough
  const lowR = document.createElement('canvas'); lowR.width = lowR.height = 512; const gl = lowR.getContext('2d'); const KL = 512 / S;
  gl.fillStyle = '#3b7530'; gl.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2400; i++) {
    const x = rnd() * 512, y = rnd() * 512, r = (6 + rnd() * 26) * KL;
    const tonos = ['rgba(92,110,44,', 'rgba(48,72,28,', 'rgba(110,118,58,', 'rgba(56,86,32,'];
    const gr = gl.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, tonos[i % 4] + (0.10 + rnd() * 0.12) + ')'); gr.addColorStop(1, tonos[i % 4] + '0)');
    gl.fillStyle = gr; gl.fillRect(x - r, y - r, r * 2, r * 2);
  }
  g.imageSmoothingEnabled = true; g.drawImage(lowR, 0, 0, TX, TX);
  // sombra de ambiente bajo los árboles
  for (const t of trees) {
    const x = X(t.x), y = X(t.z), r = t.r * 1.7 * K;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(18,28,10,.55)'); gr.addColorStop(1, 'rgba(18,28,10,0)');
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const strokePoly = (ctx, poly, w, color) => {
    ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let i = 0; i < poly.length - 1; i++) {
      ctx.lineWidth = (w ?? ((poly[i][2] + poly[i + 1][2]) / 2)) * K;
      ctx.beginPath(); ctx.moveTo(X(poly[i][0]), X(poly[i][1])); ctx.lineTo(X(poly[i + 1][0]), X(poly[i + 1][1])); ctx.stroke();
    }
  };
  const fillPts = (ctx, pts, color) => { ctx.fillStyle = color; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(X(p[0]), X(p[1])) : ctx.moveTo(X(p[0]), X(p[1]))); ctx.closePath(); ctx.fill(); };
  const ellipse = (ctx, e, grow, color) => { ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(X(e.x), X(e.z), (e.rx + grow) * K, (e.rz + grow) * K, e.r, 0, Math.PI * 2); ctx.fill(); };
  const striped = (drawShape, ang, band, c1, c2, bb) => {
    const ox = Math.floor(X(bb[0])), oz = Math.floor(X(bb[1])), ow = Math.ceil(X(bb[2])) - ox, oh = Math.ceil(X(bb[3])) - oz;
    const o = document.createElement('canvas'); o.width = ow; o.height = oh; const x = o.getContext('2d');
    x.translate(-ox, -oz); drawShape(x); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop';
    const D = Math.hypot(ow, oh);
    x.save(); x.translate(ow / 2, oh / 2); x.rotate(ang);
    for (let i = -D; i < D; i += band * K * 2) { x.fillStyle = c1; x.fillRect(i, -D, band * K, D * 2); x.fillStyle = c2; x.fillRect(i + band * K, -D, band * K, D * 2); }
    x.restore();
    x.globalAlpha = 0.18; x.fillStyle = x.createPattern(grain, 'repeat'); x.fillRect(0, 0, ow, oh);
    g.drawImage(o, ox, oz);
  };
  { const tuft = noiseCanvas(128, 110, 255); g.globalAlpha = 0.18; g.globalCompositeOperation = 'multiply'; const pat = g.createPattern(tuft, 'repeat'); pat.setTransform(new DOMMatrix().scale(2.2)); g.fillStyle = pat; g.fillRect(0, 0, TX, TX); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  strokePoly(g, fair.map(p => [p[0], p[1], p[2] + 18]), null, 'rgba(92,124,48,0.45)');
  // camino de buggies
  strokePoly(g, path, 3.4, '#6f6a58'); strokePoly(g, path, 2.6, '#bdb39d');
  // lago: orilla
  fillPts(g, blob(pond, 2.2), '#4a5230'); fillPts(g, blob(pond, 0.6), '#2f3a26');
  // primer corte
  strokePoly(g, fair.map(p => [p[0], p[1], p[2] + 7]), null, '#557f2e');
  // calle con franjas de corte
  striped(x => strokePoly(x, fair, null, '#000'), 0.12, 4.4, '#7db347', '#649b39', [-34, -60, 34, 78]);
  // tee
  striped(x => { x.save(); x.translate(X(tee.x), X(tee.z)); x.rotate(tee.r); x.fillStyle = '#000'; x.beginPath(); x.roundRect(-tee.w / 2 * K, -tee.d / 2 * K, tee.w * K, tee.d * K, 1.2 * K); x.fill(); x.restore(); }, 0.12, 2.2, '#79ab43', '#689a39', [tee.x - 12, tee.z - 10, tee.x + 12, tee.z + 10]);
  // antegreen y green
  ellipse(g, green, 1.9, '#6a9f3d');
  striped(x => ellipse(x, green, 0, '#000'), -0.6, 1.15, '#93c95a', '#81ba4c', [green.x - 22, green.z - 20, green.x + 22, green.z + 20]);
  g.fillStyle = '#20280f'; g.beginPath(); g.arc(X(pin.x), X(pin.z), 0.32 * K, 0, 7); g.fill();
  // búnkeres: labio, arena y sombra interior
  for (const b of bunkers) {
    fillPts(g, blob(b, 1.4), '#3c5a22');
    fillPts(g, blob(b, 0), '#d9c9a3');
    const pts = blob(b, 0);
    g.save(); g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(X(p[0]), X(p[1])) : g.moveTo(X(p[0]), X(p[1]))); g.closePath(); g.clip();
    const gr = g.createLinearGradient(X(b.x - b.rx), X(b.z - b.rz), X(b.x + b.rx), X(b.z + b.rz));
    gr.addColorStop(0, 'rgba(120,96,60,.55)'); gr.addColorStop(0.35, 'rgba(120,96,60,0)'); gr.addColorStop(1, 'rgba(255,245,220,.25)');
    g.fillStyle = gr; g.fillRect(X(b.x - b.rx * 1.5), X(b.z - b.rx * 1.5), b.rx * 3 * K, b.rx * 3 * K);
    g.globalAlpha = 0.25; g.fillStyle = g.createPattern(grain, 'repeat'); g.fillRect(X(b.x - b.rx * 1.5), X(b.z - b.rx * 1.5), b.rx * 3 * K, b.rx * 3 * K); g.globalAlpha = 1;
    g.restore();
  }
  // grano general
  g.globalAlpha = 0.07; g.globalCompositeOperation = 'overlay'; g.fillStyle = g.createPattern(grain, 'repeat'); g.fillRect(0, 0, TX, TX);
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  // ---------- relieve ----------
  const HM = 384, hk = HM / S;
  const hc = document.createElement('canvas'); hc.width = hc.height = HM; const h2 = hc.getContext('2d');
  const HX = v => (v + H) * hk;
  h2.fillStyle = 'rgb(128,0,0)'; h2.fillRect(0, 0, HM, HM);
  const hFill = (pts, col) => { h2.fillStyle = col; h2.beginPath(); pts.forEach((p, i) => i ? h2.lineTo(HX(p[0]), HX(p[1])) : h2.moveTo(HX(p[0]), HX(p[1]))); h2.closePath(); h2.fill(); };
  // G = zona de juego (menos ondulación)
  h2.globalCompositeOperation = 'lighter';
  h2.strokeStyle = 'rgb(0,200,0)'; h2.lineCap = 'round'; h2.lineJoin = 'round';
  for (let i = 0; i < fair.length - 1; i++) { h2.lineWidth = (fair[i][2] + 14) * hk; h2.beginPath(); h2.moveTo(HX(fair[i][0]), HX(fair[i][1])); h2.lineTo(HX(fair[i + 1][0]), HX(fair[i + 1][1])); h2.stroke(); }
  h2.globalCompositeOperation = 'source-over';
  const imgH = h2.getImageData(0, 0, HM, HM).data;
  // alturas analíticas
  const inEllipse = (x, z, e, grow) => { const c = Math.cos(-e.r), s = Math.sin(-e.r); const dx = x - e.x, dz = z - e.z; const lx = dx * c - dz * s, lz = dx * s + dz * c; return Math.hypot(lx / (e.rx + grow), lz / (e.rz + grow)); };
  const blobD = (x, z, b) => { const c = Math.cos(-b.r), s = Math.sin(-b.r); const dx = x - b.x, dz = z - b.z; const lx = dx * c - dz * s, lz = dx * s + dz * c; const a = Math.atan2(lz / b.rz, lx / b.rx); const k = 1 + 0.13 * Math.sin(a * 2 + b.s) + 0.08 * Math.sin(a * 3 + b.s * 2.3) + 0.05 * Math.sin(a * 5 + b.s); return Math.hypot(lx / b.rx, lz / b.rz) / k; };
  function alturaBase(x, z) {
    const px = Math.min(HM - 1, Math.max(0, Math.round(HX(x)))), pz = Math.min(HM - 1, Math.max(0, Math.round(HX(z))));
    const play = imgH[(pz * HM + px) * 4 + 1] / 255;
    const r = Math.hypot(x, z);
    let h = (fbm(x * 0.018, z * 0.018, 1.7) - 0.5) * 9 + (fbm(x * 0.06, z * 0.06, 4.2) - 0.5) * 1.6;
    h *= 1 - play * 0.72;
    h *= 1 - smooth(Math.min(1, Math.max(0, (r - 130) / 40))) * 0.8; // se aplana hacia el borde
    // green elevado con pendiente
    const ge = inEllipse(x, z, green, 4);
    if (ge < 1) h = h * (ge * ge) + (1 - ge * ge) * (0.9 + (x - green.x) * -0.02 + (z - green.z) * 0.025);
    // tee elevado
    const td = Math.max(Math.abs(x - tee.x) - tee.w / 2, Math.abs(z - tee.z) - tee.d / 2);
    if (td < 4) { const t = smooth(Math.min(1, Math.max(0, (4 - td) / 4))); h = h * (1 - t) + 1.3 * t; }
    // búnkeres hundidos con labio
    for (const b of bunkers) { const d = blobD(x, z, b); if (d < 1.35) { const t = d < 1 ? 1 - d * d * 0.35 : (1.35 - d) / 0.35 * 0.65; h -= 1.25 * smooth(Math.max(0, Math.min(1, t))); } }
    const pd = blobD(x, z, pond); if (pd < 1.3) { const t = smooth(Math.min(1, (1.3 - pd) / 0.5)); h = h * (1 - t) - 2.4 * t; }
    return h;
  }

  const SEG = mobile ? 170 : 240;
  const tg = new THREE.PlaneGeometry(S, S, SEG, SEG); tg.rotateX(-Math.PI / 2);
  const pos = tg.attributes.position;
  const hgrid = new Float32Array((SEG + 1) * (SEG + 1));
  for (let i = 0; i < pos.count; i++) { const h = alturaBase(pos.getX(i), pos.getZ(i)); pos.setY(i, h); hgrid[i] = h; }
  tg.computeVertexNormals();
  const alturaEn = (x, z) => { const fx = (x + H) / S * SEG, fz = (z + H) / S * SEG; const ix = Math.floor(fx), iz = Math.floor(fz); const tx = fx - ix, tz = fz - iz; const at = (a, b) => hgrid[Math.min(SEG, Math.max(0, b)) * (SEG + 1) + Math.min(SEG, Math.max(0, a))]; return (at(ix, iz) * (1 - tx) + at(ix + 1, iz) * tx) * (1 - tz) + (at(ix, iz + 1) * (1 - tx) + at(ix + 1, iz + 1) * tx) * tz; };
  const terrain = new THREE.Mesh(tg, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.96, metalness: 0 }));
  terrain.receiveShadow = true;
  scene.add(terrain);
  // suelo exterior que se pierde en la bruma
  const outer = new THREE.Mesh(new THREE.RingGeometry(H - 2, 1400, 64, 1), new THREE.MeshStandardMaterial({ color: '#32602a', roughness: 1 }));
  outer.rotation.x = -Math.PI / 2; outer.position.y = 0.15; outer.receiveShadow = false; scene.add(outer);

  // ---------- agua ----------
  const nc = document.createElement('canvas'); nc.width = nc.height = 256; const nx = nc.getContext('2d'); const nd = nx.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const a = vnoise(x / 16, y / 16, 3) * 2 * Math.PI, b = vnoise(x / 9 + 10, y / 9, 5); const i = (y * 256 + x) * 4; nd.data[i] = 128 + Math.cos(a) * 60 * b; nd.data[i + 1] = 128 + Math.sin(a) * 60 * b; nd.data[i + 2] = 255; nd.data[i + 3] = 255; }
  nx.putImageData(nd, 0, 0);
  const ntex = new THREE.CanvasTexture(nc); ntex.wrapS = ntex.wrapT = THREE.RepeatWrapping; ntex.repeat.set(5, 5);
  const waterMat = new THREE.MeshStandardMaterial({ color: '#28463f', roughness: 0.08, metalness: 0.0, normalMap: ntex, normalScale: new THREE.Vector2(0.35, 0.35) });
  const wshape = new THREE.Shape(); blob(pond, 1.0).forEach((p, i) => i ? wshape.lineTo(p[0], -p[1]) : wshape.moveTo(p[0], -p[1]));
  const water = new THREE.Mesh(new THREE.ShapeGeometry(wshape, 24), waterMat);
  water.rotation.x = -Math.PI / 2; water.position.y = -0.85; water.receiveShadow = true; scene.add(water);

  // ---------- cielo y montañas ----------
  const sunDir = new THREE.Vector3(-0.8, 0.25, -0.52).normalize();
  const sky = new THREE.Mesh(new THREE.SphereGeometry(2000, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { sun: { value: sunDir }, hz: { value: HAZE }, hz2: { value: new THREE.Color('#f3c79a') }, mid: { value: new THREE.Color('#d2c3c0') }, top: { value: new THREE.Color('#6a8db9') } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 vD; uniform vec3 sun, hz, hz2, mid, top;
      void main(){ float y = max(vD.y, 0.0);
        vec3 c = mix(hz2, mid, smoothstep(0.0, 0.2, y)); c = mix(c, top, smoothstep(0.18, 0.8, y));
        float s = max(dot(normalize(vD), sun), 0.0);
        c += vec3(1.0,0.55,0.22) * pow(s, 5.0) * 0.45 * (1.0 - smoothstep(0.0, 0.5, y)) + vec3(1.0,0.8,0.5) * pow(s, 900.0) * 3.0;
        if (vD.y < 0.0) c = hz;
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }));
  scene.add(sky);
  { const pm = new THREE.PMREMGenerator(renderer); const es = new THREE.Scene(); es.add(sky.clone()); waterMat.envMap = pm.fromScene(es, 0, 1, 3200).texture; waterMat.envMapIntensity = 1.0; pm.dispose(); }
  const sierra = (rad, alto, base, colTop, colBot, sd) => {
    const n = 360, posA = [], colA = [], idx = [];
    const ct = new THREE.Color(colTop), cb = new THREE.Color(colBot);
    for (let i = 0; i <= n; i++) {
      const a = i / n * Math.PI * 2;
      let h = base + alto * (fbm(Math.cos(a) * 3.5 + sd, Math.sin(a) * 3.5, sd) * 1.4 - 0.3) + alto * 0.35 * (vnoise(Math.cos(a) * 14 + sd, Math.sin(a) * 14, sd) - 0.5);
      h += alto * 0.5 * Math.pow(Math.max(0, Math.sin(a * 1.0 + sd)), 3); // la sierra más alta hacia un lado
      posA.push(Math.cos(a) * rad, -5, Math.sin(a) * rad, Math.cos(a) * rad, Math.max(4, h), Math.sin(a) * rad);
      colA.push(cb.r, cb.g, cb.b, ct.r, ct.g, ct.b);
      if (i < n) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(posA, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(colA, 3)); geo.setIndex(idx);
    return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide }));
  };
  scene.add(sierra(1500, 150, 20, '#8790a8', '#e3cdb2', 3.1));
  scene.add(sierra(1050, 60, 6, '#7f8c80', '#e3cdb2', 8.7));

  // ---------- luz ----------
  const sun = new THREE.DirectionalLight('#ffad62', 4.1);
  sun.position.copy(sunDir).multiplyScalar(220);
  sun.castShadow = true;
  sun.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
  const sc = sun.shadow.camera; sc.left = -150; sc.right = 150; sc.top = 150; sc.bottom = -150; sc.near = 20; sc.far = 520;
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.6;
  scene.add(sun); scene.add(sun.target);
  scene.add(new THREE.HemisphereLight('#a7bddb', '#4a5426', 0.82));

  // ---------- árboles ----------
  const leafTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#c9c9c9'; x.fillRect(0, 0, 128, 128); for (let i = 0; i < 900; i++) { const v = 90 + Math.random() * 165 | 0; x.fillStyle = `rgb(${v},${v},${v})`; x.beginPath(); x.arc(Math.random() * 128, Math.random() * 128, 1 + Math.random() * 3, 0, 7); x.fill(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  function copa(blobs, baseCol, sd) {
    const geos = [];
    const bc = new THREE.Color(baseCol);
    blobs.forEach(([bx, by, bz, r, sy], j) => {
      const tono = [1 + (rnd() - 0.5) * 0.22, 1 + (rnd() - 0.5) * 0.16, 1 + (rnd() - 0.5) * 0.3];
      const ge = new THREE.IcosahedronGeometry(r, r < 2.3 ? 1 : 2); const p = ge.attributes.position; const col = []; const orig = Float32Array.from(p.array);
      for (let i = 0; i < p.count; i++) {
        const v = new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i)); const n = v.clone().normalize();
        const d = 1 + (fbm(n.x * 2.2 + j * 3 + sd, n.y * 2.2, n.z * 2.2) - 0.5) * 0.75 + (vnoise(n.x * 7 + j, n.y * 7, n.z * 7) - 0.5) * 0.25;
        v.multiplyScalar(d); v.y *= sy; p.setXYZ(i, v.x + bx, v.y + by, v.z + bz);
        const ao = 0.42 + 0.58 * smooth(Math.min(1, Math.max(0, (n.y + 0.7) / 1.5)));
        const vari = 0.85 + vnoise(n.x * 4 + j, n.y * 4, n.z * 4 + sd) * 0.3;
        col.push(bc.r * ao * vari * tono[0], bc.g * ao * vari * tono[1], bc.b * ao * vari * tono[2]);
      }
      ge.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      suavizar(ge, orig);
      geos.push(ge.toNonIndexed ? (ge.index ? ge.toNonIndexed() : ge) : ge);
    });
    const m = mergeGeos(geos); const P = m.attributes.position.array, C = m.attributes.color.array; let y0 = 1e9, y1 = -1e9;
    for (let i = 1; i < P.length; i += 3) { y0 = Math.min(y0, P[i]); y1 = Math.max(y1, P[i]); }
    for (let i = 1; i < P.length; i += 3) { const f = 0.5 + 0.5 * smooth((P[i] - y0) / (y1 - y0 || 1)); C[i - 1] *= f; C[i] *= f; C[i + 1] *= f; }
    return m;
  }
  // normales suaves en geometría sin índices: se suman las de las caras que comparten vértice original
  function suavizar(ge, orig) {
    const p = ge.attributes.position.array, acc = new Map(), keys = [];
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
    for (let i = 0; i < p.length; i += 9) {
      a.fromArray(p, i); b.fromArray(p, i + 3); c.fromArray(p, i + 6);
      n.subVectors(c, b).cross(a.clone().sub(b));
      for (let j = 0; j < 3; j++) { const o = i + j * 3; const k = Math.round(orig[o] * 1e3) + ',' + Math.round(orig[o + 1] * 1e3) + ',' + Math.round(orig[o + 2] * 1e3); keys.push(k); const v = acc.get(k) || [0, 0, 0]; v[0] += n.x; v[1] += n.y; v[2] += n.z; acc.set(k, v); }
    }
    const nr = new Float32Array(p.length);
    keys.forEach((k, i) => { const v = acc.get(k); const l = Math.hypot(v[0], v[1], v[2]) || 1; nr[i * 3] = v[0] / l; nr[i * 3 + 1] = v[1] / l; nr[i * 3 + 2] = v[2] / l; });
    ge.setAttribute('normal', new THREE.BufferAttribute(nr, 3));
  }
  function mergeGeos(geos) {
    const out = new THREE.BufferGeometry(); const attrs = ['position', 'normal', 'uv', 'color'];

    for (const a of attrs) { if (!geos[0].attributes[a]) continue; const size = geos[0].attributes[a].itemSize; const arr = []; geos.forEach(g => arr.push(...g.attributes[a].array)); out.setAttribute(a, new THREE.Float32BufferAttribute(arr, size)); }
    return out;
  }
  function copaIrregular(n, rx, ry, rz, rMin, rMax, sy, col, sd, plano) {
    const blobs = [];
    for (let i = 0; i < n; i++) {
      const a = rnd() * 6.283, u = rnd() * 2 - 1, rr = Math.sqrt(1 - u * u), k = 0.6 + rnd() * 0.4;
      const y = plano ? (rnd() - 0.35) * ry : u * ry * k;
      blobs.push([Math.cos(a) * rr * rx * k, y, Math.sin(a) * rr * rz * k, rMin + rnd() * (rMax - rMin), sy * (0.8 + rnd() * 0.4)]);
    }
    blobs.push([0, plano ? 0 : -ry * 0.1, 0, Math.max(rx, rz) * 0.6, plano ? sy : sy * 0.85]);
    return copa(blobs, col, sd);
  }
  function copaCipres(col, sd) { const b = []; for (let i = 0; i < 9; i++) { const y = i * 1.25 - 4; const r = 1.45 * (1 - i / 11) + 0.25; b.push([(rnd() - 0.5) * 0.5, y, (rnd() - 0.5) * 0.5, r, 1.25]); } return copa(b, col, sd); }
  const VAR = [
    [copaIrregular(14, 4.4, 0.9, 4.2, 1.5, 2.3, 0.55, '#3b5726', 1, true), copaIrregular(12, 4.8, 1.0, 3.9, 1.4, 2.2, 0.55, '#40592a', 2, true)],
    [copaIrregular(13, 3.3, 2.3, 3.1, 1.2, 2.0, 0.92, '#3f5528', 3), copaIrregular(11, 3.0, 2.1, 3.4, 1.2, 2.1, 0.92, '#46592b', 4), copaIrregular(15, 3.6, 2.5, 3.3, 1.1, 1.9, 0.9, '#3a5025', 5)],
    [copaCipres('#2d4520', 9)],
    [copaIrregular(11, 2.9, 1.9, 2.8, 1.1, 1.8, 0.9, '#5c6b40', 6), copaIrregular(10, 3.1, 1.8, 2.9, 1.1, 1.8, 0.9, '#56673c', 7)],
  ];
  leafTex.repeat.set(4, 3);
  const matCopa = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, map: leafTex });
  matCopa.onBeforeCompile = sh => {
    sh.uniforms.sunV = { value: new THREE.Vector3(0, 1, 0) }; matCopa.userData.sh = sh;
    sh.fragmentShader = 'uniform vec3 sunV;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `
      { vec3 vd = normalize(vViewPosition); float fr = pow(1.0 - clamp(dot(normal, vd), 0.0, 1.0), 2.2);
        float contra = clamp(dot(-vd, sunV), 0.0, 1.0); float lado = clamp(dot(normal, sunV), 0.0, 1.0);
        outgoingLight += diffuseColor.rgb * vec3(1.0, 0.78, 0.45) * (fr * (0.25 + 1.6 * contra) + lado * 0.12) * 1.4; }
      #include <opaque_fragment>`);
  };
  const matTronco = new THREE.MeshStandardMaterial({ color: '#4a4038', roughness: 1 });
  const geoTronco = new THREE.CylinderGeometry(0.16, 0.34, 1, 7, 1); geoTronco.translate(0, 0.5, 0);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), vS = new THREE.Vector3(), vP = new THREE.Vector3();
  // arboledas lejanas (sin sombra arrojada) hasta la bruma
  const lejanos = [];
  for (let gI = 0; gI < 0; gI++) {
    const a = rnd() * 6.283, rr = 180 + rnd() * 80, gx = Math.cos(a) * rr, gz = Math.sin(a) * rr, base = rnd() < 0.5 ? 0 : 1;
    for (let k = 0; k < 10; k++) { const b2 = rnd() * 6.283, d = Math.sqrt(rnd()) * 24; const x = gx + Math.cos(b2) * d, z = gz + Math.sin(b2) * d; if (lejanos.some(t => Math.hypot(t.x - x, t.z - z) < 7)) continue; lejanos.push({ x, z, r: base === 0 ? 5 : 3.8, tipo: rnd() < 0.1 ? 2 : base }); }
  }
  trees.forEach(t => t.v = rnd() * VAR[t.tipo].length | 0); lejanos.forEach(t => t.v = rnd() * VAR[t.tipo].length | 0);
  plantar(trees, true); plantar(lejanos, false);
  function plantar(arboles, sombras) {
    const troncos = new THREE.InstancedMesh(geoTronco, matTronco, arboles.length);
    troncos.castShadow = sombras; troncos.receiveShadow = true;
    let ti = 0; const col = new THREE.Color();
    VAR.forEach((vars, k) => vars.forEach((geo, vi) => {
      const lst = arboles.filter(t => t.tipo === k && t.v === vi); if (!lst.length) return;
      const im = new THREE.InstancedMesh(geo, matCopa, lst.length); im.castShadow = sombras; im.receiveShadow = true;
      lst.forEach((t, i) => {
        const y0 = alturaEn(t.x, t.z);
        const esc = k === 2 ? 0.85 + rnd() * 0.35 : 0.72 + rnd() * 0.5;
        const altoTronco = k === 0 ? 3.2 + rnd() * 1.4 : k === 2 ? 0.8 : 0.9 + rnd() * 0.7;
        const incl = (rnd() - 0.5) * (k === 0 ? 0.16 : 0.06), giro = rnd() * 6.28;
        e3.set(incl, giro, incl * 0.6); q.setFromEuler(e3);
        vS.set(1.1 + esc * 0.5, altoTronco + 0.6, 1.1 + esc * 0.5); vP.set(t.x, y0 - 0.4, t.z);
        m4.compose(vP, q, vS); troncos.setMatrixAt(ti++, m4);
        const top = new THREE.Vector3(0, altoTronco, 0).applyQuaternion(q);
        const cy = k === 0 ? 0.5 : k === 2 ? 4.6 : 1.6;
        vP.set(t.x + top.x, y0 + top.y + cy * esc, t.z + top.z);
        e3.set((rnd() - 0.5) * 0.12, rnd() * 6.28, (rnd() - 0.5) * 0.12); q.setFromEuler(e3);
        vS.set(esc * (0.9 + rnd() * 0.2), esc * (0.85 + rnd() * 0.3), esc * (0.9 + rnd() * 0.2));
        m4.compose(vP, q, vS); im.setMatrixAt(i, m4);
        const v = 0.78 + rnd() * 0.36; col.setRGB(v * (0.94 + rnd() * 0.14), v, v * (0.8 + rnd() * 0.22)); im.setColorAt(i, col);
      });
      scene.add(im);
    }));
    troncos.count = ti; scene.add(troncos);
  }

  // ---------- bandera ----------
  const pinY = alturaEn(pin.x, pin.z);
  const palo = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 6.2, 8), new THREE.MeshStandardMaterial({ color: '#f4f1ea', roughness: 0.5 }));
  palo.position.set(pin.x, pinY + 3.05, pin.z); palo.castShadow = true; scene.add(palo);
  const fg = new THREE.PlaneGeometry(2.9, 1.9, 14, 7); fg.translate(1.45, 0, 0);
  const fbase = Float32Array.from(fg.attributes.position.array);
  const flag = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ color: '#e8b923', roughness: 0.85, side: THREE.DoubleSide }));
  flag.position.set(pin.x, pinY + 5.15, pin.z); flag.castShadow = true; scene.add(flag);
  function ondear(t) {
    const p = fg.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = fbase[i * 3], y = fbase[i * 3 + 1]; const u = x / 2.9;
      p.setZ(i, (Math.sin(u * 4.2 - t * 5.2) * 0.34 + Math.sin(u * 8.5 - t * 8.3 + y) * 0.07) * u);
      p.setY(i, y - u * u * 0.12 + Math.sin(u * 3 - t * 4) * 0.04 * u);
    }
    p.needsUpdate = true; fg.computeVertexNormals();
    flag.rotation.y = 0.9 + Math.sin(t * 0.35) * 0.18;
  }
  ondear(0);

  // ---------- bola y trazadora ----------
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 10), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.35, emissive: '#3a3a3a' }));
  ball.castShadow = true; ball.visible = false; scene.add(ball);
  const golpes = [];
  function golpe(a, b, apex, dur) {
    const pts = [];
    for (let i = 0; i <= 64; i++) {
      const t = i / 64; const x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t;
      const ya = alturaEn(a.x, a.z) + 0.45, yb = alturaEn(b.x, b.z) + 0.45;
      // vuelo con algo de "carry": sube rápido y cae más vertical
      const s = Math.pow(t, 0.92);
      pts.push(new THREE.Vector3(x, ya + (yb - ya) * t + apex * 4 * s * (1 - s), z));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.TubeGeometry(curve, 96, 0.16, 5, false);
    const mat = new THREE.MeshBasicMaterial({ color: '#fff3d6', transparent: true, opacity: 0.9, depthWrite: false });
    const mesh = new THREE.Mesh(tube, mat); mesh.visible = false; scene.add(mesh);
    return { curve, mesh, dur, per: 5 * 6 };
  }
  const P = (x, z) => ({ x, z });
  const g1 = golpe(P(tee.x + 1, tee.z - 1), P(-5, 8), 30, 3.4);
  const g2 = golpe(P(-3.6, 1.5), P(pin.x - 2.6, pin.z + 3.2), 24, 2.9);
  golpes.push(g1, g2);
  const rodar = (a, b, t, hop) => { const x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t; return new THREE.Vector3(x, alturaEn(x, z) + 0.45 + hop, z); };
  // guion de la secuencia (segundos)
  const guion = [
    { t: 0, d: 1.2, f: () => { ball.visible = true; ball.position.copy(g1.curve.getPoint(0)); } },
    { d: g1.dur, f: k => { g1.mesh.visible = true; g1.mesh.geometry.setDrawRange(0, Math.floor(96 * k) * g1.per); ball.position.copy(g1.curve.getPoint(k)); } },
    { d: 0.55, f: k => ball.position.copy(rodar(P(-5, 8), P(-4.3, 4.4), k, Math.sin(k * Math.PI) * 1.4)) },
    { d: 1.1, f: k => ball.position.copy(rodar(P(-4.3, 4.4), P(-3.6, 1.5), 1 - Math.pow(1 - k, 2), 0)) },
    { d: 1.6, f: () => {} },
    { d: g2.dur, f: k => { g2.mesh.visible = true; g2.mesh.geometry.setDrawRange(0, Math.floor(96 * k) * g2.per); ball.position.copy(g2.curve.getPoint(k)); } },
    { d: 0.45, f: k => ball.position.copy(rodar(P(pin.x - 2.6, pin.z + 3.2), P(pin.x - 1.6, pin.z + 2.0), k, Math.sin(k * Math.PI) * 0.7)) },
    { d: 1.6, f: k => ball.position.copy(rodar(P(pin.x - 1.6, pin.z + 2.0), P(pin.x - 0.55, pin.z + 0.6), 1 - Math.pow(1 - k, 2.2), 0)) },
    { d: 3.2, f: () => {} },
    { d: 1.2, f: k => { g1.mesh.material.opacity = g2.mesh.material.opacity = 0.9 * (1 - k); if (k > 0.98) { g1.mesh.visible = g2.mesh.visible = false; ball.visible = false; g1.mesh.material.opacity = g2.mesh.material.opacity = 0.9; } } },
    { d: 3.5, f: () => {} },
  ];
  const total = guion.reduce((s, p) => s + p.d, 0);
  function secuencia(t) {
    let tt = t % total, acc = 0;
    for (const p of guion) { if (tt < acc + p.d) { p.f((tt - acc) / p.d); return; } acc += p.d; }
  }

  // ---------- cámara, giro e interacción ----------
  const centro = new THREE.Vector3(-5, 0, 2);
  let ang = 0.62, autoGiro = !reduce, reanudar = 0, arrastrando = false, lastX = 0;
  const VEL = THREE.MathUtils.degToRad(20);
  const clave = [[tee.x, tee.z + 6], [tee.x - 8, tee.z], [tee.x + 8, tee.z], [green.x, green.z - green.rz - 4], [green.x + green.rx + 4, green.z], [green.x - green.rx - 2, green.z + 4], [pond.x - pond.rx - 2, pond.z], [pond.x + 6, pond.z + pond.rz], [bunkers[1].x + 7, bunkers[1].z - 3], [bunkers[3].x + 10, bunkers[3].z], [bunkers[4].x - 6, bunkers[4].z], [bunkers[0].x - 8, bunkers[0].z]].map(([x, z]) => new THREE.Vector3(x, alturaEn(x, z), z));
  const pv = new THREE.Vector3();
  function situar(a, d) {
    const el = camera.userData.el;
    camera.position.set(centro.x + Math.sin(a) * Math.cos(el) * d, centro.y + Math.sin(el) * d, centro.z + Math.cos(a) * Math.cos(el) * d);
    camera.lookAt(centro.x, centro.y + camera.userData.alzar, centro.z); camera.updateMatrixWorld();
  }
  function cabe(a, d) { situar(a, d); for (const p of clave) { pv.copy(p).project(camera); if (Math.abs(pv.x) > 0.95 || pv.y > 0.9 || pv.y < -0.86) return false; } return true; }
  function encuadre() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    const ancho = camera.aspect > 1.6;
    camera.fov = ancho ? 40 : 46; camera.userData.el = ancho ? 0.36 : 0.6; camera.userData.alzar = ancho ? 0 : 0;
    camera.updateProjectionMatrix();
    // distancia justa para cada ángulo (sin cortar el hoyo) y suavizada: la cámara se acerca cuando el hoyo cruza el encuadre
    const N = 48, raw = [];
    for (let k = 0; k < N; k++) { const a = k / N * 6.2832; let lo = 40, hi = 420; for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (cabe(a, m)) hi = m; else lo = m; } raw.push(hi); }
    let d = raw.map((_, k) => Math.max(...[-2, -1, 0, 1, 2].map(o => raw[(k + o + N) % N])));
    for (let p = 0; p < 3; p++) d = d.map((_, k) => (d[(k - 1 + N) % N] + 2 * d[k] + d[(k + 1) % N]) / 4);
    camera.userData.dists = d; host.dataset.dist = Math.min(...d).toFixed(0) + '-' + Math.max(...d).toFixed(0);
  }
  function distEn(a) { const d = camera.userData.dists; if (!d) return 200; const N = d.length; let f = ((a / 6.2832) % 1 + 1) % 1 * N; const i = Math.floor(f) % N; f -= Math.floor(f); return d[i] * (1 - f) + d[(i + 1) % N] * f; }
  function colocar() { situar(ang, distEn(ang)); }
  canvas.style.touchAction = 'pan-y';
  canvas.addEventListener('pointerdown', e => { arrastrando = true; lastX = e.clientX; autoGiro = false; reanudar = Infinity; });
  addEventListener('pointermove', e => { if (!arrastrando) return; ang -= (e.clientX - lastX) * 0.006; lastX = e.clientX; if (reduce) pintar(); });
  const soltar = () => { if (!arrastrando) return; arrastrando = false; reanudar = performance.now() + 3000; };
  addEventListener('pointerup', soltar); addEventListener('pointercancel', soltar);

  let visible = true, t0 = performance.now(), last = t0, raf = 0;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !raf && !reduce) raf = requestAnimationFrame(loop); }, { threshold: 0 }).observe(host);
  function pintar() { colocar(); if (matCopa.userData.sh) matCopa.userData.sh.uniforms.sunV.value.copy(sunDir).transformDirection(camera.matrixWorldInverse); renderer.render(scene, camera); }
  function loop(now) {
    raf = 0;
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = Math.max(last, now);
    if (!autoGiro && !arrastrando && now > reanudar) autoGiro = true;
    if (autoGiro) ang += VEL * dt;
    const t = Math.max(0, (now - t0) / 1000);
    ondear(t); secuencia(t);
    ntex.offset.set(t * 0.012, t * 0.007);
    pintar();
    host.dataset.ang = ang.toFixed(3); host.dataset.frames = (+(host.dataset.frames || 0) + 1);
    if (visible && !document.hidden) raf = requestAnimationFrame(loop);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && visible && !raf && !reduce) { last = performance.now(); raf = requestAnimationFrame(loop); } });
  addEventListener('resize', () => { encuadre(); if (reduce) pintar(); });
  encuadre();
  if (reduce) { pintar(); host.dataset.frames = 1; }
  else raf = requestAnimationFrame(loop);
  host.classList.add('listo');
}
