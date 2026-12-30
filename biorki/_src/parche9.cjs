// Categorías: las dos fotos se colocan según el hueco que deja el texto, sin tocarse ni salirse. Y mejores productos en Solares y Regalos
const fs = require('fs');
const ed = (f, l) => { let s = fs.readFileSync(f, 'utf8'); for (const [a, b] of l) { const n = s.split(a).length - 1; if (n !== 1) throw new Error(f + ': «' + a.slice(0, 70) + '» sale ' + n); s = s.replace(a, () => b); } fs.writeFileSync(f, s); };
ed('recortes.cjs', [['FONDO={24780:236}', 'FONDO={24780:246}']]);
ed('../js/secciones.js', [['[16365, 18222, 23718]', '[18222, 10771, 23718]'], ['[27467, 27486, 27477]', '[27486, 25502, 27477]']]);
ed('estilos.css', [['.pan.act .pan-f img{left:69%;max-height:300px;max-width:150px}.pan.act .pan-f img+img{opacity:1;left:90%;max-height:210px;max-width:112px;bottom:34px}', '.pan.act .pan-f img{left:calc(100% - var(--d1,140px));max-height:var(--h1,300px);max-width:none}.pan.act .pan-f img+img{opacity:var(--o2,1);left:calc(100% - var(--d2,45px));max-height:var(--h2,210px)}']]);
ed('../js/portada.js', [["  // ---------- categorías: se abre la que miras ----------\n  $$('.pan').forEach(p => { const a = () => { if (innerWidth > 1100) $$('.pan').forEach(x => x.classList.toggle('act', x === p)); };",
`  // ---------- categorías: se abre la que miras ----------
  // las dos fotos caben en lo que deja libre el texto: ni se tocan ni se salen. Si falta sitio, va solo la primera
  const pans = $$('.pan'), mide = p => {
    const ancho = (p.parentNode.clientWidth - 6 * (pans.length - 1)) * 4.4 / (pans.length + 3.4), texto = Math.max(0, ...$$('.pan-s a', p).map(a => { const r = document.createRange(); r.selectNodeContents(a); return r.getBoundingClientRect().width; }));
    const [a, b] = $$('.pan-f img', p).map((i, k) => { const w = +i.getAttribute('width'), h = +i.getAttribute('height'), e = Math.min((k ? 118 : 170) / w, (k ? 210 : 300) / h); return [w * e, h * e]; }), hueco = ancho - 26 - texto - 20 - 18;
    let e = b ? Math.min(1, hueco / (a[0] + 12 + b[0])) : 0; const dos = e > .64; if (!dos) e = Math.min(1, hueco / a[0]);
    const v = { d1: 18 + (dos ? (b[0] + 12) * e : 0) + a[0] * e / 2, h1: a[1] * e, d2: dos ? 18 + b[0] * e / 2 : -90, h2: dos ? b[1] * e : 120 };
    Object.entries(v).forEach(([k, x]) => p.style.setProperty('--' + k, x.toFixed(1) + 'px')); p.style.setProperty('--o2', dos ? 1 : 0);
  }, remide = () => { if (innerWidth > 1100) pans.forEach(mide); };
  if (pans.length) { let t; remide(); document.fonts?.ready.then(remide); addEventListener('resize', () => { clearTimeout(t); t = setTimeout(remide, 120); }); }
  pans.forEach(p => { const a = () => { if (innerWidth > 1100) pans.forEach(x => x.classList.toggle('act', x === p)); };`]]);
ed('pans.cjs', [['width:1440,height:900', 'width:+(process.argv[2]||1440),height:900'], ["O+'pans.jpg'", "O+'pans'+(process.argv[2]||'')+'.jpg'"]]);
console.log('parche 9 puesto');
