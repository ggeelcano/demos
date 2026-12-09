// Ropa Laboral Online: comprueba la página a 1440 / 390 / 320 px: desbordes, imágenes rotas, errores JS y capturas por secciones.
// Uso: node _tools/verificar.js [URL]
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const URL_ = process.argv[2] || 'http://localhost:8489/demos/ropa-laboral-online/';
const OUT = path.join(__dirname, '..', '_capturas');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9363;
const sleep = ms => new Promise(r => setTimeout(r, ms));
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const prof = 'C:/Users/josug/AppData/Local/Temp/claude/3e98ad74683dc622/186fcc08-a868-4cdd-b625-0741e57b426e/scratchpad/prof-rlo';
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--mute-audio', '--no-first-run', '--hide-scrollbars', `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`, 'about:blank'], { stdio: 'ignore' });
  let info;
  for (let i = 0; i < 80 && !info; i++) { await sleep(250); try { info = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find(t => t.type === 'page'); } catch (e) { } }
  const ws = new WebSocket(info.webSocketDebuggerUrl);
  await new Promise(r => ws.onopen = r);
  let id = 0; const pend = new Map(); const errores = [];
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
    if (m.method === 'Runtime.exceptionThrown') errores.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errores.push(m.params.entry.text + ' ' + (m.params.entry.url || ''));
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errores.push('console: ' + m.params.args.map(a => a.value || a.description).join(' '));
  };
  const send = (method, params = {}) => new Promise(res => { const i = ++id; pend.set(i, m => res(m.result || m)); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async e => { const r = await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); return r.exceptionDetails ? 'EXC ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text) : r.result?.value; };
  const foto = async (nombre, q = 75) => { const c = await send('Page.captureScreenshot', { format: 'jpeg', quality: q }); fs.writeFileSync(path.join(OUT, nombre), Buffer.from(c.data, 'base64')); };
  await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
  const anchos = (process.env.ANCHOS || '1440,390,320').split(',').map(Number);
  for (const w of anchos) {
    errores.length = 0;
    const H = w < 900 ? 844 : 900;
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: H, deviceScaleFactor: 1, mobile: w < 900 });
    await send('Page.navigate', { url: URL_ + '?t=' + Date.now() });
    await sleep(2500);
    await ev(`(async()=>{document.documentElement.style.scrollBehavior='auto';for(let y=0;y<document.body.scrollHeight;y+=500){scrollTo(0,y);await new Promise(r=>setTimeout(r,70))}scrollTo(0,0)})()`);
    await sleep(1500);
    const r = await ev(`(()=>{
      const cw=document.documentElement.clientWidth, sw=document.documentElement.scrollWidth;
      const fuera=[];
      for(const el of document.querySelectorAll('body *')){
        if(el.closest('.rail,.tabs,.menu,.slides,.topbar-msg,.ring-stage,.modal,.cesta,[hidden],.eq-escena,.rw-escena,.ob-escena,.pc-escena,.tarifa-scroll')) continue;
        const r=el.getBoundingClientRect(); if(!r.width) continue;
        if(r.right>cw+1||r.left<-1) fuera.push(el.tagName+'.'+(el.className.baseVal??el.className)+' '+Math.round(r.left)+'→'+Math.round(r.right));
      }
      const rotas=[...document.images].filter(i=>i.complete&&!i.naturalWidth&&i.getAttribute('src')).map(i=>i.getAttribute('src'));
      return {cw,sw,fuera:fuera.slice(0,12),rotas,alto:document.documentElement.scrollHeight};
    })()`);
    console.log(`\n== ${w}px  scrollWidth ${r.sw} / clientWidth ${r.cw}  alto ${r.alto}`);
    console.log('fuera:', r.fuera.length ? r.fuera : 'ninguno');
    console.log('imágenes rotas:', r.rotas.length ? r.rotas : 'ninguna');
    console.log('errores:', errores.length ? errores : 'ninguno');
    await foto(`pantalla-${w}.jpg`);
    for (const sec of (process.env.SECS || 'perchero,probador,tienda,personaliza,pasarela,calzado,tecnicas').split(',')) {
      await ev(`(()=>{const e=document.getElementById('${sec}');const y=e.getBoundingClientRect().top+scrollY-(document.querySelector('.header').offsetHeight);scrollTo(0,y)})()`);
      await sleep(sec === 'pasarela' ? 1800 : 900);
      await foto(`${sec}-${w}.jpg`);
      if (w < 900 && sec === 'personaliza') { await ev(`scrollBy(0, ${H - 160})`); await sleep(600); await foto(`${sec}-b-${w}.jpg`); }
    }
  }
  ws.close(); chrome.kill();
  setTimeout(() => process.exit(0), 500);
})();
