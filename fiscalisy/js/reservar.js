// Reserva de la asesoría online: tema, día, hora y datos. En esta propuesta no se envía ni se cobra nada.
const $ = s => document.querySelector(s), f = $('[data-reserva]'), dias = $('[data-dias]'), horas = $('[data-horas]'), caja = $('[data-horas-f]'), err = $('[data-error]');
const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const FIESTAS = ['01-01', '01-06', '03-19', '05-01', '06-09', '08-15', '10-12', '11-01', '12-06', '12-08', '12-24', '12-25', '12-31', '2027-03-25', '2027-03-26'];
const iso = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-');
const [a, m, d] = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid' }).format(new Date()).split('-').map(Number), hoy = new Date(a, m - 1, d), fin = new Date(a, m - 1, d + 60);
const libre = x => x > hoy && x <= fin && x.getDay() % 6 && !FIESTAS.includes(iso(x)) && !FIESTAS.includes(iso(x).slice(5));
let dia = null, hora = null, ver = new Date(a, m - 1, 1);
{ let x = new Date(hoy); do x.setDate(x.getDate() + 1); while (!libre(x)); ver = new Date(x.getFullYear(), x.getMonth(), 1); }
const largo = x => `${DIA[x.getDay()]} ${x.getDate()} de ${MES[x.getMonth()]}`;
function pinta() {
  $('[data-mes-n]').textContent = `${MES[ver.getMonth()]} de ${ver.getFullYear()}`.replace(/^./, c => c.toUpperCase());
  $('[data-mes="-1"]').disabled = ver <= new Date(a, m - 1, 1); $('[data-mes="1"]').disabled = new Date(ver.getFullYear(), ver.getMonth() + 1, 1) > fin;
  const hueco = (ver.getDay() + 6) % 7, n = new Date(ver.getFullYear(), ver.getMonth() + 1, 0).getDate();
  dias.innerHTML = ['L', 'M', 'X', 'J', 'V', 'S', 'D'].map(x => `<i aria-hidden="true">${x}</i>`).join('') + '<span></span>'.repeat(hueco) + Array.from({ length: n }, (_, i) => { const x = new Date(ver.getFullYear(), ver.getMonth(), i + 1), k = iso(x); return `<button type="button" data-d="${k}" aria-label="${largo(x)}" aria-pressed="${!!dia && iso(dia) === k}"${libre(x) ? '' : ' disabled'}>${i + 1}</button>`; }).join('');
}
function pintaHoras() {
  caja.hidden = !dia; if (!dia) return; const b = L => `<div class="horas">${L.map(h => `<button type="button" data-h="${h}" aria-pressed="${h === hora}">${h}</button>`).join('')}</div>`;
  horas.innerHTML = '<p>Por la mañana</p>' + b(['9:00', '9:45', '10:30', '11:15', '12:00', '12:45']) + (dia.getDay() < 5 ? '<p>Por la tarde</p>' + b(['16:00', '16:45', '17:30', '18:15']) : '');
}
const resume = () => { const o = { tema: new FormData(f).get('tema'), dia: dia ? largo(dia) : 'Sin elegir', hora: hora || 'Sin elegir' }; for (const k in o) $(`[data-r="${k}"]`).textContent = o[k].replace(/^./, c => c.toUpperCase()); };
dias.addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b || b.disabled) return; const [y, q, z] = b.dataset.d.split('-').map(Number), antes = dia; dia = new Date(y, q - 1, z); if (hora && +hora.split(':')[0] > 14 && dia.getDay() === 5) hora = null; dias.querySelectorAll('[data-d]').forEach(x => x.setAttribute('aria-pressed', x === b)); pintaHoras(); resume(); err.textContent = ''; if (!antes && matchMedia('(max-width:899px)').matches) caja.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); });
horas.addEventListener('click', e => { const b = e.target.closest('[data-h]'); if (!b) return; hora = b.dataset.h; horas.querySelectorAll('[data-h]').forEach(x => x.setAttribute('aria-pressed', x === b)); resume(); err.textContent = ''; });
document.querySelectorAll('[data-mes]').forEach(b => b.addEventListener('click', () => { ver = new Date(ver.getFullYear(), ver.getMonth() + +b.dataset.mes, 1); pinta(); }));
f.addEventListener('change', resume); f.addEventListener('submit', e => e.preventDefault()); f.addEventListener('input', e => { e.target.closest('.campo')?.classList.remove('mal'); err.textContent = ''; });
const evita = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
$('[data-ok]').addEventListener('click', () => {
  const falla = (t, x) => { err.textContent = t; x?.focus(); }; if (!dia) return falla('Elige primero el día.', dias.querySelector('button:not(:disabled)')); if (!hora) return falla('Te falta elegir la hora.', horas.querySelector('button'));
  const v = Object.fromEntries(new FormData(f)), mal = [['nombre', v.nombre.trim().length > 1, 'Escribe tu nombre.'], ['tfno', v.tfno.replace(/\D/g, '').length >= 9, 'Revisa el teléfono: tiene que tener 9 cifras.'], ['correo', /^\S+@\S+\.\S{2,}$/.test(v.correo.trim()), 'Revisa el correo electrónico.']].filter(x => !x[1]);
  f.querySelectorAll('.mal').forEach(x => x.classList.remove('mal')); if (mal.length) { mal.forEach(([n, , t]) => { const k = f.elements[n].closest('.campo'); k.classList.add('mal'); k.dataset.fallo = t; }); return falla(mal[0][2], f.elements[mal[0][0]]); }
  const h = $('[data-hecho]'); h.innerHTML = `<h1>Nos vemos el ${largo(dia)} a las ${hora}</h1><p class="lead">${evita(v.nombre.trim().split(' ')[0])}, te mandaremos a ${evita(v.correo.trim())} el enlace de la videollamada. Hablaremos de: ${evita(v.tema)}.</p><div class="bs"><button class="b" type="button" data-cal>Guardar en mi calendario</button><button class="b s" type="button" data-otra>Cambiar la cita</button></div><p class="aviso"><b>Esto es una propuesta de web:</b> no se ha reservado, enviado ni cobrado nada, y las horas libres son de ejemplo. En la web definitiva, al confirmar se abre el pago con tarjeta y la cita entra en la agenda de Fiscalisy.</p>`;
  for (const s of ['.res-c', '.res-f', '.res-r']) $(s).hidden = true; h.hidden = false; h.focus({ preventScroll: true }); scrollTo({ top: 0, behavior: 'instant' });
  h.querySelector('[data-otra]').onclick = () => { for (const s of ['.res-c', '.res-f', '.res-r']) $(s).hidden = false; h.hidden = true; };
  h.querySelector('[data-cal]').onclick = () => { const [H, M] = hora.split(':').map(Number), t = (H, M) => iso(dia).replace(/-/g, '') + 'T' + String(H + (M / 60 | 0)).padStart(2, '0') + String(M % 60).padStart(2, '0') + '00'; const x = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Fiscalisy//Cita//ES', 'BEGIN:VTIMEZONE', 'TZID:Europe/Madrid', 'BEGIN:STANDARD', 'DTSTART:19701025T030000', 'RRULE:FREQ=YEARLY;BYDAY=-1SU;BYMONTH=10', 'TZOFFSETFROM:+0200', 'TZOFFSETTO:+0100', 'END:STANDARD', 'BEGIN:DAYLIGHT', 'DTSTART:19700329T020000', 'RRULE:FREQ=YEARLY;BYDAY=-1SU;BYMONTH=3', 'TZOFFSETFROM:+0100', 'TZOFFSETTO:+0200', 'END:DAYLIGHT', 'END:VTIMEZONE', 'BEGIN:VEVENT', `UID:cita-${iso(dia)}-${H}${M}@fiscalisy.es`, 'DTSTAMP:20261230T000000Z', `DTSTART;TZID=Europe/Madrid:${t(H, M)}`, `DTEND;TZID=Europe/Madrid:${t(H, M + 45)}`, 'SUMMARY:Asesoría online con Fiscalisy', 'DESCRIPTION:868 35 31 86', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n') + '\r\n', u = URL.createObjectURL(new Blob([x], { type: 'text/calendar' })); Object.assign(document.createElement('a'), { href: u, download: 'cita-fiscalisy.ics' }).click(); setTimeout(() => URL.revokeObjectURL(u), 4000); };
});
pinta(); resume();
