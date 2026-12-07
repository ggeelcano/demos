// v2: prueba las secciones copiadas de los vídeos (probador y «Pruébate el look») y saca capturas de cada estado.
// Uso: node _tools/v2-probar-videos.js [ancho]
const { spawn } = require('child_process'); const fs = require('fs'), path = require('path');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe', PORT = 9365;
const URL_ = process.env.URL || 'http://localhost:8486/demos/ms-diseno-textil/v2/';
const W = +(process.argv[2] || 1440), H = W < 900 ? 844 : 900;
const OUT = path.join(__dirname, '..', '_capturas', 'v2');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const prof = path.join(__dirname, '_prof10');
  const chrome = spawn(CHROME, ['--headless=new', '--mute-audio', '--hide-scrollbars', `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`, 'about:blank'], { stdio: 'ignore' });
  let info; for (let i = 0; i < 80 && !info; i++) { await sleep(250); try { info = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find(t => t.type === 'page'); } catch (e) { } }
  const ws = new WebSocket(info.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
  let id = 0; const pend = new Map(); const errores = [];
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } if (m.method === 'Runtime.exceptionThrown') errores.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); };
  const send = (method, params = {}) => new Promise(res => { const i = ++id; pend.set(i, m => res(m.result || m)); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async e => { const r = await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); return r.exceptionDetails ? 'EXC ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text) : r.result?.value; };
  const foto = async n => { const c = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 }); fs.writeFileSync(path.join(OUT, `${n}-${W}.jpg`), Buffer.from(c.data, 'base64')); };
  const ir = async (sel, extra = 0) => { await ev(`(()=>{const e=document.querySelector('${sel}');scrollTo(0,e.getBoundingClientRect().top+scrollY-document.querySelector('.header').offsetHeight+${extra})})()`); await sleep(900); };
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 900 });
  await send('Page.navigate', { url: URL_ + '?pv=' + Date.now() }); await sleep(2500);
  await ev('localStorage.clear()');
  const r = {};
  // ---------- probador ----------
  const sr = `(()=>{const f=document.querySelector('.sr-modelo img.on');return (f?f.getAttribute('src').split('/').pop():'-')+' · '+document.querySelector('.sr-b-nombre').textContent+' · '+document.querySelector('.sr-b-sub').textContent+' · '+document.querySelector('.sr-b-precio').textContent+' · pestaña '+document.querySelector('.sr-tabs .on').textContent+' · añadir visible='+!document.querySelector('.sr-add').hidden})()`;
  await ir('#probador'); await sleep(700);
  r.srInicio = await ev(sr); await foto('v1-probador');
  await ev(`document.querySelector('.sr-fl.next').click()`); await sleep(1300);
  await ev(`[...document.querySelectorAll('.sr-tabs button')].find(b=>b.dataset.cat==='Chaquetas').click()`); await sleep(1500);
  r.srChaquetas = await ev(sr); await foto('v2-probador-chaqueta');
  await ev(`document.querySelector('.sr-tallas [data-talla="L"]').click()`);
  await ev(`document.querySelector('.sr-add').click()`); await sleep(1300);
  r.srCesta = await ev(`JSON.parse(localStorage.getItem('ms-cesta-v2')).map(i=>i.nombre+' / '+i.det.join(' / ')+' / '+i.unit).join(' || ')`);
  await ev(`[...document.querySelectorAll('.sr-tabs button')].find(b=>b.dataset.cat==='Accesorios').click()`); await sleep(1500);
  r.srGorra = await ev(sr + `+' · tallas ocultas='+document.querySelector('.sr-tallas').hidden+' · wa='+decodeURIComponent(document.querySelector('.sr-wa').href.split('text=')[1]||'')`);
  await foto('v3-probador-gorra');
  await ev(`[...document.querySelectorAll('.sr-carta')][2].click()`); await sleep(1500);
  r.srCamisetaMS = await ev(sr); await foto('v4-probador-camiseta');
  // ---------- pasarela ----------
  const rw = `(()=>{const d=document.querySelector('.rw-modelo.delante img');return document.querySelector('#rwN').textContent+' '+document.querySelector('#rwNombre').textContent+' · '+d.getAttribute('src').split('/').pop()+' · puntos '+document.querySelectorAll('.rw-modelo.delante .rw-pin').length+' · panel '+(document.querySelector('#rwPanel').hidden?'cerrado':'abierto')})()`;
  await ir('#pasarela'); await sleep(1500);
  await ev(`document.querySelector('#rwPlay').getAttribute('aria-pressed')==='true' && document.querySelector('#rwPlay').click()`);
  r.rwInicio = await ev(rw); await foto('v5-pasarela-anillo');
  await ev(`document.querySelector('#rwNext').click()`); await sleep(1300);
  await ev(`document.querySelector('.rw-modelo.delante .rw-pin').click()`); await sleep(900);
  r.rwAbierto = await ev(rw + `+' · '+(document.querySelector('#rwPanel').innerText||document.querySelector('#rwPiezasM').innerText).replace(/\\n+/g,' / ').slice(0,220)`);
  await foto('v6-pasarela-look');
  if (W >= 760) { await ev(`document.querySelector('#rwPanel .rw-tallas [data-talla="XL"]').click()`); await ev(`document.querySelector('#rwPanel .rw-todo').click()`); await sleep(1500); await ev(`document.querySelector('#rwPanel .rw-cerrar').click()`); }
  else { await ev(`document.querySelector('#rwPiezasM .rw-mas').click()`); await sleep(1300); }
  r.rwCesta = await ev(`JSON.parse(localStorage.getItem('ms-cesta-v2')).map(i=>i.nombre+' / '+i.det.join(' / ')+' / '+i.unit).join(' || ')`);
  await ir('#pasarela');
  await ev(`document.querySelector('.rw-estilos [data-estilo="pasarela"]').click()`); await sleep(1400); await foto('v7-pasarela-fila-perspectiva');
  await ev(`document.querySelector('#rwNext').click()`); await sleep(1300);
  await ev(`document.querySelector('.rw-estilos [data-estilo="fila"]').click()`); await sleep(1400); await foto('v8-pasarela-fila-clasica');
  r.rwFinal = await ev(rw);
  r.desborde = await ev(`document.documentElement.scrollWidth+' / '+document.documentElement.clientWidth`);
  r.errores = errores.length ? errores : 'ninguno';
  console.log(JSON.stringify(r, null, 1));
  ws.close(); chrome.kill(); setTimeout(() => { try { fs.rmSync(prof, { recursive: true, force: true }); } catch (e) { } process.exit(0); }, 600);
})();
