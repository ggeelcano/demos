// Común a todas las páginas: menú, horario en directo, cesta y tarjetas de producto
import { TODO, DESCORCHE, HORARIO, euros } from './datos.js';
export const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
export const busca = id => TODO.find(x => x.id === id);
export const foto = p => p.foto ? `img/${p.foto}.webp` : `img/vinos/${p.id}.webp`;
export const detalle = p => p.uva ? [p.uva, p.crianza + (p.ano ? ' ' + p.ano : '')].join('. ') : p.formato;
const K = 'vv_cesta'; const lee = () => { try { return JSON.parse(localStorage.getItem(K)) || []; } catch { return []; } };
export const cesta = {
  get lista() { return lee().filter(l => busca(l.id) && l.n > 0); }, guarda(l) { try { localStorage.setItem(K, JSON.stringify(l)); } catch {} cuenta(); },
  mete(id, modo = 'llevar', n = 1) { const l = this.lista, q = l.find(x => x.id === id && x.modo === modo); q ? q.n += n : l.push({ id, modo, n }); this.guarda(l); avisa(`${busca(id).nombre}, en la cesta.`); },
  precio: l => busca(l.id).precio + (l.modo === 'mesa' ? DESCORCHE : 0), vacia() { this.guarda([]); }
};
function cuenta() { const n = cesta.lista.reduce((s, l) => s + l.n, 0), b = $('.ces1 b'); if (b) { b.textContent = n || ''; $('.ces1').setAttribute('aria-label', n ? `Cesta, ${n} ${n === 1 ? 'producto' : 'productos'}` : 'Cesta vacía'); } }
let reloj; export function avisa(t) { let a = $('.aviso'); if (!a) { a = document.createElement('div'); a.className = 'aviso'; a.setAttribute('role', 'status'); document.body.append(a); } a.innerHTML = ''; a.append(t); const e = document.createElement('a'); e.href = 'cesta.html'; e.textContent = 'Ver la cesta'; a.append(' ', e); a.hidden = false; clearTimeout(reloj); reloj = setTimeout(() => a.hidden = true, 4200); }
export function tarjeta(p, modo = 'llevar') {
  const vino = !!p.uva, m = vino ? modo : 'llevar', pr = p.precio + (m === 'mesa' ? DESCORCHE : 0);
  return `<li class="pro"><a class="im" href="producto.html?id=${p.id}" tabindex="-1" aria-hidden="true"><img src="${foto(p)}" alt="" width="600" height="800" loading="lazy"></a><h3><a href="producto.html?id=${p.id}">${p.nombre}</a></h3><p class="u">${detalle(p)}</p><div class="pie1"><span class="pr">${euros(pr)}${m === 'mesa' ? '<small>con descorche</small>' : ''}</span><button class="b c" type="button" data-mete="${p.id}" data-modo="${m}" aria-label="Añadir ${p.nombre} a la cesta">Añadir</button></div></li>`;
}
// la botella que se pulsa es la que crece hasta su ficha
document.addEventListener('click', e => { const a = e.target.closest('.est a, .pro a[href^="producto"]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return; $$('[style*=view-transition]').forEach(x => x.style.viewTransitionName = ''); const b = a.closest('.est'), i = b ? $('.fr', a) : $('.im img', a.closest('.pro')); if (i) i.style.viewTransitionName = 'botella'; try { b ? sessionStorage.vuelo = 1 : sessionStorage.removeItem('vuelo'); } catch {} });
document.addEventListener('click', e => { const b = e.target.closest('[data-mete]'); if (b) cesta.mete(b.dataset.mete, b.dataset.modo); });
// horario: hora de Madrid, y de madrugada cuenta el día anterior
export function ahora(d = new Date()) {
  const f = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).map(x => [x.type, x.value])), dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(f.weekday), m = +f.hour * 60 + +f.minute, a = t => { const [h, n] = t.split(':').map(Number); return h * 60 + n; }, corta = t => t.replace(/^0/, '');
  const ayer = HORARIO[(dia + 6) % 7]; if (ayer && a(ayer[1]) < a(ayer[0]) && m < a(ayer[1])) return { dia: (dia + 6) % 7, abierto: true, t: `Abierto ahora, hasta la ${corta(ayer[1])}` };
  const hoy = HORARIO[dia]; if (hoy && m >= a(hoy[0]) && (a(hoy[1]) < a(hoy[0]) || m < a(hoy[1]))) return { dia, abierto: true, t: `Abierto ahora, hasta ${/^0?1:/.test(hoy[1]) ? 'la' : 'las'} ${corta(hoy[1])}` };
  if (hoy && m < a(hoy[0])) return { dia, abierto: false, t: `Abrimos hoy a las ${hoy[0]}` }; for (let i = 1; i < 8; i++) if (HORARIO[(dia + i) % 7]) return { dia, abierto: false, t: i === 1 ? `Cerrado ahora. Abrimos mañana a las ${HORARIO[(dia + 1) % 7][0]}` : `Cerrado ahora. Abrimos el ${['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'][(dia + i) % 7]} a las ${HORARIO[(dia + i) % 7][0]}` };
}
const est = ahora(); $$('.estado').forEach(e => e.textContent = est.t); $$(`.hor tr[data-d~="${est.dia}"]`).forEach(e => e.classList.add('hoy'));
const mb = $('.menu'), nv = $('.cab nav'); mb?.addEventListener('click', () => { const a = nv.classList.toggle('ab'); mb.setAttribute('aria-expanded', a); mb.setAttribute('aria-label', a ? 'Cerrar el menú' : 'Menú'); }); document.addEventListener('keydown', e => { if (e.key === 'Escape' && nv.classList.contains('ab')) { mb.click(); mb.focus(); } });
$$('form[data-muestra]').forEach(f => f.addEventListener('submit', e => { e.preventDefault(); let p = $('.hecho', f); if (!p) { p = document.createElement('p'); p.className = 'hecho'; p.setAttribute('role', 'status'); f.append(p); } p.textContent = f.dataset.muestra; }));
cuenta(); addEventListener('pageshow', e => { if (e.persisted) cuenta(); });
