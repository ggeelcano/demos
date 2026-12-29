// Reservas: los fines de semana del mes, cada día con la luna que habrá esa noche. No envía nada: es una demostración.
import { noche } from './noche.js';
import { luna, dibujaLuna } from './luna.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], M = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], S = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const hoy = new Date(); hoy.setHours(0, 0, 0, 0); const clave = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, largo = d => `${S[d.getDay()]} ${d.getDate()} de ${M[d.getMonth()]}`;
const finde = (a, m) => Array.from({ length: new Date(a, m + 1, 0).getDate() }, (_, i) => new Date(a, m, i + 1)).filter(d => (d.getDay() === 6 || d.getDay() === 0) && d > hoy);
let k = finde(hoy.getFullYear(), hoy.getMonth()).length ? 0 : 1, dia = null, turno = null, per = 4; const k0 = k, mesDe = i => new Date(hoy.getFullYear(), hoy.getMonth() + i, 1);
const noc = d => { const x = new Date(d); x.setHours(22); return luna(x); };
function mes() {
  const m = mesDe(k), L = finde(m.getFullYear(), m.getMonth()); $('#mes').textContent = M[m.getMonth()] + ' ' + m.getFullYear(); $('#antes').disabled = k <= k0; $('#luego').disabled = k >= k0 + 5;
  $('#dias').style.setProperty('--c', L.length > 8 ? 5 : 4); $('#dias').innerHTML = (L[0]?.getDay() === 0 ? '<span class="hu"></span>' : '') + L.map(d => { const l = noc(d); return `<button type="button" data-d="${clave(d)}" aria-label="${largo(d)}, ${l.nombre}" aria-pressed="${!!dia && clave(dia) === clave(d)}"><span class="ds">${S[d.getDay()]}</span><span class="nu">${d.getDate()}</span>${dibujaLuna(l.f)}<span class="fa">${l.nombre}</span></button>`; }).join('');
}
function res() {
  $('#per').textContent = per; $('#pm').disabled = per <= 2; $('#pp').disabled = per >= 13; $$('[data-t]').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === turno)); const g = $('#grupo');
  g.textContent = per < 4 ? 'Las visitas son de 4 a 12 personas. Si sois 2 o 3, miramos si podéis uniros a otro grupo y os contestamos.' : per > 12 ? 'Para más de 12 personas lo organizamos aparte. Déjanos tus datos y te escribimos.' : ''; g.hidden = !g.textContent;
  $('#rr').textContent = `${dia ? largo(dia).replace(/^./, c => c.toUpperCase()) : 'Elige un día'}${turno ? ', de ' + turno : dia ? ', elige el turno' : ''}. ${per > 12 ? 'Más de 12 personas.' : `${per} personas, ${per * 15}\u00a0€.`}`;
}
$('#dias').addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b) return; dia = new Date(b.dataset.d + 'T00:00'); $$('[data-d]').forEach(x => x.setAttribute('aria-pressed', x === b)); res(); });
$('#antes').onclick = () => { k--; mes(); }; $('#luego').onclick = () => { k++; mes(); }; $$('[data-t]').forEach(b => b.onclick = () => { turno = b.dataset.t; res(); }); $('#pm').onclick = () => { per--; res(); }; $('#pp').onclick = () => { per++; res(); };
$('#rf').addEventListener('submit', e => {
  e.preventDefault(); const [er, foco] = !dia ? ['Elige un sábado o un domingo.', '#dias button'] : !turno ? ['Elige el turno.', '[data-t]'] : !$('#rn').value.trim() ? ['Escribe tu nombre.', '#rn'] : !/^[+\d\s]{9,}$/.test($('#rtel').value.trim()) ? ['Escribe un teléfono de 9 cifras.', '#rtel'] : !$('#rl').checked ? ['Marca que aceptas la política de privacidad.', '#rl'] : ['', '']; $('#rerr').textContent = er; if (er) { $(foco)?.focus(); return; }
  const o = $('#rok'); o.innerHTML = `<p class="mq">¡Bienvenido a bordo!</p><p>${$('#rr').textContent}</p><p>Esto es una demostración: no se ha enviado nada a la bodega.</p>`; o.hidden = false; $('#rf').hidden = true; o.focus();
});
mes(); res();
const cv = $('#cielo'), sec = $('.lunas'), n = noche(cv, { palabra: false, centro: (W, H) => [W * .5, H * .16] }); let visto = false; const mide = () => n.mide(cv.clientHeight * 1.25); document.fonts.ready.then(mide); new ResizeObserver(mide).observe(sec); new IntersectionObserver(l => { visto = l[0].isIntersecting; }).observe(sec);
const vuelta = t => { requestAnimationFrame(vuelta); if (visto && !document.hidden) n.pinta(0, t); }; requestAnimationFrame(vuelta);
