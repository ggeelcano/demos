// Lee de cada ficha de producto de su web las tallas y colores reales (solo GET de páginas públicas) -> _src/variantes.json
import fs from 'node:fs';
const cat = JSON.parse(fs.readFileSync('_src/catalogo.json', 'utf8'));
const todos = {}; for (const l of Object.values(cat)) for (const p of l) todos[p.id] ??= p;
const IDS = fs.readFileSync('_tools/ids.txt', 'utf8').split(/\s+/).filter(Boolean);
const out = false && fs.existsSync('_src/variantes.json') ? JSON.parse(fs.readFileSync('_src/variantes.json', 'utf8')) : {};
const UA = { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0' };
const dec = s => s.replace(/&amp;/g, '&').replace(/&#039;/g, "'").replace(/\s+/g, ' ').trim();
for (const id of IDS) {
  if (out[id]) continue; const p = todos[id]; if (!p) continue;
  const r = await fetch(p.url.split('#')[0], { headers: UA }); const t = await r.text();
  const i = t.indexOf('product-variants'); const m = i > 0 ? t.slice(i, t.indexOf('product-add-to-cart', i) > 0 ? t.indexOf('product-add-to-cart', i) : i + 40000) : '';
  const grupos = {};
  for (const g of m.split(/class="clearfix product-variants-item/).slice(1)) {
    const lab = dec((g.match(/form-control-label[^>]*>([^<]+)/) || [])[1] || '?').replace(/:$/, '');
    const vals = [...g.matchAll(/<option[^>]*title="([^"]+)"/g)].map(x => dec(x[1]));
    const cols = [...g.matchAll(/class="(?:input-color|color)[^"]*"[^>]*>[\s\S]{0,300}?(?:title|<span class="sr-only">)"?([^"<]+)/g)].map(x => dec(x[1]));
    const radios = [...g.matchAll(/<span class="radio-label">([^<]+)</g)].map(x => dec(x[1]));
    grupos[lab] = vals.length ? vals : radios.length ? radios : cols;
  }
  const desc = dec(((t.match(/product-description-short[^>]*>([\s\S]*?)<\/div>/) || [])[1] || '').replace(/<[^>]+>/g, ' ')).slice(0, 400);
  out[id] = { grupos, desc };
  console.log(id, JSON.stringify(grupos).slice(0, 160));
  await new Promise(r => setTimeout(r, 300));
}
fs.writeFileSync('_src/variantes.json', JSON.stringify(out, null, 1));
