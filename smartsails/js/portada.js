// Enlaza el velero 3D con los mandos de vela, dibujo y colores (portada y presupuesto).
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const COL = [['Azul', '#0f5f8f'], ['Azul marino', '#12294a'], ['Celeste', '#5fb4e0'], ['Turquesa', '#12a3a0'], ['Verde', '#1c7c45'], ['Amarillo', '#ffc72c'], ['Naranja', '#f26a1b'], ['Rojo', '#c81f2d'], ['Rosa', '#d8408b'], ['Gris', '#9aa3aa'], ['Negro', '#1a1d20'], ['Blanco', '#ffffff']];
const nom = c => (COL.find(x => x[1] === c) || ['', ''])[0], DIS = { triradial: 'Radial', franjas: 'Franjas', liso: 'Liso' };
let est = { modo: 'asim', dis: 'triradial', col: ['#0f5f8f', '#ffffff', '#ffc72c'], sel: 0 };
try { const g = JSON.parse(sessionStorage.getItem('spi')); if (g && g.col?.length === 3) est = { ...est, ...g, sel: 0 }; } catch { }
const pres = !!$('#pf'); let B = null; const cola = [];
window.BARCO = f => B ? f(B) : cola.push(f);
window.SPI = () => ({ texto: DIS[est.dis] + ': ' + (est.dis === 'liso' ? [est.col[0]] : est.col).map(nom).join(', ').toLowerCase() });
const guarda = () => { try { sessionStorage.setItem('spi', JSON.stringify(est)); } catch { } };
const chips = $('#chips'), pal = $('#paleta');
function mandos() {
  $$('[data-modo]').forEach(b => b.setAttribute('aria-pressed', b.dataset.modo === est.modo)); $$('[data-dis]').forEach(b => b.setAttribute('aria-pressed', b.dataset.dis === est.dis));
  const caja = $('#colores'); if (caja && !pres) caja.hidden = est.modo === 'mayor';
  if (chips) { const n = est.dis === 'liso' ? 1 : 3; if (est.sel >= n) est.sel = 0; chips.innerHTML = est.col.slice(0, n).map((c, i) => `<button type="button" class="op chip" data-c="${i}" aria-pressed="${i === est.sel}"><i style="background:${c}"></i>Color ${i + 1}</button>`).join(''); }
  if (pal) pal.innerHTML = COL.map(([n, c]) => `<button type="button" data-p="${c}" style="background:${c}" aria-label="${n}" title="${n}" aria-pressed="${c === est.col[est.sel]}"></button>`).join('');
  const ir = $('#ir'); if (ir) ir.href = 'presupuesto.html?t=' + encodeURIComponent({ mayor: 'Mayor enrollable', asim: 'Spi asimétrico', sim: 'Spi simétrico', code: 'Code Easy' }[est.modo]);
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-modo],[data-dis],[data-c],[data-p]'); if (!b) return; const d = b.dataset, foco = d.c !== undefined ? `[data-c="${d.c}"]` : d.p ? `[data-p="${d.p}"]` : null;
  if (d.modo) { est.modo = d.modo; window.BARCO(x => x.modo(d.modo)); } else if (d.dis) { est.dis = d.dis; window.BARCO(x => x.color(est.col, est.dis)); } else if (d.c !== undefined) est.sel = +d.c; else { est.col[est.sel] = d.p; window.BARCO(x => x.color(est.col, est.dis)); }
  guarda(); mandos(); if (foco) $(foco)?.focus({ preventScroll: true });
});
mandos();
const cv = $('#barco');
async function arranca() {
  try {
    const { crear } = await import('./barco3d.js?v=' + (window.VER || 1));
    const q = new URLSearchParams(location.search).get('t'), m0 = pres ? ({ 'Spi simétrico': 'sim', 'Spi asimétrico': 'asim', 'Code Easy': 'code', 'Code Zero': 'code' }[q] || 'mayor') : est.modo, ancha = () => innerWidth > 760 && !pres;
    B = await crear(cv, { modo: m0, diseno: est.dis, colores: est.col, yaw: pres ? .9 : 3.62, desvio: (w, h) => ancha() ? [Math.min(w * .17, 260), h * .012] : [0, 0], ancho: (w, h) => ancha() ? w - 470 : w, zoom: ancha() ? .99 : 1.03 });
    window.VELERO = B; cv.style.opacity = 1; cola.splice(0).forEach(f => f(B)); $('.quieta')?.setAttribute('hidden', '');
  } catch (e) { console.warn('Sin 3D:', e.message); cv.hidden = true; $('.mano')?.setAttribute('hidden', ''); }
}
if (document.readyState === 'complete') arranca(); else addEventListener('load', arranca);
