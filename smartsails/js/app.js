// Smart Sails: menú, buscador de velas de ocasión, ficha y presupuesto.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], V = window.VELAS || [];
  const h = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const n2 = v => v.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), n1 = v => v.toLocaleString('es-ES', { maximumFractionDigits: 1 });
  const lee = v => { const x = parseFloat(String(v || '').replace(',', '.')); return isFinite(x) && x > 0 && x < 60 ? x : null; };
  const mb = $('.menu-b'), menu = $('#menu');
  mb?.addEventListener('click', () => { const a = menu.classList.toggle('abre'); mb.setAttribute('aria-expanded', a); });
  menu?.addEventListener('click', e => { if (e.target.closest('a')) { menu.classList.remove('abre'); mb.setAttribute('aria-expanded', false); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu?.classList.contains('abre')) { menu.classList.remove('abre'); mb.setAttribute('aria-expanded', false); mb.focus(); } });

  // ---- medidas ----
  const PLANAS = new Set(['Mayores', 'Mayores enrollables', 'Velas de proa']);
  const area = v => { if (v.s) return v.s; if (!PLANAS.has(v.g) || !v.gr || !v.ba || !v.pu) return null; const s = (v.gr + v.ba + v.pu) / 2, q = s * (s - v.gr) * (s - v.ba) * (s - v.pu); return q > 0 ? Math.sqrt(q) : null; };
  const nombre = v => v.t + (v.b ? ', ' + v.b[0].replace(/^[BEP](?=arco |scuela|osible )/, c => c.toLowerCase()) + v.b.slice(1) : '');
  const medidas = v => { const m = [v.gr, v.ba, v.pu].filter(Boolean); return m.length === 3 ? m.map(n2).join(' × ') + ' m' : m.length ? [['gr', 'Gratil'], ['ba', 'baluma'], ['pu', 'pujamen']].filter(([k]) => v[k]).map(([k, n]) => `${n} ${n2(v[k])} m`).join(', ') : 'Medidas a consultar'; };
  const precio = v => v.pr ? v.pr.toLocaleString('es-ES') + ' €' : 'Precio a consultar';
  const ref = v => v.n ? 'Nº ' + v.n : 'Oferta de la web';
  // triángulo a escala: puño de amura abajo, gratil vertical en la mayor
  function tri(g, b, p) { g ||= 12; b ||= g * 1.03; p ||= g * .34; let x = (p * p + g * g - b * b) / (2 * g); const y2 = p * p - x * x; if (y2 <= .01) return null; return { a: [0, 0], c: [Math.sqrt(y2), x], h: [0, g] }; }
  function dibujo(v, mia, w = 320, alto = 330) {
    const t = tri(v.gr, v.ba, v.pu); if (!t) return ''; const m = mia && (mia.gr || mia.ba || mia.pu) ? tri(mia.gr || v.gr, mia.ba || v.ba, mia.pu || v.pu) : null; const pts = [t.a, t.c, t.h, ...(m ? [m.a, m.c, m.h] : [])];
    const x1 = Math.max(...pts.map(q => q[0])), y0 = Math.min(...pts.map(q => q[1])), y1 = Math.max(...pts.map(q => q[1])), k = Math.min((w - 150) / x1, (alto - 62) / (y1 - y0)), ox = (w - x1 * k) / 2 + 6, P = q => [ox + q[0] * k, alto - 34 - (q[1] - y0) * k];
    const [A, C, H] = [t.a, t.c, t.h].map(P), pl = L => L.map(q => q.map(z => z.toFixed(1)).join(',')).join(' '), cost = []; for (let i = 1; i < 11; i++) { const s = i / 11; cost.push(`<path d="M${(A[0] + (H[0] - A[0]) * s).toFixed(1)} ${(A[1] + (H[1] - A[1]) * s).toFixed(1)}L${(C[0] + (H[0] - C[0]) * s).toFixed(1)} ${(C[1] + (H[1] - C[1]) * s).toFixed(1)}"/>`); }
    const et = (x, y, a, t1, t2) => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${a}"><tspan font-weight="600">${t1}</tspan>${t2 ? `<tspan x="${x.toFixed(1)}" dy="17" fill="#526472">${t2}</tspan>` : ''}</text>`;
    return `<svg viewBox="0 0 ${w} ${alto}" role="img" aria-label="Dibujo a escala. Gratil ${v.gr ? n2(v.gr) + ' m' : 'sin dato'}, baluma ${v.ba ? n2(v.ba) + ' m' : 'sin dato'}, pujamen ${v.pu ? n2(v.pu) + ' m' : 'sin dato'}." font-family="Hanken,sans-serif" font-size="14" fill="#0c2230"><polygon points="${pl([A, C, H])}" fill="#fff" stroke="#0b5480" stroke-width="2" stroke-linejoin="round"/><g stroke="#c3d0d9" stroke-width="1">${cost.join('')}</g><polygon points="${pl([A, C, H])}" fill="none" stroke="#0b5480" stroke-width="2" stroke-linejoin="round"/>${m ? `<polygon points="${pl([m.a, m.c, m.h].map(P))}" fill="none" stroke="#c2410c" stroke-width="2" stroke-dasharray="6 5"/>` : ''}${et(A[0] - 10, (A[1] + H[1]) / 2, 'end', 'Gratil', v.gr ? n2(v.gr) : '')}${et((C[0] + H[0]) / 2 + 12, (C[1] + H[1]) / 2 - 8, 'start', 'Baluma', v.ba ? n2(v.ba) : '')}${et((A[0] + C[0]) / 2, Math.max(A[1], C[1]) + 23, 'middle', 'Pujamen' + (v.pu ? ' ' + n2(v.pu) : ''))}</svg>`;
  }
  // compara con lo que pide el cliente: distancia, y si se puede recortar o no
  function encaje(v, q) {
    const L = [['gr', 'gratil'], ['ba', 'baluma'], ['pu', 'pujamen']].filter(([k]) => q[k]); if (!L.length) return null; if (L.some(([k]) => !v[k])) return { d: 9, c: 'no', t: '' };
    const D = L.map(([k, n]) => [n, v[k] - q[k], (v[k] - q[k]) / q[k]]), d = Math.sqrt(D.reduce((a, x) => a + x[2] * x[2], 0) / D.length);
    const dif = D.map(([n, x]) => Math.abs(x) < .005 ? `${n} igual` : `${n} ${x > 0 ? '+' : '−'}${n2(Math.abs(x))}`).join(', ');
    if (D.every(x => Math.abs(x[2]) <= .03)) return { d, c: '', t: `Medida muy parecida: ${dif}` };
    if (D.every(x => x[2] >= -.015 && x[2] <= .2)) return { d: d + .02, c: 'mas', t: `Más grande, se puede recortar: ${dif}` };
    return { d: d + .12, c: 'no', t: dif };
  }
  const qs = q => { const p = new URLSearchParams(); for (const k of ['gr', 'ba', 'pu']) if (q?.[k]) p.set(k, q[k]); const s = p.toString(); return s ? '&' + s : ''; };
  const carta = (v, q, lvl = 'h3') => { const e = q && encaje(v, q); return `<li><a href="vela.html?id=${v.id}${qs(q)}"><div class="f">${v.f.length ? `<img src="img/v/m-${v.id}.webp" width="520" height="416" loading="lazy" alt="${h(nombre(v))}, extendida en el taller">` : '<span>Foto pendiente</span>'}</div><${lvl}>${h(nombre(v))}</${lvl}><p class="m">${medidas(v)}</p><p class="m">${[v.e, v.m].filter(Boolean).map(h).join(', ')}</p>${e?.t ? `<p class="enc ${e.c}">${e.t}</p>` : ''}<p class="pr">${precio(v)}</p></a></li>`; };
  const ordena = (L, q) => { const m = L.map(v => [v, encaje(v, q)]); return m[0]?.[1] ? m.sort((a, b) => a[1].d - b[1].d).map(x => x[0]) : L; };

  // ---- buscador de la portada ----
  const bf = $('#busca');
  if (bf) {
    const pinta = () => {
      const q = { gr: lee(bf.gr.value), ba: lee(bf.ba.value), pu: lee(bf.pu.value) }, g = bf.g.value, hay = q.gr || q.ba || q.pu; let L = V.filter(v => (!g || v.g === g)); if (hay) L = ordena(L, q).filter(v => encaje(v, q).d < .6); else L = [...L].sort((a, b) => (b.f.length > 0) - (a.f.length > 0));
      $('#bDib').innerHTML = dibujo({ gr: q.gr, ba: q.ba, pu: q.pu }, null, 300, 250) || '<p class="ayuda" style="padding:18px">Con esas tres medidas no sale un triángulo. Revisa alguna.</p>'; $('#bRes').innerHTML = L.slice(0, 6).map(v => carta(v, hay ? q : null)).join('') || '<li class="nada">No hay ninguna de esa medida. <a href="presupuesto.html">Pídenos una nueva a medida</a>.</li>';
      $('#bTit').textContent = hay ? 'Las que más se acercan' : 'Algunas de las que hay'; const p = new URLSearchParams(); if (g) p.set('g', g); for (const k in q) if (q[k]) p.set(k, q[k]); $('#bTodas').href = 'ocasion.html' + (p.toString() ? '?' + p : '');
    };
    bf.addEventListener('input', pinta); bf.addEventListener('submit', e => { e.preventDefault(); pinta(); $('#bTit').scrollIntoView({ block: 'center' }); }); pinta();
  }

  // ---- catálogo ----
  const cat = $('#cat');
  if (cat) {
    const f = $('#filtros'), P = new URLSearchParams(location.search), cu = (k, L) => { const m = {}; V.forEach(v => { if (v[k]) m[v[k]] = (m[v[k]] || 0) + 1; }); return (L || Object.keys(m)).filter(x => m[x]).map(x => [x, m[x]]); };
    const ck = (n, L) => L.map(([x, c]) => `<label class="check"><input type="checkbox" name="${n}" value="${h(x)}"${P.getAll(n).includes(x) ? ' checked' : ''}>${h(x)}<span>${c}</span></label>`).join('');
    $('#fTipo').innerHTML = ck('g', cu('g', ['Mayores', 'Mayores enrollables', 'Velas de proa', 'Spis y portantes', 'Juegos de velas', 'Otros'])); $('#fEst').innerHTML = ck('e', cu('e', ['Nueva', 'Buen estado', 'Estado regular', 'Para reparar']));
    const bs = [...new Set(V.map(v => v.b).filter(b => b && !/regata|ligera|Escuela|pies|Posible/.test(b)))].sort((a, b) => a.localeCompare(b, 'es', { numeric: true })); f.b.innerHTML = '<option value="">Cualquiera</option>' + bs.map(b => `<option${P.get('b') === b ? ' selected' : ''}>${h(b)}</option>`).join('');
    for (const k of ['gr', 'ba', 'pu']) if (P.get(k)) f[k].value = P.get(k).replace('.', ',');
    const pinta = () => {
      const D = new FormData(f), g = D.getAll('g'), e = D.getAll('e'), b = D.get('b'), q = { gr: lee(D.get('gr')), ba: lee(D.get('ba')), pu: lee(D.get('pu')) }, hay = q.gr || q.ba || q.pu, o = $('#orden').value;
      let L = V.filter(v => (!g.length || g.includes(v.g)) && (!e.length || e.includes(v.e)) && (!b || v.b === b)); if (hay) L = ordena(L, q); else if (o === 'menor') L = [...L].sort((a, z) => (a.gr || 99) - (z.gr || 99)); else if (o === 'mayor') L = [...L].sort((a, z) => (z.gr || 0) - (a.gr || 0));
      $('#orden').disabled = !!hay; $('#cuantas').textContent = `${L.length} ${L.length === 1 ? 'vela' : 'velas'}${hay ? ', las más parecidas primero' : ''}`; cat.innerHTML = L.map(v => carta(v, hay ? q : null, 'h2')).join('') || '<li class="nada"><strong>No hay ninguna así ahora mismo.</strong><br>Quita algún filtro o <a href="presupuesto.html">pídenos una a medida</a>.</li>';
      const p = new URLSearchParams(); g.forEach(x => p.append('g', x)); e.forEach(x => p.append('e', x)); if (b) p.set('b', b); for (const k in q) if (q[k]) p.set(k, q[k]); history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : '') + location.hash);
    };
    f.addEventListener('input', pinta); f.addEventListener('submit', e => { e.preventDefault(); if (innerWidth < 1081) { f.classList.remove('abre'); $('.filtros-b').setAttribute('aria-expanded', false); $('#cuantas').scrollIntoView({ block: 'center' }); } }); f.addEventListener('reset', () => setTimeout(() => { $$('input[type=checkbox]', f).forEach(i => i.checked = false); $$('input[type=text]', f).forEach(i => i.value = ''); f.b.value = ''; pinta(); })); $('#orden').addEventListener('change', pinta);
    $('.filtros-b').addEventListener('click', e => { const a = f.classList.toggle('abre'); e.currentTarget.setAttribute('aria-expanded', a); }); pinta();
  }

  // ---- envío de prueba ----
  function valida(f, err) { for (const i of $$('[required]', f)) { const mal = i.type === 'checkbox' ? !i.checked : !i.value.trim() || (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(i.value.trim())) || (i.type === 'tel' && i.value.replace(/\D/g, '').length < 9); i.setAttribute('aria-invalid', mal); if (mal) { err.textContent = i.dataset.falta || 'Falta un dato.'; err.hidden = false; i.focus(); return false; } } err.hidden = true; return true; }

  // ---- ficha ----
  const fi = $('#ficha');
  if (fi) {
    const P = new URLSearchParams(location.search), v = V.find(x => String(x.id) === P.get('id')) || V[1], q = { gr: lee(P.get('gr')), ba: lee(P.get('ba')), pu: lee(P.get('pu')) }, e = encaje(v, q), a = area(v); document.title = nombre(v) + ' | Velas de ocasión | Smart Sails';
    const foto = i => `<img src="img/v/${v.id}-${v.f[i][0]}.webp" width="${v.f[i][1]}" height="${v.f[i][2]}" alt="${h(nombre(v))}, foto ${i + 1} de ${v.f.length}">`;
    fi.innerHTML = `<div class="gal"><div class="g" id="gra">${v.f.length ? foto(0) : '<span>Foto pendiente</span>'}</div>${v.f.length > 1 ? `<div class="mini" role="group" aria-label="Fotos">${v.f.map((x, i) => `<button type="button" data-i="${i}" aria-pressed="${!i}" aria-label="Foto ${i + 1}"><img src="img/v/${v.id}-${x[0]}.webp" alt=""></button>`).join('')}</div>` : ''}
    <div class="dib" style="margin-top:22px">${v.gr && v.ba && v.pu && PLANAS.has(v.g) ? dibujo(v, q, 460, 380) : ''}</div>${e && v.gr && v.ba && v.pu && PLANAS.has(v.g) ? '<p class="ayuda">En azul, esta vela. En naranja, la medida que buscas.</p>' : ''}</div>
    <div><p class="miga"><a href="ocasion.html">Velas de ocasión</a> / ${h(v.g)}</p><h1>${h(nombre(v))}</h1><p class="pr">${precio(v)}</p><p class="ayuda">${ref(v)}. La entregamos recortada, revisada y adaptada a tu barco.</p>${e?.t ? `<p class="sup">${e.t}</p>` : ''}
    <div class="dos"><a class="b" href="#preguntar">Preguntar por esta vela</a><a class="b claro" href="tel:+34673241343">Llamar al 673 24 13 43</a></div>
    <table class="med"><caption class="oculto">Medidas y características</caption><tbody>${[['Gratil', v.gr && n2(v.gr) + ' m'], ['Baluma', v.ba && n2(v.ba) + ' m'], ['Pujamen', v.pu && n2(v.pu) + ' m'], [v.s ? 'Superficie' : 'Superficie aproximada', a && n1(a) + ' m²'], ...v.x, ['Barco de procedencia', v.b]].filter(x => x[1]).map(([k, x]) => `<tr><th scope="row">${h(k)}</th><td>${h(x)}</td></tr>`).join('')}</tbody></table>
    <form class="caja" id="preguntar" style="margin-top:34px" novalidate><h2 style="font-size:21px;margin-bottom:14px">Preguntar por esta vela</h2><div class="par"><div class="campo"><label for="pn">Nombre</label><input id="pn" required autocomplete="name" data-falta="Falta tu nombre."></div><div class="campo"><label for="pt">Teléfono</label><input id="pt" type="tel" required autocomplete="tel" data-falta="Falta tu teléfono, con 9 cifras."></div><div class="campo"><label for="pb">Modelo de tu barco</label><input id="pb" required data-falta="Falta el modelo de tu barco."></div><div class="campo"><label for="pp">Puerto base</label><input id="pp"></div></div><div class="campo"><label for="pm">Mensaje</label><textarea id="pm">Me interesa la vela ${v.n ? 'nº ' + v.n : ''} (${h(nombre(v))}, ${medidas(v)}). ¿Sigue disponible?</textarea></div><p class="err" role="alert" hidden></p><button class="b">Enviar</button></form></div>`;
    $$('.mini button', fi).forEach(b => b.addEventListener('click', () => { $$('.mini button', fi).forEach(x => x.setAttribute('aria-pressed', x === b)); $('#gra').innerHTML = foto(+b.dataset.i); }));
    const fo = $('#preguntar'); fo.addEventListener('submit', e => { e.preventDefault(); if (valida(fo, $('.err', fo))) { fo.outerHTML = `<div class="hecho" tabindex="-1" id="ok" style="margin-top:34px"><h2 style="font-size:21px">Mensaje preparado</h2><p style="margin-top:8px">Es una web de muestra y no se ha enviado nada. En la definitiva os llegaría a info@smartsails.es con la vela y las medidas.</p></div>`; $('#ok').focus(); } });
    const par = V.filter(x => x !== v && x.g === v.g && x.f.length).map(x => [x, v.gr && x.gr ? Math.abs(x.gr - v.gr) : 50]).sort((a, b) => a[1] - b[1]).slice(0, 4).map(x => x[0]); $('#parec').innerHTML = par.map(x => carta(x)).join('');
  }

  // ---- presupuesto ----
  const pf = $('#pf');
  if (pf) {
    const M3 = { 'Spi simétrico': 'sim', 'Spi asimétrico': 'asim', 'Code Easy': 'code', 'Code Zero': 'code' }, foco = { p: 'P', e: 'E', i: 'I', j: 'J' };
    const plano = k => { const on = c => c === k ? '#c2410c' : '#526472', w = c => c === k ? 3 : 1.6; return `<svg viewBox="0 0 200 250" role="img" aria-label="Plano vélico con las medidas I, J, P y E" font-family="Hanken,sans-serif" font-size="15" font-weight="650"><path d="M22 214h150l-12 18H40z" fill="#c9d5dd"/><path d="M98 214V18" stroke="#0c2230" stroke-width="3"/><path d="M95 182H40" stroke="#0c2230" stroke-width="3"/><path d="M93 176L93 26Q66 104 42 176z" fill="#fff" stroke="#9fb2be"/><path d="M168 208L101 24L106 196z" fill="#fff" stroke="#9fb2be"/><path d="M84 176V28" stroke="${on('P')}" stroke-width="${w('P')}"/><path d="M42 192h52" stroke="${on('E')}" stroke-width="${w('E')}"/><path d="M182 212V20" stroke="${on('I')}" stroke-width="${w('I')}"/><path d="M102 240h68" stroke="${on('J')}" stroke-width="${w('J')}"/><path d="M98 20h84" stroke="#9fb2be" stroke-dasharray="3 4"/><text x="70" y="112" fill="${on('P')}">P</text><text x="62" y="208" fill="${on('E')}">E</text><text x="187" y="118" fill="${on('I')}">I</text><text x="130" y="236" fill="${on('J')}">J</text></svg>`; };
    const pl = $('#plano'); pl.innerHTML = plano(); $$('.med4 input').forEach(i => { i.addEventListener('focus', () => pl.innerHTML = plano(foco[i.name])); i.addEventListener('blur', () => pl.innerHTML = plano()); });
    const sup = (t, m) => { const { p, e, i, j } = m; if (/^Mayor/.test(t) && p && e) return .5 * p * e * (t === 'Mayor enrollable' ? 1 : 1.12); if (i && j) { const l = Math.hypot(i, j); if (t === 'Génova enrollable') return .5 * l * j * 1.35 * (i / l); if (t === 'Foque') return .5 * l * j * (i / l); if (t === 'Spi simétrico') return 1.8 * i * j; } return null; };
    const lectura = () => { const D = new FormData(pf), t = D.get('t'); return { t, port: !!M3[t], m: Object.fromEntries(['p', 'e', 'i', 'j'].map(k => [k, lee(D.get(k))])), D }; };
    const pinta = () => { const { t, port, m } = lectura(), may = /^Mayor/.test(t), a = sup(t, m); $('#bTela').hidden = port || t === 'Tormentín'; $('#bColor').hidden = !port; $('#bMay').hidden = !may; const s = $('#sup'); s.hidden = !a; if (a) s.textContent = `${t}: unos ${Math.round(a)} m² con esas medidas. Es una cuenta aproximada, la buena la hacemos nosotros.`; window.BARCO?.(b => b.modo(M3[t] || 'mayor')); };
    pf.addEventListener('input', pinta); const P = new URLSearchParams(location.search), t0 = P.get('t'); if (t0) { const r = $$('[name=t]', pf).find(x => x.value === t0); if (r) r.checked = true; } pinta();
    pf.addEventListener('submit', e => { e.preventDefault(); if (!valida(pf, $('#perr'))) return; const { t, port, m, D } = lectura(), fila = (k, x) => x ? `<div><dt>${k}</dt><dd>${h(x)}</dd></div>` : '', c = window.SPI?.(); const med = Object.entries(m).filter(x => x[1]).map(([k, x]) => `${k.toUpperCase()} ${n2(x)} m`).join(', ');
      pf.innerHTML = `<div class="hecho" id="ok" tabindex="-1"><h2>Solicitud preparada</h2><p style="margin-top:8px">Es una web de muestra y no se ha enviado nada. En la definitiva os llegaría así:</p><dl>${fila('Vela', t)}${port ? fila('Colores', c && c.texto) : t === 'Tormentín' ? '' : fila('Tejido', D.get('tela'))}${/^Mayor/.test(t) ? fila('Rizos', D.get('rizos')) : ''}${fila('Barco', D.get('barco'))}${fila('Puerto base', D.get('puerto'))}${fila('Medidas', med || 'Las tomáis vosotros')}${fila('Nombre', D.get('nombre'))}${fila('Teléfono', D.get('tel'))}${fila('Correo', D.get('mail'))}${fila('Mensaje', D.get('msg'))}</dl><p style="margin-top:16px"><a href="presupuesto.html">Preparar otra</a></p></div>`; $('#ok').focus(); $('#ok').scrollIntoView({ block: 'center' }); });
  }
})();
