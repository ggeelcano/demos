// Chrome sin ventana por CDP para probar la muestra: abre(url, ancho, alto) → { ev, foto, clic, sleep, errores, cerrar }.
// Uso suelto: node _tools/cdp.js <ancho> <alto> <selector> [desplazamiento] [salida.jpg] [js antes de la foto]
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const OUT = path.join(__dirname, '..', '_capturas');
async function abre(url, w = 1440, h = 900, port = 9364) {
  const prof = 'C:/Users/josug/AppData/Local/Temp/claude/3e98ad74683dc622/186fcc08-a868-4cdd-b625-0741e57b426e/scratchpad/prof-rlo-' + port;
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--mute-audio', '--no-first-run', '--hide-scrollbars', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, 'about:blank'], { stdio: 'ignore' });
  let info; for (let i = 0; i < 80 && !info; i++) { await sleep(250); try { info = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t => t.type === 'page'); } catch (e) { } }
  const ws = new WebSocket(info.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
  let id = 0; const pend = new Map(), errores = [];
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } if (m.method === 'Runtime.exceptionThrown') errores.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errores.push('console: ' + m.params.args.map(a => a.value || a.description).join(' ')); };
  const send = (method, params = {}) => new Promise(res => { const i = ++id; pend.set(i, m => res(m.result || m)); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async e => { const r = await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); return r.exceptionDetails ? 'EXC ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text) : r.result?.value; };
  const foto = async (nombre, q = 78) => { const c = await send('Page.captureScreenshot', { format: 'jpeg', quality: q }); fs.writeFileSync(path.join(OUT, nombre), Buffer.from(c.data, 'base64')); };
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 900 });
  if (w < 900) await send('Emulation.setTouchEmulationEnabled', { enabled: true });
  await send('Page.navigate', { url: url + (url.includes('?') ? '&' : '?') + 't=' + Date.now() + '#yo' });
  await sleep(2500);
  await ev(`(async()=>{document.documentElement.style.scrollBehavior='auto';for(let y=0;y<document.body.scrollHeight;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,50))}scrollTo(0,0)})()`);
  await sleep(800);
  const clic = async sel => { const r = await ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;e.scrollIntoView({block:'center'});const b=e.getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2]})()`); if (!r) return false; await sleep(250); for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x: r[0], y: r[1], button: 'left', clickCount: 1 }); await sleep(350); return true; };
  const ir = async (sel, dy = 0) => { await ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});const y=e.getBoundingClientRect().top+scrollY-(document.querySelector('.header').offsetHeight)+${dy};scrollTo(0,y)})()`); await sleep(700); };
  return { ev, foto, clic, ir, sleep, errores, cerrar: () => { ws.close(); chrome.kill(); } };
}
module.exports = { abre };
if (require.main === module) (async () => {
  const [w, h, sel, dy = 0, out = 'foto.jpg', js] = process.argv.slice(2);
  const b = await abre('http://localhost:8489/demos/ropa-laboral-online/', +w, +h);
  if (js) { console.log(await b.ev(js)); await b.sleep(900); }
  await b.ir(sel, +dy); await b.foto(out);
  console.log('errores:', b.errores.length ? b.errores : 'ninguno'); b.cerrar(); setTimeout(() => process.exit(0), 300);
})();
