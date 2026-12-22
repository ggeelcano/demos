// Lo que se mueve: ovillo, lupa del muestrario, patrones con su lana, calculadora, guía y muestras en la ficha.
const { L, COL, FAM, NOM, MULTI, PAT, porId, porVar, porProd, nTira, pos, muestra, tira, nomCol, url, hay, dist, parecidos, filaColor, botonesFam, muro: htmlMuro, cuentaFam, gamaDe, esc, eur } = window.__L;
const { anadirVarios, rango, norm } = window.__T;
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const qs = new URLSearchParams(location.search), PAG = document.body.dataset.pag;
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const num = n => n.toLocaleString('es-ES', { useGrouping: 'always' });
const plural = (n, uno, varios) => `${num(n)} ${n === 1 ? uno : varios}`;

// ---------- portada: el ovillo que se tiñe ----------
function portada() {
  const sec = $('.ov'); if (!sec) return;
  const lienzo = $('canvas', sec), bts = $$('.ov-cols button', sec), add = $('.ov-compra [data-add]', sec), parar = $('.ov-parar', sec);
  let ovillo = null, act = porVar.get(+add.dataset.var), reloj = 0;
  const elegir = c => {
    act = c; sec.style.setProperty('--tono', c.hex); ovillo?.tinte(c.hex);
    bts.forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.v === c.id)));
    $('.ov-el b', sec).textContent = nomCol(c); $('.ov-el span', sec).textContent = eur(c.pr);
    add.dataset.var = c.id; $('.ov-otras', sec).href = 'colores.html?c=' + c.id;
  };
  const basta = () => { clearInterval(reloj); reloj = null; };
  bts.forEach(b => b.addEventListener('click', () => { basta(); elegir(porVar.get(+b.dataset.v)); }));
  sec.addEventListener('pointerdown', basta); sec.addEventListener('focusin', basta);
  const sinWebgl = () => { sec.classList.add('sin-3d'); parar.hidden = true; };
  lienzo.addEventListener('ovillo-fuera', sinWebgl);
  import('./ovillo.js?v=1797957526').then(m => {
    ovillo = m.crear(lienzo, { color: act.hex, quieto });
    if (!ovillo) return sinWebgl();
    if (quieto) { parar.hidden = true; return; }
    parar.onclick = () => { const v = parar.getAttribute('aria-pressed') !== 'true'; basta(); ovillo.parar(v); parar.setAttribute('aria-pressed', String(v)); parar.textContent = v ? 'Que siga girando' : 'Parar el ovillo'; };
    // al llegar enseña unos cuantos colores y se queda en el primero; en cuanto se toca algo, manda quien mira
    const vuelta = [51588, 51585, 51592, 51575, 51590, 51576].map(i => porVar.get(i)).filter(Boolean); let k = 0;
    setTimeout(() => { if (reloj === null) return; reloj = setInterval(() => { if (document.hidden) return; aria(false); elegir(vuelta[k++]); aria(true); if (k >= vuelta.length) basta(); }, 2600); }, 1400);
  }).catch(sinWebgl);
  // el paseo automático no se lee en voz alta
  const aria = v => $('.ov-el', sec).setAttribute('aria-live', v ? 'polite' : 'off');
}

