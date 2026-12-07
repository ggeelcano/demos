// v2: prueba de uso real (generador, cesta, ficha, pasarela, trabajos) y capturas de cada estado.
// Uso: node _tools/v2-probar.js [ancho]   (por defecto 390)
const { spawn } = require('child_process'); const fs = require('fs'), path = require('path');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe', PORT = 9362;
const URL_ = process.env.URL || 'http://localhost:8486/demos/ms-diseno-textil/v2/';
const W = +(process.argv[2] || 390), H = W < 900 ? 844 : 900;
const OUT = path.join(__dirname, '..', '_capturas', 'v2');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--mute-audio', '--hide-scrollbars', `--remote-debugging-port=${PORT}`, `--user-data-dir=${path.join(__dirname, '_prof7')}`, 'about:blank'], { stdio: 'ignore' });
  let info; for (let i = 0; i < 80 && !info; i++) { await sleep(250); try { info = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find(t => t.type === 'page'); } catch (e) { } }
  const ws = new WebSocket(info.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
  let id = 0; const pend = new Map(); const errores = [];
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } if (m.method === 'Runtime.exceptionThrown') errores.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); };
  const send = (method, params = {}) => new Promise(res => { const i = ++id; pend.set(i, m => res(m.result || m)); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async e => { const r = await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); return r.exceptionDetails ? 'EXC ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text) : r.result?.value; };
  const foto = async n => { const c = await send('Page.captureScreenshot', { format: 'jpeg', quality: 78 }); fs.writeFileSync(path.join(OUT, `${n}-${W}.jpg`), Buffer.from(c.data, 'base64')); };
  const ir = async (sel, extra = 0) => { await ev(`(()=>{const e=document.querySelector('${sel}');scrollTo(0,e.getBoundingClientRect().top+scrollY-document.querySelector('.header').offsetHeight+${extra})})()`); await sleep(700); };
  // arrastre real con eventos de ratón (CDP)
  const arrastrar = async (sel, dx, dy) => {
    const r = await ev(`(()=>{const b=document.querySelector('${sel}').getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2}})()`);
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: r.x, y: r.y, button: 'left', clickCount: 1 });
    for (let k = 1; k <= 8; k++) await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: r.x + dx * k / 8, y: r.y + dy * k / 8, button: 'left', buttons: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: r.x + dx, y: r.y + dy, button: 'left', clickCount: 1 });
  };
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 900 });
  await send('Page.navigate', { url: URL_ + '?p=' + Date.now() }); await sleep(2500);
  await ev(`localStorage.clear()`); await send('Page.reload'); await sleep(2500);
  const r = {};
  const lineas = `[...document.querySelectorAll('#resLineas li')].map(l=>l.innerText.replace(/\\n/g,' ')).join(' | ')+' => '+document.querySelector('#resTotal').textContent`;

  // 1) generador: logo delante
  await ir('#disena');
  r.inicio = await ev(lineas + `+' · añadir desactivado='+document.querySelector('#addCfg').disabled`);
  await ev(`document.querySelector('#probarLogo').click()`); await sleep(700);
  r.logoDelante = await ev(lineas + `+' · capas delante='+document.querySelectorAll('.cara-f .capa').length+' · '+document.querySelector('#medida').textContent`);
  await ir('#stage', 0);
  await arrastrar('.cara-f .capa', 0, 40); await sleep(300);
  r.trasArrastrar = await ev(`document.querySelector('.cara-f .capa').style.top`);
  await foto('g1-logo');
  // 2) color rojo y texto detrás
  await ev(`document.querySelector('.swatches [data-color="Rojo"]').click()`);
  await ev(`document.querySelector('.seg [data-ver="b"]').click()`); await sleep(1200);
  await ev(`document.querySelector('#addTexto').click()`); await sleep(300);
  await ev(`(()=>{const t=document.querySelector('#txtValor');t.value='MARTA 10';t.dispatchEvent(new Event('input'))})()`); await sleep(300);
  r.textoDetras = await ev(lineas + `+' · '+document.querySelector('#ladosInfo').textContent`);
  await ir('#stage', 0); await foto('g2-detras');
  // texto más grande → debería pasar a la tarifa de 25×30
  await ev(`(()=>{const s=document.querySelector('#rTam');s.value=95;s.dispatchEvent(new Event('input'))})()`); await sleep(300);
  r.textoGrande = await ev(lineas);
  await ev(`(()=>{const s=document.querySelector('#rTam');s.value=45;s.dispatchEvent(new Event('input'))})()`); await sleep(200);
  r.waCfg = await ev(`decodeURIComponent(document.querySelector('#waCfg').href.split('text=')[1])`);
  // 3) añadir a la cesta
  await ev(`document.querySelector('[data-talla="L"]').click()`);
  await ev(`(()=>{document.querySelector('[data-cant="cfg"] [data-d="1"]').click()})()`);
  r.antesDeAnadir = await ev(lineas);
  await ev(`document.querySelector('#addCfg').click()`); await sleep(1300);
  r.cuenta = await ev(`document.querySelector('#cuenta').textContent+' visible='+!document.querySelector('#cuenta').hidden+' · toast='+document.querySelector('#toast').innerText.replace(/\\n/g,' ')`);
  // 4) ficha de la camiseta laboral
  await ir('#tienda');
  await ev(`document.querySelector('.card-cta[data-ficha="cam-refl"]').click()`); await sleep(600);
  await foto('f1-ficha');
  await ev(`document.querySelector('#ficha .sw[data-c="amarillo"]').click()`);
  await ev(`document.querySelector('#ficha [data-talla="XL"]').click()`);
  await ev(`(()=>{const r=document.querySelector('#ficha input[value="ambas"]');r.checked=true;r.dispatchEvent(new Event('change'))})()`);
  await ev(`(()=>{const s=document.querySelector('#fSupl');s.value='25x30';s.dispatchEvent(new Event('change'))})()`);
  r.ficha = await ev(`document.querySelector('#fPrecio').textContent.trim()+' · total '+document.querySelector('#fTotal').textContent+' · foto '+document.querySelector('.ficha-main img').getAttribute('src')`);
  await ev(`(()=>{const s=document.querySelector('#fSupl');s.value='mayor';s.dispatchEvent(new Event('change'))})()`);
  r.fichaMayor = await ev(`document.querySelector('#fTotal').textContent+' · añadir desactivado='+document.querySelector('#fAdd').disabled`);
  await ev(`(()=>{const s=document.querySelector('#fSupl');s.value='25x30';s.dispatchEvent(new Event('change'))})()`);
  await foto('f2-ficha-opciones');
  await ev(`document.querySelector('#fAdd').click()`); await sleep(1300);
  r.fichaCerrada = await ev(`document.querySelector('#ficha').hidden+' · cuenta '+document.querySelector('#cuenta').textContent`);
  // 5) cesta
  await ev(`document.querySelector('#abrirCesta').click()`); await sleep(600);
  r.cesta = await ev(`[...document.querySelectorAll('.c-item')].map(i=>i.innerText.replace(/\\n+/g,' / ')).join(' || ')+' ## '+document.querySelector('.c-tot').innerText.replace(/\\n+/g,' / ')`);
  await foto('c1-cesta');
  await ev(`(()=>{const i=document.querySelector('#cpIn');i.value='08191';i.dispatchEvent(new Event('change'))})()`); await sleep(300);
  r.cestaRubi = await ev(`document.querySelector('.c-tot').innerText.replace(/\\n+/g,' / ')`);
  await ev(`document.querySelector('#pagar').click()`);
  r.pagar = await ev(`!document.querySelector('#avisoPago').hidden`);
  r.waPedido = await ev(`decodeURIComponent([...document.querySelectorAll('#cestaPie a')].pop().href.split('text=')[1])`);
  await ev(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))`); await sleep(300);
  r.cestaCerrada = await ev(`document.querySelector('#cesta').hidden+' · overflow='+document.body.style.overflow`);
  // 6) pasarela: el + de la tarjeta de delante
  await ir('#pasarela'); await sleep(1200);
  await ev(`document.querySelector('.look3.front .look3-cara.cf .pin').click()`); await sleep(500);
  r.pop = await ev(`document.querySelector('#pop').hidden ? 'oculto' : document.querySelector('#pop').innerText.replace(/\\n+/g,' / ')`);
  await foto('p1-pin');
  await ev(`document.querySelector('#pasNext').click()`); await sleep(1300);
  await ev(`document.querySelector('#pasNext').click()`); await sleep(1300);
  await ev(`document.querySelector('#pasNext').click()`); await sleep(1300);
  r.pasarelaFrente = await ev(`document.querySelector('#pasTitulo').textContent+' · espalda visible='+!document.querySelector('#pasGirar').hidden`);
  await ev(`document.querySelector('#pasGirar').click()`); await sleep(1200);
  r.girada = await ev(`document.querySelector('.look3.front').classList.contains('girada')+' · '+document.querySelector('#pasGirar').innerText`);
  await foto('p2-espalda');
  // 7) trabajos: filtro y visor
  await ir('#trabajos');
  await ev(`document.querySelector('.chip[data-cat="Regalos"]').click()`); await sleep(300);
  r.filtroRegalos = await ev(`[...document.querySelectorAll('.trab-item')].filter(i=>!i.hidden).map(i=>i.querySelector('strong').textContent).join(' | ')`);
  await ev(`document.querySelector('.chip[data-cat="Todos"]').click()`);
  await ev(`document.querySelector('[data-trab="0"]').click()`); await sleep(700);
  await ev(`document.querySelector('.vis-nav.next').click()`); await sleep(500);
  r.visor = await ev(`document.querySelector('.vis-cont').textContent+' · '+document.querySelector('#visorTitulo').textContent+' · foco en '+document.activeElement.className`);
  await foto('t1-visor');
  await ev(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))`); await sleep(300);
  r.visorCerrado = await ev(`document.querySelector('#visor').hidden`);
  r.errores = errores.length ? errores : 'ninguno';
  console.log(JSON.stringify(r, null, 1));
  ws.close(); chrome.kill(); setTimeout(() => process.exit(0), 400);
})();
