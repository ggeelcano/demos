// v2: parte en dos (delante / detrás) las fotos dobles de sus trabajos para la pasarela 3D → img/<id>-a.webp y -b.webp
const path = require('path'), sharp = require('C:/Users/josug/workspace/node_modules/sharp');
const ROOT = path.join(__dirname, '..'), SRC = path.join(ROOT, '_src', 'v2'), OUT = path.join(ROOT, 'img');
const fotos = { '64a1eafd': '.png', 'f40baa9d': '.png', '6dd34ecc': '.jpg', '481db5c8': '.jpg' };
(async () => {
  const comps = []; let x = 0;
  for (const [id, ext] of Object.entries(fotos)) {
    const f = path.join(SRC, id + ext), m = await sharp(f).metadata();
    const half = Math.floor(m.width / 2);
    for (const [suf, left] of [['a', 0], ['b', m.width - half]]) {
      const dest = path.join(OUT, `${id}-${suf}.webp`);
      const info = await sharp(f).extract({ left, top: 0, width: half, height: m.height }).resize({ width: 800, height: 1100, fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toFile(dest);
      console.log(id + '-' + suf, info.width + 'x' + info.height);
      comps.push({ input: await sharp(dest).resize({ height: 300 }).toBuffer(), left: x, top: 0 });
      x += Math.round(info.width * 300 / info.height) + 6;
    }
  }
  await sharp({ create: { width: x, height: 300, channels: 3, background: '#ffffff' } }).composite(comps).jpeg({ quality: 80 }).toFile(path.join(SRC, 'mitades.jpg'));
})();