// ---------- muestrario: todos los hilos juntos, con lupa ----------
const tiras = new Map();
const tiraImg = (pid, listo) => { let t = tiras.get(pid); if (!t) { t = new Image(); t.onload = () => { t.ok = true; t.avisa.forEach(f => f()); t.avisa = []; }; t.avisa = []; t.src = `img/c/${pid}.webp`; tiras.set(pid, t); } if (!t.ok && listo && !t.avisa.includes(listo)) t.avisa.push(listo); return t; };
function muestrario(caja, alElegir) {
  const lz = $('canvas', caja), img = $('img', caja), fich = $('.muro-ficha', caja), x2 = lz.getContext('2d');
  let W = 0, H = 0, dpr = 1, M, cel = 1, px = 0, py = 0, tx = 0, ty = 0, f = 0, tf = 0, raf = 0, ult = 0, elegido = null, fam = -1, velo = 0, tVelo = 0, paseo = null, dentro = false, dedo = false, ox = 0, oy = 0, ultFicha = -1;
  const medir = () => {
    const r = caja.getBoundingClientRect(), antes = M; M = matchMedia('(max-width:700px)').matches ? L.muro.m : L.muro.e;
    W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, 2); cel = W / M.c; lz.width = Math.round(W * dpr); lz.height = Math.round(H * dpr);
    if (antes !== M && elegido) { const q = donde(elegido); px = tx = q[0]; py = ty = q[1]; }
    pide();
  };
  // casilla de un color; si no cabe en el muro, la del más parecido
  const donde = c => { let i = M.i.indexOf(c.i); if (i < 0) { let m = 9; M.i.forEach((k, j) => { const d = dist(COL[k], c) + ((COL[k].f === MULTI) !== (c.f === MULTI) ? 1 : 0); if (d < m) { m = d; i = j; } }); } return [(i % M.c + .5) * cel, ((i / M.c | 0) + .5) * cel]; };
  const enPunto = (x, y) => COL[M.i[Math.max(0, Math.min(M.f - 1, y / cel | 0)) * M.c + Math.max(0, Math.min(M.c - 1, x / cel | 0))]];
  const radio = () => Math.max(W < 701 ? 66 : 92, cel * 5);
  // dónde se dibuja la lupa respecto al punto que mira: con el dedo, encima o al lado para que no la tape
  const aparte = () => { const r = radio(); let x = px, y = py; if (dedo) { y = py - r - 34; if (y < r * .6) { y = py; x = px > W / 2 ? px - r - 48 : px + r + 48; } } return [Math.max(r * .56, Math.min(W - r * .56, x)) - px, Math.max(r * .56, Math.min(H - r * .56, y)) - py]; };
  function pinta() {
    x2.setTransform(dpr, 0, 0, dpr, 0, 0); x2.clearRect(0, 0, W, H);
    if (velo > .01) { x2.fillStyle = `rgba(255,255,255,${.86 * velo})`; const e = k => Math.round(k * cel * dpr) / dpr; for (let j = 0; j < M.i.length; j++) if (COL[M.i[j]].f !== fam) { const u = j % M.c, v = j / M.c | 0; x2.fillRect(e(u), e(v), e(u + 1) - e(u), e(v + 1) - e(v)); } }
    if (f > .01) {
      // lente: agranda el centro y aprieta el borde, como una lupa de verdad
      const R = radio() * f, cx = px + ox, cy = py + oy, D = 3.4, cu = px / cel - .5, cv = py / cel - .5, n = Math.ceil(R / cel), l = [];
      for (let v = Math.floor(cv - n); v <= Math.ceil(cv + n); v++) for (let u = Math.floor(cu - n); u <= Math.ceil(cu + n); u++) { const dx = (u - cu) * cel, dy = (v - cv) * cel, d = Math.hypot(dx, dy) / R; if (d < 1.12) l.push([d, dx, dy, Math.max(0, Math.min(M.f - 1, v)) * M.c + Math.max(0, Math.min(M.c - 1, u))]); }
      l.sort((a, b) => b[0] - a[0]);
      x2.save(); x2.shadowColor = 'rgba(43,35,51,.45)'; x2.shadowBlur = 22; x2.shadowOffsetY = 8; x2.fillStyle = '#fff'; x2.beginPath(); x2.arc(cx, cy, R, 0, 7); x2.fill(); x2.restore();
      x2.save(); x2.beginPath(); x2.arc(cx, cy, R, 0, 7); x2.clip(); x2.imageSmoothingQuality = 'high';
      const nat = img.naturalWidth ? img.naturalWidth / M.c : 0;
      for (const [d, dx, dy, j] of l) {
        const c = COL[M.i[j]], g = d < .001 ? D + 1 : (D + 1) / (D * d + 1), t = cel * Math.max(g, (D + 1) / (D * d + 1) ** 2) * 1.06, X = cx + dx * g - t / 2, Y = cy + dy * g - t / 2;
        const s = t * dpr > 30 ? tiraImg(c.pid, pide) : null;
        if (s?.ok) { const q = pos(c); x2.drawImage(s, q.x * 72 + 1, q.y * 72 + 1, 70, 70, X, Y, t, t); } else if (nat) x2.drawImage(img, j % M.c * nat, (j / M.c | 0) * nat, nat, nat, X, Y, t, t);
      }
      x2.restore(); x2.lineWidth = 4; x2.strokeStyle = '#fff'; x2.beginPath(); x2.arc(cx, cy, R, 0, 7); x2.stroke(); x2.lineWidth = 1; x2.strokeStyle = 'rgba(43,35,51,.35)'; x2.beginPath(); x2.arc(cx, cy, R + 2.5, 0, 7); x2.stroke();
      const c = enPunto(px, py); if (c && c.i !== ultFicha) { ultFicha = c.i; fich.innerHTML = `<b>${esc(c.p.n)}</b><span>${esc(nomCol(c))}</span><span>${eur(c.pr)}</span>`; }
      fich.hidden = f < .6; const an = fich.offsetWidth || 170, al = fich.offsetHeight || 60, dch = cx + R + 12 + an < W - 6, izq = cx - R - 12 - an > 6;
      const fx = dch ? cx + R + 12 : izq ? cx - R - 12 - an : Math.max(6, Math.min(W - an - 6, cx - an / 2)), fy = dch || izq ? Math.max(6, Math.min(H - al - 6, cy - al / 2)) : (cy - R - 10 - al > 6 ? cy - R - 10 - al : cy + R + 10);
      fich.style.transform = `translate(${fx}px,${fy}px)`;
    } else fich.hidden = true;
  }
  function paso(t) {
    raf = 0; const dt = Math.min((t - ult) / 1000, .05) || .016; ult = t; let sigue = false;
    if (paseo) { const k = Math.min((paseo.t += dt) / 5.2, 1), e = k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2; tx = W * (.06 + .88 * e) * (1 - Math.max(0, (k - .82) / .18)) + paseo.x * Math.max(0, (k - .82) / .18); ty = H * (.5 + .27 * Math.sin(e * 9)) * (1 - Math.max(0, (k - .82) / .18)) + paseo.y * Math.max(0, (k - .82) / .18); tf = 1; sigue = true; if (k === 1) { const c = paseo.c; paseo = null; elige(c, false); } }
    const q = quieto ? 1 : Math.min(dt * 15, 1), q2 = quieto ? 1 : Math.min(dt * 9, 1);
    if (Math.abs(tx - px) + Math.abs(ty - py) > .3) { px += (tx - px) * q; py += (ty - py) * q; sigue = true; } else { px = tx; py = ty; }
    const [sx, sy] = aparte(); if (f < .05) { ox = sx; oy = sy; } else if (Math.abs(sx - ox) + Math.abs(sy - oy) > .3) { ox += (sx - ox) * q; oy += (sy - oy) * q; sigue = true; } else { ox = sx; oy = sy; }
    if (Math.abs(tf - f) > .01) { f += (tf - f) * q2; sigue = true; } else f = tf;
    if (Math.abs(tVelo - velo) > .01) { velo += (tVelo - velo) * q2; sigue = true; } else velo = tVelo;
    pinta(); if (sigue) pide();
  }
  const pide = () => { if (!raf) raf = requestAnimationFrame(t => { if (t - ult > 200) ult = t - 16; paso(t); }); };
  const local = e => { const r = caja.getBoundingClientRect(); return [Math.max(0, Math.min(W - 1, e.clientX - r.left)), Math.max(0, Math.min(H - 1, e.clientY - r.top))]; };
  const reposa = () => { if (elegido) { [tx, ty] = donde(elegido); tf = 1; } else tf = 0; pide(); };
  function elige(c, mano = true) { elegido = c; paseo = null; if (!dentro) reposa(); alElegir(c, mano); }
  caja.addEventListener('pointermove', e => { if (e.pointerType === 'touch' && !e.buttons) return; paseo = null; dedo = e.pointerType === 'touch'; const [x, y] = local(e); if (f < .02) { px = x; py = y; } tx = x; ty = y; tf = 1; dentro = true; pide(); });
  caja.addEventListener('pointerleave', () => { dentro = dedo = false; if (!paseo) reposa(); });
  caja.addEventListener('pointercancel', () => { dentro = dedo = false; reposa(); });
  caja.addEventListener('click', e => { const [x, y] = local(e), c = enPunto(x, y); if (e.pointerType !== 'mouse') dentro = dedo = false; tx = x; ty = y; if (c) elige(c, true); });
  new ResizeObserver(medir).observe(caja); medir(); img.addEventListener('load', pide);
  return {
    elige: c => elige(c, false),
    gama(i) { fam = i < 0 ? fam : i; tVelo = i < 0 ? 0 : 1; if (i >= 0) { elegido = null; tf = 0; } paseo = null; pide(); },
    // una pasada de la lupa la primera vez que se ve, para enseñar cómo funciona
    pasea(c) { if (quieto) return elige(c, false); const q = donde(c); px = tx = W * .06; py = ty = H * .5; paseo = { t: 0, x: q[0], y: q[1], c }; pide(); },
    ocupado: () => dentro || !!elegido || tVelo > 0,
  };
}

