// Prueba con clics de verdad (ratón por CDP): menú del móvil, ficha con logo DTF, generador, perchero, probador,
// órbita y cesta (envío gratis desde 65 €, 4,99 € por debajo, fuera de la península, recogida en tienda).
// Uso: node _tools/probar.js [ancho]
const { spawn } = require('child_process'); const fs = require('fs'), path = require('path');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe', PORT = 9381 + Math.floor(Math.random() * 5);
const URL_ = process.env.URL || 'http://localhost:8487/demos/universal-partner/';
const W = +(process.argv[2] || 390), H = W < 900 ? 844 : 860;
const OUT = path.join(__dirname, '..', '_capturas');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const prof = 'C:/Users/josug/AppData/Local/Temp/claude/3e98ad74683dc622/abd4db65-7f9f-47c9-af59-1fafe2e1390b/scratchpad/prof-probar-' + PORT;
  const chrome = spawn(CHROME, ['--headless=new', '--mute-audio', '--hide-scrollbars', `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`, 'about:blank'], { stdio: 'ignore' });
  let info; for (let i = 0; i < 120 && !info; i++) { await sleep(250); try { info = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find(t => t.type === 'page'); } catch (e) { } }
  const ws = new WebSocket(info.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
  let id = 0; const pend = new Map(); const errores = [];
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } if (m.method === 'Runtime.exceptionThrown') errores.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); };
  const send = (method, params = {}) => new Promise(res => { const i = ++id; pend.set(i, m => res(m.result || m)); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async e => { const r = await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); return r.exceptionDetails ? 'EXC ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text) : r.result?.value; };
  const foto = async n => { const c = await send('Page.captureScreenshot', { format: 'jpeg', quality: 80 }); fs.writeFileSync(path.join(OUT, `p-${n}-${W}.jpg`), Buffer.from(c.data, 'base64')); };
  const centro = sel => ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`);
  const encima = sel => ev(`(()=>{const a=document.querySelector(${JSON.stringify(sel)});if(!a)return 'no existe';const b=a.getBoundingClientRect(),t=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);return t===a||a.contains(t)?'ok':'TAPADO por '+t.tagName+'.'+t.className})()`);
  const clic = async sel => { const p = await centro(sel); if (!p) return 'NO EXISTE ' + sel; await sleep(250); const q = await ev(`(()=>{const r=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`); const tap = await encima(sel); await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: q.x, y: q.y, button: 'left', clickCount: 1 }); await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: q.x, y: q.y, button: 'left', clickCount: 1 }); return tap; };
  const escribir = async (sel, txt) => { await ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});e.focus();e.select&&e.select()})()`); await send('Input.insertText', { text: txt }); };
  const cuenta = () => ev(`document.querySelector('#cuenta').hidden?0:+document.querySelector('#cuenta').textContent`);
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 900 });
  await send('Page.navigate', { url: URL_ + '?p=' + Date.now() }); await sleep(2500);
  await ev('localStorage.clear()'); await send('Page.reload'); await sleep(3000);
  const r = {};
  // ---------- menú ----------
  if (W < 900) {
    r.menuAbrir = await clic('#abrirMenu'); await sleep(600);
    r.menuEnlace = await encima('#menu a[data-go="hos"]');
    r.menuClic = await clic('#menu a[data-go="hos"]'); await sleep(1500);
    r.menuResultado = await ev(`'menú abierto='+document.querySelector('#menu').classList.contains('open')+' · pestaña activa: '+document.querySelector('.tabs .on').textContent+' · tarjetas visibles: '+[...document.querySelectorAll('#rail .card')].filter(c=>!c.hidden).length`);
  } else {
    r.menuClic = await clic('.menu a[data-go="cal"]'); await sleep(1200);
    r.menuResultado = await ev(`'pestaña activa: '+document.querySelector('.tabs .on').textContent+' · tarjetas visibles: '+[...document.querySelectorAll('#rail .card')].filter(c=>!c.hidden).length`);
  }
  // ---------- buscador ----------
  await escribir('#q', 'chaquetas de cocina'); await sleep(500);
  r.buscar = await ev(`document.querySelector('#searchInfo').textContent+' → '+[...document.querySelectorAll('#rail .card')].filter(c=>!c.hidden).map(c=>c.querySelector('h3').textContent).join(', ')`);
  await escribir('#q', ''); await ev(`document.querySelector('#q').dispatchEvent(new Event('input'))`);
  // ---------- ficha con logo DTF ----------
  await ev(`document.querySelector('.tabs [data-tab="hos"]').click()`); await sleep(300);
  r.fichaAbrir = await clic('#rail .card:not([hidden]) .card-cta[data-ficha="6750"]'); await sleep(700);
  r.fichaTitulo = await ev(`document.querySelector('#fichaTitulo')?.textContent+' · tallas: '+[...document.querySelectorAll('#fichaIn .tallas button')].map(b=>b.textContent).join(' ')`);
  r.fichaLogo = await clic('#fichaIn input[name=pers][value=dtf]'); await sleep(300);
  await escribir('#fichaIn .cant input', '25'); await ev(`document.querySelector('#fichaIn .cant input').dispatchEvent(new Event('change'))`); await sleep(300);
  r.fichaPrecio = await ev(`document.querySelector('#fPrecio').textContent.trim()+' · '+document.querySelector('#fLogoP').textContent+' · total '+document.querySelector('#fTotal').textContent`);
  await foto('ficha');
  r.fichaAnadir = await clic('#fAdd'); await sleep(1300);
  r.cuentaTrasFicha = await cuenta();
  // ---------- generador ----------
  r.genLogo = await clic('#probarLogo'); await sleep(900);
  r.genCant = await clic('.cant-rapida [data-n="50"]'); await sleep(400);
  r.genPrecio = await ev(`[...document.querySelectorAll('#resLineas li')].map(l=>l.textContent).join(' | ')+' · '+document.querySelector('#resUnidad').textContent+' · total '+document.querySelector('#resTotal').textContent+' · '+document.querySelector('#resTramo').textContent`);
  await foto('generador');
  r.genAnadir = await clic('#addCfg'); await sleep(1500);
  r.cuentaTrasGen = await cuenta();
  // ---------- perchero ----------
  await ev('scrollTo(0,0)'); await sleep(300);
  r.pcSiguiente = await clic('.pc-next'); await sleep(700);
  r.pcTitulo = await ev(`document.querySelector('.pc-titulo').textContent+' · '+document.querySelector('.pc-precio').textContent`);
  r.pcVer = await clic('.pc-ver'); await sleep(700);
  r.pcTallas = await ev(`[...document.querySelectorAll('.pc-tallas button')].map(b=>b.textContent).join(' ')`);
  r.pcAnadir = await clic('.pc-add'); await sleep(1300);
  r.cuentaTrasPerchero = await cuenta();
  await foto('perchero');
  // ---------- probador ----------
  r.srTab = await clic('.sr-tabs [data-cat="Industria"]'); await sleep(1200);
  r.srBarra = await ev(`document.querySelector('.sr-b-nombre').textContent+' · '+document.querySelector('.sr-b-sub').textContent+' · '+document.querySelector('.sr-b-precio').textContent+' · modelo: '+document.querySelector('.sr-modelo img.on').getAttribute('src')`);
  r.srAnadir = await clic('.sr-add'); await sleep(1300);
  r.cuentaTrasProbador = await cuenta();
  await foto('probador');
  // ---------- pasarela ----------
  r.rwPin = await clic('.rw-modelo.delante .rw-pin'); await sleep(900);
  r.rwPanel = await ev(`(document.querySelector('#rwPanel').hidden?'(panel móvil) ':'')+[...document.querySelectorAll('${W < 760 ? '#rwPiezasM' : '#rwPanel'} .rw-pieza strong')].map(x=>x.textContent).join(', ')+' · '+(document.querySelector('${W < 760 ? '#rwPiezasM' : '#rwPanel'} .rw-todo')||{}).href?.slice(0,60)`);
  await foto('pasarela');
  // ---------- órbita ----------
  r.obVer = await clic('.ob-ver'); await sleep(900);
  r.obTallas = await ev(`[...document.querySelectorAll('.ob-tallas button')].map(b=>b.textContent).join(' ')`);
  r.obTalla = await clic('.ob-tallas button:nth-child(4)'); await sleep(300);
  r.obAnadir = await clic('.ob-add'); await sleep(1300);
  r.cuentaTrasOrbita = await cuenta();
  await foto('orbita');
  // ---------- cesta ----------
  r.cestaAbrir = await clic('#abrirCesta'); await sleep(800);
  r.cesta = await ev(`[...document.querySelectorAll('.c-item')].map(i=>i.querySelector('h3').textContent+' ['+i.querySelector('.c-det').textContent+'] '+i.querySelector('input').value+' uds '+i.querySelector('.c-precio').textContent).join(' || ')`);
  r.cestaTotales = await ev(`'sub '+document.querySelector('#cSub').textContent+' · envío '+document.querySelector('#cEnv').textContent+' · total '+document.querySelector('#cTot').textContent+' · '+document.querySelector('#cGratis span').textContent`);
  await foto('cesta');
  // dejar solo un gorro sanitario (7,20 €) para probar el envío por debajo de 65 €
  await ev(`window.MSTienda.anadir('4718')`); await sleep(1200); await clic('#abrirCesta'); await sleep(600);
  for (let k = 0; k < 8; k++) { const n = await ev(`document.querySelectorAll('.c-item').length`); if (n <= 1) break; await clic('.c-item:first-child .c-quitar'); await sleep(400); }
  r.cestaPequena = await ev(`[...document.querySelectorAll('.c-item h3')].map(h=>h.textContent).join(',')+' · sub '+document.querySelector('#cSub').textContent+' · envío '+document.querySelector('#cEnv').textContent+' · '+document.querySelector('#cGratis span').textContent`);
  await escribir('#cpIn', '07001'); await ev(`document.querySelector('#cpIn').dispatchEvent(new Event('input'))`); await sleep(300);
  r.cestaBaleares = await ev(`'envío '+document.querySelector('#cEnv').textContent+' · nota: '+document.querySelector('#cpNota').textContent+' · pagar desactivado='+document.querySelector('#pagar').disabled`);
  r.cestaRecoger = await clic('.c-entrega input[value=tienda]'); await sleep(300);
  r.cestaTienda = await ev(`'envío '+document.querySelector('#cEnv').textContent+' · total '+document.querySelector('#cTot').textContent+' · nota: '+document.querySelector('#cpNota').textContent+' · pagar desactivado='+document.querySelector('#pagar').disabled`);
  r.whatsapp = await ev(`decodeURIComponent(document.querySelector('#cWa').href.split('text=')[1]).slice(0,400)`);
  await foto('cesta2');
  for (const [k, v] of Object.entries(r)) console.log(k.padEnd(20), v);
  console.log('ERRORES JS:', errores.length ? errores : 'ninguno');
  ws.close(); chrome.kill(); setTimeout(() => process.exit(0), 400);
})();
