// v2: fotos del probador (mismo encuadre 3:4): de las vistas frontales de su ropa laboral,
// quita los bordes del collage y el rótulo «VISTA FRONTAL» de abajo → img/pr-<color>-<prenda>.webp
const path = require('path'), sharp = require('C:/Users/josug/workspace/node_modules/sharp');
const ROOT = path.join(__dirname, '..'), IMG = path.join(ROOT, 'img');
const FOTOS = {
  naranja: { camiseta: 'cb17972e-00', polo: '0645b838-00', sudadera: '09c90815-00', chaqueta: '3ad28df0-00' },
  amarillo: { camiseta: 'd8eedf67-00', polo: 'c98b570d-00', sudadera: 'fce49be3-00', chaqueta: '2b43ee05-00' },
};
(async () => {
  const comps = []; let i = 0;
  for (const [color, prendas] of Object.entries(FOTOS)) for (const [prenda, id] of Object.entries(prendas)) {
    const src = path.join(IMG, id + '.webp');
    // recorta bordes claros del collage (columnas/filas casi blancas o grises lisas)
    const { data, info } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const W = info.width, H = info.height;
    const lisa = (x0, y0, dx, dy, n) => { let s = 0, s2 = 0; for (let k = 0; k < n; k++) { const x = x0 + dx * k, y = y0 + dy * k, j = (y * W + x) * 3, l = (data[j] + data[j + 1] + data[j + 2]) / 3; s += l; s2 += l * l; } const m = s / n; return m > 150 && s2 / n - m * m < 120; };
    let L = 0, R = W - 1, T = 0;
    while (L < W * 0.15 && lisa(L, 0, 0, 1, H)) L++;
    while (R > W * 0.85 && lisa(R, 0, 0, 1, H)) R--;
    while (T < H * 0.1 && lisa(L, T, 1, 0, R - L)) T++;
    const B = Math.round(H * 0.92); // fuera el rótulo de abajo
    const ancho = R - L + 1, alto = B - T;
    const out = path.join(IMG, `pr-${color}-${prenda}.webp`);
    const r = await sharp(src).extract({ left: L, top: T, width: ancho, height: alto }).resize(600, 800, { fit: 'cover', position: 'top' }).webp({ quality: 82 }).toFile(out);
    console.log(`pr-${color}-${prenda}`, `recorte ${L},${T} ${ancho}x${alto}`, '→', r.width + 'x' + r.height, Math.round(r.size / 1024) + ' KB');
    comps.push({ input: await sharp(out).resize(180, 240).toBuffer(), left: (i % 8) * 185, top: 0 }); i++;
  }
  await sharp({ create: { width: 8 * 185, height: 240, channels: 3, background: '#fff' } }).composite(comps).jpeg({ quality: 80 }).toFile(path.join(ROOT, '_src', 'v2', 'probador-recortes.jpg'));
})();
