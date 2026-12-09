// Portada: dos bebés del probador vestidos con looks completos (capas + desplazamiento de pies), imagen OG y favicon.
const sharp = require('C:/Users/josug/workspace/node_modules/sharp'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), PR = path.join(ROOT, 'img', 'pr');
const proc = JSON.parse(fs.readFileSync(path.join(ROOT, '_src', 'ia-guiones', 'procesado.json'), 'utf8'));
async function look(cuerpo, cabeza, pies) {
  const W = 720, H = 1080, capas = [];
  const pz = proc[cuerpo] && proc[cuerpo].pies ? proc[cuerpo].pies : { dx: 0, dy: 0 };
  if (pies) { const dx = Math.round(pz.dx / 832 * W), dy = Math.round(pz.dy / 1248 * H);
    const ext = await sharp(path.join(PR, pies + '.webp')).extend({ top: Math.max(0, dy), bottom: Math.max(0, -dy), left: Math.max(0, dx), right: Math.max(0, -dx), background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
    const b = await sharp(ext).extract({ left: Math.max(0, -dx), top: Math.max(0, -dy), width: W, height: H }).png().toBuffer();
    capas.push({ input: b }); }
  if (cabeza) capas.push({ input: path.join(PR, cabeza + '.webp') });
  return sharp(await sharp(path.join(PR, cuerpo + '.webp')).composite(capas).png().toBuffer());
}
(async () => {
  const nina = await look('nina-r-9730', 'nina-c-6354', 'nina-p-14876');
  const nino = await look('nino-r-19101', 'nino-c-19389', 'nino-p-19466');
  const crop = { left: 110, top: 10, width: 500, height: 1050 };
  await (await look('nina-r-9730', 'nina-c-6354', 'nina-p-14876')).extract(crop).resize(400).webp({ quality: 82 }).toFile(path.join(ROOT, 'img', 'hero-nina.webp'));
  await (await look('nino-r-19101', 'nino-c-19389', 'nino-p-19466')).extract(crop).resize(400).webp({ quality: 82 }).toFile(path.join(ROOT, 'img', 'hero-nino.webp'));
  // OG 1200x630
  const a = await (await look('nina-r-9730', 'nina-c-6354', 'nina-p-14876')).extract(crop).resize(null, 560).png().toBuffer();
  const b = await (await look('nino-r-19101', 'nino-c-19389', 'nino-p-19466')).extract(crop).resize(null, 560).png().toBuffer();
  const aw = (await sharp(a).metadata()).width;
  const logo = await sharp(path.join(ROOT, 'img', 'logo.webp')).resize(360).png().toBuffer();
  const txt = Buffer.from(`<svg width="620" height="300" xmlns="http://www.w3.org/2000/svg"><style>.t{font-family:Arial,Helvetica,sans-serif;fill:#2b2340}</style>
    <text x="0" y="60" class="t" font-size="50" font-weight="700">Vístelo antes</text><text x="0" y="122" class="t" font-size="50" font-weight="700">de comprarlo</text>
    <text x="0" y="185" class="t" font-size="27" fill="#5b5470">Ropa de bebé y niño desde Málaga.</text><text x="0" y="222" class="t" font-size="27" fill="#5b5470">Envío gratis desde 120 €.</text></svg>`);
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#f4f0fb' } }).composite([
    { input: logo, left: 60, top: 60 }, { input: txt, left: 64, top: 230 },
    { input: await sharp(a).resize(null, 560).toBuffer(), left: 1200 - 2 * aw - 70, top: 35 }, { input: b, left: 1200 - aw - 50, top: 35 },
  ]).jpeg({ quality: 86 }).toFile(path.join(ROOT, 'img', 'og.jpg'));
  // favicon: la «T» de su logo en un círculo lila
  await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><circle cx="32" cy="32" r="32" fill="#6a4bd0"/><text x="32" y="45" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="38" fill="#fff">T</text></svg>')).png().toFile(path.join(ROOT, 'img', 'favicon.png'));
  console.log('hero, og y favicon listos');
})();
