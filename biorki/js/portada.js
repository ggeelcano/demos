/* La portada en 3D, la rutina, las categorías, las marcas, la ficha y el pago */
(() => {
  const K = window.__BK, E = window.__T, T = window.TIENDA, PAG = document.body.dataset.pag, { P, porId, REC, ENV, PASOS, MARCAS, candidatos, por, compra, barata, precio, esc, eur, url, urlMarca, rec, fotoMarca } = K;
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FON = { verde: '#d2deb4', azul: '#c6d0e9', roja: '#f2c9cf', karicia: '#dfd0dc', dulka: '#dedabf' };

  // ---------- los cinco envases ----------
  const sec = $('.esc');
  if (sec) {
    const l = $('.esc-l'), hueco = $('.esc-hueco'), caja = $('.esc-p'), bot = $$('.esc-m button'); let api = null;
    const zona = W => { const a = l.getBoundingClientRect(), b = hueco.getBoundingClientRect(), an = innerWidth > 900; return an ? { x: b.left - a.left + b.width * .30, y: b.bottom - a.top - 62, alto: Math.min(b.height * .80, b.width * .74) } : { x: W * .37, y: b.bottom - a.top - 30, alto: b.height * .82, fila: Math.max(.52, Math.min(.9, W / 700)) }; };
    const pinta = i => { bot.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); caja.innerHTML = compra(ENV[i]); if (!quieto) { caja.classList.remove('cambia'); void caja.offsetWidth; caja.classList.add('cambia'); } sec.style.background = FON[ENV[i].k]; const f = $('img', hueco); if (f) f.src = `img/r/${ENV[i].id}.webp`; };
    let act = 0; const ir = i => { act = i; if (api) api.elige(i, true); else pinta(i); };
    bot.forEach((b, i) => { b.onclick = () => ir(i); });
    import('./envase3d.js?v=1798482817').then(m => m.crear(l, { orden: ENV.map(e => e.k), sel: act, zona, al: (id, i) => { act = i; pinta(i); } })).then(a => { api = a; window.__esc = a; sec.classList.add('listo'); if (act) a.elige(act); }).catch(e => { console.warn('sin 3D:', e.message); sec.classList.add('sin-3d'); });
    // al bajar por la página, el envase acompaña el movimiento
    let y0 = scrollY; if (!quieto) addEventListener('scroll', () => { const d = scrollY - y0; y0 = scrollY; if (api && scrollY < sec.offsetHeight) api.roza?.(d * .0032); }, { passive: true });
  }

  // ---------- monta tu rutina ----------
  const rut = $('.rut');
  if (rut) {
    const PARED = { Grasa: '#d6e6cf', Mixta: '#d9e5e0', Normal: '#e6e4d3', Seca: '#f0dfcf', Sensible: '#f1dadd', Madura: '#e0d9ea' };
    const q = $('.rut-q'), li = $$('.paso', rut), balda = $('.balda'), leeQ = n => $(`input[name=${n}]:checked`, q).value;
    const est = PASOS.map(s => ({ on: !s.extra, i: 0, l: [] }));
    const cambiaFoto = (caja, html, d) => { const v = $('a', caja); if (v) { if (quieto || !v.firstChild) v.remove(); else { const c = $('img', v); v.remove(); c.className = 'fuera'; caja.append(c); setTimeout(() => c.remove(), 280); } } if (html) { caja.insertAdjacentHTML('beforeend', html); const im = $('a:last-of-type img', caja); im.loading = 'eager'; if (!quieto) { im.classList.add('entra'); im.style.setProperty('--d', d); } } };
    function pinta(k, d = 0, foco) {
      const s = PASOS[k], e = est[k], p = e.l[e.i], n = li[k]; if (!$('.p-foto', n)) n.innerHTML = '<div class="p-foto"></div><div class="p-txt"></div>';
      const fo = $('.p-foto', n), tx = $('.p-txt', n), id = e.on && p ? String(p.id) : ''; n.classList.toggle('lleno', !!id);
      if (fo.dataset.id !== id) { cambiaFoto(fo, id && `<a href="${url(p)}" tabindex="-1" aria-hidden="true">${rec(p.id)}</a>`, d); fo.dataset.id = id; }
      if (!id) tx.innerHTML = `<h3>${s.t}</h3><p class="p-por">${s.extra ? 'Opcional' : 'Sin este paso'}</p><button class="p-mas" type="button" data-pon>${s.extra || 'Añadir este paso'}</button>`;
      else { const v = barata(p), t = p.tam || ((p.v || []).length > 1 ? v.a : ''), m = por(p, leeQ('piel'), leeQ('trata')); tx.innerHTML = `<h3>${s.t}</h3><p class="marca">${esc(p.b || '')}</p><a href="${url(p)}">${esc(p.n)}${t ? ', ' + esc(t) : ''}</a>${m ? `<p class="p-por">${esc(m)}</p>` : ''}<p class="precio">${eur(precio(p))}</p><div class="p-acc">${e.l.length > 1 ? `<button type="button" data-cambia aria-label="Cambiar ${esc(p.n)} por otro">Cambiar</button>` : ''}<button type="button" data-quita aria-label="Quitar ${esc(p.n)} de la rutina">Quitar</button></div>`; }
      if (foco) $(foco, tx)?.focus({ preventScroll: true });
    }
    const dentro = () => est.map((e, k) => e.on && e.l[e.i]).filter(Boolean);
    function suma() {
      const l = dentro(), t = l.reduce((a, p) => a + precio(p), 0), f = T.regalo - t; $('.rut-s').innerHTML = `<b>${eur(t)}</b><span>${l.length} ${l.length === 1 ? 'producto' : 'productos'}. ${t >= T.envioGratis ? 'Envío gratis a la Península' : `Con ${eur(T.envioGratis - t)} más, envío gratis`}${!l.length ? '' : f <= 0 ? ' y un neceser de regalo.' : f < 45 ? `, y con ${eur(f)} más, un neceser de regalo.` : '.'}</span>`;
      balda.classList.toggle('corta', !est[4].on && !est[5].on); const b = $('.rut-b'); b.disabled = !l.length; b.textContent = l.length > 1 ? `Añadir los ${l.length} a la cesta` : 'Añadir a la cesta';
    }
    function todo(primera) { const piel = leeQ('piel'), trata = leeQ('trata'), us = new Set(); PASOS.forEach((s, k) => { est[k].l = candidatos(s, piel, trata, us); est[k].i = 0; const p = est[k].l[0]; if (p && est[k].on) us.add(p.b); }); balda.style.setProperty('--pared', PARED[piel]); PASOS.forEach((s, k) => pinta(k, primera ? 0 : k)); suma(); }
    q.addEventListener('change', () => todo());
    balda.addEventListener('click', e => { const n = e.target.closest('.paso'), b = e.target.closest('button'); if (!n || !b) return; const k = +n.dataset.i, s = est[k]; if (b.matches('[data-cambia]')) { s.i = (s.i + 1) % s.l.length; pinta(k, 0, '[data-cambia]'); } else if (b.matches('[data-quita]')) { s.on = false; pinta(k, 0, '[data-pon]'); } else { s.on = true; pinta(k, 0, '[data-quita]'); } suma(); });
    $('.rut-b').onclick = () => E.anadirVarios(dentro().map(p => ({ id: p.id, v: barata(p)?.id || 0, q: 1 })));
    todo(true); window.__rut = { est, dentro, todo };
    if (location.hash === '#rutina') requestAnimationFrame(() => rut.scrollIntoView());
  }

  // ---------- categorías: se abre la que miras ----------
  // las dos fotos caben en lo que deja libre el texto: ni se tocan ni se salen. Si falta sitio, va solo la primera
  const pans = $$('.pan'), mide = p => {
    const ancho = (p.parentNode.clientWidth - 6 * (pans.length - 1)) * 4.4 / (pans.length + 3.4), texto = Math.max(0, ...$$('.pan-s a', p).map(a => { const r = document.createRange(); r.selectNodeContents(a); return r.getBoundingClientRect().width; }));
    const [a, b] = $$('.pan-f img', p).map((i, k) => { const w = +i.getAttribute('width'), h = +i.getAttribute('height'), e = Math.min((k ? 118 : 170) / w, (k ? 210 : 300) / h); return [w * e, h * e]; }), hueco = ancho - 26 - texto - 20 - 18;
    let e = b ? Math.min(1, hueco / (a[0] + 12 + b[0])) : 0; const dos = e > .64; if (!dos) e = Math.min(1, hueco / a[0]);
    const v = { d1: 18 + (dos ? (b[0] + 12) * e : 0) + a[0] * e / 2, h1: a[1] * e, d2: dos ? 18 + b[0] * e / 2 : -90, h2: dos ? b[1] * e : 120 };
    Object.entries(v).forEach(([k, x]) => p.style.setProperty('--' + k, x.toFixed(1) + 'px')); p.style.setProperty('--o2', dos ? 1 : 0);
  }, remide = () => { if (innerWidth > 1100) pans.forEach(mide); };
  if (pans.length) { let t; remide(); document.fonts?.ready.then(remide); addEventListener('resize', () => { clearTimeout(t); t = setTimeout(remide, 120); }); }
  pans.forEach(p => { const a = () => { if (innerWidth > 1100) pans.forEach(x => x.classList.toggle('act', x === p)); }; let t; p.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') t = setTimeout(a, 90); }); p.addEventListener('pointerleave', () => clearTimeout(t)); p.addEventListener('focusin', a);
    // con el dedo, en pantalla ancha: el primer toque abre y el segundo entra
    $('.pan-a', p).addEventListener('click', e => { if (e.pointerType === 'touch' && innerWidth > 1100 && !p.classList.contains('act')) { e.preventDefault(); a(); } }); });

  // ---------- marcas: al pasar por un nombre, su foto sale en el hueco de la derecha ----------
  const mar = $('.marc');
  if (mar) {
    let act = '', reloj = 0;
    // la foto nueva se carga entera antes de quitar la anterior, y no salta si solo se cruza por encima de un nombre
    const pon = e => { const a = e.target.closest('a[data-f]'), v = $('.marc-f', mar); if (!a || getComputedStyle(v).display === 'none') return; clearTimeout(reloj); if (a.textContent === act) return;
      reloj = setTimeout(async () => { const n = act = a.textContent, d = document.createElement('div'); d.innerHTML = fotoMarca({ n, k: +a.dataset.k, f: a.dataset.f }); const i = $('img', d); if (i) { i.loading = 'eager'; await i.decode().catch(() => {}); } if (n === act) $('.marc-f', mar).replaceWith(d.firstChild); }, 60); };
    mar.addEventListener('pointerover', pon); mar.addEventListener('focusin', pon);
  }
  const az = $('[data-crudo=az]');
  if (az) { const g = new Map(); MARCAS.forEach(m => { const k = m.n[0].normalize('NFD')[0].toUpperCase(); if (!g.has(k)) g.set(k, []); g.get(k).push(m); }); az.className = 'az'; az.innerHTML = [...g].map(([k, l]) => `<div><h2>${k}</h2><ul>${l.map(m => `<li><a href="${urlMarca(m.n)}">${esc(m.n)} <small>${m.k}<span class="vh"> ${m.k === 1 ? 'producto' : 'productos'}</span></small></a></li>`).join('')}</ul></div>`).join(''); }

  // ---------- ficha ----------
  if (PAG === 'producto' && $('.comprar')) {
    const p = P.find(x => x.s === new URLSearchParams(location.search).get('p')), m = $('.f-info .marca'), h = $('.f-info h1');
    if (p.b) m.innerHTML = `<a href="${urlMarca(p.b)}">${esc(p.b)}</a>`; if (p.tam) h.insertAdjacentHTML('afterend', `<p class="f-tam">${esc(p.tam)}</p>`);
    const en = l => l.map(x => `<a href="tienda.html?x=${encodeURIComponent(x)}">${esc(x)}</a>`).join(', '), x = p.x || [], pi = x.filter(k => K.PIEL.includes(k)), pe = x.filter(k => /^(Cabello|Rizos|Caída|Caspa)/.test(k)), tr = x.filter(k => !pi.includes(k) && !pe.includes(k));
    const fi = [[pi, 'Tipo de piel'], [tr, 'Trata'], [pe, 'Cabello']].filter(([l]) => l.length); if (fi.length) $('.comprar').insertAdjacentHTML('beforebegin', `<dl class="f-para">${fi.map(([l, t]) => `<dt>${t}</dt><dd>${l.length === 6 ? 'Todas' : en(l)}</dd>`).join('')}</dl>`);
    // las cinco que están en 3D
    const v3 = ENV.find(e => e.id === p.id);
    if (v3) { const c = $('.principal'), im = $('img', c); let mi = $('.miniaturas'); if (!mi) { $('.galeria').insertAdjacentHTML('beforeend', `<div class="miniaturas"><button type="button" aria-pressed="true" aria-label="Ver foto"><img src="${esc(im.getAttribute('src'))}" alt=""></button></div>`); mi = $('.miniaturas'); }
      c.classList.add('con-3d'); c.insertAdjacentHTML('beforeend', `<canvas role="img" aria-label="${esc(p.n)} en 3D. Arrastra para girarlo"></canvas>`); const l = $('canvas', c);
      import('./envase3d.js?v=1798482817').then(mod => mod.crear(l, { orden: [v3.k], sola: true, zona: (W, H) => ({ x: W * .46, y: H * .87, alto: H * (v3.k === 'azul' || v3.k === 'roja' ? .92 : .74), hor: .3 }) })).then(a => { window.__ficha3d = a; mi.insertAdjacentHTML('afterbegin', '<button type="button" class="mini-3d" aria-pressed="true" aria-label="Ver en 3D">3D</button>'); const b3 = $('.mini-3d'), ve = s => { c.classList.toggle('ve-3d', s); if (s) $$('button', mi).forEach(b => b.setAttribute('aria-pressed', String(b === b3))); else b3.setAttribute('aria-pressed', 'false'); }; b3.onclick = () => ve(true); $$('button:not(.mini-3d)', mi).forEach(b => b.addEventListener('click', () => { ve(false); $$('button', mi).forEach(z => z.setAttribute('aria-pressed', String(z === b))); })); $$('.opciones button').forEach(b => b.addEventListener('click', () => ve(true))); ve(true); }).catch(e => { console.warn('sin 3D:', e.message); l.remove(); c.classList.remove('con-3d'); }); }
  }

  // ---------- datos y pago ----------
  if (PAG === 'pago') {
    const main = $('#main'), c = E.leer();
    if (!c.length) { main.innerHTML = '<div class="cont p-fin"><h1>Datos y pago</h1><p>Tu cesta está vacía.</p><a class="btn" href="tienda.html">Ver la tienda</a></div>'; return; }
    const st = E.subtotal(c), campo = (id, et, op = {}) => `<div class="campo ${op.cl || ''}"><label for="${id}">${et}</label><input id="${id}" name="${id}" type="${op.tipo || 'text'}" autocomplete="${op.auto || 'off'}"${op.modo ? ` inputmode="${op.modo}"` : ''} required></div>`;
    main.innerHTML = `<div class="cont pago"><h1>Datos y pago</h1><div class="pago-cols"><form novalidate>
      <fieldset><legend>Tus datos</legend><div class="p-campos">${campo('nombre', 'Nombre y apellidos', { auto: 'name' })}${campo('correo', 'Correo electrónico', { tipo: 'email', auto: 'email', cl: 'm' })}${campo('telefono', 'Teléfono', { tipo: 'tel', auto: 'tel', cl: 'm' })}</div></fieldset>
      <fieldset><legend>Cómo lo quieres recibir</legend><div class="p-op"><label><input type="radio" name="ent" value="casa" checked><span><b>A domicilio</b><small>En 24 o 48 horas a la Península</small></span></label><label><input type="radio" name="ent" value="tienda"><span><b>Lo recojo en Pamplona</b><small>Avda. Sancho el Fuerte, 69</small></span></label></div></fieldset>
      <fieldset class="p-dir"><legend>Dirección</legend><div class="p-campos">${campo('cp', 'Código postal', { auto: 'postal-code', cl: 'm', modo: 'numeric' })}${campo('poblacion', 'Población', { auto: 'address-level2', cl: 'm' })}${campo('calle', 'Calle, número y piso', { auto: 'street-address' })}</div></fieldset>
      <fieldset><legend>Cómo quieres pagar</legend><div class="p-op">${[['tarjeta', 'Tarjeta', 'Visa, Mastercard o American Express'], ['bizum', 'Bizum', 'Con tu número de móvil'], ['paypal', 'PayPal', 'Con tu cuenta de PayPal'], ['banco', 'Transferencia', 'Preparamos el pedido cuando llega el importe']].map(([v, t, d], i) => `<label><input type="radio" name="pago" value="${v}"${i ? '' : ' checked'}><span><b>${t}</b><small>${d}</small></span></label>`).join('')}</div></fieldset>
      <button class="btn" type="submit">Hacer el pedido</button></form>
      <aside aria-label="Tu pedido"><h2>Tu pedido</h2><ul>${c.map(l => { const x = E.lineaInfo(l); return x ? `<li><img src="${esc(x.img)}" alt="" width="58" height="58"><span>${esc(x.p.n)}${x.opcion ? ', ' + esc(x.opcion) : ''}<small>${l.q} ${l.q === 1 ? 'unidad' : 'unidades'}</small></span><b>${eur(x.precio * l.q)}</b></li>` : ''; }).join('')}${st >= T.regalo ? '<li><img src="img/regalo.webp" alt="" width="58" height="58" style="object-fit:cover;border-radius:3px;mix-blend-mode:normal"><span>Neceser Skin Rescue<small>De regalo</small></span><b>0,00 €</b></li>' : ''}</ul><div class="p-tot" aria-live="polite"></div><p class="p-nota">IVA incluido. <a href="cesta.html">Cambiar la cesta</a></p></aside></div></div>`;
    const fo = $('form', main), cp = $('#cp'), dir = $('.p-dir'), casa = () => $('input[name=ent]:checked').value === 'casa';
    // el envío, con su propia tabla: Península, Baleares y Canarias, Ceuta y Melilla
    const envio = () => { if (!casa()) return ['Recogida en Pamplona', 0]; const v = cp.value.trim(), [z, e, g] = /^07/.test(v) ? ['Baleares', 7.45, 90] : /^(35|38)/.test(v) ? ['Canarias', 11.2, 135] : /^51/.test(v) ? ['Ceuta', 11.2, 135] : /^52/.test(v) ? ['Melilla', 11.2, 135] : ['Península', 5.09, 35]; return ['Envío a ' + (z === 'Península' ? 'la Península' : z), st >= g ? 0 : e]; };
    const total = () => { const [t, e] = envio(); $('.p-tot').innerHTML = `<p class="fila"><span>${t}</span><span>${e ? eur(e) : 'Gratis'}</span></p><p class="fila total"><span>Total</span><span>${eur(st + e)}</span></p>`; }; total();
    cp.addEventListener('input', total); $$('input[name=ent]').forEach(i => i.addEventListener('change', () => { dir.hidden = !casa(); total(); }));
    const REG = { nombre: [v => v.trim().length > 4, 'Escribe tu nombre y tus apellidos.'], correo: [v => /^\S+@\S+\.\S{2,}$/.test(v), 'Escribe el correo completo, con su @.'], telefono: [v => v.replace(/\D/g, '').length >= 9, 'Faltan números en el teléfono.'], cp: [v => /^(0[1-9]|[1-4]\d|5[0-2])\d{3}$/.test(v.trim()), 'Escribe las cinco cifras del código postal.'], poblacion: [v => v.trim().length > 1, 'Escribe tu población.'], calle: [v => v.trim().length > 4, 'Escribe la calle y el número.'] };
    const mirar = i => { const [ok, t] = REG[i.id], b = ok(i.value), q = i.closest('.campo'); $('.err', q)?.remove(); if (b) { i.removeAttribute('aria-invalid'); i.removeAttribute('aria-describedby'); } else { i.setAttribute('aria-invalid', 'true'); q.insertAdjacentHTML('beforeend', `<p class="err" id="${i.id}-e">${t}</p>`); i.setAttribute('aria-describedby', i.id + '-e'); } return b; };
    fo.addEventListener('focusout', e => { if (e.target.value && REG[e.target.id]) mirar(e.target); });
    fo.addEventListener('submit', e => { e.preventDefault(); const mal = Object.keys(REG).filter(id => casa() || !['cp', 'poblacion', 'calle'].includes(id)).map(id => $('#' + id)).filter(i => !mirar(i)); if (mal.length) return mal[0].focus(); main.innerHTML = '<div class="cont p-fin"><h1 tabindex="-1">Hasta aquí llega la muestra</h1><p>En la tienda de verdad, ahora pasarías al pago y te llegaría el pedido por correo.</p><p>No se ha cobrado nada, y lo que has escrito no ha salido de tu navegador.</p><a class="btn" href="./">Volver a la portada</a></div>'; scrollTo(0, 0); $('h1', main).focus(); });
  }
})();
