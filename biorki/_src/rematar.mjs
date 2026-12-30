// Después de build.mjs: lo que el motor común no trae. Con --publicar mete el rastreador (solo con el visto bueno de Josu).
import fs from 'node:fs';
import { createRequire } from 'node:module';
const sharp = createRequire(import.meta.url)('C:/Users/josug/workspace/node_modules/sharp');
const R = 'C:/Users/josug/workspace/demos/biorki/', SL = 'biorki';
let a = fs.readFileSync(R + 'app.js', 'utf8');
const cambia = (de, por, veces = 1) => { const n = a.split(de).length - 1; if (n !== veces) throw new Error(`«${de.slice(0, 70)}» sale ${n} veces y no ${veces}`); a = a.split(de).join(por); };
// arreglos ya probados en Universo Zurdo: foco de los paneles, buscador sin plurales, cesta que lleva al pago…
const UZ = fs.readFileSync(R + '../universo-zurdo/_src/rematar.mjs', 'utf8');
for (const clave of ["cambia('  const SEC = {", "cambia('const cerrarTodo", "cambia('window.__abrirPanel", 'cambia("filter(Boolean);', 'cambia("z = txt[i', 'cambia("${c.pa ? esc(rutaCat', "cambia('guardar(c); abrirMini();", "cambia('cont.innerHTML = htmlLineas(c, true);", "cambia('<div class=\"lineas\">", "cambia(\"$('.f-pagar')", "cambia(\"${mini ? ''", "cambia(\"const p = porSlug", "cambia('<div class=\"cont vacio\"><p>Página", "cambia('<a href=\"tienda.html\">← ", "cambia('  cabecera();"]) {
  const i = UZ.indexOf(clave); if (i < 0) throw new Error('falta en UZ: ' + clave);
  let fin = UZ.indexOf('\ncambia(', i);
  for (const t of ['\n//', '\nfs.write']) { const f = UZ.indexOf(t, i); if (f > 0 && (fin < 0 || f < fin)) fin = f; }
  new Function('cambia', UZ.slice(i, fin))(cambia);
}
cambia(' · ${T.nombre}`', ' | ${T.nombre}`', 3);
cambia('        ${htmlPrecio(p)}\n        ${boton}\n      </div></article>`;', '        ${window.__tarjExtra(p)}\n        ${htmlPrecio(p)}\n        ${boton}\n      </div></article>`;');
// el precio de antes, detrás del de ahora
cambia("const tach = r > min ? `<del>${eur(r)}</del>` : '';", "const tach = r > min ? ` <del><span class=\"vh\">Antes </span>${eur(r)}</del>` : '';");
cambia('`<p class="precio">${tach}${desde}${eur(min)}${iva}</p>`', '`<p class="precio">${desde}${eur(min)}${tach}${iva}</p>`');
cambia("${normal > precio ? `<del>${eur(normal)}</del>` : ''}${eur(precio)}${iva}</p>`;", "${eur(precio)}${normal > precio ? ` <del><span class=\"vh\">Antes </span>${eur(normal)}</del>` : ''}${iva}</p>`;");
// la cesta suma el envío a la Península y enseña el tamaño
cambia('<div class="fila"><span>Envío</span>', '<div class="fila"><span>Envío a la Península</span>');
cambia('<div class="fila total"><span>Total</span><span>${eur(st)}</span></div>', '<div class="fila total"><span>Total</span><span>${eur(st + (gratis ? 0 : T.envioCoste))}</span></div>');
cambia("opcion: v && variaciones(p).length > 1 ? v.a : ''", "opcion: v && variaciones(p).length > 1 ? v.a : p.tam || ''");
// si en su web no hay descripción, el apartado no sale
cambia("cuerpo.innerHTML = j.d || `<p>${esc(p.cd || '')}</p>`;", "if (!j.d) { $('.f-desc').hidden = true; return; } cuerpo.innerHTML = j.d;");
cambia('if (cuerpo.scrollHeight > 760)', 'if (cuerpo.scrollHeight > 1000)');
cambia('<div class="chips"></div><div class="rejilla">', '<div class="chips"></div><h2 class="vh">Productos</h2><div class="rejilla">');
// filtros por piel, por lo que trata y por cabello; el título dice lo que se está viendo
cambia("m: qs.getAll('m'), o:", "m: qs.getAll('m'), x: qs.getAll('x'), o:");
cambia('const titulo = est.q ?', 'const tit = () => est.q ?');
cambia("est.f === 'oferta' ? 'Ofertas' : esc(T.textoTienda || 'Tienda');", "est.f === 'oferta' ? 'Ofertas' : est.m.length === 1 ? esc(est.m[0]) : est.x.length ? esc(est.x.map(k => window.__BK.PIEL.includes(k) ? 'Piel ' + k.toLowerCase() : k).join(', ')) : esc(T.textoTienda || 'Tienda'), titulo = tit();");
cambia('(!est.q && !est.f ? familias() : [])', '(!est.q && !est.f && !est.m.length && !est.x.length ? familias() : [])');
cambia("est.m.forEach(m => u.append('m', m));", "est.m.forEach(m => u.append('m', m)); est.x.forEach(x => u.append('x', x));");
cambia("(!est.d || p.st !== 'ago'));", "(!est.d || p.st !== 'ago') && window.__casa(p, est.x));\n      $('.cat-cab h1').innerHTML = tit();");
cambia('      if (est.d) ch.push(', "      est.x.forEach(x => ch.push(`<button class=\"chip\" type=\"button\" data-quitar=\"x\" data-v=\"${esc(x)}\">${esc(x)} ✕</button>`));\n      if (est.d) ch.push(");
cambia('        ${marcas.length > 1 ?', '        ${window.__necesita(b, l, est.x)}\n        ${marcas.length > 1 ?');
cambia("      est.n = 24; pintar();\n    });\n    $('.chips')", "      if (f === 'x') est.x = $$('input[data-f=x]:checked', filtros).map(i => i.value);\n      const cual = e.target.value, sc = $('.marcas', filtros)?.scrollTop, sp = filtros.scrollTop; est.n = 24; pintar(); if ($('.marcas', filtros)) $('.marcas', filtros).scrollTop = sc; filtros.scrollTop = sp; $$('input', filtros).find(i => i.dataset.f === f && i.value === cual)?.focus({ preventScroll: true });\n    });\n    $('.chips')");
cambia("      if (k === 'd') est.d = false;", "      if (k === 'x') est.x = est.x.filter(m => m !== b.dataset.v);\n      if (k === 'd') est.d = false;");
cambia("<a href=\"tienda.html\"${!est.c ? ' aria-current=\"true\"' : ''}><span>Todos los productos</span><small>${P.length}</small></a></li></ul>", "<a href=\"tienda.html\"${!est.c && est.f !== 'oferta' ? ' aria-current=\"true\"' : ''}><span>Todos los productos</span><small>${P.length}</small></a></li><li><a href=\"tienda.html?f=oferta\"${est.f === 'oferta' ? ' aria-current=\"true\"' : ''}><span>Ofertas</span><small>${P.filter(p => descuento(p) > 0).length}</small></a></li></ul>");
const puntos = [...a.replace(/\/\/[^\n]*/g, '').matchAll(/.{30} · .{30}/g)].map(m => m[0]); if (puntos.length) console.log('quedan puntitos en', puntos);
fs.writeFileSync(R + 'app.js', a);

