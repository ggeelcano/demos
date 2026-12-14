// Probador Moraduix: el peque (niña o niño, 3 años) se pone lo que eliges, por capas:
// abajo (pantalón, leggings o falda) o un vestido/peto entero como fondo, encima la parte de arriba, y luego diadema y zapatos.
// Las fotos son del mismo peque con prendas de Moraduix (IA a partir de sus fotos de producto), alineadas para poder combinarlas.
(() => {
  const T = window.MX, D = T && T.D; if (!D || !document.getElementById('vsMarco')) return;
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const P = T.P, euro = T.euro, h = T.h;
  const marco = $('#vsMarco'), fondos = $$('.vs-fondo', marco), arribaImg = $('.vs-arriba', marco), cabezaImg = $('.vs-cabeza', marco), piesImg = $('.vs-pies', marco);
  const tags = Object.fromEntries($$('.vs-tag').map(t => [t.dataset.z, t])), pins = Object.fromEntries($$('.vs-pin').map(p => [p.dataset.z, p]));
  const zonasBtn = $$('.vs-zonas [role="tab"]');
  const st = { quien: 'nina', activa: 'arriba', sel: {}, frente: 0, turno: 0, look: null };
  const PRO = () => D.PRO[st.quien];
  const ZK = () => D.ZN.map(z => z[0]).filter(z => PRO().zonas[z].length);
  const nombreZ = z => PRO().nombres[z][0], descZ = z => PRO().nombres[z][1];
  const items = z => PRO().zonas[z];
  const item = (z, id) => items(z).find(x => x.id === id);
  const PREF = ['3 años', '2-6 años', '2 años', '4 años', '18-24 m', '25', '26', '24', '27'];
  const libres = p => p.t.filter(t => !p.ta.includes(t));
  const tallaIni = p => { const l = libres(p); return PREF.find(t => l.includes(t)) || l[Math.floor((l.length - 1) / 2)] || p.t[0]; };
  const cargar = src => new Promise(r => { const i = new Image(); i.onload = i.onerror = () => r(); i.src = src; });
  const capaSrc = c => `img/pr/${c}.webp`;

  // ---------- pintar al peque ----------
  function capas() {
    const s = st.sel, pro = PRO();
    if (s.entero) { const e = item('entero', s.entero.id); return { fondo: e.capa, pies: e.pies, arriba: null }; }
    const ab = s.abajo ? item('abajo', s.abajo.id) : pro.neutro;
    const ar = s.arriba ? item('arriba', s.arriba.id).capa : pro.baseArriba;
    return { fondo: ab.capa, pies: ab.pies, arriba: ar };
  }
  async function vestir() {
    const t = ++st.turno, c = capas();
    const src = capaSrc(c.fondo), ar = c.arriba ? capaSrc(c.arriba) : null;
    const cab = st.sel.cabeza ? capaSrc(item('cabeza', st.sel.cabeza.id).capa) : null;
    const pie = st.sel.pies ? capaSrc(item('pies', st.sel.pies.id).capa) : null;
    await Promise.all([src, ar, cab, pie].filter(Boolean).map(cargar));
    if (t !== st.turno) return;
    const act = fondos[st.frente];
    if (!act.src.endsWith(src)) { const sig = fondos[1 - st.frente]; sig.src = src; sig.classList.add('on'); act.classList.remove('on'); st.frente = 1 - st.frente; }
    const capa = (el, s) => { if (!s) { el.hidden = true; el.removeAttribute('src'); return; } if (!el.src.endsWith(s)) { el.src = s; el.classList.remove('entra'); void el.offsetWidth; el.classList.add('entra'); } el.hidden = false; };
    capa(arribaImg, ar); capa(cabezaImg, cab); capa(piesImg, pie);
    const off = c.pies || [0, 0];
    piesImg.style.transform = `translate(${off[0]}%, ${off[1]}%)`;
    marco.setAttribute('aria-label', describir());
  }
  function describir() {
    const partes = ZK().filter(z => st.sel[z]).map(z => P[st.sel[z].id].n.toLowerCase());
    return `${st.quien === 'nina' ? 'Niña' : 'Niño'} de 3 años ${partes.length ? 'con ' + partes.join(', ') : 'con camiseta blanca, sin nada elegido'}`;
  }

  // ---------- panel ----------
  function pintarLooks() {
    $('#vsLooks').innerHTML = PRO().looks.map((l, i) => `<button type="button" data-look="${i}" aria-pressed="${st.look === i}">${h(l.n)}</button>`).join('') + '<button type="button" class="vaciar" data-look="-1">Quitar todo</button>';
    $$('#vsLooks button').forEach(b => b.addEventListener('click', () => cargarLook(+b.dataset.look)));
  }
  function pintarZonas() {
    const zk = ZK();
    zonasBtn.forEach(b => {
      const z = b.dataset.z, hay = zk.includes(z), on = z === st.activa;
      b.hidden = !hay; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; b.classList.toggle('con', !!st.sel[z]);
      if (hay) { $('.nz', b).textContent = nombreZ(z); $('.num', b).textContent = zk.indexOf(z) + 1; }
    });
    $('.vs-zonas').style.setProperty('--n', zk.length);
    let d = descZ(st.activa);
    if (st.activa === 'entero') d += st.quien === 'nina' ? '. Va en lugar de la parte de arriba y la de abajo' : '. Se pone sobre la camiseta blanca, en lugar de arriba y abajo';
    if ((st.activa === 'arriba' || st.activa === 'abajo') && st.sel.entero) d += `. Ahora lleva ${P[st.sel.entero.id].n.toLowerCase()}: al elegir aquí se le quita`;
    $('#vsZonaD').textContent = d + '.';
    for (const z of Object.keys(tags)) {
      const hay = zk.includes(z), t = tags[z], pin = pins[z];
      t.hidden = !hay; pin.hidden = !hay || (z === 'entero' ? !st.sel.entero : (z === 'arriba' || z === 'abajo') && !!st.sel.entero);
      if (!hay) continue;
      const s = st.sel[z], p = s && P[s.id], im = $('.vs-tag-img img', t), n = zk.indexOf(z) + 1;
      t.classList.toggle('on', z === st.activa); t.classList.toggle('con', !!s);
      pin.classList.toggle('on', z === st.activa); pin.classList.toggle('con', !!s); pin.textContent = n;
      $('b', t).textContent = `${n}. ${nombreZ(z)}`;
      $('em', t).textContent = p ? `${p.n} · ${euro(p.pr)}` : (z === 'entero' ? 'Sin elegir' : (z === 'arriba' || z === 'abajo') && st.sel.entero ? 'Lleva ' + P[st.sel.entero.id].n.toLowerCase() : 'Sin elegir');
      if (p) { im.src = T.foto(s.id); im.hidden = false; } else { im.removeAttribute('src'); im.hidden = true; }
      t.setAttribute('aria-label', `${n}. ${nombreZ(z)}: ${p ? p.n : 'sin elegir'}`);
      pin.setAttribute('aria-label', `${n}. ${nombreZ(z)}`);
    }
  }
  const ICO_MAS = '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>', ICO_OK = '<svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
  function pintarProds() {
    const z = st.activa, s = st.sel[z];
    const ul = $('#vsProds'); ul.setAttribute('aria-label', 'Prendas: ' + nombreZ(z).toLowerCase());
    ul.innerHTML = items(z).map(it => { const p = P[it.id], on = s && s.id === it.id; return `<li><button type="button" class="vs-prod${on ? ' on' : ''}" data-id="${it.id}" aria-pressed="${!!on}">
      <img src="${T.foto(it.id)}" alt="" loading="lazy"><span class="n">${h(p.n)}</span><span class="pr">${p.an ? `<s>${euro(p.an)}</s> ` : ''}${euro(p.pr)}</span><i aria-hidden="true">${on ? ICO_OK : ICO_MAS}</i></button></li>`; }).join('');
    $$('.vs-prod', ul).forEach(b => b.addEventListener('click', () => elegir(z, b.dataset.id, b)));
  }
  function pintarDet() {
    const z = st.activa, s = st.sel[z], el = $('#vsDet');
    if (!s) { el.innerHTML = `<p class="vacio"><b>${h(nombreZ(z))}:</b> toca una prenda para ponérsela.</p>`; return; }
    const p = P[s.id];
    el.innerHTML = `<div class="cab"><span><b>${h(p.n)}</b>${p.e ? ' · ' + h(p.e) : ''}</span><strong>${euro(p.pr)}</strong></div>
      ${p.t[0] !== 'Única' ? `<div><p class="fi-et">Talla</p><div class="opciones" role="radiogroup" aria-label="Talla" id="vsTal">${p.t.map(t => { const ag = p.ta.includes(t); return `<button type="button" role="radio" aria-checked="${t === s.talla}" tabindex="${t === s.talla ? 0 : -1}" data-v="${h(t)}"${ag ? ' aria-disabled="true" class="agotada" title="Agotada"' : ''}>${h(t)}</button>`; }).join('')}</div></div>` : ''}
      <p class="acc-l"><button type="button" class="link" data-fi>Ver la ficha</button><button type="button" class="link" data-q>Quitar</button></p>`;
    if ($('#vsTal')) T.radios($('#vsTal'), 'button:not(.agotada)', b => { s.talla = b.dataset.v; pintarTotal(); });
    $('[data-fi]', el).addEventListener('click', e => T.ficha(s.id, { talla: s.talla }, e.currentTarget));
    $('[data-q]', el).addEventListener('click', () => quitar(z));
  }
  function pintarTotal() {
    const zs = ZK().filter(z => st.sel[z]);
    const tot = Math.round(zs.reduce((a, z) => a + P[st.sel[z].id].pr, 0) * 100) / 100;
    $('#vsLineas').innerHTML = zs.map(z => { const s = st.sel[z], p = P[s.id]; return `<li><span>${h(p.n)} <small>${p.t[0] !== 'Única' ? 'talla ' + h(s.talla) : ''}</small></span><span>${euro(p.pr)}</span></li>`; }).join('') || '<li class="vacio">Aún no has elegido nada.</li>';
    $('#vsTotal').textContent = euro(tot);
    $('#vsFalta').innerHTML = zs.length ? T.envioTxt(tot) : 'Elige alguna prenda para ver el total.';
    $('#vsBarra i').style.width = Math.min(100, tot / D.gratis * 100) + '%'; $('#vsBarra').classList.toggle('lleno', tot >= D.gratis);
    $('#vsAdd').disabled = !zs.length;
    const quien = st.quien === 'nina' ? 'mi hija' : 'mi hijo';
    $('#vsWa').href = T.wa([`Hola, me gusta este conjunto para ${quien}:`, ...zs.map(z => { const s = st.sel[z], p = P[s.id]; return `· ${p.n}${p.t[0] !== 'Única' ? ', talla ' + s.talla : ''} · ${euro(p.pr)}`; }), `Total: ${euro(tot)}.`, '¿Me confirmáis si las tallas están bien para un peque de … años?'].join('\n'));
  }
  const todo = () => { pintarZonas(); pintarProds(); pintarDet(); pintarTotal(); vestir(); };

  // ---------- acciones ----------
  function activar(z, foco) { st.activa = z; todo(); if (foco) zonasBtn.find(b => b.dataset.z === z).focus(); }
  function poner(z, id) {
    const p = P[id]; st.sel[z] = { id, talla: tallaIni(p) };
    if (z === 'entero') { delete st.sel.arriba; delete st.sel.abajo; }
    if (z === 'arriba' || z === 'abajo') delete st.sel.entero;
  }
  function late(z) { const t = tags[z]; t.classList.remove('late'); void t.offsetWidth; t.classList.add('late'); }
  function elegir(z, id, boton) {
    const s = st.sel[z];
    if (s && s.id === id) return quitar(z);
    poner(z, id); st.look = null; pintarLooks();
    todo(); late(z);
    if (boton) { const nb = $(`.vs-prod[data-id="${id}"]`); if (nb) nb.focus({ preventScroll: true }); }
    if (innerWidth < 900) { const r = marco.getBoundingClientRect(), hd = $('.header').offsetHeight; if (r.top < hd) scrollTo({ top: r.top + scrollY - hd - 8, behavior: T.quieto ? 'auto' : 'smooth' }); }
  }
  function quitar(z) { delete st.sel[z]; st.look = null; pintarLooks(); todo(); }
  function cargarLook(k) {
    st.sel = {}; st.look = k >= 0 ? k : null;
    if (k >= 0) for (const [z, id] of Object.entries(PRO().looks[k].s)) poner(z, id);
    st.activa = k >= 0 && st.sel.entero ? 'entero' : 'arriba';
    pintarLooks(); todo();
  }
  function cambiarQuien(q, sinLook) {
    st.quien = q;
    $$('.vs-quien button').forEach(b => { const on = b.dataset.quien === q; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
    if (!sinLook) cargarLook(0); else { st.sel = {}; st.look = null; pintarLooks(); }
  }
  $$('.vs-quien button').forEach(b => b.addEventListener('click', () => { if (b.dataset.quien !== st.quien) cambiarQuien(b.dataset.quien); }));
  $('.vs-quien').addEventListener('keydown', e => { if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return; e.preventDefault(); const q = st.quien === 'nina' ? 'nino' : 'nina'; cambiarQuien(q); $(`.vs-quien [data-quien="${q}"]`).focus(); });
  zonasBtn.forEach(b => b.addEventListener('click', () => activar(b.dataset.z)));
  $('.vs-zonas').addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const zk = ZK(), i = zk.indexOf(st.activa); activar(zk[(i + d + zk.length) % zk.length], true); });
  Object.values(tags).forEach(t => t.addEventListener('click', () => activar(t.dataset.z)));
  Object.values(pins).forEach(p => p.addEventListener('click', () => { activar(p.dataset.z); if (innerWidth < 900) $('.vs-panel').scrollIntoView({ behavior: T.quieto ? 'auto' : 'smooth', block: 'start' }); }));
  $('#vsAdd').addEventListener('click', () => {
    const zs = ZK().filter(z => st.sel[z]); if (!zs.length) return;
    zs.forEach((z, k) => { const s = st.sel[z]; setTimeout(() => T.add({ id: s.id, talla: s.talla, cant: 1 }, innerWidth >= 900 ? $('.vs-tag-img img', tags[z]) : fondos[st.frente]), k * 150); });
    T.aviso(`Añadido a la cesta: ${zs.length} ${zs.length === 1 ? 'prenda' : 'prendas'} del conjunto.`);
  });

  // desde «Pruébaselo» de cualquier producto de la tienda
  window.MXProbador = {
    poner(quien, z, id) {
      if (quien !== '*' && quien !== st.quien) cambiarQuien(quien, true);
      if (!item(z, id)) return;
      poner(z, id); st.look = null; st.activa = z; pintarLooks(); todo(); late(z);
    },
  };
  cargarLook(0);
})();
