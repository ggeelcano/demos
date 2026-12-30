// Ajustes sueltos sobre los archivos ya escritos (se aplica una vez)
const fs = require('fs');
const c = (f, l) => { let s = fs.readFileSync(f, 'utf8'); for (const [a, b] of l) { const n = s.split(a).length - 1; if (n !== 1) throw new Error(f + ': «' + a.slice(0, 60) + '» sale ' + n); s = s.replace(a, () => b); } fs.writeFileSync(f, s); };
const R = 'C:/Users/josug/workspace/demos/biorki/';
c(R + 'js/portada.js', [["$$('button:not(.mini-3d)', mi).forEach(b => b.addEventListener('click', () => { ve(false); b.setAttribute('aria-pressed', 'true'); }));", "$$('button:not(.mini-3d)', mi).forEach(b => b.addEventListener('click', () => { ve(false); $$('button', mi).forEach(z => z.setAttribute('aria-pressed', String(z === b))); }));"]]);
c(R + 'js/envase3d.js', [['    info: () => ({', '    roza(a) { const b = B[act]; if (b && !arr && !giroSel) { b.giro -= a; sucio = true; } },\n    info: () => ({']]);
c(R + '_src/tienda.mjs', [
  ["t: 'Recógelo sin gastos en la tienda de Pamplona.'", "t: 'Puedes recogerlo en la tienda de Pamplona.'"],
  ['const plano = h =>', "const NOMB = { aacute: 'á', eacute: 'é', iacute: 'í', oacute: 'ó', uacute: 'ú', ntilde: 'ñ', Aacute: 'Á', Eacute: 'É', Iacute: 'Í', Oacute: 'Ó', Uacute: 'Ú', Ntilde: 'Ñ', uuml: 'ü', euro: '€', iexcl: '¡', iquest: '¿', ordm: 'º', ordf: 'ª', hellip: '…', quot: '\"', deg: '°', reg: '®', trade: '™', middot: ',', bull: '' };\nconst plano = h =>"],
  ['replace(/&#(\\d+);/g, (_, n) => String.fromCharCode(n));\nconst NOMB', 'replace(/&#(\\d+);/g, (_, n) => String.fromCharCode(n)).replace(/&([a-z]+);/gi, (m, n) => NOMB[n] ?? m);\nconst NOMB'],
  ['const arregla = s => s.', "const arregla = s => s.replace(/^NUCrema/, 'Crema').replace(/> ?NUCrema/, '>Crema')."],
]);
c(R + 'js/secciones.js', [
  ['Ven a probar, pregúntanos lo que quieras o recoge aquí tu pedido sin gastos de envío.', 'Ven a vernos, pregúntanos lo que quieras o recoge aquí tu pedido.'],
  ['src="img/3d/m-${e.k}.webp"', 'src="img/r/${e.id}.webp"'],
]);
console.log('aplicado');
