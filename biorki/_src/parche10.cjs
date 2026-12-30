// Prueba nueva: en cada categoría abierta, las fotos no se tocan, no se salen y no pisan el texto
const fs = require('fs'); let s = fs.readFileSync('probar.cjs', 'utf8'); const a = '    async marcas() {'; if (s.split(a).length !== 2) throw new Error('no encuentro el sitio');
s = s.replace(a, () => `    async categorias() {
      await Promise.all([1440, 1280, 1120].map(async an => {
        const p = await abre(an, 900, 'index.html'), malas = []; await p.$eval('.pans', e => e.scrollIntoView({ behavior: 'instant', block: 'center' })); await esp(500);
        for (let i = 1; i <= 9; i++) {
          await p.hover(\`.pan:nth-child(\${i})\`); await esp(1100);
          const r = await p.evaluate(i => {
            const p = document.querySelector(\`.pan:nth-child(\${i})\`), c = p.getBoundingClientRect(), f = [...p.querySelectorAll('.pan-f img')].filter(x => getComputedStyle(x).display !== 'none' && +getComputedStyle(x).opacity > .5).map(x => x.getBoundingClientRect()), o = [];
            const t = [...p.querySelectorAll('.pan-s a')].flatMap(x => { const g = document.createRange(); g.selectNodeContents(x); return [...g.getClientRects()]; }), cruza = (a, b) => a.right > b.left + 1 && a.left < b.right - 1 && a.bottom > b.top + 1 && a.top < b.bottom - 1;
            if (!p.classList.contains('act')) o.push('no se abre'); if (!f.length || f.some(x => x.width < 40)) o.push('sin foto'); if (f.length > 1 && cruza(f[0], f[1])) o.push('se cruzan'); if (f.some(x => x.right > c.right || x.top < c.top || x.left < c.left)) o.push('se sale'); if (f.some(x => t.some(y => cruza(x, y)))) o.push('pisa el texto'); return o;
          }, i); if (r.length) malas.push(an + ' px, ' + i + ': ' + r.join(', '));
        } ok(!malas.length, 'las nueve categorías a ' + an, malas);
      }));
    },
` + a);
fs.writeFileSync('probar.cjs', s); console.log('prueba añadida');
