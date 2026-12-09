// Extrae miniaturas de producto de las páginas bajadas -> _src/catalogo.json
import fs from 'node:fs';
const dir = '_src/pag/';
const out = {};
const dec = s => s.replace(/&amp;/g, '&').replace(/&#039;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
for (const f of fs.readdirSync(dir)) {
  const k = f.replace('.html', '');
  if (['personalizacion', 'contacto'].includes(k)) continue;
  const t = fs.readFileSync(dir + f, 'utf8');
  const parts = t.split('<article').slice(1);
  out[k] = [];
  for (const p of parts) {
    if (!p.includes('product-miniature')) continue;
    const g = re => (p.match(re) || [])[1];
    const id = g(/data-id-product="(\d+)"/);
    const name = dec(g(/class="h3 product-title">\s*<a[^>]*>([^<]+)</) || '');
    const url = g(/class="h3 product-title">\s*<a href="([^"]+)"/);
    const cat = dec(g(/product-category-name[^>]*>([^<]+)</) || '');
    const brand = dec(g(/product-brand[^>]*>\s*<span[^>]*>([^<]+)</) || '');
    const ref = dec(g(/product-reference[^>]*>\s*<span[^>]*>([^<]+)</) || '');
    const price = dec(g(/class="product-price"[^>]*>([^<]+)</) || g(/itemprop="price"[^>]*>([^<]+)</) || '');
    const old = dec(g(/regular-price[^>]*>([^<]+)</) || '');
    const img = g(/data-full-size-image-url="([^"]+)"/);
    const img2 = g(/data-src="([^"]+home_default[^"]+)"/);
    const disp = dec((g(/product-availability[\s\S]*?<\/i>([\s\S]*?)<\/span>/) || '').replace(/<[^>]+>/g, ''));
    const colors = [...p.matchAll(/class="color[^"]*"[^>]*title="([^"]+)"/g)].map(m => dec(m[1]));
    const flags = [...p.matchAll(/class="product-flag[^"]*"[^>]*>([^<]+)</g)].map(m => dec(m[1]));
    if (name) out[k].push({ id, name, cat, brand, ref, price, old, img, img2, disp, colors, flags, url });
  }
  console.log(k, out[k].length, out[k].slice(0, 3).map(x => x.name + ' ' + x.price + (x.old ? ' (antes ' + x.old + ')' : '')).join(' / '));
}
fs.writeFileSync('_src/catalogo.json', JSON.stringify(out, null, 1));