function muroPortada() {
  const sec = $('[data-muro=portada]'); if (!sec) return;
  const res = $('.res', sec), voz = $('[role=status]', sec), fams = $$('.fam-c', sec);
  const marca = i => fams.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
  const verColor = (c, mano) => {
    marca(-1); m.gama(-1); if (mano) voz.textContent = `${c.p.n}, ${nomCol(c)}, ${eur(c.pr)}. Debajo tienes otras lanas con un tono parecido.`;
    res.innerHTML = `<div class="res-cab"><a class="res-m" href="${url(c.p, '&v=' + c.id)}" tabindex="-1" aria-hidden="true">${muestra(c)}</a><div><h3>${esc(c.p.n)}, ${esc(nomCol(c)).replace(/^C/, 'c')}</h3><p>${eur(c.pr)}</p></div><button class="btn" type="button" data-add="${c.pid}" data-var="${c.id}">Añadir a la cesta</button></div>
      <h4 class="res-t">Lanas con un tono parecido</h4><ul class="tcs">${parecidos(c, 6).map(filaColor).join('')}</ul><p class="res-mas"><a href="colores.html?c=${c.id}">Ver más tonos parecidos</a></p>`;
  };
  const m = muestrario($('.muro', sec), verColor);
  const verFam = i => { marca(i); m.gama(i); const l = COL.filter(c => c.f === i && hay(c)), tipo = COL[L.rep[FAM[i]]], vis = new Set(), v = [...l].sort((x, y) => nTira[y.pid] - nTira[x.pid] || dist(x, tipo) - dist(y, tipo)).filter(c => !vis.has(c.pid) && vis.add(c.pid)).slice(0, 6); res.innerHTML = `<h3 class="res-t">${NOM[FAM[i]]}</h3><ul class="tcs">${v.map(filaColor).join('')}</ul><p class="res-mas"><a href="colores.html?f=${FAM[i]}">Ver los ${l.length}</a></p>`; voz.textContent = `${NOM[FAM[i]]}: ${l.length} colores en la tienda.`; };
  fams.forEach((b, i) => b.onclick = () => { if (b.getAttribute('aria-pressed') === 'true') { marca(-1); m.gama(-1); m.elige(ini); } else verFam(i); });
  const ini = COL[L.rep.turquesa]; res.innerHTML = ''; verColor(ini);
  const ojo = new IntersectionObserver(e => { if (!e[0].isIntersecting) return; ojo.disconnect(); if (!m.ocupado()) m.pasea(ini); }, { threshold: .45 }); ojo.observe($('.muro', sec));
}

