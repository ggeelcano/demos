// Visor de la ficha: la botella sobre fondo gris de estudio, girando sola. También saca las fotos del catálogo.
import { T, botella, entorno, suelta, lienzo2d } from './botella3d.js';
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
export function estudio(lienzo, { logo, fondo = '#f1f1f2', foto = false } = {}) {
  const r = new T.WebGLRenderer({ canvas: lienzo, antialias: true, preserveDrawingBuffer: foto }); r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.05;
  const s = new T.Scene(), cam = new T.PerspectiveCamera(20, 1, .2, 60); s.background = new T.Color(fondo); s.environment = entorno(r, 'estudio'); s.environmentIntensity = .72;
  const l = new T.DirectionalLight(0xffffff, 1.5); l.position.set(-4, 5, 7); s.add(l, new T.HemisphereLight(0xffffff, 0xd9d9dc, .75));
  const [c, x] = lienzo2d(256, 256), g = x.createRadialGradient(128, 128, 38, 128, 128, 126); g.addColorStop(0, 'rgba(30,28,32,.62)'); g.addColorStop(.35, 'rgba(30,28,32,.3)'); g.addColorStop(1, 'rgba(30,28,32,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  const som = new T.Mesh(new T.PlaneGeometry(1.9, 1.9), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false })); som.rotation.x = -Math.PI / 2; som.position.y = .001; s.add(som);
  const eje = new T.Group(); s.add(eje); let bot = null, giro = 0, vel = 0, toca = false, px = 0, pausa = 0, previo = 0, visible = true, alto = 3;
  function mide() { const w = lienzo.clientWidth || lienzo.width, h = lienzo.clientHeight || lienzo.height; if (!foto) { r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(w, h, false); } cam.aspect = w / h; const tan = Math.tan(cam.fov * Math.PI / 360), H = 3.34, d = Math.max(H / (2 * tan * .93), 1.15 / (2 * tan * cam.aspect * .8)); cam.position.set(0, 1.5 + d * .1, d); cam.lookAt(0, 1.52, 0); cam.updateProjectionMatrix(); }
  if (!foto) { new ResizeObserver(mide).observe(lienzo); new IntersectionObserver(e => visible = e.at(-1).isIntersecting).observe(lienzo); lienzo.style.touchAction = 'pan-y';
    lienzo.addEventListener('pointerdown', e => { toca = true; px = e.clientX; vel = 0; lienzo.setPointerCapture(e.pointerId); }); lienzo.addEventListener('pointermove', e => { if (!toca) return; const d = (e.clientX - px) * .011; giro += d; vel = d * 60; px = e.clientX; }); const f = () => { if (toca) { toca = false; pausa = performance.now() + 3000; } }; lienzo.addEventListener('pointerup', f); lienzo.addEventListener('pointercancel', f); }
  mide(); const pinta = () => { eje.rotation.y = giro; r.render(s, cam); };
  function paso(t) { requestAnimationFrame(paso); const dt = Math.min(.05, (t - previo) / 1000); previo = t; if (!visible || !bot || document.hidden) return; if (!toca) { if (t < pausa && Math.abs(vel) > .02) { giro += vel * dt; vel *= Math.pow(.05, dt); } else if (t > pausa && !quieto) giro += .36 * dt; } pinta(); }
  const api = { get giro() { return giro; }, async pon(v, g0 = -.35) { if (bot) { eje.remove(bot); suelta(bot); } bot = botella(v, logo); eje.add(bot); const k = 3 / Math.max(3, bot.userData.alto); bot.scale.setScalar(k); giro = g0; await r.compileAsync(s, cam); pinta(); }, pinta(g) { if (g != null) giro = g; pinta(); }, tam(w, h) { r.setPixelRatio(1); r.setSize(w, h, false); cam.aspect = w / h; mide(); } };
  if (!foto) requestAnimationFrame(paso); return api;
}
