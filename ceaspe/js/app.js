// Menú, horario, buscador «¿Para quién es?», filtro del equipo y formulario de contacto.
const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
const BOTON = { sesion: 'Pedir cita', grupo: 'Reservar plaza', info: 'Pedir información' };
{ const b = $('.menu-b'), m = $('#menu'), pon = v => { m.classList.toggle('abre', v); b.setAttribute('aria-expanded', v); }; b.onclick = () => pon(!m.classList.contains('abre')); addEventListener('keydown', e => { if (e.key === 'Escape' && m.classList.contains('abre')) { pon(false); b.focus(); } }); document.addEventListener('click', e => { if (!e.target.closest('.cab')) pon(false); }); }

// ---------- ¿está abierto ahora? (hora de Aspe)
window.FESTIVOS = ['2026-12-31', '2027-01-01', '2027-01-05', '2027-01-06', '2027-03-19', '2027-03-26', '2027-03-29', '2027-05-01', '2027-06-24', '2027-10-09', '2027-10-12', '2027-11-01', '2027-12-06', '2027-12-08', '2027-12-25'];
window.HORARIO = ahora => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(ahora).map(x => [x.type, x.value])), hoy = `${p.year}-${p.month}-${p.day}`, h = +p.hour, D = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], lab = s => { const d = new Date(s + 'T12:00Z').getUTCDay(); return d > 0 && d < 6 && !FESTIVOS.includes(s); }, mas = (s, n) => new Date(Date.parse(s + 'T12:00Z') + n * 864e5).toISOString().slice(0, 10); if (lab(hoy) && h >= 16 && h < 21) return 'Abierto ahora, hasta las 21:00'; if (lab(hoy) && h < 16) return 'Abrimos hoy a las 16:00'; let n = 1; while (!lab(mas(hoy, n))) n++; return `Abrimos ${n === 1 ? 'mañana' : 'el ' + D[new Date(mas(hoy, n) + 'T12:00Z').getUTCDay()]} a las 16:00`; };
$$('[data-abierto]').forEach(e => { e.textContent = HORARIO(new Date()); });

// ---------- buscador
const nec = $('[data-necesita]');
if (nec) {
  const res = $('[data-res]');
  const pinta = id => { const s = SERV.find(x => x.id === id), g = s.q.slice(0, 3); res.innerHTML = `<p class="ar"><i class="t ${s.area}"></i>${AREAS[s.area].n}</p><h3>${s.n}</h3>${s.precio ? `<p class="precio">${s.precio}${s.extra ? `<span>${s.extra}</span>` : ''}</p>` : ''}<p>${s.d}</p>${s.l.length ? `<ul>${s.l.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}${g.length ? `<ul class="con3">${g.map(q => `<li><img class="cara" src="img/w/eq-${q}.webp" width="52" height="52" alt=""><span><b>${EQ[q][0].split(' ').slice(0, q.startsWith('juan') ? 3 : 2).join(' ')}</b>${EQ[q][1]}</span></li>`).join('')}</ul>` : ''}<div class="bs"><a class="b" href="cita.html?s=${s.id}">${BOTON[s.modo]}</a><a class="lk" href="${s.area}.html#${s.id}">Ver todo en ${AREAS[s.area].n}</a></div>`; };
  const llena = (k, foco) => { const L = QUIEN.find(q => q[0] === k)[2]; nec.innerHTML = L.map(([t, id], i) => `<label><input type="radio" name="nec" value="${id}"${i ? '' : ' checked'}><span>${t}</span></label>`).join(''); pinta(L[0][1]); };
  $$('[name=quien]').forEach(r => r.addEventListener('change', () => llena(r.value))); nec.addEventListener('change', e => pinta(e.target.value)); llena($('[name=quien]:checked').value);
}

// ---------- equipo
$$('.filtro input').forEach(r => { r.onchange = () => $$('.fichas li').forEach(l => { l.hidden = !!r.value && !l.dataset.a.split(' ').includes(r.value); }); });

// ---------- formularios (muestra: no se envía nada)
window.REVISA = L => { let mal = null; for (const [e, ok, t] of L) { const v = ok(e.value.trim()); let m = e.parentNode.querySelector('.mal'); e.setAttribute('aria-invalid', !v); if (v) m?.remove(); else { if (!m) { m = document.createElement('p'); m.className = 'mal'; m.id = e.id + '-mal'; e.after(m); e.setAttribute('aria-describedby', m.id); } m.textContent = t; mal ??= e; } } mal?.focus(); return !mal; };
window.TELOK = v => /^(\+?34)?[6789]\d{8}$/.test(v.replace(/[\s.-]/g, ''));
{ const f = $('[data-llama]'); if (f) f.onsubmit = e => { e.preventDefault(); const a = $('[data-aviso]'); a.hidden = true; if (!REVISA([[$('#cn'), v => v.length > 1, 'Escribe tu nombre.'], [$('#ct'), TELOK, 'Escribe un teléfono de 9 cifras.']])) return; a.hidden = false; a.textContent = 'Esto es una muestra y no se ha enviado nada. En la web real, el centro recibiría aquí el aviso para llamarte.'; }; }
