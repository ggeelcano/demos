// Espera a que GitHub Pages sirva la versión que hay en local y comprueba que las piezas principales responden. No cuenta como visita
import fs from 'node:fs';
const B = 'https://ggeelcano.github.io/demos/biorki/', R = 'C:/Users/josug/workspace/demos/biorki/', v = fs.readFileSync(R + 'index.html', 'utf8').match(/\?v=(\d+)/)[1], t0 = Date.now(); let ok = false;
while (Date.now() - t0 < 100000) { const r = await fetch(B + '?c=' + Date.now()).catch(() => null), h = r?.ok ? await r.text() : ''; if (h.includes('?v=' + v)) { ok = true; console.log('publicada la v' + v, 'a los', Math.round((Date.now() - t0) / 1000), 's |', h.includes('gg-visitas') ? 'con rastreador' : 'SIN RASTREADOR', '|', h.includes('Propuesta de G&amp;G Elcano para Biorki') ? 'con aviso' : 'SIN AVISO'); break; } await new Promise(s => setTimeout(s, 6000)); }
if (!ok) { console.log('todavía no, tras 100 s'); process.exit(0); }
const l = ['tienda.html', 'producto.html', 'cesta.html', 'pago.html', 'info.html', 'app.js', 'datos.js', 'js/portada.js', 'js/envase3d.js', 'js/vendor/three.module.min.js', 'img/og.jpg', 'img/logo.png', 'img/regalo.webp', 'fuentes/jost.woff2', 'fichas/25749.json', 'img/r/10965.webp'];
const e = await Promise.all(l.map(async f => [f, (await fetch(B + f)).status])); console.log(e.every(x => x[1] === 200) ? l.length + ' piezas, todas 200' : 'FALLAN ' + JSON.stringify(e.filter(x => x[1] !== 200)));
console.log('no publicado:', (await Promise.all(['lab.html', '_src/hacer.sh', '_capturas/con-aviso.jpg'].map(async f => f + ' ' + (await fetch(B + f)).status))).join(' | '));
