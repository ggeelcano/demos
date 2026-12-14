// Menú, género, pedido por WhatsApp, fotos de la nave, mapa y bloques que aparecen al bajar.
const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
const WA = '34667363040';

// ---- cabecera ----
const cab = $('#cab'), bm = $('.cab__menu');
const menu = v => { cab.classList.toggle('abierta', v); bm.setAttribute('aria-expanded', v); bm.setAttribute('aria-label', v ? 'Cerrar el menú' : 'Abrir el menú'); };
bm.addEventListener('click', () => menu(!cab.classList.contains('abierta')));
$$('.cab__nav a').forEach(a => a.addEventListener('click', () => menu(false)));
addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
document.documentElement.classList.add('sobre-mar');

// ---- sobre la foto de portada la cabecera va transparente ----
const esc = $('#escena');
const alBajar = () => document.documentElement.classList.toggle('sobre-mar', esc.getBoundingClientRect().bottom > 80);
addEventListener('scroll', alBajar, { passive: true }); alBajar();

// ---- especies ----
const ESP = [
  ['langostino', 'Langostino', 'Arrastre', 1], ['gamba', 'Gamba', 'Arrastre', 1], ['acedia', 'Acedía', 'Arrastre', 1], ['choco', 'Choco', 'Arrastre', 1], ['pulpo', 'Pulpo', 'Arrastre', 1], ['calamar', 'Calamar', 'Arrastre', 1], ['galera', 'Galera', 'Arrastre', 0],
  ['sardina', 'Sardina', 'Cerco', 1], ['boqueron', 'Boquerón', 'Cerco', 1], ['caballa', 'Caballa', 'Cerco', 1], ['melva', 'Melva', 'Cerco', 1], ['jurel', 'Jurel', 'Cerco', 0],
  ['chirla', 'Chirla', 'Chirla y rastro', 1],
];
$('#lista').innerHTML = ESP.filter(e => e[3]).map((e, i) => `<li class="rev" style="--i:${i % 4}"><div class="gen__f"><img src="img/gen/${e[0]}.${e[0] === 'chirla' ? 'jpg' : 'webp'}" alt="" loading="lazy"></div><h3>${e[1]}</h3><p>${e[2]}</p><button type="button" data-k="${e[0]}" aria-pressed="false" aria-label="Añadir ${e[1]} al pedido">Añadir al pedido</button></li>`).join('');
$('#lista').addEventListener('click', e => { const b = e.target.closest('button'); if (b) poner(b.dataset.k, !ped.has(b.dataset.k)); });

