// Carga el aguacate en 3D cuando la portada ya se ve. Si no hay WebGL, se queda la foto fija.
const caja = document.getElementById('aguacate'), bt = document.getElementById('ag-bt');
const hayGL = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } };
async function arrancar() {
  if (!caja || !hayGL()) return;
  try {
    const { montar } = await import('./aguacate.js');
    const ag = montar(caja, {
      alBajar() { const r = caja.getBoundingClientRect(), t = (70 - r.top - r.height * .12) / (r.height * .5); return t <= 0 ? 0 : t >= 1 ? 1 : t; }, // al bajar por la página se va cerrando
      alListo() { requestAnimationFrame(() => requestAnimationFrame(() => { caja.classList.add('vivo'); bt.hidden = false; })); },
      alCambiar(c) { bt.textContent = c ? 'Abrir el aguacate' : 'Cerrar el aguacate'; },
      alFallar() { caja.querySelector('canvas')?.remove(); }
    });
    bt.addEventListener('click', () => ag.alternar());
    ag.lienzo.addEventListener('webglcontextlost', () => { caja.classList.remove('vivo'); bt.hidden = true; });
  } catch (e) { caja.querySelector('canvas')?.remove(); }
}
if (document.readyState === 'complete') arrancar(); else addEventListener('load', arrancar);
