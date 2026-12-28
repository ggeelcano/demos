// Pedir cita: servicio, día, hora y datos. Las horas libres son de ejemplo hasta conectarla con la agenda del centro.
const $ = s => document.querySelector(s), D = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'], M = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const sel = $('#serv'), q = new URLSearchParams(location.search).get('s'); if (q && SERV.some(s => s.id === q)) sel.value = q;
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, de = s => { const [a, b, c] = s.split('-').map(Number); return new Date(a, b - 1, c); }, HOY = new Date(); HOY.setHours(0, 0, 0, 0); const FIN = new Date(HOY); FIN.setDate(FIN.getDate() + 60);
let dia = null, hora = null, mes = new Date(HOY.getFullYear(), HOY.getMonth(), 1);
const serv = () => SERV.find(s => s.id === sel.value), azar = t => { let h = 7; for (const c of t) h = (h * 31 + c.charCodeAt(0)) >>> 0; return (h ^ h >>> 13) % 100; };
const horas = s => { const d = de(s), w = d.getDay(); if (d <= HOY || d > FIN || !w || w === 6 || FESTIVOS.includes(s)) return []; return ['16:00', '17:00', '18:00', '19:00', '20:00'].map(h => [h, azar(s + h + sel.value) > 42]); };
const largo = s => { const d = de(s); return `${D[(d.getDay() + 6) % 7]} ${d.getDate()} de ${M[d.getMonth()]}`; };
const TX = { sesion: 'Reservas una sesión individual.', grupo: 'Vienes a conocer el centro, vemos tu nivel y te guardamos la plaza.', info: 'Te sentamos con alguien del equipo para explicarte cómo funciona y qué trámites hay.' }, BT = { sesion: 'Pedir la cita', grupo: 'Reservar la plaza', info: 'Pedir la cita' };
function cal() {
  const y = mes.getFullYear(), m = mes.getMonth(), n = new Date(y, m + 1, 0).getDate(), hueco = (new Date(y, m, 1).getDay() + 6) % 7; $('[data-mes-n]').textContent = M[m] + ' ' + y;
  $('[data-mes="-1"]').disabled = mes <= new Date(HOY.getFullYear(), HOY.getMonth(), 1); $('[data-mes="1"]').disabled = new Date(y, m + 1, 1) > FIN;
  $('[data-cal]').innerHTML = D.slice(0, 5).map(d => `<span class="dn" aria-hidden="true">${d.slice(0, 3)}</span>`).join('') + '<i></i>'.repeat(hueco < 5 ? hueco : 0) + Array.from({ length: n }, (_, i) => { const d = new Date(y, m, i + 1), w = d.getDay(); if (!w || w === 6) return ''; const s = iso(d), hay = horas(s).some(h => h[1]); return `<button type="button" data-d="${s}"${hay ? '' : ' disabled'} aria-pressed="${s === dia}" aria-label="${largo(s)}">${i + 1}</button>`; }).join('');
}
function hrs() { const L = dia ? horas(dia) : []; $('[data-horas]').innerHTML = dia ? L.map(([h, l]) => `<button type="button" data-h="${h}"${l ? '' : ' disabled'} aria-pressed="${h === hora}">${h}</button>`).join('') : '<p class="ayuda">Primero elige un día.</p>'; }
function resumen() { const s = serv(); $('[data-modo]').textContent = TX[s.modo]; $('[data-resumen]').innerHTML = `<h2>${s.n}</h2>${s.precio ? `<p class="precio">${s.precio}</p>` : ''}<p class="cuando">${dia ? largo(dia) + (hora ? `, a las ${hora}` : '') : 'Elige día y hora'}</p><p>Calle Juan de Austria 6, Aspe</p><button class="b" type="submit">${BT[s.modo]}</button><p class="mal" data-falta hidden></p>`; }
const todo = () => { cal(); hrs(); resumen(); };
{ const libres = Array.from({ length: 31 }, (_, i) => iso(new Date(mes.getFullYear(), mes.getMonth(), i + 1))).filter(s => de(s).getMonth() === mes.getMonth() && horas(s).some(h => h[1])).length; if (libres < 4) mes = new Date(mes.getFullYear(), mes.getMonth() + 1, 1); } // a fin de mes se abre ya por el siguiente
sel.onchange = () => { if (dia && !horas(dia).some(h => h[1])) dia = null; if (hora && !(dia && horas(dia).some(h => h[0] === hora && h[1]))) hora = null; todo(); };
document.querySelectorAll('[data-mes]').forEach(b => { b.onclick = () => { mes = new Date(mes.getFullYear(), mes.getMonth() + +b.dataset.mes, 1); cal(); }; });
$('[data-cal]').onclick = e => { const b = e.target.closest('[data-d]'); if (!b) return; dia = b.dataset.d; hora = null; todo(); $(`[data-d="${dia}"]`).focus(); };
$('[data-horas]').onclick = e => { const b = e.target.closest('[data-h]'); if (!b) return; hora = b.dataset.h; hrs(); resumen(); $(`[data-h="${hora}"]`).focus(); };
$('[data-reserva]').onsubmit = e => {
  e.preventDefault(); const f = $('[data-falta]'); if (!dia || !hora) { f.hidden = false; f.textContent = dia ? 'Falta elegir la hora.' : 'Falta elegir el día.'; (dia ? $('[data-h]:not(:disabled)') : $('[data-d]:not(:disabled)'))?.focus(); return; }
  if (!REVISA([[$('#nom'), v => v.length > 1, 'Escribe tu nombre.'], [$('#tel'), TELOK, 'Escribe un teléfono de 9 cifras.']])) return; const s = serv(), h = $('[data-hecho]'), n = document.createElement('i'); n.textContent = $('#nom').value.trim().split(' ')[0];
  h.innerHTML = `<h2>Te esperamos, ${n.innerHTML}</h2><p class="cuando">${largo(dia)}, a las ${hora}</p><p>${s.n}. Calle Juan de Austria 6, Aspe.</p><p class="aviso">Esto es una muestra: no se ha enviado nada y las horas libres son de ejemplo. En la web real, la familia recibiría la confirmación y al centro le aparecería en su agenda.</p><button type="button" class="b s" data-otra-cita>Pedir otra</button>`; $('[data-reserva]').hidden = true; h.hidden = false; h.focus(); scrollTo({ top: 0 }); $('[data-otra-cita]').onclick = () => { dia = hora = null; h.hidden = true; $('[data-reserva]').hidden = false; todo(); sel.focus(); };
};
todo();
