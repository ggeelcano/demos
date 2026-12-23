(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const V = window.VEH || [], RAIZ = document.documentElement.dataset.raiz || '';
  const TEL = '34637117525';
  /* si el navegador guarda la página de antes, sin gestion.js, sigue funcionando */
  const GG = window.GG || { foto: v => `${RAIZ}img/e/${v.id}.webp`, url: v => `${RAIZ}v/${v.slug}.html`, hoy: () => new Date().toISOString().slice(0, 10) };
  const m = cm => (cm / 100).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' m';
  const eur = n => n.toLocaleString('es-ES', { useGrouping: 'always' }) + ' €';
  const wa = t => 'https://wa.me/' + TEL + '?text=' + encodeURIComponent(t);
  const fecha = s => { const [a, b, c] = s.split('-'); return `${+c}/${+b}/${a}`; };

  /* menú */
  const ham = $('.ham'), nav = $('.nav');
  if (ham) {
    const pon = ab => { nav.classList.toggle('ab', ab); ham.setAttribute('aria-expanded', ab); };
    ham.addEventListener('click', () => pon(!nav.classList.contains('ab')));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('ab')) { pon(false); ham.focus(); } });
  }

  /* buscador de portada */
  const fb = $('#busca');
  if (fb) {
    const pasa = () => {
      const d = new FormData(fb);
      return V.filter(v => v.estado !== 'vendida' && (!d.get('tipo') || v.tipo === d.get('tipo')) &&
        (!d.get('dormir') || v.nocheMax >= +d.get('dormir')) && (!d.get('largo') || (v.L && v.L <= +d.get('largo'))) &&
        (!d.get('precio') || (v.precio && v.precio <= +d.get('precio'))));
    };
    const pinta = () => { const n = pasa().length; $('button', fb).textContent = n === 0 ? 'Ninguno con esos datos' : n === 1 ? 'Ver 1 vehículo' : `Ver ${n} vehículos`; };
    fb.addEventListener('change', pinta); pinta();
    fb.addEventListener('submit', e => {
      e.preventDefault(); const q = new URLSearchParams();
      for (const [k, v] of new FormData(fb)) if (v) q.set(k, v);
      location.href = 'vehiculos.html' + (String(q) ? '?' + q : '');
    });
  }

  /* pestañas de portada */
  $$('.tabs').forEach(t => t.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('button', t).forEach(x => x.setAttribute('aria-pressed', x === b));
    $$('[data-panel]').forEach(p => p.hidden = p.dataset.panel !== b.dataset.ver);
  }));

  /* comparador */
  const CK = 'expogandia-comparar';
  let sel = []; try { sel = JSON.parse(localStorage.getItem(CK) || '[]').filter(i => V.some(v => v.id === i)); } catch (e) {}
  const guarda = () => { try { localStorage.setItem(CK, JSON.stringify(sel)); } catch (e) {} };
  const barra = $('.bcmp');
  function pintaCmp() {
    $$('.cmp input').forEach(c => { c.checked = sel.includes(+c.value); c.disabled = !c.checked && sel.length >= 3; });
    if (!barra) return;
    barra.hidden = !sel.length;
    if (sel.length) {
      $('span', barra).textContent = sel.length === 1 ? '1 elegido. Marca otro para comparar.' : sel.length + ' elegidos para comparar' + (sel.length === 3 ? ' (el máximo)' : '');
      $('a', barra).hidden = sel.length < 2;
    }
  }
  document.addEventListener('change', e => {
    const c = e.target.closest('.cmp input'); if (!c) return;
    const id = +c.value; sel = c.checked ? [...new Set([...sel, id])].slice(0, 3) : sel.filter(x => x !== id); guarda(); pintaCmp();
  });
  if (barra) $('.q', barra).addEventListener('click', () => { sel = []; guarda(); pintaCmp(); });
  pintaCmp();

  /* listado con filtros */
  const lis = $('#lista');
  if (lis) {
    const f = $('#filtros'), cards = $$('.v', lis), por = new Map(cards.map(c => [+c.dataset.id, c]));
    const q = new URLSearchParams(location.search);
    for (const [k, v] of q) {
      if (k === 'orden') { $('#orden').value = v; continue; }
      const el = f.elements[k]; if (!el) continue;
      if (el instanceof RadioNodeList || el.type === 'checkbox') { const l = v.split(','); $$(`[name="${k}"]`, f).forEach(i => i.checked = l.includes(i.value)); } else el.value = v;
    }
    const lee = () => { const d = {}; for (const [k, v] of new FormData(f)) if (v) (d[k] ??= []).push(v); return d; };
    const ok = (v, d, sin) => (sin === 'estado' || !d.estado || d.estado.includes(v.estado === 'ocasion' ? 'ocasion' : 'nuevas')) &&
      (sin === 'tipo' || !d.tipo || d.tipo.includes(v.tipo)) && (sin === 'marca' || !d.marca || d.marca.includes(v.marca)) &&
      (!d.dormir || v.nocheMax >= +d.dormir[0]) && (!d.largo || (v.L && v.L <= +d.largo[0])) && (!d.alto || (v.H && v.H <= +d.alto[0])) &&
      (!d.precio || (v.precio && v.precio <= +d.precio[0])) && (!d.auto || v.cambio === 'Automático') && (!d.carneb || !v.mmta || v.mmta <= 3500);
    const ORD = {
      menos: (a, b) => (a.precio || 9e9) - (b.precio || 9e9), mas: (a, b) => b.precio - a.precio,
      corto: (a, b) => (a.L || 9e9) - (b.L || 9e9), largo: (a, b) => b.L - a.L
    };
    function filtra(empuja) {
      const d = lee(), o = $('#orden').value;
      let r = V.filter(v => ok(v, d)); if (ORD[o]) r = [...r].sort(ORD[o]);
      cards.forEach(c => c.hidden = true); r.forEach(v => { const c = por.get(v.id); c.hidden = false; lis.append(c); });
      const nv = r.filter(v => v.estado !== 'vendida').length; $('#cuantos').textContent = nv === 1 ? '1 vehículo' : nv + ' vehículos';
      $('.vacio').hidden = r.length > 0;
      for (const k of ['estado', 'tipo', 'marca']) $$(`[name="${k}"]`, f).forEach(i => {
        i.parentElement.querySelector('span').textContent = V.filter(v => v.estado !== 'vendida' && ok(v, d, k) && (k === 'estado' ? (v.estado === 'ocasion' ? 'ocasion' : 'nuevas') : v[k]) === i.value).length;
      });
      if (empuja) { const p = new URLSearchParams(); for (const k in d) p.set(k, d[k].join(',')); if (o) p.set('orden', o); history.replaceState(null, '', location.pathname + (String(p) ? '?' + p : '')); }
    }
    f.addEventListener('change', () => filtra(true)); $('#orden').addEventListener('change', () => filtra(true));
    $$('[data-limpia]').forEach(b => b.addEventListener('click', () => { f.reset(); $$('input[type=checkbox]', f).forEach(i => i.checked = false); $$('select', f).forEach(s => s.value = ''); filtra(true); }));
    $('.fil-b').addEventListener('click', e => { const ab = f.classList.toggle('ab'); e.currentTarget.setAttribute('aria-expanded', ab); });
    f.addEventListener('submit', e => { e.preventDefault(); f.classList.remove('ab'); $('.barra').scrollIntoView(); });
    filtra(false);
  }

  /* ¿te cabe? */
  const cab = $('#cabe');
  if (cab) {
    const con = V.filter(v => v.L && v.H && v.estado !== 'vendida'), iL = $('#plaza-l'), iH = $('#plaza-h'), ul = $('.cabe-l', cab);
    let act = null, tocado = false;
    const S = window.Silueta;
    const dentro = v => v.L <= +iL.value && v.H <= +iH.value;
    const nom = v => v.marca + ' ' + v.modelo;
    function dib() {
      const L = +iL.value, H = +iH.value, x0 = 74, v = act, W = 1090, alto = 420, no = !dentro(v);
      const dx = x0 + (no && v.L > L ? 0 : Math.min(18, (L - v.L) / 2));
      $('#dib').innerHTML = `<svg viewBox="0 ${-alto + 6} ${W} ${alto + 66}" role="img" aria-label="${nom(v)}, de ${m(v.L)} de largo y ${m(v.H)} de alto, dentro de una plaza de ${m(L)} por ${m(H)}">
        <rect x="0" y="0" width="${W}" height="14" class="s-suelo"/>
        <rect x="${x0}" y="${-H}" width="${L}" height="${H}" class="s-hueco"/>
        <rect x="${x0 - 16}" y="${-H - 16}" width="16" height="${H + 16}" class="s-muro"/><rect x="${x0 - 16}" y="${-H - 16}" width="${L + 16}" height="16" class="s-muro"/>
        <path d="M ${x0 + L} ${-H} V 0" class="s-puerta"/>
        <g class="${no ? 'no-cabe' : ''}" transform="translate(${dx} 0)">${S.dibujo(v)}</g>
        ${x0 + Math.max(L, v.L) + 90 < W ? S.persona(x0 + Math.max(L, v.L) + 58) : ''}
        <path d="M ${x0} 34 H ${x0 + L} M ${x0} 26 V 42 M ${x0 + L} 26 V 42" class="s-cota"/>
        <text x="${x0 + L / 2}" y="45" text-anchor="middle" class="s-txt" style="paint-order:stroke;stroke:#fff;stroke-width:14px">${m(L)}</text>
        <path d="M 30 0 V ${-H} M 22 0 H 38 M 22 ${-H} H 38" class="s-cota"/>
        <text x="34" y="${-H / 2}" text-anchor="middle" transform="rotate(-90 34 ${-H / 2})" class="s-txt" dy="8" style="paint-order:stroke;stroke:#fff;stroke-width:12px">${m(H)}</text></svg>`;
      const a = +iL.value - v.L, b = +iH.value - v.H;
      let t;
      if (!no) t = `<span class="si">Cabe.</span> Queda un margen de ${a} cm de largo y ${b} cm de alto.`;
      else t = `<span class="no">No cabe.</span> ${[a < 0 ? `Le faltan ${-a} cm de largo` : '', b < 0 ? `${a < 0 ? 'y' : 'Le faltan'} ${-b} cm de alto` : ''].filter(Boolean).join(' ')}.`;
      $('#dib-t').innerHTML = `<div><h3>${nom(v)}</h3><p>${m(v.L)} de largo y ${m(v.H)} de alto. ${t}</p></div><a class="b b-lin" href="${GG.url(v)}">Ver la ficha</a>`;
    }
    function pinta() {
      const L = +iL.value, H = +iH.value;
      $('#sal-l').textContent = m(L); $('#sal-h').textContent = m(H);
      const r = con.filter(dentro).sort((a, b) => (a.tipo === 'caravana') - (b.tipo === 'caravana') || b.L - a.L || b.H - a.H);
      $('.cabe-n', cab).textContent = r.length === 0 ? 'Ahora mismo no hay ninguno tan pequeño' : r.length === 1 ? 'Cabe 1 vehículo' : `Caben ${r.length} de ${con.length} vehículos`;
      if (!act || !tocado || (r.length && !dentro(act))) act = r[0] || [...con].sort((a, b) => Math.max(0, a.L - L) + Math.max(0, a.H - H) - Math.max(0, b.L - L) - Math.max(0, b.H - H))[0];
      const foco = document.activeElement && document.activeElement.closest('.cabe-l') ? act.id : 0;
      ul.innerHTML = r.map(v => `<li><button type="button" data-id="${v.id}" aria-pressed="${v === act}"><img src="${GG.foto(v)}" alt="" loading="lazy" width="96" height="64"><span><b>${nom(v)}</b><small>${m(v.L)} de largo${v.precio ? ', ' + eur(v.precio) : ''}</small></span></button></li>`).join('');
      ul.hidden = !r.length;
      const at = $('#ver-caben'); at.hidden = !r.length; at.href = `${RAIZ}vehiculos.html?largo=${L}&alto=${H}&orden=largo`; at.textContent = r.length === 1 ? 'Ver el que cabe' : `Ver los ${r.length} que caben`;
      if (foco) { const b = $(`[data-id="${foco}"]`, ul); if (b) b.focus({ preventScroll: true }); }
      dib();
    }
    iL.addEventListener('input', () => { tocado = false; pinta(); }); iH.addEventListener('input', () => { tocado = false; pinta(); });
    ul.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; act = con.find(v => v.id === +b.dataset.id); tocado = true; $$('button', ul).forEach(x => x.setAttribute('aria-pressed', x === b)); dib(); });
    pinta();
  }

  /* galería */
  const gal = $('.gal');
  if (gal) {
    const bs = $$('button', gal), luz = $('.luz'); let i = 0;
    const pon = n => { i = (n + bs.length) % bs.length; const im = $('img', bs[i]); $('img', luz).src = im.dataset.g || im.currentSrc || im.src; $('img', luz).alt = im.alt; $('p', luz).textContent = `${i + 1} de ${bs.length}`; };
    bs.forEach((b, k) => b.addEventListener('click', () => { pon(k); luz.showModal(); document.documentElement.style.overflow = 'hidden'; }));
    luz.addEventListener('close', () => { document.documentElement.style.overflow = ''; bs[i].hidden || bs[i].focus(); });
    $('.cer', luz).addEventListener('click', () => luz.close());
    $('.ant', luz).addEventListener('click', () => pon(i - 1)); $('.sig', luz).addEventListener('click', () => pon(i + 1));
    luz.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') pon(i - 1); if (e.key === 'ArrowRight') pon(i + 1); });
    let x0 = null; luz.addEventListener('touchstart', e => x0 = e.touches[0].clientX, { passive: true });
    luz.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 45) pon(i + (d < 0 ? 1 : -1)); });
    const mas = $('#mas-fotos'); if (mas) mas.addEventListener('click', () => { bs.forEach(b => b.hidden = false); mas.hidden = true; });
    const n = $('.gal-n'); if (n) gal.addEventListener('scroll', () => { n.textContent = `Foto ${(gal.scrollLeft + gal.clientWidth >= gal.scrollWidth - 4 ? bs.length : Math.max(1, 1 + bs.findIndex(b => b.offsetLeft - gal.offsetLeft + b.offsetWidth / 2 > gal.scrollLeft)))} de ${bs.length}`; }, { passive: true });
  }

  /* ¿la llevas con tu coche? */
  const co = $('#coche');
  if (co) {
    const kg = n => n.toLocaleString('es-ES', { useGrouping: 'always' }) + ' kg';
    const calc = () => {
      const car = +co.dataset.mma, mma = +$('#c-mma').value, rem = +$('#c-rem').value, res = $('#c-res');
      if (!mma) { res.innerHTML = '<h3>Pon la MMA de tu coche</h3><p>Está en la ficha técnica, casilla F.2. La masa remolcable con freno es la O.1.</p>'; return; }
      const suma = mma + car; let h, t;
      if (mma > 3500) { h = 'Tu vehículo pasa de 3.500 kg'; t = 'Con esa MMA el permiso B no llega. Llámanos y lo vemos contigo.'; }
      else if (car <= 750) { h = 'Sí, con el permiso B'; t = `Al no pasar de 750 kg, la puedes llevar con el permiso B aunque la suma supere los 3.500 kg.`; }
      else if (suma <= 3500) { h = 'Sí, con el permiso B'; t = `Tu coche y la caravana suman ${kg(suma)}, por debajo de los 3.500 kg.`; }
      else if (suma <= 4250) { h = 'Necesitas el B96 o el B+E'; t = `Tu coche y la caravana suman ${kg(suma)}. Hasta 4.250 kg vale con el B96.`; }
      else { h = 'Necesitas el permiso B+E'; t = `Tu coche y la caravana suman ${kg(suma)}.`; }
      if (rem && rem < car) { h = 'Tu coche no puede remolcarla'; t = `La caravana tiene una MMA de ${kg(car)} y tu coche remolca hasta ${kg(rem)}. Pregúntanos por una más ligera.`; }
      else if (!rem && mma <= 3500) t += ' Falta comprobar la masa remolcable de tu coche (casilla O.1).';
      res.innerHTML = `<h3>${h}</h3><p>${t}</p>`;
    };
    co.addEventListener('input', calc); co.addEventListener('submit', e => e.preventDefault()); calc();
  }

  /* fechas de alquiler en la portada */
  $$('form[data-fechas]').forEach(f => { const s = f.elements.salida, r = f.elements.regreso; s.min = r.min = GG.hoy(); s.addEventListener('change', () => { r.min = s.value || GG.hoy(); if (r.value && r.value < s.value) r.value = ''; }); });

  /* formularios que salen por WhatsApp */
  $$('form[data-wa]').forEach(f => {
    const s = f.elements.salida, r = f.elements.regreso, av = $('.f-av', f);
    if (s) {
      const hoy = new Date(); const iso = d => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
      s.min = iso(hoy); r.min = iso(hoy);
      s.addEventListener('change', () => { if (s.value) { r.min = s.value; if (r.value && r.value < s.value) r.value = ''; } });
      f.addEventListener('change', () => { if (s.value && r.value) { const n = Math.round((new Date(r.value) - new Date(s.value)) / 864e5) + 1; av.textContent = `Son ${n} ${n === 1 ? 'día' : 'días'}.` + (n < 3 ? ' El mínimo es de 3 en temporada baja; te decimos si se puede.' : ''); } });
    }
    f.addEventListener('submit', e => {
      e.preventDefault(); const l = [f.dataset.wa];
      $$('[name]', f).forEach(i => { if (!i.value) return; const et = i.dataset.et || i.name; l.push(`${et}: ${i.type === 'date' ? fecha(i.value) : i.tagName === 'SELECT' ? i.selectedOptions[0].text : i.value}`); });
      window.open(wa(l.join('\n')), '_blank', 'noopener');
    });
  });

  /* tabla del comparador */
  const tc = $('#comparar');
  if (tc) {
    const pinta = () => {
      const L = sel.map(i => V.find(v => v.id === i));
      if (L.length < 1) { tc.innerHTML = `<div class="vacio"><h2 style="font-size:24px;margin-bottom:8px">No has elegido ningún vehículo</h2><p>Marca «Comparar» en dos o tres del listado y los verás aquí uno al lado del otro.</p><a class="b b-ama" href="vehiculos.html">Ver los vehículos</a></div>`; return; }
      const fil = (n, g, mejor) => { const vals = L.map(g); let ix = []; if (mejor && L.length > 1) { const nu = L.map(mejor); const ok = nu.filter(x => x > 0); if (ok.length > 1) { const mi = Math.min(...ok); if (nu.some(x => x > 0 && x !== mi)) ix = nu.map(x => x === mi); } } return vals.some(x => x) ? `<tr><th scope="row">${n}</th>${vals.map((x, k) => `<td class="${ix[k] ? 'mej' : ''}">${x || '-'}</td>`).join('')}</tr>` : ''; };
      tc.innerHTML = `<div class="tcw" tabindex="0" role="region" aria-label="Tabla comparativa"><table class="tc"><thead><tr><th style="width:200px"><span class="oculto">Dato</span></th>${L.map(v => `<td><img src="${GG.foto(v)}" width="1200" height="900" alt="${v.marca} ${v.modelo}"><a href="${GG.url(v)}" style="font-size:20px">${v.marca} ${v.modelo}</a><br><span class="nota">${v.variante}</span></td>`).join('')}</tr></thead><tbody>` +
        fil('Precio', v => v.precio ? eur(v.precio) : 'A consultar', v => v.precio) + fil('Estado', v => ({ nueva: 'Nueva', km0: 'Km 0', ocasion: 'Ocasión', proxima: 'Próximamente', vendida: 'Vendida' })[v.estado]) +
        fil('Año', v => v.ano || '') + fil('Kilómetros', v => v.km ? v.km.toLocaleString('es-ES', { useGrouping: 'always' }) + ' km' : '', v => v.km) +
        fil('Largo', v => v.L ? m(v.L) : '', v => v.L) + fil('Ancho', v => v.A ? m(v.A) : '', v => v.A) + fil('Alto', v => v.H ? m(v.H) : '', v => v.H) +
        fil('Plazas para viajar', v => v.viaje || '') + fil('Plazas para dormir', v => v.noche) + fil('Camas', v => v.camas.map(c => c[0] + ', ' + c[1] + ' cm').join('<br>')) +
        fil('Motor', v => v.motor) + fil('Cambio', v => v.cambio) + fil('Masa máxima', v => v.mmta ? v.mmta.toLocaleString('es-ES', { useGrouping: 'always' }) + ' kg' : '') +
        `<tr><th><span class="oculto">Quitar</span></th>${L.map(v => `<td><button type="button" class="b b-lin" data-q="${v.id}">Quitar</button></td>`).join('')}</tr></tbody></table></div>
        <p class="nota" style="margin-top:14px">En amarillo, el más barato, el más corto, el más bajo o el de menos kilómetros. IVA incluido; el impuesto de matriculación (IEDMT) va aparte en las autocaravanas y campers nuevas.</p>
        <p><a class="b b-ama" target="_blank" rel="noopener" href="${wa('Hola, estoy comparando: ' + L.map(v => v.marca + ' ' + v.modelo + ' (ref. ' + v.id + ')').join(', ') + '. ¿Me ayudáis a elegir?')}">Pedir consejo por WhatsApp</a></p>`;
    };
    tc.addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (b) { sel = sel.filter(x => x !== +b.dataset.q); guarda(); pinta(); } });
    pinta();
  }
})();
