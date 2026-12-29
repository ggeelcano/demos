// Etiquetas de muestra, dibujadas a plumilla: un paisaje de viñas distinto por zona.
const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
export const azar = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
export async function fuentes() { await Promise.all(['500 40px Bodoni', '400 20px Figtree', '600 60px Caveat'].map(f => document.fonts.load(f, 'aÁ'))); }
export const carga = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });

function perfil(R, n, ondas) { const f = Array.from({ length: ondas }, (_, i) => [R() * 7, (i + 1) * (1.1 + R() * .8), 1 / (i + 1.4)]); return Array.from({ length: n + 1 }, (_, i) => f.reduce((s, [a, k, m]) => s + Math.sin(a + i / n * k * 3.1) * m, 0)); }
function paisaje(x, X, Y, W, H, sem, tinta, papel) {
  const R = azar(sem * 7919 + 13), N = 90; x.save(); x.beginPath(); x.rect(X, Y, W, H); x.clip(); x.strokeStyle = tinta; x.fillStyle = tinta; x.lineCap = 'round';
  const sol = X + W * (.2 + R() * .6), rs = H * .13; x.lineWidth = 1.5; for (let i = 0; i < 9; i++) { const y = Y + H * .2 - rs + i * rs / 4.5, d = Math.sqrt(Math.max(0, rs * rs - (y - Y - H * .2) ** 2)); x.beginPath(); x.moveTo(sol - d, y); x.lineTo(sol + d, y); x.stroke(); }
  const capas = [[.4, .1, 'sierra'], [.52, .075, 'monte'], [.64, .05, 'monte']];
  for (const [b, a, t] of capas) { // sierra y lomas, con rayado a favor de la caída
    const p = perfil(R, N, t === 'sierra' ? 6 : 3).map(v => Y + H * (b - v * a)); x.beginPath(); x.moveTo(X, Y + H); p.forEach((y, i) => x.lineTo(X + i / N * W, y)); x.lineTo(X + W, Y + H); x.closePath(); x.fillStyle = papel; x.fill(); x.fillStyle = tinta;
    x.lineWidth = 2.1; x.beginPath(); p.forEach((y, i) => i ? x.lineTo(X + i / N * W, y) : x.moveTo(X, y)); x.stroke(); x.lineWidth = 1.05;
    for (let i = 0; i < N * 1.6; i++) { const u = i / 1.6, k = Math.min(N - 1, u | 0), y = p[k] + (p[k + 1] - p[k]) * (u - k), baja = p[k + 1] - p[k], l = H * (t === 'sierra' ? .1 : .07) * (.35 + R() * .8) * (baja > 0 ? 1.25 : .45), g = baja > 0 ? .55 : -.35; x.beginPath(); x.moveTo(X + u / N * W, y + 3); x.quadraticCurveTo(X + u / N * W + g * l * .3, y + l * .5, X + u / N * W + g * l, y + l); x.stroke(); }
  }
  const hy = Y + H * .7, vx = X + W * (.3 + R() * .4); x.fillStyle = papel; x.fillRect(X, hy, W, H * .3); x.fillStyle = tinta; x.lineWidth = 2; x.beginPath(); x.moveTo(X, hy); x.lineTo(X + W, hy); x.stroke();
  for (let i = -15; i <= 15; i++) for (let k = 0; k < 26; k++) { // hileras de cepas en perspectiva
    const z = 1 / (1 + (25 - k) * .22), px = vx + i * W * .155 * z, py = hy + H * .315 * z - H * .035, s = H * .043 * z; if (px < X - 20 || px > X + W + 20 || py < hy) continue;
    x.lineWidth = Math.max(.7, 2 * z); x.beginPath(); x.moveTo(px, py + s); x.lineTo(px + (R() - .5) * s * .4, py); x.stroke(); for (let q = 0; q < 6; q++) { const a = R() * 6.28, d = R() * s * .75; x.beginPath(); x.ellipse(px + Math.cos(a) * d, py - s * .15 + Math.sin(a) * d * .55, s * .26, s * .15, a, 0, 6.28); x.fill(); } }
  const cx = X + W * (R() < .5 ? .13 + R() * .1 : .75 + R() * .1), cy = hy + 1, e = H * .055; x.fillStyle = papel; x.strokeStyle = tinta; x.lineWidth = 1.8; // una ermita
  x.beginPath(); x.rect(cx, cy - e, e * 1.7, e); x.fill(); x.stroke(); x.beginPath(); x.moveTo(cx - 3, cy - e); x.lineTo(cx + e * .85, cy - e * 1.55); x.lineTo(cx + e * 1.7 + 3, cy - e); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.rect(cx + e * 1.7, cy - e * 2, e * .55, e * 2); x.fill(); x.stroke(); x.fillStyle = tinta; x.fillRect(cx + e * .7, cy - e * .55, e * .3, e * .55); x.fillRect(cx + e * 1.85, cy - e * 1.75, e * .24, e * .38);
  x.restore();
}
function papel(x, w, h, c, sem) { x.fillStyle = c; x.fillRect(0, 0, w, h); const R = azar(sem + 5); for (let i = 0; i < 2600; i++) { x.fillStyle = R() > .5 ? 'rgba(255,255,255,.35)' : 'rgba(90,70,40,.045)'; x.fillRect(R() * w, R() * h, 1 + R() * 7, 1); } }
function ajusta(x, t, f, max, z) { do { x.font = f.replace('$', z); z -= 2; } while (x.measureText(t).width > max && z > 20); return z + 2; }
function tintado(logo, color, w) { const h = w * logo.height / logo.width, [c, x] = lienzo(Math.round(w), Math.round(h)); x.imageSmoothingQuality = 'high'; x.drawImage(logo, 0, 0, c.width, c.height); x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, c.width, c.height); return c; }

