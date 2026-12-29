// Portada: al bajar, la botella se descorcha y llena la copa en la barra de Ven y Vino.
// La botella y la copa se calculan rayo a rayo (js/vidrio.js y js/botellav.js) y se revelan como una foto (js/bar.js).
import { T, foto, entornoBar, barraMadera, planoFondo, revelado, comun, tarda, ZF, AF } from './bar.js';
import { copaVidrio, copia, fino, FONDO, ALTO, dentro, radioQ, Q } from './vidrio.js';
import { visteVidrio, alDia, CUERPO } from './botellav.js';
import { corcho, cuelgue, sacacorchos, suelta } from './cosas.js';
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sv = (a, b, x) => { x = lim((x - a) / (b - a)); return x * x * x * (x * (x * 6 - 15) + 10); }, mez = (a, b, k) => a + (b - a) * k;
const GX = -.72, GZ = .22, BX = .62, BZ = -.12, LLENO = 1.4, ANG = 1.74;
const capa = (o, n) => { o.traverse(q => q.layers.set(n)); return o; };

// cuánto vino queda y a qué altura: el nivel sigue horizontal aunque la botella se tumbe
function vasija(v) {
  const q = Q[CUERPO[v.forma].q + 'I'], N = 60, S = Array.from({ length: N }, (_, i) => { const y = .1 + (i + .5) * 2.9 / N; return [y, radioQ(q, y)]; }), h = 2.9 / N;
  const vol = (ny, nh, w) => { let t = 0; for (const [y, R] of S) { const c = lim((w - ny * y) / (nh * R + 1e-6), -1, 1); t += R * R * (Math.PI - Math.acos(c) + c * Math.sqrt(1 - c * c)); } return t * h; };
  const lleno = vol(1, 1e-6, 2.42); return { lleno, altura(a, V) { const ny = Math.cos(a), nh = Math.abs(Math.sin(a)) + 1e-6; let lo = -1.2, hi = 3.2; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; vol(ny, nh, m) < V ? lo = m : hi = m; } return (lo + hi) / 2; } };
}
export async function escena(lienzo, op) {
  const r = new T.WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!op.guarda }); r.toneMapping = T.NoToneMapping; let roto = false; r.debug.onShaderError = () => { roto = true; };
  const base = op.base || 'img/', [tf, te, tm, ts, tp] = await Promise.all([foto(base + 'fondo2.webp', { colorSpace: T.NoColorSpace }), foto(base + 'reflejo.webp'), foto(base + 'barra.webp', { wrapS: T.MirroredRepeatWrapping, wrapT: T.MirroredRepeatWrapping }), op.sombras === false ? null : foto(base + 'sombras.webp', { colorSpace: T.NoColorSpace }), foto(base + 'plato.webp', { anisotropy: 8 })]);
  const s = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .2, 60), env = entornoBar(r, tf, te, tm); s.environment = env.pmrem; s.environmentIntensity = .62;
  const uB = comun(env.cubo, ZF), uC = comun(env.cubo, ZF), rev = revelado(r, uB, uC);
  const fondo = planoFondo(tf, op.brillo ?? .74); s.add(fondo); fondo.renderOrder = -2; const barra = barraMadera(tm, env.cubo), ub = barra.userData.u; s.add(barra); if (ts) ub.tS.value = ts;
  // luz de los objetos que no son vidrio: el foco de encima de la barra y la claridad del escaparate
  const sol = new T.SpotLight(0xffd9a8, 150, 30, .42, .9, 2); sol.position.set(2.4, 8.2, 1.9); sol.target.position.set(.1, .4, .4); s.add(sol, sol.target);
  const con = new T.DirectionalLight(0xdfeaff, .9); con.position.set(-7, 4.2, 5); s.add(con);
  // piezas
  const gb = new T.Group(); s.add(gb); let bot = null, vas = null; const cp = copaVidrio(uC), uc = cp.u; cp.g.position.set(GX, 0, GZ); s.add(cp.g);
  const sac = sacacorchos(tm); s.add(sac); // el plato es una foto del suyo, puesta donde le toca y siempre de cara: la cámara la mira casi con el ángulo con que se hizo
  const tab = new T.Mesh(new T.PlaneGeometry(2.182, 2.182 * tp.image.height / tp.image.width), new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { t: { value: tp } }, vertexShader: 'varying vec2 v;void main(){v=uv;vec4 c=viewMatrix*vec4(modelMatrix[3].xyz,1.);c.xy+=position.xy;gl_Position=projectionMatrix*c;}', fragmentShader: 'varying vec2 v;uniform sampler2D t;void main(){vec4 c=texture2D(t,v);c.rgb*=mix(vec3(1.12,1.,.86),vec3(.92,.8,.66),v.x)*(.62+.5*v.y);gl_FragColor=c;}' })); tab.frustumCulled = false; tab.renderOrder = 9; s.add(tab);
  // chorro
  const NC = 46, MC = 16, gc = new T.BufferGeometry(), pc = new Float32Array((NC + 1) * (MC + 1) * 3), nc = pc.slice(), ic = []; for (let i = 0; i < NC; i++) for (let j = 0; j < MC; j++) { const a = i * (MC + 1) + j, b = a + MC + 1; ic.push(a, a + 1, b, b, a + 1, b + 1); } gc.setAttribute('position', new T.BufferAttribute(pc, 3)); gc.setAttribute('normal', new T.BufferAttribute(nc, 3)); gc.setIndex(ic);
  const mch = fino(uB, { uPos: { value: new T.Vector3() }, uSl: uc.uSl, uL: { value: new T.Vector4(1.345, .7435, .085, .1) } }), cho = new T.Mesh(gc, mch); cho.frustumCulled = false; cho.visible = false; capa(cho, 1); const cho2 = copia(cho, uB, 3); s.add(cho, cho2);
  let vx = 0, vz = 0, dx = 0, dz = 0, gira = 0, ox0 = 0, oz0 = 0, tipo = 'tinto', p = 0, pv = 0, giro = quieto ? 0 : -.6, vel = 0, toca = false, pausa = 0, px = 0, visible = true, lista = false, previo = performance.now(), mx = 0, my = 0, rx = 0, ry = 0, flujo = 0, cola = 1, cab = 0, cambio = null, vw = 1, vh = 1, onda = 0, sucio = true, caudal = 0;
  const toque = op.toque || lienzo; toque.style.touchAction = 'pan-y';
  toque.addEventListener('pointerdown', e => { if (e.target.closest('a,button,input,label') || pv > .07) return; toca = true; px = e.clientX; vel = 0; toque.setPointerCapture(e.pointerId); toque.classList.add('agarra'); });
  toque.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; } if (!toca) return; const d = (e.clientX - px) * .01; giro += d; vel = d * 60; px = e.clientX; });
  const fin = () => { if (toca) { toca = false; pausa = performance.now() + 3000; toque.classList.remove('agarra'); } }; toque.addEventListener('pointerup', fin); toque.addEventListener('pointercancel', fin);
  // calidad: se mide sola y baja según lo que dé de sí el aparato [densidad, escala del vidrio en movimiento, muestras, rebotes de luz]
  const NIV = [[2, .85, 1, 13], [1.6, .85, 1, 13], [1.25, .85, 1, 13], [1, .85, 1, 13], [1, .7, 1, 12], [.85, .66, 1, 10], [.7, .6, 1, 8]]; let niv = op.nivel ?? 2, med = [], fijoN = op.nivel != null;
  function mide() { const w = lienzo.clientWidth, h = lienzo.clientHeight; if (!w || !h) return; vw = w; vh = h; const [dp, ks, mu, np] = NIV[niv], est = w < 820, pr = op.dpr ?? Math.min(devicePixelRatio || 1, est ? dp * 1.35 : dp); rev.ks = ks; rev.mu = mu; uc.uNP.value = np; r.setPixelRatio(pr); r.setSize(w, h, false); const b = r.getDrawingBufferSize(new T.Vector2()); rev.tam(b.x, b.y); cam.aspect = w / h; cam.updateProjectionMatrix(); sucio = true; }
  new ResizeObserver(mide).observe(lienzo); mide(); new IntersectionObserver(e => { visible = e.at(-1).isIntersecting; sucio = true; }).observe(lienzo);
  // [p, x, y, ancho, alto, elevación]: lo que tiene que caber en cada momento
  const K = [[0, -.06, 1.5, 2.65, 3.75, .1], [.14, .1, 1.75, 2.5, 3.5, .09], [.24, .5, 2.86, 1.62, 2.35, .12], [.42, .42, 2.95, 1.75, 2.5, .1], [.56, -.2, 2.2, 2.3, 2.7, .13], [.84, -.36, 1.88, 2.15, 2.6, .16], [1, .06, 1.12, 2.95, 4.25, .22]];
  function camara(q) {
    let i = 0; while (i < K.length - 2 && q > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], k = sv(a[0], b[0], q), v = a.map((x, j) => mez(x, b[j], k)), est = vw < 820, tan = Math.tan(cam.fov * Math.PI / 360);
    const zx = est ? 1 : .56, zy = est ? (vh < 520 ? .53 : .6) : .92, d = Math.max(v[3] / (2 * tan * cam.aspect * zx), v[4] / (2 * tan * zy)); rx += (mx - rx) * .05; ry += (my - ry) * .05;
    const el = v[5] + ry * .03, az = .05 + rx * .09, tx = v[1], ty = v[2]; cam.position.set(tx + Math.sin(az) * Math.cos(el) * d, ty + Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d); cam.lookAt(tx, ty, 0);
    const ox = est ? 0 : -.2 * vw, oy = est ? (.165 + .054 * sv(.86, .985, q)) * vh : 0; cam.setViewOffset(vw, vh, ox, oy, vw, vh);
    // la pared del fondo tiene que tapar todo el encuadre; se mueve menos que lo de delante, como en la realidad
    const df = cam.position.z - ZF, hf = 2 * tan * df, wf = hf * cam.aspect, AH = AF * tf.image.height / tf.image.width, fx = est ? .5 : .7, xc = tx - Math.sin(az) * df * .9, e = Math.max(1, wf * 1.06 / AF, hf * 1.12 / AH); fondo.scale.setScalar(e); fondo.position.set(xc + (.5 - fx) * wf + (est ? 3.2 : 1.2), cam.position.y - Math.sin(el) * df * .82 + (est ? 1.6 : 1.4), ZF);
  }
  const m3 = new T.Vector3(), q3 = new T.Vector3(), ejeZ = new T.Vector3(0, 0, 1); let vCopa = 0; { const f = y => { let t = 0; for (let i = 0; i < 40; i++) { const h = (y - FONDO) / 40, R = dentro(FONDO + (i + .5) * h); t += Math.PI * R * R * h; } return t; }; vCopa = f; }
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
    const s1 = sv(.5, .625, q), s2 = sv(.85, .935, q), k = s1 * (1 - s2), nivelar = lim((q - .625) / .22), a = ANG * k - (1 - caudal) * .2 * (k > .97 ? 1 : sv(.6, .97, k)); const mxo = mez(BX, GX + .19, k), myo = mez(3, ALTO + .36, k) + Math.sin(k * 3.1416) * .42, mzo = mez(BZ, GZ, k);
    gb.rotation.z = a; gb.position.set(mxo + Math.sin(a) * 3, myo - Math.cos(a) * 3, mzo); if (s2 > 0 && k > .001) bot.rotation.y += Math.sin(s2 * 3.1416) * .9; gb.updateMatrixWorld(true);
    // la copa se mece en círculos al acabar de servir, y el vino la sigue con retraso (muelle amortiguado)
    const nuevo = mez(FONDO, LLENO, Math.pow(nivelar, .72)), nv = cp.niv, m1 = sv(.93, .955, q); gira = m1 > .5 && !quieto ? gira + dt : 0; const am = gira ? sv(0, .9, gira) * (1 - sv(3.4, 6.2, gira)) : 0, w = gira * 6.4, cxg = Math.cos(w) * .085 * am, czg = Math.sin(w) * .085 * am, rx1 = (mx - ox0) * m1, rz1 = (my - oz0) * m1; ox0 += (mx - ox0) * Math.min(1, dt * 5); oz0 += (my - oz0) * Math.min(1, dt * 5);
    cp.g.position.set(GX + cxg, 0, GZ + czg);
    const ax = Math.cos(w) * .27 * am + rx1 * .75, az = Math.sin(w) * .27 * am + rz1 * .6; for (let i = 0; i < 3; i++) { const h = dt / 3; vx += ((ax - dx) * 120 - vx * 3.6) * h; vz += ((az - dz) * 120 - vz * 3.6) * h; dx += vx * h; dz += vz * h; } dx = lim(dx, -.42, .42); dz = lim(dz, -.42, .42); if (q < .6) dx = dz = vx = vz = 0; cp.pon(nuevo, dx, dz); cp.mira(cam);
    // el vino de la botella: baja lo que sube en la copa y nunca pasa del labio de abajo
    q3.set(-.096, 3, 0).applyAxisAngle(ejeZ, a).add(gb.position); alDia(bot, cam, Math.min(vas.altura(a, vas.lleno - vCopa(nuevo)) + gb.position.y, k > .02 ? q3.y + .03 * caudal : 9));
    // la tabla llega por la derecha, como si la empujara quien está detrás de la barra
    const kt2 = sv(.895, .985, q), est = vw < 820; tab.visible = kt2 > .002; tab.position.set(mez(4.6, est ? .1 : .3, kt2), .16, mez(1.7, 1.5, kt2)); const sube = Math.abs(nuevo - nv) > .00006 && q > .625 && q < .847;
    // sombras y reflejos de la barra
    const l = lim((nuevo - FONDO) / (LLENO - FONDO)), ap = 1 - sv(0, .16, k); ub.uSb.value.set(gb.position.x, gb.position.z, ap, 0); ub.uSg.value.set(cp.g.position.x, cp.g.position.z, l); ub.uTa.value.set(tab.position.x, tab.position.z, 0, tab.visible ? 1 : 0); ub.uTb.value.set(BX + c.position.x, BZ + c.position.z, ka > .85 ? (ka - .85) / .15 : 0); ub.uGi.value = bot.rotation.y;
    for (const o of [uB, uC]) o.uBo.value.set(BX, BZ, CUERPO[bot.userData.v.forma].R, o === uC && k < .02 ? 1 : 0);
    // el chorro cae a la velocidad de verdad: 14 centésimas de la boca a la copa
    caudal += ((sube ? 1 : 0) - caudal) * Math.min(1, dt * (sube ? 9 : 4)); if (sube) { cola = 0; cab = Math.min(1, cab + dt / .14); flujo = Math.min(1, flujo + dt * 6); } else if (cab > 0) { flujo = Math.max(.35, flujo - dt * 3); if (caudal < .35 || q >= .847 || q <= .625) { cola = Math.min(1, cola + dt / .16); if (cola >= 1) { cab = 0; flujo = 0; } } }
    onda += ((sube && cab >= 1 ? 1 : 0) - onda) * Math.min(1, dt * (sube ? 8 : 1.6)); uc.uOn.value = quieto ? 0 : onda; uc.uT.value = t / 1000; chorro(t, a, Math.max(nuevo, FONDO + .02));
  }
  const N0 = 7;
  function chorro(t, a, yf) {
    const si = cab > .01 && cola < .99; cho.visible = si; uc.uCh.value.z = 0; if (!si) return; const ex = -Math.sin(a), ey = Math.cos(a), lx = x => Math.cos(a) * x, ly = x => Math.sin(a) * x, G = 98, v0 = 1.35, bx = gb.position.x + ex * 2.99 + lx(-.062), by = gb.position.y + ey * 2.99 + ly(-.062), bz = gb.position.z, vx0 = ex * v0, vy0 = Math.min(0, ey * v0), cae = y => (vy0 + Math.sqrt(vy0 * vy0 + 2 * G * Math.max(0, by - y))) / G, T1 = cae(yf - .02), kB = cae(ALTO - .004) / T1, z1 = Math.min(cab, kB), r0 = .058 * (.6 + .4 * flujo), rad = v => r0 * Math.sqrt(v0 / Math.max(v0, v));
    if (cola >= kB) cho.visible = false; else for (let i = 0; i <= NC; i++) { const den = i < N0 && cola <= 0; let x, y, tx, ty, rr, an;
      if (den) { const k = 1 - i / N0; x = bx - ex * .3 * k + lx(.05) * k * k; y = by - ey * .3 * k + ly(.05) * k * k; tx = ex; ty = ey; rr = r0; an = 1.62; }
      else { const k = mez(cola, z1, Math.max(0, i - N0) / (NC - N0)), tt = T1 * k; x = bx + vx0 * tt; y = by + vy0 * tt - G * tt * tt / 2; tx = vx0; ty = vy0 - G * tt; const v = Math.hypot(tx, ty); tx /= v; ty /= v; rr = rad(v) * (1 + .055 * Math.sin(y * 21 + t / 31) * k + .03 * Math.sin(y * 47 - t / 19) * k); an = 1 + .62 * Math.exp(-k * 9); if (i === NC && cab < kB || i <= N0 && cola > 0) rr = .001; const w = Math.sin(y * 9 + t / 60) * .003 * k; x += w; }
      for (let j = 0; j <= MC; j++) { const f = j / MC * 6.2832, n = (i * (MC + 1) + j) * 3, c = Math.cos(f), q = Math.sin(f); pc[n] = x - ty * c * rr / Math.sqrt(an); pc[n + 1] = y + tx * c * rr / Math.sqrt(an); pc[n + 2] = bz + q * rr * an; nc[n] = -ty * c; nc[n + 1] = tx * c; nc[n + 2] = q; } }
    gc.attributes.position.needsUpdate = gc.attributes.normal.needsUpdate = true;
    if (cab >= 1 && cola < 1) { const tb = kB * T1, vb = Math.hypot(vx0, vy0 - G * tb), vf = Math.hypot(vx0, vy0 - G * T1), rb = rad(vb), rf = Math.max(.017, rad(vf)), h = yf - ALTO; uc.uCh.value.set(bx + vx0 * tb - cp.g.position.x, bz - cp.g.position.z, rb); uc.uChC.value.set(vx0 * (T1 - tb) / h, 0, (rf - rb) / h); }
  }
  function pinta(modo) { cho2.visible = cho.visible; rev.pinta(s, cam, modo); }
  // el nivel de calidad se decide con lo que tarda de verdad cada imagen
  function ritmo(ms) { if (fijoN || ms > 400) return; med.push(ms); if (med.length < 24) return; med.sort((a, b) => a - b); const m = med[12]; med = []; if (m > 27 && niv < NIV.length - 1) { niv += m > 60 ? 2 : 1; niv = Math.min(niv, NIV.length - 1); mide(); med = []; } }
  function paso(t) {
    requestAnimationFrame(paso); const ms = t - previo, dt = Math.max(0, Math.min(.05, ms / 1000)); previo = t; if (!visible || !lista || document.hidden || op.fijo) { med = []; return; } const antes = pv; let d = (p - pv) * Math.min(1, dt * (quieto ? 60 : 6)); const tope = quieto ? 9 : .5 * dt; pv += lim(d, -tope * 1.8, tope); if (Math.abs(p - pv) < .0004) pv = p;
    if (!toca && pv < .12) { if (Math.abs(vel) > .02 && t < pausa) { giro += vel * dt; vel *= Math.pow(.05, dt); } else if (t > pausa && !quieto) giro += .38 * dt; }
    if (cambio) { const k = Math.min(1, (t - cambio.t0) / 900); if (k >= .5 && !cambio.hecho) { cambio.hecho = true; cambio.fn(); } gb.userData.sale = Math.sin(k * 3.1416); if (k >= 1) { cambio = null; gb.userData.sale = 0; } sucio = true; }
    const mueve = sucio || gira > 0 && gira < 7 || Math.abs(vx) + Math.abs(vz) > .004 || antes !== pv || cab > 0 || onda > .004 || caudal > .01 || Math.abs(mx - rx) > .003 || Math.abs(my - ry) > .003, rota = pv < .12; if (!repe && !fijoN && !mueve && t > nace + 2500) { reintenta(); sucio = true; return; } if (!mueve && !rota && rev.afinado) { med = []; return; } sucio = false; coloca(t, dt);
    if (gb.userData.sale) { gb.position.x += gb.userData.sale * 3.4; gb.updateMatrixWorld(true); alDia(bot, cam, 2.42); ub.uSb.value.x = gb.position.x; uC.uBo.value.x = gb.position.x; } pinta(mueve ? 'todo' : rota && tipo !== 'tinto' ? 'botella' : 'afina'); if (mueve) ritmo(ms); op.alMover?.(pv);
  }
  // una vez, con la página ya tranquila: si al cargar iba apurado y bajó la calidad, la recupera; y si a la pantalla le cabe más nitidez y la gráfica va sobrada, sube
  let nace = 0, repe = false; function reintenta() {
    repe = true; const a = niv, f = () => pinta('todo'), fina = Math.min(devicePixelRatio || 1, 3) > 1.3 * (vw < 820 ? 1.35 : 1); if (niv < 3 && !fina) return; if (niv > 2) { niv = 2; mide(); if (tarda(r, f, 200) > 32) { niv = a; mide(); } }
    if (niv === 2 && fina) { let m = tarda(r, f, 50, 0); while (niv > 0 && m < 9.5) { niv--; mide(); m = tarda(r, f, 60, 0); if (m > 15) { niv++; mide(); break; } } } med = []; previo = performance.now(); }
  requestAnimationFrame(paso);
  const pon = v => { if (bot) { gb.remove(bot, bot.userData.corcho); suelta(bot); suelta(bot.userData.corcho); } bot = visteVidrio(v, op.logo, uB, { abrible: true }); const u = bot.userData; u.v = v; vas = vasija(v); u.corcho = corcho(); u.tag = cuelgue(v, radioQ(Q[CUERPO[v.forma].q + 'O'], 2.3) + .003); bot.add(u.tag); gb.add(bot, u.corcho); capa(bot, 3); capa(u.corcho, 3); u.cuerpo.layers.set(1); bot.add(copia(u.cuerpo, uB, 3)); tipo = v.tipo; cp.tipo(tipo); if (tipo !== 'tinto') u.corcho.children[0].material[2].color.set('#d8b98a'); ub.uTi.value.set(...{ tinto: [0, 0], blanco: [1, 1], rosado: [2, 2] }[tipo]); ub.uEs.value.set(...CUERPO[v.forma].etq); sucio = true; };
  const api = { get p() { return pv; }, get lista() { return lista; }, get nivel() { return niv; }, set nivel(n) { niv = n; fijoN = true; mide(); }, r, s, cam, fondo, sol, con, op, rev, uB, uC, cp, ub, env, get bot() { return bot; },
    vinoPrimero(v) { pon(v); }, vinoYa(v) { pon(v); },
    vino(v) { const f = () => pon(v); if (!lista || quieto) f(); else if (cambio && !cambio.hecho) cambio.fn = f; else cambio = { t0: performance.now(), fn: f, hecho: false }; sucio = true; },
    progreso(x) { p = lim(x); }, salta(x) { p = pv = lim(x); sucio = true; },
    pose(x, { g = .1, chorro: ch = 0 } = {}) { op.fijo = true; p = pv = x; giro = g; mx = my = rx = ry = 0; gira = 0; dx = dz = vx = vz = 0; const t = 5000; coloca(t, 0); if (!ch) { cab = 0; cola = 1; flujo = caudal = onda = 0; coloca(t, 0); uc.uOn.value = 0; } if (ch) { cab = 1; cola = 0; flujo = 1; caudal = 1; onda = 1; coloca(t, .001); cab = 1; cola = 0; uc.uOn.value = 1; } pinta('todo'); if (!op.bruto) while (!rev.afinado) pinta('afina'); },
    async arranca() { coloca(performance.now(), .016); cam.layers.enableAll(); await r.compileAsync(s, cam); previo = performance.now(); pinta('todo'); if (roto) throw Error('la gráfica no puede con el vidrio');
      if (!fijoN) { const f = () => pinta('todo'); let m = tarda(r, f); while (m > 32 && niv < NIV.length - 1) { niv = m > 120 ? NIV.length - 1 : niv + 1; mide(); m = tarda(r, f); } api.ms = m; if (m > 110) throw Error('aparato demasiado lento, ' + Math.round(m) + ' ms'); } lista = true; nace = previo = performance.now(); } };
  return api;
}
