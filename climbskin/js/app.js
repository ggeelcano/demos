// Cesta, menú, filtros, mapa de la piel y movimientos de la página. Es una demostración: no cobra ni envía nada.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], P = window.PRODS, de = id => P.find(p => p.id === id), LS = 'climbskin-muestra';
  const eur = n => n.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d)(?=,))/g, '.') + '\u00a0€', quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  // ---------- cesta: líneas { id, o: opción, q }
  let C = []; const lee = () => { try { C = JSON.parse(localStorage.getItem(LS) || '[]').filter(l => { const p = de(l.id); return p && !p.ag && l.q > 0 && (!p.op || (p.op[1][l.o] && !p.op[1][l.o][2])); }); } catch { } }; lee();
  const precio = l => { const p = de(l.id); return p.op ? p.op[1][l.o][1] : p.p; }, suma = () => C.reduce((a, l) => a + precio(l) * l.q, 0), uds = () => C.reduce((a, l) => a + l.q, 0);
  const envio = () => { if (C.length && C.every(l => de(l.id).dig)) return 0; const v = $('#pc')?.value.trim() || ''; return /^(35|38|51|52)\d{3}$/.test(v) ? 14.95 : 3.95; };
  function guarda() { try { localStorage.setItem(LS, JSON.stringify(C)); } catch { } pinta(); }
  function mete(id, q = 1, o = 0) { const p = de(id); if (!p || p.ag) return; o = p.op ? o : 0; if (p.op && (!p.op[1][o] || p.op[1][o][2])) return; const l = C.find(x => x.id === id && x.o === o); if (l) l.q = Math.min(20, l.q + q); else C.push({ id, o, q }); }
  const linea = (l, i) => { const p = de(l.id); return `<li><span class="mi"><img src="img/w/${p.id}-0-s.webp" width="74" height="74" alt=""></span><div class="no"><a href="producto.html?p=${p.id}">${p.n}</a><span>${p.op ? (p.op[0] === 'Talla' ? 'Talla ' : '') + p.op[1][l.o][0] : p.s}</span></div><span class="im">${eur(precio(l) * l.q)}</span><div class="ac"><div class="paso mini" role="group" aria-label="Cantidad de ${p.n}"><button type="button" data-l="${i}" data-m="-1" aria-label="Quitar una unidad de ${p.n}">−</button><output>${l.q}</output><button type="button" data-l="${i}" data-m="1" aria-label="Añadir una unidad de ${p.n}">+</button></div><button type="button" class="enl quita" data-l="${i}" data-m="0" aria-label="Quitar ${p.n} de la cesta">Quitar</button></div></li>`; };
  function pinta() {
    const n = uds(), t = suma(), e = envio(); $$('[data-n]').forEach(x => { x.textContent = n; x.hidden = !n; }); $$('[data-abre-cesta]').forEach(x => x.setAttribute('aria-label', n ? `Tu cesta, ${n} ${n === 1 ? 'producto' : 'productos'}, ${eur(t)}` : 'Tu cesta, vacía'));
    $$('[data-lineas]').forEach(x => x.innerHTML = C.map(linea).join('') || '<li class="vacia" style="display:block;border:0">Todavía no has añadido nada.</li>'); $$('[data-sub]').forEach(x => x.textContent = eur(t)); $$('[data-env]').forEach(x => x.textContent = eur(e)); $$('[data-tot]').forEach(x => x.textContent = eur(t + e)); $$('[data-si=llena]').forEach(x => x.hidden = !n); $$('[data-si=vacia]').forEach(x => x.hidden = !!n); $$('[data-pagar]').forEach(x => x.textContent = 'Pagar ' + eur(t + e));
    const av = $('#rped'); if (av) av.hidden = true; const dig = C.length > 0 && C.every(l => de(l.id).dig); ['pd', 'pc', 'pl'].forEach(i => { const x = $('#' + i); if (x) x.closest('.campo').hidden = dig; });
    const te = $('#tenv'); if (te) { const v = $('#pc').value.trim(); te.textContent = C.length && !e ? 'La tarjeta regalo va por correo electrónico, sin gastos de envío.' : e > 4 ? 'Envío a Canarias, Ceuta y Melilla.' : /^\d{5}$/.test(v) ? 'Envío a la Península y Baleares.' : 'El envío cambia según el código postal.'; }
  }
  let toque = { t: -1e9 }; const cajon = $('#cajon'), abre = e => { if (cajon && !cajon.open) { cajon.showModal(); toque = { t: performance.now(), x: e.clientX, y: e.clientY }; } };
  cajon?.addEventListener('click', e => {
    if (performance.now() - toque.t < 400 && Math.hypot(e.clientX - toque.x, e.clientY - toque.y) < 30) { e.preventDefault(); e.stopPropagation(); } // segundo toque del mismo doble clic
    else if (e.target === cajon) cajon.close();
    else if ($('#fped') && e.target.closest('a.b')) { e.preventDefault(); cajon.close(); scrollTo(0, 0); } // ya está en la cesta: no se recarga ni se pierde lo escrito
  }, true);
  window.CESTA = { ver: () => C.map(l => ({ ...l })), suma, uds, mete: (...a) => { mete(...a); guarda(); }, vacia: () => { C = []; guarda(); }, eur };
  document.addEventListener('click', e => {
    const z = e.target.closest('.zona'); if (z) return elige(z.closest('[data-mapa]'), z.dataset.z);
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.add) { const caja = b.closest('.compra'), q = d.conUds !== undefined ? +$('output', caja).textContent : 1, o = +(d.o || 0); mete(d.add, q, o); guarda(); if (caja && $('output', caja)) $('output', caja).textContent = 1; abre(e); }
    else if (d.kit) { window.PIEL.find(x => x.id === d.kit).p.forEach(id => mete(id)); guarda(); abre(e); }
    else if (d.uds) { const o = $('output', b.parentNode); o.textContent = lim(+o.textContent + +d.uds, 1, 20); }
    else if (d.l !== undefined) { const i = +d.l, m = +d.m, enCajon = !!b.closest('#cajon'); if (!m) C.splice(i, 1); else { C[i].q = Math.min(20, C[i].q + m); if (C[i].q < 1) C.splice(i, 1); } guarda(); const raiz = enCajon ? cajon : document; ($(`[data-l="${i}"][data-m="${m}"]`, raiz) || $('[data-cierra]', raiz) || $('h1'))?.focus?.(); }
    else if (d.abreCesta !== undefined) abre(e); else if (d.cierra !== undefined) cajon.close();
    else if (d.elige) elige(b.closest('[data-mapa]'), d.elige);
    else if (b.classList.contains('menu-b')) { const ab = $('#menu').classList.toggle('abre-m'); b.setAttribute('aria-expanded', ab); if (ab && !e.detail) $('#menu a').focus(); } // con teclado, el foco entra en el menú
  });
  const cab = $('.cab'), cierraM = () => { $('#menu').classList.remove('abre-m'); $('.menu-b').setAttribute('aria-expanded', false); };
  cab.addEventListener('focusout', e => { if (e.relatedTarget && !cab.contains(e.relatedTarget)) cierraM(); }); addEventListener('pointerdown', e => { if (!cab.contains(e.target)) cierraM(); }); $('#menu').addEventListener('click', e => { if (e.target.closest('a')) cierraM(); });
  addEventListener('keydown', e => { const m = $('#menu'); if (e.key === 'Escape' && m.classList.contains('abre-m')) { m.classList.remove('abre-m'); const b = $('.menu-b'); b.setAttribute('aria-expanded', false); b.focus(); } });
  addEventListener('storage', e => { if (e.key === LS) { lee(); pinta(); } });
  addEventListener('pageshow', e => { if (e.persisted && cajon?.open) cajon.close(); lee(); pinta(); }); // al volver atrás el navegador enseña la página como estaba

  // ---------- mapa de la piel
  function elige(m, id) { if (!m || !window.CONSEJO[id]) return; $$('[data-z]', m).forEach(z => z.toggleAttribute('data-si', z.dataset.z === id)); $$('[data-elige]', m).forEach(b => b.setAttribute('aria-pressed', b.dataset.elige === id)); const c = $('[data-consejo]', m); c.innerHTML = window.CONSEJO[id]; if (!quieto) c.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' }); }

  // ---------- tienda
  const cat = $('#cat'); if (cat) {
    const L = $$('li.pr', cat), ini = [...L]; let c = new URLSearchParams(location.search).get('c') || ''; if (!window.CATS.some(x => x[0] === c)) c = '';
    const ve = () => { const o = $('#orden').value, l = o ? [...ini].sort((a, b) => (de(a.dataset.id).ag || 0) - (de(b.dataset.id).ag || 0) || (de(a.dataset.id).p - de(b.dataset.id).p) * (o === 'sube' ? 1 : -1)) : ini; cat.append(...l); let n = 0; L.forEach(li => { li.hidden = !!c && li.dataset.c !== c; n += !li.hidden; }); $$('[data-c]', $('.filtros')).forEach(b => b.setAttribute('aria-pressed', b.dataset.c === c)); $('#cuantos').textContent = n + (n === 1 ? ' producto' : ' productos'); };
    $$('.filtros [data-c]').forEach(b => b.onclick = () => { c = b.dataset.c; history.replaceState(null, '', c ? '?c=' + c : location.pathname); ve(); }); $('#orden').onchange = ve; ve(); addEventListener('pageshow', ve);
  }

  // ---------- formularios
  const revisa = f => { for (const i of $$('input,textarea', f)) { if (i.closest('[hidden]')) continue; const mal = !i.value.trim() ? 'Rellena este campo.' : i.type === 'email' && !/^\S+@\S+\.\S+$/.test(i.value) ? 'Revisa el correo, parece incompleto.' : i.id === 'pc' && !/^\d{5}$/.test(i.value.trim()) ? 'El código postal tiene cinco cifras.' : ''; i.setCustomValidity(mal); if (mal) { i.reportValidity(); i.addEventListener('input', () => i.setCustomValidity(''), { once: true }); return false; } } return true; };
  $('#fcon')?.addEventListener('submit', e => { e.preventDefault(); if (!revisa(e.target)) return; const r = $('#rcon'); r.hidden = false; r.textContent = 'Esto es una muestra, así que el mensaje no se ha enviado. En la web definitiva llegaría al correo de Climbskin.'; r.scrollIntoView({ block: 'nearest' }); });
  $('#fped')?.addEventListener('submit', e => { e.preventDefault(); if (!revisa(e.target)) return; const r = $('#rped'); r.hidden = false; r.textContent = `Esto es una muestra y no se cobra nada. En la web definitiva aquí se abriría el pago con ${$('[name=pago]:checked').value.replace('Tarjeta', 'tarjeta')} por ${eur(suma() + envio())}.`; r.scrollIntoView({ block: 'nearest' }); });
  $('#pc')?.addEventListener('input', pinta); $$('[name=pago]').forEach(i => i.onchange = () => { $('#rped').hidden = true; });

  // ---------- discos colgados: se balancean solos y con el movimiento de la página
  const pen = $('[data-pendulo]'); if (pen && !quieto) {
    let a = 0, v = 0, y = scrollY, t0 = 0, visto = false; const f = t => { if (!visto) return; const dt = Math.min(.04, (t - t0) / 1000 || .016); t0 = t; const dy = scrollY - y; y = scrollY; v += (-a * 9 - v * .55 + lim(dy, -60, 60) * .34 + Math.sin(t / 1900) * 2.2) * dt; a += v * dt * 6; a = lim(a, -13, 13); pen.style.transform = `rotate(${a.toFixed(3)}deg)`; requestAnimationFrame(f); };
    new IntersectionObserver(([x]) => { const era = visto; visto = x.isIntersecting; if (visto && !era) { y = scrollY; t0 = performance.now(); if (Math.abs(a) < 1) a = 5; requestAnimationFrame(f); } }).observe(pen);
  }

  // ---------- tape que se desenrolla al bajar
  const cv = $('[data-tira]'); if (cv) {
    const x = cv.getContext('2d'), im = new Image(); let W = 0, H = 0, D = 1, m = null, X = -80, visto = false, corre = false;
    const alto = () => H > 120 ? 78 : 60;
    function muestra() { // tela negra con la espiral blanca cortada por el ancho, como la suya
      const h = alto(), w = Math.round(h * 3.3), c = document.createElement('canvas'); c.width = w * D; c.height = h * D; const q = c.getContext('2d'); q.scale(D, D); const e = document.createElement('canvas'), l = h * 2.15; e.width = e.height = l * D; const z = e.getContext('2d'); z.drawImage(im, 0, 0, e.width, e.height); z.globalCompositeOperation = 'source-in'; z.fillStyle = '#e9edf0'; z.fillRect(0, 0, e.width, e.height);
      q.fillStyle = '#17191b'; q.fillRect(0, 0, w, h); q.globalAlpha = .92; q.drawImage(e, w * .5 - l / 2, -l * .56, l, l); q.drawImage(e, -l / 2, h - l * .44, l, l); q.drawImage(e, w - l / 2, h - l * .44, l, l); q.globalAlpha = 1;
      q.fillStyle = 'rgba(255,255,255,.055)'; for (let i = 0; i < w; i += 2) q.fillRect(i, 0, 1, h); q.fillStyle = 'rgba(0,0,0,.20)'; for (let j = 0; j < h; j += 2) q.fillRect(0, j, w, 1); return c;
    }
    function mide() { const r = cv.getBoundingClientRect(); W = r.width; H = r.height; D = Math.min(2, devicePixelRatio || 1); cv.width = W * D; cv.height = H * D; if (im.naturalWidth) m = muestra(); X = meta(); dibuja(); }
    const meta = () => { if (quieto) return W + 200; const r = cv.getBoundingClientRect(), p = lim((innerHeight * .98 - r.top) / (innerHeight * .92)); return -60 + p * (W + 170); };
    function dibuja() {
      if (!m) return; const h = alto(), w = m.width / D, r = 42 - 15 * lim(X / W), ry = r * .30, y = (H - h) / 2 + 4; x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, W, H);
      x.save(); x.shadowColor = 'rgba(20,24,28,.32)'; x.shadowBlur = 9 * D; x.shadowOffsetY = 4 * D; x.fillStyle = '#17191b'; if (X > 0) x.fillRect(-20, y, X + 20, h); x.restore(); x.save(); x.beginPath(); x.rect(0, y, Math.max(0, X), h); x.clip(); for (let i = 0; i < X; i += w) x.drawImage(m, i, y, w, h); x.fillStyle = 'rgba(255,255,255,.10)'; x.fillRect(0, y, X, 1); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, y + h - 1.5, X, 1.5); const g = x.createLinearGradient(X - r * 2.6, 0, X, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.75)'); x.fillStyle = g; x.fillRect(X - r * 2.6, y, r * 2.6, h); x.restore();
      if (X > W + r + 4 || X < -r) return; const top = y - ry * .55; x.save(); x.shadowColor = 'rgba(20,24,28,.45)'; x.shadowBlur = 16 * D; x.shadowOffsetX = 7 * D; x.shadowOffsetY = 7 * D; x.fillStyle = '#15171a'; x.fillRect(X - r + 2, top + ry, r * 2 - 4, h - 2); x.restore();
      for (let c = -r; c < r; c += 1) { const k = (c + .5) / r, co = Math.sqrt(Math.max(0, 1 - k * k)), s = Math.asin(lim(k, -1, 1)) * r, u = (((s - X) % w) + w) % w, y0 = top + ry * co; x.drawImage(m, Math.min(m.width - D, u * D), 0, D, m.height, X + c, y0, 1.5, h); x.fillStyle = `rgba(0,0,0,${(.80 * (1 - co) + .10).toFixed(3)})`; x.fillRect(X + c, y0, 1.5, h); const br = Math.exp(-((k + .38) ** 2) / .05) * .17; x.fillStyle = `rgba(255,255,255,${br.toFixed(3)})`; x.fillRect(X + c, y0, 1.5, h); }
      // canto: capas de tela y mandril
      x.save(); x.beginPath(); x.ellipse(X, top, r, ry, 0, 0, 7); x.fillStyle = '#3a4047'; x.fill(); x.clip(); for (let q = r; q > r * .42; q -= 1.35) { x.beginPath(); x.ellipse(X, top, q, q * .30, 0, 0, 7); x.strokeStyle = (Math.round(q * 3) % 2) ? 'rgba(150,160,170,.55)' : 'rgba(12,14,16,.7)'; x.lineWidth = .7; x.stroke(); } x.beginPath(); x.ellipse(X, top, 15.5, 4.7, 0, 0, 7); x.fillStyle = '#f7f5f2'; x.fill(); x.beginPath(); x.ellipse(X, top, 12.5, 3.6, 0, 0, 7); x.fillStyle = '#f0a07f'; x.fill(); x.beginPath(); x.ellipse(X, top + 1.3, 11, 2.6, 0, 0, 7); x.fillStyle = '#5a3a2e'; x.fill(); x.restore();
    }
    const paso = () => { const t = meta(), d = t - X; if (Math.abs(d) < .3 || !visto) { X = t; dibuja(); corre = false; return; } X += d * .22; dibuja(); requestAnimationFrame(paso); }, arranca = () => { if (!corre && visto && m) { corre = true; requestAnimationFrame(paso); } };
    im.onload = () => { m = muestra(); X = meta(); dibuja(); }; im.width = im.height = 400; im.src = 'img/espiral.svg'; new ResizeObserver(mide).observe(cv); cv.addEventListener('contextrestored', mide); new IntersectionObserver(([e]) => { visto = e.isIntersecting; arranca(); }, { rootMargin: '80px' }).observe(cv); addEventListener('scroll', arranca, { passive: true }); window.TIRA = () => ({ X, W, meta: meta() });
  }
  pinta();
})();
