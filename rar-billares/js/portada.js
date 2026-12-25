/* La carta de colores con la mesa en 3D, el presupuesto, los colores en la ficha y la página de pago */
(() => {
  const U = window.__RB, E = window.__T, T = window.TIENDA, PAG = document.body.dataset.pag, { porId, esc, eur, url, COLORES } = U;
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)], qs = new URLSearchParams(location.search);
  $$('[data-crudo]').forEach(d => { d.innerHTML = window.__sec(d.dataset.crudo); });
  if (location.hash.length > 1) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());
  const SIM = COLORES.simonis, color = s => SIM.find(c => c.s === s), variante = (id, s) => id * 1000 + 1 + SIM.findIndex(c => c.s === s);

  // ---------- la carta y la mesa ----------
  const carta = $('.carta'), caja = $('.mesa3d');
  if (carta) {
    let c = color(qs.get('c')) || color('tournament-blue'), ac = qs.get('m') === 'gris' ? 'gris' : 'negra', tocado = false;
    const pinta = () => { $('.ca-nom b').textContent = c.n; $('.ca-nom span').textContent = c.en === c.n ? '' : c.en; $$('[name=pano]', carta).forEach(i => { i.checked = i.value === c.s; }); $$('[name=acabado]', carta).forEach(i => { i.checked = i.value === ac; }); $('[data-mesa]').href = url(ac === 'gris' ? 3288 : 3309); $('.m-foto').src = `img/m3-${ac}.webp`; const s = $('#pr-col'); if (s && tocado) { s.value = c.s; s.dispatchEvent(new Event('change')); } };
    const al3d = ya => { const m = window.__mesa; if (!m) return; m.acabado(ac); m.pano(c.c, ya); };
    carta.addEventListener('change', e => { const t = e.target; if (t.name === 'pano') { c = color(t.value); tocado = true; pinta(); window.__mesa?.pano(c.c); } else if (t.name === 'acabado') { ac = t.value; pinta(); window.__mesa?.acabado(ac); } });
    carta.addEventListener('submit', e => { e.preventDefault(); E.anadir(821, variante(821, c.s), 1); });
    $('[data-tapizar]').addEventListener('click', () => { tocado = true; pinta(); const r = $('[name=que]'); if (r) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); } });
    pinta(); window.__mesa ? al3d(true) : addEventListener('mesa', () => al3d(true), { once: true });
    // el juego
    const dice = $('[data-dice]'), rom = $('[data-romper]'), col = $('[data-colocar]'), raton = matchMedia('(hover:hover) and (pointer:fine)').matches;
    rom.onclick = () => { if (window.__mesa?.romper()) dice.textContent = ''; }; col.onclick = () => window.__mesa?.colocar();
    caja.addEventListener('juego', ({ detail: j }) => { rom.hidden = j.movidas; col.hidden = !j.movidas; dice.textContent = j.rodando ? '' : !j.movidas ? 'Arrastra para girar la mesa' : j.metidas ? `${j.metidas === 1 ? 'Una bola metida' : j.metidas + ' bolas metidas'}. ${raton ? 'Haz clic en' : 'Toca'} el paño para tirar` : `${raton ? 'Haz clic en' : 'Toca'} el paño para tirar`; });
  }

  // ---------- presupuesto ----------
  const f = $('.pr-form');
  if (f) {
    const sel = $('#pr-col'), pone = () => { const c = color(sel.value); $('.pr-sel i').style.background = c ? c.c : ''; $('.pr-sel').classList.toggle('con', !!c); }; sel.addEventListener('change', pone);
    if (color(qs.get('c'))) sel.value = qs.get('c'); pone();
    const mesa = () => { const q = f.que.value; $('.pr-color').hidden = q === 'Un evento o un alquiler'; $$('.pr-mesa')[0].hidden = q === 'Un evento o un alquiler'; }; f.addEventListener('change', mesa); mesa();
    document.addEventListener('click', e => { const a = e.target.closest('[data-que]'); if (!a) return; $$('[name=que]', f).forEach(i => { i.checked = i.value === a.dataset.que; }); mesa(); });
    f.addEventListener('submit', e => {
      e.preventDefault(); const d = f.elements, ev = d.que.value === 'Un evento o un alquiler', c = color(d.col.value), mal = [[d.nom, 'Escribe tu nombre.'], [d.pob, 'Dinos en qué población está.']].filter(([i, t]) => { const v = i.value.trim().length < 2, q = i.closest('.campo'); $('.err', q)?.remove(); i.toggleAttribute('aria-invalid', v); if (v) { q.insertAdjacentHTML('beforeend', `<p class="err" id="${i.id}-e">${t}</p>`); i.setAttribute('aria-describedby', i.id + '-e'); } else i.removeAttribute('aria-describedby'); return v; }); if (mal.length) return mal[0][0].focus();
      const l = ['Hola, quiero pedir presupuesto.', 'Necesito: ' + d.que.value.toLowerCase()]; if (!ev) { l.push('Tamaño: ' + (d.tam.value || 'no lo sé')); if (c) l.push(`Paño: Simonis 860, ${c.n.toLowerCase()} (${c.en})`); } l.push('Dónde: ' + d.pob.value.trim()); if (d.txt.value.trim()) l.push(d.txt.value.trim()); l.push(d.nom.value.trim());
      const t = l.join('\n'), por = e.submitter?.dataset.por || 'wa', u = por === 'wa' ? `https://wa.me/${T.whatsapp}?text=${encodeURIComponent(t)}` : `mailto:${T.email}?subject=${encodeURIComponent('Presupuesto: ' + d.que.value.toLowerCase())}&body=${encodeURIComponent(t)}`; window.__envio = u; por === 'wa' ? open(u, '_blank', 'noopener') : location.assign(u);
    });
  }

  // ---------- ficha: los paños se eligen por su color ----------
  if (PAG === 'producto' && $('.comprar')) {
    const p = U.P.find(x => x.s === qs.get('p')), carta2 = { 821: SIM, 820: SIM, 818: COLORES.basalt, 1430: COLORES.star }[p?.id], ops = $('.opciones');
    if (carta2 && ops) {
      ops.classList.add('colores'); const et = $('.et', ops), nombre = () => { const b = $('button[aria-pressed=true]', ops), c = carta2[+b.dataset.v - p.id * 1000 - 1]; et.innerHTML = `Color: <b>${esc(c.n)}</b>`; const a = $('[data-ver3d]'); if (a) a.href = `./?c=${c.s}#mesa`; };
      $$('button', ops).forEach(b => { const c = carta2[+b.dataset.v - p.id * 1000 - 1]; b.style.setProperty('--c', c.c); b.title = c.n; b.innerHTML = `<i aria-hidden="true"></i><span class="vh">${esc(c.n)}</span>`; b.addEventListener('click', nombre); });
      if (carta2 === SIM) $('.comprar').insertAdjacentHTML('afterend', '<p class="f-mas"><a data-ver3d href="./#mesa">Ver este color puesto en una mesa, en 3D</a></p>');
      if (qs.get('c')) $$('button', ops).find(b => carta2[+b.dataset.v - p.id * 1000 - 1].s === qs.get('c'))?.click(); nombre();
    }
    if (p?.id === 3309 || p?.id === 3288) $('.comprar').insertAdjacentHTML('afterend', `<p class="f-mas"><a href="./?m=${p.id === 3288 ? 'gris' : 'negra'}#mesa">Verla en 3D y elegir el paño</a></p>`);
    if (p && ['mesas', 'snooker'].includes(p.c[0])) $('.f-info .corto, .f-info h1')?.closest('.f-info').insertAdjacentHTML('beforeend', '<p class="f-montaje">El transporte y el montaje van aparte. <a href="info.html?p=presupuesto">Pide presupuesto</a> con tu población.</p>');
  }
  // ---------- datos y pago ----------
  if (PAG === 'pago') {
    const main = $('#main'), c = E.leer();
    if (!c.length) { main.innerHTML = '<div class="cont p-fin"><h1>Datos y pago</h1><p>Tu cesta está vacía.</p><a class="btn" href="tienda.html">Ver la tienda</a></div>'; return; }
    const st = E.subtotal(c), n = E.unidades(c), campo = (id, et, op = {}) => `<div class="campo ${op.cl || ''}"><label for="${id}">${et}</label><input id="${id}" name="${id}" type="${op.tipo || 'text'}" autocomplete="${op.auto || 'off'}" value="${op.val || ''}" required></div>`;
    main.innerHTML = `<div class="cont pago"><h1>Datos y pago</h1><div class="pago-cols"><form novalidate>
      <fieldset class="p-sec"><legend>Tus datos</legend><div class="p-campos">${campo('nombre', 'Nombre y apellidos', { auto: 'name' })}${campo('correo', 'Correo electrónico', { tipo: 'email', auto: 'email', cl: 'm' })}${campo('telefono', 'Teléfono', { tipo: 'tel', auto: 'tel', cl: 'm' })}</div></fieldset>
      <fieldset class="p-sec"><legend>Dónde lo entregamos</legend><div class="p-campos">${campo('calle', 'Calle, número y piso', { auto: 'street-address' })}${campo('cp', 'Código postal', { auto: 'postal-code', cl: 'm' })}${campo('poblacion', 'Población', { auto: 'address-level2', cl: 'm' })}${campo('pais', 'País', { auto: 'country-name', val: 'España' })}</div></fieldset>
      <fieldset class="p-sec"><legend>Cómo quieres pagar</legend><div class="p-op"><label><input type="radio" name="pago" value="paypal" checked><span><b>Tarjeta o PayPal</b><small>Pagas al momento.</small></span></label><label><input type="radio" name="pago" value="banco"><span><b>Transferencia</b><small>Te damos el número de cuenta y enviamos el pedido al recibirla.</small></span></label></div></fieldset>
      <button class="btn" type="submit">Hacer el pedido</button></form>
      <aside aria-label="Tu pedido"><h2>Tu pedido</h2><ul>${c.map(l => { const x = E.lineaInfo(l); return x ? `<li><img src="${esc(x.img)}" alt="" width="54" height="54"><span>${esc(x.p.n)}<small>${l.q} ${l.q === 1 ? 'unidad' : 'unidades'}</small></span><b>${eur(x.precio * l.q)}</b></li>` : ''; }).join('')}</ul><p class="fila"><span>Envío</span><span>Según tu dirección</span></p><p class="fila total"><span>Total sin envío</span><span>${eur(st)}</span></p><p class="p-nota"><a href="cesta.html">Cambiar la cesta</a></p></aside></div></div>`;
    const fo = $('form', main), REG = { nombre: [v => v.trim().length > 4, 'Escribe tu nombre y tus apellidos.'], correo: [v => /^\S+@\S+\.\S{2,}$/.test(v), 'Escribe el correo completo, con su @.'], telefono: [v => v.replace(/\D/g, '').length >= 9, 'Faltan números en el teléfono.'], calle: [v => v.trim().length > 4, 'Escribe la calle y el número.'], cp: [v => v.trim().length > 3, 'Escribe tu código postal.'], poblacion: [v => v.trim().length > 1, 'Escribe tu población.'], pais: [v => v.trim().length > 2, 'Escribe el país.'] };
    const mirar = i => { const [ok, t] = REG[i.id], b = ok(i.value), q = i.closest('.campo'); $('.err', q)?.remove(); i.toggleAttribute('aria-invalid', !b); if (!b) { q.insertAdjacentHTML('beforeend', `<p class="err" id="${i.id}-e">${t}</p>`); i.setAttribute('aria-describedby', i.id + '-e'); } else i.removeAttribute('aria-describedby'); return b; };
    fo.addEventListener('focusout', e => { if (e.target.value && REG[e.target.id]) mirar(e.target); });
    fo.addEventListener('submit', e => { e.preventDefault(); const mal = Object.keys(REG).map(id => $('#' + id)).filter(i => !mirar(i)); if (mal.length) return mal[0].focus(); main.innerHTML = '<div class="cont p-fin"><h1 tabindex="-1">Hasta aquí llega la muestra</h1><p>En la tienda de verdad, ahora pasarías al pago y te llegaría el pedido por correo.</p><p>No se ha cobrado nada, y lo que has escrito no ha salido de tu navegador.</p><a class="btn" href="./">Volver a la portada</a></div>'; scrollTo(0, 0); $('h1', main).focus(); });
  }
})();
