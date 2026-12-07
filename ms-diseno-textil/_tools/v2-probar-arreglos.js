// v2: prueba los arreglos de la revisión: menú del móvil, buscador con plurales, cesta sin clics perdidos,
// texto vacío que no cobra espalda, diseño que no se sale de la zona y menú de ordenador entero.
// Uso: node _tools/v2-probar-arreglos.js [ancho]
const { spawn } = require('child_process'); const fs = require('fs'), path = require('path');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe', PORT = 9376 + Math.floor(Math.random() * 3);
const URL_ = process.env.URL || 'http://localhost:8486/demos/ms-diseno-textil/v2/';
const W = +(process.argv[2] || 390), H = +(process.env.ALTO || (W < 900 ? 844 : 768));
const OUT = path.join(__dirname, '..', '_capturas', 'v2');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const prof = path.join(__dirname, '_prof12-' + PORT);
  const chrome = spawn(CHROME, ['--headless=new', '--mute-audio', '--hide-scrollbars', `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`, 'about:blank'], { stdio: 'ignore' });
  let info; for (let i = 0; i < 120 && !info; i++) { await sleep(250); try { info = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find(t => t.type === 'page'); } catch (e) { } }
  const ws = new WebSocket(info.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
  let id = 0; const pend = new Map(); const errores = [];
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } if (m.method === 'Runtime.exceptionThrown') errores.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); };
  const send = (method, params = {}) => new Promise(res => { const i = ++id; pend.set(i, m => res(m.result || m)); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async e => { const r = await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); return r.exceptionDetails ? 'EXC ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text) : r.result?.value; };
  const foto = async n => { const c = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 }); fs.writeFileSync(path.join(OUT, `${n}-${W}.jpg`), Buffer.from(c.data, 'base64')); };
  // clic de verdad (ratón) en el centro de un elemento
  const centro = sel => ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`);
  const clic = async sel => { const p = await centro(sel); if (!p) return false; await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', clickCount: 1 }); await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', clickCount: 1 }); return true; };
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 900 });
  await send('Page.navigate', { url: URL_ + '?arr=' + Date.now() }); await sleep(3000);
  await ev('localStorage.clear()');
  const r = {};
  if (W < 900) {
    // ---------- menú del móvil ----------
    await ev(`document.querySelector('#abrirMenu').click()`); await sleep(600);
    r.menuArriba = await ev(`(()=>{const a=document.querySelector('#menu a[href="#probador"]'),b=a.getBoundingClientRect(),t=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);return 'lo que hay encima del enlace: '+(t===a||a.contains(t)?'el propio enlace':t.tagName+'.'+t.className)})()`);
    await foto('x1-menu');
    const p = await ev(`(()=>{const b=document.querySelector('#menu a[href="#probador"]').getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2}})()`);
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', clickCount: 1 }); await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', clickCount: 1 });
    await sleep(1800);
    r.menuIr = await ev(`(()=>{const s=document.querySelector('#probador').getBoundingClientRect(),h=document.querySelector('.header').getBoundingClientRect();return 'menú abierto='+document.querySelector('#menu').classList.contains('open')+' · #probador empieza en '+Math.round(s.top)+' px y la cabecera acaba en '+Math.round(h.bottom)+' px'})()`);
    await foto('x2-menu-ir');
  } else {
    r.menuOrdenador = await ev(`(()=>{const u=document.querySelector('.menu ul'),as=[...u.querySelectorAll('a')],ult=as[as.length-1].getBoundingClientRect();return as.length+' enlaces · el último acaba en '+Math.round(ult.right)+' de '+innerWidth+' px · se corta='+(u.scrollWidth>u.clientWidth+1)})()`);
    await foto('x1-menu');
  }
  // ---------- buscador ----------
  const buscar = async t => ev(`(()=>{const q=document.querySelector('#q');q.value=${JSON.stringify(t)};q.dispatchEvent(new Event('input',{bubbles:true}));return document.querySelector('#searchInfo').textContent.slice(0,70)+' ['+[...document.querySelectorAll('#rail .card')].filter(c=>!c.hidden).length+' tarjetas]'})()`);
  r.buscar = {};
  for (const t of ['gorras', 'polos', 'camisetas de trabajo', 'sudaderas', 'equipaciones de fútbol', 'CAMISETA', 'chalecos']) r.buscar[t] = await buscar(t);
  await ev(`(()=>{const q=document.querySelector('#q');q.value='';q.dispatchEvent(new Event('input',{bubbles:true}))})()`);
  // ---------- cesta ----------
  await ev(`scrollTo(0,0)`); await sleep(300);
  await ev(`document.querySelector('.pc-ver').click()`); await sleep(900);
  await ev(`document.querySelector('.pc-add').click()`); await sleep(1300);
  await ev(`document.querySelector('#abrirCesta').click()`); await sleep(700);
  await ev(`document.querySelector('#pagar').dataset.marca='1'`);
  await ev(`(()=>{const i=document.querySelector('.c-item .cant input');i.focus();i.select()})()`);
  await send('Input.insertText', { text: '3' });
  await clic('.c-item .cant button[data-d="1"]'); await sleep(400);
  r.cestaCantidad = await ev(`'cantidad '+document.querySelector('.c-item .cant input').value+' · línea '+document.querySelector('.c-precio').textContent+' · total '+document.querySelector('#cTot').textContent+' · botón «'+document.querySelector('#pagar').textContent+'» · mismo botón='+(document.querySelector('#pagar').dataset.marca==='1')+' · globo '+document.querySelector('#cuenta').textContent`);
  await ev(`(()=>{const i=document.querySelector('#cpIn');i.focus();i.select()})()`);
  await send('Input.insertText', { text: '08191' });
  await clic('#pagar'); await sleep(400);
  r.cestaCP = await ev(`'envío '+document.querySelector('#cEnv').textContent+' · total '+document.querySelector('#cTot').textContent+' · aviso de pago visible al primer clic='+!document.querySelector('#avisoPago').hidden+' · WhatsApp lleva el total='+decodeURIComponent(document.querySelector('#cWa').href).includes('Total: '+document.querySelector('#cTot').textContent)`);
  await foto('x3-cesta');
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(500);
  // ---------- generador ----------
  await ev(`document.querySelector('#disena').scrollIntoView()`); await sleep(2500);
  await ev(`document.querySelector('.seg [data-ver="f"]').click()`); await sleep(400);
  await ev(`document.querySelector('#probarLogo').click()`); await sleep(1500);
  r.genLogo = await ev(`document.querySelector('#resTotal').textContent+' · '+document.querySelector('#ladosInfo').textContent+' · ajustes debajo de la camiseta='+(document.querySelector('#capaEd').previousElementSibling.id==='stage')`);
  // no se puede sacar de la zona: 80 pulsaciones de flecha arriba con mayúsculas
  r.genLimite = await ev(`(()=>{const c=document.querySelector('.cara-f .capa');c.focus();for(let i=0;i<80;i++)c.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowUp',shiftKey:true,bubbles:true}));for(let i=0;i<80;i++)c.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft',shiftKey:true,bubbles:true}));const a=c.getBoundingClientRect(),z=document.querySelector('.cara-f .zona').getBoundingClientRect();return 'diseño: izq '+Math.round(a.left-z.left)+' px, arriba '+Math.round(a.top-z.top)+' px respecto a la zona (≥ 0 = dentro)'})()`);
  await foto('x4-generador');
  await ev(`document.querySelector('.seg [data-ver="b"]').click()`); await sleep(900);
  await ev(`document.querySelector('#addTexto').click()`); await sleep(700);
  r.genTextoDetras = await ev(`document.querySelector('#resTotal').textContent+' · '+document.querySelector('#ladosInfo').textContent`);
  await ev(`(()=>{const t=document.querySelector('#txtValor');t.value='';t.dispatchEvent(new Event('input',{bubbles:true}))})()`); await sleep(400);
  r.genTextoVacio = await ev(`document.querySelector('#resTotal').textContent+' · '+document.querySelector('#ladosInfo').textContent+' · líneas: '+[...document.querySelectorAll('#resLineas li')].map(l=>l.textContent).join(' | ')`);
  r.desborde = await ev(`document.documentElement.scrollWidth+' / '+document.documentElement.clientWidth`);
  r.errores = errores.length ? errores : 'ninguno';
  console.log(JSON.stringify(r, null, 1));
  ws.close(); chrome.kill(); setTimeout(() => { try { fs.rmSync(prof, { recursive: true, force: true }); } catch (e) { } process.exit(0); }, 600);
})();
