// Portada: foto del bote cerrado al instante; cuando carga el 3D ocupa su sitio, se abre solo y ya se puede girar.
const cv = document.querySelector('#bote'), foto = document.querySelector('.hero .poster'), mando = document.querySelector('[data-mando]'), boton = document.querySelector('[data-bote]');
async function arranca() {
  try {
    const { crear } = await import('./bote3d.js?v=' + window.VER);
    const B = await crear(cv, { alCambiar: a => { boton.textContent = a ? 'Cerrar el bote' : 'Abrir el bote'; }, zona: (w, h) => innerWidth > 820 ? { x: w * .39, y: h * .605, r: Math.min(h * .222, w * .185), elev: 18, tapa: { x: 1.74, y: 2.0, z: 0 } } : { x: w * (w < 350 ? .325 : .39), y: Math.min(w * .235, 150) * 2.55, r: Math.min(w * .235, 150), elev: 18, tapa: { x: w < 350 ? 1.44 : 1.26, y: 2.03, z: -.2, inc: 60, lad: -15 } } });
    if (B.abierta()) boton.textContent = 'Cerrar el bote'; mando.hidden = false; boton.onclick = () => B.cambia(); window.BOTE = B; cv.style.opacity = 1; setTimeout(() => foto.remove(), 380); let y = scrollY; addEventListener('scroll', () => { B.empuja((scrollY - y) * .0022); y = scrollY; }, { passive: true });
  } catch (e) { console.warn('Sin 3D:', e.message); foto.alt = 'Bote de Climbskin Hand Cream'; cv.remove(); }
}
if (document.readyState === 'complete') arranca(); else addEventListener('load', arranca);
