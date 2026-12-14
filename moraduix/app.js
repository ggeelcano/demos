// Moraduix Kids · tienda de muestra: cesta, ficha, buscador, menú, pestañas, carriles y portada.
(() => {
  const D = window.MORADUIX, P = D.P;
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const euro = n => n.toFixed(2).replace('.', ',') + ' €';
  const h = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wa = t => `https://wa.me/${D.wa}?text=${encodeURIComponent(t)}`;
  const foto = (id, k) => `img/p/${id}-${k || P[id].f[0]}.webp`;
  const header = $('.header');

  // ---------- aviso ----------
  let tAviso;
  function aviso(t) { const a = $('#aviso'); a.textContent = t; a.hidden = false; clearTimeout(tAviso); tAviso = setTimeout(() => a.hidden = true, 4200); }

  // ---------- paneles (menú, cesta, ficha) con foco atrapado ----------
  const velo = $('#velo'); let abierto = null, volver = null;
  function abrir(el, desde) {
    cerrar(true); abierto = el; volver = desde || document.activeElement;
    el.hidden = false; if (el.id !== 'ficha') velo.hidden = false;
    document.body.style.overflow = 'hidden';
    const f = el.querySelector('button, a[href], input'); if (f) f.focus();
    if (el.id === 'menuMovil') $('#abrirMenu').setAttribute('aria-expanded', 'true');
  }
  function cerrar(sinFoco) {
    if (!abierto) return; abierto.hidden = true; velo.hidden = true; document.body.style.overflow = '';
    if (abierto.id === 'menuMovil') $('#abrirMenu').setAttribute('aria-expanded', 'false');
    abierto = null; if (!sinFoco && volver && volver.focus) volver.focus({ preventScroll: true });
  }
  velo.addEventListener('click', () => cerrar());
  document.addEventListener('keydown', e => {
    if (!abierto) return;
    if (e.key === 'Escape') { e.preventDefault(); cerrar(); }
    if (e.key === 'Tab') { const f = $$('button:not([disabled]), a[href], input, select', abierto).filter(x => x.offsetParent !== null); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
  });
  $('#ficha').addEventListener('click', e => { if (e.target.id === 'ficha') cerrar(); });

  // ---------- menú móvil y enlaces con pestaña ----------
  $('#abrirMenu').addEventListener('click', e => abrir($('#menuMovil'), e.currentTarget));
  $('#cerrarMenu').addEventListener('click', () => cerrar());
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const id = a.getAttribute('href').slice(1);
    if (a.dataset.aviso) { e.preventDefault(); cerrar(true); aviso(a.dataset.aviso === 'cuenta' ? 'En la tienda de verdad aquí entras a tu cuenta: pedidos, direcciones y facturas.' : 'En la tienda de verdad aquí van sus textos legales.'); return; }
    const dest = document.getElementById(id); if (!dest) return;
    e.preventDefault(); if (abierto && abierto.id === 'menuMovil') cerrar(true);
    if (a.dataset.tab) activarTab(a.dataset.tab);
    const y = dest.getBoundingClientRect().top + scrollY - header.offsetHeight - 8;
    scrollTo({ top: y, behavior: quieto ? 'auto' : 'smooth' });
  });

  // ---------- pestañas de la tienda ----------
  const tabs = $$('.tabs [role="tab"]');
  function activarTab(k, foco) {
    tabs.forEach(b => { const on = b.dataset.t === k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; $('#panel-' + b.dataset.t).hidden = !on; if (on && foco) b.focus(); if (on) b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); });
  }
  tabs.forEach(b => b.addEventListener('click', () => activarTab(b.dataset.t)));
  $('.tabs').addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const i = tabs.findIndex(b => b.getAttribute('aria-selected') === 'true'); activarTab(tabs[(i + d + tabs.length) % tabs.length].dataset.t, true); });

  // ---------- carriles ----------
  $$('.rail').forEach(r => {
    const btns = $$(`.rail-btn[data-rail="${r.id}"]`);
    const pinta = () => { btns[0].disabled = r.scrollLeft < 8; btns[1].disabled = r.scrollLeft + r.clientWidth > r.scrollWidth - 8; };
    btns.forEach(b => b.addEventListener('click', () => r.scrollBy({ left: +b.dataset.dir * r.clientWidth * 0.9, behavior: quieto ? 'auto' : 'smooth' })));
    r.addEventListener('scroll', pinta, { passive: true }); addEventListener('resize', pinta); pinta();
  });

  // ---------- portada ----------
  const sl = $('#slides'), slides = $$('.slide', sl), puntos = $$('.puntos button'); let actual = 0, tSl;
  function ir(k) {
    actual = (k + slides.length) % slides.length; sl.style.transform = `translateX(${-100 * actual}%)`;
    slides.forEach((s, i) => { s.setAttribute('aria-hidden', i !== actual); $$('a, button', s).forEach(x => x.tabIndex = i === actual ? 0 : -1); });
    puntos.forEach((p, i) => p.setAttribute('aria-current', i === actual));
  }
  const auto = () => { clearInterval(tSl); if (!quieto) tSl = setInterval(() => ir(actual + 1), 6500); };
  puntos.forEach(p => p.addEventListener('click', () => { ir(+p.dataset.ir); auto(); }));
  $$('.hero-flecha').forEach(b => b.addEventListener('click', () => { ir(actual + +b.dataset.sl); auto(); }));
  const hero = $('.hero'); hero.addEventListener('mouseenter', () => clearInterval(tSl)); hero.addEventListener('mouseleave', auto); hero.addEventListener('focusin', () => clearInterval(tSl));
  let x0 = null; sl.addEventListener('touchstart', e => x0 = e.touches[0].clientX, { passive: true }); sl.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) { ir(actual + (dx < 0 ? 1 : -1)); auto(); } x0 = null; });
  auto();
  // mensajes de la barra superior en el móvil
  const msgs = $$('.topbar-msg span'); let im = 0; msgs[0].classList.add('on');
  if (!quieto) setInterval(() => { msgs[im].classList.remove('on'); im = (im + 1) % msgs.length; msgs[im].classList.add('on'); }, 3800);

  // ---------- cesta ----------
  let cesta = []; try { cesta = JSON.parse(localStorage.getItem('moraduix-cesta') || '[]'); } catch (e) { }
  const guardar = () => { try { localStorage.setItem('moraduix-cesta', JSON.stringify(cesta)); } catch (e) { } };
  function volar(desde) {
    if (quieto || !desde) return;
    const r = desde.getBoundingClientRect(), dst = $('#abrirCesta').getBoundingClientRect(); if (!r.width) return;
    const c = desde.cloneNode(); Object.assign(c.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', zIndex: 200, objectFit: 'contain', background: '#fff', borderRadius: '8px', transition: 'all .7s cubic-bezier(.5,-.2,.6,1)', pointerEvents: 'none', opacity: 1 });
    c.removeAttribute('hidden'); c.classList.remove('alt'); document.body.appendChild(c);
    requestAnimationFrame(() => Object.assign(c.style, { left: dst.left + dst.width / 2 - 16 + 'px', top: dst.top + 4 + 'px', width: '32px', height: '32px', opacity: .4 }));
    setTimeout(() => c.remove(), 750);
  }
  function add(it, desde) {
    const ya = cesta.find(x => x.id === it.id && x.color === it.color && x.talla === it.talla);
    if (ya) ya.cant += it.cant || 1; else cesta.push({ cant: 1, ...it });
    guardar(); pintarCesta(); volar(desde);
    const c = $('#contador'); c.classList.remove('salta'); void c.offsetWidth; c.classList.add('salta');
  }
  const subtotal = () => Math.round(cesta.reduce((a, x) => a + P[x.id].pr * x.cant, 0) * 100) / 100;
  function envioTxt(sub) { return sub >= D.gratis ? '<b>Tienes el envío gratis.</b>' : sub ? `Te faltan <b>${euro(D.gratis - sub)}</b> para el envío gratis.` : `Envío gratis en compras superiores a <b>${euro(D.gratis)}</b>.`; }
  function pintarCesta() {
    const n = cesta.reduce((a, x) => a + x.cant, 0), sub = subtotal();
    const c = $('#contador'); c.textContent = n; c.hidden = !n; $('#abrirCesta').setAttribute('aria-label', `Cesta, ${n} ${n === 1 ? 'producto' : 'productos'}`);
    $('#cestaLista').innerHTML = cesta.length ? cesta.map((x, i) => { const p = P[x.id]; return `<li><img src="${foto(x.id)}" alt=""><div><b>${h(p.n)}</b><small>${h([x.color, x.talla && x.talla !== 'Única' ? 'Talla ' + x.talla : ''].filter(Boolean).join(' · '))}</small>
      <div class="cant" aria-label="Cantidad"><button type="button" data-menos="${i}" aria-label="Quitar uno">−</button><span>${x.cant}</span><button type="button" data-mas="${i}" aria-label="Añadir uno">+</button></div></div>
      <div><p class="precio">${euro(p.pr * x.cant)}</p><button type="button" class="link quitar" data-quitar="${i}">Quitar</button></div></li>`; }).join('') : '<li class="vacia">Tu cesta está vacía.</li>';
    $('#cestaSub').textContent = euro(sub);
    $('#cestaEnvio').innerHTML = envioTxt(sub);
    $('#cestaBarra i').style.width = Math.min(100, sub / D.gratis * 100) + '%'; $('#cestaBarra').classList.toggle('lleno', sub >= D.gratis);
    $('#pagar').disabled = !cesta.length;
    $('#cestaWa').href = wa(['Hola, quiero hacer este pedido:', ...cesta.map(x => { const p = P[x.id]; return `· ${x.cant} × ${p.n}${x.color ? ', ' + x.color.toLowerCase() : ''}${x.talla && x.talla !== 'Única' ? ', talla ' + x.talla : ''} · ${euro(p.pr * x.cant)}`; }), `Total: ${euro(sub)}`].join('\n'));
    $('#cestaWa').hidden = !cesta.length;
  }
  $('#cestaLista').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.mas) cesta[+b.dataset.mas].cant++;
    if (b.dataset.menos) { const x = cesta[+b.dataset.menos]; x.cant--; if (!x.cant) cesta.splice(+b.dataset.menos, 1); }
    if (b.dataset.quitar) cesta.splice(+b.dataset.quitar, 1);
    guardar(); pintarCesta(); const f = $('#cestaLista button'); if (f) f.focus(); else $('#cerrarCesta').focus();
  });
  $('#abrirCesta').addEventListener('click', e => abrir($('#cesta'), e.currentTarget));
  $('#cerrarCesta').addEventListener('click', () => cerrar());
  $('#pagar').addEventListener('click', () => aviso('Esto es una muestra. En la tienda de verdad aquí se paga con tarjeta, Bizum, Apple Pay, Google Pay o Klarna.'));
  pintarCesta();

  // ---------- ficha de producto ----------
  function radios(cont, sel, cb) {
    const bs = $$(sel, cont);
    const marca = b => { bs.forEach(x => { x.setAttribute('aria-checked', x === b); x.tabIndex = x === b ? 0 : -1; }); cb(b); };
    bs.forEach(b => b.addEventListener('click', () => marca(b)));
    cont.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const i = bs.findIndex(x => x.getAttribute('aria-checked') === 'true'); const b = bs[(i + d + bs.length) % bs.length]; marca(b); b.focus(); });
  }
  const tallaIni = p => { const l = p.t.filter(t => !p.ta.includes(t)); return ['3 años', '2 años', '2-6 años', '25', '12-18 m'].find(t => l.includes(t)) || l[0] || p.t[0]; };
  function ficha(id, op = {}, desde) {
    const p = P[id]; if (!p) return;
    const st = { color: op.color || (p.c[0] && p.c[0].n) || null, talla: op.talla && !p.ta.includes(op.talla) ? op.talla : tallaIni(p), cant: 1, foto: 0 };
    const dto = p.an ? Math.round((1 - p.pr / p.an) * 100) : 0;
    $('#fichaCuerpo').innerHTML = `<div class="fi-fotos"><div class="fi-grande"><img id="fiImg" src="${foto(id, p.f[0])}" alt="${h(p.n)}"></div>
      ${p.f.length > 1 ? `<div class="fi-minis">${p.f.map((k, i) => `<button type="button" aria-pressed="${!i}" data-k="${k}" aria-label="Foto ${i + 1}"><img src="${foto(id, k)}" alt=""></button>`).join('')}</div>` : ''}</div>
      <div class="fi-info">
        <p class="fi-marca">${h([p.m, p.e ? 'De ' + p.e : ''].filter(Boolean).join(' · '))}</p>
        <h2 id="fichaNom">${h(p.n)}</h2>
        <p class="fi-precio"><span${p.an ? ' class="rebaja"' : ''}>${euro(p.pr)}</span>${p.an ? `<s>${euro(p.an)}</s>` : ''}<small>IVA incluido${dto ? ` · −${dto} %` : ''}</small></p>
        ${p.c.length ? `<div><p class="fi-et">Estampado: <span id="fiCol">${h(st.color)}</span></p><div class="opciones" role="radiogroup" aria-label="Estampado" id="fiColores">${p.c.map(c => `<button type="button" role="radio" aria-checked="${c.n === st.color}" tabindex="${c.n === st.color ? 0 : -1}" data-v="${h(c.n)}"><i class="bola" style="--c:${c.hex}"></i>${h(c.n)}</button>`).join('')}</div></div>` : ''}
        ${p.t[0] !== 'Única' ? `<div><p class="fi-et">Talla</p><div class="opciones" role="radiogroup" aria-label="Talla" id="fiTallas">${p.t.map(t => { const ag = p.ta.includes(t); return `<button type="button" role="radio" aria-checked="${t === st.talla}" tabindex="${t === st.talla ? 0 : -1}" data-v="${h(t)}"${ag ? ' aria-disabled="true" class="agotada" title="Agotada"' : ''}>${h(t)}</button>`; }).join('')}</div>${p.ta.length ? `<p class="fi-agot">Tachadas: tallas agotadas. <button type="button" class="link" id="fiAvisar">Avisadme cuando vuelvan</button></p>` : ''}</div>` : '<p class="fi-et">Talla única</p>'}
        <div class="fi-compra"><div class="cant" aria-label="Cantidad"><button type="button" id="fiMenos" aria-label="Uno menos">−</button><span id="fiCant">1</span><button type="button" id="fiMas" aria-label="Uno más">+</button></div><button type="button" class="btn" id="fiAdd">Añadir a la cesta</button></div>
        ${p.d ? `<p class="fi-desc">${h(p.d)}</p>` : ''}<div class="fi-ayuda">${p.pb ? `<button type="button" class="link" id="fiProbar">Pruébaselo en el probador</button>` : ''}<a id="fiWa" href="#" target="_blank" rel="noopener">¿Dudas con la talla? Pregúntanos</a></div>
        <ul class="fi-datos"><li>Envío gratis en compras superiores a 75 €. Península y Baleares, 6,50 €: de 2 a 6 días laborables.</li><li>Cambios y devoluciones en 14 días.</li>${p.m === 'Moraduix' ? '<li>Diseñado y hecho en Mallorca por Moraduix.</li>' : ''}<li><a href="#tallas" data-cierra>Guía de tallas por altura</a></li></ul>
      </div>`;
    const waT = () => $('#fiWa').href = wa(`Hola, tengo una duda con la talla de «${p.n}»${st.color ? ', estampado ' + st.color.toLowerCase() : ''}. ¿Qué talla me recomendáis para un peque que mide … cm?`);
    waT();
    if ($('#fiColores')) radios($('#fiColores'), 'button', b => { st.color = b.dataset.v; $('#fiCol').textContent = st.color; waT(); });
    if ($('#fiTallas')) radios($('#fiTallas'), 'button:not(.agotada)', b => { st.talla = b.dataset.v; });
    if ($('#fiAvisar')) $('#fiAvisar').addEventListener('click', () => aviso('En la tienda de verdad aquí dejas tu correo y te avisamos cuando vuelva tu talla.'));
    $$('.fi-minis button').forEach(b => b.addEventListener('click', () => { $$('.fi-minis button').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#fiImg').src = foto(id, b.dataset.k); }));
    $('#fiMenos').addEventListener('click', () => { st.cant = Math.max(1, st.cant - 1); $('#fiCant').textContent = st.cant; });
    $('#fiMas').addEventListener('click', () => { st.cant = Math.min(20, st.cant + 1); $('#fiCant').textContent = st.cant; });
    $('#fiAdd').addEventListener('click', () => { add({ id, color: st.color, talla: st.talla, cant: st.cant }, $('#fiImg')); aviso(`Añadido a la cesta: ${p.n}${p.t[0] !== 'Única' ? ', talla ' + st.talla : ''}.`); });
    if ($('#fiProbar')) $('#fiProbar').addEventListener('click', () => { cerrar(true); probar(p.pb + ':' + id); });
    $$('[data-cierra]', $('#fichaCuerpo')).forEach(a => a.addEventListener('click', () => cerrar(true)));
    abrir($('#ficha'), desde);
  }
  $('#cerrarFicha').addEventListener('click', () => cerrar());
  document.addEventListener('click', e => {
    const f = e.target.closest('[data-ficha]'); if (f) { ficha(f.dataset.ficha, {}, f); return; }
    const pb = e.target.closest('[data-probar]'); if (pb) probar(pb.dataset.probar);
  });
  function probar(cod) {
    const [quien, zona, id] = cod.split(':');
    if (window.MXProbador) window.MXProbador.poner(quien, zona, id);
    const v = $('#probador'); scrollTo({ top: v.getBoundingClientRect().top + scrollY - header.offsetHeight - 8, behavior: quieto ? 'auto' : 'smooth' });
  }

  // ---------- buscador ----------
  const q = $('#q'), sug = $('#sugerencias');
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const sing = w => w.length > 4 && /es$/.test(w) ? w.slice(0, -2) : w.length > 3 && /s$/.test(w) ? w.slice(0, -1) : w;
  const indice = Object.entries(P).map(([id, p]) => [id, norm([p.n, p.m, p.e, p.ti, ...p.c.map(c => c.n)].join(' '))]);
  let res = [], sel = -1;
  function buscar() {
    const t = norm(q.value.trim()); sel = -1;
    if (t.length < 2) { sug.hidden = true; q.setAttribute('aria-expanded', 'false'); return; }
    const ws = t.split(/\s+/).map(sing);
    res = indice.filter(([, s]) => ws.every(w => s.includes(w))).slice(0, 8).map(([id]) => id);
    sug.innerHTML = res.length ? res.map((id, i) => `<li role="option" id="sg${i}" aria-selected="false"><button type="button" data-ficha="${id}" tabindex="-1"><img src="${foto(id)}" alt=""><span><b>${h(P[id].n)}</b><small>${h([P[id].m, euro(P[id].pr)].filter(Boolean).join(' · '))}</small></span></button></li>`).join('') : `<li class="vacio">No hay nada con «${h(q.value.trim())}» en esta muestra. Prueba con sudadera, vestido, peto o barefoot.</li>`;
    sug.hidden = false; q.setAttribute('aria-expanded', 'true');
  }
  q.addEventListener('input', buscar);
  q.addEventListener('keydown', e => {
    if (sug.hidden || !res.length) return;
    const d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (d) { e.preventDefault(); sel = (sel + d + res.length) % res.length; $$('li[role="option"]', sug).forEach((l, i) => l.setAttribute('aria-selected', i === sel)); q.setAttribute('aria-activedescendant', 'sg' + sel); }
    if (e.key === 'Escape') { sug.hidden = true; q.setAttribute('aria-expanded', 'false'); }
  });
  $('#buscar').addEventListener('submit', e => { e.preventDefault(); const id = res[Math.max(0, sel)]; if (id) { sug.hidden = true; ficha(id, {}, q); } });
  document.addEventListener('click', e => { if (!e.target.closest('.buscar')) { sug.hidden = true; q.setAttribute('aria-expanded', 'false'); } });
  sug.addEventListener('click', () => { sug.hidden = true; });

  // ---------- boletín ----------
  $('#boletin').addEventListener('submit', e => { e.preventDefault(); aviso('Gracias. En la tienda de verdad te llegaría un correo para confirmar la suscripción.'); e.target.reset(); });

  window.MX = { P, D, euro, h, wa, add, ficha, aviso, radios, quieto, foto, envioTxt };
})();