// ---- pedido ----
const ped = new Map(), cajaE = $('#ped-esp'), cajaK = $('#ped-kg');
cajaE.innerHTML = ESP.map(e => `<label><input type="checkbox" value="${e[0]}"><span>${e[1]}</span></label>`).join('');
const nombre = k => ESP.find(e => e[0] === k)[1];
function estadoBoton() { $$('#lista button').forEach(b => { const si = ped.has(b.dataset.k); b.setAttribute('aria-pressed', si); b.textContent = si ? 'En el pedido' : 'Añadir al pedido'; b.setAttribute('aria-label', (si ? 'Quitar ' : 'Añadir ') + nombre(b.dataset.k) + (si ? ' del pedido' : ' al pedido')); }); const v = $('#ver-ped'); v.hidden = !ped.size; v.textContent = 'Ver el pedido (' + ped.size + ')'; }
function poner(k, si) { if (si) { if (!ped.has(k)) ped.set(k, 10); } else ped.delete(k); const c = $(`#ped-esp input[value=${k}]`); c.checked = si; pintarKg(); estadoBoton(); }
function pintarKg() {
  cajaK.hidden = !ped.size;
  for (const d of $$('.kg', cajaK)) if (!ped.has(d.dataset.k)) d.remove();
  for (const [k, v] of ped) if (!$(`.kg[data-k=${k}]`, cajaK)) { const d = document.createElement('div'); d.className = 'kg'; d.dataset.k = k; d.innerHTML = `<b>${nombre(k)}</b><button type="button" data-m="-5" aria-label="Menos ${nombre(k)}">−</button><input inputmode="numeric" value="${v}" aria-label="Kilos de ${nombre(k)}"><button type="button" data-m="5" aria-label="Más ${nombre(k)}">+</button><i>kg</i>`; cajaK.append(d); }
}
cajaE.addEventListener('change', e => poner(e.target.value, e.target.checked));
cajaK.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.closest('.kg'), k = d.dataset.k, v = Math.max(1, (ped.get(k) || 0) === 1 && b.dataset.m > 0 ? 5 : (ped.get(k) || 0) + +b.dataset.m); ped.set(k, v); $('input', d).value = v; });
cajaK.addEventListener('input', e => { const v = parseInt(e.target.value.replace(/\D/g, ''), 10); ped.set(e.target.closest('.kg').dataset.k, v > 0 ? v : 0); });
$('#f-pedir').addEventListener('submit', e => {
  e.preventDefault(); const f = e.target, err = $('#ped-err'); const fallo = (m, c) => { err.textContent = m; err.hidden = false; c.focus(); };
  if (!ped.size) return fallo('Marque al menos una especie.', $('#ped-esp input'));
  if (!f.nombre.value.trim()) return fallo('Escriba su nombre o el de su empresa.', f.nombre);
  err.hidden = true;
  const t = `Hola, soy ${f.nombre.value.trim()}${f.pob.value.trim() ? ', de ' + f.pob.value.trim() : ''}. Quería precio para:\n${[...ped].map(([k, v]) => `- ${nombre(k)}${v ? ': ' + v + ' kg' : ''}`).join('\n')}\nGracias.`;
  window.open(`https://wa.me/${WA}?text=${encodeURIComponent(t)}`, '_blank', 'noopener');
});
estadoBoton();

// ---- fotos de la nave ----
const FOT = [['sala-envasado', 'Sala de envasado, con el suelo azul y la línea al fondo'], ['camara-hielo', 'Cámara con los contenedores llenos de hielo'], ['linea', 'Línea de pesado y envasado'], ['hielo', 'Hielo preparado para el pescado'], ['pasillo', 'Pasillo de las cámaras frigoríficas'], ['muelle', 'Puerta del muelle de carga'], ['etiquetado', 'Puesto de etiquetado'], ['boquerones', 'Boquerones recién descargados'], ['chirlas', 'Chirla envasada en malla']];
const gal = $('#gal'); gal.innerHTML = FOT.map((f, i) => `<button type="button" data-i="${i}" aria-label="Ampliar: ${f[1]}"><img src="img/nave/${f[0]}.jpg" alt="${f[1]}" loading="lazy">${i === 4 ? `<em>Ver las ${FOT.length} fotos</em>` : ''}</button>`).join('');
const lupa = $('#lupa'), im = $('img', lupa); let n = 0; const ver = i => { n = (i + FOT.length) % FOT.length; im.src = `img/nave/${FOT[n][0]}.jpg`; im.alt = FOT[n][1]; };
gal.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { ver(+b.dataset.i); lupa.showModal(); } });
$('.lupa__x').onclick = () => lupa.close(); $('.lupa__a').onclick = () => ver(n - 1); $('.lupa__s').onclick = () => ver(n + 1); lupa.addEventListener('click', e => { if (e.target === lupa) lupa.close(); }); lupa.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') ver(n - 1); if (e.key === 'ArrowRight') ver(n + 1); });

// ---- mapa, solo si lo piden ----
$('#ver-mapa').addEventListener('click', () => { $('#mapa').innerHTML = '<iframe title="Mapa de Pescados Odero" src="https://www.google.com/maps?q=Calle+Isaac+Newton+1,+11540+Sanl%C3%BAcar+de+Barrameda&output=embed" loading="lazy"></iframe>'; });

// ---- los bloques aparecen con un fundido al llegar a ellos ----
const rev = $$('.rev');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px', threshold: .06 });
  rev.forEach(el => io.observe(el));
} else rev.forEach(el => el.classList.add('visto'));