// ---------- patrones con su lana ----------
function patrones() {
  const sec = $('.pat'); if (!sec) return;
  const panel = $('#pat-panel'), tabs = $$('[role=tab]', sec), est = PAT.map(x => ({ c: porVar.get(x.ini) || null, mezcla: !!x.mezcla }));
  const opciones = x => (porProd.get(x.lana) || []).filter(c => hay(c) && (!x.talla || c.n.endsWith(' · ' + x.talla)));
  const limpio = (x, c) => (x.talla ? c.n.replace(' · ' + x.talla, '') : nomCol(c)).replace(/^Color /, '');
  const lineas = (x, e) => e.mezcla ? x.mezcla.map(([v, q]) => ({ c: porVar.get(v), q })).filter(l => l.c) : [{ c: e.c || opciones(x)[0], q: x.n }];
  function ver(k, foco) {
    const x = PAT[k], e = est[k], p = porId.get(x.id), lan = porId.get(x.lana), ops = opciones(x), ls = lineas(x, e), tot = ls.reduce((s, l) => s + l.c.pr * l.q, 0) + (x.regalo ? 0 : p.p);
    tabs.forEach((t, i) => { t.setAttribute('aria-selected', String(i === k)); t.tabIndex = i === k ? 0 : -1; }); if (foco) tabs[k].focus(); panel.setAttribute('aria-labelledby', 'pt-' + k);
    const uni = ls.reduce((s, l) => s + l.q, 0);
    panel.innerHTML = `<a class="pat-foto" href="${url(p)}" tabindex="-1"><img src="${x.foto}" alt="${esc(x.alt)}" width="${x.wh[0]}" height="${x.wh[1]}"></a>
      <div class="pat-txt"><h3><a href="${url(p)}">${esc(p.n.replace(/^Patrón\s+/i, '').replace(/^./, m => m.toUpperCase()))}</a></h3><p>${esc(x.txt)}</p><dl>${x.datos.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>
        ${x.n && x.mezcla ? `<div class="pat-modo" role="group" aria-label="Colores"><button type="button" data-modo="1" aria-pressed="${e.mezcla}">Como el de la foto</button><button type="button" data-modo="0" aria-pressed="${!e.mezcla}">En un solo color</button></div>` : ''}
        ${e.mezcla ? `<ul class="pat-mez">${ls.map(l => `<li>${muestra(l.c)}<span>${esc(limpio(x, l.c))}${l.q > 1 ? ` <b>× ${l.q}</b>` : ''}</span></li>`).join('')}</ul>`
          : `<p class="pat-et">Color: <b>${esc(limpio(x, ls[0].c))}</b></p><div class="pat-cols" role="group" aria-label="Color de ${esc(lan.n)}">${ops.map(c => `<button type="button" data-v="${c.id}" aria-pressed="${c === ls[0].c}" aria-label="${esc(limpio(x, c))}" title="${esc(limpio(x, c))}">${muestra(c)}</button>`).join('')}</div>`}
        <div class="pat-pie"><p class="pat-tot"><b>${eur(tot)}</b><span>${x.regalo ? `Ovillo ${eur(tot)}. El patrón (<s>${eur(p.p)}</s>) va de regalo.` : `${plural(uni, 'ovillo', 'ovillos')} (${eur(tot - p.p)}) y el patrón en PDF (${eur(p.p)}).`}</span></p><button class="btn" type="button" data-todo>Añadir el patrón y la lana</button></div></div>`;
    $$('[data-v]', panel).forEach(b => b.onclick = () => { e.c = porVar.get(+b.dataset.v); ver(k); $(`[data-v="${b.dataset.v}"]`, panel).focus(); });
    $$('[data-modo]', panel).forEach(b => b.onclick = () => { e.mezcla = b.dataset.modo === '1'; ver(k); $(`[data-modo="${b.dataset.modo}"]`, panel).focus(); });
    $('[data-todo]', panel).onclick = () => anadirVarios([...lineas(x, e).map(l => ({ id: x.lana, v: l.c.id, q: l.q })), { id: x.id, v: p.v?.[0]?.id || 0, q: 1, uno: true }]);
  }
  tabs.forEach((t, k) => { t.onclick = () => ver(k); t.onkeydown = e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); ver((k + d + tabs.length) % tabs.length, true); } }; });
  ver(0);
}

