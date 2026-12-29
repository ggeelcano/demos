// La noche de la portada: el cielo gira alrededor de la «o» de baldovar, y al bajar se entra por ella.
import { lim, suave, reducido } from './util.js';
import { DIB, TINTA } from './etiquetas.js';

const azar = s => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const TONOS = ['rgba(28,96,190,.55)', 'rgba(38,122,222,.62)', 'rgba(64,152,240,.72)', 'rgba(120,205,255,.85)', 'rgba(205,240,255,.95)'];
let HU = null; // hueco de la «o», en partes del cuerpo de letra: se mide una vez sobre la propia letra
function hueco() { if (HU) return HU; const c = document.createElement('canvas'); c.width = c.height = 400; const g = c.getContext('2d', { willReadFrequently: true }); g.font = '400 500px "Courier Prime",monospace'; const m = g.measureText('o'), a = m.actualBoundingBoxLeft, b = m.actualBoundingBoxRight, s = m.actualBoundingBoxAscent, i = m.actualBoundingBoxDescent; g.fillText('o', 200 - (b - a) / 2, 200 + (s - i) / 2); const d = g.getImageData(0, 0, 400, 400).data, l = (dx, dy) => { let r = 0; while (r < 199 && d[((200 + dy * r) * 400 + 200 + dx * r) * 4 + 3] < 128) r++; return r / 500; }; return HU = [(l(1, 0) + l(-1, 0)) / 2, (l(0, 1) + l(0, -1)) / 2]; }
export function noche(lienzo, { palabra = true, centro } = {}) {
  const x = lienzo.getContext('2d', { alpha: false }); let W = 1, H = 1, D = 1, f = 0, L = [], ox = 0, oy = 0, rx = 0, ry = 0, E = [], techo = 1, giro = 0, antes = 0;
  function mide(tejado) {
    const r = lienzo.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height); D = Math.min(1.75, devicePixelRatio || 1); lienzo.width = Math.round(W * D); lienzo.height = Math.round(H * D); techo = tejado || H * .6;
    const movil = W < 760, pad = movil ? 16 : 28;
    if (palabra) {
      f = movil ? (W - pad * 2) / 4.8 : Math.min((W - pad * 2) / 6.9, H * .4); const ancho = movil ? 4.8 * f : 6.9 * f, x0 = (W - ancho) / 2, base = movil ? techo * .42 + f * .1 : techo * .5 + f * .26;
      L = movil ? [['baldovar', x0, base], ['923', x0, base + f * .86]] : [['baldovar', x0, base], ['923', x0 + 5.1 * f, base]];
      x.font = `400 ${f}px "Courier Prime",monospace`; const m = x.measureText('o'), iz = x0 + 4 * .6 * f - m.actualBoundingBoxLeft, de = x0 + 4 * .6 * f + m.actualBoundingBoxRight, ar = base - m.actualBoundingBoxAscent, ab = base + m.actualBoundingBoxDescent;
      ox = (iz + de) / 2; oy = (ar + ab) / 2; rx = (de - iz) / 2 - f * .028; ry = (ab - ar) / 2 - f * .028;
    } else [ox, oy] = centro ? centro(W, H) : [W * .5, H * .3];
    const Rm = Math.hypot(Math.max(ox, W - ox), Math.max(oy, H - oy)) * 1.06, az = azar(923), n = Math.round(lim(Rm * Rm / 1050, 420, 1700)); E = [[], [], [], [], []];
    for (let i = 0; i < n; i++) { const q = az(), b = q < .5 ? 0 : q < .8 ? 1 : q < .94 ? 2 : q < .985 ? 3 : 4; E[b].push({ r: Math.max(ry * 1.5 + 8, Math.sqrt(az()) * Rm), a: az() * 6.2832, l: (.75 + az() * .5) }); }
  }
  /** t: 0 = en reposo, 1 = dentro del disco. K = radio de etiqueta en px al terminar */
  function pinta(t, ahora, K = 1000, lema = 0) {
    const dt = Math.min(.05, (ahora - antes) / 1000); antes = ahora; if (!reducido) giro += dt * (.0075 + .16 * t * (1 - t)); if (W < 2) return;
    x.setTransform(D, 0, 0, D, 0, 0); const g = x.createLinearGradient(0, 0, 0, techo); for (const [p, c] of [[0, '#01205c'], [.3, '#012c72'], [.55, '#003585'], [.78, '#0a4795'], [1, '#275ba7']]) g.addColorStop(p, c); x.fillStyle = g; x.fillRect(0, 0, W, H);
    const e = t < .001 ? 0 : Math.pow(t, 1.55), Sc = palabra ? K * .92 / ry : 1, S = Math.exp(Math.log(Math.max(1, Sc)) * e), cx = ox + (W / 2 - ox) * suave(0, 1, t), cy = oy + (H / 2 - oy) * suave(0, 1, t), al = 1 - suave(.45, .9, t), k = 1 + (Math.min(S, 9) - 1) * .16;
    if (al > 0) {
      x.globalAlpha = al; x.lineCap = 'round'; const lar = .052 + Math.pow(t, 1.3) * 7;
      for (let b = 0; b < 5; b++) {
        x.strokeStyle = TONOS[b]; x.lineWidth = [1, 1.15, 1.4, 1.7, 2][b]; x.beginPath();
        for (const s of E[b]) { const r = s.r * k; if (r > 3200) continue; const a = s.a + giro, h = Math.min(6.2832, lar * s.l * (r < 260 ? 1.5 : 1)); x.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); x.arc(cx, cy, r, a, a + h); }
        x.stroke();
      }
      x.globalAlpha = 1;
    }
    if (!palabra) return;
    x.save(); x.translate(cx, cy); x.scale(S, S); x.translate(-ox, -oy);
    x.fillStyle = TINTA; x.beginPath(); x.ellipse(ox, oy, rx, ry, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = `400 ${f}px "Courier Prime",monospace`; x.textBaseline = 'alphabetic'; for (const [p, a, b] of L) if (S < 6 || p === 'baldovar') x.fillText(p, a, b); x.restore();
    // al final el disco se abre hasta tener la forma del círculo de la etiqueta y tapar la pantalla
    const w = suave(.55, .97, t); if (w > 0) { const q = ry * S / .92, [hx, hy] = hueco(); x.fillStyle = TINTA; x.beginPath(); for (let i = 0; i <= 120; i++) { const a = i / 120 * 6.2832, c = Math.cos(a), n = Math.sin(a), X = hx * f * S * c, Y = hy * f * S * n; x[i ? 'lineTo' : 'moveTo'](cx + X + (Math.sin(.92 * c) * q - X) * w, cy + Y + (.92 * n * q - Y) * w); } x.fill(); }
    // las órbitas de Cañada París aparecen dentro del disco, en el sitio exacto en que las recoge la botella
    const li = suave(.35, .75, t) * (1 - .62 * lema); if (li > 0) { const q = ry * S / .92; x.strokeStyle = `rgba(201,201,201,${li})`; x.lineWidth = Math.min(1.9, q * .0125); for (const c of DIB['canada-paris'].aros) { x.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * 6.2832, u = c.x + Math.cos(a) * c.r, v = c.y + Math.sin(a) * c.r; x[i ? 'lineTo' : 'moveTo'](cx + Math.sin(u) * q, cy + v * q); } x.stroke(); } }
  }
  return { mide, pinta, get o() { return { x: ox, y: oy, r: ry, f }; } };
}
