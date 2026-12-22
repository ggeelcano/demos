(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const D = window.NFHD, RAIZ = document.body.dataset.raiz || '';
  const eur = c => (c / 100).toFixed(2).replace('.', ',') + ' €';
  const mesesT = m => m + (m === 1 ? ' mes' : ' meses');
  const ico = n => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const guarda = (k, v, s = localStorage) => { try { v == null ? s.removeItem(k) : s.setItem(k, JSON.stringify(v)); } catch { } };
  const lee = (k, s = localStorage) => { try { return JSON.parse(s.getItem(k)); } catch { return null; } };
  const valido = (p, m) => D.planes[p] && D.planes[p].precios[m];

  /* cifras que ruedan */
  function rodar(el, texto) {
    if (!el || el.dataset.v === texto) return;
    const antes = el.dataset.v || ''; el.dataset.v = texto;
    if (!antes || matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = texto; if (!antes) return; if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; }
    const viejo = antes.padStart(texto.length), n = '0123456789';
    el.innerHTML = [...texto].map((c, i) => n.includes(c) ? `<i><u data-d="${c}" style="transform:translateY(-${n.includes(viejo[i]) ? viejo[i] : 0}em)">${[...n].map(x => `<s>${x}</s>`).join('')}</u></i>` : c === ' ' ? '&nbsp;' : c).join('');
    el.offsetWidth; $$('u', el).forEach((u, i) => { u.style.transitionDelay = i * 35 + 'ms'; u.style.transform = `translateY(-${u.dataset.d}em)`; });
  }
  const cuenta = (p, m) => { const t = D.planes[p].precios[m], uno = D.planes[p].precios[1]; return { total: t, mes: Math.floor(t / m), suelto: uno * m, ahorro: uno * m - t }; };

  /* plan elegido, compartido entre los bloques de la página */
  const est = { plan: 'plata', meses: 3, ...(lee('nfhd-plan', sessionStorage) || {}) };
  if (!valido(est.plan, est.meses)) { est.plan = 'plata'; est.meses = 3; }
  const oyen = [];
  function elegir(c) { Object.assign(est, c); if (!valido(est.plan, est.meses)) est.meses = 6; guarda('nfhd-plan', est, sessionStorage); oyen.forEach(f => f()); }
  const marcaRadios = (f) => { $$('[data-plan]', f).forEach(r => r.checked = r.value === est.plan); $$('[data-meses]', f).forEach(r => { const si = !!valido(est.plan, +r.value); r.disabled = !si; r.checked = si && +r.value === est.meses; const l = r.closest('label'); l.title = si ? '' : 'El Plan Oro se contrata hasta 6 meses'; }); };
  const escucha = f => f.addEventListener('change', e => { const r = e.target; if (r.matches('[data-plan]')) elegir({ plan: r.value }); if (r.matches('[data-meses]')) elegir({ meses: +r.value }); });

  $$('[data-elige]').forEach(f => {
    escucha(f); oyen.push(() => { marcaRadios(f); const k = cuenta(est.plan, est.meses); rodar($('[data-total]', f), eur(k.total)); $('[data-detalle]', f).innerHTML = est.meses === 1 ? 'Un mes suelto' : `${eur(k.mes)} al mes. <b>Ahorras ${eur(k.ahorro)}</b>`; $('[data-voz]', f).textContent = `Total ${eur(k.total)}`; });
    f.addEventListener('submit', e => { e.preventDefault(); aCesta(est.plan, est.meses); });
  });
  $$('[data-calc]').forEach(f => {
    escucha(f); oyen.push(() => {
      marcaRadios(f); const k = cuenta(est.plan, est.meses), base = D.planes.oro.precios[1];
      $$('.dur label', f).forEach(l => { const m = +$('input', l).value, p = D.planes[est.plan].precios[m]; l.toggleAttribute('data-no', !p); const c = p ? Math.floor(p / m) : 0; l.style.setProperty('--v', p ? (c / base * 100).toFixed(1) : 0); $('.ba span', l).textContent = p ? `${eur(c)} al mes` : 'Solo en el Plan Plata'; $('strong', l).textContent = p ? eur(p) : ''; });
      $('[data-nombre]', f).textContent = `${D.planes[est.plan].nombre}, ${mesesT(est.meses)}`; rodar($('[data-total]', f), eur(k.total)); $('[data-voz]', f).textContent = `${D.planes[est.plan].nombre}, ${mesesT(est.meses)}: ${eur(k.total)}`;
      $('[data-al-mes]', f).textContent = eur(k.mes); $('[data-suelto]', f).textContent = eur(k.suelto); $('[data-ahorro]', f).textContent = eur(k.ahorro);
      const av = $('[data-aviso]', f), igual = D.planes.plata.precios[est.meses] === D.planes.oro.precios[est.meses]; av.hidden = !igual; if (igual) av.textContent = est.plan === 'plata' ? 'A 6 meses, el Plan Oro cuesta lo mismo y las revisiones son por videollamada.' : 'A 6 meses, el Plan Oro cuesta lo mismo que el Plan Plata.';
    });
    f.addEventListener('submit', e => { e.preventDefault(); aCesta(est.plan, est.meses); });
  });
  $$('[data-ficha]').forEach(f => {
    const p = f.dataset.ficha; const pinta = () => { const m = +$('[data-meses]:checked', f).value, k = cuenta(p, m); rodar($('[data-total]', f), eur(k.total)); $('[data-detalle]', f).textContent = m === 1 ? 'Un mes suelto' : `Sale a ${eur(k.mes)} al mes. Ahorras ${eur(k.ahorro)} frente a pagar mes a mes`; $('[data-voz]', f).textContent = eur(k.total); };
    f.addEventListener('change', pinta); pinta(); f.addEventListener('submit', e => { e.preventDefault(); aCesta(p, +$('[data-meses]:checked', f).value); });
  });

  /* primer mes */
  const DIA = 864e5, SEM = ['L', 'M', 'X', 'J', 'V', 'S', 'D'], SEML = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const suma = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const largo = d => d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  $$('[data-mes]').forEach(s => {
    const fijo = s.dataset.mes, inp = $('[data-inicio]', s), cal = $('[data-cal]', s), det = $('[data-detalle-dia]', s);
    const hoy = new Date(); hoy.setHours(12, 0, 0, 0); const lunes = suma(hoy, ((8 - hoy.getDay()) % 7) || 7); inp.min = iso(hoy); inp.value = iso(lunes);
    let sel = 0, plan = fijo || est.plan, rel = 0;
    const eventos = () => { const o = plan === 'oro'; return {
      0: ['consulta', 'video', 'Consulta inicial', 'Consulta inicial por videollamada', 'Un nutricionista titulado te pregunta por tus necesidades y tus objetivos. Ten a mano tus horarios de comida y lo que no te gusta.'],
      7: ['peso', 'peso', 'Peso', 'Primer peso de la semana', 'Te pesas en ayunas y lo apuntas en el documento que te damos. Se lo mandas por correo a tu nutricionista.'],
      14: ['peso', 'peso', 'Peso', 'Segundo peso', 'Igual que la semana pasada: en ayunas y en la misma báscula.'],
      15: ['revision', o ? 'video' : 'msg', 'Revisión', o ? 'Revisión por videollamada' : 'Revisión por correo o WhatsApp', o ? 'Vuelves a hablar cara a cara con tu nutricionista. Repasáis el peso, las medidas y las dudas, y se ajusta el plan si hace falta.' : 'Tu nutricionista repasa contigo, por escrito, el peso, las medidas y las dudas. El plan se ajusta si hace falta.'],
      21: ['peso', 'peso', 'Peso', 'Tercer peso', 'En ayunas, en tu báscula, y al documento.'],
      28: ['peso', 'peso', 'Peso', 'Cuarto peso', 'Con este ya hay un mes de datos para la revisión.'],
      30: ['revision', o ? 'video' : 'msg', 'Revisión', o ? 'Segunda revisión por videollamada' : 'Segunda revisión por correo o WhatsApp', 'Repasáis cómo ha ido el mes y se cambia del menú lo que haga falta.'] }; };
    const PREP = ['prepara', 'plan', 'Tu plan', 'Tu plan de comidas', 'Tu nutricionista lo prepara con tus gustos, tus horarios y tu objetivo. El día exacto de entrega te lo dice en la consulta.'];
    const ev = n => eventos()[n] || (n >= 1 && n <= 4 ? PREP : null);
    const ini = () => { const [a, m, d] = (inp.value || iso(lunes)).split('-').map(Number); return new Date(a, m - 1, d, 12); };
    function detalle() { const e = ev(sel); det.innerHTML = `<time>${largo(suma(ini(), sel))}</time><h3>${e[3]}</h3><p>${e[4]}</p><div class="mes-pasos"><button type="button" class="ib" data-paso="-1" aria-label="Paso anterior"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 6-6 6 6 6"/></svg></button><button type="button" class="ib" data-paso="1" aria-label="Paso siguiente"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 6 6 6-6 6"/></svg></button><button type="button" class="lk" data-ver>${rel ? 'Parar' : 'Ver el mes seguido'}</button></div>`; det.classList.remove('pasa'); det.offsetWidth; det.classList.add('pasa'); }
    function pinta(voltea) {
      const i0 = ini(), col = (i0.getDay() + 6) % 7, desde = suma(i0, -col), filas = Math.ceil((col + 31) / 7), fin = suma(i0, 30), mesT = d => d.toLocaleDateString('es-ES', { month: 'long' });
      const cap = t => t[0].toUpperCase() + t.slice(1), a1 = i0.getFullYear(), a2 = fin.getFullYear();
      $('[data-cal-titulo]', s).textContent = cap(i0.getMonth() === fin.getMonth() ? `${mesT(i0)} de ${a1}` : a1 === a2 ? `${mesT(i0)} y ${mesT(fin)} de ${a2}` : `${mesT(i0)} de ${a1} y ${mesT(fin)} de ${a2}`);
      let h = SEM.map((d, i) => `<b><span aria-hidden="true">${d}</span><span class="sr">${SEML[i]}</span></b>`).join('');
      for (let i = 0; i < filas * 7; i++) { const d = suma(desde, i), n = i - col, e = n >= 0 && n <= 30 ? ev(n) : null; const num = d.getDate() + (d.getDate() === 1 || i === 0 ? ` ${d.toLocaleDateString('es-ES', { month: 'short' }).replace('.', '')}` : ''); h += e ? `<button type="button" class="dia ${e[0]}${voltea && e[0] === 'revision' ? ' voltea' : ''}" data-n="${n}" aria-pressed="${n === sel}" aria-label="${largo(d)}: ${e[3]}"><span class="fila"><span>${num}</span>${e === PREP && n > 1 ? '' : ico(e[1])}</span>${e === PREP && n > 1 ? '' : `<em>${e[2]}</em>`}</button>` : `<span class="dia${n < 0 || n > 30 ? ' fuera' : ''}">${num}</span>`; }
      cal.innerHTML = h; detalle();
    }
    const ORD = [0, 1, 7, 14, 15, 21, 28, 30];
    cal.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; para(); sel = +b.dataset.n; $$('button', cal).forEach(x => x.setAttribute('aria-pressed', x === b)); detalle(); });
    const pon = n => { sel = n; $$('button', cal).forEach(x => x.setAttribute('aria-pressed', +x.dataset.n === sel)); detalle(); };
    const paso = q => pon(ORD[(ORD.indexOf(sel < 7 && sel > 0 ? 1 : sel) + q + ORD.length) % ORD.length]);
    const para = () => { clearInterval(rel); rel = 0; };
    det.addEventListener('click', e => {
      const b = e.target.closest('[data-paso]'), v = e.target.closest('[data-ver]');
      if (b) { para(); const q = +b.dataset.paso; paso(q); $(`[data-paso="${q}"]`, det).focus(); }
      if (v) { if (rel) { para(); detalle(); } else { rel = setInterval(() => { if (sel === 30) { para(); detalle(); } else paso(1); }, 1900); pon(0); } $('[data-ver]', det).focus(); }
    });
    inp.addEventListener('change', () => { if (inp.value) pinta(); });
    if (!fijo) { escucha(s); oyen.push(() => { marcaRadios(s); const cambia = plan !== est.plan; plan = est.plan; pinta(cambia); }); } else pinta();
  });
  oyen.forEach(f => f());

  /* cesta */
  let cesta = lee('nfhd-cesta'); if (cesta && !valido(cesta.plan, cesta.meses)) cesta = null;
  const dl = id => document.getElementById(id);
  function abrir(id) { const d = dl(id); if (!d || d.open) return; $$('dialog[open]').forEach(x => x.close()); d.showModal(); if (id === 'buscador') { $('#q').focus(); buscar(); } }
  $$('[data-abre]').forEach(b => b.addEventListener('click', () => abrir(b.dataset.abre)));
  $$('dialog').forEach(d => { d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-cierra]')) d.close(); }); });
  function aCesta(p, m) { const antes = cesta; cesta = { plan: p, meses: m }; guarda('nfhd-cesta', cesta); pintaCesta(antes && antes.plan !== p ? `Has cambiado el ${D.planes[antes.plan].nombre} por el ${D.planes[p].nombre}.` : ''); abrir('cesta'); }
  const opciones = () => Object.entries(D.planes[cesta.plan].precios).map(([m, c]) => `<option value="${m}"${+m === cesta.meses ? ' selected' : ''}>${mesesT(+m)}, ${eur(c)}</option>`).join('');
  function pintaCesta(aviso = '') {
    $$('[data-cuenta]').forEach(c => { c.hidden = !cesta; c.textContent = cesta ? 1 : ''; }); const b = $('[data-cesta]'), pie = $('[data-cesta-pie]'); if (!b) return;
    if (!cesta) { b.innerHTML = `<p style="margin-bottom:18px">Todavía no has elegido ningún plan.</p><a class="bt" href="${RAIZ}planes.html">Ver los planes</a>`; pie.hidden = true; pintaPago(); return; }
    const p = D.planes[cesta.plan], k = cuenta(cesta.plan, cesta.meses); pie.hidden = false;
    b.innerHTML = `${aviso ? `<p class="muestra" style="margin-bottom:20px">${aviso}</p>` : ''}<div class="linea"><img src="${RAIZ}img/${p.foto}" alt="" width="96" height="96"><div><h3>${p.nombre}</h3><p>Revisión cada 15 días ${p.revision}</p><div class="campo"><label for="cd">Duración</label><select id="cd">${opciones()}</select></div><button type="button" class="q" data-quita>Quitar de la cesta</button></div></div>`;
    pie.innerHTML = `${k.ahorro ? `<p class="suma"><span>Pagando mes a mes</span><span>${eur(k.suelto)}</span></p><p class="suma"><span>Te ahorras</span><span>${eur(k.ahorro)}</span></p>` : ''}<p class="suma t"><span>Total</span><span>${eur(k.total)}</span></p><a class="bt" href="${RAIZ}pago.html">Ir a pagar</a>`;
    pintaPago();
  }
  document.addEventListener('change', e => { if (e.target.matches('#cd,#rd')) { cesta.meses = +e.target.value; guarda('nfhd-cesta', cesta); const id = e.target.id; pintaCesta(); document.getElementById(id)?.focus(); } });
  document.addEventListener('click', e => { if (e.target.closest('[data-quita]')) { cesta = null; guarda('nfhd-cesta', null); pintaCesta(); } });

  /* formularios */
  const MAL = { nombre: 'Escribe tu nombre.', correo: 'Escribe un correo válido, por ejemplo ana@correo.es.', telefono: 'Escribe un teléfono de al menos 9 cifras.', objetivo: 'Cuéntanos en una línea qué buscas.', mensaje: 'Escribe tu mensaje.', ok: 'Marca la casilla para poder enviarlo.' };
  function revisa(f) {
    let primero = null; $$('input,textarea', f).forEach(i => { if (i.readOnly || i.type === 'radio' || i.closest('[hidden]') || !MAL[i.name]) return; const v = i.type === 'checkbox' ? i.checked : i.value.trim(); let mal = false;
      if (i.required && !v) mal = true; if (i.type === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) mal = true; if (i.type === 'tel' && v && v.replace(/\D/g, '').length < 9) mal = true;
      const er = $('.err', i.closest('.campo')); if (er) { er.textContent = mal ? MAL[i.name] : ''; er.id ||= 'e-' + (i.id || i.name); mal ? (i.setAttribute('aria-invalid', 'true'), i.setAttribute('aria-describedby', er.id)) : i.removeAttribute('aria-invalid'); } if (mal && !primero) primero = i; });
    primero?.focus(); return !primero;
  }
  document.addEventListener('input', e => { if (e.target.getAttribute('aria-invalid')) { e.target.removeAttribute('aria-invalid'); const er = $('.err', e.target.closest('.campo')); if (er) er.textContent = ''; } });
  const limpio = t => { const d = document.createElement('i'); d.textContent = t; return d.innerHTML; };
  $$('[data-contacto]').forEach(f => {
    f.addEventListener('change', e => { if (e.target.name === 'tipo') $$('[data-solo]', f).forEach(d => d.hidden = d.dataset.solo !== e.target.value); });
    f.addEventListener('submit', e => { e.preventDefault(); if (!revisa(f)) return; const x = new FormData(f), h = $('[data-hecho]'); f.hidden = true; h.hidden = false; h.innerHTML = `<h2>Gracias, ${limpio(x.get('nombre').trim().split(' ')[0])}</h2><p>${x.get('tipo') === 'consulta' ? 'Hemos recibido tu petición de consulta gratuita. Te escribiremos para acordar el día.' : 'Hemos recibido tu mensaje y te contestaremos.'} Usaremos este correo: <strong>${limpio(x.get('correo'))}</strong></p><p class="muestra">Esta web es una muestra y el formulario no ha enviado nada.</p><p><button type="button" class="bt claro" data-otra>Escribir otro mensaje</button></p>`; h.focus(); $('[data-otra]', h).onclick = () => { f.reset(); $$('[data-solo]', f).forEach(d => d.hidden = d.dataset.solo !== 'consulta'); f.hidden = false; h.hidden = true; $('input', f).focus(); }; });
  });
  function pintaPago() {
    const z = $('[data-pago]'); if (!z || z.dataset.fin) return; $('[data-vacia]').hidden = !!cesta; z.hidden = !cesta; if (!cesta) return; const p = D.planes[cesta.plan], k = cuenta(cesta.plan, cesta.meses);
    $('[data-resumen]').innerHTML = `<h2>Tu pedido</h2><div class="linea"><img src="img/${p.foto}" alt="" width="96" height="96"><div><h3>${p.nombre}</h3><p>Revisión cada 15 días ${p.revision}</p></div></div><div class="campo" style="margin:18px 0 12px"><label for="rd">Duración</label><select id="rd">${opciones()}</select></div>${k.ahorro ? `<p class="suma"><span>Te ahorras</span><span>${eur(k.ahorro)}</span></p>` : ''}<p class="suma t"><span>Total</span><span>${eur(k.total)}</span></p>`;
    $$('[data-rev]').forEach(d => d.hidden = d.dataset.rev !== cesta.plan); $('[data-pagar]').textContent = `Pagar ${eur(k.total)}`;
  }
  $$('[data-form-pago]').forEach(f => f.addEventListener('submit', e => { e.preventDefault(); if (!revisa(f)) return; const x = new FormData(f), p = D.planes[cesta.plan], c = cesta, bt = $('[data-pagar]'); bt.disabled = true; bt.textContent = 'Comprobando el pago';
    setTimeout(() => { $('[data-pago]').dataset.fin = 1; const iz = $('[data-pago-izq]'); iz.tabIndex = -1; iz.innerHTML = `<h1>Listo, ${limpio(x.get('nombre').trim().split(' ')[0])}</h1><p class="entrada">Has contratado el ${p.nombre} por ${mesesT(c.meses)}. Mandaremos el resumen a <strong>${limpio(x.get('correo'))}</strong>.</p><h2 style="margin:30px 0 8px">Qué pasa ahora</h2><ul class="vias"><li><b>Acordamos la primera videollamada</b>Nos has dicho que te viene mejor ${limpio(x.get('hora').toLowerCase())}.</li><li><b>Preparamos tu plan de comidas</b>Con lo que hablemos en esa consulta.</li><li><b>Lo revisamos cada 15 días</b>${c.plan === 'oro' ? 'Por videollamada.' : 'Por ' + limpio(x.get('revision')) + ', como has elegido.'}</li></ul><p class="muestra" style="margin:26px 0">Esta web es una muestra: no se ha cobrado ni enviado nada.</p><a class="bt" href="blog.html">Leer el blog mientras tanto</a>`; const sel = $('#rd'); if (sel) { sel.disabled = true; } cesta = null; guarda('nfhd-cesta', null); $$('[data-cuenta]').forEach(q => q.hidden = true); scrollTo({ top: 0 }); iz.focus({ preventScroll: true }); $('[data-cesta]').innerHTML = `<p style="margin-bottom:18px">Tu cesta está vacía.</p><a class="bt" href="planes.html">Ver los planes</a>`; $('[data-cesta-pie]').hidden = true; }, 900); }));
  pintaCesta();

  /* buscador */
  const llano = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const IDX = D.indice.map(x => ({ ...x, k: llano(x.t), k2: llano(x.d + ' ' + x.x) }));
  function buscar() { const q = llano($('#q').value.trim()), r = $('[data-resultados]'); let l; if (!q) l = IDX.slice(0, 6); else { const w = q.split(/\s+/); l = IDX.map(x => ({ x, p: w.every(y => x.k.includes(y)) ? 2 : w.every(y => (x.k + ' ' + x.k2).includes(y)) ? 1 : 0 })).filter(y => y.p).sort((a, b) => b.p - a.p).map(y => y.x).slice(0, 8); } r.innerHTML = l.length ? l.map(x => `<a href="${RAIZ}${x.u}"><b>${x.t}</b><span>${x.d}</span></a>`).join('') : `<p>No hay nada con «${limpio($('#q').value)}». Prueba con otra palabra.</p>`; }
  $('#q')?.addEventListener('input', buscar); $('#q')?.addEventListener('keydown', e => { if (e.key === 'Enter') { const a = $('[data-resultados] a'); if (a) a.click(); } });
  $('[data-resultados]')?.addEventListener('click', e => { if (e.target.closest('a')) dl('buscador').close(); });
  document.addEventListener('keydown', e => { if (e.key === '/' && !/input|textarea|select/i.test(e.target.tagName)) { e.preventDefault(); abrir('buscador'); } });

  /* blog */
  const rej = $('[data-rejilla]'); if (rej) {
    let tema = ''; const inp = $('#bq'), ap = () => { const q = llano(inp.value.trim()).split(/\s+/).filter(Boolean); let n = 0; const hacer = () => { n = 0; $$('.art', rej).forEach(a => { const si = (!tema || a.dataset.tema === tema) && q.every(w => llano(a.dataset.txt).includes(w)); a.hidden = !si; n += si; }); $('[data-nada]').hidden = n > 0; $('[data-n]').textContent = n + ' artículos'; }; hacer(); $$('.temas button').forEach(b => b.setAttribute('aria-pressed', b.dataset.tema === tema)); };
    $$('.temas button').forEach(b => b.addEventListener('click', () => { tema = b.dataset.tema; ap(); })); inp.addEventListener('input', ap); $('[data-limpia]').addEventListener('click', () => { tema = ''; inp.value = ''; ap(); });
  }
  document.addEventListener('click', e => { const a = e.target.closest('.art a'); if (a) { $$('.art img').forEach(i => i.style.viewTransitionName = ''); const p = $('.portada-a'); if (p) p.style.viewTransitionName = 'none'; $('img', a.closest('.art')).style.viewTransitionName = 'portada'; } });

  /* hoja de peso de muestra */
  $$('[data-parte]').forEach(f => { const t = $('[data-parte-t]', f), b = t.textContent; f.addEventListener('input', () => { const v = $$('input', f).map(i => parseFloat(i.value.replace(',', '.'))).map(x => x > 20 && x < 350 ? x : null), n = v.filter(x => x != null); t.textContent = n.length ? `Tu nutricionista recibe ${n.length === 1 ? 'un dato' : n.length + ' datos'}: ${v.map((x, i) => x != null ? `semana ${i + 1}, ${String(x).replace('.', ',')} kg` : '').filter(Boolean).join('; ')}.` : b; }); });

  /* cabecera compacta */
  const cab = $('.cab'); const baja = () => cab.classList.toggle('baja', scrollY > 140); addEventListener('scroll', baja, { passive: true }); baja();
  if (location.hash === '#preguntas') $('#preguntas details')?.setAttribute('open', '');
})();
