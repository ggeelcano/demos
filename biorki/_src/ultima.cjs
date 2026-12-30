// D'Shila en las marcas, y categorías y portada en el móvil
const puppeteer = require('C:/Users/josug/workspace/node_modules/puppeteer'), sharp = require('C:/Users/josug/workspace/node_modules/sharp'), B = 'http://localhost:8510/demos/biorki/', O = '../_capturas/', esp = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ headless: 'new', args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }), abre = async v => { const p = await (await b.createBrowserContext()).newPage(); await p.setViewport(v); await p.goto(B, { waitUntil: 'load' }); await esp(600); return p; };
  const [d, m1, m2] = await Promise.all([
    async () => { const p = await abre({ width: 1440, height: 900 }); await p.$eval('.marc', e => e.scrollIntoView({ behavior: 'instant', block: 'center' })); await esp(300); await p.hover('.marc li:nth-child(9) a'); await esp(900); return (await p.$('.marc-f')).screenshot({ type: 'png' }); },
    async () => { const p = await abre({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); await esp(2500); return p.screenshot({ type: 'png' }); },
    async () => { const p = await abre({ width: 390, height: 1240, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); await p.$eval('.fami', e => e.scrollIntoView({ behavior: 'instant' })); await esp(900); return p.screenshot({ type: 'png' }); }].map(f => f()));
  const H = 1000, t = await Promise.all([d, m1, m2].map(x => sharp(x).resize({ height: H }).png().toBuffer({ resolveWithObject: true }))); let x = 0; const c = t.map(q => { const r = { input: q.data, left: x, top: 0 }; x += q.info.width + 16; return r; });
  await sharp({ create: { width: x, height: H, channels: 3, background: '#999' } }).composite(c).jpeg({ quality: 88 }).toFile(O + 'ultima.jpg'); b.process().kill('SIGKILL'); console.log('hecho'); process.exit(0);
})();
