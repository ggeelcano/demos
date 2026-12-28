// Portada: la casa se monta sola; al pasar por un área se abre su piso y al tocar un piso sale su nombre.
const cv = document.querySelector('#casa'), rot = document.querySelector('[data-rotulo]'), otra = document.querySelector('[data-otra]'), pisos = [...document.querySelectorAll('[data-piso]')];
let puesto; const pon = a => { if (puesto === a) return; puesto = a; pisos.forEach(p => p.classList.toggle('si', p.dataset.piso === a)); rot.innerHTML = a ? `<span><i class="t ${a}"></i><b>${AREAS[a].n}</b> ${AREAS[a].corto}</span><a href="${a}.html">Ver ${AREAS[a].n.toLowerCase()}</a>` : '<span>Toca un piso de la casa</span>'; };
function sinCasa() { cv.remove(); const i = new Image(); i.src = 'img/w/casa.webp'; i.width = 900; i.height = 900; i.alt = 'Casa de bloques de madera con un piso para cada área: dependencia, salud y educación'; i.className = 'casa-f'; document.querySelector('.hero').prepend(i); rot.textContent = ''; }
async function arranca() {
  try {
    const { crear } = await import('./casa3d.js?v=' + window.VER); let fijo = null;
    const C = await crear(cv, { zona: (w, h) => { if (innerWidth > 960) return { x: w * .715, y: h * .485, r: Math.min(h * .13, w * .072) }; const g = document.querySelector('.hueco').getBoundingClientRect(), c = cv.getBoundingClientRect(); return { x: w / 2, y: g.top - c.top + (g.height - 54) * .53, r: Math.min((g.height - 54) * .163, w * .168) }; },
      alPasar: a => pon(a || fijo), alTocar: a => { fijo = a === fijo ? null : a; C.elige(fijo); pon(fijo); } });
    window.CASA = C; cv.style.opacity = 1; otra.hidden = false; otra.onclick = () => { fijo = null; pon(null); C.monta(); };
    pisos.forEach(p => { const v = a => { C.elige(a || fijo); }; p.addEventListener('pointerenter', e => e.pointerType === 'mouse' && v(p.dataset.piso)); p.addEventListener('pointerleave', () => v(null)); p.addEventListener('focus', () => p.matches(':focus-visible') && v(p.dataset.piso)); p.addEventListener('blur', () => v(null)); });
  } catch (e) { console.info('Sin 3D:', e.message); sinCasa(); }
}
arranca();
