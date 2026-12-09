// Baja las fotos de cada producto de topalin.shop (hasta 3) y las deja en img/p/<id>-<n>.webp (máx. 720 px). También logo y banners.
const fs = require('fs'), path = require('path');
const sharp = require('C:/Users/josug/workspace/node_modules/sharp');
const { ROOT, P } = require('./datos.js');
const OUT = path.join(ROOT, 'img', 'p'), META = path.join(ROOT, '_src', 'meta.json');
const meta = fs.existsSync(META) ? JSON.parse(fs.readFileSync(META, 'utf8')) : {};
(async () => {
  const tareas = [];
  for (const p of Object.values(P)) p.fotos.slice(0, 3).forEach((u, k) => tareas.push([p.id + '-' + (k + 1), u]));
  for (let i = 0; i < tareas.length; i += 6) await Promise.all(tareas.slice(i, i + 6).map(async ([n, u]) => {
    const f = path.join(OUT, n + '.webp'); if (fs.existsSync(f) && meta[n]) return;
    const r = await fetch(u, { headers: { 'user-agent': 'Mozilla/5.0 Chrome/131' } }); if (!r.ok) { console.log('FALLO', n, r.status); return; }
    const b = Buffer.from(await r.arrayBuffer());
    const info = await sharp(b).resize(720, 720, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 78 }).toFile(f);
    meta[n] = [info.width, info.height];
  }));
  // logo y banners de su portada
  const SRC = path.join(ROOT, '_src', 'ban');
  for (const [src, dst, w] of [['logo.jpg', 'logo', 580], ['ceremonia01.jpg', 'ban-ceremonia', 600], ['abrigos01.jpg', 'ban-abrigos', 600], ['ultimasofertas03.jpg', 'ban-ofertas', 600], ['unnamed4.jpg', 'ban-bodys', 600]]) {
    const info = await sharp(path.join(SRC, src)).resize(w, null, { withoutEnlargement: true }).webp({ quality: 85 }).toFile(path.join(ROOT, 'img', dst + '.webp'));
    meta[dst] = [info.width, info.height];
  }
  fs.writeFileSync(META, JSON.stringify(meta));
  console.log('fotos', Object.keys(meta).length);
})();
