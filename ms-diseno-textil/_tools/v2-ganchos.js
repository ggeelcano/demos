// v2: gancho oscuro y nítido en cada prenda colgada (como en el vídeo de la tienda «HALE»), en lugar del alambre casi
// invisible de la foto generada, y la prenda centrada bajo su gancho para que cuelgue justo de la barra.
// Parte siempre de la copia sin tocar (_src/v2/pz-sin-gancho), así que se puede repetir las veces que haga falta.
// Uso: node _tools/v2-ganchos.js
const sharp = require('sharp'), fs = require('fs'), path = require('path');
const IMG = path.join(__dirname, '..', 'img'), ORI = path.join(__dirname, '..', '_src', 'v2', 'pz-sin-gancho');
const NO = new Set(['pz-gorra.webp', 'pz-softshell-b.webp']);          // la gorra no cuelga de percha; la otra no se usa
const COLOR = '#1c1a18', PAD = 4;
(async () => {
  fs.mkdirSync(ORI, { recursive: true });
  for (const f of fs.readdirSync(IMG).filter(f => /^pz-.*\.webp$/.test(f) && !NO.has(f)).sort()) {
    const ori = path.join(ORI, f);
    if (!fs.existsSync(ori)) fs.copyFileSync(path.join(IMG, f), ori);
    const { data, info } = await sharp(ori).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const { width: W, height: H } = info;
    // ancho ocupado y centro de cada fila
    const ext = [], cen = [];
    for (let y = 0; y < H; y++) { let a = -1, b = -1; for (let x = 0; x < W; x++) if (data[(y * W + x) * 4 + 3] > 70) { if (a < 0) a = x; b = x; } ext.push(a < 0 ? 0 : b - a + 1); cen.push(a < 0 ? -1 : (a + b) / 2); }
    // primera fila donde ya hay percha u hombros de verdad (más del 16 % del ancho, y sigue así)
    const seg = Math.round(H * 0.015); let yw = -1;
    for (let y = 0; y < H * 0.45 && yw < 0; y++) { let ok = true; for (let k = 0; k <= seg; k++) if (ext[y + k] < W * 0.16) { ok = false; break; } if (ok) yw = y; }
    if (yw < 0) { console.log(f, 'NO ENCUENTRO LA PERCHA, la dejo como está'); continue; }
    // de ahí hacia arriba hasta donde solo queda el alambre: ese es el cuello, de donde sale el gancho
    let yn = yw; while (yn > 0 && ext[yn - 1] >= W * 0.03) yn--;
    const fila = Math.min(H - 1, yn + 2), xn = Math.round(cen[fila] >= 0 ? cen[fila] : W / 2);
    // lienzo nuevo: hueco del gancho arriba + la prenda desde el cuello, con el cuello en el centro
    const Hg = H - yn, G = Math.round(Hg * 0.15), r = Hg * 0.036, sw = Math.max(4, Math.round(Hg * 0.0085));
    const eL = Math.max(0, W - 2 * xn), eR = Math.max(0, 2 * xn - W), W2 = W + eL + eR, top = PAD + G, H2 = top + Hg, x0 = xn + eL;
    const out = Buffer.alloc(W2 * H2 * 4);
    for (let y = yn; y < H; y++) data.copy(out, ((y - yn + top) * W2 + eL) * 4, (y * W + 0) * 4, (y * W + W) * 4);
    // el gancho: un «?» de alambre con el círculo justo encima del cuello (en las espaldas, al revés)
    const d = /-b\.webp$/.test(f) ? -1 : 1, yc = PAD + sw / 2 + r, yb = top + 4;
    const p = `M ${x0} ${yb} L ${x0} ${yc + r * 1.55} C ${x0} ${yc + r * 0.95}, ${x0 + d * r} ${yc + r * 0.8}, ${x0 + d * r} ${yc} A ${r} ${r} 0 1 ${d > 0 ? 0 : 1} ${x0 - d * r * 0.94} ${yc + r * 0.34}`;
    const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W2}" height="${H2}"><path d="${p}" fill="none" stroke="${COLOR}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
    await sharp(out, { raw: { width: W2, height: H2, channels: 4 } }).composite([{ input: svg, blend: 'dest-over' }]).webp({ quality: 88, alphaQuality: 92 }).toFile(path.join(IMG, f));
    console.log(f.padEnd(28), `${W}x${H} -> ${W2}x${H2}`.padEnd(24), 'cuello y', yn, 'x', xn, '· barra a', ((PAD + sw / 2 + r * 0.55) / H2).toFixed(4), 'del alto');
  }
})();
