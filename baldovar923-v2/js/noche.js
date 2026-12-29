// La noche de la portada: el cielo gira alrededor de la «o» de baldovar, y al bajar se entra por ella.
import { lim, suave, reducido } from './util.js';
import { DIB, TINTA } from './etiquetas.js';

const azar = s => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const TONOS = ['rgba(28,96,190,.55)', 'rgba(38,122,222,.62)', 'rgba(64,152,240,.72)', 'rgba(120,205,255,.85)', 'rgba(205,240,255,.95)'];
const CIELO = [[0, '#01205c'], [.3, '#012c72'], [.55, '#003585'], [.78, '#0a4795'], [1, '#275ba7']];
let HU = null; // hueco de la «o», en partes del cuerpo de letra: se mide una vez sobre la propia letra
function hueco() { if (HU) return HU; const c = document.createElement('canvas'); c.width = c.height = 400; const g = c.getContext('2d', { willReadFrequently: true }); g.font = '400 500px "Courier Prime",monospace'; const m = g.measureText('o'), a = m.actualBoundingBoxLeft, b = m.actualBoundingBoxRight, s = m.actualBoundingBoxAscent, i = m.actualBoundingBoxDescent; g.fillText('o', 200 - (b - a) / 2, 200 + (s - i) / 2); const d = g.getImageData(0, 0, 400, 400).data, l = (dx, dy) => { let r = 0; while (r < 199 && d[((200 + dy * r) * 400 + 200 + dx * r) * 4 + 3] < 128) r++; return r / 500; }; return HU = [(l(1, 0) + l(-1, 0)) / 2, (l(0, 1) + l(0, -1)) / 2]; }
// las estelas, en la tarjeta gráfica: una sola orden por imagen. Si el aparato no puede, las dibuja el lienzo 2D
const VS = `#version 300 es
layout(location=0) in vec4 e; uniform vec2 uM,uC; uniform float uK,uG,uL,uS,uD; out float vD,vW; flat out int vT; const float W[5]=float[5](1.,1.15,1.4,1.7,2.);
void main(){ float i=floor(float(gl_VertexID)*.5), s=float(gl_VertexID&1)*2.-1., r=e.x*uK, h=min(6.2832,uL*e.z*(r<260.?1.5:1.)), a=e.y+uG+h*i/uS; vT=int(e.w+.5); vW=W[vT]*.5; vD=s*(vW+1./uD);
  vec2 p=uC+vec2(cos(a),sin(a))*(r+vD); gl_Position=r>3200.?vec4(2.,2.,0.,1.):vec4((p/uM*2.-1.)*vec2(1.,-1.),0.,1.); }`;
