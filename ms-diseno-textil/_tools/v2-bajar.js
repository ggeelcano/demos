// v2: baja las fotos nuevas de msdisenotextil.es (trabajos reales, logo, prendas) a _src/v2/
// y las pasa a img/<id>.webp (lado largo máx. 1400) con sharp. Guarda _src/v2/meta.json y una hoja de contactos.
const fs = require('fs'), path = require('path');
const sharp = require('C:/Users/josug/workspace/node_modules/sharp');
const ROOT = path.join(__dirname, '..'), SRC = path.join(ROOT, '_src', 'v2'), OUT = path.join(ROOT, 'img');
fs.mkdirSync(SRC, { recursive: true });
const trabajos = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const X = 'https://horizons-cdn.hostinger.com/2cc2e4d8-56b4-4f09-b73c-36fc3e6cf393/';
const I = 'https://images.hostinger.com/2cc2e4d8-56b4-4f09-b73c-36fc3e6cf393/';
const sueltas = [
  [X + '07e06c3d0bf839835f27c5dc38c5359d.png', 'Logo MS Diseño Textil'],
  [I + '9c4cb25b-29a6-4c3f-ba96-87abc322bba9.png', 'Imagen catálogo (su)'],
  [I + 'deb2d961-2803-497f-b272-d8b60da2c64e.jpg', 'Producto laboral (deb2d961)'],
  [I + 'ca516c03-a9a8-48db-9823-f6464714c017.jpg', 'Chaqueta laboral personalizable'],
  [X + '487abb12e338224de48f606ccfd2a94d.png', 'Portada (ad)'],
  [X + 'ac25fde451887e44e1daf87bbeccd049.jpg', 'Lote de camisetas negras personalizadas con DTF'],
];
const lista = [...sueltas.map(([u, alt]) => ({ u, alt })), ...trabajos.flatMap(t => t.photos.map(p => ({ u: p.src, alt: p.alt, trabajo: t.title })))];
(async () => {
  const meta = [];
  for (const { u, alt, trabajo } of lista) {
    const id = path.basename(u).split('.')[0].slice(0, 8);
    const ext = path.extname(u) || '.png';
    const f = path.join(SRC, id + ext);
    if (!fs.existsSync(f)) {
      const r = await fetch(u);
      if (!r.ok) { console.log('FALLO', r.status, u); continue; }
      fs.writeFileSync(f, Buffer.from(await r.arrayBuffer()));
    }
    const dest = path.join(OUT, id + '.webp');
    const img = sharp(f, { failOn: 'none' });
    const md = await img.metadata();
    const info = await img.resize({ width: 1400, height: 1400, fit: 'inside', withoutEnlargement: true }).webp({ quality: 80, alphaQuality: 90 }).toFile(dest);
    meta.push({ id, file: id + ext, url: u, alt, trabajo: trabajo || null, w: info.width, h: info.height, alpha: !!md.hasAlpha, kb: Math.round(fs.statSync(dest).size / 1024) });
    console.log(id, info.width + 'x' + info.height, md.hasAlpha ? 'alfa' : '', Math.round(fs.statSync(dest).size / 1024) + ' KB', '|', alt);
  }
  fs.writeFileSync(path.join(SRC, 'meta.json'), JSON.stringify(meta, null, 1));
  // hoja de contactos 6 columnas
  const C = 6, W = 300, H = 300, filas = Math.ceil(meta.length / C);
  const comps = [];
  for (let i = 0; i < meta.length; i++) {
    const buf = await sharp(path.join(OUT, meta[i].id + '.webp')).resize(W - 10, H - 40, { fit: 'contain', background: '#eeeeee' }).flatten({ background: '#eeeeee' }).png().toBuffer();
    comps.push({ input: buf, left: (i % C) * W + 5, top: Math.floor(i / C) * H + 5 });
    const txt = `<svg width="${W}" height="34" xmlns="http://www.w3.org/2000/svg"><text x="4" y="14" font-size="12" font-family="Arial" font-weight="bold">${meta[i].id}</text><text x="4" y="29" font-size="10" font-family="Arial">${(meta[i].alt || '').slice(0, 52).replace(/[<&]/g, '')}</text></svg>`;
    comps.push({ input: Buffer.from(txt), left: (i % C) * W, top: Math.floor(i / C) * H + H - 36 });
  }
  await sharp({ create: { width: C * W, height: filas * H, channels: 3, background: '#ffffff' } }).composite(comps).jpeg({ quality: 75 }).toFile(path.join(SRC, 'hoja-v2.jpg'));
  console.log(meta.length, 'imágenes · hoja en _src/v2/hoja-v2.jpg');
})();