// ---------- calculadora de ovillos ----------
function calculadora() {
  const sec = $('.calc'); if (!sec) return;
  const ov = $('#c-ov'), me = $('#c-m'), ag = $('#c-ag'), mat = $('#c-mat'), res = $('.calc-res', sec), tot = $('.calc-tot', sec); let n = 6;
  const pinta = () => {
    const t = Math.max(0, (parseInt(ov.value) || 0) * (parseInt(me.value) || 0)), a = parseFloat(ag.value) || 0;
    if (!t) { tot.textContent = 'Escribe los ovillos y los metros que pide el patrón.'; res.innerHTML = ''; return; }
    const l = Object.entries(L.met).map(([id, m]) => ({ p: porId.get(+id), m })).filter(x => x.p && x.p.st !== 'ago' && nTira[x.p.id] && x.p.id !== 31826 && x.m[0] && (!a || (x.m[1] && a >= x.m[1] - .01 && a <= x.m[2] + .01)) && (!mat.value || x.p.c.includes(mat.value)))
      .map(x => { const q = Math.ceil(t / x.m[0]), pr = rango(x.p).min; return { ...x, q, pr, t: q * pr }; }).sort((x, y) => x.t - y.t);
    tot.innerHTML = `Tu patrón pide <b>${t.toLocaleString('es-ES', { useGrouping: 'always' })} metros</b> en total. ${l.length ? `Tengo ${plural(l.length, 'lana que te sirve', 'lanas que te sirven')}.` : 'No tengo ninguna lana con esa aguja y ese material. Prueba con otra aguja.'}`;
    res.innerHTML = l.length ? `<ol class="cl">${l.slice(0, n).map(x => `<li>${tira(x.p.id)}<div class="cl-n"><a href="${url(x.p, '&n=' + x.q)}">${esc(x.p.n)}</a><small>${plural(nTira[x.p.id], 'color', 'colores')}, ${x.m[0].toLocaleString('es-ES')} m por ovillo</small></div><p class="cl-q"><b>${x.q}</b> ${x.q === 1 ? 'ovillo' : 'ovillos'}</p><p class="cl-t">${eur(x.t)}</p><a class="btn bsec" href="${url(x.p, '&n=' + x.q)}" aria-label="Elegir color de ${esc(x.p.n)}">Elegir color</a></li>`).join('')}</ol>${l.length > n ? `<button type="button" class="btn bsec cl-mas">Ver las otras ${l.length - n}</button>` : ''}` : '';
    const b = $('.cl-mas', res); if (b) b.onclick = () => { const v = n; n = 99; pinta(); $$('.cl-n a', res)[v]?.focus(); };
  };
  [ov, me, ag, mat].forEach(e => e.addEventListener('input', () => { n = 6; pinta(); })); $('.calc-f', sec).onsubmit = e => e.preventDefault(); pinta();
}

