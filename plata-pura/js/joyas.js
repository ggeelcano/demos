// Catálogo: lo que pasa al tocar. Qué joyas salen, en qué orden y de qué tamaño lo decide window.CAT, que va dentro de joyas.html
import { $, $$, panel, quieto } from './pp.js';
const { L, T, N, VARIOS, lee, cumple, puestos, pinta } = window.CAT;
const ba = $('.ba'), ti = $('.ti'), fa = $('#puestos'), CURVA = 'cubic-bezier(.2,.7,.2,1)', NADA = { familia: '', acabado: [], signo: [], precio: [], orden: '' };
const visibles = () => T.filter(li => { if (li.hidden) return; const r = li.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; });
const puesta = li => +getComputedStyle($('.f2', li)).opacity > .5; // ¿se está viendo la foto puesta?
let e = lee();

// ——— cambiar de estado: dirección, rejilla y panel
function guarda(n, como = 'replaceState') {
  e = { ...e, ...n }; const q = new URLSearchParams(); for (const k in N) if (String(e[k])) q.set(k, e[k]);
  const t = String(q).replaceAll('%2C', ','), s = t && '?' + t; history[s === location.search ? 'replaceState' : como](null, '', location.pathname + s);
}
const cambia = n => { guarda(n); mueve(() => { pinta(e); arriba(); }); cuadra(); };
// si ya se había bajado, la lista nueva empieza justo debajo de la barra
function arriba() { const y = $('.ct').getBoundingClientRect().bottom + scrollY - $('.cab').offsetHeight; if (scrollY > y) scrollTo({ top: y, behavior: 'instant' }); }

// ——— recolocar: las que siguen a la vista van de su sitio viejo al nuevo, las que se van se apagan donde estaban y las nuevas aparecen
let deja = [];
function mueve(f) {
  deja.splice(0).forEach(x => x()); if (quieto) return f();
  const antes = new Map(visibles().map(li => [li, [li.getBoundingClientRect(), $('.fo', li).getBoundingClientRect(), puesta(li)]])); f();
  const c = L.hidden ? null : L.getBoundingClientRect(); let k = 0; if (!c) return;
  for (const li of L.children) {
    const a = antes.get(li);
    if (li.hidden) {
      if (!a) continue; const r = a[0]; li.hidden = false;
      li.style.cssText = `position:absolute;grid-area:auto;z-index:-1;left:${r.left - c.left}px;top:${r.top - c.top}px;width:${r.width}px;height:${r.height}px;pointer-events:none`;
      const an = li.animate({ opacity: [1, 0] }, { duration: 220, easing: 'ease-out', fill: 'forwards' }), fin = () => { if (!an.id) { an.id = 'ya'; an.cancel(); li.hidden = true; li.style.cssText = ''; } };
      deja.push(fin); an.onfinish = fin; continue;
    }
    const r = li.getBoundingClientRect(), lejos = r.bottom < 0 || r.top > innerHeight, op = { duration: 480, easing: CURVA };
    if (!a) { if (!lejos) li.animate({ opacity: [0, 1] }, { duration: 300, delay: 40 + 26 * k++, easing: 'ease-out', fill: 'backwards' }); continue; }
    const [v, vf, p] = a, q = puesta(li); if (p !== q) $('.f2', li).animate({ opacity: [+p, +(lejos ? p : q)] }, { duration: lejos ? 220 : 400, easing: 'ease-in-out' });
    const desde = (v, r) => `translate(${v.left - r.left}px,${v.top - r.top}px) scale(${v.width / r.width},${v.height / r.height})`, m = desde(v, r);
    if (lejos) li.animate({ transformOrigin: ['0 0', '0 0'], transform: [m, m], opacity: [1, 0], zIndex: [-1, -1] }, { duration: 220, easing: 'ease-out' });
    else if (Math.abs(v.width - r.width) < 2 && Math.abs(v.height - r.height) < 2) { if (v.left !== r.left || v.top !== r.top) li.animate({ translate: [`${v.left - r.left}px ${v.top - r.top}px`, '0px 0px'] }, op); }
    else { // de normal a grande o al revés: crece la foto y el texto entra después
      const fo = $('.fo', li); fo.animate({ transformOrigin: ['0 0', '0 0'], transform: [desde(vf, fo.getBoundingClientRect()), 'none'] }, op);
      $$('.no,.pr', li).forEach(x => x.animate({ opacity: [0, 1] }, { duration: 260, delay: 200, fill: 'backwards' }));
    }
  }
}

// ——— Joya o Puesta: el cambio baja por la rejilla como una ola y cada foto se descubre cuando le llega
let olas = [];
function ola(ver) {
  olas.splice(0).forEach(a => a.cancel());
  const V = visibles().map(li => ({ li, r: $('.fo', li).getBoundingClientRect(), f1: $('.f1', li), f2: $('.f2', li), antes: puesta(li) }));
  guarda({ ver }); L.classList.add('ola'); pinta(e); if (quieto) return L.classList.remove('ola');
  const y = ba.getBoundingClientRect().bottom;
  for (const { li, r, f1, f2, antes } of V) {
    const p = puesta(li), op = { duration: 700, delay: Math.max(0, r.top - y) / innerHeight * 620 + r.left / innerWidth * 190, easing: 'cubic-bezier(.45,.05,.2,1)', fill: 'backwards' };
    if (p === antes) { olas.push((p ? f2 : f1).animate({ scale: [1, 1.05, 1] }, { ...op, duration: 1100, easing: 'ease-in-out' })); continue; } // ya estaba bien: solo la mece al pasar
    olas.push(f2.animate({ clipPath: p ? ['inset(0 0 100% 0)', 'inset(0 0 0% 0)'] : ['inset(0% 0 0 0)', 'inset(100% 0 0 0)'], opacity: [1, 1] }, op), (p ? f2 : f1).animate({ scale: [1.16, 1] }, { ...op, duration: 1000 }));
  }
  Promise.allSettled(olas.map(a => a.finished)).then(R => { if (R.every(x => x.status === 'fulfilled')) L.classList.remove('ola'); });
}
// las fotos que van a salir se preparan al acercar el dedo o el ratón
$('.ve').addEventListener('pointerover', () => visibles().forEach(li => $$('img', li).forEach(im => im.decode().catch(() => { }))), { passive: true });
ti.addEventListener('pointerover', v => { const a = v.target.closest('a'); if (a) T.filter(li => cumple(li, { ...e, tipo: tipo(a), familia: '' })).slice(0, 6).forEach(li => $$('img', li).forEach(im => im.loading = 'eager')); }, { passive: true });

