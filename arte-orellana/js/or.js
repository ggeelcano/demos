(function () {
  const D = window.OR, IVA = .21, E = 'eric-dewambrechies';
  const eur = n => (Math.round(n * 100) % 100 ? n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' }) : n.toLocaleString('es-ES', { maximumFractionDigits: 0, useGrouping: 'always' })) + ' €';
  let ne = 0;
  const obras = D.O.map((o, i) => { const a = D.A[o[1]], x = { i, id: o[0], aid: a[0], a: a[1], t: o[2], ano: o[3], papel: o[4], ed: o[5], ref: o[6], neto: o[7], pvp: Math.round(o[7] * (1 + IVA) * 100) / 100, vend: !!(o[8] & 1), esc: !!(o[8] & 2), w: o[11], h: o[12], alto: o[13], ancho: o[14] };
    if (a[0] === E) { const k = ++ne; x.n = k; x.w = 1000; x.h = 700; x.s = `img/e${k}-m.webp`; x.m = x.s; x.g = `img/e${k}.webp`; x.mapa = `img/t-e${k}.png`; } else { x.s = D.U + o[9] + o[10][0]; x.m = D.U + o[9] + o[10][1]; x.g = D.U + o[9] + o[10][2]; }
    x.ed = /^\d+$/.test(x.ed) ? (x.ed === '1' ? 'Obra única' : x.ed + ' ejemplares') : x.ed; return x; });
  const id = {}; obras.forEach(o => id[o.id] = o);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const alt = o => `${o.t}, de ${o.a}`, med = o => o.papel ? o.papel + ' cm' : '';
  const precio = o => o.vend ? '<span class="pto" aria-hidden="true"></span>Vendida' : o.pvp ? eur(o.pvp) : 'Precio a consultar';
  const url = o => 'obra.html?o=' + o.id;
  const tarjeta = (o, esca) => { const e = esca && o.alto ? ` style="width:${(o.ancho * esca).toFixed(0)}px;height:${(o.alto * esca).toFixed(0)}px"` : '';
    return `<a class="ob" href="${url(o)}" data-o="${o.id}"><span class="f${o.esc ? ' es' : ''}"><img src="${o.s}" alt="${esc(alt(o))}" loading="lazy" width="${o.w}" height="${o.h}"${e}></span><strong>${esc(o.a)}</strong><em>${esc(o.t)}</em><small>${med(o)}</small><span class="pr">${precio(o)}</span></a>`; };
  const lee = () => { try { return JSON.parse(localStorage.getItem('or5_cesta') || '[]').filter(x => id[x]); } catch { return []; } }, pon = L => { try { localStorage.setItem('or5_cesta', JSON.stringify(L)); } catch { } cuenta(); };
  const cuenta = () => { const n = lee().length, b = document.querySelector('.ic b'); if (b) { b.textContent = n || ''; b.parentNode.setAttribute('aria-label', n ? `Cesta, ${n} ${n === 1 ? 'obra' : 'obras'}` : 'Cesta vacía'); } };
  window.OR5 = { obras, id, E, eur, esc, alt, med, precio, url, tarjeta, cesta: lee, guarda: pon, A: D.A, sin: s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), param: k => new URLSearchParams(location.search).get(k) };
  cuenta(); addEventListener('storage', cuenta); addEventListener('pageshow', cuenta);
  // cabecera
  const nav = document.querySelector('.cab nav'), me = document.querySelector('.menu'), bb = document.querySelector('.bbus'), bu = document.querySelector('.busca');
  me.onclick = () => { const s = nav.classList.toggle('ab'); me.setAttribute('aria-expanded', s); bu.hidden = true; bb.setAttribute('aria-expanded', false); };
  bb.onclick = () => { bu.hidden = !bu.hidden; bb.setAttribute('aria-expanded', !bu.hidden); nav.classList.remove('ab'); me.setAttribute('aria-expanded', false); if (!bu.hidden) bu.querySelector('input').focus(); };
  addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (nav.classList.contains('ab')) { me.click(); me.focus(); } if (!bu.hidden) { bb.click(); bb.focus(); } });
  document.querySelectorAll('form[data-muestra]').forEach(f => f.addEventListener('submit', e => { e.preventDefault(); const p = document.createElement('p'); p.tabIndex = -1; p.setAttribute('role', 'status'); p.textContent = f.dataset.muestra; f.replaceChildren(p); p.focus(); }));
  // la obra viaja de una página a la siguiente
  addEventListener('click', e => { const a = e.target.closest('a[data-o]'); if (!a || e.ctrlKey || e.metaKey) return; document.querySelectorAll('[style*=view-transition]').forEach(x => x.style.viewTransitionName = ''); const i = a.querySelector('img'); if (i) i.style.viewTransitionName = 'obra'; });
  addEventListener('pageshow', e => { if (e.persisted) document.querySelectorAll('a[data-o] img').forEach(x => x.style.viewTransitionName = ''); });
  // lista de artistas, con una obra que asoma al pasar
  const li = document.querySelector('.nom');
  if (li) { const O = D.A.map((a, i) => a).sort((x, y) => { const k = s => OR5.sin(s[1].split(' ').slice(s[1].split(' ').length > 2 && /^(José|María|Miguel Ángel|Javier|Luis Pérez|Carlos)/.test(s[1]) ? (/^(José|María|Miguel Ángel)/.test(s[1]) ? 2 : 1) : 1).join(' ')); return k(x).localeCompare(k(y), 'es'); });
    li.innerHTML = O.map(a => `<li><a href="artista.html?a=${a[0]}" data-a="${a[0]}">${a[1]}${a[2] ? `<span>${a[2]}</span>` : ''}</a></li>`).join('');
    if (matchMedia('(hover:hover) and (min-width:820px)').matches) { const v = document.createElement('div'); v.className = 'asoma'; v.setAttribute('aria-hidden', 'true'); v.innerHTML = '<img alt="">'; document.body.append(v); let x = 0, y = 0, vx = 0, vy = 0, on = false;
      const mueve = () => { vx += (x - vx) * .16; vy += (y - vy) * .16; v.style.transform = `translate(${vx}px,${vy}px) rotate(${Math.max(-7, Math.min(7, (x - vx) * .06))}deg)`; if (on) requestAnimationFrame(mueve); };
      li.addEventListener('pointerover', e => { const a = e.target.closest('a'); if (!a) return; const o = obras.find(o => o.aid === a.dataset.a && !o.esc) || obras.find(o => o.aid === a.dataset.a); if (!o) { v.style.opacity = 0; return; } v.firstChild.src = o.s; v.style.opacity = 1; if (!on) { on = true; vx = x; vy = y; mueve(); } });
      li.addEventListener('pointermove', e => { x = Math.min(innerWidth - 250, e.clientX + 24); y = Math.min(innerHeight - 270, Math.max(10, e.clientY - 120)); if (!vx) { vx = x; vy = y; } }); li.addEventListener('pointerleave', () => { v.style.opacity = 0; on = false; }); } }
})();
