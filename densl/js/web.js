// lo común a todas las páginas: buscador, menú, presupuesto y tarjetas de producto
import { F, P } from './datos.js';
export { F, P };
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const porId = new Map(P.map(p => [p[0], p]));
export const foto = (p, k = 0) => `img/p/${p[0]}${k ? '-' + k : ''}.webp`;
export const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f®™«»]/g, '');
export const mil = n => n.toLocaleString('es-ES', { useGrouping: 'always' });
const NSUB = new Map(F.flatMap(f => f.s.map(s => [s[0], s[1]])));

/* presupuesto: se guarda en el navegador */
const LL = 'densl.presupuesto'; let mem = null;
export const lee = () => { if (mem) return mem; try { mem = JSON.parse(localStorage.getItem(LL)) || []; } catch { mem = []; } if (!Array.isArray(mem)) mem = []; return mem = mem.filter(l => l && porId.has(l.id) && l.u > 0); };
export const guarda = l => { mem = l; try { localStorage.setItem(LL, JSON.stringify(l)); } catch { /* navegación privada */ } cuenta(); };
export function pon(id, u = 1, cfg = '') { const l = lee(), x = l.find(e => e.id === id && (e.cfg || '') === cfg); if (x) x.u += u; else l.push({ id, u, ...(cfg && { cfg }) }); guarda(l); avisa(`${porId.get(id)[2]}: ${mil(u)} ${u === 1 ? 'unidad añadida' : 'unidades añadidas'}`); const b = $('.pre'); b?.classList.remove('salto'); void b?.offsetWidth; b?.classList.add('salto'); }
function cuenta() { const n = lee().length; $$('[data-n]').forEach(e => { e.textContent = n; }); $$('.pre').forEach(e => e.setAttribute('aria-label', `Presupuesto, ${n} ${n === 1 ? 'producto' : 'productos'}`)); }
let tt; export function avisa(t, enlace = true) { const a = $('.tost'); if (!a) return; $('span', a).textContent = t; $('a', a).hidden = !enlace; a.classList.add('v'); clearTimeout(tt); tt = setTimeout(() => a.classList.remove('v'), 4200); }

/* tarjeta */
export const tarjeta = (p, perezosa = true) => { const h = `producto.html?id=${p[0]}`, l = perezosa ? ' loading="lazy"' : ''; return `<article class="tj"><div class="tj-f"><img src="${foto(p, p[6][0] || 0)}" alt="" width="310" height="310"${l}>${p[6].length > 1 ? `<img class="b" data-b="${foto(p, p[6][1])}" alt="" width="310" height="310">` : ''}</div><h3><a href="${h}">${esc(p[2])}</a></h3>${p[3] ? `<p>${esc(p[3])}</p>` : ''}<button type="button" class="mas" data-pon="${p[0]}">Añadir<span class="ocu"> al presupuesto: ${esc(p[2])}</span></button></article>`; };
// la segunda foto solo se baja si alguien pasa por encima
document.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const i = e.target.closest?.('.tj')?.querySelector('img[data-b]'); if (i) { i.src = i.dataset.b; i.removeAttribute('data-b'); } });
document.addEventListener('click', e => { const b = e.target.closest('[data-pon]'); if (b) pon(+b.dataset.pon, 1); });