// ——— barra
const tipo = a => new URL(a.href).searchParams.get('tipo') || '';
ti.addEventListener('click', v => { const a = v.target.closest('a'); if (!a || v.ctrlKey || v.metaKey || v.shiftKey) return; v.preventDefault(); cambia({ tipo: tipo(a), familia: '' }); centra(); });
const centra = () => { const a = $('[aria-current]', ti); if (a) ti.scrollTo({ left: a.offsetLeft - (ti.clientWidth - a.offsetWidth) / 2, behavior: quieto ? 'auto' : 'smooth' }); };
// los enlaces de la cabecera, del menú y del pie a este mismo catálogo no recargan la página: entran en el historial y la rejilla se recoloca
document.addEventListener('click', v => {
  const a = v.target.closest('a[href^="joyas.html"]'); if (!a || v.defaultPrevented || v.ctrlKey || v.metaKey || v.shiftKey) return;
  const n = lee(new URL(a.href).search); v.preventDefault(); a.closest('dialog')?.close(); guarda({ ...n, ver: n.ver || e.ver }, 'pushState'); mueve(() => { pinta(e); scrollTo({ top: 0, behavior: 'instant' }); }); cuadra(); centra();
  const h = $('#tit'); h.tabIndex = -1; h.focus({ preventScroll: true });
});
addEventListener('popstate', () => { e = lee(); pinta(e); cuadra(); centra(); });
$('.ve').addEventListener('click', v => { const b = v.target.closest('button'); if (b) ola(b.dataset.ver); });
$('.fi').addEventListener('click', abre); centra();
document.addEventListener('click', v => { if (v.target.closest('[data-limpia]')) { const p = v.target.closest('.panel'); cambia(NADA); if (!p) $('.fi').focus({ preventScroll: true }); } });
fa.addEventListener('click', v => {
  const b = v.target.closest('.qf'); if (!b) return; const { k, v: x } = b.dataset, i = $$('.qf', fa).indexOf(b);
  cambia({ [k]: VARIOS.includes(k) ? e[k].filter(y => y !== x) : '' }); const Q = $$('.qf', fa); (Q[Math.min(i, Q.length - 1)] || $('.fi')).focus({ preventScroll: true });
});
// en el móvil, al bajar se guarda la fila de los tipos y al subir vuelve
let y0 = scrollY, va = 0;
addEventListener('scroll', () => { const d = scrollY - y0; y0 = scrollY; va = d * va > 0 ? va + d : d; if (Math.abs(va) > 14) ba.classList.toggle('corta', va > 0 && ba.getBoundingClientRect().top <= $('.cab').offsetHeight + 1 && scrollY > 160); }, { passive: true });
ti.addEventListener('focusin', () => ba.classList.remove('corta'));

// ——— panel de filtros: cada cambio se aplica al momento
const GRUPOS = { orden: 'Ordenar', precio: 'Precio', signo: 'Lo que significa', acabado: 'Acabado' };
function abre() {
  const una = (k, v, t) => `<label><input type="${k === 'orden' ? 'radio' : 'checkbox'}" name="${k}" value="${v}">${t}${k === 'orden' ? '' : '<small></small>'}</label>`;
  const d = panel('filtros', 'filtra', 'Filtrar y ordenar', `<form>${Object.entries(GRUPOS).map(([k, t]) => `<fieldset><legend>${t}</legend><div${k === 'signo' ? ' class="dos"' : ''}>${k === 'orden' ? una(k, '', 'Destacadas') : ''}${Object.entries(N[k]).map(([v, n]) => una(k, v, n)).join('')}</div></fieldset>`).join('')}<div class="pf"><button class="b an" type="button" data-cierra></button><button class="li" type="button" data-limpia>Quitar todo</button><p class="vh" role="status"></p></div></form>`);
  d.onchange = () => { const f = new FormData($('form', d)); cambia({ orden: f.get('orden') || '', ...Object.fromEntries(VARIOS.map(k => [k, f.getAll(k)])) }); };
  cuadra(); d.abre();
}
function cuadra() {
  const d = $('#filtros'); if (!d) return; const n = T.filter(li => cumple(li, e)).length, t = n ? `Ver ${n} ${n === 1 ? 'joya' : 'joyas'}` : 'Ninguna joya con todo eso';
  for (const x of $$('input', d)) {
    x.checked = x.name === 'orden' ? x.value === e.orden : e[x.name].includes(x.value); if (x.name === 'orden') continue;
    const c = T.filter(li => cumple(li, { ...e, [x.name]: [x.value] })).length; x.nextElementSibling ? x.nextElementSibling.textContent = c : 0; x.disabled = !c && !x.checked;
  }
  $('.b', d).textContent = t; $('[role=status]', d).textContent = t; $('.pf .li', d).hidden = !puestos(e, Object.keys(NADA)).length;
}
