// Portada: revista 3D, citas, guía por necesidades, oferta del mes y los cinco minutos de calma
const { REVISTAS, LECTURA, DIAS, MESES, ahora, tramos, masDias, min, pag, wa, enOferta, OFERTA } = window.CASA;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const P = window.PRODUCTOS, C = window.CATS;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const eur = n => n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
const prod = s => P.find(p => p.s === s);
const enCat = c => P.filter(p => p.c.includes(c));
const may = s => s[0].toUpperCase() + s.slice(1);
const quieta = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- revista en 3D ---------- */
{
  const host = $('#rev3d');
  const paginas = Array.from({ length: 12 }, (_, i) => pag(4, i + 1, '-3d'));
  const hayGL = (() => { try { const c = document.createElement('canvas'); return !!c.getContext('webgl2'); } catch { return false; } })();
  const foto = () => { host.classList.add('sin'); $('.p-pie').textContent = 'Leer la revista de diciembre'; };   // sin 3D: imagen fija
  if (hayGL) import('./revista3d.js?v=2').then(m => { window.__rev = m.revista3d(host, { paginas, quieta, alCambiar: k => { $('.p-pie').href = `revista.html?n=4&p=${Math.max(1, k * 2)}`; } }); }).catch(foto);
  else foto();
}

/* ---------- pedir cita ---------- */
{
  const INFO = {
    consulta: 'En la primera visita hago tu historia completa y un chequeo de la composición corporal. Te llevas por escrito las recomendaciones de alimentación.',
    online: 'Te mando unos formularios por correo y con tus respuestas preparo el estudio que vemos juntos. Te llevas un menú tipo, los alimentos que te conviene evitar y las carencias que hay que corregir.',
    llamada: 'Elige cuándo te viene bien y hablamos por teléfono antes de decidir nada.',
  };
  const DONDE = { consulta: 'en la consulta de Murcia', online: 'online', llamada: 'por teléfono' };
  const hoy = ahora(), t0 = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()), tope = masDias(t0, 92);
  let mes = new Date(t0.getFullYear(), t0.getMonth(), 1), dia = null, hora = null;
  const mismo = (a, b) => a && b && a.getTime() === b.getTime();
  const hh = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
  // huecos de una hora dentro de cada tramo; hoy, a partir de dentro de dos horas
  const huecos = d => {
    const desde = mismo(d, t0) ? hoy.getHours() * 60 + hoy.getMinutes() + 120 : 0;
    return tramos(d).map(([a, b]) => { const l = []; for (let m = min(a); m + 45 <= min(b); m += 60) if (m >= desde) l.push(hh(m)); return l; });
  };
  const libre = d => d >= t0 && d <= tope && huecos(d).some(l => l.length);
  const tipo = () => $('input[name=tipo]:checked').value;
  const largo = d => `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`;

  function calendario() {
    $('#c-mes').textContent = `${may(MESES[mes.getMonth()])} de ${mes.getFullYear()}`;
    $('#c-ant').disabled = mes <= t0;
    $('#c-sig').disabled = new Date(mes.getFullYear(), mes.getMonth() + 1, 1) > tope;
    const n = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate(), hueco = (mes.getDay() + 6) % 7;
    let h = ['L', 'M', 'X', 'J', 'V', 'S', 'D'].map(x => `<i aria-hidden="true">${x}</i>`).join('') + '<span></span>'.repeat(hueco);
    for (let i = 1; i <= n; i++) {
      const d = new Date(mes.getFullYear(), mes.getMonth(), i);
      h += `<button type="button" data-d="${i}" aria-label="${largo(d)}" aria-pressed="${mismo(d, dia)}"${libre(d) ? '' : ' disabled'}>${i}</button>`;
    }
    $('#c-cal').innerHTML = h;
  }
  function horas() {
    $('#c-dia-t').textContent = may(largo(dia));
    $('#c-horas').innerHTML = huecos(dia).filter(l => l.length).map(l => `<div class="c-horas-g">${l.map(x => `<button type="button" data-h="${x}" aria-pressed="${x === hora}">${x}</button>`).join('')}</div>`).join('');
  }
  function resumen() {
    const nombre = $('#c-nombre').value.trim(), t = tipo();
    $('#c-info').textContent = INFO[t];
    const que = t === 'llamada' ? 'que me llames' : t === 'online' ? 'pedir una consulta online' : 'pedir cita en la consulta de Murcia';
    $('#c-enviar').href = wa(`Hola, Juanjo.${nombre ? ` Soy ${nombre}.` : ''} Me gustaría ${que} el ${largo(dia)} a las ${hora}.`);
    $('#c-res').textContent = `${may(largo(dia))} a las ${hora}, ${DONDE[t]}. Te confirmo la hora por WhatsApp.`;
  }
  const elegir = d => { dia = d; const l = huecos(d).flat(); if (!l.includes(hora)) hora = l[0]; calendario(); horas(); resumen(); };
  let d = t0; while (!libre(d)) d = masDias(d, 1);
  mes = new Date(d.getFullYear(), d.getMonth(), 1); elegir(d);

  const pasar = n => { mes = new Date(mes.getFullYear(), mes.getMonth() + n, 1); calendario(); };
  $('#c-ant').onclick = () => pasar(-1);
  $('#c-sig').onclick = () => pasar(1);
  $('#c-cal').onclick = e => { const b = e.target.closest('[data-d]'); if (b) { elegir(new Date(mes.getFullYear(), mes.getMonth(), +b.dataset.d)); $(`#c-cal [data-d="${b.dataset.d}"]`).focus({ preventScroll: true }); } };
  $('#c-horas').onclick = e => { const b = e.target.closest('[data-h]'); if (b) { hora = b.dataset.h; horas(); resumen(); $(`#c-horas [data-h="${hora}"]`).focus({ preventScroll: true }); } };
  $('#c-form').addEventListener('input', resumen);
  $('#c-form').addEventListener('submit', e => { e.preventDefault(); $('#c-enviar').click(); });
}

