// Segundo lote del 28-dic: alineación de las páginas de información y retoques de menús y filtros
const fs = require('fs');
const L = {
  'estilos.css': [
    ['.texto-largo{max-width:none;font-size:18px}', '.texto-largo{max-width:var(--ancho);font-size:18px}'],
    ['.migas span[aria-current]{margin-left:0}', '.migas span[aria-current],.migas span:not([aria-hidden]){margin:0}'],
    ['.cajon summary{list-style:none;cursor:pointer;padding:14px 18px;border-bottom:1px solid #eceee9;display:flex;justify-content:space-between}', '.cajon summary{list-style:none;cursor:pointer;padding:14px 18px;border-bottom:1px solid #eceee9;display:flex;justify-content:space-between;align-items:center}'],
    ['transform:rotate(45deg);margin:5px 4px 0 0;transition:transform .25s}.cajon details[open]>summary::after{transform:rotate(225deg);margin-top:11px}', 'transform:translateY(-2px) rotate(45deg);margin:0 4px 0 0;transition:transform .25s}.cajon details[open]>summary::after{transform:translateY(3px) rotate(225deg)}'],
    ['.filtros li a{padding:6px 0}', '.filtros li a{padding:6px 0;align-items:baseline}.filtros li a[aria-current]{font-weight:500}.cerrar-filtros b{font-weight:500;font-size:20px}'],
    ['.busca input{border:1px solid #8b9786;border-radius:4px;font-size:16.5px}', '.busca input{border:1px solid #8b9786;border-radius:4px;font-size:16.5px}.busca input::-webkit-search-cancel-button{filter:grayscale(1) brightness(.4)}'],
  ],
  '../js/secciones.js': [
    ["P.forEach(p => { if (p.b) m.set(p.b,", "P.forEach(p => { if (p.b && p.b !== 'Biorki') m.set(p.b,"],
  ],
  'tienda.mjs': [
    ["s = arregla(s).replace(/<li[^>]*>\\s*(?:<p>\\s*)?/g, '<li>')", "s = arregla(s).replace(/\\s*(<\\/(?:strong|b|em|i)>)\\s*([:.,;])/g, '$1$2').replace(/<li[^>]*>\\s*(?:<p>\\s*)?/g, '<li>')"],
  ],
};
let mal = 0; const sal = {};
for (const [f, l] of Object.entries(L)) { let s = fs.readFileSync(f, 'utf8'); for (const [a, b] of l) { const n = s.split(a).length - 1; if (n !== 1) { mal++; console.log(`✗ ${f}: «${a.slice(0, 70)}» sale ${n} veces`); } else s = s.replace(a, () => b); } sal[f] = s; }
if (mal) process.exit(1); for (const [f, s] of Object.entries(sal)) fs.writeFileSync(f, s); console.log('cambiados', Object.keys(sal).join(', '));