// ---------- página «Buscar por color» ----------
function pagColores() {
  const mats = [['algodon', 'Algodón'], ['acrilico', 'Acrílico'], ['lana', 'Lana'], ['merino', 'Merino'], ['alpaca', 'Alpaca'], ['mohair', 'Mohair'], ['bambu', 'Bambú'], ['lino', 'Lino'], ['seda', 'Seda']];
  $('#main').innerHTML = `<div class="cont"><nav class="migas" aria-label="Estás en"><a href="./">Inicio</a><span aria-hidden="true">/</span><span aria-current="page">Buscar por color</span></nav><div class="cat-cab"><h1>Buscar por color</h1><p>${COL.filter(hay).length.toLocaleString('es-ES', { useGrouping: 'always' })} colores en stock. Toca un tono del muestrario o elige una gama.</p></div></div>
    ${htmlMuro(true)}<div class="cont">${botonesFam()}
      <div class="col-barra"><h2 class="col-t"></h2><p class="vh" role="status"></p><div class="col-fil"><label for="f-mat">Material</label><select id="f-mat"><option value="">Todos</option>${mats.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select><label for="f-ag">Aguja</label><select id="f-ag"><option value="">Todas</option>${[2, 2.5, 3, 3.5, 4, 4.5, 5, 6, 7, 8, 10, 12].map(a => `<option value="${a}">${String(a).replace('.', ',')} mm</option>`).join('')}</select></div></div>
      <div class="col-res"></div></div>`;
  const fams = $$('.fam-c'), res = $('.col-res'), tit = $('.col-t'), fm = $('#f-mat'), fa = $('#f-ag'); let color = porVar.get(+qs.get('c')) || null, fam = FAM.indexOf(qs.get('f')), n = 24, listo = false;
  const pinta = () => {
    const a = parseFloat(fa.value) || 0, vale = c => hay(c) && (!fm.value || c.p.c.includes(fm.value)) && (!a || (L.met[c.pid]?.[1] && a >= L.met[c.pid][1] - .01 && a <= L.met[c.pid][2] + .01));
    let l;
    if (color) l = parecidos(color, 1e9, false).filter(vale).filter(c => dist(c, color) < .16).slice(0, 120);
    else { const h = c => fam === MULTI || ['gris', 'negro', 'blanco', 'crema'].includes(FAM[fam]) ? c.l : Math.round(Math.atan2(c.b, c.a) * 6) + c.l; l = COL.filter(c => vale(c) && (fam < 0 || c.f === fam)).sort((x, y) => fam < 0 ? x.i - y.i : h(x) - h(y)); }
    tit.textContent = color ? 'Tonos parecidos' : fam >= 0 ? `${NOM[FAM[fam]]} (${l.length})` : `Todos los colores (${l.length.toLocaleString('es-ES', { useGrouping: 'always' })})`;
    res.innerHTML = (color ? `<div class="res-cab"><a class="res-m" href="${url(color.p, '&v=' + color.id)}" tabindex="-1" aria-hidden="true">${muestra(color)}</a><div><h3>${esc(color.p.n)}, ${esc(nomCol(color)).replace(/^C/, 'c')}</h3><p>${eur(color.pr)}</p></div><button class="btn" type="button" data-add="${color.pid}" data-var="${color.id}">Añadir a la cesta</button></div>` : '')
      + (l.length ? `<ul class="tcs">${l.slice(0, n).map(filaColor).join('')}</ul>${l.length > n ? `<div class="mas"><button type="button" class="btn bsec">Ver más colores (${l.length - n})</button></div>` : ''}` : '<p class="vacio">No hay ningún color así con ese material y esa aguja.</p>');
    const b = $('.mas button', res); if (b) b.onclick = () => { const v = n; n += 48; pinta(); $$('.tc-t a', res)[v]?.focus(); };
    fams.forEach((b, i) => b.setAttribute('aria-pressed', String(!color && i === fam)));
    if (listo) $('.col-barra [role=status]').textContent = color ? `Tonos parecidos a ${color.p.n}, ${nomCol(color)}: ${l.length}.` : tit.textContent; listo = true;
    history.replaceState(null, '', 'colores.html' + (color ? '?c=' + color.id : fam >= 0 ? '?f=' + FAM[fam] : ''));
  };
  const m = muestrario($('.muro'), (c, mano) => { color = c; fam = -1; n = 24; m?.gama(-1); pinta(); if (mano && innerWidth < 701) $('.col-barra').scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: 'start' }); });
  fams.forEach((b, i) => b.onclick = () => { const quita = b.getAttribute('aria-pressed') === 'true'; color = null; fam = quita ? -1 : i; n = 24; m.gama(fam); pinta(); });
  [fm, fa].forEach(s => s.onchange = () => { n = 24; pinta(); });
  if (color) m.elige(color); else { pinta(); if (fam >= 0) m.gama(fam); }
  document.title = 'Buscar por color · Tejiendo Marisol';
}

