// v2: prueba el probador (cambio de prenda y color, talla, cesta y «Más opciones») con capturas.
// Uso: node _tools/v2-probar-probador.js [ancho]
const { spawn } = require('child_process'); const fs = require('fs'), path = require('path');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe', PORT = 9364;
const URL_ = process.env.URL || 'http://localhost:8486/demos/ms-diseno-textil/v2/';
const W = +(process.argv[2] || 1440), H = W < 900 ? 844 : 900;
const OUT = path.join(__dirname, '..', '_capturas', 'v2');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const prof = path.join(__dirname, '_prof9');
  const chrome = spawn(CHROME, ['--headless=new', '--mute-audio', '--hide-scrollbars', `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`, 'about:blank'], { stdio: 'ignore' });
  let info; for (let i = 0; i < 80 && !info; i++) { await sleep(250); try { info = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find(t => t.type === 'page'); } catch (e) { } }
  const ws = new WebSocket(info.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
  let id = 0; const pend = new Map(); const errores = [];
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } if (m.method === 'Runtime.exceptionThrown') errores.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); };
  const send = (method, params = {}) => new Promise(res => { const i = ++id; pend.set(i, m => res(m.result || m)); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async e => { const r = await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); return r.exceptionDetails ? 'EXC ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text) : r.result?.value; };
  const foto = async n => { const c = await send('Page.captureScreenshot', { format: 'jpeg', quality: 80 }); fs.writeFileSync(path.join(OUT, `${n}-${W}.jpg`), Buffer.from(c.data, 'base64')); };
  const ir = async (sel, extra = 0) => { await ev(`(()=>{const e=document.querySelector('${sel}');scrollTo(0,e.getBoundingClientRect().top+scrollY-document.querySelector('.header').offsetHeight+${extra})})()`); await sleep(900); };
  const estado = `(()=>{const f=document.querySelector('.prob-foto.on');return (f?f.getAttribute('src').split('/').pop():'-')+' · '+document.querySelector('#probNombre').textContent+' · '+document.querySelector('#probDet').textContent+' · '+document.querySelector('#probPrecio').textContent+' · etiqueta «'+document.querySelector('.prob-etq').textContent+'»'})()`;
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 900 });
  await send('Page.navigate', { url: URL_ + '?pp=' + Date.now() }); await sleep(2500);
  await ev('localStorage.clear()');
  const r = {};
  await ir('#probador'); await sleep(500);
  r.inicio = await ev(estado);
  await foto('pr1-inicio');
  await ev(`document.querySelector('.prob-card[data-prenda="polo"]').click()`); await sleep(1100);
  r.polo = await ev(estado);
  await ev(`document.querySelector('.prob-colores [data-color="amarillo"]').click()`); await sleep(1100);
  r.poloAmarillo = await ev(estado);
  await ev(`document.querySelector('.prob-card[data-prenda="chaqueta"]').click()`); await sleep(1100);
  r.chaquetaAmarilla = await ev(estado + `+' · miniatura '+document.querySelector('.prob-card[data-prenda="camiseta"] img').getAttribute('src').split('/').pop()`);
  await foto('pr2-chaqueta-amarilla');
  if (W < 900) { await ir('.prob-barra', -200); await foto('pr3-barra'); }
  await ev(`document.querySelector('.prob-barra [data-talla="XL"]').click()`);
  await ev(`document.querySelector('#probAdd').click()`); await sleep(1300);
  r.cesta = await ev(`document.querySelector('#cuenta').textContent+' · '+JSON.parse(localStorage.getItem('ms-cesta-v2')).map(i=>i.nombre+' / '+i.det.join(' / ')+' / '+i.unit).join(' || ')`);
  await ev(`document.querySelector('#probMas').click()`); await sleep(700);
  r.masOpciones = await ev(`document.querySelector('#ficha').hidden ? 'ficha cerrada' : document.querySelector('#fichaTitulo').textContent+' · '+document.querySelector('#fColor').textContent+' · '+document.querySelector('#fPrecio').textContent.trim()`);
  await ev(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))`); await sleep(300);
  // toques rápidos seguidos: debe quedarse la última prenda elegida
  await ev(`['camiseta','sudadera','polo','sudadera'].forEach(k=>document.querySelector('.prob-card[data-prenda="'+k+'"]').click())`); await sleep(1500);
  r.toquesRapidos = await ev(estado);
  r.desborde = await ev(`document.documentElement.scrollWidth+' / '+document.documentElement.clientWidth`);
  r.errores = errores.length ? errores : 'ninguno';
  console.log(JSON.stringify(r, null, 1));
  ws.close(); chrome.kill(); setTimeout(() => { try { fs.rmSync(prof, { recursive: true, force: true }); } catch (e) { } process.exit(0); }, 600);
})();
