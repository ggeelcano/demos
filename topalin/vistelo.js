// «Vístelo»: el bebé (niña o niño) se pone lo que eliges, por capas: conjunto o abrigo de base, encima capota/gorro/lazo y zapatos/calcetines.
// Las fotos son del mismo bebé con prendas de Topalín (IA a partir de sus fotos), alineadas para poder combinarlas.
(() => {
  const T = window.TP, D = T && T.D; if (!D || !document.getElementById('vsMarco')) return;
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const P = T.P, euro = T.euro, h = T.h;
  const ZN = D.ZN, ZK = ZN.map(z => z[0]), NOMBRE = Object.fromEntries(ZN.map(z => [z[0], z[1]])), DESC = Object.fromEntries(ZN.map(z => [z[0], z[2]]));
  const marco = $('#vsMarco'), cuerpos = $$('.vs-cuerpo', marco), cabezaImg = $('.vs-cabeza', marco), piesImg = $('.vs-pies', marco);
  const tags = Object.fromEntries($$('.vs-tag').map(t => [t.dataset.z, t])), pins = Object.fromEntries($$('.vs-pin').map(p => [p.dataset.z, p]));
  const zonasBtn = $$('.vs-zonas [role="tab"]');
  const st = { quien: 'nina', activa: 'ropa', sel: {}, frente: 0, turno: 0, look: null };
  const items = z => D.PRO[st.quien].zonas[z];
  const item = (z, id) => items(z).find(x => x.id === id);
  const prefTalla = ['18 m', '12 m', '1 (12-18 m)', '18', '19', '17', '24 m'];
  const tallaIni = p => prefTalla.find(t => p.t.includes(t)) || p.t[Math.floor((p.t.length - 1) / 2)];
  const colorIni = (it, p) => (it.color && p.c.some(c => c.n === it.color)) ? it.color : (p.c[0] ? p.c[0].n : null);
  const cargar = src => new Promise(r => { const i = new Image(); i.onload = i.onerror = () => r(); i.src = src; });
  const capaSrc = c => `img/pr/${c}.webp`;

  // ---------- pintar el bebé ----------
  function cuerpoActual() {
    const a = st.sel.abrigo, r = st.sel.ropa;
    if (a && st.activa !== 'ropa') return item('abrigo', a.id);
    if (r) return item('ropa', r.id);
    if (a) return item('abrigo', a.id);
    return null;
  }
  async function vestir() {
    const t = ++st.turno;
    const c = cuerpoActual(), src = c ? capaSrc(c.capa) : `img/pr/base-${st.quien}.webp`;
    const cab = st.sel.cabeza ? capaSrc(item('cabeza', st.sel.cabeza.id).capa) : null;
    const pie = st.sel.pies ? capaSrc(item('pies', st.sel.pies.id).capa) : null;
    await Promise.all([src, cab, pie].filter(Boolean).map(cargar));
    if (t !== st.turno) return;
    // cuerpo con fundido
    const act = cuerpos[st.frente];
    if (!act.src.endsWith(src)) { const sig = cuerpos[1 - st.frente]; sig.src = src; sig.alt = act.alt; act.alt = ''; sig.classList.add('on'); act.classList.remove('on'); st.frente = 1 - st.frente; }
    // capas de cabeza y pies
    const capa = (el, s) => { if (!s) { el.hidden = true; el.removeAttribute('src'); return; } if (!el.src.endsWith(s)) { el.src = s; el.classList.remove('entra'); void el.offsetWidth; el.classList.add('entra'); } el.hidden = false; };
    capa(cabezaImg, cab); capa(piesImg, pie);
    const off = c && c.pies ? c.pies : [0, 0];
    piesImg.style.transform = `translate(${off[0]}%, ${off[1]}%)`;
    cuerpos[st.frente].alt = describir();
  }
  function describir() {
    const partes = ZK.filter(z => st.sel[z]).map(z => P[st.sel[z].id].n.toLowerCase());
    return `Bebé ${st.quien === 'nina' ? 'niña' : 'niño'} ${partes.length ? 'con ' + partes.join(', ') : 'con body blanco, sin nada elegido'}`;
  }

  // ---------- panel ----------
  function pintarLooks() {
    $('#vsLooks').innerHTML = D.PRO[st.quien].looks.map((l, i) => `<button type="button" data-look="${i}" aria-pressed="${st.look === i}">${h(l.n)}</button>`).join('') + '<button type="button" class="vaciar" data-look="-1">Quitar todo</button>';
    $$('#vsLooks button').forEach(b => b.addEventListener('click', () => cargarLook(+b.dataset.look)));
  }
  function pintarZonas() {
    zonasBtn.forEach(b => { const on = b.dataset.z === st.activa; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; b.classList.toggle('con', !!st.sel[b.dataset.z]); });
    $('#vsZonaD').textContent = DESC[st.activa] + (st.activa === 'abrigo' && st.sel.abrigo && st.sel.ropa ? '. Para ver el conjunto debajo, toca «Conjunto».' : '.');
    for (const z of ZK) {
      const s = st.sel[z], p = s && P[s.id], t = tags[z], im = $('.vs-tag-img img', t);
      t.classList.toggle('on', z === st.activa); t.classList.toggle('con', !!s);
      pins[z].classList.toggle('on', z === st.activa); pins[z].classList.toggle('con', !!s);
      $('em', t).textContent = p ? `${p.n} · ${euro(p.pr)}` : 'Sin elegir';
      if (p) { im.src = T.foto(s.id); im.hidden = false; } else { im.removeAttribute('src'); im.hidden = true; }
      t.setAttribute('aria-label', `${ZK.indexOf(z) + 1}. ${NOMBRE[z]}: ${p ? p.n : 'sin elegir'}`);
    }
  }
  const ICO_MAS = '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>', ICO_OK = '<svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
  function pintarProds() {
    const z = st.activa, s = st.sel[z];
    const ul = $('#vsProds'); ul.setAttribute('aria-label', 'Prendas de ' + NOMBRE[z].toLowerCase());
    ul.innerHTML = items(z).map(it => { const p = P[it.id], on = s && s.id === it.id; return `<li><button type="button" class="vs-prod${on ? ' on' : ''}" data-id="${it.id}" aria-pressed="${!!on}">
      <img src="${T.foto(it.id)}" alt="" loading="lazy"><span class="n">${h(p.n)}</span><span class="pr">${euro(p.pr)}</span><i aria-hidden="true">${on ? ICO_OK : ICO_MAS}</i></button></li>`; }).join('');
    $$('.vs-prod', ul).forEach(b => b.addEventListener('click', () => elegir(z, b.dataset.id, b)));
  }
  function pintarDet() {
    const z = st.activa, s = st.sel[z], el = $('#vsDet');
    if (!s) { el.innerHTML = `<p class="vacio"><b>${h(NOMBRE[z])}:</b> toca una prenda para ponérsela.</p>`; return; }
    const p = P[s.id], it = item(z, s.id), fotoCol = colorIni(it, p);
    el.innerHTML = `<div class="cab"><span><b>${h(p.n)}</b>${p.m ? ' · ' + h(p.m) : ''}</span><strong>${euro(p.pr)}</strong></div>
      ${p.c.length > 1 ? `<div><p class="fi-et">Color: <span>${h(s.color)}</span>${s.color !== fotoCol ? ` <span>(en la foto, ${h(fotoCol.toLowerCase())})</span>` : ''}</p><div class="opciones" role="radiogroup" aria-label="Color" id="vsCol">${p.c.map(c => `<button type="button" role="radio" aria-checked="${c.n === s.color}" tabindex="${c.n === s.color ? 0 : -1}" data-v="${h(c.n)}"><i class="bola" style="--c:${c.hex}"></i>${h(c.n)}</button>`).join('')}</div></div>` : ''}
      ${p.t[0] !== 'Única' ? `<div><p class="fi-et">Talla</p><div class="opciones" role="radiogroup" aria-label="Talla" id="vsTal">${p.t.map(t => `<button type="button" role="radio" aria-checked="${t === s.talla}" tabindex="${t === s.talla ? 0 : -1}" data-v="${h(t)}">${h(t)}</button>`).join('')}</div></div>` : ''}
      <p class="acc-l"><button type="button" class="link" data-fi>Ver la ficha</button><button type="button" class="link" data-q>Quitar</button></p>`;
    if ($('#vsCol')) T.radios($('#vsCol'), 'button', b => { s.color = b.dataset.v; pintarDet(); pintarTotal(); $('#vsCol [aria-checked="true"]').focus(); });
    if ($('#vsTal')) T.radios($('#vsTal'), 'button', b => { s.talla = b.dataset.v; pintarTotal(); });
    $('[data-fi]', el).addEventListener('click', e => T.ficha(s.id, { color: s.color, talla: s.talla }, e.currentTarget));
    $('[data-q]', el).addEventListener('click', () => quitar(z));
  }
  function pintarTotal() {
    const zs = ZK.filter(z => st.sel[z]);
    const tot = Math.round(zs.reduce((a, z) => a + P[st.sel[z].id].pr, 0) * 100) / 100;
    $('#vsLineas').innerHTML = zs.map(z => { const s = st.sel[z], p = P[s.id]; return `<li><span>${h(NOMBRE[z])}: ${h(p.n)} <small>${h([s.color, p.t[0] !== 'Única' ? 'talla ' + s.talla : ''].filter(Boolean).join(', '))}</small></span><span>${euro(p.pr)}</span></li>`; }).join('') || '<li class="vacio">Aún no has elegido nada.</li>';
    $('#vsTotal').textContent = euro(tot);
    $('#vsFalta').innerHTML = zs.length ? T.envioTxt(tot) : 'Elige alguna prenda para ver el total.';
    $('#vsBarra i').style.width = Math.min(100, tot / D.gratis * 100) + '%'; $('#vsBarra').classList.toggle('lleno', tot >= D.gratis);
    $('#vsAdd').disabled = !zs.length;
    const quien = st.quien === 'nina' ? 'mi niña' : 'mi niño';
    $('#vsWa').href = T.wa([`Hola, me gusta este conjunto para ${quien}:`, ...zs.map(z => { const s = st.sel[z], p = P[s.id]; return `· ${NOMBRE[z]}: ${p.n} (ref. ${p.ref})${s.color ? ', ' + s.color.toLowerCase() : ''}${p.t[0] !== 'Única' ? ', talla ' + s.talla : ''} · ${euro(p.pr)}`; }), `Total: ${euro(tot)}.`, '¿Me confirmáis si las tallas están bien para un bebé de … meses?'].join('\n'));
  }
  const todo = () => { pintarZonas(); pintarProds(); pintarDet(); pintarTotal(); vestir(); };

  // ---------- acciones ----------
  function activar(z, foco) { st.activa = z; todo(); if (foco) zonasBtn.find(b => b.dataset.z === z).focus(); }
  function poner(z, id) { const p = P[id], it = item(z, id); st.sel[z] = { id, color: colorIni(it, p), talla: tallaIni(p) }; }
  function elegir(z, id, boton) {
    const s = st.sel[z];
    if (s && s.id === id) return quitar(z);
    poner(z, id); st.look = null; pintarLooks();
    todo();
    const t = tags[z]; t.classList.remove('late'); void t.offsetWidth; t.classList.add('late');
    if (boton) { const nb = $(`.vs-prod[data-id="${id}"]`); if (nb) nb.focus({ preventScroll: true }); }
    if (innerWidth < 900) { const r = marco.getBoundingClientRect(), hd = $('.header').offsetHeight; if (r.top < hd) scrollTo({ top: r.top + scrollY - hd - 8, behavior: T.quieto ? 'auto' : 'smooth' }); }
  }
  function quitar(z) { delete st.sel[z]; st.look = null; pintarLooks(); todo(); }
  function cargarLook(k) {
    st.sel = {}; st.look = k >= 0 ? k : null;
    if (k >= 0) for (const [z, id] of Object.entries(D.PRO[st.quien].looks[k].s)) poner(z, id);
    st.activa = k >= 0 && st.sel.abrigo ? 'abrigo' : 'ropa';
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
  $('.vs-zonas').addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const i = ZK.indexOf(st.activa); activar(ZK[(i + d + ZK.length) % ZK.length], true); });
  Object.values(tags).forEach(t => t.addEventListener('click', () => activar(t.dataset.z)));
  Object.values(pins).forEach(p => p.addEventListener('click', () => { activar(p.dataset.z); if (innerWidth < 900) $('.vs-panel').scrollIntoView({ behavior: T.quieto ? 'auto' : 'smooth', block: 'start' }); }));
  $('#vsAdd').addEventListener('click', () => {
    const zs = ZK.filter(z => st.sel[z]); if (!zs.length) return;
    zs.forEach((z, k) => { const s = st.sel[z]; setTimeout(() => T.add({ id: s.id, color: s.color, talla: s.talla, cant: 1 }, innerWidth >= 900 ? $('.vs-tag-img img', tags[z]) : cuerpos[st.frente]), k * 150); });
    T.aviso(`Añadido a la cesta: ${zs.length} ${zs.length === 1 ? 'prenda' : 'prendas'} del conjunto.`);
  });

  // desde «Pruébaselo» de cualquier producto de la tienda
  window.TPVistelo = {
    poner(quien, z, id) {
      if (quien !== st.quien) cambiarQuien(quien, true);
      poner(z, id); st.look = null; st.activa = z; pintarLooks(); todo();
      const t = tags[z]; t.classList.remove('late'); void t.offsetWidth; t.classList.add('late');
    },
  };
  cargarLook(0);
})();