// ---------- página de patrones gratis ----------
async function pagGuia() {
  const main = $('#main'), WEB = 'https://tejiendomarisol.com/';
  main.innerHTML = `<div class="cont"><nav class="migas" aria-label="Estás en"><a href="./">Inicio</a><span aria-hidden="true">/</span><span aria-current="page">Patrones gratis</span></nav><div class="cat-cab"><h1>Patrones gratis de punto y ganchillo</h1><p>Los que más me han gustado en estos años, todos en castellano. También hay puntos y técnicas explicados paso a paso.</p></div>
    <form class="gp-f" role="search"><label class="vh" for="gp-q">Buscar un patrón gratis</label><input id="gp-q" type="search" placeholder="Chaqueta de bebé, cactus, posavasos…" value="${esc(qs.get('q') || '')}" autocomplete="off"><button class="btn" type="submit">Buscar</button></form>
    <div class="gp-tec" role="group" aria-label="Técnica"></div><div class="gp-gr" role="group" aria-label="Qué quieres tejer"></div><p class="gp-n" role="status"></p><ul class="gp-l"></ul><div class="mas gp-mas"></div></div>`;
  let G; try { G = await (await fetch('js/guia.json?v=1797957526')).json(); } catch { $('.gp-n').textContent = 'No se ha podido cargar la guía. Vuelve a intentarlo.'; return; }
  const inp = $('#gp-q'), LI = G.p.map(x => ({ t: x[0], s: x[1], g: x[2], te: x[3], f: x[4], n: norm(x[0] + ' ' + x[2].map(i => G.g[i][0]).join(' ')) }));
  let g = G.g.findIndex(x => x[0] === qs.get('g')), te = +(qs.get('t') ?? -1), n = 24;
  $('.gp-tec').innerHTML = [['Todo', -1], ...G.t.map((t, i) => [t, i])].map(([t, i]) => `<button type="button" data-t="${i}">${t}</button>`).join('');
  $('.gp-gr').innerHTML = G.g.map((x, i) => `<button type="button" data-g="${i}">${esc(x[0])} <small>${x[1]}</small></button>`).join('');
  const iP = G.g.findIndex(x => x[0] === 'Puntos'), iT = G.g.findIndex(x => x[0] === 'Técnicas'), esPT = x => x.g.includes(iP) || x.g.includes(iT);
  const cuantos = l => { const t = l.filter(esPT).length, p = l.length - t; return g === iP ? plural(t, 'punto', 'puntos') : g === iT ? plural(t, 'técnica', 'técnicas') : [p && plural(p, 'patrón', 'patrones'), t && plural(t, 'punto o técnica', 'puntos y técnicas')].filter(Boolean).join(' y ') + (g >= 0 ? ` en ${G.g[g][0]}` : ''); };
  // «gorros» también encuentra «gorro»
  const raiz = w => w.length > 4 ? w.replace(/(es|s)$/, '') : w;
  const pinta = () => {
    const ts = norm(inp.value).split(/\s+/).filter(w => w && !['de', 'del', 'para', 'a', 'con', 'el', 'la', 'un', 'una'].includes(w)).map(raiz);
    const l = LI.filter(x => (g < 0 || x.g.includes(g)) && (te < 0 || x.te.includes(te)) && ts.every(t => x.n.includes(t)));
    $$('[data-g]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.g === g))); $$('[data-t]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.t === te)));
    $('.gp-n').textContent = l.length ? cuantos(l) + (inp.value.trim() ? ` con «${inp.value.trim()}»` : '') : 'No encuentro ninguno así. Prueba con otra palabra o quita algún filtro.';
    $('.gp-l').innerHTML = l.slice(0, n).map(x => `<li><a href="${WEB}portfolio_page/${esc(x.s)}/" target="_blank" rel="noopener"><span class="gp-i"><img src="${WEB}wp-content/uploads/${esc(x.f)}" alt="" loading="lazy" width="300" height="300"></span><b>${esc(x.t)}</b><small>${esc([...x.te.map(i => G.t[i]), ...x.g.map(i => G.g[i][0])].slice(0, 2).join(', '))}</small><span class="vh"> (se abre en otra pestaña)</span></a></li>`).join('');
    $$('.gp-i img').forEach(i => i.onerror = () => i.remove());
    $('.gp-mas').innerHTML = l.length > n ? `<button type="button" class="btn bsec">Ver más (${num(l.length - n)})</button>` : ''; const b = $('.gp-mas button'); if (b) b.onclick = () => { const v = n; n += 48; pinta(); $$('.gp-l a')[v]?.focus(); };
    const u = new URLSearchParams(); if (inp.value.trim()) u.set('q', inp.value.trim()); if (g >= 0) u.set('g', G.g[g][0]); if (te >= 0) u.set('t', te); history.replaceState(null, '', 'patrones-gratis.html' + (u.size ? '?' + u : ''));
  };
  main.addEventListener('click', e => { const a = e.target.closest('[data-g]'), b = e.target.closest('[data-t]'); if (a) { g = g === +a.dataset.g ? -1 : +a.dataset.g; n = 24; pinta(); } if (b) { te = +b.dataset.t; n = 24; pinta(); } });
  let t; inp.oninput = () => { clearTimeout(t); t = setTimeout(() => { n = 24; pinta(); }, 160); }; $('.gp-f').onsubmit = e => { e.preventDefault(); pinta(); };
  pinta(); document.title = 'Patrones gratis · Tejiendo Marisol';
}

