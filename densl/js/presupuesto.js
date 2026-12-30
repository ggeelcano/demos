import { $, $$, porId, foto, esc, mil, lee, guarda } from './web.js';
const caja = $('#lista'), form = $('#form'), aviso = $('#aviso');
function pinta() {
  const l = lee(); $('#vacio').hidden = l.length > 0; form.hidden = !l.length; $('.pag').style.gridTemplateColumns = l.length ? '' : 'minmax(0,1fr)';
  caja.innerHTML = l.map((x, i) => { const p = porId.get(x.id); return `<div class="li"><img src="${foto(p, p[6][0] || 0)}" alt="" width="96" height="96"><div><h3><a href="producto.html?id=${p[0]}">${esc(p[2])}</a></h3><p>${esc(x.cfg || p[3])}</p></div><div class="der"><div class="paso"><button type="button" data-d="-1" data-i="${i}" aria-label="Una menos de ${esc(p[2])}">−</button><input type="number" min="1" max="99999" value="${x.u}" data-i="${i}" inputmode="numeric" aria-label="Unidades de ${esc(p[2])}"><button type="button" data-d="1" data-i="${i}" aria-label="Una más de ${esc(p[2])}">+</button></div><button type="button" class="q" data-q="${i}">Quitar<span class="ocu"> ${esc(p[2])}</span></button></div></div>`; }).join('');
}
caja.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const l = lee(); if (b.dataset.q !== undefined) { l.splice(+b.dataset.q, 1); guarda(l); pinta(); ($('.q', caja) || $('#vacio a'))?.focus(); return; } const x = l[+b.dataset.i]; x.u = Math.max(1, x.u + +b.dataset.d); guarda(l); $(`input[data-i="${b.dataset.i}"]`, caja).value = x.u; });
caja.addEventListener('change', e => { if (e.target.dataset.i === undefined) return; const l = lee(), x = l[+e.target.dataset.i]; x.u = Math.max(1, Math.min(99999, Math.round(+e.target.value || 1))); e.target.value = x.u; guarda(l); });
document.addEventListener('lista', pinta); pinta();

const mal = (c, t) => { const z = c.type === 'checkbox' ? c.closest('div') : c.closest('label'); $('.mal', z)?.remove(); if (t) { c.setAttribute('aria-invalid', 'true'); const s = document.createElement('span'); s.className = 'mal'; s.id = 'e-' + c.name; s.textContent = t; z.append(s); c.setAttribute('aria-describedby', s.id); } else { c.removeAttribute('aria-invalid'); c.removeAttribute('aria-describedby'); } return !t; };
const REG = { nombre: v => v.trim() ? '' : 'Escribe tu nombre.', correo: v => /^\S+@\S+\.\S{2,}$/.test(v.trim()) ? '' : 'Escribe un correo donde contestarte.', ok: (v, c) => c.checked ? '' : 'Marca esta casilla para poder contestarte.' };
form.addEventListener('input', e => { const r = REG[e.target.name]; if (r && e.target.getAttribute('aria-invalid')) mal(e.target, r(e.target.value, e.target)); });
form.addEventListener('submit', e => {
  e.preventDefault(); const malos = Object.entries(REG).filter(([k, r]) => { const c = form.elements[k]; return !mal(c, r(c.value, c)); }); if (malos.length) { form.elements[malos[0][0]].focus(); aviso.textContent = ''; return; }
  const v = k => form.elements[k].value.trim(), l = lee(); const txt = ['Hola, necesito precio de este material:', '', ...l.map(x => { const p = porId.get(x.id); return `${mil(x.u)} x ${p[2]}${x.cfg ? ` (${x.cfg})` : p[3] ? `, ${p[3]}` : ''}`; }), '', v('nombre') + (v('empresa') ? `, ${v('empresa')}` : ''), v('correo') + (v('telefono') ? `, ${v('telefono')}` : ''), v('cp') && `Entrega en el código postal ${v('cp')}`, v('notas')].filter((x, i) => x || i === 1).join('\n');
  if (e.submitter?.value === 'wa') { window.open('https://wa.me/34630181945?text=' + encodeURIComponent(txt), '_blank', 'noopener'); aviso.textContent = 'Se ha abierto WhatsApp con la lista escrita. Solo falta darle a enviar.'; }
  else { location.href = 'mailto:info@densl.com?subject=' + encodeURIComponent('Presupuesto para ' + (v('empresa') || v('nombre'))) + '&body=' + encodeURIComponent(txt.replace(/\n/g, '\r\n')); aviso.textContent = 'Se ha abierto tu correo con la lista escrita. Solo falta darle a enviar.'; }
  if (/escudo del archivo/.test(txt)) aviso.textContent += ' Acuérdate de adjuntar el escudo.';
});
