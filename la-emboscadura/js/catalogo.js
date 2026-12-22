/* Catálogo y blog: filtros, búsqueda y orden */
(() => {
const { $, $$, R, D, plano, buscar } = Emb, quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
function reordenar(lista, cambia) { // FLIP: las cubiertas viajan a su sitio nuevo
  const vis = [...lista.children].filter(l => !l.hidden), antes = new Map(vis.map(l => [l, l.getBoundingClientRect()])); cambia(); if (quieto) return;
  const alto = innerHeight;
  for (const l of lista.children) { if (l.hidden) continue; const d = l.getBoundingClientRect(), a = antes.get(l); if (d.top > alto * 1.5 && (!a || a.top > alto * 1.5)) continue;
    if (!a) l.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' });
    else if (a.left !== d.left || a.top !== d.top) l.animate([{ transform: `translate(${a.left - d.left}px,${a.top - d.top}px)` }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.2,.7,.2,1)' }); }
}
const f = $('[data-filtros]');
if (f) {
  const ul = $('[data-rejilla]'), lis = new Map($$('.obra', ul).map(l => [l.dataset.k, l])), orig = new Map(D.obras.map(o => { const l = lis.get(o.k), i = $('.cubierta img', l); return [o.k, { src: i.getAttribute('src'), w: i.width, h: i.height, cls: $('.cubierta', l).className, href: $('a', l).getAttribute('href') }]; }));
  const u = new URLSearchParams(location.search), v = k => u.get(k) || '';
  if (v('formato')) { const r = $(`[name=formato][value="${CSS.escape(v('formato'))}"]`, f); if (r) r.checked = true; } f.q.value = v('q'); if ([...f.orden.options].some(o => o.value === v('orden'))) f.orden.value = v('orden'); f.oferta.checked = v('oferta') === '1';
  const BASE = [...lis.keys()].map(k => D.obras.find(o => o.k === k));
  const enF = (o, fo) => fo === 'todo' ? o.fm : fo === 'camiseta' ? (o.tipo === 'camiseta' ? o.fm : []) : fo === 'otros' ? (o.tipo && o.tipo !== 'camiseta' ? o.fm : []) : fo === 'ebook' && o.k === 'aprendiendo' ? [] : o.fm.filter(x => x[0] === fo); // su eBook es el de la Historia general
  const UN = { todo: ['título', 'títulos'], papel: ['título en papel', 'títulos en papel'], ebook: ['título en eBook', 'títulos en eBook'], audio: ['título en audiolibro', 'títulos en audiolibro'], camiseta: ['camiseta', 'camisetas'], otros: ['artículo', 'artículos'] };
  function aplicar(anima = true) {
    const fo = f.formato.value, t = f.q.value.trim(), or = f.orden.value, of = f.oferta.checked, casan = t ? new Set(buscar(t).obras.map(o => o.k)) : null;
    let vis = BASE.filter(o => (!casan || casan.has(o.k)) && enF(o, fo).some(x => !of || x[1] < x[2]));
    const pre = o => Math.min(...enF(o, fo).filter(x => !of || x[1] < x[2]).map(x => x[1]));
    if (or === 'barato') vis.sort((a, b) => pre(a) - pre(b)); if (or === 'caro') vis.sort((a, b) => pre(b) - pre(a));
    if (or === 'nuevo') vis.sort((a, b) => (b.anio || 0) - (a.anio || 0)); if (or === 'viejo') vis.sort((a, b) => (a.anio || 9999) - (b.anio || 9999));
    const cambia = () => {
      const s = new Set(vis.map(o => o.k)); for (const o of D.obras) lis.get(o.k).hidden = !s.has(o.k);
      for (const o of vis) { const l = lis.get(o.k), i = $('.cubierta img', l), c = $('.cubierta', l), g = orig.get(o.k); ul.append(l);
        if ((fo === 'ebook' || fo === 'audio') && !o.tipo) { const x = enF(o, fo)[0]; i.src = 'img/' + x[4] + '.webp'; i.removeAttribute('width'); i.removeAttribute('height'); c.className = 'cubierta' + (fo === 'audio' ? ' c-audio' : ''); } else { i.src = g.src; i.width = g.w; i.height = g.h; c.className = g.cls; }
        $$('a', l).forEach(a => { a.href = g.href + (['ebook', 'audio', 'papel'].includes(fo) ? '?formato=' + fo : ''); }); $$('.o-f li', l).forEach(p => { const n = plano(p.firstElementChild.textContent); p.style.display = !['papel', 'ebook', 'audio'].includes(fo) || n.startsWith(fo) ? '' : 'none'; }); }
    };
    anima ? reordenar(ul, cambia) : cambia();
    const filtra = t || of; $('[data-n]').textContent = `${vis.length} ${UN[fo][vis.length === 1 ? 0 : 1]}${t ? ` con «${t}»` : ''}${of ? ' con precio rebajado' : ''}`; $('[data-n]').hidden = !vis.length; $('[data-vacio]').hidden = !!vis.length;
    const p = new URLSearchParams(); if (fo !== 'todo') p.set('formato', fo); if (t) p.set('q', t); if (or) p.set('orden', or); if (of) p.set('oferta', '1'); history.replaceState(null, '', location.pathname + (p.size ? '?' + p : ''));
  }
  let es; f.addEventListener('input', ev => { clearTimeout(es); if (ev.target.name === 'q') es = setTimeout(aplicar, 160); else aplicar(); }); f.addEventListener('submit', ev => { ev.preventDefault(); aplicar(); });
  $('[data-limpia]')?.addEventListener('click', () => { f.reset(); f.q.value = ''; f.oferta.checked = false; f.orden.value = ''; $('[name=formato][value=todo]', f).checked = true; aplicar(); f.q.focus(); });
  aplicar(false);
}
const b = $('[data-blog]');
if (b) { const ul = $('.ents-l'); b.addEventListener('input', () => { const c = b.cat.value; reordenar(ul, () => { for (const l of ul.children) l.hidden = !!c && l.dataset.cat !== c; }); }); b.addEventListener('submit', e => e.preventDefault()); }
})();