const FS = `#version 300 es
precision highp float; in float vD,vW; flat in int vT; uniform float uD,uA; out vec4 o; const vec4 T[5]=vec4[5](${TONOS.map(c => c.match(/[\d.]+/g).map((v, i) => i < 3 ? (v / 255).toFixed(4) : (+v).toFixed(3)).join(',')).map(c => `vec4(${c})`).join(',')});
void main(){ vec4 t=T[vT]; float a=t.a*uA*clamp((vW-abs(vD))*uD+.5,0.,1.); o=vec4(t.rgb*a,a); }`;
function estelas(lienzo) {
  const c = document.createElement('canvas'), g = c.getContext('webgl2', { alpha: true, antialias: false, depth: false, stencil: false }); if (!g) return null; c.setAttribute('aria-hidden', 'true'); let u, n = 0, D = 1, datos = null;
  const arma = () => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); g.attachShader(p, h); } g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return false; g.useProgram(p); u = {}; for (const k of ['uM', 'uC', 'uK', 'uG', 'uL', 'uS', 'uD', 'uA']) u[k] = g.getUniformLocation(p, k); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 4, g.FLOAT, false, 0, 0); g.vertexAttribDivisor(0, 1); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); if (datos) g.bufferData(g.ARRAY_BUFFER, datos, g.STATIC_DRAW); return true; };
  if (!arma()) return null; c.addEventListener('webglcontextlost', e => e.preventDefault()); c.addEventListener('webglcontextrestored', arma); lienzo.before(c);
  return {
    vive: () => !g.isContextLost(), mide(W, H, E, fondo) { D = Math.min(2.5, devicePixelRatio || 1, Math.sqrt(4.5e6 / (W * H))); c.width = Math.round(W * D); c.height = Math.round(H * D); c.style.background = fondo; datos = new Float32Array(E.flatMap((l, b) => l.flatMap(s => [s.r, s.a, s.l, b]))); n = datos.length / 4; g.bufferData(g.ARRAY_BUFFER, datos, g.STATIC_DRAW); },
    pinta(W, H, cx, cy, k, giro, lar, al) { g.viewport(0, 0, c.width, c.height); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); if (al <= 0) return; const s = Math.round(lim(Math.min(6.2832, lar * 1.9) * 13, 2, 72)); g.uniform2f(u.uM, W, H); g.uniform2f(u.uC, cx, cy); g.uniform1f(u.uK, k); g.uniform1f(u.uG, giro); g.uniform1f(u.uL, lar); g.uniform1f(u.uS, s); g.uniform1f(u.uD, D); g.uniform1f(u.uA, al); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 2 * s + 2, n); },
  };
}
export function noche(lienzo, { palabra = true, centro } = {}) {
  const G = estelas(lienzo), x = lienzo.getContext('2d', { alpha: !!G }); let hecho = '', W = 1, H = 1, D = 1, f = 0, L = [], ox = 0, oy = 0, rx = 0, ry = 0, E = [], techo = 1, giro = 0, antes = 0;
  function mide(tejado) {
    const r = lienzo.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height); D = G ? Math.min(3, devicePixelRatio || 1, Math.sqrt(5.2e6 / (W * H))) : Math.min(1.75, devicePixelRatio || 1); lienzo.width = Math.round(W * D); lienzo.height = Math.round(H * D); hecho = ''; techo = tejado || H * .6;
    const movil = W < 760, pad = movil ? 16 : 28;
    if (palabra) {
      f = movil ? (W - pad * 2) / 4.8 : Math.min((W - pad * 2) / 6.9, H * .4); const ancho = movil ? 4.8 * f : 6.9 * f, x0 = (W - ancho) / 2, base = movil ? techo * .42 + f * .1 : techo * .5 + f * .26;
      L = movil ? [['baldovar', x0, base], ['923', x0, base + f * .86]] : [['baldovar', x0, base], ['923', x0 + 5.1 * f, base]];
      x.font = `400 ${f}px "Courier Prime",monospace`; const m = x.measureText('o'), iz = x0 + 4 * .6 * f - m.actualBoundingBoxLeft, de = x0 + 4 * .6 * f + m.actualBoundingBoxRight, ar = base - m.actualBoundingBoxAscent, ab = base + m.actualBoundingBoxDescent;
      ox = (iz + de) / 2; oy = (ar + ab) / 2; rx = (de - iz) / 2 - f * .028; ry = (ab - ar) / 2 - f * .028;
    } else [ox, oy] = centro ? centro(W, H) : [W * .5, H * .3];
    const Rm = Math.hypot(Math.max(ox, W - ox), Math.max(oy, H - oy)) * 1.06, az = azar(923), n = Math.round(lim(Rm * Rm / 1050, 420, 1700)); E = [[], [], [], [], []];
    for (let i = 0; i < n; i++) { const q = az(), b = q < .5 ? 0 : q < .8 ? 1 : q < .94 ? 2 : q < .985 ? 3 : 4; E[b].push({ r: Math.max(ry * 1.5 + 8, Math.sqrt(az()) * Rm), a: az() * 6.2832, l: (.75 + az() * .5) }); }
    G?.mide(W, H, E, `linear-gradient(${CIELO.map(([p, c]) => c + ' ' + (p * techo).toFixed(1) + 'px').join(',')})`);
  }
  /** t: 0 = en reposo, 1 = dentro del disco. K = radio de etiqueta en px al terminar */
  function pinta(t, ahora, K = 1000, lema = 0) {
    const dt = Math.min(.05, (ahora - antes) / 1000); antes = ahora; if (!reducido) giro += dt * (.0075 + .16 * t * (1 - t)); if (W < 2) return;
    x.setTransform(D, 0, 0, D, 0, 0); const dos = !G?.vive(); if (dos) { const g = x.createLinearGradient(0, 0, 0, techo); for (const [p, c] of CIELO) g.addColorStop(p, c); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    const e = t < .001 ? 0 : Math.pow(t, 1.55), Sc = palabra ? K * .92 / ry : 1, S = Math.exp(Math.log(Math.max(1, Sc)) * e), cx = ox + (W / 2 - ox) * suave(0, 1, t), cy = oy + (H / 2 - oy) * suave(0, 1, t), al = 1 - suave(.45, .9, t), k = 1 + (Math.min(S, 9) - 1) * .16;
    const lar = .052 + Math.pow(t, 1.3) * 7; if (!dos) { G.pinta(W, H, cx, cy, k, giro, lar, al); const q = t + '/' + K + '/' + lema; if (q === hecho) return; hecho = q; x.clearRect(0, 0, W, H); }
    if (dos && al > 0) {
      hecho = ''; x.globalAlpha = al; x.lineCap = 'round';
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
