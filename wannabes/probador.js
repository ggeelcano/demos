// PROBADOR 3D de Wannabes*: el modelo (chico o chica) gira 360° con la prenda elegida puesta.
// Cada look son 7-8 fotogramas alineados (0°, 35°, 90°, 135°, 180°, 225°, 270°, 325°) hechos con IA a partir de sus fotos de producto;
// entre uno y otro se funden, el plato de abajo gira a la vez. Gira solo, se para al tocarlo y vuelve a girar a los 3 s.
(() => {
  const D = window.WANNABES, P = D.P, PRO = D.PRO, WB = window.WB;
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const stage = $('#prStage'); if (!stage) return;
  const A = $('#prA'), B = $('#prB'), disco = $('#prDisco'), cargando = $('#prCargando'), mano = $('#prMano');
  const euro = WB.euro, h = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const VEL = 34;                     // grados por segundo (una vuelta en ~10 s)
  const PAUSA_TOQUE = 3000;           // vuelve a girar a los 3 s
  let quien = 'chico', look = PRO.chico[0], ang = 0, talla = null;
  let enPausa = quieto, arrastrando = false, tVuelta = null, anim = null, visible = true, ultimo = 0;
  const cache = {};                   // id -> { [grados]: Image }

  const src = (id, g) => `img/giro/${id}/${g}.webp`;
  function cargar(l) {
    if (cache[l.id]) return cache[l.id].listo;
    const imgs = {}; const ps = l.g.map(g => new Promise(r => { const im = new Image(); im.decoding = 'async'; im.onload = () => (im.decode ? im.decode().catch(() => { }) : Promise.resolve()).then(r); im.onerror = r; im.src = src(l.id, g); imgs[g] = im; }));
    cache[l.id] = { imgs, listo: Promise.all(ps) };
    return cache[l.id].listo;
  }
  const suave = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  let srcA = '', srcB = '';
  function pinta() {
    const g = look.g, a = ((ang % 360) + 360) % 360;
    let i = g.length - 1; for (let k = 0; k < g.length; k++) if (g[k] <= a) i = k;
    const a0 = g[i], a1 = i + 1 < g.length ? g[i + 1] : 360, nxt = i + 1 < g.length ? g[i + 1] : g[0];
    const t = (a - a0) / (a1 - a0);
    const s0 = src(look.id, a0), s1 = src(look.id, nxt);
    if (srcA !== s0) { A.src = s0; srcA = s0; }
    if (srcB !== s1) { B.src = s1; srcB = s1; }
    B.style.opacity = suave((t - 0.74) / 0.26).toFixed(3);   // fundido corto: casi siempre se ve una pose limpia
    disco.style.transform = `rotate(${a.toFixed(1)}deg)`;
    const vista = a < 25 || a > 335 ? 0 : (a > 60 && a < 120) || (a > 240 && a < 300) ? 90 : a > 155 && a < 205 ? 180 : -1;
    $$('.pr-vistas button').forEach(b => b.classList.toggle('activa', +b.dataset.ang === vista));
  }
  function bucle(ts) {
    const dt = ultimo ? Math.min(0.05, (ts - ultimo) / 1000) : 0; ultimo = ts;
    if (anim) { const k = Math.min(1, (ts - anim.t0) / anim.dur); ang = anim.de + (anim.a - anim.de) * suave(k); if (k >= 1) anim = null; }
    else if (!enPausa && !arrastrando && !tVuelta && visible && !document.hidden) ang += VEL * dt;
    pinta(); requestAnimationFrame(bucle);
  }
  function parar() { clearTimeout(tVuelta); tVuelta = setTimeout(() => { tVuelta = null; }, PAUSA_TOQUE); quitaMano(); }
  function quitaMano() { mano.classList.add('fuera'); }
  setTimeout(quitaMano, 7000);

  // arrastrar para girar (ratón o dedo); en vertical deja hacer scroll
  let x0 = 0, ang0 = 0, id0 = null;
  stage.addEventListener('pointerdown', e => { if (e.button > 0) return; id0 = e.pointerId; x0 = e.clientX; ang0 = ang; arrastrando = true; anim = null; stage.classList.add('arrastrando'); clearTimeout(tVuelta); tVuelta = null; quitaMano(); try { stage.setPointerCapture(e.pointerId); } catch (er) { } });
  stage.addEventListener('pointermove', e => { if (!arrastrando || e.pointerId !== id0) return; ang = ang0 - (e.clientX - x0) * (300 / Math.max(260, stage.clientWidth)); });
  const suelta = e => { if (!arrastrando || (e && e.pointerId !== id0)) return; arrastrando = false; stage.classList.remove('arrastrando'); parar(); };
  stage.addEventListener('pointerup', suelta); stage.addEventListener('pointercancel', suelta); stage.addEventListener('lostpointercapture', suelta);
  stage.addEventListener('keydown', e => { const d = { ArrowLeft: 45, ArrowRight: -45 }[e.key]; if (!d) return; e.preventDefault(); irAng(ang + d); });
  function irAng(destino) {
    const a = ((ang % 360) + 360) % 360; let d = (((destino - a) % 360) + 540) % 360 - 180;
    anim = { de: ang, a: ang + d, t0: performance.now(), dur: quieto ? 1 : 650 }; parar();
  }
  $$('.pr-vistas button').forEach(b => b.addEventListener('click', () => irAng(+b.dataset.ang)));
  $('#prIzq').addEventListener('click', () => irAng(ang + 45));
  $('#prDer').addEventListener('click', () => irAng(ang - 45));
  const bPausa = $('#prPausa');
  const ICP = { pausa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5h3v13H8zM13 5.5h3v13h-3z" class="rell"/></svg>', play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5Z" class="rell"/></svg>' };
  function pintaPausa() { bPausa.innerHTML = enPausa ? ICP.play : ICP.pausa; bPausa.setAttribute('aria-label', enPausa ? 'Hacer girar' : 'Parar el giro'); bPausa.setAttribute('aria-pressed', enPausa); }
  bPausa.addEventListener('click', () => { enPausa = !enPausa; clearTimeout(tVuelta); tVuelta = null; pintaPausa(); });
  pintaPausa();
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { rootMargin: '100px' }).observe(stage);

  // ---------- panel de prendas ----------
  const lista = $('#prPrendas'), det = $('#prDet');
  function pintaLista() {
    lista.innerHTML = PRO[quien].map(l => { const p = P[l.p]; return `<li><button type="button" data-look="${l.id}" aria-pressed="${l === look}"><img src="img/p/${l.p}-${p.f[0]}.webp" alt="" loading="lazy" width="160" height="200"><span>${h(p.n)}</span><small>${p.an ? `<s>${euro(p.an)}</s> ` : ''}${euro(p.pr)}</small></button></li>`; }).join('');
    $('#prCuenta').textContent = `${PRO[quien].length} prendas para probar · ${quien === 'chico' ? 'Chico' : 'Chica'}`;
  }
  function pintaDet() {
    const p = P[look.p]; talla = null;
    const corta = p.d.split('\n')[0].split(/(?<=\.)\s/).slice(0, 2).join(' ');
    det.innerHTML = `<h3>${h(p.n)}</h3>
      <p class="pr-precio">${p.an ? `<s>${euro(p.an)}</s> <span class="rebaja">${euro(p.pr)}</span>` : euro(p.pr)}</p>
      <p class="pr-desc">${h(corta)}</p>
      ${p.t.length ? `<p class="tallas-t">Talla</p><div class="tallas" role="group" aria-label="Talla">${p.t.map(t => `<button type="button" data-t="${h(t)}" aria-pressed="false"${p.ta.includes(t) ? ' disabled aria-label="' + h(t) + ', agotada"' : ''}>${h(t)}</button>`).join('')}</div>` : ''}
      <div class="pr-botones"><button type="button" class="btn" id="prAdd">Añadir al carrito</button><button type="button" class="btn btn-sec" id="prFicha">Ver ficha</button></div>`;
    det.querySelectorAll('.tallas button').forEach(b => b.addEventListener('click', () => { talla = b.dataset.t; det.querySelectorAll('.tallas button').forEach(x => x.setAttribute('aria-pressed', x === b)); }));
    $('#prAdd').addEventListener('click', () => { if (p.t.length && !talla) { WB.aviso('Elige tu talla'); const f = det.querySelector('.tallas button:not(:disabled)'); if (f) f.focus(); return; } WB.addCart(look.p, talla); });
    $('#prFicha').addEventListener('click', e => WB.abrirFicha(look.p, e.currentTarget));
    stage.setAttribute('aria-label', `${quien === 'chico' ? 'Chico' : 'Chica'} con ${p.n}, girando. Usa las flechas para girarlo.`);
  }
  async function ponLook(l) {
    look = l; lista.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.look === l.id)); pintaDet();
    const t = setTimeout(() => { cargando.hidden = false; }, 150);
    await cargar(l); clearTimeout(t); cargando.hidden = true; srcA = srcB = ''; pinta();
  }
  lista.addEventListener('click', e => { const b = e.target.closest('[data-look]'); if (b) ponLook(PRO[quien].find(l => l.id === b.dataset.look)); });
  function ponQuien(q, handle) {
    quien = q; $$('.pr-quien [role="radio"]').forEach(b => { const on = b.dataset.quien === q; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
    const l = PRO[q].find(x => x.p === handle) || PRO[q].find(x => x.p === look.p) || PRO[q][0];
    look = l; pintaLista(); return ponLook(l);
  }
  $$('.pr-quien [role="radio"]').forEach(b => b.addEventListener('click', () => ponQuien(b.dataset.quien)));
  $('.pr-quien').addEventListener('keydown', e => { if (!/Arrow(Left|Right)/.test(e.key)) return; e.preventDefault(); const q = quien === 'chico' ? 'chica' : 'chico'; ponQuien(q); $(`.pr-quien [data-quien="${q}"]`).focus(); });

  // botones «Pruébatelo en 3D» de las tarjetas y de la ficha
  const tiene = handle => Object.values(PRO).some(l => l.some(x => x.p === handle));
  function elegir(q, handle, scroll) {
    const qq = q || (PRO[quien].some(x => x.p === handle) ? quien : PRO.chico.some(x => x.p === handle) ? 'chico' : 'chica');
    ponQuien(qq, handle); if (scroll) WB.irA($('#probador'));
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-probar]'); if (!b) return; const [q, hd] = b.dataset.probar.split(':'); elegir(null, hd, true); });
  window.WBProbador = { tiene, elegir };

  pintaLista(); ponLook(look).then(() => {
    requestAnimationFrame(bucle);
    // precarga del resto de looks cuando el navegador esté libre
    const resto = [...PRO.chico, ...PRO.chica].filter(l => l !== look); let k = 0;
    const libre = (fn, ms) => setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(fn) : fn()), ms);
    const sig = () => { if (k < resto.length) cargar(resto[k++]).then(() => libre(sig, 200)); };
    libre(sig, 1500);
  });
})();
