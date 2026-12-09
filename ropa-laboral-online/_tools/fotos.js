// Pasa a WebP las fotos de su web que usa la muestra: productos (img/p-<id>-a|b|c.webp), sectores, esquema de posiciones del logo;
// recorta sobre transparente el calzado de la órbita (fondo claro → alfa, solo la pieza más grande) y dibuja su logo en texto.
// Uso: node _tools/fotos.js
const fs = require('fs'), path = require('path');
const sharp = require('C:/Users/josug/workspace/node_modules/sharp');
const D = require('./datos.js');
const ROOT = path.join(__dirname, '..'), SRC = path.join(ROOT, '_src'), OUT = path.join(ROOT, 'img');
const meta = {};
const fuente = (id, n) => { const f = fs.readdirSync(path.join(SRC, 'prod')).find(x => x.startsWith(`${id}-${n}.`)); return f ? path.join(SRC, 'prod', f) : null; };
async function recorteBlanco(file, dest, ancho) {
  const { data, info } = await sharp(file).flatten({ background: '#ffffff' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, N = W * H;
  const esq = [0, W - 1, (H - 1) * W, N - 1].map(i => [data[i * 3], data[i * 3 + 1], data[i * 3 + 2]]); const bg = [0, 1, 2].map(c => esq.reduce((s, e) => s + e[c], 0) / 4);
  const claro = i => Math.abs(data[i * 3] - bg[0]) + Math.abs(data[i * 3 + 1] - bg[1]) + Math.abs(data[i * 3 + 2] - bg[2]) < 30 || (data[i * 3] > 238 && data[i * 3 + 1] > 238 && data[i * 3 + 2] > 238);
  const fondo = new Uint8Array(N), pila = new Int32Array(N); let n = 0;
  const gris = i => { const r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2]; return Math.max(r, g, b) - Math.min(r, g, b) < 14 && r > 150; };
  const pareci = (i, j) => Math.abs(data[i * 3] - data[j * 3]) + Math.abs(data[i * 3 + 1] - data[j * 3 + 1]) + Math.abs(data[i * 3 + 2] - data[j * 3 + 2]) < 9;
  const mete = (i, de = -1) => { if (!fondo[i] && (claro(i) || (de >= 0 && gris(i) && pareci(i, de)))) { fondo[i] = 1; pila[n++] = i; } };
  for (let x = 0; x < W; x++) { mete(x); mete((H - 1) * W + x); } for (let y = 0; y < H; y++) { mete(y * W); mete(y * W + W - 1); }
  while (n) { const i = pila[--n], x = i % W; if (x > 0) mete(i - 1, i); if (x < W - 1) mete(i + 1, i); if (i >= W) mete(i - W, i); if (i < N - W) mete(i + W, i); }
  const comp = new Int32Array(N).fill(-1); let mejor = -1, tam = 0, id = 0;
  for (let s = 0; s < N; s++) { if (fondo[s] || comp[s] >= 0) continue; let m = 0, c = 0; pila[m++] = s; comp[s] = id; while (m) { const i = pila[--m]; c++; const x = i % W; for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i >= W ? i - W : -1, i < N - W ? i + W : -1]) if (j >= 0 && !fondo[j] && comp[j] < 0) { comp[j] = id; pila[m++] = j; } } if (c > tam) { tam = c; mejor = id; } id++; }
  const rgba = Buffer.alloc(N * 4); let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let i = 0; i < N; i++) { const on = comp[i] === mejor; rgba[i * 4] = data[i * 3]; rgba[i * 4 + 1] = data[i * 3 + 1]; rgba[i * 4 + 2] = data[i * 3 + 2]; rgba[i * 4 + 3] = on ? 255 : 0; if (on) { const x = i % W, y = (i / W) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
  const a = await sharp(Buffer.from(rgba.filter((_, k) => k % 4 === 3)), { raw: { width: W, height: H, channels: 1 } }).blur(0.6).extractChannel(0).raw().toBuffer();
  for (let i = 0; i < N; i++) rgba[i * 4 + 3] = rgba[i * 4 + 3] ? Math.max(a[i], 160) : Math.min(a[i], 90);
  const pad = 4, L = Math.max(0, x0 - pad), T = Math.max(0, y0 - pad);
  await sharp(rgba, { raw: { width: W, height: H, channels: 4 } }).extract({ left: L, top: T, width: Math.min(W, x1 + pad + 1) - L, height: Math.min(H, y1 + pad + 1) - T }).resize({ width: ancho, withoutEnlargement: true }).webp({ quality: 86, alphaQuality: 90 }).toFile(dest);
}
// su logo (cuadro blanco con dos puntos azules + «Ropalaboralonline»), para «Prueba con nuestro logo» del generador
const logoSVG = (txt, cuadro, punto) => `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="200" viewBox="0 0 900 200">
  <rect x="6" y="38" width="124" height="124" rx="6" fill="${cuadro}"/><circle cx="68" cy="78" r="14" fill="${punto}"/><circle cx="68" cy="122" r="14" fill="${punto}"/>
  <text x="156" y="128" font-family="Arial, Helvetica, sans-serif" font-size="74" fill="${txt}"><tspan>Ropa</tspan><tspan font-weight="700">laboral</tspan><tspan>online</tspan></text></svg>`;
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  for (const p of D.P) for (let n = 1; n <= p.nfotos; n++) {
    const f = fuente(p.id, n); if (!f) continue;
    const id = `p-${p.id}-${'abc'[n - 1]}`, d = path.join(OUT, id + '.webp');
    if (!fs.existsSync(d)) await sharp(f).flatten({ background: '#ffffff' }).resize(600, 600, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toFile(d);
    const m = await sharp(d).metadata(); meta[id] = [m.width, m.height];
  }
  for (const [, id, , , pid] of D.SECT) {
    const d = path.join(OUT, id + '.webp');
    await sharp(fuente(pid, 1)).flatten({ background: '#ffffff' }).resize({ width: 900, withoutEnlargement: true }).webp({ quality: 78 }).toFile(d);
    const m = await sharp(d).metadata(); meta[id] = [m.width, m.height];
  }
  for (const id of D.ORBITA_IDS) {
    const d = path.join(OUT, `or-${id}.webp`);
    await recorteBlanco(fuente(id, 1), d, 700);
    const m = await sharp(d).metadata(); meta['or-' + id] = [m.width, m.height];
  }
  await sharp(path.join(SRC, 'personalizacion_1.png')).flatten({ background: '#ffffff' }).webp({ quality: 86 }).toFile(path.join(OUT, 'posiciones.webp'));
  meta.posiciones = [450, 363];
  await sharp(Buffer.from(logoSVG('#1d2b44', '#ffffff', '#355d9a').replace('fill="#ffffff"/>', 'fill="#ffffff" stroke="#1d2b44" stroke-width="6"/>'))).webp({ quality: 92 }).toFile(path.join(OUT, 'logo-rlo.webp'));
  await sharp(Buffer.from(logoSVG('#ffffff', '#ffffff', '#355d9a'))).webp({ quality: 92 }).toFile(path.join(OUT, 'logo-rlo-blanco.webp'));
  fs.writeFileSync(path.join(SRC, 'meta.json'), JSON.stringify(meta));
  console.log('fotos', Object.keys(meta).length);
})();
