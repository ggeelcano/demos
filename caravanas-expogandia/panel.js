/* Panel de Caravanas Expo-Gandia: solicitudes, calendario y vehículos */
(function () {
  const G = window.GG, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const H = G.hoy(), cap = s => s[0].toUpperCase() + s.slice(1);
  const nd = n => n + (n === 1 ? ' día' : ' días'), avisa = (t, mal) => { const e = $('#aviso'); e.innerHTML = t; e.classList.toggle('mal', !!mal); e.hidden = false; clearTimeout(avisa.t); avisa.t = setTimeout(() => e.hidden = true, 9000); };
  const veh = id => G.todos().find(v => v.id === id) || { marca: 'Vehículo', modelo: 'quitado', id };
  const guarda = () => G.guarda() || (avisa('No cabe más en este navegador. Quita alguna foto.', 1), false);
  const LU = G.mas(H, -G.semana(H)), ND = 35; /* cinco semanas, desde el lunes de esta */
  let mes = LU, sel = '';

  /* pestañas */
  const TB = $$('.pn-t button');
  function ve(k, foco) { TB.forEach(b => { const x = b.dataset.t === k; b.setAttribute('aria-selected', x); b.tabIndex = x ? 0 : -1; if (x && foco) b.focus(); }); $$('[data-s]').forEach(s => s.hidden = s.dataset.s !== k); history.replaceState(null, '', '#' + k); $('#aviso').hidden = true; }
  TB.forEach((b, i) => { b.addEventListener('click', () => ve(b.dataset.t)); b.addEventListener('keydown', e => { const n = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (n) ve(TB[(i + n + TB.length) % TB.length].dataset.t, true); }); });

  /* solicitudes */
  const waCli = (r, t) => { const n = r.tel.replace(/\D/g, ''); return n.length < 9 ? '' : `https://wa.me/${n.length === 9 ? '34' + n : n}?text=${encodeURIComponent(t)}`; };
  function soli() {
    const P = G.d.reservas.filter(r => r.estado === 'pendiente').sort((a, b) => a.de < b.de ? -1 : 1), C = G.d.reservas.filter(r => r.estado === 'confirmada' && r.a >= H).sort((a, b) => a.de < b.de ? -1 : 1);
    $('#n-s').textContent = P.length ? `(${P.length})` : '';
    $('#sol').innerHTML = P.length ? P.map(r => {
      const v = veh(r.veh), c = G.choque(r.veh, r.de, r.a), o = P.find(x => x !== r && x.veh === r.veh && x.de <= r.a && r.de <= x.a);
      return `<article class="so" data-r="${r.id}"><img src="${G.foto(v)}" width="1200" height="900" alt=""><div class="so-d"><h3>${G.esc(G.nom(v))}</h3><p class="so-f">${cap(G.rango(r.de, r.a))} <span>${nd(G.dias(r.de, r.a))}, ${r.personas} ${r.personas === 1 ? 'persona' : 'personas'}${v.dia ? ', ' + G.eur(v.dia * G.dias(r.de, r.a)) : ''}</span></p><p class="so-c">${G.esc(r.nombre)}${r.tel ? `, <a href="tel:${G.esc(r.tel.replace(/[^\d+]/g, ''))}">${G.esc(r.tel)}</a>` : ''}</p>${r.nota ? `<p class="so-n">«${G.esc(r.nota)}»</p>` : ''}${c ? `<p class="no">Se pisa con otra reserva, ${G.rango(c.de, c.a)}.</p>` : o ? `<p class="nota">Hay otra solicitud para esos días (${G.esc(o.nombre)}).</p>` : ''}</div>
<div class="so-b"><button type="button" class="b b-ama" data-ok${c ? ' disabled' : ''}>Confirmar</button><button type="button" class="b b-lin" data-no>Rechazar</button></div></article>`;
    }).join('') : '<p class="vacio">No hay solicitudes por contestar. Cuando alguien pida unos días en la web, saldrá aquí.</p>';
    $('#conf').innerHTML = C.length ? `<div class="tcw"><table class="tb"><thead><tr><th>Vehículo</th><th>Fechas</th><th>Cliente</th><th><span class="oculto">Anular</span></th></tr></thead><tbody>${C.map(r => `<tr data-r="${r.id}"><td>${G.esc(G.nom(veh(r.veh)))}</td><td>${cap(G.rango(r.de, r.a))}</td><td>${G.esc(r.nombre)}${r.tel ? '<br>' + G.esc(r.tel) : ''}</td><td><button type="button" class="en" data-an>Anular</button></td></tr>`).join('')}</tbody></table></div>` : '<p class="nota">Todavía no hay ninguna.</p>';
  }
  document.addEventListener('click', e => {
    const x = e.target.closest('[data-r]'), b = e.target.closest('button'); if (!x || !b || b.closest('#gan')) return; const r = G.d.reservas.find(y => y.id === x.dataset.r); if (!r) return; const v = veh(r.veh), n = G.nom(v), ra = G.rango(r.de, r.a);
    if (b.hasAttribute('data-ok')) {
      if (G.choque(r.veh, r.de, r.a)) return soli(); r.estado = 'confirmada'; if (!guarda()) return pinta(); pinta();
      const w = waCli(r, `Hola, ${r.nombre}. Tu reserva de la ${n} está confirmada, ${ra}. ¡Gracias!`);
      avisa(`<b>Confirmada.</b> La ${G.esc(n)} ya sale ocupada en la web ${ra}. <a href="alquiler.html?salida=${r.de}&regreso=${r.a}" target="expogandia-web">Verlo en la web</a>${w ? ` o <a href="${w}" target="_blank" rel="noopener">avisar al cliente por WhatsApp</a>` : ''}`);
    }
    if (b.hasAttribute('data-no') || b.hasAttribute('data-an')) { const an = b.hasAttribute('data-an'); G.d.reservas = G.d.reservas.filter(y => y !== r); if (!guarda()) return pinta(); pinta(); avisa(`${an ? 'Anulada' : 'Rechazada'}. ${an ? `La ${G.esc(n)} vuelve a estar libre ${ra}.` : 'No se ha ocupado ningún día.'} <button type="button" class="en" id="desh">Deshacer</button>`); $('#desh').addEventListener('click', () => { G.d.reservas.push(r); guarda(); pinta(); $('#aviso').hidden = true; }); }
  });

  /* calendario de todos */
  const fo = $('#ocupa');
  function gan() {
    const n = ND, ult = G.mas(mes, n - 1), V = G.alquiler();
    $('#mes').textContent = cap(G.rango(mes, ult)); $('#m-a').disabled = mes <= LU;
    const ms = []; for (let i = 0; i < n; i++) { const s = G.mas(mes, i), k = s.slice(0, 7); if (ms.length && ms[ms.length - 1].k === k) ms[ms.length - 1].n++; else ms.push({ k, i, n: 1 }); }
    const ds = Array.from({ length: n }, (_, i) => G.mas(mes, i)), cl = s => (G.semana(s) > 4 ? ' fs' : '') + (s === H ? ' hoy' : '');
    $('#gan').innerHTML = V.length ? `<div class="gn" style="--n:${n}"><div class="gn-r gn-m"><span></span>${ms.map(x => `<span style="grid-column:${x.i + 2}/span ${x.n}">${x.n > 2 ? cap(G.MES[+x.k.slice(5) - 1]) : ''}</span>`).join('')}</div><div class="gn-r gn-c"><span></span>${ds.map((s, i) => `<span class="${cl(s)}"><small>${'LMXJVSD'[G.semana(s)]}</small>${+s.slice(8)}</span>`).join('')}</div>${V.map(v => {
      const R = G.d.reservas.filter(r => r.veh === v.id && r.de <= ult && r.a >= mes);
      return `<div class="gn-r" data-v="${v.id}"><span class="gn-v">${G.esc(G.nom(v))}</span>${ds.map((s, i) => `<button type="button" tabindex="-1" class="gd${cl(s)}${s < H ? ' pas' : ''}" style="grid-column:${i + 2}" data-d="${s}" aria-label="${G.esc(G.nom(v))}, ${G.dia(s)}"></button>`).join('')}${R.map(r => { const i = Math.max(0, G.num(r.de) - G.num(mes)), j = Math.min(n - 1, G.num(r.a) - G.num(mes)), t = r.estado === 'pendiente' ? 'Por confirmar' : r.nombre; return `<button type="button" class="ba ${r.estado}${sel === r.id ? ' on' : ''}" style="grid-column:${i + 2}/${j + 3}" data-b="${r.id}" title="${G.esc(t)}" aria-label="${G.esc(G.nom(v))}, ${G.rango(r.de, r.a)}, ${G.esc(t)}">${j - i > 1 ? G.esc(t) : ''}</button>`; }).join('')}</div>`;
    }).join('')}</div>` : '<p class="vacio">No hay ningún vehículo marcado para alquilar. Márcalos en Vehículos.</p>';
    const r = G.d.reservas.find(x => x.id === sel), de = $('#det'); de.hidden = !r;
    if (r) de.innerHTML = `<div><h3>${G.esc(G.nom(veh(r.veh)))}, ${G.rango(r.de, r.a)}</h3><p>${G.esc(r.nombre)}${r.tel ? ', ' + G.esc(r.tel) : ''}${r.estado === 'pendiente' ? '. Está por confirmar, contéstala en Solicitudes.' : ''}</p></div>${r.estado === 'pendiente' ? '' : '<button type="button" class="b b-lin" id="lib">Liberar estos días</button>'}`;
    const lb = $('#lib'); if (lb) lb.addEventListener('click', () => { G.d.reservas = G.d.reservas.filter(x => x !== r); sel = ''; if (guarda()) avisa(`Libre otra vez ${G.rango(r.de, r.a)}.`); pinta(); });
    const s = $('#o-v'), val = s.value; s.innerHTML = V.map(v => `<option value="${v.id}">${G.esc(G.nom(v))}</option>`).join(''); if (val && V.some(v => v.id === +val)) s.value = val;
  }
  $('#m-a').addEventListener('click', () => { mes = G.mas(mes, -28); if (mes < LU) mes = LU; gan(); }); $('#m-s').addEventListener('click', () => { mes = G.mas(mes, 28); gan(); });
  let ini = null;
  $('#gan').addEventListener('click', e => {
    const b = e.target.closest('[data-b]'); if (b) { sel = sel === b.dataset.b ? '' : b.dataset.b; gan(); const y = $(`[data-b="${b.dataset.b}"]`); if (y) y.focus({ preventScroll: true }); return; }
    const d = e.target.closest('[data-d]'); if (!d || d.dataset.d < H) return; const v = d.closest('[data-v]').dataset.v, s = d.dataset.d; sel = ''; gan();
    fo.elements.veh.value = v;
    if (ini && ini.v === v && s >= ini.s) { fo.elements.a.value = s; for (let x = ini.s; x <= s; x = G.mas(x, 1)) { const c = $(`[data-v="${v}"] [data-d="${x}"]`); if (c) c.classList.add('mar'); } ini = null; }
    else { ini = { v, s }; fo.elements.de.value = s; fo.elements.a.value = s; $(`[data-v="${v}"] [data-d="${s}"]`).classList.add('mar'); }
  });
  fo.elements.de.min = fo.elements.a.min = H;
  fo.addEventListener('submit', e => {
    e.preventDefault(); const o = Object.fromEntries(new FormData(fo)), id = +o.veh; if (!id) return; if (o.a < o.de) return avisa('El último día no puede ser antes que el primero.', 1);
    const c = G.choque(id, o.de, o.a); if (c) return avisa(`Ya está ocupada ${G.rango(c.de, c.a)}.`, 1);
    G.d.reservas.push({ id: 'b' + Date.now(), veh: id, de: o.de, a: o.a, estado: o.motivo === 'Taller' ? 'bloqueo' : 'confirmada', nombre: o.nombre.trim() || o.motivo, tel: '', personas: 0, nota: '' });
    if (guarda()) avisa(`Ocupada ${G.rango(o.de, o.a)}. Ya se ve en la web.`); if (o.de < mes || o.de > G.mas(mes, ND - 1)) mes = G.mas(o.de, -G.semana(o.de)); ini = null; fo.elements.nombre.value = ''; pinta();
  });

  /* vehículos */
  const EST = [['nueva', 'Nueva'], ['km0', 'Km 0'], ['ocasion', 'Ocasión'], ['proxima', 'Próximamente'], ['vendida', 'Vendida']];
  const fil = $('#v-f'), bus = $('#v-b');
  function vehs() {
    const T = G.todos(), t = bus.value.trim().toLowerCase(), k = fil.value;
    const R = T.filter(v => (k === 'fuera' ? v.fuera : !v.fuera && (k === 'venta' ? v.venta : k === 'alquiler' ? v.alquiler : true)) && (!t || (G.nom(v) + ' ' + v.variante).toLowerCase().includes(t)));
    $('#v-n').textContent = R.length === 1 ? '1 vehículo' : R.length + ' vehículos';
    $('#vs').innerHTML = R.map(v => v.fuera ? `<li class="vh" data-i="${v.id}"><img src="${G.foto(v)}" width="1200" height="900" alt="" loading="lazy"><div class="vh-n"><b>${G.esc(G.nom(v))}</b><small>${G.esc(v.variante)}</small></div><button type="button" class="b b-lin" data-vuelve>Volver a poner</button></li>`
      : `<li class="vh" data-i="${v.id}"><img src="${G.foto(v)}" width="1200" height="900" alt="" loading="lazy"><div class="vh-n"><b><a href="${G.url(v)}" target="expogandia-web">${G.esc(G.nom(v))}</a></b><small>${G.esc(v.variante)}</small></div>
<label class="vh-c"><span>Estado</span><select data-c="estado">${EST.map(x => `<option value="${x[0]}"${x[0] === v.estado ? ' selected' : ''}>${x[1]}</option>`).join('')}</select></label>
<label class="vh-c"><span>Precio, €</span><input data-c="precio" type="number" inputmode="numeric" min="0" step="1" value="${v.precio || ''}" placeholder="A consultar"></label>
<div class="vh-k"><label class="chk"><input type="checkbox" data-c="venta"${v.venta ? ' checked' : ''}> Se vende</label><label class="chk"><input type="checkbox" data-c="alquiler"${v.alquiler ? ' checked' : ''}> Se alquila</label></div>
<label class="vh-c"${v.alquiler ? '' : ' style="visibility:hidden"'}><span>€ al día</span><input data-c="dia" type="number" inputmode="numeric" min="0" step="1" value="${v.dia || ''}"></label>
<button type="button" class="en" data-quita>Quitar</button></li>`).join('') || '<li class="vacio">No hay ninguno así.</li>';
  }
  bus.addEventListener('input', vehs); fil.addEventListener('change', vehs);
  $('#vs').addEventListener('change', e => {
    const c = e.target.dataset.c, li = e.target.closest('[data-i]'); if (!c) return; const id = +li.dataset.i, v = veh(id);
    const val = c === 'estado' ? e.target.value : c === 'venta' || c === 'alquiler' ? e.target.checked : Math.max(0, Math.round(+e.target.value) || 0);
    if (!G.cambia(id, { [c]: val })) return avisa('No se ha podido guardar.', 1);
    const n = G.esc(G.nom(v)), ver = `<a href="${c === 'alquiler' || c === 'dia' ? 'alquiler.html' : G.url(v)}" target="expogandia-web">Verlo en la web</a>`;
    avisa({ estado: `${n}: ${EST.find(x => x[0] === val)?.[1]}. ${ver}`, precio: val ? `${n}: ${G.eur(val)}. ${ver}` : `${n}: precio a consultar. ${ver}`, venta: val ? `${n} vuelve a estar a la venta. ${ver}` : `${n} ya no sale entre los que se venden.`, alquiler: val ? `${n} ya sale en Alquiler con su calendario. ${ver}` : `${n} ya no sale en Alquiler.`, dia: val ? `${n}: ${G.eur(val)} al día. ${ver}` : `${n}: sin precio por día.` }[c]);
    if (c === 'alquiler') { $('[data-c=dia]', li).closest('label').style.visibility = val ? '' : 'hidden'; gan(); }
  });
  $('#vs').addEventListener('click', e => {
    const li = e.target.closest('[data-i]'); if (!li) return; const id = +li.dataset.i, n = G.esc(G.nom(veh(id)));
    if (e.target.closest('[data-quita]')) { G.cambia(id, { fuera: true }); pinta(); avisa(`${n} ya no está en la web. <button type="button" class="en" id="desh">Deshacer</button>`); $('#desh').addEventListener('click', () => { G.cambia(id, { fuera: false }); pinta(); $('#aviso').hidden = true; }); }
    if (e.target.closest('[data-vuelve]')) { G.cambia(id, { fuera: false }); pinta(); avisa(`${n} vuelve a estar en la web.`); }
  });

  /* añadir */
  const dl = $('#nuevo'), fn = $('form', dl), pv = $('#n-pv'); let FT = [];
  $('#v-mas').addEventListener('click', () => { fn.reset(); FT = []; pinf(); $('.pd-e', dl).textContent = ''; ndia(); dl.showModal(); });
  $$('[data-cierra]', dl).forEach(b => b.addEventListener('click', () => dl.close()));
  const ndia = () => $('#n-dia').hidden = !fn.elements.alquiler.checked; fn.elements.alquiler.addEventListener('change', ndia);
  const pinf = () => { pv.innerHTML = FT.map((x, i) => `<button type="button" data-x="${i}" aria-label="Quitar la foto ${i + 1}"><img src="${x}" alt=""><span>Quitar</span></button>`).join(''); };
  pv.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (b) { FT.splice(+b.dataset.x, 1); pinf(); } });
  const chica = a => new Promise((ok, no) => { const u = URL.createObjectURL(a), im = new Image(); im.onload = () => { const k = Math.min(1, 1100 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', .74)); }; im.onerror = () => { URL.revokeObjectURL(u); no(); }; im.src = u; });
  fn.elements.fotos.addEventListener('change', async e => { const er = $('.pd-e', dl); er.textContent = ''; for (const a of e.target.files) { if (FT.length >= 6) { er.textContent = 'En esta prueba caben 6 fotos por vehículo. En la web definitiva, todas las que quieras.'; break; } try { FT.push(await chica(a)); } catch (x) { er.textContent = `No se puede abrir ${a.name}.`; } } e.target.value = ''; pinf(); });
  const cm = s => { const n = parseFloat(String(s).replace(',', '.')); return n > 0 ? Math.round(n < 20 ? n * 100 : n) : 0; };
  fn.addEventListener('submit', e => {
    e.preventDefault(); const o = Object.fromEntries(new FormData(fn)), er = $('.pd-e', dl);
    if (!FT.length) { er.textContent = 'Pon al menos una foto.'; fn.elements.fotos.focus(); return; }
    if (!o.venta && !o.alquiler) { er.textContent = 'Marca si se vende, si se alquila o las dos cosas.'; return; }
    const id = Math.max(9000, ...G.d.nuevos.map(v => v.id)) + 1, no = +o.dormir || 0;
    const v = { id, nuevo: true, slug: 'ficha', marca: o.marca.trim(), modelo: o.modelo.trim(), variante: o.variante.trim(), tipo: o.tipo, clase: { autocaravana: 'perfilada', camper: 'camper', caravana: 'caravana' }[o.tipo], L: cm(o.largo), A: 0, H: cm(o.alto), mmta: 0, viaje: o.tipo === 'caravana' ? 0 : +o.viajar || 0, noche: no ? String(no) : '', nocheMax: no, motor: '', cambio: o.tipo === 'caravana' ? '' : o.cambio, ano: +o.ano || 0, km: +o.km || 0, precio: +o.precio || 0, estado: o.estado, camas: [], texto: o.texto.trim(), fotos: FT, foto: FT[0], venta: !!o.venta, alquiler: !!o.alquiler, dia: o.alquiler ? +o.dia || 0 : 0 };
    G.d.nuevos.unshift(v); if (!G.guarda()) { er.textContent = 'Las fotos no caben en este navegador. Quita alguna.'; return; }
    dl.close(); fil.value = ''; bus.value = ''; pinta(); avisa(`<b>${G.esc(G.nom(v))} ya está en la web.</b> <a href="${v.venta ? G.url(v) : 'alquiler.html'}" target="expogandia-web">Verlo en la web</a>`);
  });

  $('#cero').addEventListener('click', () => { if (confirm('¿Borrar lo que has probado y volver al ejemplo del principio?')) { G.reinicia(); sel = ''; pinta(); avisa('Hecho, está como al principio.'); } });
  function pinta() { soli(); gan(); vehs(); }
  G.alCambiar(() => { soli(); gan(); if (!$('#vs').contains(document.activeElement)) vehs(); });
  pinta(); const h = location.hash.slice(1); ve(['solicitudes', 'calendario', 'vehiculos'].includes(h) ? h : 'solicitudes');
})();