export function frontal(v, logo) {
  const w = 1040, h = 1200, [c, x] = lienzo(w, h); papel(x, w, h, v.papel, v.sem); x.textAlign = 'center'; x.fillStyle = x.strokeStyle = v.tinta;
  const m = 46; x.lineWidth = 3; x.strokeRect(m, m, w - 2 * m, h - 2 * m); x.lineWidth = 1; x.strokeRect(m + 9, m + 9, w - 2 * m - 18, h - 2 * m - 18);
  if (logo) { const l = tintado(logo, v.tinta, 236); x.drawImage(l, 0, 0, l.width, Math.round(l.height * .72), (w - 236) / 2, 86, 236, l.height * .72); }
  paisaje(x, m + 10, 286, w - 2 * m - 20, 470, v.sem, v.tinta, v.papel); x.lineWidth = 2; x.beginPath(); x.moveTo(m + 9, 756); x.lineTo(w - m - 9, 756); x.stroke();
  const z = ajusta(x, v.nombre, '500 $px Bodoni', w - 190, 158); x.textBaseline = 'middle'; const col = /[gjpqy]/.test(v.nombre) ? 1 : 0; x.fillText(v.nombre, w / 2, 874 - col * 18);
  x.font = '500 41px Figtree'; x.fillText(v.uva, w / 2, 966 + col * 10); x.font = '400 35px Figtree'; x.fillText([v.crianza, v.ano].filter(Boolean).join(', '), w / 2, 1020 + col * 6);
  x.font = '400 25px Figtree'; x.globalAlpha = .85; x.fillText(`75 cl    ${v.grado} % vol.    Etiqueta de muestra`, w / 2, 1098); x.globalAlpha = 1; return c;
}
export function trasera(v, logo) {
  const w = 760, h = 860, [c, x] = lienzo(w, h); papel(x, w, h, v.papel, v.sem + 3); x.fillStyle = x.strokeStyle = v.tinta; x.textBaseline = 'top'; x.font = '500 62px Bodoni'; x.fillText(v.nombre, 60, 62);
  const linea = (t, y, f, max = w - 120) => { x.font = f; let l = ''; for (const p of t.split(' ')) { if (x.measureText(l + p).width > max) { x.fillText(l, 60, y); y += 42; l = ''; } l += p + ' '; } x.fillText(l, 60, y); return y + 42; };
  let y = linea(v.sabe, 156, '400 32px Figtree'); y = linea(v.frase + '.', y + 16, '600 32px Figtree'); x.lineWidth = 1.5; x.beginPath(); x.moveTo(60, 520); x.lineTo(w - 60, 520); x.stroke();
  x.font = '400 25px Figtree'; ['Ven y Vino', 'Manuel Cortina, 16, Madrid', 'Etiqueta de muestra', 'Contiene sulfitos'].forEach((t, i) => x.fillText(t, 60, 552 + i * 36));
  const R = azar(v.sem); x.fillStyle = '#fff'; x.fillRect(470, 552, 236, 180); x.fillStyle = '#111'; for (let q = 484; q < 690;) { const g = 2 + (R() * 3 | 0) * 2; x.fillRect(q, 566, g, 150); q += g + 2 + (R() * 3 | 0) * 2; } return c;
}
export function colgante(v, precio) { // la etiqueta de estraza que cuelgan en la tienda
  const w = 360, h = 640, [c, x] = lienzo(w, h), R = azar(v.sem + 9); x.beginPath(); x.moveTo(90, 0); x.lineTo(270, 0); x.lineTo(w, 96); x.lineTo(w, h); x.lineTo(0, h); x.lineTo(0, 96); x.closePath(); x.clip(); x.fillStyle = '#b8966a'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 1500; i++) { x.fillStyle = R() > .5 ? 'rgba(255,235,200,.16)' : 'rgba(85,52,20,.15)'; x.fillRect(R() * w, R() * h, 2 + R() * 9, 1); }
  x.fillStyle = '#1a100a'; x.beginPath(); x.arc(180, 62, 17, 0, 7); x.fill(); x.strokeStyle = '#8a673c'; x.lineWidth = 9; x.beginPath(); x.arc(180, 62, 25, 0, 7); x.stroke();
  x.fillStyle = '#2a1a10'; x.textAlign = 'center'; const z = ajusta(x, v.nombre, '600 $px Caveat', 310, 92); x.fillText(v.nombre, 180, 215); x.font = '500 56px Caveat'; ajusta(x, v.uva, '500 $px Caveat', 310, 56); x.fillText(v.uva, 180, 290); x.font = '700 132px Caveat'; x.fillText(precio.toFixed(2).replace('.', ','), 172, 460); x.font = '600 62px Caveat'; x.fillText('euros', 180, 545); return c;
}
