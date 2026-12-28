// Caja, menú, filtros, ficha y reservas. Es una demostración: no cobra ni envía nada.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], V = window.VINOS, PK = window.PACKS, de = id => V.find(v => v.id === id);
  const eur = n => (n % 1 ? n.toFixed(2).replace('.', ',') : String(n)).replace(/\B(?=(\d{3})+(?!\d)(?=,|$))/g, '.') + ' €', GRATIS = 90, MIN = 3;
  const pl = (n, u, p) => n + ' ' + (n === 1 ? u : p);
  let C = {}; try { const g = JSON.parse(localStorage.getItem('b923') || '{}'); for (const v of V) if (g[v.id] > 0) C[v.id] = Math.min(24, g[v.id] | 0); } catch { }
  const nB = () => V.reduce((a, v) => a + (C[v.id] || 0), 0), tot = () => V.reduce((a, v) => a + (C[v.id] || 0) * v.p, 0);
  let ultimo = null;
  function pon(id, n) { n = Math.max(0, Math.min(24, n)); if (n) { if (n > (C[id] || 0)) ultimo = id; C[id] = n; } else delete C[id]; try { localStorage.setItem('b923', JSON.stringify(C)); } catch { } pinta(); }
  window.CAJA = { pon, suma: (id, k = 1) => pon(id, (C[id] || 0) + k), ver: () => ({ ...C }), total: tot, n: nB };

  // ---------- caja dibujada ----------
  function cajones() {
    const L = V.flatMap(v => Array(C[v.id] || 0).fill(v.id)), H = []; let i = 0;
    do { const q = L.length - i <= 3 ? 3 : 6; H.push([q, L.slice(i, i + q)]); i += q; } while (i < L.length);
    return H;
  }
  function dibuja(el) {
    const nuevo = ultimo; const H = cajones();
    el.innerHTML = H.map(([q, l]) => `<div class="cajon q${q}"><span class="sol arr"></span><div class="fondo">${Array.from({ length: q }, (_, k) => l[k] ? `<span class="hueco" data-id="${l[k]}"><img src="img/w/mini-${l[k]}.webp" alt="" width="118" height="460"></span>` : '<span class="hueco vacio"></span>').join('')}</div><span class="sol aba"><i class="marca"></i><b>baldovar 923</b></span></div>`).join('');
    if (nuevo) { const h = $$(`.hueco[data-id="${nuevo}"]`, el).pop(); h?.classList.add('cae'); }
    el.setAttribute('aria-label', nB() ? 'Tu caja: ' + V.filter(v => C[v.id]).map(v => C[v.id] + ' ' + v.n).join(', ') : 'Caja vacía');
  }
  function consejo() {
    const n = nB(), t = tot(); if (!n) return { p: 0, t: `Elige al menos ${MIN} botellas. Puedes mezclarlas.` };
    if (n < MIN) return { p: t / GRATIS, t: `${MIN - n === 1 ? 'Te falta' : 'Te faltan'} ${pl(MIN - n, 'botella', 'botellas')} para el pedido mínimo.` };
    if (t >= GRATIS) return { p: 1, ok: 1, t: 'Envío gratis a la Península.' };
    const r = GRATIS - t, v = V.filter(x => x.p >= r).sort((a, b) => a.p - b.p)[0]; return { p: t / GRATIS, t: `Te faltan ${eur(r)} para el envío gratis.`, v };
  }
  function pinta() {
    const n = nB(), t = tot(), c = consejo();
    $$('[data-n]').forEach(e => { e.textContent = n; e.hidden = !n; }); $$('[data-irc]').forEach(e => e.setAttribute('aria-label', 'Tu caja, ' + (n ? pl(n, 'botella', 'botellas') + ', ' + eur(t) : 'vacía')));
    $$('[data-caja]').forEach(dibuja); $$('[data-total]').forEach(e => e.textContent = eur(t)); $$('[data-bot]').forEach(e => e.textContent = pl(n, 'botella', 'botellas'));
    $$('[data-barra]').forEach(e => { e.style.setProperty('--p', Math.min(1, c.p)); e.classList.toggle('llega', !!c.ok); }); $$('[data-consejo]').forEach(e => { const h = `${c.t}${c.v ? ` <button type="button" class="enl" data-suma="${c.v.id}">Añadir ${c.v.n} (${eur(c.v.p)})</button>` : ''}`; if (e.innerHTML !== h) e.innerHTML = h; });
    $$('[data-paso]').forEach(e => { const id = e.dataset.paso, q = C[id] || 0; $('output', e).textContent = q; $('[data-menos]', e).disabled = !q; e.closest('li')?.classList.toggle('con', q > 0); });
    $$('[data-si]').forEach(e => { e.hidden = (e.dataset.si === 'llena') !== (n >= MIN) }); $$('[data-pagar]').forEach(e => e.disabled = n < MIN);
    const l = $('#lineas'); if (l) l.innerHTML = V.filter(v => C[v.id]).map(v => `<li><span>${C[v.id]} x <b class="mq">${v.n.toLowerCase()}</b> ${v.a}</span><span>${eur(v.p * C[v.id])}</span></li>`).join('') || '<li><span>Todavía no hay botellas.</span></li>';
    const e = $('#envio'); if (e) e.textContent = t >= GRATIS ? 'Gratis' : 'Según código postal'; ultimo = null;
  }
  let avT; function avisa(t) { let a = $('#aviso'); if (!a) { a = document.createElement('div'); a.id = 'aviso'; a.setAttribute('role', 'status'); document.body.append(a); } a.innerHTML = t; a.classList.add('ver'); clearTimeout(avT); avT = setTimeout(() => a.classList.remove('ver'), 4200); }
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.mas !== undefined || d.menos !== undefined) { const id = b.closest('[data-paso]').dataset.paso; pon(id, (C[id] || 0) + (d.mas !== undefined ? 1 : -1)); }
    else if (d.suma) { const q = b.closest('.compra') ? +($('.compra output')?.textContent || 1) : 1; CAJA.suma(d.suma, q); if (!$('[data-caja]') || b.closest('.compra')) avisa(`${pl(q, 'botella', 'botellas')} de <b class="mq">${de(d.suma).n.toLowerCase()}</b> en tu caja. <a href="caja.html">Ver la caja</a>`); }
    else if (d.pack) { const p = PK.find(x => x.id === d.pack); for (const [id, q] of Object.entries(p.q)) C[id] = Math.min(24, (C[id] || 0) + q); ultimo = Object.keys(p.q)[0]; pon(ultimo, C[ultimo]); if (!$('[data-caja]')) avisa(`${p.n} en tu caja. <a href="caja.html">Ver la caja</a>`); }
    else if (d.uds) { const o = $('output', b.parentNode); o.textContent = Math.max(1, Math.min(24, +o.textContent + +d.uds)); }
    else if (d.vaciar !== undefined) { C = {}; pon('x', 0); }
    else if (b.classList.contains('menu-b')) { const m = $('#menu'), a = m.classList.toggle('abre'); b.setAttribute('aria-expanded', a); }
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && $('#menu')?.classList.contains('abre')) { $('#menu').classList.remove('abre'); const b = $('.menu-b'); b.setAttribute('aria-expanded', false); b.focus(); } });
  addEventListener('storage', e => { if (e.key === 'b923') location.reload(); });

  // ---------- lista de vinos con filtros ----------
  const cat = $('#cat'); if (cat) {
    const f = { cl: '', pl: '' }; const q = new URLSearchParams(location.search); if (q.get('tipo')) f.cl = q.get('tipo'); if (q.get('plato')) f.pl = q.get('plato');
    const ve = () => { let n = 0; $$('#cat li[data-id]').forEach(li => { const v = de(li.dataset.id), s = (!f.cl || v.cl === f.cl) && (!f.pl || v.pl.includes(f.pl)); li.hidden = !s; n += s; }); const p = $('#cat li.pk'); p.hidden = !!(f.cl || f.pl); $$('[data-cl]').forEach(b => b.setAttribute('aria-pressed', b.dataset.cl === f.cl)); $('#plato').value = f.pl; $('#cuantos').textContent = n ? pl(n, 'vino', 'vinos') : 'Ningún vino cumple las dos cosas a la vez.'; };
    $$('[data-cl]').forEach(b => b.onclick = () => { f.cl = b.dataset.cl; ve(); }); $('#plato').onchange = e => { f.pl = e.target.value; ve(); }; ve();
  }

  // ---------- reservas ----------
  const cal = $('#cal'); if (cal) {
    const M = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], D = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], hoy = new Date(); hoy.setHours(0, 0, 0, 0);
    let m = new Date(hoy.getFullYear(), hoy.getMonth(), 1), dia = null, turno = null, per = 4; const ult = new Date(hoy.getFullYear(), hoy.getMonth() + 4, 1), hab = d => (d.getDay() === 6 || d.getDay() === 0) && d > hoy, cla = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    if (![...Array(31)].some((_, i) => { const d = new Date(m.getFullYear(), m.getMonth(), i + 1); return d.getMonth() === m.getMonth() && hab(d); })) m = new Date(m.getFullYear(), m.getMonth() + 1, 1);
    const largo = d => `${D[d.getDay()]} ${d.getDate()} de ${M[d.getMonth()]}`;
    function mes() {
      const p = (m.getDay() + 6) % 7, n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(); $('#mes').textContent = M[m.getMonth()] + ' ' + m.getFullYear(); $('#antes').disabled = m <= hoy; $('#luego').disabled = m >= ult;
      let h = ''; for (let i = 0; i < p; i++) h += '<span></span>'; for (let i = 1; i <= n; i++) { const d = new Date(m.getFullYear(), m.getMonth(), i); h += hab(d) ? `<button type="button" data-d="${cla(d)}" aria-label="${largo(d)}" aria-pressed="${dia && cla(dia) === cla(d)}">${i}</button>` : `<span>${i}</span>`; } $('#dias').innerHTML = h;
    }
    function res() {
      $('#per').textContent = per; $('#pm').disabled = per <= 2; $('#pp').disabled = per >= 13; $$('[data-t]').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === turno)); const g = $('#grupo');
      g.textContent = per < 4 ? 'Las visitas son de 4 a 12 personas. Si sois 2 o 3, miramos si podéis uniros a otro grupo y os contestamos.' : per > 12 ? 'Para más de 12 personas lo organizamos aparte. Déjanos tus datos y te escribimos.' : ''; g.hidden = !g.textContent;
      $('#rd').textContent = dia ? largo(dia).replace(/^./, c => c.toUpperCase()) : 'Elige el día'; $('#rt').textContent = turno || 'Elige el turno'; $('#rp').textContent = per > 12 ? 'Más de 12 personas' : pl(per, 'persona', 'personas'); $('#rs').textContent = per > 12 ? 'A consultar' : eur(per * 15);
    }
    cal.addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b) return; dia = new Date(b.dataset.d + 'T00:00'); mes(); $(`[data-d="${b.dataset.d}"]`).focus({ preventScroll: true }); res(); });
    $('#antes').onclick = () => { m = new Date(m.getFullYear(), m.getMonth() - 1, 1); mes(); }; $('#luego').onclick = () => { m = new Date(m.getFullYear(), m.getMonth() + 1, 1); mes(); }; $$('[data-t]').forEach(b => b.onclick = () => { turno = b.dataset.t; res(); }); $('#pm').onclick = () => { per--; res(); }; $('#pp').onclick = () => { per++; res(); };
    $('#rf').addEventListener('submit', e => { e.preventDefault(); const er = !dia ? 'Elige un sábado o un domingo en el calendario.' : !turno ? 'Elige el turno.' : !$('#rn').value.trim() ? 'Escribe tu nombre.' : !/^[+\d\s]{9,}$/.test($('#rtel').value.trim()) ? 'Escribe un teléfono de 9 cifras.' : !$('#rl').checked ? 'Marca que aceptas la política de privacidad.' : ''; $('#rerr').textContent = er; if (er) return; $('#rok').innerHTML = `<h3>Reserva preparada</h3><p>${$('#rd').textContent}, de ${turno}, ${$('#rp').textContent.toLowerCase()}. ${per > 12 ? '' : 'Total: ' + eur(per * 15) + '. '}</p><p>Esto es una demostración: no se ha enviado nada a la bodega.</p>`; $('#rok').hidden = false; $('#rf').hidden = true; $('#rok').focus(); });
    mes(); res();
  }

  // ---------- formularios de muestra ----------
  $$('form[data-muestra]').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault(); const er = $('.err', f); for (const i of $$('[required]', f)) { const v = i.type === 'checkbox' ? i.checked : i.value.trim(); let t = ''; if (!v) t = i.dataset.f; else if (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(i.value)) t = 'Revisa el email.'; else if (i.name === 'cp' && !/^\d{5}$/.test(i.value.trim())) t = 'El código postal tiene 5 cifras.'; if (t) { er.textContent = t; i.focus(); return; } }
    er.textContent = ''; const o = $('#' + f.dataset.muestra); o.hidden = false; f.hidden = true; o.focus();
  }));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) $$('video').forEach(v => { v.removeAttribute('autoplay'); v.pause(); });
  $('#regalo')?.addEventListener('change', e => { $('#nota').hidden = !e.target.checked; });
  pinta();
})();
