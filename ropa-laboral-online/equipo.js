// EL PROBADOR «DE LA CABEZA A LOS PIES» (Ropa Laboral Online, 9-dic-2026)
// Une el probador con modelo de MS Diseño Textil / Universal Partner con el configurador de EPI por zonas que nos pasó Josu:
// el modelo en el centro con un punto numerado en cada zona del cuerpo, una tarjeta por zona a los lados (con la foto de lo elegido
// y una línea hasta su punto), y al lado: personas, zonas, prendas de esa zona, color, talla y el total para toda la plantilla
// con SUS portes (5,90 €, gratis desde 300 €) y SUS descuentos (5 % desde 500 €, 10 % desde 1.000 €).
// El modelo se pone la prenda que se toca (fotos del mismo modelo con cada prenda suya, hechas con IA a partir de sus fotos).
(() => {
  const T = window.MSTienda, esc = document.getElementById('eqEscena');
  if (!T || !esc || !T.MS.equipo) return;
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const E = T.MS.equipo, P = T.MS.P, euro = T.euro, img = T.img, h = T.esc;
  const Z = Object.fromEntries(E.zonas.map((z, k) => [z.k, { ...z, i: k }]));
  const sec = esc.closest('.equipo');
  const modelo = $('.eq-modelo', esc), fotos = $$('.eq-modelo > img', esc), barrido = $('.eq-barrido', esc), svg = $('.eq-lineas', esc);
  const cartas = Object.fromEntries($$('.eq-carta', esc).map(c => [c.dataset.z, c]));
  const pins = Object.fromEntries($$('.eq-pin', esc).map(c => [c.dataset.z, c]));
  const chips = $$('.eq-zonas button', sec), subsEl = $('.eq-subs', sec), prodsEl = $('#eqProds'), detEl = $('#eqDet');
  const st = { n: 1, activa: 'arriba', sub: '', sel: {}, mo: null, frente: 0, turno: 0 };
  const item = (z, pid) => E.items[z].find(x => x.pid === pid);
  const tallaIni = p => p.tallas.includes('M') ? 'M' : p.tallas.includes('42') ? '42' : p.tallas[Math.floor((p.tallas.length - 1) / 2)];
  const colorDe = (p, n) => p.colores.find(c => c.n === n) || p.colores[0] || null;
  const bola = c => c ? `<i class="eq-bola" style="--c:${c.hex};--c2:${c.hex2 || c.hex}"></i>` : '';
  const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;

  // ---------- el modelo: fundido de una foto a otra con un barrido de luz ----------
  async function vestir(mo) {
    if (!mo || mo === st.mo) return;
    st.mo = mo; const t = ++st.turno, src = img(mo);
    try { await T.cargar(src); } catch (e) { }
    if (t !== st.turno) return;
    const actual = fotos[st.frente], sig = fotos[1 - st.frente];
    sig.src = src; sig.alt = 'El modelo con el equipo elegido'; sig.classList.add('on'); actual.classList.remove('on'); actual.alt = ''; st.frente = 1 - st.frente;
    if (!T.quieto) { barrido.style.setProperty('--mo', `url("${src}")`); barrido.classList.remove('va'); void barrido.offsetWidth; barrido.classList.add('va'); }
  }
  // si se quita la prenda que lleva puesta, se pone otra de las elegidas (arriba, abrigo, piernas) o la base
  const moDeRepuesto = () => { for (const z of ['abrigo', 'arriba', 'piernas', 'cara']) { const s = st.sel[z]; if (s) { const it = item(z, s.pid); if (it && it.mo) return it.mo; } } return 'mo-base'; };

  // ---------- tarjetas a los lados y líneas hasta cada punto ----------
  function colocar() {
    const W = esc.clientWidth, H = esc.clientHeight; if (!W || !H) return;
    const mr = modelo.getBoundingClientRect(), er = esc.getBoundingClientRect();
    const mx = mr.left - er.left, my = mr.top - er.top, mw = mr.width, mh = mr.height;
    const lados = { i: [], d: [] };
    for (const z of E.zonas) lados[z.lado].push(z);
    const lineas = [];
    for (const [lado, zs] of Object.entries(lados)) {
      zs.sort((a, b) => a.pin[1] - b.pin[1]);
      const hs = zs.map(z => cartas[z.k].offsetHeight), gap = 10;
      let tops = zs.map((z, k) => my + z.pin[1] / 100 * mh - hs[k] / 2);
      for (let k = 0; k < tops.length; k++) tops[k] = Math.max(k ? tops[k - 1] + hs[k - 1] + gap : 0, tops[k]);
      const sobra = tops[tops.length - 1] + hs[hs.length - 1] - H;
      if (sobra > 0) for (let k = tops.length - 1; k >= 0; k--) { tops[k] = Math.min(tops[k], (k < tops.length - 1 ? tops[k + 1] - gap - hs[k] : H - hs[k])); }
      zs.forEach((z, k) => {
        const c = cartas[z.k]; c.style.top = Math.max(0, tops[k]) + 'px';
        const cw = c.offsetWidth, cx = lado === 'i' ? c.offsetLeft + cw : c.offsetLeft, cy = Math.max(0, tops[k]) + hs[k] / 2;
        const px = mx + z.pin[0] / 100 * mw, py = my + z.pin[1] / 100 * mh;
        lineas.push(`<path class="${z.k === st.activa ? 'on' : ''}${st.sel[z.k] ? ' con' : ''}" d="M${cx.toFixed(1)} ${cy.toFixed(1)} H${(cx + (px - cx) * 0.45).toFixed(1)} L${px.toFixed(1)} ${py.toFixed(1)}"/>`);
      });
    }
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.innerHTML = lineas.join('');
  }

  // ---------- pintar ----------
  function pintarCartas() {
    for (const z of E.zonas) {
      const c = cartas[z.k], s = st.sel[z.k], p = s && P[s.pid], im = $('.eq-c-img img', c);
      c.classList.toggle('on', z.k === st.activa); c.classList.toggle('con', !!s);
      pins[z.k].classList.toggle('on', z.k === st.activa); pins[z.k].classList.toggle('con', !!s);
      $('em', c).textContent = p ? `${p.nombre}${s.color ? ' · ' + s.color : ''}` : 'Sin elegir';
      if (p) { im.src = img(p.img[0]); im.hidden = false; } else { im.removeAttribute('src'); im.hidden = true; }
      $('.eq-c-mas', c).hidden = !!p;
      c.setAttribute('aria-label', `${Z[z.k].i + 1}. ${z.n}: ${p ? p.nombre : 'sin elegir'}`);
      c.setAttribute('aria-pressed', z.k === st.activa);
    }
    chips.forEach(b => { const on = b.dataset.z === st.activa; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; b.classList.toggle('con', !!st.sel[b.dataset.z]); });
    $('#eqCuenta').textContent = `${Object.keys(st.sel).length} de ${E.zonas.length} zonas`;
  }
  function pintarSubs() {
    const z = Z[st.activa];
    subsEl.hidden = !z.subs.length;
    subsEl.innerHTML = z.subs.length ? [['', 'Todo'], ...z.subs].map(([k, n]) => `<button type="button" data-sub="${k}" class="${k === st.sub ? 'on' : ''}" aria-pressed="${k === st.sub}">${h(n)}</button>`).join('') : '';
    $$('button', subsEl).forEach(b => b.addEventListener('click', () => { st.sub = b.dataset.sub; pintarSubs(); pintarProds(); }));
  }
  function pintarProds() {
    const z = st.activa, s = st.sel[z];
    const lista = E.items[z].filter(x => !st.sub || x.sub === st.sub);
    prodsEl.setAttribute('aria-label', 'Prendas para ' + Z[z].n.toLowerCase());
    prodsEl.innerHTML = lista.map(x => { const p = P[x.pid], on = s && s.pid === x.pid; return `<li><button type="button" class="eq-prod${on ? ' on' : ''}" data-pid="${x.pid}" aria-pressed="${!!on}">
      <span class="eq-p-img"><img src="${img(p.img[0])}" alt="" loading="lazy"></span>
      <span class="eq-p-n">${h(p.nombre)}</span><span class="eq-p-pr">${euro(p.precio)}</span>
      <i class="eq-p-mas" aria-hidden="true">${on ? '<svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>'}</i>
    </button></li>`; }).join('');
    $$('.eq-prod', prodsEl).forEach(b => b.addEventListener('click', () => elegir(z, b.dataset.pid, b)));
  }
  function pintarDetalle() {
    const z = Z[st.activa], s = st.sel[z.k];
    if (!s) { detEl.innerHTML = `<p class="eq-d-vacio"><b>${z.i + 1}. ${h(z.n)}:</b> elige una prenda de la lista (${h(z.d.toLowerCase())}).</p>`; return; }
    const p = P[s.pid];
    detEl.innerHTML = `<div class="eq-d-cab"><p><b>${h(z.n)}:</b> ${h(p.nombre)} <span>Ref. ${h(p.ref)}</span></p><strong>${euro(p.precio)}</strong></div>
      ${p.colores.length > 1 ? `<p class="eq-d-et">Color</p><div class="eq-d-col" role="radiogroup" aria-label="Color">${p.colores.map(c => `<button type="button" role="radio" class="${c.n === s.color ? 'on' : ''}" aria-checked="${c.n === s.color}" data-c="${h(c.n)}">${bola(c)}${h(c.n)}</button>`).join('')}</div>` : ''}
      ${p.tallas[0] === 'Única' ? '<p class="eq-d-et">Talla única</p>' : `<p class="eq-d-et">Talla</p><div class="eq-d-tallas tallas" role="radiogroup" aria-label="Talla">${p.tallas.map(t => `<button type="button" role="radio" class="${t === s.talla ? 'on' : ''}" aria-checked="${t === s.talla}" data-talla="${h(t)}">${h(t)}</button>`).join('')}</div>`}
      <p class="eq-d-acc"><button type="button" class="link" data-ficha-eq>Ver la ficha</button><button type="button" class="link rojo" data-quitar>Quitar de ${h(z.n.toLowerCase())}</button></p>`;
    const col = $('.eq-d-col', detEl); if (col) T.radios(col, 'button', b => { s.color = b.dataset.c; pintarCartas(); pintarTotal(); });
    const tal = $('.eq-d-tallas', detEl); if (tal) T.radios(tal, 'button', b => { s.talla = b.dataset.talla; pintarTotal(); });
    $('[data-quitar]', detEl).addEventListener('click', () => quitar(z.k));
    $('[data-ficha-eq]', detEl).addEventListener('click', () => T.ficha(p.id, { color: s.color, talla: s.talla }));
  }
  function pintarTotal() {
    const zs = E.zonas.filter(z => st.sel[z.k]);
    const uno = Math.round(zs.reduce((a, z) => a + P[st.sel[z.k].pid].precio, 0) * 100) / 100;
    const sub = Math.round(uno * st.n * 100) / 100, pct = T.descuentoDe(sub), dto = Math.round(sub * pct) / 100, portes = zs.length ? T.portesDe(sub) : 0, tot = sub - dto + portes;
    $('#eqLineas').innerHTML = zs.map(z => { const s = st.sel[z.k], p = P[s.pid]; return `<li><span><b>${Z[z.k].i + 1}</b>${h(p.nombre)}<small>${h([s.color, p.tallas[0] !== 'Única' ? 'Talla ' + s.talla : ''].filter(Boolean).join(' · '))}</small></span><span>${euro(p.precio)}</span></li>`; }).join('') || '<li class="vacio">Aún no has elegido nada.</li>';
    $('#eqUno').textContent = euro(uno);
    $('#eqTotN').textContent = `Total · ${plural(st.n, 'persona', 'personas')}`;
    $('#eqTotal').textContent = euro(tot);
    $('#eqExtra').innerHTML = zs.length ? [`Prendas: ${euro(sub)}`, pct ? `<b>Descuento ${pct} %: −${euro(dto)}</b>` : '', portes ? `Portes: ${euro(portes)}` : '<b>Portes gratis</b>'].filter(Boolean).join(' · ') : '';
    $('#eqAdd').disabled = !zs.length;
    // barra bajo el modelo: lo que falta para la siguiente ventaja
    const sg = T.siguiente(sub), barra = $('#eqBarra');
    $('#eqPers').textContent = plural(st.n, 'persona', 'personas');
    $('#eqFalta').textContent = !zs.length ? 'elige alguna prenda' : sg ? `faltan ${euro(sg.falta)} para ${sg.que}` : `portes gratis y ${T.MS.desc[1][1]} % de descuento`;
    $('i', barra).style.width = Math.min(100, sub / T.MS.desc[1][0] * 100) + '%';
    barra.classList.toggle('lleno', !sg && !!zs.length);
    // WhatsApp
    const msg = [`Hola, quiero vestir a ${plural(st.n, 'persona', 'personas')} con este equipo de la web:`, ...zs.map(z => { const s = st.sel[z.k], p = P[s.pid]; return `· ${z.n}: ${p.nombre} (ref. ${p.ref})${s.color ? ', ' + s.color.toLowerCase() : ''}${p.tallas[0] !== 'Única' ? ', talla ' + s.talla : ''} · ${euro(p.precio)}`; }),
      `Por persona: ${euro(uno)}. Total: ${euro(tot)}${pct ? ` con el ${pct} % de descuento` : ''}${portes ? ' con portes' : ', portes gratis'}.`, 'Las tallas os las paso por aquí. ¿Me lo preparáis?'].join('\n');
    $('#eqWa').href = T.wa(msg);
  }
  const todo = () => { pintarCartas(); pintarSubs(); pintarProds(); pintarDetalle(); pintarTotal(); colocar(); };

  // ---------- acciones ----------
  function activar(z, foco) {
    if (st.activa !== z) st.sub = '';
    st.activa = z; todo();
    const s = st.sel[z], it = s && item(z, s.pid); if (it && it.mo) vestir(it.mo);
    if (foco) chips.find(b => b.dataset.z === z).focus({ preventScroll: true });
  }
  function elegir(z, pid, boton) {
    const s = st.sel[z];
    if (s && s.pid === pid) return quitar(z);                         // tocar otra vez la elegida la quita (como el ✓ de la captura)
    const p = P[pid], it = item(z, pid);
    st.sel[z] = { pid, color: (colorDe(p, it.color) || {}).n || null, talla: tallaIni(p) };
    marcarTipo(null);
    todo();
    if (it.mo) vestir(it.mo);
    // la tarjeta del cuerpo «late» al recibir la prenda
    const c = cartas[z]; c.classList.remove('late'); void c.offsetWidth; c.classList.add('late');
    if (boton) { const nb = $(`.eq-prod[data-pid="${pid}"]`, prodsEl); if (nb) nb.focus({ preventScroll: true }); }
    // en el móvil el modelo queda arriba, fuera de la vista: se sube a él para ver la prenda puesta (tocando la tarjeta se vuelve a la lista)
    if (boton && innerWidth < 1000) { const r = modelo.getBoundingClientRect(); if (r.bottom < 80 || r.top > innerHeight) setTimeout(() => esc.scrollIntoView({ behavior: T.quieto ? 'auto' : 'smooth', block: 'start' }), 120); }
  }
  function quitar(z) {
    const s = st.sel[z]; if (!s) return;
    const it = item(z, s.pid); delete st.sel[z];
    marcarTipo(null); todo();
    if (it && it.mo === st.mo) vestir(moDeRepuesto());
  }
  const tipos = $$('.eq-tipos button', sec);
  function marcarTipo(k) { tipos.forEach(b => { const on = k != null && +b.dataset.tipo === k; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); }
  function cargarTipo(k) {
    st.sel = {};
    if (k >= 0) for (const [z, pid] of Object.entries(E.tipos[k].sel)) { const p = P[pid], it = item(z, pid); st.sel[z] = { pid, color: (colorDe(p, it.color) || {}).n || null, talla: tallaIni(p) }; }
    marcarTipo(k); st.sub = '';
    st.activa = k >= 0 ? (st.sel.arriba ? 'arriba' : Object.keys(st.sel)[0]) : 'arriba';
    todo();
    const s = st.sel.arriba || st.sel.abrigo, z = st.sel.arriba ? 'arriba' : 'abrigo', it = s && item(z, s.pid);
    vestir(it && it.mo ? it.mo : 'mo-base');
  }

  chips.forEach(b => b.addEventListener('click', () => activar(b.dataset.z)));
  $('.eq-zonas', sec).addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const k = E.zonas.findIndex(z => z.k === st.activa); activar(E.zonas[(k + d + E.zonas.length) % E.zonas.length].k, true); });
  Object.values(cartas).forEach(c => c.addEventListener('click', () => { activar(c.dataset.z); if (innerWidth < 1000) $('.eq-panel', sec).scrollIntoView({ behavior: T.quieto ? 'auto' : 'smooth', block: 'start' }); }));
  Object.values(pins).forEach(c => c.addEventListener('click', () => activar(c.dataset.z)));
  tipos.forEach(b => b.addEventListener('click', () => cargarTipo(+b.dataset.tipo)));
  T.cant($('[data-cant="eq"]', sec), v => { st.n = v; pintarTotal(); });
  $('#eqAdd').addEventListener('click', () => {
    const zs = E.zonas.filter(z => st.sel[z.k]); if (!zs.length) return;
    zs.forEach((z, k) => { const s = st.sel[z.k], p = P[s.pid]; setTimeout(() => T.add({ nombre: p.nombre, det: [s.color, p.tallas[0] !== 'Única' ? 'Talla ' + s.talla : null].filter(Boolean), unit: p.precio, cant: st.n, img: img(p.img[0]), logo: false, clave: [p.id, s.color, s.talla, ''].join('|') }, $('.eq-c-img img', cartas[z.k])), k * 140); });
  });
  addEventListener('resize', colocar);
  if ('ResizeObserver' in window) new ResizeObserver(colocar).observe(esc);
  fotos.forEach(i => i.addEventListener('load', colocar));
  st.mo = fotos[0].getAttribute('src').replace(/^img\/|\.webp$/g, '');
  cargarTipo(0);
})();