/* buscador: entiende plurales, acentos y palabras en cualquier orden */
const raiz = w => w.length > 4 ? w.replace(/(es|s)$/, '') : w;
const IND = P.map(p => { const n = norm(p[2] + ' ' + p[3]), s = norm(p[5].map(x => NSUB.get(x) || '').join(' ') + ' ' + F[p[4]].n), r = norm(p[7]); return { p, n, s, r }; });
export function busca(q) { const w = norm(q).split(/[^a-z0-9ñ]+/).filter(x => x && !/^(de|del|la|el|para|con|los|las|y|en|un|una)$/.test(x)).map(raiz); if (!w.length) return []; const o = []; IND.forEach((e, i) => { let t = 0; for (const x of w) { const a = e.n.indexOf(x), v = a === 0 ? 12 : a > 0 && !/[a-z0-9]/.test(e.n[a - 1]) ? 9 : e.s.includes(x) ? 6 : a > 0 ? 3 : e.r.includes(x) ? 1 : 0; if (!v) return; t += v; } o.push([t - i / 1000, e.p]); }); return o.sort((a, b) => b[0] - a[0]).map(x => x[1]); }
const inp = $('#q'), sug = $('.sug');
if (inp && sug) {
  let on = -1; const items = () => $$('a', sug);
  const cierra = () => { sug.hidden = true; on = -1; inp.setAttribute('aria-expanded', 'false'); inp.removeAttribute('aria-activedescendant'); };
  const pinta = () => { const q = inp.value.trim(); if (q.length < 2) return cierra(); const r = busca(q); on = -1;
    sug.innerHTML = r.length ? r.slice(0, 6).map((p, i) => `<a role="option" id="s${i}" tabindex="-1" href="producto.html?id=${p[0]}"><img src="${foto(p, p[6][0] || 0)}" alt="" width="52" height="52"><span>${esc(p[2])}<small>${esc(p[3] || NSUB.get(p[5][0]) || '')}</small></span></a>`).join('') + (r.length > 6 ? `<a role="option" id="s6" tabindex="-1" class="t" href="catalogo.html?q=${encodeURIComponent(q)}">Ver los ${r.length} resultados</a>` : '') : `<p>No encontramos «${esc(q)}». Llámanos al 938 613 772 y te decimos si lo tenemos.</p>`;
    sug.hidden = false; inp.setAttribute('aria-expanded', 'true'); };
  inp.addEventListener('input', pinta); inp.addEventListener('focus', () => { if (inp.value.trim().length > 1) pinta(); });
  inp.addEventListener('keydown', e => { const a = items(); if (e.key === 'Escape') { cierra(); return; } if (!a.length || sug.hidden) return; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); on = (on + (e.key === 'ArrowDown' ? 1 : -1) + a.length) % a.length; a.forEach((x, i) => { x.classList.toggle('on', i === on); x.setAttribute('aria-selected', i === on); }); inp.setAttribute('aria-activedescendant', a[on].id); a[on].scrollIntoView({ block: 'nearest' }); } else if (e.key === 'Enter' && on >= 0) { e.preventDefault(); location.href = a[on].href; } });
  document.addEventListener('pointerdown', e => { if (!e.target.closest('.bus')) cierra(); }); $('.bus').addEventListener('focusout', e => { if (e.relatedTarget && !e.relatedTarget.closest('.bus')) cierra(); });
}

/* menú */
const caj = $('dialog.caj'); $('.ham')?.addEventListener('click', () => caj.showModal()); caj?.addEventListener('click', e => { if (e.target === caj || e.target.closest('.x')) caj.close(); });
const nav = $('.nav'); if (nav) { document.addEventListener('keydown', e => { if (e.key === 'Escape') nav.classList.add('fuera'); }); nav.addEventListener('pointerleave', () => nav.classList.remove('fuera')); nav.addEventListener('focusin', e => { if (e.target.classList.contains('f')) nav.classList.remove('fuera'); }); }

/* pestañas con teclado */
export function pestanas(caja, alCambiar) { const t = $$('[role=tab]', caja), ir = (i, foco) => { t.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; const p = document.getElementById(b.getAttribute('aria-controls')); if (p) p.hidden = k !== i; }); if (foco) { t[i].focus(); t[i].scrollIntoView({ block: 'nearest', inline: 'nearest' }); } alCambiar?.(i); }; t.forEach((b, i) => { b.addEventListener('click', () => ir(i)); b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); ir((i + d + t.length) % t.length, true); } }); }); return ir; }
cuenta(); addEventListener('storage', e => { if (e.key === LL) { mem = null; cuenta(); document.dispatchEvent(new Event('lista')); } }); addEventListener('pageshow', e => { if (e.persisted) { mem = null; cuenta(); } });
