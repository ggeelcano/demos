// Lote del 28-dic, 19:00: arreglos tras las primeras pruebas. Cada texto tiene que salir una sola vez.
const fs = require('fs');
const L = {
  'estilos.css': [
    ['.ficha{grid-template-columns:minmax(0,1fr);gap:20px}.btn-filtrar', '.ficha{grid-template-columns:minmax(0,1fr);gap:20px}.catalogo{grid-template-columns:minmax(0,1fr);gap:0}.cesta-pag{grid-template-columns:minmax(0,1fr)}.btn-filtrar'],
    ['.f-desc .leer-mas{grid-column:2;justify-self:start}', '.f-desc .leer-mas{grid-column:2;justify-self:start}.f-desc[hidden]{display:none}'],
    ['.ico-cesta .num{background:var(--verde-t)}', '.ico-cesta .num{background:var(--verde-t);font-size:13px;font-weight:500;min-width:21px;height:21px;border-radius:11px}'],
    ['.linea .l-n{font-size:17px;font-weight:500}', '.linea{grid-template-columns:76px minmax(0,1fr) auto}.linea .l-n{font-size:17px;font-weight:500;padding:2px 0}.linea .l-acc{flex-wrap:wrap;gap:4px 14px}'],
  ],
  '../js/secciones.js': [
    ["m: 22, no: /pack|muselina|jab[oó]n de|saho|exfoliante|peeling|mascarilla/i }", "m: 22, no: /pack|muselina|jab[oó]n de|saho|exfoliante|peeling|mascarilla|savias de oro (rosas|espliego)/i }"],
    ["c: 'cara-serum', m: 34 }", "c: 'cara-serum', m: 34, no: /savias de oro/i }"],
    ['no: /color|aceite|after|b[aá]lsamo|micronizado|mascarilla/i', 'no: /color|aceite|after|b[aá]lsamo|micronizado|mascarilla|solar/i'],
    ["c: 'cara-tonico', m: 22, extra:", "c: 'cara-tonico', m: 22, no: /desmaquillante|limpiador|leche virginal/i, extra:"],
    ["* 1.5 - (usadas?.has(p.b) ? 1.4 : 0) }; })", "* 1.5 - (precio(p) > paso.m * 3 ? 6 : 0) - (usadas?.has(p.b) ? 1.4 : 0) }; })"],
  ],
  'recortes.cjs': [
    ['CORTE={25771:.905,25749:.915,25762:.87,25759:.905,25756:.93,25780:.93,25778:.93}', 'CORTE={25771:.942,25762:.886,25756:.932,25778:.909}'],
    [".composite([{input:par,left:576,top:732}])", ".composite([{input:par,left:576,top:732},{input:Buffer.from('<svg width=\"1122\" height=\"1402\"><g stroke=\"#eef2f8\" fill=\"#eef2f8\" stroke-linecap=\"round\"><path d=\"M588.6 749.5L587.2 759\" stroke-width=\"1.7\" fill=\"none\"/><circle cx=\"607.3\" cy=\"755\" r=\"1.1\" stroke=\"none\"/></g></svg>'),left:0,top:0}])"],
  ],
  'preparar.mjs': [
    ["pon('productos.json', OUT);", "// el esmalte de tonos rojos no tiene foto propia en su web: se usa la de su primer tono\nfor (const p of OUT) if (!p.images.length) { const v = Object.values(VV).find(x => x.padre === p.id && x.img); if (v) p.images = [{ src: v.img }]; }\npon('productos.json', OUT);"],
  ],
  'probar.cjs': [
    ["['esse', /Cleanser|Esse|Serum/i]", "['esse', /Moisturiser|Pro Sun D|Concealer/i]"],
    ["__rut.dentro().forEach((p, k) => { const x = `${K.PASOS[k].k}: ${p.b} ${p.n} ${K.precio(p)}`; v[x] = (v[x] || 0) + 1; });", "__rut.est.forEach((e, k) => { const p = e.l[0], x = `${K.PASOS[k].k}: ${p.b || ''} ${p.n} ${K.precio(p)}`; v[x] = (v[x] || 0) + 1; if (e.l.some(q => __rut.est.some((o, j) => j !== k && o.l.includes(q)))) m.push([piel, tr, 'repetido en dos pasos', K.PASOS[k].k]); });"],
    ["ok(/no está/.test(await p.t('h1')), 'producto que no existe');", "ok(/no está/.test(await p.t('h1')), 'producto que no existe'); for (const id of [27908, 22468, 22465, 20497, 19342]) { await p.goto(B + 'producto.html?p=' + w.PRODUCTOS.find(x => x.id === id).s); await esp(150); ok(!/undefined|NaN/.test(await p.t('main')), 'sin marca, ' + id, await p.t('.f-info')); }"],
  ],
};
let mal = 0; const sal = {};
for (const [f, l] of Object.entries(L)) { let s = fs.readFileSync(f, 'utf8'); for (const [a, b] of l) { const n = s.split(a).length - 1; if (n !== 1) { mal++; console.log(`✗ ${f}: «${a.slice(0, 70)}» sale ${n} veces`); } else s = s.replace(a, () => b); } sal[f] = s; }
if (mal) process.exit(1); for (const [f, s] of Object.entries(sal)) fs.writeFileSync(f, s); console.log('cambiados', Object.keys(sal).join(', '));
