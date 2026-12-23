/* El configurador de la 5.1, los modos de uso, los vídeos, los enlaces de la ficha y la página de pago */
(() => {
  const U = window.__SA, E = window.__T, T = window.TIENDA, PAG = document.body.dataset.pag, { porId, esc, eur, enl, MODELOS, PIEZAS, MODOS } = U;
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)], qs = new URLSearchParams(location.search);
  $$('[data-crudo]').forEach(d => { d.innerHTML = window.__sec(d.dataset.crudo); });

  $('.menu>.cont')?.insertAdjacentHTML('beforeend', '<p class="menu-nota">Directo de fábrica a cualquier país</p>');

  // ---------- configurador ----------
  const f = $('.m-panel');
  if (f) {
    const DE_SERIE = ['garras', 'synchro', 'disparador', 'bastidor'], precio = id => porId.get(id).p, pieza = k => PIEZAS.find(x => x.k === k), N = { garras: 'las garras', synchro: 'el synchro', disparador: 'el disparador', bastidor: 'el bastidor de cuerdas' };
    let m = MODELOS[qs.get('m')] ? qs.get('m') : 'pro'; const sel = new Set(qs.has('a') ? qs.get('a').split(',').filter(pieza) : DE_SERIE); if (sel.has('disparador')) sel.add('synchro');
    let nota = '';
    function cuenta() {
      const M = MODELOS[m], extra = [...sel].filter(k => !DE_SERIE.includes(k)), serie = DE_SERIE.filter(k => sel.has(k)), sueltas = precio(M.id) + serie.reduce((s, k) => s + precio(pieza(k).id), 0), completa = serie.length === 4;
      const ids = completa ? [M.completa] : [M.id, ...serie.map(k => pieza(k).id)]; extra.forEach(k => ids.push(pieza(k).id));
      return { ids, completa, sueltas, pc: precio(M.completa), falta: DE_SERIE.filter(k => !sel.has(k)), total: ids.reduce((s, i) => s + precio(i), 0) };
    }
    const y = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' y ' + l.at(-1) : l[0];
    function pinta() {
      const c = cuenta(), M = MODELOS[m], av = $('.m-aviso'); $('.m-suma b').textContent = eur(c.total); $('.m-modelo-d').textContent = M.d;
      $$('input[name=modelo]').forEach(i => { i.checked = i.value === m; }); $$('.m-acc input').forEach(i => { i.checked = sel.has(i.value); });
      let h = nota ? `<p>${nota}</p>` : '';
      if (c.completa) h += `<p>Es la ${enl(M.completa, M.t + ' completa')}. Te cuesta <b>${eur(c.sueltas - c.pc)} menos</b> que comprando las piezas sueltas.</p>`;
      else if (c.pc < c.sueltas) h += `<p>La ${enl(M.completa, M.t + ' completa')} trae además ${y(c.falta.map(k => N[k]))} y cuesta <b>${eur(c.sueltas - c.pc)} menos</b>.</p><button type="button" class="m-cambia">Pasar a la completa</button>`;
      else if (sel.has('garras') && sel.has('synchro')) h += `<p>También hay un ${enl(21775, 'kit de garras y synchro')} en una misma pieza, por ${eur(precio(21775))}.</p>`;
      if (av.innerHTML !== h) av.innerHTML = h; nota = '';
    }
    const al3d = mira => { const q = window.__prensa; if (!q) return; q.modelo(m); PIEZAS.forEach(x => q.pon(x.k, sel.has(x.k), mira)); };
    f.addEventListener('change', e => {
      const t = e.target; if (t.name === 'modelo') m = t.value; else if (t.type === 'checkbox') { t.checked ? sel.add(t.value) : sel.delete(t.value);
        if (t.value === 'disparador' && t.checked && !sel.has('synchro')) { sel.add('synchro'); nota = 'El disparador se instala en el synchro, así que lo hemos añadido también.'; }
        if (t.value === 'synchro' && !t.checked && sel.delete('disparador')) nota = 'Sin el synchro no se puede poner el disparador, así que lo hemos quitado.'; }
      pinta(); al3d(true);
    });
    f.addEventListener('click', e => { if (e.target.closest('.m-cambia')) { DE_SERIE.forEach(k => sel.add(k)); pinta(); al3d(true); $('.m-total .btn').focus({ preventScroll: true }); } });
    f.addEventListener('submit', e => { e.preventDefault(); E.anadirVarios(cuenta().ids.map(id => ({ id, v: 0, q: 1 }))); });
    pinta();
    // al abrir se monta sola, pieza a pieza
    const arranca = () => { const q = window.__prensa; q.modelo(m); if (q.reduce) return al3d(false); [...PIEZAS].filter(x => sel.has(x.k)).forEach((x, i) => setTimeout(() => { if (sel.has(x.k)) q.pon(x.k, true, false); }, 500 + i * 420)); };
    window.__prensa ? arranca() : addEventListener('prensa', arranca, { once: true });
    if (location.hash === '#monta' && qs.has('a')) $('#monta').scrollIntoView();
  }

  // ---------- modos ----------
  const mp = $('.mo-p');
  if (mp) {
    const tabs = $$('.mo-tabs button');
    const ver = (i, foco) => { const x = MODOS[i]; tabs.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; }); mp.setAttribute('aria-labelledby', 'mo-t' + i); if (foco) tabs[i].focus();
      mp.innerHTML = `<div class="mo-f">${x.f.map(([s, a], k) => `<img src="img/${s}.webp" alt="${esc(a)}"${k ? ' hidden' : ''}>`).join('')}${x.f.length > 1 ? `<div class="mo-g" role="group" aria-label="Posición de la prensa">${x.f.map(([, , t], k) => `<button type="button" aria-pressed="${!k}">${t}</button>`).join('')}</div>` : ''}</div><div class="mo-t"><h3>${esc(x.h)}</h3><p>${esc(x.d)}</p>${x.nota ? `<p>${x.nota}</p>` : ''}<p class="mo-con">Se hace con ${x.con.map(id => { const [a, t] = { 18757: ['las', 'garras estándar'], 18680: ['el', 'synchro'], 18733: ['el', 'disparador'], 18667: ['el', 'bastidor de cuerdas'] }[id]; return a + ' ' + enl(id, t); }).join(' y ')}.</p></div>`; };
    tabs.forEach((b, i) => { b.onclick = () => ver(i); b.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); ver((i + d + tabs.length) % tabs.length, true); } }; });
    mp.addEventListener('click', e => { const b = e.target.closest('.mo-g button'); if (!b) return; const n = $$('.mo-g button', mp).indexOf(b); $$('.mo-g button', mp).forEach((q, k) => q.setAttribute('aria-pressed', k === n)); $$('.mo-f img', mp).forEach((q, k) => { q.hidden = k !== n; }); });
    ver(0);
  }

  // ---------- vídeos: YouTube no se carga hasta que lo pides ----------
  document.addEventListener('click', e => { const b = e.target.closest('[data-video]'); if (b) b.outerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${b.dataset.video}?autoplay=1" title="${esc(b.getAttribute('aria-label'))}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`; });

  // ---------- ficha ----------
  if (PAG === 'producto' && $('.comprar')) {
    const p = U.P.find(x => x.s === qs.get('p')); const pz = p && PIEZAS.find(x => x.id === p.id), mo = p && Object.entries(MODELOS).find(([, x]) => x.id === p.id || x.completa === p.id); const l = [];
    if (pz) l.push(`<a href="./?a=${pz.k}#monta">Verlo puesto en la prensa, en 3D</a>`); if (mo) l.push(`<a href="./?m=${mo[0]}${mo[1].id === p.id ? '&a=garras' : ''}#monta">Verla en 3D y elegir accesorios</a>`);
    if (p && (p.id === 18544 || p.id === 18566)) l.push(`<a href="https://www.sniperarchery.com/wp-content/uploads/MANUAL-${p.id === 18544 ? 'PRO' : 'BASIC'}.pdf" target="_blank" rel="noopener">Descargar el manual (PDF)</a>`);
    if (l.length) $('.comprar').insertAdjacentHTML('afterend', `<p class="f-mas">${l.join('')}</p>`);
  }

  // ---------- datos y pago ----------
  if (PAG === 'pago') {
    const main = $('#main'), c = E.leer();
    if (!c.length) { main.innerHTML = '<div class="cont p-fin"><h1>Datos y pago</h1><p>Tu cesta está vacía.</p><a class="btn" href="tienda.html">Ver la tienda</a></div>'; return; }
    const st = E.subtotal(c), n = E.unidades(c), campo = (id, et, op = {}) => `<div class="campo ${op.cl || ''}"><label for="${id}">${et}</label><input id="${id}" name="${id}" type="${op.tipo || 'text'}" autocomplete="${op.auto || 'off'}" value="${op.val || ''}" required></div>`;
    main.innerHTML = `<div class="cont pago"><h1>Datos y pago</h1><div class="pago-cols"><form novalidate>
      <fieldset class="p-sec"><legend>Tus datos</legend><div class="p-campos">${campo('nombre', 'Nombre y apellidos', { auto: 'name' })}${campo('correo', 'Correo electrónico', { tipo: 'email', auto: 'email', cl: 'm' })}${campo('telefono', 'Teléfono', { tipo: 'tel', auto: 'tel', cl: 'm' })}</div></fieldset>
      <fieldset class="p-sec"><legend>Dónde lo entregamos</legend><div class="p-campos">${campo('calle', 'Calle, número y piso', { auto: 'street-address' })}${campo('cp', 'Código postal', { auto: 'postal-code', cl: 'm' })}${campo('poblacion', 'Población', { auto: 'address-level2', cl: 'm' })}${campo('pais', 'País', { auto: 'country-name', val: 'España' })}</div></fieldset>
      <fieldset class="p-sec"><legend>Cómo quieres pagar</legend><div class="p-op"><label><input type="radio" name="pago" value="paypal" checked><span><b>PayPal</b><small>Entras en tu cuenta y confirmas.</small></span></label><label><input type="radio" name="pago" value="banco"><span><b>Transferencia</b><small>Te damos el número de cuenta y enviamos el pedido al recibirla.</small></span></label></div></fieldset>
      <button class="btn" type="submit">Hacer el pedido</button></form>
      <aside aria-label="Tu pedido"><h2>Tu pedido</h2><ul>${c.map(l => { const x = E.lineaInfo(l); return x ? `<li><img src="${esc(x.img)}" alt="" width="54" height="54"><span>${esc(x.p.n)}<small>${l.q} ${l.q === 1 ? 'unidad' : 'unidades'}</small></span><b>${eur(x.precio * l.q)}</b></li>` : ''; }).join('')}</ul><p class="fila"><span>Envío</span><span>Según tu dirección</span></p><p class="fila total"><span>Total sin envío</span><span>${eur(st)}</span></p><p class="p-nota"><a href="cesta.html">Cambiar la cesta</a></p></aside></div></div>`;
    const fo = $('form', main), REG = { nombre: [v => v.trim().length > 4, 'Escribe tu nombre y tus apellidos.'], correo: [v => /^\S+@\S+\.\S{2,}$/.test(v), 'Escribe el correo completo, con su @.'], telefono: [v => v.replace(/\D/g, '').length >= 9, 'Faltan números en el teléfono.'], calle: [v => v.trim().length > 4, 'Escribe la calle y el número.'], cp: [v => v.trim().length > 3, 'Escribe tu código postal.'], poblacion: [v => v.trim().length > 1, 'Escribe tu población.'], pais: [v => v.trim().length > 2, 'Escribe el país.'] };
    const mirar = i => { const [ok, t] = REG[i.id], b = ok(i.value), q = i.closest('.campo'); $('.err', q)?.remove(); i.toggleAttribute('aria-invalid', !b); if (!b) { q.insertAdjacentHTML('beforeend', `<p class="err" id="${i.id}-e">${t}</p>`); i.setAttribute('aria-describedby', i.id + '-e'); } else i.removeAttribute('aria-describedby'); return b; };
    fo.addEventListener('focusout', e => { if (e.target.value && REG[e.target.id]) mirar(e.target); });
    fo.addEventListener('submit', e => { e.preventDefault(); const mal = Object.keys(REG).map(id => $('#' + id)).filter(i => !mirar(i)); if (mal.length) return mal[0].focus(); main.innerHTML = '<div class="cont p-fin"><h1 tabindex="-1">Hasta aquí llega la muestra</h1><p>En la tienda de verdad, ahora pasarías al pago y te llegaría el pedido por correo.</p><p>No se ha cobrado nada, y lo que has escrito no ha salido de tu navegador.</p><a class="btn" href="./">Volver a la portada</a></div>'; scrollTo(0, 0); $('h1', main).focus(); });
  }
})();
