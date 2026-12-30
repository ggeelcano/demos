// Prepara el mensaje del presupuesto y lo abre en WhatsApp o en el correo. No envía nada por su cuenta.
const f = document.querySelector('[data-pide]'), err = f.querySelector('[data-error]'), soy = new URLSearchParams(location.search).get('soy');
if (soy) { const r = f.querySelector(`[name=soy][data-k="${CSS.escape(soy)}"]`); if (r) { r.checked = true; addEventListener('load', () => f.scrollIntoView({ block: 'start', behavior: 'instant' })); } }
f.addEventListener('input', e => { e.target.closest('.campo')?.classList.remove('mal'); err.textContent = ''; });
export const mensaje = v => ['Hola, quiero que me preparéis un presupuesto.', '', `Soy: ${v.nombre}`, `Contacto: ${v.tfno}`, v.soy && `Perfil: ${v.soy}`, v.facturas && `Facturas al mes: ${v.facturas}`, v.gente && `Trabajadores: ${v.gente}`, v.ahora && `Asesoría ahora: ${v.ahora}`, v.msg && `\n${v.msg}`].filter(x => x !== undefined && x !== '' || x === '').filter((x, i) => x || i === 1).join('\n');
f.addEventListener('submit', e => {
  e.preventDefault(); const v = Object.fromEntries([...new FormData(f)].map(([k, x]) => [k, x.trim()])), mal = [];
  if (v.nombre.length < 2) mal.push(['nombre', 'Escribe tu nombre.']); if (!(/^\S+@\S+\.\S{2,}$/.test(v.tfno) || v.tfno.replace(/\D/g, '').length >= 9)) mal.push(['tfno', 'Escribe un teléfono de 9 cifras o un correo.']);
  f.querySelectorAll('.mal').forEach(x => x.classList.remove('mal')); if (mal.length) { mal.forEach(([k, t]) => { const c = f.elements[k].closest('.campo'); c.classList.add('mal'); c.dataset.fallo = t; }); err.textContent = mal[0][1]; f.elements[mal[0][0]].focus(); return; }
  const t = encodeURIComponent(mensaje(v)), por = e.submitter?.dataset.por || 'wa', u = por === 'mail' ? `mailto:hola@fiscalisy.es?subject=${encodeURIComponent('Presupuesto para ' + v.nombre)}&body=${t.replace(/%0A/g, '%0D%0A')}` : `https://wa.me/34868353186?text=${t}`;
  if (por === 'mail') location.href = u; else open(u, '_blank', 'noopener');
});
