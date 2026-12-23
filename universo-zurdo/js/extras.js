/* Lo que es solo de Universo Zurdo: el lado de la mano, el estuche del cole, qué cambia en cada cosa, la ficha y el pago */
(() => {
  const U = window.__UZ, E = window.__T, T = window.TIENDA, PAG = document.body.dataset.pag;
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const { porId, esc, eur, url, precio, normal, foto } = U, ENVIO = T.envioGratis;
  const primera = p => p.v ? (p.v.find(v => v.st !== 'ago') || p.v[0]).id : 0;
  const barra = st => `<div class="envio-barra">${st >= ENVIO ? '<b>El envío te sale gratis.</b>' : `Te faltan <b>${eur(ENVIO - st)}</b> para el envío gratis.`}<div class="barra"><i style="width:${Math.min(100, st / ENVIO * 100)}%"></i></div></div>`;

  // ---------- el lado de la mano ----------
  const DICE = { i: ['Esta tienda se usa con la izquierda. El menú, la cesta y el botón de comprar están donde llega tu pulgar.', 'Pasarlos a la derecha'], d: ['El menú, la cesta y el botón de comprar están ahora a la derecha.', 'Volver a la izquierda'] };
  const raizHtml = document.documentElement;
  $('.cajon-pie')?.insertAdjacentHTML('beforebegin', `<div class="mano-cajon"><p id="mc-t">Botones en el lado de la mano</p><fieldset class="dos" aria-labelledby="mc-t"><label><input type="radio" name="mano" value="i"><span>Izquierda</span></label><label><input type="radio" name="mano" value="d"><span>Derecha</span></label></fieldset></div>`);
  function ponerMano(m, guardar) {
    raizHtml.dataset.mano = m; if (guardar) try { localStorage.setItem('mano-uz', m); } catch { /* sin almacenamiento */ }
    $$('input[name=mano]').forEach(r => { r.checked = r.value === m; });
    if ($('.mano')) { $('.mano-t').textContent = DICE[m][0]; $('.mano .btn').textContent = DICE[m][1]; }
  }
  ponerMano(raizHtml.dataset.mano || 'i');
  document.addEventListener('change', e => { if (e.target.name === 'mano') ponerMano(e.target.value, true); });
  $('.mano .btn')?.addEventListener('click', () => ponerMano(raizHtml.dataset.mano === 'i' ? 'd' : 'i', true));

  // ---------- el estuche del cole ----------
  const cole = $('.cole');
  if (cole) {
    const est = Object.fromEntries(U.COLE.map(c => [c.k, { no: new Set(), mas: new Set(), op: {} }]));
    let k = 'primaria';
    const curso = () => U.COLE.find(c => c.k === k);
    // qué producto (y qué color) hay ahora mismo en la fila n
    const fila = n => {
      const x = curso().items[n], o = est[k].op[n];
      if (x.op) { const id = o || x.op[0][0], p = porId.get(id); return { p, v: primera(p), ops: x.op, et: 'Modelo', sel: id, n: x.n, d: x.d }; }
      const p = porId.get(x.id), v = p.v ? p.v.find(y => y.id === o) || p.v.find(y => y.st !== 'ago') || p.v[0] : null;
      return { p, v: v ? v.id : 0, ops: p.v ? p.v.map(y => [y.id, y.a]) : null, et: 'Color', sel: v?.id, n: p.n, d: x.d };
    };
    const elegidos = () => curso().items.map((x, n) => est[k].no.has(n) ? null : fila(n)).concat([...est[k].mas].map(id => ({ p: porId.get(id), v: 0 }))).filter(Boolean);
    const htmlP = p => `<span class="c-p">${normal(p) > precio(p) ? `<del>${eur(normal(p))}</del>` : ''}${eur(precio(p))}</span>`;
    const htmlFila = n => { const f = fila(n), si = !est[k].no.has(n); return `<label class="fila-c${si ? '' : ' no'}"><input type="checkbox" data-n="${n}"${si ? ' checked' : ''}>${foto(f.p, 68)}<span><b>${esc(f.n)}</b><small>${esc(f.d)}</small></span>${htmlP(f.p)}</label>${f.ops ? `<div class="c-op"><label for="op-${n}">${f.et}</label><select id="op-${n}" data-op="${n}">${f.ops.map(([v, t]) => `<option value="${v}"${v === f.sel ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></div>` : ''}`; };
    const lista = $('.cole-lista'), res = $('.cole-res');
    function resumen() {
      const l = elegidos(), st = l.reduce((s, x) => s + precio(x.p), 0), ah = l.reduce((s, x) => s + normal(x.p) - precio(x.p), 0);
      res.innerHTML = l.length ? `<p class="tot"><span>${l.length} ${l.length === 1 ? 'cosa' : 'cosas'}</span><b>${eur(st)}</b></p>${ah > .004 ? `<p class="aho">Ahorras ${eur(ah)}</p>` : ''}${barra(st)}<button class="btn" type="button">${l.length === 1 ? 'Añadirla a la cesta' : `Añadir las ${l.length} a la cesta`}</button>` : '<p class="tot"><span>No has marcado nada todavía.</span></p>';
      const b = $('.btn', res); if (b) b.onclick = () => E.anadirVarios(elegidos().map(x => ({ id: x.p.id, v: x.v, q: 1 })));
    }
    function pintar() {
      lista.innerHTML = `<ul>${curso().items.map((x, n) => `<li>${htmlFila(n)}</li>`).join('')}</ul><h3>Si quieres llegar al envío gratis</h3><ul>${curso().mas.map(id => { const p = porId.get(id), si = est[k].mas.has(id); return `<li><label class="fila-c${si ? '' : ' no'}"><input type="checkbox" data-mas="${id}"${si ? ' checked' : ''}>${foto(p, 68)}<span><b>${esc(p.n)}</b></span>${htmlP(p)}</label></li>`; }).join('')}</ul>`;
      resumen();
    }
    cole.addEventListener('change', e => {
      const t = e.target;
      if (t.name === 'curso') { k = t.value; pintar(); return; }
      if (t.dataset.n) { const n = +t.dataset.n; t.checked ? est[k].no.delete(n) : est[k].no.add(n); }
      else if (t.dataset.mas) { const id = +t.dataset.mas; t.checked ? est[k].mas.add(id) : est[k].mas.delete(id); }
      else if (t.dataset.op) { const n = +t.dataset.op; est[k].op[n] = +t.value; const f = fila(n), li = t.closest('li'); $('img', li).src = f.p.i[0]; $('.c-p', li).outerHTML = htmlP(f.p); }
      t.closest('.fila-c')?.classList.toggle('no', !t.checked); resumen();
    });
    pintar();
    if (location.hash === '#cole') cole.scrollIntoView();
  }

  // ---------- qué cambia en cada cosa ----------
  const cambia = $('.cambia-v');
  if (cambia) {
    const ver = n => {
      const x = U.CAMBIA[n], p = porId.get(x.id);
      $$('.cambia-lista button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === n)));
      cambia.innerHTML = `<a class="c-foto${p.fit ? ' cubre' : ''}" href="${url(p)}" tabindex="-1" aria-hidden="true">${foto(p, 520)}</a><div><h3>${esc(x.h)}</h3><p>${esc(x.d)}</p><div class="c-prod"><a href="${url(p)}">${esc(p.n)}</a>${E.htmlPrecio(p)}<button class="btn" type="button" data-add="${p.id}" data-var="${primera(p)}">Añadir a la cesta</button></div></div>`;
    };
    $('.cambia-lista').addEventListener('click', e => { const b = e.target.closest('button'); if (b) ver(+b.dataset.k); });
    ver(0);
  }

  // ---------- ficha ----------
  if (PAG === 'producto' && $('.f-add')) {
    const p = U.P.find(x => x.s === new URLSearchParams(location.search).get('p')) || U.P[0], z = U.deZurdo(p), add = $('.f-add');
    if (z) $('.comprar').insertAdjacentHTML('beforebegin', `<div class="f-zurdo"><h2>${esc(z.h)}</h2><p>${esc(z.d)}</p></div>`);
    const falta = document.createElement('p'); falta.className = 'f-falta'; falta.setAttribute('aria-live', 'polite'); $('.comprar').after(falta);
    document.body.insertAdjacentHTML('beforeend', `<div class="barra-compra"><button class="btn" type="button">${esc(add.textContent)}</button><b></b></div>`);
    const bc = $('.barra-compra'), actual = () => { const id = +$('.opciones button[aria-pressed=true]')?.dataset.v; const v = (p.v || []).find(x => x.id === id); return v ? v.p : precio(p); };
    const pinta = () => {
      const q = Math.max(1, parseInt($('.comprar input').value) || 1), st = E.subtotal(E.leer()) + actual() * q, f = ENVIO - st;
      falta.textContent = p.st === 'ago' ? '' : f > 0 ? `Con esto te faltan ${eur(f)} para el envío gratis.` : 'Con esto el envío te sale gratis.'; $('b', bc).textContent = eur(actual());
    };
    $('.f-info').addEventListener('click', () => setTimeout(pinta)); $('.f-info').addEventListener('input', pinta); document.addEventListener('cesta', pinta); pinta();
    $('.btn', bc).onclick = () => add.click(); $('.btn', bc).disabled = add.disabled;
    new IntersectionObserver(([x]) => bc.classList.toggle('ver', !x.isIntersecting)).observe(add);
  }

  // ---------- datos y pago ----------
  const PROV = 'Álava,Albacete,Alicante,Almería,Ávila,Badajoz,Baleares,Barcelona,Burgos,Cáceres,Cádiz,Castellón,Ciudad Real,Córdoba,A Coruña,Cuenca,Girona,Granada,Guadalajara,Gipuzkoa,Huelva,Huesca,Jaén,León,Lleida,La Rioja,Lugo,Madrid,Málaga,Murcia,Navarra,Ourense,Asturias,Palencia,Las Palmas,Pontevedra,Salamanca,Santa Cruz de Tenerife,Cantabria,Segovia,Sevilla,Soria,Tarragona,Teruel,Toledo,Valencia,Valladolid,Bizkaia,Zamora,Zaragoza,Ceuta,Melilla'.split(',');
  if (PAG === 'pago') {
    const main = $('#main'), c = E.leer();
    if (!c.length) { main.innerHTML = `<div class="cont p-fin"><h1>Datos y pago</h1><p>Tu cesta está vacía, así que no hay nada que pagar todavía.</p><a class="btn" href="tienda.html">Ver la tienda</a></div>`; return; }
    const st = E.subtotal(c), gratis = st >= ENVIO, n = E.unidades(c);
    const campo = (id, et, op = {}) => `<div class="campo ${op.cl || ''}"><label for="${id}">${et}${op.opc ? ' <small>(si hace falta)</small>' : ''}</label><input id="${id}" name="${id}" type="${op.tipo || 'text'}" autocomplete="${op.auto || 'off'}"${op.modo ? ` inputmode="${op.modo}"` : ''}${op.max ? ` maxlength="${op.max}"` : ''}${op.opc ? '' : ' required'}${op.ay ? ` aria-describedby="${id}-ay"` : ''}>${op.ay ? `<p class="ay" id="${id}-ay">${op.ay}</p>` : ''}</div>`;
    const PAGOS = { tarjeta: ['Tarjeta', 'Pasas a la pantalla segura del banco.', gratis ? `Pagar ${eur(st)} con tarjeta` : 'Pagar con tarjeta'], paypal: ['PayPal', 'Entras en tu cuenta y confirmas.', gratis ? `Pagar ${eur(st)} con PayPal` : 'Pagar con PayPal'], banco: ['Transferencia', 'Te damos el número de cuenta y enviamos el pedido al recibirla.', 'Hacer el pedido'] };
    main.innerHTML = `<div class="cont pago"><h1>Datos y pago</h1><div class="pago-cols">
      <form novalidate>
        <fieldset class="p-sec"><legend>Tus datos</legend><div class="p-campos">
          ${campo('correo', 'Correo electrónico', { tipo: 'email', auto: 'email', cl: 'm', ay: 'Aquí te mandamos el seguimiento.' })}${campo('telefono', 'Teléfono', { tipo: 'tel', auto: 'tel', cl: 'm', ay: 'Por si el repartidor no te encuentra.' })}</div></fieldset>
        <fieldset class="p-sec"><legend>Dónde lo entregamos</legend><div class="p-campos">
          ${campo('nombre', 'Nombre y apellidos', { auto: 'name' })}${campo('calle', 'Calle, número y piso', { auto: 'street-address' })}
          ${campo('cp', 'Código postal', { auto: 'postal-code', modo: 'numeric', max: 5, cl: 'c cp' })}${campo('poblacion', 'Población', { auto: 'address-level2', cl: 'c po' })}${campo('provincia', 'Provincia', { auto: 'address-level1', cl: 'c' })}
          ${campo('nif', 'NIF para la factura', { opc: true })}</div></fieldset>
        <fieldset class="p-sec"><legend>Envío</legend><div class="p-envio"><p>GLS, en 24/48 horas y con seguimiento</p><b>${gratis ? 'Gratis' : 'Según tu dirección'}</b></div></fieldset>
        <fieldset class="p-sec"><legend>Cómo quieres pagar</legend><div class="p-op">${Object.entries(PAGOS).map(([v, [t, d]], i) => `<label><input type="radio" name="pago" value="${v}"${i ? '' : ' checked'}><span><b>${t}</b><small>${d}</small></span></label>`).join('')}</div></fieldset>
        <div class="campo"><label class="acepto"><input type="checkbox" id="acepto" required><span>He leído la <a href="${T.privacidad}" target="_blank" rel="noopener">política de privacidad</a> y sé que tengo <a href="info.html?p=envios" target="_blank">14 días para devolverlo</a>.</span></label></div>
        <button class="btn" type="submit">${PAGOS.tarjeta[2]}</button></form>
      <aside aria-label="Tu pedido"><details${matchMedia('(min-width:1001px)').matches ? ' open' : ''}><summary><span>Tu pedido, ${n} ${n === 1 ? 'artículo' : 'artículos'}</span><span>${eur(st)}</span></summary><h2>Tu pedido</h2>
        <ul>${c.map(l => { const x = E.lineaInfo(l); return x ? `<li><img src="${esc(x.img)}" alt="" width="54" height="54"><span>${esc(x.p.n)}<small>${x.opcion ? esc(x.opcion) + ', ' : ''}${l.q} ${l.q === 1 ? 'unidad' : 'unidades'}</small></span><b>${eur(x.precio * l.q)}</b></li>` : ''; }).join('')}</ul>
        <div><p class="fila"><span>Productos</span><span>${eur(st)}</span></p><p class="fila"><span>Envío</span><span>${gratis ? 'Gratis' : 'Según tu dirección'}</span></p><p class="fila total"><span>${gratis ? 'Total' : 'Total sin envío'}</span><span>${eur(st)}</span></p><p class="p-nota"><a href="cesta.html">Cambiar la cesta</a></p></div></details></aside></div></div>`;
    const f = $('form', main), boton = $('button[type=submit]', f);
    f.addEventListener('change', e => { if (e.target.name === 'pago') boton.textContent = PAGOS[e.target.value][2]; });
    // la provincia sale sola con el código postal
    $('#cp').addEventListener('input', e => { const v = e.target.value.replace(/\D/g, ''); if (v !== e.target.value) e.target.value = v; const pr = PROV[+v.slice(0, 2) - 1]; if (v.length === 5 && pr) { $('#provincia').value = pr; quitar($('#provincia')); } });
    const REGLAS = {
      correo: v => /^\S+@\S+\.\S{2,}$/.test(v) || 'Escribe el correo completo, con su @.', telefono: v => v.replace(/\D/g, '').length >= 9 || 'Faltan números en el teléfono.', nombre: v => v.trim().length > 4 || 'Escribe tu nombre y tus apellidos.',
      calle: v => v.trim().length > 4 || 'Escribe la calle y el número.', cp: v => (/^\d{5}$/.test(v) && !!PROV[+v.slice(0, 2) - 1]) || 'El código postal tiene cinco números.', poblacion: v => v.trim().length > 1 || 'Escribe tu población.', provincia: v => v.trim().length > 1 || 'Escribe tu provincia.',
    };
    const quitar = i => { i.removeAttribute('aria-invalid'); $('.err', i.closest('.campo'))?.remove(); const ay = $('.ay', i.closest('.campo')); ay ? i.setAttribute('aria-describedby', ay.id) : i.removeAttribute('aria-describedby'); };
    const marcar = (i, t) => { quitar(i); i.setAttribute('aria-invalid', 'true'); i.closest('.campo').insertAdjacentHTML('beforeend', `<p class="err" id="${i.id}-err">${t}</p>`); i.setAttribute('aria-describedby', i.id + '-err'); };
    const mirar = i => { const r = i.id === 'acepto' ? i.checked || 'Marca la casilla para poder seguir.' : REGLAS[i.id] ? REGLAS[i.id](i.value) : true; r === true ? quitar(i) : marcar(i, r); return r === true; };
    f.addEventListener('focusout', e => { if (e.target.value && REGLAS[e.target.id]) mirar(e.target); });
    $('#acepto').addEventListener('change', e => { if (e.target.checked) quitar(e.target); });
    f.addEventListener('submit', e => {
      e.preventDefault(); const mal = [...Object.keys(REGLAS), 'acepto'].map(id => $('#' + id)).filter(i => !mirar(i));
      if (mal.length) { mal[0].focus(); return; }
      const v = $('input[name=pago]:checked', f).value;
      main.innerHTML = `<div class="cont p-fin"><h1 tabindex="-1">Hasta aquí llega la muestra</h1><p>${v === 'banco' ? 'En la tienda de verdad, ahora verías el número de cuenta y te llegaría el pedido por correo.' : `En la tienda de verdad, ahora se abriría ${v === 'paypal' ? 'PayPal' : 'la pantalla del banco'} para pagar ${eur(st)}.`}</p><p>No se ha cobrado nada, y lo que has escrito no ha salido de tu navegador.</p><a class="btn" href="./">Volver a la portada</a></div>`;
      window.scrollTo(0, 0); $('h1', main).focus();
    });
  }
})();
