/* Alquiler: un calendario por vehículo, elegir días y pedirlos */
(function () {
  const G = window.GG, L = document.querySelector('#alq-l'); if (!L) return;
  const $ = (s, r = document) => r.querySelector(s), f = $('#alq-b'), av = $('#alq-n'), dlg = $('#pedir'), luz = $('.luz');
  const q = new URLSearchParams(location.search), H = G.hoy(), FIN = G.mas(H, 540);
  const bien = s => /^\d{4}-\d\d-\d\d$/.test(s || '') && s >= H && s <= FIN;
  const S = { de: bien(q.get('salida')) ? q.get('salida') : '', a: bien(q.get('regreso')) ? q.get('regreso') : '', veh: 0, per: +q.get('personas') || 0, mes: {}, aviso: '', pedidas: {} };
  if (S.a && (!S.de || S.a < S.de)) S.a = '';
  const pri = s => s.slice(0, 8) + '01', sig = (m, n) => { const [a, b] = m.split('-'), x = a * 12 + (b - 1) + n; return `${Math.floor(x / 12)}-${String(x % 12 + 1).padStart(2, '0')}-01`; };
  const dim = m => G.num(sig(m, 1)) - G.num(m), D = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const M0 = dim(pri(H)) - +H.slice(8) < 12 ? sig(pri(H), 1) : pri(H);
  let orden = [];

  function mesHtml(v, m, foco) {
    const [a, b] = m.split('-'), n = dim(m), h = G.semana(m), pisa = S.de && S.a && G.choque(v.id, S.de, S.a); let t = '';
    for (let i = 0; i < n; i++) {
      const s = G.mas(m, i), oc = G.ocupada(v.id, s), pas = s < H || s > FIN;
      const en = !pisa && S.de && (S.a ? s >= S.de && s <= S.a : s === S.de), mio = en && !oc;
      const c = [oc ? 'oc' : pas ? 'pas' : '', mio ? 'el' : '', mio && s === S.de ? 'ini' : '', mio && s === (S.a || S.de) ? 'fin' : '', s === H ? 'hoy' : ''].filter(Boolean).join(' ');
      t += `<button type="button" data-d="${s}"${c ? ` class="${c}"` : ''}${i ? '' : ` style="grid-column-start:${h + 1}"`} tabindex="${s === foco ? 0 : -1}"${oc || pas ? ' aria-disabled="true"' : ''}${mio ? ' aria-pressed="true"' : ''} aria-label="${cap(D[G.semana(s)])} ${G.dia(s)}${pas ? '' : oc ? ', ocupado' : ', libre'}">${i + 1}</button>`;
    }
    return `<div class="mes"><p class="mes-t">${cap(G.MES[b - 1])} ${a}</p><div class="sem" aria-hidden="true"><span>L</span><span>M</span><span>X</span><span>J</span><span>V</span><span>S</span><span>D</span></div><div class="ds">${t}</div></div>`;
  }
  const FL = p => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.800" aria-hidden="true"><path d="${p}"/></svg>`;
  function cal(v, foco) {
    const m = S.mes[v.id] ||= S.de ? pri(S.de) : M0, m2 = sig(m, 1);
    foco = foco || (S.de && (pri(S.de) === m || pri(S.de) === m2) ? S.de : pri(H) === m ? H : m);
    return `<div class="cal-n"><button type="button" data-m="-1" aria-label="Mes anterior"${m <= pri(H) ? ' disabled' : ''}>${FL('M15 4l-8 8 8 8')}</button><button type="button" data-m="1" aria-label="Mes siguiente"${m2 >= pri(FIN) ? ' disabled' : ''}>${FL('M9 4l8 8-8 8')}</button></div><div class="cal-m" role="group" aria-label="Días de ${G.esc(G.nom(v))}">${mesHtml(v, m, foco)}${mesHtml(v, m2, foco)}</div>
<p class="ley" aria-hidden="true"><span><i></i>Libre</span><span><i class="oc"></i>Ocupado</span><span><i class="el"></i>Tus días</span></p>`;
  }
  function res(v) {
    const mi = S.pedidas[v.id] && G.d.reservas.find(r => r.id === S.pedidas[v.id]);
    if (mi) return `<p class="alq-ok">${mi.estado === 'confirmada' ? `<b>Reserva confirmada</b> ${G.rango(mi.de, mi.a)}.` : `<b>Solicitud enviada</b> ${G.rango(mi.de, mi.a)}. Te llamamos para confirmarla.`}</p>`;
    if (S.aviso && S.veh === v.id) return `<p class="alq-no">${S.aviso}</p>`;
    if (!S.de) return '<p class="nota">Pulsa el día de salida y luego el de regreso.</p>';
    if (!S.a) return `<p class="nota">Salida ${G.dia(S.de)}. Ahora pulsa el día de regreso.</p>`;
    const c = G.choque(v.id, S.de, S.a), n = G.dias(S.de, S.a);
    if (c) return `<p class="alq-no"><b>Ocupada en esas fechas.</b> Está reservada ${G.rango(c.de, c.a)}.</p>`;
    const no = [];
    if (n < 3) no.push('El mínimo es de 3 días en temporada baja; te decimos si se puede.');
    if (G.semana(S.de) > 4 || G.semana(S.a) > 4) no.push('En sábado y domingo la exposición está cerrada, así que hablamos la hora contigo.');
    if (S.per && v.nocheMax && S.per > Math.min(v.nocheMax, v.viaje || 99)) no.push(`Para ${S.per} personas se queda corta.`);
    return `<div class="alq-r"><div><p class="alq-t">${cap(G.rango(S.de, S.a))}</p><p class="nota">${n} ${n === 1 ? 'día' : 'días'}${v.dia ? `, ${G.eur(v.dia * n)} en total` : ''}. ${no.join(' ')}</p></div><button type="button" class="b b-ama" data-pide>Pedir estos días</button></div>`;
  }
  function est(v) {
    if (!S.de || !S.a) return '';
    return G.choque(v.id, S.de, S.a) ? '<span class="sello gr">Ocupada en tus fechas</span>' : '<span class="sello">Libre en tus fechas</span>';
  }
  const fotos = v => v.nuevo ? (v.fotos || []) : Array.from({ length: (window.NFOTOS || {})[v.id] || 0 }, (_, i) => `img/v/${v.id}-${i + 1}.webp`);
  function ficha(v) {
    const fs = fotos(v), dt = [[v.viaje || '', 'para viajar'], [v.noche || '', 'para dormir'], [v.L ? G.mt(v.L) : '', 'de largo'], [v.cambio, 'cambio'], [v.mmta ? (v.mmta > 3500 ? 'C1' : 'B') : '', 'permiso']].filter(x => x[0]);
    return `<article class="alq" data-id="${v.id}"><div class="alq-f"><div class="alq-e"><img src="${G.foto(v)}" width="1200" height="900" alt="${G.esc(G.nom(v))}"><span class="alq-s">${est(v)}</span></div>
${fs.length ? `<div class="alq-g">${fs.slice(0, 4).map((x, i) => `<button type="button" data-f="${i}" aria-label="${i === 3 && fs.length > 4 ? `Ver las ${fs.length} fotos` : `Ampliar foto ${i + 1}`}"><img src="${x}" alt="" loading="lazy">${i === 3 && fs.length > 4 ? `<span>Ver las ${fs.length}</span>` : ''}</button>`).join('')}</div>` : ''}</div>
<div class="alq-d"><div class="alq-h"><div><h2>${G.esc(G.nom(v))}</h2><p class="v-var">${G.esc(v.variante)}</p></div>${v.dia ? `<p class="alq-p"><b>${G.eur(v.dia)}</b> al día</p>` : ''}</div>
<dl class="v-m">${dt.map(x => `<div><dt>${x[1]}</dt><dd>${G.esc(x[0])}</dd></div>`).join('')}</dl><div class="cal">${cal(v)}</div><div class="alq-c" aria-live="polite">${res(v)}</div></div></article>`;
  }
  const veh = id => G.alquiler().find(v => v.id === id);
  function cuenta() {
    const V = orden.map(veh).filter(Boolean);
    if (!V.length) { av.textContent = 'Ahora mismo no hay vehículos de alquiler en la web. Llámanos al 96 287 77 80.'; return; }
    if (S.de && S.a) { const n = V.filter(v => !G.choque(v.id, S.de, S.a)).length; av.textContent = `${n === 0 ? 'No queda ninguna libre' : n === 1 ? '1 libre' : n + ' libres'} ${G.rango(S.de, S.a)}`; }
    else av.textContent = V.length === 1 ? '1 vehículo de alquiler' : `${V.length} vehículos de alquiler`;
  }
  function todo() {
    const cabe = v => !S.per || Math.min(v.nocheMax || 99, v.viaje || 99) >= S.per, lib = v => S.de && S.a ? !G.choque(v.id, S.de, S.a) : true;
    orden = G.alquiler().map((v, i) => [v, i]).sort((x, y) => (lib(y[0]) - lib(x[0])) || (cabe(y[0]) - cabe(x[0])) || x[1] - y[1]).map(x => x[0].id);
    L.innerHTML = orden.map(id => ficha(veh(id))).join(''); f.elements.salida.value = S.de; f.elements.regreso.value = S.a; cuenta();
  }
  /* repinta calendarios y avisos sin mover las fichas de sitio */
  function pinta(foco) {
    L.querySelectorAll('.alq').forEach(x => { const v = veh(+x.dataset.id); if (!v) return; $('.cal', x).innerHTML = cal(v, foco && foco.id === v.id ? foco.d : ''); $('.alq-c', x).innerHTML = res(v); $('.alq-s', x).innerHTML = est(v); });
    f.elements.salida.value = S.de; f.elements.regreso.value = S.a; cuenta();
    if (foco) { const b = $(`.alq[data-id="${foco.id}"] [data-d="${foco.d}"]`); if (b) b.focus({ preventScroll: true }); }
  }
  function elige(id, s) {
    S.aviso = ''; S.veh = id; delete S.pedidas[id];
    if (!S.de || S.a || s < S.de) { S.de = s; S.a = ''; }
    else {
      const c = G.choque(id, S.de, s);
      if (c) { S.aviso = `Está ocupada ${G.rango(c.de, c.a)}. Elige un regreso anterior o empieza después.`; S.de = s; S.a = ''; } else S.a = s;
    }
    pinta({ id, d: s });
  }

  L.addEventListener('click', e => {
    const x = e.target.closest('.alq'); if (!x) return; const id = +x.dataset.id, b = e.target.closest('button'); if (!b) return;
    if (b.dataset.d) { if (b.getAttribute('aria-disabled')) { if (b.classList.contains('oc')) { const r = G.ocupada(id, b.dataset.d); $('.alq-c', x).innerHTML = `<p class="alq-no">Ocupada ${G.rango(r.de, r.a)}.</p>`; } return; } elige(id, b.dataset.d); }
    else if (b.dataset.m) { S.mes[id] = sig(S.mes[id], +b.dataset.m); $('.cal', x).innerHTML = cal(veh(id)); const y = $(`[data-m="${b.dataset.m}"]`, x); (y.disabled ? $('.cal-n button:not([disabled])', x) : y).focus({ preventScroll: true }); }
    else if (b.dataset.f) { abre(fotos(veh(id)), +b.dataset.f, G.nom(veh(id))); }
    else if (b.hasAttribute('data-pide')) pide(veh(id));
  });
  /* al pasar el ratón se ve hasta dónde llegaría el viaje */
  L.addEventListener('mouseover', e => {
    const b = e.target.closest('[data-d]'); if (!b || !S.de || S.a) return; const c = b.closest('.cal');
    c.querySelectorAll('[data-d]').forEach(y => y.classList.toggle('pre', y.dataset.d > S.de && y.dataset.d <= b.dataset.d && !y.classList.contains('oc')));
  });
  L.addEventListener('keydown', e => {
    const b = e.target.closest('[data-d]'); if (!b) return; const n = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (!n) return;
    e.preventDefault(); const x = b.closest('.alq'), id = +x.dataset.id, s = G.mas(b.dataset.d, n); if (s < pri(H) || s > FIN) return;
    const m = S.mes[id], una = !$('.mes:nth-child(2)', x).offsetParent;
    if (pri(s) < m) S.mes[id] = pri(s); else if (pri(s) > (una ? m : sig(m, 1))) S.mes[id] = una ? pri(s) : sig(pri(s), -1);
    $('.cal', x).innerHTML = cal(veh(id), s); $(`[data-d="${s}"]`, x).focus({ preventScroll: true });
  });

  /* buscador de arriba */
  f.elements.salida.min = f.elements.regreso.min = H; f.elements.salida.max = f.elements.regreso.max = FIN;
  if (S.per) f.elements.personas.value = S.per;
  const lee = () => {
    const a = f.elements.salida.value, b = f.elements.regreso.value;
    S.aviso = ''; S.pedidas = {}; S.de = bien(a) ? a : ''; S.a = S.de && bien(b) && b >= a ? b : ''; S.per = +f.elements.personas.value || 0; f.elements.regreso.min = S.de || H;
    if (S.de) S.mes = {}; todo();
  };
  f.addEventListener('change', lee);
  f.addEventListener('submit', e => { e.preventDefault(); lee(); if (S.de && S.a) av.scrollIntoView({ block: 'start' }); else (S.de ? f.elements.regreso : f.elements.salida).focus(); });

  /* fotos */
  let FS = [], fi = 0, NM = '';
  const pon = n => { fi = (n + FS.length) % FS.length; $('img', luz).src = FS[fi]; $('img', luz).alt = `${NM}, foto ${fi + 1}`; $('p', luz).textContent = `${fi + 1} de ${FS.length}`; };
  function abre(l, i, n) { FS = l; NM = n; pon(i); luz.showModal(); }
  $('.cer', luz).addEventListener('click', () => luz.close()); $('.ant', luz).addEventListener('click', () => pon(fi - 1)); $('.sig', luz).addEventListener('click', () => pon(fi + 1));
  luz.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') pon(fi - 1); if (e.key === 'ArrowRight') pon(fi + 1); });

  /* pedir */
  const ps = $('form', dlg), fin = $('.pd-fin', dlg);
  function pide(v) {
    const n = G.dias(S.de, S.a); S.veh = v.id; ps.hidden = false; fin.hidden = true;
    $('.pd-v', dlg).innerHTML = `<img src="${G.foto(v)}" width="1200" height="900" alt=""><div><h2>${G.esc(G.nom(v))}</h2><p>${cap(G.rango(S.de, S.a))}, ${n} ${n === 1 ? 'día' : 'días'}${v.dia ? `<br>${G.eur(v.dia * n)} en total` : ''}</p></div>`;
    const mx = Math.min(v.nocheMax || 7, v.viaje || 7); $('#p-p').innerHTML = Array.from({ length: mx }, (_, i) => `<option${i + 1 === Math.min(S.per || 2, mx) ? ' selected' : ''}>${i + 1}</option>`).join('');
    dlg.showModal(); $('#p-n').focus();
  }
  dlg.querySelectorAll('[data-cierra]').forEach(b => b.addEventListener('click', () => dlg.close()));
  ps.addEventListener('submit', e => {
    e.preventDefault(); const v = veh(S.veh), c = G.choque(v.id, S.de, S.a), er = $('.pd-e', dlg); er.textContent = '';
    if (c) { er.textContent = 'Esos días se acaban de ocupar. Cierra y elige otros.'; return; }
    const o = Object.fromEntries(new FormData(ps));
    const rid = 'r' + Date.now(), ra = G.rango(S.de, S.a);
    G.d.reservas.push({ id: rid, veh: v.id, de: S.de, a: S.a, estado: 'pendiente', nombre: o.nombre.trim(), tel: o.tel.trim(), personas: +o.personas, nota: o.nota.trim() });
    if (!G.guarda()) { er.textContent = 'No se ha podido guardar. Escríbenos por WhatsApp.'; return; }
    S.pedidas[v.id] = rid; S.mes[v.id] = pri(S.de); S.de = S.a = '';
    $('.pd-wa', dlg).href = 'https://wa.me/34637117525?text=' + encodeURIComponent(`Hola, soy ${o.nombre.trim()}. He pedido la ${G.nom(v)} ${ra}, para ${o.personas}.`);
    pinta(); ps.hidden = true; fin.hidden = false; $('h3', fin).focus(); ps.reset();
  });
  dlg.addEventListener('close', () => { if (document.activeElement === document.body) { const b = $(`.alq[data-id="${S.veh}"] [data-pide], .alq[data-id="${S.veh}"] [data-d][tabindex="0"]`); if (b) b.focus({ preventScroll: true }); } });

  G.alCambiar(() => { const mm = S.mes; todo(); S.mes = mm; });
  todo();
})();
