// Portada, ficha y cesta con la línea del aviso puesta. node con-aviso.cjs [url base]. No cuenta como visita: corta el rastreador
const puppeteer = require('C:/Users/josug/workspace/node_modules/puppeteer'), sharp = require('C:/Users/josug/workspace/node_modules/sharp'), B = process.argv[2] || 'http://localhost:8510/demos/biorki/', O = '../_capturas/', esp = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ headless: 'new', args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const toma = async (v, pag, baja) => {
    const p = await (await b.createBrowserContext()).newPage(); await p.setRequestInterception(true); const mal = [];
    p.on('request', r => /gg-visitas/.test(r.url()) ? r.respond({ status: 200, contentType: 'text/javascript', body: '' }) : r.continue()); p.on('pageerror', e => mal.push(e.message)); p.on('response', r => { if (r.status() >= 400) mal.push(r.status() + ' ' + r.url()); });
    await p.setViewport(v); await p.goto(B + pag, { waitUntil: 'load' }); if (/index/.test(pag)) await p.waitForFunction(() => window.__esc && __esc.info().cargados === 5, { timeout: 25000 }).catch(() => mal.push('el 3D no ha cargado')); await esp(1500);
    if (baja) { await p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), baja); await esp(700); }
    const m = await p.evaluate(() => { const r = s => { const e = document.querySelector(s); if (!e) return null; const q = e.getBoundingClientRect(); return [Math.round(q.top), Math.round(q.bottom)]; }; return { aviso: r('[data-gg-aviso]'), cab: r('.cab'), boton: r('.esc-p .btn'), alto: innerHeight, desborda: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
    console.log(v.width, pag, baja || '', JSON.stringify(m), mal.length ? 'MAL ' + mal.join(' | ') : 'sin errores'); return p.screenshot({ type: 'png' });
  };
  const E = { width: 1440, height: 900 }, M = { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, l = await Promise.all([toma(E, 'index.html'), toma(E, 'index.html', 900), toma(M, 'index.html'), toma(M, 'producto.html?p=leche-virginal-dulkamara-bamboo')]);
  const H = 760, t = await Promise.all(l.map(x => sharp(x).resize({ height: H }).png().toBuffer({ resolveWithObject: true }))); let x = 0; const c = t.map(q => { const r = { input: q.data, left: x, top: 0 }; x += q.info.width + 12; return r; });
  await sharp({ create: { width: x, height: H, channels: 3, background: '#999' } }).composite(c).jpeg({ quality: 86 }).toFile(O + 'con-aviso.jpg'); b.process().kill('SIGKILL'); process.exit(0);
})();
