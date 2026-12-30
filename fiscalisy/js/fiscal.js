// Calendario fiscal: qué te toca según cómo trabajas. Lo usan la portada y la página del calendario.
import { FISCAL } from './fiscal-datos.js';
const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], DIA = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const TIPO = { 303: 'iva', 390: 'iva', 349: 'iva', 347: 'iva', 130: 'renta', Renta: 'renta', 111: 'ret', 115: 'ret', 190: 'ret', 180: 'ret', 200: 'soc', 202: 'soc', Libros: 'soc', Cuentas: 'soc' };
export const elige = (o, desde = '') => FISCAL.map(([f, L]) => [f, L.filter(([, , q, si, no]) => q.includes(o.q) && (!si || o[si]) && !(no && o[no]))]).filter(([f, L]) => L.length && f >= desde);
const fecha = f => { const [a, m, d] = f.split('-').map(Number); return new Date(a, m - 1, d); };
export const hoyISO = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid' }).format(new Date());
export function fila([f, L], hoy) {
  const d = fecha(f), n = hoy ? Math.round((d - fecha(hoy)) / 864e5) : null, falta = n === null ? '' : n === 0 ? ', es hoy' : n === 1 ? ', es mañana' : `, faltan ${n} días`;
  return `<li data-f="${f}"><div class="dia"><b>${d.getDate()}</b><span>${MES[d.getMonth()]}</span></div><div class="que"><p>${DIA[d.getDay()]}${falta}</p><ul>${L.map(([m, t]) => `<li><b class="mod ${TIPO[m]}">${m}</b><span>${t}</span></li>`).join('')}</ul></div></li>`;
}
export function ics(L) { // un aviso por plazo, cinco días antes
  const limpia = s => s.replace(/<[^>]+>/g, '').replace(/([,;])/g, '\\$1'), sig = f => { const d = fecha(f); d.setDate(d.getDate() + 1); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join(''); };
  const parte = l => { const o = []; let s = l; while (new TextEncoder().encode(s).length > 73) { let k = 73; while (new TextEncoder().encode(s.slice(0, k)).length > 73) k--; o.push(s.slice(0, k)); s = ' ' + s.slice(k); } o.push(s); return o.join('\r\n'); };
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Fiscalisy//Calendario fiscal//ES', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Mis impuestos de 2027', ...L.flatMap(([f, M]) => ['BEGIN:VEVENT', `UID:${f}@fiscalisy.es`, 'DTSTAMP:20261230T000000Z', `DTSTART;VALUE=DATE:${f.replace(/-/g, '')}`, `DTEND;VALUE=DATE:${sig(f)}`, 'SUMMARY:' + limpia('Último día: ' + M.map(([m]) => (/^\d/.test(m) ? 'modelo ' : '') + m).join(', ')), 'DESCRIPTION:' + M.map(([m, t]) => limpia(`${m}: ${t}`)).join('\\n'), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Impuestos', 'TRIGGER:-P5D', 'END:VALARM', 'END:VEVENT']), 'END:VCALENDAR'].map(parte).join('\r\n') + '\r\n';
}
export function arranca(caja) {
  const form = caja.querySelector('form'), lista = caja.querySelector('[data-plazos]'), max = +lista.dataset.plazos || 99, hoy = hoyISO(), aviso = caja.querySelector('[data-cuenta]');
  const lee = () => { const d = new FormData(form); return { q: d.get('q'), t: d.has('t'), l: d.has('l'), u: d.has('u'), r: d.has('r') }; };
  const guarda = o => { try { sessionStorage.setItem('fiscalisy', JSON.stringify(o)); } catch { } };
  try { const o = JSON.parse(sessionStorage.getItem('fiscalisy')); if (o) { form.querySelector(`[name=q][value=${o.q}]`).checked = true; for (const k of 'tlur') form.elements[k].checked = !!o[k]; } } catch { }
  let vistos = null;
  const pinta = () => {
    const o = lee(), T = elige(o, hoy), L = T.slice(0, max); form.elements.r.closest('label').hidden = o.q !== 'a';
    lista.innerHTML = L.length ? L.map(x => fila(x, hoy)).join('') : '<li class="nada">El calendario del año que viene se publica en diciembre.</li>';
    const ahora = new Set(); lista.querySelectorAll('.que li').forEach(li => { const k = li.closest('[data-f]').dataset.f + li.firstChild.textContent; ahora.add(k); if (vistos && !vistos.has(k)) li.classList.add('nuevo'); }); vistos = ahora;
    if (aviso) { const n = T.reduce((s, [, M]) => s + M.length, 0); aviso.textContent = `${n} ${n === 1 ? 'trámite' : 'trámites'} en ${T.length} ${T.length === 1 ? 'fecha' : 'fechas'} hasta diciembre de 2027`; }
    guarda(o);
  };
  form.addEventListener('change', pinta); form.addEventListener('submit', e => e.preventDefault()); pinta();
  caja.querySelector('[data-ics]')?.addEventListener('click', e => { const u = URL.createObjectURL(new Blob([ics(elige(lee(), hoy))], { type: 'text/calendar;charset=utf-8' })); const a = Object.assign(document.createElement('a'), { href: u, download: 'mis-impuestos-2027.ics' }); a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); const b = e.currentTarget, x = b.textContent; b.textContent = 'Descargado: ábrelo para añadirlo'; setTimeout(() => b.textContent = x, 5000); });
}
if (typeof document !== 'undefined') document.querySelectorAll('[data-fiscal]').forEach(arranca);