/* ---------- qué quieres mejorar ---------- */
{
  // cada necesidad: categoría de la tienda, qué hace en la consulta y tres fórmulas (el artículo de la revista sale de LECTURA, en comun.js)
  const G = [
    { t: 'La digestión', c: 'digestion', q: 'Veo qué alimentos te sientan mal y preparamos una alimentación que puedas mantener.', p: ['ergylase-plus', 'ergyphilus-plus-30-caps', 'ergyprotect-conf'] },
    { t: 'El estrés y el sueño', c: 'estres', q: 'Lo trabajo con alimentación, neuromodulación NESA, tapping y flores de Bach, o con el programa de ocho semanas.', p: ['ergystress', 'vectidorm', 'ergymag'] },
    { t: 'La energía', c: 'vitalidad', q: 'Revisamos descanso, alimentación y nutrientes que pueden faltarte.', p: ['ergyactiv', 'bicebe-plus', 'ergycell'] },
    { t: 'Las defensas', c: 'inmunidad', q: 'Repasamos lo que condiciona tus defensas: sueño, estrés, alimentación y movimiento.', p: ['ergymunil', 'ergy-d-plus', 'ergy-c'] },
    { t: 'Los huesos y las articulaciones', c: 'articulaciones', q: 'Miramos la alimentación y la suplementación que mejor te va en cada momento.', p: ['ergyflex', 'ergyoseo-k2', 'ergycox'] },
    { t: 'La circulación', c: 'circulacion', q: 'Empezamos por la alimentación, el movimiento y el descanso.', p: ['ergyven', 'ergycardio-forte', 'ergysterol'] },
    { t: 'La memoria y la concentración', c: 'intelectual', q: 'Cuidamos el sistema nervioso desde lo que comes y cómo descansas.', p: ['ergyfosforyl', 'ergytonyl-2', 'ergy-3-2'] },
    { t: 'El peso y la depuración', c: 'detox', q: 'Chequeo de la composición corporal y un plan sin pesar los alimentos ni dietas fijas.', p: ['ergyepur', 'ergydren', 'ergyclean'] },
  ];
  const OTRAS = [['Mujer', 'mujer'], ['Hombre', 'hombre'], ['Niños', 'ninos'], ['Vista', 'ocular']];
  $('#g-lista').innerHTML = G.map((g, i) => `<button type="button" role="tab" id="g-${i}" aria-controls="g-panel" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${g.t}</button>`).join('')
    + `<p class="g-otras">Y en la tienda: ${OTRAS.map(([t, c]) => `<a href="tienda.html?c=${c}">${t}</a>`).join('')}</p>`;
  const ver = i => {
    const g = G[i], [num, pg] = LECTURA[g.c], rv = REVISTAS.find(r => r.n === num), n = enCat(g.c).length;
    $$('#g-lista [role=tab]').forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1; });
    const pn = $('#g-panel'); pn.setAttribute('aria-labelledby', `g-${i}`);
    pn.innerHTML = `<a class="g-art" href="revista.html?n=${num}&p=${pg}"><img src="${pag(num, pg)}" alt="" width="168" height="252"><div><h3>${esc(rv.p[pg - 1])}</h3><p>Revista de ${rv.mes.split(' ')[0].toLowerCase()}, página ${pg}</p><u>Leer el artículo</u></div></a>
      <div class="g-con"><p>${esc(g.q)}</p><a class="g-todas" href="#cita">Pedir cita</a></div>
      <ul class="g-pro">${g.p.map(prod).filter(Boolean).map(p => `<li><a href="producto.html?p=${p.s}"><img src="${p.i[0]}" alt="" width="200" height="200" loading="lazy"><b>${esc(p.n)}</b>${eur(p.p)}</a></li>`).join('')}</ul>
      <a class="g-todas" href="tienda.html?c=${g.c}">Ver las ${n} fórmulas de la tienda</a>`;
  };
  $('#g-lista').addEventListener('click', e => { const b = e.target.closest('[role=tab]'); if (!b) return; ver(+b.id.slice(2)); if (innerWidth <= 900) $('#g-panel').scrollIntoView({ block: 'nearest', behavior: quieta ? 'auto' : 'smooth' }); });
  $('#g-lista').addEventListener('keydown', e => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d || !e.target.matches('[role=tab]')) return;
    e.preventDefault(); const k = (+e.target.id.slice(2) + d + G.length) % G.length; ver(k); $(`#g-${k}`).focus();
  });
  ver(0);
}