const REC = JSON.parse(fs.readFileSync(R + '_src/recortes.json', 'utf8'));
fs.writeFileSync(R + 'datos.js', fs.readFileSync(R + 'datos.js', 'utf8').replace(/bajado el [\d\w-]+/, 'bajado el 28-dic-2026').replace(/ · /g, ', ') + `window.REC=${JSON.stringify(REC)};\n`);
await sharp(R + '_src/raw/logo-cuadrado.jpg').resize(64, 64).png().toFile(R + 'img/icono.png');

const v = Math.round(Math.max(...['js/secciones.js', 'js/portada.js', 'js/envase3d.js', 'js/envases.js', 'marca.css', 'app.js', 'datos.js', 'tienda.js'].map(f => fs.statSync(R + f).mtimeMs)) / 1000);
const RASTRO = process.argv.includes('--publicar') ? `\n<script async src="https://gg-visitas.josugarciandia.workers.dev/v.js" data-demo="${SL}"></script>` : '';
const version = (f, r, n) => fs.writeFileSync(R + f, fs.readFileSync(R + f, 'utf8').replace(r, `${n}?v=${v}'`));
version('js/portada.js', /envase3d\.js(\?v=\d+)?'/g, 'envase3d.js'); version('js/envase3d.js', /envases\.js(\?v=\d+)?'/g, 'envases.js');
const ps = {};
for (const f of ['index', 'tienda', 'producto', 'cesta', 'info']) {
  const pre = f === 'index' ? `<link rel="modulepreload" href="js/vendor/three.module.min.js"><link rel="modulepreload" href="js/envase3d.js?v=${v}"><link rel="preload" as="image" href="img/3d/verde.webp"><link rel="preload" as="image" href="img/3d/et-verde.webp">\n` : '';
  ps[f] = fs.readFileSync(R + f + '.html', 'utf8').replace(/\?v=\d+/g, '?v=' + v)
    .replace('</head>', `<link rel="preload" as="font" type="font/woff2" href="fuentes/jost.woff2" crossorigin>\n${pre}<meta name="robots" content="noindex">${RASTRO}\n</head>`)
    .replace(/<title>([^<]*) · Biorki/, '<title>$1 | Biorki').replace('<script src="app.js', `<script src="js/secciones.js?v=${v}"></script>\n<script src="app.js`)
    .replace('</body>', `<script src="js/portada.js?v=${v}"></script>\n</body>`);
  fs.writeFileSync(R + f + '.html', ps[f]);
}
fs.writeFileSync(R + 'pago.html', ps.cesta.replace('data-pag="cesta"', 'data-pag="pago"').replace(/<title>[^<]*/, '<title>Datos y pago | Biorki'));
console.log('rematada, v' + v + (RASTRO ? ', con rastreador' : ', sin rastreador (local)'));
