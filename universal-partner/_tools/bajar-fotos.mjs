// Baja las fotos (large_default) de los productos elegidos -> _src/prod/<id>-a.jpg / -b.jpg
import fs from 'node:fs';
const cat = JSON.parse(fs.readFileSync('_src/catalogo.json', 'utf8'));
const todos = {}; for (const l of Object.values(cat)) for (const p of l) todos[p.id] ??= p;
const IDS = process.argv.slice(2).length ? process.argv.slice(2) : fs.readFileSync('_tools/ids.txt', 'utf8').split(/\s+/).filter(Boolean);
fs.mkdirSync('_src/prod', { recursive: true });
const UA = { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0' };
for (const id of IDS) {
  const p = todos[id]; if (!p) { console.log('NO', id); continue; }
  const urls = [p.img, p.img2 && p.img2.replace('home_default', 'large_default')].filter(Boolean);
  for (const [k, u] of urls.entries()) {
    const f = `_src/prod/${id}-${'ab'[k]}.jpg`; if (fs.existsSync(f)) continue;
    const r = await fetch(u, { headers: UA }); if (!r.ok) { console.log('ERR', id, r.status); continue; }
    fs.writeFileSync(f, Buffer.from(await r.arrayBuffer()));
  }
}
console.log('ok', IDS.length);
