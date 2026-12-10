/* Tienda Pharmadis: carrito, buscador, portada, selector de medidor, filtros, ficha y pedido profesional. Datos en js/datos.js */
(() => {
  'use strict';
  const { prods: P, medidores: MEDS, param: PAR, wa: WA, mail: MAIL } = window.PH;
  const R = document.documentElement.dataset.rel || '';
  const $ = (s, b = document) => b.querySelector(s), $$ = (s, b = document) => [...b.querySelectorAll(s)];
  const eur = v => v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' €';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const url = id => `${R}producto/${P[id].u}.html`;
  const foto = (id, f) => `${R}img/p/${f || P[id].f}-m.webp`;
  const precioDe = (id, v) => P[id].v ? P[id].v[v || 0][1] : P[id].p;
  const waURL = t => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
  const menos = '<button type="button" data-d="-1" aria-label="Quitar uno">−</button>', mas = '<button type="button" data-d="1" aria-label="Añadir uno">+</button>';

  /* Carrito: lista de {id, v, q} */
  const CL = 'cesta-pharmadis';
  const leer = () => { try { return JSON.parse(localStorage.getItem(CL) || '[]').filter(x => P[x.id]); } catch { return []; } };
  const guardar = c => { try { localStorage.setItem(CL, JSON.stringify(c)); } catch { /* sin almacenamiento */ } contar(c); };
  const contar = (c = leer()) => { const n = c.reduce((a, x) => a + x.q, 0); $$('[data-n]').forEach(e => { e.textContent = n; e.hidden = !n; }); };
  const meter = (id, v = 0, q = 1) => { const c = leer(), y = c.find(x => x.id === id && x.v === v); if (y) y.q = Math.min(999, y.q + q); else c.push({ id, v, q }); guardar(c); };
  const nombre = (id, v) => P[id].n + (P[id].v ? ', ' + P[id].v[v || 0][0].toLowerCase() : '');
  const texto = ls => ls.map(x => `- ${P[x.id].ref ? 'Ref. ' + P[x.id].ref + ' · ' : ''}${nombre(x.id, x.v)} · ${x.q} ud.`).join('\n');
  let tTost;
  const tostada = (t, enlace = true) => { const e = $('.tostada'); e.innerHTML = `<span>${esc(t)}</span>${enlace ? `<a href="${R}cesta.html">Ver carrito</a>` : ''}`; e.classList.add('on'); clearTimeout(tTost); tTost = setTimeout(() => e.classList.remove('on'), 4200); };
  contar();
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-add]'); if (!b) return;
    const id = +b.dataset.add; meter(id); tostada(P[id].p == null ? 'Añadido para pedir presupuesto' : 'Añadido al carrito');
  });

  /* Menú del móvil */
  const menu = $('#menu');
  if (menu) { $('.ham').addEventListener('click', () => menu.showModal()); menu.addEventListener('click', e => { if (e.target === menu || e.target.closest('.cerrar')) menu.close(); }); }

  /* Buscador con sugerencias */
  const busca = $('.cab .busca');
  if (busca) {
    const inp = $('input', busca), sug = $('.sug', busca), IDX = Object.keys(P).map(id => [id, norm([P[id].n, P[id].marca, P[id].ref, P[id].cat].join(' '))]);
    const pinta = () => {
      const q = norm(inp.value.trim()).split(/\s+/).filter(Boolean);
      if (!q.length || q.join('').length < 2) { sug.hidden = true; return; }
      const r = IDX.filter(([, t]) => q.every(w => t.includes(w)));
      sug.innerHTML = r.length ? r.slice(0, 6).map(([id]) => `<a href="${url(id)}"><img src="${foto(id)}" alt="" width="46" height="46"><span>${esc(P[id].n)}<small>${P[id].ref ? 'Ref. ' + P[id].ref : P[id].marca}</small></span><b>${P[id].p == null ? '' : (P[id].v ? 'desde ' : '') + eur(precioDe(id))}</b></a>`).join('') : '<p>No hay nada con ese nombre.</p>';
      sug.hidden = false;
    };
    inp.addEventListener('input', pinta); inp.addEventListener('focus', pinta);
    document.addEventListener('click', e => { if (!busca.contains(e.target)) sug.hidden = true; });
    busca.addEventListener('keydown', e => { if (e.key === 'Escape') { sug.hidden = true; inp.focus(); } });
    busca.addEventListener('focusout', e => { if (e.relatedTarget && !busca.contains(e.relatedTarget)) sug.hidden = true; });
    const q0 = new URLSearchParams(location.search).get('q'); if (q0 && document.body.dataset.p === 'tienda') inp.value = q0;
  }

  /* Portada: un medidor, seis análisis */
  const hero = $('[data-hero]');
  if (hero) {
    const bs = $$('.par button', hero), pausa = $('.pausa', hero); let i = 0, reloj;
    const pon = k => {
      i = k; const d = PAR[k];
      bs.forEach((b, j) => b.setAttribute('aria-pressed', j === k));
      $$('.hero-foto img', hero).forEach(m => m.classList.toggle('on', m.dataset.k === d.k));
      $('[data-rot]', hero).textContent = d.t;
      for (const c of ['s', 'm', 'r']) $(`[data-h=${c}]`, hero).textContent = d[c];
      $('[data-h=p]', hero).textContent = eur(P[d.id].p); $('[data-h=l]', hero).textContent = `Caja de ${d.uds}`;
    };
    const parar = () => { clearInterval(reloj); reloj = 0; pausa.dataset.parado = 1; pausa.setAttribute('aria-label', 'Seguir pasando los análisis'); };
    const andar = () => { clearInterval(reloj); reloj = setInterval(() => pon((i + 1) % PAR.length), 3200); delete pausa.dataset.parado; pausa.setAttribute('aria-label', 'Parar el pase de análisis'); };
    bs.forEach((b, j) => b.addEventListener('click', () => { parar(); pon(j); }));
    pausa.addEventListener('click', () => reloj ? parar() : andar());
    pon(0); if (matchMedia('(prefers-reduced-motion:reduce)').matches) parar(); else andar();
  }

  /* Tu medidor y sus tiras */
  const sel = $('[data-medidor]');
  if (sel) {
    const lista = $('[data-lista]', sel), res = $('[data-res]', sel), tot = $('[data-tot]', sel), av = $('.aviso', sel);
    let M = MEDS[0], q = {}, v = {};
    const ids = () => [M.id, ...M.t], lineas = () => ids().filter(id => q[id]).map(id => ({ id, v: v[id] || 0, q: q[id] }));
    const fila = (id, esMed) => {
      const p = P[id], o = v[id] || 0;
      return `<div class="fila${esMed ? ' fila-med' : ''}" data-id="${id}"><a href="${url(id)}" tabindex="-1" aria-hidden="true"><img src="${foto(id, p.v && p.v[o][2])}" alt="" width="72" height="72"></a><div class="fila-n"><a href="${url(id)}">${esc(p.n).replace(/Multicare-IN( PRO)?/, n => `<span class="nb">${n}</span>`)}</a><small>${esMed ? esc(p.corta) : (p.uds ? `Caja de ${p.uds}` : '') + (p.ref ? `${p.uds ? ' · ' : ''}Ref. ${p.ref}` : '')}</small></div><div class="fila-o">${p.v ? `<div class="ops" role="group" aria-label="Formato">${p.v.map((x, j) => `<button type="button" data-v="${j}" aria-pressed="${j === o}">${x[0]}</button>`).join('')}</div>` : ''}</div><b>${eur(precioDe(id, o))}</b><div class="cant">${menos}<span aria-live="polite">${q[id] || 0}</span>${mas}</div></div>`;
    };
    const resumen = () => {
      const l = lineas(); let t = 0;
      res.innerHTML = l.length ? l.map(x => { const s = precioDe(x.id, x.v) * x.q; t += s; return `<div class="rl"><span>${x.q} × ${esc(nombre(x.id, x.v))}</span><b>${eur(s)}</b></div>`; }).join('') : '<p class="vacio">Pulsa + en lo que necesites.</p>';
      tot.hidden = !l.length; tot.innerHTML = `<span>Total</span><span>${eur(t)}</span>`;
    };
    const pinta = () => { lista.innerHTML = fila(M.id, true) + M.t.map(id => fila(id)).join('') + (M.nota ? `<p class="nota">${esc(M.nota)}${M.preg ? ` <a class="enlace" href="${waURL('Hola, tengo un ' + M.n + ' y quería preguntar por sus tiras.')}" target="_blank" rel="noopener">Preguntar por WhatsApp</a>` : ''}</p>` : ''); resumen(); };
    $$('.med', sel).forEach(b => b.addEventListener('click', () => { M = MEDS.find(m => m.k === b.dataset.m); $$('.med', sel).forEach(x => x.setAttribute('aria-pressed', x === b)); av.textContent = ''; pinta(); }));
    lista.addEventListener('click', e => {
      const f = e.target.closest('[data-id]'), b = e.target.closest('button'); if (!f || !b) return;
      const id = +f.dataset.id; av.textContent = '';
      if (b.dataset.d) q[id] = Math.max(0, Math.min(99, (q[id] || 0) + +b.dataset.d)); else { v[id] = +b.dataset.v; if (!q[id]) q[id] = 1; }
      pinta(); const s = b.dataset.d ? `[data-d="${b.dataset.d}"]` : `[data-v="${b.dataset.v}"]`; $(`[data-id="${id}"] ${s}`, lista).focus({ preventScroll: true });
    });
    $('[data-al-carro]', sel).addEventListener('click', () => { const l = lineas(); if (!l.length) { av.textContent = 'Pulsa antes + en lo que necesites.'; return; } l.forEach(x => meter(x.id, x.v, x.q)); q = {}; pinta(); tostada('Añadido al carrito'); });
    $('[data-prof]', sel).addEventListener('click', () => { const l = lineas(); if (!l.length) { av.textContent = 'Pulsa antes + en lo que necesites.'; return; } window.open(waURL('Hola, soy profesional y querría mi código de precio para este pedido:\n\n' + texto(l)), '_blank', 'noopener'); });
    pinta();
  }

  /* Tienda: categoría, marca, precio y orden */
  if (document.body.dataset.p === 'tienda') {
    const u = new URLSearchParams(location.search), c = u.get('c') || '', s = u.get('s') || '', q = norm(u.get('q') || '').split(/\s+/).filter(Boolean);
    const CATS = window.PH.cats, cat = CATS.find(x => x.id === c), sub = cat && cat.subs.find(x => x[0] === s), g = $('[data-rejilla]'), cards = $$('.card', g);
    const tit = sub ? sub[1] : cat ? cat.n : q.length ? `Resultados para «${u.get('q')}»` : 'Toda la tienda';
    $('[data-tit]').textContent = tit; document.title = tit + ' | Pharmadis';
    $('[data-sub]').textContent = cat && !sub ? cat.d : ''; $('[data-sub]').hidden = !(cat && !sub);
    const mg = $('[data-miga]'); if (cat) mg.innerHTML = `<a href="index.html">Inicio</a><span>/</span><a href="tienda.html">Tienda</a><span>/</span>${sub ? `<a href="tienda.html?c=${c}">${esc(cat.n)}</a><span>/</span>${esc(sub[1])}` : esc(cat.n)}`;
    $$('.filtros [data-c]').forEach(a => { const on = a.dataset.c === c; if (on && !s) a.setAttribute('aria-current', 'page'); const sb = a.nextElementSibling; if (sb && sb.classList.contains('sub')) sb.hidden = !on; });
    $$('.filtros [data-s]').forEach(a => { if (a.dataset.s === s) a.setAttribute('aria-current', 'page'); });
    const base = cards.filter(k => (!c || k.dataset.c === c) && (!s || k.dataset.s === s) && q.every(w => k.dataset.t.includes(w)));
    const marcas = [...new Set(base.map(k => k.dataset.m))].sort();
    $('[data-marcas]').innerHTML = marcas.map(m => `<label><input type="checkbox" value="${esc(m)}">${esc(m)}</label>`).join('');
    const dentro = (k, r) => { const p = k.dataset.p === '' ? null : +k.dataset.p; return r === 'c' ? p == null : p != null && p >= +r.split('-')[0] && p < +r.split('-')[1]; };
    $$('[data-precios] input').forEach(i => { if (!base.some(k => dentro(k, i.value))) i.closest('label').hidden = true; });
    $$('[data-caja]').forEach(b => { b.hidden = base.length < 2 || $$('label:not([hidden])', b).length < 2; });
    const aplica = () => {
      const ms = $$('[data-marcas] :checked').map(x => x.value), rs = $$('[data-precios] :checked').map(x => x.value), o = $('[data-orden]').value; let n = 0;
      cards.forEach(k => { const ok = base.includes(k) && (!ms.length || ms.includes(k.dataset.m)) && (!rs.length || rs.some(r => dentro(k, r))); k.hidden = !ok; if (ok) n++; });
      const val = k => k.dataset.p === '' ? 1e9 : +k.dataset.p;
      [...cards].sort((a, b) => o === 'p' ? val(a) - val(b) : o === 'pd' ? (val(b) % 1e9) - (val(a) % 1e9) : o === 'n' ? a.dataset.t.localeCompare(b.dataset.t) : cards.indexOf(a) - cards.indexOf(b)).forEach(k => g.append(k));
      $('[data-cuantos]').textContent = n === 1 ? '1 producto' : n + ' productos'; $('.nada').hidden = n > 0 || !!(cat && !base.length);
    };
    $$('.fam').forEach(f => { f.hidden = f.dataset.cat !== c || !!s; });
    if (cat && !base.length) { $('.tienda-barra').hidden = true; g.hidden = true; }
    $('.filtros').addEventListener('change', aplica); $('[data-orden]').addEventListener('change', aplica);
    const vf = $('.ver-filtros'); vf.addEventListener('click', () => { const ab = $('.filtros').classList.toggle('abierto'); vf.setAttribute('aria-expanded', ab); vf.lastChild.textContent = ab ? 'Ocultar filtros' : 'Categorías y filtros'; });
    aplica();
  }

  /* Ficha */
  const ficha = $('[data-ficha]');
  if (ficha) {
    const id = +ficha.dataset.ficha, p = P[id], gr = $('.gal-g img', ficha), ms = $$('.gal-m button', ficha), num = $('.compra .cant input', ficha); let v = 0;
    const ver = k => { gr.src = `${R}img/p/${k}.webp`; ms.forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); };
    ms.forEach(b => b.addEventListener('click', () => ver(b.dataset.k)));
    $$('.ops button', ficha).forEach(b => b.addEventListener('click', () => { v = +b.dataset.v; $$('.ops button', ficha).forEach(x => x.setAttribute('aria-pressed', x === b)); $('.pv', ficha).textContent = eur(precioDe(id, v)); ver(p.v[v][2]); }));
    const fija = n => { num.value = Math.max(1, Math.min(999, parseInt(n, 10) || 1)); };
    $('.compra .cant', ficha).addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (b) fija(+num.value + +b.dataset.d); });
    num.addEventListener('change', () => fija(num.value));
    $('[data-comprar]', ficha).addEventListener('click', () => { fija(num.value); meter(id, v, +num.value); tostada(p.p == null ? 'Añadido para pedir presupuesto' : 'Añadido al carrito'); });
  }

  /* Carrito */
  const pag = $('[data-cesta]');
  if (pag) {
    const linea = x => { const p = P[x.id], pr = precioDe(x.id, x.v); return `<div class="cl" data-id="${x.id}" data-v="${x.v}"><a href="${url(x.id)}" tabindex="-1" aria-hidden="true"><img src="${foto(x.id, p.v && p.v[x.v][2])}" alt="" width="84" height="84"></a><a href="${url(x.id)}"><b>${esc(p.n)}</b><small>${[p.v && p.v[x.v][0], p.ref && 'Ref. ' + p.ref, pr != null && eur(pr)].filter(Boolean).join(' · ')}</small></a><div class="cant">${menos}<span aria-live="polite">${x.q}</span>${mas}</div><span class="imp">${pr == null ? '' : eur(pr * x.q)}</span><button type="button" class="quitar" aria-label="Quitar ${esc(p.n)}"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg></button></div>`; };
    const pinta = () => {
      const c = leer(), a = c.filter(x => P[x.id].p != null), b = c.filter(x => P[x.id].p == null), t = a.reduce((s, x) => s + precioDe(x.id, x.v) * x.q, 0);
      $('[data-vacio]').hidden = !!c.length; $('.cesta').hidden = !c.length;
      $('[data-compra]').hidden = !a.length; $('[data-presu]').hidden = !b.length; $('[data-pagar]').hidden = !a.length; $('[data-pedirp]').hidden = !b.length;
      $('[data-la]').innerHTML = a.map(linea).join(''); $('[data-lb]').innerHTML = b.map(linea).join('');
      $('[data-total]').textContent = eur(t); $('[data-datos]').hidden = !a.length;
    };
    pag.addEventListener('click', e => {
      const l = e.target.closest('.cl'); if (!l) return; const bt = e.target.closest('button'); if (!bt) return;
      const c = leer(), x = c.find(k => k.id === +l.dataset.id && k.v === +l.dataset.v); if (!x) return;
      if (bt.classList.contains('quitar')) c.splice(c.indexOf(x), 1); else x.q = Math.max(1, Math.min(999, x.q + +bt.dataset.d));
      guardar(c); pinta(); if (bt.dataset.d) { const n = $(`.cl[data-id="${x.id}"][data-v="${x.v}"] [data-d="${bt.dataset.d}"]`); if (n) n.focus({ preventScroll: true }); }
    });
    $('[data-presupuesto]').addEventListener('click', () => window.open(waURL('Hola, querría presupuesto de:\n\n' + texto(leer().filter(x => P[x.id].p == null))), '_blank', 'noopener'));
    $('#datos').addEventListener('submit', e => { e.preventDefault(); $('#pago').showModal(); });
    $('#pago button').addEventListener('click', () => $('#pago').close());
    pinta();
  }

  /* Pedido profesional */
  const prof = $('[data-prof-pag]');
  if (prof) {
    const F = $$('.pf', prof), Q = new Map(), res = $('[data-res]', prof), tot = $('[data-tot]', prof), av = $('.aviso', prof);
    const lineas = () => F.filter(f => Q.get(f)).map(f => ({ id: +f.dataset.id, v: +f.dataset.v, q: Q.get(f) }));
    const resumen = () => {
      let t = 0; const l = lineas();
      res.innerHTML = l.length ? l.map(x => { const p = precioDe(x.id, x.v); if (p != null) t += p * x.q; return `<div class="rl"><span>${x.q} × ${esc(nombre(x.id, x.v))}</span><b>${p == null ? 'A consultar' : eur(p * x.q)}</b></div>`; }).join('') : '<p class="vacio">Pon cantidades en la lista.</p>';
      tot.hidden = !t; tot.innerHTML = `<span>Total a precio de tienda</span><span>${eur(t)}</span>`;
      F.forEach(f => f.classList.toggle('on', !!Q.get(f)));
    };
    const pon = (f, n) => { Q.set(f, Math.max(0, Math.min(999, parseInt(n, 10) || 0))); };
    prof.addEventListener('input', e => { const i = e.target.closest('.pf input'); if (i) { pon(i.closest('.pf'), i.value); av.textContent = ''; resumen(); } });
    $('[data-filtra]', prof).addEventListener('input', e => { const q = norm(e.target.value.trim()); let n = 0; F.forEach(f => { f.hidden = !!q && !f.dataset.t.includes(q); if (!f.hidden) n++; }); $$('.pf-cat', prof).forEach(c => { c.hidden = !!q; }); $('.nada', prof).hidden = n > 0; });
    $('[data-rellenar]', prof).addEventListener('click', () => {
      let ok = 0; const mal = [];
      $('[data-pegar]', prof).value.split(/\n+/).map(x => x.trim()).filter(Boolean).forEach(x => { const m = x.match(/^(\S+?)(?:\s*[x×:;,\s]\s*(\d+))?$/i), f = m && F.find(k => k.dataset.ref && k.dataset.ref.toUpperCase() === m[1].toUpperCase()); if (!f) { mal.push(x); return; } pon(f, m[2] || 1); $('input', f).value = Q.get(f); ok++; });
      $('[data-pegado]', prof).textContent = [ok && `${ok} ${ok === 1 ? 'referencia puesta' : 'referencias puestas'}.`, mal.length && `No encontramos: ${mal.join(', ')}.`].filter(Boolean).join(' '); resumen();
    });
    const cuerpo = () => { const d = $$('[data-campo]', prof).filter(i => i.value.trim()).map(i => `${i.dataset.campo}: ${i.value.trim()}`).join('\n'); return 'Hola, os mando mi pedido y querría mi código de precio para profesionales:\n\n' + texto(lineas()) + (d ? '\n\n' + d : ''); };
    const hay = () => { if (lineas().length) return true; av.textContent = 'Pon antes alguna cantidad en la lista.'; return false; };
    $('[data-wa]', prof).addEventListener('click', () => hay() && window.open(waURL(cuerpo()), '_blank', 'noopener'));
    $('[data-mail]', prof).addEventListener('click', () => { if (hay()) location.href = `mailto:${MAIL}?subject=${encodeURIComponent('Pedido profesional')}&body=${encodeURIComponent(cuerpo())}`; });
    $('[data-carro]', prof).addEventListener('click', () => { if (!hay()) return; lineas().forEach(x => meter(x.id, x.v, x.q)); tostada('Añadido al carrito'); });
    resumen();
  }

  /* Contacto */
  const fc = $('#contacto-form');
  if (fc) fc.addEventListener('submit', e => { e.preventDefault(); const d = $$('[data-campo]', fc).filter(i => i.value.trim()).map(i => `${i.dataset.campo}: ${i.value.trim()}`).join('\n'); window.open(waURL('Hola, os escribo desde la web.\n\n' + d), '_blank', 'noopener'); });
})();
