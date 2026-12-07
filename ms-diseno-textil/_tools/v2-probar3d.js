// v2: prueba la vista 3D del generador (carga sola, logo → vista plana, botón 3D, arrastre para girar).
// Uso: node _tools/v2-probar3d.js [ancho]
const { spawn } = require('child_process'); const fs = require('fs'), path = require('path');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe', PORT = 9363;
const URL_ = process.env.URL || 'http://localhost:8486/demos/ms-diseno-textil/v2/';
const W = +(process.argv[2] || 1440), H = W < 900 ? 844 : 900;
const OUT = path.join(__dirname, '..', '_capturas', 'v2');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const prof = path.join(__dirname, '_prof8');
  const chrome = spawn(CHROME, ['--headless=new', '--mute-audio', '--hide-scrollbars', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`, 'about:blank'], { stdio: 'ignore' });
  let info; for (let i = 0; i < 80 && !info; i++) { await sleep(250); try { info = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find(t => t.type === 'page'); } catch (e) { } }
  const ws = new WebSocket(info.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
  let id = 0; const pend = new Map(); const errores = [];
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } if (m.method === 'Runtime.exceptionThrown') errores.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); if (m.method === 'Runtime.consoleAPICalled' && /error|warn/.test(m.params.type)) errores.push(m.params.type + ': ' + m.params.args.map(a => a.value || a.description).join(' ')); };
  const send = (method, params = {}) => new Promise(res => { const i = ++id; pend.set(i, m => res(m.result || m)); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async e => { const r = await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); return r.exceptionDetails ? 'EXC ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text) : r.result?.value; };
  const foto = async n => { const c = await send('Page.captureScreenshot', { format: 'jpeg', quality: 80 }); fs.writeFileSync(path.join(OUT, `${n}-${W}.jpg`), Buffer.from(c.data, 'base64')); };
  const ir = async sel => { await ev(`(()=>{const e=document.querySelector('${sel}');scrollTo(0,e.getBoundingClientRect().top+scrollY-document.querySelector('.header').offsetHeight)})()`); };
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 900 });
  await send('Page.navigate', { url: URL_ + '?p3=' + Date.now() }); await sleep(2500);
  const r = {};
  await ir('#stage');
  let ok = false;
  for (let i = 0; i < 40 && !ok; i++) { await sleep(500); ok = await ev(`!!document.querySelector('#visor3d canvas') && !document.querySelector('#visor3d').hidden`); }
  r.cargaSola = ok + ' · botón activo: ' + await ev(`document.querySelector('.seg .on')?.dataset.ver`);
  await sleep(1500); await foto('d1-3d-solo');
  // logo → vuelve a plano delante
  await ev(`document.querySelector('#probarLogo').click()`); await sleep(900);
  r.trasLogo = await ev(`'modo3d='+document.querySelector('#stage').classList.contains('modo3d')+' · botón '+document.querySelector('.seg .on')?.dataset.ver+' · capas '+document.querySelectorAll('.cara-f .capa').length`);
  // color azul marino + texto detrás
  await ev(`document.querySelector('.swatches [data-color="Azul marino"]').click()`);
  await ev(`document.querySelector('.seg [data-ver="b"]').click()`); await sleep(1100);
  await ev(`document.querySelector('#addTexto').click()`); await sleep(200);
  await ev(`(()=>{const t=document.querySelector('#txtValor');t.value='RUBÍ 8';t.dispatchEvent(new Event('input'))})()`); await sleep(200);
  // a 3D
  await ev(`document.querySelector('.seg [data-ver="3d"]').click()`); await sleep(2200);
  r.vuelta3d = await ev(`'modo3d='+document.querySelector('#stage').classList.contains('modo3d')+' · visor visible '+!document.querySelector('#visor3d').hidden`);
  await ir('#stage'); await sleep(600); await foto('d2-3d-diseno');
  // arrastrar el lienzo 3D para girarlo hasta la espalda
  const c = await ev(`(()=>{const b=document.querySelector('#visor3d canvas').getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2,w:b.width}})()`);
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: c.x, y: c.y, button: 'left', clickCount: 1 });
  for (let k = 1; k <= 12; k++) await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: c.x + c.w * 0.55 * k / 12, y: c.y, button: 'left', buttons: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: c.x + c.w * 0.55, y: c.y, button: 'left', clickCount: 1 });
  await sleep(1200);
  r.pistaOculta = await ev(`document.querySelector('#visor3d').classList.contains('tocado')`);
  await foto('d3-3d-girada');
  // añadir a la cesta desde la vista 3D
  await ev(`document.querySelector('#addCfg').click()`); await sleep(1300);
  r.cesta = await ev(`document.querySelector('#cuenta').textContent`);
  r.errores = errores.length ? errores : 'ninguno';
  console.log(JSON.stringify(r, null, 1));
  ws.close(); chrome.kill(); setTimeout(() => { try { fs.rmSync(prof, { recursive: true, force: true }); } catch (e) { } process.exit(0); }, 600);
})();
