// Maqueta 3D de cada ático, levantada a escala desde su plano de venta. Luz ya calculada: va fina en móvil.
import * as THREE from './vendor/three.module.min.js';
const BASE = new URL('../3d/', import.meta.url).href;
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const V = `
attribute vec3 pos; attribute float mt; attribute vec3 nor; attribute vec3 col; attribute vec4 luz; attribute vec2 lm;
uniform vec3 mn, mx; uniform float crece; varying vec3 vP, vN, vC, vL, vW; centroid varying vec2 vU; varying float vM, vH, vPiso;
void main(){ vPiso = nor.y > .5 ? 1. : 0.; vec3 p = mix(mn, mx, pos); vP = p; if (p.y > 0.0) p.y *= crece; vN = nor; vC = col; vL = luz.rgb; vH = luz.a; vU = lm; vM = mt; vec4 w = modelMatrix * vec4(p, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const F = `
precision highp float;
uniform sampler2D tLuz, tRoble, tMadera, tMarmol, tGres; uniform float expo, alfa, crece; uniform vec3 aire;
varying vec3 vP, vN, vC, vL, vW; centroid varying vec2 vU; varying float vM, vH, vPiso;
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14), 0., 1.); }
float bayer(vec2 p){ vec2 q = floor(mod(p, 4.)); float a = mod(q.x + q.y*2., 4.); return fract(sin(dot(q, vec2(12.9898, 78.233))) * 43758.5453) * .9 + .05; }
void main(){
  if (alfa < .995 && bayer(gl_FragCoord.xy) > alfa) discard;
  vec3 n = normalize(vN); vec3 an = abs(n); vec3 l = vH > .5 ? vL : texture2D(tLuz, vU).rgb; l = l * l * 4.;
  vec3 a = lin(vC); float br = 0.; float m = floor(vM + .5);
  if (m == 1.) { a = lin(texture2D(tRoble, vec2(vP.x / 2.6, vP.z / 1.6)).rgb); br = .10; }
  else if (m == 2.) { vec2 u = an.x > .5 ? vP.zy : vP.xy; a = lin(texture2D(tMarmol, u / 2.4 + .02).rgb); br = .12; }
  else if (m == 3.) a = lin(texture2D(tGres, vP.xz / 1.2).rgb);
  else if (m == 4.) { vec2 u = an.y > .6 ? vP.xz : (an.x > .6 ? vP.zy : vP.xy); a *= lin(texture2D(tMadera, u / 1.3).rgb); br = .06; }
  else if (m == 7.) br = .3;
  vec3 v = normalize(cameraPosition - vW); float fr = pow(1. - max(dot(n, v), 0.), 4.);
  vec3 c = a * l * expo; vec3 r = reflect(-v, n); float cl = smoothstep(-.1, .9, r.y); c += (br * (.12 + fr)) * mix(vec3(.35), vec3(1.15, 1.2, 1.25), cl) * min(l, vec3(1.2));
  if (m == 6.) c += a * fr * .9 * l;
  c = pow(aces(c), vec3(1. / 2.2)); c = mix(vPiso > .5 ? vec3(.022, .20, .20) : vec3(.05, .27, .27), c, smoothstep(.02, .42, crece)); gl_FragColor = vec4(c, 1.);
}`;
const cache = {}; const tl = new THREE.TextureLoader();
const tex = (n, rep = true) => { const t = tl.load(BASE + n, () => pide.forEach(f => f())); if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; t.flipY = false; t.anisotropy = 8; return t; };
const pide = new Set(); let comunes;
async function baja(letra) {
  const q = letra.toLowerCase(); if (cache[q]) return cache[q];
  return cache[q] = (async () => {
    const [inf, buf] = await Promise.all([fetch(BASE + q + '.json').then(r => r.json()), fetch(BASE + q + '.bin.gz').then(r => new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())]);
    const lms = await Promise.all(inf.plantas.map(p => new Promise((ok, mal) => tl.load(BASE + p.lm, t => { t.colorSpace = THREE.NoColorSpace; t.flipY = false; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; ok(t); }, undefined, mal))));
    return { inf, buf, lms };
  })();
}
const suave = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t), sale = t => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

export class Maqueta {
  constructor(caja, o = {}) {
    this.caja = caja; this.o = o; this.modo = 'todo'; const c = this.lienzo = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); caja.prepend(c);
    const r = this.r = new THREE.WebGLRenderer({ canvas: c, antialias: true, alpha: true, powerPreference: 'high-performance' }); r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.setClearColor(0, 0);
    this.esc = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(26, 1, 1, 200); this.giro = o.giro ?? -.62; this.alza = o.alza ?? .72; this.zoom = 1; this.grupo = new THREE.Group(); this.esc.add(this.grupo);
    this.plantas = []; this.vel = 0; this.ultimo = -1e9; this.rot = caja.querySelector('.rotulos') || caja.appendChild(Object.assign(document.createElement('div'), { className: 'rotulos' }));
    comunes ||= { tRoble: tex('roble.webp'), tMadera: tex('madera.webp'), tMarmol: tex('marmol.webp'), tGres: tex('gres.webp') };
    this.y = [0, 0]; this.al = [1, 1]; this.mide(); new ResizeObserver(() => { this.mide(); this.sucio = true; }).observe(caja); this.mandos();
    this.visto = true; new IntersectionObserver(e => { this.visto = e[0].isIntersecting; if (this.visto) this.arranca(); }, { rootMargin: '80px' }).observe(caja); pide.add(() => this.sucio = true); this.arranca();
  }
  mide() { const w = this.caja.clientWidth || 1, h = this.caja.clientHeight || 1; this.w = w; this.h = h; this.r.setSize(w, h, false); this.bajo = Math.min(h * .32, (this.caja.querySelector('.mando')?.offsetHeight || 0) + 18); this.cam.aspect = w / h; this.cam.setViewOffset(w, h, 0, this.bajo / 2, w, h); this.cam.updateProjectionMatrix(); }
  async pon(letra) {
    const turno = this.turno = (this.turno || 0) + 1; const d = await baja(letra); if (turno !== this.turno) return;
    if (this.plantas.length) { this.baja0 = performance.now(); await new Promise(r => setTimeout(r, quieto ? 0 : 380)); if (turno !== this.turno) return; }
    this.limpia(); this.letra = letra; const mn = new THREE.Vector3(-14, -3, -14), mx = new THREE.Vector3(14, 3, 14);
    d.inf.plantas.forEach((p, i) => {
      const g = new THREE.BufferGeometry(); const [o, nv] = p.v; const ib = new THREE.InterleavedBuffer(new Uint8Array(d.buf, o, nv * 24), 24);
      const u16 = new THREE.InterleavedBuffer(new Uint16Array(d.buf, o, nv * 12), 12), i8 = new THREE.InterleavedBuffer(new Int8Array(d.buf, o, nv * 24), 24);
      const A = (b, n, off, norm) => new THREE.InterleavedBufferAttribute(b, n, off, norm);
      g.setAttribute('pos', A(u16, 3, 0, true)); g.setAttribute('mt', A(u16, 1, 3, false)); g.setAttribute('nor', A(i8, 3, 8, true)); g.setAttribute('col', A(ib, 3, 12, true)); g.setAttribute('luz', A(ib, 4, 16, true)); g.setAttribute('lm', A(u16, 2, 10, true));
      g.setIndex(new THREE.BufferAttribute(p.i[2] === 4 ? new Uint32Array(d.buf, p.i[0], p.i[1]) : new Uint16Array(d.buf, p.i[0], p.i[1]), 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 40);
      const u = { mn: { value: mn }, mx: { value: mx }, crece: { value: quieto ? 1 : 0.002 }, expo: { value: .56 }, alfa: { value: 1 }, aire: { value: new THREE.Color(1, 1, 1) }, tLuz: { value: d.lms[i] } }; for (const k in comunes) u[k] = { value: comunes[k] };
      const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: F, uniforms: u })); const G = new THREE.Group(); G.add(m);
      // cristales
      const cm = new THREE.MeshBasicMaterial({ color: 0xcfe6ea, transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide }); const vid = new THREE.Group(); for (const b of p.cristal) { const x = new THREE.Mesh(new THREE.BoxGeometry(b[3] - b[0], b[4] - b[1], b[5] - b[2]), cm); x.position.set((b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2); vid.add(x); } G.add(vid);
      // su plano, tumbado en el suelo: de ahí crecen los muros
      const [x0, z0, x1, z1] = p.plano; const tp = tl.load(BASE + `plano-${letra.toLowerCase()}${i}.webp`, () => this.sucio = true); tp.colorSpace = THREE.NoColorSpace; const pm = new THREE.MeshBasicMaterial({ map: tp, transparent: true, depthWrite: false, opacity: 0 }); const pl = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), pm); pl.rotation.x = -Math.PI / 2; pl.position.set((x0 + x1) / 2, .02, (z0 + z1) / 2); pl.renderOrder = 3; G.add(pl);
      this.grupo.add(G); this.plantas.push({ G, m, u, vid, cm, pl, pm, p });
    });
    // sombra en la mesa
    const L = d.inf.plantas[0].caja; const cx = (L[0] + L[2]) / 2, cz = (L[1] + L[3]) / 2; this.c0 = [cx, cz]; const tam = Math.max(L[2] - L[0], L[3] - L[1]) * 1.7; const k = document.createElement('canvas'); k.width = k.height = 256; const x = k.getContext('2d'); const e = 256 / tam; x.shadowColor = 'rgba(0,0,0,.9)'; x.shadowBlur = 26; x.fillStyle = 'rgba(0,0,0,.9)'; x.shadowOffsetX = 600; x.fillRect(128 - (L[2] - L[0]) / 2 * e - 600, 128 - (L[3] - L[1]) / 2 * e, (L[2] - L[0]) * e, (L[3] - L[1]) * e);
    this.som = new THREE.Mesh(new THREE.PlaneGeometry(tam, tam), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(k), transparent: true, opacity: .42, depthWrite: false })); this.som.rotation.x = -Math.PI / 2; this.som.position.set(cx, -.34, cz); this.grupo.add(this.som); this.grupo.position.set(-cx, 0, -cz);
    this.radio = Math.hypot(L[2] - L[0], L[3] - L[1]) / 2; this.nace = performance.now(); this.baja0 = 0; this.y = this.meta(); this.pintaRot(d.inf); this.caja.classList.add('lista'); this.arranca();
  }
  limpia() { for (const p of this.plantas) { p.m.geometry.dispose(); p.m.material.dispose(); p.pm.map?.dispose(); p.pm.dispose(); } this.plantas = []; this.grupo.clear(); this.rot.replaceChildren(); }
  meta() { const g = this.o.hueco ?? 4.1; return this.modo === 'todo' ? [-g / 2 - .3, g / 2 + .1] : this.modo === 0 ? [0, 7] : [-7, 0]; }
  ver(modo) { this.modo = modo; this.sucio = true; this.arranca(); this.rot.querySelectorAll('[data-f]').forEach(b => { const f = +b.dataset.f; b.hidden = modo === 'todo' ? !b.dataset.clave : f !== modo; }); }
  pintaRot(inf) { inf.plantas.forEach((p, f) => p.rotulos.forEach((r, i) => { const b = document.createElement(this.o.foto ? 'button' : 'span'); if (this.o.foto) { b.type = 'button'; b.addEventListener('click', () => this.o.foto(r, b)); b.setAttribute('aria-label', r.t + ': ver la foto del piso piloto'); } b.className = 'rotulo'; b.textContent = r.t; b.dataset.f = f; if (i < 3) b.dataset.clave = 1; b._p = new THREE.Vector3(r.x, .5, r.z); this.rot.append(b); })); this.ver(this.modo); }
  mandos() {
    const c = this.lienzo; let x0, y0, id = null; c.style.touchAction = 'pan-y';
    c.addEventListener('pointerdown', e => { id = e.pointerId; x0 = e.clientX; y0 = e.clientY; c.setPointerCapture(id); this.agarra = true; this.vel = 0; this.caja.classList.add('tocada'); });
    c.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = e.clientX; y0 = e.clientY; this.giro -= dx * .0062; this.vel = -dx * .0062; if (e.pointerType === 'mouse') this.alza = Math.min(1.32, Math.max(.36, this.alza + dy * .004)); this.sucio = true; });
    const fin = e => { if (e.pointerId !== id) return; id = null; this.agarra = false; this.ultimo = performance.now(); }; c.addEventListener('pointerup', fin); c.addEventListener('pointercancel', fin);
    this.rot.addEventListener('pointerenter', () => this.sobre = true, true); this.rot.addEventListener('pointerleave', () => this.sobre = false, true); this.rot.addEventListener('focusin', e => this.sobre = e.target.matches(':focus-visible')); this.rot.addEventListener('focusout', () => this.sobre = false);
  }
  arranca() { if (this.corre) return; this.corre = true; let t0 = performance.now(); const paso = t => { if (!this.visto || document.hidden) { this.corre = false; return; } const dt = Math.min(.05, (t - t0) / 1000); t0 = t; this.cuadro(t, dt); requestAnimationFrame(paso); }; requestAnimationFrame(paso); }
  cuadro(t, dt) {
    if (!this.plantas.length) return; const auto = !quieto && !this.o.fija && !this.agarra && !this.sobre && t - this.ultimo > 3000; if (auto) this.giro += dt * (this.o.vel ?? .24); else if (!this.agarra && Math.abs(this.vel) > .0004) { this.giro += this.vel; this.vel *= .93; }
    const meta = this.meta(); const s = quieto ? 1 : 1 - Math.pow(.006, dt); let mueve = false; const n = (t - this.nace) / 1000;
    this.plantas.forEach((p, i) => { const act = this.modo === 'todo' || this.modo === i; const dy = meta[i] - this.y[i]; if (Math.abs(dy) > .002) mueve = true; this.y[i] += dy * s; const da = (act ? 1 : 0) - this.al[i]; if (Math.abs(da) > .004) mueve = true; this.al[i] += da * (quieto ? 1 : 1 - Math.pow(.0008, dt)); if (Math.abs(da) < .004) this.al[i] = act ? 1 : 0;
      let c = quieto ? 1 : sale((n - .75 - i * .28) / 1.5); if (this.baja0) c = Math.min(c, 1 - suave((t - this.baja0) / 360)); if (c < 1) mueve = true; if (this.fuerza != null) c = this.fuerza; p.u.crece.value = Math.max(.002, c); p.u.alfa.value = this.al[i]; p.G.visible = this.al[i] > .01; p.G.position.y = this.y[i]; p.vid.scale.y = Math.max(.002, c); p.cm.opacity = .2 * this.al[i] * c; p.pm.opacity = Math.max(0, Math.min(1, n * 2.4)) * (1 - suave(c * 2.2)) * this.al[i]; p.pl.visible = p.pm.opacity > .01; });
    const yb = this.modo === 1 ? this.y[1] : this.y[0]; if (this.som) { this.som.position.y = yb - .36; }
    if (t - (this.acerca || -1e9) < 1500) mueve = true; if (!(auto || mueve || this.sucio || this.agarra || Math.abs(this.vel) > .0004)) return; this.sucio = false;
    // encuadre: que quepa girando; al volver al plano, la cámara sube
    const cr = this.plantas[this.modo === 1 ? 1 : 0].u.crece.value; const a = this.alza + Math.max(0, (this.modo === 'todo' ? 1.0 : 1.32) - this.alza) * (1 - suave(cr * 1.15)); 
    const f0 = this.cam.fov * Math.PI / 360, fv = Math.atan(Math.tan(f0) * (this.h - this.bajo) / this.h), fh = Math.atan(Math.tan(f0) * this.cam.aspect); const alto = this.modo === 'todo' ? (this.o.hueco ?? 4.1) / 2 + 1.1 : .9; const R = this.radio * (this.o.margen ?? 1); const dv = (R * Math.sin(a) + alto * Math.cos(a)) / Math.tan(fv) + R * .55, dh = R / Math.tan(fh) + R * .35; this.dist = (this.dist ?? 0) + (Math.max(dv, dh) / this.zoom - (this.dist ?? 0)) * (this.dist ? s : 1);
    const D = this.dist; const ty = this.o.ty ?? 0; this.cam.position.set(Math.sin(this.giro) * Math.cos(a) * D, Math.sin(a) * D + ty, Math.cos(this.giro) * Math.cos(a) * D); this.cam.lookAt(0, ty, 0); this.r.render(this.esc, this.cam); this.rotula();
  }
  rotula() {
    const v = new THREE.Vector3(), puestos = [], c = this.cam.position, sup = this.plantas[1]; const gx = this.grupo.position.x, gz = this.grupo.position.z;
    for (const b of [...this.rot.children].sort((a, b) => b.dataset.f - a.dataset.f)) { if (b.hidden) continue; const f = +b.dataset.f; v.copy(b._p); v.y += this.y[f] ?? 0; v.x += gx; v.z += gz;
      let ver = this.al[f] > .9 && (this.plantas[f]?.u.crece.value ?? 0) > .9;
      if (ver && f === 0 && this.modo === 'todo' && sup) { const k = (this.y[1] - .3 - v.y) / (c.y - v.y), x = v.x + (c.x - v.x) * k - gx, z = v.z + (c.z - v.z) * k - gz, q = sup.p.caja; if (x > q[0] - .3 && x < q[2] + .3 && z > q[1] - .3 && z < q[3] + .3) ver = false; }
      v.project(this.cam); const w2 = (b._w ||= b.offsetWidth) / 2, x = Math.min(this.w - w2 - 6, Math.max(w2 + 6, (v.x * .5 + .5) * this.w)), y = (-v.y * .5 + .5) * this.h;
      if (ver) { const r = [x - w2 - 4, y - 17, x + w2 + 4, y + 17]; if (puestos.some(p => r[0] < p[2] && r[2] > p[0] && r[1] < p[3] && r[3] > p[1])) ver = false; else puestos.push(r); }
      b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; b.style.opacity = ver ? 1 : 0; b.style.visibility = ver ? '' : 'hidden'; } }
}
