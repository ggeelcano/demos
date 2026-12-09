// Prueba con clics reales del probador «de la cabeza a los pies» y de la cesta (portes y descuentos).
// Uso: node _tools/probar-equipo.js [ancho]
const { abre } = require('./cdp.js');
(async () => {
  const W = +(process.argv[2] || 1440), b = await abre('http://localhost:8489/demos/ropa-laboral-online/', W, W < 900 ? 844 : 900);
  const ok = (c, t) => console.log(c ? 'OK ' : 'MAL', t);
  const v = s => b.ev(s);
  await b.ev("localStorage.clear()");
  await b.ir('#probador', W < 900 ? 150 : 120);
  // estado inicial: equipo «Obra»
  ok(await v("document.querySelector('#eqCuenta').textContent") === '4 de 5 zonas', 'empieza con el equipo Obra (4 de 5 zonas)');
  ok((await v("document.querySelector('.eq-modelo img.on').getAttribute('src')")).includes('mo-polo-av'), 'el modelo lleva el polo de alta visibilidad');
  ok(await v("document.querySelector('#eqTotal').textContent") === '116,50 €', 'total 1 persona Obra = 15 + 25,70 + 19,95 + 49,95 + 5,90 portes = ' + await v("document.querySelector('#eqTotal').textContent"));
  // tocar la tarjeta «Piernas» → zona activa piernas y el modelo se pone el pantalón
  await b.clic('.eq-carta[data-z="piernas"]'); await b.sleep(900);
  ok(await v("document.querySelector('.eq-zonas .on').dataset.z") === 'piernas', 'tocar la tarjeta Piernas activa la zona');
  ok((await v("document.querySelector('.eq-modelo img.on').getAttribute('src')")).includes('mo-pantalon-av'), 'el modelo se pone el pantalón A. V.');
  await b.ir('#probador', W < 900 ? 150 : 120);
  // elegir bermudas
  await b.clic('.eq-prod[data-pid="202"]'); await b.sleep(1000);
  ok((await v("document.querySelector('.eq-carta[data-z=piernas] em').textContent")).startsWith('Bermudas lisas'), 'la tarjeta Piernas muestra las bermudas');
  ok((await v("document.querySelector('.eq-modelo img.on').getAttribute('src')")).includes('mo-pantalon-av'), 'con las bermudas el modelo sigue con el pantalón (no hay foto con bermudas)');
  await b.foto(`eq-bermuda-${W}.jpg`);
  // cara: pantalla facial
  await b.clic('.eq-pin[data-z="cara"]'); await b.sleep(500);
  await b.clic('.eq-prod[data-pid="392"]'); await b.sleep(1000);
  ok((await v("document.querySelector('.eq-modelo img.on').getAttribute('src')")).includes('mo-pantalla'), 'la pantalla facial sale puesta');
  ok(await v("document.querySelector('#eqCuenta').textContent") === '5 de 5 zonas', '5 de 5 zonas');
  // color: cambiar el color de la pantalla
  await b.clic('.eq-d-col button[data-c="Verde"]');
  ok((await v("document.querySelector('.eq-carta[data-z=cara] em').textContent")).includes('Verde'), 'cambiar color se ve en la tarjeta');
  // quitar tocando otra vez
  await b.clic('.eq-prod[data-pid="392"]'); await b.sleep(900);
  ok(await v("document.querySelector('#eqCuenta').textContent") === '4 de 5 zonas', 'tocar otra vez la quita');
  ok(!(await v("document.querySelector('.eq-modelo img.on').getAttribute('src')")).includes('mo-pantalla'), 'y el modelo se la quita');
  // 12 personas → descuento del 5 % (más de 500 €)
  await b.ev("(()=>{const i=document.querySelector('#eqN');i.value='12';i.dispatchEvent(new Event('change'))})()"); await b.sleep(300);
  const extra = await v("document.querySelector('#eqExtra').textContent"), tot = await v("document.querySelector('#eqTotal').textContent");
  ok(/Descuento 10 %/.test(extra) && /Portes gratis/.test(extra), '12 personas: ' + extra + ' → ' + tot);
  ok(/10 % de descuento/.test(await v("document.querySelector('#eqFalta').textContent")), 'la barra lo dice: ' + await v("document.querySelector('#eqFalta').textContent"));
  await b.ir('#probador', W < 900 ? 900 : 380); await b.foto(`eq-12p-${W}.jpg`);
  // equipo tipo «Cocina»
  await b.clic('.eq-tipos button[data-tipo="3"]'); await b.sleep(1000);
  ok((await v("document.querySelector('.eq-modelo img.on').getAttribute('src')")).includes('mo-cocina'), 'equipo Cocina: el modelo con chaqueta de cocinero');
  ok(await v("document.querySelector('#eqCuenta').textContent") === '3 de 5 zonas', 'Cocina = 3 zonas');
  await b.ir('#probador', W < 900 ? 150 : 120); await b.foto(`eq-cocina-${W}.jpg`);
  // añadir a la cesta
  await b.clic('#eqAdd'); await b.sleep(1500);
  ok(await v("document.querySelector('#cuenta').textContent") === '36', 'cesta: 3 prendas × 12 = 36 uds. (' + await v("document.querySelector('#cuenta').textContent") + ')');
  await b.clic('#abrirCesta'); await b.sleep(700);
  const c = await v("[...document.querySelectorAll('.c-tot p')].map(p=>p.textContent.replace(/\\s+/g,' ').trim()).join(' | ')");
  console.log('    cesta:', c);
  ok(/Descuento 10 %/.test(c) || /Descuento 5 %/.test(c), 'la cesta aplica el descuento por volumen');
  await b.foto(`eq-cesta-${W}.jpg`);
  console.log('errores JS:', b.errores.length ? b.errores : 'ninguno');
  b.cerrar(); setTimeout(() => process.exit(0), 300);
})();
