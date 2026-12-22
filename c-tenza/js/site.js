const en = document.documentElement.lang === 'en';
// menú
const hb = document.querySelector('.hamb'), nv = document.querySelector('.nav');
const cerrarMenu = () => { nv.classList.remove('abierta'); hb.setAttribute('aria-expanded', 'false'); };
hb?.addEventListener('click', () => { const a = nv.classList.toggle('abierta'); hb.setAttribute('aria-expanded', a); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && nv?.classList.contains('abierta')) { cerrarMenu(); hb.focus(); } });
document.addEventListener('click', e => { if (nv?.classList.contains('abierta') && !e.target.closest('.cab')) cerrarMenu(); });

// listado con filtros
const F = document.querySelector('.filtros');
if (F) {
  const L = document.querySelector('.fichas'), it = [...L.children], n = document.querySelector('[data-cuenta]'), mas = document.querySelector('[data-mas]'), q = new URLSearchParams(location.search); let tope = 24;
  for (const s of F.elements) if (s.name && q.has(s.name) && [...s.options].some(o => o.value === q.get(s.name))) s.value = q.get(s.name);
  const aplica = foco => { const v = Object.fromEntries(new FormData(F)); const o = it.filter(x => { const d = x.dataset; return (!v.tipo || d.t === v.tipo) && (!v.municipio || d.m === v.municipio) && (!v.hasta || (+d.p && +d.p <= +v.hasta)) && (!v.dormitorios || +d.h >= +v.dormitorios); });
    const k = { precioAsc: (a, b) => (+a.dataset.p || 1e12) - (+b.dataset.p || 1e12), precioDesc: (a, b) => b.dataset.p - a.dataset.p, metros: (a, b) => b.dataset.s - a.dataset.s }[v.orden] || ((a, b) => a.dataset.i - b.dataset.i); o.sort(k);
    it.forEach(x => x.hidden = true); const f = document.createDocumentFragment(); o.forEach((x, i) => { x.hidden = i >= tope; f.append(x); }); L.append(f);
    n.textContent = o.length ? (en ? `${o.length} ${o.length === 1 ? 'property' : 'properties'}` : `${o.length} ${o.length === 1 ? 'propiedad' : 'propiedades'}`) : (en ? 'No properties match these filters.' : 'No hay propiedades con esos filtros.'); mas.hidden = o.length <= tope;
    const u = new URLSearchParams(); for (const [a, b] of Object.entries(v)) if (b) u.set(a, b); history.replaceState(null, '', location.pathname + (u.size ? '?' + u : '')); if (foco) o[foco]?.querySelector('a').focus({ preventScroll: true }); };
  F.addEventListener('change', () => { tope = 24; aplica(); }); F.addEventListener('submit', e => e.preventDefault());
  document.querySelector('[data-limpiar]').addEventListener('click', () => { for (const s of F.elements) if (s.name) s.selectedIndex = 0; tope = 24; aplica(); });
  mas.addEventListener('click', () => { const a = tope; tope += 24; aplica(a); }); aplica();
}

// visor de fotos
const fotos = [...document.querySelectorAll('[data-foto]')];
if (fotos.length) {
  const d = document.createElement('dialog'); d.className = 'visor'; d.setAttribute('aria-label', en ? 'Photo viewer' : 'Visor de fotos');
  d.innerHTML = `<figure><div class="caja"><img alt=""></div><figcaption aria-live="polite"></figcaption></figure><button class="cerrar">${en ? 'Close' : 'Cerrar'}</button><button class="ant">${en ? 'Previous' : 'Anterior'}</button><button class="sig">${en ? 'Next' : 'Siguiente'}</button>`; document.body.append(d);
  const im = d.querySelector('img'), pie = d.querySelector('figcaption'); let g = [], i = 0, x0 = null;
  const ver = k => { i = (k + g.length) % g.length; im.src = g[i].href; im.alt = g[i].querySelector('img').alt; pie.textContent = `${i + 1} / ${g.length}`; };
  fotos.forEach(a => a.addEventListener('click', e => { if (e.ctrlKey || e.metaKey) return; e.preventDefault(); const v = new Set(); g = fotos.filter(b => b.dataset.foto === a.dataset.foto && !v.has(b.href) && v.add(b.href)); d.showModal(); d.querySelectorAll('.ant,.sig').forEach(b => b.hidden = g.length < 2); ver(g.findIndex(b => b.href === a.href)); }));
  d.querySelector('.cerrar').onclick = () => d.close(); d.querySelector('.ant').onclick = () => ver(i - 1); d.querySelector('.sig').onclick = () => ver(i + 1);
  d.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') ver(i - 1); if (e.key === 'ArrowRight') ver(i + 1); });
  im.addEventListener('pointerdown', e => x0 = e.clientX); im.addEventListener('dragstart', e => e.preventDefault()); d.addEventListener('pointerup', e => { if (x0 === null) return; const k = e.clientX - x0; x0 = null; if (Math.abs(k) > 45) ver(i + (k < 0 ? 1 : -1)); });
  im.style.touchAction = 'pan-y pinch-zoom';
}

// formulario
document.querySelectorAll('form.form').forEach(f => { f.noValidate = true;
  f.addEventListener('submit', e => { e.preventDefault(); let mal = null; f.querySelectorAll('.error').forEach(x => x.remove());
    for (const c of f.querySelectorAll('[required]')) { const ok = c.checkValidity(); c.setAttribute('aria-invalid', !ok); if (ok) { c.removeAttribute('aria-describedby'); continue; } const p = document.createElement('p'); p.className = 'error'; p.id = c.id + '-e'; p.textContent = c.type === 'checkbox' ? (en ? 'Please accept the privacy policy.' : 'Marca la casilla para poder contestarte.') : c.type === 'email' && c.value ? (en ? 'Check the email address.' : 'Revisa el correo.') : (en ? 'Please fill in this field.' : 'Rellena este campo.'); c.setAttribute('aria-describedby', p.id); (c.closest('.campo') || c.closest('.casilla').parentElement).append(p); mal ||= c; }
    if (mal) return mal.focus(); const s = f.querySelector('[role=status]'); s.className = 'aviso todo'; s.textContent = en ? 'This form starts sending when the website goes live. Until then, please call +34 965 83 91 18.' : 'El formulario empieza a enviar cuando la web se publique en vuestro dominio. Mientras tanto, 965 83 91 18.'; }); });
