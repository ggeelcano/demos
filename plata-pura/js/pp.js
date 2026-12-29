// Común a todas las páginas: menú, buscador, cesta y formularios de muestra
import { JOYAS } from './datos.js';
import { SIGNOS, TIPOS, euros, foto, opciones } from './ui.js';
export const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
export const busca = id => JOYAS.find(j => j.id === id);
export const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const llano = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
// ——— cesta: [{ id, op: { talla, perla, cordon }, n }]
const K = 'pp_cesta', lee = () => { try { return JSON.parse(localStorage.getItem(K)) || []; } catch { return []; } };
export const cesta = {
  get lista() { return lee().filter(l => busca(l.id) && l.n > 0); },
  get piezas() { return this.lista.reduce((s, l) => s + l.n, 0); },
  get total() { return this.lista.reduce((s, l) => s + busca(l.id).precio * l.n, 0); },
  guarda(l) { try { localStorage.setItem(K, JSON.stringify(l)); } catch { } cuenta(); document.dispatchEvent(new Event('cesta')); },
  mete(id, op = {}, n = 1) { const l = this.lista, k = JSON.stringify(op), q = l.find(x => x.id === id && JSON.stringify(x.op || {}) === k); q ? q.n += n : l.push({ id, op, n }); this.guarda(l); abreBolsa(`${busca(id).nombre} está en tu cesta`); },
  pon(i, n) { const l = this.lista; if (!l[i]) return; l[i].n = Math.max(0, Math.min(9, n)); this.guarda(l.filter(x => x.n)); }
};
export const lineas = () => cesta.lista.map((l, i) => { const j = busca(l.id), op = opciones(l.op || {}); return `<li>${foto(j, j[(l.op?.perla || '').toLowerCase()] || j.foto, { medidas: '92px', alt: '' })}<div><h3><a href="joya.html?id=${j.id}">${j.nombre}</a></h3>${op ? `<p class="op">${op}</p>` : ''}</div><b style="font-weight:500">${euros(j.precio * l.n)}</b><div class="pie1"><span class="can"><button type="button" data-i="${i}" data-n="-1" aria-label="Una unidad menos de ${j.nombre}">−</button><output>${l.n}</output><button type="button" data-i="${i}" data-n="1" aria-label="Una unidad más de ${j.nombre}">+</button></span><button class="li" type="button" data-i="${i}" data-n="0" aria-label="Quitar ${j.nombre}">Quitar</button></div></li>`; }).join('');
// los botones de más, menos y quitar valen en el panel y en la página de la cesta
document.addEventListener('click', e => { const b = e.target.closest('.lin [data-n]'); if (!b?.isConnected) return; const i = +b.dataset.i, n = +b.dataset.n, c = b.closest('.lin'), z = c.parentElement; cesta.pon(i, n ? cesta.lista[i].n + n : 0); requestAnimationFrame(() => { const s = $(`.lin [data-i="${i}"][data-n="${n}"]`, z) || $('.lin button', z) || $('h1,h2', z.closest('dialog,main')); if (s && !/^(A|BUTTON)$/.test(s.tagName)) s.tabIndex = -1; s?.focus({ preventScroll: true }); }); });
function cuenta() { const n = cesta.piezas, a = $('[data-bolsa]'); if (!a) return; $('b', a).textContent = n || ''; a.setAttribute('aria-label', n ? `Cesta, ${n} ${n === 1 ? 'joya' : 'joyas'}` : 'Cesta vacía'); }
// ——— paneles: el navegador ya se ocupa del foco y de Escape
export function panel(id, clase, titulo, dentro) { let d = $('#' + id); if (!d) { d = document.createElement('dialog'); d.id = id; d.className = 'panel ' + clase; d.setAttribute('aria-labelledby', id + 'T'); d.innerHTML = `<div class="pc"><h2 id="${id}T"></h2><button class="ic" type="button" data-cierra aria-label="Cerrar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div><div class="pm"></div>`; document.body.append(d); let t = 0; d.addEventListener('click', e => { if (e.target.closest('[data-cierra]') || (e.target === d && performance.now() - t > 500)) d.close(); }); d.abre = () => { t = performance.now(); if (!d.open) d.showModal(); d.scrollTop = 0; }; } $('h2', d).textContent = titulo; if (dentro !== undefined) $('.pm', d).innerHTML = dentro; return d; }
function pintaBolsa() { const d = $('#bolsa'); if (!d) return; $('.pm', d).innerHTML = cesta.piezas ? `<ul class="lin">${lineas()}</ul><div class="suma" style="margin-top:14px"><span>Envío a la Península</span><span>Gratis</span></div><div class="suma to"><span>Total</span><span>${euros(cesta.total)}</span></div><a class="b an" href="cesta.html" style="margin-top:18px">Terminar la compra</a><p style="text-align:center;margin-top:10px"><button class="li" type="button" data-cierra>Seguir mirando</button></p>` : `<p>Cuando elijas una joya, la verás aquí.</p><a class="b" href="joyas.html" style="margin-top:18px">Ver las joyas</a>`; }
export function abreBolsa(t = 'Tu cesta') { const d = panel('bolsa', '', t); pintaBolsa(); d.abre(); }
document.addEventListener('cesta', pintaBolsa);
const CATS = { anillos: 'anillo-trenzado', pulseras: 'pulsera-trenza', pendientes: 'pendiente-circulo', colgantes: 'colgante-origen' };
document.addEventListener('click', e => {
  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
  if (e.target.closest('[data-bolsa]') && !/cesta\.html$/.test(location.pathname)) { e.preventDefault(); abreBolsa(); }
  if (e.target.closest('[data-menu]')) panel('menu', 'iz', 'Joyas', `<nav aria-label="Menú"><ul class="cats">${Object.entries(TIPOS).map(([k, n]) => { const j = busca(CATS[k]); return `<li><a href="joyas.html?tipo=${k}">${foto(j, j.puesta, { medidas: '76px', alt: '' })}${n}</a></li>`; }).join('')}</ul><div class="mas"><a href="joyas.html">Ver todas las joyas</a><a href="index.html#significado">Elegir por lo que significa</a><a href="talla.html">Saber tu talla</a><a href="taller.html">El taller</a><a href="ayuda.html">Envíos, devoluciones y cuidado</a></div></nav>`).abre();
  if (e.target.closest('[data-busca]')) abreBusca();
  // la foto que se pulsa es la que crece hasta su ficha
  const a = e.target.closest('.jo a, .crece'); if (a) { $$('[style*=view-transition-name]').forEach(x => x.style.viewTransitionName = ''); const im = $$('img', a).filter(x => getComputedStyle(x).opacity > .5).pop() || $('img', a); if (im) { im.style.viewTransitionName = 'joya'; try { sessionStorage.setItem('pp_foto', im.currentSrc.match(/([^/]+?)(-m)?\.webp/)[1]); } catch { } } }
});
function abreBusca() {
  const d = panel('buscador', 'busca', 'Buscar'); if (!$('input', d)) {
    $('.pm', d).innerHTML = `<label class="vh" for="q">Qué buscas</label><input class="cam" id="q" type="text" inputmode="search" placeholder="Trenza, perla, luna…" autocomplete="off" enterkeyhint="search"><p class="g" role="status" style="margin-top:14px"></p><ul></ul>`; const q = $('input', d), pinta = () => {
      const t = llano(q.value.trim()).split(/\s+/).filter(Boolean), L = t.length ? JOYAS.filter(j => { const s = llano([j.nombre, TIPOS[j.tipo], j.piedra || '', j.acabado, ...(j.opciones?.perla || []), ...j.significado.map(x => SIGNOS[x]), j.texto].join(' ')); return t.every(x => s.includes(x.replace(/s$/, ''))); }).sort((a, b) => llano(b.nombre).includes(t[0]) - llano(a.nombre).includes(t[0])) : JOYAS.filter(j => ['anillo-entrelazo', 'colgante-origen', 'pulsera-trenza', 'pendiente-circulo'].includes(j.id));
      $('p', d).textContent = t.length ? (L.length ? `${L.length} ${L.length === 1 ? 'joya' : 'joyas'}` : 'No hay ninguna joya con eso. Prueba con el nombre, la piedra o lo que significa.') : 'Iconos de Plata Pura'; $('ul', d).innerHTML = L.slice(0, 20).map(j => `<li><a href="joya.html?id=${j.id}">${foto(j, j.foto, { medidas: '72px', alt: '' })}<span>${j.nombre}</span><span class="g">${j.agotado ? 'Agotado' : euros(j.precio)}</span></a></li>`).join('');
    }; q.addEventListener('input', pinta); pinta();
  } d.abre(); $('input', d).focus();
}
// formularios de muestra: comprueban lo que se escribe y avisan de que no se envía nada
export const muestra = f => f.addEventListener('submit', e => { e.preventDefault(); let p = $('.hecho', f); if (!p) { p = document.createElement('p'); p.className = 'hecho'; p.setAttribute('role', 'status'); f.append(p); } p.textContent = f.dataset.muestra; p.scrollIntoView({ block: 'nearest', behavior: quieto ? 'auto' : 'smooth' }); });
$$('form[data-muestra]').forEach(muestra);
cuenta(); addEventListener('pageshow', e => { if (e.persisted) { cuenta(); $$('dialog[open]').forEach(d => d.close()); document.dispatchEvent(new Event('cesta')); } });