/* ---------- números de la revista ---------- */
$('#n-fila').innerHTML = REVISTAS.map(r => `<a href="revista.html?n=${r.n}"><img src="img/revista/${r.n}-portada.webp" alt="Portada del número ${r.n}" width="640" height="960" loading="lazy"><b>${esc(r.t)}</b><span>Número ${r.n}, ${r.mes.toLowerCase()}</span></a>`).join('');

/* ---------- programa ---------- */
$('#prog-wa').href = wa('Hola, Juanjo. Me gustaría que me contaras cómo funciona el programa Equilibrio Integral.');

/* ---------- tienda del mes ---------- */
{
  if (!enOferta) { $('#m-tit').textContent = 'Dos fórmulas para la digestión'; $('#m-txt').textContent = 'Las que recomiendo cuando las comidas se alargan más de la cuenta.'; }
  $('#m-prods').innerHTML = OFERTA.ids.map(prod).map(p => `<article><a href="producto.html?p=${p.s}"><img src="${p.i[0]}" alt="${esc(p.n)}" width="600" height="600" loading="lazy"><h3>${esc(p.n)}</h3></a><p>${esc(p.cd || '')}</p><p class="m-pre">${eur(p.p)}${p.r > p.p ? `<del>${eur(p.r)}</del>` : ''}</p><button class="btn" type="button" data-add="${p.id}" data-var="0">Añadir al carrito</button></article>`).join('');
  $('#m-cats').innerHTML = C.map(c => `<li><a href="tienda.html?c=${c.s}">${esc(c.n)}<span>${enCat(c.s).length}</span></a></li>`).join('');
}

/* ---------- ebook ---------- */
$('#ebook').onsubmit = e => {
  e.preventDefault();
  const m = $('#e-msg');
  m.textContent = !/^\S+@\S+\.\S+$/.test($('#e-mail').value) ? 'Escribe un correo válido.' : !$('#e-ok').checked ? 'Marca la casilla para poder enviártelo.' : 'Esto es una muestra: en la web definitiva el ebook sale al momento a ese correo.';
};

/* ---------- cinco minutos de calma ---------- */
{
  const dlg = $('#calma'), txt = $('#calma-t'), rel = $('#calma-r');
  let t1, t2, fin, bloqueo;
  const parar = () => { clearTimeout(t1); clearInterval(t2); dlg.classList.remove('in', 'out'); bloqueo?.release?.().catch(() => {}); bloqueo = null; if (dlg.open) dlg.close(); };
  const ciclo = dentro => {
    dlg.classList.toggle('in', dentro); dlg.classList.toggle('out', !dentro);
    txt.textContent = dentro ? 'Inspira por la nariz' : 'Suelta el aire por la boca';
    t1 = setTimeout(() => ciclo(!dentro), dentro ? 4000 : 6000);           // el ritmo 4-6 de la revista de noviembre
  };
  $('#calma-abre').onclick = () => {
    dlg.showModal(); fin = Date.now() + 303e3; txt.textContent = 'Siéntate cómodo'; rel.textContent = '5:00';
    navigator.wakeLock?.request('screen').then(b => { bloqueo = b; }).catch(() => {});
    t1 = setTimeout(() => ciclo(true), 3000);
    t2 = setInterval(() => {
      const s = Math.max(0, Math.min(300, Math.round((fin - Date.now()) / 1000)));
      rel.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
      if (!s) { clearTimeout(t1); clearInterval(t2); dlg.classList.remove('in', 'out'); txt.textContent = 'Ya está. Sigue con tu día.'; $('#calma-fin').textContent = 'Cerrar'; }
    }, 250);
  };
  $('#calma-fin').onclick = parar;
  dlg.addEventListener('close', parar);
}
