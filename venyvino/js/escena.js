// Portada: al bajar, la botella se descorcha y llena la copa en la barra de Ven y Vino.
import { T, botella, copa, vino, sacacorchos, entorno, suelta, dentro, FONDO, VINO3D, lienzo2d } from './botella3d.js';
import { azar } from './etiquetas.js';
import { tabla } from './tabla3d.js';
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sv = (a, b, x) => { x = lim((x - a) / (b - a)); return x * x * x * (x * (x * 6 - 15) + 10); }, mez = (a, b, k) => a + (b - a) * k;
const GX = -.72, GZ = .22, BX = .62, BZ = -.12, LLENO = 1.4, ANG = 1.74;

function madera() { // tablero de listones, como sus mesas
  const S = 1024, [c, x] = lienzo2d(S, S), [b, y] = lienzo2d(S, S), R = azar(431), n = 9, h = S / n;
  for (let f = 0; f < n; f++) { const t = R(), H = 27 + t * 5, L = 41 + R() * 12; x.fillStyle = `hsl(${H} ${27 + t * 6}% ${L + 9}%)`; x.fillRect(0, f * h, S, h); y.fillStyle = `rgb(${120 + t * 40 | 0},0,0)`; y.fillRect(0, f * h, S, h);
    x.save(); x.beginPath(); x.rect(0, f * h, S, h); x.clip(); const cx = R() * S, k = 40 + R() * 90; for (let i = 0; i < 70; i++) { const Y = f * h + R() * h, a = (R() - .5) * 26; x.strokeStyle = R() > .3 ? `rgba(66,34,12,${.05 + R() * .16})` : 'rgba(255,214,160,.12)'; x.lineWidth = .5 + R() * 2.2; x.beginPath(); for (let q = 0; q <= S; q += 32) x.lineTo(q, Y + Math.sin(q / S * 6.283 + i * .02) * a * .3 + Math.exp(-(((q - cx) / k) ** 2)) * a); x.stroke(); }
    x.fillStyle = 'rgba(44,20,6,.3)'; for (let i = 0; i < 420; i++) x.fillRect(R() * S, f * h + R() * h, 5 + R() * 26, .8); x.restore(); x.fillStyle = 'rgba(28,12,4,.75)'; x.fillRect(0, f * h - 1, S, 2.4); }
  const T1 = q => { const t = new T.CanvasTexture(q); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; }; const m = T1(c); m.colorSpace = T.SRGBColorSpace; return m;
}
export async function escena(lienzo, op) {
  const r = new T.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!op.guarda }); r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.02; r.shadowMap.enabled = true; r.shadowMap.type = T.VSMShadowMap; r.transmissionResolutionScale = innerWidth < 800 ? .7 : .9;
  const s = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .2, 60); s.environment = entorno(r, 'bar'); s.environmentIntensity = .62;
  // fondo: foto de su local, desenfocada
  const tf = await new T.TextureLoader().loadAsync(op.fondo); tf.colorSpace = T.SRGBColorSpace; const fondo = new T.Mesh(new T.PlaneGeometry(15.6, 15.6 * tf.image.height / tf.image.width), new T.MeshBasicMaterial({ map: tf, color: new T.Color(op.brillo ?? 1, op.brillo ?? 1, op.brillo ?? 1), toneMapped: false })); s.add(fondo);
  fondo.material.onBeforeCompile = h => { h.fragmentShader = h.fragmentShader.replace('#include <map_fragment>', 'vec2 px=1.7/vec2(textureSize(map,0)); vec4 q=vec4(0.); for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){float w=exp(-float(i*i+j*j)*.28);q+=vec4(texture2D(map,vMapUv+vec2(i,j)*px).rgb,1.)*w;} diffuseColor.rgb*=q.rgb/q.a;').replace('#include <dithering_fragment>', 'gl_FragColor.rgb+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.012;'); };
  // barra
  const mb = new T.MeshPhysicalMaterial({ map: madera(), roughness: .42, clearcoat: .35, clearcoatRoughness: .32, envMapIntensity: .8 }); mb.map.repeat.set(1.5, .75);
  const vestir = (m, mb2) => { m.customProgramCacheKey = () => 'barra' + mb2; m.onBeforeCompile = h => { h.vertexShader = 'varying vec3 pw;\n' + h.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n pw=(modelMatrix*vec4(position,1.)).xyz;'); h.fragmentShader = `#define TR ${mb2 ? '1.' : '0.'}\nvarying vec3 pw;\n` + h.fragmentShader.replace('#include <map_fragment>', 'float lej=smoothstep(-.3,-2.6,pw.z); vec4 sd=texture2D(map,vMapUv,lej*5.5); diffuseColor*=sd; diffuseColor.a=1.-smoothstep(-1.75,-2.75,pw.z); if(pw.z<-1.7&&TR<.5||pw.z>=-1.7&&TR>.5) discard;'); }; };
  const ml = mb.clone(); ml.transparent = true; vestir(mb, false); vestir(ml, true);
  const barra = new T.Mesh(new T.PlaneGeometry(20, 10), mb); barra.rotation.x = -Math.PI / 2; barra.position.set(0, 0, 2.2); barra.receiveShadow = true; const lejos = new T.Mesh(barra.geometry, ml); lejos.rotation.copy(barra.rotation); lejos.position.copy(barra.position); lejos.renderOrder = -1; s.add(barra, lejos);
  // luces
  s.add(new T.HemisphereLight(0xfff2e6, 0x8a6a50, .8)); const sol = new T.SpotLight(0xfff4e8, 330, 30, .34, .9, 2); sol.position.set(-4.6, 7.6, 5.2); sol.target.position.set(0, .9, 0); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); sol.shadow.radius = 7; sol.shadow.blurSamples = 14; sol.shadow.bias = -.0006; sol.shadow.normalBias = .02; sol.shadow.camera.near = 4; sol.shadow.camera.far = 16; s.add(sol, sol.target);
  const con = new T.SpotLight(0xffc489, 110, 24, .5, 1, 2); con.position.set(5, 5.4, -3.6); con.target.position.set(0, 1.4, 0); s.add(con, con.target);
  // manchas: sombra de contacto, sombra de la copa y la luz teñida que deja el vino
  const mancha = (d, w, h, mezcla) => { const [c, x] = lienzo2d(256, 256); d(x); const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, blending: mezcla || T.NormalBlending, toneMapped: false })); m.material.map.colorSpace = T.SRGBColorSpace; m.rotation.x = -Math.PI / 2; s.add(m); return m; };
  const rad = (x, r0, r1, c0, c1) => { const g = x.createRadialGradient(128, 128, r0, 128, 128, r1); g.addColorStop(0, c0); g.addColorStop(1, c1); x.fillStyle = g; x.fillRect(0, 0, 256, 256); };
  const cb = mancha(x => rad(x, 62, 127, 'rgba(14,6,2,.85)', 'rgba(14,6,2,0)'), 1.42, 1.42), cg = mancha(x => rad(x, 70, 124, 'rgba(14,6,2,.42)', 'rgba(14,6,2,0)'), 1.12, 1.12); cb.position.set(BX, .002, BZ); cg.position.set(GX, .002, GZ);
  const cau = mancha(x => { x.filter = 'blur(9px)'; x.fillStyle = 'rgba(255,255,255,.4)'; x.beginPath(); x.ellipse(128, 128, 74, 44, 0, 0, 7); x.fill(); x.filter = 'blur(5px)'; x.strokeStyle = '#fff'; x.lineWidth = 7; x.beginPath(); x.moveTo(62, 104); x.quadraticCurveTo(122, 118, 188, 128); x.quadraticCurveTo(122, 138, 62, 152); x.stroke(); }, 1.5, 1.1, T.AdditiveBlending); cau.position.set(GX + .82, .004, GZ - .72); cau.rotation.z = .84;
  // piezas
  const gb = new T.Group(); s.add(gb); let bot = null; const cp = copa(1); cp.position.set(GX, 0, GZ); s.add(cp); const vi = vino('tinto'); vi.g.position.copy(cp.position); s.add(vi.g); vi.pon(FONDO);
  const sac = sacacorchos(); s.add(sac); const tab = tabla(); tab.scale.setScalar(.98); s.add(tab); const ct = mancha(x => { x.filter = 'blur(12px)'; x.fillStyle = 'rgba(14,6,2,.75)'; x.fillRect(34, 60, 188, 136); }, 3.1, 1.9);
  // chorro
  const NC = 46, MC = 12, gc = new T.BufferGeometry(), pc = new Float32Array((NC + 1) * (MC + 1) * 3), nc = pc.slice(), ic = []; for (let i = 0; i < NC; i++) for (let j = 0; j < MC; j++) { const a = i * (MC + 1) + j, b = a + MC + 1; ic.push(a, a + 1, b, b, a + 1, b + 1); } gc.setAttribute('position', new T.BufferAttribute(pc, 3)); gc.setAttribute('normal', new T.BufferAttribute(nc, 3)); gc.setIndex(ic);
  const mch = new T.MeshPhysicalMaterial({ roughness: .05, clearcoat: 1, envMapIntensity: 1.5, side: T.DoubleSide }), cho = new T.Mesh(gc, mch); cho.frustumCulled = false; cho.castShadow = true; cho.visible = false; s.add(cho);
  let vx = 0, vz = 0, dx = 0, dz = 0, gira = 0, ox0 = 0, oz0 = 0, ux = 0, uz = 0, tipo = 'tinto', p = 0, pv = 0, giro = quieto ? 0 : -.6, vel = 0, toca = false, pausa = 0, px = 0, visible = true, lista = false, previo = performance.now(), mx = 0, my = 0, rx = 0, ry = 0, flujo = 0, cola = 1, cab = 0, cambio = null, vw = 1, vh = 1, onda = 0, sucio = true, caudal = 0;
  const toque = op.toque || lienzo; toque.style.touchAction = 'pan-y';
  toque.addEventListener('pointerdown', e => { if (e.target.closest('a,button,input,label') || pv > .07) return; toca = true; px = e.clientX; vel = 0; toque.setPointerCapture(e.pointerId); toque.classList.add('agarra'); });
  toque.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; } if (!toca) return; const d = (e.clientX - px) * .01; giro += d; vel = d * 60; px = e.clientX; });
  const fin = () => { if (toca) { toca = false; pausa = performance.now() + 3000; toque.classList.remove('agarra'); } }; toque.addEventListener('pointerup', fin); toque.addEventListener('pointercancel', fin);
  function mide() { const w = lienzo.clientWidth, h = lienzo.clientHeight; if (!w || !h) return; vw = w; vh = h; r.setPixelRatio(Math.min(devicePixelRatio || 1, w < 800 ? 1.75 : 1.5)); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); sucio = true; }
  new ResizeObserver(mide).observe(lienzo); mide(); new IntersectionObserver(e => { visible = e.at(-1).isIntersecting; sucio = true; }).observe(lienzo);
  // [p, x, y, ancho, alto, elevación]: lo que tiene que caber en cada momento
  const K = [[0, -.06, 1.5, 2.65, 3.75, .1], [.14, .1, 1.75, 2.5, 3.5, .09], [.24, .5, 2.86, 1.62, 2.35, .12], [.42, .42, 2.95, 1.75, 2.5, .1], [.56, -.2, 2.2, 2.3, 2.7, .13], [.84, -.36, 1.88, 2.15, 2.6, .16], [1, .02, 1.24, 2.95, 3.95, .22]];
  function camara(q) {
    let i = 0; while (i < K.length - 2 && q > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], k = sv(a[0], b[0], q), v = a.map((x, j) => mez(x, b[j], k)), est = vw < 820, tan = Math.tan(cam.fov * Math.PI / 360);
    const zx = est ? 1 : .56, zy = est ? .6 : .92, d = Math.max(v[3] / (2 * tan * cam.aspect * zx), v[4] / (2 * tan * zy)); rx += (mx - rx) * .05; ry += (my - ry) * .05;
    const el = v[5] + ry * .03, az = .05 + rx * .09, tx = v[1], ty = v[2]; cam.position.set(tx + Math.sin(az) * Math.cos(el) * d, ty + Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d); cam.lookAt(tx, ty, 0);
    const ox = est ? 0 : -.2 * vw, oy = est ? (.165 + .054 * sv(.86, .985, q)) * vh : 0; cam.setViewOffset(vw, vh, ox, oy, vw, vh);
    const df = cam.position.z + 7.5, hf = 2 * tan * df * 1.3, wf = hf * cam.aspect * 1.0, e = Math.max(hf / (15.6 * tf.image.height / tf.image.width), wf * 1.35 / 15.6, .7); fondo.scale.setScalar(e * (est ? 1.18 : 1.42)); fondo.position.set(tx + (est ? .9 : 2.5), (est ? 2.7 : 2.95) + (ty - 1.5) * .8, -7.5);
  }
  const m3 = new T.Vector3(), q3 = new T.Vector3();
  function coloca(t, dt) {
    const q = pv, u = bot.userData; camara(q);
    // giro libre arriba; al empezar a bajar se pone de frente
    const g = sv(.02, .12, q), n = Math.round(giro / 6.2832) * 6.2832 + .1; bot.rotation.y = mez(giro, n, g);
    // etiqueta del precio: se descuelga y se va a la cuenta
    const kt = sv(.05, .15, q); u.tag.visible = kt < .995; u.tag.position.set(-kt * 1.1, kt * 1.35 + Math.sin(kt * 3.14) * .15, kt * 1.5); u.tag.rotation.z = kt * .5;
    // tapa de la cápsula: salta y se queda en la barra
    const ka = sv(.13, .235, q), c = u.tapa; c.position.set(ka * .74, mez(2.93, .066, ka * ka) + Math.sin(ka * 3.1416) * .5, ka * .5); c.rotation.set(ka * (6.2832 + 2.95), 0, ka * .4);
    // sacacorchos: entra girando y tira del corcho
    const kb = sv(.17, .235, q), ke = lim((q - .235) / .125), kr = sv(.375, .455, q), ks = sv(.45, .53, q), top = 2.985, dentroK = .43 * ke, tir = kr * .5; sac.visible = kb > .001 && ks < .999; const vib = kr > 0 && kr < 1 ? Math.sin(t / 21) * .003 * (1 - kr) : 0;
    const sx = BX + ks * 1.6, sy = mez(top + 1.6, top, kb) - dentroK + tir + ks * 1.5; sac.position.set(sx + vib, sy, BZ); sac.rotation.set(0, -(ke * .43 / (.54 / 5.2)) * 6.2832 + .5 - ks * .8, -ks * .35);
    u.corcho.visible = ks < .999; u.corcho.position.set(vib, top + tir + Math.max(0, kr - .98) * 1.2, 0); if (ks > 0) { m3.set(sx, sy + .43, BZ); gb.worldToLocal(m3); u.corcho.position.copy(m3); u.corcho.rotation.z = -ks * .35; } else u.corcho.rotation.z = 0; u.corcho.rotation.y = -bot.rotation.y;
    // servir
    const s1 = sv(.5, .625, q), s2 = sv(.85, .935, q), k = s1 * (1 - s2), nivelar = lim((q - .625) / .22), a = ANG * k - (1 - caudal) * .2 * (k > .97 ? 1 : sv(.6, .97, k)); const mxo = mez(BX, GX + .19, k), myo = mez(3, 2.2 + .36, k) + Math.sin(k * 3.1416) * .42, mzo = mez(BZ, GZ, k);
    gb.rotation.z = a; gb.position.set(mxo + Math.sin(a) * 3, myo - Math.cos(a) * 3, mzo); if (s2 > 0 && k > .001) bot.rotation.y += Math.sin(s2 * 3.1416) * .9; cb.material.opacity = Math.pow(1 - sv(0, .22, k), 2);
    // la copa se mece en círculos al acabar de servir, y el vino la sigue con retraso (muelle amortiguado)
    const meta = mez(FONDO, LLENO, Math.pow(nivelar, .72)), nv = vi.nivel, nuevo = meta, m1 = sv(.93, .955, q); gira = m1 > .5 && !quieto ? gira + dt : 0; const am = gira ? sv(0, .9, gira) * (1 - sv(3.4, 6.2, gira)) : 0, w = gira * 6.4, cxg = Math.cos(w) * .085 * am, czg = Math.sin(w) * .085 * am, rx1 = (mx - ox0) * m1, rz1 = (my - oz0) * m1; ox0 += (mx - ox0) * Math.min(1, dt * 5); oz0 += (my - oz0) * Math.min(1, dt * 5);
    cp.position.set(GX + cxg, 0, GZ + czg); vi.g.position.copy(cp.position); cg.position.set(GX + cxg, .0025, GZ + czg);
    const ax = Math.cos(w) * .27 * am + rx1 * .75, az = Math.sin(w) * .27 * am + rz1 * .6; for (let i = 0; i < 3; i++) { const h = dt / 3; vx += ((ax - dx) * 120 - vx * 3.6) * h; vz += ((az - dz) * 120 - vz * 3.6) * h; dx += vx * h; dz += vz * h; } dx = lim(dx, -.42, .42); dz = lim(dz, -.42, .42); if (q < .6) dx = dz = vx = vz = 0; vi.pon(nuevo, dx, dz);
    // la tabla llega por la derecha, como si la empujara quien está detrás de la barra
    const kt2 = sv(.895, .985, q), est = vw < 820; tab.visible = ct.visible = kt2 > .002; tab.position.set(mez(3.6, est ? .04 : .1, kt2), 0, mez(1.5, 1.32, kt2)); tab.rotation.y = mez(-.7, .13, kt2); ct.position.set(tab.position.x + .06, .0035, tab.position.z + .03); ct.rotation.z = tab.rotation.y; const sube = Math.abs(nuevo - nv) > .00006 && q > .625 && q < .847;
    // el chorro cae a la velocidad de verdad: 14 centésimas de la boca a la copa
    caudal += ((sube ? 1 : 0) - caudal) * Math.min(1, dt * (sube ? 9 : 4)); if (sube) { cola = 0; cab = Math.min(1, cab + dt / .14); flujo = Math.min(1, flujo + dt * 6); } else if (cab > 0) { flujo = Math.max(.35, flujo - dt * 3); if (caudal < .35 || q >= .847 || q <= .625) { cola = Math.min(1, cola + dt / .16); if (cola >= 1) { cab = 0; flujo = 0; } } }
    onda += ((sube && cab >= 1 ? 1 : 0) - onda) * Math.min(1, dt * (sube ? 8 : 1.6)); vi.uo.value = quieto ? 0 : onda; vi.ut.value = t / 1000; chorro(t, a, Math.max(nuevo, FONDO + .02));
    const l = lim((nuevo - FONDO) / (LLENO - FONDO)); cau.material.opacity = l * .5; cg.material.opacity = .8;
  }
  function chorro(t, a, yf) {
    cho.visible = cab > .01 && cola < .99; if (!cho.visible) return; q3.set(-.092, 3.0, 0).applyAxisAngle(new T.Vector3(0, 0, 1), a).add(gb.position); const v0 = -.55, G = 98, y0 = q3.y, T1 = Math.sqrt(2 * (y0 - yf + .02) / G), r0 = .062 * (.55 + .45 * flujo);
    for (let i = 0; i <= NC; i++) { const k = mez(cola, cab, i / NC), tt = T1 * k, x = q3.x + v0 * tt, y = y0 - G * tt * tt / 2, vv = Math.sqrt(1.1 + (G * tt) ** 2), rr = i === NC && cab < 1 ? .001 : Math.max(.021, r0 * Math.sqrt(2.2 / vv)) * (1 + .13 * Math.sin(y * 34 + t / 26) * k), an = 1 + .55 * (1 - k) ** 4, w = Math.sin(y * 9 + t / 60) * .0035 * k;
      for (let j = 0; j <= MC; j++) { const f = j / MC * 6.2832 + y * 5, n = (i * (MC + 1) + j) * 3; pc[n] = x + w + Math.cos(f) * rr; pc[n + 1] = y; pc[n + 2] = q3.z + Math.sin(f) * rr * an; nc[n] = Math.cos(f); nc[n + 1] = 0; nc[n + 2] = Math.sin(f); } }
    gc.attributes.position.needsUpdate = gc.attributes.normal.needsUpdate = true;
  }
  const ruta = { tinto: '#74061f', blanco: '#ecd77e', rosado: '#f2979a' };
  function pinta() { r.render(s, cam); }
  function paso(t) {
    requestAnimationFrame(paso); const dt = Math.min(.05, (t - previo) / 1000); previo = t; if (!visible || !lista || document.hidden || op.fijo) return; const antes = pv; let d = (p - pv) * Math.min(1, dt * (quieto ? 60 : 6)); const tope = quieto ? 9 : .5 * dt; pv += lim(d, -tope * 1.8, tope); if (Math.abs(p - pv) < .0004) pv = p;
    if (!toca && pv < .12) { if (Math.abs(vel) > .02 && t < pausa) { giro += vel * dt; vel *= Math.pow(.05, dt); } else if (t > pausa && !quieto) giro += .38 * dt; }
    if (cambio) { const k = Math.min(1, (t - cambio.t0) / 900); if (k >= .5 && !cambio.hecho) { cambio.hecho = true; cambio.fn(); } gb.userData.sale = Math.sin(k * 3.1416); if (k >= 1) { cambio = null; gb.userData.sale = 0; } sucio = true; }
    const vivo = pv < .12 || gira > 0 && gira < 7 || Math.abs(vx) + Math.abs(vz) > .004 || antes !== pv || toca || cab > 0 || onda > .004 || caudal > .01 || Math.abs(mx - rx) > .003 || Math.abs(my - ry) > .003; if (!vivo && !sucio) return; sucio = false; coloca(t, dt); if (gb.userData.sale) gb.position.x += gb.userData.sale * 3.4; pinta(); op.alMover?.(pv);
  }
  requestAnimationFrame(paso);
  const pon = v => { if (bot) { gb.remove(bot); suelta(bot); } bot = botella(v, op.logo, { cuelga: true, abrible: true }); gb.add(bot); const u = bot.userData; if (!u.puesto) { gb.add(u.corcho); u.puesto = 1; } tipo = v.tipo; vi.tipo(tipo); mch.color.set(ruta[tipo]); mch.transparent = tipo !== 'tinto'; mch.opacity = tipo === 'tinto' ? 1 : .72; mch.needsUpdate = true; cau.material.color.set({ tinto: '#c3143a', blanco: '#ffd977', rosado: '#ff9a86' }[tipo]); const top = u.corcho.children[0].material; if (tipo !== 'tinto') top[2].color.set('#d8b98a'); sucio = true; };
  const api = { get p() { return pv; }, get lista() { return lista; }, r, s, cam, fondo, sol, con, op,
    vinoPrimero(v) { pon(v); }, vinoYa(v) { gb.remove(bot.userData.corcho); pon(v); },
    vino(v) { const viejo = bot?.userData.corcho, f = () => { viejo && gb.remove(viejo); pon(v); }; if (!lista || quieto) f(); else if (cambio && !cambio.hecho) cambio.fn = f; else cambio = { t0: performance.now(), fn: f, hecho: false }; sucio = true; },
    progreso(x) { p = lim(x); }, salta(x) { p = pv = lim(x); sucio = true; },
    pose(x, { g = .1, chorro: ch = 0 } = {}) { op.fijo = true; p = pv = x; giro = g; mx = my = rx = ry = 0; gira = 0; dx = dz = vx = vz = 0; const t = 5000; coloca(t, 0); if (!ch) { cab = 0; cola = 1; flujo = caudal = onda = 0; vi.uo.value = 0; coloca(t, 0); } if (ch) { cab = 1; cola = 0; flujo = 1; caudal = 1; onda = 1; vi.uo.value = 1; coloca(t, .001); cab = 1; cola = 0; } pinta(); }, async arranca() { coloca(performance.now(), .016); await r.compileAsync(s, cam); lista = true; previo = performance.now(); pinta(); } };
  return api;
}