// ---------- ficha: colores de verdad, metros y «cuántos me hacen falta» ----------
async function ficha() {
  const p = [...porId.values()].find(x => x.s === qs.get('p')) || window.PRODUCTOS[0], caja = $('.opciones'), met = L.met[p.id], inp = $('.comprar input'), cs = porProd.get(p.id);
  if (+qs.get('n') > 0) inp.value = Math.min(99, +qs.get('n'));
  if (met && met[0]) {
    const ag = met[1] ? (met[1] === met[2] ? met[1] : `${met[1]} a ${met[2]}`).toString().replace(/\./g, ',') + ' mm' : '';
    $('.comprar').insertAdjacentHTML('beforebegin', `<dl class="lana-d"><div><dt>Cada ovillo</dt><dd>${met[0].toLocaleString('es-ES', { useGrouping: 'always' })} metros</dd></div>${ag ? `<div><dt>Aguja o ganchillo</dt><dd>${ag}</dd></div>` : ''}</dl>
      <div class="cuantos"><label for="mts">Metros que pide tu patrón</label><input id="mts" type="number" min="1" max="99999" inputmode="numeric" placeholder="1000"><output for="mts"></output></div>`);
    $('#mts').oninput = e => { const q = Math.ceil((parseInt(e.target.value) || 0) / met[0]); $('.cuantos output').innerHTML = q > 0 ? `Necesitas <b>${plural(q, 'ovillo', 'ovillos')}</b>` : ''; if (q > 0) inp.value = Math.min(99, q); };
  }
  if (!cs || !caja) return;
  const bts = $$('.ops button', caja), et = $('.et', caja); caja.classList.add('con-mu');
  const partes = bts.map(b => b.textContent.split(' · ')), dos = partes.every(x => x.length === 2), segs = dos ? [...new Set(partes.map(x => x[1]))] : [];
  let fuera = 0;
  bts.forEach((b, k) => {
    const c = porVar.get(+b.dataset.v), nom = b.textContent;
    if (c) { b.innerHTML = muestra(c); b.setAttribute('aria-label', nom); b.title = dos ? partes[k][0] : nom; b.classList.add('es-mu'); }
    else if (b.classList.contains('agotada')) { b.hidden = true; b.dataset.fuera = '1'; if (!dos || partes[k][1] === segs[0]) fuera++; }
    if (dos) b.dataset.seg = partes[k][1];
  });
  if (segs.length > 1) {
    caja.insertAdjacentHTML('afterbegin', `<div class="segs" role="group" aria-label="Grosor o talla">${segs.sort((a, b) => a.length - b.length || (a < b ? 1 : -1)).map(s => `<button type="button" data-seg-b="${esc(s)}">${esc(s)}</button>`).join('')}</div>`);
    $$('[data-seg-b]', caja).forEach(b => b.onclick = () => seg(b.dataset.segB, true));
  }
  const seg = (s, mano) => { $$('[data-seg-b]', caja).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.segB === s))); bts.forEach(b => { b.hidden = b.dataset.seg !== s || !!b.dataset.fuera; }); if (mano) { const col = porVar.get(+act()?.dataset.v), otro = bts.find(b => !b.hidden && partes[bts.indexOf(b)][0] === (col ? col.n.split(' · ')[0] : '')) || bts.find(b => !b.hidden); otro?.click(); } };
  if (fuera) caja.insertAdjacentHTML('beforeend', `<p class="sin-st">${fuera === 1 ? 'Hay otro color que ahora está agotado.' : `Hay otros ${fuera} colores que ahora están agotados.`}</p>`);
  const act = () => bts.find(b => b.getAttribute('aria-pressed') === 'true');
  let fotos = {}; const ppal = $('.principal img'); let pide = 0;
  const cambia = (b, conFoto) => {
    const c = porVar.get(+b.dataset.v), k = bts.indexOf(b); et.innerHTML = `Color: <b>${esc((dos ? partes[k][0] : b.getAttribute('aria-label') || b.textContent).replace(/^Color /, ''))}</b>`;
    if (dos) seg(partes[k][1]); if (!c) return;
    const o = $('.otras'); if (o) o.innerHTML = parecidos(c, 6).map(filaColor).join('');
    if (conFoto && fotos[c.id]) { const u = 'https://tejiendomarisol.com/wp-content/uploads/' + fotos[c.id], yo = ++pide, i = new Image(); ppal.classList.add('cargando'); const fin = ok => { if (yo !== pide) return; ppal.classList.remove('cargando'); if (ok) { ppal.src = u; ppal.alt = `${p.n}, ${nomCol(c)}`; $$('.miniaturas button').forEach(x => x.setAttribute('aria-pressed', 'false')); } }; i.onload = () => fin(true); i.onerror = () => fin(false); i.src = u; }
  };
  $('.ficha').insertAdjacentHTML('afterend', `<section class="otras-l" aria-labelledby="ot-h"><h2 id="ot-h">Este tono en otras lanas</h2><ul class="tcs otras"></ul></section>`);
  bts.forEach(b => b.addEventListener('click', () => cambia(b, true)));
  cambia(act() || bts.find(b => !b.hidden) || bts[0], false);
  try { fotos = (await (await fetch(`fichas/${p.id}.json`)).json()).f || {}; if (qs.get('v')) cambia(act(), true); } catch { /* sin fotos por color: se queda la del producto */ }
}

portada(); muroPortada(); patrones(); calculadora();
// buscar «azul» no encuentra productos con ese nombre, pero sí una gama entera
if (PAG === 'tienda' && qs.get('q') && !$('#main .tarj')) { const f = gamaDe(norm(qs.get('q'))); if (f) location.replace('colores.html?f=' + f); }
if (PAG === 'producto') ficha();
if (PAG === 'colores') pagColores();
if (PAG === 'guia') pagGuia();
