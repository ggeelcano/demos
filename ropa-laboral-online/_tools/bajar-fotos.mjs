// Baja de ropalaboralonline.com las fotos grandes (840 px) de cada producto: _src/prod/<id>-<n>.jpg|png (n = 1, 2, 3…)
// Uso: node _tools/bajar-fotos.mjs [todas|ids,separados] [max por producto]
import fs from 'node:fs';
const CAT = JSON.parse(fs.readFileSync('_src/catalogo.json', 'utf8'));
const UA = { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36' };
const sel = process.argv[2] && process.argv[2] !== 'todas' ? process.argv[2].split(',') : null, MAX = +(process.argv[3] || 1);
for (const p of CAT) {
  if (sel && !sel.includes(p.id)) continue;
  for (let n = 0; n < Math.min(MAX, p.srcs.length); n++) {
    const src = p.srcs[n], ext = /png$/i.test(src) ? "png" : "jpg", out = `_src/prod/${p.id}-${n + 1}.${ext}`;
    if (fs.existsSync(out)) continue;
    
    const url = src;
    const r = await fetch(url, { headers: UA });
    if (!r.ok) { console.log('FALLO', p.id, r.status, url); continue; }
    fs.writeFileSync(out, Buffer.from(await r.arrayBuffer()));
    await new Promise(r => setTimeout(r, 150));
  }
}
console.log('hecho', fs.readdirSync('_src/prod').length, 'fotos');
