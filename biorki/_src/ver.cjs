// Capturas y errores de varias páginas a la vez: node ver.cjs "<pagina|ancho|alto|salida|modo|ms|js>" "<…>" …
// modo: vacío = lo que se ve; full = entera; sel=css = desde ese bloque; el=css = solo ese bloque
const puppeteer = require('C:/Users/josug/workspace/node_modules/puppeteer');
const OUT = 'C:/Users/josug/workspace/demos/biorki/_capturas/';
require('fs').mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await puppeteer.launch({ headless: 'new', args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  await Promise.all(process.argv.slice(2).map(async spec => {
    const [pag, w, h, sal, modo = '', ms = '900', js = ''] = spec.split('|'); const movil = +w < 800, err = [];
    const c = await b.createBrowserContext(), p = await c.newPage();await p.setRequestInterception(true);p.on('request',r=>/gg-visitas/.test(r.url())?r.respond({status:200,contentType:'text/javascript',body:''}):r.continue());
    p.on('pageerror', e => err.push('ERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error') err.push(m.text()); }); p.on('response', r => { if (r.status() >= 400) err.push(r.status() + ' ' + r.url().slice(-70)); });
    await p.setViewport({ width: +w, height: +h, deviceScaleFactor: movil ? 2 : 1, isMobile: movil, hasTouch: movil });
    await p.goto((process.env.BASE_DEMO||'http://localhost:8510/demos/biorki/') + pag, { waitUntil: 'load', timeout: 30000 });
    let sale; if (js.startsWith('R:')) { await p.evaluate(js.slice(2)); await p.reload({ waitUntil: 'load' }); } else if (js) sale = await p.evaluate(js).catch(e => 'js: ' + e.message);
    if (modo === 'full') { await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 700) { window.scrollTo({ top: y, behavior: 'instant' }); await new Promise(r => setTimeout(r, 110)); } window.scrollTo({ top: 0, behavior: 'instant' }); }); }
    if (modo.startsWith('sel=')) await p.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'start', behavior: 'instant' }), modo.slice(4));
    await new Promise(r => setTimeout(r, +ms));
    const op = { path: OUT + sal, type: 'jpeg', quality: 86 };
    if (modo.startsWith('el=')) await (await p.$(modo.slice(3))).screenshot(op); else await p.screenshot({ ...op, fullPage: modo === 'full' });
    const m = await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth, document.documentElement.scrollHeight]);
    console.log(sal, m.join('/'), m[0] > m[1] ? 'DESBORDA' : '', sale !== undefined ? JSON.stringify(sale) : '', err.length ? '\n  ' + [...new Set(err)].slice(0, 6).join('\n  ') : 'sin errores'); await c.close();
  }));
  b.process().kill('SIGKILL'); process.exit(0);
})();
