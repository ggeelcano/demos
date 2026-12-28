/* El saco de la portada, la calculadora de raciones, el buscador de tiendas, la ficha y el pago */
(() => {
  const A = window.__AP, E = window.__T, PAG = document.body.dataset.pag, { X, TI, SACOS, porSlug, porId, esc, eur, url, alKilo } = A;
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)], qs = new URLSearchParams(location.search);
  const num = (x, d = 0) => x.toLocaleString('es-ES', { maximumFractionDigits: d });
  $$('[data-crudo]').forEach(d => { d.innerHTML = window.__sec(d.dataset.crudo); });

  // ---------- pedidos que se repiten ----------
  const REP = 'atlantic-repite', lee = () => { try { return JSON.parse(localStorage.getItem(REP)) || {}; } catch { return {}; } }, pon = (v, s) => { const r = lee(); s ? r[v] = s : delete r[v]; localStorage.setItem(REP, JSON.stringify(r)); };
  document.addEventListener('click', e => { const b = e.target.closest('[data-norepetir]'); if (!b) return; e.stopPropagation(); pon(b.dataset.norepetir, 0); b.closest('.l-rep').remove(); }, true);
  const semanas = s => s === 1 ? 'cada semana' : `cada ${s} semanas`;

  // ---------- raciones ----------
  // gramos al día según la tabla del envase: entre dos pesos se interpola; si la tabla va por tramos, manda el tramo
  function gramos(r, k, c) {
    if (r.t === 't') { const f = r.pts.find(p => k >= p[0] && k <= p[1]) || r.pts.reduce((a, b) => Math.abs((b[0] + b[1]) / 2 - k) < Math.abs((a[0] + a[1]) / 2 - k) ? b : a); return f[2][c]; }
    const L = r.pts; if (k <= L[0][0]) return L[0][1][c]; for (let i = 1; i < L.length; i++) if (k <= L[i][0]) { const [a, va] = L[i - 1], [b, vb] = L[i]; return va[c] + (vb[c] - va[c]) * (k - a) / (b - a); } return L.at(-1)[1][c];
  }
  const limites = r => r.t === 't' ? [Math.max(1, r.pts[0][0]), r.pts.at(-1)[1]] : [r.pts[0][0], r.pts.at(-1)[0]];
  const COL = { 'Activo': 'Activo', 'Sedentario': 'Tranquilo', 'Obeso': 'Con sobrepeso', 'Light': 'Tiene que perder peso', 'Senior': 'Es sénior', 'Baja actividad (&lt; 1 h/día)': 'Menos de 1 h de paseo', 'Baja actividad (< 1 h/día)': 'Menos de 1 h de paseo', 'Ejercicio 1 h/día': '1 h de ejercicio', 'Ejercicio 2 h/día': '2 h de ejercicio', 'Ejercicio 3 h/día': '3 h de ejercicio', 'Tendencia a obesidad': 'Tiende a engordar', 'Esterilizado / interior, baja actividad': 'Esterilizado y tranquilo', 'Esterilizado / interior': 'Esterilizado', 'Gestación': 'Gestante' };
  const nomCol = c => COL[c] || c;
  function resultado(p, k, c, conBoton) {
    const e = X[p.id], g = gramos(e.r, k, c); if (!g) return `<p class="ra-no">La tabla de esta receta no da ración para ese peso. Elige otra opción o pregúntanos por WhatsApp.</p>`;
    const L = p.v.map(v => { const d = Math.floor(e.kg[v.id] * 1000 / g); return { v, d, dia: v.p / (e.kg[v.id] * 1000 / g) }; }), max = Math.max(...L.map(x => x.d)), m = L.at(-1), s = Math.min(12, Math.max(1, Math.floor(m.d / 7)));
    return `<div class="ra-g"><img src="${p.i[0]}" alt="" width="900" height="760"><p><b>${num(Math.round(g))} g</b> al día de ${esc(p.n)}</p></div>
      <ul class="ra-b">${L.map(x => `<li><b>${esc(x.v.a)}</b><span><i style="width:${Math.max(4, x.d / max * 100)}%"></i></span><em>${num(x.d)} ${x.d === 1 ? 'día' : 'días'}</em><small>${eur(x.dia)} al día</small></li>`).join('')}</ul>
      ${conBoton === false ? '' : `<label class="ra-rep"><input type="checkbox" data-sem="${s}"><span><b>Repetir el pedido ${semanas(s)}</b><small>Así llega antes de que se acabe el saco. Lo paras cuando quieras.</small></span></label>
      <button class="btn" type="button" data-pide="${m.v.id}">Añadir el de ${esc(m.v.a)}, ${eur(m.v.p)}</button>`}`;
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-pide]'); if (!b) return; const v = +b.dataset.pide, id = Math.floor(v / 10), ch = $('.ra-rep input', b.parentElement); pon(v, ch?.checked ? +ch.dataset.sem : 0); E.anadir(id, v, 1); });

  const ra = $('.ra-f');
  let eligeReceta = () => {};
  if (ra) {
    const sel = $('#ra-p'), pes = $('#ra-k'), out = $('.ra-peso output'), act = $('.ra-act>div'), res = $('.ra-r'), peso = { perro: 20, gato: 4 };
    const p = () => porSlug.get(sel.value), esp = () => ra.elements.esp.value;
    const lista = s => { const l = A.conR(esp()); sel.innerHTML = l.map(x => `<option value="${x.s}">${esc(x.n)}</option>`).join(''); if (s && l.some(x => x.s === s)) sel.value = s; receta(); };
    const receta = () => { const r = X[p().id].r, [a, b] = limites(r), antes = $('input:checked', act)?.dataset.c; pes.min = a; pes.max = b; pes.step = b > 12 ? 1 : .5; pes.value = Math.min(b, Math.max(a, peso[esp()])); const cols = r.cols.map((c, i) => [c, i]).filter(([c]) => c !== 'Gestación'); $('.ra-act').hidden = cols.length < 2; const ini = Math.max(0, cols.findIndex(([c]) => c === antes || (!antes && /^(Normal|Sedentario|Esterilizado \/ interior)$/.test(c)))); act.innerHTML = cols.map(([c, i], j) => `<label><input type="radio" name="act" value="${i}" data-c="${esc(c)}"${j === ini ? ' checked' : ''}><span>${esc(nomCol(c))}</span></label>`).join(''); pinta(); };
    const pinta = () => { const k = +pes.value; out.textContent = num(k, 1) + ' kg'; pes.setAttribute('aria-valuetext', num(k, 1) + ' kilos'); pes.style.setProperty('--q', (k - pes.min) / (pes.max - pes.min) * 100 + '%'); const ch = $('.ra-rep input', res)?.checked; res.innerHTML = resultado(p(), k, +($('input:checked', act)?.value || 0)); if (ch && $('.ra-rep input', res)) $('.ra-rep input', res).checked = true; };
    ra.addEventListener('submit', e => e.preventDefault());
    ra.addEventListener('input', e => { const t = e.target; if (t.name === 'esp') lista(); else if (t === sel) receta(); else { if (t === pes) peso[esp()] = +pes.value; pinta(); } });
    eligeReceta = s => { const x = porSlug.get(s); if (!x || !X[x.id].r) return false; ra.elements.esp.value = X[x.id].esp; lista(s); return true; };
    if (!eligeReceta(qs.get('r'))) lista('green-grassland');
  }

  // ---------- portada: el saco ----------
  const hero = $('.hero-s');
  if (hero) {
    const caja = $('.saco3d'), form = $('.hs-compra'); let r = SACOS[0], api = null;
    const pinta = () => { const p = porSlug.get(r.s); hero.style.setProperty('--c', r.c); form.innerHTML = A.compra(p); };
    pinta(); $$('[name=receta]').forEach(i => { i.checked = i.value === r.s; });
    hero.addEventListener('change', e => { if (e.target.name !== 'receta') return; r = SACOS.find(x => x.s === e.target.value); pinta(); $('.s-foto').src = `img/saco/${r.s}-f.webp`; api?.receta(r); });
    $$('.cara').forEach(l => l.addEventListener('pointerenter', () => api?.trae(SACOS.find(x => x.s === $('input', l).value)), { once: true }));
    form.addEventListener('submit', e => { e.preventDefault(); const p = porSlug.get(r.s); E.anadir(p.id, +form.elements.fm.value, 1); });
    form.addEventListener('click', e => { const a = e.target.closest('[data-racion]'); if (!a) return; if (!eligeReceta(a.dataset.racion)) { e.preventDefault(); location.href = url(porSlug.get(a.dataset.racion)); } });
    import('./saco3d.js?v=1798456701').then(m => m.crearSaco(caja, { receta: r })).then(s => { api = window.__saco = s; if (s.estado().act !== r.s) s.receta(r); const resto = () => SACOS.forEach((x, i) => setTimeout(() => s.trae(x), i * 350)); (window.requestIdleCallback || (f => setTimeout(f, 1500)))(resto, { timeout: 4000 }); }).catch(() => caja.classList.add('sin3d'));
  }
  if (location.hash.length > 1) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());

  // ---------- ficha ----------
  if (PAG === 'producto' && $('.comprar')) {
    const p = porSlug.get(qs.get('p')), e = X[p.id], r3 = SACOS.find(x => x.s === p.s);
    $$('.opciones button').forEach(b => { const v = p.v.find(x => x.id === +b.dataset.v); b.innerHTML = `<b>${esc(v.a)}</b><small>${eur(alKilo(p, v))} el kilo</small>`; });
    if (p.pct) $('.f-info h1').insertAdjacentHTML('afterend', `<p class="f-pct">${esc(A.de(p.pct))}</p>`);
    if (r3) { const g = $('.galeria .principal'), im = $('img', g); g.classList.add('con3d'); g.style.setProperty('--c', r3.c); im.hidden = true; g.insertAdjacentHTML('beforeend', `<div class="saco3d"><canvas tabindex="0" role="img" aria-label="Saco de ${esc(p.n)} en 3D. Gíralo con las flechas del teclado"></canvas><img class="s-foto" src="img/saco/${p.s}-f.webp" alt="" width="620" height="1144"></div>`); import('./saco3d.js?v=1798456701').then(m => m.crearSaco($('.saco3d', g), { receta: r3 })).then(s => { window.__saco = s; }).catch(() => $('.saco3d', g).classList.add('sin3d')); }
    if (e.r) {
      const [a, b] = limites(e.r), cols = e.r.cols.map((c, i) => [c, i]).filter(([c]) => c !== 'Gestación'), ini = e.esp === 'gato' ? 4 : p.c.includes('perro-ultra') && /Mini/.test(p.n) ? 5 : 20;
      $('.comprar').insertAdjacentHTML('afterend', `<form class="f-ra"><h2>¿Cuánto le dura?</h2><div class="f-ra-c"><label>Pesa <input type="number" name="k" min="${a}" max="${b}" step="${b > 12 ? 1 : .5}" value="${Math.min(b, Math.max(a, ini))}" inputmode="decimal"> kg</label>${cols.length > 1 ? `<select name="c" aria-label="Cómo es">${cols.map(([c, i]) => `<option value="${i}"${/^(Normal|Sedentario|Esterilizado \/ interior)$/.test(c) ? ' selected' : ''}>${esc(nomCol(c))}</option>`).join('')}</select>` : ''}</div><div class="f-ra-r" aria-live="polite"></div></form>`);
      const f = $('.f-ra'), pinta = () => { const k = Math.min(b, Math.max(a, parseFloat(String(f.elements.k.value).replace(',', '.')) || a)); $('.f-ra-r').innerHTML = resultado(p, k, +(f.elements.c?.value || 0), !p.c.includes('perro-pates')); };
      f.addEventListener('submit', ev => ev.preventDefault()); f.addEventListener('input', ev => { if (ev.target.name) pinta(); }); pinta();
    }
  }

  // ---------- tiendas de Canarias ----------
  const bt = $('.bt');
  if (bt) {
    const q = $('#bt-q'), isla = $('#bt-i'), ul = $('.bt-l'), mas = $('.bt-mas'), nn = $('.bt-n'), norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); let n = 12, yo = null;
    const L = TI.filter(t => t.i !== 'Península'), km = (a, b) => { const R = Math.PI / 180, x = (b[1] - a[1]) * R * Math.cos((a[0] + b[0]) / 2 * R), y = (b[0] - a[0]) * R; return Math.hypot(x, y) * 6371; };
    if (qs.get('i')) isla.value = qs.get('i'); if (qs.get('q')) q.value = qs.get('q');
    const pinta = () => { const ts = norm(q.value).split(/\s+/).filter(Boolean); let l = L.filter(t => (!isla.value || t.i === isla.value) && ts.every(x => norm(`${t.n} ${t.d} ${t.i}`).includes(x))); if (yo) l = l.filter(t => t.g).map(t => ({ ...t, km: km(yo, t.g) })).sort((a, b) => a.km - b.km); nn.textContent = l.length ? `${l.length} ${l.length === 1 ? 'tienda' : 'tiendas'}` : 'No hay ninguna tienda con esos datos. Prueba con el municipio.';
      ul.innerHTML = l.slice(0, n).map(t => `<li><h3>${esc(t.n)}</h3><p>${esc(t.d || t.i)}</p><p class="bt-a">${t.t ? `<a href="tel:${t.t.replace(/\s/g, '')}">${esc(t.t.replace('+34 ', ''))}</a>` : ''}${t.g ? `<a href="https://www.google.com/maps/search/?api=1&query=${t.g}" target="_blank" rel="noopener">Cómo llegar</a>` : ''}${t.km !== undefined ? `<span>a ${num(t.km, t.km < 10 ? 1 : 0)} km</span>` : ''}</p></li>`).join(''); mas.hidden = l.length <= n; };
    bt.addEventListener('submit', e => e.preventDefault()); bt.addEventListener('input', () => { n = 12; pinta(); }); mas.onclick = () => { n += 24; pinta(); };
    $('[data-cerca]').onclick = () => navigator.geolocation?.getCurrentPosition(g => { yo = [g.coords.latitude, g.coords.longitude]; n = 12; pinta(); }, () => { nn.textContent = 'No hemos podido saber dónde estás. Escribe tu municipio.'; }); pinta();
  }

  // ---------- datos y pago ----------
  if (PAG === 'pago') {
    const main = $('#main'), c = E.leer(), rep = lee();
    if (!c.length) { main.innerHTML = '<div class="cont p-fin"><h1>Datos y pago</h1><p>Tu cesta está vacía.</p><a class="btn" href="tienda.html">Ver la tienda</a></div>'; return; }
    const st = E.subtotal(c), campo = (id, et, op = {}) => `<div class="campo ${op.cl || ''}"><label for="${id}">${et}</label><input id="${id}" name="${id}" type="${op.tipo || 'text'}" autocomplete="${op.auto || 'off'}"${op.modo ? ` inputmode="${op.modo}"` : ''} required></div>`;
    main.innerHTML = `<div class="cont pago"><h1>Datos y pago</h1><div class="pago-cols"><form novalidate>
      <fieldset class="p-sec"><legend>Tus datos</legend><div class="p-campos">${campo('nombre', 'Nombre y apellidos', { auto: 'name' })}${campo('correo', 'Correo electrónico', { tipo: 'email', auto: 'email', cl: 'm' })}${campo('telefono', 'Teléfono', { tipo: 'tel', auto: 'tel', cl: 'm' })}</div></fieldset>
      <fieldset class="p-sec"><legend>Dónde lo entregamos</legend><div class="p-campos">${campo('cp', 'Código postal', { auto: 'postal-code', cl: 'm', modo: 'numeric' })}${campo('poblacion', 'Población', { auto: 'address-level2', cl: 'm' })}<div class="p-isla" role="status" hidden></div>${campo('calle', 'Calle, número y piso', { auto: 'street-address' })}</div></fieldset>
      <fieldset class="p-sec"><legend>Cómo quieres pagar</legend><div class="p-op">${[['tarjeta', 'Tarjeta', 'Pagas al momento.'], ['bizum', 'Bizum', 'Con tu número de móvil.'], ['banco', 'Transferencia', 'Preparamos el pedido en cuanto llega el importe.']].map(([v, t, d], i) => `<label><input type="radio" name="pago" value="${v}"${i ? '' : ' checked'}><span><b>${t}</b><small>${d}</small></span></label>`).join('')}</div></fieldset>
      <button class="btn" type="submit">Hacer el pedido</button></form>
      <aside aria-label="Tu pedido"><h2>Tu pedido</h2><ul>${c.map(l => { const x = E.lineaInfo(l); return x ? `<li><img src="${esc(x.img)}" alt="" width="54" height="54"><span>${esc(x.p.n)}, ${esc(x.v?.a || '')}<small>${l.q} ${l.q === 1 ? 'unidad' : 'unidades'}${rep[l.v] ? ', se repite ' + semanas(rep[l.v]) : ''}</small></span><b>${eur(x.precio * l.q)}</b></li>` : ''; }).join('')}</ul><p class="fila"><span>Envío</span><span>Según tu código postal</span></p><p class="fila total"><span>Total sin envío</span><span>${eur(st)}</span></p><p class="p-nota">IVA incluido. <a href="cesta.html">Cambiar la cesta</a></p></aside></div></div>`;
    const fo = $('form', main), cp = $('#cp'), isla = $('.p-isla');
    // en Canarias se compra en tienda: se le enseñan las de su código postal
    const mira = () => { const v = cp.value.replace(/\D/g, ''), can = /^3[58]/.test(v), fuera = /^(07|51|52)/.test(v); isla.hidden = !(can || fuera) || v.length < 2; if (can) { const l = v.length === 5 ? TI.filter(t => t.d.includes(v)) : []; isla.innerHTML = `<b>En Canarias compras en tu tienda de siempre.</b> ${l.length ? `En el ${v} ${l.length === 1 ? 'tienes' : 'tienes ' + l.length + ' tiendas, por ejemplo'} ${esc(l[0].n)}.` : 'Hay más de 130.'} <a href="info.html?p=canarias${l.length ? '&q=' + v : ''}">Ver tiendas</a>`; } else if (fuera) isla.innerHTML = '<b>De momento solo enviamos a la Península.</b> Escríbenos por WhatsApp y te decimos si podemos hacértelo llegar.'; return can || fuera; };
    cp.addEventListener('input', mira);
    const REG = { nombre: [v => v.trim().length > 4, 'Escribe tu nombre y tus apellidos.'], correo: [v => /^\S+@\S+\.\S{2,}$/.test(v), 'Escribe el correo completo, con su @.'], telefono: [v => v.replace(/\D/g, '').length >= 9, 'Faltan números en el teléfono.'], cp: [v => /^(0[1-9]|[1-4]\d|5[0-2])\d{3}$/.test(v.trim()), 'Escribe las cinco cifras del código postal.'], poblacion: [v => v.trim().length > 1, 'Escribe tu población.'], calle: [v => v.trim().length > 4, 'Escribe la calle y el número.'] };
    const mirar = i => { const [ok, t] = REG[i.id], b = ok(i.value), q = i.closest('.campo'); $('.err', q)?.remove(); i.toggleAttribute('aria-invalid', !b); if (!b) { q.insertAdjacentHTML('beforeend', `<p class="err" id="${i.id}-e">${t}</p>`); i.setAttribute('aria-describedby', i.id + '-e'); } else i.removeAttribute('aria-describedby'); return b; };
    fo.addEventListener('focusout', e => { if (e.target.value && REG[e.target.id]) mirar(e.target); });
    fo.addEventListener('submit', e => { e.preventDefault(); const mal = Object.keys(REG).map(id => $('#' + id)).filter(i => !mirar(i)); if (mal.length) return mal[0].focus(); if (mira()) return cp.focus(); main.innerHTML = '<div class="cont p-fin"><h1 tabindex="-1">Hasta aquí llega la muestra</h1><p>En la tienda de verdad, ahora pasarías al pago y te llegaría el pedido por correo.</p><p>No se ha cobrado nada, y lo que has escrito no ha salido de tu navegador.</p><a class="btn" href="./">Volver a la portada</a></div>'; scrollTo(0, 0); $('h1', main).focus(); });
  }
})();
