// v2: prueba el perchero (portada) y la órbita, con capturas de cada estado.
// Uso: node _tools/v2-probar-videos2.js [ancho]
const { spawn } = require('child_process'); const fs = require('fs'), path = require('path');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe', PORT = 9366 + Math.floor(Math.random() * 3);
const URL_ = process.env.URL || 'http://localhost:8486/demos/ms-diseno-textil/v2/';
const W = +(process.argv[2] || 1440), H = W < 900 ? 844 : 900;
const OUT = path.join(__dirname, '..', '_capturas', 'v2');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const prof = path.join(__dirname, '_prof11-' + PORT);
  const chrome = spawn(CHROME, ['--headless=new', '--mute-audio', '--hide-scrollbars', `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`, 'about:blank'], { stdio: 'ignore' });
  let info; for (let i = 0; i < 120 && !info; i++) { await sleep(250); try { info = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find(t => t.type === 'page'); } catch (e) { } }
  const ws = new WebSocket(info.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
  let id = 0; const pend = new Map(); const errores = [];
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } if (m.method === 'Runtime.exceptionThrown') errores.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); };
  const send = (method, params = {}) => new Promise(res => { const i = ++id; pend.set(i, m => res(m.result || m)); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async e => { const r = await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); return r.exceptionDetails ? 'EXC ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text) : r.result?.value; };
  const foto = async n => { const c = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 }); fs.writeFileSync(path.join(OUT, `${n}-${W}.jpg`), Buffer.from(c.data, 'base64')); };
  const ir = async (sel, extra = 0) => { await ev(`(()=>{const e=document.querySelector('${sel}');scrollTo(0,e.getBoundingClientRect().top+scrollY-document.querySelector('.header').offsetHeight+${extra})})()`); await sleep(900); };
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 900 });
  await send('Page.navigate', { url: URL_ + '?pv2=' + Date.now() }); await sleep(3000);
  await ev('localStorage.clear()');
  const r = {};
  // ---------- perchero ----------
  const pc = `(()=>document.querySelector('#pcN').textContent+' · '+document.querySelector('#pcT1').textContent+' '+document.querySelector('#pcT2').textContent+' · '+document.querySelector('.pc-precio').textContent+' · modo '+document.querySelector('#pcEscena').dataset.modo+' · delante='+document.querySelector('.pc-prenda.delante .pc-f').getAttribute('src').split('/').pop())()`;
  await sleep(600); r.pcInicio = await ev(pc); await foto('w1-perchero');
  await ev(`document.querySelector('.pc-next').click()`); await sleep(1300);
  r.pcSiguiente = await ev(pc); await foto('w2-perchero-2');
  await ev(`document.querySelector('.pc-ver').click()`); await sleep(1300);
  r.pcDetalle = await ev(pc + `+' · colores '+[...document.querySelectorAll('.pc-colores button')].map(b=>b.textContent).join('/')+' · acordeón '+document.querySelectorAll('.pc-acordeon details').length+' · detrás visible='+!document.querySelector('.pc-caras').hidden`);
  await foto('w3-perchero-detalle');
  await ev(`document.querySelector('.pc-caras [data-cara="b"]').click()`); await sleep(1300); await foto('w4-perchero-detras');
  await ev(`document.querySelector('.pc-colores [data-c="1"]').click()`); await sleep(700);
  await ev(`document.querySelector('.pc-tallas [data-talla="S"]').click()`);
  await ev(`document.querySelector('.pc-add').click()`); await sleep(1300);
  r.pcCesta = await ev(`JSON.parse(localStorage.getItem('ms-cesta-v2')).map(i=>i.nombre+' / '+i.det.join(' / ')+' / '+i.unit).join(' || ')`);
  await ev(`document.querySelector('.pc-volver').click()`); await sleep(900);
  for (let k = 0; k < 4; k++) { await ev(`document.querySelector('.pc-next').click()`); await sleep(350); }
  await sleep(1000); r.pcSexta = await ev(pc); await foto('w5-perchero-6');
  // ---------- órbita ----------
  const ob = `(()=>document.querySelector('.ob-n').textContent+' · '+document.querySelector('.ob-titulo').textContent+' · modo '+document.querySelector('#obEscena').dataset.modo)()`;
  await ir('#orbita'); await sleep(900);
  r.obInicio = await ev(ob); await foto('w6-orbita');
  await ev(`document.querySelectorAll('.ob-item button')[2].click()`); await sleep(1400);
  r.obTercera = await ev(ob);
  await ev(`document.querySelector('.ob-ver').click()`); await sleep(1400);
  r.obFoco = await ev(ob + `+' · botón «'+document.querySelector('.ob-add').textContent+'» desactivado='+document.querySelector('.ob-add').disabled`);
  await ev(`document.querySelector('.ob-tallas [data-talla="L"]').click()`); await sleep(200);
  await foto('w7-orbita-foco');
  await ev(`document.querySelector('.ob-add').click()`); await sleep(1300);
  r.obCesta = await ev(`JSON.parse(localStorage.getItem('ms-cesta-v2')).map(i=>i.nombre+' / '+i.det.join(' / ')+' / '+i.unit).join(' || ')`);
  await ev(`document.querySelector('.ob-next').click()`); await sleep(1200); r.obSiguiente = await ev(ob);
  r.desborde = await ev(`document.documentElement.scrollWidth+' / '+document.documentElement.clientWidth`);
  r.errores = errores.length ? errores : 'ninguno';
  console.log(JSON.stringify(r, null, 1));
  ws.close(); chrome.kill(); setTimeout(() => { try { fs.rmSync(prof, { recursive: true, force: true }); } catch (e) { } process.exit(0); }, 600);
})();
