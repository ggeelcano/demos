// Común a todas las páginas: menú, cesta, tarjetas de producto y formularios de muestra
import { TODO, GRATIS, ENVIO, euros } from './datos.js';
export const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
export const busca = id => TODO.find(x => String(x.id) === String(id));
export const foto = p => p.rotulo ? `img/c/${p.id}.webp` : `img/p/${p.foto || p.id}.webp`;
const K = 'eb_cesta', lee = () => { try { return JSON.parse(localStorage.getItem(K)) || []; } catch { return []; } };
export const cesta = {
  get lista() { return lee().filter(l => busca(l.id) && l.n > 0); }, get total() { return this.lista.reduce((s, l) => s + busca(l.id).pr * l.n, 0); }, guarda(l) { try { localStorage.setItem(K, JSON.stringify(l)); } catch {} cuenta(); },
  mete(id, n = 1) { const l = this.lista, q = l.find(x => String(x.id) === String(id)); q ? q.n = Math.min(24, q.n + n) : l.push({ id, n }); this.guarda(l); const f = GRATIS - this.total; avisa(`${busca(id).n}, en la cesta. ${f > .004 ? `Te faltan ${euros(f)} para el envío gratis.` : 'Ya tienes el envío gratis.'}`); }
};
function cuenta() { const n = cesta.lista.reduce((s, l) => s + l.n, 0), b = $('.ces b'); if (b) { b.textContent = n || ''; $('.ces').setAttribute('aria-label', n ? `Cesta, ${n} ${n === 1 ? 'producto' : 'productos'}` : 'Cesta vacía'); } }
let reloj; export function avisa(t) { let a = $('.aviso'); if (!a) { a = document.createElement('div'); a.className = 'aviso'; a.setAttribute('role', 'status'); document.body.append(a); } const e = document.createElement('a'); e.href = 'cesta.html'; e.textContent = 'Ver la cesta'; a.replaceChildren(t, ' ', e); a.hidden = false; clearTimeout(reloj); reloj = setTimeout(() => a.hidden = true, 5200); }
export const precio = p => `<span class="pr">${p.re ? `<s><span class="vh">Antes </span>${euros(p.re)}</s> <span class="vh">Ahora </span>` : ''}${euros(p.pr)}</span>`;
export const tarjeta = p => `<li class="pro"><a class="im${p.rotulo ? ' co' : ''}" href="producto.html?id=${p.id}" tabindex="-1" aria-hidden="true"${p.f2 ? ` style="background:${p.f2}"` : ''}><img src="${foto(p)}" alt="" width="640" height="640" loading="lazy"></a><h3><a href="producto.html?id=${p.id}">${p.n}</a></h3><p class="u">${p.f}</p><div class="pie1">${precio(p)}<button class="b c" type="button" data-mete="${p.id}" aria-label="Añadir ${p.n} a la cesta">Añadir</button></div></li>`;
// la foto que se pulsa es la que crece hasta su ficha
document.addEventListener('click', e => { const a = e.target.closest('a[href^="producto.html"]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return; $$('[style*=view-transition]').forEach(x => x.style.viewTransitionName = ''); const c = a.closest('.pro,.gama li'), i = c && $('.im img,.fo img', c); if (i) { const r = i.closest('.im,.fo').getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) i.closest('.im,.fo').style.viewTransitionName = 'foto'; } });
document.addEventListener('click', e => { const b = e.target.closest('[data-mete]'); if (b) cesta.mete(b.dataset.mete); });
const mb = $('.menu'), nv = $('.cab nav'); mb?.addEventListener('click', () => { const a = nv.classList.toggle('ab'); mb.setAttribute('aria-expanded', a); mb.setAttribute('aria-label', a ? 'Cerrar el menú' : 'Menú'); }); document.addEventListener('keydown', e => { if (e.key === 'Escape' && nv.classList.contains('ab')) { mb.click(); mb.focus(); } });
$$('form[data-muestra]').forEach(f => f.addEventListener('submit', e => { e.preventDefault(); let p = $('.hecho', f); if (!p) { p = document.createElement('p'); p.className = 'hecho'; p.setAttribute('role', 'status'); f.append(p); } p.textContent = f.dataset.muestra; }));
cuenta(); addEventListener('pageshow', e => { if (e.persisted) { cuenta(); $$('[style*=view-transition]').forEach(x => x.style.viewTransitionName = ''); } });
