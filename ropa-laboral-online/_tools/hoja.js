// Hoja de contacto de fotos: node _tools/hoja.js <salida.jpg> <id,id,...|todas> [n columnas]
const sharp = require('C:/Users/josug/workspace/node_modules/sharp'), fs = require('fs');
const [out, sel, cols = 10] = process.argv.slice(2);
const CAT = JSON.parse(fs.readFileSync('_src/catalogo.json', 'utf8'));
const files = fs.readdirSync('_src/prod');
const ids = sel === 'todas' ? CAT.map(p => p.id) : sel.split(',');
(async () => {
  const S = 150, parts = [];
  let k = 0;
  for (const id of ids) {
    const f = files.find(x => x.startsWith(id + '-1.')); if (!f) continue;
    const img = await sharp('_src/prod/' + f).flatten({ background: '#fff' }).resize(S, S, { fit: 'contain', background: '#fff' }).toBuffer();
    const svg = Buffer.from(`<svg width="${S}" height="18"><rect width="100%" height="100%" fill="#222"/><text x="4" y="13" font-size="12" fill="#fff" font-family="Arial">${id}</text></svg>`);
    const x = (k % cols) * (S + 4), y = Math.floor(k / cols) * (S + 22);
    parts.push({ input: img, left: x, top: y + 18 }, { input: svg, left: x, top: y }); k++;
  }
  const rows = Math.ceil(k / cols);
  await sharp({ create: { width: cols * (S + 4), height: rows * (S + 22), channels: 3, background: '#888' } }).composite(parts).jpeg({ quality: 80 }).toFile(out);
  console.log(out, k);
})();
