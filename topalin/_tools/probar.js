// Pruebas con clics reales (CDP): probador, «Pruébaselo», ficha, cesta, buscador y menú del móvil.
const { abre } = require('./cdp.js');
const URL_ = process.argv[2] || 'http://localhost:8490/demos/topalin/';
const ok = (c, t) => console.log((c ? 'OK   ' : 'FALLO') + ' ' + t);
(async () => {
  let b = await abre(URL_, 1440, 900);
  const capas = () => b.ev(`JSON.stringify({c:document.querySelector('.vs-cuerpo.on').getAttribute('src'),h:document.querySelector('.vs-cabeza').hidden?null:document.querySelector('.vs-cabeza').getAttribute('src'),p:document.querySelector('.vs-pies').hidden?null:document.querySelector('.vs-pies').getAttribute('src'),t:document.querySelector('.vs-pies').style.transform})`);
  await b.ir('#vistelo', 100);
  let c = JSON.parse(await capas()); ok(/nina-r-19222/.test(c.c) && /nina-c-19390/.test(c.h) && /nina-p-19470/.test(c.p), 'look inicial niña Domingo ' + JSON.stringify(c));
  await b.clic('.vs-quien [data-quien="nino"]'); await b.sleep(700);
  await b.clic('#vsLooks [data-look="1"]'); await b.sleep(900);
  c = JSON.parse(await capas()); ok(/nino-r-12247/.test(c.c) && /nino-c-6354/.test(c.h) && /nino-p-19472/.test(c.p), 'niño Navidad ' + JSON.stringify(c));
  await b.clic('.vs-zonas [data-z="cabeza"]'); await b.clic('.vs-prod[data-id="19399"]'); await b.sleep(800);
  c = JSON.parse(await capas()); ok(/nino-c-19399/.test(c.h), 'cambia la capota a la marino');
  await b.clic('.vs-zonas [data-z="abrigo"]'); await b.clic('.vs-prod[data-id="14786"]'); await b.sleep(800);
  c = JSON.parse(await capas()); ok(/nino-a-14786/.test(c.c), 'abrigo camel encima ' + c.t);
  await b.foto('t-vistelo-nino-1440.jpg');
  await b.clic('.vs-zonas [data-z="ropa"]'); await b.sleep(800);
  c = JSON.parse(await capas()); ok(/nino-r-12247/.test(c.c), 'en «Conjunto» se ve el conjunto debajo del abrigo');
  await b.clic('#vsTal [data-v]:last-child'); await b.sleep(300);
  await b.clic('#vsAdd'); await b.sleep(1200);
  ok(await b.ev(`document.getElementById('contador').textContent`) === '4', 'conjunto (4 prendas) a la cesta: ' + await b.ev(`document.getElementById('contador').textContent`));
  // «Pruébaselo» desde la tienda
  await b.clic('#panel-nina .card-probar[data-probar$=":19133"]'); await b.sleep(1300);
  c = JSON.parse(await capas()); ok(/nina-r-19133/.test(c.c), 'Pruébaselo del vestido Inma lo pone en la niña');
  await b.foto('t-vistelo-pruebaselo-1440.jpg');
  // ficha
  await b.clic('#panel-nina .card-img[data-ficha="19443"]'); await b.sleep(600);
  ok(await b.ev(`!document.getElementById('ficha').hidden && document.getElementById('fichaNom').textContent`) === 'Vestido Pekinés', 'abre la ficha');
  await b.foto('t-ficha-1440.jpg');
  await b.clic('#fiAdd'); await b.sleep(900);
  ok(await b.ev(`document.getElementById('contador').textContent`) === '5', 'añadir desde la ficha');
  await b.clic('#cerrarFicha'); await b.sleep(300);
  // cesta
  await b.clic('#abrirCesta'); await b.sleep(500);
  ok(await b.ev(`document.querySelectorAll('#cestaLista li').length`) === 5, 'la cesta tiene 5 líneas');
  await b.foto('t-cesta-1440.jpg');
  await b.clic('#cestaLista [data-mas="0"]'); await b.sleep(200);
  ok(await b.ev(`document.getElementById('contador').textContent`) === '6', 'sumar uno en la cesta');
  await b.ev(`document.activeElement.blur()`); await b.clic('#cerrarCesta'); await b.sleep(300);
  ok(await b.ev(`document.getElementById('cesta').hidden`) === true, 'cerrar la cesta');
  // buscador
  await b.ev(`scrollTo(0,0)`); await b.clic('#q'); await b.ev(`(()=>{const q=document.getElementById('q');q.value='merceditas';q.dispatchEvent(new Event('input'))})()`); await b.sleep(400);
  ok(+await b.ev(`document.querySelectorAll('#sugerencias li[role=option]').length`) >= 2, 'buscador «merceditas» ' + await b.ev(`document.querySelectorAll('#sugerencias li[role=option]').length`));
  await b.foto('t-buscar-1440.jpg');
  console.log('errores 1440:', b.errores.length ? b.errores : 'ninguno'); b.cerrar();

  b = await abre(URL_, 390, 844, 9375);
  await b.ev(`localStorage.clear()`);
  ok(await b.clic('#abrirMenu') && await b.ev(`!document.getElementById('menuMovil').hidden`), 'el botón de menú abre el menú'); await b.sleep(400);
  const encima = await b.ev(`(()=>{const a=[...document.querySelectorAll('#menuMovil a')].find(x=>x.textContent==='Flamenca');const r=a.getBoundingClientRect();const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return e===a||a.contains(e)})()`);
  ok(encima, 'menú del móvil visible y pulsable');
  await b.foto('t-menu-390.jpg');
  await b.clic('#menuMovil a[href="#flamenca"]'); await b.sleep(900);
  ok(await b.ev(`document.getElementById('menuMovil').hidden`) === true, 'el enlace cierra el menú y baja a Flamenca');
  await b.ir('#vistelo', 280); await b.sleep(400);
  await b.foto('t-vistelo-390.jpg');
  await b.clic('.vs-zonas [data-z="pies"]'); await b.clic('.vs-prod[data-id="14876"]'); await b.sleep(1200);
  const c2 = JSON.parse(await b.ev(`JSON.stringify({p:document.querySelector('.vs-pies').getAttribute('src'),top:Math.round(document.getElementById('vsMarco').getBoundingClientRect().top)})`));
  ok(/nina-p-14876/.test(c2.p) && c2.top > 0, 'móvil: merceditas rojas puestas y el bebé a la vista ' + JSON.stringify(c2));
  await b.foto('t-vistelo-390b.jpg');
  await b.clic('#vsAdd'); await b.sleep(1000); await b.clic('#abrirCesta'); await b.sleep(500);
  ok(+await b.ev(`document.querySelectorAll('#cestaLista li').length`) === 3, 'móvil: conjunto en la cesta');
  await b.foto('t-cesta-390.jpg');
  console.log('errores 390:', b.errores.length ? b.errores : 'ninguno'); b.cerrar();
  setTimeout(() => process.exit(0), 300);
})();
